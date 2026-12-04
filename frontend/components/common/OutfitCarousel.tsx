"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OutfitSlide, OutfitSlideProps } from "./OutfitSlide"
import { FeedbackControls } from "./FeedbackControls"

export interface OutfitSlidePropsWithId extends OutfitSlideProps {
    id: string
}

interface OutfitCarouselProps {
    outfits: OutfitSlidePropsWithId[]
    onOutfitSaved?: () => void
}

export function OutfitCarousel({ outfits, onOutfitSaved }: OutfitCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0)

    const goToPrevious = () => {
        setCurrentIndex((prev) => (prev === 0 ? outfits.length - 1 : prev - 1))
    }

    const goToNext = () => {
        setCurrentIndex((prev) => (prev === outfits.length - 1 ? 0 : prev + 1))
    }

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") {
                goToPrevious()
            } else if (e.key === "ArrowRight") {
                goToNext()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [outfits.length])

    if (outfits.length === 0) {
        return null
    }

    return (
        <div className="space-y-6">
            {/* Carousel header */}
            <div className="flex items-center justify-between">
                <Button
                    variant="outline"
                    size="icon"
                    onClick={goToPrevious}
                    className="rounded-full"
                >
                    <ChevronLeft className="h-5 w-5" />
                    <span className="sr-only">Previous outfit</span>
                </Button>

                <span className="text-sm font-medium">
                    Outfit {currentIndex + 1} / {outfits.length}
                </span>

                <Button
                    variant="outline"
                    size="icon"
                    onClick={goToNext}
                    className="rounded-full"
                >
                    <ChevronRight className="h-5 w-5" />
                    <span className="sr-only">Next outfit</span>
                </Button>
            </div>

            {/* Current outfit */}
            <div className="max-w-2xl mx-auto">
                <OutfitSlide {...outfits[currentIndex]} />
            </div>

            {/* Feedback controls / Save Button */}
            <div className="max-w-md mx-auto">
                <FeedbackControls outfitId={outfits[currentIndex].id} onSave={onOutfitSaved} />
            </div>

            {/* Dots indicator */}
            <div className="flex items-center justify-center gap-2">
                {outfits.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={`h-2 rounded-full transition-[background-color,width] duration-150 ease-smooth ${index === currentIndex
                            ? "w-8 bg-primary"
                            : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                            }`}
                    >
                        <span className="sr-only">Go to outfit {index + 1}</span>
                    </button>
                ))}
            </div>
        </div>
    )
}
