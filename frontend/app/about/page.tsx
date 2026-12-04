import { AppLayout } from "@/components/layout/AppLayout"

export default function About() {
    return (
        <AppLayout>
            <div className="container py-12 px-8 max-w-3xl">
                <h1 className="text-3xl font-medium tracking-tight mb-6">About debonair</h1>
                <div className="prose prose-slate max-w-none">
                    <p className="text-muted-foreground">
                        debonair is a minimalist, utility-focused wardrobe management tool designed
                        for sustainability-minded users who want to make the most of their existing
                        clothing.
                    </p>
                </div>
            </div>
        </AppLayout>
    )
}
