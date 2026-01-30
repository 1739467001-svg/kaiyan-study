/**
 * 管理后台场地编辑/新增页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  getVenueById, createVenue, updateVenue, 
  type Venue 
} from '@/lib/store';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';

const defaultVenue: Omit<Venue, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  type: '户外营地',
  capacity: '',
  pricePerDay: 0,
  rating: 5.0,
  coverImage: '/images/venue-camp.png',
  description: '',
  address: '',
  facilities: [],
  openTime: '',
  bookingRules: [],
  usageRules: [],
  status: 'draft',
};

export default function VenueEdit() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const isNew = id === 'new';
  
  const [formData, setFormData] = useState<Omit<Venue, 'id' | 'createdAt' | 'updatedAt'>>(defaultVenue);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isNew && id) {
      const venue = getVenueById(id);
      if (venue) {
        const { id: _, createdAt, updatedAt, ...rest } = venue;
        setFormData(rest);
      } else {
        navigate('/admin/venues');
      }
    }
  }, [id, isNew, navigate]);

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFacilitiesChange = (value: string) => {
    handleChange('facilities', value.split('\n').filter(s => s.trim()));
  };

  const handleBookingRulesChange = (value: string) => {
    handleChange('bookingRules', value.split('\n').filter(s => s.trim()));
  };

  const handleUsageRulesChange = (value: string) => {
    handleChange('usageRules', value.split('\n').filter(s => s.trim()));
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('请输入场地名称');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('请输入场地描述');
      return;
    }
    if (formData.pricePerDay <= 0) {
      toast.error('请输入有效的价格');
      return;
    }

    setIsLoading(true);

    try {
      if (isNew) {
        createVenue(formData);
        toast.success('场地创建成功');
      } else if (id) {
        updateVenue(id, formData);
        toast.success('场地更新成功');
      }
      navigate('/admin/venues');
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
            onClick={() => navigate('/admin/venues')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-[#2D3748]">
            {isNew ? '新增场地' : '编辑场地'}
          </h1>
        </div>

        {/* 基本信息 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">基本信息</h2>
          
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">场地名称 *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="请输入场地名称"
                className="border-[#E2DED6]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>场地类型</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(v) => handleChange('type', v)}
                >
                  <SelectTrigger className="border-[#E2DED6]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="户外营地">户外营地</SelectItem>
                    <SelectItem value="会议室">会议室</SelectItem>
                    <SelectItem value="展厅">展厅</SelectItem>
                    <SelectItem value="实验室">实验室</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="capacity">容纳人数</Label>
                <Input
                  id="capacity"
                  value={formData.capacity}
                  onChange={(e) => handleChange('capacity', e.target.value)}
                  placeholder="如：50-100人"
                  className="border-[#E2DED6]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="pricePerDay">价格（元/天）*</Label>
                <Input
                  id="pricePerDay"
                  type="number"
                  value={formData.pricePerDay}
                  onChange={(e) => handleChange('pricePerDay', Number(e.target.value))}
                  className="border-[#E2DED6]"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="openTime">开放时间</Label>
                <Input
                  id="openTime"
                  value={formData.openTime}
                  onChange={(e) => handleChange('openTime', e.target.value)}
                  placeholder="如：周一至周日 08:00-18:00"
                  className="border-[#E2DED6]"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="address">详细地址</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="请输入详细地址"
                className="border-[#E2DED6]"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="coverImage">封面图片URL</Label>
              <Input
                id="coverImage"
                value={formData.coverImage}
                onChange={(e) => handleChange('coverImage', e.target.value)}
                placeholder="/images/venue-xxx.png"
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
              <Label htmlFor="description">场地描述 *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="请输入场地描述..."
                className="border-[#E2DED6] min-h-[100px]"
              />
            </div>
          </div>
        </Card>

        {/* 配套设施 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">配套设施</h2>
          
          <div className="grid gap-2">
            <Label>设施列表（每行一项）</Label>
            <Textarea
              value={formData.facilities.join('\n')}
              onChange={(e) => handleFacilitiesChange(e.target.value)}
              placeholder="投影设备&#10;音响系统&#10;空调&#10;停车场"
              className="border-[#E2DED6] min-h-[100px]"
            />
          </div>
        </Card>

        {/* 预订规则 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">预订规则</h2>
          
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>预订须知（每行一项）</Label>
              <Textarea
                value={formData.bookingRules.join('\n')}
                onChange={(e) => handleBookingRulesChange(e.target.value)}
                placeholder="需提前3天预约&#10;20人以上需审核&#10;押金500元"
                className="border-[#E2DED6] min-h-[80px]"
              />
            </div>

            <div className="grid gap-2">
              <Label>使用规则（每行一项）</Label>
              <Textarea
                value={formData.usageRules.join('\n')}
                onChange={(e) => handleUsageRulesChange(e.target.value)}
                placeholder="禁止明火&#10;保持环境整洁&#10;22:00后保持安静"
                className="border-[#E2DED6] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* 发布设置 */}
        <Card className="p-6 border-[#E2DED6] bg-white">
          <h2 className="text-lg font-semibold text-[#2D3748] mb-4">发布设置</h2>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-[#2D3748]">立即发布</p>
              <p className="text-sm text-[#718096]">开启后场地将在用户端显示</p>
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
            onClick={() => navigate('/admin/venues')}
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
