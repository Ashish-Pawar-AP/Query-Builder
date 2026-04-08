const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: {
    type: String,
    enum: ['query_used', 'query_created', 'query_updated', 'query_deleted', 'login', 'logout'],
    required: true
  },
  queryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Query' },
  metadata: { type: mongoose.Schema.Types.Mixed },
  ip: String,
  userAgent: String
}, { timestamps: true });

activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ queryId: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
