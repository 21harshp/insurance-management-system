const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        default: '',
        trim: true,
    },
    salesManagerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'in_progress', 'done'],
        default: 'pending',
    },
    isArchived: {
        type: Boolean,
        default: false,
    },
    archivedAt: {
        type: Date,
        default: null,
    },
    staffCompletedAt: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
});

taskSchema.index({ salesManagerId: 1, isArchived: 1 });
taskSchema.index({ assignedTo: 1, isArchived: 1 });

module.exports = mongoose.model('Task', taskSchema);
