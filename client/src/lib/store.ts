/**
 * 数据存储层 - 使用 LocalStorage 模拟数据库
 * 设计风格：江南水乡诗意
 */

// ==================== 类型定义 ====================

export interface Activity {
  id: string;
  title: string;
  category: '自然探索' | '人文历史' | '科技实践' | '亲子互动' | '户外拓展';
  duration: '半日' | '一日' | '两日' | '多日';
  price: number;
  ageRange: string;
  maxParticipants: number;
  currentParticipants: number;
  remainingSpots: number; // 剩余名额
  rating: number;
  coverImage: string;
  description: string;
  schedule: { time: string; content: string }[];
  teachers: { name: string; title: string; avatar: string }[];
  includes: string[];
  excludes: string[];
  location: string;
  safetyNotes: string[];
  status: 'published' | 'draft' | 'offline';
  startDate?: string; // 活动开始日期
  endDate?: string; // 活动结束日期
  createdAt: string;
  updatedAt: string;
}

export interface Venue {
  id: string;
  name: string;
  type: '户外营地' | '会议室' | '展厅' | '实验室' | '其他';
  capacity: string;
  pricePerDay: number;
  rating: number;
  coverImage: string;
  description: string;
  address: string;
  facilities: string[];
  openTime: string;
  bookingRules: string[];
  usageRules: string[];
  status: 'published' | 'draft' | 'offline';
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  name: string;
  age: number;
  idCard: string;
  phone: string;
  emergencyContact: string;
  emergencyPhone: string;
}

export interface Order {
  id: string;
  type: 'activity' | 'venue';
  itemId: string;
  itemName: string;
  itemImage: string;
  userId: string;
  userName: string;
  userPhone: string;
  date: string;
  timeSlot?: string;
  participants?: Participant[];
  participantCount: number;
  totalPrice: number;
  status: 'pending' | 'paid' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod?: 'wechat' | 'alipay';
  paymentTime?: string;
  notes?: string;
  activityStartTime?: string; // 活动开始时间
  activityEndTime?: string; // 活动结束时间
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  memberLevel: '普通会员' | '银卡会员' | '金卡会员';
  points: number;
  coupons: number;
  activityCount: number;
  favorites: { type: 'activity' | 'venue'; id: string }[];
  contacts: Participant[];
  createdAt: string;
}

export interface Message {
  id: string;
  userId: string;
  title: string;
  content: string;
  type: 'system' | 'order' | 'activity' | 'promotion';
  read: boolean;
  createdAt: string;
}

// ==================== 初始数据 ====================

