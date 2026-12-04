import Link from "next/link"
import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const faqs = [
    {
        question: "What items do I need in my wardrobe to generate outfits?",
        answer:
            "Every generated outfit requires at least a top, a bottom (or a dress), and a pair of shoes. If your wardrobe is missing any of those categories, upload a few more pieces so debonair can build complete outfits.",
    },
    {
        question: "How does debonair categorize my clothing?",
        answer:
            "When you upload a photo, our computer vision pipeline detects the garment, assigns it to a category (top, bottom, dress, outer, or shoes), and extracts its dominant color using K-means clustering.",
    },
    {
        question: "How are outfit combinations scored?",
        answer:
            "Outfits are ranked using color harmony (comparing RGB color distance between pieces), item diversity, and completeness—favoring balanced combinations with optional outerwear.",
    },
    {
        question: "Where are my photos and wardrobe data stored?",
        answer:
            "debonair is local-first. Uploaded images are stored in your local backend uploads directory and wardrobe metadata is saved in a local SQLite database. Your data is not sold or shared with third parties.",
    },
    {
        question: "Can I edit or remove items after uploading?",
        answer:
            "Yes. On the Wardrobe page you can rename items, mark favorites, or delete items you no longer want in your digital closet.",
    },
    {
        question: "What image formats work best?",
        answer:
            "Clear, well-lit photos (JPEG, PNG, or WebP) against a simple background produce the most accurate garment detection and color extraction results.",
    },
]

export default function FAQPage() {
    return (
        <AppLayout>
            <div className="container py-12 px-8 max-w-4xl space-y-10">
                <div className="space-y-3">
                    <h1 className="text-3xl font-medium tracking-tight">Frequently Asked Questions</h1>
                    <p className="text-muted-foreground">
                        Answers to common questions about uploading clothes, generating outfits, and how debonair works.
                    </p>
                </div>

                <div className="grid gap-4">
                    {faqs.map((faq) => (
                        <Card key={faq.question}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-lg font-semibold">{faq.question}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {faq.answer}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-6">
                    <div className="space-y-1">
                        <h2 className="font-semibold">Ready to build your wardrobe?</h2>
                        <p className="text-sm text-muted-foreground">
                            Upload a top, bottom, and pair of shoes to generate your first outfit.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Link href="/upload">
                            <Button>Upload Items</Button>
                        </Link>
                        <Link href="/wardrobe">
                            <Button variant="outline">View Wardrobe</Button>
                        </Link>
                    </div>
                </div>
            </div>
        </AppLayout>
    )
}
