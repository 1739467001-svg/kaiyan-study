/**
 * 底部导航栏组件
 * 设计风格：江南水乡诗意 - 廊桥式导航
 */

import { Home, BookOpen, MapPin, ClipboardList, User } from 'lucide-react';
import { useLocation, Link } from 'wouter';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { path: '/', label: '首页', icon: Home },
  { path: '/activities', label: '研学', icon: BookOpen },
  { path: '/venues', label: '场地', icon: MapPin },
  { path: '/orders', label: '订单', icon: ClipboardList },
  { path: '/profile', label: '我的', icon: User },
];

export default function BottomNav() {
  const [location] = useLocation();

  // 管理后台不显示底部导航
  if (location.startsWith('/admin')) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-border safe-bottom">
      {/* 水波纹装饰线 */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#7BA3B8]/30 to-transparent" />
      
      <div className="max-w-lg mx-auto px-2">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = location === item.path || 
              (item.path !== '/' && location.startsWith(item.path));
            const Icon = item.icon;

            return (
              <Link key={item.path} href={item.path}>
                <motion.div
                  className={cn(
                    'flex flex-col items-center justify-center w-16 h-14 rounded-xl transition-colors relative',
                    isActive 
                      ? 'text-[#4A5568]' 
                      : 'text-[#A0AEC0] hover:text-[#718096]'
                  )}
                  whileTap={{ scale: 0.95 }}
                >
                  {/* 激活状态背景 */}
                  {isActive && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute inset-1 bg-[#7BA3B8]/10 rounded-xl"
                      initial={false}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                  
                  <Icon className={cn(
                    'w-5 h-5 relative z-10 transition-transform',
                    isActive && 'transform -translate-y-0.5'
                  )} />
                  
                  <span className={cn(
                    'text-xs mt-1 relative z-10 font-medium',
                    isActive ? 'text-[#4A5568]' : 'text-[#A0AEC0]'
                  )}>
                    {item.label}
                  </span>
                  
                  {/* 激活指示点 */}
                  {isActive && (
                    <motion.div
                      className="absolute -bottom-0.5 w-1 h-1 bg-[#7BA3B8] rounded-full"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1 }}
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
