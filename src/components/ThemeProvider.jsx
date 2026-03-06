import { createContext, useContext, useEffect, useState } from "react"

const ThemeContext = createContext({
    theme: "dark",
    setTheme: () => null,
})

export function ThemeProvider({ children, defaultTheme = "dark", storageKey = "pm-theme" }) {
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem(storageKey) || defaultTheme
        } catch {
            return defaultTheme
        }
    })

    useEffect(() => {
        const root = window.document.documentElement
        root.classList.remove("light", "dark")
        root.classList.add(theme)
    }, [theme])

    const value = {
        theme,
        setTheme: (t) => {
            localStorage.setItem(storageKey, t)
            setTheme(t)
        },
    }

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
    const context = useContext(ThemeContext)
    if (!context) throw new Error("useTheme must be used within a ThemeProvider")
    return context
}
