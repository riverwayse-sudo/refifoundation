/**
 * Server-only Paystack helpers.
 *
 * Everything here runs on the server: the secret key never reaches the browser.
 * A payment is only ever treated as a donation after Paystack itself confirms
 * it, so a browser cannot turn a cancelled checkout into a confirmed gift by
 * editing the success URL.
 */

// Overridable so verification can run against a mock Paystack during testing,
// which avoids creating real transactions or spending live API calls.
const PAYSTACK_BASE = process.env.PAYSTACK_API_BASE?.trim() || "https://api.paystack.co";

/** Paystack amounts are sent in the currency's minor unit: kobo for NGN, cents for USD. */
export type DonationCurrency = "NGN" | "USD";
export const DONATION_LIMITS: Record<DonationCurrency, { min: number; max: number; minLabel: string }> = {
  NGN: { min: 10_000, max: 50_000_000, minLabel: "₦100" },
  USD: { min: 200, max: 500_000, minLabel: "$2" },
};
export const SUPPORTED_DONATION_CURRENCIES: DonationCurrency[] = ["NGN", "USD"];
export function isDonationCurrency(value: unknown): value is DonationCurrency {
  return typeof value === "string" && SUPPORTED_DONATION_CURRENCIES.includes(value as DonationCurrency);
}

export type VerifiedPayment = {
  ok: boolean;
  reference: string | null;
  amountMinor: number | null;
  currency: string | null;
  status: string | null;
  paidAt: string | null;
  donorEmail: string | null;
  /**
   * Transaction metadata written at initialize time. Paystack stores it and
   * returns it on verify, so attribution (campaign, game, player) cannot be
   * altered by the payer after the payment started.
   */
  metadata?: Record<string, unknown> | null;
  error?: string;
  retryable?: boolean;
};

export type InitializeResult = {
  ok: boolean;
  authorizationUrl: string | null;
  reference: string | null;
  error?: string;
};

export function paystackSecret(): string | null {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  return secret && secret.trim().length > 0 ? secret : null;
}

/** Clamp a caller-supplied amount into the allowed range, or reject it. */
export function validateDonationAmount(amountMinor: number, currency: DonationCurrency = "NGN"): { ok: true } | { ok: false; error: string } {
  const limits = DONATION_LIMITS[currency];
  if (!Number.isSafeInteger(amountMinor)) return { ok: false, error: `Donation amount must be a whole number of minor units for ${currency}.` };
  if (amountMinor < limits.min) return { ok: false, error: `Donation amount must be at least ${limits.minLabel}.` };
  if (amountMinor > limits.max) return { ok: false, error: `Donation amount exceeds the maximum accepted in a single payment (${currency}).` };
  return { ok: true };
}

/**
 * Start a transaction. The amount is decided here and echoed back in the
 * transaction metadata, so the server can later check that what was paid is
 * what was intended rather than trusting whatever the browser sends.
 */
export async function initializeTransaction(input: {
  email: string;
  amountMinor: number;
  reference: string;
  callbackUrl: string;
  currency?: DonationCurrency;
  metadata?: Record<string, unknown>;
}): Promise<InitializeResult> {
  const secret = paystackSecret();
  if (!secret) return { ok: false, authorizationUrl: null, reference: null, error: "Payments are not configured yet." };
  const currency = input.currency ?? "NGN";
  const amountCheck = validateDonationAmount(input.amountMinor, currency);
  if (!amountCheck.ok) return { ok: false, authorizationUrl: null, reference: null, error: amountCheck.error };

  try {
    const response = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        email: input.email,
        amount: String(input.amountMinor),
        currency,
        reference: input.reference,
        callback_url: input.callbackUrl,
        metadata: { ...input.metadata, expected_amount_minor: input.amountMinor, expected_currency: currency },
      }),
    });
    const payload = await response.json() as { status?: boolean; message?: string; data?: { authorization_url?: string; reference?: string } };
    if (!response.ok || !payload.status || !payload.data?.authorization_url) {
      return { ok: false, authorizationUrl: null, reference: null, error: payload.message || "Paystack could not start the payment." };
    }
    return { ok: true, authorizationUrl: payload.data.authorization_url, reference: payload.data.reference ?? input.reference };
  } catch {
    return { ok: false, authorizationUrl: null, reference: null, error: "Unable to reach Paystack to start the payment." };
  }
}

/**
 * Confirm a transaction with Paystack. Returns ok:true only when the provider
 * reports the transaction as successful AND, when expectations are supplied,
 * the amount and currency match what was intended. Any other outcome (pending,
 * failed, abandoned, unknown reference, wrong amount, provider error) returns
 * ok:false, so a mismatched payment can never be recorded as a donation.
 */
