import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { formatCurrency, Transaction } from '../utils/calculations';
import { getConvertedBalances, ConvertedBalances } from '../utils/currencyConverter';
import { ThemeColors } from '../constants/theme';

interface BalanceProps {
  transactions: Transaction[];
  theme: ThemeColors;
}

function Balance({ transactions, theme }: BalanceProps) {
  const [convertedData, setConvertedData] = useState<ConvertedBalances>({
    balance: 0,
    income: 0,
    expenses: 0,
    exchangeRate: 93.7,
    lastUpdated: null as unknown as string,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchConvertedBalances = async () => {
      if (transactions.length === 0) {
        setConvertedData({
          balance: 0,
          income: 0,
          expenses: 0,
          exchangeRate: 93.7,
          lastUpdated: new Date().toISOString(),
        });
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await getConvertedBalances(transactions);
        setConvertedData(data);
      } catch (err) {
        setError('Failed to fetch exchange rates');
        console.error('Error fetching converted balances:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConvertedBalances();
  }, [transactions]);

  const formatLastUpdated = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.cardBg }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textH }]}>Balance Overview</Text>
        <Text style={[styles.headerSub, { color: theme.text }]}>All amounts in INR</Text>
        <View style={styles.exchangeInfo}>
          {isLoading ? (
            <ActivityIndicator size="small" color={theme.accent} />
          ) : error ? (
            <Text style={[styles.errorText, { color: theme.negative }]}>Using fallback rates</Text>
          ) : (
            <Text style={[styles.exchangeRate, { color: theme.text }]}>
              1 USD = ₹{convertedData.exchangeRate.toFixed(2)}
              {convertedData.lastUpdated
                ? `  •  Updated ${formatLastUpdated(convertedData.lastUpdated)}`
                : ''}
            </Text>
          )}
        </View>
      </View>

      {/* Main Balance Card */}
      <View style={[styles.balanceCard, { backgroundColor: theme.accentBg, borderColor: theme.accent + '40' }]}>
        <Text style={[styles.balanceLabel, { color: theme.text, opacity: 0.8 }]}>Total Balance</Text>
        <Text
          style={[
            styles.balanceAmount,
            { color: convertedData.balance >= 0 ? theme.positive : theme.negative },
          ]}>
          {formatCurrency(convertedData.balance, 'INR')}
        </Text>
      </View>

      {/* Income / Expenses Row */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: theme.positiveBg, borderColor: theme.positive + '30' }]}>
          <View style={[styles.dot, { backgroundColor: theme.positive }]} />
          <Text style={[styles.summaryLabel, { color: theme.text }]}>Income</Text>
          <Text style={[styles.summaryAmount, { color: theme.positive }]}>
            {formatCurrency(convertedData.income, 'INR')}
          </Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: theme.negativeBg, borderColor: theme.negative + '30' }]}>
          <View style={[styles.dot, { backgroundColor: theme.negative }]} />
          <Text style={[styles.summaryLabel, { color: theme.text }]}>Expenses</Text>
          <Text style={[styles.summaryAmount, { color: theme.negative }]}>
            {formatCurrency(convertedData.expenses, 'INR')}
          </Text>
        </View>
      </View>

      {/* Transaction Count */}
      <Text style={[styles.count, { color: theme.text }]}>
        {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
        {transactions.length > 0 ? ' (converted to INR)' : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 13,
    marginTop: 2,
  },
  exchangeInfo: {
    marginTop: 8,
    minHeight: 20,
  },
  exchangeRate: {
    fontSize: 12,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  balanceCard: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '800',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  count: {
    textAlign: 'center',
    fontSize: 11,
  },
});

export default Balance;
