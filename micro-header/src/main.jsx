import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";

// ========== KOMPONEN HEADER ==========
function Header() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Baca cart awal dari localStorage
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCartCount(cart.length);

    // Dengarkan Custom Event "cart:updated" dari micro frontend lain
    const onCartUpdate = (e) => setCartCount(e.detail.totalItems);
    window.addEventListener("cart:updated", onCartUpdate);
    return () => window.removeEventListener("cart:updated", onCartUpdate);
  }, []);

  return (
    <header style={{
      background: "#1E293B", color: "#fff", padding: "0 24px",
      height: 56, display: "flex", alignItems: "center",
      justifyContent: "space-between", fontFamily: "sans-serif"
    }}>
      <b style={{ fontSize: 18 }}>🛒 MicroShop</b>
      <nav style={{ display: "flex", gap: 20, fontSize: 14, color: "#94A3B8" }}>
        {[
          { label: "Home", cat: "all" },
          { label: "Electronics", cat: "electronics" },
          { label: "Books", cat: "books" },
        ].map(({ label, cat }) => (
          <a
            key={cat}
            href={cat === "all" ? "/" : `/?cat=${cat}`}
            style={{ color: "#94A3B8", textDecoration: "none" }}
            onClick={(e) => {
              e.preventDefault();
              window.dispatchEvent(
                new CustomEvent("category:filter", { detail: { category: cat } })
              );
            }}
          >
            {label}
          </a>
        ))}
      </nav>
      <div style={{ fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
        🛍️ Cart
        {cartCount > 0 && (
          <span style={{
            background: "#EF4444", borderRadius: "50%", width: 20, height: 20,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: "bold"
          }}>{cartCount}</span>
        )}
      </div>
    </header>
  );
}

// ========== DAFTARKAN SEBAGAI WEB COMPONENT ==========
// Agar host-app bisa pakai <micro-header></micro-header>
class MicroHeaderElement extends HTMLElement {
  connectedCallback() {
    const mountPoint = document.createElement("div");
    this.appendChild(mountPoint);
    ReactDOM.createRoot(mountPoint).render(<Header />);
  }
}
if (!customElements.get("micro-header")) {
  customElements.define("micro-header", MicroHeaderElement);
}

// ========== STANDALONE (development) ==========
const root = document.getElementById("root");
if (root) {
  ReactDOM.createRoot(root).render(<Header />);
}
