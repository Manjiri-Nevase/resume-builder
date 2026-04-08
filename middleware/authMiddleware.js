// ============================================================
// Auth Middleware — Verifies JWT and attaches user to request
// ============================================================
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabaseClient');

const protect = async (req, res, next) => {
  let token;

  // Check for Bearer token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract token
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to request (exclude password)
      const { data: user, error } = await supabase
        .from('users')
        .select('id, name, email, theme_preference, created_at, updated_at')
        .eq('id', decoded.id)
        .single();
        
      if (error || !user) {
        return res.status(401).json({ message: 'User not found' });
      }
      
      // Keep _id mapping for consistency
      user._id = user.id;
      user.themePreference = user.theme_preference;
      
      req.user = user;

      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token invalid' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
