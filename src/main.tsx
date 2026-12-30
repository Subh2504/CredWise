import { Emi, WalletView } from "./Extras";
import { Percent } from "lucide-react";
import { Visual } from "./Visual";
import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import { Global } from "@emotion/react";
import font from "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2";
import {
  CreditCard,
  Calculator,
  Columns2,
  CalendarDays,
  Sun,
  Moon,
  Bookmark,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { theme } from "./theme";
import {
  initial,
  normalize,
  calculate,
  type Fields,
  type Plan,
  type Saved,
} from "./model";
import { cards, checked } from "./presets";
import { Results, Schedule, money } from "./results";

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
const pages = ["Calculator", "Compare", "Schedule", "EMI", "Cards"];
function App() {
  const [page, go] = useState(0);
  const [dark, toggle] = useState(() => read<boolean>("cwGoldDark", true));
  const [plan, set] = useState<Plan>(() => read("cwPlan", normalizeLegacy()));
  function normalizeLegacy() {
    const old = read<Plan | null>("cc_calc_inputs", null);
    return old ? normalize(old) : initial;
  }
  const [saved, save] = useState<Saved[]>(() =>
    read(
      "cwSaved",
      read<Saved[]>("cc_calc_scenarios", []).map((s) => ({
        ...s,
        ...normalize(s),
      })),
    ),
  );
  const [wallet, setWallet] = useState(() => read<Saved[]>("cwWallet", []));
  const [issue, warn] = useState(false);
  const r = calculate(plan);
  useEffect(() => {
    try {
      localStorage.setItem("cwWallet", JSON.stringify(wallet));
      localStorage.setItem("cwGoldDark", JSON.stringify(dark));
      if (!r.error) localStorage.setItem("cwPlan", JSON.stringify(plan));
      localStorage.setItem("cwSaved", JSON.stringify(saved));
    } catch {
      warn(true);
    }
  }, [dark, plan, saved, r.error, wallet]);
  const card = cards.find((c) => c.name === plan.issuer);
  function change(patch: Partial<Plan>, custom = false) {
    set({ ...plan, ...patch, ...(custom ? { issuer: "Custom" } : {}) });
  }
  function field(key: keyof Fields, label: string, custom = false) {
    return (
      <div className="stack" css={{ gap: 5 }}>
        <label>
          {label}
          <input
            type="number"
            min={0}
            step={key === "billingCycleDays" ? 1 : 0.01}
            value={Number.isFinite(plan[key]) ? plan[key] : ""}
            onChange={(e) => change({ [key]: e.target.valueAsNumber }, custom)}
          />
        </label>
        {(key === "balance" || key === "fixedPayment") && (
          <input
            aria-label={label + " slider"}
            type="range"
            min={key === "balance" ? 1000 : 500}
            max={
              key === "balance"
                ? Math.max(100000, plan.balance || 0)
                : Math.max(15000, plan.fixedPayment || 0)
            }
            step={500}
            value={plan[key] || 0}
            onChange={(e) => change({ [key]: e.target.valueAsNumber })}
          />
        )}
      </div>
    );
  }
  function navigate(i: number) {
    go(i);
    window.scrollTo(0, 0);
  }
  function store() {
    const name = prompt(
      "Name your repayment plan",
      "Plan " + (saved.length + 1),
    )?.trim();
    if (name) {
      save([{ ...plan, name, id: crypto.randomUUID() }, ...saved]);
      navigate(1);
    }
  }
  return (
    <>
      <Global
        styles={[
          theme(dark),
          {
            "@font-face": {
              fontFamily: "Plus Jakarta Sans Variable",
              src: "url(" + font + ') format("woff2")',
              fontWeight: "200 800",
              fontDisplay: "swap",
            },
          },
        ]}
      />
      <div className="mast" />
      <header>
        <div>
          <div className="brand">
            <svg width="39" height="39" viewBox="0 0 40 40" fill="none">
              <path
                d="M31 10a14 14 0 1 0 0 20"
                stroke="#edc96e"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M14 19l6 6L36 9"
                stroke="#ffe8af"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            CredWise
          </div>
          <nav>
            {[Calculator, Columns2, CalendarDays, Percent, CreditCard].map(
              (Icon, i) => (
                <button
                  key={i}
                  className={page === i ? "active" : ""}
                  onClick={() => navigate(i)}
                >
                  <Icon size={17} />
                  {pages[i]}
                </button>
              ),
            )}
          </nav>
          <div className="row">
            {page === 0 && (
              <button className="primary" disabled={!!r.error} onClick={store}>
                <Bookmark size={17} />
                Save plan
              </button>
            )}
            <button aria-label="Toggle theme" onClick={() => toggle(!dark)}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <div className="intro">
          {page === 0 && <Visual p={plan} />}
          <div className="copy">
            <div className="eyebrow">
              <span />{" "}
              {
                [
                  "REPAYMENT PLANNER",
                  "PLAN LIBRARY",
                  "REPAYMENT DETAILS",
                  "COST COMPARISON",
                  "CARD PORTFOLIO",
                ][page]
              }
            </div>
            <h1>
              {
                [
                  <>
                    Credit card <em>calculator</em>
                  </>,
                  "Compare saved plans",
                  "Payment schedule",
                  "EMI comparison",
                  "My cards",
                ][page]
              }
            </h1>
            <p>
              {
                [
                  "Explore your payoff timeline and see how much you could save.",
                  "Plans are stored only in this browser.",
                  "Each row shows one billing cycle in Indian rupees.",
                  "Compare an instalment offer with your current repayment plan.",
                  "Track multiple balances on this device.",
                ][page]
              }
            </p>
          </div>
        </div>
        {issue && <p>Browser storage is unavailable. Changes may be lost.</p>}
        {page === 3 ? (
          <Emi plan={plan} />
        ) : page === 4 ? (
          <WalletView
            plan={plan}
            items={wallet}
            save={setWallet}
            load={(v) => {
              set(v);
              navigate(0);
            }}
          />
        ) : page === 1 ? (
          <section className="scroll">
            {!saved.length ? (
              <p>
                Use Save plan on the calculator to compare payment strategies
                here.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    {[
                      "Plan",
                      "Balance",
                      "APR",
                      "First payment",
                      "Cycles",
                      "Interest",
                      "GST",
                      "Total",
                      "Actions",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {saved.map((s) => {
                    const a = calculate(s);
                    return (
                      <tr key={s.id}>
                        <td>
                          {s.name}
                          <br />
                          <small>{s.issuer}</small>
                        </td>
                        <td>{money(s.balance)}</td>
                        <td>{s.apr}%</td>
                        {a.error ? (
                          <td colSpan={5}>{a.error}</td>
                        ) : (
                          <>
                            <td>{money(a.rows[0].payment)}</td>
                            <td>{a.count}</td>
                            <td>{money(a.interest)}</td>
                            <td>{money(a.tax)}</td>
                            <td>{money(a.paid)}</td>
                          </>
                        )}
                        <td>
                          <div className="row">
                            <button
                              onClick={() => {
                                set(s);
                                navigate(0);
                              }}
                            >
                              Load
                            </button>
                            <button
                              aria-label={"Delete " + s.name}
                              onClick={() => {
                                if (confirm("Delete " + s.name + "?"))
                                  save(saved.filter((v) => v.id !== s.id));
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        ) : page === 2 ? (
          r.error || <Schedule r={r} p={plan} />
        ) : (
          <div className="grid">
            <aside className="stack">
              <div className="between">
                <h2>
                  <SlidersHorizontal size={20} />
                  Card details
                </h2>
                <button className="link" onClick={() => set(initial)}>
                  <RotateCcw size={14} />
                  Reset
                </button>
              </div>
              <label>
                Card preset
                <select
                  value={plan.issuer}
                  onChange={(e) => {
                    const c = cards.find((a) => a.name === e.target.value);
                    if (c)
                      change({
                        issuer: c.name,
                        apr: c.apr,
                        minPaymentPercent: 2,
                        minPaymentFee: c.minPaymentFee,
                        minInterest: c.minInterest,
                        includeCharges: true,
                        gst: 18,
                      });
                    else change({ issuer: "Custom" });
                  }}
                >
                  {cards.map((c) => (
                    <option key={c.name}>{c.name}</option>
                  ))}
                  <option>Custom</option>
                </select>
              </label>
              {card && (
                <small css={{ marginTop: -12 }}>
                  <a
                    css={{ color: "inherit" }}
                    target="_blank"
                    rel="noreferrer"
                    href={card.url}
                  >
                    Issuer terms ↗
                  </a>{" "}
                  · Checked {checked}
                </small>
              )}
              {field("balance", "Outstanding balance (₹)")}
              <div className="pair">
                {field("apr", "Nominal APR (%)", true)}
                <label>
                  Monthly rate
                  <output css={{ padding: "11px 0", fontSize: 16 }}>
                    {Number.isFinite(plan.apr)
                      ? +(plan.apr / 12).toFixed(4) + "%"
                      : "—"}
                  </output>
                </label>
              </div>
              <div>
                <strong>Payment strategy</strong>
                <div className="pair segmented" css={{ marginTop: 8 }}>
                  {(["fixed", "minimum"] as const).map((m) => (
                    <button
                      className={plan.paymentType === m ? "active" : ""}
                      key={m}
                      onClick={() =>
                        change({
                          paymentType: m,
                          fixedPayment:
                            plan.fixedPayment > 0 ? plan.fixedPayment : 4500,
                        })
                      }
                    >
                      {m === "fixed" ? "Fixed amount" : "Minimum due"}
                    </button>
                  ))}
                </div>
              </div>
              {plan.paymentType === "fixed" &&
                field("fixedPayment", "Monthly payment (₹)")}
              {field("additionalPayment", "Extra per cycle (₹)")}
              <details>
                <summary>Interest & minimum due</summary>
                <div className="stack">
                  <label>
                    Interest method
                    <select
                      value={plan.calculationMethod}
                      onChange={(e) =>
                        change({
                          calculationMethod:
                            e.target.value === "daily" ? "daily" : "monthly",
                          billingCycleDays: 30,
                        })
                      }
                    >
                      <option value="monthly">Monthly · APR ÷ 12</option>
                      <option value="daily">Daily · APR ÷ 365 × days</option>
                    </select>
                  </label>
                  {plan.calculationMethod === "daily" &&
                    field("billingCycleDays", "Days per cycle")}
                  <div className="pair">
                    {field("minPaymentPercent", "Balance (%)", true)}
                    {field("minPaymentFee", "Due floor (₹)", true)}
                  </div>
                  <div className="pair">
                    {field("gst", "GST (%)", true)}
                    {field("minInterest", "Min. interest (₹)", true)}
                  </div>
                  <label className="row">
                    <input
                      css={{ width: "auto" }}
                      type="checkbox"
                      checked={plan.includeCharges}
                      onChange={(e) =>
                        change({ includeCharges: e.target.checked }, true)
                      }
                    />
                    Add interest and GST to the percentage due
                  </label>
                </div>
              </details>
              <small>
                The model pays at least the estimated minimum each cycle, then
                adds any extra. The last payment is capped at the amount owed.
              </small>
            </aside>
            {r.error ? (
              <section role="alert">{r.error}</section>
            ) : (
              <Results r={r} p={plan} update={set} ledger={() => navigate(2)} />
            )}
          </div>
        )}
        {page === 0 && !r.error && (
          <button
            className="mobileTotal"
            onClick={() =>
              document
                .querySelector(".summary")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            {money(r.paid)} total · {r.count} cycles ↑
          </button>
        )}
        <footer>
          Regular repayment estimates for an existing revolving purchase
          balance. Assumes cycle-end payments, no new spending, grace period,
          fees, EMIs, overdue or over-limit amounts. GST applies to interest.
          The SBI ₹200 floor follows its published illustration. Verify rates
          and minimum dues against your latest statement. Presets do not update
          automatically.
          <p
            css={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: "1px solid rgba(184, 140, 56, 0.28)",
              fontSize: 12,
              lineHeight: 1.65,
              textAlign: "center",
            }}
          >
            <strong>Disclaimer:</strong> CredWise is a financial technology prototype developed for educational and demonstration purposes. All calculations and projections are indicative and may differ from actual issuer charges. CredWise is not affiliated with any bank or financial institution and does not provide professional financial advice.
          </p>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
