"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { Edit2, Trash2, Star, Sparkles, ChevronDown, Archive } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const CATEGORIES = ["top", "bottom", "outer", "dress", "shoes"] as const
type Category = typeof CATEGORIES[number]

const CATEGORY_LABELS: Record<Category, string> = {
    top: "Top",
    bottom: "Bottom",
    outer: "Outerwear",
    dress: "Dress",
    shoes: "Shoes",
}

export interface WardrobeCardProps {
    id?: string
    imageSrc: string
    name: string
    category: string
    subCategory?: string
    color: string
    secondaryColor?: string
    tertiaryColor?: string
    isUnderused?: boolean
    isFavorite?: boolean
    onRename?: (newName: string) => void
    onDelete?: () => void
    onToggleFavorite?: () => void
    onToggleUnderused?: () => void
    onGenerateOutfit?: () => void
    onChangeCategory?: (newCategory: string) => void
    onChangeColors?: (primary: string, secondary?: string, tertiary?: string) => void
}

export function WardrobeCard({
    imageSrc,
    name,
    category,
    subCategory,
    color,
    secondaryColor,
    tertiaryColor,
    isUnderused = false,
    isFavorite = false,
    onRename,
    onDelete,
    onToggleFavorite,
    onToggleUnderused,
    onGenerateOutfit,
    onChangeCategory,
    onChangeColors,
}: WardrobeCardProps) {
    const [isHovered, setIsHovered] = useState(false)

    // ── Rename ─────────────────────────────────────────────────
    const [isRenaming, setIsRenaming] = useState(false)
    const [renameValue, setRenameValue] = useState(name)
    const renameInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (isRenaming) renameInputRef.current?.focus()
    }, [isRenaming])

    const commitRename = () => {
        const trimmed = renameValue.trim()
        if (trimmed && trimmed !== name) onRename?.(trimmed)
        setIsRenaming(false)
    }
    const cancelRename = () => {
        setRenameValue(name)
        setIsRenaming(false)
    }

    // ── Delete confirm ─────────────────────────────────────────
    const [confirmingDelete, setConfirmingDelete] = useState(false)

    // ── Category picker ────────────────────────────────────────
    const [showCategoryPicker, setShowCategoryPicker] = useState(false)
    const pickerRef = useRef<HTMLDivElement>(null)

    // Close picker on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
                setShowCategoryPicker(false)
            }
        }
        if (showCategoryPicker) document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [showCategoryPicker])

    const displayCategory = CATEGORY_LABELS[category.toLowerCase() as Category] ?? category

    return (
        <Card
            className={cn("card-hover overflow-hidden group relative", isHovered && !isRenaming && "shadow-lg")}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
                setIsHovered(false)
                if (confirmingDelete) setConfirmingDelete(false)
            }}
        >
            {/* ── Image area ──────────────────────────────────── */}
            <div className="relative aspect-[3/4] bg-muted overflow-hidden">
                <Image
                    src={imageSrc}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                />

                {/* Hover overlay */}
                <div
                    className={cn(
                        "absolute inset-0 bg-black/45 flex flex-col items-center justify-center gap-2 transition-opacity duration-200 px-3",
                        isHovered ? "opacity-100" : "opacity-0"
                    )}
                >
                    {confirmingDelete ? (
                        <div className="flex flex-col items-center gap-2 text-center">
                            <p className="text-white text-xs font-medium">Delete this item?</p>
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    className="h-7 text-xs"
                                    onClick={(e) => { e.stopPropagation(); onDelete?.(); setConfirmingDelete(false) }}
                                >
                                    Delete
                                </Button>
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    className="h-7 text-xs"
                                    onClick={(e) => { e.stopPropagation(); setConfirmingDelete(false) }}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            {/* Rename */}
                            <Button
                                size="icon" variant="secondary"
                                className="h-8 w-8 rounded-full"
                                title="Rename"
                                onClick={(e) => { e.stopPropagation(); setRenameValue(name); setIsRenaming(true) }}
                            >
                                <Edit2 className="h-4 w-4" />
                                <span className="sr-only">Rename</span>
                            </Button>

                            {/* Generate outfit */}
                            <Button
                                size="icon" variant="secondary"
                                className="h-8 w-8 rounded-full"
                                title="Generate outfit"
                                onClick={(e) => { e.stopPropagation(); onGenerateOutfit?.() }}
                            >
                                <Sparkles className="h-4 w-4" />
                                <span className="sr-only">Generate outfit</span>
                            </Button>

                            {/* Delete */}
                            <Button
                                size="icon" variant="secondary"
                                className="h-8 w-8 rounded-full hover:bg-destructive hover:text-white"
                                title="Delete"
                                onClick={(e) => { e.stopPropagation(); setConfirmingDelete(true) }}
                            >
                                <Trash2 className="h-4 w-4" />
                                <span className="sr-only">Delete</span>
                            </Button>

                            {/* Under-used */}
                            <Button
                                size="icon"
                                variant={isUnderused ? "default" : "secondary"}
                                className={cn(
                                    "h-8 w-8 rounded-full",
                                    isUnderused && "bg-amber-500 hover:bg-amber-600 text-white border-0"
                                )}
                                title={isUnderused ? "Remove under-used tag" : "Tag as under-used"}
                                onClick={(e) => { e.stopPropagation(); onToggleUnderused?.() }}
                            >
                                <Archive className={cn("h-4 w-4", isUnderused && "fill-current")} />
                                <span className="sr-only">Under-used</span>
                            </Button>

                            {/* Favourite */}
                            <Button
                                size="icon"
                                variant={isFavorite ? "default" : "secondary"}
                                className={cn(
                                    "h-8 w-8 rounded-full",
                                    isFavorite && "bg-amber-400 hover:bg-amber-500 text-white border-0"
                                )}
                                title={isFavorite ? "Unfavourite" : "Favourite"}
                                onClick={(e) => { e.stopPropagation(); onToggleFavorite?.() }}
                            >
                                <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
                                <span className="sr-only">Favourite</span>
                            </Button>
                        </div>
                    )}
                </div>

                {/* Badges */}
                {isUnderused && (
                    <div className="absolute top-2 right-2">
                        <Badge variant="amber" className="text-xs">Under-used</Badge>
                    </div>
                )}
                {isFavorite && (
                    <div className="absolute top-2 left-2">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400 drop-shadow" />
                    </div>
                )}
            </div>

            {/* ── Card footer ─────────────────────────────────── */}
            <CardContent className="p-4 space-y-2">
                {/* Name — inline rename */}
                {isRenaming ? (
                    <input
                        ref={renameInputRef}
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={commitRename}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") commitRename()
                            if (e.key === "Escape") cancelRename()
                        }}
                        className="w-full text-black text-sm font-medium border rounded px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-primary"
                        onClick={(e) => e.stopPropagation()}
                    />
                ) : (
                    <h3
                        className="font-medium text-sm truncate cursor-text"
                        title="Double-click to rename"
                        onDoubleClick={() => { setRenameValue(name); setIsRenaming(true) }}
                    >
                        {name}
                    </h3>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                    {/* Category badge — click to change */}
                    <div className="relative" ref={pickerRef}>
                        <button
                            className="flex items-center gap-0.5 focus:outline-none"
                            title="Click to change category"
                            onClick={() => setShowCategoryPicker((v) => !v)}
                        >
                            <Badge
                                variant="outline"
                                className="text-xs cursor-pointer hover:border-primary hover:text-primary transition-colors gap-0.5"
                            >
                                {displayCategory}
                                <ChevronDown className="h-3 w-3 opacity-50" />
                            </Badge>
                        </button>

                        {showCategoryPicker && (
                            <div className="absolute bottom-full mb-1 left-0 z-50 bg-card border rounded-lg shadow-lg py-1 min-w-[120px]">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        className={cn(
                                            "w-full text-left px-3 py-1.5 text-xs hover:bg-muted transition-colors",
                                            cat === category.toLowerCase() && "font-semibold text-primary"
                                        )}
                                        onClick={() => {
                                            setShowCategoryPicker(false)
                                            if (cat !== category.toLowerCase()) onChangeCategory?.(cat)
                                        }}
                                    >
                                        {CATEGORY_LABELS[cat]}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sub-category pill */}
                    {subCategory && (
                        <Badge
                            variant="secondary"
                            className="text-xs capitalize"
                        >
                            {subCategory}
                        </Badge>
                    )}

                    {/* Colour swatches */}
                    <div className="flex items-center gap-1.5 ml-auto">
                        <div className="flex -space-x-1">
                            <label className="relative cursor-pointer" title="Change primary colour">
                                <div
                                    className="h-3.5 w-3.5 rounded-full border border-border z-30 peer"
                                    style={{ backgroundColor: color }}
                                />
                                <input
                                    type="color"
                                    value={color}
                                    onChange={(e) => onChangeColors?.(e.target.value, secondaryColor, tertiaryColor)}
                                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                />
                            </label>
                            {secondaryColor && (
                                <label className="relative cursor-pointer" title="Change secondary colour">
                                    <div
                                        className="h-3.5 w-3.5 rounded-full border border-border z-20 peer"
                                        style={{ backgroundColor: secondaryColor }}
                                    />
                                    <input
                                        type="color"
                                        value={secondaryColor}
                                        onChange={(e) => onChangeColors?.(color, e.target.value, tertiaryColor)}
                                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                    />
                                </label>
                            )}
                            {tertiaryColor && (
                                <label className="relative cursor-pointer" title="Change tertiary colour">
                                    <div
                                        className="h-3.5 w-3.5 rounded-full border border-border z-10 peer"
                                        style={{ backgroundColor: tertiaryColor }}
                                    />
                                    <input
                                        type="color"
                                        value={tertiaryColor}
                                        onChange={(e) => onChangeColors?.(color, secondaryColor, e.target.value)}
                                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                    />
                                </label>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
