import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"

export interface OutfitSlideProps {
    images: string[]
    title: string
    description: string
}

export function OutfitSlide({ images, title, description }: OutfitSlideProps) {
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
                <div className="text-center space-y-2">
                    <h3 className="font-semibold text-lg">{title}</h3>
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>
            </CardContent>
        </Card>
    )
}
