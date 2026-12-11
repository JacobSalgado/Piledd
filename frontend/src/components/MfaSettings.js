import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function MfaSettings() {
  const { user, login } = useAuth();
  const [setup, setSetup] = useState(null); // { qrDataUrl, secret } during setup
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Small wrapper so every action handles messages and errors the same way
  const run = async (action) => {
    setError('');
    setMessage('');
    try {
      await action();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    }
  };

  const startSetup = () =>
    run(async () => {
      const res = await api.post('/auth/mfa/setup');
      setSetup(res.data);
    });

  const enable = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await api.post('/auth/mfa/enable', { code });
      login(res.data.token, res.data.user); // the security change issued a fresh session
      setSetup(null);
      setCode('');
      setMessage('Two-factor authentication is now on.');
    });
  };

  const disable = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await api.post('/auth/mfa/disable', { password, code });
      login(res.data.token, res.data.user);
      setPassword('');
      setCode('');
      setMessage('Two-factor authentication is now off.');
    });
  };

  const codeInput = (
    <input
      aria-label="Authentication code"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      placeholder="123456"
      value={code}
      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
      required
    />
  );

  let content;
  if (user.mfaEnabled) {
    content = (
      <form className="auth-form" onSubmit={disable}>
        <p>Status: <strong>On</strong>. To turn it off, confirm your password and a current code.</p>
        <input type="password" aria-label="Current password" placeholder="Current password"
          autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        {codeInput}
        <button type="submit">Turn off 2FA</button>
      </form>
    );
  } else if (setup) {
    content = (
      <form className="auth-form" onSubmit={enable}>
        <p>1. Scan this QR code with Google Authenticator, Microsoft Authenticator, or Authy.</p>
        <img src={setup.qrDataUrl} alt="QR code for your authenticator app" className="qr" />
        <p className="muted">Can't scan it? Enter this key manually: <code>{setup.secret}</code></p>
        <p>2. Enter the 6-digit code the app shows:</p>
        {codeInput}
        <button type="submit">Turn on 2FA</button>
      </form>
    );
  } else {
    content = (
      <>
        <p>Status: <strong>Off</strong>. Add a second login step using an authenticator app.</p>
        <button className="btn" onClick={startSetup}>Set up authenticator app</button>
      </>
    );
  }

  return (
    <section className="account-section">
      <h2>Two-Factor Authentication</h2>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {content}
    </section>
  );
}

export default MfaSettings;