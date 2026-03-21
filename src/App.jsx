import { useState, useEffect } from 'react'
import './App.css'
import { loadTransactions, saveTransactions } from './utils/storage'
import { createTransaction } from './utils/calculations'
import Balance from './components/Balance'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'

function App() {
  // Initialize state with lazy initializer to load from localStorage
  const [transactions, setTransactions] = useState(() => loadTransactions())

  // Save transactions to localStorage whenever transactions change
  useEffect(() => {
    saveTransactions(transactions)
  }, [transactions])

  const addTransaction = (type, amount, description, currency = 'USD') => {
    const newTransaction = createTransaction(type, amount, description, currency)
    setTransactions(prev => [...prev, newTransaction])
  }

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(transaction => transaction.id !== id))
  }

  return (
    <div className="budget-app">
      <header className="app-header">
        <h1>Budget Tracker</h1>
        <p>Track your income and expenses in multiple currencies</p>
      </header>

      <main className="app-main">
        <div className="app-grid">
          <section className="balance-section">
            <Balance transactions={transactions} />
          </section>

          <section className="form-section">
            <TransactionForm onAddTransaction={addTransaction} />
          </section>

          <section className="transactions-section">
            <TransactionList 
              transactions={transactions}
              onDeleteTransaction={deleteTransaction}
            />
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
