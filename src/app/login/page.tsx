"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ActionButton } from "@/components/shared/action-button";
import { useAuth } from "@/lib/use-auth";

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading, signIn, authError, clearAuthError } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/");
    }
  }, [isLoading, router, user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    clearAuthError();

    const result = await signIn({ email, password });

    if (!result.ok) {
      setSubmitError(result.errorMessage ?? "Nao foi possivel entrar na conta.");
      return;
    }

    router.replace("/");
  };

  if (isLoading && !user) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-107.5 items-center justify-center bg-[linear-gradient(165deg,#13261B,#1a2b3b)] px-6 text-[#d9e9f9]">
        <p className="rounded-2xl border border-[#35506f] bg-[#16283b] px-4 py-3 text-sm">
          Carregando sessao...
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-107.5 bg-[radial-gradient(circle_at_8%_6%,rgba(22,242,117,0.22),transparent_45%),radial-gradient(circle_at_90%_20%,rgba(242,65,113,0.16),transparent_40%),linear-gradient(160deg,#13261B,#1a2b3b)] px-6 py-10 text-[#e8f3ff]">
      <section className="mx-auto mt-6 rounded-3xl border border-[#2c4562] bg-[rgba(17,35,50,0.85)] p-6 shadow-[0_18px_50px_rgba(4,13,22,0.5)]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8ab08e]">Stitch Finance</p>
        <h1 className="mt-2 text-3xl font-bold">Entrar</h1>
        <p className="mt-1 text-sm text-[#9eb6cf]">Acesse sua conta para visualizar os dados financeiros.</p>

        <form className="mt-6 space-y-3" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-sm text-[#bfd2e6]">
            <span>Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-xl border border-[#2f4664] bg-[#122131] px-3 py-2 text-[#e7f2ff] outline-none transition placeholder:text-[#6683a0] focus:border-[#16F275]"
              placeholder="voce@exemplo.com"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#bfd2e6]">
            <span>Senha</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded-xl border border-[#2f4664] bg-[#122131] px-3 py-2 text-[#e7f2ff] outline-none transition placeholder:text-[#6683a0] focus:border-[#16F275]"
              placeholder="Sua senha"
            />
          </label>

          {(submitError || authError) && (
            <p className="rounded-xl border border-[#7a2f4a] bg-[rgba(242,65,113,0.14)] px-3 py-2 text-sm text-[#ffc6d7]">
              {submitError ?? authError}
            </p>
          )}

          <ActionButton type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Entrando..." : "Entrar"}
          </ActionButton>
        </form>

        <p className="mt-4 text-sm text-[#9eb6cf]">
          Ainda nao tem conta?{" "}
          <Link href="/register" className="font-semibold text-[#16F275] hover:underline">
            Criar cadastro
          </Link>
        </p>
      </section>
    </main>
  );
}
