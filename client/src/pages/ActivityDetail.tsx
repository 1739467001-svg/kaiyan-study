/**
 * 研学活动详情页
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Star, MapPin, Clock, Users, Heart, Share2, 
  Calendar, CheckCircle, XCircle, AlertTriangle, ChevronDown, ChevronUp 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { getActivityById, isFavorite, addFavorite, removeFavorite, type Activity } from '@/lib/store';
import { toast } from 'sonner';

export default function ActivityDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(true);

  useEffect(() => {
    if (id) {
      const data = getActivityById(id);
      if (data) {
        setActivity(data);
        setIsFav(isFavorite('activity', id));
      } else {
        navigate('/activities');
      }
    }
  }, [id, navigate]);

  const handleFavorite = () => {
    if (!activity) return;
    if (isFav) {
      removeFavorite('activity', activity.id);
      setIsFav(false);
      toast.success('已取消收藏');
    } else {
      addFavorite('activity', activity.id);
      setIsFav(true);
      toast.success('已添加到收藏');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: activity?.title,
        text: activity?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('链接已复制');
    }
  };

  const handleEnroll = () => {
    if (activity) {
      navigate(`/enroll/activity/${activity.id}`);
    }
  };

  if (!activity) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[#A0AEC0]">加载中...</div>
      </div>
    );
  }

  const remainingSlots = activity.maxParticipants - activity.currentParticipants;

  return (
    <div className="min-h-screen pb-24 bg-background">
      {/* 顶部图片 */}
      <div className="relative h-72">
        <img
          src={activity.coverImage}
          alt={activity.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        
        {/* 顶部导航 */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="icon"
            className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30"
            onClick={() => navigate('/activities')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30"
              onClick={handleShare}
            >
              <Share2 className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={`bg-white/20 backdrop-blur-sm hover:bg-white/30 ${isFav ? 'text-[#E8B4B8]' : 'text-white'}`}
              onClick={handleFavorite}
            >
              <Heart className={`w-5 h-5 ${isFav ? 'fill-current' : ''}`} />
            </Button>
          </div>
        </div>

        {/* 标签 */}
        <div className="absolute bottom-4 left-4 flex gap-2">
          <Badge className="bg-white/90 text-[#4A5568]">{activity.category}</Badge>
          <Badge className="bg-white/90 text-[#4A5568]">{activity.duration}</Badge>
        </div>
      </div>

      {/* 基本信息 */}
      <div className="px-4 py-4 bg-white border-b border-[#E2DED6]">
        <h1 className="text-xl font-bold text-[#2D3748]">{activity.title}</h1>
        
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center text-[#C9A962]">
            <Star className="w-4 h-4 fill-current" />
            <span className="ml-1 font-medium">{activity.rating}</span>
          </div>
          <div className="flex items-center text-[#718096]">
            <Users className="w-4 h-4 mr-1" />
            <span className="text-sm">{activity.ageRange}</span>
          </div>
          <div className="flex items-center text-[#718096]">
            <MapPin className="w-4 h-4 mr-1" />
            <span className="text-sm">{activity.location}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-2xl font-bold text-[#E8B4B8]">¥{activity.price}</span>
            <span className="text-sm text-[#A0AEC0] ml-1">/人</span>
          </div>
          <div className="text-sm">
            <span className="text-[#718096]">剩余名额：</span>
            <span className={`font-medium ${remainingSlots <= 5 ? 'text-[#E53E3E]' : 'text-[#4A5568]'}`}>
              {remainingSlots}
            </span>
          </div>
        </div>
      </div>

      {/* 详情标签页 */}
      <Tabs defaultValue="intro" className="px-4 py-4">
        <TabsList className="w-full bg-[#F0EDE8]">
          <TabsTrigger value="intro" className="flex-1 data-[state=active]:bg-white">简介</TabsTrigger>
          <TabsTrigger value="schedule" className="flex-1 data-[state=active]:bg-white">行程</TabsTrigger>
          <TabsTrigger value="fee" className="flex-1 data-[state=active]:bg-white">费用</TabsTrigger>
          <TabsTrigger value="notice" className="flex-1 data-[state=active]:bg-white">须知</TabsTrigger>
        </TabsList>

        <TabsContent value="intro" className="mt-4">
          <Card className="p-4 border-[#E2DED6]">
            <p className="text-[#4A5568] leading-relaxed">{activity.description}</p>
          </Card>

          {/* 师资介绍 */}
          {activity.teachers.length > 0 && (
            <div className="mt-4">
              <h3 className="font-medium text-[#2D3748] mb-3">师资团队</h3>
              <div className="space-y-3">
                {activity.teachers.map((teacher, index) => (
                  <Card key={index} className="p-3 border-[#E2DED6] flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#F0EDE8] flex items-center justify-center">
                      <span className="text-lg text-[#4A5568]">{teacher.name[0]}</span>
                    </div>
                    <div>
                      <p className="font-medium text-[#2D3748]">{teacher.name}</p>
                      <p className="text-sm text-[#718096]">{teacher.title}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="schedule" className="mt-4">
          <Collapsible open={scheduleOpen} onOpenChange={setScheduleOpen}>
            <CollapsibleTrigger asChild>
              <Card className="p-4 border-[#E2DED6] cursor-pointer">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-[#2D3748]">活动行程</h3>
                  {scheduleOpen ? <ChevronUp className="w-5 h-5 text-[#718096]" /> : <ChevronDown className="w-5 h-5 text-[#718096]" />}
                </div>
              </Card>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-2 space-y-2">
                {activity.schedule.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="p-3 border-[#E2DED6]">
                      <div className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 rounded-full bg-[#7BA3B8]" />
                          {index < activity.schedule.length - 1 && (
                            <div className="w-0.5 flex-1 bg-[#E2DED6] mt-1" />
                          )}
                        </div>
                        <div className="flex-1 pb-2">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#7BA3B8]" />
                            <span className="text-sm font-medium text-[#4A5568]">{item.time}</span>
                          </div>
                          <p className="text-sm text-[#718096] mt-1">{item.content}</p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </TabsContent>

        <TabsContent value="fee" className="mt-4 space-y-4">
          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-[#6B8E7B]" />
              费用包含
            </h3>
            <div className="space-y-2">
              {activity.includes.map((item, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-[#4A5568]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#6B8E7B]" />
                  {item}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-3 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-[#E53E3E]" />
              费用不含
            </h3>
            <div className="space-y-2">
              {activity.excludes.map((item, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-[#4A5568]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#E53E3E]" />
                  {item}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notice" className="mt-4">
          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#C9A962]" />
              安全须知
            </h3>
            <div className="space-y-2">
              {activity.safetyNotes.map((note, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-[#4A5568]">
                  <span className="text-[#C9A962] font-medium">{index + 1}.</span>
                  {note}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 border-[#E2DED6] mt-4">
            <h3 className="font-medium text-[#2D3748] mb-3">退款政策</h3>
            <div className="space-y-2 text-sm text-[#4A5568]">
              <p>• 活动开始前7天：全额退款</p>
              <p>• 活动开始前3-7天：退款50%</p>
              <p>• 活动开始前3天内：不予退款</p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 底部报名栏 */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-[#E2DED6] px-4 py-3 flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-[#E8B4B8]">¥{activity.price}</span>
          <span className="text-sm text-[#A0AEC0] ml-1">/人</span>
        </div>
        <Button 
          className="bg-[#4A5568] hover:bg-[#2D3748] px-8"
          onClick={handleEnroll}
          disabled={remainingSlots === 0}
        >
          {remainingSlots === 0 ? '已满员' : '立即报名'}
        </Button>
      </div>
    </div>
  );
}
