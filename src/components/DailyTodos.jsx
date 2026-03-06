import { useState } from "react"
import { format, isToday } from "date-fns"
import { Plus, Trash2, CheckCircle2, Circle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { DSACounter } from "@/components/DSACounter"
import { cn } from "@/lib/utils"

export function DailyTodos({
    selectedDate,
    todos,
    onAdd,
    onToggle,
    onRemove,
    dsaCount,
    onDSAIncrement,
    onDSADecrement,
    checkpoints,
    onCheckpointsChange,
}) {
    const [newTodoText, setNewTodoText] = useState("")

    const handleAdd = () => {
        const text = newTodoText.trim()
        if (!text) return
        onAdd(text)
        setNewTodoText("")
    }

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleAdd()
    }

    const completedCount = todos.filter((t) => t.completed).length
    const minCheckpoint = checkpoints?.[0] || 4
    const dsaCompleted = dsaCount >= minCheckpoint
    const totalTasks = todos.length + 1 // +1 for DSA
    const totalCompleted = completedCount + (dsaCompleted ? 1 : 0)
    const allDone = totalTasks > 0 && totalCompleted === totalTasks && todos.length > 0

    const dateLabel = isToday(selectedDate)
        ? "Today's Tasks"
        : format(selectedDate, "EEEE, MMM d")

    return (
        <Card className="h-full border-border/50 bg-card/50 backdrop-blur-sm flex flex-col">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                            {dateLabel}
                            {allDone && (
                                <Sparkles className="h-4 w-4 text-yellow-500 animate-pulse" />
                            )}
                        </CardTitle>
                        <CardDescription className="text-xs mt-1">
                            {`${totalCompleted}/${totalTasks} completed`}
                        </CardDescription>
                    </div>
                    {totalTasks > 0 && (
                        <div className="flex items-center gap-1.5">
                            <div className="h-2 w-20 bg-secondary rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${(totalCompleted / totalTasks) * 100}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col gap-3 overflow-hidden">
                {/* DSA Counter — always present */}
                <DSACounter
                    count={dsaCount}
                    onIncrement={onDSAIncrement}
                    onDecrement={onDSADecrement}
                    checkpoints={checkpoints}
                    onCheckpointsChange={onCheckpointsChange}
                />

                {/* Separator */}
                <div className="border-t border-border/30" />

                {/* Add Todo Input */}
                <div className="flex gap-2">
                    <Input
                        value={newTodoText}
                        onChange={(e) => setNewTodoText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Add a new task..."
                        className="flex-1 bg-background/50"
                    />
                    <Button
                        onClick={handleAdd}
                        size="icon"
                        disabled={!newTodoText.trim()}
                        className="shrink-0"
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>

                {/* Todo List */}
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 min-h-0">
                    {todos.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground/50 py-8">
                            <Circle className="h-10 w-10 mb-2 stroke-1" />
                            <p className="text-xs">Add custom tasks above</p>
                        </div>
                    )}
                    {todos.map((todo) => (
                        <div
                            key={todo.id}
                            className={cn(
                                "group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200",
                                "hover:bg-accent/50",
                                todo.completed && "opacity-60"
                            )}
                        >
                            <Checkbox
                                checked={todo.completed}
                                onCheckedChange={() => onToggle(todo.id)}
                                className="shrink-0"
                            />
                            <span
                                className={cn(
                                    "flex-1 text-sm transition-all duration-200 select-none",
                                    todo.completed && "line-through text-muted-foreground"
                                )}
                            >
                                {todo.text}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onRemove(todo.id)}
                                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-muted-foreground hover:text-destructive"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    ))}
                </div>

                {/* Summary Footer */}
                {allDone && (
                    <div className="mt-auto pt-3 border-t border-border/50">
                        <div className="flex items-center gap-2 text-sm text-emerald-500 font-medium">
                            <CheckCircle2 className="h-4 w-4" />
                            All tasks completed! Great job! 🎉
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
