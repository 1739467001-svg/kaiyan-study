/**
 * 订单详情页
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Calendar, Clock, MapPin, Users, Phone, 
  CheckCircle, AlertCircle, XCircle, Copy, QrCode
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getOrderById, updateOrder, getActivityById, getVenueById, type Order } from '@/lib/store';
import { toast } from 'sonner';

const statusConfig: Record<Order['status'], { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  pending: { label: '待付款', color: 'text-[#C9A962]', icon: AlertCircle },
  paid: { label: '待参与', color: 'text-[#7BA3B8]', icon: Clock },
  confirmed: { label: '已确认', color: 'text-[#6B8E7B]', icon: CheckCircle },
  in_progress: { label: '进行中', color: 'text-[#ED8936]', icon: CheckCircle },
  completed: { label: '已完成', color: 'text-[#A0AEC0]', icon: CheckCircle },
  cancelled: { label: '已取消', color: 'text-[#E53E3E]', icon: XCircle },
  refunded: { label: '已退款', color: 'text-[#718096]', icon: XCircle },
};

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const orderId = id;
  const [, navigate] = useLocation();
  const [order, setOrder] = useState<Order | null>(null);
  const [itemLocation, setItemLocation] = useState('');

  useEffect(() => {
    if (orderId) {
      const data = getOrderById(orderId);
      if (data) {
        setOrder(data);
        // 获取地点信息
        if (data.type === 'activity') {
          const activity = getActivityById(data.itemId);
          if (activity) setItemLocation(activity.location);
        } else {
          const venue = getVenueById(data.itemId);
          if (venue) setItemLocation(venue.address);
        }
      } else {
        navigate('/orders');
      }
    }
  }, [orderId, navigate]);

  const handleCancelOrder = () => {
    if (!order) return;
    updateOrder(order.id, { status: 'cancelled' });
    setOrder({ ...order, status: 'cancelled' });
    toast.success('订单已取消');
  };

  const handleCopyOrderId = () => {
    if (order) {
      navigator.clipboard.writeText(order.id);
      toast.success('订单号已复制');
    }
  };

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[#A0AEC0]">加载中...</div>
      </div>
    );
  }

  const StatusIcon = statusConfig[order.status].icon;

  return (
    <div className="min-h-screen pb-24 bg-background">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-40 bg-white border-b border-[#E2DED6] px-4 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/orders')}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold text-[#2D3748]">订单详情</h1>
      </div>

      {/* 订单状态 */}
      <div className="px-4 py-6 bg-white border-b border-[#E2DED6]">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            order.status === 'paid' || order.status === 'confirmed' ? 'bg-[#7BA3B8]/10' :
            order.status === 'completed' ? 'bg-[#6B8E7B]/10' :
            order.status === 'pending' ? 'bg-[#C9A962]/10' :
            'bg-[#E53E3E]/10'
          }`}>
            <StatusIcon className={`w-6 h-6 ${statusConfig[order.status].color}`} />
          </div>
          <div>
            <h2 className={`text-xl font-bold ${statusConfig[order.status].color}`}>
              {statusConfig[order.status].label}
            </h2>
            {order.status === 'paid' && (
              <p className="text-sm text-[#718096] mt-1">请按时参加活动</p>
            )}
            {order.status === 'pending' && (
              <p className="text-sm text-[#718096] mt-1">请在30分钟内完成支付</p>
            )}
          </div>
        </div>
      </div>

      {/* 项目信息 */}
      <div className="px-4 py-4">
        <Card className="p-4 border-[#E2DED6]">
          <Link href={order.type === 'activity' ? `/activities/${order.itemId}` : `/venues/${order.itemId}`}>
            <div className="flex gap-3">
              <img
                src={order.itemImage}
                alt={order.itemName}
                className="w-24 h-24 rounded-lg object-cover"
              />
              <div className="flex-1">
                <Badge variant="outline" className="mb-2 border-[#E2DED6] text-[#718096]">
                  {order.type === 'activity' ? '研学活动' : '场地预约'}
                </Badge>
                <h3 className="font-medium text-[#2D3748]">{order.itemName}</h3>
              </div>
            </div>
          </Link>
        </Card>
      </div>

      {/* 预约信息 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <h3 className="font-medium text-[#2D3748] mb-4">预约信息</h3>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[#7BA3B8]" />
              <div>
                <p className="text-sm text-[#718096]">日期</p>
                <p className="text-[#2D3748]">{order.date}</p>
              </div>
            </div>
            
            {order.timeSlot && (
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#7BA3B8]" />
                <div>
                  <p className="text-sm text-[#718096]">时段</p>
                  <p className="text-[#2D3748]">{order.timeSlot}</p>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#7BA3B8]" />
              <div>
                <p className="text-sm text-[#718096]">地点</p>
                <p className="text-[#2D3748]">{itemLocation}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#7BA3B8]" />
              <div>
                <p className="text-sm text-[#718096]">人数</p>
                <p className="text-[#2D3748]">{order.participantCount}人</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 参与者信息 */}
      {order.participants && order.participants.length > 0 && (
        <div className="px-4 py-2">
          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-4">参与者信息</h3>
            <div className="space-y-3">
              {order.participants.map((p, index) => (
                <div key={index} className="p-3 bg-[#F0EDE8] rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#2D3748]">{p.name}</span>
                    {p.age > 0 && <span className="text-sm text-[#718096]">{p.age}岁</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-sm text-[#718096]">
                    <Phone className="w-4 h-4" />
                    <span>{p.phone}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 订单信息 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <h3 className="font-medium text-[#2D3748] mb-4">订单信息</h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#718096]">订单编号</span>
              <div className="flex items-center gap-2">
                <span className="text-[#2D3748]">{order.id}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={handleCopyOrderId}
                >
                  <Copy className="w-4 h-4 text-[#7BA3B8]" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-[#718096]">创建时间</span>
              <span className="text-[#2D3748]">
                {new Date(order.createdAt).toLocaleString('zh-CN')}
              </span>
            </div>
            
            {order.paymentTime && (
              <div className="flex items-center justify-between">
                <span className="text-[#718096]">支付时间</span>
                <span className="text-[#2D3748]">
                  {new Date(order.paymentTime).toLocaleString('zh-CN')}
                </span>
              </div>
            )}
            
            {order.paymentMethod && (
              <div className="flex items-center justify-between">
                <span className="text-[#718096]">支付方式</span>
                <span className="text-[#2D3748]">
                  {order.paymentMethod === 'wechat' ? '微信支付' : '支付宝'}
                </span>
              </div>
            )}
          </div>

          <Separator className="my-4" />

          <div className="flex items-center justify-between">
            <span className="text-[#718096]">订单金额</span>
            <span className="text-xl font-bold text-[#E8B4B8]">¥{order.totalPrice}</span>
          </div>
        </Card>
      </div>

      {/* 电子凭证 */}
      {(order.status === 'paid' || order.status === 'confirmed') && (
        <div className="px-4 py-2">
          <Card className="p-4 border-[#E2DED6] bg-gradient-to-br from-[#7BA3B8]/5 to-[#E8B4B8]/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-[#2D3748]">电子凭证</h3>
                <p className="text-sm text-[#718096] mt-1">活动当天请出示此凭证</p>
              </div>
              <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <QrCode className="w-10 h-10 text-[#4A5568]" />
              </div>
            </div>
            <div className="mt-4 p-3 bg-white rounded-lg text-center">
              <p className="text-2xl font-mono font-bold text-[#2D3748] tracking-wider">
                {order.id.slice(-6).toUpperCase()}
              </p>
              <p className="text-xs text-[#718096] mt-1">核验码</p>
            </div>
          </Card>
        </div>
      )}

      {/* 备注 */}
      {order.notes && (
        <div className="px-4 py-2">
          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-2">备注</h3>
            <p className="text-sm text-[#718096]">{order.notes}</p>
          </Card>
        </div>
      )}

      {/* 底部操作栏 */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-[#E2DED6] px-4 py-3 flex gap-3">
        {order.status === 'pending' && (
          <>
            <Button
              variant="outline"
              className="flex-1 border-[#E2DED6] text-[#718096]"
              onClick={handleCancelOrder}
            >
              取消订单
            </Button>
            <Link href={`/payment/${order.id}`} className="flex-1">
              <Button className="w-full bg-[#4A5568] hover:bg-[#2D3748]">
                去支付 ¥{order.totalPrice}
              </Button>
            </Link>
          </>
        )}
        {(order.status === 'paid' || order.status === 'confirmed') && (
          <>
            <Button
              variant="outline"
              className="flex-1 border-[#E2DED6] text-[#718096]"
            >
              联系客服
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-[#E2DED6] text-[#718096]"
            >
              申请退款
            </Button>
          </>
        )}
        {order.status === 'completed' && (
          <Link href={order.type === 'activity' ? `/activities/${order.itemId}` : `/venues/${order.itemId}`} className="flex-1">
            <Button className="w-full bg-[#4A5568] hover:bg-[#2D3748]">
              再次预订
            </Button>
          </Link>
        )}
        {(order.status === 'cancelled' || order.status === 'refunded') && (
          <Link href={order.type === 'activity' ? `/activities/${order.itemId}` : `/venues/${order.itemId}`} className="flex-1">
            <Button className="w-full bg-[#4A5568] hover:bg-[#2D3748]">
              重新预订
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
