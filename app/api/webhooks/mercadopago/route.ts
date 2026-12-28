import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Variant, OrderItem } from "@/types/product";
import { sendOrderConfirmation } from "@/lib/email";
import crypto from "crypto";

function verifyWebhookSignature(
  req: Request,
  xSignature: string,
  xRequestId: string,
): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET;

  if (!secret || !xSignature || !xRequestId) {
    return false;
  }

  const url = new URL(req.url);
  const dataId = url.searchParams.get("data.id") || "";

  const parts = xSignature.split(",");
  let ts = "";
  let hash = "";

  for (const part of parts) {
    const [key, value] = part.split("=");

    if (key.trim() === "ts") ts = value.trim();
    if (key.trim() === "v1") hash = value.trim();
  }

  if (!dataId || !ts || !hash) return false;

  const signedTemplate = `id:${dataId};request-id:${xRequestId};ts:${ts};`;

  const expectedHash = crypto
    .createHmac("sha256", secret)
    .update(signedTemplate)
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedHash, "hex");
  const receivedBuffer = Buffer.from(hash, "hex");

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();

    const xSignature = req.headers.get("x-signature") || "";
    const xRequestId = req.headers.get("x-request-id") || "";

    if (!verifyWebhookSignature(req, xSignature, xRequestId)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const paymentId = body.data?.id;

    if (!paymentId) {
      return NextResponse.json({ ok: true });
    }

    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;

    if (!accessToken) {
      throw new Error("Missing Mercado Pago access token");
    }

    // Consultar el pago directamente en Mercado Pago.
    const paymentResponse = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    if (!paymentResponse.ok) {
      throw new Error("Could not retrieve Mercado Pago payment");
    }

    const paymentData = await paymentResponse.json();

    const orderId = paymentData.external_reference;
    const paymentStatus = paymentData.status;

    if (!orderId || paymentStatus !== "approved") {
      return NextResponse.json({ ok: true });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Evitar procesar nuevamente un pedido ya pagado.
    if (order.status === "paid") {
      return NextResponse.json({ ok: true });
    }

    const orderItems = order.items as OrderItem[];

    // Actualizar pedido y stock dentro de una transacción.
    const updated = await prisma.$transaction(async (tx) => {
      const claim = await tx.order.updateMany({
        where: {
          id: orderId,
          status: { not: "paid" },
        },
        data: {
          status: "paid",
          paymentId: String(paymentId),
        },
      });

      // Otra notificación ya procesó este pedido.
      if (claim.count === 0) {
        return false;
      }

      for (const item of orderItems) {
        const product = await tx.product.findUnique({
          where: { id: item.id },
        });

        if (!product) {
          throw new Error(`Product not found: ${item.id}`);
        }

        const variants = (product.variants as Variant[]) || [];

        const variantExists = variants.some(
          (variant) => variant.name === item.variantName,
        );

        if (!variantExists) {
          throw new Error(`Variant not found: ${item.variantName}`);
        }

        const updatedVariants = variants.map((variant) => {
          if (variant.name === item.variantName) {
            return {
              ...variant,
              stock: Math.max(0, (variant.stock || 0) - item.quantity),
            };
          }

          return variant;
        });

        await tx.product.update({
          where: { id: product.id },
          data: {
            variants: updatedVariants,
          },
        });
      }

      return true;
    });

    if (!updated) {
      return NextResponse.json({ ok: true });
    }

    // Enviar confirmación con los datos de entrega.
    if (order.email) {
      await sendOrderConfirmation({
        email: order.email,
        orderId: order.id,
        total: order.total,
        deliveryMethod: order.deliveryMethod as "shipping" | "pickup",
        zipCode: order.zipCode ?? undefined,
        shippingCost: order.shippingCost,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Mercado Pago webhook error:", error);

    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
