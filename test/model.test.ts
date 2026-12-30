import test from "node:test";
import assert from "node:assert/strict";
import { initial, calculate } from "../src/model.ts";
test("SBI revolving purchase example", () => {
  const a = calculate({ ...initial, paymentType: "minimum" });
  assert.equal(a.rows[0].interest, 1875);
  assert.equal(a.rows[0].tax, 337.5);
  assert.equal(a.rows[0].payment, 3212.5);
  assert.equal(a.rows.at(-1)?.balance, 0);
});
test("daily 10 days at 36.5%", () =>
  assert.equal(
    calculate({
      ...initial,
      balance: 10000,
      apr: 36.5,
      calculationMethod: "daily",
      billingCycleDays: 10,
    }).rows[0].interest,
    100,
  ));
test("one paisa left after payment", () =>
  assert.equal(
    calculate({ ...initial, apr: 0, balance: 4500.01 }).rows[1].payment,
    0.01,
  ));
test("payment below charges", () =>
  assert.ok(
    calculate({ ...initial, includeCharges: false, fixedPayment: 50 }).error,
  ));
test("invalid balance", () =>
  assert.ok(calculate({ ...initial, balance: NaN }).error));
test("minimum payment floor", () =>
  assert.equal(
    calculate({
      ...initial,
      balance: 1000,
      minInterest: 0,
      minPaymentFee: 100,
      paymentType: "minimum",
    }).rows[0].payment,
    100,
  ));
test("totals reconcile to paise", () => {
  for (const balance of [100, 12345.67, 99999, 500000]) {
    const a = calculate({ ...initial, balance });
    assert.equal(a.error, "");
    assert.equal(
      Math.round(a.paid * 100),
      Math.round((a.interest + a.tax + balance) * 100),
    );
  }
});
import { emi } from "../src/emi.ts";
test("zero rate EMI with fee and tax", () =>
  assert.equal(emi(12000, 0, 12, 500, 18)?.total, 12590));
test("reducing balance EMI", () =>
  assert.equal(emi(100000, 12, 12, 0, 0)?.installment.toFixed(2), "8884.88"));
test("reject fractional EMI periods", () =>
  assert.equal(emi(100000, 12, 2.5, 0, 0), null));
