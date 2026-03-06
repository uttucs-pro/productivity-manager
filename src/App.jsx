import { useState } from "react"
import { format } from "date-fns"
import { LayoutDashboard } from "lucide-react"
import { ThemeProvider } from "@/components/ThemeProvider"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Calendar } from "@/components/Calendar"
import { DailyTodos } from "@/components/DailyTodos"
import { Heatmap } from "@/components/Heatmap"
import { WeekBlocks } from "@/components/WeekBlocks"
import { DSAStats } from "@/components/DSAStats"
import { useTodos } from "@/hooks/useTodos"
import { useDSA } from "@/hooks/useDSA"

function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const { allTodos, getTodosForDate, addTodo, toggleTodo, removeTodo, getCompletionHistory } = useTodos()
  const {
    getDSACount,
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
  } = useDSA()

  const todos = getTodosForDate(selectedDate)
  const dsaCount = getDSACount(selectedDate)
  const weeklyStats = getWeeklyStats(8)

  // Merge todo completion + DSA completion for heatmap
  const todoHistory = getCompletionHistory()
  const completionHistory = { ...todoHistory }
  Object.entries(dsaData).forEach(([dateKey, count]) => {
    if (count >= minRequired) {
      completionHistory[dateKey] = (completionHistory[dateKey] || 0) + 1
    }
  })

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <LayoutDashboard className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Productivity Manager</h1>
              <p className="text-xs text-muted-foreground -mt-0.5">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          {/* Left Side: Calendar + Week Blocks + Heatmap */}
          <div className="flex flex-col gap-6">
            <Calendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              completionHistory={completionHistory}
              dsaData={dsaData}
              allTodos={allTodos}
              minRequired={minRequired}
            />
            <WeekBlocks />
            <Heatmap completionHistory={completionHistory} />
          </div>

          {/* Right Side: Daily Todos + DSA Stats */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-[72px] lg:max-h-[calc(100vh-112px)]">
            <div className="flex-1 min-h-0">
              <DailyTodos
                selectedDate={selectedDate}
                todos={todos}
                onAdd={(text) => addTodo(selectedDate, text)}
                onToggle={(id) => toggleTodo(selectedDate, id)}
                onRemove={(id) => removeTodo(selectedDate, id)}
                dsaCount={dsaCount}
                onDSAIncrement={() => incrementDSA(selectedDate)}
                onDSADecrement={() => decrementDSA(selectedDate)}
                checkpoints={checkpoints}
                onCheckpointsChange={setCheckpoints}
              />
            </div>
            <DSAStats
              totalSolved={totalDSASolved}
              currentWeekTotal={currentWeekTotal}
              weeklyStats={weeklyStats}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <Dashboard />
    </ThemeProvider>
  )
}

export default App
