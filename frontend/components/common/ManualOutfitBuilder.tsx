"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { Check, Loader2, Plus, RotateCcw, Shirt, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getImageUrl, getWardrobeItems, createManualOutfit, type WardrobeItem } from "@/lib/api"
import { markOutfitGenerated } from "@/components/common/OnboardingWidget"
import { cn } from "@/lib/utils"

type SlotCategory = "top" | "bottom" | "shoes" | "outer"
type PickerFilter = "all" | SlotCategory

const SLOTS: { key: SlotCategory; label: string; required: boolean }[] = [
    { key: "top", label: "Top", required: true },
    { key: "bottom", label: "Bottom", required: true },
    { key: "shoes", label: "Shoes", required: true },
    { key: "outer", label: "Outerwear", required: false },
]

const FILTERS: { id: PickerFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "top", label: "Top" },
    { id: "bottom", label: "Bottom" },
    { id: "shoes", label: "Shoes" },
    { id: "outer", label: "Outerwear" },
]

interface ManualOutfitBuilderProps {
    onOutfitSaved?: () => void
    onViewSaved?: () => void
}

export function ManualOutfitBuilder({ onOutfitSaved, onViewSaved }: ManualOutfitBuilderProps) {
    const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)

    const [selected, setSelected] = useState<Partial<Record<SlotCategory, WardrobeItem>>>({})
    const [activeFilter, setActiveFilter] = useState<PickerFilter>("all")
    const [isSaving, setIsSaving] = useState(false)
    const [saveError, setSaveError] = useState<string | null>(null)
    const [savedTitle, setSavedTitle] = useState<string | null>(null)

    const loadWardrobe = useCallback(async () => {
        try {
            setIsLoading(true)
            setLoadError(false)
            const items = await getWardrobeItems()
            setWardrobe(items)
        } catch (err) {
            console.error("Failed to load wardrobe for manual builder:", err)
            setLoadError(true)
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        loadWardrobe()
    }, [loadWardrobe])

    const handleSelectItem = (item: WardrobeItem) => {
        const cat = item.category.toLowerCase() as SlotCategory
        if (!["top", "bottom", "shoes", "outer"].includes(cat)) return

        setSaveError(null)
        setSavedTitle(null)
        setSelected((prev) => {
            if (prev[cat]?.id === item.id) {
                const next = { ...prev }
                delete next[cat]
                return next
            }
            return { ...prev, [cat]: item }
        })
    }

    const handleRemoveSlot = (slot: SlotCategory) => {
        setSaveError(null)
        setSavedTitle(null)
        setSelected((prev) => {
            const next = { ...prev }
            delete next[slot]
            return next
        })
    }

    const handleClear = () => {
        setSelected({})
        setSaveError(null)
        setSavedTitle(null)
    }

    const isComplete = Boolean(selected.top && selected.bottom && selected.shoes)
    const selectedCount = Object.values(selected).filter(Boolean).length

    const handleSave = async () => {
        if (!isComplete) return
        const itemIds = SLOTS
            .map((s) => selected[s.key]?.id)
            .filter((id): id is string => Boolean(id))

        try {
            setIsSaving(true)
            setSaveError(null)
            const created = await createManualOutfit(itemIds)
            markOutfitGenerated()
            setSavedTitle(created.title)
            setSelected({})
            onOutfitSaved?.()
        } catch (err) {
            setSaveError(err instanceof Error ? err.message : "Failed to save outfit")
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[360px] rounded-xl border bg-card">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" strokeWidth={1.5} />
                <p className="text-sm text-muted-foreground">Loading your wardrobe...</p>
            </div>
        )
    }

    if (loadError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[360px] text-center rounded-xl border bg-card p-8">
                <p className="text-sm text-muted-foreground mb-4">
                    Could not load your wardrobe items.
                </p>
                <Button variant="outline" onClick={loadWardrobe}>Retry</Button>
            </div>
        )
    }

    if (wardrobe.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[360px] text-center rounded-xl border bg-card p-8">
                <div className="mb-4 h-12 w-12 rounded-xl border bg-background flex items-center justify-center">
                    <Shirt className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                </div>
                <h2 className="text-lg font-medium mb-1">Your wardrobe is empty</h2>
                <p className="text-sm text-muted-foreground mb-5 max-w-sm">
                    Upload at least a top, a bottom, and shoes before building an outfit.
                </p>
                <Link href="/upload">
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" strokeWidth={1.5} />
                        Upload items
                    </Button>
                </Link>
            </div>
        )
    }

    const filteredWardrobe = wardrobe.filter((item) => {
        if (activeFilter === "all") return true
        return item.category.toLowerCase() === activeFilter
    })

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Selected Outfit Slots */}
            <div className="lg:col-span-5 rounded-xl border bg-card p-6 space-y-5 lg:sticky lg:top-24">
                <div className="flex items-center justify-between border-b pb-4">
                    <div>
                        <h2 className="text-base font-medium text-foreground">Your outfit</h2>
                        <p className="text-xs text-muted-foreground">
                            Pick a top, bottom, and shoes (outerwear optional)
                        </p>
                    </div>
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {selectedCount}/4
                    </span>
                </div>

                <div className="space-y-2.5">
                    {SLOTS.map((slot) => {
                        const item = selected[slot.key]
                        if (item) {
                            return (
                                <div
                                    key={slot.key}
                                    className="flex items-center justify-between gap-3 rounded-xl border bg-background p-2.5"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted shrink-0">
                                            <Image
                                                src={getImageUrl(item.image_path)}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                                sizes="48px"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="h-2.5 w-2.5 rounded-full border border-foreground/15 shrink-0"
                                                    style={{ backgroundColor: item.color_hex }}
                                                    aria-hidden="true"
                                                />
                                                <p className="text-sm font-medium truncate">
                                                    {item.name}
                                                </p>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {slot.label}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleRemoveSlot(slot.key)}
                                        aria-label={`Remove ${slot.label}`}
                                        className="shrink-0"
                                    >
                                        <X className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                    </Button>
                                </div>
                            )
                        }

                        return (
                            <button
                                key={slot.key}
                                type="button"
                                onClick={() => setActiveFilter(slot.key)}
                                className={cn(
                                    "w-full flex items-center justify-between rounded-xl border border-dashed px-4 py-3.5 text-left transition-colors duration-150",
                                    activeFilter === slot.key
                                        ? "border-primary bg-primary/5"
                                        : "border-border hover:border-foreground/25 hover:bg-secondary/40"
                                )}
                            >
                                <span className="text-sm text-muted-foreground">
                                    Select {slot.label.toLowerCase()}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {slot.required ? "Required" : "Optional"}
                                </span>
                            </button>
                        )
                    })}
                </div>

                {saveError && (
                    <p className="text-xs text-destructive">{saveError}</p>
                )}

                {savedTitle && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2 text-xs">
                        <span className="text-foreground truncate">
                            Saved &ldquo;{savedTitle}&rdquo;
                        </span>
                        {onViewSaved && (
                            <button
                                type="button"
                                onClick={onViewSaved}
                                className="font-medium text-primary hover:underline shrink-0"
                            >
                                View saved
                            </button>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClear}
                        disabled={selectedCount === 0 || isSaving}
                        className="gap-1.5"
                    >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Clear
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSave}
                        disabled={!isComplete || isSaving}
                        className="flex-1"
                    >
                        {isSaving ? "Saving..." : "Save outfit"}
                    </Button>
                </div>
            </div>

            {/* Right: Wardrobe Picker */}
            <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter items by category">
                    {FILTERS.map((filter) => {
                        const count = filter.id === "all"
                            ? wardrobe.length
                            : wardrobe.filter((i) => i.category.toLowerCase() === filter.id).length
                        const isActive = activeFilter === filter.id
                        return (
                            <Button
                                key={filter.id}
                                type="button"
                                size="sm"
                                variant={isActive ? "default" : "outline"}
                                onClick={() => setActiveFilter(filter.id)}
                                className="gap-1.5"
                            >
                                <span>{filter.label}</span>
                                <span className={cn("text-xs tabular-nums", isActive ? "opacity-80" : "text-muted-foreground")}>
                                    ({count})
                                </span>
                            </Button>
                        )
                    })}
                </div>

                {filteredWardrobe.length === 0 ? (
                    <div className="flex flex-col items-center justify-center min-h-[220px] rounded-xl border bg-card p-6 text-center">
                        <p className="text-sm text-muted-foreground mb-3">
                            No items in this category yet.
                        </p>
                        <Link href="/upload">
                            <Button size="sm" variant="outline">Upload items</Button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {filteredWardrobe.map((item) => {
                            const cat = item.category.toLowerCase() as SlotCategory
                            const isSelected = selected[cat]?.id === item.id
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleSelectItem(item)}
                                    aria-pressed={isSelected}
                                    className={cn(
                                        "group relative text-left rounded-xl border bg-card overflow-hidden transition-[border-color,background-color] duration-150 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        isSelected
                                            ? "border-primary ring-1 ring-primary"
                                            : "hover:border-foreground/25"
                                    )}
                                >
                                    <div className="relative aspect-[3/4] bg-muted">
                                        <Image
                                            src={getImageUrl(item.image_path)}
                                            alt={item.name}
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 640px) 50vw, 220px"
                                        />
                                        {isSelected && (
                                            <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-3 space-y-1">
                                        <div className="flex items-center gap-1.5">
                                            <span
                                                className="h-2.5 w-2.5 rounded-full border border-foreground/15 shrink-0"
                                                style={{ backgroundColor: item.color_hex }}
                                                aria-hidden="true"
                                            />
                                            <p className="text-xs font-medium text-foreground truncate">
                                                {item.name}
                                            </p>
                                        </div>
                                        <p className="text-[11px] text-muted-foreground capitalize">
                                            {item.category === "outer" ? "Outerwear" : item.category}
                                        </p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
