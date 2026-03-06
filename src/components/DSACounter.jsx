import { useState, useRef, useEffect } from "react"
import { Minus, Plus, Code2, Trophy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const CHECKPOINT_STYLES = [
    { color: "text-yellow-500", bgDone: "bg-yellow-500/20 border-yellow-500/50", bar: "bg-yellow-500" },
    { color: "text-blue-500", bgDone: "bg-blue-500/20 border-blue-500/50", bar: "bg-blue-500" },
    { color: "text-purple-500", bgDone: "bg-purple-500/20 border-purple-500/50", bar: "bg-purple-500" },
]

function EditableCheckpoint({ value, style, reached, onSave }) {
    const [isEditing, setIsEditing] = useState(false)
    const [inputValue, setInputValue] = useState(String(value))
    const inputRef = useRef(null)

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus()
            inputRef.current.select()
        }
    }, [isEditing])

    const handleSave = () => {
        const num = parseInt(inputValue, 10)
        if (!isNaN(num) && num > 0) {
            onSave(num)
        } else {
            setInputValue(String(value))
        }
        setIsEditing(false)
    }

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSave()
        if (e.key === "Escape") {
            setInputValue(String(value))
            setIsEditing(false)
        }
    }

    if (isEditing) {
        return (
            <input
                ref={inputRef}
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className="w-10 h-7 text-center text-[11px] font-medium rounded-md border border-primary bg-background outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                min={1}
            />
        )
    }

    return (
        <div
            onClick={() => setIsEditing(true)}
            className={cn(
                "flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-medium transition-all duration-300 cursor-pointer hover:border-primary/50",
                reached
                    ? style.bgDone
                    : "border-border/30 text-muted-foreground/50"
            )}
            title="Click to edit checkpoint"
        >
            {reached ? (
                <Check className={cn("h-3 w-3", style.color)} />
            ) : (
                <Trophy className="h-3 w-3 opacity-40" />
            )}
            <span className={reached ? style.color : ""}>{value}</span>
        </div>
    )
}

export function DSACounter({ count, onIncrement, onDecrement, checkpoints, onCheckpointsChange }) {
    const minCheckpoint = checkpoints[0]
    const isCompleted = count >= minCheckpoint

    const fullCheckpoints = checkpoints.map((val, i) => ({
        value: val,
        ...CHECKPOINT_STYLES[i],
    }))

    const nextCheckpoint = fullCheckpoints.find((cp) => count < cp.value) || null
    const progress = nextCheckpoint
        ? Math.min(count / nextCheckpoint.value, 1)
        : 1

    const handleCheckpointSave = (index, newValue) => {
        const updated = [...checkpoints]
        updated[index] = newValue
        // Sort so they're always ascending
        updated.sort((a, b) => a - b)
        onCheckpointsChange(updated)
    }

    const allReached = count >= checkpoints[checkpoints.length - 1]

    return (
        <div
            className={cn(
                "rounded-lg border px-4 py-3 transition-all duration-300",
                isCompleted
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-border/50 bg-card/30"
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div
                        className={cn(
                            "h-6 w-6 rounded-md flex items-center justify-center transition-colors",
                            isCompleted ? "bg-emerald-500/20" : "bg-primary/10"
                        )}
                    >
                        <Code2
                            className={cn(
                                "h-3.5 w-3.5",
                                isCompleted ? "text-emerald-500" : "text-primary"
                            )}
                        />
                    </div>
                    <span className="text-sm font-medium">DSA Problems Solved</span>
                    {isCompleted && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded-full font-medium">
                            ✓ Done
                        </span>
                    )}
                </div>
            </div>

            {/* Counter Controls */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={onDecrement}
                        disabled={count === 0}
                        className="h-8 w-8 rounded-full"
                    >
                        <Minus className="h-3.5 w-3.5" />
                    </Button>

                    <div className="min-w-[48px] text-center">
                        <span
                            className={cn(
                                "text-2xl font-bold tabular-nums transition-colors",
                                isCompleted ? "text-emerald-500" : "text-foreground"
                            )}
                        >
                            {count}
                        </span>
                    </div>

                    <Button
                        variant="outline"
                        size="icon"
                        onClick={onIncrement}
                        className="h-8 w-8 rounded-full"
                    >
                        <Plus className="h-3.5 w-3.5" />
                    </Button>
                </div>

                {/* Editable Checkpoints */}
                <div className="flex items-center gap-1.5">
                    {fullCheckpoints.map((cp, i) => (
                        <EditableCheckpoint
                            key={i}
                            value={cp.value}
                            style={cp}
                            reached={count >= cp.value}
                            onSave={(newVal) => handleCheckpointSave(i, newVal)}
                        />
                    ))}
                </div>
            </div>

            {/* Progress to next checkpoint */}
            {nextCheckpoint && (
                <div className="mt-2.5">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-muted-foreground">
                            Next: {nextCheckpoint.value} problems
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                            {count}/{nextCheckpoint.value}
                        </span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "h-full rounded-full transition-all duration-500 ease-out",
                                nextCheckpoint.bar || "bg-primary"
                            )}
                            style={{ width: `${progress * 100}%` }}
                        />
                    </div>
                </div>
            )}

            {allReached && (
                <div className="mt-2 text-[10px] text-purple-400 font-medium flex items-center gap-1">
                    <Trophy className="h-3 w-3" />
                    All checkpoints reached! 🏆
                </div>
            )}
        </div>
    )
}