const initialActivities: Activity[] = [
  {
    id: 'act-001',
    title: '竹林探秘 · 水生态观察',
    category: '自然探索',
    duration: '半日',
    price: 168,
    ageRange: '6-12岁',
    maxParticipants: 20,
    currentParticipants: 8,
    remainingSpots: 12,
    rating: 4.9,
    startDate: '2026-02-15T08:30:00Z',
    endDate: '2026-02-15T12:00:00Z',
    coverImage: '/images/activity-bamboo.png',
    description: '走进千年竹海，探索水生态奥秘。在专业导师带领下，观察水生动植物，了解古人治水智慧，体验传统竹艺制作。',
    schedule: [
      { time: '08:30-09:00', content: '集合签到，领取研学手册' },
      { time: '09:00-10:30', content: '竹林徒步，认识竹类品种' },
      { time: '10:30-11:30', content: '水生态观察，记录发现' },
      { time: '11:30-12:00', content: '总结分享，颁发证书' }
    ],
    teachers: [
      { name: '李明远', title: '生态学博士', avatar: '' },
      { name: '王晓竹', title: '自然教育导师', avatar: '' }
    ],
    includes: ['专业导师', '研学手册', '观察工具', '证书', '保险'],
    excludes: ['交通费用', '午餐'],
    location: '竹林湖畔营地',
    safetyNotes: ['请穿着舒适运动鞋', '携带防蚊用品', '听从导师指挥'],
    status: 'published',
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-20T10:30:00Z'
  },
  {
    id: 'act-002',
    title: '古堰文化 · 历史研学营',
    category: '人文历史',
    duration: '一日',
    price: 268,
    ageRange: '8-15岁',
    maxParticipants: 15,
    currentParticipants: 7,
    remainingSpots: 8,
    rating: 4.8,
    startDate: '2026-02-20T08:00:00Z',
    endDate: '2026-02-20T16:00:00Z',
    coverImage: '/images/activity-waterway.png',
    description: '探访千年古堰遗址，聆听治水传奇故事。通过实地考察、文献研读、模型制作，深入了解中国古代水利工程的伟大智慧。',
    schedule: [
      { time: '08:00-08:30', content: '集合出发' },
      { time: '09:00-11:00', content: '古堰遗址参观讲解' },
      { time: '11:00-12:00', content: '水利模型制作' },
      { time: '12:00-13:30', content: '午餐休息' },
      { time: '13:30-15:30', content: '文献研读与讨论' },
      { time: '15:30-16:00', content: '成果展示与总结' }
    ],
    teachers: [
      { name: '张文渊', title: '历史学教授', avatar: '' },
      { name: '陈水利', title: '水利工程专家', avatar: '' }
    ],
    includes: ['专业导师', '午餐', '材料费', '门票', '保险'],
    excludes: ['交通费用'],
    location: '古堰文化展厅',
    safetyNotes: ['请准时集合', '携带笔记本', '保护文物古迹'],
    status: 'published',
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-18T14:20:00Z'
  },
  {
    id: 'act-003',
    title: '水利科技 · 动手实践课',
    category: '科技实践',
    duration: '半日',
    price: 198,
    ageRange: '10-16岁',
    maxParticipants: 25,
    currentParticipants: 10,
    remainingSpots: 15,
    rating: 4.9,
    startDate: '2026-02-10T14:00:00Z',
    endDate: '2026-02-10T17:00:00Z',
    coverImage: '/images/activity-culture.png',
    description: '结合STEM教育理念，通过动手实验了解水力学原理。设计制作简易水车、水闸模型，感受科技与传统的完美融合。',
    schedule: [
      { time: '14:00-14:30', content: '课程导入，原理讲解' },
      { time: '14:30-16:00', content: '动手制作水利模型' },
      { time: '16:00-16:30', content: '模型测试与优化' },
      { time: '16:30-17:00', content: '成果展示与评比' }
    ],
    teachers: [
      { name: '刘工程', title: '机械工程师', avatar: '' }
    ],
    includes: ['专业导师', '材料包', '工具', '证书'],
    excludes: ['交通费用', '餐饮'],
    location: '传统书院教室',
    safetyNotes: ['注意工具使用安全', '穿着不怕脏的衣服'],
    status: 'published',
    createdAt: '2024-01-12T08:00:00Z',
    updatedAt: '2024-01-19T09:15:00Z'
  },
  {
    id: 'act-004',
    title: '星空露营 · 户外研学夜',
    category: '户外拓展',
    duration: '两日',
    price: 328,
    ageRange: '8-18岁',
    maxParticipants: 10,
    currentParticipants: 4,
    remainingSpots: 6,
    rating: 5,
    startDate: '2026-02-28T18:00:00Z',
    endDate: '2026-03-02T08:00:00Z',
    coverImage: '/images/activity-stargazing.png',
    description: '在竹林湖畔搭建营地，体验传统野外生存技能。夜观星象，学习古人观星智慧，感受天人合一的自然哲学。',
    schedule: [
      { time: '第一天 15:00', content: '集合，搭建营地' },
      { time: '第一天 17:00', content: '野外生存技能学习' },
      { time: '第一天 19:00', content: '篝火晚会' },
      { time: '第一天 21:00', content: '星空观测' },
      { time: '第二天 06:00', content: '日出观赏' },
      { time: '第二天 08:00', content: '早餐，收拾营地' },
      { time: '第二天 10:00', content: '总结分享，返程' }
    ],
    teachers: [
      { name: '赵野外', title: '户外教练', avatar: '' },
      { name: '孙星辰', title: '天文爱好者', avatar: '' }
    ],
    includes: ['专业导师', '帐篷装备', '餐饮', '天文望远镜', '保险'],
    excludes: ['个人洗漱用品', '睡袋（可租赁）'],
    location: '竹林湖畔营地',
    safetyNotes: ['携带保暖衣物', '听从教练指挥', '注意防火安全'],
    status: 'published',
    createdAt: '2024-01-08T08:00:00Z',
    updatedAt: '2024-01-22T11:00:00Z'
  }
];

