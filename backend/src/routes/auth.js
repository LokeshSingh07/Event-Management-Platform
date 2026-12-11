const express = require('express');
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret_key', { expiresIn: '7d' });

const sanitizeOrg = (org) => ({
  _id: org._id,
  name: org.name,
  email: org.email,
  phone: org.phone,
  logo: org.logo,
  description: org.description,
  createdAt: org.createdAt,
});

// POST /api/auth/register
router.post('/register', upload.single('logo'), async (req, res) => {
  try {
    const { name, email, phone, password, description } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await Organization.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An organization with this email already exists' });
    }

    const logo = req.file ? `/uploads/${req.file.filename}` : '';
    const org = await Organization.create({
      name,
      email,
      phone,
      password,
      description: description || '',
      logo,
    });

    const token = signToken(org._id);
    res.status(201).json({ token, organization: sanitizeOrg(org) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const org = await Organization.findOne({ email: email.toLowerCase().trim() });
    if (!org || !(await org.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(org._id);
    res.json({ token, organization: sanitizeOrg(org) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ organization: sanitizeOrg(req.org) });
});

module.exports = router;
