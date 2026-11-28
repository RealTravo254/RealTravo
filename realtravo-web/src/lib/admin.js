import { useEffect, useState } from 'react';
import { supabase } from './supabase';

// Admin pages and the permission key each one needs (same keys as the database).
export const ADMIN_PAGES = [
  { key: 'listings', path: 'listings', label: 'Listings' },
  { key: 'providers', path: 'providers', label: 'Hosts' },
  { key: 'host_balances', path: 'payouts', label: 'Payouts' },
];
export const PERMISSION_KEYS = [
  'listings','providers','trips','vehicles','destinations','payouts','countries','cities',
  'regions','airports','dropoffs','host_ids','fees','legal','settings','host_balances',
];

export function useAdminAccess() {
  const [access, setAccess] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    supabase.rpc('admin_current_access').then(({ data, error }) => error ? setError(error.message) : setAccess(data));
  }, []);
  const can = (key, manage = false) =>
    !!access && (access.is_super_admin || !!access.permissions?.[key]?.[manage ? 'can_manage' : 'can_view']);
  return { access, error, can };
}
