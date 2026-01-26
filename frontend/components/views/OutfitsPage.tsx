"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OutfitCarousel } from "@/components/common/OutfitCarousel"
import { OutfitSlideProps } from "@/components/common/OutfitSlide"

// Mock outfit data
const mockOutfits: OutfitSlideProps[] = [
    {
        images: [
            "https://placehold.co/400x400/4A90E2/ffffff?text=Blue+Shirt",
            "https://placehold.co/400x400/1F2937/cbd5e1?text=Black+Jeans",
            "https://placehold.co/400x400/059669/6ee7b7?text=Green+Jacket",
            "https://placehold.co/400x400/6B7280/d1d5db?text=Gray+Shoes",
        ],
        description: "Balanced casual look with complementary colors",
    },
    {
        images: [
            "https://placehold.co/400x400/f1f5f9/94a3b8?text=White+Tee",
            "https://placehold.co/400x400/D97706/fcd34d?text=Tan+Chinos",
            "https://placehold.co/400x400/DC2626/fca5a5?text=Red+Sneakers",
            "https://placehold.co/400x400/0891b2/67e8f9?text=Cyan+Cap",
        ],
        description: "Fresh summer outfit with bright accents",
    },
    {
        images: [
            "https://placehold.co/400x400/7c3aed/c4b5fd?text=Purple+Dress",
            "https://placehold.co/400x400/6B7280/d1d5db?text=Gray+Coat",
            "https://placehold.co/400x400/1e293b/cbd5e1?text=Black+Boots",
            "https://placehold.co/400x400/EC4899/f9a8d4?text=Pink+Bag",
        ],
        description: "Elegant evening ensemble with statement pieces",
    },
]

const mockQueryItem = {
    name: "Blue T-shirt",
    category: "Tops",
    material: "Cotton",
    color: "#4A90E2",
    thumbnail: "https://placehold.co/200x200/4A90E2/ffffff?text=Blue+Shirt",
}

export function OutfitsPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [hasQueryItem, setHasQueryItem] = useState(true)

    if (!hasQueryItem) {
        return (
            <div className="container py-12 px-8">
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <div className="mb-6 text-6xl">👕</div>
                    <h2 className="text-2xl font-heading font-bold mb-2">
                        Choose an item to generate outfits
                    </h2>
                    <p className="text-muted-foreground mb-6 max-w-md">
                        Select a clothing item from your wardrobe to see outfit suggestions
                    </p>
                    <Link href="/wardrobe">
                        <Button>Go to wardrobe</Button>
                    </Link>
                </div>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="container py-12 px-8">
                <div className="mb-8">
                    <Link href="/wardrobe">
                        <Button variant="ghost" className="gap-2 mb-4">
                            <ArrowLeft className="h-4 w-4" />
                            Back to wardrobe
                        </Button>
                    </Link>
                    <h1 className="text-3xl font-heading font-bold">Outfits</h1>
                </div>

                <div className="flex flex-col items-center justify-center min-h-[400px]">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">Creating outfits...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="container py-12 px-8 max-w-5xl">
            <div className="mb-8">
                <Link href="/wardrobe">
                    <Button variant="ghost" className="gap-2 mb-4">
                        <ArrowLeft className="h-4 w-4" />
                        Back to wardrobe
                    </Button>
                </Link>
                <h1 className="text-3xl font-heading font-bold">Outfits</h1>
            </div>

            {/* Query item bar */}
            <div className="mb-8 p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
                        <Image
                            src={mockQueryItem.thumbnail}
                            alt={mockQueryItem.name}
                            fill
                            className="object-cover"
                            sizes="64px"
                        />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-medium">{mockQueryItem.name}</h3>
                        <p className="text-sm text-muted-foreground">
                            {mockQueryItem.category} | {mockQueryItem.material} |{" "}
                            <span
                                className="inline-flex items-center gap-1"
                            >
                                <span
                                    className="inline-block h-3 w-3 rounded-full border"
                                    style={{ backgroundColor: mockQueryItem.color }}
                                />
                                {mockQueryItem.color}
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Outfit carousel */}
            <OutfitCarousel outfits={mockOutfits} />
        </div>
    )
}
