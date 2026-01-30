/**
 * 订单列表页
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getOrders, updateOrder, type Order } from '@/lib/store';
import { toast } from 'sonner';

const statusConfig: Record<Order['status'], { label: string; color: string }> = {
  pending: { label: '待付款', color: 'bg-[#C9A962] text-white' },
  paid: { label: '待参与', color: 'bg-[#7BA3B8] text-white' },
  confirmed: { label: '已确认', color: 'bg-[#6B8E7B] text-white' },
  in_progress: { label: '进行中', color: 'bg-[#ED8936] text-white' },
  completed: { label: '已完成', color: 'bg-[#A0AEC0] text-white' },
  cancelled: { label: '已取消', color: 'bg-[#E53E3E] text-white' },
  refunded: { label: '已退款', color: 'bg-[#718096] text-white' },
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = () => {
    const data = getOrders();
    setOrders(data);
  };

  const filterOrders = (status: string) => {
    if (status === 'all') return orders;
    if (status === 'pending') return orders.filter(o => o.status === 'pending');
    if (status === 'upcoming') return orders.filter(o => o.status === 'paid' || o.status === 'confirmed');
    if (status === 'completed') return orders.filter(o => o.status === 'completed');
    if (status === 'cancelled') return orders.filter(o => o.status === 'cancelled' || o.status === 'refunded');
    return orders;
  };

  const handleCancelOrder = (orderId: string) => {
    updateOrder(orderId, { status: 'cancelled' });
    loadOrders();
    toast.success('订单已取消');
  };

  const renderOrderCard = (order: Order, index: number) => (
    <motion.div
      key={order.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="overflow-hidden border-[#E2DED6] bg-white">
        {/* 订单头部 */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#F0EDE8]">
          <span className="text-sm text-[#718096]">{order.id}</span>
          <Badge className={statusConfig[order.status].color}>
            {statusConfig[order.status].label}
          </Badge>
        </div>

        {/* 订单内容 */}
        <Link href={`/orders/${order.id}`}>
          <div className="p-4">
            <div className="flex gap-3">
              <img
                src={order.itemImage}
                alt={order.itemName}
                className="w-20 h-20 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="font-medium text-[#2D3748] line-clamp-2">{order.itemName}</h3>
                <div className="flex items-center gap-2 mt-2 text-sm text-[#718096]">
                  <Calendar className="w-4 h-4" />
                  <span>{order.date}</span>
                  {order.timeSlot && (
                    <>
                      <span>·</span>
                      <span>{order.timeSlot}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1 text-sm text-[#718096]">
                  <Users className="w-4 h-4" />
                  <span>{order.participantCount}人</span>
                </div>
              </div>
            </div>

            {/* 价格 */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#E2DED6]">
              <span className="text-sm text-[#718096]">合计</span>
              <span className="text-lg font-bold text-[#E8B4B8]">¥{order.totalPrice}</span>
            </div>
          </div>
        </Link>

        {/* 操作按钮 */}
        <div className="flex gap-2 px-4 pb-4">
          {order.status === 'pending' && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-[#E2DED6] text-[#718096]"
                onClick={() => handleCancelOrder(order.id)}
              >
                取消订单
              </Button>
              <Link href={`/payment/${order.id}`} className="flex-1">
                <Button size="sm" className="w-full bg-[#4A5568] hover:bg-[#2D3748]">
                  去支付
                </Button>
              </Link>
            </>
          )}
          {(order.status === 'paid' || order.status === 'confirmed') && (
            <Link href={`/orders/${order.id}`} className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full border-[#4A5568] text-[#4A5568]"
              >
                查看详情
              </Button>
            </Link>
          )}
          {order.status === 'completed' && (
            <Link href={`/orders/${order.id}`} className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full border-[#E2DED6] text-[#718096]"
              >
                查看详情
              </Button>
            </Link>
          )}
          {(order.status === 'cancelled' || order.status === 'refunded') && (
            <Link href={order.type === 'activity' ? `/activities/${order.itemId}` : `/venues/${order.itemId}`} className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full border-[#E2DED6] text-[#718096]"
              >
                重新预订
              </Button>
            </Link>
          )}
        </div>
      </Card>
    </motion.div>
  );

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* 标题 */}
      <div className="sticky top-0 z-40 bg-white border-b border-[#E2DED6] px-4 py-4">
        <h1 className="text-xl font-bold text-[#2D3748]">我的订单</h1>
      </div>

      {/* 标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="px-4 py-4">
        <TabsList className="w-full bg-[#F0EDE8]">
          <TabsTrigger value="all" className="flex-1 data-[state=active]:bg-white">全部</TabsTrigger>
          <TabsTrigger value="pending" className="flex-1 data-[state=active]:bg-white">待付款</TabsTrigger>
          <TabsTrigger value="upcoming" className="flex-1 data-[state=active]:bg-white">待参与</TabsTrigger>
          <TabsTrigger value="completed" className="flex-1 data-[state=active]:bg-white">已完成</TabsTrigger>
          <TabsTrigger value="cancelled" className="flex-1 data-[state=active]:bg-white">已取消</TabsTrigger>
        </TabsList>

        {['all', 'pending', 'upcoming', 'completed', 'cancelled'].map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-4 space-y-4">
            {filterOrders(tab).length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[#A0AEC0]">暂无订单</p>
                <Link href="/activities">
                  <Button variant="link" className="text-[#7BA3B8] mt-2">
                    去看看研学活动
                  </Button>
                </Link>
              </div>
            ) : (
              filterOrders(tab).map((order, index) => renderOrderCard(order, index))
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
