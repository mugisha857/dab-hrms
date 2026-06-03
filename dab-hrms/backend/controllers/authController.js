const User = require('../models/User');
const crypto = require('crypto');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: 'Username and password are required' });

    const user = await User.findOne({ username }).populate({
      path: 'employee',
      populate: [{ path: 'department' }, { path: 'position' }],
    });

    if (!user) return res.status(401).json({ message: 'Invalid username or password' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });

    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.role = user.role;

    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        employee: user.employee,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Could not log out. Please try again.' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
};

const getSession = async (req, res) => {
  try {
    if (!req.session || !req.session.userId)
      return res.status(401).json({ message: 'Not authenticated' });

    const user = await User.findById(req.session.userId).populate({
      path: 'employee',
      populate: [{ path: 'department' }, { path: 'position' }],
    });

    if (!user) return res.status(401).json({ message: 'User not found' });

    res.json({
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        employee: user.employee,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) return res.status(400).json({ message: 'Username is required' });

    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const token = crypto.randomBytes(32).toString('hex');
    user.resetToken = token;
    user.resetTokenExpiry = Date.now() + 3600000;
    await user.save({ validateBeforeSave: false });

    res.json({
      message: 'Password reset token generated. Share this token with the admin to reset your password.',
      resetToken: token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword)
      return res.status(400).json({ message: 'Token and new password are required' });

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' });

    user.password = newPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successful. You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { login, logout, getSession, forgotPassword, resetPassword };
