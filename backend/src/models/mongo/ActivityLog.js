const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  user_id: { type: Number, required: true },
  email: { type: String },
  action: { type: String, required: true },
  details: { type: Object, default: {} },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);