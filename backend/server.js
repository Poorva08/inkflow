const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const BannedWord = require('./models/BannedWord');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: true, // Allow all origins
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    if (req.method === 'OPTIONS') {
        console.log('Preflight Request Received');
    }
    next();
});

// Serving static files with explicit CORS and logging
app.use('/uploads', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    console.log(`Image Request: ${req.url}`);
    next();
}, express.static(path.join(__dirname, 'uploads')));

// DB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/inkflow')
    .then(async () => {
        console.log('MongoDB Connected');
        // One-time migration: convert old string category to array
        try {
            const col = mongoose.connection.db.collection('posts');
            // Only match docs where category is NOT an array (i.e. a plain string)
            const result = await col.updateMany(
                { category: { $exists: true, $not: { $type: 'array' } } },
                [{ $set: { category: ['$category'] } }]
            );
            if (result.modifiedCount > 0) {
                console.log(`Migrated ${result.modifiedCount} posts: category string → array`);
            }
            // Safety: fix any nested arrays from previous bad migrations
            const posts = await col.find({}).toArray();
            let fixCount = 0;
            for (const post of posts) {
                if (Array.isArray(post.category) && post.category.some(c => Array.isArray(c))) {
                    await col.updateOne({ _id: post._id }, { $set: { category: post.category.flat() } });
                    fixCount++;
                }
            }
            if (fixCount > 0) console.log(`Fixed ${fixCount} posts with nested category arrays`);
        } catch (err) {
            console.log('Category migration skipped:', err.message);
        }

        // Auto-seed banned words if collection is empty
        try {
            const existingCount = await BannedWord.countDocuments();
            if (existingCount === 0) {
                const defaultWords = [
                    'fuck', 'shit', 'violent', 'cunt', 'dick', 'asshole', 'bitch', 'bastard', 'slut', 'whore',
                    'fck', 'scam', 'spam', 'worst', 'violence', 'violent', 'terrorist', 'hate', 'kill', 'suicide', 'drugs', 'porn',
                    'abuse', 'fake', 'cheat', 'fraud', 'harass', 'racist', 'nazi', 'terror', 'bad'
                ];
                const uniqueWords = [...new Set(defaultWords)];
                await BannedWord.insertMany(uniqueWords.map(word => ({ word })));
                console.log(`Seeded ${uniqueWords.length} banned words`);
            }
            // Ensure 'violent' and 'bad' are present even if already seeded
            const currentWords = await BannedWord.find({ word: { $in: ['violent', 'bad'] } });
            const missing = ['violent', 'bad'].filter(w => !currentWords.some(cw => cw.word === w));
            if (missing.length > 0) {
                await BannedWord.insertMany(missing.map(word => ({ word })));
                console.log(`Added missing banned words: ${missing.join(', ')}`);
            }
        } catch (err) {
            console.log('Banned word seeding skipped:', err.message);
        }

        // One-time migration: Fix soft-deleted users email addresses and indexes
        try {
            const userCol = mongoose.connection.db.collection('users');
            
            // 1. Migrate deleted users whose email was not updated to deleted__ format
            const deletedUsersToFix = await userCol.find({
                isDeleted: true,
                email: { $not: /^deleted__/ }
            }).toArray();

            if (deletedUsersToFix.length > 0) {
                console.log(`Found ${deletedUsersToFix.length} soft-deleted users with original emails. Migrating...`);
                for (const u of deletedUsersToFix) {
                    await userCol.updateOne(
                        { _id: u._id },
                        { 
                            $set: { 
                                originalEmail: u.email,
                                email: `deleted__${u._id}@deleted.local` 
                            }
                        }
                    );
                }
                console.log('Successfully updated soft-deleted user email formats.');
            }

            // 2. Drop the old email_1 index so the new partial index can be created
            const indexes = await userCol.indexes();
            const hasEmailIndex = indexes.some(idx => idx.name === 'email_1');
            if (hasEmailIndex) {
                console.log('Dropping old global unique index: email_1');
                await userCol.dropIndex('email_1');
                console.log('Old index dropped. Re-syncing indexes...');
                
                // Trigger mongoose to recreate the indexes
                const User = require('./models/User');
                await User.cleanIndexes(); // Clean any obsolete ones
                await User.createIndexes(); // Create new partial index
                console.log('Mongoose index synchronization complete.');
            }
        } catch (err) {
            console.log('User index and email migration skipped:', err.message);
        }
    })
    .catch(err => console.log('DB Connection Error:', err));

// Routes
app.get('/', (req, res) => {
    res.send('InkFlow API is running...');
});

// Import Routes (Consolidated)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/users', require('./routes/users'));
app.use('/api/bookmarks', require('./routes/bookmarks'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/analytics', require('./routes/analytics'));

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('GLOBAL_ERROR:', err);
    res.status(err.status || 500).json({
        message: err.message || 'An unexpected error occurred',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

