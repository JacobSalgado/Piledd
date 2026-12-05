const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

// strength 2 = compare letters case-insensitively
const CASE_INSENSITIVE = { locale: 'en', strength: 2};

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, 'Username is required'],
            unique: true,
            trim: true,
            minlength: [3, 'Username must be at least 3 characters.'],
            maxlength: [30, 'Username must be at most 30 characters'],
            match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores.'],
        },
        email: {
            type: String,
            required: [true, 'Email is required.'],
            unique: true,
            trim: true,
            lowercase: true,
            maxlength: 254,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email.'],
        },
        password: {
            type: String,
            required: [true, 'Password is required.'],
            minlength: [8, 'Password must be at least 8 characters'],
            select: false,
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user'
        },

        // bumping this number invalidates every token issued before
        tokenVersion: { type: Number, default: 0 },

        failedLoginAttempts: { type: Number, default: 0, select: false},
        lockUntil: { type: Date, default: null, select: false},
        lastLoginAt: { type: Date, default: null},

        reviewCount: { type: Number, default: 0},
    },
    { timestamps: true }
);

// case-insensitive unique username so "user1" and "User1" can't both exist
userSchema.index({username: 1}, {unique: true, collation: CASE_INSENSITIVE});

// hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.comparePassword = function(candidate) {
    return bcrypt.compare(candidate, this.password);
};

userSchema.methods.isLocked = function () {
    return Boolean(this.lockedUntil && this.lockUntil > Date.now());
};

// returns true if this failure just locked the account
userSchema.methods.registerFailedLogin = async function () {
    const attempts = (this.failedLoginAttempts ?? 0) + 1;

    if (attempts >= MAX_FAILED_ATTEMPTS) {
        await this.constructor.updateOne(
            { _id: this._id },
            { $set: { failedLoginAttempts: 0, lockUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000)}}
        );
        return true;
    }

    // two simultaneous failures both count
    await this.constructor.updateOne({_id: this._id}, { $inc: {failedLoginAttempts: 1}});
};

// login accepts a username OR an email. Usernames can't contain "@" so it's unambiguous
userSchema.statics.findByIdentifier = function (identifier) {
    const value = identifier.trim();
    const query = value.includes('@')
        ? this.findOne({ email: value.toLowerCase()})
        : this.findOne({username: value}).collation(CASE_INSENSITIVE);
    return query.select('+password +failedLoginAttempts +lockUntil');
};

userSchema.statics.findByUsername = function (username) {
    return this.findOne({username}).collation(CASE_INSENSITIVE);
};

module.exports = mongoose.model('User', userSchema);
module.exports.CASE_INSENSITIVE = CASE_INSENSITIVE;