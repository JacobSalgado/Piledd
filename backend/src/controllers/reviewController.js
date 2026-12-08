const mongoose = require('mongoose');
const Review = require('../models/Review');
const User = require('../models/User');
const logActivity = require('../utils/activity');
const { refreshMediaRating } = require('../services/ratings');
const { searchRegex, parsePaging, parseSort, paginate } = require('../utils/listQuery');

const REVIEW_SORTS = {
  newest: { createdAt: -1, _id: -1 },
  rating: { rating: -1, createdAt: -1, _id: -1 },
  lowest: { rating: 1, createdAt: -1, _id: -1 },
};

// populate() = replace an ID with selected fields from the referenced document
const AUTHOR = { path: 'user', select: 'username' };
const TITLE = { path: 'media', select: 'title type coverUrl' };

// GET /api/media/:id/reviews
exports.listForMedia = async (req, res) => {
  const paging = parsePaging(req.query);
  const { sortKey, sort } = parseSort(req.query.sort, REVIEW_SORTS, 'newest');
  const result = await paginate(Review, { media: req.media._id }, { ...paging, sort }, { populate: AUTHOR });
  res.json({ ...result, sort: sortKey });
};

// GET /api/media/:id/reviews/me
exports.getMine = async (req, res) => {
  const review = await Review.findOne({ user: req.userId, media: req.media._id }).lean();
  res.json({ review }); // null if they haven't reviewed it yet
};

// PUT /api/media/:id/reviews/me   → create OR update (upsert)
exports.saveMine = async (req, res) => {
  const { rating, body = '' } = req.body ?? {};

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5.' });
  }
  if (typeof body !== 'string' || body.length > 2000) {
    return res.status(400).json({ message: 'Review text must be at most 2000 characters.' });
  }

  const review = await Review.findOneAndUpdate(
    { user: req.userId, media: req.media._id },
    { rating, body },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
  );

  await refreshMediaRating(req.media._id);
  logActivity(req, 'REVIEW_SAVED', {
    user: req.user,
    details: { mediaId: req.media._id.toString(), title: req.media.title, rating },
  });
  res.json({ review });
};

// DELETE /api/media/:id/reviews/me
exports.deleteMine = async (req, res) => {
  const deleted = await Review.findOneAndDelete({ user: req.userId, media: req.media._id });
  if (!deleted) return res.status(404).json({ message: "You haven't reviewed this title." });

  await refreshMediaRating(req.media._id);
  logActivity(req, 'REVIEW_DELETED', { user: req.user, details: { mediaId: req.media._id.toString() } });
  res.status(204).end();
};

// DELETE /api/reviews/:reviewId   (admin moderation)
exports.deleteById = async (req, res) => {
  const { reviewId } = req.params;
  if (!mongoose.isObjectIdOrHexString(reviewId)) return res.status(400).json({ message: 'Invalid ID.' });

  const deleted = await Review.findByIdAndDelete(reviewId);
  if (!deleted) return res.status(404).json({ message: 'Review not found.' });

  await refreshMediaRating(deleted.media);
  logActivity(req, 'ADMIN_REVIEW_DELETED', {
    user: req.user,
    details: { reviewId, authorId: deleted.user.toString() },
  });
  res.status(204).end();
};

// GET /api/reviews?q=&minRating=&username=&sort=&page=   ← Deliverable 1 for reviews
exports.searchReviews = async (req, res) => {
  const { q, minRating, username } = req.query;
  const filter = {};

  const regex = searchRegex(q);
  if (regex) filter.body = regex;

  const min = Number(minRating);
  if (Number.isInteger(min) && min >= 1 && min <= 5) {
    filter.rating = mongoose.trusted({ $gte: min });
  }

  if (typeof username === 'string' && username.trim()) {
    const author = await User.findOne({ username: username.trim().toLowerCase() }).select('_id').lean();
    if (!author) return res.json({ results: [], page: 1, limit: 20, total: 0, totalPages: 1 });
    filter.user = author._id;
  }

  const paging = parsePaging(req.query);
  const { sortKey, sort } = parseSort(req.query.sort, REVIEW_SORTS, 'newest');
  const result = await paginate(Review, filter, { ...paging, sort }, { populate: [AUTHOR, TITLE] });
  res.json({ ...result, sort: sortKey });
};