const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function searchRegex(q) {
    if (typeof q !== 'string') return null;
    const term = q.trim().slice(0,100);
    if (term.length === 0) return null;
    return RegExp(escapeRegex(term), 'i');
}

function parsePaging(query) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT));
    return { page, limit, skip: (page - 1) * limit};
}

function parseSort(value, sortOptions, defaultKey) {
    const key = typeof value === 'string' && Object.hasOwn(sortOptions, value) ? value : defaultKey;
    return {sortKey: key, sort: sortOptions[key]};
}

// runs the page query and the total count in parallel
async function paginate(model, filter, {sort, skip, limit, page}, {select, populate} = {}) {
    let query = model.find(filter).sort(sort).skip(skip).limit(limit).lean();
    if (select) query = query.select(select);
    if (populate) query = query.populate(populate);

    const [results, total] = await Promise.all([query, model.countDocuments(filter)]);
    return { results, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit))};
}
module.exports = { searchRegex, parsePaging, parseSort, paginate };