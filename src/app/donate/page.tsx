"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, HeartHandshake, ShieldCheck } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { SiteFooter, SiteHeader } from "../_components/site-chrome";
import styles from "../engagement.module.css";

const amountsByCurrency = {
  NGN: [5000, 10000, 25000, 50000, 100000, 250000],
  USD: [5, 10, 25, 50, 100, 250],
} as const;
type DonationCurrency = keyof typeof amountsByCurrency;
function formatAmount(amount: number, currency: DonationCurrency) {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(amount);
}

export default function DonatePage() {
  // useSearchParams needs a Suspense boundary during static rendering.
  return (
    <Suspense fallback={null}>
      <DonateForm />
    </Suspense>
  );
}

function DonateForm() {
  const params = useSearchParams();
  const fundraiser = params.get("fundraiser") ?? "";
  const game = params.get("game") ?? "";
  const requestedCurrency = params.get("currency");
  const initialCurrency: DonationCurrency = requestedCurrency === "USD" ? "USD" : "NGN";
  const [fundraiserInfo, setFundraiserInfo] = useState<{
    slug: string;
    title: string;
    currency: DonationCurrency;
    status: "ready" | "unavailable";
  } | null>(null);
  const fundraiserStatus = !fundraiser ? "idle" : fundraiserInfo?.slug === fundraiser ? fundraiserInfo.status : "loading";
  const fundraiserTitle = fundraiserInfo?.slug === fundraiser ? fundraiserInfo.title : "";
  const [currency, setCurrency] = useState<DonationCurrency>(initialCurrency);
  const [amount, setAmount] = useState(initialCurrency === "USD" ? 50 : 25000);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // The campaign title is cosmetic; if it cannot be read, the gift is still
  // attributed by slug, which the server validated when payment started.
  useEffect(() => {
    if (!fundraiser) return;
    const controller = new AbortController();
    fetch(`/api/fundraisers/${encodeURIComponent(fundraiser)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json();
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        const campaignCurrency = data?.fundraiser?.currency;
        if (!data?.available || (campaignCurrency !== "USD" && campaignCurrency !== "NGN")) {
          setFundraiserInfo({ slug: fundraiser, title: "", currency: "NGN", status: "unavailable" });
          return;
        }
        setFundraiserInfo({ slug: fundraiser, title: data.fundraiser.title, currency: campaignCurrency, status: "ready" });
        setCurrency(campaignCurrency);
        setAmount(campaignCurrency === "USD" ? 50 : 25000);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFundraiserInfo({ slug: fundraiser, title: "", currency: "NGN", status: "unavailable" });
      });
    return () => controller.abort();
  }, [fundraiser]);

  async function pay(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (fundraiser && fundraiserStatus !== "ready") {
      setError(fundraiserStatus === "loading" ? "Please wait while the campaign details load." : "This fundraiser is unavailable. Please return to the fundraiser page and try another campaign.");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          amount: amount * 100,
          currency,
          source: fundraiser ? "fundraiser" : "donate",
          fundraiser: fundraiser || undefined,
          game: game || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to start payment.");
      window.location.href = data.authorizationUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start payment.");
      setLoading(false);
    }
  }

  return (
    <main className={styles.shell}>
      <SiteHeader />
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.eyebrow}>REFI · Give</div>
          <h1>Give opportunity a place to grow.</h1>
          <p>
            Make a secure donation through Paystack. Choose an amount, enter your email and continue to Paystack&apos;s
            hosted checkout.
          </p>
        </div>
      </section>
      <section className={styles.body}>
        <div className={styles.container}>
          <div className={styles.grid2}>
            <div className={styles.card}>
              <div className={styles.eyebrow} style={{ color: "var(--refi-blue-700)" }}>Make a donation</div>
              <h2 style={{ fontSize: 36 }}>Choose your support.</h2>
              {fundraiser && (
                <p style={{ fontWeight: 700 }}>
                  Supporting: {fundraiserTitle || fundraiser}. This gift is credited to that campaign only when Paystack
                  confirms it.
                </p>
              )}
              {fundraiserStatus === "loading" && <p role="status">Loading campaign details…</p>}
              {fundraiserStatus === "unavailable" && <p role="alert" className={styles.note}>This fundraiser could not be loaded or is no longer available. No payment can be started from this link.</p>}
              <p>Select your payment currency and amount. International donors can choose USD where enabled on the Foundation&apos;s Paystack account.</p>
              <label className={styles.label} htmlFor="donation-currency">
                Payment currency
                <select
                  id="donation-currency"
                  className={styles.input}
                  value={currency}
                  disabled={Boolean(fundraiser)}
                  onChange={(event) => {
                    const next = event.target.value as DonationCurrency;
                    setCurrency(next);
                    setAmount(next === "USD" ? 50 : 25000);
                  }}
                >
                  <option value="NGN">NGN — Nigerian naira</option>
                  <option value="USD">USD — US dollar</option>
                </select>
                {fundraiser && <span>Campaign donations use the campaign&apos;s configured currency.</span>}
              </label>
              <div className={styles.amounts}>
                {amountsByCurrency[currency].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={amount === value}
                    className={amount === value ? `${styles.amount} ${styles.amountSelected}` : styles.amount}
                    onClick={() => setAmount(value)}
                  >
                    {formatAmount(value, currency)}
                  </button>
                ))}
              </div>
              <form className={styles.form} onSubmit={pay}>
                <label className={styles.label}>
                  Full name
                  <input
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                </label>
                <label className={styles.label}>
                  Email address
                  <input
                    className={styles.input}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </label>
                {error && <div role="alert" className={styles.note}>{error}</div>}
                <button className={styles.primary} disabled={loading || (Boolean(fundraiser) && fundraiserStatus !== "ready")}>
                  {loading ? "Connecting to Paystack…" : `Donate ${formatAmount(amount, currency)}`} <ArrowRight size={16} />
                </button>
              </form>
              <div className={styles.note} style={{ marginTop: 18 }}>
                <ShieldCheck size={18} style={{ verticalAlign: "middle", marginRight: 8 }} />
                Your card or bank details are entered on Paystack&apos;s secure checkout, not stored by this page.
              </div>
            </div>
            <div>
              <div className={styles.card}>
                <div className={styles.eyebrow} style={{ color: "var(--refi-blue-700)" }}>Give with confidence</div>
                <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: 44, lineHeight: 1.04 }}>
                  Payment should be simple. Reporting should be clear.
                </h2>
                <p>
                  Successful payments will be verified server-side before they can be counted as donations. Refi will use
                  the payment reference to reconcile gifts.
                </p>
                <Link className={styles.cardAction} href="/impact">See our impact approach <ArrowRight size={16} /></Link>
              </div>
              <div className={styles.card} style={{ marginTop: 18 }}>
                <HeartHandshake size={26} />
                <h3>Prefer to start by playing?</h3>
                <p>Try the Refi Challenge first, then decide whether you&apos;d like to support the Foundation.</p>
                <Link className={styles.primary} href="/play">Play for Impact <ArrowRight size={16} /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
