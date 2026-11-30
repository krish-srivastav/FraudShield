
import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

const CORE_X = 2.25

/* Metallic precision rings */

function OrbitRing({
  radius,
  tube,
  color,
  tilt = [0, 0, 0],
  speed = 0,
  opacity = 1,
}) {
  const ring = useRef()

  useFrame((_, delta) => {
    if (!ring.current) return
    ring.current.rotation.z += delta * speed
  })

  return (
    <mesh
      ref={ring}
      position={[CORE_X, 0, -0.2]}
      rotation={tilt}
    >
      <torusGeometry args={[radius, tube, 12, 160]} />
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.22}
        metalness={0.85}
        roughness={0.22}
        transparent
        opacity={opacity}
      />
    </mesh>
  )
}

/* Fine calibration marks around the main instrument */

function CalibrationRing() {
  const group = useRef()

  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.z -= delta * 0.035
    }
  })

  return (
    <group
      ref={group}
      position={[CORE_X, 0, 0]}
    >
      {Array.from({ length: 64 }, (_, i) => {
        const angle = (i / 64) * Math.PI * 2
        const major = i % 8 === 0
        const radius = 2.48

        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              0,
            ]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry
              args={[
                major ? 0.15 : 0.075,
                major ? 0.025 : 0.012,
                0.015,
              ]}
            />

            <meshBasicMaterial
              color={major ? '#D6B779' : '#718B9B'}
              transparent
              opacity={major ? 0.9 : 0.38}
            />
          </mesh>
        )
      })}
    </group>
  )
}

/* Rotating geometric intelligence core */


function IntelligenceCore() {
  const core = useRef()
  const jewel = useRef()
  const energy = useRef()

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime

    if (core.current) {
      core.current.rotation.z += delta * 0.055

      core.current.rotation.x = THREE.MathUtils.damp(
        core.current.rotation.x,
        state.pointer.y * -0.12,
        2.5,
        delta
      )
    }

    if (jewel.current) {
      jewel.current.rotation.y += delta * 0.24
      jewel.current.rotation.x += delta * 0.12
    }

    if (energy.current) {
      energy.current.scale.setScalar(
        1 + Math.sin(time * 2.2) * 0.09
      )
    }
  })

  return (
    <group position={[CORE_X, 0, 0]}>
      <Float speed={1} floatIntensity={0.1} rotationIntensity={0}>

        <group ref={core}>

          {/* Eight precision spokes */}
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * Math.PI * 2

            return (
              <group
                key={i}
                position={[
                  Math.cos(angle) * 0.95,
                  Math.sin(angle) * 0.95,
                  0,
                ]}
                rotation={[0, 0, angle]}
              >
                <mesh>
                  <boxGeometry args={[0.48, 0.018, 0.018]} />
                  <meshBasicMaterial color="#D6B779" />
                </mesh>

                <mesh position={[0.24, 0, 0]}>
                  <octahedronGeometry args={[0.055, 0]} />
                  <meshBasicMaterial color="#F1D9A8" />
                </mesh>
              </group>
            )
          })}

          {/* Outer precision ring */}
          <mesh>
            <torusGeometry args={[1.75, 0.018, 12, 180]} />
            <meshBasicMaterial color="#D6B779" />
          </mesh>

          {/* Inner jade ring */}
          <mesh>
            <torusGeometry args={[1.48, 0.013, 10, 180]} />
            <meshBasicMaterial color="#52CFC1" />
          </mesh>

          {/* Central faceted instrument */}
          <mesh ref={jewel}>
            <octahedronGeometry args={[0.67, 0]} />
            <meshPhysicalMaterial
              color="#B98A4B"
              emissive="#164D47"
              emissiveIntensity={0.65}
              metalness={0.83}
              roughness={0.16}
              clearcoat={1}
            />
          </mesh>

          {/* Highlighted crystal edges */}
          <mesh>
            <octahedronGeometry args={[0.69, 0]} />
            <meshBasicMaterial
              color="#F1D9A8"
              wireframe
              transparent
              opacity={0.8}
            />
          </mesh>

          {/* Small jade energy nucleus */}
          <mesh ref={energy}>
            <sphereGeometry args={[0.14, 32, 32]} />
            <meshBasicMaterial color="#A7FFF0" />
          </mesh>

          <pointLight
            position={[0, 0, 0.2]}
            color="#52CFC1"
            intensity={5}
            distance={5}
          />

          <pointLight
            position={[0.5, 0.4, 1]}
            color="#F1D9A8"
            intensity={2.5}
            distance={4}
          />

        </group>
      </Float>
    </group>
  )
}


