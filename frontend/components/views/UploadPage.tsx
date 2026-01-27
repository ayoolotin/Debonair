"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { UploadDropzone } from "@/components/common/UploadDropzone"
import {
    UploadQueueItem,
    UploadQueueItemProps,
} from "@/components/common/UploadQueueItem"
import { uploadImage, getImageUrl } from "@/lib/api"

export function UploadPage() {
    const [queueItems, setQueueItems] = useState<UploadQueueItemProps[]>([])
    const router = useRouter()

    const handleFilesSelected = async (files: File[]) => {
        // Add files to queue with processing status
        const newItems: UploadQueueItemProps[] = files.map((file) => ({
            filename: file.name,
            thumbnail: URL.createObjectURL(file),
            status: "processing" as const,
        }))

        setQueueItems((prev) => [...newItems, ...prev])

        // Upload each file
        for (const file of files) {
            try {
                const response = await uploadImage(file)

                // Update status to success
                setQueueItems((prev) =>
                    prev.map((item) =>
                        item.filename === file.name
                            ? {
                                ...item,
                                status: "success" as const,
                                thumbnail: getImageUrl(response.image_url),
                            }
                            : item
                    )
                )
            } catch (error) {
                // Update status to error
                const errorMessage = error instanceof Error ? error.message : "Upload failed"
                setQueueItems((prev) =>
                    prev.map((item) =>
                        item.filename === file.name
                            ? {
                                ...item,
                                status: "error" as const,
                                errorMessage,
                            }
                            : item
                    )
                )
            }
        }
    }

    const handleRemove = (filename: string) => {
        setQueueItems((prev) => prev.filter((item) => item.filename !== filename))
    }

    const handleRetry = async (filename: string) => {
        // Find the file in the queue
        const item = queueItems.find((item) => item.filename === filename)
        if (!item) return

        // Set to processing
        setQueueItems((prev) =>
            prev.map((item) =>
                item.filename === filename ? { ...item, status: "processing" as const } : item
            )
        )

        // Get the file from the thumbnail URL (this is a workaround)
        // In a real app, you'd store the File object
        try {
            const response = await fetch(item.thumbnail)
            const blob = await response.blob()
            const file = new File([blob], filename, { type: blob.type })

            const uploadResponse = await uploadImage(file)

            setQueueItems((prev) =>
                prev.map((item) =>
                    item.filename === filename
                        ? {
                            ...item,
                            status: "success" as const,
                            thumbnail: getImageUrl(uploadResponse.image_url),
                        }
                        : item
                )
            )
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Upload failed"
            setQueueItems((prev) =>
                prev.map((item) =>
                    item.filename === filename
                        ? {
                            ...item,
                            status: "error" as const,
                            errorMessage,
                        }
                        : item
                )
            )
        }
    }

    return (
        <div className="container py-12 px-8 max-w-4xl">
            <div className="mb-8">
                <h1 className="text-3xl font-heading font-bold mb-2">Upload items</h1>
                <p className="text-muted-foreground">
                    Use clear photos with good lighting, one item per photo
                </p>
            </div>

            <div className="space-y-8">
                <UploadDropzone onFilesSelected={handleFilesSelected} />

                {queueItems.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold">Upload Queue</h2>
                        <div className="space-y-3">
                            {queueItems.map((item) => (
                                <UploadQueueItem
                                    key={item.filename}
                                    {...item}
                                    onRemove={() => handleRemove(item.filename)}
                                    onRetry={
                                        item.status === "error"
                                            ? () => handleRetry(item.filename)
                                            : undefined
                                    }
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
