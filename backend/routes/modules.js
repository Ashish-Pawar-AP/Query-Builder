const router = require('express').Router();
const Module = require('../models/Module');
const { auth, adminOnly } = require('../middleware/auth');

// GET all modules (tree structure)
router.get('/', auth, async (req, res) => {
  try {
    const modules = await Module.find({ isActive: true })
      .populate('queryId', 'name queryType')
      .sort({ order: 1 });

    // Build tree
    const buildTree = (items, parentId = null) => {
      return items
        .filter(item => String(item.parentId) === String(parentId))
        .map(item => ({ ...item.toObject(), children: buildTree(items, item._id) }));
    };

    res.json({ modules, tree: buildTree(modules) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create module
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const module = new Module({ ...req.body, createdBy: req.user._id });
    await module.save();
    res.status(201).json({ module });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update module
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const module = await Module.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!module) return res.status(404).json({ message: 'Module not found' });
    res.json({ module });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE module
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await Module.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Module deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
