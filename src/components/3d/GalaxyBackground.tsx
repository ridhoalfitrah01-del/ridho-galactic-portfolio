import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

function StarField() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 1800;
    const data = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      data[i * 3] = (Math.random() - 0.5) * 35;
      data[i * 3 + 1] = (Math.random() - 0.5) * 35;
      data[i * 3 + 2] = (Math.random() - 0.5) * 35;
    }

    return data;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.008;
      pointsRef.current.rotation.x += delta * 0.003;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#b9c9ff"
        size={0.035}
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

function GalaxyScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.012;
      groupRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.08) * 0.025;
    }
  });

  return (
    <>
      <ambientLight intensity={0.8} />

      <group ref={groupRef}>
        <StarField />

        <Stars
          radius={90}
          depth={50}
          count={1800}
          factor={4}
          saturation={0.4}
          fade
          speed={0.4}
        />
      </group>
    </>
  );
}

export default function GalaxyBackground() {
  return (
    <div className="galaxy-background">
      <div className="galaxy-nebula galaxy-nebula-purple" />
      <div className="galaxy-nebula galaxy-nebula-blue" />

      <Canvas
        camera={{ position: [0, 0, 8], fov: 65 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        }}
      >
        <GalaxyScene />
      </Canvas>
    </div>
  );
}

