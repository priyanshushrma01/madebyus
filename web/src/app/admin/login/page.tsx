import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { site } from "@/config/site";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <p className="font-display text-4xl">{site.brand.name}</p>
      <p className="mt-1 text-sm text-muted">Lead dashboard</p>
      <LoginForm />
    </main>
  );
}
