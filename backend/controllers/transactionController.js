import Transaction from '../models/Transaction.js';

export const getTransactions = async (req, res) => {
  const { userId, startDate, endDate, page = 1, limit = 10 } = req.query;

  if (!userId) {
    return res.status(400).json({ message: 'UserId is required' });
  }

  const query = { userId };
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  try {
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const transactions = await Transaction.find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addTransaction = async (req, res) => {
  const { userId, type, amount, description, category, currency, date } = req.body;

  if (!userId) {
    return res.status(400).json({ message: 'UserId is required' });
  }

  const transaction = new Transaction({
    userId,
    type,
    amount,
    description,
    category,
    currency,
    date: date || new Date(),
  });

  try {
    const newTransaction = await transaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteTransaction = async (req, res) => {
  const { id } = req.params;
  const { userId } = req.query; // For security, verify userId

  try {
    const transaction = await Transaction.findOneAndDelete({ _id: id, userId });
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found or unauthorized' });
    }
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
