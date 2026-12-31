# CredWise

**Pull requests** [![Pull request checks](https://github.com/Subh2504/CredWise/actions/workflows/pages.yml/badge.svg?event=pull_request)](https://github.com/Subh2504/CredWise/actions/workflows/pages.yml?query=event%3Apull_request) · **Main** [![Main deployment](https://github.com/Subh2504/CredWise/actions/workflows/pages.yml/badge.svg?branch=main&event=push)](https://github.com/Subh2504/CredWise/actions/workflows/pages.yml?query=branch%3Amain+event%3Apush)

CredWise is a browser-based credit card repayment planner. Compare monthly payments, estimate interest and GST, explore EMI offers and export a repayment schedule.

[Open CredWise](https://subh2504.github.io/CredWise/) · [Deployment status](https://github.com/Subh2504/CredWise/actions/workflows/pages.yml)

## Development

Pull requests targeting `main` run the calculation tests, TypeScript checks and Vite build without publishing. Pushes to `main` and manual runs on `main` deploy the tested build to GitHub Pages only after all checks pass.

React, strict TypeScript, Emotion, Lucide and Vite. Use Node 24 and npm. From the extracted CredWise folder run `npm ci`, then `npm run dev`. Open the printed URL. Run `npm test` for calculation tests and `npm run build` for the static dist folder. Serve dist over HTTP or HTTPS. Use HTTPS or localhost for saved plan IDs.

## Data checked 30 December 2026

- [SBI Card terms](https://www.sbicard.com/en/most-important-terms-and-conditions.page) give unsecured 3.75% monthly and secured, Shaurya and Defence 2.75%. Minimum interest ₹25. The ₹200 minimum due floor is drawn from the SBI illustration and is editable.
- [Flipkart Axis Bank revision](https://www.axisbank.com/docs/default-source/default-document-library/credit-cards/terms-and-conditions-for-flipkart.pdf) and [Axis terms](https://www.axis.bank.in/docs/default-source/default-document-library/mitc-credit-cards.pdf) give 3.75% monthly and a ₹100 minimum due floor. No additional finance charge floor is assumed for Axis.
- Nominal annual rate equals monthly rate times 12. For these examples the minimum covers interest, estimated GST at 18% on interest and 2% of opening principal, subject to the floor and capped at total owed. Fixed payments are raised to this minimum before adding extras. GST is rounded per cycle. Confirm statement terms and edit any field to customize.
- These presets are manual snapshots. Recheck the links, update src/presets.ts and the shared defaults in src/model.ts and src/main.tsx, then rerun tests and rebuild. Saved scenarios keep their original assumptions.
- Existing revolving purchases only. No new purchases, cash advances, grace periods, late charges, installments, arrears, over-limit fees or residual interest after payoff. Daily mode uses a constant balance for each configured cycle. Actual statement dates and payment posting can change costs. The score is an illustrative heuristic.
- Browser storage stays on this device and origin. On first use CredWise attempts to read the previous calculator's saved plans on the same origin with tax disabled. No bank connection. Select Schedule > Download PDF to export the active plan.

## V2 dashboard

Use Cards to store calculator snapshots with nicknames on this device. Load, edit, and update each balance manually. No account connections or automatic synchronization. Compare is for saved repayment scenarios. EMI uses sample editable terms, with a reducing balance formula, one-time fee and GST on fee and interest. Verify your actual offer. See [Axis Bank EMI charges](https://www.axis.bank.in/docs/default-source/default-document-library/charges-applicable-on-credit-card-emi-transactions.pdf). The PDF covers the active regular repayment plan.
