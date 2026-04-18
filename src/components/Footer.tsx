import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Twitter, Linkedin, Facebook, Instagram, Globe, ArrowRight, Loader2 } from 'lucide-react';
import { subscribeNewsletter } from '../lib/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Basic validation
    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Please enter your email address' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMessage({ type: 'error', text: 'Please enter a valid email address' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      await subscribeNewsletter(email);
      setMessage({ type: 'success', text: "You're subscribed!" });
      setEmail('');
    } catch {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-slate-950 pt-32 pb-12 text-white relative overflow-hidden">
      {/* Background Decorative Elements for Footer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-primary-600/10 rounded-full blur-[150px] -z-10" />
      <div className="absolute inset-0 bg-noise opacity-[0.02] mix-blend-overlay pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mb-24">
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-3 mb-8 group">
              <div className="bg-gradient-to-br from-primary-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-primary-500/20 group-hover:rotate-6 transition-transform">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <span className="font-display font-black text-3xl tracking-tighter">
                BFA<span className="text-primary-500">.</span>
              </span>
            </Link>
            <p className="text-slate-400 text-lg leading-relaxed mb-10 font-medium max-w-sm">
              Empowering the next generation of business owners through curated, high-growth franchise opportunities.
            </p>
            <div className="flex items-center gap-3">
              <SocialIcon
                icon={<Twitter className="w-5 h-5" />}
                href="https://x.com/BFA_UK"
                label="Follow us on X"
              />
              <SocialIcon
                icon={<Linkedin className="w-5 h-5" />}
                href="https://www.linkedin.com/company/bfa-uk/?originalSubdomain=uk"
                label="Follow us on LinkedIn"
              />
              <SocialIcon
                icon={<Facebook className="w-5 h-5" />}
                href="https://www.facebook.com/groups/bfaBusinessHub/?locale=zh_TW"
                label="Join our Facebook Group"
              />
              <SocialIcon
                icon={<Instagram className="w-5 h-5" />}
                href="https://www.instagram.com/bfa_uk/"
                label="Follow us on Instagram"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display font-black text-white mb-8 uppercase tracking-[0.3em] text-[10px]">Platform</h4>
            <ul className="space-y-4">
              <FooterLink to="/categories">Marketplace</FooterLink>
              <FooterLink to="/categories">Categories</FooterLink>
              <FooterLink to="/dashboard">Dashboard</FooterLink>
              <FooterLink to="/">Pricing</FooterLink>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display font-black text-white mb-8 uppercase tracking-[0.3em] text-[10px]">Company</h4>
            <ul className="space-y-4">
              <FooterLink to="/">About Us</FooterLink>
              <FooterLink to="/">Careers</FooterLink>
              <FooterLink to="/">Blog</FooterLink>
              <FooterLink to="/">Contact</FooterLink>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="font-display font-black text-white mb-8 uppercase tracking-[0.3em] text-[10px]">Stay Updated</h4>
            <p className="text-slate-400 text-sm mb-6 font-medium">Get the latest franchise opportunities delivered to your inbox.</p>
            
            <form onSubmit={handleSubscribe} className="relative group">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isLoading}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all placeholder:text-slate-400 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary-600 p-2.5 rounded-xl hover:bg-primary-500 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </form>

            {message && (
              <p
                className={`mt-3 text-xs font-medium flex items-center gap-1.5 ${
                  message.type === 'success' ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {message.type === 'success' ? '✓' : '✕'} {message.text}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-white/5 pt-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">
              © {new Date().getFullYear()} Business For All.
            </p>
            <div className="flex gap-6">
              <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-white cursor-pointer transition-colors">Privacy</span>
              <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-white cursor-pointer transition-colors">Terms</span>
              <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-white cursor-pointer transition-colors">Cookies</span>
            </div>
          </div>
          <div className="flex gap-8">
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-white cursor-pointer transition-colors flex items-center gap-2">
              <Globe className="w-3 h-3" />
              English (US)
            </span>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-white cursor-pointer transition-colors">USD ($)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        to={to}
        className="text-slate-400 text-sm font-bold hover:text-primary-400 transition-colors block"
      >
        {children}
      </Link>
    </li>
  );
}

function SocialIcon({
  icon,
  href,
  label,
}: {
  icon: React.ReactNode;
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className="group relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 text-slate-400 shadow-inner transition-all duration-300 hover:scale-110 hover:-translate-y-px hover:border-primary-400/30 hover:bg-gradient-to-br hover:from-primary-600/90 hover:to-indigo-600/90 hover:text-white hover:shadow-2xl hover:shadow-primary-500/30 active:scale-95"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/0 to-white/10 opacity-0 transition-opacity group-hover:opacity-30" />
      {icon}
    </a>
  );
}
