// Currency conversion utilities using exchange rate API

const API_BASE_URL = 'https://api.exchangerate-api.com/v4/latest';

// Cache for exchange rates to avoid too many API calls
let rateCache = {
  rates: null,
  lastFetched: null,
  CACHE_DURATION: 5 * 60 * 1000 // 5 minutes
};

export const fetchExchangeRates = async () => {
  // Check if we have cached rates that are still fresh
  if (rateCache.rates && rateCache.lastFetched) {
    const now = Date.now();
    if (now - rateCache.lastFetched < rateCache.CACHE_DURATION) {
      return rateCache.rates;
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}/USD`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Cache the rates
    rateCache.rates = data.rates;
    rateCache.lastFetched = Date.now();
    
    return data.rates;
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    
    // Fallback to approximate rate if API fails
    return {
      INR: 83.0, // Approximate USD to INR rate as fallback
      USD: 1.0
    };
  }
};

export const convertUSDToINR = async (usdAmount) => {
  try {
    const rates = await fetchExchangeRates();
    return usdAmount * (rates.INR || 83.0);
  } catch (error) {
    console.error('Error converting USD to INR:', error);
    // Fallback conversion rate
    return usdAmount * 83.0;
  }
};

export const getConvertedBalances = async (transactions) => {
  try {
    const rates = await fetchExchangeRates();
    const usdToInrRate = rates.INR || 83.0;
    
    let totalIncomeINR = 0;
    let totalExpensesINR = 0;
    
    transactions.forEach(transaction => {
      const amountInINR = transaction.currency === 'USD' 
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
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error getting converted balances:', error);
    return {
      balance: 0,
      income: 0,
      expenses: 0,
      exchangeRate: 83.0,
      lastUpdated: new Date().toISOString()
    };
  }
};