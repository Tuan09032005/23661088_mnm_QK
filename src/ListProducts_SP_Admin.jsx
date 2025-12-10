import React, { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import "./assets/css/adminProducts.css";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [editingProduct, setEditingProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [query, setQuery] = useState("");

  const [newProduct, setNewProduct] = useState({
    title: "",
    price: "",
    image: "",
    rating_rate: "",
    rating_count: "",
    category: "",
  });

  // ⬇ FETCH PRODUCT LIST
  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from("product1")
      .select("*")
      .order("id", { ascending: true });

    if (!error) {
      setProducts(data);
    } else console.error(error.message);
  };

  // ⬇ FETCH UNIQUE CATEGORY LIST FROM product1
  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from("product1")
      .select("category");

    if (!error) {
      const unique = [
        ...new Set(
          data
            .map((item) => item.category)
            .filter((c) => c && c.trim() !== "")
        ),
      ];
      setCategories(unique);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const filtered = products.filter((p) =>
    p.title?.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (editingProduct)
      setEditingProduct({ ...editingProduct, [name]: value });
    else setNewProduct({ ...newProduct, [name]: value });
  };

  // ⬇ ADD PRODUCT
  const handleAdd = async (e) => {
    e.preventDefault();

    const { error } = await supabase.from("product1").insert([newProduct]);

    if (!error) {
      setShowModal(false);
      setNewProduct({
        title: "",
        price: "",
        image: "",
        rating_rate: "",
        rating_count: "",
        category: "",
      });

      fetchProducts();
      fetchCategories();
    } else alert("Lỗi: " + error.message);
  };

  // ⬇ EDIT PRODUCT
  const handleEdit = async (e) => {
    e.preventDefault();
    const { id, ...updated } = editingProduct;

    const { error } = await supabase
      .from("product1")
      .update(updated)
      .eq("id", id);

    if (!error) {
      setShowModal(false);
      setEditingProduct(null);
      fetchProducts();
      fetchCategories();
    } else alert("Lỗi: " + error.message);
  };

  // ⬇ DELETE PRODUCT
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn chắc chắn xóa?")) return;

    const { error } = await supabase.from("product1").delete().eq("id", id);
    if (!error) {
      fetchProducts();
      fetchCategories();
    } else alert("Lỗi: " + error.message);
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h2>Quản lý sản phẩm</h2>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            className="btn green"
            onClick={() => {
              setEditingProduct(null);
              setShowModal(true);
            }}
          >
            Thêm sản phẩm
          </button>
        </div>
      </header>

      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Hình ảnh</th>
            <th>Tên sản phẩm</th>
            <th>Giá</th>
            <th>Rating</th>
            <th>Lượt đánh giá</th>
            <th>Category</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>
                <img
                  src={p.image || "https://via.placeholder.com/80"}
                  alt={p.title}
                  className="thumb"
                />
              </td>
              <td>{p.title}</td>
              <td>${Number(p.price).toFixed(2)}</td>
              <td>⭐ {p.rating_rate}</td>
              <td>{p.rating_count}</td>
              <td>{p.category}</td>
              <td className="actions">
                <button
                  className="btn yellow"
                  onClick={() => {
                    setEditingProduct(p);
                    setShowModal(true);
                  }}
                >
                  ✏️
                </button>
                <button
                  className="btn red"
                  onClick={() => handleDelete(p.id)}
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* === PRODUCT MODAL === */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h3>

            <form onSubmit={editingProduct ? handleEdit : handleAdd}>
              <label>Tên sản phẩm
                <input
                  type="text"
                  name="title"
                  value={
                    editingProduct
                      ? editingProduct.title
                      : newProduct.title
                  }
                  onChange={handleChange}
                  required
                />
              </label>

              <label>Giá (USD)
                <input
                  type="number"
                  name="price"
                  value={
                    editingProduct
                      ? editingProduct.price
                      : newProduct.price
                  }
                  onChange={handleChange}
                  required
                />
              </label>

              <label>URL hình ảnh
                <input
                  type="text"
                  name="image"
                  value={
                    editingProduct
                      ? editingProduct.image
                      : newProduct.image
                  }
                  onChange={handleChange}
                />
              </label>

              <label>Category
                <div style={{ display: "flex", gap: "10px" }}>
                  <select
                    name="category"
                    value={
                      editingProduct
                        ? editingProduct.category
                        : newProduct.category
                    }
                    onChange={handleChange}
                    required
                    style={{ flex: 1 }}
                  >
                    <option value="">-- Chọn category --</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn blue"
                    onClick={() => setShowAddCategory(true)}
                  >
                    +
                  </button>
                </div>
              </label>

              <label>Rating
                <input
                  type="number"
                  name="rating_rate"
                  step="0.1"
                  value={
                    editingProduct
                      ? editingProduct.rating_rate
                      : newProduct.rating_rate
                  }
                  onChange={handleChange}
                />
              </label>

              <label>Lượt đánh giá
                <input
                  type="number"
                  name="rating_count"
                  value={
                    editingProduct
                      ? editingProduct.rating_count
                      : newProduct.rating_count
                  }
                  onChange={handleChange}
                />
              </label>

              <div className="form-actions">
                <button type="submit" className="btn blue">
                  {editingProduct ? "Lưu" : "Thêm"}
                </button>

                <button
                  type="button"
                  className="btn gray"
                  onClick={() => setShowModal(false)}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* === ADD CATEGORY POPUP === */}
      {showAddCategory && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddCategory(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Thêm category mới</h3>

            <label>Tên category
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
              />
            </label>

            <div className="form-actions">
              <button
                className="btn blue"
                onClick={() => {
                  if (!newCategoryName.trim()) {
                    alert("Tên category không được để trống!");
                    return;
                  }

                  setCategories((prev) => [...prev, newCategoryName]);
                  setNewCategoryName("");
                  setShowAddCategory(false);
                }}
              >
                Thêm
              </button>

              <button
                className="btn gray"
                onClick={() => setShowAddCategory(false)}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminProducts;
