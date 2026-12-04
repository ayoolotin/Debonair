"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Plus, AlertCircle, Shirt } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WardrobeGrid } from "@/components/common/WardrobeGrid"
import { WardrobeCardProps } from "@/components/common/WardrobeCard"
import {
    getWardrobeItems,
    updateWardrobeItem,
    deleteWardrobeItem,
    getImageUrl,
    type WardrobeItem,
} from "@/lib/api"
import Link from "next/link"

type CategoryFilter = "all" | "top" | "bottom" | "shoes" | "outerwear" | "other"

const CATEGORY_SECTIONS: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "top", label: "Top" },
    { id: "bottom", label: "Bottom" },
    { id: "shoes", label: "Shoes" },
    { id: "outerwear", label: "Outerwear" },
    { id: "other", label: "Other" },
]

function matchesSection(category: string, section: CategoryFilter): boolean {
    if (section === "all") return true
    const normalized = category.trim().toLowerCase()
    if (section === "outerwear") {
        return normalized === "outer" || normalized === "outerwear"
    }
    if (section === "other") {
        return !["top", "bottom", "shoes", "outer", "outerwear"].includes(normalized)
    }
    return normalized === section
}

export function WardrobePage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(true)
    const [hasError, setHasError] = useState(false)
    const [items, setItems] = useState<WardrobeCardProps[]>([])
    const [selectedSection, setSelectedSection] = useState<CategoryFilter>("all")

    // ── Fetch wardrobe ────────────────────────────────────────
    const loadWardrobe = useCallback(async () => {
        try {
            setIsLoading(true)
            setHasError(false)
            const wardrobeItems = await getWardrobeItems()

            setItems(
                wardrobeItems.map((item: WardrobeItem) => ({
                    id: item.id,
                    imageSrc: getImageUrl(item.image_path),
                    name: item.name,
                    category:
                        item.category.charAt(0).toUpperCase() + item.category.slice(1),
                    subCategory: item.sub_category ?? undefined,
                    color: item.color_hex,
                    secondaryColor: item.secondary_color_hex ?? undefined,
                    tertiaryColor: item.tertiary_color_hex ?? undefined,
                    isUnderused: item.is_underused,
                    isFavorite: item.is_favorite,
                }))
            )
        } catch (error) {
            console.error("Failed to load wardrobe:", error)
            setHasError(true)
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        loadWardrobe()
    }, [loadWardrobe])

    // ── Rename ────────────────────────────────────────────────
    const handleRename = async (id: string, newName: string) => {
        // Optimistic UI update
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, name: newName } : item))
        )
        try {
            await updateWardrobeItem(id, { name: newName })
        } catch (err) {
            console.error("Rename failed:", err)
            loadWardrobe() // revert on error
        }
    }

    // ── Delete ────────────────────────────────────────────────
    const handleDelete = async (id: string) => {
        // Optimistic UI update
        setItems((prev) => prev.filter((item) => item.id !== id))
        try {
            await deleteWardrobeItem(id)
        } catch (err) {
            console.error("Delete failed:", err)
            loadWardrobe() // revert on error
        }
    }

    // ── Toggle favourite ──────────────────────────────────────
    const handleToggleFavorite = async (id: string, current: boolean) => {
        // Optimistic UI update
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, isFavorite: !current } : item
            )
        )
        try {
            await updateWardrobeItem(id, { is_favorite: !current })
        } catch (err) {
            console.error("Favourite toggle failed:", err)
            loadWardrobe() // revert on error
        }
    }

    // ── Toggle under-used ─────────────────────────────────────
    const handleToggleUnderused = async (id: string, current: boolean) => {
        // Optimistic UI update
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, isUnderused: !current } : item
            )
        )
        try {
            await updateWardrobeItem(id, { is_underused: !current })
        } catch (err) {
            console.error("Under-used toggle failed:", err)
            loadWardrobe() // revert on error
        }
    }

    // ── Generate outfit ───────────────────────────────────────
    const handleGenerateOutfit = (id: string) => {
        router.push(`/outfits?item=${id}`)
    }

    // ── Change category ───────────────────────────────────────
    const handleChangeCategory = async (id: string, newCategory: string) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, category: newCategory.charAt(0).toUpperCase() + newCategory.slice(1) }
                    : item
            )
        )
        try {
            await updateWardrobeItem(id, { category: newCategory })
        } catch (err) {
            console.error("Category change failed:", err)
            loadWardrobe()
        }
    }

    // ── Change colors ─────────────────────────────────────────
    const handleChangeColors = async (id: string, primary: string, secondary?: string, tertiary?: string) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, color: primary, secondaryColor: secondary, tertiaryColor: tertiary }
                    : item
            )
        )
        try {
            await updateWardrobeItem(id, {
                color_hex: primary,
                secondary_color_hex: secondary,
                tertiary_color_hex: tertiary
            })
        } catch (err) {
            console.error("Color change failed:", err)
            loadWardrobe()
        }
    }

    // ── Build card props ──────────────────────────────────────
    const itemsWithHandlers: WardrobeCardProps[] = items.map((item) => ({
        ...item,
        onRename: (newName: string) => handleRename(item.id!, newName),
        onDelete: () => handleDelete(item.id!),
        onToggleFavorite: () => handleToggleFavorite(item.id!, item.isFavorite ?? false),
        onToggleUnderused: () => handleToggleUnderused(item.id!, item.isUnderused ?? false),
        onGenerateOutfit: () => handleGenerateOutfit(item.id!),
        onChangeCategory: (newCat: string) => handleChangeCategory(item.id!, newCat),
        onChangeColors: (p: string, s?: string, t?: string) => handleChangeColors(item.id!, p, s, t),
    }))

    const filteredItems = itemsWithHandlers.filter((item) =>
        matchesSection(item.category ?? "", selectedSection)
    )

    const isEmpty = items.length === 0 && !isLoading

    // ── Render: error ─────────────────────────────────────────
    if (hasError) {
        return (
            <div className="container py-12 px-8">
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                    <h2 className="text-2xl font-heading font-bold mb-2">
                        Something went wrong
                    </h2>
                    <p className="text-muted-foreground mb-6">
                        We couldn't load your wardrobe. Please try again.
                    </p>
                    <Button onClick={loadWardrobe}>Retry</Button>
                </div>
            </div>
        )
    }

    // ── Render: empty ─────────────────────────────────────────
    if (isEmpty) {
        return (
            <div className="container py-12 px-8">
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <div className="mb-5 h-14 w-14 rounded-xl border bg-card flex items-center justify-center">
                        <Shirt className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
                    </div>
                    <h2 className="text-2xl font-medium tracking-tight mb-2">
                        Your wardrobe is empty
                    </h2>
                    <p className="text-muted-foreground mb-6 max-w-md">
                        Start building your digital wardrobe by uploading photos of
                        your clothing items.
                    </p>
                    <Link href="/upload">
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" />
                            Add your first item
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    // ── Render: populated ─────────────────────────────────────
    return (
        <div className="container py-12 px-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-medium tracking-tight mb-1">Wardrobe</h1>
                    <p className="text-sm text-muted-foreground tabular-nums">
                        {selectedSection === "all"
                            ? `${items.length} ${items.length === 1 ? "item" : "items"}`
                            : `${filteredItems.length} of ${items.length} ${items.length === 1 ? "item" : "items"}`}
                    </p>
                </div>
                <Link href="/upload">
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add items
                    </Button>
                </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-8" role="group" aria-label="Filter wardrobe by category">
                {CATEGORY_SECTIONS.map((section) => {
                    const count = items.filter((item) =>
                        matchesSection(item.category ?? "", section.id)
                    ).length
                    const isActive = selectedSection === section.id
                    return (
                        <Button
                            key={section.id}
                            type="button"
                            variant={isActive ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedSection(section.id)}
                            aria-pressed={isActive}
                            className="gap-1.5"
                        >
                            <span>{section.label}</span>
                            {!isLoading && (
                                <span
                                    className={
                                        isActive
                                            ? "text-xs opacity-80"
                                            : "text-xs text-muted-foreground"
                                    }
                                >
                                    ({count})
                                </span>
                            )}
                        </Button>
                    )
                })}
            </div>

            {!isLoading && filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[280px] text-center border rounded-lg bg-muted/10 p-8">
                    <h2 className="text-lg font-semibold mb-1">
                        No items in {CATEGORY_SECTIONS.find((s) => s.id === selectedSection)?.label}
                    </h2>
                    <p className="text-sm text-muted-foreground mb-4">
                        Try another section or upload new clothing items.
                    </p>
                    <div className="flex gap-3">
                        <Button variant="outline" size="sm" onClick={() => setSelectedSection("all")}>
                            Show all items
                        </Button>
                        <Link href="/upload">
                            <Button size="sm">Add items</Button>
                        </Link>
                    </div>
                </div>
            ) : (
                <WardrobeGrid items={filteredItems} isLoading={isLoading} />
            )}
        </div>
    )
}
