import { Link, useOutletContext } from 'react-router-dom';
import { ADMIN_PAGES } from '../../lib/admin';

export default function AdminHome() {
  const { access, can } = useOutletContext();
  const pages = ADMIN_PAGES.filter((p) => can(p.key));
  return (
    <>
      <p className="muted">{access.is_super_admin ? 'Super admin: full access.' : 'You can open the pages below.'}</p>
      <div className="grid">
        {pages.map((p) => (
          <Link key={p.key} to={`/admin/${p.path}`} className="stat"><b style={{ fontSize: '1.3rem' }}>{p.label}</b>
            <span className="muted">{can(p.key, true) ? 'View and manage' : 'View only'}</span></Link>
        ))}
        {access.is_super_admin && <Link to="/admin/users" className="stat"><b style={{ fontSize: '1.3rem' }}>Admin users</b><span className="muted">Choose what each admin can open</span></Link>}
      </div>
      {!pages.length && !access.is_super_admin && <p className="muted">No admin pages have been assigned to you yet.</p>}
    </>
  );
}
