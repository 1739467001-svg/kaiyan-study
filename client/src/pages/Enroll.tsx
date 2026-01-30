/**
 * 报名/预约页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Calendar, Clock, Users, Plus, Minus, Trash2, User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  getActivityById, getVenueById, createOrder, getUser,
  type Activity, type Venue, type Participant 
} from '@/lib/store';
import { toast } from 'sonner';

const timeSlots = [
  '09:00-12:00',
  '14:00-17:00',
  '09:00-17:00',
  '全天'
];

interface ParticipantForm extends Participant {
  id: string;
}

export default function Enroll() {
  const { type, id } = useParams<{ type: 'activity' | 'venue'; id: string }>();
  const [, navigate] = useLocation();
  
  const [item, setItem] = useState<Activity | Venue | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [participants, setParticipants] = useState<ParticipantForm[]>([
    { id: '1', name: '', age: 0, idCard: '', phone: '', emergencyContact: '', emergencyPhone: '' }
  ]);
  const [participantCount, setParticipantCount] = useState(1);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isActivity = type === 'activity';

  useEffect(() => {
    if (id) {
      if (isActivity) {
        const data = getActivityById(id);
        if (data) setItem(data);
        else navigate('/activities');
      } else {
        const data = getVenueById(id);
        if (data) setItem(data);
        else navigate('/venues');
      }
    }
  }, [id, type, isActivity, navigate]);

  // 生成可选日期（未来30天）
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${date.getMonth() + 1}月${date.getDate()}日 ${weekdays[date.getDay()]}`;
  };

  const addParticipant = () => {
    if (participants.length >= 10) {
      toast.error('最多添加10位参与者');
      return;
    }
    setParticipants([
      ...participants,
      { id: Date.now().toString(), name: '', age: 0, idCard: '', phone: '', emergencyContact: '', emergencyPhone: '' }
    ]);
  };

  const removeParticipant = (id: string) => {
    if (participants.length <= 1) {
      toast.error('至少需要1位参与者');
      return;
    }
    setParticipants(participants.filter(p => p.id !== id));
  };

  const updateParticipant = (id: string, field: keyof Participant, value: string | number) => {
    setParticipants(participants.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const calculateTotal = () => {
    if (!item) return 0;
    if (isActivity) {
      return (item as Activity).price * participants.length;
    } else {
      return (item as Venue).pricePerDay;
    }
  };

  const validateForm = () => {
    if (!selectedDate) {
      toast.error('请选择日期');
      return false;
    }
    if (!selectedTimeSlot) {
      toast.error('请选择时段');
      return false;
    }
    
    if (isActivity) {
      for (const p of participants) {
        if (!p.name.trim()) {
          toast.error('请填写参与者姓名');
          return false;
        }
        if (!p.phone.trim()) {
          toast.error('请填写参与者联系电话');
          return false;
        }
      }
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !item) return;

    setIsSubmitting(true);
    
    try {
      const user = getUser();
      
      const order = createOrder({
        type: isActivity ? 'activity' : 'venue',
        itemId: item.id,
        itemName: isActivity ? (item as Activity).title : (item as Venue).name,
        itemImage: item.coverImage,
        userId: user.id,
        userName: user.name,
        userPhone: user.phone,
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        participants: isActivity ? participants.map(({ id, ...rest }) => rest) : undefined,
        participantCount: isActivity ? participants.length : participantCount,
        totalPrice: calculateTotal(),
        status: 'pending',
        notes: notes || undefined,
      });

      toast.success('订单创建成功');
      navigate(`/payment/${order.id}`);
    } catch (error) {
      toast.error('订单创建失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[#A0AEC0]">加载中...</div>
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
        <h1 className="text-lg font-semibold text-[#2D3748]">
          {isActivity ? '活动报名' : '场地预约'}
        </h1>
      </div>

      {/* 项目信息 */}
      <div className="px-4 py-4">
        <Card className="p-4 border-[#E2DED6]">
          <div className="flex gap-3">
            <img
              src={item.coverImage}
              alt={isActivity ? (item as Activity).title : (item as Venue).name}
              className="w-20 h-20 rounded-lg object-cover"
            />
            <div className="flex-1">
              <h3 className="font-medium text-[#2D3748]">
                {isActivity ? (item as Activity).title : (item as Venue).name}
              </h3>
              <p className="text-sm text-[#718096] mt-1">
                {isActivity ? (item as Activity).location : (item as Venue).address}
              </p>
              <div className="text-[#E8B4B8] font-semibold mt-2">
                ¥{isActivity ? (item as Activity).price : (item as Venue).pricePerDay}
                <span className="text-sm text-[#A0AEC0] font-normal">
                  {isActivity ? '/人' : '/天'}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 日期选择 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-[#7BA3B8]" />
            <h3 className="font-medium text-[#2D3748]">选择日期</h3>
          </div>
          <Select value={selectedDate} onValueChange={setSelectedDate}>
            <SelectTrigger className="border-[#E2DED6]">
              <SelectValue placeholder="请选择日期" />
            </SelectTrigger>
            <SelectContent>
              {getAvailableDates().map((date) => (
                <SelectItem key={date} value={date}>
                  {formatDate(date)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>
      </div>

      {/* 时段选择 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-5 h-5 text-[#7BA3B8]" />
            <h3 className="font-medium text-[#2D3748]">选择时段</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {timeSlots.map((slot) => (
              <Button
                key={slot}
                variant={selectedTimeSlot === slot ? 'default' : 'outline'}
                className={selectedTimeSlot === slot 
                  ? 'bg-[#4A5568] hover:bg-[#2D3748]' 
                  : 'border-[#E2DED6] text-[#4A5568]'
                }
                onClick={() => setSelectedTimeSlot(slot)}
              >
                {slot}
              </Button>
            ))}
          </div>
        </Card>
      </div>

      {/* 参与者信息（活动报名） */}
      {isActivity && (
        <div className="px-4 py-2">
          <Card className="p-4 border-[#E2DED6]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#7BA3B8]" />
                <h3 className="font-medium text-[#2D3748]">参与者信息</h3>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="border-[#7BA3B8] text-[#7BA3B8]"
                onClick={addParticipant}
              >
                <Plus className="w-4 h-4 mr-1" />
                添加
              </Button>
            </div>

            <div className="space-y-4">
              {participants.map((participant, index) => (
                <motion.div
                  key={participant.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-[#F0EDE8] rounded-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#718096]" />
                      <span className="text-sm font-medium text-[#4A5568]">参与者 {index + 1}</span>
                    </div>
                    {participants.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-[#E53E3E]"
                        onClick={() => removeParticipant(participant.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-[#718096]">姓名 *</Label>
                      <Input
                        value={participant.name}
                        onChange={(e) => updateParticipant(participant.id, 'name', e.target.value)}
                        placeholder="请输入姓名"
                        className="mt-1 border-[#E2DED6] bg-white"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-[#718096]">年龄</Label>
                      <Input
                        type="number"
                        value={participant.age || ''}
                        onChange={(e) => updateParticipant(participant.id, 'age', parseInt(e.target.value) || 0)}
                        placeholder="请输入年龄"
                        className="mt-1 border-[#E2DED6] bg-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-xs text-[#718096]">联系电话 *</Label>
                      <Input
                        value={participant.phone}
                        onChange={(e) => updateParticipant(participant.id, 'phone', e.target.value)}
                        placeholder="请输入联系电话"
                        className="mt-1 border-[#E2DED6] bg-white"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-[#718096]">紧急联系人</Label>
                      <Input
                        value={participant.emergencyContact}
                        onChange={(e) => updateParticipant(participant.id, 'emergencyContact', e.target.value)}
                        placeholder="紧急联系人"
                        className="mt-1 border-[#E2DED6] bg-white"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-[#718096]">紧急联系电话</Label>
                      <Input
                        value={participant.emergencyPhone}
                        onChange={(e) => updateParticipant(participant.id, 'emergencyPhone', e.target.value)}
                        placeholder="紧急联系电话"
                        className="mt-1 border-[#E2DED6] bg-white"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 人数选择（场地预约） */}
      {!isActivity && (
        <div className="px-4 py-2">
          <Card className="p-4 border-[#E2DED6]">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-[#7BA3B8]" />
              <h3 className="font-medium text-[#2D3748]">预计人数</h3>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                className="border-[#E2DED6]"
                onClick={() => setParticipantCount(Math.max(1, participantCount - 1))}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className="text-xl font-medium text-[#2D3748] w-12 text-center">
                {participantCount}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="border-[#E2DED6]"
                onClick={() => setParticipantCount(participantCount + 1)}
              >
                <Plus className="w-4 h-4" />
              </Button>
              <span className="text-sm text-[#718096]">人</span>
            </div>
          </Card>
        </div>
      )}

      {/* 备注 */}
      <div className="px-4 py-2">
        <Card className="p-4 border-[#E2DED6]">
          <Label className="text-[#2D3748] font-medium">备注</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="如有特殊需求请在此说明..."
            className="mt-2 border-[#E2DED6] resize-none"
            rows={3}
          />
        </Card>
      </div>

      {/* 底部结算栏 */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-[#E2DED6] px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[#718096]">
            {isActivity ? `${participants.length}人 × ¥${(item as Activity).price}` : `¥${(item as Venue).pricePerDay}/天`}
          </span>
          <div>
            <span className="text-sm text-[#718096]">合计：</span>
            <span className="text-2xl font-bold text-[#E8B4B8]">¥{calculateTotal()}</span>
          </div>
        </div>
        <Button 
          className="w-full bg-[#4A5568] hover:bg-[#2D3748]"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? '提交中...' : '提交订单'}
        </Button>
      </div>
    </div>
  );
}
