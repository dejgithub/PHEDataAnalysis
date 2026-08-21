const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { signToken } = require('../middleware/auth');
const { audit } = require('../middleware/audit');

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase().trim() } });
  if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  await audit(req, 'LOGIN', 'auth', user.id, { email: user.email });
  res.json({
    token: signToken(user),
    user: { id: user.id, name: user.name, email: user.email, role: user.role, language: user.language },
  });
};

exports.me = async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, language: user.language });
};

exports.updateLanguage = async (req, res) => {
  const { language } = req.body || {};
  if (!['en', 'om'].includes(language)) return res.status(400).json({ error: 'language must be "en" or "om"' });
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { language } });
  res.json({ id: user.id, language: user.language });
};
