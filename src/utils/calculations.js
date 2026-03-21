// Calculation utilities for budget tracker with multi-currency support

export const SUPPORTED_CURRENCIES = {
  USD: { symbol: '$', code: 'USD', name: 'US Dollar' },
  INR: { symbol: '₹', code: 'INR', name: 'Indian Rupee' }
};

export const calculateBalance = (transactions) => {
  const balances = {};
  
  Object.keys(SUPPORTED_CURRENCIES).forEach(currency => {
    balances[currency] = transactions
      .filter(transaction => transaction.currency === currency)
      .reduce((balance, transaction) => {
        if (transaction.type === 'income') {
          return balance + transaction.amount;
        } else if (transaction.type === 'expense') {
          return balance - transaction.amount;
        }
        return balance;
      }, 0);
  });
  
  return balances;
};

export const calculateTotalIncome = (transactions, currency = null) => {
  const filteredTransactions = currency 
    ? transactions.filter(transaction => transaction.currency === currency)
    : transactions;
    
  return filteredTransactions
    .filter(transaction => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);
};

export const calculateTotalExpenses = (transactions, currency = null) => {
  const filteredTransactions = currency 
    ? transactions.filter(transaction => transaction.currency === currency)
    : transactions;
    
  return filteredTransactions
    .filter(transaction => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);
};

export const formatCurrency = (amount, currency = 'USD') => {
  const currencyInfo = SUPPORTED_CURRENCIES[currency];
  if (!currencyInfo) return amount.toString();
  
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  } else {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(date));
};

export const generateTransactionId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const createTransaction = (type, amount, description, currency = 'USD') => {
  return {
    id: generateTransactionId(),
    type,
    amount: Number(amount),
    description: description.trim(),
    currency,
    date: new Date().toISOString()
  };
};

export const getCurrencyBalances = (transactions) => {
  const balances = {};
  
  Object.keys(SUPPORTED_CURRENCIES).forEach(currency => {
    const currencyTransactions = transactions.filter(t => t.currency === currency);
    balances[currency] = {
      balance: currencyTransactions.reduce((bal, t) => {
        return t.type === 'income' ? bal + t.amount : bal - t.amount;
      }, 0),
      income: calculateTotalIncome(currencyTransactions),
      expenses: calculateTotalExpenses(currencyTransactions),
      count: currencyTransactions.length
    };
  });
  
  return balances;
};