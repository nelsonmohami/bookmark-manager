"use client";

import { signIn } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useServerTransition } from "@/shared/hooks/use-server-transition";
import { withProgress } from "@/shared/lib/progress-store";
import { LoginInput, loginSchema } from "../schemas";
import { AuthCard, Field } from "./auth-form";
import { GuestButton } from "./guest-button";

function LoginForm() {
    const router = useRouter();
    const [isPending, startTransition] = useServerTransition();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    const onSubmit = async (values: LoginInput) => {
        const { error } = await withProgress(() =>
            signIn.email({ ...values, callbackURL: "/" }),
        );
        if (error) {
            toast.error(error.message ?? "Could not sign in");
            return;
        }
        startTransition(() => {
            router.push("/");
            router.refresh();
        });
    };

    return (
        <AuthCard
            title="Sign in"
            description="Use your account to see your bookmarks."
            submitLabel="Sign in"
            pending={isSubmitting || isPending}
            onSubmit={handleSubmit(onSubmit)}
            footer={
                <div className="flex w-full flex-col items-center gap-2">
                    <GuestButton />
                    <p>
                        No account?{" "}
                        <Link href="/signup" className="font-medium text-foreground underline-offset-4 hover:underline">
                            Create one
                        </Link>
                    </p>
                </div>
            }
        >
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
                autoComplete="current-password"
                error={errors.password?.message}
                register={register("password")}
            />
        </AuthCard>
    );
}

export default LoginForm;