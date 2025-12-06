"use client"

import { useMemo, useRef, useState, useEffect, Suspense, forwardRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import {
  Sky,
  OrbitControls,
  PerspectiveCamera,
  useTexture,
  Sphere,
  Box,
  Cylinder,
  RoundedBox,
  KeyboardControls,
  useKeyboardControls,
  Points,
  PointMaterial,
} from "@react-three/drei"
import { Physics, RigidBody } from "@react-three/rapier"
import * as THREE from "three"

interface Game3DProps {
  gameStarted: boolean
  playerColor: string
  playerHat: number
  playerGlasses: number
}

interface SceneProps {
  gameStarted: boolean
  playerColor: string
  playerHat: number
  playerGlasses: number
  isFocused: boolean
}

interface PlayerProps {
  color: string
  hat: number
  glasses: number
}

interface IceItem {
  type: "orb" | "block"
  position: [number, number, number]
  color: string
  scale: number
}

export default function Game3D({ gameStarted, playerColor, playerHat, playerGlasses }: Game3DProps) {
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    const handleFocus = () => setIsFocused(true)
    const handleBlur = () => setIsFocused(false)

    window.addEventListener('focus', handleFocus)
    window.addEventListener('blur', handleBlur)

    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('blur', handleBlur)
    }
  }, [])

  return (
    <div 
      className="w-full h-full" 
      tabIndex={0}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    >
      <KeyboardControls
        map={[
          { name: "forward", keys: ["w", "W"] },
          { name: "backward", keys: ["s", "S"] },
          { name: "left", keys: ["a", "A"] },
          { name: "right", keys: ["d", "D"] },
          { name: "jump", keys: ["Space"] },
          { name: "run", keys: ["Shift"] },
        ]}
      >
        <Canvas shadows>
          <Suspense fallback={null}>
            <Physics debug={false}>
              <Scene
                gameStarted={gameStarted}
                playerColor={playerColor}
                playerHat={playerHat}
                playerGlasses={playerGlasses}
                isFocused={isFocused}
              />
            </Physics>
          </Suspense>
        </Canvas>
      </KeyboardControls>
    </div>
  )
}

function Scene({ gameStarted, playerColor, playerHat, playerGlasses, isFocused }: SceneProps & { isFocused: boolean }) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null)
  const playerRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (playerRef.current && cameraRef.current) {
      const playerPosition = playerRef.current.position
      const cameraOffset = {
        x: -Math.sin(playerRef.current.rotation.y) * 10,
        y: 5,
        z: -Math.cos(playerRef.current.rotation.y) * 10
      }

      // Smooth camera movement
      cameraRef.current.position.x += (playerPosition.x + cameraOffset.x - cameraRef.current.position.x) * 0.1
      cameraRef.current.position.y += (playerPosition.y + cameraOffset.y - cameraRef.current.position.y) * 0.1
      cameraRef.current.position.z += (playerPosition.z + cameraOffset.z - cameraRef.current.position.z) * 0.1

      // Look at player with slight offset
      cameraRef.current.lookAt(
        playerPosition.x,
        playerPosition.y + 1,
        playerPosition.z
      )
    }
  })

  return (
    <>
      {/* Camera */}
      <PerspectiveCamera 
        ref={cameraRef}
        makeDefault 
        position={[0, 10, 20]} 
        fov={50} 
      />
      <OrbitControls 
        enableZoom={true} 
        enablePan={true} 
        maxPolarAngle={Math.PI} 
        minPolarAngle={0} 
        enabled={true}
        target={playerRef.current?.position || [0, 0, 0]}
        minDistance={5}
        maxDistance={50}
      />

      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow shadow-mapSize={[2048, 2048]} />

      {/* Environment */}
      <Sky distance={450000} sunPosition={[0, 0, -1]} inclination={0} azimuth={180} rayleigh={1} />
      <NorthernLights />

      {/* Game Elements */}
      <IceGround />
      <Mountains />
      <SnowParticles />
      <IceItems />

      {/* Player and NPCs */}
      {gameStarted && isFocused && (
        <Player 
          ref={playerRef}
          color={playerColor} 
          hat={playerHat} 
          glasses={playerGlasses} 
        />
      )}
      <NPCPenguins />
    </>
  )
}

