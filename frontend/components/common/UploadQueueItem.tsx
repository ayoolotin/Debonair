"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { X, Loader2, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const CATEGORIES = ["top", "bottom", "outer", "dress", "shoes"] as const
type Category = typeof CATEGORIES[number]
const CATEGORY_LABELS: Record<Category, string> = {
    top: "Top", bottom: "Bottom", outer: "Outerwear", dress: "Dress", shoes: "Shoes",
}

export type UploadStatus = "processing" | "success" | "error"

export interface UploadQueueItemProps {
    filename: string
    thumbnail: string
    status: UploadStatus
    errorMessage?: string
    /** Backend-assigned item ID (available after success) */
    itemId?: string
    /** Category detected by the backend (available after success) */
    detectedCategory?: string
    onRemove?: () => void
    onRetry?: () => void
    /** Called when user confirms or changes the category after upload */
    onChangeCategory?: (newCategory: string) => void
}

export function UploadQueueItem({
    filename,
    thumbnail,
    status,
    errorMessage,
    itemId,
    detectedCategory,
    onRemove,
    onRetry,
    onChangeCategory,
}: UploadQueueItemProps) {
    const [category, setCategory] = useState<string>(detectedCategory ?? "top")
    const [open, setOpen] = useState(false)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        if (detectedCategory) {
            setCategory(detectedCategory)
        }
    }, [detectedCategory])

    const handleCategoryChange = (cat: string) => {
        setCategory(cat)
        setOpen(false)
        setSaved(false)
        onChangeCategory?.(cat)
        // Brief "saved" flash
        setTimeout(() => setSaved(true), 50)
        setTimeout(() => setSaved(false), 1800)
    }

    return (
        <div
            className={cn(
                "flex items-center gap-4 p-4 rounded-xl border transition-[background-color,border-color] duration-150 ease-smooth",
                status === "error" && "upload-error",
                status === "success" && "bg-success/5 border-success/30",
                status === "processing" && "bg-muted/30"
            )}
        >
            {/* Thumbnail */}
            <div className="relative h-16 w-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
                <Image src={thumbnail} alt={filename} fill className="object-cover" sizes="64px" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{filename}</p>

                <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {/* Status indicator */}
                    {status === "processing" && (
                        <>
                            <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Processing…</span>
                        </>
                    )}
                    {status === "error" && (
                        <>
                            <AlertCircle className="h-3 w-3 text-destructive" />
                            <span className="text-xs text-destructive">
                                {errorMessage || "No clothing detected"}
                            </span>
                        </>
                    )}
                    {status === "success" && (
                        <>
                            <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                            <span className="text-xs text-[#22C55E]">Added to wardrobe</span>

                            {/* ── Inline category picker ─────────────────── */}
                            <span className="text-xs text-muted-foreground">·</span>
                            <div className="relative">
                                <button
                                    className="flex items-center gap-0.5 text-xs font-medium text-primary hover:underline focus:outline-none"
                                    onClick={() => setOpen((v) => !v)}
                                    title="Change category"
                                >
                                    {CATEGORY_LABELS[category as Category] ?? category}
                                    <ChevronDown className="h-3 w-3 opacity-60" />
                                </button>

                                {open && (
                                    <div className="absolute left-0 top-full mt-1 z-50 bg-white border rounded-lg shadow-lg py-1 min-w-[110px]">
                                        {CATEGORIES.map((cat) => (
                                            <button
                                                key={cat}
                                                className={cn(
                                                    "w-full text-left px-3 py-1.5 text-xs hover:bg-muted transition-colors",
                                                    cat === category && "font-semibold text-primary"
                                                )}
                                                onClick={() => handleCategoryChange(cat)}
                                            >
                                                {CATEGORY_LABELS[cat]}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {saved && (
                                <span className="text-xs text-muted-foreground animate-in fade-in duration-150">
                                    ✓ saved
                                </span>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
                {status === "error" && onRetry && (
                    <Button size="sm" variant="outline" onClick={onRetry} className="h-8 text-xs">
                        Retry
                    </Button>
                )}
                {onRemove && (
                    <Button size="icon" variant="ghost" onClick={onRemove} className="h-8 w-8">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                    </Button>
                )}
            </div>
        </div>
    )
}
