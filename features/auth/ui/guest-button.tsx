"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/shared/components/ui/button";

export function GuestButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const onClick = async () => {
    setPending(true);
    const { error } = await signIn.anonymous();
    if (error) {
      toast.error(error.message ?? "Could not start a guest session");
      setPending(false);
      return;
    }
    router.push("/");
    router.refresh();
  };

  return (
    <Button
      type="button"
      variant="ghost"
      className="w-full text-muted-foreground"
      disabled={pending}
      onClick={onClick}
    >
      {pending ? "Starting guest session…" : "Try as guest"}
    </Button>
  );
}
