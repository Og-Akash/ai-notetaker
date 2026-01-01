"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SignOutButton } from "@/app/(main)/sign-out-button";
import { formatEmail } from "@/lib/utils";

interface ProfileDialogProps {
  imageUrl?: string;
  email?: string;
}

export function ProfileDialog({ imageUrl, email }: ProfileDialogProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="cursor-pointer">
        <Avatar>
          <AvatarImage src={imageUrl} />
          <AvatarFallback>{email ? formatEmail(email) : null}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <SignOutButton className="w-full border-none" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
