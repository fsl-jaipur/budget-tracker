import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import {
  formatCurrency,
  formatDate,
  SUPPORTED_CURRENCIES,
  Transaction,
} from '../utils/calculations';
import { getCategoryByName } from '../utils/categories';
import { ThemeColors } from '../constants/theme';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  theme: ThemeColors;
}

function TransactionList({ transactions, onDeleteTransaction, theme }: TransactionListProps) {
  const [selectedCurrency, setSelectedCurrency] = useState<string>('ALL');

  const handleDelete = (id: string, description: string) => {
    Alert.alert(
      'Delete Transaction',
      `Are you sure you want to delete "${description}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeleteTransaction(id),
        },
      ],
    );
  };

  const filteredTransactions =
    selectedCurrency === 'ALL'
      ? transactions
      : transactions.filter(t => t.currency === selectedCurrency);

  const sortedTransactions = [...filteredTransactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  // Calculate category-wise breakdown
  const categoryBreakdown = filteredTransactions.reduce((acc, t) => {
    const catName = t.category || 'Miscellaneous';
    if (!acc[catName]) {
      acc[catName] = { amount: 0, count: 0, type: t.type };
    }
    acc[catName].amount += t.amount;
    acc[catName].count += 1;
    return acc;
  }, {} as Record<string, { amount: number; count: number; type: string }>);

  const breakdownArray = Object.entries(categoryBreakdown).map(([name, data]) => ({
    name,
    ...data,
  })).sort((a, b) => b.amount - a.amount);

  const renderItem = ({ item }: { item: Transaction }) => {
    const isIncome = item.type === 'income';
    return (
      <View
        style={[
          styles.item,
          { borderColor: theme.border, backgroundColor: theme.inputBg },
          { borderLeftColor: isIncome ? theme.positive : theme.negative }
        ]}>
        <View style={styles.itemInfo}>
          <Text style={[styles.itemDescription, { color: theme.textH }]}>{item.description}</Text>
          <View style={styles.itemMeta}>
            <Text style={[styles.itemDate, { color: theme.text }]}>{formatDate(item.date)}</Text>
            <View style={[styles.currencyBadge, { backgroundColor: theme.accentBg }]}>
              <Text style={[styles.currencyBadgeText, { color: theme.accent }]}>{item.currency || 'USD'}</Text>
            </View>
            <Text style={[styles.itemCategory, { backgroundColor: theme.bg, color: theme.text }]}>
              {getCategoryByName(item.category).icon} {item.category}
            </Text>
          </View>
        </View>

        <Text
          style={[
            styles.itemAmount,
            { color: isIncome ? theme.positive : theme.negative },
          ]}>
          {isIncome ? '+' : '−'}
          {formatCurrency(item.amount, item.currency || 'USD')}
        </Text>

        <TouchableOpacity
          style={[styles.deleteBtn, { backgroundColor: theme.negative }]}
          onPress={() => handleDelete(item.id, item.description)}
          activeOpacity={0.7}>
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textH }]}>Transaction History</Text>
        {/* Currency filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            {['ALL', ...Object.keys(SUPPORTED_CURRENCIES)].map(code => {
              const isActive = selectedCurrency === code;
              return (
                <TouchableOpacity
                  key={code}
                  style={[
                    styles.filterBtn,
                    { borderColor: theme.border, backgroundColor: theme.inputBg },
                    isActive && { borderColor: theme.accent + '60', backgroundColor: theme.accentBg },
                  ]}
                  onPress={() => setSelectedCurrency(code)}
                  activeOpacity={0.7}>
                  <Text
                    style={[
                      styles.filterBtnText,
                      { color: theme.text },
                      isActive && { color: theme.accent },
                    ]}>
                    {code === 'ALL'
                      ? 'All'
                      : `${SUPPORTED_CURRENCIES[code].symbol} ${code}`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Category Breakdown */}
      {breakdownArray.length > 0 && (
        <View style={[styles.breakdownContainer, { backgroundColor: theme.inputBg }]}>
          <View style={[styles.breakdownHeader, { borderBottomColor: theme.border }]}>
             <Text style={[styles.breakdownTitle, { color: theme.text, opacity: 0.8 }]}>Categories (Tags)</Text>
             <Text style={[styles.breakdownTitle, { color: theme.text, opacity: 0.8 }]}>Amount</Text>
          </View>
          {breakdownArray.map((item) => {
            const cat = getCategoryByName(item.name);
            const isIncome = item.type === 'income';
            return (
              <View key={item.name} style={[styles.breakdownRow, { borderBottomColor: theme.border }]}>
                <View style={styles.breakdownInfo}>
                  <View style={[styles.breakdownIconContainer, { backgroundColor: cat.color + '20' }]}>
                    <Text style={styles.breakdownIcon}>{cat.icon}</Text>
                  </View>
                  <View>
                    <Text style={[styles.breakdownName, { color: theme.textH }]}>{item.name}</Text>
                    <Text style={[styles.breakdownCount, { color: theme.text }]}>{item.count} {item.count === 1 ? 'Payment' : 'Payments'}</Text>
                  </View>
                </View>
                <View style={styles.breakdownValue}>
                   <Text style={[styles.breakdownAmount, { color: theme.textH }]}>
                     {formatCurrency(item.amount, selectedCurrency === 'ALL' ? 'USD' : selectedCurrency)}
                   </Text>
                   <Text style={[styles.breakdownType, { color: isIncome ? theme.positive : theme.negative }]}>
                     {isIncome ? 'Received' : 'Spent'}
                   </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* List */}
      <Text style={[styles.title, { color: theme.textH, marginTop: 24 }]}>Recent Activities</Text>
      {transactions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={[styles.emptyTitle, { color: theme.textH }]}>No transactions yet</Text>
          <Text style={[styles.emptyText, { color: theme.text }]}>Add your first transaction above!</Text>
        </View>
      ) : sortedTransactions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: theme.text }]}>
            No {selectedCurrency === 'ALL' ? '' : selectedCurrency} transactions found.
          </Text>
        </View>
      ) : (
        <FlatList
          data={sortedTransactions}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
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
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  filterBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  itemInfo: {
    flex: 1,
  },
  itemDescription: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemDate: {
    fontSize: 11,
  },
  currencyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  currencyBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itemAmount: {
    fontSize: 14,
    fontWeight: '700',
    marginHorizontal: 8,
  },
  itemCategory: {
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: '500',
  },
  breakdownContainer: {
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  breakdownTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  breakdownInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  breakdownIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  breakdownIcon: {
    fontSize: 18,
  },
  breakdownName: {
    fontSize: 14,
    fontWeight: '600',
  },
  breakdownCount: {
    fontSize: 11,
  },
  breakdownValue: {
    alignItems: 'flex-end',
  },
  breakdownAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  breakdownType: {
    fontSize: 10,
    fontWeight: '500',
  },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  separator: {
    height: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
});

export default TransactionList;
