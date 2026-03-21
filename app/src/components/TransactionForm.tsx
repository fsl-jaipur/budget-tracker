import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SUPPORTED_CURRENCIES, Transaction } from '../utils/calculations';
import { CATEGORIES } from '../utils/categories';
import { ThemeColors } from '../constants/theme';

type TransactionType = 'income' | 'expense';
type CurrencyCode = 'USD' | 'INR';

interface TransactionFormProps {
  onAddTransaction: (
    type: TransactionType,
    amount: number,
    description: string,
    category: string,
    currency: CurrencyCode,
  ) => void;
  theme: ThemeColors;
}

function TransactionForm({ onAddTransaction, theme }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    }
    if (!description.trim()) {
      newErrors.description = 'Please enter a description';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    onAddTransaction(type, Number(amount), description, category, currency);
    setAmount('');
    setDescription('');
    setCategory(CATEGORIES[0].name);
    setErrors({});
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: theme.cardBg }]}>
        <Text style={[styles.title, { color: theme.textH }]}>Add Transaction</Text>

        {/* Type toggle */}
        <Text style={[styles.label, { color: theme.textH }]}>Type</Text>
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              { borderColor: theme.border, backgroundColor: theme.inputBg },
              type === 'income' && { borderColor: theme.positive + '60', backgroundColor: theme.positiveBg },
            ]}
            onPress={() => setType('income')}
            activeOpacity={0.7}>
            <Text
              style={[
                styles.toggleBtnText,
                { color: theme.text },
                type === 'income' && { color: theme.positive },
              ]}>
              ↑ Income
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              { borderColor: theme.border, backgroundColor: theme.inputBg },
              type === 'expense' && { borderColor: theme.negative + '60', backgroundColor: theme.negativeBg },
            ]}
            onPress={() => setType('expense')}
            activeOpacity={0.7}>
            <Text
              style={[
                styles.toggleBtnText,
                { color: theme.text },
                type === 'expense' && { color: theme.negative },
              ]}>
              ↓ Expense
            </Text>
          </TouchableOpacity>
        </View>

        {/* Currency toggle */}
        <Text style={[styles.label, { color: theme.textH }]}>Currency</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencyRow}>
          {Object.entries(SUPPORTED_CURRENCIES).map(([code, info]) => (
            <TouchableOpacity
              key={code}
              style={[
                styles.currencyBtn,
                { borderColor: theme.border, backgroundColor: theme.inputBg },
                currency === code && { borderColor: theme.accent + '60', backgroundColor: theme.accentBg },
              ]}
              onPress={() => setCurrency(code as CurrencyCode)}
              activeOpacity={0.7}>
              <Text
                style={[
                  styles.currencyBtnText,
                  { color: theme.text },
                  currency === code && { color: theme.accent, fontWeight: '700' },
                ]}>
                {info.symbol} {code}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Amount input */}
        <Text style={[styles.label, { color: theme.textH }]}>
          Amount ({SUPPORTED_CURRENCIES[currency].symbol})
        </Text>
        <TextInput
          style={[
            styles.input,
            { borderColor: theme.border, backgroundColor: theme.inputBg, color: theme.textH },
            errors.amount ? { borderColor: theme.errorRed } : null
          ]}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor={theme.text + '80'}
          keyboardType="decimal-pad"
        />
        {errors.amount ? <Text style={[styles.errorText, { color: theme.errorRed }]}>{errors.amount}</Text> : null}

        {/* Description input */}
        <Text style={[styles.label, { color: theme.textH }]}>Description</Text>
        <TextInput
          style={[
            styles.input,
            { borderColor: theme.border, backgroundColor: theme.inputBg, color: theme.textH },
            errors.description ? { borderColor: theme.errorRed } : null
          ]}
          value={description}
          onChangeText={setDescription}
          placeholder="What was this for?"
          placeholderTextColor={theme.text + '80'}
        />
        {errors.description ? <Text style={[styles.errorText, { color: theme.errorRed }]}>{errors.description}</Text> : null}

        {/* Category input */}
        <Text style={[styles.label, { color: theme.textH }]}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryBtn,
                { borderColor: theme.border, backgroundColor: theme.inputBg },
                category === cat.name && { borderColor: theme.accent + '60', backgroundColor: theme.accentBg },
              ]}
              onPress={() => setCategory(cat.name)}
              activeOpacity={0.7}>
              <Text
                style={[
                  styles.categoryBtnText,
                  { color: theme.text },
                  category === cat.name && { color: theme.accent, fontWeight: '700' },
                ]}>
                {cat.icon} {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Submit button */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: type === 'income' ? theme.positive : theme.negative },
          ]}
          onPress={handleSubmit}
          activeOpacity={0.85}>
          <Text style={styles.submitBtnText}>
            Add {type === 'income' ? 'Income' : 'Expense'} ({currency})
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  toggleBtnText: {
    fontWeight: '600',
    fontSize: 14,
  },
  currencyRow: {
    flexDirection: 'row',
  },
  currencyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    marginRight: 8,
  },
  currencyBtnText: {
    fontSize: 13,
    fontWeight: '500',
  },
  input: {
    borderWidth: 2,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  categoryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryBtnText: {
    fontSize: 13,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 11,
    marginTop: 4,
  },
  submitBtn: {
    marginTop: 20,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});

export default TransactionForm;
