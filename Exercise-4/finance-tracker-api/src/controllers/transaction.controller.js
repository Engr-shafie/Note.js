const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

const createTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, category, date } = req.body;

    // Hubi in kharashku yahay negative ama dakhligu yahay positive
    const normalizedAmount =
      type === 'expense' ? -Math.abs(amount) : Math.abs(amount);

    const transaction = await Transaction.create({
      user: req.user._id,
      title,
      amount: normalizedAmount,
      type,
      category,
      date,
    });

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const { type, category } = req.query;
    const filter = { user: req.user._id };

    if (type) filter.type = type;
    if (category) filter.category = category;

    const transactions = await Transaction.find(filter).sort({ date: -1 });
    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    next(error);
  }
};

const getMonthlySummary = async (req, res, next) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const summary = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
          date: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id.category',
          type: '$_id.type',
          totalAmount: 1,
          count: 1,
        },
      },
    ]);

    const totalIncome = summary
      .filter((s) => s.type === 'income')
      .reduce((acc, item) => acc + item.totalAmount, 0);

    const totalExpense = summary
      .filter((s) => s.type === 'expense')
      .reduce((acc, item) => acc + item.totalAmount, 0);

    res.json({
      success: true,
      period: `${year}-${String(month).padStart(2, '0')}`,
      totals: {
        income: totalIncome,
        expense: totalExpense,
        netBalance: totalIncome + totalExpense,
      },
      byCategory: summary,
    });
  } catch (error) {
    next(error);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    const updatedType = req.body.type || transaction.type;
    if (req.body.amount !== undefined) {
      req.body.amount =
        updatedType === 'expense'
          ? -Math.abs(req.body.amount)
          : Math.abs(req.body.amount);
    }

    Object.assign(transaction, req.body);
    await transaction.save();

    res.json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getMonthlySummary,
  updateTransaction,
  deleteTransaction,
};