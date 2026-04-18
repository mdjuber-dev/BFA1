import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, Briefcase, Loader2, Award, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import AnimatedBackground from '../components/AnimatedBackground';
import { signupUser } from '../lib/api';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!name || !email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);

    try {
      await signupUser(name, email, password);
      toast.success("Account created successfully!");
      navigate("/login");
    } catch (err: any) {
      toast.error(err.message || "Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white overflow-hidden relative">
      <AnimatedBackground />

      {/* Left Side - Visual */}
      <div className="hidden lg:block flex-1 relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 via-indigo-600/20 to-violet-600/20" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-40 mix-blend-overlay" />
        
        <div className="absolute inset-0 flex items-center justify-center p-12 lg:p-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 max-w-md text-center"
          >
            <div className="w-20 h-20 bg-white/10 backdrop-blur-3xl rounded-3xl flex items-center justify-center mx-auto mb-10 border border-white/10">
              <Award className="w-11 h-11 text-white" />
            </div>

            <h2 className="text-5xl lg:text-6xl font-black text-white tracking-tighter leading-tight mb-8">
              Own your future.<br />
              <span className="text-primary-400">Join BFA.</span>
            </h2>

            <div className="space-y-6">
              <div className="flex items-start gap-5 text-left bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10">
                <div className="w-11 h-11 rounded-2xl bg-primary-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-white">Curated & Verified Opportunities</p>
                  <p className="text-sm text-white/70 mt-1">Only high-growth franchises handpicked by experts.</p>
                </div>
              </div>

              <div className="flex items-start gap-5 text-left bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10">
                <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <Briefcase className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-white">Full Support System</p>
                  <p className="text-sm text-white/70 mt-1">Guidance from day one to grand opening and beyond.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-24 py-12 relative z-10 bg-white">
        <div className="max-w-md mx-auto w-full">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-gradient-to-br from-primary-600 to-indigo-600 p-3 rounded-2xl">
              <Briefcase className="w-7 h-7 text-white" />
            </div>
            <span className="font-display font-black text-3xl tracking-tighter text-slate-900">
              BFA<span className="text-primary-600">.</span>
            </span>
          </div>

          <div className="mb-10">
            <h1 className="text-4xl font-black tracking-tighter text-slate-900 mb-3">
              Create your account
            </h1>
            <p className="text-slate-600 text-lg">
              Start your journey to business ownership
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2 ml-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full pl-16 pr-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2 ml-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="email"
                  required
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full pl-16 pr-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2 ml-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full pl-16 pr-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all text-base"
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-slate-200 disabled:opacity-70 transition-all duration-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-10">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-bold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
