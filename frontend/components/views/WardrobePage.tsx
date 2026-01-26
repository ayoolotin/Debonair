"use client"

import { useState } from "react"
import { Plus, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WardrobeGrid } from "@/components/common/WardrobeGrid"
import { WardrobeCardProps } from "@/components/common/WardrobeCard"

// Placeholder data
const mockWardrobeItems: WardrobeCardProps[] = [
    {
        imageSrc: "https://placehold.co/400x600/e2e8f0/64748b?text=Blue+Shirt",
        name: "Classic Blue Shirt",
        category: "Tops",
        color: "#4A90E2",
        isUnderused: false,
        isFavorite: true,
    },
    {
        imageSrc: "https://placehold.co/400x600/f1f5f9/94a3b8?text=White+Tee",
        name: "White Cotton Tee",
        category: "Tops",
        color: "#FFFFFF",
        isUnderused: true,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/1e293b/cbd5e1?text=Black+Jeans",
        name: "Black Slim Jeans",
        category: "Bottoms",
        color: "#1F2937",
        isUnderused: false,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/7c3aed/c4b5fd?text=Purple+Dress",
        name: "Purple Evening Dress",
        category: "Dresses",
        color: "#7C3AED",
        isUnderused: true,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/059669/6ee7b7?text=Green+Jacket",
        name: "Green Bomber Jacket",
        category: "Outerwear",
        color: "#059669",
        isUnderused: false,
        isFavorite: true,
    },
    {
        imageSrc: "https://placehold.co/400x600/dc2626/fca5a5?text=Red+Sweater",
        name: "Red Knit Sweater",
        category: "Tops",
        color: "#DC2626",
        isUnderused: false,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/d97706/fcd34d?text=Tan+Chinos",
        name: "Tan Chinos",
        category: "Bottoms",
        color: "#D97706",
        isUnderused: false,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/0891b2/67e8f9?text=Cyan+Blouse",
        name: "Cyan Silk Blouse",
        category: "Tops",
        color: "#0891B2",
        isUnderused: true,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/4b5563/d1d5db?text=Gray+Coat",
        name: "Gray Wool Coat",
        category: "Outerwear",
        color: "#6B7280",
        isUnderused: false,
        isFavorite: true,
    },
    {
        imageSrc: "https://placehold.co/400x600/ec4899/f9a8d4?text=Pink+Skirt",
        name: "Pink Pleated Skirt",
        category: "Bottoms",
        color: "#EC4899",
        isUnderused: false,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/8b5cf6/c4b5fd?text=Violet+Cardigan",
        name: "Violet Cardigan",
        category: "Tops",
        color: "#8B5CF6",
        isUnderused: false,
        isFavorite: false,
    },
    {
        imageSrc: "https://placehold.co/400x600/0f172a/cbd5e1?text=Navy+Blazer",
        name: "Navy Blazer",
        category: "Outerwear",
        color: "#1E293B",
        isUnderused: false,
        isFavorite: false,
    },
]

export function WardrobePage() {
    const [isLoading, setIsLoading] = useState(false)
    const [hasError, setHasError] = useState(false)
    const items = mockWardrobeItems

    const isEmpty = items.length === 0 && !isLoading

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
                    <Button onClick={() => setHasError(false)}>Retry</Button>
                </div>
            </div>
        )
    }

    if (isEmpty) {
        return (
            <div className="container py-12 px-8">
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <div className="mb-6 text-6xl">👔</div>
                    <h2 className="text-2xl font-heading font-bold mb-2">
                        Your wardrobe is empty
                    </h2>
                    <p className="text-muted-foreground mb-6 max-w-md">
                        Start building your digital wardrobe by uploading photos of your clothing items.
                    </p>
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add your first item
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="container py-12 px-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-heading font-bold mb-2">Wardrobe</h1>
                    <p className="text-muted-foreground">
                        {items.length} {items.length === 1 ? "item" : "items"}
                    </p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add items
                </Button>
            </div>

            <WardrobeGrid items={items} isLoading={isLoading} />
        </div>
    )
}
