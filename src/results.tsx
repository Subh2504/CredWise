import { report } from "./report";
import { Summary } from "./Visual";
import { useState } from "react";
import { ChartSpline, Zap, ArrowRight, Download, Printer } from "lucide-react";
import { calculate, type Plan, type Result } from "./model";
import { calculateHealthMetrics } from "./health";
export const money = (x: number) =>
  "₹" + x.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export function Chart({ r, p }: { r: Result; p: Plan }) {
  const [mode, setMode] = useState("Balance");
  const [hover, setHover] = useState<number | null>(null);
  const values =
    mode === "Balance"
      ? [p.balance, ...r.rows.map((x) => x.balance)]
      : [0, ...r.rows.map((x) => x.accrued)];
  const max = Math.max(1, ...values);
  const x = (n: number) => (n * 560) / r.count;
  const y = (v: number) => 158 - (150 * v) / max;
  const points = values.map((v, i) => x(i) + "," + y(v)).join(" ");
  const i = Math.min(hover ?? Math.floor(r.count / 2), r.count);
  const ticks = Math.min(4, r.count);
  return (
    <section>
      <div className="between">
        <h2>
          <ChartSpline size={21} />
          Repayment timeline
        </h2>
        <select
          aria-label="Chart metric"
          css={{ width: "auto", padding: 8 }}
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option>Balance</option>
          <option>Interest to date</option>
          <option>Payment split</option>
        </select>
      </div>
      <div css={{ marginTop: 14, marginBottom: 14 }}>
        <span className="dot" css={{ background: "#edc96e" }} />
        <small>
          Cycle {i} ·{" "}
          {mode === "Payment split"
            ? i
              ? "Principal " +
                money(r.rows[i - 1].principal) +
                " / Charges " +
                money(r.rows[i - 1].interest + r.rows[i - 1].tax)
              : "Principal (gold) / Charges (grey)"
            : money(values[i])}
        </small>
      </div>
      <svg
        viewBox="-87 -5 668 198"
        width="100%"
        role="img"
        aria-label={mode + " over " + r.count + " cycles"}
        onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setHover(
            Math.max(
              0,
              Math.round(
                ((((e.clientX - box.left) / box.width) * 668 - 87) / 560) *
                  r.count,
              ),
            ),
          );
        }}
      >
        <defs>
          <linearGradient id="fill" x2="0" y2="1">
            <stop stopColor="#edc96e" stopOpacity=".27" />
            <stop offset="1" stopColor="#edc96e" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((j) => {
          const v =
            ((mode === "Payment split"
              ? Math.max(...r.rows.map((a) => a.payment))
              : max) *
              j) /
            3;
          return (
            <g key={j} transform={"translate(0," + (158 - j * 50) + ")"}>
              <path
                d="M0 0H560"
                stroke="currentColor"
                opacity=".14"
                strokeDasharray="4 4"
              />
              <text
                x="-10"
                y="4"
                textAnchor="end"
                fontSize="12"
                fill="currentColor"
                opacity=".7"
              >
                ₹
                {Intl.NumberFormat("en-IN", {
                  notation: "compact",
                  maximumFractionDigits: 1,
                }).format(v)}
              </text>
            </g>
          );
        })}
        {mode === "Payment split" ? (
          r.rows.map((a) => {
            const scale = 150 / r.rows[0].payment;
            return (
              <g
                key={a.cycle}
                transform={"translate(" + x(a.cycle - 0.9) + ",0)"}
              >
                <rect
                  width={x(0.8)}
                  height={scale * a.payment}
                  y={158 - scale * a.payment}
                  fill="#767676"
                />
                <rect
                  width={x(0.8)}
                  height={scale * a.principal}
                  y={158 - scale * a.principal}
                  fill="#edc96e"
                />
              </g>
            );
          })
        ) : (
          <>
            <polygon
              points={"0,158 " + points + " 560,158"}
              fill="url(#fill)"
            />
            <polyline
              points={points}
              fill="none"
              stroke="#edc96e"
              strokeWidth="3"
            />
            <path
              d={"M" + x(i) + " " + y(values[i]) + "V158"}
              stroke="#cca454"
              strokeDasharray="4 3"
            />
            {values.map(
              (v, j) =>
                r.count <= 25 && (
                  <circle
                    key={j}
                    cx={x(j)}
                    cy={y(v)}
                    r="3"
                    fill="white"
                    stroke="#edc96e"
                    strokeWidth="2"
                  />
                ),
            )}
            <circle cx={x(i)} cy={y(values[i])} r="10" fill="#edc96e33" />
            <circle
              cx={x(i)}
              cy={y(values[i])}
              r="5"
              fill="#edc96e"
              stroke="white"
              strokeWidth="2"
            />
          </>
        )}
        {Array.from({ length: ticks + 1 }, (_, k) =>
          Math.round((k * r.count) / ticks),
        ).map((n) => (
          <text
            key={n}
            textAnchor="middle"
            x={x(n)}
            y={181}
            fontSize="12"
            fill="currentColor"
            opacity=".7"
          >
            {n}
          </text>
        ))}
      </svg>
    </section>
  );
}
export function Results({
  r,
  p,
  update,
  ledger,
}: {
  r: Result;
  p: Plan;
  update: (p: Plan) => void;
  ledger: () => void;
}) {
  const [extra, set] = useState(1000);
  const next = { ...p, additionalPayment: p.additionalPayment + extra };
  const faster = calculate(next);
  const health = calculateHealthMetrics(
    p.balance,
    r.interest + r.tax,
    r.count,
    false,
    p.apr,
  );
  return (
    <div className="stack">
      <Summary r={r} p={p} />
      <Chart p={p} r={r} />
      <section className="stack">
        <div className="between">
          <h2>
            <Zap size={20} />
            Pay off sooner
          </h2>
          <div className="row wrap">
            {[500, 1000, 2000].map((n) => (
              <button
                key={n}
                className={n === extra ? "active" : ""}
                onClick={() => set(n)}
              >
                +{money(n)}
              </button>
            ))}
          </div>
        </div>
        <div className="soft between">
          {faster.error || (
            <>
              Save {money(r.interest - faster.interest)} in interest and{" "}
              {r.count - faster.count} cycles with {money(extra)} more per
              cycle.
              <button className="primary" onClick={() => update(next)}>
                Apply <ArrowRight size={15} />
              </button>
            </>
          )}
        </div>
        <details>
          <summary>Plan health · {health.healthScore}/100</summary>Interest
          equals {((100 * r.interest) / p.balance).toFixed(1)}% of the opening
          balance. This illustrative score uses interest burden, APR and
          duration, including GST in the score. It is unrelated to your credit
          bureau score.
        </details>
        <button onClick={ledger}>
          View payment schedule <ArrowRight size={16} />
        </button>
      </section>
    </div>
  );
}
export function Schedule({ r, p }: { r: Result; p: Plan }) {
  const data = r.rows.map((a) => [
    a.cycle,
    a.opening,
    a.interest,
    a.tax,
    a.principal,
    a.payment,
    a.balance,
    a.accrued,
  ]);
  const headings = [
    "Cycle",
    "Opening",
    "Interest",
    "GST",
    "Principal",
    "Payment",
    "Balance",
    "Interest to date",
  ];
  function download() {
    const url = URL.createObjectURL(
      new Blob([[headings, ...data].map((row) => row.join(",")).join("\r\n")], {
        type: "text/csv",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "CredWise-INR.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <section className="stack">
      <div className="between">
        <strong>
          {money(p.balance)} at {p.apr}% APR · {r.count} cycles ·{" "}
          {money(r.paid)} total
        </strong>
        <div className="row wrap">
          <button
            className="primary"
            onClick={async () => {
              const bytes = await report(p, r);
              const link = document.createElement("a");
              link.href = URL.createObjectURL(
                new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
              );
              link.download = "CredWise-plan.pdf";
              link.click();
              setTimeout(() => URL.revokeObjectURL(link.href), 5000);
            }}
          >
            <Download size={16} />
            Download PDF
          </button>
          <button onClick={download}>
            <Download size={16} />
            CSV
          </button>
          <button onClick={() => window.print()}>
            <Printer size={16} />
            Print
          </button>
        </div>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {headings.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row[0]}>
                {row.map((v, i) => (
                  <td key={i}>{i ? money(v) : v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
