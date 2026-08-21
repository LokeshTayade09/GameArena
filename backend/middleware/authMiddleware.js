const jwt = require('jsonwebtoken');
const { supabase, isSupabaseConfigured } = require('../config/supabase');
const User = require('../models/User');
const { formatUser } = require('../utils/supabaseHelper');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gamearena_jwt_secret_key_2026_super_secure');

      if (isSupabaseConfigured()) {
        const { data: user, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', decoded.id)
          .single();

        if (error || !user) {
          return res.status(401).json({
            success: false,
            message: 'Not authorized, user not found in database',
          });
        }

        const formatted = formatUser(user);
        req.user = formatted;
      } else {
        // Fallback to MongoDB
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) {
          return res.status(401).json({
            success: false,
            message: 'Not authorized, user not found',
          });
        }
      }

      next();
    } catch (error) {
      console.error('Auth middleware error:', error);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed: ' + error.message,
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};

module.exports = { protect };
