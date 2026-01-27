"use client"

import { useState, useEffect } from "react"
import { Plus, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WardrobeGrid } from "@/components/common/WardrobeGrid"
import { WardrobeCardProps } from "@/components/common/WardrobeCard"
import { getWardrobeItems, getImageUrl, type WardrobeItem } from "@/lib/api"
import Link from "next/link"

export function WardrobePage() {
    const [isLoading, setIsLoading] = useState(true)
    const [hasError, setHasError] = useState(false)
    const [items, setItems] = useState<WardrobeCardProps[]>([])

    const loadWardrobe = async () => {
        try {
            setIsLoading(true)
            setHasError(false)
            const wardrobeItems = await getWardrobeItems()

            // Transform API data to component props
            const transformedItems: WardrobeCardProps[] = wardrobeItems.map((item: WardrobeItem) => ({
                id: item.id,
                imageSrc: getImageUrl(item.image_path),
                name: item.name,
                category: item.category.charAt(0).toUpperCase() + item.category.slice(1),
                color: item.color_hex,
                isUnderused: item.is_underused,
                isFavorite: item.is_favorite,
            }))

            setItems(transformedItems)
        } catch (error) {
            console.error('Failed to load wardrobe:', error)
            setHasError(true)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadWardrobe()
    }, [])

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
                    <Button onClick={loadWardrobe}>Retry</Button>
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

    return (
        <div className="container py-12 px-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-heading font-bold mb-2">Wardrobe</h1>
                    <p className="text-muted-foreground">
                        {items.length} {items.length === 1 ? "item" : "items"}
                    </p>
                </div>
                <Link href="/upload">
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add items
                    </Button>
                </Link>
            </div>

            <WardrobeGrid items={items} isLoading={isLoading} />
        </div>
    )
}
