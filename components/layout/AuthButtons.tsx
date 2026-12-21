"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function AuthButtons() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return null;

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
