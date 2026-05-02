import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";

function Cart() {
  const [items, setItems] = useState([]);

  const loadCart = () => {
    setItems(JSON.parse(localStorage.getItem("cart") || "[]"));
  };

  useEffect(() => {
    loadCart();

    // Dengarkan Custom Event jika same-origin
    const onUpdate = () => loadCart();
    window.addEventListener("cart:updated", onUpdate);

    // Terima data cart dari parent via postMessage (cross-origin iframe)
    const onMessage = (e) => {
      if (e.data?.type === "cart:data") {
        setItems(e.data.cart || []);
      }
    };
    window.addEventListener("message", onMessage);

    // Dengarkan perubahan localStorage (cross-tab / cross-iframe)
    window.addEventListener("storage", (e) => {
      if (e.key === "cart") loadCart();
    });

    return () => {
      window.removeEventListener("cart:updated", onUpdate);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  const removeItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
    localStorage.setItem("cart", JSON.stringify(newItems));

    window.dispatchEvent(
      new CustomEvent("cart:updated", { detail: { totalItems: newItems.length } })
    );

    // Beritahu parent jika di iframe
    if (window.parent !== window) {
      window.parent.postMessage({ type: "cart:updated", totalItems: newItems.length, cart: newItems }, "*");
    }
  };

  const clearAll = () => {
    setItems([]);
    localStorage.removeItem("cart");
    window.dispatchEvent(
      new CustomEvent("cart:updated", { detail: { totalItems: 0 } })
    );
    if (window.parent !== window) {
      window.parent.postMessage({ type: "cart:updated", totalItems: 0, cart: [] }, "*");
    }
  };

  const formatRp = (n) => "Rp " + n.toLocaleString("id-ID");
  const total = items.reduce((s, i) => s + i.price, 0);

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif", maxWidth: 500, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>🛒 Keranjang ({items.length})</h2>
        {items.length > 0 && (
          <button onClick={clearAll} style={{
            border: "1px solid #E2E8F0", borderRadius: 6, padding: "4px 12px",
            background: "#fff", color: "#EF4444", cursor: "pointer", fontSize: 12
          }}>Kosongkan</button>
        )}
      </div>

      {items.length === 0 ? (
        <p style={{ color: "#94A3B8", textAlign: "center", padding: 40 }}>
          Keranjang kosong — tambahkan produk dari halaman Katalog
        </p>
      ) : (
        <>
          {items.map((item, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: 12, background: "#F8FAFC", borderRadius: 8,
              marginBottom: 8, border: "1px solid #E2E8F0"
            }}>
              <span style={{ fontSize: 24 }}>{item.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                <div style={{ color: "#2563EB", fontSize: 13 }}>{formatRp(item.price)}</div>
              </div>
              <button onClick={() => removeItem(i)} style={{
                border: "none", background: "#FEE2E2", color: "#EF4444",
                borderRadius: "50%", width: 24, height: 24, cursor: "pointer", fontSize: 12
              }}>✕</button>
            </div>
          ))}
          <div style={{
            marginTop: 16, padding: 16, background: "#F8FAFC",
            borderRadius: 8, border: "1px solid #E2E8F0",
            display: "flex", justifyContent: "space-between", fontWeight: "bold"
          }}>
            <span>Total</span>
            <span style={{ color: "#1E293B", fontSize: 18 }}>{formatRp(total)}</span>
          </div>
        </>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<Cart />);
