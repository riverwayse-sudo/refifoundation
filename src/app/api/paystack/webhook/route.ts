import { NextResponse } from "next/server";
import { isValidWebhookSignature, verifyTransaction } from "@/lib/paystack";
import { recordDonation } from "@/lib/donations";
import { attributionFromMetadata } from "@/lib/donation-attribution";

export const runtime = "nodejs";

const MAX_WEBHOOK_BODY_BYTES = 64 * 1024;

async function readBoundedBody(request: Request): Promise<string | null> {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_WEBHOOK_BODY_BYTES) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_WEBHOOK_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/**
 * Paystack webhook receiver.
 *
 * Four things matter here:
 *  1. The signature is checked against the raw body, so an unsigned or forged
 *     request cannot create a donation.
 *  2. The event is only trusted after Paystack's own verify endpoint confirms
 *     the transaction, so a spoofed "success" event alone is not enough. That
 *     verification also checks the amount and currency against the expectations
 *     recorded at initialize time, so an underpayment cannot be recorded as the
 *     full donation.
 *  3. Recording is idempotent on the reference, so a retried delivery does not
 *     count the same donation twice.
 *  4. Transient verification or persistence failures return a retryable
 *     response so Paystack can redeliver the event. Permanent invalid events
 *     are acknowledged without recording a donation.
 */
export async function POST(request: Request) {
  const rawBody = await readBoundedBody(request);
  if (rawBody === null) {
    return NextResponse.json({ error: "Webhook payload is too large or invalid." }, { status: 413, headers: { "Cache-Control": "no-store" } });
  }
  const signature = request.headers.get("x-paystack-signature");

  if (!(await isValidWebhookSignature(rawBody, signature))) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  let parsedEvent: unknown;
  try {
    parsedEvent = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ received: true, ignored: "unparseable" }, { headers: { "Cache-Control": "no-store" } });
  }

  // A correctly signed body can still be malformed or have the wrong JSON
  // shape. Treat it as an ignored event rather than dereferencing null or
  // accepting arrays/primitives as Paystack event objects.
  if (!parsedEvent || typeof parsedEvent !== "object" || Array.isArray(parsedEvent)) {
    return NextResponse.json({ received: true, ignored: "invalid event shape" }, { headers: { "Cache-Control": "no-store" } });
  }
  const event = parsedEvent as { event?: string; data?: { reference?: string; status?: string } };

  if (event.event !== "charge.success") {
    return NextResponse.json({ received: true, ignored: event.event || "unknown" }, { headers: { "Cache-Control": "no-store" } });
  }

  const reference = event.data?.reference?.trim();
  if (!reference) {
    return NextResponse.json({ received: true, ignored: "missing reference" }, { headers: { "Cache-Control": "no-store" } });
  }

  // Never trust the event body's own status or amount; ask Paystack, and check
  // the amount against what was recorded when the payment was started.
  const verified = await verifyTransaction(reference);
  if (!verified.ok || verified.amountMinor === null) {
    if (verified.retryable) {
      return NextResponse.json(
        { received: false, verified: false, retryable: true, error: verified.error || "Payment verification is temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" } },
      );
    }
    return NextResponse.json(
      { received: true, verified: false, ignored: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  // Attribution comes from the metadata this server wrote at initialize time,
  // not from the webhook body, so a forged event cannot claim a campaign.
  const attribution = attributionFromMetadata(verified.metadata);

  const result = await recordDonation({
    reference: verified.reference ?? reference,
    amountMinor: verified.amountMinor,
    currency: verified.currency ?? "NGN",
    donorEmail: verified.donorEmail,
    donorName: null,
    initiative: "REFI Play for Impact",
    paidAt: verified.paidAt,
    fundraiserSlug: attribution.fundraiserSlug,
    game: attribution.game,
    playerName: attribution.playerName,
  });

  if (!result.stored && !result.duplicate) {
    return NextResponse.json(
      {
        received: false,
        verified: true,
        recorded: false,
        persisted: result.persistence,
        retryable: true,
        error: result.error || "The donation could not be durably recorded.",
      },
      { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" } },
    );
  }

  return NextResponse.json(
    {
      received: true,
      verified: true,
      // `recorded` is true only when a durable store accepted the row.
      recorded: result.stored,
      duplicate: result.duplicate,
      persisted: result.persistence,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
