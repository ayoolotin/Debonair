"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, Loader2, Trash2, Maximize2, Layers, Shirt, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OutfitCarousel, type OutfitSlidePropsWithId } from "@/components/common/OutfitCarousel"
import { ManualOutfitBuilder } from "@/components/common/ManualOutfitBuilder"
import { OutfitSlideProps } from "@/components/common/OutfitSlide"
import { generateOutfits, getWardrobeItem, getImageUrl, getSavedOutfits, deleteOutfit, type Outfit, type WardrobeItem } from "@/lib/api"
import { markOutfitGenerated } from "@/components/common/OnboardingWidget"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"

export function OutfitsPage() {
    const searchParams = useSearchParams()
    const itemId = searchParams.get('item')
    const tabParam = searchParams.get('tab')
    const [activeTab, setActiveTab] = useState(
        itemId ? "generate" : tabParam === "build" ? "build" : "saved"
    )

    const [isLoading, setIsLoading] = useState(true)
    const [hasError, setHasError] = useState(false)
    const [queryItem, setQueryItem] = useState<WardrobeItem | null>(null)
    const [generatedOutfits, setGeneratedOutfits] = useState<OutfitSlidePropsWithId[]>([])

    const [isLoadingSaved, setIsLoadingSaved] = useState(true)
    const [savedOutfits, setSavedOutfits] = useState<OutfitSlidePropsWithId[]>([])

    useEffect(() => {
        const loadGenerateTab = async () => {
            if (!itemId) {
                setIsLoading(false)
                return
            }
            try {
                setIsLoading(true)
                setHasError(false)

                // Load the query item
                const item = await getWardrobeItem(itemId)
                setQueryItem(item)

                // Generate outfits
                const outputs = await generateOutfits(itemId)

                // Transform to OutfitSlidePropsWithId
                const transformedOutfits: OutfitSlidePropsWithId[] = outputs.map((outfit: Outfit) => ({
                    id: outfit.id,
                    images: outfit.items.map(item => getImageUrl(item.image_path)),
                    title: outfit.title,
                    description: outfit.description,
                }))

                setGeneratedOutfits(transformedOutfits)
                // Mark onboarding step as done
                markOutfitGenerated()
            } catch (error) {
                console.error('Failed to generate outfits:', error)
                setHasError(true)
            } finally {
                setIsLoading(false)
            }
        }

        loadGenerateTab()
    }, [itemId])

    // Fetch saved outfits
    const loadSavedOutfits = async () => {
        try {
            setIsLoadingSaved(true)
            const outputs = await getSavedOutfits()
            const transformedOutfits: OutfitSlidePropsWithId[] = outputs.map((outfit: Outfit) => ({
                id: outfit.id,
                images: outfit.items.map(item => getImageUrl(item.image_path)),
                title: outfit.title,
                description: outfit.description,
            }))
            setSavedOutfits(transformedOutfits)
        } catch (error) {
            console.error('Failed to load saved outfits:', error)
        } finally {
            setIsLoadingSaved(false)
        }
    }

    useEffect(() => {
        loadSavedOutfits()
    }, [])

    const handleDeleteOutfit = async (outfitId: string) => {
        try {
            await deleteOutfit(outfitId)
            // Optimistic update
            setSavedOutfits(prev => prev.filter(outfit => outfit.id !== outfitId))
        } catch (error) {
            console.error('Failed to delete outfit:', error)
            // Re-fetch on error to ensure sync
            loadSavedOutfits()
        }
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
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-medium tracking-tight">Outfits</h1>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={(tab) => { setActiveTab(tab); if (tab === "saved") loadSavedOutfits() }} className="w-full">
                <TabsList className="mb-8 w-full max-w-lg grid grid-cols-3">
                    <TabsTrigger value="saved">Saved Outfits</TabsTrigger>
                    <TabsTrigger value="generate">Generate New</TabsTrigger>
                    <TabsTrigger value="build">Build Manually</TabsTrigger>
                </TabsList>

                <TabsContent value="saved" className="space-y-4">
                    {isLoadingSaved ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px]">
                            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                            <p className="text-muted-foreground">Loading your outfits...</p>
                        </div>
                    ) : savedOutfits.length === 0 ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] text-center rounded-xl border bg-card p-8">
                            <div className="mb-5 h-14 w-14 rounded-xl border bg-background flex items-center justify-center">
                                <Layers className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
                            </div>
                            <h2 className="text-xl font-medium tracking-tight mb-2">
                                No outfits saved yet
                            </h2>
                            <p className="text-sm text-muted-foreground mb-6 max-w-md">
                                Head to your Wardrobe, select an item, and generate your first outfit.
                            </p>
                            <Link href="/wardrobe">
                                <Button>Go to wardrobe</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {savedOutfits.map((outfit, i) => (
                                <div key={i} className="group relative border rounded-lg bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-2 right-2 text-muted-foreground hover:text-destructive z-10 bg-background/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => handleDeleteOutfit(outfit.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        <span className="sr-only">Delete outfit</span>
                                    </Button>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="absolute top-2 right-12 text-muted-foreground hover:text-foreground z-10 bg-background/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <Maximize2 className="h-4 w-4" />
                                                <span className="sr-only">Enlarge preview</span>
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl bg-card border-border overflow-hidden p-0">
                                            <div className="p-6">
                                                <div className={`grid ${outfit.images.length > 4 ? 'grid-cols-3' : 'grid-cols-2'} gap-4 mb-6`}>
                                                    {outfit.images.map((img, idx) => (
                                                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                                                            <Image src={img} alt="Outfit item" fill className="object-cover" sizes="(max-width: 768px) 50vw, 300px" />
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="text-center space-y-2">
                                                    <h3 className="font-semibold text-xl">{outfit.title}</h3>
                                                    <p className="text-sm text-muted-foreground">{outfit.description}</p>
                                                </div>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                    {/* Mini gallery for the card */}
                                    <div className="aspect-[3/4] p-4 flex gap-2">
                                        <div className="w-2/3 relative rounded-md overflow-hidden bg-muted">
                                            {outfit.images[0] && (
                                                <Image src={outfit.images[0]} alt="Outfit item" fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                                            )}
                                        </div>
                                        <div className="w-1/3 flex flex-col gap-2">
                                            {outfit.images.slice(1, 5).map((img, idx) => (
                                                <div key={idx} className="flex-1 relative rounded-md overflow-hidden bg-muted">
                                                    <Image src={img} alt="Outfit item" fill className="object-cover" sizes="(max-width: 768px) 50vw, 16vw" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="p-4 pt-0 border-t mt-4 bg-muted/10 space-y-2">
                                        <h3 className="font-semibold pt-4 line-clamp-1">{outfit.title}</h3>
                                        <p className="text-sm italic line-clamp-3">&quot;{outfit.description}&quot;</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="generate" className="space-y-4">
                    {!itemId ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] text-center rounded-xl border bg-card p-8">
                            <div className="mb-5 h-14 w-14 rounded-xl border bg-background flex items-center justify-center">
                                <Shirt className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
                            </div>
                            <h2 className="text-xl font-medium tracking-tight mb-2">
                                Choose an item to generate outfits
                            </h2>
                            <p className="text-sm text-muted-foreground mb-6 max-w-md">
                                Select a clothing item from your wardrobe to see outfit suggestions.
                            </p>
                            <Link href="/wardrobe">
                                <Button>Go to wardrobe</Button>
                            </Link>
                        </div>
                    ) : isLoading ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] rounded-xl border bg-card">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" strokeWidth={1.5} />
                            <p className="text-sm text-muted-foreground">Creating outfits...</p>
                        </div>
                    ) : hasError || !queryItem ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] text-center rounded-xl border bg-card p-8">
                            <div className="mb-5 h-14 w-14 rounded-xl border bg-background flex items-center justify-center">
                                <AlertCircle className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
                            </div>
                            <h2 className="text-xl font-medium tracking-tight mb-2">
                                Couldn&apos;t generate outfits
                            </h2>
                            <p className="text-sm text-muted-foreground mb-6 max-w-md">
                                Make sure your wardrobe has at least a top, a bottom, and shoes.
                            </p>
                            <Link href="/wardrobe">
                                <Button>Back to wardrobe</Button>
                            </Link>
                        </div>
                    ) : (
                        <>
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
                            <OutfitCarousel outfits={generatedOutfits} onOutfitSaved={loadSavedOutfits} />
                        </>
                    )}
                </TabsContent>

                <TabsContent value="build" className="space-y-4">
                    <ManualOutfitBuilder
                        onOutfitSaved={loadSavedOutfits}
                        onViewSaved={() => {
                            loadSavedOutfits()
                            setActiveTab("saved")
                        }}
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}
