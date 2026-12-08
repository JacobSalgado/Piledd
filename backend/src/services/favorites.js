const Favorite = require('../models/Favorite');
const Character = require('../models/Character');

// Personal list: one user's favorites, oldest first
async function favoritesFor(userId) {
  const favorites = await Favorite.find({ user: userId })
    .sort({ createdAt: 1 })
    .populate('character')
    .lean();
  return favorites.map((f) => f.character).filter(Boolean);
}

// Global list: most-favorited characters across ALL users
async function topCharacters(limit = 10) {
  return Favorite.aggregate([
    { $group: { _id: '$character', count: { $sum: 1 } } },   // count per character
    { $sort: { count: -1, _id: 1 } },                          // most favorited first
    { $limit: limit },
    {
      $lookup: {                                               // join character details
        from: Character.collection.name,                       // real collection name, not the model name
        localField: '_id',
        foreignField: '_id',
        as: 'character',
      },
    },
    { $unwind: '$character' },                                 // [ {...} ] → {...}
    { $project: { _id: 0, count: 1, character: { _id: 1, name: 1, imageUrl: 1 } } },
  ]);
}

module.exports = { favoritesFor, topCharacters };