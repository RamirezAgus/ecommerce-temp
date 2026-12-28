import { resend } from "./resend";

const PICKUP_ADDRESS = "Gdor. Luis Vernet 567, Torre 1, 5.º A, Vicente López.";

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  }).format(value);
}

export async function sendOrderConfirmation({
  email,
  orderId,
  total,
  deliveryMethod,
  zipCode,
  shippingCost,
}: {
  email: string;
  orderId: string;
  total: number;
  deliveryMethod: "shipping" | "pickup";
  zipCode?: string | null;
  shippingCost: number;
}) {
  const deliveryDetails =
    deliveryMethod === "pickup"
      ? `
        <h2 style="font-size: 17px; font-weight: 500; margin-bottom: 12px;">
          Retiro en persona
        </h2>

        <p style="color: #666; line-height: 1.6;">
          Tu pedido estará disponible para retirar en:
        </p>

        <p style="font-weight: 600; line-height: 1.6;">
          ${PICKUP_ADDRESS}
        </p>

        <p style="color: #666; line-height: 1.6;">
          Nos pondremos en contacto contigo para coordinar los detalles del retiro.
        </p>

        <p style="font-weight: 500;">
          Costo de retiro: Sin cargo
        </p>
      `
      : `
        <h2 style="font-size: 17px; font-weight: 500; margin-bottom: 12px;">
          Envío a domicilio
        </h2>

        <p style="color: #666; line-height: 1.6;">
          Código postal: ${zipCode ?? "No informado"}
        </p>

        <p style="color: #666; line-height: 1.6;">
          Costo de envío: ${formatPrice(shippingCost)}
        </p>
      `;

  await resend.emails.send({
    from: "Annette Tramas <onboarding@resend.dev>",
    to: email,
    subject: "Compra confirmada | Annette Tramas",
    html: `
      <div style="
        background-color: #f8f7f5;
        padding: 40px 16px;
        font-family: Arial, sans-serif;
        color: #222;
      ">
        <div style="
          max-width: 560px;
          margin: 0 auto;
          background: #ffffff;
          padding: 40px 32px;
        ">
          <div style="
            border-bottom: 1px solid #eaeaea;
            padding-bottom: 24px;
            margin-bottom: 28px;
          ">
            <p style="
              font-size: 12px;
              letter-spacing: 3px;
              text-transform: uppercase;
              margin: 0;
            ">
              Annette Tramas
            </p>
          </div>

          <h1 style="
            font-size: 25px;
            font-weight: 400;
            margin-bottom: 12px;
          ">
            ¡Gracias por tu compra!
          </h1>

          <p style="color: #666; line-height: 1.6;">
            Tu pago fue confirmado y ya estamos preparando tu pedido.
          </p>

          <div style="
            background: #f8f7f5;
            padding: 20px;
            margin: 28px 0;
          ">
            <p style="font-size: 12px; color: #777; margin-top: 0;">
              NÚMERO DE PEDIDO
            </p>

            <p style="font-size: 15px; font-weight: 600; margin-bottom: 0;">
              ${orderId}
            </p>
          </div>

          <div style="
            border-bottom: 1px solid #eaeaea;
            padding-bottom: 24px;
            margin-bottom: 24px;
          ">
            ${deliveryDetails}
          </div>

          <div style="
            display: flex;
            justify-content: space-between;
            align-items: center;
          ">
            <span style="font-size: 16px;">Total abonado</span>
            <strong style="font-size: 20px;">
              ${formatPrice(total)}
            </strong>
          </div>

          <div style="
            border-top: 1px solid #eaeaea;
            margin-top: 32px;
            padding-top: 24px;
          ">
            <p style="font-size: 12px; color: #888; line-height: 1.6;">
              Gracias por elegir Annette Tramas.
              Si tenés alguna consulta sobre tu pedido, no dudes en contactarnos.
            </p>
          </div>
        </div>
      </div>
    `,
  });
}
