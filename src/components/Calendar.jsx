import { useState } from "react"
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    addMonths,
    subMonths,
    isSameMonth,
    isSameDay,
    isToday,
    isBefore,
    startOfDay,
} from "date-fns"
import { ChevronLeft, ChevronRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function Calendar({
    selectedDate,
    onSelectDate,
    completionHistory = {},
    dsaData = {},
    allTodos = {},
    minRequired = 4,
}) {
    const [currentMonth, setCurrentMonth] = useState(startOfMonth(selectedDate))

    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(currentMonth)
    const calendarStart = startOfWeek(monthStart)
    const calendarEnd = endOfWeek(monthEnd)
    const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

    const today = startOfDay(new Date())

    const getDayStatus = (date) => {
        const key = format(date, "yyyy-MM-dd")
        const dsaCount = dsaData[key] || 0
        const todos = allTodos[key] || []
        const dsaReached = dsaCount >= minRequired
        const hasTodos = todos.length > 0
        const allTodosDone = hasTodos ? todos.every((t) => t.completed) : true
        const hasActivity = dsaCount > 0 || hasTodos
        const isPast = isBefore(date, today)

        // Only color days that have some activity or are past
        if (!hasActivity && !isPast) return { color: "none", tick: false }
        if (!hasActivity && isPast) return { color: "none", tick: false }

        if (dsaReached && allTodosDone) {
            return { color: "green", tick: hasTodos || dsaReached }
        }
        if (dsaReached) {
            return { color: "green", tick: false }
        }
        // DSA not reached but has activity
        if (hasActivity) {
            return { color: "red", tick: false }
        }

        return { color: "none", tick: false }
    }

    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                        className="h-8 w-8"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <CardTitle className="text-lg">{format(currentMonth, "MMMM yyyy")}</CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                        className="h-8 w-8"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="pb-4">
                <div className="grid grid-cols-7 gap-1 mb-2">
                    {DAY_NAMES.map((day) => (
                        <div key={day} className="text-center text-xs font-medium text-muted-foreground py-1">
                            {day}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day) => {
                        const { color, tick } = getDayStatus(day)
                        const isSelected = isSameDay(day, selectedDate)
                        const isCurrentMonth = isSameMonth(day, currentMonth)
                        const isDayToday = isToday(day)

                        return (
                            <button
                                key={day.toISOString()}
                                onClick={() => onSelectDate(day)}
                                className={cn(
                                    "relative h-10 w-full rounded-md text-sm font-medium transition-all duration-200 hover:bg-accent cursor-pointer",
                                    !isCurrentMonth && "text-muted-foreground/40",
                                    isCurrentMonth && "text-foreground",
                                    isSelected && "ring-2 ring-primary",
                                    isDayToday && !isSelected && "font-bold",
                                    // Color based on DSA status
                                    isCurrentMonth && color === "green" && "bg-emerald-500/30 dark:bg-emerald-500/25",
                                    isCurrentMonth && color === "red" && "bg-red-500/25 dark:bg-red-500/20",
                                    isDayToday && "ring-1 ring-foreground/20",
                                )}
                            >
                                <span className="relative">
                                    {format(day, "d")}
                                </span>
                                {tick && isCurrentMonth && (
                                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2">
                                        <Check className="h-3 w-3 text-emerald-500" strokeWidth={3} />
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}
