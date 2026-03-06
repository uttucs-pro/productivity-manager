import { useMemo } from "react"
import { Code2, TrendingUp, Calendar, Flame } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function DSAStats({ totalSolved, currentWeekTotal, weeklyStats }) {
    const avgPerWeek = useMemo(() => {
        const nonZeroWeeks = weeklyStats.filter((w) => w.total > 0)
        if (nonZeroWeeks.length === 0) return 0
        const total = nonZeroWeeks.reduce((sum, w) => sum + w.total, 0)
        return (total / nonZeroWeeks.length).toFixed(1)
    }, [weeklyStats])

    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-primary" />
                    DSA Stats
                </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
                {/* Summary Stats */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg bg-secondary/50 p-3 text-center">
                        <div className="text-2xl font-bold text-foreground tabular-nums">
                            {totalSolved}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-center gap-1">
                            <Calendar className="h-3 w-3" />
                            All Time
                        </div>
                    </div>
                    <div className="rounded-lg bg-secondary/50 p-3 text-center">
                        <div className="text-2xl font-bold text-primary tabular-nums">
                            {currentWeekTotal}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-center gap-1">
                            <Flame className="h-3 w-3" />
                            This Week
                        </div>
                    </div>
                    <div className="rounded-lg bg-secondary/50 p-3 text-center">
                        <div className="text-2xl font-bold text-emerald-500 tabular-nums">
                            {avgPerWeek}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Avg/Week
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
