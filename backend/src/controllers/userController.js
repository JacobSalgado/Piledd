const User = require('../models/User');
const { searchRegex, parsePaging, parseSort, paginate } = require('../utils/listQuery');

const USER_SORTS = {
    username: { username: 1, _id: 1},
    newest: { createdAt: -1, _id: -1},
};

// ONLY FIELDS OTHER USERS CAN SEE. No email, no role
const PUBLIC_USER_FIELDS = 'username createdAt';

// GET users
exports.searchUsers = async (req, res) => {
    const filter = {};
    const regex = searchRegex(req.query.q);
    if (regex) filter.username = regex;

    const paging = parsePaging(req.query);
    const { sortKey, sort } = parseSort(req.query.sort, USER_SORTS, 'username');

    const result = await paginate(User, filter, { ...paging, sort }, { select: PUBLIC_USER_FIELDS});
    res.json({ ...result, sort: sortKey});
};

exports.PUBLIC_USER_FIELDS = PUBLIC_USER_FIELDS;