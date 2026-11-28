import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

export default function Header() {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="header">
      <div className="wrap bar">
        <Link to="/" onClick={close}><img src="/logo.png" alt="RealTravo" className="logo" /></Link>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'nav open' : 'nav'} onClick={close}>
          <NavLink end to="/">Home</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          {user && <NavLink to="/trips">My bookings</NavLink>}
          {profile?.role === 'provider' && <NavLink to="/host">Host</NavLink>}
          {profile?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          {user && <NavLink to="/notifications" aria-label="Notifications">🔔</NavLink>}
          {user ? <NavLink to="/profile">Profile</NavLink> : <Link className="btn" to="/login">Sign in</Link>}
        </nav>
      </div>
    </header>
  );
}