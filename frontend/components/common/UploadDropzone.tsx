"use client"

import { useCallback, useState } from "react"
import { Upload, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface UploadDropzoneProps {
    onFilesSelected?: (files: File[]) => void
}

export function UploadDropzone({ onFilesSelected }: UploadDropzoneProps) {
    const [isDragging, setIsDragging] = useState(false)

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault()
            setIsDragging(false)

            const files = Array.from(e.dataTransfer.files).filter((file) =>
                file.type.startsWith("image/")
            )

            if (files.length > 0 && onFilesSelected) {
                onFilesSelected(files)
            }
        },
        [onFilesSelected]
    )

    const handleFileInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = Array.from(e.target.files || [])
            if (files.length > 0 && onFilesSelected) {
                onFilesSelected(files)
            }
        },
        [onFilesSelected]
    )

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
                "relative border-2 border-dashed rounded-xl p-12 transition-[border-color,background-color] duration-150 ease-smooth",
                isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 bg-muted/20 hover:border-muted-foreground/40"
            )}
        >
            <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div
                    className={cn(
                        "h-16 w-16 rounded-full flex items-center justify-center transition-colors",
                        isDragging ? "bg-primary/10" : "bg-muted"
                    )}
                >
                    {isDragging ? (
                        <Upload className="h-8 w-8 text-primary" />
                    ) : (
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    )}
                </div>

                <div className="space-y-2">
                    <p className="text-lg font-medium">
                        {isDragging ? "Drop your photos here" : "Drag and drop photos"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Use clear photos, one item each
                    </p>
                </div>

                <div className="relative">
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileInput}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        id="file-upload"
                    />
                    <Button variant="outline" className="gap-2">
                        <Upload className="h-4 w-4" />
                        Select photos
                    </Button>
                </div>

                <p className="text-xs text-muted-foreground">
                    Supports JPG, PNG, WEBP up to 10MB each
                </p>
            </div>
        </div>
    )
}
