const Report = require('../models/Report');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const User = require('../models/User');

// Submit Report
exports.createReport = async (req, res) => {
    try {
        const { targetType, targetId, reason, description } = req.body;
        
        const report = new Report({
            targetType,
            targetId,
            targetTypeModel: targetType === 'post' ? 'Post' : 'Comment',
            reporter: req.user.id,
            reason,
            description
        });

        await report.save();

        // Notify admins about new report
        const admins = await User.find({ role: 'admin' });
        if (admins.length > 0) {
            for (const admin of admins) {
                try {
                    await Notification.create({
                        recipient: admin._id,
                        sender: req.user.id,
                        type: 'reported',
                        postId: targetType === 'post' ? targetId : null,
                        commentId: targetType === 'comment' ? targetId : null,
                        message: `New report: ${reason}`
                    });
                } catch (err) {
                    console.error('Failed to notify admin:', err);
                }
            }
        }

        res.status(201).json({ message: 'Report submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get All Reports (Admin)
exports.getReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate('reporter', 'name email')
            .populate({
                path: 'targetId',
                refPath: 'targetTypeModel',
                select: 'title content author post isDeleted'
            })
            .sort({ createdAt: -1 });
        res.status(200).json(reports);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update Report Status (Admin)
exports.updateReportStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!report) return res.status(404).json({ message: 'Report not found' });
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete Reported Content (Admin)
exports.deleteReportedContent = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);
        if (!report) return res.status(404).json({ message: 'Report not found' });

        if (report.targetType === 'post') {
            await Post.findByIdAndDelete(report.targetId);
        } else {
            await Comment.findByIdAndDelete(report.targetId);
        }

        report.status = 'resolved';
        await report.save();

        res.status(200).json({ message: 'Content deleted and report resolved' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
