import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../lib/AuthContext';
import { useAdminAccess, ADMIN_PAGES } from '../../lib/admin';

export default function AdminLayout() {
  const { profile, loading } = useAuth();
  const { access, error, can } = useAdminAccess();
  if (loading || (!profile && !error)) return <p className="center muted">Loading…</p>;
  if (profile?.role !== 'admin') return <Navigate to="/" replace />;
  if (error) return <p className="center error">{error}</p>;
  if (!access) return <p className="center muted">Loading…</p>;
  return (
    <div className="wrap block">
      <h1>Admin</h1>
      <div className="tabs">
        <NavLink end to="/admin" className="chip">Home</NavLink>
        {ADMIN_PAGES.filter((p) => can(p.key)).map((p) => <NavLink key={p.key} to={`/admin/${p.path}`} className="chip">{p.label}</NavLink>)}
        {access.is_super_admin && <NavLink to="/admin/users" className="chip">Admin users</NavLink>}
      </div>
      <Outlet context={{ access, can }} />
    </div>
  );
}
