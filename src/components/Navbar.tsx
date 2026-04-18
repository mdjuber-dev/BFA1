import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  X, 
  Briefcase, 
  LogOut, 
  LayoutDashboard, 
  ChevronDown,
  ArrowRight,
  Bell
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getNotifications, getStoredUserId } from '../lib/api';

interface Notification {
  id: number;
  message: string;
  is_read?: boolean;
  created_at?: string;
  [key: string]: any;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const auth = useAuth();
  const { user, logout } = auth || { user: null, logout: async () => {} };
  const location = useLocation();
  const navigate = useNavigate();
  const unreadNotifications = notifications.filter((item) => !item.is_read).length;

  // Check if we are on dashboard pages
  const isDashboard = location.pathname.startsWith('/dashboard');

  useEffect(() => {
    const userId = getStoredUserId();

    if (!userId) {
      setNotifications([]);
      return;
    }

    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const data = await getNotifications(userId);
        if (isMounted) setNotifications(data);
      } catch {
        if (isMounted) setNotifications([]);
      }
    };

    fetchNotifications();
    const intervalId = window.setInterval(fetchNotifications, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [user?.id]);

  // Scroll Effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Marketplace', path: '/categories' },
    { name: 'How it Works', path: '/how-it-works' },
    { name: 'Success Stories', path: '/success-stories' },
  ];

  // Hide Navbar completely on Dashboard pages
  if (isDashboard) return null;

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-700 ${
        scrolled 
          ? 'py-4 bg-white/70 backdrop-blur-2xl shadow-premium border-b border-white/20' 
          : 'py-8 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div 
              whileHover={{ rotate: 12, scale: 1.1 }}
              className="bg-gradient-to-br from-primary-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-primary-200"
            >
              <Briefcase className="w-6 h-6 text-white" />
            </motion.div>
            <span className="font-display font-black text-2xl tracking-tighter text-slate-900">
              BFA<span className="text-primary-600">.</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-12">
            <div className="flex items-center gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="relative text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-primary-600 transition-colors py-1 group"
                >
                  {link.name}
                  <motion.span 
                    className="absolute -bottom-1 left-0 h-[2px] bg-gradient-to-r from-primary-600 to-indigo-600 rounded-full"
                    initial={{ width: 0 }}
                    whileHover={{ width: '100%' }}
                    transition={{ duration: 0.3 }}
                  />
                </Link>
              ))}
            </div>

            <div className="h-6 w-px bg-slate-200" />

            <div className="flex items-center gap-6">
              {user ? (
                <div className="flex items-center gap-4">
                  {/* Notifications Bell */}
                  <div className="relative">
                    <button 
                      onClick={() => setShowNotifications(prev => !prev)}
                      className="p-3 hover:bg-slate-100 rounded-2xl transition-all relative"
                    >
                      <Bell className="w-5 h-5 text-slate-600" />
                      {unreadNotifications > 0 && (
                        <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                          {unreadNotifications}
                        </span>
                      )}
                    </button>

                    <AnimatePresence>
                      {showNotifications && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50"
                        >
                          <div className="p-5 border-b border-slate-100">
                            <h3 className="font-bold text-lg">Notifications</h3>
                          </div>
                          <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                              <div className="p-8 text-center text-slate-500">
                                No new notifications
                              </div>
                            ) : (
                              notifications.map((notif) => (
                                <div 
                                  key={notif.id} 
                                  className="p-5 border-b border-slate-100 hover:bg-slate-50 transition-colors"
                                >
                                  <p className="text-sm text-slate-700">{notif.message}</p>
                                  {notif.created_at && (
                                    <p className="text-xs text-slate-400 mt-2">
                                      {new Date(notif.created_at).toLocaleDateString()}
                                    </p>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* User Menu */}
                  <div className="relative">
                    <button 
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center gap-3 p-1.5 pr-4 bg-slate-50 border border-slate-200 rounded-full hover:bg-white hover:shadow-md transition-all group"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-black text-[10px] shadow-lg shadow-primary-200">
                        {user?.name?.substring(0, 2).toUpperCase() || 'JD'}
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">
                        {user?.name?.split(' ')[0] || 'User'}
                      </span>
                      <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${showUserMenu ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {showUserMenu && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-4 w-64 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-3 overflow-hidden"
                        >
                          <div className="p-4 border-b border-slate-50 mb-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Signed in as</p>
                            <p className="text-sm font-black text-slate-900 truncate">{user?.email}</p>
                          </div>
                          <Link 
                            to="/dashboard" 
                            className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 hover:text-primary-600 transition-all"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            Console Overview
                          </Link>
                          <button 
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <Link 
                    to="/login" 
                    className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 hover:text-primary-600 transition-colors px-6 py-3"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/signup" 
                    className="bg-slate-900 text-white px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary-600 transition-all shadow-xl hover:shadow-primary-200 flex items-center gap-2 group"
                  >
                    Join Platform
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-3 bg-slate-50 rounded-2xl text-slate-900"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-white border-b border-slate-100 shadow-2xl p-8 md:hidden"
          >
            <div className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-lg font-black text-slate-900 tracking-tight"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className="h-px bg-slate-100 my-2" />
              {user ? (
                <>
                  <Link 
                    to="/dashboard" 
                    className="flex items-center gap-3 text-lg font-black text-slate-900 tracking-tight"
                    onClick={() => setIsOpen(false)}
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    Console
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-lg font-black text-red-600 tracking-tight"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-4">
                  <Link 
                    to="/login" 
                    className="w-full py-5 bg-slate-50 text-slate-900 rounded-3xl font-black text-center uppercase tracking-widest text-xs"
                    onClick={() => setIsOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/signup" 
                    className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-center uppercase tracking-widest text-xs shadow-xl shadow-slate-200"
                    onClick={() => setIsOpen(false)}
                  >
                    Join Platform
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
