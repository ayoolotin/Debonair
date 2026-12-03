"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Settings, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OnboardingWidget } from "@/components/common/OnboardingWidget"
import { cn } from "@/lib/utils"

const navLinks = [
    { href: "/", label: "Home" },
    { href: "/wardrobe", label: "Wardrobe" },
    { href: "/outfits", label: "Outfits" },
    { href: "/upload", label: "Upload" },
    { href: "/faq", label: "FAQ" },
    { href: "/about", label: "About" },
]

const footerLinks = [
    { href: "/", label: "Home" },
    { href: "/faq", label: "FAQ" },
    { href: "/about", label: "About" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()

    return (
        <div className="min-h-screen flex flex-col">
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-24 items-center justify-between px-8">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center space-x-2">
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

            <footer className="border-t bg-background">
                <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 py-6 px-8 text-sm text-muted-foreground">
                    <p>© {new Date().getFullYear()} debonair. All rights reserved.</p>
                    <nav className="flex flex-wrap items-center gap-6">
                        {footerLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "transition-colors hover:text-foreground",
                                    pathname === link.href && "text-foreground font-medium"
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </footer>

            <OnboardingWidget />
        </div>
    )
}
