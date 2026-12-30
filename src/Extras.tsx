import { useState } from "react";
import { CreditCard, Trash2, Plus, ArrowRight, Percent } from "lucide-react";
import { type Plan, type Saved, calculate } from "./model";
import { money } from "./results";
import { emi } from "./emi";
export function Emi({ plan }: { plan: Plan }) {
  const [months, setMonths] = useState(12);
  const [apr, setApr] = useState(18);
  const [fee, setFee] = useState(500);
  const offer = emi(plan.balance, apr, months, fee, plan.gst);
  const r = calculate(plan);
  if (r.error)
    return <section>Correct the calculator inputs first. {r.error}</section>;
  const delta = offer ? Math.round((r.paid - offer.total) * 100) / 100 : 0;
  return (
    <div className="grid">
      <aside className="stack">
        <h2>
          <Percent size={20} />
          EMI offer
        </h2>
        <p>
          Converting {money(plan.balance)} from the calculator. Replace the
          sample terms with your own offer.
        </p>
        <label>
          Annual reducing rate (%)
          <input
            type="number"
            value={Number.isFinite(apr) ? apr : ""}
            onChange={(e) => setApr(e.target.valueAsNumber)}
          />
        </label>
        <label>
          Term in months
          <input
            type="number"
            value={Number.isFinite(months) ? months : ""}
            onChange={(e) => setMonths(e.target.valueAsNumber)}
          />
        </label>
        <div className="row wrap">
          {[6, 12, 18, 24].map((n) => (
            <button
              key={n}
              className={months === n ? "active" : ""}
              onClick={() => setMonths(n)}
            >
              {n}m
            </button>
          ))}
        </div>
        <label>
          One-time fee before GST (₹)
          <input
            type="number"
            value={Number.isFinite(fee) ? fee : ""}
            onChange={(e) => setFee(e.target.valueAsNumber)}
          />
        </label>
        <small>
          Includes {plan.gst}% GST on interest and fees. Assumes equal monthly
          periods and no partial first period or early closure.
        </small>
      </aside>
      {offer ? (
        <section className="stack">
          <h2>Monthly EMI before tax</h2>
          <div className="figure">{money(offer.installment)}</div>
          <div className="soft">
            {delta === 0
              ? "Both options cost the same."
              : (delta > 0 ? "EMI" : "Regular payments") +
                " could save " +
                money(Math.abs(delta)) +
                " in total."}
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Breakdown</th>
                  <th>Current plan</th>
                  <th>EMI</th>
                </tr>
              </thead>
              <tbody>
                {["Duration", "Interest", "Fee", "GST", "Total paid"].map(
                  (key, i) => (
                    <tr key={key}>
                      <td>{key}</td>
                      <td>
                        {
                          [
                            r.count + " cycles",
                            money(r.interest),
                            money(0),
                            money(r.tax),
                            money(r.paid),
                          ][i]
                        }
                      </td>
                      <td>
                        {
                          [
                            months + " months",
                            money(offer.interest),
                            money(fee),
                            money(offer.tax),
                            money(offer.total),
                          ][i]
                        }
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section role="alert">
          Use 1–120 whole months, a rate of 0–100% and a non-negative fee up to
          ₹1 billion.
        </section>
      )}
    </div>
  );
}

export function WalletView({
  plan,
  items,
  save,
  load,
}: {
  plan: Plan;
  items: Saved[];
  save: (items: Saved[]) => void;
  load: (p: Plan) => void;
}) {
  const [name, setName] = useState("");
  const r = calculate(plan);
  const data = items.map((p) => ({ ...p, r: calculate(p) }));
  return (
    <section className="stack">
      <div className="between">
        <div>
          <small>Total outstanding · {items.length} cards</small>
          <div className="figure">
            {money(items.reduce((a, b) => a + b.balance, 0))}
          </div>
        </div>
        <div>
          <small>Combined first payments</small>
          <h2>{money(data.reduce((a, b) => a + b.r.rows[0].payment, 0))}</h2>
        </div>
      </div>
      <form
        className="row wrap"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || r.error) return;
          save([
            ...items,
            { ...plan, id: crypto.randomUUID(), name: name.trim() },
          ]);
          setName("");
        }}
      >
        <input
          css={{ maxWidth: 300 }}
          placeholder="Nickname, e.g. Travel"
          aria-label="Card nickname"
          maxLength={32}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button disabled={!!r.error || !name.trim()} className="primary">
          <Plus size={16} />
          Add current card
        </button>
      </form>
      <p>
        {r.error ||
          plan.issuer +
            " · " +
            money(plan.balance) +
            " at " +
            plan.apr +
            "% APR"}
        . Use nicknames only. Never enter card numbers. To edit a card, load it,
        change the calculator inputs, then return here and update it.
      </p>
      <div
        css={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))",
          gap: 15,
        }}
      >
        {data.map((item, i) => (
          <section
            key={item.id}
            className="stack"
            css={{
              background: [
                "linear-gradient(125deg,#353535,#94703b)",
                "linear-gradient(125deg,#353535,#575757)",
                "linear-gradient(125deg,#353535,#634a26)",
              ][i % 3],
              color: "white",
              "& small,& h2 svg": { color: "#ffe4a1" },
              "& button": { padding: 8, fontSize: 12 },
            }}
          >
            <h2 css={{ overflowWrap: "anywhere" }}>
              <CreditCard />
              {item.name}
            </h2>
            <div>
              <small>
                {item.issuer} · {item.apr}%
              </small>
              <h2 css={{ fontSize: 27 }}>{money(item.balance)}</h2>
              <small>
                {item.r.count} cycles · First payment{" "}
                {money(item.r.rows[0].payment)}
              </small>
            </div>
            <div className="row wrap">
              <button onClick={() => load(items[i])}>
                Load <ArrowRight size={14} />
              </button>
              <button
                disabled={!!r.error}
                onClick={() => {
                  if (
                    confirm(
                      "Replace " +
                        item.name +
                        " with the current calculator values?",
                    )
                  )
                    save(
                      items.map((v) =>
                        v.id === item.id
                          ? { ...plan, name: v.name, id: v.id }
                          : v,
                      ),
                    );
                }}
              >
                Update
              </button>
              <button
                aria-label={"Remove " + item.name}
                onClick={() => {
                  if (confirm("Remove " + item.name + "?"))
                    save(items.filter((v) => v.id !== item.id));
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
