const User = require('../models/User');
const Employee = require('../models/Employee');

const getUsers = async (req, res) => {
  try {
    const { search } = req.query;
    const query = search ? { username: { $regex: search, $options: 'i' } } : {};
    const users = await User.find(query)
      .select('-password -resetToken -resetTokenExpiry')
      .populate({ path: 'employee', populate: [{ path: 'department', select: 'name' }, { path: 'position', select: 'name' }] })
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -resetToken -resetTokenExpiry')
      .populate({ path: 'employee', populate: [{ path: 'department', select: 'name' }, { path: 'position', select: 'name' }] });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createUser = async (req, res) => {
  try {
    const { username, password, role, employeeId } = req.body;
    if (!username || !password || !employeeId)
      return res.status(400).json({ message: 'Username, password, and employee are required' });

    const usernameExists = await User.findOne({ username });
    if (usernameExists) return res.status(400).json({ message: 'Username already taken' });

    const employee = await Employee.findById(employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const empHasUser = await User.findOne({ employee: employeeId });
    if (empHasUser) return res.status(400).json({ message: 'This employee already has a user account' });

    const user = await User.create({ username, password, role: role || 'user', employee: employeeId });

    const populated = await User.findById(user._id)
      .select('-password -resetToken -resetTokenExpiry')
      .populate({ path: 'employee', populate: [{ path: 'department', select: 'name' }, { path: 'position', select: 'name' }] });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (username) {
      const exists = await User.findOne({ username, _id: { $ne: req.params.id } });
      if (exists) return res.status(400).json({ message: 'Username already taken' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (username) user.username = username;
    if (password) user.password = password;
    if (role) user.role = role;
    await user.save();

    const populated = await User.findById(user._id)
      .select('-password -resetToken -resetTokenExpiry')
      .populate({ path: 'employee', populate: [{ path: 'department', select: 'name' }, { path: 'position', select: 'name' }] });

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (req.session.userId && req.session.userId.toString() === req.params.id)
      return res.status(400).json({ message: 'You cannot delete your own account' });

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, getUser, createUser, updateUser, deleteUser };