function NorthernLights() {
  const mesh = useRef<THREE.Mesh>(null)
  const [time, setTime] = useState(0)

  useFrame((state) => {
    setTime(state.clock.getElapsedTime())

    if (mesh.current) {
      const material = mesh.current.material as THREE.ShaderMaterial
      if (material.uniforms) {
        material.uniforms.time.value = time * 0.2
      }
    }
  })

  const fragmentShader = `
    uniform float time;
    varying vec2 vUv;
    
    vec3 aurora(vec2 uv) {
      float speed = 0.05;
      float intensity = 0.8;
      
      // Create bands
      float y = uv.y * 2.0 - 1.0;
      float bands = smoothstep(0.5, 0.8, abs(sin(uv.x * 6.0 + time * speed) * 0.5 + 0.5));
      
      // Create waves
      float waves = sin(uv.x * 10.0 + time * speed * 2.0) * 0.5 + 0.5;
      waves *= sin(uv.x * 5.0 - time * speed * 1.5) * 0.5 + 0.5;
      
      // Combine
      float aurora = bands * waves * intensity;
      
      // Fade at the bottom
      aurora *= smoothstep(0.0, 0.5, uv.y);
      
      // Colors
      vec3 color1 = vec3(0.0, 1.0, 0.5);  // Green
      vec3 color2 = vec3(0.2, 0.5, 1.0);  // Blue
      vec3 color3 = vec3(0.8, 0.0, 1.0);  // Purple
      
      vec3 color = mix(color1, color2, sin(time * 0.1) * 0.5 + 0.5);
      color = mix(color, color3, sin(time * 0.2) * 0.5 + 0.5);
      
      return color * aurora;
    }
    
    void main() {
      vec2 uv = vUv;
      vec3 auroraColor = aurora(uv);
      
      gl_FragColor = vec4(auroraColor, smoothstep(0.0, 0.2, length(auroraColor)));
    }
  `

  const vertexShader = `
    varying vec2 vUv;
    
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  return (
    <mesh ref={mesh} position={[0, 100, -300]} rotation={[0, 0, 0]} scale={[600, 300, 1]}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{ time: { value: 0 } }}
        transparent={true}
        depthWrite={false}
      />
    </mesh>
  )
}

function IceGround() {
  const iceTexture = useTexture("/placeholder.svg?height=512&width=512")

  return (
    <RigidBody type="fixed" colliders="cuboid">
      <mesh receiveShadow rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[100, 100, 32, 32]} />
        <meshStandardMaterial map={iceTexture} color="#a8d5e5" metalness={0.2} roughness={0.1} />
      </mesh>
    </RigidBody>
  )
}

function Mountains() {
  const mountainGeometry = useRef<THREE.BufferGeometry>(null)

  useEffect(() => {
    if (mountainGeometry.current) {
      const positions = mountainGeometry.current.attributes.position

      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i)
        const z = positions.getZ(i)

        // Create mountain peaks
        const y = Math.sin(x * 0.1) * Math.sin(z * 0.1) * 10
        positions.setY(i, y)
      }

      mountainGeometry.current.computeVertexNormals()
    }
  }, [])

  return (
    <group position={[0, -5, -50]}>
      <mesh castShadow receiveShadow>
        <planeGeometry ref={mountainGeometry} args={[200, 100, 64, 64]} />
        <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} flatShading={true} />
      </mesh>
    </group>
  )
}

function SnowParticles() {
  const particles = useRef<THREE.Points>(null)
  const count = 1000
  const [positions, setPositions] = useState(new Float32Array(count * 3))

  useEffect(() => {
    const newPositions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      newPositions[i3] = (Math.random() - 0.5) * 50
      newPositions[i3 + 1] = Math.random() * 20
      newPositions[i3 + 2] = (Math.random() - 0.5) * 50
    }

    setPositions(newPositions)
  }, [count])

  useFrame((state) => {
    if (particles.current) {
      const positions = particles.current.geometry.attributes.position.array as Float32Array

      for (let i = 0; i < count; i++) {
        const i3 = i * 3

        // Move particles down
        positions[i3 + 1] -= 0.05

        // Reset particles that go below the ground
        if (positions[i3 + 1] < 0) {
          positions[i3] = (Math.random() - 0.5) * 50
          positions[i3 + 1] = 20
          positions[i3 + 2] = (Math.random() - 0.5) * 50
        }
      }

      particles.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <Points ref={particles}>
      <bufferGeometry>
        <bufferAttribute args={[positions, 3]} attach="attributes-position" />
      </bufferGeometry>
      <PointMaterial size={0.2} color="#ffffff" transparent={true} opacity={0.8} />
    </Points>
  )
}

function IceItems() {
  const [items, setItems] = useState<IceItem[]>([])

  useEffect(() => {
    const generatedItems: IceItem[] = []

    // Create ice orbs
    for (let i = 0; i < 20; i++) {
      const x = (Math.random() - 0.5) * 40
      const z = (Math.random() - 0.5) * 40

      generatedItems.push({
        type: "orb",
        position: [x, 1, z],
        color: Math.random() > 0.7 ? "#a8d5e5" : "#9370db",
        scale: 0.5 + Math.random() * 0.5,
      })
    }

    // Create ice blocks
    for (let i = 0; i < 10; i++) {
      const x = (Math.random() - 0.5) * 30
      const z = (Math.random() - 0.5) * 30

      generatedItems.push({
        type: "block",
        position: [x, 0.5, z],
        color: "#a8d5e5",
        scale: 1 + Math.random(),
      })
    }

    setItems(generatedItems)
  }, [])

  return (
    <group>
      {items.map((item, index) => (
        <RigidBody key={index} type="fixed" position={item.position}>
          {item.type === "orb" ? (
            <Sphere args={[item.scale, 16, 16]}>
              <meshStandardMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={0.5}
                transparent={true}
                opacity={0.8}
              />
            </Sphere>
          ) : (
            <Box args={[item.scale, item.scale, item.scale]}>
              <meshStandardMaterial
                color={item.color}
                metalness={0.2}
                roughness={0.1}
                transparent={true}
                opacity={0.8}
              />
            </Box>
          )}
        </RigidBody>
      ))}
    </group>
  )
}

const Player = forwardRef<THREE.Group, PlayerProps>(({ color, hat, glasses }, ref) => {
  const [, get] = useKeyboardControls()
  const player = useRef<THREE.Group>(null)
  const body = useRef<any>(null)
  const [velocity, setVelocity] = useState({ x: 0, z: 0 })
  const [rotation, setRotation] = useState(0)
  const [isMoving, setIsMoving] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [walkCycle, setWalkCycle] = useState(0)

  const colorMap: Record<string, string> = {
    blue: "#3b82f6",
    red: "#ef4444",
    green: "#22c55e",
    purple: "#8b5cf6",
    yellow: "#eab308",
  }

  const hatModels = [
    null, // No hat
    <Cylinder key="snowcap" args={[0.5, 0.7, 0.5, 16]} position={[0, 1.2, 0]}>
      <meshStandardMaterial color="#ffffff" />
    </Cylinder>,
    <Box key="earmuffs" args={[1.2, 0.3, 0.3]} position={[0, 0.9, 0]}>
      <meshStandardMaterial color="#ef4444" />
    </Box>,
    <group key="crown" position={[0, 1.1, 0]}>
      <Cylinder args={[0.6, 0.6, 0.3, 16]}>
        <meshStandardMaterial color="#fcd34d" metalness={0.7} roughness={0.3} />
      </Cylinder>
      <Box args={[0.2, 0.3, 0.2]} position={[0.4, 0.3, 0]}>
        <meshStandardMaterial color="#fcd34d" metalness={0.7} roughness={0.3} />
      </Box>
      <Box args={[0.2, 0.3, 0.2]} position={[-0.4, 0.3, 0]}>
        <meshStandardMaterial color="#fcd34d" metalness={0.7} roughness={0.3} />
      </Box>
      <Box args={[0.2, 0.3, 0.2]} position={[0, 0.3, 0.4]}>
        <meshStandardMaterial color="#fcd34d" metalness={0.7} roughness={0.3} />
      </Box>
      <Box args={[0.2, 0.3, 0.2]} position={[0, 0.3, -0.4]}>
        <meshStandardMaterial color="#fcd34d" metalness={0.7} roughness={0.3} />
      </Box>
    </group>,
  ]

  const glassesModels = [
    null, // No glasses
    <Box key="goggles" args={[1, 0.3, 0.2]} position={[0, 0.7, 0.5]}>
      <meshStandardMaterial color="#000000" />
    </Box>,
    <group key="iceglasses" position={[0, 0.7, 0.5]}>
      <Box args={[0.4, 0.3, 0.1]} position={[-0.3, 0, 0]}>
        <meshStandardMaterial color="#a8d5e5" transparent={true} opacity={0.8} />
      </Box>
      <Box args={[0.4, 0.3, 0.1]} position={[0.3, 0, 0]}>
        <meshStandardMaterial color="#a8d5e5" transparent={true} opacity={0.8} />
      </Box>
      <Box args={[0.2, 0.1, 0.1]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#a8d5e5" transparent={true} opacity={0.8} />
      </Box>
    </group>,
  ]

  useFrame((state, delta) => {
    const { forward, backward, left, right, jump, run } = get()
    const isMovingNow = forward || backward || left || right
    setIsMoving(isMovingNow)
    setIsRunning(run)

    // Update walk cycle with slower, more pronounced waddle
    if (isMovingNow) {
      setWalkCycle((prev) => (prev + delta * (isRunning ? 4 : 2)) % (Math.PI * 2))
    } else {
      setWalkCycle(0)
    }

    if (body.current) {
      // Movement with acceleration and deceleration
      const acceleration = 0.5
      const deceleration = 0.3
      const maxSpeed = isRunning ? 8 : 5 // Increased speed when running
      const rotationSpeed = 0.1

      // Calculate new velocity
      let newVelocity = { ...velocity }

      if (forward) {
        newVelocity.z += acceleration * delta
      } else if (backward) {
        newVelocity.z -= acceleration * delta
      } else {
        // Apply deceleration when not moving forward/backward
        newVelocity.z *= (1 - deceleration * delta)
      }

      if (left) {
        newVelocity.x += acceleration * delta
      } else if (right) {
        newVelocity.x -= acceleration * delta
      } else {
        // Apply deceleration when not moving left/right
        newVelocity.x *= (1 - deceleration * delta)
      }

      // Limit speed
      const speed = Math.sqrt(newVelocity.x * newVelocity.x + newVelocity.z * newVelocity.z)
      if (speed > maxSpeed) {
        const ratio = maxSpeed / speed
        newVelocity.x *= ratio
        newVelocity.z *= ratio
      }

      setVelocity(newVelocity)

      // Apply movement
      body.current.applyImpulse(
        {
          x: newVelocity.x,
          y: 0,
          z: newVelocity.z
        },
        true
      )

      // Calculate and apply rotation
      if (isMovingNow) {
        const targetRotation = Math.atan2(-newVelocity.x, -newVelocity.z)
        const currentRotation = body.current.rotation().y
        const newRotation = currentRotation + (targetRotation - currentRotation) * rotationSpeed
        body.current.setRotation({ x: 0, y: newRotation, z: 0 }, true)
        setRotation(newRotation)
      }

      // Jump
      if (jump) {
        body.current.applyImpulse({ x: 0, y: 5, z: 0 }, true)
      }
    }

    // Smooth camera following
    if (player.current) {
      const playerPosition = player.current.position
      const cameraOffset = {
        x: -Math.sin(player.current.rotation.y) * 10,
        y: 5,
        z: -Math.cos(player.current.rotation.y) * 10
      }

      // Smooth camera movement
      player.current.position.x += (playerPosition.x + cameraOffset.x - player.current.position.x) * 0.1
      player.current.position.y += (playerPosition.y + cameraOffset.y - player.current.position.y) * 0.1
      player.current.position.z += (playerPosition.z + cameraOffset.z - player.current.position.z) * 0.1

      // Look at player with slight offset
      player.current.lookAt(
        playerPosition.x,
        playerPosition.y + 1,
        playerPosition.z
      )
    }
  })

  // Calculate leg and foot positions for waddling motion
  const leftLegRotation = Math.sin(walkCycle) * 0.4
  const rightLegRotation = -Math.sin(walkCycle) * 0.4
  const leftFootRotation = Math.sin(walkCycle) * 0.3
  const rightFootRotation = -Math.sin(walkCycle) * 0.3
  const bodyRotation = Math.sin(walkCycle) * 0.1

  return (
    <RigidBody 
      ref={body} 
      position={[0, 1, 0]} 
      colliders="ball" 
      restitution={0.2} 
      friction={0.7}
      linearDamping={0.5}
      angularDamping={0.5}
    >
      <group ref={ref} rotation={[0, 0, bodyRotation]}>
        {/* Penguin Body */}
        <group>
        <Sphere args={[1, 16, 16]} position={[0, 0, 0]}>
          <meshStandardMaterial color={colorMap[color] || "#3b82f6"} />
        </Sphere>
        </group>

        {/* Penguin Head */}
        <Sphere args={[0.7, 16, 16]} position={[0, 0.9, 0]}>
          <meshStandardMaterial color="#000000" />
        </Sphere>

        {/* Penguin Belly */}
        <Sphere args={[0.8, 16, 16]} position={[0, -0.1, 0.3]}>
          <meshStandardMaterial color="#ffffff" />
        </Sphere>

        {/* Penguin Beak */}
        <Cylinder args={[0.1, 0.2, 0.4, 16]} position={[0, 0.7, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#fcd34d" />
        </Cylinder>

        {/* Penguin Eyes */}
        <Sphere args={[0.1, 16, 16]} position={[-0.3, 0.9, 0.5]}>
          <meshStandardMaterial color="#ffffff" />
        </Sphere>
        <Sphere args={[0.1, 16, 16]} position={[0.3, 0.9, 0.5]}>
          <meshStandardMaterial color="#ffffff" />
        </Sphere>
        <Sphere args={[0.05, 16, 16]} position={[-0.3, 0.9, 0.58]}>
          <meshStandardMaterial color="#000000" />
        </Sphere>
        <Sphere args={[0.05, 16, 16]} position={[0.3, 0.9, 0.58]}>
          <meshStandardMaterial color="#000000" />
        </Sphere>

        {/* Penguin Flippers */}
        <RoundedBox args={[0.3, 1, 0.2]} position={[-0.9, 0, 0]} rotation={[0, 0, -Math.PI / 6]} radius={0.1}>
          <meshStandardMaterial color={colorMap[color] || "#3b82f6"} />
        </RoundedBox>
        <RoundedBox args={[0.3, 1, 0.2]} position={[0.9, 0, 0]} rotation={[0, 0, Math.PI / 6]} radius={0.1}>
          <meshStandardMaterial color={colorMap[color] || "#3b82f6"} />
        </RoundedBox>

        {/* Penguin Legs and Feet with waddling motion */}
        <group position={[-0.4, -0.6, 0]}>
          <RoundedBox args={[0.2, 0.7, 0.2]} position={[0, -0.3, 0]} rotation={[leftLegRotation, 0, 0]} radius={0.1}>
            <meshStandardMaterial color={colorMap[color] || "#3b82f6"} />
          </RoundedBox>
          <RoundedBox args={[0.4, 0.2, 0.7]} position={[0, -0.7, 0.2]} rotation={[leftFootRotation, 0, 0]} radius={0.1}>
          <meshStandardMaterial color="#fcd34d" />
        </RoundedBox>
        </group>
        <group position={[0.4, -0.6, 0]}>
          <RoundedBox args={[0.2, 0.7, 0.2]} position={[0, -0.3, 0]} rotation={[rightLegRotation, 0, 0]} radius={0.1}>
            <meshStandardMaterial color={colorMap[color] || "#3b82f6"} />
          </RoundedBox>
          <RoundedBox args={[0.4, 0.2, 0.7]} position={[0, -0.7, 0.2]} rotation={[rightFootRotation, 0, 0]} radius={0.1}>
          <meshStandardMaterial color="#fcd34d" />
        </RoundedBox>
        </group>

        {/* Hat */}
        {hat > 0 && hat <= hatModels.length - 1 && hatModels[hat]}

        {/* Glasses */}
        {glasses > 0 && glasses <= glassesModels.length - 1 && glassesModels[glasses]}
      </group>
    </RigidBody>
  )
})

Player.displayName = 'Player'

function NPCPenguins() {
  const penguins = useMemo(() => {
    const penguins = []

    for (let i = 0; i < 10; i++) {
      const x = (Math.random() - 0.5) * 40
      const z = (Math.random() - 0.5) * 40

      penguins.push({
        position: [x, 1, z] as [number, number, number],
        color: ["#3b82f6", "#ef4444", "#22c55e", "#8b5cf6", "#eab308"][Math.floor(Math.random() * 5)],
        hat: Math.floor(Math.random() * 4),
        glasses: Math.floor(Math.random() * 3),
        scale: 0.7 + Math.random() * 0.3,
      })
    }

    return penguins
  }, [])

  return (
    <group>
      {penguins.map((penguin, index) => (
        <RigidBody
          key={index}
          type="dynamic"
          position={penguin.position}
          colliders="ball"
          restitution={0.2}
          friction={0.7}
        >
          <group scale={penguin.scale}>
            {/* Penguin Body */}
            <Sphere args={[1, 16, 16]} position={[0, 0, 0]}>
              <meshStandardMaterial color={penguin.color} />
            </Sphere>

            {/* Penguin Head */}
            <Sphere args={[0.7, 16, 16]} position={[0, 0.9, 0]}>
              <meshStandardMaterial color="#000000" />
            </Sphere>

            {/* Penguin Belly */}
            <Sphere args={[0.8, 16, 16]} position={[0, -0.1, 0.3]}>
              <meshStandardMaterial color="#ffffff" />
            </Sphere>

            {/* Penguin Beak */}
            <Cylinder args={[0.1, 0.2, 0.4, 16]} position={[0, 0.7, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
              <meshStandardMaterial color="#fcd34d" />
            </Cylinder>

            {/* Penguin Eyes */}
            <Sphere args={[0.1, 16, 16]} position={[-0.3, 0.9, 0.5]}>
              <meshStandardMaterial color="#ffffff" />
            </Sphere>
            <Sphere args={[0.1, 16, 16]} position={[0.3, 0.9, 0.5]}>
              <meshStandardMaterial color="#ffffff" />
            </Sphere>
            <Sphere args={[0.05, 16, 16]} position={[-0.3, 0.9, 0.58]}>
              <meshStandardMaterial color="#000000" />
            </Sphere>
            <Sphere args={[0.05, 16, 16]} position={[0.3, 0.9, 0.58]}>
              <meshStandardMaterial color="#000000" />
            </Sphere>
          </group>
        </RigidBody>
      ))}
    </group>
  )
}
