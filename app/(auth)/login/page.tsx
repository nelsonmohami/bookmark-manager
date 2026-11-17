import type { Metadata } from "next";
import LoginForm from "@/features/auth/ui/login-form";
import { redirectSignedInUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  await redirectSignedInUser();
  return <LoginForm />;
}
