import jwt from 'jsonwebtoken';
import mg from 'mailgun-js';

// =====================
// BASE URL
// =====================
export const baseUrl = () =>
  process.env.BASE_URL
    ? process.env.BASE_URL
    : process.env.NODE_ENV !== 'production'
    ? 'http://localhost:3000'
    : 'https://yourdomain.com';

// =====================
// GENERATE TOKEN
// =====================
export const generateToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '30d',
    }
  );
};

// =====================
// AUTH MIDDLEWARE (FIXED)
// =====================
export const isAuth = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).send({ message: 'No Token' });
  }

  if (!authorization.startsWith('Bearer ')) {
    return res.status(401).send({ message: 'Invalid Token Format' });
  }

  const token = authorization.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).send({ message: 'Invalid Token' });
  }
};

// =====================
// ADMIN CHECK
// =====================
export const isAdmin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(401).send({ message: 'No Admin Access' });
  }
};

// =====================
// MAILGUN
// =====================
export const mailgun = () =>
  mg({
    apiKey: process.env.MAILGUN_API_KEY,
    domain: process.env.MAILGUN_DOMAIN,
  });

// =====================
// EMAIL TEMPLATE
// =====================
export const payOrderEmailTemplate = (order) => {
  return `
    <h1>Thanks for shopping with us</h1>
    <p>Hi ${order.user.name},</p>

    <h2>Order ${order._id}</h2>

    <p>Total: $${order.totalPrice.toFixed(2)}</p>

    <p>We will deliver your order soon.</p>
  `;
};