import { useCallback } from "react"
import { useLocalStorage } from "./useLocalStorage"
import { format } from "date-fns"

export function useTodos() {
    const [allTodos, setAllTodos] = useLocalStorage("pm-todos", {})

    const getTodosForDate = useCallback(
        (date) => {
            const key = format(date, "yyyy-MM-dd")
            return allTodos[key] || []
        },
        [allTodos]
    )

    const addTodo = useCallback(
        (date, text) => {
            const key = format(date, "yyyy-MM-dd")
            const newTodo = {
                id: Date.now().toString(),
                text,
                completed: false,
                createdAt: new Date().toISOString(),
            }
            setAllTodos((prev) => ({
                ...prev,
                [key]: [...(prev[key] || []), newTodo],
            }))
        },
        [setAllTodos]
    )

    const toggleTodo = useCallback(
        (date, todoId) => {
            const key = format(date, "yyyy-MM-dd")
            setAllTodos((prev) => ({
                ...prev,
                [key]: (prev[key] || []).map((todo) =>
                    todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
                ),
            }))
        },
        [setAllTodos]
    )

    const removeTodo = useCallback(
        (date, todoId) => {
            const key = format(date, "yyyy-MM-dd")
            setAllTodos((prev) => ({
                ...prev,
                [key]: (prev[key] || []).filter((todo) => todo.id !== todoId),
            }))
        },
        [setAllTodos]
    )

    const getCompletionCount = useCallback(
        (date) => {
            const key = format(date, "yyyy-MM-dd")
            const todos = allTodos[key] || []
            return todos.filter((t) => t.completed).length
        },
        [allTodos]
    )

    const getCompletionHistory = useCallback(() => {
        const history = {}
        Object.entries(allTodos).forEach(([dateKey, todos]) => {
            const completedCount = todos.filter((t) => t.completed).length
            if (completedCount > 0) {
                history[dateKey] = completedCount
            }
        })
        return history
    }, [allTodos])

    return {
        allTodos,
        getTodosForDate,
        addTodo,
        toggleTodo,
        removeTodo,
        getCompletionCount,
        getCompletionHistory,
    }
}
