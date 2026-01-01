"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthActions } from "@convex-dev/auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton({ className }: { className?: string }) {
  const { signOut } = useAuthActions();

  return (
    <Button
      variant="outline"
      onClick={signOut}
      title="Sign out"
      className={cn(className)}
    >
      <LogOut className="text-destructive" />
      Logout
    </Button>
  );
}
