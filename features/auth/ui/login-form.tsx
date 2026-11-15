"use client";

import { signIn } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { LoginInput, loginSchema } from "../schemas";
import { AuthCard, Field } from "./auth-form";

function LoginForm() {
    const router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    const onSubmit = async (values: LoginInput) => {
        const { error } = await signIn.email({ ...values, callbackURL: "/" });
        if (error) {
            toast.error(error.message ?? "Could not sign in");
            return;
        }
        router.push("/");
        router.refresh();
    };

    return (
        <AuthCard
            title="Sign in"
            description="Use your account to see your bookmarks."
            submitLabel="Sign in"
            pending={isSubmitting}
            onSubmit={handleSubmit(onSubmit)}
            footer={
                <>
                    No account?{" "}
                    <Link href="/signup" className="font-medium text-foreground underline-offset-4 hover:underline">
                        Create one
                    </Link>
                </>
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