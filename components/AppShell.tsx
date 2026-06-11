"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api";
import NavBar from "./NavBar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    } else {
      setReady(true);
    }
  }, [router]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/40 text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen surface-dark text-zinc-100">
      <NavBar />
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pb-24 pt-8">{children}</main>
    </div>
  );
}
