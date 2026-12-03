import Link from "next/link"
import { ArrowRight, Camera, Layers, Lock, Shirt, Sparkles, Upload } from "lucide-react"
import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const features = [
    {
        icon: Camera,
        title: "Automatic Recognition",
        description:
            "Upload photos of your clothes and let computer vision detect categories and extract dominant colors automatically.",
    },
    {
        icon: Shirt,
        title: "Organized Wardrobe",
        description:
            "Browse your entire closet in a clean, filterable grid. Rename items, favorite staples, and keep everything tidy.",
    },
    {
        icon: Sparkles,
        title: "Complete Outfit Ideas",
        description:
            "Generate color-harmonious outfits built around any piece—complete with a top, bottom, and shoes at minimum.",
    },
]

const steps = [
    {
        step: "01",
        title: "Upload your items",
        description: "Drag and drop photos of tops, bottoms, dresses, outerwear, and shoes.",
    },
    {
        step: "02",
        title: "Pick a starting piece",
        description: "Select any item in your wardrobe and click the sparkles icon to style around it.",
    },
    {
        step: "03",
        title: "Save your favorites",
        description: "Swipe through curated outfit combinations, rate them, and save looks for later.",
    },
]

export default function Home() {
    return (
        <AppLayout>
            <div className="container px-8 py-16 max-w-6xl space-y-24">
                {/* Hero Section */}
                <section className="text-center max-w-3xl mx-auto space-y-6 pt-4">
                    <Badge variant="secondary" className="px-3 py-1 text-xs font-medium">
                        Privacy-First AI Wardrobe Manager
                    </Badge>
                    <h1 className="text-4xl sm:text-5xl font-heading font-bold tracking-tight text-foreground">
                        Wear more of what you already own.
                    </h1>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                        debonair organizes your closet locally and pairs your clothes into
                        color-harmonious outfits—helping you get dressed faster with less guesswork.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                        <Link href="/wardrobe">
                            <Button size="lg" className="gap-2">
                                Open Wardrobe
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                        <Link href="/upload">
                            <Button size="lg" variant="outline" className="gap-2">
                                <Upload className="h-4 w-4" />
                                Upload Items
                            </Button>
                        </Link>
                        <Link href="/outfits">
                            <Button size="lg" variant="ghost" className="gap-2">
                                <Layers className="h-4 w-4" />
                                View Outfits
                            </Button>
                        </Link>
                    </div>
                </section>

                {/* Features Section */}
                <section className="space-y-8">
                    <div className="text-center max-w-2xl mx-auto space-y-2">
                        <h2 className="text-2xl sm:text-3xl font-heading font-bold">
                            Built for effortless daily styling
                        </h2>
                        <p className="text-muted-foreground">
                            Everything you need to digitize your wardrobe and discover new combinations.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {features.map((feature) => {
                            const Icon = feature.icon
                            return (
                                <Card key={feature.title} className="bg-card">
                                    <CardHeader className="space-y-3">
                                        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <CardTitle className="text-lg">{feature.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </section>

                {/* How It Works Section */}
                <section className="rounded-xl border bg-card p-8 sm:p-10 space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <h2 className="text-2xl font-heading font-bold">How it works</h2>
                            <p className="text-sm text-muted-foreground">
                                From closet photo to complete outfit in three simple steps.
                            </p>
                        </div>
                        <Link href="/faq">
                            <Button variant="outline" size="sm">
                                Read the FAQ
                            </Button>
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {steps.map((item) => (
                            <div key={item.step} className="space-y-2">
                                <span className="text-xs font-semibold tracking-wider text-primary">
                                    STEP {item.step}
                                </span>
                                <h3 className="font-semibold text-base">{item.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Local-First Callout */}
                <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 rounded-xl border bg-muted/40 p-6 sm:p-8">
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                            <Lock className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold text-base">Your wardrobe stays on your device</h3>
                            <p className="text-sm text-muted-foreground">
                                Images and wardrobe metadata are stored locally in SQLite with no third-party tracking.
                            </p>
                        </div>
                    </div>
                    <Link href="/privacy" className="shrink-0">
                        <Button variant="ghost" size="sm" className="gap-1">
                            Privacy Policy
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                    </Link>
                </section>
            </div>
        </AppLayout>
    )
}
