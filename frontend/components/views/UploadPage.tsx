"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { UploadDropzone } from "@/components/common/UploadDropzone"
import {
    UploadQueueItem,
    UploadQueueItemProps,
} from "@/components/common/UploadQueueItem"
import { uploadImage, getImageUrl, updateWardrobeItem } from "@/lib/api"

export function UploadPage() {
    const [queueItems, setQueueItems] = useState<UploadQueueItemProps[]>([])
    const router = useRouter()

    // Each file upload uses the filename as a stable key for queue lookup.
    // We also store the File objects so retry works without re-fetching blobs.
    const [fileStore] = useState<Map<string, File>>(new Map())

    const handleFilesSelected = async (files: File[]) => {
        // Add files to queue with processing status
        const newItems: UploadQueueItemProps[] = files.map((file) => {
            fileStore.set(file.name, file)
            return {
                filename: file.name,
                thumbnail: URL.createObjectURL(file),
                status: "processing" as const,
            }
        })
        setQueueItems((prev) => [...newItems, ...prev])

        // Upload each file to the backend
        for (const file of files) {
            try {
                const response = await uploadImage(file)

                setQueueItems((prev) =>
                    prev.map((item) =>
                        item.filename === file.name
                            ? {
                                ...item,
                                status: "success" as const,
                                thumbnail: getImageUrl(response.image_url),
                                itemId: response.item_id,
                                detectedCategory: response.category,
                            }
                            : item
                    )
                )
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : "Upload failed"
                setQueueItems((prev) =>
                    prev.map((item) =>
                        item.filename === file.name
                            ? { ...item, status: "error" as const, errorMessage }
                            : item
                    )
                )
            }
        }
    }

    // ── Category change ───────────────────────────────────────
    const handleChangeCategory = async (filename: string, newCategory: string) => {
        const item = queueItems.find((q) => q.filename === filename)
        if (!item?.itemId) return
        try {
            await updateWardrobeItem(item.itemId, { category: newCategory })
        } catch (err) {
            console.error("Category update failed:", err)
        }
    }

    // ── Remove ────────────────────────────────────────────────
    const handleRemove = (filename: string) => {
        setQueueItems((prev) => prev.filter((item) => item.filename !== filename))
    }

    // ── Retry ─────────────────────────────────────────────────
    const handleRetry = async (filename: string) => {
        const file = fileStore.get(filename)
        if (!file) return

        setQueueItems((prev) =>
            prev.map((item) =>
                item.filename === filename ? { ...item, status: "processing" as const } : item
            )
        )

        try {
            const response = await uploadImage(file)
            setQueueItems((prev) =>
                prev.map((item) =>
                    item.filename === filename
                        ? {
                            ...item,
                            status: "success" as const,
                            thumbnail: getImageUrl(response.image_url),
                            itemId: response.item_id,
                            detectedCategory: response.category,
                        }
                        : item
                )
            )
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Upload failed"
            setQueueItems((prev) =>
                prev.map((item) =>
                    item.filename === filename
                        ? { ...item, status: "error" as const, errorMessage }
                        : item
                )
            )
        }
    }

    return (
        <div className="container py-12 px-8 max-w-4xl">
            <div className="mb-8">
                <h1 className="text-3xl font-medium tracking-tight mb-2">Upload items</h1>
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
                                    onChangeCategory={
                                        item.status === "success"
                                            ? (cat) => handleChangeCategory(item.filename, cat)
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
