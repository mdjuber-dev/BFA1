import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TrendingUp, MapPin, DollarSign, ArrowRight, Clock } from 'lucide-react';

interface FranchiseCardProps {
  id: string;
  title: string;
  category: string;
  image: string;
  investment: string;
  profit: string;
  location: string;
  description: string;
  roi?: string;
  setupTime?: string;
}

export default function FranchiseCard({
  id,
  title,
  category,
  image,
  investment,
  profit,
  location,
  description,
  roi = "18-24%",
  setupTime = "3-6 months",
}: FranchiseCardProps) {
  return (
    <motion.div
      whileHover={{ 
        y: -14,
        scale: 1.02,
      }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      className="group bg-white rounded-[2.75rem] overflow-hidden border border-slate-100 hover:border-primary-200 shadow-premium hover:shadow-2xl transition-all duration-500 relative"
    >
      {/* Top Image Section */}
      <div className="relative h-72 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        
        {/* Category Badge */}
        <div className="absolute top-6 left-6">
          <span className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-md px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-700 shadow-md">
            {category}
          </span>
        </div>

        {/* ROI Badge */}
        <div className="absolute top-6 right-6 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-2xl flex items-center gap-1.5 shadow-lg">
          <TrendingUp className="w-3.5 h-3.5" />
          {roi} ROI
        </div>

        {/* Shimmer Effect */}
        <motion.div 
          animate={{ x: ['-150%', '250%'] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
        />
      </div>

      {/* Content */}
      <div className="p-9">
        <h3 className="font-display font-black text-[1.65rem] leading-tight text-slate-900 mb-3 group-hover:text-primary-600 transition-colors tracking-[-0.02em]">
          {title}
        </h3>
        
        <p className="text-slate-600 text-[15px] line-clamp-2 mb-8 font-medium leading-relaxed">
          {description}
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-9">
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 group-hover:bg-primary-50/60 transition-all">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <DollarSign className="w-4 h-4" />
              <p className="text-[10px] font-black uppercase tracking-[0.5px]">Investment</p>
            </div>
            <p className="font-black text-lg text-slate-900">{investment}</p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 group-hover:bg-emerald-50/60 transition-all">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              <p className="text-[10px] font-black uppercase tracking-[0.5px]">Est. Profit</p>
            </div>
            <p className="font-black text-lg text-slate-900">{profit}</p>
          </div>
        </div>

        {/* Location & Timeline */}
        <div className="flex items-center justify-between text-sm border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 text-slate-500">
            <MapPin className="w-4 h-4" />
            <span className="font-medium text-xs uppercase tracking-widest">{location}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-500">
            <Clock className="w-4 h-4" />
            <span className="font-medium text-xs uppercase tracking-widest">{setupTime}</span>
          </div>
        </div>

        {/* Explore Button */}
        <Link
          to={`/details/${id}`}
          className="mt-8 w-full flex items-center justify-center gap-3 bg-slate-900 hover:bg-black text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.5px] transition-all group/btn"
        >
          View Details & Apply
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}