export async function verifyTransaction(
  reference: string,
  expected?: { amountMinor?: number | null; currency?: string | null },
): Promise<VerifiedPayment> {
  const secret = paystackSecret();
  if (!secret) {
    return {
      ok: false, reference, amountMinor: null, currency: null, status: null,
      paidAt: null, donorEmail: null,
      error: "Payment verification is not configured yet.",
      retryable: true,
    };
  }

  try {
    const response = await fetch(
      `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${secret}`, accept: "application/json" }, cache: "no-store" },
    );
    const payload = await response.json() as {
      status?: boolean;
      data?: {
        status?: string; amount?: number; currency?: string; reference?: string; paid_at?: string;
        customer?: { email?: string };
        metadata?: { expected_amount_minor?: number; expected_currency?: string };
      };
    };

    if (!response.ok || !payload.status || !payload.data) {
      return {
        ok: false, reference, amountMinor: null, currency: null, status: null,
        paidAt: null, donorEmail: null,
        error: "We could not verify this payment with Paystack.",
        retryable: response.status === 401 || response.status === 403 || response.status === 429 || response.status >= 500,
      };
    }

    const data = payload.data;
    const amountMinor = typeof data.amount === "number" ? data.amount : null;
    const currency = typeof data.currency === "string" ? data.currency : null;

    // A provider response must identify the exact transaction requested.
    // Do not accept a different or missing reference as proof of this payment.
    if (!data.reference || data.reference !== reference) {
      return {
        ok: false, reference: data.reference ?? null, amountMinor, currency,
        status: data.status ?? null, paidAt: data.paid_at ?? null, donorEmail: data.customer?.email ?? null,
        error: "The verified transaction reference does not match the requested reference.",
      };
    }

    if (data.status !== "success") {
      return {
        ok: false, reference: data.reference ?? reference, amountMinor, currency,
        status: data.status ?? null, paidAt: data.paid_at ?? null, donorEmail: data.customer?.email ?? null,
        error: "This payment has not been completed successfully.",
      };
    }

    // Compare against what the server intended. The expectation comes from the
    // transaction metadata we set at initialize time, or from an explicit
    // caller-supplied expectation. A mismatch is a failure, not a warning.
    const expectedAmount = expected?.amountMinor ?? data.metadata?.expected_amount_minor ?? null;
    const expectedCurrency = expected?.currency ?? data.metadata?.expected_currency ?? null;

    // A successful provider status is not enough: the original expected amount
    // and currency must be present and valid, otherwise this reference cannot be
    // safely attributed to the intended donation.
    if (typeof expectedAmount !== "number" || !Number.isSafeInteger(expectedAmount) || expectedAmount <= 0) {
      return {
        ok: false, reference: data.reference, amountMinor, currency,
        status: data.status, paidAt: data.paid_at ?? null, donorEmail: data.customer?.email ?? null,
        error: "The expected donation amount could not be confirmed.",
      };
    }
    if (typeof expectedCurrency !== "string" || expectedCurrency.trim().length !== 3) {
      return {
        ok: false, reference: data.reference, amountMinor, currency,
        status: data.status, paidAt: data.paid_at ?? null, donorEmail: data.customer?.email ?? null,
        error: "The expected payment currency could not be confirmed.",
      };
    }
    if (typeof currency !== "string" || currency !== expectedCurrency) {
      return {
        ok: false, reference: data.reference, amountMinor, currency,
        status: data.status, paidAt: data.paid_at ?? null, donorEmail: data.customer?.email ?? null,
        error: "The payment currency does not match the expected currency.",
      };
    }

    if (amountMinor !== expectedAmount) {
      return {
        ok: false, reference: data.reference ?? reference, amountMinor, currency,
        status: data.status ?? null, paidAt: data.paid_at ?? null, donorEmail: data.customer?.email ?? null,
        error: "The amount paid does not match the expected donation amount.",
      };
    }
    if (amountMinor === null || amountMinor <= 0) {
      return {
        ok: false, reference: data.reference ?? reference, amountMinor: null, currency,
        status: data.status ?? null, paidAt: data.paid_at ?? null, donorEmail: data.customer?.email ?? null,
        error: "The payment amount could not be confirmed.",
      };
    }

    const metadata = data.metadata && typeof data.metadata === "object"
      ? data.metadata as Record<string, unknown>
      : null;

    return {
      ok: true,
      reference: data.reference ?? reference,
      amountMinor,
      currency,
      status: data.status ?? null,
      paidAt: data.paid_at ?? null,
      donorEmail: data.customer?.email ?? null,
      metadata,
    };
  } catch {
    return {
      ok: false, reference, amountMinor: null, currency: null, status: null,
      paidAt: null, donorEmail: null,
      error: "Unable to reach Paystack to verify this payment.",
      retryable: true,
    };
  }
}

/**
 * Verify that a webhook payload genuinely came from Paystack by recomputing the
 * HMAC-SHA512 signature over the raw request body with the secret key.
 */
export async function isValidWebhookSignature(rawBody: string, signature: string | null): Promise<boolean> {
  const secret = paystackSecret();
  if (!secret || !signature) return false;
  const { createHmac, timingSafeEqual } = await import("node:crypto");
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
