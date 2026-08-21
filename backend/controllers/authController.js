const bcrypt = require('bcryptjs');
const { supabase, isSupabaseConfigured } = require('../config/supabase');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { formatUser } = require('../utils/supabaseHelper');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, username, email, password, gamingId, game, profileImage, role } = req.body;

    // Validation
    if (!name || !username || !email || !password || !gamingId || !game) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (name, username, email, password, gamingId, game)',
      });
    }

    // Email format validation
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    if (isSupabaseConfigured()) {
      // Check existing email
      const { data: existingEmail } = await supabase
        .from('users')
        .select('id')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists',
        });
      }

      // Check existing username
      const { data: existingUsername } = await supabase
        .from('users')
        .select('id')
        .eq('username', username)
        .maybeSingle();

      if (existingUsername) {
        return res.status(400).json({
          success: false,
          message: 'Username is already taken',
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert([
          {
            name,
            username,
            email: email.toLowerCase(),
            password_hash,
            gaming_id: gamingId,
            game,
            profile_image: profileImage || '',
            role: role || 'player',
          },
        ])
        .select('*')
        .single();

      if (insertError || !newUser) {
        console.error('Supabase user insert error:', insertError);
        return res.status(400).json({
          success: false,
          message: 'Failed to create user in database: ' + (insertError ? insertError.message : ''),
        });
      }

      const formatted = formatUser(newUser);

      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          ...formatted,
          token: generateToken(formatted.id),
        },
      });
    }

    // Fallback MongoDB Flow
    const userExistsByEmail = await User.findOne({ email });
    if (userExistsByEmail) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    const userExistsByUsername = await User.findOne({ username });
    if (userExistsByUsername) {
      return res.status(400).json({
        success: false,
        message: 'Username is already taken',
      });
    }

    const user = await User.create({
      name,
      username,
      email,
      password,
      gamingId,
      game,
      profileImage: profileImage || '',
      role: role || 'player',
    });

    if (user) {
      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          _id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
          gamingId: user.gamingId,
          game: user.game,
          profileImage: user.profileImage,
          role: user.role,
          token: generateToken(user._id),
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid user data',
      });
    }
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/username and password',
      });
    }

    if (isSupabaseConfigured()) {
      // Find user by email or username
      const searchVal = email.trim();
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .or(`email.ilike.${searchVal.toLowerCase()},username.eq.${searchVal}`)
        .maybeSingle();

      if (error || !user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email/username or password',
        });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email/username or password',
        });
      }

      const formatted = formatUser(user);

      return res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          ...formatted,
          token: generateToken(formatted.id),
        },
      });
    }

    // Fallback MongoDB Flow
    const user = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: email }],
    });

    if (user && (await user.matchPassword(password))) {
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          _id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
          gamingId: user.gamingId,
          game: user.game,
          profileImage: user.profileImage,
          role: user.role,
          token: generateToken(user._id),
        },
      });
    } else {
      return res.status(401).json({
        success: false,
        message: 'Invalid email/username or password',
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    if (req.user) {
      return res.status(200).json({
        success: true,
        data: req.user,
      });
    }

    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
