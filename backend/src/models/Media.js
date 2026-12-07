const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
    {
        source: { type: String, enum: ['openlibrary', 'jikan'], required: true},
        externalId: {type: String, required: true},
        type: {type: String, enum: ['book', 'manga', 'comic'], required: true},
        title: {type: String, required: true},
        authors: { type: [String], default: []},
        coverUrl: { type: String, default: null},
        year: {type: Number, default: null},
        description: {type: String, default: ''},
        ratingAvg: { type: Number, default: 0 },
        ratingCount: { type: Number, default: 0 },
    },
    {timestamps: true}
);

// one document per title per source, which prevents duplicates
mediaSchema.index({ source: 1, externalId: 1}, { unique: true});

mediaSchema.index({ type: 1, ratingAvg: -1});
mediaSchema.index({ title: 1});

module.exports = mongoose.model('Media', mediaSchema);