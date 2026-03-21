import { useState } from 'react'
import { formatCurrency, formatDate, SUPPORTED_CURRENCIES } from '../utils/calculations'

function TransactionList({ transactions, onDeleteTransaction }) {
  const [selectedCurrency, setSelectedCurrency] = useState('ALL')
  
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      onDeleteTransaction(id)
    }
  }

  // Filter transactions based on selected currency
  const filteredTransactions = selectedCurrency === 'ALL' 
    ? transactions 
    : transactions.filter(transaction => transaction.currency === selectedCurrency)

  const sortedTransactions = [...filteredTransactions].sort((a, b) => new Date(b.date) - new Date(a.date))

  if (transactions.length === 0) {
    return (
      <div className="transaction-list">
        <h2>Transaction History</h2>
        <div className="empty-state">
          <p>No transactions yet. Add your first transaction above!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="transaction-list">
      <div className="transaction-header">
        <h2>Transaction History</h2>
        <div className="currency-toggle">
          <button
            className={`toggle-btn ${selectedCurrency === 'ALL' ? 'active' : ''}`}
            onClick={() => setSelectedCurrency('ALL')}
          >
            All
          </button>
          {Object.entries(SUPPORTED_CURRENCIES).map(([currencyCode, currencyInfo]) => (
            <button
              key={currencyCode}
              className={`toggle-btn ${selectedCurrency === currencyCode ? 'active' : ''}`}
              onClick={() => setSelectedCurrency(currencyCode)}
            >
              {currencyInfo.symbol} {currencyCode}
            </button>
          ))}
        </div>
      </div>

      {sortedTransactions.length === 0 ? (
        <div className="empty-state">
          <p>No {selectedCurrency === 'ALL' ? '' : selectedCurrency} transactions found.</p>
        </div>
      ) : (
        <div className="transaction-items">
          {sortedTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className={`transaction-item ${transaction.type} ${transaction.currency}`}
            >
              <div className="transaction-info">
                <div className="transaction-description">
                  {transaction.description}
                </div>
                <div className="transaction-meta">
                  <span className="transaction-date">
                    {formatDate(transaction.date)}
                  </span>
                  <span className="transaction-currency">
                    {transaction.currency || 'USD'}
                  </span>
                </div>
              </div>
              
              <div className="transaction-amount">
                <span className={`amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount, transaction.currency || 'USD')}
                </span>
              </div>
              
              <button
                className="delete-button"
                onClick={() => handleDelete(transaction.id)}
                aria-label={`Delete ${transaction.description} transaction`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TransactionList