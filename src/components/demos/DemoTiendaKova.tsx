"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { DemoTopBar } from "@/components/demos/DemoTopBar";

/* ============================================================
   DEMO 4: TIENDA VIRTUAL PYME ($10,500 MXN + IVA)
   "Kova Streetwear MX" — E-Commerce Completo con Carrito + Cupón ADBA10
   ============================================================ */

interface Product {
  id: string;
  name: string;
  category: "Hoodies" | "Playeras" | "Gorras" | "Accesorios";
  price: number;
  image: string;
  badge?: string;
}

const PRODUCTS: Product[] = [
  {
    id: "hoodie-obsidian",
    name: "Hoodie Heavyweight Obsidian 420g",
    category: "Hoodies",
    price: 1190,
    image: "/images/gallery-dtf-textil-2.jpg",
    badge: "Más vendido",
  },
  {
    id: "tee-boxy-negra",
    name: "Playera Boxy Fit Oversize Negra",
    category: "Playeras",
    price: 540,
    image: "/images/real-tee-dark.jpg",
    badge: "Nuevo",
  },
  {
    id: "tee-studio-pack",
    name: "Pack 2 Playeras Essential Algodón",
    category: "Playeras",
    price: 920,
    image: "/images/real-tee-rack.jpg",
  },
  {
    id: "cap-trucker-pro",
    name: "Gorra Trucker Estructurada Kova",
    category: "Gorras",
    price: 420,
    image: "/images/real-textil-3.jpg",
  },
  {
    id: "termo-matte-uv",
    name: "Termo Insulado Matte Edition 20oz",
    category: "Accesorios",
    price: 490,
    image: "/images/real-uv-tumbler.jpg",
    badge: "Edición limitada",
  },
  {
    id: "kit-urbano",
    name: "Kit Urbano Kova (Playera + Termo)",
    category: "Accesorios",
    price: 950,
    image: "/images/real-promos-hero.jpg",
  },
];

interface CartItem {
  key: string;
  product: Product;
  size: string;
  qty: number;
}

const FREE_SHIPPING_MIN = 1200;

