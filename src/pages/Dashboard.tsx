import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Settings,
  Bell,
  Search,
  CheckCircle2,
  TrendingUp,
  Briefcase,
  LogOut,
  ChevronDown,
  ArrowRight,
  Calendar,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  AppUser,
  Application,
  NotificationItem,
  getApplicationImage,
  getNotifications,
  getStoredUserId,
  getUser,
  getUserApplications,
} from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [user, setUser] = useState<AppUser | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const userId = getStoredUserId();

    if (!userId) {
      toast.error("Please login to access the dashboard");
      navigate("/login", { replace: true });
      return;
    }

    let isMounted = true;

    const fetchDashboardData = async (initialLoad = false) => {
      try {
        if (initialLoad) setLoading(true);
        setError(null);

        const [freshUser, appData, notifData] = await Promise.all([
          getUser(userId),
          getUserApplications(userId),
          getNotifications(userId),
        ]);

        if (!isMounted) return;
        setUser(freshUser);
        setApplications(appData);
        setNotifications(notifData);

      } catch (err: any) {
        if (!isMounted) return;
        setError("Failed to load some data. Please refresh.");
        if (initialLoad) toast.error(err.message || "Failed to load dashboard");
      } finally {
        if (isMounted && initialLoad) setLoading(false);
      }
    };

    fetchDashboardData(true);
    const intervalId = window.setInterval(() => fetchDashboardData(false), 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [navigate]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate('/');
  };

  const approvedCount = applications.filter(a => a.status?.toLowerCase() === 'approved').length;
  const totalApps = applications.length;
  const successRate = totalApps > 0 ? Math.round((approvedCount / totalApps) * 100) : 0;
  const unreadNotifications = notifications.filter(notification => !notification.is_read).length;

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'bg-green-50 text-green-700 border-green-100';
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'rejected': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin" />
          <p className="mt-6 text-sm font-black tracking-widest text-slate-400">LOADING DASHBOARD...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50/50 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-80 bg-white border-r border-slate-200/60 p-8">
        <div className="flex items-center gap-4 mb-16 px-2">
          <div className="bg-gradient-to-br from-primary-600 to-indigo-600 p-3 rounded-2xl shadow-xl shadow-primary-200">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-black text-2xl tracking-tighter text-slate-900">
            BFA
          </span>
        </div>

        <nav className="space-y-2 flex-grow">
          <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Overview" path="/dashboard" active />
          <SidebarLink icon={<FileText className="w-5 h-5" />} label="Applications" path="/dashboard/applications" />
          <SidebarLink icon={<Briefcase className="w-5 h-5" />} label="Portfolio" path="/dashboard/portfolio" />

          <div className="pt-10 pb-4 px-4">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">System</p>
          </div>

          <SidebarLink icon={<Bell className="w-5 h-5" />} label="Inbox" path="/dashboard/inbox" />
          <SidebarLink icon={<Settings className="w-5 h-5" />} label="Settings" path="/dashboard/settings" />
        </nav>

        <div className="mt-auto">
          <div className="p-6 bg-slate-900 rounded-[2.5rem] border border-white/10 shadow-2xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-black text-sm shadow-lg">
                {user?.name?.substring(0, 2).toUpperCase() || 'JD'}
              </div>
              <div>
                <p className="text-sm font-black text-white">
                  {user?.name?.split(' ')[0] || 'User'}
                </p>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Pro Member</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white transition-all flex items-center justify-center gap-3"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-30 px-8 lg:px-12 py-8 flex justify-between items-center bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-primary-50 hover:text-primary-600 transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-display text-3xl font-black tracking-tighter text-slate-900">Control Center</h2>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Overview</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden xl:block">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search applications..." 
                className="pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl w-72 text-sm focus:outline-none focus:border-primary-500" 
              />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(prev => !prev)}
                className="relative p-3.5 bg-white border border-slate-200 rounded-2xl hover:text-primary-600 transition-all"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50">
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
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-8 lg:p-12 max-w-7xl mx-auto">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-sm">
              {error}
            </div>
          )}

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {/* Welcome Banner */}
            <div className="mb-12 p-10 lg:p-14 rounded-[3rem] bg-gradient-to-br from-primary-600 via-indigo-600 to-violet-600 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[90px] -mr-20 -mt-20" />
              <h1 className="text-4xl lg:text-5xl font-black tracking-tighter mb-3">
                Welcome back, {user?.name?.split(' ')[0] || 'User'}!
              </h1>
              <p className="text-lg text-white/80">You have <span className="font-bold text-white">{totalApps}</span> active applications</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <DashboardStat icon={<FileText className="w-6 h-6" />} label="Total Applications" value={totalApps.toString().padStart(2, '0')} trend="+2 this month" color="bg-primary-600" />
              <DashboardStat icon={<CheckCircle2 className="w-6 h-6" />} label="Approved" value={approvedCount.toString().padStart(2, '0')} trend="Ready to proceed" color="bg-emerald-500" />
              <DashboardStat icon={<TrendingUp className="w-6 h-6" />} label="Success Rate" value={`${successRate}%`} trend="Excellent" color="bg-amber-500" />
            </div>

            {/* Recent Applications */}
            <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden">
              <div className="px-10 py-8 border-b flex justify-between items-center">
                <h3 className="font-black text-2xl tracking-tight">Recent Applications</h3>
                <Link to="/categories" className="text-primary-600 hover:text-primary-700 font-black text-xs uppercase tracking-widest flex items-center gap-2">
                  Browse More <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="divide-y">
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <div key={app.id} className="px-10 py-9 hover:bg-slate-50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-slate-100 rounded-2xl overflow-hidden border">
                          <img src={getApplicationImage(app)} alt={app.franchise_name || app.category} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{app.franchise_name || app.category}</h4>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(app.created_at).toLocaleDateString()}</span>
                            <span className="text-slate-300">•</span>
                            <span>ID: #{app.id}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <span className={`inline-flex px-6 py-2.5 text-xs font-black uppercase tracking-widest rounded-full border ${getStatusColor(app.status)}`}>
                          {app.status}
                        </span>
                        <button className="p-4 hover:bg-slate-100 rounded-2xl transition-all">
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-32 text-center">
                    <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-6" />
                    <h3 className="text-2xl font-black text-slate-900 mb-3">No applications yet</h3>
                    <p className="text-slate-500 mb-8">Start your journey by applying to franchises</p>
                    <Link to="/categories" className="inline-flex items-center gap-3 bg-slate-900 text-white px-10 py-5 rounded-3xl font-black text-sm tracking-widest hover:bg-black">
                      Browse Marketplace <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

// Reusable Components
function SidebarLink({ icon, label, path, active = false }: any) {
  return (
    <Link to={path} className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${active ? 'bg-primary-50 text-primary-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
      <div className={active ? 'text-primary-600' : 'text-slate-400'}>{icon}</div>
      {label}
    </Link>
  );
}

function DashboardStat({ icon, label, value, trend, color }: any) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow hover:shadow-xl transition-all">
      <div className="flex justify-between items-start mb-8">
        <div className={`p-4 ${color} rounded-2xl text-white`}>{icon}</div>
        <span className="text-xs font-black bg-slate-100 px-4 py-2 rounded-full text-slate-500">{trend}</span>
      </div>
      <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
      <p className="text-5xl font-black text-slate-900 tracking-tighter">{value}</p>
    </div>
  );
}
