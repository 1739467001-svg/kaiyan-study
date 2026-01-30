/**
 * 管理后台布局组件
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useLocation, Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, ClipboardList, BookOpen, MapPin, 
  LogOut, Menu, X, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isAdminLoggedIn, adminLogout } from '@/lib/store';
import { toast } from 'sonner';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { path: '/admin/dashboard', label: '数据概览', icon: LayoutDashboard },
  { path: '/admin/orders', label: '订单管理', icon: ClipboardList },
  { path: '/admin/activities', label: '研学活动', icon: BookOpen },
  { path: '/admin/venues', label: '场地管理', icon: MapPin },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location, navigate] = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      navigate('/admin');
    }
  }, [navigate]);

  const handleLogout = () => {
    adminLogout();
    toast.success('已退出登录');
    navigate('/admin');
  };

  const currentPage = menuItems.find(item => location.startsWith(item.path));

  return (
    <div className="min-h-screen bg-[#F0EDE8]">
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-[#E2DED6] z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <Link href="/admin/dashboard">
            <h1 className="text-lg font-bold text-[#2D3748]" style={{ fontFamily: 'Noto Serif SC, serif' }}>
              偃·水渠
            </h1>
          </Link>
          <span className="text-sm text-[#718096] hidden sm:inline">管理后台</span>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-[#718096]">
              返回前台
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="text-[#E53E3E]"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-1" />
            退出
          </Button>
        </div>
      </header>

      {/* 侧边栏 - 桌面端 */}
      <aside className="hidden md:block fixed left-0 top-14 bottom-0 w-56 bg-white border-r border-[#E2DED6] overflow-y-auto">
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.startsWith(item.path);
            return (
              <Link key={item.path} href={item.path}>
                <motion.div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-[#4A5568] text-white' 
                      : 'text-[#718096] hover:bg-[#F0EDE8]'
                  }`}
                  whileTap={{ scale: 0.98 }}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* 侧边栏 - 移动端 */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 md:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-white z-50 md:hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-[#E2DED6]">
                <h1 className="text-lg font-bold text-[#2D3748]" style={{ fontFamily: 'Noto Serif SC, serif' }}>
                  偃·水渠
                </h1>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <nav className="p-4 space-y-1">
                {menuItems.map((item) => {
                  const isActive = location.startsWith(item.path);
                  return (
                    <Link key={item.path} href={item.path}>
                      <motion.div
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                          isActive 
                            ? 'bg-[#4A5568] text-white' 
                            : 'text-[#718096] hover:bg-[#F0EDE8]'
                        }`}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setIsSidebarOpen(false)}
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                      </motion.div>
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 主内容区 */}
      <main className="pt-14 md:pl-56 min-h-screen">
        {/* 面包屑 */}
        <div className="bg-white border-b border-[#E2DED6] px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <Link href="/admin/dashboard">
              <span className="text-[#7BA3B8] hover:text-[#4A5568]">管理后台</span>
            </Link>
            {currentPage && (
              <>
                <ChevronRight className="w-4 h-4 text-[#A0AEC0]" />
                <span className="text-[#2D3748] font-medium">{currentPage.label}</span>
              </>
            )}
          </div>
        </div>

        {/* 页面内容 */}
        <div className="p-4">
          {children}
        </div>
      </main>
    </div>
  );
}
