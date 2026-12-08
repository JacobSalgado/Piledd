const mongoose = require('mongoose');
const Favorite = require('../models/Favorite');
const Character = require('../models/Character');
const logActivity = require('../utils/activity');
const { favoritesFor, topCharacters } = require('../services/favorites');

const MAX_FAVORITES = 10;

// GET /api/users/me/favorites
exports.getMine = async (req, res) => {
  res.json({ results: await favoritesFor(req.userId) });
};

// GET /api/characters/top
exports.getGlobalTop = async (req, res) => {
  res.json({ results: await topCharacters(10) });
};

// POST /api/users/me/favorites   { characterId }
exports.add = async (req, res) => {
  const { characterId } = req.body ?? {};
  if (!mongoose.isObjectIdOrHexString(characterId)) {
    return res.status(400).json({ message: 'Invalid character.' });
  }

  const character = await Character.findById(characterId).select('name').lean();
  if (!character) return res.status(404).json({ message: 'Character not found.' });

  const count = await Favorite.countDocuments({ user: req.userId });
  if (count >= MAX_FAVORITES) {
    return res.status(400).json({ message: `You can have up to ${MAX_FAVORITES} favorite characters.` });
  }

  try {
    await Favorite.create({ user: req.userId, character: characterId });
  } catch (err) {
    // The unique index caught a duplicate: the end state is what they wanted anyway
    if (err.code === 11000) return res.json({ message: 'Already in your favorites.' });
    throw err;
  }

  logActivity(req, 'FAVORITE_ADDED', { user: req.user, details: { characterId, name: character.name } });
  res.status(201).json({ message: 'Added to favorites.' });
};

// DELETE /api/users/me/favorites/:characterId
exports.remove = async (req, res) => {
  const { characterId } = req.params;
  if (!mongoose.isObjectIdOrHexString(characterId)) {
    return res.status(400).json({ message: 'Invalid character.' });
  }

  const result = await Favorite.deleteOne({ user: req.userId, character: characterId });
  if (result.deletedCount === 0) return res.status(404).json({ message: 'Not in your favorites.' });

  logActivity(req, 'FAVORITE_REMOVED', { user: req.user, details: { characterId } });
  res.status(204).end();
};