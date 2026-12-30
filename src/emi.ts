export function emi(
  balance: number,
  apr: number,
  months: number,
  fee: number,
  gst: number,
) {
  if (
    ![balance, apr, months, fee, gst].every(Number.isFinite) ||
    !Number.isInteger(months) ||
    months < 1 ||
    months > 120 ||
    apr < 0 ||
    apr > 100 ||
    fee < 0 ||
    fee > 1e9 ||
    gst < 0 ||
    gst > 100 ||
    balance <= 0
  )
    return null;
  const rate = apr / 1200;
  const installment = rate
    ? (balance * rate) / -Math.expm1(-months * Math.log1p(rate))
    : balance / months;
  const interest = Math.max(0, installment * months - balance);
  const tax = ((fee + interest) * gst) / 100;
  return { installment, interest, tax, total: balance + fee + interest + tax };
}
