const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/middleware');
const Report = require('../models/Report');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { sanitizePost, sanitizeComment } = require('../utils/contentSanitizer');

const router = express.Router();

const createReport = async (req, res) => {
    try {
        const { targetType, targetId, reason, description } = req.body;
        const report = new Report({
            targetType, targetId, targetTypeModel: targetType === 'post' ? 'Post' : 'Comment',
            reporter: req.user.id, reason, description
        });
        await report.save();
        const admins = await User.find({ role: 'admin' });
        if (admins.length > 0) {
            for (const admin of admins) {
                try {
                    await Notification.create({
                        recipient: admin._id, sender: req.user.id, type: 'reported',
                        postId: targetType === 'post' ? targetId : null,
                        commentId: targetType === 'comment' ? targetId : null,
                        message: `New report: ${reason}`
                    });
                } catch (err) { console.error('Failed to notify admin:', err); }
            }
        }
        res.status(201).json({ message: 'Report submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate('reporter', 'name email')
            .populate({ path: 'targetId', refPath: 'targetTypeModel', select: 'title content author post isDeleted', populate: { path: 'author', select: 'name avatar isDeleted deletionRequest' } })
            .sort({ createdAt: -1 });

        const orphanedPendingReportIds = reports
            .filter((report) => report.status === 'pending' && !report.targetId)
            .map((report) => report._id);

        if (orphanedPendingReportIds.length > 0) {
            await Report.updateMany(
                { _id: { $in: orphanedPendingReportIds } },
                { status: 'resolved' }
            );
            reports.forEach((report) => {
                if (orphanedPendingReportIds.some((id) => id.equals(report._id))) {
                    report.status = 'resolved';
                }
            });
        }

        const sanitizedReports = reports.map((report) => {
            if (report.targetType === 'post' && report.targetId) {
                report.targetId = sanitizePost(report.targetId);
            }
            if (report.targetType === 'comment' && report.targetId) {
                report.targetId = sanitizeComment(report.targetId);
            }
            return report;
        });

        res.status(200).json(sanitizedReports);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateReportStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!report) return res.status(404).json({ message: 'Report not found' });
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteReportedContent = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);
        if (!report) return res.status(404).json({ message: 'Report not found' });
        const targetId = report.targetId;
        const targetTypeModel = report.targetTypeModel;
        if (report.targetType === 'post') {
            await Post.findByIdAndDelete(targetId);
        } else {
            await Comment.findByIdAndDelete(targetId);
        }
        await Report.updateMany(
            { targetId, targetTypeModel, status: 'pending' },
            { status: 'resolved' }
        );
        res.status(200).json({ message: 'Content deleted and report resolved' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

router.post('/', authMiddleware, createReport);
router.get('/', authMiddleware, adminMiddleware, getReports);
router.put('/:id/status', authMiddleware, adminMiddleware, updateReportStatus);
router.delete('/:id/content', authMiddleware, adminMiddleware, deleteReportedContent);

module.exports = router;
