"use client";

import { useRouter } from "next/navigation";
import { AuthCard, Field } from "./auth-form";
import { signUp } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { SignupInput, signupSchema } from "../schemas";
import { GuestButton } from "./guest-button";

export function SignupForm() {
    const router = useRouter();
    const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
    } = useForm<SignupInput>({
      resolver: zodResolver(signupSchema),
      defaultValues: { name: "", email: "", password: "" },
    });
  
    const onSubmit = async (values: SignupInput) => {
      const { error } = await signUp.email({ ...values, callbackURL: "/" });
      if (error) {
        toast.error(error.message ?? "Could not create the account");
        return;
      }
      router.push("/");
      router.refresh();
    };
  
    return (
      <AuthCard
        title="Create an account"
        description="Your bookmarks stay private to this account."
        submitLabel="Create account"
        pending={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
        footer={
          <div className="flex w-full flex-col items-center gap-2">
            <GuestButton />
            <p>
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        }
      >
        <Field
          id="name"
          label="Name"
          autoComplete="name"
          error={errors.name?.message}
          register={register("name")}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          register={register("email")}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          register={register("password")}
        />
      </AuthCard>
    );
  }

  export default SignupForm;