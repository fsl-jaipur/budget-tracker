import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  useColorScheme,
  Alert,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Transaction } from './src/utils/calculations';
import Balance from './src/components/Balance';
import TransactionForm from './src/components/TransactionForm';
import TransactionList from './src/components/TransactionList';
import MonthSelector from './src/components/MonthSelector';
import LoginScreen from './src/components/LoginScreen';
import { ThemeMode, ThemeColors, LIGHT_THEME, DARK_THEME } from './src/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TouchableOpacity as RNTouchableOpacity } from 'react-native';
import { fetchTransactions, addTransactionApi, deleteTransactionApi, User, checkVersion } from './src/utils/api';

const APP_VERSION = '1.0.0';

function App(): React.JSX.Element {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const systemColorScheme = useColorScheme();
  const isDarkMode = themeMode === 'system' ? systemColorScheme === 'dark' : themeMode === 'dark';
  const theme = isDarkMode ? DARK_THEME : LIGHT_THEME;

  // Load User and Theme from AsyncStorage on mount
  useEffect(() => {
    const loadAppData = async () => {
      try {
        console.log('App: Loading stored data...');
        const [savedUser, savedTheme] = await Promise.all([
          AsyncStorage.getItem('currentUser'),
          AsyncStorage.getItem('themeMode'),
        ]);

        console.log('App: Stored user string:', savedUser);

        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          if (parsedUser && parsedUser.id) {
            setUser(parsedUser);
            console.log('App: User found and set:', parsedUser.name);
          }
        }
        
        if (savedTheme) {
          setThemeMode(savedTheme as ThemeMode);
        }
      } catch (err) {
        console.error('App: Failed to load stored data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAppData();
  }, []);

  // Check for updates on mount
  useEffect(() => {
    const checkUpdate = async () => {
      try {
        const remoteInfo = await checkVersion();
        if (remoteInfo.version !== APP_VERSION) {
          Alert.alert(
            'Update Available',
            `A new version (${remoteInfo.version}) of Spend Wise is available. Please update for the best experience.`,
            [
              { text: 'Later', style: 'cancel' },
              { 
                text: 'Update Now', 
                onPress: () => Linking.openURL(remoteInfo.downloadUrl) 
              },
            ],
            { cancelable: true }
          );
        }
      } catch (err) {
        console.log('Update check skipped (development or offline)');
      }
    };
    checkUpdate();
  }, []);

  // Fetch transactions once user or month/year changes
  useEffect(() => {
    if (user) {
      const startDate = new Date(selectedYear, selectedMonth, 1).toISOString();
      const endDate = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59, 999).toISOString();
      
      fetchTransactions(user.id, startDate, endDate)
        .then(res => setTransactions(res.transactions))
        .catch(err => console.error('Failed to load transactions:', err));
    }
  }, [user, selectedMonth, selectedYear]);

  // Persist theme choice
  useEffect(() => {
    AsyncStorage.setItem('themeMode', themeMode);
  }, [themeMode]);

  const handleLoginSuccess = async (newUser: User) => {
    await AsyncStorage.setItem('currentUser', JSON.stringify(newUser));
    setUser(newUser);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('currentUser');
    setUser(null);
    setTransactions([]);
  };

  const addTransaction = useCallback(
    (
      type: 'income' | 'expense',
      amount: number,
      description: string,
      category: string,
      currency: 'USD' | 'INR',
    ) => {
      if (!user) return;
      const data = { type, amount, description, category, currency, date: new Date().toISOString() };
      addTransactionApi(user.id, data)
        .then(newTransaction => {
          // Only add to state if it belongs to the currently viewed month/year
          const txDate = new Date(newTransaction.date);
          if (txDate.getMonth() === selectedMonth && txDate.getFullYear() === selectedYear) {
            setTransactions(prev => [newTransaction, ...prev]);
          }
        })
        .catch(err => Alert.alert('Error', 'Failed to add transaction. Is the server running?'));
    },
    [user, selectedMonth, selectedYear],
  );

  const deleteTransaction = useCallback((id: string) => {
    if (!user) return;
    deleteTransactionApi(user.id, id)
      .then(() => {
        setTransactions(prev => prev.filter(t => t.id !== id));
      })
      .catch(err => Alert.alert('Error', 'Failed to delete transaction.'));
  }, [user]);

  const toggleTheme = () => {
    setThemeMode(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.bg }]}>
        <Text style={{ color: theme.text }}>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} theme={theme} />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.headerBg }]} edges={['top']}>
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          backgroundColor="transparent"
          translucent
        />
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <View style={styles.headerTitleRow}>
            <View>
              <Text style={[styles.headerTitle, { color: theme.textH }]}>Spend Wise</Text>
              <Text style={[styles.headerSubtitle, { color: theme.text }]}>Hello, {user.name} 👋</Text>
            </View>
            <View style={styles.headerActions}>
              <RNTouchableOpacity onPress={toggleTheme} style={styles.themeToggle}>
                <Text style={styles.themeToggleText}>{isDarkMode ? '☀️' : '🌙'}</Text>
              </RNTouchableOpacity>
              <RNTouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <Text style={styles.logoutBtnText}>Logout</Text>
              </RNTouchableOpacity>
            </View>
          </View>
        </View>

        <MonthSelector
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          theme={theme}
          onSelect={(m, y) => {
            setSelectedMonth(m);
            setSelectedYear(y);
          }}
        />

        <ScrollView
          style={[styles.container, { backgroundColor: theme.bg }]}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <Balance transactions={transactions} theme={theme} />
          <TransactionForm onAddTransaction={addTransaction} theme={theme} />
          <TransactionList
            transactions={transactions}
            onDeleteTransaction={deleteTransaction}
            theme={theme}
          />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 8,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeToggleText: {
    fontSize: 20,
  },
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  logoutBtnText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
