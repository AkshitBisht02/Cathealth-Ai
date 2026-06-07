import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Eye, Users, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { label: 'VitalScan', href: '/vitalscan', icon: Activity },
  { label: 'VisionCheck', href: '/visioncheck', icon: Eye },
  { label: 'CatSpace', href: '/catspace', icon: Users },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 font-display font-semibold text-lg text-brand-dark">
          <span className="text-2xl">🐱</span>
          <span>Cat<span className="text-brand-primary">Health</span> AI</span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ label, href, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                to={href}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active ? 'text-brand-primary' : 'text-brand-mid hover:text-brand-dark hover:bg-gray-50'
                }`}
              >
                <Icon size={15} />
                {label}
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-brand-primary/8 rounded-lg"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/profile" className="flex items-center gap-2 text-sm font-medium text-brand-mid hover:text-brand-dark">
                <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary font-semibold text-xs">
                  {user.username?.[0]?.toUpperCase()}
                </div>
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} className="text-sm text-brand-muted hover:text-brand-mid flex items-center gap-1.5">
                <LogOut size={14} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-brand-mid hover:text-brand-dark flex items-center gap-1.5">
                <LogIn size={14} /> Sign in
              </Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4 rounded-lg">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
