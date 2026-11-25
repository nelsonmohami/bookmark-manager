"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";
import { useServerTransition } from "@/shared/hooks/use-server-transition";
import { withProgress } from "@/shared/lib/progress-store";
import { Button } from "@/shared/components/ui/button";

export function GuestButton() {
  const router = useRouter();
  const [isNavigating, startTransition] = useServerTransition();
  const [pending, setPending] = useState(false);

  const onClick = async () => {
    setPending(true);
    const { error } = await withProgress(() => signIn.anonymous());
    if (error) {
      toast.error(error.message ?? "Could not start a guest session");
      setPending(false);
      return;
    }
    startTransition(() => {
      router.push("/");
      router.refresh();
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      className="w-full text-muted-foreground"
      disabled={pending || isNavigating}
      onClick={onClick}
    >
      {pending ? "Starting guest session…" : "Try as guest"}
    </Button>
  );
}
