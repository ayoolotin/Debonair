"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Settings, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OnboardingWidget } from "@/components/common/OnboardingWidget"
import { cn } from "@/lib/utils"

const navLinks = [
    { href: "/wardrobe", label: "Wardrobe" },
    { href: "/outfits", label: "Outfits" },
    { href: "/upload", label: "Upload" },
    { href: "/about", label: "About" },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()

    return (
        <div className="min-h-screen flex flex-col">
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-24 items-center justify-between px-8">
                    <div className="flex items-center gap-8">
                        <Link href="/wardrobe" className="flex items-center space-x-2">
                            <h1 className="text-2xl font-heading font-bold tracking-tight">
                                debonair
                            </h1>
                        </Link>

                        <nav className="hidden md:flex items-center gap-6">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={cn(
                                        "text-sm font-medium transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm px-2 py-1",
                                        pathname === link.href
                                            ? "text-foreground"
                                            : "text-muted-foreground"
                                    )}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <div className="flex items-center gap-4">
                        <Button className="gap-2">
                            <Sparkles className="h-4 w-4" />
                            Generate outfit
                        </Button>
                        <Link href="/settings">
                            <Button variant="ghost" size="icon" className="rounded-full">
                                <Settings className="h-5 w-5" />
                                <span className="sr-only">Settings</span>
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {children}
            </main>

            <OnboardingWidget />
        </div>
    )
}
