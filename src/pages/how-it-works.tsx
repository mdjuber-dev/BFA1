import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  UserPlus, 
  Search, 
  CheckCircle, 
  Rocket, 
  ArrowRight 
} from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      icon: UserPlus,
      title: 'Step 1: Sign Up',
      description: 'Create your free account in seconds using email or social login.',
      color: 'from-blue-500 to-indigo-600'
    },
    {
      icon: Search,
      title: 'Step 2: Explore Opportunities',
      description: 'Browse our curated marketplace of high-growth franchise opportunities.',
      color: 'from-indigo-500 to-violet-600'
    },
    {
      icon: CheckCircle,
      title: 'Step 3: Select & Apply',
      description: 'Choose the perfect fit and submit your application with expert guidance.',
      color: 'from-violet-500 to-purple-600'
    },
    {
      icon: Rocket,
      title: 'Step 4: Launch & Grow',
      description: 'Get onboarded and start building your successful business.',
      color: 'from-purple-500 to-pink-600'
    }
  ];

  return (
    <section id="howItWorks" className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block px-4 py-1.5 bg-primary-100 text-primary-700 text-xs font-black uppercase tracking-[0.2em] rounded-full mb-4">
              Simple Process
            </span>
            <h2 className="text-5xl lg:text-6xl font-black tracking-tighter text-slate-900 mb-6">
              How It Works
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              From account creation to launching your business — 
              we make the entire journey seamless and transparent.
            </p>
          </motion.div>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-white border border-slate-100 rounded-3xl p-10 hover:border-primary-200 hover:shadow-2xl transition-all duration-500"
            >
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-8 text-white shadow-xl shadow-primary-500/20 group-hover:scale-110 transition-transform`}>
                <step.icon className="w-8 h-8" />
              </div>

              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {step.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="absolute bottom-8 right-8 text-slate-200 group-hover:text-primary-200 transition-colors">
                <span className="text-6xl font-black">0{index + 1}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <div className="inline-flex flex-col items-center">
            <p className="text-slate-500 font-medium mb-6">
              Ready to take the first step?
            </p>
            <Link to="/signup">
              <button className="group flex items-center gap-3 bg-slate-900 hover:bg-black text-white px-10 py-5 rounded-2xl font-black uppercase tracking-[0.5px] text-sm transition-all hover:shadow-2xl hover:shadow-primary-500/30 active:scale-[0.985]">
                Get Started Today
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <p className="text-xs text-slate-400 mt-4">Takes less than 60 seconds</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}