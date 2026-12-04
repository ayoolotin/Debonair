import Link from "next/link"
import { ArrowRight, Lock, Upload } from "lucide-react"
import { AppLayout } from "@/components/layout/AppLayout"
import { Button } from "@/components/ui/button"

const sampleLook = [
    { name: "Oatmeal Linen Shirt", category: "Top", swatch: "#dfd3c3" },
    { name: "Charcoal Pleated Trouser", category: "Bottom", swatch: "#2f2e2c" },
    { name: "White Leather Sneaker", category: "Shoes", swatch: "#f2efe9" },
]

const workflow = [
    {
        index: "01",
        title: "Upload your pieces",
        description: "Drop photos of tops, bottoms, dresses, outerwear, and shoes from your device.",
    },
    {
        index: "02",
        title: "Automatic tagging",
        description: "Each garment is categorized and mapped to its dominant color palette locally.",
    },
    {
        index: "03",
        title: "Complete outfits",
        description: "Pair any piece with color-matched items—always including a top, bottom, and shoes.",
    },
]

export default function Home() {
    return (
        <AppLayout>
            <div className="container px-6 lg:px-8 py-12 lg:py-20 max-w-6xl space-y-20">
                {/* Asymmetric Split Hero */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                    <div className="lg:col-span-7 space-y-6">
                        <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-foreground">
                            Wear more of the wardrobe you already own
                        </h1>
                        <p className="text-base sm:text-lg text-muted-foreground max-w-lg leading-relaxed">
                            Catalog your clothes on your own machine and build color-matched
                            outfits around any piece in seconds.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Link href="/wardrobe">
                                <Button size="lg" className="gap-2">
                                    Open wardrobe
                                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                                </Button>
                            </Link>
                            <Link href="/upload">
                                <Button size="lg" variant="outline" className="gap-2">
                                    <Upload className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                    Upload items
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Product Preview Moment: Sample Outfit Card */}
                    <div className="lg:col-span-5">
                        <div className="rounded-2xl border bg-card p-6 space-y-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            <div className="flex items-center justify-between border-b pb-4">
                                <div>
                                    <p className="text-sm font-medium text-foreground">
                                        Daily pairing
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Balanced neutral palette
                                    </p>
                                </div>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    3 pieces
                                </span>
                            </div>

                            <div className="space-y-2">
                                {sampleLook.map((piece) => (
                                    <div
                                        key={piece.name}
                                        className="flex items-center justify-between rounded-xl border bg-background px-4 py-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span
                                                className="h-3.5 w-3.5 rounded-full border border-foreground/15 shrink-0"
                                                style={{ backgroundColor: piece.swatch }}
                                                aria-hidden="true"
                                            />
                                            <span className="text-sm font-medium text-foreground">
                                                {piece.name}
                                            </span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {piece.category}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                                <span className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                                    Color harmony match
                                </span>
                                <Link href="/outfits" className="text-foreground hover:text-primary transition-colors">
                                    View outfits
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Workflow Strip */}
                <section className="border-t pt-12 space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="space-y-1">
                            <h2 className="text-2xl font-medium tracking-tight text-foreground">
                                From closet photo to complete outfit
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Three steps with no cloud lock-in.
                            </p>
                        </div>
                        <Link
                            href="/faq"
                            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Read the FAQ
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {workflow.map((item) => (
                            <div
                                key={item.index}
                                className="rounded-xl border bg-card p-6 space-y-3"
                            >
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {item.index}
                                </span>
                                <h3 className="text-base font-medium text-foreground">
                                    {item.title}
                                </h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Local-First Note */}
                <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border bg-card px-6 py-5">
                    <div className="flex items-center gap-3">
                        <Lock className="h-4 w-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                        <p className="text-sm text-muted-foreground">
                            Photos and wardrobe data stay in your local SQLite database with no third-party tracking.
                        </p>
                    </div>
                    <Link
                        href="/privacy"
                        className="text-sm font-medium text-foreground hover:text-primary transition-colors shrink-0"
                    >
                        Privacy policy
                    </Link>
                </section>
            </div>
        </AppLayout>
    )
}
