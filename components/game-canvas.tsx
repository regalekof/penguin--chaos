"use client"

import { useRef, useEffect, useState } from "react"
import { useMobile } from "@/hooks/use-mobile"

interface GameCanvasProps {
  gameStarted: boolean
}

export default function GameCanvas({ gameStarted }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isMobile = useMobile()
  const [playerPosition, setPlayerPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas dimensions
    const resizeCanvas = () => {
      const parent = canvas.parentElement
      if (parent) {
        canvas.width = parent.clientWidth
        canvas.height = parent.clientHeight
      }
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Game assets
    const penguinImages: HTMLImageElement[] = []
    const characterImages: Record<string, HTMLImageElement> = {}
    const itemImages: HTMLImageElement[] = []
    const tileImages: HTMLImageElement[] = []

    // Load penguin images
    const loadPenguins = () => {
      const colors = ["blue", "red", "green", "purple", "yellow"]
      colors.forEach((color, index) => {
        const img = new Image()
        img.src = `/placeholder.svg?height=100&width=100`
        img.crossOrigin = "anonymous"
        img.onload = () => {
          penguinImages.push(img)
        }
      })
    }

    // Load character images
    const loadCharacters = () => {
      const characters = ["banana", "frog", "pigeon", "sloth"]
      characters.forEach((character) => {
        const img = new Image()
        img.src = `/placeholder.svg?height=150&width=150`
        img.crossOrigin = "anonymous"
        img.onload = () => {
          characterImages[character] = img
        }
      })
    }

    // Load item images
    const loadItems = () => {
      const items = ["orb", "ice", "music", "coin"]
      items.forEach((item, index) => {
        const img = new Image()
        img.src = `/placeholder.svg?height=40&width=40`
        img.crossOrigin = "anonymous"
        img.onload = () => {
          itemImages.push(img)
        }
      })
    }

    // Load tile images
    const loadTiles = () => {
      const tileTypes = ["normal", "ice", "boost", "danger"]
      tileTypes.forEach((type, index) => {
        const img = new Image()
        img.src = `/placeholder.svg?height=80&width=80`
        img.crossOrigin = "anonymous"
        img.onload = () => {
          tileImages.push(img)
        }
      })
    }

    // Load all assets
    loadPenguins()
    loadCharacters()
    loadItems()
    loadTiles()

    // Game state
    type Penguin = {
      x: number
      y: number
      vx: number
      vy: number
      color: number
      hat: number
      glasses: number
      rotation: number
      scale: number
      expression: string
      isPlayer: boolean
    }

    type Character = {
      type: string
      x: number
      y: number
      scale: number
      rotation: number
      active: boolean
      animationPhase: number
    }

    type Item = {
      type: number
      x: number
      y: number
      scale: number
      collected: boolean
    }

    type Tile = {
      x: number
      y: number
      type: number
      active: boolean
      pulseScale: number
    }

    // Create game objects
    const penguins: Penguin[] = []
    const characters: Character[] = []
    const items: Item[] = []
    const tiles: Tile[] = []

    // Initialize game objects
    const initGame = () => {
      // Create player penguin
      const playerPenguin: Penguin = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: 0,
        vy: 0,
        color: Math.floor(Math.random() * 5),
        hat: Math.floor(Math.random() * 3),
        glasses: Math.floor(Math.random() * 2),
        rotation: 0,
        scale: 1,
        expression: "normal",
        isPlayer: true,
      }
      penguins.push(playerPenguin)

      // Create AI penguins
      for (let i = 0; i < 7; i++) {
        penguins.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          color: Math.floor(Math.random() * 5),
          hat: Math.floor(Math.random() * 3),
          glasses: Math.floor(Math.random() * 2),
          rotation: Math.random() * Math.PI * 2,
          scale: 0.8 + Math.random() * 0.4,
          expression: "normal",
          isPlayer: false,
        })
      }

      // Create characters
      const characterTypes = ["banana", "frog", "pigeon", "sloth"]
      characterTypes.forEach((type, index) => {
        characters.push({
          type,
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          scale: 0.8 + Math.random() * 0.4,
          rotation: Math.random() * Math.PI * 0.4 - Math.PI * 0.2,
          active: false,
          animationPhase: 0,
        })
      })

      // Create items
      for (let i = 0; i < 20; i++) {
        items.push({
          type: Math.floor(Math.random() * 4),
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          scale: 0.7 + Math.random() * 0.6,
          collected: false,
        })
      }

      // Create tiles
      const tileSize = 80
      const gridWidth = Math.ceil(canvas.width / tileSize)
      const gridHeight = Math.ceil(canvas.height / tileSize)

      for (let x = 0; x < gridWidth; x++) {
        for (let y = 0; y < gridHeight; y++) {
          if (Math.random() > 0.2) {
            // 80% chance to create a tile
            tiles.push({
              x: x * tileSize,
              y: y * tileSize,
              type: Math.floor(Math.random() * 4),
              active: Math.random() > 0.7,
              pulseScale: 0.9 + Math.random() * 0.2,
            })
          }
        }
      }
    }

    initGame()

    // Animation variables
    let time = 0
    let animationFrameId: number

    // Handle keyboard input for player movement
    const keys: Record<string, boolean> = {}
    const keyDownHandler = (e: KeyboardEvent) => {
      keys[e.key] = true
    }
    const keyUpHandler = (e: KeyboardEvent) => {
      keys[e.key] = false
    }

    window.addEventListener("keydown", keyDownHandler)
    window.addEventListener("keyup", keyUpHandler)

    // Mouse/touch input for mobile
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!gameStarted) return

      const rect = canvas.getBoundingClientRect()
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY

      const x = clientX - rect.left
      const y = clientY - rect.top

      setPlayerPosition({ x, y })
    }

    canvas.addEventListener("mousemove", handlePointerMove)
    canvas.addEventListener("touchmove", handlePointerMove)

    // Trigger character animations
    const triggerCharacterAnimation = () => {
      if (Math.random() > 0.99) {
        const randomCharacter = characters[Math.floor(Math.random() * characters.length)]
        randomCharacter.active = true
        setTimeout(() => {
          randomCharacter.active = false
        }, 5000)
      }
    }

    // Draw game
    const draw = () => {
      time += 0.016

      // Clear canvas with a dark blue Alaskan night sky
      ctx.fillStyle = "#0a1128" // dark blue night sky
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw Northern Lights (Aurora Borealis)
      const drawAurora = () => {
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.4)
        gradient.addColorStop(0, "rgba(0, 255, 128, 0.2)")
        gradient.addColorStop(0.5, "rgba(64, 128, 255, 0.1)")
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)")

        ctx.fillStyle = gradient

        // Create wavy aurora pattern
        ctx.beginPath()
        ctx.moveTo(0, 0)

        for (let x = 0; x < canvas.width; x += 20) {
          const y = 50 + Math.sin((x + time * 100) / 50) * 30
          ctx.lineTo(x, y)
        }

        ctx.lineTo(canvas.width, 0)
        ctx.closePath()
        ctx.fill()

        // Second aurora wave
        const gradient2 = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.5)
        gradient2.addColorStop(0, "rgba(128, 0, 255, 0.15)")
        gradient2.addColorStop(0.5, "rgba(0, 255, 255, 0.1)")
        gradient2.addColorStop(1, "rgba(0, 0, 0, 0)")

        ctx.fillStyle = gradient2

        ctx.beginPath()
        ctx.moveTo(0, 0)

        for (let x = 0; x < canvas.width; x += 20) {
          const y = 100 + Math.sin((x - time * 70) / 60) * 40
          ctx.lineTo(x, y)
        }

        ctx.lineTo(canvas.width, 0)
        ctx.closePath()
        ctx.fill()
      }

      drawAurora()

      // Draw distant mountains
      const drawMountains = () => {
        // Back mountains
        ctx.fillStyle = "#1a2c42"
        ctx.beginPath()
        ctx.moveTo(0, canvas.height * 0.5)

        for (let x = 0; x < canvas.width; x += 50) {
          const height = Math.sin(x * 0.01) * 50 + 100
          ctx.lineTo(x, canvas.height * 0.5 - height)
        }

        ctx.lineTo(canvas.width, canvas.height * 0.5)
        ctx.closePath()
        ctx.fill()

        // Front mountains with snow caps
        ctx.fillStyle = "#2a3c52"
        ctx.beginPath()
        ctx.moveTo(0, canvas.height * 0.6)

        const peaks: { x: number; y: number }[] = []

        for (let x = 0; x < canvas.width; x += 80) {
          const height = Math.sin(x * 0.02 + 1) * 70 + 130
          const y = canvas.height * 0.6 - height
          ctx.lineTo(x, y)
          peaks.push({ x, y })
        }

        ctx.lineTo(canvas.width, canvas.height * 0.6)
        ctx.closePath()
        ctx.fill()

        // Snow caps
        ctx.fillStyle = "#ffffff"
        peaks.forEach((peak) => {
          ctx.beginPath()
          ctx.moveTo(peak.x - 30, peak.y + 20)
          ctx.lineTo(peak.x, peak.y)
          ctx.lineTo(peak.x + 30, peak.y + 20)
          ctx.closePath()
          ctx.fill()
        })
      }

      drawMountains()

      // Draw snow ground
      ctx.fillStyle = "#e8f0ff" // light blue-white snow
      ctx.fillRect(0, canvas.height * 0.6, canvas.width, canvas.height * 0.4)

      // Draw ice tiles
      tiles.forEach((tile) => {
        if (tileImages[tile.type]) {
          const pulseScale = tile.pulseScale + Math.sin(time * 3) * 0.05

          ctx.save()
          ctx.translate(tile.x + 40, tile.y + 40)
          ctx.scale(pulseScale, pulseScale)

          // Draw ice tile glow if active
          if (tile.active) {
            ctx.shadowColor = "rgba(164, 219, 232, 0.8)" // ice blue glow
            ctx.shadowBlur = 15
          }

          // Different ice tile types
          let tileColor = "rgba(164, 219, 232, 0.7)" // default ice

          if (tile.type === 1) tileColor = "rgba(164, 219, 232, 0.9)" // solid ice
          if (tile.type === 2) tileColor = "rgba(164, 219, 232, 0.5)" // thin ice
          if (tile.type === 3) tileColor = "rgba(255, 100, 100, 0.5)" // danger ice

          ctx.fillStyle = tileColor
          ctx.fillRect(-40, -40, 80, 80)

          // Ice cracks or patterns
          ctx.strokeStyle = "rgba(255, 255, 255, 0.7)"
          ctx.lineWidth = 1

          if (tile.type === 1) {
            // Solid ice pattern
            ctx.beginPath()
            ctx.moveTo(-30, -30)
            ctx.lineTo(30, 30)
            ctx.moveTo(30, -30)
            ctx.lineTo(-30, 30)
            ctx.stroke()
          } else if (tile.type === 2) {
            // Thin ice cracks
            ctx.beginPath()
            ctx.moveTo(-40, 0)
            ctx.lineTo(40, 0)
            ctx.moveTo(0, -40)
            ctx.lineTo(0, 40)
            ctx.stroke()
          } else if (tile.type === 3) {
            // Danger ice
            ctx.beginPath()
            for (let i = 0; i < 5; i++) {
              ctx.moveTo(-40 + i * 20, -40)
              ctx.lineTo(-40 + i * 20, 40)
            }
            ctx.stroke()
          }

          ctx.restore()
        }
      })

      // Draw falling snow
      const drawSnow = () => {
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)"

        for (let i = 0; i < 100; i++) {
          const x = (Math.sin(i * 0.1 + time) * 0.5 + 0.5) * canvas.width
          const y = (time * 50 + i * 20) % canvas.height
          const size = Math.random() * 3 + 1

          ctx.beginPath()
          ctx.arc(x, y, size, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      drawSnow()

      // Draw items with floating animation
      items.forEach((item) => {
        if (!item.collected && itemImages[item.type]) {
          const floatY = Math.sin(time * 2 + item.x) * 5

          ctx.save()
          ctx.translate(item.x, item.y + floatY)
          ctx.scale(item.scale, item.scale)

          // Add glow effect
          ctx.shadowColor = item.type === 2 ? "rgba(255, 215, 0, 0.8)" : "rgba(147, 51, 234, 0.8)"
          ctx.shadowBlur = 15

          ctx.drawImage(itemImages[item.type], -20, -20, 40, 40)
          ctx.restore()
        }
      })

      // Update player penguin based on keyboard input
      if (gameStarted) {
        const playerPenguin = penguins.find((p) => p.isPlayer)
        if (playerPenguin) {
          // Keyboard controls
          const speed = 5
          if (keys["ArrowUp"] || keys["w"]) playerPenguin.vy = -speed
          else if (keys["ArrowDown"] || keys["s"]) playerPenguin.vy = speed
          else playerPenguin.vy *= 0.9

          if (keys["ArrowLeft"] || keys["a"]) playerPenguin.vx = -speed
          else if (keys["ArrowRight"] || keys["d"]) playerPenguin.vx = speed
          else playerPenguin.vx *= 0.9

          // Mouse/touch controls for mobile
          if (isMobile && playerPosition.x !== 0 && playerPosition.y !== 0) {
            const dx = playerPosition.x - playerPenguin.x
            const dy = playerPosition.y - playerPenguin.y
            const distance = Math.sqrt(dx * dx + dy * dy)

            if (distance > 5) {
              playerPenguin.vx = (dx / distance) * speed
              playerPenguin.vy = (dy / distance) * speed
            } else {
              playerPenguin.vx = 0
              playerPenguin.vy = 0
            }
          }

          // Update position
          playerPenguin.x += playerPenguin.vx
          playerPenguin.y += playerPenguin.vy

          // Bounce off walls
          if (playerPenguin.x < 50) playerPenguin.x = 50
          if (playerPenguin.x > canvas.width - 50) playerPenguin.x = canvas.width - 50
          if (playerPenguin.y < 50) playerPenguin.y = 50
          if (playerPenguin.y > canvas.height - 50) playerPenguin.y = canvas.height - 50

          // Calculate rotation based on movement
          if (Math.abs(playerPenguin.vx) > 0.1 || Math.abs(playerPenguin.vy) > 0.1) {
            playerPenguin.rotation = Math.atan2(playerPenguin.vy, playerPenguin.vx)
          }

          // Change expression randomly
          if (Math.random() > 0.99) {
            const expressions = ["normal", "happy", "surprised", "angry"]
            playerPenguin.expression = expressions[Math.floor(Math.random() * expressions.length)]
          }
        }
      }

      // Update AI penguins
      penguins.forEach((penguin) => {
        if (!penguin.isPlayer) {
          // Update position
          penguin.x += penguin.vx
          penguin.y += penguin.vy

          // Bounce off walls
          if (penguin.x < 0 || penguin.x > canvas.width) penguin.vx *= -1
          if (penguin.y < 0 || penguin.y > canvas.height) penguin.vy *= -1

          // Gradually change direction
          penguin.vx += (Math.random() - 0.5) * 0.2
          penguin.vy += (Math.random() - 0.5) * 0.2

          // Limit speed
          const speed = Math.sqrt(penguin.vx * penguin.vx + penguin.vy * penguin.vy)
          if (speed > 5) {
            penguin.vx = (penguin.vx / speed) * 5
            penguin.vy = (penguin.vy / speed) * 5
          }

          // Calculate rotation based on movement
          penguin.rotation = Math.atan2(penguin.vy, penguin.vx)

          // Change expression randomly
          if (Math.random() > 0.99) {
            const expressions = ["normal", "happy", "surprised", "angry"]
            penguin.expression = expressions[Math.floor(Math.random() * expressions.length)]
          }
        }

        // Draw penguin
        if (penguinImages[penguin.color]) {
          ctx.save()
          ctx.translate(penguin.x, penguin.y)
          ctx.rotate(penguin.rotation)
          ctx.scale(penguin.scale, penguin.scale)

          // Draw penguin shadow
          ctx.fillStyle = "rgba(0, 0, 0, 0.2)"
          ctx.beginPath()
          ctx.ellipse(0, 15, 40, 20, 0, 0, Math.PI * 2)
          ctx.fill()

          // Draw penguin
          ctx.drawImage(penguinImages[penguin.color], -50, -50, 100, 100)

          // Draw expression
          ctx.font = "20px Arial"
          ctx.fillStyle = "white"
          ctx.textAlign = "center"

          let expressionEmoji = "😐"
          switch (penguin.expression) {
            case "happy":
              expressionEmoji = "😄"
              break
            case "surprised":
              expressionEmoji = "😲"
              break
            case "angry":
              expressionEmoji = "😠"
              break
          }

          ctx.fillText(expressionEmoji, 0, -20)

          // Draw hat if available (simplified)
          ctx.fillStyle = penguin.hat === 0 ? "red" : penguin.hat === 1 ? "blue" : "green"
          ctx.beginPath()
          ctx.arc(0, -40, 15, 0, Math.PI * 2)
          ctx.fill()

          // Draw glasses if available (simplified)
          if (penguin.glasses === 1) {
            ctx.strokeStyle = "black"
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(-15, -30, 10, 0, Math.PI * 2)
            ctx.stroke()
            ctx.beginPath()
            ctx.arc(15, -30, 10, 0, Math.PI * 2)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(-5, -30)
            ctx.lineTo(5, -30)
            ctx.stroke()
          }

          ctx.restore()
        }
      })

      // Trigger and draw character animations
      triggerCharacterAnimation()
      characters.forEach((character) => {
        if (character.active && characterImages[character.type]) {
          character.animationPhase += 0.1

          const bounceY = Math.sin(character.animationPhase) * 20
          const wiggle = Math.sin(character.animationPhase * 2) * 0.2

          ctx.save()
          ctx.translate(character.x, character.y + bounceY)
          ctx.rotate(character.rotation + wiggle)
          ctx.scale(character.scale, character.scale)

          // Add glow effect
          ctx.shadowColor = "rgba(255, 255, 255, 0.8)"
          ctx.shadowBlur = 20

          ctx.drawImage(characterImages[character.type], -75, -75, 150, 150)

          // Draw speech bubble for active characters
          ctx.fillStyle = "white"
          ctx.beginPath()
          ctx.ellipse(0, -100, 60, 40, 0, 0, Math.PI * 2)
          ctx.fill()

          ctx.beginPath()
          ctx.moveTo(-10, -60)
          ctx.lineTo(0, -40)
          ctx.lineTo(10, -60)
          ctx.fill()

          ctx.fillStyle = "black"
          ctx.font = "bold 16px Arial"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"

          let message = ""
          switch (character.type) {
            case "banana":
              message = "AAAAA!"
              break
            case "frog":
              message = "DANCE!"
              break
            case "pigeon":
              message = "ICE TIME!"
              break
            case "sloth":
              message = "CHILL..."
              break
          }

          ctx.fillText(message, 0, -100)

          ctx.restore()
        }
      })

      // Continue animation
      animationFrameId = requestAnimationFrame(draw)
    }

    // Start animation
    draw()

    // Cleanup
    return () => {
      window.removeEventListener("resize", resizeCanvas)
      window.removeEventListener("keydown", keyDownHandler)
      window.removeEventListener("keyup", keyUpHandler)
      canvas.removeEventListener("mousemove", handlePointerMove)
      canvas.removeEventListener("touchmove", handlePointerMove)
      cancelAnimationFrame(animationFrameId)
    }
  }, [gameStarted, playerPosition])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
}
