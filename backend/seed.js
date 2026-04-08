/**
 * Seed script — run with: node seed.js
 * Populates the DB with an admin, a regular user, sample modules, and sample queries.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-query-builder';

// ── Inline schemas (so we don't need the full app to run) ──────────────────
const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true }, password: String,
  role: { type: String, default: 'user' }, favorites: [], recentQueries: [], isActive: { type: Boolean, default: true }
}, { timestamps: true });

const fieldSchema = new mongoose.Schema({
  name: String, label: String, type: String,
  options: [{ label: String, value: String }],
  placeholder: String, required: Boolean, defaultValue: String,
  validation: { min: Number, max: Number }
});

const querySchema = new mongoose.Schema({
  name: String, description: String, template: String,
  fields: [fieldSchema], queryType: String, tags: [String],
  moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isPublic: { type: Boolean, default: true }, usageCount: { type: Number, default: 0 },
  versions: [], allowedRoles: [String], isActive: { type: Boolean, default: true }
}, { timestamps: true });

const moduleSchema = new mongoose.Schema({
  name: String, description: String, icon: String,
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', default: null },
  queryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Query', default: null },
  order: Number, allowedRoles: [String], isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

const User   = mongoose.model('User',   userSchema);
const Query  = mongoose.model('Query',  querySchema);
const Module = mongoose.model('Module', moduleSchema);

// ── Helpers ────────────────────────────────────────────────────────────────
const hash = pw => bcrypt.hash(pw, 12);

async function main() {
  console.log('🔌 Connecting to MongoDB…');
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected\n');

  // Wipe existing data
  await Promise.all([User.deleteMany(), Query.deleteMany(), Module.deleteMany()]);
  console.log('🗑  Cleared existing data\n');

  // ── Users ──────────────────────────────────────────────────────────────
  const [adminPw, userPw] = await Promise.all([hash('admin123'), hash('user123')]);

  const admin = await User.create({
    name: 'Admin User', email: 'admin@example.com', password: adminPw, role: 'admin'
  });
  const regular = await User.create({
    name: 'Regular User', email: 'user@example.com', password: userPw, role: 'user'
  });
  console.log('👤 Users created');
  console.log('   admin@example.com  /  admin123');
  console.log('   user@example.com   /  user123\n');

  // ── Modules ────────────────────────────────────────────────────────────
  const modUsers = await Module.create({
    name: 'User Management', icon: 'Database', order: 1,
    allowedRoles: ['admin', 'user'], createdBy: admin._id
  });
  const modFinance = await Module.create({
    name: 'Finance', icon: 'BarChart3', order: 2,
    allowedRoles: ['admin'], createdBy: admin._id
  });
  const modReports = await Module.create({
    name: 'Reports', icon: 'Layers', order: 3,
    allowedRoles: ['admin', 'user'], createdBy: admin._id
  });
  console.log('📂 Modules created\n');

  // ── Queries ────────────────────────────────────────────────────────────
  const queries = await Query.insertMany([
    {
      name: 'Find Users by Status',
      description: 'Retrieve users filtered by their account status and optional role',
      template: `SELECT id, name, email, role, created_at\nFROM users\nWHERE status = '{{status}}'\n  AND role = '{{role}}'\nORDER BY created_at DESC\nLIMIT {{limit}};`,
      queryType: 'SELECT',
      tags: ['users', 'filter', 'common'],
      moduleId: modUsers._id,
      createdBy: admin._id,
      isPublic: true,
      fields: [
        { name: 'status', label: 'Account Status', type: 'dropdown', required: true,
          options: [{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Banned', value: 'banned' }] },
        { name: 'role', label: 'User Role', type: 'dropdown', required: true,
          options: [{ label: 'Admin', value: 'admin' }, { label: 'User', value: 'user' }, { label: 'Moderator', value: 'moderator' }] },
        { name: 'limit', label: 'Row Limit', type: 'number', required: false, defaultValue: '50',
          validation: { min: 1, max: 1000 } }
      ]
    },
    {
      name: 'Insert New User',
      description: 'Add a new user record to the users table',
      template: `INSERT INTO users (name, email, password_hash, role, status, created_at)\nVALUES ('{{name}}', '{{email}}', '{{password_hash}}', '{{role}}', '{{status}}', NOW());`,
      queryType: 'INSERT',
      tags: ['users', 'create'],
      moduleId: modUsers._id,
      createdBy: admin._id,
      isPublic: true,
      fields: [
        { name: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'John Doe' },
        { name: 'email', label: 'Email Address', type: 'text', required: true, placeholder: 'john@example.com' },
        { name: 'password_hash', label: 'Password Hash', type: 'text', required: true, placeholder: 'bcrypt hash' },
        { name: 'role', label: 'Role', type: 'dropdown', required: true,
          options: [{ label: 'User', value: 'user' }, { label: 'Admin', value: 'admin' }, { label: 'Moderator', value: 'moderator' }] },
        { name: 'status', label: 'Status', type: 'dropdown', required: true,
          options: [{ label: 'Active', value: 'active' }, { label: 'Pending', value: 'pending' }] }
      ]
    },
    {
      name: 'Update User Role',
      description: 'Change the role of a specific user by their ID',
      template: `UPDATE users\nSET role = '{{new_role}}',\n    updated_at = NOW()\nWHERE id = {{user_id}};`,
      queryType: 'UPDATE',
      tags: ['users', 'admin'],
      moduleId: modUsers._id,
      createdBy: admin._id,
      isPublic: false,
      allowedRoles: ['admin'],
      fields: [
        { name: 'user_id', label: 'User ID', type: 'number', required: true, placeholder: '42' },
        { name: 'new_role', label: 'New Role', type: 'dropdown', required: true,
          options: [{ label: 'User', value: 'user' }, { label: 'Admin', value: 'admin' }, { label: 'Moderator', value: 'moderator' }] }
      ]
    },
    {
      name: 'Deactivate User',
      description: 'Soft-delete a user account by setting status to inactive',
      template: `UPDATE users\nSET status = 'inactive',\n    deactivated_at = NOW(),\n    deactivation_reason = '{{reason}}'\nWHERE id = {{user_id}}\n  AND status != 'inactive';`,
      queryType: 'UPDATE',
      tags: ['users', 'admin', 'soft-delete'],
      moduleId: modUsers._id,
      createdBy: admin._id,
      isPublic: false,
      allowedRoles: ['admin'],
      fields: [
        { name: 'user_id', label: 'User ID', type: 'number', required: true },
        { name: 'reason', label: 'Reason', type: 'dropdown', required: true,
          options: [
            { label: 'Policy Violation', value: 'policy_violation' },
            { label: 'User Request', value: 'user_request' },
            { label: 'Inactivity', value: 'inactivity' },
            { label: 'Other', value: 'other' }
          ] }
      ]
    },
    {
      name: 'Transaction Summary by Date Range',
      description: 'Summarize financial transactions within a given date range and category',
      template: `SELECT\n  category,\n  COUNT(*) AS transaction_count,\n  SUM(amount) AS total_amount,\n  AVG(amount) AS avg_amount,\n  MIN(created_at) AS first_txn,\n  MAX(created_at) AS last_txn\nFROM transactions\nWHERE created_at BETWEEN '{{start_date}}' AND '{{end_date}}'\n  AND category = '{{category}}'\n  AND status = 'completed'\nGROUP BY category\nORDER BY total_amount DESC;`,
      queryType: 'SELECT',
      tags: ['finance', 'reports', 'aggregate'],
      moduleId: modFinance._id,
      createdBy: admin._id,
      isPublic: false,
      allowedRoles: ['admin'],
      fields: [
        { name: 'start_date', label: 'Start Date', type: 'date', required: true },
        { name: 'end_date', label: 'End Date', type: 'date', required: true },
        { name: 'category', label: 'Category', type: 'dropdown', required: true,
          options: [
            { label: 'Sales', value: 'sales' }, { label: 'Refund', value: 'refund' },
            { label: 'Subscription', value: 'subscription' }, { label: 'Other', value: 'other' }
          ] }
      ]
    },
    {
      name: 'Insert Transaction',
      description: 'Record a new financial transaction',
      template: `INSERT INTO transactions (user_id, amount, currency, category, description, status, created_at)\nVALUES ({{user_id}}, {{amount}}, '{{currency}}', '{{category}}', '{{description}}', 'pending', NOW());`,
      queryType: 'INSERT',
      tags: ['finance', 'create'],
      moduleId: modFinance._id,
      createdBy: admin._id,
      isPublic: false,
      allowedRoles: ['admin'],
      fields: [
        { name: 'user_id', label: 'User ID', type: 'number', required: true },
        { name: 'amount', label: 'Amount', type: 'number', required: true, validation: { min: 0.01 } },
        { name: 'currency', label: 'Currency', type: 'dropdown', required: true,
          options: [{ label: 'USD', value: 'USD' }, { label: 'EUR', value: 'EUR' }, { label: 'GBP', value: 'GBP' }, { label: 'INR', value: 'INR' }] },
        { name: 'category', label: 'Category', type: 'dropdown', required: true,
          options: [{ label: 'Sales', value: 'sales' }, { label: 'Refund', value: 'refund' }, { label: 'Subscription', value: 'subscription' }] },
        { name: 'description', label: 'Description', type: 'textarea', required: false, placeholder: 'Transaction details...' }
      ]
    },
    {
      name: 'Monthly Active Users Report',
      description: 'Count users who logged in at least once during a given month',
      template: `SELECT\n  DATE_FORMAT(last_login, '%Y-%m') AS month,\n  COUNT(DISTINCT id) AS active_users,\n  role\nFROM users\nWHERE last_login >= '{{year}}-{{month}}-01'\n  AND last_login < DATE_ADD('{{year}}-{{month}}-01', INTERVAL 1 MONTH)\nGROUP BY month, role\nORDER BY month DESC;`,
      queryType: 'SELECT',
      tags: ['reports', 'users', 'monthly'],
      moduleId: modReports._id,
      createdBy: admin._id,
      isPublic: true,
      fields: [
        { name: 'year', label: 'Year', type: 'number', required: true, defaultValue: new Date().getFullYear().toString(),
          validation: { min: 2000, max: 2100 } },
        { name: 'month', label: 'Month (MM)', type: 'dropdown', required: true,
          options: [
            { label: 'January', value: '01' }, { label: 'February', value: '02' }, { label: 'March', value: '03' },
            { label: 'April', value: '04' }, { label: 'May', value: '05' }, { label: 'June', value: '06' },
            { label: 'July', value: '07' }, { label: 'August', value: '08' }, { label: 'September', value: '09' },
            { label: 'October', value: '10' }, { label: 'November', value: '11' }, { label: 'December', value: '12' }
          ] }
      ]
    },
    {
      name: 'Delete Old Audit Logs',
      description: 'Permanently remove audit log entries older than N days',
      template: `DELETE FROM audit_logs\nWHERE created_at < DATE_SUB(NOW(), INTERVAL {{days}} DAY)\n  AND log_type = '{{log_type}}';`,
      queryType: 'DELETE',
      tags: ['admin', 'maintenance', 'cleanup'],
      createdBy: admin._id,
      isPublic: false,
      allowedRoles: ['admin'],
      fields: [
        { name: 'days', label: 'Retention Days', type: 'number', required: true, defaultValue: '90',
          validation: { min: 7, max: 3650 } },
        { name: 'log_type', label: 'Log Type', type: 'dropdown', required: true,
          options: [
            { label: 'Access Logs', value: 'access' }, { label: 'Error Logs', value: 'error' },
            { label: 'Change Logs', value: 'change' }, { label: 'All', value: '%' }
          ] }
      ]
    },
    {
      name: 'Product Inventory Search',
      description: 'Search product inventory with multiple optional filters',
      template: `SELECT p.id, p.name, p.sku, p.price, p.stock_qty, c.name AS category\nFROM products p\nJOIN categories c ON p.category_id = c.id\nWHERE p.name LIKE '%{{search_term}}%'\n  AND p.price BETWEEN {{min_price}} AND {{max_price}}\n  AND p.stock_qty >= {{min_stock}}\n  AND c.slug = '{{category}}'\nORDER BY p.stock_qty ASC\nLIMIT {{limit}};`,
      queryType: 'SELECT',
      tags: ['inventory', 'products', 'search'],
      createdBy: admin._id,
      isPublic: true,
      fields: [
        { name: 'search_term', label: 'Search Term', type: 'text', required: false, placeholder: 'e.g. laptop' },
        { name: 'min_price', label: 'Min Price', type: 'number', required: true, defaultValue: '0' },
        { name: 'max_price', label: 'Max Price', type: 'number', required: true, defaultValue: '999999' },
        { name: 'min_stock', label: 'Min Stock Qty', type: 'number', required: true, defaultValue: '1' },
        { name: 'category', label: 'Category Slug', type: 'text', required: false, placeholder: 'electronics' },
        { name: 'limit', label: 'Row Limit', type: 'number', required: false, defaultValue: '25', validation: { min: 1, max: 500 } }
      ]
    }
  ]);

  console.log(`📝 ${queries.length} queries created\n`);

  // Link submodules back to queries
  await Module.create([
    { name: 'Create User', icon: 'Zap', parentId: modUsers._id, queryId: queries[1]._id, order: 1, allowedRoles: ['admin'], createdBy: admin._id },
    { name: 'Update Role', icon: 'Zap', parentId: modUsers._id, queryId: queries[2]._id, order: 2, allowedRoles: ['admin'], createdBy: admin._id },
    { name: 'Insert Transaction', icon: 'Zap', parentId: modFinance._id, queryId: queries[5]._id, order: 1, allowedRoles: ['admin'], createdBy: admin._id },
    { name: 'Transaction Summary', icon: 'Zap', parentId: modFinance._id, queryId: queries[4]._id, order: 2, allowedRoles: ['admin'], createdBy: admin._id },
    { name: 'MAU Report', icon: 'Zap', parentId: modReports._id, queryId: queries[6]._id, order: 1, allowedRoles: ['admin', 'user'], createdBy: admin._id },
  ]);

  console.log('🗂  Submodules linked to queries\n');
  console.log('✅ Seed complete!\n');
  console.log('─────────────────────────────────────────');
  console.log('  Admin : admin@example.com  /  admin123');
  console.log('  User  : user@example.com   /  user123');
  console.log('─────────────────────────────────────────\n');
  process.exit(0);
}

main().catch(err => { console.error('❌ Seed failed:', err); process.exit(1); });
