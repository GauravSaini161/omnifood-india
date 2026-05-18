const { Contact } = require('../models');
const { success } = require('../utils/apiResponse');
const { contactAckEmail } = require('../utils/email');

exports.submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    await Contact.create({ name, email, subject, message });
    contactAckEmail(name, email).catch(() => {});
    success(res, null, 'Message received. We\'ll be in touch soon!', 201);
  } catch (err) { next(err); }
};
