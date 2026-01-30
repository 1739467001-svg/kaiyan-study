/**
 * 支付页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, CreditCard, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { getOrderById, updateOrder, type Order } from '@/lib/store';
import { toast } from 'sonner';

export default function Payment() {
  const { orderId } = useParams<{ orderId: string }>();
  const [, navigate] = useLocation();
  const [order, setOrder] = useState<Order | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay'>('wechat');
  const [isPaying, setIsPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    if (orderId) {
      const data = getOrderById(orderId);
      if (data) {
        if (data.status !== 'pending') {
          navigate('/orders');
          return;
        }
        setOrder(data);
      } else {
        navigate('/orders');
      }
    }
  }, [orderId, navigate]);

  const handlePayment = async () => {
    if (!order) return;

    setIsPaying(true);

    // 模拟支付过程
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 更新订单状态
    updateOrder(order.id, {
      status: 'paid',
      paymentMethod,
      paymentTime: new Date().toISOString(),
    });

    setPaymentSuccess(true);
    toast.success('支付成功');

    // 3秒后跳转到订单详情
    setTimeout(() => {
      navigate(`/orders/${order.id}`);
    }, 2000);
  };

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[#A0AEC0]">加载中...</div>
      </div>
    );
  }

  if (paymentSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-20 h-20 rounded-full bg-[#6B8E7B] flex items-center justify-center mb-6"
        >
          <CheckCircle className="w-10 h-10 text-white" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-bold text-[#2D3748] mb-2"
        >
          支付成功
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-[#718096] mb-8"
        >
          订单号：{order.id}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            variant="outline"
            className="border-[#4A5568] text-[#4A5568]"
            onClick={() => navigate(`/orders/${order.id}`)}
          >
            查看订单详情
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 bg-background">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-40 bg-white border-b border-[#E2DED6] px-4 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold text-[#2D3748]">确认支付</h1>
      </div>

      {/* 订单信息 */}
      <div className="px-4 py-4">
        <Card className="p-4 border-[#E2DED6]">
          <div className="flex gap-3">
            <img
              src={order.itemImage}
              alt={order.itemName}
              className="w-20 h-20 rounded-lg object-cover"
            />
            <div className="flex-1">
              <h3 className="font-medium text-[#2D3748]">{order.itemName}</h3>
              <p className="text-sm text-[#718096] mt-1">
                {order.date} · {order.timeSlot}
              </p>
              <p className="text-sm text-[#718096]">
                {order.participantCount}人
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* 支付金额 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <div className="flex items-center justify-between">
            <span className="text-[#718096]">订单金额</span>
            <span className="text-2xl font-bold text-[#E8B4B8]">¥{order.totalPrice}</span>
          </div>
        </Card>
      </div>

      {/* 支付方式 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <h3 className="font-medium text-[#2D3748] mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#7BA3B8]" />
            选择支付方式
          </h3>
          
          <RadioGroup
            value={paymentMethod}
            onValueChange={(value) => setPaymentMethod(value as 'wechat' | 'alipay')}
            className="space-y-3"
          >
            <div className="flex items-center space-x-3 p-3 rounded-lg border border-[#E2DED6] hover:bg-[#F0EDE8] transition-colors">
              <RadioGroupItem value="wechat" id="wechat" />
              <Label htmlFor="wechat" className="flex items-center gap-3 cursor-pointer flex-1">
                <div className="w-10 h-10 rounded-lg bg-[#07C160] flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-[#2D3748]">微信支付</p>
                  <p className="text-xs text-[#718096]">推荐使用</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-lg border border-[#E2DED6] hover:bg-[#F0EDE8] transition-colors">
              <RadioGroupItem value="alipay" id="alipay" />
              <Label htmlFor="alipay" className="flex items-center gap-3 cursor-pointer flex-1">
                <div className="w-10 h-10 rounded-lg bg-[#1677FF] flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-[#2D3748]">支付宝</p>
                  <p className="text-xs text-[#718096]">安全快捷</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </Card>
      </div>

      {/* 支付须知 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6] bg-[#FDF2F3]">
          <p className="text-sm text-[#718096]">
            支付即表示您已阅读并同意
            <span className="text-[#7BA3B8]">《服务协议》</span>
            和
            <span className="text-[#7BA3B8]">《退款政策》</span>
          </p>
        </Card>
      </div>

      {/* 底部支付按钮 */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-[#E2DED6] px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[#718096]">应付金额</span>
          <span className="text-2xl font-bold text-[#E8B4B8]">¥{order.totalPrice}</span>
        </div>
        <Button 
          className="w-full bg-[#4A5568] hover:bg-[#2D3748]"
          onClick={handlePayment}
          disabled={isPaying}
        >
          {isPaying ? (
            <span className="flex items-center gap-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              />
              支付中...
            </span>
          ) : (
            `确认支付 ¥${order.totalPrice}`
          )}
        </Button>
      </div>
    </div>
  );
}
