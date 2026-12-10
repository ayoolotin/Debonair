"use client"

import { AppLayout } from "@/components/layout/AppLayout"
import { useTheme } from "@/components/common/ThemeProvider"
import { Sun, Moon, Monitor, Check } from "lucide-react"
import { cn } from "@/lib/utils"

type ThemeOption = {
    value: "light" | "dark" | "system"
    label: string
    description: string
    icon: React.ElementType
}

const themeOptions: ThemeOption[] = [
    {
        value: "light",
        label: "Light",
        description: "Always use light mode",
        icon: Sun,
    },
    {
        value: "dark",
        label: "Dark",
        description: "Always use dark mode",
        icon: Moon,
    },
    {
        value: "system",
        label: "System",
        description: "Follow your device preference",
        icon: Monitor,
    },
]

export default function Settings() {
    const { theme, setTheme } = useTheme()

    return (
        <AppLayout>
            <div className="container py-12 px-8 max-w-2xl">
                <h1 className="text-3xl font-medium tracking-tight mb-2">Settings</h1>
                <p className="text-muted-foreground mb-10">Customize your debonair experience.</p>

                {/* ── Appearance ─────────────────────────────────────── */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold mb-1">Appearance</h2>
                        <p className="text-sm text-muted-foreground">Choose how debonair looks on your device.</p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {themeOptions.map(({ value, label, description, icon: Icon }) => {
                            const isActive = theme === value
                            return (
                                <button
                                    key={value}
                                    onClick={() => setTheme(value)}
                                    className={cn(
                                        "relative flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-all duration-200 hover:border-primary/60 hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        isActive
                                            ? "border-primary bg-primary/5 shadow-sm"
                                            : "border-border bg-card"
                                    )}
                                    aria-pressed={isActive}
                                    title={description}
                                >
                                    {isActive && (
                                        <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary">
                                            <Check className="h-2.5 w-2.5 text-primary-foreground" />
                                        </span>
                                    )}
                                    <div
                                        className={cn(
                                            "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                                            isActive
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted text-muted-foreground"
                                        )}
                                    >
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className={cn("text-sm font-semibold", isActive && "text-primary")}>{label}</p>
                                        <p className="text-xs text-muted-foreground leading-snug mt-0.5">{description}</p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </section>

                {/* ── Divider ───────────────────────────────────────── */}
                <div className="border-t my-10" />

                {/* ── About ─────────────────────────────────────────── */}
                <section className="space-y-3">
                    <h2 className="text-lg font-semibold">About</h2>
                    <div className="rounded-xl border bg-card p-5 space-y-2 text-sm text-muted-foreground">
                        <div className="flex justify-between">
                            <span>App</span>
                            <span className="font-medium text-foreground">debonair</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Version</span>
                            <span className="font-medium text-foreground">1.2.7</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Purpose</span>
                            <span className="font-medium text-foreground">Wardrobe management</span>
                        </div>
                    </div>
                </section>
            </div>
        </AppLayout>
    )
}
