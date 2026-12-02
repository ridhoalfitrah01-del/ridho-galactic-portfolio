import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function IDCard() {
  const cardRef = useRef<THREE.Group>(null);
  const dragging = useRef(false);

  const targetRotation = useRef({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      if (!dragging.current) return;

      targetRotation.current.y += event.movementX * 0.012;
      targetRotation.current.x += event.movementY * 0.012;

      targetRotation.current.x = THREE.MathUtils.clamp(
        targetRotation.current.x,
        -0.8,
        0.8
      );
    };

    const handleUp = () => {
      dragging.current = false;
      document.body.style.cursor = "auto";
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      document.body.style.cursor = "auto";
    };
  }, []);

  useFrame((_, delta) => {
    if (!cardRef.current) return;

    const card = cardRef.current;

    if (!dragging.current) {
      targetRotation.current.x = THREE.MathUtils.damp(
        targetRotation.current.x,
        0,
        2,
        delta
      );

      targetRotation.current.y = THREE.MathUtils.damp(
        targetRotation.current.y,
        0,
        1.5,
        delta
      );
    }

    card.rotation.x = THREE.MathUtils.damp(
      card.rotation.x,
      targetRotation.current.x,
      7,
      delta
    );

    card.rotation.y = THREE.MathUtils.damp(
      card.rotation.y,
      targetRotation.current.y,
      7,
      delta
    );

    card.rotation.z = THREE.MathUtils.damp(
      card.rotation.z,
      0,
      3,
      delta
    );
  });

  return (
    <group position={[0, -0.65, 0]}>

      {/* TALI LANYARD */}
      <Line
        points={[
          [0, 3.1, 0],
          [-0.35, 2.7, 0],
          [-0.38, 2.3, 0],
          [0, 1.8, 0],
        ]}
        color="#a78bfa"
        lineWidth={3}
      />

      <Line
        points={[
          [0, 3.1, -0.01],
          [0.35, 2.7, -0.01],
          [0.38, 2.3, -0.01],
          [0, 1.8, -0.01],
        ]}
        color="#38bdf8"
        lineWidth={2}
      />

      {/* PENGAIT */}
      <mesh position={[0, 1.72, 0]}>
        <torusGeometry args={[0.14, 0.035, 12, 32]} />
        <meshStandardMaterial
          color="#d8b4fe"
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* KARTU IDENTITAS */}
      <group ref={cardRef}>

        <RoundedBox
          args={[1.45, 2.05, 0.13]}
          radius={0.13}
          smoothness={5}
          onPointerDown={(event) => {
            event.stopPropagation();
            dragging.current = true;
            document.body.style.cursor = "grabbing";
          }}
          onPointerOver={() => {
            document.body.style.cursor = "grab";
          }}
          onPointerOut={() => {
            if (!dragging.current) {
              document.body.style.cursor = "auto";
            }
          }}
        >
          <meshPhysicalMaterial
            color="#17152c"
            metalness={0.55}
            roughness={0.25}
            clearcoat={1}
          />
        </RoundedBox>

        {/* ISI KARTU */}
        <Html
          transform
          position={[0, 0, 0.071]}
          distanceFactor={5}
          style={{
            width: "180px",
            height: "245px",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "180px",
              height: "245px",
              padding: "10px",
              borderRadius: "12px",
              overflow: "hidden",
              background: "linear-gradient(145deg,#17152c,#090817)",
              border: "1px solid rgba(167,139,250,.55)",
              color: "white",
              fontFamily: "Arial, sans-serif",
              textAlign: "center",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                fontSize: "9px",
                letterSpacing: "3px",
                color: "#c4b5fd",
                marginBottom: "8px",
              }}
            >
              STUDENT IDENTITY
            </div>

            <div
              style={{
                width: "112px",
                height: "125px",
                margin: "0 auto",
                borderRadius: "8px",
                border: "2px solid #a78bfa",
                background:
                  "linear-gradient(145deg,#312e81,#0e7490)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "38px",
                fontWeight: "bold",
                color: "#ffffff",
              }}
            >
              RA
            </div>

            <div
              style={{
                marginTop: "10px",
                fontWeight: "bold",
                fontSize: "14px",
                letterSpacing: "1px",
              }}
            >
              RIDHO ALFITRAH
            </div>

            <div
              style={{
                marginTop: "5px",
                fontSize: "9px",
                color: "#c4b5fd",
              }}
            >
              FAKULTAS PETERNAKAN
            </div>

            <div
              style={{
                marginTop: "4px",
                fontSize: "8px",
                color: "#67e8f9",
              }}
            >
              UNIVERSITAS ANDALAS
            </div>

            <div
              style={{
                marginTop: "10px",
                fontSize: "8px",
                letterSpacing: "2px",
                color: "#94a3b8",
              }}
            >
              PORTFOLIO 2026
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

export default function Lanyard() {
  return (
    <div
      style={{
        width: "100%",
        height: "390px",
        touchAction: "pan-y",
      }}
    >
      <Canvas
        camera={{
          position: [0, 0.5, 6],
          fov: 35,
        }}
        gl={{
          alpha: true,
          antialias: true,
        }}
      >
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[3, 5, 5]}
          intensity={2}
        />

        <pointLight
          position={[-3, 1, 3]}
          intensity={2}
          color="#8b5cf6"
        />

        <IDCard />
      </Canvas>
    </div>
  );
}

