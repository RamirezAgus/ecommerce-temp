import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SignOutButton from "@/components/shop/SignOutButton";

type OrderItem = {
  id?: string;
  name?: string;
  quantity?: number;
  price?: number;
  variantName?: string;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "long",
  }).format(date);
}

function getStatus(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return {
        label: "Pagado",
        className: "bg-green-50 text-green-700",
      };

    case "pending":
      return {
        label: "Pendiente de pago",
        className: "bg-amber-50 text-amber-700",
      };

    case "cancelled":
      return {
        label: "Cancelado",
        className: "bg-red-50 text-red-700",
      };

    case "refunded":
      return {
        label: "Reembolsado",
        className: "bg-stone-100 text-stone-600",
      };

    default:
      return {
        label: status,
        className: "bg-stone-100 text-stone-600",
      };
  }
}

export default async function AccountPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/cuenta/login");
  }

  const user = session.user;

  // Solo se consultan los pedidos del usuario autenticado.
  const orders = await prisma.order.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="min-h-screen px-4 py-16" style={{ background: "#f8f3ee" }}>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <Link href="/">
            <h1
              className="font-light text-stone-700"
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "38px",
                letterSpacing: "0.04em",
              }}
            >
              Annette <em>Tramas</em>
            </h1>
          </Link>

          <div className="w-9 h-px mx-auto my-5 bg-[#c8a882]" />

          <h2
            className="text-3xl font-light text-stone-800"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Mi cuenta
          </h2>

          <p className="text-sm text-stone-400 mt-2">
            Bienvenida, {user.name}.
          </p>
        </div>

        {/* Datos personales */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8">
          <h3
            className="text-xl text-stone-800 mb-6"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Mis datos
          </h3>

          <div className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">
                Nombre completo
              </p>
              <p className="text-sm text-stone-700">{user.name}</p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">
                Correo electrónico
              </p>
              <p className="text-sm text-stone-700">{user.email}</p>
            </div>
          </div>
        </section>

        {/* Historial de pedidos */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8 mt-5">
          <div className="flex items-center justify-between mb-6">
            <h3
              className="text-xl text-stone-800"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Mis pedidos
            </h3>

            <span className="text-xs text-stone-400">
              {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-stone-500">
                Todavía no realizaste ninguna compra.
              </p>

              <Link
                href="/"
                className="inline-block mt-5 text-sm text-[#b18c65] hover:underline"
              >
                Explorar la tienda
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const status = getStatus(order.status);

                const items: OrderItem[] = Array.isArray(order.items)
                  ? (order.items as OrderItem[])
                  : [];

                return (
                  <article
                    key={order.id}
                    className="border border-stone-200 rounded-xl p-4 sm:p-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <p className="text-xs text-stone-400 uppercase tracking-wider">
                          Pedido #{order.id.slice(-8).toUpperCase()}
                        </p>

                        <p className="text-sm text-stone-500 mt-1">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="border-t border-stone-100 mt-4 pt-4 space-y-3">
                      {items.map((item, index) => (
                        <div
                          key={`${item.id ?? "item"}-${index}`}
                          className="flex justify-between gap-4 text-sm"
                        >
                          <div className="text-stone-600">
                            <p>{item.name ?? "Producto"}</p>

                            {item.variantName && (
                              <p className="text-xs text-stone-400 mt-1">
                                {item.variantName}
                              </p>
                            )}

                            <p className="text-xs text-stone-400 mt-1">
                              Cantidad: {item.quantity ?? 1}
                            </p>
                          </div>

                          <p className="text-stone-700 whitespace-nowrap">
                            {formatPrice(
                              (item.price ?? 0) * (item.quantity ?? 1),
                            )}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-stone-100 mt-4 pt-4 flex items-center justify-between">
                      <span className="text-sm text-stone-500">
                        Total del pedido
                      </span>

                      <span className="text-base font-medium text-stone-800">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
          <Link
            href="/"
            className="text-sm text-stone-500 hover:text-stone-800 transition-colors"
          >
            Volver a la tienda
          </Link>

          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
