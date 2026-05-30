const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');
const { auth, isSalesManagerOrStaff } = require('../middleware/auth');

const getSalesManagerId = (user) => (
    user.role === 'staff' ? user.parentSalesManager : user._id
);

const populateOptions = [
    { path: 'assignedTo', select: 'userId name' },
    { path: 'createdBy', select: 'userId name role' },
];

const formatTask = (task) => {
    const obj = task.toObject ? task.toObject() : task;
    return {
        ...obj,
        awaitingSmConfirmation: obj.status === 'done' && !obj.isArchived,
    };
};

const findTeamTask = async (taskId, salesManagerId) => {
    return Task.findOne({ _id: taskId, salesManagerId });
};

const verifyStaffBelongsToManager = async (staffId, salesManagerId) => {
    const staff = await User.findOne({
        _id: staffId,
        role: 'staff',
        parentSalesManager: salesManagerId,
    });
    return staff;
};

// List tasks (active todo or history)
router.get('/', auth, isSalesManagerOrStaff, async (req, res) => {
    try {
        const salesManagerId = getSalesManagerId(req.user);
        const archived = req.query.archived === 'true';
        const query = {
            salesManagerId,
            isArchived: archived,
        };

        if (req.user.role === 'staff') {
            query.assignedTo = req.userId;
        } else if (req.query.assignedTo) {
            const staff = await verifyStaffBelongsToManager(req.query.assignedTo, salesManagerId);
            if (!staff) {
                return res.status(400).json({ message: 'Invalid staff member' });
            }
            query.assignedTo = req.query.assignedTo;
        }

        const allowedStatuses = ['pending', 'in_progress', 'done'];
        if (req.query.status && allowedStatuses.includes(req.query.status)) {
            query.status = req.query.status;
        }

        const tasks = await Task.find(query)
            .populate(populateOptions)
            .sort({ updatedAt: -1 });

        res.json(tasks.map(formatTask));
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create task
router.post('/', auth, isSalesManagerOrStaff, async (req, res) => {
    try {
        const { title, description, assignedTo } = req.body;
        const salesManagerId = getSalesManagerId(req.user);

        if (!title || !String(title).trim()) {
            return res.status(400).json({ message: 'Task title is required' });
        }

        let assigneeId = assignedTo;

        if (req.user.role === 'staff') {
            assigneeId = req.userId;
        } else {
            if (!assigneeId) {
                return res.status(400).json({ message: 'Please assign the task to a staff member' });
            }
            const staff = await verifyStaffBelongsToManager(assigneeId, salesManagerId);
            if (!staff) {
                return res.status(400).json({ message: 'Invalid staff member for assignment' });
            }
        }

        const task = new Task({
            title: String(title).trim(),
            description: description ? String(description).trim() : '',
            salesManagerId,
            assignedTo: assigneeId,
            createdBy: req.userId,
            status: 'pending',
        });

        await task.save();
        await task.populate(populateOptions);

        res.status(201).json(formatTask(task));
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update task status (staff: own tasks only)
router.patch('/:id/status', auth, isSalesManagerOrStaff, async (req, res) => {
    try {
        const { status } = req.body;
        const allowed = ['pending', 'in_progress', 'done'];

        if (!allowed.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const salesManagerId = getSalesManagerId(req.user);
        const task = await findTeamTask(req.params.id, salesManagerId);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.isArchived) {
            return res.status(400).json({ message: 'Cannot update an archived task' });
        }

        if (req.user.role === 'staff' && task.assignedTo.toString() !== req.userId.toString()) {
            return res.status(403).json({ message: 'You can only update your own tasks' });
        }

        if (req.user.role === 'salesManager') {
            return res.status(403).json({ message: 'Sales managers cannot change task status directly' });
        }

        task.status = status;
        task.staffCompletedAt = status === 'done' ? new Date() : null;
        await task.save();
        await task.populate(populateOptions);

        res.json(formatTask(task));
    } catch (error) {
        console.error('Update task status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// SM confirms completed task → move to history
router.patch('/:id/archive', auth, isSalesManagerOrStaff, async (req, res) => {
    try {
        if (req.user.role !== 'salesManager') {
            return res.status(403).json({ message: 'Only sales managers can complete and archive tasks' });
        }

        const salesManagerId = getSalesManagerId(req.user);
        const task = await findTeamTask(req.params.id, salesManagerId);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.isArchived) {
            return res.status(400).json({ message: 'Task is already archived' });
        }

        if (task.status !== 'done') {
            return res.status(400).json({ message: 'Task must be marked done by staff before archiving' });
        }

        task.isArchived = true;
        task.archivedAt = new Date();
        await task.save();
        await task.populate(populateOptions);

        res.json(formatTask(task));
    } catch (error) {
        console.error('Archive task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete task (SM only, active tasks)
router.delete('/:id', auth, isSalesManagerOrStaff, async (req, res) => {
    try {
        if (req.user.role !== 'salesManager') {
            return res.status(403).json({ message: 'Only sales managers can delete tasks' });
        }

        const salesManagerId = getSalesManagerId(req.user);
        const task = await findTeamTask(req.params.id, salesManagerId);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.isArchived) {
            return res.status(400).json({ message: 'Cannot delete archived tasks' });
        }

        await task.deleteOne();
        res.json({ message: 'Task deleted' });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
