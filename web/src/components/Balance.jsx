import { useState, useEffect } from 'react'
import { formatCurrency } from '../utils/calculations'
import { getConvertedBalances } from '../utils/currencyConverter'

function Balance({ transactions }) {
  const [convertedData, setConvertedData] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
    exchangeRate: 83.0,
    lastUpdated: null
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchConvertedBalances = async () => {
      if (transactions.length === 0) {
        setConvertedData({
          balance: 0,
          income: 0,
          expenses: 0,
          exchangeRate: 83.0,
          lastUpdated: new Date().toISOString()
        })
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const data = await getConvertedBalances(transactions)
        setConvertedData(data)
      } catch (err) {
        setError('Failed to fetch exchange rates')
        console.error('Error fetching converted balances:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchConvertedBalances()
  }, [transactions])

  const formatLastUpdated = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true
    })
  }

  return (
    <div className="balance-container">
      <div className="balance-header">
        <h2>Balance Overview (All amounts in INR)</h2>
        <div className="exchange-info">
          {isLoading ? (
            <span className="loading">Loading exchange rates...</span>
          ) : error ? (
            <span className="error">Using fallback rates</span>
          ) : (
            <span className="exchange-rate">
              1 USD = ₹{convertedData.exchangeRate.toFixed(2)} 
              {convertedData.lastUpdated && (
                <small> • Updated {formatLastUpdated(convertedData.lastUpdated)}</small>
              )}
            </span>
          )}
        </div>
      </div>
      
      <div className="consolidated-balance">
        <div className="balance-card">
          <div className="balance-item current-balance">
            <h3>Total Balance</h3>
            <p className={`balance-amount ${convertedData.balance >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(convertedData.balance, 'INR')}
            </p>
          </div>
        </div>

        <div className="balance-summary">
          <div className="balance-item income">
            <h4>Total Income</h4>
            <p className="balance-amount positive">
              {formatCurrency(convertedData.income, 'INR')}
            </p>
          </div>

          <div className="balance-item expenses">
            <h4>Total Expenses</h4>
            <p className="balance-amount negative">
              {formatCurrency(convertedData.expenses, 'INR')}
            </p>
          </div>
        </div>

        <div className="transaction-count">
          <small>
            {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} 
            {transactions.length > 0 && ' (converted to INR)'}
          </small>
        </div>
      </div>
    </div>
  )
}

export default Balance