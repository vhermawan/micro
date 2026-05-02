import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";

// Data produk sederhana
const PRODUCTS = [
  { id: 1, name: "Headphone", price: 450000, emoji: "🎧", category: "electronics" },
  { id: 2, name: "Keyboard", price: 890000, emoji: "⌨️", category: "electronics" },
  { id: 3, name: "Mouse Wireless", price: 250000, emoji: "🖱️", category: "electronics" },
  { id: 4, name: "Buku React", price: 150000, emoji: "📘", category: "books" },
  { id: 5, name: "Buku JavaScript", price: 120000, emoji: "📗", category: "books" },
  { id: 6, name: "USB Hub", price: 180000, emoji: "🔌", category: "electronics" },
];

function ProductList() {
  const [added, setAdded] = useState({});
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    const onMessage = (e) => {
      if (e.data?.type === "category:filter") {
        setActiveCategory(e.data.category || "all");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const filteredProducts = activeCategory === "all"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === activeCategory);

  const addToCart = (product) => {
    // 1. Simpan ke localStorage (shared state)
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));

    // 2. Kirim Custom Event agar micro frontend lain tahu
    window.dispatchEvent(
      new CustomEvent("cart:updated", { detail: { totalItems: cart.length } })
    );

    // 3. Jika di dalam iframe, beritahu parent window juga
    if (window.parent !== window) {
      window.parent.postMessage({ type: "cart:updated", totalItems: cart.length, cart: cart }, "*");
    }

    // Feedback visual
    setAdded((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => setAdded((prev) => ({ ...prev, [product.id]: false })), 1000);
  };

  const formatRp = (n) => "Rp " + n.toLocaleString("id-ID");

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h2 style={{ marginBottom: 16 }}>
        📦 Katalog Produk
        {activeCategory !== "all" && (
          <span style={{
            marginLeft: 10, fontSize: 13, fontWeight: 400,
            background: "#DBEAFE", color: "#1D4ED8",
            padding: "2px 10px", borderRadius: 12
          }}>
            {activeCategory}
          </span>
        )}
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {filteredProducts.map((p) => (
          <div key={p.id} style={{
            border: "1px solid #E2E8F0", borderRadius: 10,
            padding: 16, textAlign: "center", background: "#fff"
          }}>
            <div style={{ fontSize: 40 }}>{p.emoji}</div>
            <h3 style={{ fontSize: 15, margin: "8px 0 4px" }}>{p.name}</h3>
            <p style={{ color: "#2563EB", fontWeight: "bold", margin: "4px 0 12px" }}>
              {formatRp(p.price)}
            </p>
            <button
              onClick={() => addToCart(p)}
              style={{
                width: "100%", padding: "8px 0", border: "none", borderRadius: 6,
                background: added[p.id] ? "#16A34A" : "#2563EB",
                color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 13
              }}
            >
              {added[p.id] ? "✓ Ditambahkan" : "Tambah ke Cart"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<ProductList />);
