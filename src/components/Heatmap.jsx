import { useMemo, useState } from "react"
import {
    format,
    subDays,
    startOfWeek,
    eachDayOfInterval,
    getDay,
    isSameDay,
} from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const WEEKS_TO_SHOW = 52
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""]

function getIntensityLevel(count) {
    if (count === 0) return 0
    if (count === 1) return 1
    if (count === 2) return 2
    if (count <= 3) return 3
    if (count <= 5) return 4
    return 5
}

const INTENSITY_CLASSES = [
    "bg-gray-100 dark:bg-[hsl(217,32%,12%)]",
    "bg-emerald-200 dark:bg-emerald-900/60",
    "bg-emerald-300 dark:bg-emerald-700/70",
    "bg-emerald-400 dark:bg-emerald-600/80",
    "bg-emerald-500",
    "bg-emerald-600 dark:bg-emerald-400",
]

export function Heatmap({ completionHistory = {} }) {
    const [hoveredDay, setHoveredDay] = useState(null)

    const { weeks, monthLabels } = useMemo(() => {
        const today = new Date()
        const startDate = startOfWeek(subDays(today, (WEEKS_TO_SHOW - 1) * 7))
        const allDays = eachDayOfInterval({ start: startDate, end: today })

        const weeksArr = []
        let currentWeek = []

        const firstDayOfWeek = getDay(allDays[0])
        for (let i = 0; i < firstDayOfWeek; i++) {
            currentWeek.push(null)
        }

        allDays.forEach((day) => {
            if (currentWeek.length === 7) {
                weeksArr.push(currentWeek)
                currentWeek = []
            }
            currentWeek.push(day)
        })

        while (currentWeek.length < 7) {
            currentWeek.push(null)
        }
        weeksArr.push(currentWeek)

        const labels = []
        let lastMonth = null
        weeksArr.forEach((week, weekIdx) => {
            const firstValid = week.find((d) => d !== null)
            if (firstValid) {
                const month = format(firstValid, "MMM")
                if (month !== lastMonth) {
                    labels.push({ month, weekIdx })
                    lastMonth = month
                }
            }
        })

        return { weeks: weeksArr, monthLabels: labels }
    }, [])

    const totalCompleted = Object.values(completionHistory).reduce((a, b) => a + b, 0)

    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Activity</CardTitle>
                    <span className="text-xs text-muted-foreground">
                        {totalCompleted} task{totalCompleted !== 1 ? "s" : ""} completed
                    </span>
                </div>
            </CardHeader>
            <CardContent className="pb-4">
                <div className="w-full">
                    {/* Month labels */}
                    <div className="flex mb-1" style={{ paddingLeft: "28px" }}>
                        {monthLabels.map(({ month, weekIdx }, i) => {
                            const nextIdx =
                                i < monthLabels.length - 1 ? monthLabels[i + 1].weekIdx : weeks.length
                            const span = nextIdx - weekIdx
                            return (
                                <div
                                    key={`${month}-${weekIdx}`}
                                    className="text-xs text-muted-foreground"
                                    style={{ flex: span, minWidth: 0 }}
                                >
                                    {span >= 2 ? month : ""}
                                </div>
                            )
                        })}
                    </div>

                    <div className="flex">
                        {/* Day labels */}
                        <div className="flex flex-col shrink-0 mr-1" style={{ gap: "3px" }}>
                            {DAY_LABELS.map((label, i) => (
                                <div
                                    key={i}
                                    className="text-[10px] text-muted-foreground flex items-center justify-end"
                                    style={{ height: "13px", width: "24px" }}
                                >
                                    {label}
                                </div>
                            ))}
                        </div>

                        {/* Grid — stretches to fill available width */}
                        <div className="flex flex-1 min-w-0" style={{ gap: "3px" }}>
                            {weeks.map((week, weekIdx) => (
                                <div
                                    key={weekIdx}
                                    className="flex flex-col flex-1 min-w-0"
                                    style={{ gap: "3px" }}
                                >
                                    {week.map((day, dayIdx) => {
                                        if (!day) {
                                            return (
                                                <div
                                                    key={dayIdx}
                                                    className="w-full rounded-[2px]"
                                                    style={{ aspectRatio: "1" }}
                                                />
                                            )
                                        }

                                        const key = format(day, "yyyy-MM-dd")
                                        const count = completionHistory[key] || 0
                                        const level = getIntensityLevel(count)
                                        const isToday = isSameDay(day, new Date())
                                        const isHovered = hoveredDay && isSameDay(hoveredDay, day)

                                        return (
                                            <div
                                                key={dayIdx}
                                                className="relative w-full"
                                                style={{ aspectRatio: "1" }}
                                                onMouseEnter={() => setHoveredDay(day)}
                                                onMouseLeave={() => setHoveredDay(null)}
                                            >
                                                <div
                                                    className={cn(
                                                        "w-full h-full rounded-[2px] transition-all duration-150",
                                                        INTENSITY_CLASSES[level],
                                                        isToday && "ring-1 ring-primary",
                                                        isHovered && "ring-1 ring-foreground/50 scale-110"
                                                    )}
                                                />
                                                {isHovered && (
                                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 pointer-events-none">
                                                        <div className="bg-popover text-popover-foreground border border-border rounded-md px-2.5 py-1.5 text-xs shadow-lg whitespace-nowrap">
                                                            <span className="font-medium">
                                                                {count} task{count !== 1 ? "s" : ""}
                                                            </span>{" "}
                                                            on {format(day, "MMM d, yyyy")}
                                                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-popover border-b border-r border-border rotate-45 -mt-1" />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-1.5 mt-3" style={{ paddingLeft: "28px" }}>
                        <span className="text-[10px] text-muted-foreground mr-1">Less</span>
                        {INTENSITY_CLASSES.map((cls, i) => (
                            <div key={i} className={cn("h-[12px] w-[12px] rounded-[2px]", cls)} />
                        ))}
                        <span className="text-[10px] text-muted-foreground ml-1">More</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
