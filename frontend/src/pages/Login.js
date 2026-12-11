import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function Login() {
    const [formData, setFormData] = useState({ identifier: '', password: '' });
    const [mfaToken, setMfaToken] = useState(null);
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // message passed from Register ("Account created!")
    const successMessage = location.state?.message;
    // page the user was trying to reach before being sent to login
    const redirectTo = location.state?.from?.pathname || '/';

    const finishLogin = (data) => {
    login(data.token, data.user);
    navigate(redirectTo, { replace: true });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Step 1: username/email + password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', formData);
      if (res.data.mfaRequired) setMfaToken(res.data.mfaToken);
      else finishLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username/email or password.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: 6-digit code
  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/mfa/login', { mfaToken, code });
      finishLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid authentication code.');
    } finally {
      setLoading(false);
    }
  };

  const startOver = () => {
    setMfaToken(null);
    setCode('');
    setError('');
  };

  if (mfaToken) {
    return (
      <div className="page auth-page">
        <form className="auth-form" onSubmit={handleCodeSubmit}>
          <h2>Two-Factor Authentication</h2>
          <p>Enter the 6-digit code from your authenticator app.</p>
          {error && <p className="error">{error}</p>}

          <label htmlFor="code">Authentication code</label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            autoFocus
            required
          />

          <button type="submit" disabled={loading || code.length !== 6}>
            {loading ? 'Verifying...' : 'Verify'}
          </button>
          <button type="button" className="secondary" onClick={startOver}>Start over</button>
        </form>
      </div>
    );
  }

  return (
    <div className="page auth-page">
      <form className="auth-form" onSubmit={handlePasswordSubmit}>
        <h2>Log In</h2>
        {successMessage && <p className="success">{successMessage}</p>}
        {error && <p className="error">{error}</p>}

        <label htmlFor="identifier">Username or Email</label>
        <input id="identifier" name="identifier" type="text" autoComplete="username"
          value={formData.identifier} onChange={handleChange} required />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password"
          value={formData.password} onChange={handleChange} required />

        <button type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Log In'}</button>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;