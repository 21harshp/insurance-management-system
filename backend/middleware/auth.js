const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ message: 'No authentication token, access denied' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        req.user = user;
        req.userId = user._id;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// Check if user is admin
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    next();
};

// Check if user is sales manager
const isSalesManager = (req, res, next) => {
    if (req.user.role !== 'salesManager') {
        return res.status(403).json({ message: 'Access denied. Sales Manager only.' });
    }
    next();
};

// Check if user is sales manager or staff (both can manage policies)
const isSalesManagerOrStaff = (req, res, next) => {
    if (req.user.role !== 'salesManager' && req.user.role !== 'staff') {
        return res.status(403).json({ message: 'Access denied.' });
    }
    next();
};

// Require the caller's login password (used for destructive actions)
const requireLoginPassword = async (req, res, next) => {
    try {
        const { password } = req.body || {};

        if (!password) {
            return res.status(400).json({ message: 'Password is required to delete this entry' });
        }

        const isMatch = await req.user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Incorrect password' });
        }

        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { auth, isAdmin, isSalesManager, isSalesManagerOrStaff, requireLoginPassword };
