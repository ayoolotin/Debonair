"use client"

import { useState } from "react"
import { Bookmark, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { saveOutfit } from "@/lib/api"
import { markOutfitRated } from "@/components/common/OnboardingWidget"

interface SaveOutfitButtonProps {
    outfitId: string
    onSave?: () => void
}

export function FeedbackControls({ outfitId, onSave }: SaveOutfitButtonProps) {
    const [isSaving, setIsSaving] = useState(false)
    const [isSaved, setIsSaved] = useState(false)

    const handleSave = async () => {
        try {
            setIsSaving(true)
            await saveOutfit(outfitId)
            setIsSaved(true)
            onSave?.()
            markOutfitRated() // tick onboarding step (keeping old name for backward compatibility)
        } catch (error) {
            console.error("Failed to save outfit:", error)
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="flex flex-col items-center justify-center space-y-4">
            <Button
                size="lg"
                disabled={isSaving || isSaved}
                onClick={handleSave}
                variant={isSaved ? "secondary" : "default"}
                className="w-full sm:w-auto min-w-[200px] gap-2 font-medium"
            >
                {isSaved ? (
                    <>
                        <CheckCircle2 className="h-5 w-5" />
                        Saved to Wardrobe
                    </>
                ) : (
                    <>
                        <Bookmark className="h-5 w-5" />
                        {isSaving ? "Saving..." : "Save Outfit"}
                    </>
                )}
            </Button>
            {isSaved && (
                <p className="text-sm text-center text-muted-foreground animate-in fade-in duration-200">
                    You can find this in your Saved Outfits tab.
                </p>
            )}
        </div>
    )
}