const initialVenues: Venue[] = [
  {
    id: 'ven-001',
    name: '竹林湖畔营地',
    type: '户外营地',
    capacity: '50-100人',
    pricePerDay: 500,
    rating: 4.8,
    coverImage: '/images/venue-camp.png',
    description: '位于竹林深处的湖畔营地，环境清幽，设施完善。可开展露营、团建、研学等多种活动。',
    address: '水渠镇竹林路88号',
    facilities: ['帐篷区', '篝火场地', '卫生间', '停车场', '饮水点', '急救站'],
    openTime: '全年开放，08:00-22:00',
    bookingRules: ['需提前3天预约', '20人以上需审核', '押金500元'],
    usageRules: ['禁止明火（指定区域除外）', '保持环境整洁', '22:00后保持安静'],
    status: 'published',
    createdAt: '2024-01-01T08:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'ven-002',
    name: '古堰文化展厅',
    type: '展厅',
    capacity: '30-50人',
    pricePerDay: 800,
    rating: 4.9,
    coverImage: '/images/venue-hall.png',
    description: '展示千年水利文化的专业展厅，配备多媒体设备，可举办讲座、展览、研学活动。',
    address: '水渠镇文化路168号',
    facilities: ['投影设备', '音响系统', '空调', '讲解服务', '茶歇区'],
    openTime: '周二至周日，09:00-17:00',
    bookingRules: ['需提前5天预约', '团体参观需预约讲解'],
    usageRules: ['禁止触摸展品', '禁止使用闪光灯', '保持安静'],
    status: 'published',
    createdAt: '2024-01-02T08:00:00Z',
    updatedAt: '2024-01-16T14:30:00Z'
  },
  {
    id: 'ven-003',
    name: '传统书院教室',
    type: '会议室',
    capacity: '20-40人',
    pricePerDay: 600,
    rating: 4.7,
    coverImage: '/images/venue-classroom.png',
    description: '仿古书院风格的多功能教室，适合开展国学课程、手工体验、小型会议等活动。',
    address: '水渠镇书院巷12号',
    facilities: ['投影设备', '音响', '空调', '茶具', '文房四宝'],
    openTime: '周一至周日，08:00-18:00',
    bookingRules: ['需提前2天预约', '可按半日租赁'],
    usageRules: ['爱护古典家具', '禁止饮食（茶水除外）'],
    status: 'published',
    createdAt: '2024-01-03T08:00:00Z',
    updatedAt: '2024-01-17T09:45:00Z'
  }
];

