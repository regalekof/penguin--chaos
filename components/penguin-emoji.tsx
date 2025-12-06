"use client"

import { motion } from "framer-motion"

interface PenguinEmojiProps {
  type: string
  size?: "sm" | "md" | "lg"
  animated?: boolean
}

export default function PenguinEmoji({ type, size = "md", animated = true }: PenguinEmojiProps) {
  // Different penguin emoji styles based on type
  const getEmoji = () => {
    // In a real implementation, these would be different penguin emojis or images
    // For now, we'll use the same penguin emoji with different descriptions
    return "🐧"
  }

  const getSizeClass = () => {
    switch (size) {
      case "sm":
        return "text-xl"
      case "lg":
        return "text-4xl"
      default:
        return "text-2xl"
    }
  }

  if (animated) {
    return (
      <motion.div
        className={`${getSizeClass()} inline-block`}
        animate={{
          y: [0, -5, 0],
          rotate: [-5, 5, -5],
        }}
        transition={{
          duration: 2,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "reverse",
        }}
      >
        {getEmoji()}
      </motion.div>
    )
  }

  return <span className={`${getSizeClass()} inline-block`}>{getEmoji()}</span>
}
