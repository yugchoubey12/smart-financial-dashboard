const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { User } = require('../models/sql/index');
const ActivityLog = require('../models/mongo/ActivityLog');

const generateToken = (user) => {
  return jwt.sign(
    { user_id: user.id, email: user.email },
    process.env.JWT_SECRET_KEY,
    { expiresIn: `${process.env.ACCESS_TOKEN_EXPIRE_MINUTES}m` }
  );
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, name, password } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ email, name, password: hashed });

    await ActivityLog.create({ user_id: user.id, email, action: 'register' });

    const token = generateToken(user);
    res.status(201).json({
      access_token: token,
      token_type: 'bearer',
      user: { id: user.id, email: user.email, name: user.name, monthly_income: user.monthly_income }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    await ActivityLog.create({ user_id: user.id, email, action: 'login' });

    const token = generateToken(user);
    res.json({
      access_token: token,
      token_type: 'bearer',
      user: { id: user.id, email: user.email, name: user.name, monthly_income: user.monthly_income }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/azure-login
router.post('/azure-login', async (req, res) => {
  try {
    const { access_token } = req.body;
    const response = await axios.get('https://graph.microsoft.com/v1.0/me', {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    const { mail, userPrincipalName, displayName, id } = response.data;
    const email = mail || userPrincipalName;

    let user = await User.findOne({ where: { email } });
    if (!user) {
      user = await User.create({ email, name: displayName, azure_ad_id: id });
    }

    await ActivityLog.create({ user_id: user.id, email, action: 'azure_login' });

    const token = generateToken(user);
    res.json({
      access_token: token,
      token_type: 'bearer',
      user: { id: user.id, email: user.email, name: user.name, monthly_income: user.monthly_income }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', require('../middleware/authMiddleware').protect, async (req, res) => {
  res.json({ id: req.user.id, email: req.user.email, name: req.user.name, monthly_income: req.user.monthly_income });
});

module.exports = router;