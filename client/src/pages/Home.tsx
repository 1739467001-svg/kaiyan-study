/**
 * 首页
 * 设计风格：江南水乡诗意 - 烟雨朦胧、曲径通幽
 */

import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ChevronRight, Star, Users, MapPin, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getPublishedActivities, getPublishedVenues, initializeData, type Activity, type Venue } from '@/lib/store';

const categoryTags = [
  { label: '自然探索', color: 'bg-[#6B8E7B]/10 text-[#6B8E7B]' },
  { label: '人文历史', color: 'bg-[#C9A962]/10 text-[#C9A962]' },
  { label: '科技实践', color: 'bg-[#7BA3B8]/10 text-[#7BA3B8]' },
  { label: '亲子互动', color: 'bg-[#E8B4B8]/10 text-[#E8B4B8]' },
  { label: '户外拓展', color: 'bg-[#4A5568]/10 text-[#4A5568]' },
];

export default function Home() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);

  useEffect(() => {
    const loadData = () => {
      initializeData();
      setActivities(getPublishedActivities());
      setVenues(getPublishedVenues());
    };
    loadData();
    // 监听storage变化以响应管理后台的修改
    const handleStorageChange = () => loadData();
    window.addEventListener('storage', handleStorageChange);
    // 每次页面获得焦点时刷新数据
    window.addEventListener('focus', loadData);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', loadData);
    };
  }, []);

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* 管理后台入口 */}
      <Link href="/admin">
        <Button
          variant="outline"
          size="sm"
          className="fixed top-4 right-4 z-50 bg-white/90 backdrop-blur-sm shadow-md border-[#E2DED6] hover:bg-[#F0EDE8]"
        >
          <Settings className="w-4 h-4 mr-1" />
          管理后台
        </Button>
      </Link>

      {/* Hero Banner */}
      <section className="relative h-[420px] overflow-hidden">
        {/* 背景图片 */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(/images/hero-banner.png)' }}
        />
        {/* 渐变遮罩 */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-background" />
        
        {/* 内容 */}
        <div className="relative h-full flex flex-col justify-end px-6 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Logo */}
            <div className="mb-4">
              <h1 className="text-4xl font-bold text-white drop-shadow-lg" style={{ fontFamily: 'Noto Serif SC, serif' }}>
                偃·水渠
              </h1>
              <p className="text-white/90 text-lg mt-1 drop-shadow">
                探寻千年水利，传承华夏文明
              </p>
            </div>

            {/* 快捷入口 */}
            <div className="flex gap-3 mt-6">
              <Link href="/activities">
                <Button className="bg-[#4A5568] hover:bg-[#2D3748] text-white shadow-lg">
                  研学报名
                </Button>
              </Link>
              <Link href="/venues">
                <Button variant="outline" className="bg-white/90 backdrop-blur-sm border-white/50 text-[#4A5568] hover:bg-white">
                  场地预约
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline" className="bg-white/90 backdrop-blur-sm border-white/50 text-[#4A5568] hover:bg-white">
                  会员权益
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 热门研学 */}
      <section className="px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-[#2D3748]">热门研学</h2>
          <Link href="/activities">
            <Button variant="ghost" size="sm" className="text-[#7BA3B8] hover:text-[#4A5568]">
              查看更多 <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="space-y-4">
          {activities.slice(0, 3).map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/activities/${activity.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow border-[#E2DED6] bg-white">
                  <div className="flex">
                    <div className="w-32 h-28 flex-shrink-0">
                      <img
                        src={activity.coverImage}
                        alt={activity.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 p-3 flex flex-col justify-between">
                      <div>
                        <h3 className="font-medium text-[#2D3748] line-clamp-1">{activity.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs bg-[#F0EDE8] text-[#718096]">
                            {activity.category}
                          </Badge>
                          <span className="text-xs text-[#A0AEC0]">{activity.duration}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center text-[#C9A962]">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span className="text-xs ml-0.5">{activity.rating}</span>
                          </div>
                          <span className="text-xs text-[#A0AEC0]">{activity.ageRange}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[#E8B4B8] font-semibold">¥{activity.price}</span>
                          <span className="text-xs text-[#A0AEC0] ml-1">
                            剩{activity.maxParticipants - activity.currentParticipants}位
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 主题分类 */}
      <section className="px-4 py-4">
        <h2 className="text-xl font-semibold text-[#2D3748] mb-4">主题分类</h2>
        <div className="flex flex-wrap gap-2">
          {categoryTags.map((tag) => (
            <Link key={tag.label} href={`/activities?category=${encodeURIComponent(tag.label)}`}>
              <motion.div whileTap={{ scale: 0.95 }}>
                <Badge 
                  className={`px-4 py-2 text-sm cursor-pointer hover:opacity-80 transition-opacity ${tag.color}`}
                >
                  {tag.label}
                </Badge>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* 推荐场地 */}
      <section className="px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-[#2D3748]">推荐场地</h2>
          <Link href="/venues">
            <Button variant="ghost" size="sm" className="text-[#7BA3B8] hover:text-[#4A5568]">
              查看更多 <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {venues.slice(0, 2).map((venue, index) => (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
            >
              <Link href={`/venues/${venue.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow border-[#E2DED6] bg-white">
                  <div className="relative h-40">
                    <img
                      src={venue.coverImage}
                      alt={venue.name}
                      className="w-full h-full object-cover"
                    />
                    <Badge className="absolute top-3 left-3 bg-white/90 text-[#4A5568]">
                      {venue.type}
                    </Badge>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-medium text-[#2D3748]">{venue.name}</h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-[#718096]">
                          <Users className="w-4 h-4" />
                          <span>{venue.capacity}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[#E8B4B8] font-semibold">¥{venue.pricePerDay}</span>
                        <span className="text-xs text-[#A0AEC0]">/天</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center text-[#C9A962]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-sm ml-1">{venue.rating}</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {venue.facilities.slice(0, 3).map((f) => (
                          <Badge key={f} variant="outline" className="text-xs border-[#E2DED6] text-[#718096]">
                            {f}
                          </Badge>
                        ))}
                        {venue.facilities.length > 3 && (
                          <Badge variant="outline" className="text-xs border-[#E2DED6] text-[#718096]">
                            +{venue.facilities.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 底部装饰 */}
      <div className="h-8 bg-gradient-to-t from-[#7BA3B8]/5 to-transparent" />
    </div>
  );
}
