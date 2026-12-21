
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import SignOutButton from "@/components/shop/SignOutButton";

export default async function AccountPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/cuenta/login");
  }

  const user = session.user;

  return (
    <main
      className="min-h-screen px-4 py-16"
      style={{ background: "#f8f3ee" }}
    >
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

        <section className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3
              className="text-xl text-stone-800"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Mis datos
            </h3>
          </div>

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

        <section className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8 mt-5">
          <h3
            className="text-xl text-stone-800 mb-2"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Mis pedidos
          </h3>

          <p className="text-sm text-stone-400">
            Aquí podrás consultar tus compras y el estado de cada pedido.
          </p>

          <p className="text-xs text-stone-400 mt-4">
            Próximamente.
          </p>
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
