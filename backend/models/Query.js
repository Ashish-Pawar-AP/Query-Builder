const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  name: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, enum: ['text', 'number', 'date', 'dropdown', 'textarea'], required: true },
  options: [{ label: String, value: String }],
  placeholder: String,
  required: { type: Boolean, default: false },
  defaultValue: String,
  validation: {
    min: Number,
    max: Number,
    pattern: String
  }
});

const versionSchema = new mongoose.Schema({
  template: String,
  fields: [fieldSchema],
  modifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  modifiedAt: { type: Date, default: Date.now },
  versionNote: String
});

const querySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  template: { type: String, required: true },
  fields: [fieldSchema],
  queryType: { type: String, enum: ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CUSTOM'], default: 'SELECT' },
  tags: [String],
  moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPublic: { type: Boolean, default: true },
  usageCount: { type: Number, default: 0 },
  versions: [versionSchema],
  allowedRoles: [{ type: String, enum: ['admin', 'user'] }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

querySchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Query', querySchema);
