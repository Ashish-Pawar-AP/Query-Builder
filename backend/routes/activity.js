const router = require('express').Router();
const Activity = require('../models/Activity');
const Query = require('../models/Query');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

// GET activity log (admin)
router.get('/', auth, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const [activities, total] = await Promise.all([
      Activity.find()
        .populate('user', 'name email role')
        .populate('queryId', 'name queryType')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Activity.countDocuments()
    ]);
    res.json({ activities, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET analytics dashboard (admin)
router.get('/analytics', auth, adminOnly, async (req, res) => {
  try {
    const [
      totalQueries,
      totalUsers,
      totalUsage,
      topQueries,
      recentActivity,
      queryTypeBreakdown
    ] = await Promise.all([
      Query.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true }),
      Activity.countDocuments({ action: 'query_used' }),
      Query.find({ isActive: true }).sort({ usageCount: -1 }).limit(5).select('name queryType usageCount'),
      Activity.find().populate('user', 'name').populate('queryId', 'name').sort({ createdAt: -1 }).limit(10),
      Query.aggregate([{ $group: { _id: '$queryType', count: { $sum: 1 } } }])
    ]);

    res.json({ totalQueries, totalUsers, totalUsage, topQueries, recentActivity, queryTypeBreakdown });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET user's own activity
router.get('/mine', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('favorites', 'name queryType description')
      .populate('recentQueries.query', 'name queryType description');
    res.json({ favorites: user.favorites, recentQueries: user.recentQueries });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
