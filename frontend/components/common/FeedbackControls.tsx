"use client"

import { useState } from "react"
import { ThumbsUp, ThumbsDown, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { markOutfitRated } from "@/components/common/OnboardingWidget"

interface FeedbackControlsProps {
    onThumbsUp?: () => void
    onThumbsDown?: () => void
    onRate?: (rating: number) => void
}

export function FeedbackControls({
    onThumbsUp,
    onThumbsDown,
    onRate,
}: FeedbackControlsProps) {
    const [thumbState, setThumbState] = useState<"up" | "down" | null>(null)
    const [rating, setRating] = useState<number>(0)
    const [showConfirmation, setShowConfirmation] = useState(false)

    const handleThumbsUp = () => {
        setThumbState("up")
        onThumbsUp?.()
        showFeedbackConfirmation()
    }

    const handleThumbsDown = () => {
        setThumbState("down")
        onThumbsDown?.()
        showFeedbackConfirmation()
    }

    const handleRate = (value: number) => {
        setRating(value)
        onRate?.(value)
        showFeedbackConfirmation()
    }

    const showFeedbackConfirmation = () => {
        setShowConfirmation(true)
        markOutfitRated()      // tick onboarding step
        setTimeout(() => setShowConfirmation(false), 2000)
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-center gap-3">
                <Button
                    variant={thumbState === "up" ? "default" : "outline"}
                    size="icon"
                    className={cn(
                        "h-10 w-10 rounded-full transition-all",
                        thumbState === "up" && "thumb-active"
                    )}
                    onClick={handleThumbsUp}
                >
                    <ThumbsUp className="h-5 w-5" />
                    <span className="sr-only">Thumbs up</span>
                </Button>
                <Button
                    variant={thumbState === "down" ? "default" : "outline"}
                    size="icon"
                    className={cn(
                        "h-10 w-10 rounded-full transition-all",
                        thumbState === "down" && "thumb-active"
                    )}
                    onClick={handleThumbsDown}
                >
                    <ThumbsDown className="h-5 w-5" />
                    <span className="sr-only">Thumbs down</span>
                </Button>
            </div>

            <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                    <button
                        key={value}
                        onClick={() => handleRate(value)}
                        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm transition-all hover:scale-110"
                    >
                        <Star
                            className={cn(
                                "h-6 w-6 transition-all",
                                value <= rating
                                    ? "fill-primary text-primary"
                                    : "text-muted-foreground hover:text-primary/50"
                            )}
                        />
                        <span className="sr-only">Rate {value} stars</span>
                    </button>
                ))}
            </div>

            {showConfirmation && (
                <p className="text-sm text-center text-muted-foreground animate-in fade-in duration-200">
                    Thanks, saved!
                </p>
            )}
        </div>
    )
}
