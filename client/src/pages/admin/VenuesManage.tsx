/**
 * 管理后台场地管理页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { 
  Search, Plus, Eye, Edit, Trash2, Star, Users,
  ChevronLeft, ChevronRight, ToggleLeft, ToggleRight, MapPin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { getVenues, updateVenue, deleteVenue, type Venue } from '@/lib/store';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';

const statusConfig: Record<Venue['status'], { label: string; color: string }> = {
  published: { label: '已发布', color: 'bg-[#6B8E7B] text-white' },
  draft: { label: '草稿', color: 'bg-[#A0AEC0] text-white' },
  offline: { label: '已下线', color: 'bg-[#E53E3E] text-white' },
};

const ITEMS_PER_PAGE = 10;

export default function VenuesManage() {
  const [, navigate] = useLocation();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [filteredVenues, setFilteredVenues] = useState<Venue[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    loadVenues();
  }, []);

  const loadVenues = () => {
    const data = getVenues();
    setVenues(data);
    setFilteredVenues(data);
  };

  useEffect(() => {
    let result = venues;

    if (searchQuery) {
      result = result.filter(v => 
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(v => v.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      result = result.filter(v => v.type === typeFilter);
    }

    setFilteredVenues(result);
    setCurrentPage(1);
  }, [venues, searchQuery, statusFilter, typeFilter]);

  const totalPages = Math.ceil(filteredVenues.length / ITEMS_PER_PAGE);
  const paginatedVenues = filteredVenues.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleToggleStatus = (venue: Venue) => {
    const newStatus = venue.status === 'published' ? 'offline' : 'published';
    updateVenue(venue.id, { status: newStatus });
    loadVenues();
    toast.success(newStatus === 'published' ? '场地已上线' : '场地已下线');
  };

  const handleDelete = (venue: Venue) => {
    setSelectedVenue(venue);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedVenue) {
      deleteVenue(selectedVenue.id);
      loadVenues();
      toast.success('场地已删除');
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#2D3748]">场地管理</h1>
          <Button 
            className="bg-[#4A5568] hover:bg-[#2D3748]"
            onClick={() => navigate('/admin/venues/new')}
          >
            <Plus className="w-4 h-4 mr-2" />
            新增场地
          </Button>
        </div>

        {/* 筛选栏 */}
        <Card className="p-4 border-[#E2DED6] bg-white">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0AEC0]" />
                <Input
                  placeholder="搜索场地名称..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-[#E2DED6]"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32 border-[#E2DED6]">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="published">已发布</SelectItem>
                <SelectItem value="draft">草稿</SelectItem>
                <SelectItem value="offline">已下线</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32 border-[#E2DED6]">
                <SelectValue placeholder="类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="户外营地">户外营地</SelectItem>
                <SelectItem value="会议室">会议室</SelectItem>
                <SelectItem value="展厅">展厅</SelectItem>
                <SelectItem value="实验室">实验室</SelectItem>
                <SelectItem value="其他">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* 场地列表 */}
        <div className="grid gap-4">
          {paginatedVenues.map((venue, index) => (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card className="p-4 border-[#E2DED6] bg-white hover:shadow-md transition-shadow">
                <div className="flex gap-4">
                  <img
                    src={venue.coverImage}
                    alt={venue.name}
                    className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-[#2D3748] line-clamp-1">{venue.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="border-[#E2DED6] text-[#718096]">
                            {venue.type}
                          </Badge>
                          <Badge className={statusConfig[venue.status].color}>
                            {statusConfig[venue.status].label}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-lg font-bold text-[#E8B4B8]">¥{venue.pricePerDay}</p>
                        <p className="text-xs text-[#718096]">/天</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-3 text-sm text-[#718096]">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-[#C9A962]" />
                        <span>{venue.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{venue.capacity}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate max-w-[150px]">{venue.address}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 mt-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#718096]"
                        onClick={() => handleToggleStatus(venue)}
                      >
                        {venue.status === 'published' ? (
                          <>
                            <ToggleRight className="w-4 h-4 mr-1 text-[#6B8E7B]" />
                            下线
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-4 h-4 mr-1" />
                            上线
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#7BA3B8]"
                        onClick={() => window.open(`/venues/${venue.id}`, '_blank')}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        预览
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#C9A962]"
                        onClick={() => navigate(`/admin/venues/${venue.id}`)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#E53E3E]"
                        onClick={() => handleDelete(venue)}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* 空状态 */}
        {filteredVenues.length === 0 && (
          <Card className="p-12 border-[#E2DED6] bg-white text-center">
            <p className="text-[#A0AEC0]">暂无场地数据</p>
            <Button 
              className="mt-4 bg-[#4A5568] hover:bg-[#2D3748]"
              onClick={() => navigate('/admin/venues/new')}
            >
              <Plus className="w-4 h-4 mr-2" />
              新增场地
            </Button>
          </Card>
        )}

        {/* 分页 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              共 {filteredVenues.length} 条，第 {currentPage} / {totalPages} 页
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-[#E2DED6]"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-[#E2DED6]"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* 删除确认对话框 */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除</AlertDialogTitle>
              <AlertDialogDescription>
                确定要删除场地"{selectedVenue?.name}"吗？此操作不可撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction 
                className="bg-[#E53E3E] hover:bg-[#C53030]"
                onClick={confirmDelete}
              >
                删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}
