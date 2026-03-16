"use client";

import { ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { MobileShell } from "@/components/layout/mobile-shell";
import { HydrationGuard } from "@/components/shared/hydration-guard";

type PageFrameProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function PageFrame({ title, subtitle, children }: PageFrameProps) {
  return (
    <AuthGuard>
      <MobileShell title={title} subtitle={subtitle}>
        <HydrationGuard>{children}</HydrationGuard>
      </MobileShell>
    </AuthGuard>
  );
}
