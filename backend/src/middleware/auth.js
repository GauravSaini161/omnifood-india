const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { error } = require('../utils/apiResponse');

const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return error(res, 'Not authenticated', 401);
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return error(res, 'User not found', 401);
    next();
  } catch {
    return error(res, 'Invalid token', 401);
  }
};

const admin = (req, res, next) => {
  if (req.user?.role !== 'admin') return error(res, 'Admin access required', 403);
  next();
};

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

module.exports = { protect, admin, signToken };
