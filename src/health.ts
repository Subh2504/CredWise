export const calculateHealthMetrics = (
  balance: number,
  totalInterest: number,
  monthsNeeded: number,
  isInfinite: boolean,
  apr: number,
) => {
  if (balance <= 0) {
    return {
      healthScore: 100,
      interestBurden: 0,
      riskLevel: "Low",
      efficiencyScore: 100,
    };
  }

  // 1. Repayment Efficiency Score: (Starting Balance / Total Paid) * 100
  const totalPaid = balance + totalInterest;
  const efficiencyScore = Math.max(
    0,
    Math.round((balance / totalPaid) * 10000) / 100,
  );

  // 2. Interest Burden Index: Total Interest Paid / Starting Balance
  const interestBurden = Math.round((totalInterest / balance) * 100) / 100;

  // 3. Debt Health Score (0-100)
  let healthScore = 100;
  if (isInfinite) {
    healthScore = 0;
  } else {
    // Interest penalty: 0 to 60 points deducted
    const burdenPenalty = Math.min(60, interestBurden * 50);

    // Time penalty: 0 to 30 points deducted (based on years to pay off, e.g. 5 years is max penalty)
    const years = monthsNeeded / 12;
    const timePenalty = Math.min(30, (years / 5) * 30);

    // APR penalty: high APR is riskier
    const aprPenalty = Math.min(10, Math.max(0, (apr - 10) / 2));

    healthScore = Math.max(
      0,
      Math.round(100 - burdenPenalty - timePenalty - aprPenalty),
    );
  }

  // 4. Risk Level
  let riskLevel = "Low";
  if (isInfinite || apr > 25 || monthsNeeded > 60) {
    riskLevel = "High";
  } else if (apr > 15 || monthsNeeded > 24) {
    riskLevel = "Medium";
  }

  return {
    healthScore,
    interestBurden,
    riskLevel,
    efficiencyScore,
  };
};
