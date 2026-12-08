const mongoose = require('mongoose');
const Media = require('../models/Media');

// validates :id and attaches the title as req.media
async function loadMedia(req, res, next) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: 'Invalid ID. '});
    }

    const media = await Media.findById(req.params.id).select('title type source externalId').lean();
    if (!media) return res.status(404).json({message: 'Title not found'});

    req.media = media;
    next();
}

module.exports = loadMedia;