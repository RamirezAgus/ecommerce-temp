import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { mercadopago } from "@/lib/mercadopago";
import { Preference } from "mercadopago";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Variant } from "@/types/product";
import { ratelimit } from "@/lib/ratelimit";
import {
  getShippingCost,
  getShippingZone,
  SHIPPING_LABELS,
} from "@/lib/shipping";

type CartItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  variantName?: string;
};

type DeliveryMethod = "shipping" | "pickup";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;

export async function POST(req: Request) {
  try {
    // Identificar al usuario autenticado.
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Rate limit.
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0] ?? "anonymous";

    const { success } = await ratelimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { error: "Demasiadas solicitudes. Intentá nuevamente más tarde." },
        { status: 429 },
      );
    }

    const body: {
      items: CartItem[];
      email: string;
      deliveryMethod: DeliveryMethod;
      zipCode?: string | null;
    } = await req.json();

    // Validación básica.
    if (
      !Array.isArray(body.items) ||
      body.items.length === 0 ||
      !["shipping", "pickup"].includes(body.deliveryMethod)
    ) {
      return NextResponse.json(
        { error: "Datos de compra inválidos." },
        { status: 400 },
      );
    }

    const customerEmail = session?.user.email ?? body.email?.trim();

    if (!customerEmail) {
      return NextResponse.json(
        { error: "El email es obligatorio." },
        { status: 400 },
      );
    }

    // Calcular entrega exclusivamente en el servidor.
    let shippingCost = 0;
    let shippingZone: ReturnType<typeof getShippingZone> | null = null;
    let zipCode: string | null = null;

    if (body.deliveryMethod === "shipping") {
      const normalizedZipCode = String(body.zipCode ?? "").trim();

      if (!/^\d{4,8}$/.test(normalizedZipCode)) {
        return NextResponse.json(
          { error: "Ingresá un código postal válido." },
          { status: 400 },
        );
      }

      zipCode = normalizedZipCode;
      shippingCost = getShippingCost(zipCode);
      shippingZone = getShippingZone(zipCode);
    }

    // Validar productos, variantes y stock.
    const validatedItems: (CartItem & { realPrice: number })[] = [];

    for (const item of body.items) {
      if (!item.id || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        return NextResponse.json(
          { error: "Hay productos con datos inválidos." },
          { status: 400 },
        );
      }

      const product = await prisma.product.findUnique({
        where: { id: item.id },
      });

      if (!product) {
        return NextResponse.json(
          { error: "Producto no encontrado." },
          { status: 404 },
        );
      }

      const variants = (product.variants as Variant[]) || [];
      const variant = variants.find((v) => v.name === item.variantName);

      if (!variant) {
        return NextResponse.json(
          { error: "Variante no encontrada." },
          { status: 400 },
        );
      }

      const stock = variant.stock || 0;

      if (item.quantity > stock) {
        return NextResponse.json(
          { error: `Stock insuficiente para ${product.name}.` },
          { status: 400 },
        );
      }

      validatedItems.push({
        ...item,
        realPrice: product.price,
      });
    }

    // Calcular total real.
    const subtotal = validatedItems.reduce(
      (acc, item) => acc + item.realPrice * item.quantity,
      0,
    );

    const total = subtotal + shippingCost;

    // Crear pedido pendiente.
    const order = await prisma.order.create({
      data: {
        userId: session?.user.id ?? null,
        total,
        email: customerEmail,
        deliveryMethod: body.deliveryMethod,
        zipCode,
        shippingCost,
        items: validatedItems.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.realPrice,
          variantName: item.variantName,
        })),
        status: "pending",
      },
    });

    // Crear preferencia de Mercado Pago.
    const preference = new Preference(mercadopago);

    const preferenceItems = [
      ...validatedItems.map((item) => ({
        id: item.id,
        title: item.name,
        quantity: item.quantity,
        unit_price: item.realPrice,
        currency_id: "ARS",
      })),
    ];

    // Agregar envío únicamente si corresponde.
    if (body.deliveryMethod === "shipping" && shippingZone) {
      preferenceItems.push({
        id: "shipping",
        title: `Envío — ${SHIPPING_LABELS[shippingZone]}`,
        quantity: 1,
        unit_price: shippingCost,
        currency_id: "ARS",
      });
    }

    const result = await preference.create({
      body: {
        external_reference: order.id,
        items: preferenceItems,
        payer: {
          email: customerEmail,
        },
        notification_url: `${siteUrl}/api/webhooks/mercadopago`,
        back_urls: {
          success: `${siteUrl}/success`,
          failure: `${siteUrl}/failure`,
          pending: `${siteUrl}/pending`,
        },
        auto_return: "approved",
      },
    });

    return NextResponse.json({
      id: result.id,
      init_point: result.init_point,
    });
  } catch (error) {
    console.error("Checkout error:", error);

    return NextResponse.json(
      { error: "Error al crear el checkout." },
      { status: 500 },
    );
  }
}
