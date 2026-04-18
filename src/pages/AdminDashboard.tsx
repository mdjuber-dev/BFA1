import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search, 
  Filter,
  ArrowLeft,
  LogOut,
  UserCog
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import {
  AdminApplication,
  AppUser,
  ApplicationStatus,
  getAdminApplications,
  getAdminUsers,
  getStoredUserId,
  getUser,
  updateAdminApplicationStatus,
} from '../lib/api';

interface Application {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  category: string;
  franchise_name: string;
  status: 'pending' | 'approved' | 'rejected';
  message?: string;
  created_at: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  created_at: string;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTab, setCurrentTab] = useState<'overview' | 'applications' | 'users'>('overview');

  useEffect(() => {
    const checkAdmin = async () => {
      const userId = getStoredUserId();
      if (!userId) {
        navigate("/login");
        return;
      }

      try {
        const data = await getUser(userId);

        if (data.role !== "admin") {
          toast.error("Access denied. Admin only.");
          navigate("/dashboard");
        }
      } catch {
        navigate("/dashboard");
      }
    };

    checkAdmin();
  }, [navigate]);

  useEffect(() => {
    let isMounted = true;

    const fetchAllData = async (initialLoad = false) => {
      try {
        if (initialLoad) setLoading(true);
        setError(null);

        const [appData, userData] = await Promise.all([
          getAdminApplications(),
          getAdminUsers(),
        ]);

        if (!isMounted) return;
        setApplications(appData);
        setUsers(userData);
      } catch (err: any) {
        if (!isMounted) return;
        setError("Failed to load admin data");
        if (initialLoad) toast.error(err.message || "Failed to load dashboard");
      } finally {
        if (isMounted && initialLoad) setLoading(false);
      }
    };

    fetchAllData(true);
    const intervalId = window.setInterval(() => fetchAllData(false), 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  // Calculate stats
  const totalUsers = users.length;
  const totalApplications = applications.length;
  const approvedCount = applications.filter(a => a.status === 'approved').length;
  const pendingCount = applications.filter(a => a.status === 'pending').length;
  const rejectedCount = applications.filter(a => a.status === 'rejected').length;

  // Filtered applications
  const filteredApplications = applications.filter(app => {
    const matchesFilter = filter === 'all' || app.status === filter;
    const matchesSearch = searchTerm === '' || 
      (app.user_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (app.user_email?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (app.franchise_name?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  // Handle approve / reject
  const updateApplicationStatus = async (id: number, status: ApplicationStatus) => {
    try {
      if (status === 'pending') return;
      const updated = await updateAdminApplicationStatus(id, status);
      setApplications(prev =>
        prev.map(app =>
          app.id === id ? { ...app, ...updated, user_name: app.user_name, user_email: app.user_email } : app
        )
      );
      toast.success(`Application ${status} successfully!`);
    } catch (err) {
      toast.error("Network error. Please try again.");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto" />
          <p className="mt-6 text-sm font-black tracking-widest text-slate-400">LOADING ADMIN PANEL...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Admin Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col">
        <div className="px-8 py-10 border-b flex items-center gap-4">
          <div className="bg-gradient-to-br from-red-600 to-rose-600 p-3 rounded-2xl">
            <UserCog className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="font-display font-black text-3xl text-slate-900">Admin</span>
          </div>
        </div>

        <nav className="flex-1 px-6 py-8 space-y-2">
          <button
            onClick={() => setCurrentTab('overview')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${currentTab === 'overview' ? 'bg-primary-50 text-primary-600' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Overview
          </button>
          <button
            onClick={() => setCurrentTab('applications')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${currentTab === 'applications' ? 'bg-primary-50 text-primary-600' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <FileText className="w-5 h-5" />
            Applications
          </button>
          <button
            onClick={() => setCurrentTab('users')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${currentTab === 'users' ? 'bg-primary-50 text-primary-600' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Users className="w-5 h-5" />
            Users
          </button>
        </nav>

        <div className="p-6 space-y-6 border-t">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 py-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-2xl text-sm font-bold transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout Admin
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b bg-white px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-display text-2xl font-black tracking-tight">Admin Panel</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-sm font-medium text-slate-500">
              {user?.name || 'Admin'}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-8">
          {currentTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                <div className="bg-white rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-400">Total Users</p>
                      <p className="text-5xl font-black text-slate-900 mt-2">{totalUsers}</p>
                    </div>
                    <Users className="w-10 h-10 text-slate-300" />
                  </div>
                </div>
                <div className="bg-white rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-400">Total Applications</p>
                      <p className="text-5xl font-black text-slate-900 mt-2">{totalApplications}</p>
                    </div>
                    <FileText className="w-10 h-10 text-slate-300" />
                  </div>
                </div>
                <div className="bg-emerald-50 rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-emerald-600">Approved</p>
                      <p className="text-5xl font-black text-emerald-700 mt-2">{approvedCount}</p>
                    </div>
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                  </div>
                </div>
                <div className="bg-amber-50 rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-amber-600">Pending</p>
                      <p className="text-5xl font-black text-amber-700 mt-2">{pendingCount}</p>
                    </div>
                    <Clock className="w-10 h-10 text-amber-500" />
                  </div>
                </div>
                <div className="bg-red-50 rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-red-600">Rejected</p>
                      <p className="text-5xl font-black text-red-700 mt-2">{rejectedCount}</p>
                    </div>
                    <XCircle className="w-10 h-10 text-red-500" />
                  </div>
                </div>
              </div>

              <h2 className="text-xl font-black">Recent Activity</h2>
              <div className="bg-white rounded-3xl p-8">
                <p className="text-slate-500 text-center py-12">Recent activity will appear here</p>
              </div>
            </motion.div>
          )}

          {currentTab === 'applications' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {/* Filters */}
              <div className="flex items-center gap-4">
                <div className="flex bg-white rounded-3xl p-1 shadow-sm">
                  {(['all', 'pending', 'approved', 'rejected'] as const).map(status => (
                    <button
                      key={status}
                      onClick={() => setFilter(status)}
                      className={`px-6 py-3 rounded-3xl text-sm font-bold transition-all ${filter === status ? 'bg-primary-600 text-white shadow' : 'text-slate-500 hover:bg-slate-100'}`}
                    >
                      {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="flex-1 relative">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email or franchise..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-3xl focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              {/* Applications Table */}
              <div className="bg-white rounded-3xl overflow-hidden shadow-sm">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-6 px-8 font-black text-xs uppercase tracking-widest text-slate-400">User</th>
                      <th className="text-left py-6 px-8 font-black text-xs uppercase tracking-widest text-slate-400">Franchise</th>
                      <th className="text-left py-6 px-8 font-black text-xs uppercase tracking-widest text-slate-400">Category</th>
                      <th className="text-left py-6 px-8 font-black text-xs uppercase tracking-widest text-slate-400">Status</th>
                      <th className="text-left py-6 px-8 font-black text-xs uppercase tracking-widest text-slate-400">Date</th>
                      <th className="w-40"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-20 text-slate-400">No applications found</td>
                      </tr>
                    ) : (
                      filteredApplications.map((app) => (
                        <tr key={app.id} className="border-b last:border-none hover:bg-slate-50">
                          <td className="px-8 py-6">
                            <div>
                              <p className="font-bold">{app.user_name}</p>
                              <p className="text-xs text-slate-400">{app.user_email}</p>
                            </div>
                          </td>
                          <td className="px-8 py-6 font-medium">{app.franchise_name}</td>
                          <td className="px-8 py-6 text-slate-500">{app.category}</td>
                          <td className="px-8 py-6">
                            <span className={`inline-flex px-5 py-2 text-xs font-black rounded-3xl ${
                              app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                              app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {app.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-xs text-slate-400">
                            {new Date(app.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex gap-3">
                              <button
                                onClick={() => updateApplicationStatus(app.id, 'approved')}
                                disabled={app.status === 'approved'}
                                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-200 disabled:cursor-not-allowed text-white text-xs font-bold rounded-2xl transition-all"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => updateApplicationStatus(app.id, 'rejected')}
                                disabled={app.status === 'rejected'}
                                className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-200 disabled:cursor-not-allowed text-white text-xs font-bold rounded-2xl transition-all"
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {currentTab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="bg-white rounded-3xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left px-8 py-6 font-black text-xs uppercase text-slate-400">Name</th>
                      <th className="text-left px-8 py-6 font-black text-xs uppercase text-slate-400">Email</th>
                      <th className="text-left px-8 py-6 font-black text-xs uppercase text-slate-400">Role</th>
                      <th className="text-left px-8 py-6 font-black text-xs uppercase text-slate-400">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b last:border-0">
                        <td className="px-8 py-6 font-medium">{u.name}</td>
                        <td className="px-8 py-6 text-slate-500">{u.email}</td>
                        <td className="px-8 py-6">
                          <span className={`px-4 py-1 text-xs font-bold rounded-3xl ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'}`}>
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-xs text-slate-400">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}
