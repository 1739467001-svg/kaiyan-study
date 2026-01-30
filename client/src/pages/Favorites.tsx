/**
 * 我的收藏页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useLocation, Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Star, Users, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  getUser, getActivityById, getVenueById, removeFavorite,
  type Activity, type Venue 
} from '@/lib/store';
import { toast } from 'sonner';

export default function Favorites() {
  const [, navigate] = useLocation();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    const user = getUser();
    const favActivities: Activity[] = [];
    const favVenues: Venue[] = [];

    user.favorites.forEach(fav => {
      if (fav.type === 'activity') {
        const activity = getActivityById(fav.id);
        if (activity) favActivities.push(activity);
      } else {
        const venue = getVenueById(fav.id);
        if (venue) favVenues.push(venue);
      }
    });

    setActivities(favActivities);
    setVenues(favVenues);
  };

  const handleRemoveFavorite = (type: 'activity' | 'venue', id: string) => {
    removeFavorite(type, id);
    loadFavorites();
    toast.success('已取消收藏');
  };

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-40 bg-white border-b border-[#E2DED6] px-4 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/profile')}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold text-[#2D3748]">我的收藏</h1>
      </div>

      {/* 标签页 */}
      <Tabs defaultValue="activities" className="px-4 py-4">
        <TabsList className="w-full bg-[#F0EDE8]">
          <TabsTrigger value="activities" className="flex-1 data-[state=active]:bg-white">
            研学活动 ({activities.length})
          </TabsTrigger>
          <TabsTrigger value="venues" className="flex-1 data-[state=active]:bg-white">
            场地 ({venues.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activities" className="mt-4 space-y-4">
          {activities.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="w-12 h-12 text-[#E2DED6] mx-auto mb-4" />
              <p className="text-[#A0AEC0]">暂无收藏的活动</p>
              <Link href="/activities">
                <Button variant="link" className="text-[#7BA3B8] mt-2">
                  去看看研学活动
                </Button>
              </Link>
            </div>
          ) : (
            activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="overflow-hidden border-[#E2DED6] bg-white">
                  <Link href={`/activities/${activity.id}`}>
                    <div className="flex">
                      <div className="w-28 h-24 flex-shrink-0">
                        <img
                          src={activity.coverImage}
                          alt={activity.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 p-3">
                        <h3 className="font-medium text-[#2D3748] line-clamp-1">{activity.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs bg-[#F0EDE8] text-[#718096]">
                            {activity.category}
                          </Badge>
                          <div className="flex items-center text-[#C9A962]">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span className="text-xs ml-0.5">{activity.rating}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[#E8B4B8] font-semibold">¥{activity.price}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                  <div className="px-3 pb-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-[#E53E3E] hover:bg-[#E53E3E]/10"
                      onClick={() => handleRemoveFavorite('activity', activity.id)}
                    >
                      <Heart className="w-4 h-4 mr-1 fill-current" />
                      取消收藏
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </TabsContent>

        <TabsContent value="venues" className="mt-4 space-y-4">
          {venues.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="w-12 h-12 text-[#E2DED6] mx-auto mb-4" />
              <p className="text-[#A0AEC0]">暂无收藏的场地</p>
              <Link href="/venues">
                <Button variant="link" className="text-[#7BA3B8] mt-2">
                  去看看场地
                </Button>
              </Link>
            </div>
          ) : (
            venues.map((venue, index) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="overflow-hidden border-[#E2DED6] bg-white">
                  <Link href={`/venues/${venue.id}`}>
                    <div className="flex">
                      <div className="w-28 h-24 flex-shrink-0">
                        <img
                          src={venue.coverImage}
                          alt={venue.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 p-3">
                        <h3 className="font-medium text-[#2D3748] line-clamp-1">{venue.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs bg-[#F0EDE8] text-[#718096]">
                            {venue.type}
                          </Badge>
                          <div className="flex items-center text-[#718096]">
                            <Users className="w-3.5 h-3.5 mr-0.5" />
                            <span className="text-xs">{venue.capacity}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[#E8B4B8] font-semibold">¥{venue.pricePerDay}/天</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                  <div className="px-3 pb-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-[#E53E3E] hover:bg-[#E53E3E]/10"
                      onClick={() => handleRemoveFavorite('venue', venue.id)}
                    >
                      <Heart className="w-4 h-4 mr-1 fill-current" />
                      取消收藏
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
