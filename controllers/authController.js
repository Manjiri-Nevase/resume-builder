// ============================================================
// Auth Controller — Register, Login, GetMe, UpdateTheme
// ============================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabaseClient');

// Helper: Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const { data: user, error } = await supabase
      .from('users')
      .insert([{ name, email, password: hashedPassword }])
      .select()
      .single();

    if (error) throw error;

    // Return user data with token
    res.status(201).json({
      _id: user.id, // mapped back to _id for frontend compatibility
      name: user.name,
      email: user.email,
      themePreference: user.theme_preference,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user by email
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Return user data with token (excluding password)
    res.json({
      _id: user.id, // frontend expects _id
      name: user.name,
      email: user.email,
      themePreference: user.theme_preference,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, theme_preference, created_at, updated_at')
      .eq('id', userId)
      .single();

    if (error) throw error;
    
    // frontend expects _id and themePreference
    user._id = user.id;
    user.themePreference = user.theme_preference;

    res.json(user);
  } catch (error) {
    console.error('GetMe error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update theme preference
// @route   PUT /api/auth/theme
// @access  Private
const updateTheme = async (req, res) => {
  try {
    const { themePreference } = req.body;

    if (!['light', 'dark'].includes(themePreference)) {
      return res.status(400).json({ message: 'Theme must be "light" or "dark"' });
    }

    const userId = req.user._id || req.user.id;

    const { data: user, error } = await supabase
      .from('users')
      .update({ theme_preference: themePreference })
      .eq('id', userId)
      .select('id, name, email, theme_preference, created_at, updated_at')
      .single();

    if (error) throw error;
    
    user._id = user.id;
    user.themePreference = user.theme_preference;

    res.json(user);
  } catch (error) {
    console.error('UpdateTheme error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const userId = req.user._id || req.user.id;

    // Check if email is taken by another user
    if (email && email !== req.user.email) {
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
        
      if (existing) {
        return res.status(400).json({ message: 'Email is already in use' });
      }
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;

    const { data: user, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select('id, name, email, theme_preference, created_at, updated_at')
      .single();

    if (error) throw error;
    
    user._id = user.id;
    user.themePreference = user.theme_preference;

    res.json(user);
  } catch (error) {
    console.error('UpdateProfile error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login, getMe, updateTheme, updateProfile };
