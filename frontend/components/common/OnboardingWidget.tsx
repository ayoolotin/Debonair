"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronUp, CheckSquare, Square, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { getWardrobeItems, getImageUrl } from "@/lib/api"

// ── milestone thresholds ───────────────────────────────────────
const ITEM_MILESTONES = [1, 5, 10, 20]   // wardrobe sizes to hit
const OUTFIT_MILESTONE = 1               // at least 1 outfit generated

// ── localStorage key for tracking outfit generation ───────────
const OUTFIT_GENERATED_KEY = "debonair_outfit_generated"
const OUTFIT_RATED_KEY = "debonair_outfit_rated"

export function OnboardingWidget() {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isVisible, setIsVisible] = useState(true)

    // Live data
    const [itemCount, setItemCount] = useState<number | null>(null)
    const [outfitGenerated, setOutfitGenerated] = useState(false)
    const [outfitRated, setOutfitRated] = useState(false)

    useEffect(() => {
        // Read localStorage flags
        setOutfitGenerated(!!localStorage.getItem(OUTFIT_GENERATED_KEY))
        setOutfitRated(!!localStorage.getItem(OUTFIT_RATED_KEY))

        // Fetch real wardrobe count
        getWardrobeItems()
            .then((items) => setItemCount(items.length))
            .catch(() => setItemCount(0))

        // Re-check whenever the tab becomes visible (user navigated back)
        const onFocus = () => {
            setOutfitGenerated(!!localStorage.getItem(OUTFIT_GENERATED_KEY))
            setOutfitRated(!!localStorage.getItem(OUTFIT_RATED_KEY))
            getWardrobeItems()
                .then((items) => setItemCount(items.length))
                .catch(() => { })
        }
        window.addEventListener("focus", onFocus)
        return () => window.removeEventListener("focus", onFocus)
    }, [])

    if (!isVisible || itemCount === null) return null

    // ── Build checklist ────────────────────────────────────────
    const count = itemCount ?? 0

    const steps = [
        { label: "Upload your first item", done: count >= 1 },
        { label: "Add 5 items", done: count >= 5 },
        { label: "Add 10 items", done: count >= 10 },
        { label: "Add 20 items", done: count >= 20 },
        { label: "Generate your first outfit", done: outfitGenerated },
        { label: "Rate an outfit", done: outfitRated },
    ]

    const completed = steps.filter((s) => s.done).length
    const total = steps.length
    const pct = Math.round((completed / total) * 100)

    // Hide once everything is done
    if (completed === total) return null

    return (
        <div className="fixed bottom-6 right-6 z-40">
            <Card className="w-64 shadow-lg overflow-hidden">
                {/* Header / toggle */}
                <button
                    onClick={() => setIsExpanded((v) => !v)}
                    className="w-full p-4 text-left hover:bg-accent/50 transition-colors"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Getting Started</span>
                        <div className="flex items-center gap-1">
                            <button
                                className="text-muted-foreground hover:text-foreground p-1 rounded"
                                title="Dismiss"
                                aria-label="Dismiss getting started"
                                onClick={(e) => { e.stopPropagation(); setIsVisible(false) }}
                            >
                                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                            {isExpanded
                                ? <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                : <ChevronUp className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                            }
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary transition-[width] duration-300 ease-smooth"
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                            {completed}/{total}
                        </span>
                    </div>
                </button>

                {/* Checklist */}
                {isExpanded && (
                    <div className="px-4 pb-4 space-y-2 border-t pt-3">
                        {steps.map((step, i) => (
                            <div key={i} className="flex items-center gap-2">
                                {step.done ? (
                                    <CheckSquare className="h-4 w-4 text-primary flex-shrink-0" />
                                ) : (
                                    <Square className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                                )}
                                <span className={`text-xs ${step.done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                                    {step.label}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    )
}

// ── helpers called from other pages ───────────────────────────
export function markOutfitGenerated() {
    if (typeof window !== "undefined")
        localStorage.setItem(OUTFIT_GENERATED_KEY, "1")
}
export function markOutfitRated() {
    if (typeof window !== "undefined")
        localStorage.setItem(OUTFIT_RATED_KEY, "1")
}
