const bcrypt = require('bcrypt');
const User = require('../models/User');
const { createAccessToken } = require('../utils/tokens');
const { checkPassword } = require('../utils/passwordPolicy');
const { recordActivty } = require('../utils/activity');

const INVALID_LOGIN = {message: 'Invalid username/email or password'};

// a real bcrypt hash of a throwaway string. Comparing against it when the user
// doesn't exist makes "no such user" take as long as "wrong password"
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer-not-a-real-password', 12);

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

// fields only sent to client
const publicUser = (user) => ({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    mfaEnabled: Boolean(user.mfa?.enabled),
});

// the last step of EVERY successful login (password-only, or password + MFA)
async function issueSession(req, res, user) {
    await User.updateOne(
        {_id: user._id},
        { $set: {failedLoginAttempts: 0, lockUntil: null, lastLoginAt: new Date()}}
    );
    recordActivity(req, 'auth.login', {userId: user._id});
    return res.json({ token: createAccessToken(user), user: publicUser(user)});
}

exports.issueSession = issueSession;

exports.register = async (req, res) => {
    const { username, email, password } = req.body ?? {};

    // layer 1 of injection defense
    if (![username, email, password].every(isNonEmptyString)) {
        return res.status(400).json({ message: 'Username, email, and password are required'});
    }

    const problem = checkPassword(password, { username });
    if (problem) return res.status(400).json({message: problem});

    try {
        // pick fields explicitly
        const user = await User.create({ username, email, password });
        recordActivity(req, 'auth.register', { userId: user._id});
        return res.status(201).json({message: 'ACCOUNT CREATED'});
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'Username or email is already in use.'});
        }
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: firstError.message });
        }
        throw err;
    }
};

exports.login = async (req, res) => {
    const {email, password} = req.body ?? {};

    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
        return res.status(400).json({ message: 'Email and password are required.'});
    }

    const user = await User.findOne({email: email.trim().toLowerCase()}).select('+password');
    const valid = user ? await user.comparePassword(password) : false;

    if (!valid) {
        logger.warn('Failed login', { email, ip: req.ip });
        // same message whether email or password was wrong
        return res.status(401).json({ message: 'Inavlid email or password' });
    }

    logger.info('Successful login', { userId: user._id.toString(), ip: req.ip});
    return res.json({token: createToken(user), user: publicUser(user)});
};

exports.me = async(req,res) => {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({message: 'User not found'});
    return res.json({user: publicUser(user)});
};