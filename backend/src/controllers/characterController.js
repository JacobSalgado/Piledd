const Character = require('../models/Character');
const mediaApis = require('../services/mediaApis');
const cache = require('../utils/cache');
const logger = require('../utils/logger');

const CACHE_TTL = 60 * 60 * 1000; // 1 hour: character lists rarely change

// Same upsert pattern as saveToCatalog: returns saved docs (with _id) in the original order
async function saveCharacters(items) {
  const unique = [...new Map(items.map((c) => [c.externalId, c])).values()];
  if (unique.length === 0) return [];

  await Character.bulkWrite(
    unique.map((c) => ({
      updateOne: {
        filter: { source: c.source, externalId: c.externalId },
        update: { $set: c },
        upsert: true,
      },
    }))
  );

  const docs = await Character.find({
    $or: unique.map(({ source, externalId }) => ({ source, externalId })),
  }).lean();
  const byId = new Map(docs.map((d) => [d.externalId, d]));
  return unique.map((c) => byId.get(c.externalId)).filter(Boolean);
}

// GET /api/characters/search?q=luffy
exports.searchCharacters = async (req, res) => {
  const { q } = req.query;
  if (typeof q !== 'string' || q.trim().length < 2 || q.length > 100) {
    return res.status(400).json({ message: 'Search term must be 2 to 100 characters.' });
  }

  const cacheKey = `chars:search:${q.trim().toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ results: cached });

  try {
    const results = await saveCharacters(await mediaApis.searchCharacters(q.trim()));
    cache.set(cacheKey, results, CACHE_TTL);
    res.json({ results });
  } catch (err) {
    logger.warn('Character search failed', { error: err.message });
    res.status(502).json({ message: 'Character lookup is unavailable. Try again shortly.' });
  }
};

// GET /api/media/:id/characters   (req.media set by loadMedia)
exports.charactersForMedia = async (req, res) => {
  if (req.media.source !== 'jikan') return res.json({ results: [] }); // Open Library has no characters

  const cacheKey = `chars:media:${req.media._id}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ results: cached });

  try {
    const results = await saveCharacters(await mediaApis.mangaCharacters(req.media.externalId));
    cache.set(cacheKey, results, CACHE_TTL);
    res.json({ results });
  } catch (err) {
    logger.warn('Character list failed', { mediaId: req.media._id.toString(), error: err.message });
    res.status(502).json({ message: 'Character lookup is unavailable. Try again shortly.' });
  }
};