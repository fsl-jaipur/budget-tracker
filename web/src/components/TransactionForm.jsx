import { useState } from 'react'
import { SUPPORTED_CURRENCIES } from '../utils/calculations'

function TransactionForm({ onAddTransaction }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0'
    }
    
    if (!description.trim()) {
      newErrors.description = 'Please enter a description'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    onAddTransaction(type, Number(amount), description, currency)
    
    // Reset form
    setAmount('')
    setDescription('')
    setErrors({})
  }

  return (
    <div className="transaction-form">
      <h2>Add Transaction</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="type">Type:</label>
            <select 
              id="type"
              value={type} 
              onChange={(e) => setType(e.target.value)}
              className="form-select"
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="currency">Currency:</label>
            <select 
              id="currency"
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
              className="form-select"
            >
              {Object.entries(SUPPORTED_CURRENCIES).map(([code, info]) => (
                <option key={code} value={code}>
                  {info.symbol} {code} - {info.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount ({SUPPORTED_CURRENCIES[currency].symbol}):</label>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`form-input ${errors.amount ? 'error' : ''}`}
            placeholder="0.00"
          />
          {errors.amount && <span className="error-text">{errors.amount}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`form-input ${errors.description ? 'error' : ''}`}
            placeholder="Enter description..."
          />
          {errors.description && <span className="error-text">{errors.description}</span>}
        </div>

        <button type="submit" className="form-button primary">
          Add {type === 'income' ? 'Income' : 'Expense'} ({currency})
        </button>
      </form>
    </div>
  )
}

export default TransactionForm