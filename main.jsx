import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, LogOut, UserRound } from 'lucide-react';
import { AuthProvider, useAuth } from './lib.jsx';
import { Home, Jobs, JobDetail, Login, Register, PostJob, Dashboard } from './pages.jsx';
import './styles.css';

function Navbar() {
  const { user, logout } = useAuth(), navigate = useNavigate();
  return <header className="navbar"><Link to="/" className="brand"><span className="brand-icon"><BriefcaseBusiness size={20}/></span> JobBridge</Link>
    <nav><NavLink to="/jobs">Find Jobs</NavLink>{user && <NavLink to="/dashboard">Dashboard</NavLink>}</nav>
    <div className="nav-actions">{user ? <><span className="user-label"><UserRound size={16}/> {user.name}</span><button className="btn btn-outline btn-sm" onClick={() => { logout(); navigate('/'); }}><LogOut size={15}/> Logout</button></> : <><Link to="/login" className="nav-login">Log in</Link><Link to="/register" className="btn btn-primary btn-sm">Get started</Link></>}</div>
  </header>;
}

function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-page">Loading JobBridge…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function Footer() {
  return <footer className="footer"><div className="footer-inner"><Link className="brand" to="/">✦ JobBridge</Link><span>Connecting talent with opportunity.</span><small>© {new Date().getFullYear()} JobBridge. Built for career growth.</small></div></footer>;
}

function App() {
  return <>
    <Navbar/>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/jobs" element={<Jobs/>}/>
      <Route path="/jobs/:id" element={<JobDetail/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route element={<ProtectedRoute/>}><Route path="/dashboard" element={<Dashboard/>}/></Route>
      <Route element={<ProtectedRoute roles={['recruiter','admin']}/>}><Route path="/post-job" element={<PostJob/>}/></Route>
      <Route path="*" element={<main className="page-wrap"><h1>Page not found</h1><Link to="/">Return home</Link></main>}/>
    </Routes>
    <Footer/>
  </>;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter></React.StrictMode>
);
