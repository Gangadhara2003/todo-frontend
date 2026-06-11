"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/today", label: "Today" },
  { href: "/quiz", label: "Quiz" },
  { href: "/archive", label: "Archive" },
  { href: "/settings", label: "Settings" },
];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearToken();
    router.push("/login");
  }

  return (
    <div className="sticky top-4 z-20 flex justify-center px-4">
      <nav className="glass-strong rounded-full p-1.5 flex items-center gap-1 shadow-lg shadow-black/40">
        <Link href="/" className="px-4 text-white font-semibold tracking-tightest">
          Daily<span className="text-emerald-400">Driver</span>
        </Link>
        <div className="h-5 w-px bg-white/10 mx-1" />
        {links.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`px-4 py-1.5 rounded-full text-sm transition ${
                active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
        <div className="h-5 w-px bg-white/10 mx-1" />
        <button
          onClick={logout}
          className="px-4 py-1.5 rounded-full text-sm text-white/50 hover:bg-white/10 hover:text-white transition"
        >
          Logout
        </button>
      </nav>
    </div>
  );
}
