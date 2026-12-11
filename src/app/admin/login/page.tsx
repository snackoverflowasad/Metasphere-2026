import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

type AdminLoginIssue = "config" | "session" | "role" | "role-query";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ issue?: string | string[] }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const { issue } = await searchParams;
  const rawIssue = Array.isArray(issue) ? issue[0] : issue;
  const loginIssue =
    rawIssue === "config" ||
    rawIssue === "session" ||
    rawIssue === "role" ||
    rawIssue === "role-query"
      ? rawIssue
      : undefined;

  return (
    <LoginForm
      supabaseConfigured={isSupabaseConfigured()}
      loginIssue={loginIssue}
    />
  );
}
