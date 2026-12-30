export const example = {
  balance: 50000,
  apr: 45,
  minPaymentPercent: 2,
  minPaymentFee: 200,
  minInterest: 25,
  gst: 18,
  fixedPayment: 4500,
  additionalPayment: 0,
  billingCycleDays: 30,
};
export type Fields = typeof example;
export type Plan = Fields & {
  issuer: string;
  includeCharges: boolean;
  paymentType: "fixed" | "minimum";
  calculationMethod: "monthly" | "daily";
};
export const initial: Plan = {
  ...example,
  issuer: "SBI Card · Unsecured",
  includeCharges: true,
  paymentType: "fixed",
  calculationMethod: "monthly",
};
export type Saved = Plan & { name: string; id: string };
export function normalize(p: Plan): Plan {
  const mode = String(p.paymentType);
  return {
    ...p,
    issuer: "Custom",
    gst: 0,
    minInterest: 0,
    includeCharges: false,
    paymentType: mode.startsWith("fixed") ? "fixed" : "minimum",
    additionalPayment: mode.endsWith("Extra") ? Number(p.additionalPayment) : 0,
  };
}
export type Row = {
  cycle: number;
  opening: number;
  tax: number;
  interest: number;
  principal: number;
  payment: number;
  balance: number;
  accrued: number;
};
export function calculate(p: Plan) {
  const rows: Row[] = [];
  let error = "",
    paid = 0,
    accrued = 0,
    taxTotal = 0;
  for (const key of Object.keys(example) as (keyof Fields)[]) {
    const n = p[key];
    if (
      !Number.isFinite(n) ||
      n < 0 ||
      n > 1e9 ||
      Math.abs(n * 100 - Math.round(n * 100)) > 0.0001
    )
      error =
        "Enter non-negative numbers up to ₹1 billion with at most two decimal places.";
  }
  if (p.balance <= 0 || (p.paymentType === "fixed" && p.fixedPayment <= 0))
    error = "Enter a positive balance and payment.";
  if (p.gst > 100 || p.apr > 100 || p.minPaymentPercent > 100)
    error = "Rates must be between 0 and 100%.";
  if (
    !Number.isInteger(p.billingCycleDays) ||
    p.billingCycleDays < 1 ||
    p.billingCycleDays > 31
  )
    error = "Choose a cycle of 1 to 31 whole days.";
  // Money is carried in integer paise between payments.
  let remaining = Math.round(p.balance * 100);
  const rate =
    (p.apr / (p.calculationMethod === "monthly" ? 1200 : 36500)) *
    (p.calculationMethod === "daily" ? p.billingCycleDays : 1);
  while (!error && remaining > 0 && rows.length < 600) {
    const opening = remaining;
    const interest = rate
      ? Math.max(
          Math.round(p.minInterest * 100),
          Math.round(opening * rate + 1e-8),
        )
      : 0;
    const tax = Math.round((interest * p.gst) / 100 + 1e-8);
    const charges = interest + tax;
    const min = Math.max(
      (p.includeCharges ? charges : 0) +
        Math.round((opening * p.minPaymentPercent) / 100 + 1e-8),
      Math.round(p.minPaymentFee * 100),
    );
    const payment = Math.min(
      opening + charges,
      Math.max(
        min,
        p.paymentType === "fixed" ? Math.round(p.fixedPayment * 100) : 0,
      ) + Math.round(p.additionalPayment * 100),
    );
    if (payment <= charges) {
      error =
        "Payment must exceed cycle charges of ₹" +
        (charges / 100).toFixed(2) +
        ". Increase the payment or add extra.";
      break;
    }
    remaining -= payment - charges;
    taxTotal += tax;
    paid += payment;
    accrued += interest;
    rows.push({
      cycle: rows.length + 1,
      tax: tax / 100,
      opening: opening / 100,
      interest: interest / 100,
      principal: (payment - charges) / 100,
      payment: payment / 100,
      balance: remaining / 100,
      accrued: accrued / 100,
    });
  }
  if (!error && remaining)
    error = "This plan exceeds 600 cycles. Try a larger payment.";
  return {
    error,
    tax: taxTotal / 100,
    rows,
    paid: paid / 100,
    interest: accrued / 100,
    count: rows.length,
  };
}
export type Result = ReturnType<typeof calculate>;
