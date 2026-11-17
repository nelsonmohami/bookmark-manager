import type { Metadata } from "next";
import SignupForm from "@/features/auth/ui/signup-form";
import { redirectSignedInUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage() {
  await redirectSignedInUser();
  return <SignupForm />;
}
