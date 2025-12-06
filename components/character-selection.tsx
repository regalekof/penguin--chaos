"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CharacterSelectionProps {
  onClose: () => void
  onStart: (color: string, hat: number, glasses: number) => void
}

export default function CharacterSelection({ onClose, onStart }: CharacterSelectionProps) {
  const [selectedColor, setSelectedColor] = useState("blue")
  const [selectedHat, setSelectedHat] = useState(0)
  const [selectedGlasses, setSelectedGlasses] = useState(0)

  const colors = [
    { name: "Blue", value: "blue", color: "bg-blue-500" },
    { name: "Red", value: "red", color: "bg-red-500" },
    { name: "Green", value: "green", color: "bg-green-500" },
    { name: "Purple", value: "purple", color: "bg-purple-500" },
    { name: "Yellow", value: "yellow", color: "bg-yellow-500" },
  ]

  const hats = [
    { name: "None", emoji: "❄️" },
    { name: "Snow Cap", emoji: "⛄" },
    { name: "Earmuffs", emoji: "🧣" },
    { name: "Ice Crown", emoji: "❄️👑" },
  ]

  const glasses = [
    { name: "None", emoji: "❄️" },
    { name: "Snow Goggles", emoji: "🥽" },
    { name: "Ice Glasses", emoji: "❄️👓" },
  ]

  const handleStartGame = () => {
    onStart(selectedColor, selectedHat, selectedGlasses)
  }

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation()
    onClose()
  }

  const handleColorSelect = (color: string) => {
    console.log("Selecting color:", color)
    setSelectedColor(color)
  }

  const handleHatSelect = (index: number) => {
    console.log("Selecting hat:", index)
    setSelectedHat(index)
  }

  const handleGlassesSelect = (index: number) => {
    console.log("Selecting glasses:", index)
    setSelectedGlasses(index)
  }

  return (
    <AnimatePresence>
      <motion.div
        className="absolute inset-0 bg-black/70 flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
      >
        <motion.div
          className="bg-purple-900 border-4 border-yellow-400 rounded-xl p-6 w-full max-w-md pointer-events-auto"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", damping: 25 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Customize Your Pengu</h2>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleClose} 
              className="h-8 w-8 p-0 text-white hover:bg-purple-800"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Color Selection */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Penguin Color</h3>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color.name}
                    className={`w-12 h-12 rounded-full ${color.color} flex items-center justify-center transition-all cursor-pointer ${
                      selectedColor === color.value ? "ring-4 ring-white scale-110" : "opacity-70 hover:opacity-100"
                    }`}
                    onClick={() => handleColorSelect(color.value)}
                  >
                    {selectedColor === color.value && <Check className="text-white h-6 w-6" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Hat Selection */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Hat Style</h3>
              <div className="flex flex-wrap gap-2">
                {hats.map((hat, index) => (
                  <button
                    key={hat.name}
                    className={`w-12 h-12 rounded-lg bg-purple-800 flex items-center justify-center text-xl transition-all cursor-pointer ${
                      selectedHat === index ? "ring-4 ring-white scale-110" : "opacity-70 hover:opacity-100"
                    }`}
                    onClick={() => handleHatSelect(index)}
                  >
                    {hat.emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Glasses Selection */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Glasses</h3>
              <div className="flex flex-wrap gap-2">
                {glasses.map((glass, index) => (
                  <button
                    key={glass.name}
                    className={`w-12 h-12 rounded-lg bg-purple-800 flex items-center justify-center text-xl transition-all cursor-pointer ${
                      selectedGlasses === index ? "ring-4 ring-white scale-110" : "opacity-70 hover:opacity-100"
                    }`}
                    onClick={() => handleGlassesSelect(index)}
                  >
                    {glass.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="mt-6 bg-indigo-800 rounded-lg p-4 flex items-center justify-center">
            <div className="relative">
              <div
                className={`w-24 h-24 rounded-full ${colors.find((c) => c.value === selectedColor)?.color} flex items-center justify-center`}
              >
                <span className="text-4xl">🐧</span>
              </div>
              {selectedHat > 0 && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/3 text-3xl">
                  {hats[selectedHat].emoji}
                </div>
              )}
              {selectedGlasses > 0 && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-3xl">
                  {glasses[selectedGlasses].emoji}
                </div>
              )}
            </div>
          </div>

          <Button
            className="w-full mt-6 bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold py-3 rounded-lg border-2 border-yellow-600 hover:from-yellow-300 hover:to-orange-400 cursor-pointer"
            onClick={handleStartGame}
          >
            START GAME
          </Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
