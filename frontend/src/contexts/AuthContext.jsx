import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [loading, setLoading] = useState(false);
  const login = async (email, password) => {
    const data = await api('/auth/login', { method:'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); setUser(data.user); return data.user;
  };
  const register = async (payload) => {
    const data = await api('/auth/register', { method:'POST', body: JSON.stringify(payload) });
    localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); setUser(data.user); return data.user;
  };
  const logout = async () => { try { await api('/auth/logout', { method:'POST' }); } catch{} localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };
  useEffect(() => { if (localStorage.getItem('token')) api('/auth/me').then(d=>{setUser(d.user); localStorage.setItem('user', JSON.stringify(d.user));}).catch(()=>logout()).finally(()=>setLoading(false)); }, []);
  const value = useMemo(()=>({user, setUser, loading, login, register, logout, isAdmin:user?.role==='admin'}),[user,loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
