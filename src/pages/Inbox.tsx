import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, FileText, Settings, Bell, Search,
  Briefcase, LogOut, ArrowLeft, CheckCircle2, AlertCircle,
  Info, Check, Trash2,
} from 'lucide-react';
import {
  deleteNotification,
  getNotifications,
  getStoredUserId,
  markAllNotificationsRead,
  markNotificationRead,
} from '../lib/api';

type MsgType = 'approval' | 'update' | 'alert' | 'info';

interface Msg {
  id: string;
  type: MsgType;
  title: string;
  body: string;
  from: string;
  time: Date;
  read: boolean;
}

const CFG: Record<MsgType, { icon: React.ReactNode; bg: string; text: string; dot: string }> = {
  approval: { icon: <CheckCircle2 className="w-5 h-5" />, bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
  update:   { icon: <Briefcase className="w-5 h-5" />,    bg: 'bg-amber-50',   text: 'text-amber-600',   dot: 'bg-amber-500' },
  alert:    { icon: <AlertCircle className="w-5 h-5" />,  bg: 'bg-red-50',     text: 'text-red-600',     dot: 'bg-red-500' },
  info:     { icon: <Info className="w-5 h-5" />,         bg: 'bg-blue-50',    text: 'text-blue-600',    dot: 'bg-blue-500' },
};

function ago(d: Date) {
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function typeFromMessage(message: string): MsgType {
  const lower = message.toLowerCase();

  if (lower.includes('approved')) return 'approval';
  if (lower.includes('rejected')) return 'alert';
  if (lower.includes('submitted') || lower.includes('under review')) return 'update';
  return 'info';
}

export default function Inbox() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const unread = messages.filter(m => !m.read).length;
  const selectedMsg = messages.find(m => m.id === selected);

  useEffect(() => {
    const userId = getStoredUserId();

    if (!userId) {
      navigate('/login', { replace: true });
      return;
    }

    let isMounted = true;

    const fetchNotifications = async (initialLoad = false) => {
      try {
        if (initialLoad) setLoading(true);
        const data = await getNotifications(userId);

        if (!isMounted) return;

        const formatted = data.map((n) => ({
          id: n.id.toString(),
          type: typeFromMessage(n.message),
          title: n.message.length > 50 ? `${n.message.substring(0, 47)}...` : n.message,
          body: n.message,
          from: "BFA System",
          time: new Date(n.created_at),
          read: n.is_read || false,
        }));

        setMessages(formatted);
        setSelected(prev => (prev && formatted.some(m => m.id === prev) ? prev : null));
      } catch {
        if (isMounted) setMessages([]);
      } finally {
        if (isMounted && initialLoad) setLoading(false);
      }
    };

    fetchNotifications(true);
    const intervalId = window.setInterval(() => fetchNotifications(false), 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [navigate]);

  const markRead = async (id: string) => {
    setMessages(prev =>
      prev.map(m => m.id === id ? { ...m, read: true } : m)
    );

    try {
      await markNotificationRead(Number(id));
    } catch {
      setMessages(prev =>
        prev.map(m => m.id === id ? { ...m, read: false } : m)
      );
    }
  };

  const markAll = async () => {
    const userId = getStoredUserId();
    if (!userId) return;

    const previous = messages;
    setMessages(prev => prev.map(m => ({ ...m, read: true })));

    try {
      await markAllNotificationsRead(userId);
    } catch {
      setMessages(previous);
    }
  };

  const del = async (id: string) => {
    const previous = messages;
    setMessages(prev => prev.filter(m => m.id !== id));
    if (selected === id) setSelected(null);

    try {
      await deleteNotification(Number(id));
    } catch {
      setMessages(previous);
    }
  };

  return (
    <DashboardShell title="Inbox" subtitle="Messages & notifications">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h3 className="font-display text-xl font-black text-slate-900 tracking-tight">
            {unread > 0 ? `${unread} Unread` : 'All Caught Up'}
          </h3>
          {unread > 0 && (
            <span className="px-3 py-1 bg-primary-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest">
              {unread} new
            </span>
          )}
        </div>
        {unread > 0 && (
          <button
            onClick={markAll}
            className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-primary-600 transition-colors"
          >
            <Check className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </div>

      <div className="flex gap-8 h-[600px]">
        {/* Message List */}
        <div className="w-full md:w-[420px] flex-shrink-0 bg-white rounded-[2.5rem] border border-slate-200/60 shadow-premium overflow-hidden flex flex-col">
          <div className="overflow-y-auto flex-grow divide-y divide-slate-100">
            <AnimatePresence>
              {loading ? (
                <div className="p-12 text-center text-slate-400">
                  Loading notifications...
                </div>
              ) : messages.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  No notifications yet
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const c = CFG[msg.type];
                  const isSel = selected === msg.id;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ delay: idx * 0.04 }}
                      onClick={() => {
                        setSelected(msg.id);
                        if (!msg.read) markRead(msg.id);
                      }}
                      className={`px-7 py-6 cursor-pointer transition-all flex items-start gap-5 ${isSel ? 'bg-primary-50 border-l-4 border-l-primary-600' : 'hover:bg-slate-50/70 border-l-4 border-l-transparent'}`}
                    >
                      <div className={`p-2.5 rounded-2xl flex-shrink-0 ${c.bg} ${c.text}`}>{c.icon}</div>
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className={`text-xs font-black truncate ${!msg.read ? 'text-slate-900' : 'text-slate-600'}`}>
                            {msg.title}
                          </p>
                          {!msg.read && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${c.dot}`} />}
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium line-clamp-2 leading-relaxed mb-2">{msg.body}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ago(msg.time)}</p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Message Preview */}
        <div className="hidden md:flex flex-grow bg-white rounded-[2.5rem] border border-slate-200/60 shadow-premium overflow-hidden flex-col">
          <AnimatePresence mode="wait">
            {selectedMsg ? (
              <motion.div
                key={selectedMsg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="flex flex-col h-full"
              >
                <div className={`p-10 border-b border-slate-100 ${CFG[selectedMsg.type].bg}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl bg-white shadow-sm ${CFG[selectedMsg.type].text}`}>
                        {CFG[selectedMsg.type].icon}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900 text-lg tracking-tight">{selectedMsg.title}</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                          From {selectedMsg.from} · {ago(selectedMsg.time)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => del(selectedMsg.id)}
                      className="p-3 bg-white rounded-2xl text-slate-300 hover:text-red-500 transition-colors shadow-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-10 flex-grow">
                  <p className="text-slate-600 leading-relaxed font-medium text-sm">{selectedMsg.body}</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full text-center p-12"
              >
                <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner">
                  <Bell className="w-9 h-9 text-slate-200" />
                </div>
                <p className="font-black text-slate-300 text-sm uppercase tracking-widest">Select a message</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardShell>
  );
}

// Keep your existing DashboardShell and SidebarLink components unchanged
function DashboardShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  const mainLinks = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Overview', path: '/dashboard' },
    { icon: <FileText className="w-5 h-5" />, label: 'Applications', path: '/dashboard/applications' },
    { icon: <Briefcase className="w-5 h-5" />, label: 'Portfolio', path: '/dashboard/portfolio' },
  ];

  const systemLinks = [
    { icon: <Bell className="w-5 h-5" />, label: 'Inbox', path: '/dashboard/inbox' },
    { icon: <Settings className="w-5 h-5" />, label: 'Settings', path: '/dashboard/settings' },
  ];

  useEffect(() => {
    const userId = getStoredUserId();
    if (!userId) return;

    let isMounted = true;

    const fetchUnreadCount = async () => {
      try {
        const data = await getNotifications(userId);
        if (isMounted) setUnreadCount(data.filter(item => !item.is_read).length);
      } catch {
        if (isMounted) setUnreadCount(0);
      }
    };

    fetchUnreadCount();
    const intervalId = window.setInterval(fetchUnreadCount, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="flex h-screen bg-slate-50/50 overflow-hidden">
      <aside className="hidden lg:flex flex-col w-80 bg-white border-r border-slate-200/60 p-8 relative z-20">
        <div className="flex items-center gap-4 mb-16 px-2">
          <div className="bg-gradient-to-br from-primary-600 to-indigo-600 p-3 rounded-2xl shadow-xl shadow-primary-200">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-black text-2xl tracking-tighter text-slate-900">BFA</span>
        </div>
        <nav className="space-y-2 flex-grow">
          {mainLinks.map(l => <SidebarLink key={l.path} {...l} active={location.pathname === l.path} />)}
          <div className="pt-10 pb-4 px-4"><p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">System</p></div>
          {systemLinks.map(l => <SidebarLink key={l.path} {...l} active={location.pathname === l.path} />)}
        </nav>
        <div className="mt-auto">
          <div className="p-6 bg-slate-900 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden">
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-black text-sm uppercase">
                {user?.name?.substring(0, 2) || 'JD'}
              </div>
              <div>
                <p className="text-sm font-black text-white truncate">{user?.name?.split(' ')[0] || 'User'}</p>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Pro Member</p>
              </div>
            </div>
            <button
              onClick={async () => { await logout(); navigate('/'); }}
              className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-all flex items-center justify-center gap-3 relative z-10"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-grow overflow-y-auto relative bg-grid-pattern">
        <header className="sticky top-0 z-30 px-12 py-8 flex justify-between items-center bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-400 hover:text-primary-600 hover:border-primary-200 hover:bg-primary-50 transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-display text-2xl font-black text-slate-900 tracking-tighter">{title}</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative group hidden xl:block">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input type="text" placeholder="Search console..." className="pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all text-xs font-bold w-72" />
            </div>
            <Link to="/dashboard/inbox" className="relative p-3.5 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-primary-600 transition-all shadow-sm group">
              <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              {unreadCount > 0 && (
                <span className="absolute top-3 right-3 w-2 h-2 bg-primary-600 border-2 border-white rounded-full" />
              )}
            </Link>
          </div>
        </header>
        <div className="p-12 max-w-7xl mx-auto relative z-10">{children}</div>
      </main>
    </div>
  );
}

function SidebarLink({ icon, label, path, active }: { icon: React.ReactNode; label: string; path: string; active: boolean }) {
  return (
    <Link to={path} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all group ${active ? 'bg-primary-50 text-primary-600 shadow-sm shadow-primary-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
      <div className={`${active ? 'text-primary-600' : 'text-slate-400 group-hover:text-primary-600'} transition-colors`}>{icon}</div>
      {label}
    </Link>
  );
}
