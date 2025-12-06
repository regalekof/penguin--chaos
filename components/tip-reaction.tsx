"use client"

import { motion } from "framer-motion"
import { Lightbulb } from "lucide-react"

interface TipReactionProps {
  text: string
  character: string
}

export default function TipReaction({ text, character }: TipReactionProps) {
  return (
    <motion.div
      className="absolute bottom-28 left-1/2 transform -translate-x-1/2 bg-yellow-400/90 text-black font-medium py-2 px-4 rounded-lg border-2 border-yellow-600 shadow-lg flex items-center max-w-md z-20"
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 50, opacity: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      <div className="mr-3 text-2xl">{/* All characters are now penguin emojis */}🐧</div>
      <Lightbulb className="w-5 h-5 mr-2 text-yellow-700 flex-shrink-0" />
      <span>{text}</span>
    </motion.div>
  )
}
