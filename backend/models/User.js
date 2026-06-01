const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    originalEmail: {
        type: String,
        default: null,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
    },
    avatar: {
        type: String,
        default: '',
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    deletionRequest: {
        status: {
            type: String,
            enum: ['none', 'pending', 'rejected', 'approved'],
            default: 'none',
        },
        requestedAt: {
            type: Date,
            default: null,
        },
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
    deletedAt: {
        type: Date,
        default: null,
    },
    bookmarks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post'
    }],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

UserSchema.index(
    { email: 1 },
    { 
        unique: true, 
        partialFilterExpression: { isDeleted: false } 
    }
);

module.exports = mongoose.model('User', UserSchema);
