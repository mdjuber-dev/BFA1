import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, 
  FileText, 
  Briefcase, 
  Bell, 
  Search, 
  Settings as SettingsIcon, 
  LogOut, 
  ArrowLeft,
  Mail,
  Edit3,
  Loader2,
  Save,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import {
  getNotifications,
  getStoredUserId,
  getUser,
  updateUserProfile,
} from '../lib/api';

interface UserData {
  id: number;
  name: string;
  email: string;
  created_at?: string;
  [key: string]: any;
}

export default function Settings() {
  const { logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        setError(null);

        const userId = getStoredUserId();
        
        if (!userId) {
          throw new Error('User ID not found. Please login again.');
        }

        const result = await getUser(userId);
        setUser(result);
        setName(result.name);
        setEmail(result.email);
      } catch (err: any) {
        setError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    const userId = getStoredUserId();
    if (!userId) return;

    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const data = await getNotifications(userId);
        if (isMounted) {
          setUnreadNotifications(data.filter(item => !item.is_read).length);
        }
      } catch {
        if (isMounted) setUnreadNotifications(0);
      }
    };

    fetchNotifications();
    const intervalId = window.setInterval(fetchNotifications, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  // Handle Save
  const handleSave = async () => {
    if (!name || !email) {
      toast.error("Name and email are required");
      return;
    }

    try {
      setSaving(true);
      const userId = getStoredUserId();
      if (!userId) throw new Error("User ID not found. Please login again.");

      const result = await updateUserProfile(userId, name, email);
      setUser(result);
      await refreshUser();
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
    setIsEditing(false);
  };

  const displayUser = user || { name: 'User', email: 'user@example.com' };

  const mainNav = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Overview', path: '/dashboard' },
    { icon: <FileText className="w-5 h-5" />, label: 'Applications', path: '/dashboard/applications' },
    { icon: <Briefcase className="w-5 h-5" />, label: 'Portfolio', path: '/dashboard/portfolio' },
  ];

  const systemNav = [
    { icon: <Bell className="w-5 h-5" />, label: 'Inbox', path: '/dashboard/inbox' },
    { icon: <SettingsIcon className="w-5 h-5" />, label: 'Settings', path: '/dashboard/settings' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-80 bg-white border-r border-slate-200 shadow-sm z-30">
        <div className="px-8 py-10 flex items-center gap-4 border-b border-slate-100">
          <div className="bg-gradient-to-br from-primary-600 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-primary-200">
            <Briefcase className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="font-display font-black text-3xl tracking-tighter text-slate-900">BFA</span>
            <span className="text-primary-600 font-black">.</span>
          </div>
        </div>

        <nav className="flex-1 px-6 py-8 space-y-2">
          {mainNav.map((item) => (
            <SidebarLink key={item.path} icon={item.icon} label={item.label} path={item.path} active={location.pathname === item.path} />
          ))}

          <div className="pt-8 pb-4 px-4">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">SYSTEM</p>
          </div>

          {systemNav.map((item) => (
            <SidebarLink key={item.path} icon={item.icon} label={item.label} path={item.path} active={location.pathname === item.path} />
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-900 rounded-[2rem] p-6 text-white">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center font-black text-lg shadow-inner">
                {displayUser.name?.substring(0, 2).toUpperCase() || 'JD'}
              </div>
              <div className="overflow-hidden">
                <p className="font-bold text-sm truncate">{displayUser.name}</p>
                <p className="text-[10px] text-slate-400 font-medium">Pro Member</p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-3 py-4 bg-white/10 hover:bg-white/15 rounded-2xl text-sm font-bold transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 border-b border-slate-200 bg-white/95 backdrop-blur-xl z-20 flex items-center px-8 lg:px-12">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => navigate(-1)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all lg:hidden">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-2xl font-black tracking-tight text-slate-900">Settings</h1>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Account &amp; Preferences</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input type="text" placeholder="Search console..." className="pl-12 pr-6 py-3 bg-slate-50 border border-slate-200 rounded-2xl w-80 focus:outline-none focus:border-primary-500 text-sm" />
            </div>

            <button className="relative p-3 hover:bg-slate-100 rounded-2xl transition-all">
              <Bell className="w-5 h-5 text-slate-500" />
              {unreadNotifications > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-slate-50 p-8 lg:p-12">
          <div className="max-w-3xl mx-auto space-y-8">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-4" />
                <p className="text-slate-500">Loading your profile...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-3xl p-10 text-center">
                <p className="text-red-600 mb-6 text-lg">{error}</p>
                <button onClick={() => window.location.reload()} className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-sm font-bold">
                  Retry
                </button>
              </div>
            ) : (
              <>
                {/* Profile Card */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-inner">
                        {name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900">{name}</h2>
                        <p className="text-slate-500 flex items-center gap-2 mt-1">
                          <Mail className="w-4 h-4" />
                          {email}
                        </p>
                      </div>
                    </div>

                    {!isEditing ? (
                      <button 
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl text-sm font-bold transition-all"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit Profile
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button 
                          onClick={handleCancel}
                          className="flex items-center gap-2 px-5 py-3 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-2xl text-sm font-bold transition-all"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </button>
                        <button 
                          onClick={handleSave}
                          disabled={saving}
                          className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-2xl text-sm font-bold transition-all"
                        >
                          <Save className="w-4 h-4" />
                          {saving ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={!isEditing}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-primary-500 disabled:opacity-75"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={!isEditing}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-primary-500 disabled:opacity-75"
                      />
                    </div>
                  </div>
                </div>

                {/* Preferences Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                  <h3 className="font-bold text-lg mb-6 flex items-center gap-3">
                    <SettingsIcon className="w-5 h-5 text-primary-600" />
                    Preferences
                  </h3>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between py-4 border-b border-slate-100">
                      <div>
                        <p className="font-medium">Email Notifications</p>
                        <p className="text-sm text-slate-500">Receive updates about applications</p>
                      </div>
                      <div className="w-11 h-6 bg-primary-600 rounded-full relative cursor-pointer">
                        <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 shadow"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// SidebarLink Component
function SidebarLink({
  icon,
  label,
  path,
  active = false,
}: {
  icon: React.ReactNode;
  label: string;
  path: string;
  active?: boolean;
}) {
  return (
    <Link
      to={path}
      className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all group ${
        active ? 'bg-primary-50 text-primary-600 shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <div className={`${active ? 'text-primary-600' : 'text-slate-400 group-hover:text-primary-600'} transition-colors`}>
        {icon}
      </div>
      {label}
    </Link>
  );
}
