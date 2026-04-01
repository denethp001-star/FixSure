// ===============================
// COMMISSION CALCULATOR
// ===============================

const DEFAULT_COMMISSION_RATE = 0.1; // 10%

export const calculateCommission = (amount, rate = DEFAULT_COMMISSION_RATE) => {
  const safeAmount = Number(amount) || 0;

  if (safeAmount <= 0) {
    return {
      amount: 0,
      commission: 0,
      workerReceive: 0,
    };
  }

  const commission = Number((safeAmount * rate).toFixed(2));
  const workerReceive = Number((safeAmount - commission).toFixed(2));

  return {
    amount: safeAmount,
    commission,
    workerReceive,
  };
};

// ===============================
// OPTIONAL: FORMAT DISPLAY
// ===============================

export const formatCurrency = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};