import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";

/**
 * HOST APPLICATION (Shell)
 *
 * Mengintegrasikan 3 micro frontend:
 * - micro-header  (port 3001) → Web Component <micro-header>
 * - micro-product (port 3002) → Iframe
 * - micro-cart    (port 3003) → Iframe
 *
 * Komunikasi via Custom Events + localStorage + postMessage
 */
function App() {
  const [tab, setTab] = useState("products");
  const cartRef = useRef([]);
  const cartIframeRef = useRef(null);
  const productIframeRef = useRef(null);

  // Dengarkan postMessage dari iframe (micro-product / micro-cart)
  useEffect(() => {
    const onMessage = (e) => {
      if (e.data?.type === "cart:updated") {
        // Cache cart items so we can relay them to micro-cart iframe on load
        if (e.data.cart !== undefined) {
          cartRef.current = e.data.cart;
        }
        // Forward sebagai Custom Event agar micro-header (Web Component) bisa dengar
        window.dispatchEvent(
          new CustomEvent("cart:updated", { detail: { totalItems: e.data.totalItems } })
        );
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const onFilter = (e) => {
      setTab("products");
      // Relay to product iframe — use timeout to ensure iframe is mounted first
      setTimeout(() => {
        if (productIframeRef.current?.contentWindow) {
          productIframeRef.current.contentWindow.postMessage(
            { type: "category:filter", category: e.detail.category },
            "*"
          );
        }
      }, 0);
    };
    window.addEventListener("category:filter", onFilter);
    return () => window.removeEventListener("category:filter", onFilter);
  }, []);

  const sendCartToIframe = () => {
    if (cartIframeRef.current?.contentWindow) {
      cartIframeRef.current.contentWindow.postMessage(
        { type: "cart:data", cart: cartRef.current },
        "*"
      );
    }
  };

  return (
    <div>
      {/* TEKNIK 1: Web Component dari micro-header */}
      <micro-header></micro-header>

      {/* Info bar */}
      <div style={{
        background: "#EFF6FF", color: "#1D4ED8", padding: "6px 24px",
        fontSize: 12, display: "flex", alignItems: "center", gap: 8,
        borderBottom: "1px solid #BFDBFE"
      }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E" }}></span>
        Host App (port 3000) — mengintegrasikan 3 micro frontend
      </div>

      {/* Tab Navigation */}
      <div style={{ display: "flex", background: "#fff", borderBottom: "1px solid #E2E8F0" }}>
        {[
          { key: "products", label: "📦 Produk", tech: "iframe :3002" },
          { key: "cart", label: "🛒 Cart", tech: "iframe :3003" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "12px 24px", border: "none", background: "none",
              borderBottom: tab === t.key ? "2px solid #2563EB" : "2px solid transparent",
              color: tab === t.key ? "#1E293B" : "#94A3B8",
              fontWeight: tab === t.key ? 600 : 400,
              cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", gap: 8
            }}
          >
            {t.label}
            <span style={{
              fontSize: 9, padding: "2px 6px", borderRadius: 4,
              background: "#F1F5F9", color: "#64748B", textTransform: "uppercase"
            }}>{t.tech}</span>
          </button>
        ))}
      </div>

      {/* TEKNIK 2 & 3: Iframe integration */}
      <main style={{ minHeight: 500 }}>
        {tab === "products" && (
          <iframe
            ref={productIframeRef}
            src="http://localhost:3002"
            title="Micro Product"
            style={{ width: "100%", height: 600, border: "none" }}
          />
        )}
        {tab === "cart" && (
          <iframe
            ref={cartIframeRef}
            src="http://localhost:3003"
            title="Micro Cart"
            onLoad={sendCartToIframe}
            style={{ width: "100%", height: 600, border: "none" }}
          />
        )}
      </main>

      {/* Footer — Ringkasan teknik */}
      <footer style={{
        background: "#1E293B", color: "#94A3B8", padding: "24px",
        fontSize: 13, display: "flex", gap: 48, justifyContent: "center", flexWrap: "wrap"
      }}>
        <div>
          <b style={{ color: "#fff" }}>Teknik Integrasi</b><br/>
          Header → Web Component<br/>
          Product → Iframe<br/>
          Cart → Iframe
        </div>
        <div>
          <b style={{ color: "#fff" }}>Komunikasi</b><br/>
          Custom Events<br/>
          localStorage<br/>
          postMessage
        </div>
        <div>
          <b style={{ color: "#fff" }}>Port</b><br/>
          :3000 Host App<br/>
          :3001 Header<br/>
          :3002 Product | :3003 Cart
        </div>
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
