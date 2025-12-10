import "./assets/css/layout.css";
import logo from "./assets/images/SPORTSY__1_-removebg-preview.png";
import { Outlet, useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "./CartContext";

const Layout = () => {
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { cartItems } = useCart();

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    // 👇 Hiệu ứng header fade-in
    const header = document.querySelector(".header");
    if (header) header.classList.add("fade-in");

    // Shrink header on scroll
    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      setScrolled(y > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  const isAdmin = user && user.role === "admin";

  return (
    <div className="layout">
      {/* HEADER */}
      <header className={`header ${scrolled ? 'scrolled' : ''}`}>
        <div className="top-bar global-width" aria-hidden="false">
          {/* Left: logo */}
          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={logo} alt="Logo" className={`logo ${scrolled ? 'small' : ''}`} style={{ cursor: 'pointer' }} onClick={() => navigate('/')} />
            <div className="brand" style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 800, letterSpacing: '0.2px' }}>Cửa hàng Tuan</span>
              <small style={{ color: 'var(--muted)', fontSize: 12 }}>Sản phẩm chất lượng, giao hàng nhanh</small>
            </div>
          </div>

          {/* Center: primary nav */}
          <nav className="nav-primary" role="navigation">
            <ul>
              <li><Link className="nav-link" to="/">Trang chủ</Link></li>
              <li><Link className="nav-link" to="/ListSanPham">Sản phẩm</Link></li>
              {isAdmin && <li><Link className="nav-link" to="/admin/products">Quản trị</Link></li>}
              <li><Link className="nav-link" to="/About">Về chúng tôi</Link></li>
            </ul>
          </nav>

          {/* Right: actions */}
          <div className="header-right">
            <Link to="/cart" className="icon-btn nav-link" aria-label="Giỏ hàng">
              <span style={{ marginRight: 8 }}>🛒</span>
              {totalQuantity > 0 && <span className="cart-badge">{totalQuantity}</span>}
            </Link>

            {user ? (
              <div className="user-info">
                <button className="user-btn" onClick={() => navigate('/profile')}>👤 {user.username}</button>
                <button onClick={handleLogout} className="logout-btn hover-scale">Đăng xuất</button>
              </div>
            ) : (
              <Link to="/login" className="login-btn hover-scale">Đăng nhập</Link>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="footer fade-in">
        <p>© 2025 Tuan 23661088</p>
      </footer>
    </div>
  );
};

export default Layout;