const initialOrders: Order[] = [
  {
    id: 'ORD20240101001',
    type: 'activity',
    itemId: 'act-001',
    itemName: '竹林探秘 · 水生态观察',
    itemImage: '/images/activity-bamboo.png',
    userId: 'user-001',
    userName: '张三',
    userPhone: '138****8888',
    date: '2024-02-15',
    timeSlot: '09:00-12:00',
    participants: [
      { name: '张小明', age: 8, idCard: '330***********1234', phone: '13812345678', emergencyContact: '张三', emergencyPhone: '13812345678' },
      { name: '张小红', age: 10, idCard: '330***********5678', phone: '13812345678', emergencyContact: '张三', emergencyPhone: '13812345678' }
    ],
    participantCount: 2,
    totalPrice: 336,
    status: 'pending',
    createdAt: '2024-01-25T10:30:00Z',
    updatedAt: '2024-01-25T10:30:00Z'
  },
  {
    id: 'ORD20240101002',
    type: 'venue',
    itemId: 'ven-002',
    itemName: '古堰文化展厅',
    itemImage: '/images/venue-hall.png',
    userId: 'user-001',
    userName: '李四',
    userPhone: '139****9999',
    date: '2024-02-20',
    timeSlot: '09:00-17:00',
    participantCount: 30,
    totalPrice: 800,
    status: 'paid',
    paymentMethod: 'wechat',
    paymentTime: '2024-01-26T14:20:00Z',
    notes: '需要讲解服务',
    createdAt: '2024-01-26T14:00:00Z',
    updatedAt: '2024-01-26T14:20:00Z'
  },
  {
    id: 'ORD20240101003',
    type: 'activity',
    itemId: 'act-004',
    itemName: '星空露营 · 户外研学夜',
    itemImage: '/images/activity-stargazing.png',
    userId: 'user-001',
    userName: '王五',
    userPhone: '137****7777',
    date: '2024-02-28',
    participantCount: 1,
    totalPrice: 328,
    status: 'completed',
    paymentMethod: 'wechat',
    paymentTime: '2024-01-20T09:00:00Z',
    createdAt: '2024-01-20T08:30:00Z',
    updatedAt: '2024-02-28T18:00:00Z'
  }
];

const initialUser: User = {
  id: 'user-001',
  name: '研学爱好者',
  phone: '138****8888',
  avatar: '',
  memberLevel: '金卡会员',
  points: 1280,
  coupons: 5,
  activityCount: 12,
  favorites: [
    { type: 'activity', id: 'act-001' },
    { type: 'venue', id: 'ven-001' }
  ],
  contacts: [],
  createdAt: '2023-06-01T08:00:00Z'
};

const initialMessages: Message[] = [
  {
    id: 'msg-001',
    userId: 'user-001',
    title: '活动提醒',
    content: '您报名的"竹林探秘 · 水生态观察"活动将于明天上午9:00开始，请准时到达竹林湖畔营地。',
    type: 'activity',
    read: false,
    createdAt: '2024-01-27T18:00:00Z'
  },
  {
    id: 'msg-002',
    userId: 'user-001',
    title: '支付成功',
    content: '您的订单ORD20240101002已支付成功，金额¥800。',
    type: 'order',
    read: true,
    createdAt: '2024-01-26T14:20:00Z'
  },
  {
    id: 'msg-003',
    userId: 'user-001',
    title: '新活动上线',
    content: '春季研学季来啦！多款新活动上线，会员专享9折优惠。',
    type: 'promotion',
    read: false,
    createdAt: '2024-01-25T10:00:00Z'
  }
];

// ==================== 存储工具函数 ====================

const STORAGE_KEYS = {
  ACTIVITIES: 'kaiyan_activities',
  VENUES: 'kaiyan_venues',
  ORDERS: 'kaiyan_orders',
  USER: 'kaiyan_user',
  MESSAGES: 'kaiyan_messages',
  ADMIN_LOGGED_IN: 'kaiyan_admin_logged_in'
};

function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Error reading from localStorage:', e);
  }
  return defaultValue;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
}

// ==================== 初始化数据 ====================

export function initializeData(): void {
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
    saveToStorage(STORAGE_KEYS.ACTIVITIES, initialActivities);
  }
  if (!localStorage.getItem(STORAGE_KEYS.VENUES)) {
    saveToStorage(STORAGE_KEYS.VENUES, initialVenues);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    saveToStorage(STORAGE_KEYS.ORDERS, initialOrders);
  }
  if (!localStorage.getItem(STORAGE_KEYS.USER)) {
    saveToStorage(STORAGE_KEYS.USER, initialUser);
  }
  if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
    saveToStorage(STORAGE_KEYS.MESSAGES, initialMessages);
  }
}

// ==================== 活动相关操作 ====================

export function getActivities(): Activity[] {
  return getFromStorage(STORAGE_KEYS.ACTIVITIES, initialActivities);
}

export function getPublishedActivities(): Activity[] {
  return getActivities().filter(a => a.status === 'published');
}

export function getActivityById(id: string): Activity | undefined {
  return getActivities().find(a => a.id === id);
}

