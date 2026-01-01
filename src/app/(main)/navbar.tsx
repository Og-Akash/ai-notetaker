"use client";

import logo from "@/assets/nexo.png";
import { ModeToggle } from "@/components/mode-toggle";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { ProfileDialog } from "@/components/profile-dilaog";

export function Navbar() {
  const user = useQuery(api.users.getUser);

  return (
    <nav className="flex justify-center p-4 bg-card border-b">
      <div className="container xl:max-w-6xl flex items-center mx-auto justify-between">
        <Link
          href="/"
          className="flex items-center gap-3 text-xl font-semibold text-card-foreground hover:opacity-80 transition-opacity"
        >
          <Image
            src={logo}
            alt="Smart Notes Logo"
            width={32}
            height={32}
            className="rounded"
          />
          Nexo
        </Link>
        <div className="flex items-center gap-4">
          <ModeToggle />
          <ProfileDialog email={user?.email} imageUrl="" />
        </div>
      </div>
    </nav>
  );
}
