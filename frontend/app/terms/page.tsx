import Link from "next/link"
import { AppLayout } from "@/components/layout/AppLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const sections = [
    {
        title: "1. Acceptance of Terms",
        body: "By accessing or using debonair, you agree to be bound by these Terms of Service. If you do not agree with these terms, please discontinue use of the application.",
    },
    {
        title: "2. Description of Service",
        body: "debonair is a wardrobe management and outfit-planning tool that helps you catalog clothing items, analyze colors and categories, and generate outfit suggestions.",
    },
    {
        title: "3. User Content & Ownership",
        body: "You retain full ownership of all photos and content you upload to debonair. You are responsible for ensuring that any images you upload do not infringe on the rights of others.",
    },
    {
        title: "4. Automated Suggestions Disclaimer",
        body: "Category detection, color extraction, and outfit pairings are generated automatically for convenience. While we strive for helpful recommendations, you are responsible for your final styling choices.",
    },
    {
        title: "5. Acceptable Use",
        body: "You agree not to misuse the application, attempt to disrupt its local or networked services, or use the software for any unlawful purpose.",
    },
    {
        title: "6. Limitation of Liability",
        body: "debonair is provided on an \"as is\" and \"as available\" basis without warranties of any kind. To the fullest extent permitted by law, the creators shall not be liable for any indirect or consequential damages arising from your use of the application.",
    },
    {
        title: "7. Modifications to Terms",
        body: "We may revise these Terms of Service from time to time. Continued use of debonair after updates are posted constitutes your acceptance of the revised terms.",
    },
]

export default function TermsOfServicePage() {
    return (
        <AppLayout>
            <div className="container py-12 px-8 max-w-4xl space-y-8">
                <div className="space-y-2">
                    <h1 className="text-3xl font-medium tracking-tight">Terms of Service</h1>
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
                    See also our{" "}
                    <Link href="/privacy" className="text-primary hover:underline">
                        Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link href="/faq" className="text-primary hover:underline">
                        FAQ
                    </Link>
                    .
                </p>
            </div>
        </AppLayout>
    )
}
