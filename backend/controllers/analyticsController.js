const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Report = require('../models/Report');
const User = require('../models/User');
const Bookmark = require('../models/Bookmark');
const mongoose = require('mongoose');

// Helper to get dates for trend (last 30 days)
const getTrendDates = () => {
    const dates = [];
    for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
};

// ── USER ANALYTICS ──
exports.getUserAnalytics = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        // 1. Post Summary & Engagement
        const postsSummary = await Post.aggregate([
            { $match: { author: userId, isDeleted: false } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        const totalPosts = postsSummary.reduce((acc, curr) => acc + curr.count, 0);

        // 2. Engagement Detailed
        const postEngagement = await Post.aggregate([
            { $match: { author: userId, isDeleted: false } },
            { 
                $project: { 
                    likes: { $size: '$likes' },
                    views: { $ifNull: ['$views', 0] },
                    wordCount: { $strLenCP: { $ifNull: ['$content', ""] } } 
                } 
            },
            { 
                $group: { 
                    _id: null, 
                    totalLikes: { $sum: '$likes' },
                    totalViews: { $sum: '$views' },
                    totalChars: { $sum: '$wordCount' }
                } 
            }
        ]);

        const stats = postEngagement[0] || { totalLikes: 0, totalViews: 0, totalChars: 0 };
        
        // 3. Comments Received
        const userPostIds = await Post.find({ author: userId, isDeleted: false }).distinct('_id');
        const commentsReceived = await Comment.countDocuments({ post: { $in: userPostIds } });

        // 4. Top Performing Post
        const topPost = await Post.findOne({ author: userId, isDeleted: false })
            .sort({ 'likes.length': -1, views: -1 })
            .select('title views likes createdAt category')
            .limit(1);

        // 5. Category Distribution
        const categoryDist = await Post.aggregate([
            { $match: { author: userId, isDeleted: false } },
            { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // 6. Activity Trend
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const trendAggregation = await Post.aggregate([
            { $match: { author: userId, createdAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const trendDates = getTrendDates();
        const trendMap = Object.fromEntries(trendAggregation.map(t => [t._id, t.count]));
        const activityTrend = trendDates.map(date => ({
            date: date.split('-').slice(1).join('/'),
            posts: trendMap[date] || 0
        }));

        res.status(200).json({
            summary: {
                totalPosts,
                postsByStatus: Object.fromEntries(postsSummary.map(s => [s._id, s.count])),
                totalLikes: stats.totalLikes,
                totalViews: stats.totalViews,
                commentsReceived,
                avgReadingTime: Math.ceil(stats.totalChars / 1000) || 0, // Approx 1 min per 1000 chars
                engagementRate: totalPosts > 0 ? ((stats.totalLikes + commentsReceived) / totalPosts).toFixed(1) : 0
            },
            topPost,
            categories: categoryDist.map(c => ({ name: c._id || 'Uncategorized', value: c.count })),
            activityTrend
        });
    } catch (error) {
        console.error('User Analytics Error:', error);
        res.status(500).json({ message: 'Error fetching user analytics', error: error.message });
    }
};

// ── ADMIN ANALYTICS ──
exports.getAdminAnalytics = async (req, res) => {
    try {
        // 1. Platform Health
        const totalUsers = await User.countDocuments();
        const totalPosts = await Post.countDocuments();
        const postsByStatus = await Post.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        
        const reportsSummary = await Report.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // 2. Moderation Detailed
        const flaggedPosts = await Post.countDocuments({ isFlagged: true });
        const reportTypes = await Report.aggregate([
            { $group: { _id: '$targetType', count: { $sum: 1 } } }
        ]);

        // 3. Trends (Last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const dailyAgg = async (Model, match = {}) => {
            return await Model.aggregate([
                { $match: { ...match, createdAt: { $gte: thirtyDaysAgo } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        count: { $sum: 1 }
                    }
                }
            ]);
        };

        const [reportTrend, userTrend, postTrend] = await Promise.all([
            dailyAgg(Report),
            dailyAgg(User),
            dailyAgg(Post)
        ]);

        const trendDates = getTrendDates();
        const reportMap = Object.fromEntries(reportTrend.map(t => [t._id, t.count]));
        const userMap = Object.fromEntries(userTrend.map(t => [t._id, t.count]));
        const postMap = Object.fromEntries(postTrend.map(t => [t._id, t.count]));

        const trendData = trendDates.map(date => ({
            date: date.split('-').slice(1).join('/'),
            reports: reportMap[date] || 0,
            newUsers: userMap[date] || 0,
            newPosts: postMap[date] || 0
        }));

        res.status(200).json({
            platform: {
                totalUsers,
                totalPosts,
                totalComments: await Comment.countDocuments(),
                postsByStatus: Object.fromEntries(postsByStatus.map(s => [s._id, s.count])),
                reportsByStatus: Object.fromEntries(reportsSummary.map(s => [s._id, s.count])),
            },
            moderation: {
                flaggedPosts,
                reportTypes: Object.fromEntries(reportTypes.map(t => [t._id, t.count]))
            },
            trendData
        });
    } catch (error) {
        console.error('Admin Analytics Error:', error);
        res.status(500).json({ message: 'Error fetching admin analytics', error: error.message });
    }
};
