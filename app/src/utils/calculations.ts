// Calculation utilities for budget tracker with multi-currency support

export interface CurrencyInfo {
  symbol: string;
  code: string;
  name: string;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  currency: 'USD' | 'INR';
  date: string;
}

export const SUPPORTED_CURRENCIES: Record<string, CurrencyInfo> = {
  USD: { symbol: '$', code: 'USD', name: 'US Dollar' },
  INR: { symbol: '₹', code: 'INR', name: 'Indian Rupee' },
};

export const calculateBalance = (transactions: Transaction[]): Record<string, number> => {
  const balances: Record<string, number> = {};

  Object.keys(SUPPORTED_CURRENCIES).forEach(currency => {
    balances[currency] = transactions
      .filter(t => t.currency === currency)
      .reduce((balance, t) => {
        if (t.type === 'income') return balance + t.amount;
        if (t.type === 'expense') return balance - t.amount;
        return balance;
      }, 0);
  });

  return balances;
};

export const calculateTotalIncome = (
  transactions: Transaction[],
  currency: string | null = null,
): number => {
  const filtered = currency ? transactions.filter(t => t.currency === currency) : transactions;
  return filtered.filter(t => t.type === 'income').reduce((total, t) => total + t.amount, 0);
};

export const calculateTotalExpenses = (
  transactions: Transaction[],
  currency: string | null = null,
): number => {
  const filtered = currency ? transactions.filter(t => t.currency === currency) : transactions;
  return filtered.filter(t => t.type === 'expense').reduce((total, t) => total + t.amount, 0);
};

export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  const currencyInfo = SUPPORTED_CURRENCIES[currency];
  if (!currencyInfo) return amount.toString();

  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  } else {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }
};

export const formatDate = (date: string): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
};

export const generateTransactionId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const createTransaction = (
  type: 'income' | 'expense',
  amount: number,
  description: string,
  category: string = 'Other',
  currency: 'USD' | 'INR' = 'USD',
): Transaction => {
  return {
    id: generateTransactionId(),
    type,
    amount: Number(amount),
    description: description.trim(),
    category: category.trim(),
    currency,
    date: new Date().toISOString(),
  };
};

export const getCurrencyBalances = (
  transactions: Transaction[],
): Record<string, { balance: number; income: number; expenses: number; count: number }> => {
  const balances: Record<
    string,
    { balance: number; income: number; expenses: number; count: number }
  > = {};

  Object.keys(SUPPORTED_CURRENCIES).forEach(currency => {
    const currencyTransactions = transactions.filter(t => t.currency === currency);
    balances[currency] = {
      balance: currencyTransactions.reduce(
        (bal, t) => (t.type === 'income' ? bal + t.amount : bal - t.amount),
        0,
      ),
      income: calculateTotalIncome(currencyTransactions),
      expenses: calculateTotalExpenses(currencyTransactions),
      count: currencyTransactions.length,
    };
  });

  return balances;
};
