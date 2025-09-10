const { body } = require('express-validator');

const rejectUsernameField = body('username')
  .not()
  .exists()
  .withMessage('Username is not allowed. Use email only.');

const registerValidator = [
  rejectUsernameField,
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidator = [
  rejectUsernameField,
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { registerValidator, loginValidator };