export function DemoTiendaKova() {
  const [category, setCategory] = useState<"Todo" | Product["category"]>("Todo");
  const [query, setQuery] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<CartItem[]>([
    { key: "hoodie-obsidian-M", product: PRODUCTS[0], size: "M", qty: 1 },
  ]);
  const [cartOpen, setCartOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [orderFolio, setOrderFolio] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const catOk = category === "Todo" || p.category === category;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, query]);

  const addToCart = (product: Product) => {
    const size = selectedSizes[product.id] || "M";
    const key = `${product.id}-${size}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, product, size, qty: 1 }];
    });
    setOrderFolio(null);
    setCartOpen(true);
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const totalItems = cart.reduce((acc, i) => acc + i.qty, 0);
  const subtotal = cart.reduce((acc, i) => acc + i.product.price * i.qty, 0);
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal >= FREE_SHIPPING_MIN || subtotal === 0 ? 0 : 129;
  const grandTotal = subtotal - discount + shipping;

  const applyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponInput.trim().toUpperCase() === "ADBA10") {
      setCouponApplied(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-white">
      <DemoTopBar
        packageName="Tienda Virtual Pyme"
        price="$10,500 MXN + IVA"
        clientName="Kova Streetwear MX"
        accent="#f58220"
      />

      {/* Storefront Promo Bar */}
      <div className="bg-[#f58220] px-4 py-1.5 text-center text-[11px] font-bold text-black">
        ENVÍO GRATIS EN COMPRAS DESDE $1,200 MXN · USA EL CUPÓN <span className="underline">ADBA10</span> PARA 10% OFF
      </div>

      {/* Storefront Header */}
      <header className="sticky top-[49px] z-40 border-b border-white/10 bg-[#0d0d10]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-[0.2em] text-white">KOVA</span>
            <span className="rounded bg-[#f58220]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#f58220]">
              MX
            </span>
          </div>

          <div className="relative flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar hoodies, playeras, gorras..."
              className="w-full rounded-full border border-white/15 bg-black/60 py-1.5 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#f58220] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-black transition hover:brightness-95"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Carrito ({totalItems})</span>
            <span className="rounded-full bg-[#f58220] px-2 py-0.5 text-[10px] font-extrabold text-black">
              ${grandTotal.toLocaleString("es-MX")}
            </span>
          </button>
        </div>
      </header>

      {/* Catalog */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#f58220]">
              Drop Temporada 2026 · Tienda Funcional Demo
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">
              Agrega prendas al carrito y prueba el cupón ADBA10.
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["Todo", "Hoodies", "Playeras", "Gorras", "Accesorios"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    category === cat
                      ? "bg-[#f58220] text-black"
                      : "border border-white/15 bg-white/5 text-white/75 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((p) => {
            const activeSize = selectedSizes[p.id] || "M";
            return (
              <div
                key={p.id}
                className="group overflow-hidden rounded-3xl border border-white/12 bg-[#111115] transition hover:border-[#f58220]/45"
              >
                <div className="relative h-56 overflow-hidden bg-black">
                  <img
                    src={p.image}
                    alt={p.name}
                    width={1200}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {p.badge ? (
                    <span className="absolute left-3 top-3 rounded-full bg-[#f58220] px-2.5 py-0.5 text-[10px] font-extrabold text-black">
                      {p.badge}
                    </span>
                  ) : null}
                </div>

                <div className="p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
                    {p.category}
                  </p>
                  <div className="mt-1 flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold text-white">{p.name}</h2>
                    <span className="shrink-0 text-base font-extrabold text-[#f58220]">
                      ${p.price}
                    </span>
                  </div>

                  {/* Size selector */}
                  <div className="mt-3 flex items-center gap-1.5">
                    <span className="text-[11px] text-white/55">Talla:</span>
                    {["S", "M", "L", "XL"].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setSelectedSizes((prev) => ({ ...prev, [p.id]: sz }))
                        }
                        className={`h-7 w-7 rounded-lg border text-[11px] font-bold transition ${
                          activeSize === sz
                            ? "border-[#f58220] bg-[#f58220] text-black"
                            : "border-white/15 bg-black/50 text-white/75 hover:border-white/40"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs font-extrabold text-black transition hover:bg-[#f58220]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Agregar al carrito</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Slide-over Working Shopping Cart */}
      {cartOpen ? (
        <div
          onClick={() => setCartOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#101014] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#f58220]" />
                <h2 className="text-sm font-bold">Tu Carrito ({totalItems})</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping bar */}
            <div className="border-b border-white/10 bg-white/[0.03] px-5 py-3 text-xs">
              <div className="flex items-center gap-1.5 text-white/80">
                <Truck className="h-3.5 w-3.5 text-[#f58220]" />
                {subtotal >= FREE_SHIPPING_MIN ? (
                  <span className="font-semibold text-emerald-400">
                    ¡Tienes envío gratis a todo México!
                  </span>
                ) : (
                  <span>
                    Te faltan <strong>${FREE_SHIPPING_MIN - subtotal}</strong> para envío gratis
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-[#f58220] transition-all"
                  style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_MIN) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {orderFolio ? (
                <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                  <h3 className="mt-2 text-base font-bold text-white">
                    ¡Pedido Demo Confirmado!
                  </h3>
                  <p className="mt-1 text-xs text-emerald-200">
                    Orden <strong>{orderFolio}</strong> · Así cobra y confirma tu Tienda Virtual Pyme ($10,500 MXN + IVA).
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <p className="py-12 text-center text-xs text-white/50">
                  Tu carrito está vacío. Agrega cualquier producto del catálogo.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-white">{item.product.name}</p>
                      <p className="text-[11px] text-white/55">
                        Talla {item.size} · ${item.product.price} c/u
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-2 py-0.5">
                          <button type="button" onClick={() => updateQty(item.key, -1)}>
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-bold">{item.qty}</span>
                          <button type="button" onClick={() => updateQty(item.key, 1)}>
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, -item.qty)}
                          className="text-white/45 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && !orderFolio ? (
              <div className="border-t border-white/10 bg-black/50 p-5 space-y-3">
                <form onSubmit={applyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Cupón (prueba: ADBA10)"
                      className="w-full rounded-xl border border-white/15 bg-black/70 py-2 pl-8 pr-3 text-xs text-white focus:border-[#f58220] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl border border-[#f58220]/50 bg-[#f58220]/15 px-3 text-xs font-bold text-[#f58220]"
                  >
                    Aplicar
                  </button>
                </form>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-white/70">
                    <span>Subtotal</span>
                    <span>${subtotal.toLocaleString("es-MX")} MXN</span>
                  </div>
                  {couponApplied ? (
                    <div className="flex justify-between text-emerald-400">
                      <span>Descuento ADBA10 (-10%)</span>
                      <span>-${discount.toLocaleString("es-MX")} MXN</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-white/70">
                    <span>Envío</span>
                    <span>{shipping === 0 ? "GRATIS" : `$${shipping} MXN`}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-extrabold text-white">
                    <span>Total</span>
                    <span className="text-[#f58220]">
                      ${grandTotal.toLocaleString("es-MX")} MXN
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOrderFolio(`KOVA-${Math.floor(10000 + Math.random() * 89999)}`);
                    setCart([]);
                  }}
                  className="w-full rounded-full bg-[#f58220] py-3 text-xs font-extrabold text-black transition hover:brightness-110"
                >
                  Finalizar Compra Demo (Stripe / Mercado Pago)
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
