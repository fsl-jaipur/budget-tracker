// Currency conversion utilities using frankfurter.app API
import { Transaction } from './calculations';

const API_BASE_URL = 'https://api.frankfurter.app/latest';

// Cache for exchange rates to avoid too many API calls
let rateCache: {
  rates: Record<string, number> | null;
  lastFetched: number | null;
  CACHE_DURATION: number;
} = {
  rates: null,
  lastFetched: null,
  CACHE_DURATION: 30 * 60 * 1000, // 30 minutes
};

export const fetchExchangeRates = async (): Promise<Record<string, number>> => {
  if (rateCache.rates && rateCache.lastFetched) {
    const now = Date.now();
    if (now - rateCache.lastFetched < rateCache.CACHE_DURATION) {
      return rateCache.rates;
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}?from=USD`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Frankfurter returns rates relative to 'base', so rates: { INR: 93.67, ... }
    rateCache.rates = data.rates;
    rateCache.lastFetched = Date.now();

    return data.rates;
  } catch (error) {
    console.error('Error fetching exchange rates from Frankfurter:', error);
    // Fallback to a more recent rate if API fails
    return {
      INR: 93.7,
      USD: 1.0,
    };
  }
};

export const convertUSDToINR = async (usdAmount: number): Promise<number> => {
  try {
    const rates = await fetchExchangeRates();
    return usdAmount * (rates.INR || 93.7);
  } catch (error) {
    console.error('Error converting USD to INR:', error);
    return usdAmount * 93.7;
  }
};

export interface ConvertedBalances {
  balance: number;
  income: number;
  expenses: number;
  exchangeRate: number;
  lastUpdated: string;
}

export const getConvertedBalances = async (
  transactions: Transaction[],
): Promise<ConvertedBalances> => {
  try {
    const rates = await fetchExchangeRates();
    const usdToInrRate = rates.INR || 93.7;

    let totalIncomeINR = 0;
    let totalExpensesINR = 0;

    transactions.forEach(transaction => {
      const amountInINR =
        transaction.currency === 'USD'
          ? transaction.amount * usdToInrRate
          : transaction.amount;

      if (transaction.type === 'income') {
        totalIncomeINR += amountInINR;
      } else if (transaction.type === 'expense') {
        totalExpensesINR += amountInINR;
      }
    });

    const balanceINR = totalIncomeINR - totalExpensesINR;

    return {
      balance: balanceINR,
      income: totalIncomeINR,
      expenses: totalExpensesINR,
      exchangeRate: usdToInrRate,
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error getting converted balances:', error);
    return {
      balance: 0,
      income: 0,
      expenses: 0,
      exchangeRate: 93.7,
      lastUpdated: new Date().toISOString(),
    };
  }
};
