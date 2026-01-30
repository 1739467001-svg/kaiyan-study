/**
 * 场地预约列表页
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Search, Star, Users, MapPin, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getPublishedVenues, type Venue } from '@/lib/store';

const venueTypes = ['全部', '户外营地', '会议室', '展厅', '实验室', '其他'];

export default function Venues() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [filteredVenues, setFilteredVenues] = useState<Venue[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('全部');

  useEffect(() => {
    const loadData = () => {
      const data = getPublishedVenues();
      setVenues(data);
      setFilteredVenues(data);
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

  useEffect(() => {
    let result = venues;

    // 搜索过滤
    if (searchQuery) {
      result = result.filter(v => 
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 类型过滤
    if (selectedType !== '全部') {
      result = result.filter(v => v.type === selectedType);
    }

    setFilteredVenues(result);
  }, [venues, searchQuery, selectedType]);

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* 顶部搜索栏 */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2DED6] px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0AEC0]" />
            <Input
              placeholder="搜索场地..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[#F0EDE8] border-none focus-visible:ring-[#7BA3B8]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4 text-[#A0AEC0]" />
              </button>
            )}
          </div>
          <Button variant="outline" size="icon" className="border-[#E2DED6]">
            <MapPin className="w-4 h-4" />
          </Button>
        </div>

        {/* 类型筛选标签 */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
          {venueTypes.map((type) => (
            <Badge
              key={type}
              variant={selectedType === type ? 'default' : 'outline'}
              className={`cursor-pointer whitespace-nowrap ${
                selectedType === type 
                  ? 'bg-[#4A5568] hover:bg-[#2D3748]' 
                  : 'border-[#E2DED6] text-[#718096] hover:bg-[#F0EDE8]'
              }`}
              onClick={() => setSelectedType(type)}
            >
              {type}
            </Badge>
          ))}
        </div>
      </div>

      {/* 场地列表 */}
      <div className="px-4 py-4 space-y-4">
        {filteredVenues.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#A0AEC0]">暂无符合条件的场地</p>
            <Button 
              variant="link" 
              className="text-[#7BA3B8] mt-2"
              onClick={() => {
                setSelectedType('全部');
                setSearchQuery('');
              }}
            >
              清除筛选条件
            </Button>
          </div>
        ) : (
          filteredVenues.map((venue, index) => (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/venues/${venue.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-all border-[#E2DED6] bg-white active:scale-[0.99]">
                  <div className="relative h-48">
                    <img
                      src={venue.coverImage}
                      alt={venue.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <Badge className="absolute top-3 left-3 bg-white/90 text-[#4A5568]">
                      {venue.type}
                    </Badge>
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="font-semibold text-white text-lg drop-shadow">{venue.name}</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center text-[#C9A962]">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm ml-1 font-medium">{venue.rating}</span>
                        </div>
                        <div className="flex items-center text-[#718096]">
                          <Users className="w-4 h-4 mr-1" />
                          <span className="text-sm">{venue.capacity}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-xl font-bold text-[#E8B4B8]">¥{venue.pricePerDay}</span>
                        <span className="text-sm text-[#A0AEC0]">/天</span>
                      </div>
                    </div>

                    {/* 设施标签 */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {venue.facilities.slice(0, 4).map((facility) => (
                        <Badge 
                          key={facility} 
                          variant="outline" 
                          className="text-xs border-[#E2DED6] text-[#718096] bg-[#F0EDE8]/50"
                        >
                          {facility}
                        </Badge>
                      ))}
                      {venue.facilities.length > 4 && (
                        <Badge 
                          variant="outline" 
                          className="text-xs border-[#E2DED6] text-[#718096]"
                        >
                          +{venue.facilities.length - 4}
                        </Badge>
                      )}
                    </div>

                    {/* 预约按钮 */}
                    <Button 
                      className="w-full mt-4 bg-[#4A5568] hover:bg-[#2D3748]"
                      onClick={(e) => {
                        e.preventDefault();
                        window.location.href = `/venues/${venue.id}`;
                      }}
                    >
                      立即预约
                    </Button>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
