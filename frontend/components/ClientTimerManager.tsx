"use client"

import { useEffect } from "react"
import { useTimerStore } from "@/store/timerStore"

export function ClientTimerManager() {
    const { incrementAllTimers, initializeSocket } = useTimerStore()

    useEffect(() => {
        initializeSocket()
        const interval = setInterval(() => {
            incrementAllTimers()
        }, 1000)

        return () => clearInterval(interval)
    }, [incrementAllTimers, initializeSocket])

    return null
}
