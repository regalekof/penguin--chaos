"use client"

import { motion } from "framer-motion"
import { AlertTriangle } from "lucide-react"

interface ChaosAlertProps {
  message: string
}

export default function ChaosAlert({ message }: ChaosAlertProps) {
  return (
    <motion.div
      className="absolute top-16 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold py-3 px-6 rounded-lg border-2 border-yellow-400 shadow-lg flex items-center z-20"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -50, opacity: 0 }}
      transition={{
        type: "spring",
        stiffness: 500,
        damping: 30,
      }}
    >
      <AlertTriangle className="w-6 h-6 mr-2 text-yellow-300" />
      <motion.span
        animate={{
          scale: [1, 1.1, 1, 1.1, 1],
        }}
        transition={{
          duration: 2,
          repeat: Number.POSITIVE_INFINITY,
        }}
      >
        {message}
      </motion.span>
    </motion.div>
  )
}
