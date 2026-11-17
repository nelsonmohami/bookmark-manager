"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignOutIcon, UserIcon } from "@phosphor-icons/react";
import { signOut, useSession } from "@/lib/auth-client";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

export function UserMenu() {
  const router = useRouter();
  const { data, isPending } = useSession();

  if (isPending || !data) return null;

  const { user } = data;
  const isGuest = Boolean(user.isAnonymous);

  const onSignOut = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="icon" aria-label="Account">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt="" className="size-5 rounded-full" />
            ) : (
              <UserIcon />
            )}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="min-w-48">
        <div className="px-2 py-1.5 text-sm">
          <p className="font-medium">{isGuest ? "Guest" : user.name}</p>
          {!isGuest && <p className="text-muted-foreground">{user.email}</p>}
        </div>
        {isGuest && (
          <DropdownMenuItem render={<Link href="/signup" />}>
            Create account
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={onSignOut}>
          <SignOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
