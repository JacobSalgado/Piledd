import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
    <nav className="navbar">
      <Link to="/" className="brand">MyApp</Link>
      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/browse">Browse</NavLink>
        <NavLink to="/characters">Characters</NavLink>

        {isAuthenticated ? (
          <>
            {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
            <NavLink to={`/u/${user.username}`}>My Profile</NavLink>
            <NavLink to="/account">Account</NavLink>
            <button className="btn-link" onClick={handleLogout}>Log Out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
export default Navbar;