const Transaction = require('../models/Transaction');

const PREDEFINED_CATEGORIES = [
  'Food',
  'Rent',
  'Utilities',
  'Transport',
  'Entertainment',
  'Healthcare',
  'Shopping',
  'Salary',
  'Freelance',
  'Investments',
  'Other',
];

const getCategories = async (req, res, next) => {
  try {
    // Soo saar categories-ka gaarka ah ee user-ku horay u isticmaalay
    const userCategories = await Transaction.distinct('category', {
      user: req.user._id,
    });

    const allCategories = Array.from(
      new Set([...PREDEFINED_CATEGORIES, ...userCategories])
    );

    res.json({
      success: true,
      predefined: PREDEFINED_CATEGORIES,
      allAvailable: allCategories,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories };