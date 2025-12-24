"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, User, Menu } from "lucide-react";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">LearnDev</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/courses"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === "/courses" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Courses
            </Link>
            <Link
              href="/live"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === "/live" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Live Sessions
            </Link>
            <Link
              href="/interview"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === "/interview" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Interview Prep
            </Link>
            <Link
              href="/community"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === "/community" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Community
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard">
                <User className="h-5 w-5" />
              </Link>
            </Button>
            <Button asChild>
              <Link href="/login">Login</Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}



