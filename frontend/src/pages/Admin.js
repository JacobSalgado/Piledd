import { useEffect, useState } from 'react';
import api from '../api/axios';

function Admin() {
    const [stats, setStats] = useState(null);
    const [entries, setEntries] = useState([]);
    const [actions, setActions] = useState([]);
    const [action, setAction] = useState('');
    const [usernameInput, setUsernameInput] = useState('');
    const [username, setUsername] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState('');

    // re-runs whenever a filter changes or Refresh is clicked
    useEffect(() => {
        let ignore = false;
        const params = {};
        if (action) params.action = action;
        if (username) params.username = username;

        Promise.all([api.get('/admin/stats'), api.get('/admin/activity', { params })])
            .then(([statsRes, activityRes]) => {
                if (ignore) return;
                setStats(statsRes.data);
                setEntries(activityRes.data.entries);
                setActions(activityRes.data.actions);
            })
            .catch(() => {
                if (!ignore) setError('Could not load admin data');
            });
        return () => {
            ignore = true;
        };
    }, [action, username, refreshKey]);

    const handleUsernameSubmit = (e) => {
        e.preventDefault();
        setUsername(usernameInput.trim());
    };

    return (
    <div className="page">
      <h1>Admin: User Activity</h1>
      {error && <p className="error">{error}</p>}

      {stats && (
        <div className="stats">
          <div className="stat-card">
            <h3>Total users</h3>
            <p>{stats.userCount}</p>
          </div>
          <div className="stat-card">
            <h3>Last 24 hours</h3>
            {stats.last24h.length === 0 && <p className="muted">No activity</p>}
            {stats.last24h.map((s) => <p key={s._id}>{s._id}: {s.count}</p>)}
          </div>
          <div className="stat-card">
            <h3>Top failed-login IPs (24h)</h3>
            {stats.topFailedIps.length === 0 && <p className="muted">None</p>}
            {stats.topFailedIps.map((s) => <p key={s._id}>{s._id}: {s.count}</p>)}
          </div>
        </div>
      )}

      <div className="filters">
        <select value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">All actions</option>
          {actions.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <form onSubmit={handleUsernameSubmit} className="filters">
          <input placeholder="Filter by username" value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)} />
          <button className="btn" type="submit">Filter</button>
        </form>
        <button className="btn btn-secondary" onClick={() => setRefreshKey((k) => k + 1)}>
          Refresh
        </button>
      </div>

      <table className="activity-table">
        <thead>
          <tr><th>Time</th><th>User</th><th>Action</th><th>IP</th><th>Details</th></tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry._id}>
              <td>{new Date(entry.createdAt).toLocaleString()}</td>
              <td>{entry.username ?? '—'}</td>
              <td className={entry.action.endsWith('FAILED') ? 'action-bad' : ''}>{entry.action}</td>
              <td>{entry.ip}</td>
              <td><code>{JSON.stringify(entry.details)}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Admin;