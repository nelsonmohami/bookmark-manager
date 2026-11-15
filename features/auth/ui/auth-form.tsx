"use client";

import { useState } from "react";
import { GoogleLogoIcon } from "@phosphor-icons/react";
import { type UseFormRegister } from "react-hook-form";
import { toast } from "sonner";
import { signIn, signUp } from "@/lib/auth-client";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { type SignupInput } from "../schemas";

type FieldProps = {
  id: string;
  label: string;
  type?: string;
  autoComplete: string;
  error?: string;
  register: ReturnType<UseFormRegister<SignupInput>>;
};

function Field({ id, label, type = "text", autoComplete, error, register }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        {...register}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function GoogleButton({ disabled }: { disabled: boolean }) {
  const [pending, setPending] = useState(false);

  const onClick = async () => {
    setPending(true);
    const { error } = await signIn.social({ provider: "google", callbackURL: "/" });
    if (error) {
      toast.error(error.message ?? "Could not sign in with Google");
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={disabled || pending}
      onClick={onClick}
    >
      <GoogleLogoIcon />
      Continue with Google
    </Button>
  );
}

function AuthCard({
  title,
  description,
  submitLabel,
  pending,
  onSubmit,
  footer,
  children,
}: {
  title: string;
  description: string;
  submitLabel: string;
  pending: boolean;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        <GoogleButton disabled={pending} />
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          {children}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Please wait…" : submitLabel}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        {footer}
      </CardFooter>
    </Card>
  );
}

export { AuthCard, Field };
