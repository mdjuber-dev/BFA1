import React from 'react';
import { motion } from 'framer-motion';
import { Quote, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SuccessStories() {
  const stories = [
    {
      name: "Sarah Mitchell",
      business: "Premium Coffee Franchise",
      location: "Manchester, UK",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
      quote: "I went from corporate burnout to owning two thriving coffee shops in just 14 months. BFA made the entire process seamless.",
      revenue: "£184,000",
      growth: "+240%",
      rating: 5
    },
    {
      name: "David Thompson",
      business: "Fitness Studio Chain",
      location: "Birmingham, UK",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
      quote: "The support team guided me at every step. Within 18 months, I had 3 successful studios and a waiting list.",
      revenue: "£312,000",
      growth: "+315%",
      rating: 5
    },
    {
      name: "Priya Patel",
      business: "Eco-Friendly Cleaning",
      location: "London, UK",
      image: "https://images.unsplash.com/photo-1580489944761-09be1ec59862?w=400&h=400&fit=crop",
      quote: "As a first-time business owner, BFA gave me confidence and the right franchise. My business is now profitable in year 1.",
      revenue: "£97,000",
      growth: "+180%",
      rating: 5
    }
  ];

  return (
    <section id="successStories" className="py-24 bg-slate-50 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 text-xs font-black uppercase tracking-[0.2em] rounded-full mb-4">
              Real Results
            </span>
            <h2 className="text-5xl lg:text-6xl font-black tracking-tighter text-slate-900 mb-6">
              Success Stories
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Real entrepreneurs who took the leap and are now building thriving businesses with BFA.
            </p>
          </motion.div>
        </div>

        {/* Stories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {stories.map((story, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col"
            >
              <div className="flex items-center gap-4 mb-8">
                <img
                  src={story.image}
                  alt={story.name}
                  className="w-16 h-16 rounded-2xl object-cover"
                />
                <div>
                  <p className="font-bold text-slate-900">{story.name}</p>
                  <p className="text-sm text-slate-500">{story.business}</p>
                  <p className="text-xs text-slate-400">{story.location}</p>
                </div>
              </div>

              <div className="flex-1">
                <Quote className="w-10 h-10 text-primary-200 mb-4" />
                <p className="text-slate-600 leading-relaxed italic mb-8">
                  “{story.quote}”
                </p>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-medium">First Year Revenue</p>
                    <p className="text-2xl font-black text-slate-900">{story.revenue}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-widest text-emerald-600 font-medium">Growth</p>
                    <p className="text-xl font-bold text-emerald-600">{story.growth}</p>
                  </div>
                </div>

                <div className="flex gap-1 mt-6">
                  {Array.from({ length: story.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-amber-400 fill-current" />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <div className="bg-white border border-slate-100 rounded-3xl p-12 max-w-2xl mx-auto">
            <p className="text-2xl font-medium text-slate-700 mb-8">
              Join hundreds of successful franchise owners who started their journey with BFA
            </p>
            <Link to="/signup">
              <button className="group flex items-center gap-3 mx-auto bg-slate-900 hover:bg-black text-white px-10 py-5 rounded-2xl font-black uppercase tracking-[0.5px] text-sm transition-all hover:shadow-2xl hover:shadow-primary-500/30 active:scale-[0.985]">
                Start Your Success Story
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}