const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    character: { type: mongoose.Schema.Types.ObjectId, ref: 'Character', required: true },
  },
  { timestamps: true }
);

// A user can favorite a character once. Also serves "my favorites" queries.
favoriteSchema.index({ user: 1, character: 1 }, { unique: true });
// Speeds up the global "group by character" count
favoriteSchema.index({ character: 1 });

module.exports = mongoose.model('Favorite', favoriteSchema);