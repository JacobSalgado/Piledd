const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema(
    {
        source: { type: String, enum: ['jikan'], required: true },
        externalId: { type: String, required: true },
        name: { type: String, required: true},
        imageUrl: { type: String, default: null},
    },
    { timestamps: true}
);

characterSchema.index({ source: 1, externalId: 1 }, { unique: true });

module.exports = mongoose.model('Character', characterSchema);