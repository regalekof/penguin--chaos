"use client"

import { motion } from "framer-motion"
import { X, Trophy, Crown, Medal } from "lucide-react"
import { Button } from "@/components/ui/button"

interface LeaderboardProps {
  onClose: () => void
}

export default function Leaderboard({ onClose }: LeaderboardProps) {
  const players = [
    { name: "IceSlider", xp: 12450, rank: 1 },
    { name: "ArcticWaddler", xp: 10820, rank: 2 },
    { name: "FrostyFlippers", xp: 9340, rank: 3 },
    { name: "SnowDiver", xp: 8120, rank: 4 },
    { name: "IglooBuilder", xp: 7650, rank: 5 },
    { name: "AuroraWatcher", xp: 6980, rank: 6 },
    { name: "PenguinSlider", xp: 5430, rank: 7 },
    { name: "AlaskanFlyer", xp: 4210, rank: 8 },
  ]

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-400" />
      case 2:
        return <Medal className="w-5 h-5 text-gray-300" />
      case 3:
        return <Medal className="w-5 h-5 text-amber-700" />
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-white">{rank}</span>
    }
  }

  return (
    <motion.div
      className="absolute top-16 right-4 w-72 bg-purple-900/95 border-2 border-yellow-400 rounded-lg shadow-lg overflow-hidden z-20"
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 300, opacity: 0 }}
    >
      <div className="flex items-center justify-between bg-purple-800 p-3 border-b border-purple-700">
        <div className="flex items-center">
          <Trophy className="w-5 h-5 text-yellow-400 mr-2" />
          <h3 className="font-bold text-white">Leaderboard</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 text-white hover:bg-purple-700">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {players.map((player, index) => (
          <motion.div
            key={player.name}
            className={`flex items-center p-3 border-b border-purple-700 ${index < 3 ? "bg-purple-800/50" : ""}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center mr-3">
              {getRankIcon(player.rank)}
            </div>
            <div className="flex-1">
              <div className="font-medium text-white">{player.name}</div>
              <div className="text-xs text-purple-300">{player.xp.toLocaleString()} XP</div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
