"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function CustomerLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Completá tu correo electrónico y contraseña.");
      return;
    }

    try {
      setLoading(true);

      const { error: authError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Correo electrónico o contraseña incorrectos.");
        return;
      }

      router.push("/cuenta");
      router.refresh();
    } catch {
      setError("Ocurrió un error inesperado. Intentá nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: "#f8f3ee" }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-sm p-8 sm:p-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1
              className="font-light leading-tight text-stone-700"
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "38px",
                letterSpacing: "0.04em",
              }}
            >
              Annette
              <br />
              <em>Tramas</em>
            </h1>
          </Link>

          <div className="w-9 h-px mx-auto my-5 bg-[#c8a882]" />

          <h2
            className="text-2xl font-light text-stone-800"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Bienvenida
          </h2>

          <p className="text-sm text-stone-400 mt-2">
            Ingresá a tu cuenta para continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-widest text-stone-400 mb-2">
              Correo electrónico
            </label>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
              className="w-full px-3.5 py-3 rounded-lg border border-stone-200 bg-stone-50 text-sm text-stone-700 outline-none focus:border-[#c8a882] focus:ring-2 focus:ring-[#c8a882]/15 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-stone-400 mb-2">
              Contraseña
            </label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              required
              className="w-full px-3.5 py-3 rounded-lg border border-stone-200 bg-stone-50 text-sm text-stone-700 outline-none focus:border-[#c8a882] focus:ring-2 focus:ring-[#c8a882]/15 transition-all"
            />
          </div>

          {error && (
            <p role="alert" className="text-red-500 text-sm text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-lg text-white text-xs uppercase tracking-widest transition-all disabled:opacity-60 hover:opacity-90"
            style={{
              background: "#c8a882",
              letterSpacing: "0.2em",
            }}
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-stone-500">
            ¿Todavía no tenés una cuenta?{" "}
            <Link
              href="/cuenta/registro"
              className="text-[#b18c65] hover:underline"
            >
              Registrate
            </Link>
          </p>
        </div>

        <div className="mt-6 pt-5 border-t border-stone-100 text-center">
          <p className="text-xs text-stone-400">
            ¿Sos administrador?{" "}
            <Link href="/sign-in" className="text-[#b18c65] hover:underline">
              Acceder al panel administrativo
            </Link>
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-stone-400 hover:text-stone-600 transition-colors"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    </main>
  );
}
