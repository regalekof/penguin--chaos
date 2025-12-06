"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Trophy, Zap, Users } from "lucide-react"
import Game3D from "@/components/game-3d"
import XpCounter from "@/components/xp-counter"
import Timer from "@/components/timer"
import ChaosAlert from "@/components/chaos-alert"
import Leaderboard from "@/components/leaderboard"
import TipReaction from "@/components/tip-reaction"
import CharacterSelection from "@/components/character-selection"

export default function GameInterface() {
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [chaosAlert, setChaosAlert] = useState("")
  const [showTip, setShowTip] = useState(false)
  const [tipText, setTipText] = useState("")
  const [tipCharacter, setTipCharacter] = useState("")
  const [showCharacterSelection, setShowCharacterSelection] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [playerColor, setPlayerColor] = useState("blue")
  const [playerHat, setPlayerHat] = useState(0)
  const [playerGlasses, setPlayerGlasses] = useState(0)

  const chaosEvents = [
    "AVALANCHE INCOMING!",
    "PENGUIN PARTY TIME!",
    "ICE FISHING FRENZY!",
    "NORTHERN LIGHTS BOOST!",
    "GIANT POLAR BEAR SPOTTED!",
  ]

  const tips = [
    { text: "Collect blue ice orbs for double XP!", character: "penguin" },
    { text: "Watch out for thin ice patches!", character: "penguin" },
    { text: "Sliding on ice gives speed boosts!", character: "penguin" },
    { text: "Northern lights give special powers!", character: "penguin" },
    { text: "Team up to fish for bonus points!", character: "penguin" },
  ]

  useEffect(() => {
    // Show random tips
    const tipInterval = setInterval(() => {
      const randomTip = tips[Math.floor(Math.random() * tips.length)]
      setTipText(randomTip.text)
      setTipCharacter(randomTip.character)
      setShowTip(true)
      setTimeout(() => setShowTip(false), 4000)
    }, 15000)

    // Trigger chaos events
    const chaosInterval = setInterval(() => {
      const event = chaosEvents[Math.floor(Math.random() * chaosEvents.length)]
      setChaosAlert(event)
      setTimeout(() => setChaosAlert(""), 5000)
    }, 20000)

    return () => {
      clearInterval(tipInterval)
      clearInterval(chaosInterval)
    }
  }, [])

  const handleJoinGame = () => {
    setShowCharacterSelection(true)
  }

  const handleStartGame = (color: string, hat: number, glasses: number) => {
    setPlayerColor(color)
    setPlayerHat(hat)
    setPlayerGlasses(glasses)
    setShowCharacterSelection(false)
    setGameStarted(true)
  }

  return (
    <div className="relative w-full max-w-5xl aspect-[16/9] rounded-lg overflow-hidden border-4 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.5)]">
      {/* 3D Game */}
      <Game3D gameStarted={gameStarted} playerColor={playerColor} playerHat={playerHat} playerGlasses={playerGlasses} />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 flex justify-between items-center p-4 z-10">
          <XpCounter />
          <Timer initialTime={180} />
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="bg-purple-700 text-white border-yellow-400 pointer-events-auto hover:bg-purple-600"
              onClick={() => setShowLeaderboard(!showLeaderboard)}
            >
              <Trophy className="mr-2 h-4 w-4" />
              Leaderboard
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="bg-blue-600 text-white border-blue-400 pointer-events-auto hover:bg-blue-500"
              onClick={() => setShowCharacterSelection(true)}
            >
              <Users className="mr-2 h-4 w-4" />
              Characters
            </Button>
          </div>
        </div>

        {/* Chaos Alert */}
        <AnimatePresence>{chaosAlert && <ChaosAlert message={chaosAlert} />}</AnimatePresence>

        {/* Leaderboard Popup */}
        <AnimatePresence>
          {showLeaderboard && <Leaderboard onClose={() => setShowLeaderboard(false)} />}
        </AnimatePresence>

        {/* Character Selection */}
        <AnimatePresence>
          {showCharacterSelection && (
            <CharacterSelection onClose={() => setShowCharacterSelection(false)} onStart={handleStartGame} />
          )}
        </AnimatePresence>

        {/* Tip Reaction */}
        <AnimatePresence>{showTip && <TipReaction text={tipText} character={tipCharacter} />}</AnimatePresence>

        {/* Join Button */}
        {!gameStarted && (
          <motion.div
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-auto z-10"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{
              repeat: Number.POSITIVE_INFINITY,
              repeatType: "reverse",
              duration: 0.8,
            }}
          >
            <Button
              size="lg"
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-extrabold text-xl px-8 py-6 rounded-full border-4 border-white shadow-[0_0_15px_rgba(255,255,255,0.5)] hover:from-yellow-300 hover:to-orange-400"
              onClick={handleJoinGame}
            >
              JOIN ROUND
              <Zap className="ml-2 h-6 w-6" />
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  )
}
