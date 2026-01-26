"use client"

import Image from "next/image"
import { X, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type UploadStatus = "processing" | "success" | "error"

export interface UploadQueueItemProps {
    filename: string
    thumbnail: string
    status: UploadStatus
    errorMessage?: string
    onRemove?: () => void
    onRetry?: () => void
}

export function UploadQueueItem({
    filename,
    thumbnail,
    status,
    errorMessage,
    onRemove,
    onRetry,
}: UploadQueueItemProps) {
    return (
        <div
            className={cn(
                "flex items-center gap-4 p-4 rounded-lg border transition-all",
                status === "error" && "upload-error",
                status === "success" && "bg-success/5 border-success/30",
                status === "processing" && "bg-muted/30"
            )}
        >
            {/* Thumbnail */}
            <div className="relative h-16 w-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
                <Image
                    src={thumbnail}
                    alt={filename}
                    fill
                    className="object-cover"
                    sizes="64px"
                />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{filename}</p>
                <div className="flex items-center gap-2 mt-1">
                    {status === "processing" && (
                        <>
                            <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Processing...</span>
                        </>
                    )}
                    {status === "success" && (
                        <>
                            <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                            <span className="text-xs text-[#22C55E]">Added to wardrobe</span>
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
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
                {status === "error" && onRetry && (
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={onRetry}
                        className="h-8 text-xs"
                    >
                        Retry
                    </Button>
                )}
                {onRemove && (
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={onRemove}
                        className="h-8 w-8"
                    >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                    </Button>
                )}
            </div>
        </div>
    )
}
