const express = require('express');
const router = express.Router();
const { Transaction, Goal } = require('../models/sql/index');
const ActivityLog = require('../models/mongo/ActivityLog');
const { protect } = require('../middleware/authMiddleware');

router.get('/summary', protect, async (req, res) => {
  try {
    // 1. Fetch Transactions (Use .get({plain: true}) or map to dataValues)
    const rawTransactions = await Transaction.findAll({ 
      where: { user_id: req.user.id } 
    });
    
    // Convert Sequelize instances to plain objects for easier manipulation
    const transactions = rawTransactions.map(t => t.toJSON());

    // 2. Calculate Financials (Ensure numbers are treated as Floats)
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + parseFloat(t.amount || 0), 0);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((s, t) => s + parseFloat(t.amount || 0), 0);

    const savings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100) : 0;

    // 3. Fetch Goals
    const activeGoalsCount = await Goal.count({ 
      where: { 
        user_id: req.user.id,
        status: 'active' 
      } 
    });

    // 4. Fetch Mongo Activity (Ensure this matches your Mongo Schema)
    const recentActivity = await ActivityLog.find({ user_id: req.user.id })
      .sort({ timestamp: -1 })
      .limit(5)
      .lean();

    // 5. Category breakdown
    const categoryBreakdown = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        const cat = t.category || 'Uncategorized';
        acc[cat] = (acc[cat] || 0) + parseFloat(t.amount || 0);
        return acc;
      }, {});

    // 6. Final Response
    res.json({
      total_income: Number(totalIncome.toFixed(2)),
      total_expenses: Number(totalExpenses.toFixed(2)),
      savings: Number(savings.toFixed(2)),
      savings_rate: Number(savingsRate.toFixed(2)),
      transaction_count: transactions.length,
      active_goals: activeGoalsCount,
      category_breakdown: categoryBreakdown,
      recent_activity: recentActivity
    });

  } catch (err) {
    console.error("Summary Error:", err); // Log the actual error for debugging
    res.status(500).json({ 
      message: "Internal Server Error", 
      error: err.message 
    });
  }
});

module.exports = router;