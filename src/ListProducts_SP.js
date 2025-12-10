import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "./supabaseClient";
import { useCart } from "./CartContext";

const ListProducts_SP = () => {
  const [listProduct, setListProduct] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("product1")
          .select("*")
          .order("id", { ascending: true });
        if (error) throw error;
        setListProduct(data);
      } catch (err) {
        console.error("Lỗi khi lấy dữ liệu:", err.message);
      }
    };
    fetchProducts();
  }, []);

  // Derived categories
  const categories = [
    "All",
    ...Array.from(new Set(listProduct.map((p) => p.category).filter(Boolean))),
  ];

  // featured products (first 8)
  const featuredProducts = listProduct.slice(0, 8);

  // Client-side filtering
  const filteredProducts = listProduct.filter((p) => {
    // search by title
    const title = (p.title || "").toString().toLowerCase();
    if (search && !title.includes(search.toLowerCase())) return false;

    // category
    if (category && category !== "All") {
      if ((p.category || "") !== category) return false;
    }

    // price
    const price = parseFloat(p.price) || 0;
    if (minPrice !== "") {
      const min = parseFloat(minPrice) || 0;
      if (price < min) return false;
    }
    if (maxPrice !== "") {
      const max = parseFloat(maxPrice) || 0;
      if (price > max) return false;
    }

    return true;
  });

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addToCart(product);
    alert(`Đã thêm "${product.title}" vào giỏ hàng!`);
  };

  return (
    <div className="home-page" style={{ padding: 18 }}>

      {/* Inline styles for homepage sections and animations */}
      <style>{`
        .hero{ position: relative; display: flex; align-items: center; min-height: 340px; border-radius: 14px; overflow:hidden; margin-bottom: 22px; }
        .hero-bg{ position:absolute; inset:0; background-size:cover; background-position:center; filter: brightness(0.7) saturate(1.05); transform-origin:center; transition: transform 800ms ease; }
        .hero-overlay{ position:absolute; inset:0; background: linear-gradient(90deg, rgba(0,0,0,0.28), rgba(0,0,0,0.08)); }
        .hero-inner{ position:relative; z-index:2; padding: 28px; color: #fff; max-width: 880px; }
        .hero h1{ font-size:34px; margin:0 0 8px 0; font-weight:800; }
        .hero p { margin:0 0 18px 0; opacity:0.95; }
        .hero .cta{ padding:12px 18px; background: linear-gradient(90deg,#ff8a00,#ff385c); border:none; color:#fff; border-radius:10px; font-weight:700; cursor:pointer; box-shadow:0 12px 36px rgba(255,56,92,0.18); }
        .hero:hover .hero-bg{ transform: scale(1.04); }

        .section{ margin: 18px 0; }
        .section-title{ font-size:20px; margin: 8px 0 14px 0; font-weight:700; }

        .categories{ display:flex; gap:12px; flex-wrap:wrap; }
        .cat-card{ background:#fff; padding:12px 16px; border-radius:10px; box-shadow:0 8px 22px rgba(16,24,40,0.06); cursor:pointer; transition: transform 240ms ease, box-shadow 240ms ease; }
        .cat-card:hover{ transform: translateY(-6px); box-shadow:0 18px 44px rgba(16,24,40,0.08); }

        .featured-grid{ display:grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:18px; }
        .product-card{ background:#fff; border-radius:12px; padding:12px; box-shadow:0 10px 26px rgba(16,24,40,0.06); transition: transform 360ms cubic-bezier(.2,.9,.3,1), box-shadow 360ms ease; overflow:hidden; }
        .product-card:hover{ transform: translateY(-8px) scale(1.02); box-shadow:0 20px 50px rgba(16,24,40,0.1); }
        .product-image{ width:100%; height:160px; object-fit:contain; border-radius:8px; transition: transform 360ms ease; }
        .product-card:hover .product-image{ transform: translateY(-6px) scale(1.03); }
        .product-title{ font-size:15px; margin:8px 0; min-height:42px; font-weight:600; }
        .product-price{ color:#e63946; font-weight:700; margin-bottom:8px; }
        .btn-primary{ width:100%; padding:10px; border-radius:8px; border:none; background:linear-gradient(180deg,#007bff,#0062d6); color:#fff; font-weight:700; cursor:pointer; }

        .promo{ display:flex; gap:12px; align-items:center; padding:18px; border-radius:12px; background: linear-gradient(90deg,#f8fafc,#ffffff); box-shadow:0 12px 28px rgba(16,24,40,0.04); }

        @keyframes fadeInUp{ from{ opacity:0; transform: translateY(8px);} to{opacity:1; transform: translateY(0);} }
      `}</style>

      {/* Hero */}
      <div className="hero">
        <div className="hero-bg" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1600&q=80')` }} />
        <div className="hero-overlay" />
        <div className="hero-inner">
          <h1>Chào mừng đến với cửa hàng</h1>
          <p>Khám phá sản phẩm đa dạng, ưu đãi hấp dẫn và giao hàng nhanh chóng.</p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="cta" onClick={() => navigate('/products')}>Mua ngay</button>
            <button className="cta" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', boxShadow: 'none' }} onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}>Xem ưu đãi</button>
          </div>
        </div>
      </div>

      {/* Categories section */}
      <div className="section">
        <div className="section-title">Danh mục nổi bật</div>
        <div className="categories">
          {categories.slice(0, 6).map((c) => (
            <div key={c} className="cat-card" onClick={() => setCategory(c)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setCategory(c)}>
              {c}
            </div>
          ))}
        </div>
      </div>

      {/* Featured products */}
      <div className="section">
        <div className="section-title">Sản phẩm nổi bật</div>
        <div className="featured-grid">
          {featuredProducts.map((p, idx) => (
            <div
              key={p.id}
              className="product-card"
              style={{ animation: `fadeInUp 420ms ease both`, animationDelay: `${idx * 60}ms` }}
              onClick={() => navigate(`/detail/${p.id}`)}
            >
              <img src={p.image} alt={p.title} className="product-image" />
              <div className="product-title">{p.title}</div>
              <div className="product-price">${p.price}</div>
              <button className="btn-primary" onClick={(e) => handleAddToCart(e, p)}>🛒 Thêm vào giỏ</button>
            </div>
          ))}
        </div>
      </div>

      {/* Promo / info */}
      <div className="section">
        <div className="promo">
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0 }}>Giao hàng nhanh chóng</h3>
            <p style={{ margin: 0 }}>Miễn phí vận chuyển cho đơn hàng trên 500.000₫. Hỗ trợ đổi trả trong 7 ngày.</p>
          </div>
          <div>
            <button className="cta" onClick={() => navigate('/contact')} style={{ padding: '8px 12px' }}>Liên hệ</button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ListProducts_SP;
