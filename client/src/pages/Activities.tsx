/**
 * 研学活动列表页
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { Link, useSearch } from 'wouter';
import { motion } from 'framer-motion';
import { Search, Star, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { getPublishedActivities, type Activity } from '@/lib/store';

const categories = ['全部', '自然探索', '人文历史', '科技实践', '亲子互动', '户外拓展'];
const durations = ['全部', '半日', '一日', '两日', '多日'];
const priceRanges = [
  { label: '全部', min: 0, max: Infinity },
  { label: '200以下', min: 0, max: 200 },
  { label: '200-500', min: 200, max: 500 },
  { label: '500以上', min: 500, max: Infinity },
];

export default function Activities() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialCategory = params.get('category') || '全部';

  const [activities, setActivities] = useState<Activity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedDuration, setSelectedDuration] = useState('全部');
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const loadData = () => {
      const data = getPublishedActivities();
      setActivities(data);
      setFilteredActivities(data);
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
    let result = activities;

    // 搜索过滤
    if (searchQuery) {
      result = result.filter(a => 
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 分类过滤
    if (selectedCategory !== '全部') {
      result = result.filter(a => a.category === selectedCategory);
    }

    // 时长过滤
    if (selectedDuration !== '全部') {
      result = result.filter(a => a.duration === selectedDuration);
    }

    // 价格过滤
    result = result.filter(a => 
      a.price >= selectedPriceRange.min && a.price < selectedPriceRange.max
    );

    setFilteredActivities(result);
  }, [activities, searchQuery, selectedCategory, selectedDuration, selectedPriceRange]);

  const clearFilters = () => {
    setSelectedCategory('全部');
    setSelectedDuration('全部');
    setSelectedPriceRange(priceRanges[0]);
    setSearchQuery('');
  };

  const hasActiveFilters = selectedCategory !== '全部' || selectedDuration !== '全部' || selectedPriceRange.label !== '全部';

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* 顶部搜索栏 */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2DED6] px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0AEC0]" />
            <Input
              placeholder="搜索研学活动..."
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
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="relative border-[#E2DED6]">
                <Filter className="w-4 h-4" />
                {hasActiveFilters && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#E8B4B8] rounded-full" />
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh] rounded-t-2xl">
              <SheetHeader>
                <SheetTitle className="text-[#2D3748]">筛选条件</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                {/* 主题分类 */}
                <div>
                  <h4 className="text-sm font-medium text-[#4A5568] mb-3">主题分类</h4>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <Badge
                        key={cat}
                        variant={selectedCategory === cat ? 'default' : 'outline'}
                        className={`cursor-pointer ${
                          selectedCategory === cat 
                            ? 'bg-[#4A5568] hover:bg-[#2D3748]' 
                            : 'border-[#E2DED6] text-[#718096] hover:bg-[#F0EDE8]'
                        }`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* 活动时长 */}
                <div>
                  <h4 className="text-sm font-medium text-[#4A5568] mb-3">活动时长</h4>
                  <div className="flex flex-wrap gap-2">
                    {durations.map((dur) => (
                      <Badge
                        key={dur}
                        variant={selectedDuration === dur ? 'default' : 'outline'}
                        className={`cursor-pointer ${
                          selectedDuration === dur 
                            ? 'bg-[#4A5568] hover:bg-[#2D3748]' 
                            : 'border-[#E2DED6] text-[#718096] hover:bg-[#F0EDE8]'
                        }`}
                        onClick={() => setSelectedDuration(dur)}
                      >
                        {dur}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* 价格区间 */}
                <div>
                  <h4 className="text-sm font-medium text-[#4A5568] mb-3">价格区间</h4>
                  <div className="flex flex-wrap gap-2">
                    {priceRanges.map((range) => (
                      <Badge
                        key={range.label}
                        variant={selectedPriceRange.label === range.label ? 'default' : 'outline'}
                        className={`cursor-pointer ${
                          selectedPriceRange.label === range.label 
                            ? 'bg-[#4A5568] hover:bg-[#2D3748]' 
                            : 'border-[#E2DED6] text-[#718096] hover:bg-[#F0EDE8]'
                        }`}
                        onClick={() => setSelectedPriceRange(range)}
                      >
                        {range.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex gap-3 pt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1 border-[#E2DED6]"
                    onClick={clearFilters}
                  >
                    重置
                  </Button>
                  <Button 
                    className="flex-1 bg-[#4A5568] hover:bg-[#2D3748]"
                    onClick={() => setIsFilterOpen(false)}
                  >
                    确定
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* 快捷筛选标签 */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
          {categories.slice(1).map((cat) => (
            <Badge
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              className={`cursor-pointer whitespace-nowrap ${
                selectedCategory === cat 
                  ? 'bg-[#4A5568] hover:bg-[#2D3748]' 
                  : 'border-[#E2DED6] text-[#718096] hover:bg-[#F0EDE8]'
              }`}
              onClick={() => setSelectedCategory(selectedCategory === cat ? '全部' : cat)}
            >
              {cat}
            </Badge>
          ))}
        </div>
      </div>

      {/* 活动列表 */}
      <div className="px-4 py-4 space-y-4">
        {filteredActivities.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#A0AEC0]">暂无符合条件的活动</p>
            <Button 
              variant="link" 
              className="text-[#7BA3B8] mt-2"
              onClick={clearFilters}
            >
              清除筛选条件
            </Button>
          </div>
        ) : (
          filteredActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/activities/${activity.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-all border-[#E2DED6] bg-white active:scale-[0.99]">
                  <div className="relative h-44">
                    <img
                      src={activity.coverImage}
                      alt={activity.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <Badge className="absolute top-3 left-3 bg-white/90 text-[#4A5568]">
                      {activity.category}
                    </Badge>
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="font-semibold text-white text-lg drop-shadow">{activity.title}</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center text-[#C9A962]">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm ml-1 font-medium">{activity.rating}</span>
                        </div>
                        <Badge variant="secondary" className="bg-[#F0EDE8] text-[#718096]">
                          {activity.ageRange}
                        </Badge>
                        <Badge variant="secondary" className="bg-[#F0EDE8] text-[#718096]">
                          {activity.duration}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div>
                        <span className="text-xl font-bold text-[#E8B4B8]">¥{activity.price}</span>
                        <span className="text-sm text-[#A0AEC0] ml-1">/人</span>
                      </div>
                      <div className="text-sm text-[#718096]">
                        剩余 <span className="text-[#4A5568] font-medium">{activity.maxParticipants - activity.currentParticipants}</span> 个名额
                      </div>
                    </div>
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
