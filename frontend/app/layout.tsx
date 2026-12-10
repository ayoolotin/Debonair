import type { Metadata } from "next"
import { DM_Sans, Newsreader } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/common/ThemeProvider"

const dmSans = DM_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    variable: "--font-sans",
})

const newsreader = Newsreader({
    subsets: ["latin"],
    weight: ["400", "500"],
    variable: "--font-display",
})

export const metadata: Metadata = {
    title: "debonair — Wardrobe & Outfit Planner",
    description: "Organize your wardrobe locally and build complete, color-matched outfits.",
    icons: {
        icon: "/icon.svg",
    },
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${dmSans.variable} ${newsreader.variable} font-sans antialiased`}>
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    )
}
