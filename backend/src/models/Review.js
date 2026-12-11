const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
        media: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', required: true},
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: {validator: Number.isInteger, message: 'Rating must be a whole number from 1 to 5.'},
        },
        body: { type: String, trim: true, maxlength: [2000, 'Reviews can be at most 2000 characters.'], default: ''},
    },
    { timestamps: true}
);

// one review per user per title
reviewSchema.index({user: 1, media: 1}, {unique: true});

// reviews for this title, NEWEST first
reviewSchema.index({media: 1, createdAt: -1});

module.exports = mongoose.model('Review', reviewSchema);