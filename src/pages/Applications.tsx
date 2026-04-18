import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, FileText, Settings, Bell, Search,
  Briefcase, LogOut, ArrowLeft, Calendar, Filter,
  ChevronRight, Clock, CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Application,
  getApplicationImage,
  getNotifications,
  getStoredUserId,
  getUserApplications,
} from '../lib/api';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];

export default function Applications() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = getStoredUserId();

    if (!userId) {
      toast.error('Please login to view applications');
      navigate('/login', { replace: true });
      return;
    }

    let isMounted = true;

    const fetchApplications = async (initialLoad = false) => {
      try {
        if (initialLoad) setLoading(true);
        setError(null);
        const data = await getUserApplications(userId);
        if (!isMounted) return;
        setApplications(data);
      } catch (err: any) {
        if (!isMounted) return;
        setError(err.message || 'Failed to load applications');
        if (initialLoad) toast.error(err.message || 'Failed to load applications');
      } finally {
        if (isMounted && initialLoad) setLoading(false);
      }
    };

    fetchApplications(true);
    const intervalId = window.setInterval(() => fetchApplications(false), 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [navigate]);

  const filtered = applications.filter(app => {
    const title = app.franchise_name || app.category || '';
    const haystack = `${title} ${app.category} ${app.message || ''}`.toLowerCase();
    const matchStatus = activeFilter === 'All' || app.status.toLowerCase() === activeFilter.toLowerCase();
    const matchSearch = haystack.includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const approvedCount = applications.filter(a => a.status === 'approved').length;
  const pendingCount = applications.filter(a => a.status === 'pending').length;

  return (
    <DashboardShell title="Applications" subtitle="Track your submissions">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400">
            <Filter className="w-4 h-4" />
          </div>
          {STATUS_FILTERS.map(f => (
            <button key={f} onClick={() => setActiveFilter(f)}
              className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                activeFilter === f ? 'bg-slate-900 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-900'
              }`}>{f}</button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input type="text" placeholder="Search applications..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:border-primary-500 focus:ring-8 focus:ring-primary-500/5 transition-all duration-300 text-xs font-bold w-72" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-10">
        {[
          { label: 'Total', value: applications.length, icon: <FileText className="w-4 h-4" />, color: 'bg-primary-600' },
          { label: 'Approved', value: approvedCount, icon: <CheckCircle2 className="w-4 h-4" />, color: 'bg-emerald-500' },
          { label: 'Pending', value: pendingCount, icon: <Clock className="w-4 h-4" />, color: 'bg-amber-500' },
        ].map(s => (
          <div key={s.label} className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-premium flex items-center gap-5 transition-all duration-300">
            <div className={`p-3.5 ${s.color} rounded-2xl text-white shadow-lg`}>{s.icon}</div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
              <p className="text-3xl font-black text-slate-900 tracking-tighter">{String(s.value).padStart(2,'0')}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[3rem] shadow-premium border border-slate-200/60 overflow-hidden">
        <div className="px-10 py-8 border-b border-slate-100">
          <h3 className="font-display text-xl font-black text-slate-900 tracking-tight">{filtered.length} Application{filtered.length !== 1 ? 's' : ''}</h3>
        </div>
        <AnimatePresence>
          {loading ? (
            <div className="py-32 text-center">
              <div className="w-12 h-12 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mx-auto mb-6" />
              <p className="font-black text-slate-400 text-sm uppercase tracking-widest">Loading applications</p>
            </div>
          ) : error ? (
            <div className="py-32 text-center">
              <FileText className="w-12 h-12 text-red-200 mx-auto mb-6" />
              <p className="font-black text-red-500 text-sm uppercase tracking-widest">{error}</p>
            </div>
          ) : filtered.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filtered.map((app, idx) => {
                const title = app.franchise_name || app.category;
                const submittedAt = new Date(app.created_at);

                return (
                  <motion.div key={app.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: idx * 0.05 }}
                    className="px-10 py-8 hover:bg-slate-50/60 transition-all duration-300 group flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden border border-slate-200 flex-shrink-0 group-hover:scale-105 transition-transform duration-500">
                        <img src={getApplicationImage(app)} alt={title} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 tracking-tight mb-1">{title}</h4>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">{app.category}</span>
                          <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest flex items-center gap-1">
                            <Calendar className="w-3 h-3" />{submittedAt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                          </span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID #{app.id}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 flex-shrink-0">
                      <StatusBadge status={app.status} />
                      <button className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-900 hover:text-white transition-all duration-300">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="py-32 text-center">
              <FileText className="w-12 h-12 text-slate-200 mx-auto mb-6" />
              <p className="font-black text-slate-400 text-sm uppercase tracking-widest">No applications found</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </DashboardShell>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string,{cls:string;dot:string;label:string}> = {
    approved: { cls:'bg-green-50 text-green-600 border-green-100', dot:'bg-green-500', label:'Approved' },
    pending: { cls:'bg-amber-50 text-amber-600 border-amber-100', dot:'bg-amber-500', label:'Pending' },
    rejected: { cls:'bg-red-50 text-red-600 border-red-100', dot:'bg-red-500', label:'Rejected' },
  };
  const c = cfg[status?.toLowerCase()] ?? cfg.pending;
  return (
    <span className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${c.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${c.dot}`} />{c.label}
    </span>
  );
}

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
          <div className="p-6 bg-slate-900 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-600/20 rounded-full blur-[40px] -mr-12 -mt-12" />
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-black text-sm uppercase">
                {user?.name?.substring(0,2) || 'JD'}
              </div>
              <div><p className="text-sm font-black text-white truncate">{user?.name?.split(' ')[0] || 'User'}</p>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Pro Member</p></div>
            </div>
            <button onClick={() => { logout(); navigate('/'); }}
              className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-all flex items-center justify-center gap-3 relative z-10">
              <LogOut className="w-4 h-4" />Sign Out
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
