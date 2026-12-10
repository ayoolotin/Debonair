"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Plus, Settings, X } from "lucide-react"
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
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    return (
        <div className="min-h-screen flex flex-col">
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
                <div className="container flex h-16 items-center justify-between px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                            <span className="text-lg font-medium tracking-tight text-foreground">
                                debonair
                            </span>
                        </Link>

                        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
                            {navLinks.map((link) => {
                                const isActive = pathname === link.href
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={cn(
                                            "text-sm font-normal transition-colors duration-150 ease-smooth rounded-lg px-3 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                            isActive
                                                ? "text-foreground bg-secondary font-medium"
                                                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                                        )}
                                    >
                                        {link.label}
                                    </Link>
                                )
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link href="/upload">
                            <Button
                                size="sm"
                                className="gap-1.5 bg-[rgb(217,120,78)] text-black hover:bg-[rgb(217,120,78)]/90"
                            >
                                <Plus className="h-4 w-4" strokeWidth={1.5} />
                                <span className="hidden sm:inline">Add item</span>
                                <span className="sr-only sm:hidden">Add item</span>
                            </Button>
                        </Link>
                        <Link href="/settings">
                            <Button variant="ghost" size="icon" className="rounded-lg">
                                <Settings className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                <span className="sr-only">Settings</span>
                            </Button>
                        </Link>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden rounded-lg"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                            aria-expanded={mobileMenuOpen}
                            aria-label="Toggle navigation menu"
                        >
                            {mobileMenuOpen ? (
                                <X className="h-4 w-4" strokeWidth={1.5} />
                            ) : (
                                <Menu className="h-4 w-4" strokeWidth={1.5} />
                            )}
                        </Button>
                    </div>
                </div>

                {mobileMenuOpen && (
                    <nav className="md:hidden border-t bg-background px-6 py-3 space-y-1" aria-label="Mobile navigation">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(
                                        "block rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                                        isActive
                                            ? "bg-secondary text-foreground font-medium"
                                            : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                                    )}
                                >
                                    {link.label}
                                </Link>
                            )
                        })}
                    </nav>
                )}
            </header>

            <main className="flex-1">
                {children}
            </main>

            <footer className="border-t bg-background">
                <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 py-6 px-6 lg:px-8 text-xs text-muted-foreground">
                    <p>© {new Date().getFullYear()} debonair</p>
                    <nav className="flex flex-wrap items-center gap-6" aria-label="Footer navigation">
                        {footerLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "transition-colors duration-150 hover:text-foreground",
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
