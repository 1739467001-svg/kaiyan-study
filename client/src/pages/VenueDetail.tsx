/**
 * 场地详情页
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Star, MapPin, Clock, Users, Heart, Share2, 
  CheckCircle, AlertTriangle, Navigation
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getVenueById, isFavorite, addFavorite, removeFavorite, type Venue } from '@/lib/store';
import { toast } from 'sonner';

export default function VenueDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    if (id) {
      const data = getVenueById(id);
      if (data) {
        setVenue(data);
        setIsFav(isFavorite('venue', id));
      } else {
        navigate('/venues');
      }
    }
  }, [id, navigate]);

  const handleFavorite = () => {
    if (!venue) return;
    if (isFav) {
      removeFavorite('venue', venue.id);
      setIsFav(false);
      toast.success('已取消收藏');
    } else {
      addFavorite('venue', venue.id);
      setIsFav(true);
      toast.success('已添加到收藏');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: venue?.name,
        text: venue?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('链接已复制');
    }
  };

  const handleBook = () => {
    if (venue) {
      navigate(`/enroll/venue/${venue.id}`);
    }
  };

  const handleNavigation = () => {
    if (venue) {
      // 打开地图导航
      const encodedAddress = encodeURIComponent(venue.address);
      window.open(`https://uri.amap.com/search?keyword=${encodedAddress}`, '_blank');
    }
  };

  if (!venue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[#A0AEC0]">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 bg-background">
      {/* 顶部图片 */}
      <div className="relative h-72">
        <img
          src={venue.coverImage}
          alt={venue.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        
        {/* 顶部导航 */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="icon"
            className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30"
            onClick={() => navigate('/venues')}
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
        <Badge className="absolute bottom-4 left-4 bg-white/90 text-[#4A5568]">
          {venue.type}
        </Badge>
      </div>

      {/* 基本信息 */}
      <div className="px-4 py-4 bg-white border-b border-[#E2DED6]">
        <h1 className="text-xl font-bold text-[#2D3748]">{venue.name}</h1>
        
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center text-[#C9A962]">
            <Star className="w-4 h-4 fill-current" />
            <span className="ml-1 font-medium">{venue.rating}</span>
          </div>
          <div className="flex items-center text-[#718096]">
            <Users className="w-4 h-4 mr-1" />
            <span className="text-sm">{venue.capacity}</span>
          </div>
          <div className="flex items-center text-[#718096]">
            <Clock className="w-4 h-4 mr-1" />
            <span className="text-sm">{venue.openTime}</span>
          </div>
        </div>

        {/* 地址 */}
        <div 
          className="flex items-center gap-2 mt-3 p-3 bg-[#F0EDE8] rounded-lg cursor-pointer"
          onClick={handleNavigation}
        >
          <MapPin className="w-4 h-4 text-[#7BA3B8]" />
          <span className="text-sm text-[#4A5568] flex-1">{venue.address}</span>
          <Navigation className="w-4 h-4 text-[#7BA3B8]" />
        </div>

        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-2xl font-bold text-[#E8B4B8]">¥{venue.pricePerDay}</span>
            <span className="text-sm text-[#A0AEC0] ml-1">/天</span>
          </div>
        </div>
      </div>

      {/* 详情标签页 */}
      <Tabs defaultValue="intro" className="px-4 py-4">
        <TabsList className="w-full bg-[#F0EDE8]">
          <TabsTrigger value="intro" className="flex-1 data-[state=active]:bg-white">简介</TabsTrigger>
          <TabsTrigger value="facilities" className="flex-1 data-[state=active]:bg-white">设施</TabsTrigger>
          <TabsTrigger value="rules" className="flex-1 data-[state=active]:bg-white">须知</TabsTrigger>
        </TabsList>

        <TabsContent value="intro" className="mt-4">
          <Card className="p-4 border-[#E2DED6]">
            <p className="text-[#4A5568] leading-relaxed">{venue.description}</p>
          </Card>
        </TabsContent>

        <TabsContent value="facilities" className="mt-4">
          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-[#6B8E7B]" />
              配套设施
            </h3>
            <div className="flex flex-wrap gap-2">
              {venue.facilities.map((facility, index) => (
                <motion.div
                  key={facility}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Badge 
                    variant="outline" 
                    className="px-3 py-1.5 border-[#E2DED6] text-[#4A5568] bg-[#F0EDE8]/50"
                  >
                    {facility}
                  </Badge>
                </motion.div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="rules" className="mt-4 space-y-4">
          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#C9A962]" />
              预订须知
            </h3>
            <div className="space-y-2">
              {venue.bookingRules.map((rule, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-[#4A5568]">
                  <span className="text-[#C9A962] font-medium">{index + 1}.</span>
                  {rule}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-3">使用规则</h3>
            <div className="space-y-2">
              {venue.usageRules.map((rule, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-[#4A5568]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#7BA3B8] mt-1.5" />
                  {rule}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 border-[#E2DED6]">
            <h3 className="font-medium text-[#2D3748] mb-3">取消政策</h3>
            <div className="space-y-2 text-sm text-[#4A5568]">
              <p>• 使用前3天：全额退款</p>
              <p>• 使用前1-3天：退款50%</p>
              <p>• 使用前1天内：不予退款</p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 底部预约栏 */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-[#E2DED6] px-4 py-3 flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-[#E8B4B8]">¥{venue.pricePerDay}</span>
          <span className="text-sm text-[#A0AEC0] ml-1">/天</span>
        </div>
        <Button 
          className="bg-[#4A5568] hover:bg-[#2D3748] px-8"
          onClick={handleBook}
        >
          立即预约
        </Button>
      </div>
    </div>
  );
}
