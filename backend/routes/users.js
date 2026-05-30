const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { auth, isAdmin, isSalesManager, isSalesManagerOrStaff } = require('../middleware/auth');

const normalizeDate = (value) => {
    if (value === undefined) return undefined;
    if (value === null || value === '') return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return undefined;
    return date;
};

const getDaysLeftUntilEnd = (endDate) => {
    if (!endDate) return null;
    const now = new Date();
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    const diffMs = end.getTime() - now.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

// Get all sales managers (Admin only)
router.get('/sales-managers', auth, isAdmin, async (req, res) => {
    try {
        const salesManagers = await User.find({ role: 'salesManager' })
            .select('-__v')
            .sort({ createdAt: -1 });
        let hasStatusUpdates = false;

        // Get staff counts for all managers in one query
        const staffCounts = await User.aggregate([
            { $match: { role: 'staff' } },
            { $group: { _id: '$parentSalesManager', count: { $sum: 1 } } },
        ]);
        const staffCountMap = {};
        staffCounts.forEach(({ _id, count }) => {
            staffCountMap[_id.toString()] = count;
        });

        const managersWithPlanState = salesManagers.map((manager) => {
            const daysLeft = getDaysLeftUntilEnd(manager.packageEndDate);
            const isExpired = daysLeft !== null && daysLeft <= 0;
            const isExpiringSoon = daysLeft !== null && daysLeft > 0 && daysLeft <= 10;

            // Only toggle status automatically; keep all fields editable in admin panel.
            if (isExpired && manager.isEnabled !== false) {
                manager.isEnabled = false;
                hasStatusUpdates = true;
            }

            const managerObj = manager.toObject();
            return {
                ...managerObj,
                staffCount: staffCountMap[manager._id.toString()] || 0,
                plan: {
                    daysLeft,
                    isExpired,
                    isExpiringSoon,
                },
            };
        });

        if (hasStatusUpdates) {
            await Promise.all(
                salesManagers
                    .filter((manager) => manager.isModified('isEnabled'))
                    .map((manager) => manager.save())
            );
        }

        managersWithPlanState.sort((a, b) => {
            const priority = (item) => {
                if (item.plan?.isExpired) return 0;
                if (item.plan?.isExpiringSoon) return 1;
                return 2;
            };

            const priorityDiff = priority(a) - priority(b);
            if (priorityDiff !== 0) return priorityDiff;

            const aDays = a.plan?.daysLeft ?? Number.MAX_SAFE_INTEGER;
            const bDays = b.plan?.daysLeft ?? Number.MAX_SAFE_INTEGER;
            if (aDays !== bDays) return aDays - bDays;

            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        res.json(managersWithPlanState);
    } catch (error) {
        console.error('Get sales managers error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create sales manager (Admin only)
router.post('/sales-managers', auth, isAdmin, async (req, res) => {
    try {
        const { password, name, email, packageStartDate, packageEndDate } = req.body;

        if (!password) {
            return res.status(400).json({ message: 'Please provide a password' });
        }
        if (!name || !name.trim()) {
            return res.status(400).json({ message: 'Please provide a name' });
        }
        if (!email || !email.trim()) {
            return res.status(400).json({ message: 'Please provide an email' });
        }

        // Check if email is already in use
        const emailExists = await User.findOne({ email: email.trim().toLowerCase() });
        if (emailExists) {
            return res.status(400).json({ message: 'Email is already in use' });
        }

        // Generate unique userId for sales manager (starts at SM077)
        const count = await User.countDocuments({ role: 'salesManager' });
        const userId = `SM0${String(77 + count).padStart(3, '0')}`;

        const salesManager = new User({
            userId,
            password,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            packageStartDate: normalizeDate(packageStartDate),
            packageEndDate: normalizeDate(packageEndDate),
            role: 'salesManager',
            createdBy: req.userId,
        });

        await salesManager.save();

        res.status(201).json({
            id: salesManager._id,
            userId: salesManager.userId,
            name: salesManager.name,
            email: salesManager.email,
            role: salesManager.role,
            packageStartDate: salesManager.packageStartDate,
            packageEndDate: salesManager.packageEndDate,
            createdAt: salesManager.createdAt,
            message: 'Sales Manager created successfully',
        });
    } catch (error) {
        console.error('Create sales manager error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Reset sales manager password (Admin only)
router.put('/sales-managers/:id/reset-password', auth, isAdmin, async (req, res) => {
    try {
        const { newPassword } = req.body;
        const { id } = req.params;

        if (!newPassword) {
            return res.status(400).json({ message: 'Please provide a new password' });
        }

        const salesManager = await User.findById(id);

        if (!salesManager || salesManager.role !== 'salesManager') {
            return res.status(404).json({ message: 'Sales Manager not found' });
        }

        salesManager.password = newPassword;
        await salesManager.save();

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Update sales manager profile — name & email (Admin only)
router.patch('/sales-managers/:id/profile', auth, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, packageStartDate, packageEndDate } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({ message: 'Name is required' });
        }
        if (!email || !email.trim()) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const salesManager = await User.findById(id);
        if (!salesManager || salesManager.role !== 'salesManager') {
            return res.status(404).json({ message: 'Sales Manager not found' });
        }

        // Check email uniqueness (excluding self)
        const emailExists = await User.findOne({
            email: email.trim().toLowerCase(),
            _id: { $ne: id },
        });
        if (emailExists) {
            return res.status(400).json({ message: 'Email is already in use by another manager' });
        }

        salesManager.name = name.trim();
        salesManager.email = email.trim().toLowerCase();
        const normalizedStart = normalizeDate(packageStartDate);
        const normalizedEnd = normalizeDate(packageEndDate);

        if (normalizedStart !== undefined) {
            salesManager.packageStartDate = normalizedStart;
        }
        if (normalizedEnd !== undefined) {
            salesManager.packageEndDate = normalizedEnd;
            const daysLeft = getDaysLeftUntilEnd(normalizedEnd);
            if (daysLeft !== null && daysLeft <= 0) {
                salesManager.isEnabled = false;
            }
        }
        await salesManager.save();

        res.json({
            message: 'Profile updated successfully',
            name: salesManager.name,
            email: salesManager.email,
            packageStartDate: salesManager.packageStartDate,
            packageEndDate: salesManager.packageEndDate,
            isEnabled: salesManager.isEnabled,
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.patch('/sales-managers/:id/toggle-status', auth, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const salesManager = await User.findById(id);

        if (!salesManager || salesManager.role !== 'salesManager') {
            return res.status(404).json({ message: 'Sales Manager not found' });
        }

        salesManager.isEnabled = !salesManager.isEnabled;
        await salesManager.save();

        res.json({
            message: `Sales Manager ${salesManager.isEnabled ? 'enabled' : 'disabled'} successfully`,
            isEnabled: salesManager.isEnabled,
        });
    } catch (error) {
        console.error('Toggle status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update sales manager notes (Admin only)
router.patch('/sales-managers/:id/notes', auth, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { notes } = req.body;

        const salesManager = await User.findById(id);

        if (!salesManager || salesManager.role !== 'salesManager') {
            return res.status(404).json({ message: 'Sales Manager not found' });
        }

        salesManager.notes = notes || '';
        await salesManager.save();

        res.json({ message: 'Notes updated successfully', notes: salesManager.notes });
    } catch (error) {
        console.error('Update notes error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete sales manager (Admin only)
router.delete('/sales-managers/:id', auth, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const salesManager = await User.findById(id);

        if (!salesManager || salesManager.role !== 'salesManager') {
            return res.status(404).json({ message: 'Sales Manager not found' });
        }

        // Also delete all staff belonging to this SM
        await User.deleteMany({ parentSalesManager: id, role: 'staff' });
        await User.findByIdAndDelete(id);

        res.json({ message: 'Sales Manager deleted successfully' });
    } catch (error) {
        console.error('Delete sales manager error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update max staff allowed for a sales manager (Admin only)
router.patch('/sales-managers/:id/max-staff', auth, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { maxStaffAllowed } = req.body;

        if (maxStaffAllowed === undefined || maxStaffAllowed < 0 || maxStaffAllowed > 25) {
            return res.status(400).json({ message: 'maxStaffAllowed must be between 0 and 25' });
        }

        const salesManager = await User.findById(id);
        if (!salesManager || salesManager.role !== 'salesManager') {
            return res.status(404).json({ message: 'Sales Manager not found' });
        }

        salesManager.maxStaffAllowed = maxStaffAllowed;
        await salesManager.save();

        res.json({
            message: 'Staff limit updated successfully',
            maxStaffAllowed: salesManager.maxStaffAllowed,
        });
    } catch (error) {
        console.error('Update max staff error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ═══════════════════════════════════════════════════════════════
// Staff Management (Sales Manager only)
// ═══════════════════════════════════════════════════════════════

// Get all staff for the logged-in sales manager or staff member
router.get('/staff', auth, isSalesManagerOrStaff, async (req, res) => {
    try {
        const managerId = req.user.role === 'staff' ? req.user.parentSalesManager : req.userId;
        const staffMembers = await User.find({
            role: 'staff',
            parentSalesManager: managerId,
        })
            .select('-password -__v')
            .sort({ createdAt: -1 });

        let maxStaffAllowed = req.user.maxStaffAllowed;
        if (req.user.role === 'staff') {
            const sm = await User.findById(req.user.parentSalesManager).select('maxStaffAllowed');
            maxStaffAllowed = sm ? sm.maxStaffAllowed : 0;
        }

        res.json({
            staff: staffMembers,
            maxStaffAllowed: maxStaffAllowed,
        });
    } catch (error) {
        console.error('Get staff error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create staff (Sales Manager only)
router.post('/staff', auth, isSalesManager, async (req, res) => {
    try {
        const { password, name } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        // Check staff limit
        const currentStaffCount = await User.countDocuments({
            role: 'staff',
            parentSalesManager: req.userId,
        });

        if (currentStaffCount >= req.user.maxStaffAllowed) {
            return res.status(400).json({
                message: req.user.maxStaffAllowed === 0
                    ? 'Staff creation is not enabled for your account. Contact admin.'
                    : `Staff limit reached. You can create a maximum of ${req.user.maxStaffAllowed} staff members.`,
            });
        }

        // Generate unique staff userId (globally incrementing)
        const totalStaff = await User.countDocuments({ role: 'staff' });
        const staffUserId = `STF${String(totalStaff + 1).padStart(4, '0')}`;

        // Ensure uniqueness (in case of deletions causing gaps)
        const existingStaff = await User.findOne({ userId: staffUserId });
        let finalUserId = staffUserId;
        if (existingStaff) {
            // Find the max numeric suffix and increment
            const allStaff = await User.find({ role: 'staff' }).select('userId').lean();
            let maxNum = 0;
            allStaff.forEach(s => {
                const num = parseInt(s.userId.replace('STF', ''), 10);
                if (num > maxNum) maxNum = num;
            });
            finalUserId = `STF${String(maxNum + 1).padStart(4, '0')}`;
        }

        const staffMember = new User({
            userId: finalUserId,
            password,
            name: name ? name.trim() : '',
            role: 'staff',
            parentSalesManager: req.userId,
            createdBy: req.userId,
        });

        await staffMember.save();

        res.status(201).json({
            id: staffMember._id,
            userId: staffMember.userId,
            name: staffMember.name,
            role: staffMember.role,
            createdAt: staffMember.createdAt,
            message: 'Staff created successfully',
        });
    } catch (error) {
        console.error('Create staff error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Reset staff password (Sales Manager only)
router.put('/staff/:id/reset-password', auth, isSalesManager, async (req, res) => {
    try {
        const { newPassword } = req.body;
        const { id } = req.params;

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const staffMember = await User.findOne({
            _id: id,
            role: 'staff',
            parentSalesManager: req.userId,
        });

        if (!staffMember) {
            return res.status(404).json({ message: 'Staff member not found' });
        }

        staffMember.password = newPassword;
        await staffMember.save();

        res.json({ message: 'Staff password reset successfully' });
    } catch (error) {
        console.error('Reset staff password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete staff (Sales Manager only)
router.delete('/staff/:id', auth, isSalesManager, async (req, res) => {
    try {
        const { id } = req.params;

        const staffMember = await User.findOne({
            _id: id,
            role: 'staff',
            parentSalesManager: req.userId,
        });

        if (!staffMember) {
            return res.status(404).json({ message: 'Staff member not found' });
        }

        await User.findByIdAndDelete(id);

        res.json({ message: 'Staff deleted successfully' });
    } catch (error) {
        console.error('Delete staff error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
