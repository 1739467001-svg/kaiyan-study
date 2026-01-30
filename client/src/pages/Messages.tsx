/**
 * 消息通知页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowLeft, Bell, Package, Megaphone, Settings, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getMessages, markAsRead, markAllAsRead, type Message } from '@/lib/store';
import { toast } from 'sonner';

const typeConfig: Record<Message['type'], { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  system: { icon: Settings, color: 'bg-[#718096]', label: '系统通知' },
  order: { icon: Package, color: 'bg-[#7BA3B8]', label: '订单消息' },
  activity: { icon: Bell, color: 'bg-[#6B8E7B]', label: '活动提醒' },
  promotion: { icon: Megaphone, color: 'bg-[#C9A962]', label: '优惠活动' },
};

export default function Messages() {
  const [, navigate] = useLocation();
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = () => {
    setMessages(getMessages());
  };

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
    loadMessages();
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
    loadMessages();
    toast.success('已全部标记为已读');
  };

  const unreadCount = messages.filter(m => !m.read).length;

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-40 bg-white border-b border-[#E2DED6] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/profile')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-[#2D3748]">消息通知</h1>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-[#7BA3B8]"
            onClick={handleMarkAllAsRead}
          >
            <CheckCheck className="w-4 h-4 mr-1" />
            全部已读
          </Button>
        )}
      </div>

      {/* 消息列表 */}
      <div className="px-4 py-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-[#E2DED6] mx-auto mb-4" />
            <p className="text-[#A0AEC0]">暂无消息</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const config = typeConfig[message.type];
            const Icon = config.icon;
            
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className={`p-4 border-[#E2DED6] cursor-pointer transition-colors ${
                    message.read ? 'bg-white' : 'bg-[#7BA3B8]/5'
                  }`}
                  onClick={() => handleMarkAsRead(message.id)}
                >
                  <div className="flex gap-3">
                    <div className={`w-10 h-10 rounded-full ${config.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h3 className={`font-medium ${message.read ? 'text-[#718096]' : 'text-[#2D3748]'}`}>
                            {message.title}
                          </h3>
                          {!message.read && (
                            <div className="w-2 h-2 rounded-full bg-[#E53E3E]" />
                          )}
                        </div>
                        <Badge variant="outline" className="text-xs border-[#E2DED6] text-[#A0AEC0] flex-shrink-0">
                          {config.label}
                        </Badge>
                      </div>
                      <p className={`text-sm mt-1 line-clamp-2 ${message.read ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        {message.content}
                      </p>
                      <p className="text-xs text-[#A0AEC0] mt-2">
                        {new Date(message.createdAt).toLocaleString('zh-CN')}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
