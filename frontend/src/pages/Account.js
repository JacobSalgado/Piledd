import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: ''};

function Account() {
    const { user, login, logout } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState(EMPTY_FORM);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        if (form.newPassword !== form.confirmPassword) {
            setError('New passwords do not match');
            return;
        }

    setLoading(true);
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      login(res.data.token, user); // the old token is now invalid, so store the new one
      setForm(EMPTY_FORM);
      setMessage('Password changed. Your other devices have been logged out.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not change password.');
    } finally {
      setLoading(false);
    }
  };

    const handleLogoutAll = async () => {
        try {
        await api.post('/auth/logout-all');
        } finally {
        logout();
        navigate('/login', { state: { message: 'You were logged out on all devices.' } });
        }
    };

    return (
        <div className="page">
        <h1>Account</h1>
        <p>Signed in as <strong>{user.username}</strong> ({user.email})</p>

        <section className="account-section">
            <h2>Change Password</h2>
            <form className="auth-form" onSubmit={handleSubmit}>
            {message && <p className="success">{message}</p>}
            {error && <p className="error">{error}</p>}

            <label htmlFor="currentPassword">Current Password</label>
            <input id="currentPassword" name="currentPassword" type="password"
                autoComplete="current-password" value={form.currentPassword} onChange={handleChange} required />

            <label htmlFor="newPassword">New Password</label>
            <input id="newPassword" name="newPassword" type="password"
                autoComplete="new-password" value={form.newPassword} onChange={handleChange} required />

            <label htmlFor="confirmPassword">Confirm New Password</label>
            <input id="confirmPassword" name="confirmPassword" type="password"
                autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} required />

            <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Change Password'}
            </button>
            </form>
        </section>

        <section className="account-section">
            <h2>Sessions</h2>
            <p>Signed in somewhere you don't recognize? This ends every session, including this one.</p>
            <button className="btn" onClick={handleLogoutAll}>Log out of all devices</button>
        </section>

        {/* Phase 6: <MfaSettings /> */}
        </div>
    );
}
export default Account;