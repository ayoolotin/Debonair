"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OutfitCarousel } from "@/components/common/OutfitCarousel"
import { OutfitSlideProps } from "@/components/common/OutfitSlide"
import { generateOutfits, getWardrobeItem, getImageUrl, type Outfit, type WardrobeItem } from "@/lib/api"
import { markOutfitGenerated } from "@/components/common/OnboardingWidget"

export function OutfitsPage() {
    const searchParams = useSearchParams()
    const itemId = searchParams.get('item')

    const [isLoading, setIsLoading] = useState(true)
    const [hasError, setHasError] = useState(false)
    const [queryItem, setQueryItem] = useState<WardrobeItem | null>(null)
    const [outfits, setOutfits] = useState<OutfitSlideProps[]>([])

    useEffect(() => {
        if (!itemId) {
            setIsLoading(false)
            return
        }

        const loadOutfits = async () => {
            try {
                setIsLoading(true)
                setHasError(false)

                // Load the query item
                const item = await getWardrobeItem(itemId)
                setQueryItem(item)

                // Generate outfits
                const generatedOutfits = await generateOutfits(itemId)

                // Transform to OutfitSlideProps
                const transformedOutfits: OutfitSlideProps[] = generatedOutfits.map((outfit: Outfit) => ({
                    images: outfit.items.map(item => getImageUrl(item.image_path)),
                    description: outfit.description,
                }))

                setOutfits(transformedOutfits)
                // Mark onboarding step as done
                markOutfitGenerated()
            } catch (error) {
                console.error('Failed to generate outfits:', error)
                setHasError(true)
            } finally {
                setIsLoading(false)
            }
        }

        loadOutfits()
    }, [itemId])

    if (!itemId) {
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

    if (hasError || !queryItem) {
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

                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <div className="mb-6 text-6xl">😕</div>
                    <h2 className="text-2xl font-heading font-bold mb-2">
                        Couldn't generate outfits
                    </h2>
                    <p className="text-muted-foreground mb-6 max-w-md">
                        Make sure you have at least 3 items in your wardrobe to generate outfit suggestions.
                    </p>
                    <Link href="/wardrobe">
                        <Button>Back to wardrobe</Button>
                    </Link>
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
                            src={getImageUrl(queryItem.image_path)}
                            alt={queryItem.name}
                            fill
                            className="object-cover"
                            sizes="64px"
                        />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-medium">{queryItem.name}</h3>
                        <p className="text-sm text-muted-foreground">
                            {queryItem.category.charAt(0).toUpperCase() + queryItem.category.slice(1)} |{" "}
                            <span
                                className="inline-flex items-center gap-1"
                            >
                                <span
                                    className="inline-block h-3 w-3 rounded-full border"
                                    style={{ backgroundColor: queryItem.color_hex }}
                                />
                                {queryItem.color_hex}
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Outfit carousel */}
            <OutfitCarousel outfits={outfits} />
        </div>
    )
}
