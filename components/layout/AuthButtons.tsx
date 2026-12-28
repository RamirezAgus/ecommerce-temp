"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { authClient } from "@/lib/auth-client";

const emptySubscribe = () => () => {};

function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export default function AuthButtons() {
  const hydrated = useHydrated();
  const { data: session, isPending } = authClient.useSession();

  // El servidor y el primer render del navegador muestran lo mismo.
  if (!hydrated || isPending) {
    return <div className="w-[90px] h-5" aria-hidden="true" />;
  }

  if (session) {
    const isAdmin = session.user.role === "admin";

    return (
      <>
        {isAdmin ? (
          <Link
            href="/dashboard"
            className="text-sm hover:opacity-70 transition"
          >
            Panel admin
          </Link>
        ) : (
          <Link href="/cuenta" className="text-sm hover:opacity-70 transition">
            Mi cuenta
          </Link>
        )}

        <button
          onClick={async () => {
            await authClient.signOut();
            window.location.href = "/";
          }}
          className="text-sm hover:opacity-70 transition"
        >
          Cerrar sesión
        </button>
      </>
    );
  }

  return (
    <Link href="/cuenta/login" className="text-sm hover:opacity-70 transition">
      Iniciar sesión
    </Link>
  );
}
