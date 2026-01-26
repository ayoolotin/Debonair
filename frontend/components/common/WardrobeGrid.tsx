import { WardrobeCard, WardrobeCardProps } from "./WardrobeCard"

interface WardrobeGridProps {
    items: WardrobeCardProps[]
    isLoading?: boolean
}

export function WardrobeGrid({ items, isLoading = false }: WardrobeGridProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                        <div className="aspect-[3/4] rounded-lg loading-skeleton" />
                        <div className="h-4 w-3/4 rounded loading-skeleton" />
                        <div className="h-3 w-1/2 rounded loading-skeleton" />
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {items.map((item, index) => (
                <WardrobeCard key={index} {...item} />
            ))}
        </div>
    )
}
