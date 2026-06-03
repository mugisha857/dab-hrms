const Position = require('../models/Position');
const Employee = require('../models/Employee');

const getPositions = async (req, res) => {
  try {
    const { search } = req.query;
    const query = search ? { name: { $regex: search, $options: 'i' } } : {};
    const positions = await Position.find(query).sort({ name: 1 });
    res.json(positions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPosition = async (req, res) => {
  try {
    const position = await Position.findById(req.params.id);
    if (!position) return res.status(404).json({ message: 'Position not found' });
    res.json(position);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPosition = async (req, res) => {
  try {
    const { name, qualifications } = req.body;
    if (!name || !qualifications)
      return res.status(400).json({ message: 'Name and qualifications are required' });

    const exists = await Position.findOne({ name: { $regex: `^${name}$`, $options: 'i' } });
    if (exists) return res.status(400).json({ message: 'Position already exists' });

    const position = await Position.create({ name, qualifications });
    res.status(201).json(position);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePosition = async (req, res) => {
  try {
    const { name, qualifications } = req.body;
    if (!name || !qualifications)
      return res.status(400).json({ message: 'Name and qualifications are required' });

    const exists = await Position.findOne({
      name: { $regex: `^${name}$`, $options: 'i' },
      _id: { $ne: req.params.id },
    });
    if (exists) return res.status(400).json({ message: 'Position name already taken' });

    const position = await Position.findByIdAndUpdate(
      req.params.id,
      { name, qualifications },
      { new: true, runValidators: true }
    );
    if (!position) return res.status(404).json({ message: 'Position not found' });
    res.json(position);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deletePosition = async (req, res) => {
  try {
    const hasEmployees = await Employee.findOne({ position: req.params.id });
    if (hasEmployees)
      return res.status(400).json({ message: 'Cannot delete position with assigned employees' });

    const position = await Position.findByIdAndDelete(req.params.id);
    if (!position) return res.status(404).json({ message: 'Position not found' });
    res.json({ message: 'Position deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPositions, getPosition, createPosition, updatePosition, deletePosition };
