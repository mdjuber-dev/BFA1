import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Categories from './pages/Categories';
import Details from './pages/Details';
import HowItWorks from "./pages/how-it-works";
import SuccessStories from "./pages/success-stories";
import Apply from './pages/Apply';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import SplashScreen from './components/SplashScreen';
import ChatAssistant from './components/ChatAssistant';
import Applications from "./pages/Applications";
import Portfolio from "./pages/Portfolio";
import Inbox from "./pages/Inbox";
import Settings from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthProvider>
      <AnimatePresence mode="wait">
        {showSplash ? (
          <SplashScreen onComplete={() => setShowSplash(false)} />
        ) : (
          <Router>
            <div className="min-h-screen flex flex-col font-sans overflow-y-auto">
              <style>{`html, body { scroll-behavior: smooth; overflow-x: hidden; }`}</style>
              <Toaster position="top-center" reverseOrder={false} />
              
              <Navbar />
              
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/details/:id" element={<Details />} />
                  <Route path="/apply/:id" element={<ProtectedRoute><Apply /></ProtectedRoute>} />
                  
                  {/* Dashboard Routes */}
                  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="/dashboard/applications" element={<ProtectedRoute><Applications /></ProtectedRoute>} />
                  <Route path="/dashboard/portfolio" element={<ProtectedRoute><Portfolio /></ProtectedRoute>} />
                  <Route path="/dashboard/inbox" element={<ProtectedRoute><Inbox /></ProtectedRoute>} />
                  <Route path="/dashboard/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                  <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
                  <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />

                  {/* Public Pages */}
                  <Route path="/how-it-works" element={<HowItWorks />} />
                  <Route path="/success-stories" element={<SuccessStories />} />

                  {/* Fallback Redirect */}
                  <Route path="*" element={<Home />} />
                </Routes>
              </main>

              <Footer />
              <ChatAssistant />
            </div>
          </Router>
        )}
      </AnimatePresence>
    </AuthProvider>
  );
}
