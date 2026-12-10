import { NextResponse } from "next/server";
import { initializeTransaction, validateDonationAmount, isDonationCurrency, type DonationCurrency } from "@/lib/paystack";
import { resolveAttribution } from "@/lib/donation-attribution";
import { getFundraiser } from "@/lib/fundraisers";
import { readJsonBody } from "@/lib/cms/request-body";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 8 * 1_024;

/**
 * Start a donation.
 *
 * The amount is validated here, within server-side bounds, before Paystack is
 * called. The validated amount is echoed back in the transaction metadata so
 * verification can confirm later that what was paid is what was intended.
 */
export async function POST(request: Request) {
  const parsed = await readJsonBody(request, MAX_BODY_BYTES);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status, headers: { "Cache-Control": "no-store" } });
  }
  if (!parsed.value || typeof parsed.value !== "object" || Array.isArray(parsed.value)) {
    return NextResponse.json({ error: "A valid JSON object is required." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const body = parsed.value as {
    email?: unknown;
    name?: unknown;
    amount?: unknown;
    currency?: unknown;
    source?: unknown;
    fundraiser?: unknown;
    game?: unknown;
    player?: unknown;
  };

  const email = String(body.email ?? "").trim();
  const name = String(body.name ?? "").trim();
  const currency: DonationCurrency = body.currency === undefined ? "NGN" : (isDonationCurrency(body.currency) ? body.currency : "NGN");
  if (body.currency !== undefined && !isDonationCurrency(body.currency)) {
    return NextResponse.json({ error: "Choose NGN or USD as the payment currency." }, { status: 400 });
  }
  const amountMinor = Number(body.amount);

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }

  const amountCheck = validateDonationAmount(amountMinor, currency);
  if (!amountCheck.ok) {
    return NextResponse.json({ error: amountCheck.error }, { status: 400 });
  }

  // Attribution is validated before the payment starts: an unknown fundraiser
  // must fail here, not after the donor has paid.
  const attribution = await resolveAttribution({
    fundraiser: body.fundraiser,
    game: body.game,
    player: body.player,
  });
  if (!attribution.ok) {
    return NextResponse.json({ error: attribution.error }, { status: 400 });
  }
  if (attribution.value.fundraiserSlug) {
    const campaign = await getFundraiser(attribution.value.fundraiserSlug);
    if (!campaign.available) {
      return NextResponse.json({ error: "That fundraiser is not available for donations right now." }, { status: 400 });
    }
    if (campaign.fundraiser.currency !== currency) {
      return NextResponse.json({ error: `This campaign accepts donations in ${campaign.fundraiser.currency} only.` }, { status: 400 });
    }
  }

  const origin = new URL(request.url).origin;
  const reference = `refi-${Date.now()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

  const result = await initializeTransaction({
    email,
    amountMinor,
    reference,
    callbackUrl: `${origin}/donate/success`,
    currency,
    metadata: {
      source: String(body.source || "donate"),
      donor_name: name || null,
      initiative: "REFI Play for Impact",
      fundraiser: attribution.value.fundraiserSlug,
      game: attribution.value.game,
      player: attribution.value.playerName,
    },
  });

  if (!result.ok) {
    const notConfigured = result.error === "Payments are not configured yet.";
    return NextResponse.json({ error: result.error }, { status: notConfigured ? 503 : 502 });
  }

  return NextResponse.json({ authorizationUrl: result.authorizationUrl, reference: result.reference, currency });
}