/* Moving transaction signal lights */

function SignalNode({ radius, speed, phase, color, height }) {
  const node = useRef()

  useFrame((state) => {
    if (!node.current) return

    const time = state.clock.elapsedTime * speed + phase

    node.current.position.set(
      CORE_X + Math.cos(time) * radius,
      Math.sin(time) * radius * 0.72,
      height
    )

    const pulse = 1 + Math.sin(time * 2) * 0.22
    node.current.scale.setScalar(pulse)
  })

  return (
    <mesh ref={node}>
      <sphereGeometry args={[0.045, 18, 18]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

/* Pointer-responsive scene */

function CameraRig({ transitionActive }) {
  useFrame(({ camera }, delta) => {
    const targetX = transitionActive ? CORE_X : 0
    const targetZ = transitionActive ? 5.2 : 9.5

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      targetX,
      4.2,
      delta
    )

    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetZ,
      4.2,
      delta
    )

    camera.lookAt(
      transitionActive ? CORE_X : 0,
      0,
      0
    )
  })

  return null
}

function Scene({ transitionActive }) {
  const scene = useRef()

  useFrame((state, delta) => {
    if (!scene.current) return

    scene.current.rotation.y = THREE.MathUtils.damp(
      scene.current.rotation.y,
      state.pointer.x * 0.055,
      2.3,
      delta
    )

    scene.current.rotation.x = THREE.MathUtils.damp(
      scene.current.rotation.x,
      -state.pointer.y * 0.04,
      2.3,
      delta
    )
  })

  return (
    <>
      <CameraRig transitionActive={transitionActive} />

      <group ref={scene}>

        {/* Main rotating mechanism */}

<OrbitRing
  radius={2.4}
  tube={0.025}
  color="#D6B779"
  tilt={[0, 0, 0]}
  speed={0.025}
/>

<OrbitRing
  radius={1.98}
  tube={0.02}
  color="#52CFC1"
  tilt={[0, 0, 0]}
  speed={-0.035}
  opacity={0.85}
/>

<OrbitRing
  radius={1.48}
  tube={0.012}
  color="#7899E6"
  tilt={[0, 0, 0]}
  speed={0.045}
  opacity={0.75}
/>

        <CalibrationRing />
        <IntelligenceCore />

        {/* Four independent transaction signals */}
        <SignalNode
          radius={2.75}
          speed={0.34}
          phase={0}
          color="#52CFC1"
          height={0.15}
        />

        <SignalNode
          radius={2.45}
          speed={-0.28}
          phase={2}
          color="#D6B779"
          height={0.4}
        />

        <SignalNode
          radius={2.9}
          speed={0.23}
          phase={4}
          color="#7899E6"
          height={-0.2}
        />

        <SignalNode
          radius={1.7}
          speed={0.42}
          phase={1}
          color="#F17B78"
          height={0.5}
        />

        {/* Atmospheric particles */}
        <Sparkles
          count={140}
          scale={[8, 7, 5]}
          size={1.5}
          speed={0.18}
          color="#D6C399"
        />

        <Sparkles
          count={50}
          scale={[5, 5, 3]}
          size={2}
          speed={0.3}
          color="#52CFC1"
        />

      </group>
    </>
  )
}

export default function AnimatedBackground({
  transitionActive = false,
}) {
  return (
    <div className="animated-background intelligence-environment">
      <Canvas
        dpr={[1, 1.5]}
        camera={{
          position: [0, 0, 9.5],
          fov: 39,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <fog attach="fog" args={['#0B1117', 9, 18]} />

        <ambientLight intensity={0.7} />

        <directionalLight
          position={[-4, 5, 7]}
          intensity={2.2}
          color="#F1D9A8"
        />

        <pointLight
          position={[4, 1, 4]}
          intensity={3}
          color="#52CFC1"
        />

        <pointLight
          position={[-2, -3, 2]}
          intensity={1.8}
          color="#7899E6"
        />

        <Scene transitionActive={transitionActive} />
      </Canvas>
    </div>
  )
}
