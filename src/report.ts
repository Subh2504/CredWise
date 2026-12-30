import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Plan, Result } from "./model";
export async function report(p: Plan, r: Result) {
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const fmt = (x: number) => x.toFixed(2);
  for (let start = 0; start < r.count; start += 28) {
    const page = doc.addPage([650, 842]);
    const text = (s: string, x: number, y: number, size = 10, strong = false) =>
      page.drawText(s, {
        x,
        y,
        size,
        font: strong ? bold : regular,
        color: rgb(0.13, 0.12, 0.3),
      });
    text("CredWise   /   Repayment plan", 32, 790, 22, true);
    text(
      p.issuer +
        "   |   " +
        p.apr +
        "% APR   |   " +
        p.paymentType +
        "   |   " +
        (p.calculationMethod === "daily"
          ? p.billingCycleDays + " days per cycle"
          : "Monthly") +
        "   |   " +
        p.gst +
        "% GST",
      32,
      762,
    );
    text(
      "INR " +
        fmt(p.balance) +
        " opening     /     " +
        r.count +
        " cycles     /     INR " +
        fmt(r.paid) +
        " total",
      32,
      732,
      13,
      true,
    );
    text(
      "Interest " +
        fmt(r.interest) +
        "     GST " +
        fmt(r.tax) +
        "     Extra per cycle " +
        fmt(p.additionalPayment),
      32,
      707,
    );
    function line(values: string[], y: number, header = false) {
      values.forEach((s, i) =>
        text(
          s,
          [64, 155, 244, 322, 415, 507, 614][i] -
            (header ? bold : regular).widthOfTextAtSize(s, 10),
          y,
          10,
          header,
        ),
      );
    }
    line(
      [
        "Cycle",
        "Opening",
        "Interest",
        "GST",
        "Principal",
        "Payment",
        "Balance",
      ],
      668,
      true,
    );
    r.rows
      .slice(start, start + 28)
      .forEach((a, i) =>
        line(
          [
            String(a.cycle),
            ...[
              a.opening,
              a.interest,
              a.tax,
              a.principal,
              a.payment,
              a.balance,
            ].map(fmt),
          ],
          645 - i * 20,
        ),
      );
    text(
      "Estimates in INR. Assumes no new transactions or fees. Verify your statement.",
      32,
      48,
      9,
    );
    text(
      "Page " + (start / 28 + 1) + " / " + Math.ceil(r.count / 28),
      545,
      48,
      9,
    );
  }
  return doc.save();
}
