"use client"

import { useState } from "react"
import { UploadDropzone } from "@/components/common/UploadDropzone"
import {
    UploadQueueItem,
    UploadQueueItemProps,
} from "@/components/common/UploadQueueItem"

// Mock queue data
const mockQueueItems: UploadQueueItemProps[] = [
    {
        filename: "blue-shirt.jpg",
        thumbnail: "https://placehold.co/200x200/4A90E2/ffffff?text=Shirt",
        status: "success",
    },
    {
        filename: "white-tee.jpg",
        thumbnail: "https://placehold.co/200x200/f1f5f9/94a3b8?text=Tee",
        status: "processing",
    },
    {
        filename: "random-photo.jpg",
        thumbnail: "https://placehold.co/200x200/ef4444/ffffff?text=Error",
        status: "error",
        errorMessage: "No clothing detected",
    },
]

export function UploadPage() {
    const [queueItems, setQueueItems] = useState<UploadQueueItemProps[]>(mockQueueItems)

    const handleFilesSelected = (files: File[]) => {
        // In a real app, this would upload files and add them to the queue
        const newItems: UploadQueueItemProps[] = files.map((file) => ({
            filename: file.name,
            thumbnail: URL.createObjectURL(file),
            status: "processing" as const,
        }))

        setQueueItems((prev) => [...newItems, ...prev])

        // Simulate processing
        setTimeout(() => {
            setQueueItems((prev) =>
                prev.map((item) =>
                    newItems.some((newItem) => newItem.filename === item.filename)
                        ? { ...item, status: "success" as const }
                        : item
                )
            )
        }, 2000)
    }

    const handleRemove = (filename: string) => {
        setQueueItems((prev) => prev.filter((item) => item.filename !== filename))
    }

    const handleRetry = (filename: string) => {
        setQueueItems((prev) =>
            prev.map((item) =>
                item.filename === filename ? { ...item, status: "processing" as const } : item
            )
        )

        // Simulate retry
        setTimeout(() => {
            setQueueItems((prev) =>
                prev.map((item) =>
                    item.filename === filename ? { ...item, status: "success" as const } : item
                )
            )
        }, 2000)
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
