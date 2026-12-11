const logger = require('../utils/logger');

const USER_AGENT = process.env.API_USER_AGENT || 'Piledd/1.0';
const LIMIT = 12;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, retries = 1) {
  const started = Date.now();
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });

  logger.info('External API call', {
    host: new URL(url).hostname,
    status: res.status,
    durationMs: Date.now() - started,
  });

  // 429 = Too Many Requests: wait a moment, then retry once
  if (res.status === 429 && retries > 0) {
    await sleep(1500);
    return fetchJson(url, retries - 1);
  }
  if (!res.ok) throw new Error(`${new URL(url).hostname} responded with ${res.status}`);
  return res.json();
}

// Jikan allows about 3 requests per second. Every Jikan call waits its turn
// in this queue, with a 400ms gap after each one, so we never exceed the limit.
let jikanQueue = Promise.resolve();
function jikanJson(url) {
  const result = jikanQueue.then(() => fetchJson(url));
  jikanQueue = result.catch(() => {}).then(() => sleep(400));
  return result;
}

// ---------- Normalizers: different APIs in, one shape out ----------

function fromOpenLibrary(doc, type) {
  const coverId = doc.cover_i ?? doc.cover_id;
  return {
    source: 'openlibrary',
    externalId: String(doc.key),
    type,
    title: doc.title ?? '',
    authors: doc.author_name ?? doc.authors?.map((a) => a.name) ?? [],
    coverUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null,
    year: doc.first_publish_year ?? null,
    description: '',
  };
}

function fromJikan(manga) {
  return {
    source: 'jikan',
    externalId: String(manga.mal_id),
    type: 'manga',
    title: manga.title_english || manga.title || '',
    authors: (manga.authors ?? []).map((a) => a.name),
    coverUrl: manga.images?.jpg?.large_image_url ?? manga.images?.jpg?.image_url ?? null,
    year: manga.published?.prop?.from?.year ?? null,
    description: manga.synopsis ?? '',
  };
}

function fromJikanCharacter(c) {
  return {
    source: 'jikan',
    externalId: String(c.mal_id),
    name: c.name ?? '',
    imageUrl: c.images?.jpg?.image_url ?? null,
  };
}

const hasTitle = (item) => item.title.length > 0;

// ---------- Featured lists ----------

async function trendingBooks() {
  const data = await fetchJson(`https://openlibrary.org/trending/daily.json?limit=${LIMIT}`);
  return (data.works ?? []).map((d) => fromOpenLibrary(d, 'book')).filter(hasTitle);
}

async function graphicNovels() {
  const data = await fetchJson(`https://openlibrary.org/subjects/graphic_novels.json?limit=${LIMIT}`);
  return (data.works ?? []).map((d) => fromOpenLibrary(d, 'comic')).filter(hasTitle);
}

async function topManga() {
  const data = await jikanJson(`https://api.jikan.moe/v4/top/manga?limit=${LIMIT}`);
  return (data.data ?? []).map(fromJikan).filter(hasTitle);
}

// ---------- Search ----------

async function searchBooks(query) {
  const params = new URLSearchParams({
    q: query,
    limit: String(LIMIT),
    fields: 'key,title,author_name,cover_i,first_publish_year',
  });
  const data = await fetchJson(`https://openlibrary.org/search.json?${params}`);
  return (data.docs ?? []).map((d) => fromOpenLibrary(d, 'book')).filter(hasTitle);
}

async function searchManga(query) {
  const params = new URLSearchParams({ q: query, limit: String(LIMIT), sfw: 'true' });
  const data = await jikanJson(`https://api.jikan.moe/v4/manga?${params}`);
  return (data.data ?? []).map(fromJikan).filter(hasTitle);
}

// ---------- Characters ----------

async function searchCharacters(query) {
  const params = new URLSearchParams({ q: query, limit: String(LIMIT), order_by: 'favorites', sort: 'desc' });
  const data = await jikanJson(`https://api.jikan.moe/v4/characters?${params}`);
  return (data.data ?? []).map(fromJikanCharacter).filter((c) => c.name);
}

async function mangaCharacters(malId) {
  if (!/^\d+$/.test(malId)) return [];
  const data = await jikanJson(`https://api.jikan.moe/v4/manga/${malId}/characters`);
  return (data.data ?? [])
    .slice(0, LIMIT)
    .map((entry) => fromJikanCharacter(entry.character))
    .filter((c) => c.name);
}

// ---------- Details ----------

const OL_WORK_KEY = /^\/works\/OL\d+W$/;

async function openLibraryWorkDetails(workKey) {
  // Only ever request URLs built from validated values
  if (!OL_WORK_KEY.test(workKey)) return null;

  const data = await fetchJson(`https://openlibrary.org${workKey}.json`);
  // Open Library returns description as either a string or { type, value }
  const description =
    typeof data.description === 'string' ? data.description : data.description?.value ?? '';

  return {
    description: description.slice(0, 5000),
    subjects: (data.subjects ?? []).slice(0, 10),
  };
}

module.exports = {
  trendingBooks, graphicNovels, topManga,
  searchBooks, searchManga,
  searchCharacters, mangaCharacters,
  openLibraryWorkDetails,
};