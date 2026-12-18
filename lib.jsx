import { createContext, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase } from 'lucide-react';
import axios from 'axios';

// ---------- API client ----------
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('jobbridge_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ---------- Auth context ----------
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem('jobbridge_token')) { setLoading(false); return; }
    api.get('/auth/me').then(r => setUser(r.data.user)).catch(() => localStorage.removeItem('jobbridge_token')).finally(() => setLoading(false));
  }, []);
  const login = async (payload) => { const { data } = await api.post('/auth/login', payload); localStorage.setItem('jobbridge_token', data.token); setUser(data.user); };
  const register = async (payload) => { const { data } = await api.post('/auth/register', payload); localStorage.setItem('jobbridge_token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('jobbridge_token'); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

// ---------- Job card ----------
export function JobCard({ job }) {
  return <article className="job-card"><div className="job-card-top"><div className="company-mark">{(job.company || 'J').slice(0,1).toUpperCase()}</div><span className="pill">{job.type}</span></div>
    <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3><p className="company-name">{job.company}</p>
    <div className="job-meta"><span><MapPin size={14}/> {job.location}</span><span><Briefcase size={14}/> {job.workMode}</span></div>
    <div className="job-card-bottom"><span className="stipend">{job.stipend || 'Compensation not disclosed'}</span><Link className="text-link" to={`/jobs/${job._id}`}>View details →</Link></div>
  </article>;
}
