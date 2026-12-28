"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ShoppingBag, Truck, MapPin, Check } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { motion } from "framer-motion";
import CartItem from "./CartItem";
import MagneticButton from "@/components/ui/MagneticButton";
import {
  getShippingCost,
  getShippingZone,
  SHIPPING_LABELS,
} from "@/lib/shipping";

type DeliveryMethod = "shipping" | "pickup";

export default function CartDrawer() {
  const items = useCartStore((state) => state.items);

  const [email, setEmail] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("shipping");
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  const shippingZone =
    deliveryMethod === "shipping" && zipCode.length >= 4
      ? getShippingZone(zipCode)
      : null;

  const shippingCost =
    deliveryMethod === "shipping" && zipCode.length >= 4
      ? getShippingCost(zipCode)
      : 0;

  const total = subtotal + shippingCost;

  const handleCheckout = async () => {
    if (items.length === 0) return;

    if (!email.trim()) {
      alert("Ingresá tu email para continuar.");
      return;
    }

    if (deliveryMethod === "shipping" && zipCode.length < 4) {
      alert("Ingresá un código postal válido.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items,
          email: email.trim(),
          deliveryMethod,
          zipCode: deliveryMethod === "shipping" ? zipCode : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al procesar el pago.");
      }

      if (data.init_point) {
        window.location.href = data.init_point;
      } else {
        throw new Error("No se pudo generar el enlace de pago.");
      }
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Error al conectar con el servidor.",
      );
      setLoading(false);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="relative" aria-label="Abrir carrito">
          <ShoppingBag className="w-6 h-6" />

          {items.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center shadow-md">
              {items.length}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex flex-col w-full sm:max-w-md border-l border-border bg-background p-0"
      >
        {/* Encabezado */}
        <SheetHeader className="px-6 pt-7 pb-5 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="text-xl font-medium tracking-tight">
                Tu carrito
              </SheetTitle>

              <p className="text-xs text-muted mt-1">
                {items.reduce((acc, item) => acc + item.quantity, 0)}{" "}
                {items.reduce((acc, item) => acc + item.quantity, 0) === 1
                  ? "producto"
                  : "productos"}
              </p>
            </div>
          </div>
        </SheetHeader>

        {/* Productos */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-3">
              <ShoppingBag className="w-10 h-10 text-muted opacity-40" />

              <p className="text-sm font-medium">Tu carrito está vacío</p>

              <p className="text-xs text-muted">
                Todavía no agregaste productos.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="border-b border-border pb-5 last:border-0"
                >
                  <CartItem item={item} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Resumen y entrega */}
        {items.length > 0 && (
          <div className="border-t border-border px-6 pt-5 pb-6 space-y-5 bg-background">
            {/* Modalidad de entrega */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium">
                ¿Cómo querés recibir tu pedido?
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {/* Envío */}
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("shipping")}
                  className={`relative flex flex-col items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                    deliveryMethod === "shipping"
                      ? "border-primary bg-primary/[0.04]"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Truck className="w-5 h-5" />

                    {deliveryMethod === "shipping" && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-medium">Envío a domicilio</p>
                    <p className="text-[11px] text-muted mt-1">
                      Recibí tu pedido
                    </p>
                  </div>
                </button>

                {/* Retiro */}
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("pickup")}
                  className={`relative flex flex-col items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                    deliveryMethod === "pickup"
                      ? "border-primary bg-primary/[0.04]"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <MapPin className="w-5 h-5" />

                    {deliveryMethod === "pickup" && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-medium">Retiro en persona</p>
                    <p className="text-[11px] text-muted mt-1">
                      Vicente López · Gratis
                    </p>
                  </div>
                </button>
              </div>

              {/* Código postal */}
              {deliveryMethod === "shipping" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-2"
                >
                  <label className="text-xs text-muted">
                    Código postal de entrega
                  </label>

                  <input
                    type="text"
                    placeholder="Ej. 1638"
                    value={zipCode}
                    maxLength={8}
                    onChange={(e) =>
                      setZipCode(e.target.value.replace(/\D/g, ""))
                    }
                    className="w-full border border-border rounded-lg px-4 py-3 bg-transparent text-sm outline-none focus:border-primary transition-colors"
                  />

                  {shippingZone && (
                    <div className="flex justify-between text-xs text-muted">
                      <span>Envío a {SHIPPING_LABELS[shippingZone]}</span>
                      <span>${shippingCost.toFixed(2)}</span>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Información de retiro */}
              {deliveryMethod === "pickup" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="rounded-lg bg-muted/10 border border-border p-3"
                >
                  <p className="text-xs font-medium">
                    Retiro en zona Vicente López
                  </p>
                  <p className="text-xs text-muted mt-1">
                    Una vez confirmada tu compra, recibirás por email los datos
                    completos para coordinar el retiro.
                  </p>
                </motion.div>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs text-muted">Email de contacto</label>

              <input
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-border rounded-lg px-4 py-3 bg-transparent text-sm outline-none focus:border-primary transition-colors"
              />
            </div>

            {/* Resumen */}
            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex justify-between text-sm text-muted">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm text-muted">
                <span>
                  {deliveryMethod === "pickup" ? "Retiro en persona" : "Envío"}
                </span>

                <span>
                  {deliveryMethod === "pickup"
                    ? "Sin costo"
                    : zipCode.length >= 4
                      ? `$${shippingCost.toFixed(2)}`
                      : "A calcular"}
                </span>
              </div>

              <div className="flex justify-between items-center border-t border-border pt-3">
                <span className="text-base font-medium">Total</span>

                <span className="text-xl font-semibold tracking-tight">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Checkout */}
            <MagneticButton
              onClick={handleCheckout}
              className="flex w-full justify-center bg-primary text-white text-center p-4 rounded-xl font-medium text-sm transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Procesando..." : "Continuar al pago"}
            </MagneticButton>

            <p className="text-[10px] text-muted text-center">
              Pago seguro procesado a través de Mercado Pago.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
