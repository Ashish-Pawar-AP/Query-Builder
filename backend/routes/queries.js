const router = require('express').Router();
const Query = require('../models/Query');
const Activity = require('../models/Activity');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

// GET all queries
router.get('/', auth, async (req, res) => {
  try {
    const { search, type, moduleId, tags, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };

    if (req.user.role !== 'admin') {
      filter.$or = [{ isPublic: true }, { allowedRoles: req.user.role }];
    }
    if (search) filter.$text = { $search: search };
    if (type) filter.queryType = type;
    if (moduleId) filter.moduleId = moduleId;
    if (tags) filter.tags = { $in: tags.split(',') };

    const [queries, total] = await Promise.all([
      Query.find(filter)
        .populate('createdBy', 'name email')
        .populate('moduleId', 'name')
        .sort({ usageCount: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Query.countDocuments(filter)
    ]);

    res.json({ queries, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single query
router.get('/:id', auth, async (req, res) => {
  try {
    const query = await Query.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('moduleId', 'name');
    if (!query || !query.isActive) return res.status(404).json({ message: 'Query not found' });
    res.json({ query });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create query (admin only)
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const query = new Query({ ...req.body, createdBy: req.user._id });
    await query.save();
    await Activity.create({ user: req.user._id, action: 'query_created', queryId: query._id });
    res.status(201).json({ query });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update query (admin only)
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const query = await Query.findById(req.params.id);
    if (!query) return res.status(404).json({ message: 'Query not found' });

    // Save version history
    query.versions.push({
      template: query.template,
      fields: query.fields,
      modifiedBy: req.user._id,
      versionNote: req.body.versionNote || 'Updated'
    });

    const { versionNote, ...updateData } = req.body;
    Object.assign(query, updateData);
    await query.save();

    await Activity.create({ user: req.user._id, action: 'query_updated', queryId: query._id });
    res.json({ query });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE query (admin only)
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const query = await Query.findById(req.params.id);
    if (!query) return res.status(404).json({ message: 'Query not found' });
    query.isActive = false;
    await query.save();
    await Activity.create({ user: req.user._id, action: 'query_deleted', queryId: query._id });
    res.json({ message: 'Query deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST track query usage
router.post('/:id/use', auth, async (req, res) => {
  try {
    const query = await Query.findByIdAndUpdate(req.params.id, { $inc: { usageCount: 1 } }, { new: true });
    if (!query) return res.status(404).json({ message: 'Query not found' });

    await Activity.create({ user: req.user._id, action: 'query_used', queryId: query._id, metadata: req.body });

    // Update user recent queries
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { recentQueries: { query: query._id } }
    });
    await User.findByIdAndUpdate(req.user._id, {
      $push: { recentQueries: { $each: [{ query: query._id, usedAt: new Date() }], $position: 0, $slice: 10 } }
    });

    res.json({ message: 'Usage tracked' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST toggle favorite
router.post('/:id/favorite', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isFav = user.favorites.includes(req.params.id);
    if (isFav) {
      user.favorites = user.favorites.filter(id => id.toString() !== req.params.id);
    } else {
      user.favorites.push(req.params.id);
    }
    await user.save();
    res.json({ isFavorite: !isFav });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST rollback to version
router.post('/:id/rollback/:versionIndex', auth, adminOnly, async (req, res) => {
  try {
    const query = await Query.findById(req.params.id);
    const version = query.versions[req.params.versionIndex];
    if (!version) return res.status(404).json({ message: 'Version not found' });

    query.versions.push({ template: query.template, fields: query.fields, modifiedBy: req.user._id, versionNote: 'Before rollback' });
    query.template = version.template;
    query.fields = version.fields;
    await query.save();
    res.json({ query });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
