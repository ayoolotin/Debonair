"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import { Card } from "@/components/ui/card"

export function OnboardingWidget() {
    const [isExpanded, setIsExpanded] = useState(false)
    const progress = 12
    const total = 20
    const percentage = (progress / total) * 100

    const checklist = [
        { id: 1, label: "Upload first item", completed: true },
        { id: 2, label: "Add 10 items", completed: true },
        { id: 3, label: "Add 20 items", completed: false },
        { id: 4, label: "Generate first outfit", completed: false },
        { id: 5, label: "Rate an outfit", completed: false },
    ]

    return (
        <div className="fixed bottom-6 right-6 z-40">
            <Card className="w-64 shadow-lg">
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-full p-4 text-left hover:bg-accent/50 transition-colors rounded-lg"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Getting Started</span>
                        {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary transition-all duration-300"
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {progress}/{total}
                        </span>
                    </div>
                </button>

                {isExpanded && (
                    <div className="px-4 pb-4 space-y-2 border-t pt-3 mt-1">
                        {checklist.map((item) => (
                            <div key={item.id} className="flex items-center gap-2">
                                <div
                                    className={`h-4 w-4 rounded-sm border flex items-center justify-center ${item.completed
                                            ? "bg-primary border-primary"
                                            : "border-muted-foreground/30"
                                        }`}
                                >
                                    {item.completed && (
                                        <svg
                                            className="h-3 w-3 text-primary-foreground"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={3}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                    )}
                                </div>
                                <span
                                    className={`text-sm ${item.completed
                                            ? "text-muted-foreground line-through"
                                            : "text-foreground"
                                        }`}
                                >
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    )
}
