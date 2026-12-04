import Link from "next/link"
import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const sections = [
    {
        title: "1. Local-First Philosophy",
        body: "debonair is designed with privacy in mind. Your clothing photos, wardrobe catalog, generated outfits, and ratings are stored locally on your machine rather than uploaded to external advertising or analytics platforms.",
    },
    {
        title: "2. Information You Provide",
        body: "When you use debonair, you may provide clothing images, custom item names, favorite flags, and outfit feedback ratings. This data is used solely to organize your wardrobe and generate outfit suggestions for you.",
    },
    {
        title: "3. Image Processing & Storage",
        body: "Uploaded images are processed by the local backend to detect garment categories and extract dominant colors. Processed files are saved in your local uploads folder and referenced in your local SQLite database.",
    },
    {
        title: "4. Browser Preferences",
        body: "debonair stores lightweight UI preferences—such as your light or dark theme selection and onboarding progress—in your browser's local storage so your settings persist between sessions.",
    },
    {
        title: "5. Data Retention & Deletion",
        body: "You have full control over your data. You can delete individual clothing items or saved outfits directly from the interface at any time, or remove the local database and uploaded files from your device.",
    },
    {
        title: "6. Changes to This Policy",
        body: "We may update this Privacy Policy from time to time to reflect improvements to the application. Any updates will be reflected on this page with an updated effective date.",
    },
]

export default function PrivacyPolicyPage() {
    return (
        <AppLayout>
            <div className="container py-12 px-8 max-w-4xl space-y-8">
                <div className="space-y-2">
                    <h1 className="text-3xl font-medium tracking-tight">Privacy Policy</h1>
                    <p className="text-sm text-muted-foreground">
                        Last updated: December 2026
                    </p>
                </div>

                <div className="space-y-4">
                    {sections.map((section) => (
                        <Card key={section.title}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-lg font-semibold">{section.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {section.body}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <p className="text-sm text-muted-foreground">
                    Have questions about how debonair works? Visit our{" "}
                    <Link href="/faq" className="text-primary hover:underline">
                        FAQ
                    </Link>{" "}
                    or read our{" "}
                    <Link href="/terms" className="text-primary hover:underline">
                        Terms of Service
                    </Link>
                    .
                </p>
            </div>
        </AppLayout>
    )
}
