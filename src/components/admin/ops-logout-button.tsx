"use client";

import { useRouter } from "next/navigation";

export function OpsLogoutButton() {
  const router = useRouter();

  async function onClick() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
    >
      Logout
    </button>
  );
}