export function createActivity(activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>): Activity {
  const activities = getActivities();
  const newActivity: Activity = {
    ...activity,
    id: `act-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  activities.push(newActivity);
  saveToStorage(STORAGE_KEYS.ACTIVITIES, activities);
  return newActivity;
}

export function updateActivity(id: string, updates: Partial<Activity>): Activity | undefined {
  const activities = getActivities();
  const index = activities.findIndex(a => a.id === id);
  if (index === -1) return undefined;
  
  activities[index] = {
    ...activities[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  saveToStorage(STORAGE_KEYS.ACTIVITIES, activities);
  return activities[index];
}

export function deleteActivity(id: string): boolean {
  const activities = getActivities();
  const filtered = activities.filter(a => a.id !== id);
  if (filtered.length === activities.length) return false;
  saveToStorage(STORAGE_KEYS.ACTIVITIES, filtered);
  return true;
}

// ==================== 场地相关操作 ====================

export function getVenues(): Venue[] {
  return getFromStorage(STORAGE_KEYS.VENUES, initialVenues);
}

export function getPublishedVenues(): Venue[] {
  return getVenues().filter(v => v.status === 'published');
}

export function getVenueById(id: string): Venue | undefined {
  return getVenues().find(v => v.id === id);
}

export function createVenue(venue: Omit<Venue, 'id' | 'createdAt' | 'updatedAt'>): Venue {
  const venues = getVenues();
  const newVenue: Venue = {
    ...venue,
    id: `ven-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  venues.push(newVenue);
  saveToStorage(STORAGE_KEYS.VENUES, venues);
  return newVenue;
}

export function updateVenue(id: string, updates: Partial<Venue>): Venue | undefined {
  const venues = getVenues();
  const index = venues.findIndex(v => v.id === id);
  if (index === -1) return undefined;
  
  venues[index] = {
    ...venues[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  saveToStorage(STORAGE_KEYS.VENUES, venues);
  return venues[index];
}

export function deleteVenue(id: string): boolean {
  const venues = getVenues();
  const filtered = venues.filter(v => v.id !== id);
  if (filtered.length === venues.length) return false;
  saveToStorage(STORAGE_KEYS.VENUES, filtered);
  return true;
}

// ==================== 订单相关操作 ====================

export function getOrders(): Order[] {
  return getFromStorage(STORAGE_KEYS.ORDERS, initialOrders);
}

export function getOrderById(id: string): Order | undefined {
  return getOrders().find(o => o.id === id);
}

export function getOrdersByStatus(status: Order['status']): Order[] {
  return getOrders().filter(o => o.status === status);
}

export function getOrdersByType(type: Order['type']): Order[] {
  return getOrders().filter(o => o.type === type);
}

export function createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Order {
  const orders = getOrders();
  const newOrder: Order = {
    ...order,
    id: `ORD${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(orders.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  orders.unshift(newOrder);
  saveToStorage(STORAGE_KEYS.ORDERS, orders);
  return newOrder;
}

export function updateOrder(id: string, updates: Partial<Order>): Order | undefined {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return undefined;
  
  orders[index] = {
    ...orders[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  saveToStorage(STORAGE_KEYS.ORDERS, orders);
  return orders[index];
}

export function deleteOrder(id: string): boolean {
  const orders = getOrders();
  const filtered = orders.filter(o => o.id !== id);
  if (filtered.length === orders.length) return false;
  saveToStorage(STORAGE_KEYS.ORDERS, filtered);
  return true;
}

// ==================== 用户相关操作 ====================

export function getUser(): User {
  return getFromStorage(STORAGE_KEYS.USER, initialUser);
}

export function updateUser(updates: Partial<User>): User {
  const user = getUser();
  const updatedUser = { ...user, ...updates };
  saveToStorage(STORAGE_KEYS.USER, updatedUser);
  return updatedUser;
}

export function addFavorite(type: 'activity' | 'venue', id: string): void {
  const user = getUser();
  if (!user.favorites.some(f => f.type === type && f.id === id)) {
    user.favorites.push({ type, id });
    saveToStorage(STORAGE_KEYS.USER, user);
  }
}

export function removeFavorite(type: 'activity' | 'venue', id: string): void {
  const user = getUser();
  user.favorites = user.favorites.filter(f => !(f.type === type && f.id === id));
  saveToStorage(STORAGE_KEYS.USER, user);
}

export function isFavorite(type: 'activity' | 'venue', id: string): boolean {
  const user = getUser();
  return user.favorites.some(f => f.type === type && f.id === id);
}

// ==================== 消息相关操作 ====================

export function getMessages(): Message[] {
  return getFromStorage(STORAGE_KEYS.MESSAGES, initialMessages);
}

export function getUnreadCount(): number {
  return getMessages().filter(m => !m.read).length;
}

export function markAsRead(id: string): void {
  const messages = getMessages();
  const message = messages.find(m => m.id === id);
  if (message) {
    message.read = true;
    saveToStorage(STORAGE_KEYS.MESSAGES, messages);
  }
}

export function markAllAsRead(): void {
  const messages = getMessages();
  messages.forEach(m => m.read = true);
  saveToStorage(STORAGE_KEYS.MESSAGES, messages);
}

// ==================== 管理员相关操作 ====================

export function isAdminLoggedIn(): boolean {
  return getFromStorage(STORAGE_KEYS.ADMIN_LOGGED_IN, false);
}

export function adminLogin(username: string, password: string): boolean {
  if (username === 'admin' && password === 'admin123') {
    saveToStorage(STORAGE_KEYS.ADMIN_LOGGED_IN, true);
    return true;
  }
  return false;
}

export function adminLogout(): void {
  saveToStorage(STORAGE_KEYS.ADMIN_LOGGED_IN, false);
}

// ==================== 统计数据 ====================

export function getStatistics() {
  const orders = getOrders();
  const activities = getActivities();
  const venues = getVenues();
  
  const totalRevenue = orders
    .filter(o => o.status === 'paid' || o.status === 'completed')
    .reduce((sum, o) => sum + o.totalPrice, 0);
  
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const paidOrders = orders.filter(o => o.status === 'paid').length;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
  
  return {
    totalOrders: orders.length,
    totalActivities: activities.length,
    totalVenues: venues.length,
    totalRevenue,
    ordersByStatus: {
      pending: pendingOrders,
      paid: paidOrders,
      completed: completedOrders,
      cancelled: cancelledOrders
    }
  };
}

// 生成唯一ID
export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ==================== 支付和名额管理 ====================

export function payOrder(orderId: string): Order | undefined {
  const order = getOrderById(orderId);
  if (!order) return undefined;
  
  // 更新订单状态为已付款
  const updatedOrder = updateOrder(orderId, { 
    status: 'paid',
    paymentTime: new Date().toISOString()
  });
  
  if (!updatedOrder) return undefined;
  
  // 扣减活动或场地的剩余名额
  if (order.type === 'activity') {
    const activity = getActivityById(order.itemId);
    if (activity && activity.remainingSpots > 0) {
      updateActivity(order.itemId, {
        remainingSpots: activity.remainingSpots - order.participantCount,
        currentParticipants: activity.currentParticipants + order.participantCount
      });
    }
  }
  
  return updatedOrder;
}

// 检查并自动更新订单状态（基于活动时间）
export function syncOrderStatuses(): void {
  const orders = getOrders();
  const now = new Date();
  let updated = false;
  
  orders.forEach(order => {
    if ((order.status === 'paid' || order.status === 'confirmed') && order.activityStartTime) {
      const startTime = new Date(order.activityStartTime);
      if (now >= startTime && (order.status === 'paid' || order.status === 'confirmed')) {
        order.status = 'in_progress';
        order.updatedAt = new Date().toISOString();
        updated = true;
      }
    }
    
    if (order.status === 'in_progress' && order.activityEndTime) {
      const endTime = new Date(order.activityEndTime);
      if (now >= endTime) {
        order.status = 'completed';
        order.updatedAt = new Date().toISOString();
        updated = true;
      }
    }
  });
  
  if (updated) {
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
  }
}
