const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    targetType: {
        type: String,
        enum: ['post', 'comment', 'reply'],
        required: true,
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'targetTypeModel',
    },
    targetTypeModel: {
        type: String,
        required: true,
        enum: ['Post', 'Comment'],
    },
    reporter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    reason: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    status: {
        type: String,
        enum: ['pending', 'resolved', 'ignored'],
        default: 'pending',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Report', ReportSchema);
