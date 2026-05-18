const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { User } = require('../models');
const { signToken } = require('../middleware/auth');
const { success, error } = require('../utils/apiResponse');
const { welcomeEmail, resetPasswordEmail } = require('../utils/email');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return error(res, 'Email already registered', 400);
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashed });
    welcomeEmail(name, email).catch(() => {});
    const token = signToken(user._id);
    success(res, { token, user: { _id: user._id, name, email, role: user.role } }, 'Registered', 201);
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password)))
      return error(res, 'Invalid credentials', 401);
    const token = signToken(user._id);
    success(res, { token, user: { _id: user._id, name: user.name, email, role: user.role } });
  } catch (err) { next(err); }
};

exports.getMe = async (req, res) => {
  success(res, { user: req.user });
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return success(res, null, 'If that email exists, a reset link has been sent.');
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetToken = resetTokenHash;
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    const resetURL = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
    resetPasswordEmail(user.name, email, resetURL).catch(() => {});
    success(res, null, 'If that email exists, a reset link has been sent.');
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });
    if (!user) return error(res, 'Token is invalid or has expired', 400);
    user.password = await bcrypt.hash(password, 12);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    const jwtToken = signToken(user._id);
    success(res, { token: jwtToken, user: { _id: user._id, name: user.name, email: user.email, role: user.role } }, 'Password reset successful');
  } catch (err) { next(err); }
};
