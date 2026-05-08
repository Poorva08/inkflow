const BannedWord = require('../models/BannedWord');

const smartFilter = async (req, res, next) => {
    if (!req.body) return next();
    const { title, content } = req.body;
    let foundWords = [];

    try {
        const bannedWords = await BannedWord.find({});
        const wordList = bannedWords.map(bw => bw.word.toLowerCase());

        const checkText = (text) => {
            if (!text) return;

            // Strip HTML tags for processing
            const cleanText = text.replace(/<[^>]*>/g, ' ');
            
            wordList.forEach(word => {
                if (!word) return;
                
                // Escape word for regex
                const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                
                // Create a fuzzy pattern: allows optional non-alphanumeric chars between letters
                // Example: 'fuck' -> 'f[^a-z0-9]*u[^a-z0-9]*c[^a-z0-9]*k'
                const fuzzyPattern = escaped.split('').join('[^a-z0-9]*');
                
                // Use word boundaries (\b) to ensure we don't match substrings of larger harmless words
                // and use 'gi' for global case-insensitive matching
                const regex = new RegExp(`\\b${fuzzyPattern}\\b`, 'gi');
                
                if (regex.test(cleanText)) {
                    foundWords.push(word);
                }
            });
        };

        checkText(title);
        checkText(content);

        if (foundWords.length > 0) {
            req.isFlagged = true;
            req.flaggedWords = [...new Set(foundWords)];
        } else {
            req.isFlagged = false;
            req.flaggedWords = [];
        }

        next();
    } catch (error) {
        console.error('Moderation Error:', error);
        next();
    }
};

module.exports = smartFilter;
