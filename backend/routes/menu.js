const router = require('express').Router();
const Module = require('../models/Module');
const { auth } = require('../middleware/auth');

// GET dynamic menu for current user
router.get('/', auth, async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.user.role !== 'admin') {
      filter.$or = [{ allowedRoles: { $size: 0 } }, { allowedRoles: req.user.role }];
    }

    const modules = await Module.find(filter)
      .populate('queryId', 'name queryType description')
      .sort({ order: 1 });

    const buildTree = (items, parentId = null) => {
      return items
        .filter(item => String(item.parentId || null) === String(parentId))
        .map(item => ({ ...item.toObject(), children: buildTree(items, item._id) }));
    };

    res.json({ menu: buildTree(modules) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
