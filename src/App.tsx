import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { MainLayout, RequireAuth } from './components/layout/MainLayout';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { RestaurantDetailPage } from './pages/RestaurantDetailPage';
import { CartPage } from './pages/CartPage';
import { SchedulePage } from './pages/SchedulePage';
import { TrackingPage } from './pages/TrackingPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { GroupOrderPage } from './pages/GroupOrderPage';
import { OrdersPage } from './pages/OrdersPage';
import { InstamartPage } from './pages/InstamartPage';
import { DineoutPage } from './pages/DineoutPage';
import { ScenesPage } from './pages/ScenesPage';
import { ProfilePage } from './pages/ProfilePage';
import { OffersPage } from './pages/OffersPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route path="/" element={<MainLayout />}>
                <Route index element={<HomePage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="restaurant/:id" element={<RestaurantDetailPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="schedule" element={<SchedulePage />} />
                <Route path="tracking" element={<TrackingPage />} />
                <Route path="tracking/:orderId" element={<TrackingPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="meal-planner" element={<MealPlannerPage />} />
                <Route path="group-order" element={<GroupOrderPage />} />
                <Route path="instamart" element={<InstamartPage />} />
                <Route path="dineout" element={<DineoutPage />} />
                <Route path="scenes" element={<ScenesPage />} />
                <Route path="offers" element={<OffersPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="membership" element={<div className="container-page py-8"><h1 className="heading-2">Membership</h1></div>} />
                <Route path="wallet" element={<div className="container-page py-8"><h1 className="heading-2">Wallet</h1></div>} />
                <Route path="settings" element={<div className="container-page py-8"><h1 className="heading-2">Settings</h1></div>} />
                <Route path="help" element={<div className="container-page py-8"><h1 className="heading-2">Help & Support</h1></div>} />
              </Route>
            </Route>
            <Route path="*" element={<LoginPage />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
