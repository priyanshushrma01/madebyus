"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 space-y-3">
      <label className="block text-sm font-medium" htmlFor="pw">Password</label>
      <input
        id="pw"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="h-12 w-full rounded-xl border border-line bg-white px-4 text-[16px] focus:border-ink focus:outline-none"
      />
      {state?.message && <p className="text-sm text-red-700">{state.message}</p>}
      <button disabled={pending} className="h-12 w-full rounded-full bg-ink font-medium text-paper disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
