import { useState, useMemo } from "react"
import {
    format,
    differenceInWeeks,
    addWeeks,
    startOfWeek,
    isBefore,
    isAfter,
    parseISO,
} from "date-fns"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { CalendarDays, Target } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLocalStorage } from "@/hooks/useLocalStorage"

export function WeekBlocks() {
    const [config, setConfig] = useLocalStorage("pm-weekblocks", {
        startDate: "",
        endDate: "",
    })
    const [startInput, setStartInput] = useState(config.startDate)
    const [endInput, setEndInput] = useState(config.endDate)
    const [isEditing, setIsEditing] = useState(!config.startDate || !config.endDate)

    const handleSave = () => {
        if (!startInput || !endInput) return
        setConfig({ startDate: startInput, endDate: endInput })
        setIsEditing(false)
    }

    const weeks = useMemo(() => {
        if (!config.startDate || !config.endDate) return []

        const start = parseISO(config.startDate)
        const end = parseISO(config.endDate)

        if (isAfter(start, end)) return []

        const totalWeeks = differenceInWeeks(end, start) + 1
        const today = new Date()
        const todayWeekStart = startOfWeek(today, { weekStartsOn: 1 })
        const result = []

        for (let i = 0; i < totalWeeks; i++) {
            const weekStart = addWeeks(start, i)
            const isPast = isBefore(weekStart, todayWeekStart)
            const isCurrent =
                !isBefore(weekStart, todayWeekStart) &&
                isBefore(weekStart, addWeeks(todayWeekStart, 1))

            result.push({
                index: i,
                weekStart,
                isPast,
                isCurrent,
            })
        }

        return result
    }, [config.startDate, config.endDate])

    const totalWeeks = weeks.length
    const elapsedWeeks = weeks.filter((w) => w.isPast).length
    const remainingWeeks = totalWeeks - elapsedWeeks

    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">Life Weeks</CardTitle>
                    </div>
                    {!isEditing && config.startDate && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsEditing(true)}
                            className="text-xs h-7"
                        >
                            Edit
                        </Button>
                    )}
                </div>
                {!isEditing && totalWeeks > 0 && (
                    <CardDescription className="text-xs">
                        {elapsedWeeks} of {totalWeeks} weeks elapsed · {remainingWeeks} remaining
                    </CardDescription>
                )}
            </CardHeader>
            <CardContent className="pb-4">
                {isEditing ? (
                    <div className="space-y-3">
                        <div className="flex gap-3 items-end">
                            <div className="flex-1 space-y-1">
                                <label className="text-xs text-muted-foreground">Start Date</label>
                                <Input
                                    type="date"
                                    value={startInput}
                                    onChange={(e) => setStartInput(e.target.value)}
                                    className="bg-background/50 text-sm"
                                />
                            </div>
                            <div className="flex-1 space-y-1">
                                <label className="text-xs text-muted-foreground">End Date</label>
                                <Input
                                    type="date"
                                    value={endInput}
                                    onChange={(e) => setEndInput(e.target.value)}
                                    className="bg-background/50 text-sm"
                                />
                            </div>
                            <Button
                                onClick={handleSave}
                                size="sm"
                                disabled={!startInput || !endInput}
                                className="shrink-0"
                            >
                                <Target className="h-3.5 w-3.5 mr-1" />
                                Set
                            </Button>
                        </div>
                        {!startInput && !endInput && (
                            <p className="text-xs text-muted-foreground">
                                Choose a date range to visualize your weeks as blocks.
                            </p>
                        )}
                    </div>
                ) : totalWeeks > 0 ? (
                    <div
                        className="grid w-full gap-[3px]"
                        style={{
                            gridTemplateColumns: `repeat(auto-fill, minmax(14px, 1fr))`,
                        }}
                    >
                        {weeks.map((week) => (
                            <div
                                key={week.index}
                                title={`Week ${week.index + 1} — ${format(week.weekStart, "MMM d, yyyy")}`}
                                className={cn(
                                    "aspect-square rounded-[3px] transition-all duration-150",
                                    week.isPast && "bg-muted-foreground/30",
                                    week.isCurrent && "bg-primary ring-1 ring-primary",
                                    !week.isPast && !week.isCurrent && "bg-emerald-500/70 dark:bg-emerald-500/50"
                                )}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-muted-foreground/50">
                        <CalendarDays className="h-8 w-8 mb-2 stroke-1" />
                        <p className="text-xs">Set a date range to begin</p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
