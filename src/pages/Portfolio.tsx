import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, FileText, Settings, Bell, Search,
  Briefcase, LogOut, ArrowLeft, TrendingUp, MapPin,
  DollarSign, BarChart2, Calendar, ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Application,
  getApplicationImage,
  getNotifications,
  getMessageField,
  getStoredUserId,
  getUserApplications,
} from '../lib/api';

export default function Portfolio() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = getStoredUserId();

    if (!userId) {
      toast.error('Please login to view your portfolio');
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
        setError(err.message || 'Failed to load portfolio');
        if (initialLoad) toast.error(err.message || 'Failed to load portfolio');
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

  const approvedPortfolio = applications.filter(app => app.status === 'approved');
  const pendingCount = applications.filter(app => app.status === 'pending').length;

  return (
    <DashboardShell title="Portfolio" subtitle="Your approved franchises">
      <div className="mb-10 p-10 rounded-[3rem] bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 relative overflow-hidden shadow-2xl shadow-emerald-200">
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-[60px] -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em] mb-3">Portfolio Overview</p>
            <h2 className="text-4xl font-black text-white tracking-tighter mb-2">{approvedPortfolio.length} Approved Franchises</h2>
            <p className="text-white/70 font-medium">Approved applications from your live account data</p>
          </div>
          <div className="flex gap-8">
            <div className="text-center"><p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">Applications</p><p className="text-2xl font-black text-white">{applications.length}</p></div>
            <div className="w-px bg-white/20" />
            <div className="text-center"><p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">Pending</p><p className="text-2xl font-black text-white">{pendingCount}</p></div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-32 text-center">
          <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mx-auto mb-6" />
          <p className="font-black text-slate-400 text-sm uppercase tracking-widest">Loading portfolio</p>
        </div>
      ) : error ? (
        <div className="py-32 text-center">
          <Briefcase className="w-12 h-12 text-red-200 mx-auto mb-6" />
          <p className="font-black text-red-500 text-sm uppercase tracking-widest">{error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {approvedPortfolio.map((item, idx) => {
            const title = item.franchise_name || item.category;
            const location = getMessageField(item.message, 'Location') || 'Location not specified';
            const budget = getMessageField(item.message, 'Budget') || 'Budget not specified';
            const approvedAt = new Date(item.created_at);

            return (
              <motion.div key={item.id} initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:idx*0.1, duration:0.6, ease:[0.16,1,0.3,1] }}
                className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-premium overflow-hidden group hover:shadow-premium-hover transition-all duration-500">
                <div className="h-48 overflow-hidden relative">
                  <img src={getApplicationImage(item)} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight">{title}</h3>
                      <p className="text-[10px] font-black text-white/70 uppercase tracking-widest">{item.category}</p>
                    </div>
                    <span className="px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-500 text-white">
                      Approved
                    </span>
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">
                    <MapPin className="w-3 h-3" />{location}
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {[
                      { label:'Budget', value:budget, icon:<DollarSign className="w-4 h-4" />, highlight:false },
                      { label:'Status', value:'Approved', icon:<BarChart2 className="w-4 h-4" />, highlight:false },
                      { label:'ID', value:`#${item.id}`, icon:<TrendingUp className="w-4 h-4" />, highlight:true },
                    ].map(m => (
                      <div key={m.label} className={`p-4 rounded-2xl text-center ${m.highlight ? 'bg-emerald-50 border border-emerald-100' : 'bg-slate-50'}`}>
                        <div className={`flex justify-center mb-2 ${m.highlight ? 'text-emerald-600' : 'text-slate-400'}`}>{m.icon}</div>
                        <p className={`text-sm font-black tracking-tight ${m.highlight ? 'text-emerald-700' : 'text-slate-900'}`}>{m.value}</p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{m.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />Approved {approvedAt.toLocaleDateString('en-US',{month:'short',year:'numeric'})}
                    </span>
                    <button className="flex items-center gap-2 text-[10px] font-black text-primary-600 uppercase tracking-widest hover:text-primary-700 transition-colors">
                      View Details<ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {approvedPortfolio.length === 0 && (
            <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-premium p-16 text-center">
              <Briefcase className="w-12 h-12 text-slate-200 mx-auto mb-6" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">No approved franchises yet</p>
              <p className="text-slate-500 text-sm font-medium">Approved applications will appear here automatically.</p>
            </div>
          )}

          <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:approvedPortfolio.length*0.1 }}
            className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center p-16 text-center group hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-500 cursor-pointer">
            <div className="w-16 h-16 bg-white rounded-[1.5rem] flex items-center justify-center mb-6 shadow-sm group-hover:shadow-primary-100 transition-all">
              <Briefcase className="w-7 h-7 text-slate-300 group-hover:text-primary-400 transition-colors" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Expand Portfolio</p>
            <p className="text-slate-500 text-sm font-medium max-w-[200px] leading-relaxed">Discover and add more franchise opportunities</p>
          </motion.div>
        </div>
      )}
    </DashboardShell>
  );
}

function DashboardShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const mainLinks = [
    { icon:<LayoutDashboard className="w-5 h-5" />, label:'Overview', path:'/dashboard' },
    { icon:<FileText className="w-5 h-5" />, label:'Applications', path:'/dashboard/applications' },
    { icon:<Briefcase className="w-5 h-5" />, label:'Portfolio', path:'/dashboard/portfolio' },
  ];
  const systemLinks = [
    { icon:<Bell className="w-5 h-5" />, label:'Inbox', path:'/dashboard/inbox' },
    { icon:<Settings className="w-5 h-5" />, label:'Settings', path:'/dashboard/settings' },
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
          <div className="bg-gradient-to-br from-primary-600 to-indigo-600 p-3 rounded-2xl shadow-xl shadow-primary-200"><Briefcase className="w-6 h-6 text-white" /></div>
          <span className="font-display font-black text-2xl tracking-tighter text-slate-900">BFA</span>
        </div>
        <nav className="space-y-2 flex-grow">
          {mainLinks.map(l => <SidebarLink key={l.path} {...l} active={location.pathname===l.path} />)}
          <div className="pt-10 pb-4 px-4"><p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">System</p></div>
          {systemLinks.map(l => <SidebarLink key={l.path} {...l} active={location.pathname===l.path} />)}
        </nav>
        <div className="mt-auto">
          <div className="p-6 bg-slate-900 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-600/20 rounded-full blur-[40px] -mr-12 -mt-12" />
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-black text-sm uppercase">{user?.name?.substring(0,2)||'JD'}</div>
              <div><p className="text-sm font-black text-white truncate">{user?.name?.split(' ')[0]||'User'}</p><p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Pro Member</p></div>
            </div>
            <button onClick={()=>{logout();navigate('/');}} className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-all flex items-center justify-center gap-3 relative z-10">
              <LogOut className="w-4 h-4" />Sign Out
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-grow overflow-y-auto relative bg-grid-pattern">
        <header className="sticky top-0 z-30 px-12 py-8 flex justify-between items-center bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
          <div className="flex items-center gap-4">
            <button onClick={()=>navigate(-1)} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-400 hover:text-primary-600 hover:border-primary-200 hover:bg-primary-50 transition-all"><ArrowLeft className="w-5 h-5" /></button>
            <div><h2 className="font-display text-2xl font-black text-slate-900 tracking-tighter">{title}</h2><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{subtitle}</p></div>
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
    <Link to={path} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all group ${active?'bg-primary-50 text-primary-600 shadow-sm shadow-primary-100':'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
      <div className={`${active?'text-primary-600':'text-slate-400 group-hover:text-primary-600'} transition-colors`}>{icon}</div>{label}
    </Link>
  );
}
