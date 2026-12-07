const bcrypt = require('bcrypt');
const User = require('../models/User');
const { createAccessToken } = require('../utils/tokens');
const { checkPassword } = require('../utils/validators');
const { logActivity } = require('../utils/activity');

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

exports.register = async (req, res) => {
    const { username, email, password } = req.body ?? {};

    // layer 1 of injection defense
    if (![username, email, password].every(isNonEmptyString)) {
        return res.status(400).json({ message: 'Username, email, and password are required'});
    }

    const problem = passwordProblem(password, { username });
    if (problem) return res.status(400).json({message: problem});

    try {
        // pick fields explicitly
        const user = await User.create({ username, email, password });
        logActivity(req, 'REGISTER', { user });
        return res.status(201).json({message: 'ACCOUNT CREATED'});
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'Username or email is already in use.'});
        }
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: Object.values(err.errors)[0].message });
        }
        throw err;
    }
};

exports.login = async (req, res) => {
    const {identifier, password} = req.body ?? {};

    if (!isNonEmptyString(email) || !isNonEmptyString(password))  {
        return res.status(400).json({ message: 'Email and password are required.'});
    }

    // usernames can't contain "@" so adding it means its an email
    const id = identifier.trim().toLowerCase();
    const filter = id.includes('@') ? { email: id} : { username: id};
    const user = await User.findOne(filter).select('+password');

    let valid = false;
    if (user) {
        valid = await user.comparePassword(password);
    } else {
        await bcrypt.compare(password, DUMMY_HASH);
    }

    if (!valid) {
        logActivity(req, 'LOGIN_FAILED', { user, details: { identifier: id }});
        return res.status(401).json({ message: 'Invalid username/email or password' });
    }

    // TODO: MFA CHECK HERE

    await User.updateOne({ _id: user._id }, {lastLoginAt: new Date() });
    logActivity(req, 'LOGIN_SUCCESS', { user });
    return res.json({ token: createAccessToken(user), user: publicUser(user)});
};

exports.me = async(req,res) => {
    res.json({user: publicUser(req.user)});
};

exports.changePassword = async(req, res) => {
    const { currentPassword, newPassword } = req.body ?? {};

  if (!isNonEmptyString(currentPassword)) {
    return res.status(400).json({ message: 'Current password is required.' });
  }
  const problem = passwordProblem(newPassword);
  if (problem) return res.status(400).json({ message: problem });

  const user = await User.findById(req.userId).select('+password');

  // 400, not 401: a 401 would make the frontend think the whole session is invalid
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect.' });
  }
  if (await user.comparePassword(newPassword)) {
    return res.status(400).json({ message: 'New password must be different from the current one.' });
  }

    user.password = newPassword;    // the pre-save hook hashes it
    user.tokenVersion += 1;     // every OTHER session is now invalid
    await user.save();

    logActivityActivity(req, 'auth.password_changed');
    return res.json({message: 'Password updated', token: createAccessToken(user)});
};

exports.logoutAll = async (req,res) => {
    await User.updateOne({_id: req.userId}, { $inc: {tokenVersion: 1}});
    logActivity(req, 'LOGOUT ALL', { user: req.user });
    res.json({message: 'Signed out of all sessions'});
};