const mongoose = require('mongoose');
const BannedWord = require('../models/BannedWord');
require('dotenv').config();

const words = [
    'fuck', 'shit', 'piss', 'cunt', 'dick', 'asshole', 'bitch', 'bastard', 'slut', 'whore',
    'fck', 'hell', 'scam', 'spam', 'hack', 'violence', 'terrorist', 'hate', 'kill', 'suicide', 'drugs', 'porn',
    'abuse', 'fake', 'cheat', 'fraud', 'harass', 'racist', 'nazi', 'terror', 'terrible', 'bullshit'
];

const seedBannedWords = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/inkflow');
        console.log('Connected to MongoDB for seeding...');

        // Clear existing
        await BannedWord.deleteMany({});
        
        const uniqueWords = [...new Set(words)];
        const wordObjects = uniqueWords.map(word => ({ word }));
        await BannedWord.insertMany(wordObjects);

        console.log('Banned words seeded successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding banned words:', error);
        process.exit(1);
    }
};

seedBannedWords();
