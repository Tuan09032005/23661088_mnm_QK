import "./styles.css";
import "./assets/css/theme.css";
// @ts-ignore
import Home from "./Home";
// @ts-ignore
import Layout from "./Layout";

// @ts-ignore
import Chitietsanpham from "./Chitietsanpham";
// @ts-ignore

import ListProducts from "./ListProducts";
// @ts-ignore
import ListSanPham from "./ListSanPham";
// @ts-ignore
import About from "./About";
// @ts-ignore
import ListProducts_SP from "./ListProducts_SP";
// @ts-ignore
import ProductDetail from "./ProductDetail";
//@ts-ignore
import LoginPage from "./LoginPage";
//@ts-ignore
import LogoutPage from "./LogoutPage";
//@ts-ignore
import ProtectedRoute from "./ProtectedRoute";
//@ts-ignore
import ListProducts_SP_Admin from "./ListProducts_SP_Admin";

// --- IMPORT MỚI CHO GIỎ HÀNG ---
import { CartProvider } from "./CartContext"; // Context vừa sửa ở Bước 1
import CartPage from "./CartPage"; // Trang hiển thị giỏ hàng (Xem bước 3)

import { BrowserRouter, Routes, Route } from "react-router-dom";

const App = () => {
  //return <Layout />;
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<ListProducts_SP />} />
            {/* ✅ 2. Thêm Route cho Giỏ Hàng */}
            <Route path="cart" element={<CartPage />} />
  
            <Route path="sanpham/:id" element={<Chitietsanpham />} />

            <Route path="ListSanPham" element={<ListSanPham />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="About" element={<About />} />
            <Route path="detail/:id" element={<ProductDetail />} />

            {/* ✅ Trang đăng xuất */}
            <Route path="logout" element={<LogoutPage />} />

            {/* ✅ Trang quản trị (nằm trong Layout, chỉ Admin truy cập) */}
            <Route
              path="admin/products"
              element={
                <ProtectedRoute>
                  <ListProducts_SP_Admin />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
};

export default App;
