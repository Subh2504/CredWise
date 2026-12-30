import { Wifi, CalendarClock, Wallet, ReceiptText } from "lucide-react";
import type { Plan, Result } from "./model";
import { money } from "./results";

export function Visual({ p }: { p: Plan }) {
  return (
    <div className="art" aria-hidden>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 850 340"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ribbon">
            <stop stopColor="#b88c38" stopOpacity="0" />
            <stop offset=".4" stopColor="#cca454" />
            <stop offset=".7" stopColor="#ffe8af" />
            <stop offset="1" stopColor="#b88c38" />
          </linearGradient>
        </defs>
        {Array.from({ length: 64 }, (_, n) => (
          <path
            key={n}
            fill="none"
            stroke="url(#ribbon)"
            strokeWidth=".85"
            opacity={0.4 + n / 145}
            d={`M0 ${230 + n * 2} C190 ${230 - n * 3},220 ${390 - 5 * n},440 ${140 + n * 2} S690 ${290 - n * 6},880 ${22 + n * 2.4}`}
          />
        ))}
      </svg>
      <div className="plastic">
        <svg
          className="texture"
          viewBox="0 0 320 194"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="foil" x2="1" y2=".8">
              <stop stopColor="#ffe8af" />
              <stop offset=".35" stopColor="#cca454" />
              <stop offset=".78" stopColor="#ffe4a1" />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
          </defs>
          {Array.from({ length: 70 }, (_, n) => (
            <path
              key={n}
              fill="none"
              stroke="url(#foil)"
              strokeWidth="1"
              opacity=".5"
              d={`M${82 + n * 2} 220 Q${290 - n * 2} ${190 - n * 3} 340 ${-40 + n * 3}`}
            />
          ))}
        </svg>
        <div className="between">
          <strong>CredWise</strong>
          <Wifi css={{ transform: "rotate(90deg)" }} />
        </div>
        <svg width="41" height="31" viewBox="0 0 41 31">
          <rect x="1" y="1" width="39" height="29" rx="6" fill="url(#foil)" />
          <path
            d="M1 11H14L19 5H25V25H17L14 20H1M25 11H40M25 20H40M14 11V20M19 5V1M17 25V30"
            fill="none"
            stroke="#585858"
          />
        </svg>
        <div>
          <div css={{ fontSize: 10, letterSpacing: 1.6, opacity: 0.86 }}>
            CURRENT BALANCE
          </div>
          <div className="between">
            <b>{Number.isFinite(p.balance) ? money(p.balance) : "—"}</b>
            <span>{Number.isFinite(p.apr) ? p.apr + "% APR" : ""}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Summary({ r, p }: { r: Result; p: Plan }) {
  const a = (p.balance / r.paid) * 100,
    b = ((p.balance + r.interest) / r.paid) * 100;
  const breakdown = [
    ["Principal", p.balance, "#edc96e"],
    ["Interest", r.interest, "#b9b9b9"],
    ["GST", r.tax, "#767676"],
  ] as const;
  return (
    <section className="summary" aria-live="polite">
      <div className="between">
        <h2>Repayment overview</h2>
        <span className="live">●　Live estimate</span>
      </div>
      <div className="overview">
        <div>
          <small>Estimated total repayment</small>
          <div className="figure">{money(r.paid)}</div>
          <div className="row">
            <CalendarClock size={18} color="#edc96e" />
            <strong>
              {r.count}{" "}
              {p.calculationMethod === "daily"
                ? "cycles"
                : r.count === 1
                  ? "month"
                  : "months"}
            </strong>{" "}
            to pay off
          </div>
        </div>
        <div className="row split">
          <div
            className="donut"
            css={{
              background: `conic-gradient(#edc96e ${a}%,#b9b9b9 ${a}% ${b}%,#767676 ${b}%)`,
            }}
          >
            <div>
              <b>{Math.round(a)}%</b>
              <small>Principal</small>
            </div>
          </div>
          <div className="key">
            {breakdown.map(([title, value, color]) => (
              <div key={title} className="between">
                <small>
                  <i className="dot" css={{ background: color }} />
                  {title}
                </small>
                <strong>{money(value)}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="metrics">
        {[<ReceiptText />, <Wallet />, <CalendarClock />].map((icon, i) => (
          <div key={i} className="row">
            <span>{icon}</span>
            <div>
              <small>
                {["Interest + GST", "First payment", "Final payment"][i]}
              </small>
              <b>
                {money(
                  [
                    r.interest + r.tax,
                    r.rows[0].payment,
                    r.rows.at(-1)!.payment,
                  ][i],
                )}
              </b>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
