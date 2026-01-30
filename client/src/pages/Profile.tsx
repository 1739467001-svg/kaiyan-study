/**
 * 个人中心页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ChevronRight, Heart, Gift, Ticket, Bell, Settings, 
  HelpCircle, FileText, LogOut, Crown, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getUser, getUnreadCount, type User } from '@/lib/store';
import { toast } from 'sonner';

const menuItems = [
  { icon: Heart, label: '我的收藏', path: '/favorites', color: 'text-[#E8B4B8]' },
  { icon: Gift, label: '我的优惠券', path: '/coupons', color: 'text-[#C9A962]' },
  { icon: Bell, label: '消息通知', path: '/messages', color: 'text-[#7BA3B8]', badge: true },
  { icon: FileText, label: '服务协议', path: '/terms', color: 'text-[#718096]' },
  { icon: HelpCircle, label: '帮助中心', path: '/help', color: 'text-[#718096]' },
  { icon: Settings, label: '设置', path: '/settings', color: 'text-[#718096]' },
];

const memberLevelConfig: Record<string, { color: string; bg: string; icon: string }> = {
  '普通会员': { color: 'text-[#718096]', bg: 'bg-[#F0EDE8]', icon: '🌱' },
  '银卡会员': { color: 'text-[#A0AEC0]', bg: 'bg-gradient-to-r from-[#E2E8F0] to-[#CBD5E0]', icon: '🌿' },
  '金卡会员': { color: 'text-[#C9A962]', bg: 'bg-gradient-to-r from-[#F6E05E] to-[#D69E2E]', icon: '🏆' },
};

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setUser(getUser());
    setUnreadCount(getUnreadCount());
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[#A0AEC0]">加载中...</div>
      </div>
    );
  }

  const levelConfig = memberLevelConfig[user.memberLevel] || memberLevelConfig['普通会员'];

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* 头部背景 */}
      <div className="relative h-48 bg-gradient-to-br from-[#4A5568] to-[#2D3748] overflow-hidden">
        {/* 装饰图案 */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">
            <pattern id="waves" patternUnits="userSpaceOnUse" width="100" height="50">
              <path d="M0 25 Q25 0 50 25 T100 25" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#waves)"/>
          </svg>
        </div>

        {/* 管理后台入口 */}
        <Link href="/admin">
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/10"
          >
            <Settings className="w-4 h-4 mr-1" />
            管理后台
          </Button>
        </Link>
      </div>

      {/* 用户信息卡片 */}
      <div className="px-4 -mt-20 relative z-10">
        <Card className="p-4 border-[#E2DED6] shadow-lg">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 border-2 border-white shadow-md">
              <AvatarImage src={user.avatar} />
              <AvatarFallback className="bg-[#7BA3B8] text-white text-xl">
                {user.name[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#2D3748]">{user.name}</h2>
                <Badge className={`${levelConfig.bg} ${levelConfig.color} text-xs`}>
                  {levelConfig.icon} {user.memberLevel}
                </Badge>
              </div>
              <p className="text-sm text-[#718096] mt-1">{user.phone}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#A0AEC0]" />
          </div>

          {/* 会员权益 */}
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-[#E2DED6]">
            <div className="text-center">
              <p className="text-xl font-bold text-[#2D3748]">{user.points}</p>
              <p className="text-xs text-[#718096] mt-1">积分</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-[#2D3748]">{user.coupons}</p>
              <p className="text-xs text-[#718096] mt-1">优惠券</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-[#2D3748]">{user.activityCount}</p>
              <p className="text-xs text-[#718096] mt-1">参与活动</p>
            </div>
          </div>
        </Card>
      </div>

      {/* 会员权益卡片 */}
      <div className="px-4 py-4">
        <Card className="p-4 border-[#E2DED6] bg-gradient-to-r from-[#4A5568] to-[#2D3748] text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Crown className="w-8 h-8 text-[#C9A962]" />
              <div>
                <h3 className="font-medium">会员权益</h3>
                <p className="text-sm text-white/70">专享9折优惠 · 优先报名</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white">
              查看权益
            </Button>
          </div>
        </Card>
      </div>

      {/* 我的订单快捷入口 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-[#2D3748]">我的订单</h3>
            <Link href="/orders">
              <Button variant="ghost" size="sm" className="text-[#7BA3B8] -mr-2">
                全部订单 <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <Link href="/orders?tab=pending">
              <motion.div 
                className="text-center"
                whileTap={{ scale: 0.95 }}
              >
                <div className="w-10 h-10 mx-auto rounded-full bg-[#C9A962]/10 flex items-center justify-center">
                  <Ticket className="w-5 h-5 text-[#C9A962]" />
                </div>
                <p className="text-xs text-[#718096] mt-2">待付款</p>
              </motion.div>
            </Link>
            <Link href="/orders?tab=upcoming">
              <motion.div 
                className="text-center"
                whileTap={{ scale: 0.95 }}
              >
                <div className="w-10 h-10 mx-auto rounded-full bg-[#7BA3B8]/10 flex items-center justify-center">
                  <Star className="w-5 h-5 text-[#7BA3B8]" />
                </div>
                <p className="text-xs text-[#718096] mt-2">待参与</p>
              </motion.div>
            </Link>
            <Link href="/orders?tab=completed">
              <motion.div 
                className="text-center"
                whileTap={{ scale: 0.95 }}
              >
                <div className="w-10 h-10 mx-auto rounded-full bg-[#6B8E7B]/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-[#6B8E7B]" />
                </div>
                <p className="text-xs text-[#718096] mt-2">已完成</p>
              </motion.div>
            </Link>
            <Link href="/orders?tab=cancelled">
              <motion.div 
                className="text-center"
                whileTap={{ scale: 0.95 }}
              >
                <div className="w-10 h-10 mx-auto rounded-full bg-[#E53E3E]/10 flex items-center justify-center">
                  <LogOut className="w-5 h-5 text-[#E53E3E]" />
                </div>
                <p className="text-xs text-[#718096] mt-2">已取消</p>
              </motion.div>
            </Link>
          </div>
        </Card>
      </div>

      {/* 功能菜单 */}
      <div className="px-4 py-2">
        <Card className="border-[#E2DED6] overflow-hidden">
          {menuItems.map((item, index) => (
            <Link key={item.path} href={item.path}>
              <motion.div
                className="flex items-center justify-between px-4 py-3 hover:bg-[#F0EDE8] transition-colors"
                whileTap={{ scale: 0.99 }}
                onClick={(e) => {
                  // 暂未实现的功能
                  if (!['/messages', '/favorites'].includes(item.path)) {
                    e.preventDefault();
                    toast.info('功能开发中，敬请期待');
                  }
                }}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                  <span className="text-[#2D3748]">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.badge && unreadCount > 0 && (
                    <Badge className="bg-[#E53E3E] text-white text-xs px-1.5 min-w-[20px] h-5">
                      {unreadCount}
                    </Badge>
                  )}
                  <ChevronRight className="w-5 h-5 text-[#A0AEC0]" />
                </div>
              </motion.div>
              {index < menuItems.length - 1 && (
                <div className="h-px bg-[#E2DED6] ml-12" />
              )}
            </Link>
          ))}
        </Card>
      </div>

      {/* 版本信息 */}
      <div className="text-center py-6">
        <p className="text-xs text-[#A0AEC0]">偃·水渠 v1.0.0</p>
      </div>
    </div>
  );
}
