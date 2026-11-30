"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignOutIcon } from "@phosphor-icons/react";
import { signOut, useSession } from "@/lib/auth-client";
import { useServerTransition } from "@/shared/hooks/use-server-transition";
import { withProgress } from "@/shared/lib/progress-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { ThemeToggle } from "@/features/theme/components/theme-toggle";

const UserAvatar = ({ image, name }: { image: string, name: string }) => {
  return (
    <Avatar className="cursor-pointer">
      <AvatarImage src={image} />
      <AvatarFallback>{name?.charAt(0)}</AvatarFallback>
    </Avatar>
  );
}

export function UserMenu() {
  const router = useRouter();
  const [, startTransition] = useServerTransition();
  const { data, isPending } = useSession();

  if (isPending || !data) return null;

  const { user } = data;
  const isGuest = Boolean(user.isAnonymous);

  const onSignOut = async () => {
    await withProgress(() => signOut());
    startTransition(() => {
      router.push("/login");
      router.refresh();
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar image={user.image ?? ""} name={user.name ?? ""} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-max min-w-58 max-w-[min(24rem,calc(100vw-2rem))] p-3 flex flex-col gap-2"
      >
        <div className="flex items-center gap-2">
          {
            user &&
            <UserAvatar
              image={user.image ?? ""}
              name={user.name}
            />
          }
          <div className="min-w-0 px-2 py-1.5 text-sm">
            <p className="font-medium wrap-break-word">{isGuest ? "Guest" : user.name}</p>
            {!isGuest && (
              <p className="text-muted-foreground wrap-break-word">{user.email}</p>
            )}
          </div>
        </div>
        {isGuest && (
          <DropdownMenuItem render={<Link href="/signup" />}>
            Create account
          </DropdownMenuItem>
        )}
        <ThemeToggle />
        <DropdownMenuItem onClick={onSignOut}>
          <SignOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
