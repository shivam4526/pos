// Indian Currency Formatting Utilities
export const formatIndianCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatIndianCurrencyCompact = (amount: number): string => {
  if (amount >= 10000000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}K`;
  } else if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  } else {
    return formatIndianCurrency(amount);
  }
};

export const getIndianCurrencySymbol = (): string => '₹';

// Convert USD to INR (assuming 1 USD = 83 INR)
export const convertUSDToINR = (usdAmount: number): number => {
  return usdAmount * 83;
};

export const formatPriceDisplay = (price: number, showConversion: boolean = false): string => {
  const inrAmount = convertUSDToINR(price);
  if (showConversion) {
    return `${formatIndianCurrency(inrAmount)} (≈ $${price.toFixed(2)})`;
  }
  return formatIndianCurrency(inrAmount);
};
