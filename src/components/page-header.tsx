import { SafePulseLogo } from "@/components/icons/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, Settings } from "lucide-react";
import Link from "next/link";


export default function PageHeader() {
  return (
    <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <SafePulseLogo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground font-headline">
              SafePulse
            </h1>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings">
              <Settings className="text-muted-foreground" />
            </Link>
          </Button>
          <Avatar>
            <AvatarFallback>
              <User className="text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
