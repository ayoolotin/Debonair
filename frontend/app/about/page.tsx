import Link from "next/link"
import { ArrowRight, Layers, Lock, Palette, Shirt } from "lucide-react"
import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const pillars = [
    {
        icon: Shirt,
        title: "Catalog what you own",
        description:
            "Upload photos of your tops, bottoms, outerwear, and shoes. Each piece is cropped, tagged by category, and organized in a filterable wardrobe grid.",
    },
    {
        icon: Palette,
        title: "Color-aware pairing",
        description:
            "K-means clustering extracts up to three dominant colors per garment. Outfit generation scores RGB color harmony so pairings feel cohesive.",
    },
    {
        icon: Layers,
        title: "Complete outfits only",
        description:
            "Every generated look includes a top, a bottom, and shoes—plus optional outerwear. Low-scoring combinations are filtered out rather than padded.",
    },
    {
        icon: Lock,
        title: "Local-first by design",
        description:
            "Your clothing photos and wardrobe database stay on your device in a local SQLite store with no external tracking or cloud lock-in.",
    },
]

export default function About() {
    return (
        <AppLayout>
            <div className="container py-12 px-6 lg:px-8 max-w-4xl space-y-12">
                <section className="space-y-4">
                    <h1 className="text-3xl font-medium tracking-tight text-foreground">
                        About debonair
                    </h1>
                    <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
                        debonair is a local-first wardrobe manager and outfit planner built to help
                        you get more wear out of the clothes you already own—reducing daily
                        decision fatigue without sending your closet to the cloud.
                    </p>
                </section>

                <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {pillars.map((pillar) => {
                        const Icon = pillar.icon
                        return (
                            <Card key={pillar.title}>
                                <CardHeader className="pb-2 space-y-3">
                                    <div className="h-9 w-9 rounded-lg border bg-background flex items-center justify-center">
                                        <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                    </div>
                                    <CardTitle className="text-base font-medium">
                                        {pillar.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {pillar.description}
                                    </p>
                                </CardContent>
                            </Card>
                        )
                    })}
                </section>

                <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border bg-card p-6">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium text-foreground">
                            Explore your wardrobe
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Browse your catalog, upload new pieces, or check the FAQ for details.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/wardrobe">
                            <Button className="gap-2">
                                Open wardrobe
                                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                            </Button>
                        </Link>
                        <Link href="/faq">
                            <Button variant="outline">Read FAQ</Button>
                        </Link>
                    </div>
                </section>
            </div>
        </AppLayout>
    )
}
