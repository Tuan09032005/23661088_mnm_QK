import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "./supabaseClient";
import { useCart } from "./CartContext";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data, error } = await supabase
          .from("product1")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;
        setProduct(data);
        // build gallery: prefer `images` array if present, otherwise fall back to `image`
        const imgs = (data && data.images && Array.isArray(data.images) && data.images.length)
          ? data.images
          : data && data.image
            ? [data.image]
            : [];
        setGallery(imgs);
      } catch (err) {
        console.error("Lỗi khi lấy dữ liệu sản phẩm:", err.message);
      }
    };

    fetchProduct();
  }, [id]);

  if (!product) {
    return (
      <div style={{ textAlign: "center", marginTop: "40px" }}>
        <p>Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }
  return (
    <div className="product-detail-page" style={{ padding: 20 }}>
      <style>{`
        .pd-container{ max-width:1100px; margin: 28px auto; background:#fff; border-radius:12px; padding:18px; box-shadow:0 12px 40px rgba(15,23,42,0.06); }
        .pd-back{ display:inline-flex; align-items:center; gap:8px; padding:8px 12px; border-radius:10px; border:none; background:#f1f5f9; cursor:pointer; color:#0f172a; }
        .pd-grid{ display:grid; grid-template-columns: 1fr 1fr; gap:28px; align-items:start; }
        .pd-gallery{ background:linear-gradient(180deg,#fbfdff,#ffffff); padding:12px; border-radius:12px; display:flex; flex-direction:column; gap:12px; }
        .pd-main-img{ width:100%; height:420px; object-fit:contain; border-radius:10px; background:#fff; display:block; transition: transform 420ms ease, box-shadow 420ms ease; }
        .pd-thumbs{ display:flex; gap:8px; margin-top:6px; }
        .pd-thumb{ width:72px; height:72px; border-radius:8px; overflow:hidden; border:2px solid transparent; cursor:pointer; transition: transform 200ms ease, border-color 160ms ease; }
        .pd-thumb img{ width:100%; height:100%; object-fit:cover; }
        .pd-thumb.active{ border-color:#007bff; transform: translateY(-6px); }

        .pd-info h1{ margin:0 0 8px 0; font-size:22px; }
        .pd-badge{ display:inline-block; padding:6px 10px; background:#eef2ff; color:#3730a3; border-radius:999px; font-weight:700; margin-bottom:10px; }
        .pd-price{ font-size:28px; color:#ef4444; font-weight:800; margin:8px 0; }
        .pd-meta{ color:#64748b; margin-bottom:12px; }
        .pd-desc{ color:#334155; line-height:1.6; margin-bottom:18px; }
        .pd-actions{ display:flex; gap:12px; align-items:center; margin-top:8px; }
        .pd-qty{ display:flex; align-items:center; gap:8px; background:#f8fafc; padding:6px; border-radius:8px; }
        .pd-qty button{ border:none; background:transparent; cursor:pointer; font-size:18px; padding:6px 8px; }
        .pd-add{ background:linear-gradient(90deg,#007bff,#0062d6); color:#fff; border:none; padding:12px 16px; border-radius:10px; cursor:pointer; font-weight:800; box-shadow:0 12px 30px rgba(0,99,255,0.14); }
        .pd-specs{ margin-top:18px; background:#fbfdff; padding:12px; border-radius:10px; }
        @media (max-width:880px){ .pd-grid{ grid-template-columns: 1fr; } .pd-main-img{ height:360px; } }
      `}</style>

      <div className="pd-container">
        <button className="pd-back" onClick={() => navigate(-1)}>← Quay lại</button>

        <div className="pd-grid">
          {/* Gallery */}
          <div className="pd-gallery">
            <img
              src={gallery[activeIdx] || product.image}
              alt={product.title}
              className="pd-main-img"
            />

            <div className="pd-thumbs">
              {(gallery && gallery.length ? gallery : [product.image]).map((src, i) => (
                <div key={i} className={`pd-thumb ${i === activeIdx ? 'active' : ''}`} onClick={() => setActiveIdx(i)}>
                  <img src={src} alt={`thumb-${i}`} />
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="pd-info">
            {product.category && <div className="pd-badge">{product.category}</div>}
            <h1>{product.title}</h1>
            <div className="pd-price">${product.price}</div>
            <div className="pd-meta">⭐ {product.rating_rate || 0} · {product.rating_count || 0} đánh giá · SKU: {product.id}</div>

            <div className="pd-desc">{product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}</div>

            <div className="pd-actions">
              <div className="pd-qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <div style={{ minWidth: 28, textAlign: 'center', fontWeight:700 }}>{qty}</div>
                <button onClick={() => setQty((q) => q + 1)}>+</button>
              </div>

              <button
                className="pd-add"
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart({ ...product, qty });
                  setAdded(true);
                  setTimeout(() => setAdded(false), 1600);
                }}
              >
                🛒 Thêm vào giỏ
              </button>

              {added && <div style={{ color: '#059669', fontWeight:700 }}>Đã thêm vào giỏ!</div>}
            </div>

            <div className="pd-specs">
              <strong>Thông số:</strong>
              <ul style={{ margin: '8px 0 0 18px' }}>
                {product.brand && <li>Thương hiệu: {product.brand}</li>}
                {product.stock !== undefined && <li>Tồn kho: {product.stock}</li>}
                {product.weight && <li>Trọng lượng: {product.weight}</li>}
                <li>Loại: {product.category || 'Chung'}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
