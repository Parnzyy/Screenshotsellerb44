import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, Briefcase, Settings, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { Toaster } from 'sonner';

export default function Layout({ children }) {
  const location = useLocation();
  
  const navItems = [
    { name: 'Home', icon: Home, page: 'Home' },
    { name: 'Portfolio', icon: Briefcase, page: 'Portfolio' },
    { name: 'Referral', icon: Users, page: 'Referral' },
    { name: 'Settings', icon: Settings, page: 'Settings' },
  ];

  const getPageFromPath = (path) => {
    const pageName = path.split('/').pop() || 'Home';
    return pageName.charAt(0).toUpperCase() + pageName.slice(1);
  };

  const currentPage = getPageFromPath(location.pathname);

  return (
    <div className="min-h-screen bg-black">
      <Toaster 
        position="top-center" 
        theme="dark"
        toastOptions={{
          style: {
            background: '#1a1a2e',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'white'
          }
        }}
      />
      
      {/* Main Content */}
      <main className="pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/95 to-transparent pt-6 pb-2 px-4 z-40">
        <div className="bg-[#1a1a2e]/90 backdrop-blur-xl rounded-2xl border border-white/5 p-2 flex items-center justify-around max-w-md mx-auto">
          {navItems.map((item) => {
            const isActive = currentPage.toLowerCase() === item.page.toLowerCase();
            const Icon = item.icon;
            
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className="relative flex-1"
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className={`flex flex-col items-center py-2 px-4 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-gradient-to-r from-[#39FF14]/20 to-green-500/20' 
                      : 'hover:bg-white/5'
                  }`}
                >
                  <Icon 
                    className={`w-6 h-6 mb-1 transition-colors ${
                      isActive ? 'text-[#39FF14]' : 'text-gray-500'
                    }`} 
                  />
                  <span 
                    className={`text-xs font-medium transition-colors ${
                      isActive ? 'text-[#39FF14]' : 'text-gray-500'
                    }`}
                  >
                    {item.name}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#39FF14]"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}