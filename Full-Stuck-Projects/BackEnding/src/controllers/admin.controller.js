const User = require('../models/User');
const Transaction = require('../models/Transaction');

const getAdminOverview = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTransactions = await Transaction.countDocuments();

    const topSpendingCategories = await Transaction.aggregate([
      { $match: { type: 'expense' } },
      {
        $group: {
          _id: '$category',
          totalSpent: { $sum: { $abs: '$amount' } },
          transactionsCount: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          category: '$_id',
          totalSpent: 1,
          transactionsCount: 1,
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalTransactions,
        topSpendingCategories,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminOverview };