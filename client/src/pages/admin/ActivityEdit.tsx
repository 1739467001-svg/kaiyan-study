/**
 * 管理后台活动编辑/新增页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  getActivityById, createActivity, updateActivity, 
  type Activity 
} from '@/lib/store';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';

const defaultActivity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'> = {
  title: '',
  category: '自然探索',
  duration: '半日',
  price: 0,
  ageRange: '6-12岁',
  maxParticipants: 20,
  currentParticipants: 0,
  remainingSpots: 20,
  rating: 5.0,
  coverImage: '/images/activity-bamboo.png',
  description: '',
  schedule: [{ time: '', content: '' }],
  teachers: [],
  includes: ['专业导师', '保险'],
  excludes: ['交通费用'],
  location: '',
  safetyNotes: [],
  status: 'draft',
};

export default function ActivityEdit() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const isNew = id === 'new';
  
  const [formData, setFormData] = useState<Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>>(defaultActivity);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isNew && id) {
      const activity = getActivityById(id);
      if (activity) {
        const { id: _, createdAt, updatedAt, ...rest } = activity;
        setFormData(rest);
      } else {
        navigate('/admin/activities');
      }
    }
  }, [id, isNew, navigate]);

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleScheduleChange = (index: number, field: 'time' | 'content', value: string) => {
    const newSchedule = [...formData.schedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    handleChange('schedule', newSchedule);
  };

  const addScheduleItem = () => {
    handleChange('schedule', [...formData.schedule, { time: '', content: '' }]);
  };

  const removeScheduleItem = (index: number) => {
    if (formData.schedule.length > 1) {
      handleChange('schedule', formData.schedule.filter((_, i) => i !== index));
    }
  };

  const handleIncludesChange = (value: string) => {
    handleChange('includes', value.split('\n').filter(s => s.trim()));
  };

  const handleExcludesChange = (value: string) => {
    handleChange('excludes', value.split('\n').filter(s => s.trim()));
  };

  const handleSafetyNotesChange = (value: string) => {
    handleChange('safetyNotes', value.split('\n').filter(s => s.trim()));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error('请输入活动标题');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('请输入活动描述');
      return;
    }
    if (formData.price <= 0) {
      toast.error('请输入有效的价格');
      return;
    }

    setIsLoading(true);

    try {
      if (isNew) {
        createActivity(formData);
        toast.success('活动创建成功');
      } else if (id) {
        updateActivity(id, formData);
        toast.success('活动更新成功');
      }
      navigate('/admin/activities');
    } catch (error) {
      toast.error('操作失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        {/* 标题栏 */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/admin/activities')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-[#2D3748]">
            {isNew ? '新增活动' : '编辑活动'}
          </h1>
        </div>

        {/* 基本信息 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">基本信息</h2>
          
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="title">活动标题 *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="请输入活动标题"
                className="border-[#E2DED6]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>活动分类</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(v) => handleChange('category', v)}
                >
                  <SelectTrigger className="border-[#E2DED6]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="自然探索">自然探索</SelectItem>
                    <SelectItem value="人文历史">人文历史</SelectItem>
                    <SelectItem value="科技实践">科技实践</SelectItem>
                    <SelectItem value="亲子互动">亲子互动</SelectItem>
                    <SelectItem value="户外拓展">户外拓展</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>活动时长</Label>
                <Select 
                  value={formData.duration} 
                  onValueChange={(v) => handleChange('duration', v)}
                >
                  <SelectTrigger className="border-[#E2DED6]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="半日">半日</SelectItem>
                    <SelectItem value="一日">一日</SelectItem>
                    <SelectItem value="两日">两日</SelectItem>
                    <SelectItem value="多日">多日</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="price">价格（元/人）*</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => handleChange('price', Number(e.target.value))}
                  className="border-[#E2DED6]"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="maxParticipants">最大人数</Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  value={formData.maxParticipants}
                  onChange={(e) => handleChange('maxParticipants', Number(e.target.value))}
                  className="border-[#E2DED6]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="ageRange">适合年龄</Label>
                <Input
                  id="ageRange"
                  value={formData.ageRange}
                  onChange={(e) => handleChange('ageRange', e.target.value)}
                  placeholder="如：6-12岁"
                  className="border-[#E2DED6]"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="location">活动地点</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="请输入活动地点"
                  className="border-[#E2DED6]"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="coverImage">封面图片URL</Label>
              <Input
                id="coverImage"
                value={formData.coverImage}
                onChange={(e) => handleChange('coverImage', e.target.value)}
                placeholder="/images/activity-xxx.png"
                className="border-[#E2DED6]"
              />
              {formData.coverImage && (
                <img 
                  src={formData.coverImage} 
                  alt="封面预览" 
                  className="w-32 h-24 object-cover rounded-lg mt-2"
                />
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">活动描述 *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="请输入活动描述..."
                className="border-[#E2DED6] min-h-[100px]"
              />
            </div>
          </div>
        </Card>

        {/* 活动行程 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#2D3748]">活动行程</h2>
            <Button
              variant="outline"
              size="sm"
              className="border-[#7BA3B8] text-[#7BA3B8]"
              onClick={addScheduleItem}
            >
              <Plus className="w-4 h-4 mr-1" />
              添加
            </Button>
          </div>
          
          <div className="space-y-3">
            {formData.schedule.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3 items-start"
              >
                <Input
                  value={item.time}
                  onChange={(e) => handleScheduleChange(index, 'time', e.target.value)}
                  placeholder="时间段"
                  className="w-32 border-[#E2DED6]"
                />
                <Input
                  value={item.content}
                  onChange={(e) => handleScheduleChange(index, 'content', e.target.value)}
                  placeholder="活动内容"
                  className="flex-1 border-[#E2DED6]"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-[#E53E3E]"
                  onClick={() => removeScheduleItem(index)}
                  disabled={formData.schedule.length <= 1}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        </Card>

        {/* 费用说明 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">费用说明</h2>
          
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>费用包含（每行一项）</Label>
              <Textarea
                value={formData.includes.join('\n')}
                onChange={(e) => handleIncludesChange(e.target.value)}
                placeholder="专业导师&#10;保险&#10;材料费"
                className="border-[#E2DED6] min-h-[80px]"
              />
            </div>

            <div className="grid gap-2">
              <Label>费用不含（每行一项）</Label>
              <Textarea
                value={formData.excludes.join('\n')}
                onChange={(e) => handleExcludesChange(e.target.value)}
                placeholder="交通费用&#10;午餐"
                className="border-[#E2DED6] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* 安全须知 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">安全须知</h2>
          
          <div className="grid gap-2">
            <Label>注意事项（每行一项）</Label>
            <Textarea
              value={formData.safetyNotes.join('\n')}
              onChange={(e) => handleSafetyNotesChange(e.target.value)}
              placeholder="请穿着舒适运动鞋&#10;携带防蚊用品&#10;听从导师指挥"
              className="border-[#E2DED6] min-h-[80px]"
            />
          </div>
        </Card>

        {/* 发布设置 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">发布设置</h2>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-[#2D3748]">立即发布</p>
              <p className="text-sm text-[#718096]">开启后活动将在用户端显示</p>
            </div>
            <Switch
              checked={formData.status === 'published'}
              onCheckedChange={(checked) => handleChange('status', checked ? 'published' : 'draft')}
            />
          </div>
        </Card>

        {/* 操作按钮 */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            className="flex-1 border-[#E2DED6]"
            onClick={() => navigate('/admin/activities')}
          >
            取消
          </Button>
          <Button
            className="flex-1 bg-[#4A5568] hover:bg-[#2D3748]"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? '保存中...' : '保存'}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
