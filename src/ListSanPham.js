import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import { useNavigate } from "react-router-dom";
import { useCart } from "./CartContext"; // ⭐ Import để dùng addToCart

const ListSanPham = () => {
  const [listProduct, setListProduct] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [category, setCategory] = useState("");

  const navigate = useNavigate();
  const { addToCart } = useCart(); // ⭐ Lấy addToCart từ context

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        // Request only the fields we need and limit to reduce payload
        const { data, error } = await supabase
          .from("product1")
          .select("id,title,price,image,category")
          .order("id", { ascending: false })
          .limit(50);

        if (error) {
          console.error("Supabase error:", error.message);
          if (!mounted) return;
          setError("Không thể tải dữ liệu từ Supabase: " + error.message);
          return;
        }

        if (!mounted) return;

        if (Array.isArray(data) && data.length > 0) {
          setListProduct(data);
          setError(null);
        } else {
          // No products is not necessarily an error for the UI — show empty list
          setListProduct([]);
          setError(null);
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu:", err.message || err);
        if (!mounted) return;
        setError("Không thể tải dữ liệu từ Supabase.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  const handleAddToCart = (e, product) => {
    e.stopPropagation(); // ⛔ Chặn navigate khi bấm nút
    addToCart(product);
    alert(`🛒 Đã thêm "${product.title}" vào giỏ hàng!`);
  };

  if (loading) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  // Client-side filtering (search by title and price range)
  const filteredProducts = listProduct.filter((product) => {
    const title = (product.title || "").toString().toLowerCase();
    const q = (search || "").toLowerCase();
    if (q && !title.includes(q)) return false;

    const price = parseFloat(product.price) || 0;
    if (minPrice !== "" && !isNaN(parseFloat(minPrice)) && price < parseFloat(minPrice)) return false;
    if (maxPrice !== "" && !isNaN(parseFloat(maxPrice)) && price > parseFloat(maxPrice)) return false;
    if (category && product.category !== category) return false;
    return true;
  });

  // derive unique categories from loaded products
  const categories = Array.from(new Set(listProduct.map((p) => (p.category || "")).filter(Boolean)));

  return (
    <div style={{ padding: "24px" }}>
      {/* 🔥 Banner */}
      {/* 🔥 Hero banner (new layout) */}
      <div className="hero-banner" role="region" aria-label="Promotional banner" style={{ marginBottom: 20 }}>
        <div
          className="hero-bg"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1600&q=80')`,
          }}
        />
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>Siêu ưu đãi hôm nay</h1>
          <p>Khuyến mãi lớn cho sản phẩm chọn lọc — chỉ trong thời gian có hạn.</p>
          <button
            onClick={() => navigate('/products')}
            className="hero-cta"
          >
            Mua ngay
          </button>
        </div>
      </div>

      <h2 style={{ marginBottom: "16px" }}> Danh sách sản phẩm</h2>

      {/* Inline styles for animations and card styling */}
      <style>{`
        .product-card{
          border: 1px solid #e6e9ee;
          border-radius: 12px;
          padding: 12px 14px;
          text-align: center;
          background: #fff;
          box-shadow: 0 6px 18px rgba(22,30,50,0.06);
          transition: transform 320ms cubic-bezier(.2,.9,.3,1), box-shadow 320ms ease, opacity 300ms ease;
          cursor: pointer;
          will-change: transform, box-shadow, opacity;
          animation: fadeInUp 420ms ease both;
        }

        .product-card:hover{
          transform: translateY(-10px) scale(1.02);
          box-shadow: 0 18px 40px rgba(22,30,50,0.12);
        }

        .product-image{
          height: 160px;
          width: 100%;
          object-fit: contain;
          border-radius: 8px;
          margin-bottom: 12px;
          transition: transform 380ms cubic-bezier(.2,.9,.3,1);
        }

        .product-card:hover .product-image{
          transform: scale(1.03) translateY(-4px);
        }

        .add-to-cart-btn{
          margin-top: 10px;
          padding: 10px;
          width: 100%;
          background: linear-gradient(180deg,#007bff,#0062d6);
          color: #fff;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 700;
          box-shadow: 0 6px 18px rgba(0,123,255,0.12);
          transition: transform 180ms ease, box-shadow 180ms ease, opacity 120ms ease;
        }

        .add-to-cart-btn:hover{ transform: translateY(-2px); box-shadow: 0 10px 28px rgba(0,123,255,0.16); }

        .category-badge{
          display: inline-block;
          padding: 4px 10px;
          border-radius: 999px;
          background: #f1f3f5;
          color: #495057;
          font-size: 12px;
          margin-bottom: 8px;
        }

        @keyframes fadeInUp{
          from{ opacity: 0; transform: translateY(8px); }
          to{ opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <style>{`
        .hero-banner{ position: relative; width: 100%; height: 320px; border-radius: 14px; overflow: hidden; }
        .hero-bg{ position: absolute; inset: 0; background-position: center; background-size: cover; filter: saturate(1.05) contrast(1.02); transform-origin: center; transition: transform 800ms ease; }
        .hero-overlay{ position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.28) 100%); }
        .hero-content{ position: relative; z-index: 2; display: flex; flex-direction: column; justify-content: center; height: 100%; padding: 28px; color: #fff; max-width: 720px; }
        .hero-content h1{ font-size: 32px; margin: 0 0 8px 0; font-weight: 800; text-shadow: 0 6px 18px rgba(0,0,0,0.35); }
        .hero-content p{ margin: 0 0 16px 0; color: rgba(255,255,255,0.92); font-size: 15px; }
        .hero-cta{ padding: 12px 18px; border-radius: 10px; background: linear-gradient(90deg,#ff7a18,#ff4b2b); color: white; border: none; font-weight: 700; cursor: pointer; box-shadow: 0 10px 30px rgba(255,74,43,0.18); transition: transform 160ms ease, box-shadow 160ms ease; }
        .hero-cta:hover{ transform: translateY(-3px); box-shadow: 0 18px 48px rgba(255,74,43,0.22); }
        .hero-banner:hover .hero-bg{ transform: scale(1.04); }

        @media (max-width: 720px){
          .hero-banner{ height: 220px; }
          .hero-content h1{ font-size: 22px; }
          .hero-content{ padding: 16px; }
        }
      `}</style>

      {/* Filter controls */}
      <div style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "center", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Tìm theo tên sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #ccc", minWidth: 200 }}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #ccc", minWidth: 160 }}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Giá từ"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #ccc", width: 120 }}
        />

        <input
          type="number"
          placeholder="đến"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #ccc", width: 120 }}
        />

        <button
          onClick={() => {
            setSearch("");
            setMinPrice("");
            setMaxPrice("");
            setCategory("");
          }}
          style={{ padding: "8px 12px", borderRadius: 6, cursor: "pointer" }}
        >
          Xóa
        </button>

        <div style={{ marginLeft: "auto", color: "#333" }}>Tìm được {filteredProducts.length} sản phẩm</div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredProducts.map((product, idx) => (
          <div
            key={product.id}
            onClick={() => navigate(`/detail/${product.id}`)}
            className="product-card"
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            <img
              src={product.image}
              alt={product.title}
              className="product-image"
              loading="lazy"
            />

            <h4 style={{ fontSize: "16px", fontWeight: "600", minHeight: "44px", marginBottom: "6px" }}>
              {product.title}
            </h4>

            {/* Category badge */}
            {product.category && (
              <div className="category-badge">{product.category}</div>
            )}

            <p style={{ color: "#e63946", fontWeight: "bold", margin: "6px 0" }}>${product.price}</p>

            {/* ⭐ Nút thêm giỏ hàng */}
            <button
              onClick={(e) => handleAddToCart(e, product)}
              className="add-to-cart-btn"
            >
              🛒 Thêm vào giỏ
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListSanPham;
