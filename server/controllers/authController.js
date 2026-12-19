import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const formatUserResponse = (user, includeToken = false) => {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt
  };
  if (includeToken) {
    payload.token = generateToken(user._id);
  }
  return payload;
};

export const registerUser = async (req, res, next) => {
  const { name, email, password, role = 'student' } = req.body;

  try {
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.toLowerCase().trim() : '';
    const passwordValue = typeof password === 'string' ? password : '';

    if (!trimmedName || !normalizedEmail || !passwordValue) {
      res.status(400);
      throw new Error('Please provide name, email, and password');
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      res.status(400);
      throw new Error('Please enter a valid email address');
    }

    if (passwordValue.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }

    if (!['student', 'host'].includes(role)) {
      res.status(400);
      throw new Error('Invalid role. Self-registration is limited to student or host.');
    }

    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: passwordValue,
      role,
      isActive: true
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: formatUserResponse(user, true)
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user && (await user.comparePassword(password))) {
      if (!user.isActive) {
        res.status(403);
        throw new Error('Your account is deactivated. Please contact an administrator.');
      }

      res.json({
        success: true,
        message: 'Login successful',
        data: formatUserResponse(user, true)
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: req.user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile (name, email, password)
// @route   PUT /api/auth/me
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, email, currentPassword, newPassword } = req.body;

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        res.status(400);
        throw new Error('Name cannot be empty');
      }
      user.name = trimmedName;
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).toLowerCase().trim();
      if (!normalizedEmail) {
        res.status(400);
        throw new Error('Email cannot be empty');
      }
      if (normalizedEmail !== user.email) {
        const existing = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: user._id }
        });
        if (existing) {
          res.status(400);
          throw new Error('An account with this email already exists');
        }
        user.email = normalizedEmail;
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        res.status(400);
        throw new Error('Current password is required to set a new password');
      }
      const matches = await user.comparePassword(currentPassword);
      if (!matches) {
        res.status(401);
        throw new Error('Current password is incorrect');
      }
      if (String(newPassword).length < 6) {
        res.status(400);
        throw new Error('New password must be at least 6 characters');
      }
      user.password = String(newPassword);
    }

    const updated = await user.save();

    res.json({
      success: true,
      message: 'Account details updated successfully',
      data: formatUserResponse(updated, true)
    });
  } catch (error) {
    next(error);
  }
};
