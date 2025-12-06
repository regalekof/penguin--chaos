"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Star } from "lucide-react"

export default function XpCounter() {
  const [xp, setXp] = useState(0)
  const [isIncreasing, setIsIncreasing] = useState(false)

  useEffect(() => {
    // Simulate XP increases
    const interval = setInterval(() => {
      const increase = Math.floor(Math.random() * 50) + 10
      setXp((prev) => prev + increase)
      setIsIncreasing(true)

      setTimeout(() => {
        setIsIncreasing(false)
      }, 500)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div
      className="flex items-center bg-purple-800/80 text-white px-4 py-2 rounded-full border-2 border-yellow-400"
      animate={{
        scale: isIncreasing ? [1, 1.1, 1] : 1,
      }}
      transition={{ duration: 0.5 }}
    >
      <Star className="w-5 h-5 text-yellow-400 mr-2" />
      <span className="font-bold text-lg">{xp.toLocaleString()}</span>
      <span className="text-xs ml-1 text-purple-200">XP</span>

      {isIncreasing && (
        <motion.div
          className="ml-2 text-yellow-300 font-bold"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          +{Math.floor(Math.random() * 50) + 10}
        </motion.div>
      )}
    </motion.div>
  )
}
