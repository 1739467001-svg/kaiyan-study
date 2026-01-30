/**
 * 管理后台订单管理页面
 * 设计风格：江南水乡诗意
 */

import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { 
  Search, Filter, Eye, Edit, Trash2, X, Check, 
  Calendar, Users, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { getOrders, updateOrder, deleteOrder, type Order } from '@/lib/store';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';

const statusConfig: Record<Order['status'], { label: string; color: string }> = {
  pending: { label: '待付款', color: 'bg-[#C9A962] text-white' },
  paid: { label: '已付款', color: 'bg-[#7BA3B8] text-white' },
  confirmed: { label: '已确认', color: 'bg-[#6B8E7B] text-white' },
  in_progress: { label: '进行中', color: 'bg-[#ED8936] text-white' },
  completed: { label: '已完成', color: 'bg-[#A0AEC0] text-white' },
  cancelled: { label: '已取消', color: 'bg-[#E53E3E] text-white' },
  refunded: { label: '已退款', color: 'bg-[#718096] text-white' },
};

const ITEMS_PER_PAGE = 10;

export default function OrdersManage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editStatus, setEditStatus] = useState<Order['status']>('pending');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = () => {
    const data = getOrders();
    setOrders(data);
    setFilteredOrders(data);
  };

  useEffect(() => {
    let result = orders;

    if (searchQuery) {
      result = result.filter(o => 
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.userName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(o => o.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      result = result.filter(o => o.type === typeFilter);
    }

    setFilteredOrders(result);
    setCurrentPage(1);
  }, [orders, searchQuery, statusFilter, typeFilter]);

  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (order: Order) => {
    setSelectedOrder(order);
    setIsDeleteDialogOpen(true);
  };

  const confirmEdit = () => {
    if (selectedOrder) {
      updateOrder(selectedOrder.id, { status: editStatus });
      loadOrders();
      toast.success('订单状态已更新');
      setIsEditDialogOpen(false);
    }
  };

  const confirmDelete = () => {
    if (selectedOrder) {
      deleteOrder(selectedOrder.id);
      loadOrders();
      toast.success('订单已删除');
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#2D3748]">订单管理</h1>
          <Badge variant="outline" className="border-[#E2DED6] text-[#718096]">
            共 {filteredOrders.length} 条
          </Badge>
        </div>

        {/* 筛选栏 */}
        <Card className="p-4 border-[#E2DED6] bg-white">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0AEC0]" />
                <Input
                  placeholder="搜索订单号、项目名称、用户..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-[#E2DED6]"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32 border-[#E2DED6]">
                <SelectValue placeholder="订单状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待付款</SelectItem>
                <SelectItem value="paid">已付款</SelectItem>
                <SelectItem value="confirmed">已确认</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
                <SelectItem value="refunded">已退款</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32 border-[#E2DED6]">
                <SelectValue placeholder="订单类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="activity">研学活动</SelectItem>
                <SelectItem value="venue">场地预约</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* 订单列表 */}
        <Card className="border-[#E2DED6] bg-white overflow-hidden">

        {/* 订单列表 - 手机端卡片视图 */}
        <div className="md:hidden space-y-3">
          {paginatedOrders.map((order) => (
            <Card key={order.id} className="p-4 border-[#E2DED6] bg-white">
              <div className="flex gap-3 mb-3">
                <img src={order.itemImage} alt={order.itemName} className="w-16 h-16 rounded object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#2D3748] line-clamp-1 text-sm">{order.itemName}</p>
                  <p className="text-xs text-[#718096] line-clamp-1">{order.id}</p>
                  <p className="text-sm text-[#2D3748] mt-1">{order.userName}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs mb-3 border-t border-[#E2DED6] pt-3">
                <div><span className="text-[#718096]">日期:</span> <span className="text-[#2D3748]">{order.date}</span></div>
                <div><span className="text-[#718096]">金额:</span> <span className="font-medium text-[#E8B4B8]">¥{order.totalPrice}</span></div>
              </div>
              <div className="flex items-center justify-between">
                <Badge className={statusConfig[order.status].color}>{statusConfig[order.status].label}</Badge>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-[#7BA3B8]" onClick={() => handleView(order)}><Eye className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-[#C9A962]" onClick={() => handleEdit(order)}><Edit className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-[#E53E3E]" onClick={() => handleDelete(order)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* 订单列表 - 桌面端表格视图 */}
        <div className="hidden md:block">
          <Card className="border-[#E2DED6] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F0EDE8]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[#4A5568]">订单信息</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[#4A5568]">用户</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[#4A5568]">日期</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[#4A5568]">金额</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[#4A5568]">状态</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-[#4A5568]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DED6]">
                  {paginatedOrders.map((order, index) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className="hover:bg-[#F0EDE8]/50"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={order.itemImage} alt={order.itemName} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-[#2D3748] line-clamp-1 text-sm">{order.itemName}</p>
                            <p className="text-xs text-[#718096] line-clamp-1">{order.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="text-[#2D3748] text-sm">{order.userName}</p>
                        <p className="text-xs text-[#718096]">{order.userPhone}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-sm text-[#718096]">
                          <Calendar className="w-4 h-4 flex-shrink-0" />
                          <span>{order.date}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-medium text-[#E8B4B8] text-sm">¥{order.totalPrice}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge className={statusConfig[order.status].color}>{statusConfig[order.status].label}</Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#7BA3B8]" onClick={() => handleView(order)}><Eye className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#C9A962]" onClick={() => handleEdit(order)}><Edit className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#E53E3E]" onClick={() => handleDelete(order)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#E2DED6]">
              <p className="text-sm text-[#718096]">
                第 {currentPage} / {totalPages} 页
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
        </Card>

        {/* 查看订单详情对话框 */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>订单详情</DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-4">
                <div className="flex gap-3">
                  <img
                    src={selectedOrder.itemImage}
                    alt={selectedOrder.itemName}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-medium text-[#2D3748]">{selectedOrder.itemName}</p>
                    <p className="text-sm text-[#718096]">{selectedOrder.id}</p>
                    <Badge className={`mt-2 ${statusConfig[selectedOrder.status].color}`}>
                      {statusConfig[selectedOrder.status].label}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[#718096]">用户</p>
                    <p className="text-[#2D3748]">{selectedOrder.userName}</p>
                  </div>
                  <div>
                    <p className="text-[#718096]">电话</p>
                    <p className="text-[#2D3748]">{selectedOrder.userPhone}</p>
                  </div>
                  <div>
                    <p className="text-[#718096]">日期</p>
                    <p className="text-[#2D3748]">{selectedOrder.date}</p>
                  </div>
                  <div>
                    <p className="text-[#718096]">时段</p>
                    <p className="text-[#2D3748]">{selectedOrder.timeSlot || '-'}</p>
                  </div>
                  <div>
                    <p className="text-[#718096]">人数</p>
                    <p className="text-[#2D3748]">{selectedOrder.participantCount}人</p>
                  </div>
                  <div>
                    <p className="text-[#718096]">金额</p>
                    <p className="text-[#E8B4B8] font-medium">¥{selectedOrder.totalPrice}</p>
                  </div>
                </div>
                {selectedOrder.notes && (
                  <div>
                    <p className="text-[#718096] text-sm">备注</p>
                    <p className="text-[#2D3748] text-sm mt-1">{selectedOrder.notes}</p>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* 编辑订单状态对话框 */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>修改订单状态</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Select value={editStatus} onValueChange={(v) => setEditStatus(v as Order['status'])}>
                <SelectTrigger className="border-[#E2DED6]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待付款</SelectItem>
                  <SelectItem value="paid">已付款</SelectItem>
                  <SelectItem value="confirmed">已确认</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                  <SelectItem value="cancelled">已取消</SelectItem>
                  <SelectItem value="refunded">已退款</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                取消
              </Button>
              <Button className="bg-[#4A5568] hover:bg-[#2D3748]" onClick={confirmEdit}>
                确认修改
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 删除确认对话框 */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除</AlertDialogTitle>
              <AlertDialogDescription>
                确定要删除订单 {selectedOrder?.id} 吗？此操作不可撤销。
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
