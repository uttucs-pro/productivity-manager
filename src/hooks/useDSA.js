import { useCallback, useMemo } from "react"
import { useLocalStorage } from "./useLocalStorage"
import {
    format,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    subWeeks,
} from "date-fns"

const DEFAULT_CHECKPOINTS = [4, 6, 12]

export function useDSA() {
    const [dsaData, setDsaData] = useLocalStorage("pm-dsa", {})
    const [checkpoints, setCheckpoints] = useLocalStorage("pm-dsa-checkpoints", DEFAULT_CHECKPOINTS)

    const getDSACount = useCallback(
        (date) => {
            const key = format(date, "yyyy-MM-dd")
            return dsaData[key] || 0
        },
        [dsaData]
    )

    const setDSACount = useCallback(
        (date, count) => {
            const key = format(date, "yyyy-MM-dd")
            setDsaData((prev) => ({
                ...prev,
                [key]: Math.max(0, count),
            }))
        },
        [setDsaData]
    )

    const incrementDSA = useCallback(
        (date) => {
            const key = format(date, "yyyy-MM-dd")
            setDsaData((prev) => ({
                ...prev,
                [key]: (prev[key] || 0) + 1,
            }))
        },
        [setDsaData]
    )

    const decrementDSA = useCallback(
        (date) => {
            const key = format(date, "yyyy-MM-dd")
            setDsaData((prev) => ({
                ...prev,
                [key]: Math.max(0, (prev[key] || 0) - 1),
            }))
        },
        [setDsaData]
    )

    // Is DSA task considered "completed" for a given date (min = first checkpoint)
    const minRequired = checkpoints[0] || 4

    const isDSACompleted = useCallback(
        (date) => {
            return getDSACount(date) >= minRequired
        },
        [getDSACount, minRequired]
    )

    // Total DSA problems solved all-time
    const totalDSASolved = useMemo(() => {
        return Object.values(dsaData).reduce((sum, count) => sum + count, 0)
    }, [dsaData])

    // Weekly stats: problems solved per week for the last N weeks
    const getWeeklyStats = useCallback(
        (numWeeks = 8) => {
            const today = new Date()
            const weeks = []

            for (let i = 0; i < numWeeks; i++) {
                const weekStart = startOfWeek(subWeeks(today, i), { weekStartsOn: 1 })
                const weekEnd = endOfWeek(subWeeks(today, i), { weekStartsOn: 1 })
                const days = eachDayOfInterval({
                    start: weekStart,
                    end: weekEnd > today ? today : weekEnd,
                })

                let weekTotal = 0
                days.forEach((day) => {
                    const key = format(day, "yyyy-MM-dd")
                    weekTotal += dsaData[key] || 0
                })

                weeks.push({
                    weekStart,
                    weekEnd,
                    label: format(weekStart, "MMM d"),
                    total: weekTotal,
                })
            }

            return weeks.reverse()
        },
        [dsaData]
    )

    // Current week total
    const currentWeekTotal = useMemo(() => {
        const today = new Date()
        const weekStart = startOfWeek(today, { weekStartsOn: 1 })
        const days = eachDayOfInterval({ start: weekStart, end: today })
        return days.reduce((sum, day) => {
            const key = format(day, "yyyy-MM-dd")
            return sum + (dsaData[key] || 0)
        }, 0)
    }, [dsaData])

    return {
        getDSACount,
        setDSACount,
        incrementDSA,
        decrementDSA,
        isDSACompleted,
        totalDSASolved,
        getWeeklyStats,
        currentWeekTotal,
        dsaData,
        checkpoints,
        setCheckpoints,
        minRequired,
    }
}
