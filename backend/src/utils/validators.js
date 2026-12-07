// small set of common passwords that are not acceptable
const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', '12345678', '123456789', '1234567890',
  'qwerty123', 'qwertyuiop', 'iloveyou', '11111111', 'abc12345', 'letmein1',
  'welcome1', 'admin123', 'football', 'baseball', 'sunshine', 'princess',
]);

// returns an error message, or null if the password is acceptable
function checkPassword(password, { username } = {}) {
    if (typeof password !== 'string' || password.length === 0) return 'password is required';
    if (password.length < 8) return 'Password must be at least 8 characers.'
    // bcrypt only uses the first 72 BYTES; anthing after is silently ignored
    if (Buffer.byteLength(password, 'utf8') > 72) return 'Password is too long (72 bytes max)';

    const lower = password.toLowerCase();
    if (COMMON_PASSWORDS.has(lower)) return 'That password is too common. Please choose a different one'
    if (username && lower.includes(username.toLowerCase())) return 'Password cannot contain your username'

    return null;
}

module.exports = { checkPassword };