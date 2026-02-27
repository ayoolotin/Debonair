"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"

type Theme = "light" | "dark" | "system"

interface ThemeContextValue {
    theme: Theme
    resolvedTheme: "light" | "dark"
    setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue>({
    theme: "system",
    resolvedTheme: "light",
    setTheme: () => { },
})

export function useTheme() {
    return useContext(ThemeContext)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>("system")
    const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light")

    // Load preference from localStorage on mount
    useEffect(() => {
        const stored = (localStorage.getItem("debonair-theme") as Theme) || "system"
        setThemeState(stored)
    }, [])

    // Apply theme to <html> element whenever it changes
    useEffect(() => {
        const root = document.documentElement
        const applyTheme = (t: Theme) => {
            if (t === "dark") {
                root.classList.add("dark")
                setResolvedTheme("dark")
            } else if (t === "light") {
                root.classList.remove("dark")
                setResolvedTheme("light")
            } else {
                // system
                const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
                if (prefersDark) {
                    root.classList.add("dark")
                    setResolvedTheme("dark")
                } else {
                    root.classList.remove("dark")
                    setResolvedTheme("light")
                }
            }
        }
        applyTheme(theme)

        // Listen for system preference changes when in "system" mode
        if (theme === "system") {
            const mq = window.matchMedia("(prefers-color-scheme: dark)")
            const handler = () => applyTheme("system")
            mq.addEventListener("change", handler)
            return () => mq.removeEventListener("change", handler)
        }
    }, [theme])

    const setTheme = (t: Theme) => {
        setThemeState(t)
        localStorage.setItem("debonair-theme", t)
    }

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}
