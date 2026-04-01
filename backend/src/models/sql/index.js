const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/azuresql');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  email: { type: DataTypes.STRING(255), unique: true, allowNull: false },
  name: { type: DataTypes.STRING(255), allowNull: false },
  password: { type: DataTypes.STRING(255), allowNull: true },
  azure_ad_id: { type: DataTypes.STRING(255), allowNull: true },
  monthly_income: { type: DataTypes.FLOAT, defaultValue: 0.0 },
}, { tableName: 'users', timestamps: true });

const Transaction = sequelize.define('Transaction', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(255), allowNull: false },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  category: { type: DataTypes.STRING(100), allowNull: false },
  type: { type: DataTypes.STRING(10), allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  notes: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'transactions', timestamps: true });

const Goal = sequelize.define('Goal', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(255), allowNull: false },
  target_amount: { type: DataTypes.FLOAT, allowNull: false },
  current_amount: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  deadline: { type: DataTypes.DATE, allowNull: true },
  status: { type: DataTypes.STRING(50), defaultValue: 'active' },
}, { tableName: 'goals', timestamps: true });

// Associations
User.hasMany(Transaction, { foreignKey: 'user_id' });
Transaction.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Goal, { foreignKey: 'user_id' });
Goal.belongsTo(User, { foreignKey: 'user_id' });

module.exports = { User, Transaction, Goal, sequelize };