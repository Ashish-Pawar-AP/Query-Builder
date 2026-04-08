const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  icon: { type: String, default: 'folder' },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', default: null },
  queryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Query', default: null },
  order: { type: Number, default: 0 },
  allowedRoles: [{ type: String, enum: ['admin', 'user'] }],
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Module', moduleSchema);
