const mongoose = require('mongoose');
const Review = require('../models/Review');
const Media = require('../models/Media');

// recomputes a title's average
async function refreshMediaRating(mediaId) {
    const [stats] = await Review.aggregate([
        { $match: { media: new mongoose.Types.ObjectId(String(mediaId)) }},
        { $group: { _id: null, avg: { $avg: '$rating'}, count: { $sum: 1}}},
    ]);
    
    await Media.updateOne(
        { _id: mediaId },
        {
            ratingAvg: stats ? Math.round(stats.avg * 10) / 10 : 0,
            ratingCount: stats?.count ?? 0,
        }
    );
}

module.exports = { refreshMediaRating };