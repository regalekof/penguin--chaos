"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Clock } from "lucide-react"

interface TimerProps {
  initialTime: number
}

export default function Timer({ initialTime }: TimerProps) {
  const [time, setTime] = useState(initialTime)
  const [isWarning, setIsWarning] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        if (prev <= 0) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (time <= 30) {
      setIsWarning(true)
    }
  }, [time])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`
  }

  return (
    <motion.div
      className={`flex items-center px-4 py-2 rounded-full border-2 ${
        isWarning ? "bg-red-600/80 border-yellow-400 text-white" : "bg-blue-700/80 border-blue-400 text-white"
      }`}
      animate={{
        scale: isWarning && time % 2 === 0 ? [1, 1.1, 1] : 1,
      }}
      transition={{ duration: 0.5 }}
    >
      <Clock className={`w-5 h-5 ${isWarning ? "text-yellow-300" : "text-blue-200"} mr-2`} />
      <span className="font-bold text-lg">{formatTime(time)}</span>
    </motion.div>
  )
}
