import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import BottomNav from "./components/BottomNav";
import { useEffect } from "react";
import { initializeData } from "./lib/store";

// 用户端页面
import Home from "./pages/Home";
import Activities from "./pages/Activities";
import ActivityDetail from "./pages/ActivityDetail";
import Venues from "./pages/Venues";
import VenueDetail from "./pages/VenueDetail";
import Enroll from "./pages/Enroll";
import Payment from "./pages/Payment";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Profile from "./pages/Profile";
import Messages from "./pages/Messages";
import Favorites from "./pages/Favorites";

// 管理后台页面
import AdminLogin from "./pages/admin/AdminLogin";
import Dashboard from "./pages/admin/Dashboard";
import OrdersManage from "./pages/admin/OrdersManage";
import ActivitiesManage from "./pages/admin/ActivitiesManage";
import ActivityEdit from "./pages/admin/ActivityEdit";
import VenuesManage from "./pages/admin/VenuesManage";
import VenueEdit from "./pages/admin/VenueEdit";

// 需要显示底部导航的路径
const showBottomNavPaths = ['/', '/activities', '/venues', '/orders', '/profile'];

function Router() {
  return (
    <Switch>
      {/* 用户端路由 */}
      <Route path="/" component={Home} />
      <Route path="/activities" component={Activities} />
      <Route path="/activities/:id" component={ActivityDetail} />
      <Route path="/venues" component={Venues} />
      <Route path="/venues/:id" component={VenueDetail} />
      <Route path="/enroll/:type/:id" component={Enroll} />
      <Route path="/payment/:orderId" component={Payment} />
      <Route path="/orders" component={Orders} />
      <Route path="/orders/:id" component={OrderDetail} />
      <Route path="/profile" component={Profile} />
      <Route path="/messages" component={Messages} />
      <Route path="/favorites" component={Favorites} />
      
      {/* 管理后台路由 */}
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/dashboard" component={Dashboard} />
      <Route path="/admin/orders" component={OrdersManage} />
      <Route path="/admin/orders/:id" component={OrdersManage} />
      <Route path="/admin/activities" component={ActivitiesManage} />
      <Route path="/admin/activities/:id" component={ActivityEdit} />
      <Route path="/admin/venues" component={VenuesManage} />
      <Route path="/admin/venues/:id" component={VenueEdit} />
      
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [location] = useLocation();
  
  // 初始化数据
  useEffect(() => {
    initializeData();
  }, []);

  // 判断是否显示底部导航
  const shouldShowBottomNav = showBottomNavPaths.includes(location);

  return (
    <>
      <Router />
      {shouldShowBottomNav && <BottomNav />}
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <AppContent />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
