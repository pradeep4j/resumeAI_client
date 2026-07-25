import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

// Caches the whoami result for the session so the nav + route guard don't refetch on every render.
let cache = null; // null = unknown, otherwise boolean

export function useIsAdmin() {
  const { user } = useAuth();
  const initialIsAdmin = cache !== null ? cache : !!(user && user.isAdmin);
  const initialLoading = cache === null && (!user || user.isAdmin === undefined);

  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [loading, setLoading] = useState(initialLoading);

  useEffect(() => {
    if (!user) {
      cache = null;
      setIsAdmin(false);
      setLoading(false);
      return undefined;
    }

    if (user.isAdmin !== undefined) {
      cache = !!user.isAdmin;
      setIsAdmin(cache);
      setLoading(false);
      return undefined;
    }

    if (cache !== null) {
      setIsAdmin(cache);
      setLoading(false);
      return undefined;
    }

    let alive = true;
    setLoading(true);
    api.get('/api/admin/whoami')
      .then(({ data }) => { cache = !!data.isAdmin; if (alive) setIsAdmin(cache); })
      .catch(() => { if (alive) setIsAdmin(false); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [user]);

  return { isAdmin, loading };
}
