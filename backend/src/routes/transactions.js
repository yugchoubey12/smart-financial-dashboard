const express = require('express');
const router = express.Router();
const { Transaction } = require('../models/sql/index');
const ActivityLog = require('../models/mongo/ActivityLog');
const { protect } = require('../middleware/authMiddleware');

// GET all transactions for user
router.get('/', protect, async (req, res) => {
  try {
    const transactions = await Transaction.findAll({ where: { user_id: req.user.id }, order: [['date', 'DESC']] });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create transaction
router.post('/', protect, async (req, res) => {
  try {
    const { title, amount, category, type, date, notes } = req.body;
    const transaction = await Transaction.create({
      user_id: req.user.id, title, amount, category, type,
      date: date || new Date(), notes
    });
    await ActivityLog.create({
      user_id: req.user.id,
      action: 'create_transaction',
      details: { title, amount, category, type }
    });
    res.status(201).json(transaction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update transaction
router.put('/:id', protect, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    await transaction.update(req.body);
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE transaction
router.delete('/:id', protect, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    await transaction.destroy();
    res.json({ message: 'Transaction deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;