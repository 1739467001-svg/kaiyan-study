/**
 * 管理后台仪表盘
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ClipboardList, BookOpen, MapPin, TrendingUp, 
  Users, DollarSign, Calendar, ArrowUpRight
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getStatistics, getOrders, type Order } from '@/lib/store';
import AdminLayout from './AdminLayout';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: string;
  color: string;
  delay?: number;
}

function StatCard({ title, value, icon: Icon, trend, color, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="p-4 border-[#E2DED6] bg-white hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-[#718096]">{title}</p>
            <p className="text-2xl font-bold text-[#2D3748] mt-1">{value}</p>
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                <ArrowUpRight className="w-4 h-4 text-[#6B8E7B]" />
                <span className="text-sm text-[#6B8E7B]">{trend}</span>
              </div>
            )}
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

const statusLabels: Record<Order['status'], string> = {
  pending: '待付款',
  paid: '已付款',
  confirmed: '已确认',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款',
};

export default function Dashboard() {
  const [stats, setStats] = useState<ReturnType<typeof getStatistics> | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    setStats(getStatistics());
    setRecentOrders(getOrders().slice(0, 5));
  }, []);

  if (!stats) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-[#A0AEC0]">加载中...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 欢迎信息 */}
        <div>
          <h1 className="text-2xl font-bold text-[#2D3748]">数据概览</h1>
          <p className="text-[#718096] mt-1">欢迎回来，管理员</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="总订单数"
            value={stats.totalOrders}
            icon={ClipboardList}
            trend="+12%"
            color="bg-[#7BA3B8]"
            delay={0}
          />
          <StatCard
            title="总收入"
            value={`¥${stats.totalRevenue.toLocaleString()}`}
            icon={DollarSign}
            trend="+8%"
            color="bg-[#6B8E7B]"
            delay={0.1}
          />
          <StatCard
            title="研学活动"
            value={stats.totalActivities}
            icon={BookOpen}
            color="bg-[#C9A962]"
            delay={0.2}
          />
          <StatCard
            title="场地数量"
            value={stats.totalVenues}
            icon={MapPin}
            color="bg-[#E8B4B8]"
            delay={0.3}
          />
        </div>

        {/* 订单状态分布 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6 border-[#E2DED6] bg-white">
            <h2 className="text-lg font-semibold text-[#2D3748] mb-4">订单状态分布</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-[#C9A962]/10 rounded-lg">
                <p className="text-2xl font-bold text-[#C9A962]">{stats.ordersByStatus.pending}</p>
                <p className="text-sm text-[#718096] mt-1">待付款</p>
              </div>
              <div className="text-center p-4 bg-[#7BA3B8]/10 rounded-lg">
                <p className="text-2xl font-bold text-[#7BA3B8]">{stats.ordersByStatus.paid}</p>
                <p className="text-sm text-[#718096] mt-1">已付款</p>
              </div>
              <div className="text-center p-4 bg-[#6B8E7B]/10 rounded-lg">
                <p className="text-2xl font-bold text-[#6B8E7B]">{stats.ordersByStatus.completed}</p>
                <p className="text-sm text-[#718096] mt-1">已完成</p>
              </div>
              <div className="text-center p-4 bg-[#E53E3E]/10 rounded-lg">
                <p className="text-2xl font-bold text-[#E53E3E]">{stats.ordersByStatus.cancelled}</p>
                <p className="text-sm text-[#718096] mt-1">已取消</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* 最近订单 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-[#E2DED6] bg-white overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-[#E2DED6]">
              <h2 className="text-lg font-semibold text-[#2D3748]">最近订单</h2>
              <Link href="/admin/orders">
                <Button variant="ghost" size="sm" className="text-[#7BA3B8]">
                  查看全部
                </Button>
              </Link>
            </div>
            <div className="divide-y divide-[#E2DED6]">
              {recentOrders.map((order) => (
                <Link key={order.id} href={`/admin/orders/${order.id}`}>
                  <div className="flex items-center gap-4 p-4 hover:bg-[#F0EDE8] transition-colors">
                    <img
                      src={order.itemImage}
                      alt={order.itemName}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#2D3748] truncate">{order.itemName}</p>
                      <p className="text-sm text-[#718096]">{order.id}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-[#E8B4B8]">¥{order.totalPrice}</p>
                      <p className="text-xs text-[#718096]">{statusLabels[order.status]}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* 快捷操作 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-6 border-[#E2DED6] bg-white">
            <h2 className="text-lg font-semibold text-[#2D3748] mb-4">快捷操作</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/admin/activities/new">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2 border-[#E2DED6] hover:bg-[#F0EDE8]">
                  <BookOpen className="w-6 h-6 text-[#7BA3B8]" />
                  <span className="text-[#4A5568]">新增活动</span>
                </Button>
              </Link>
              <Link href="/admin/venues/new">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2 border-[#E2DED6] hover:bg-[#F0EDE8]">
                  <MapPin className="w-6 h-6 text-[#7BA3B8]" />
                  <span className="text-[#4A5568]">新增场地</span>
                </Button>
              </Link>
              <Link href="/admin/orders">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2 border-[#E2DED6] hover:bg-[#F0EDE8]">
                  <ClipboardList className="w-6 h-6 text-[#7BA3B8]" />
                  <span className="text-[#4A5568]">订单管理</span>
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2 border-[#E2DED6] hover:bg-[#F0EDE8]">
                  <Users className="w-6 h-6 text-[#7BA3B8]" />
                  <span className="text-[#4A5568]">访问前台</span>
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
