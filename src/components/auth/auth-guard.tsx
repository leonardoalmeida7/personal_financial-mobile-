"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/lib/use-auth";

type AuthGuardProps = {
  children: ReactNode;
};

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, router, user]);

  if (isLoading || !user) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-107.5 items-center justify-center bg-[linear-gradient(165deg,#13261B,#1a2b3b)] px-6 text-[#d9e9f9]">
        <p className="rounded-2xl border border-[#35506f] bg-[#16283b] px-4 py-3 text-sm">
          Validando sessao...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
