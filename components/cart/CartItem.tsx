"use client";

import Image from "next/image";
import { Trash2, Minus, Plus } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

type Props = {
  item: {
    id: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    variantName?: string;
    variantColor?: string;
  };
};

export default function CartItem({ item }: Props) {
  const removeItem = useCartStore((state) => state.removeItem);
  const increaseQty = useCartStore((state) => state.increaseQty);
  const decreaseQty = useCartStore((state) => state.decreaseQty);

  return (
    <div className="flex gap-5">
      {/* Imagen del producto */}
      <div className="relative w-28 h-32 shrink-0 rounded-xl overflow-hidden bg-stone-100">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="112px"
          className="object-contain"
        />
      </div>

      {/* Información */}
      <div className="flex flex-1 min-w-0 flex-col justify-between py-1">
        <div>
          <h3 className="text-sm font-medium leading-snug">{item.name}</h3>

          {item.variantName && (
            <p className="text-xs text-muted-foreground mt-1">
              {item.variantName}
            </p>
          )}

          <p className="text-sm font-semibold mt-2">
            ${item.price.toLocaleString("es-AR")}
          </p>
        </div>

        <div className="flex items-center justify-between mt-3">
          {/* Cantidad */}
          <div className="flex items-center border border-border rounded-lg">
            <button
              type="button"
              onClick={() => decreaseQty(item.id, item.variantName)}
              aria-label="Disminuir cantidad"
              className="w-8 h-8 flex items-center justify-center hover:bg-muted/50 transition"
            >
              <Minus className="w-3 h-3" />
            </button>

            <span className="text-xs w-7 text-center tabular-nums">
              {item.quantity}
            </span>

            <button
              type="button"
              onClick={() => increaseQty(item.id, item.variantName)}
              aria-label="Aumentar cantidad"
              className="w-8 h-8 flex items-center justify-center hover:bg-muted/50 transition"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Eliminar */}
          <button
            type="button"
            onClick={() => removeItem(item.id, item.variantName)}
            aria-label="Eliminar producto"
            className="text-muted-foreground hover:text-red-500 transition p-2"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
