import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"

export interface OutfitSlideProps {
    images: string[]
    description: string
}

export function OutfitSlide({ images, description }: OutfitSlideProps) {
    return (
        <Card className="overflow-hidden">
            <CardContent className="p-6">
                {/* Outfit items in a 2x2 grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    {images.slice(0, 4).map((image, index) => (
                        <div
                            key={index}
                            className="relative aspect-square rounded-lg overflow-hidden bg-muted"
                        >
                            <Image
                                src={image}
                                alt={`Outfit item ${index + 1}`}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 50vw, 200px"
                            />
                        </div>
                    ))}
                </div>

                {/* Description */}
                <p className="text-center text-sm text-muted-foreground">
                    {description}
                </p>
            </CardContent>
        </Card>
    )
}
