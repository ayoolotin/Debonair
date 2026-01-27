"use client"

import { useState } from "react"
import Image from "next/image"
import { Edit, Trash2, Settings, Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface WardrobeCardProps {
    id?: string
    imageSrc: string
    name: string
    category: string
    color: string
    isUnderused?: boolean
    isFavorite?: boolean
    onRename?: () => void
    onEdit?: () => void
    onDelete?: () => void
    onToggleFavorite?: () => void
}

export function WardrobeCard({
    imageSrc,
    name,
    category,
    color,
    isUnderused = false,
    isFavorite = false,
    onRename,
    onEdit,
    onDelete,
    onToggleFavorite,
}: WardrobeCardProps) {
    const [isHovered, setIsHovered] = useState(false)

    return (
        <Card
            className={cn("card-hover overflow-hidden group", isHovered && "shadow-lg")}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="relative aspect-[3/4] bg-muted overflow-hidden">
                <Image
                    src={imageSrc}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                />

                {/* Hover overlay with actions */}
                <div
                    className={cn(
                        "absolute inset-0 bg-black/40 flex items-center justify-center gap-2 transition-opacity duration-200",
                        isHovered ? "opacity-100" : "opacity-0"
                    )}
                >
                    <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8 rounded-full"
                        onClick={onRename}
                    >
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Rename</span>
                    </Button>
                    <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8 rounded-full"
                        onClick={onEdit}
                    >
                        <Settings className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                    </Button>
                    <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8 rounded-full"
                        onClick={onDelete}
                    >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                    </Button>
                    <Button
                        size="icon"
                        variant={isFavorite ? "default" : "secondary"}
                        className="h-8 w-8 rounded-full"
                        onClick={onToggleFavorite}
                    >
                        <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
                        <span className="sr-only">Favorite</span>
                    </Button>
                </div>

                {/* Badges */}
                {isUnderused && (
                    <div className="absolute top-2 right-2">
                        <Badge variant="amber" className="text-xs">
                            Under-used
                        </Badge>
                    </div>
                )}
            </div>

            <CardContent className="p-4 space-y-2">
                <h3 className="font-medium text-sm truncate">{name}</h3>
                <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                        {category}
                    </Badge>
                    <div className="flex items-center gap-1.5">
                        <div
                            className="h-3 w-3 rounded-full border border-border"
                            style={{ backgroundColor: color }}
                        />
                        <span className="text-xs text-muted-foreground">{color}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
