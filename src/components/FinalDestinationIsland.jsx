import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, Text } from '@react-three/drei';
import * as THREE from 'three';

// Deterministic pseudo-random helper (pure across renders)
function seeded(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const CIRCUS_PALETTE = ['#ff2a85', '#ffd700', '#38bdf8', '#c084fc', '#fb7185', '#34d399'];

// Expanding golden-pink shockwave + rising sparks when the player lands on the island
function LandingBurst({ position, active }) {
  const ringRef = useRef();
  const outerRingRef = useRef();
  const sparksRef = useRef();
  const elapsed = useRef(0);

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const speed = 1.6 + seeded(i + 101) * 1.8;
        return {
          id: i,
          vx: Math.cos(angle) * speed,
          vy: 1.8 + seeded(i + 203) * 2.2,
          vz: Math.sin(angle) * speed,
          color: i % 3 === 0 ? '#ffd700' : i % 3 === 1 ? '#ff2a85' : '#38bdf8',
        };
      }),
    []
  );

  useFrame((_, delta) => {
    if (!active) {
      elapsed.current = 0;
      return;
    }
    elapsed.current += delta;
    const t = elapsed.current;

    if (ringRef.current) {
      const s = 1 + Math.min(t * 4.5, 4.2);
      ringRef.current.scale.set(s, s, 1);
      ringRef.current.material.opacity = Math.max(0, 0.9 - t * 0.65);
    }
    if (outerRingRef.current) {
      const s2 = 1 + Math.min(t * 3.2, 3.6);
      outerRingRef.current.scale.set(s2, s2, 1);
      outerRingRef.current.material.opacity = Math.max(0, 0.75 - t * 0.5);
    }
    if (sparksRef.current) {
      sparksRef.current.children.forEach((mesh, idx) => {
        const p = particles[idx];
        if (!p) return;
        const life = Math.min(t, 1.8);
        mesh.position.set(
          p.vx * life,
          Math.max(0.05, p.vy * life - 3.2 * life * life),
          p.vz * life
        );
        const fade = Math.max(0, 1 - t / 1.6);
        mesh.scale.setScalar(0.08 * fade);
        mesh.visible = fade > 0.02;
      });
    }
  });

  if (!active) return null;

  return (
    <group position={position}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.45, 0.62, 48]} />
        <meshBasicMaterial color="#ffd700" transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[0.3, 0.45, 48]} />
        <meshBasicMaterial color="#ff2a85" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>
      <group ref={sparksRef}>
        {particles.map((p) => (
          <mesh key={p.id}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={p.color} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// Animated 3D sky fireworks blooming above the island
function SkyFireworks({ center, active }) {
  const groupRef = useRef();

  const bursts = useMemo(() => {
    const palette = ['#ff2a85', '#ffd700', '#38bdf8', '#c084fc', '#fb7185'];
    return Array.from({ length: 5 }, (_, bIdx) => {
      const origin = [
        (bIdx - 2) * 2.6 + (seeded(bIdx + 11) - 0.5) * 0.8,
        4.4 + (bIdx % 2) * 1.4,
        -1.5 - (bIdx % 3) * 1.4,
      ];
      const rays = Array.from({ length: 18 }, (_, rIdx) => {
        const theta = (rIdx / 18) * Math.PI * 2;
        const phi = ((rIdx % 3) - 1) * 0.55 + (seeded(bIdx * 31 + rIdx) - 0.5) * 0.4;
        const speed = 1.6 + seeded(bIdx * 17 + rIdx) * 1.2;
        return {
          dx: Math.cos(theta) * Math.cos(phi) * speed,
          dy: Math.sin(phi) * speed + 0.4,
          dz: Math.sin(theta) * Math.cos(phi) * speed,
        };
      });
      return {
        id: bIdx,
        delay: bIdx * 0.55,
        cycle: 2.6,
        origin,
        color: palette[bIdx % palette.length],
        rays,
      };
    });
  }, []);

  useFrame((state) => {
    if (!active || !groupRef.current) return;
    const t = state.clock.elapsedTime;

    groupRef.current.children.forEach((burstGroup, bIdx) => {
      const b = bursts[bIdx];
      if (!b) return;
      const phase = ((t + b.delay) % b.cycle) / b.cycle;
      const bloom = Math.sin(Math.min(phase * 1.25, 1) * (Math.PI / 2));
      const fade = phase < 0.72 ? 1 : Math.max(0, 1 - (phase - 0.72) / 0.28);

      burstGroup.children.forEach((spark, rIdx) => {
        const r = b.rays[rIdx];
        if (!r) return;
        spark.position.set(
          r.dx * bloom,
          r.dy * bloom - phase * phase * 0.8,
          r.dz * bloom
        );
        spark.scale.setScalar(0.085 * fade + 0.01);
        spark.visible = fade > 0.04;
      });
    });
  });

  if (!active) return null;

  return (
    <group ref={groupRef} position={center}>
      {bursts.map((b) => (
        <group key={b.id} position={b.origin}>
          {b.rays.map((_, rIdx) => (
            <mesh key={rIdx}>
              <sphereGeometry args={[1, 6, 6]} />
              <meshBasicMaterial color={b.color} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// Stylized glowing 3D flower cluster
function GlowingFlower({ position, petalColor, scale = 1 }) {
  const petals = [0, 1, 2, 3, 4];
  return (
    <group position={position} scale={scale}>
      {/* Stem */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.025, 0.035, 0.28, 6]} />
        <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.35} />
      </mesh>
      {/* Leaves */}
      <mesh position={[0.08, 0.1, 0]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[0.14, 0.02, 0.06]} />
        <meshStandardMaterial color="#34d399" roughness={0.4} />
      </mesh>
      {/* Petals */}
      <group position={[0, 0.29, 0]} rotation={[0.18, 0, 0]}>
        {petals.map((p) => {
          const angle = (p / 5) * Math.PI * 2;
          return (
            <mesh
              key={p}
              position={[Math.cos(angle) * 0.11, 0, Math.sin(angle) * 0.11]}
              rotation={[0, -angle, 0.25]}
            >
              <sphereGeometry args={[0.085, 8, 8]} />
              <meshStandardMaterial
                color={petalColor}
                emissive={petalColor}
                emissiveIntensity={0.65}
                roughness={0.25}
              />
            </mesh>
          );
        })}
        {/* Golden flower center */}
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#ffd700" emissive="#fbbf24" emissiveIntensity={1.1} />
        </mesh>
      </group>
    </group>
  );
}

// Ornate Golden Victory Gate framing the entrance onto the Fantasy Island
function GoldenVictoryGate({ position }) {
  const starRef = useRef();

  useFrame((state) => {
    if (starRef.current) {
      starRef.current.rotation.y = state.clock.elapsedTime * 1.1;
    }
  });

  return (
    <group position={position}>
      {/* Left & Right Golden Pillars */}
      {[-2.25, 2.25].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          {/* Plinth */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.66, 0.44, 0.66]} />
            <meshStandardMaterial color="#2a0d2e" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[0.72, 0.08, 0.72]} />
            <meshStandardMaterial color="#ffd700" emissive="#f59e0b" emissiveIntensity={0.7} metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Main fluted gold column */}
          <mesh position={[0, 2.05, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.25, 3.1, 16]} />
            <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.35} metalness={0.88} roughness={0.18} />
          </mesh>
          {/* Decorative neon rings on pillar */}
          {[1.1, 2.1, 3.1].map((y, rIdx) => (
            <mesh key={rIdx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.25, 0.03, 8, 24]} />
              <meshStandardMaterial color="#ff2a85" emissive="#ff2a85" emissiveIntensity={2.0} />
            </mesh>
          ))}
          {/* Glowing crystal lantern top */}
          <mesh position={[0, 3.85, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#fef08a" emissive="#ffd700" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}

      {/* Sweeping Golden Arch */}
      <mesh position={[0, 3.5, 0]}>
        <torusGeometry args={[2.25, 0.14, 16, 48, Math.PI]} />
        <meshStandardMaterial
          color="#ffd700"
          emissive="#f59e0b"
          emissiveIntensity={0.85}
          metalness={0.9}
          roughness={0.16}
        />
      </mesh>
      {/* Inner Pink Neon Arch Accent */}
      <mesh position={[0, 3.5, 0]}>
        <torusGeometry args={[2.0, 0.055, 12, 48, Math.PI]} />
        <meshStandardMaterial
          color="#ff2a85"
          emissive="#ff007f"
          emissiveIntensity={2.4}
        />
      </mesh>

      {/* Crown Star Emblem atop the Golden Gate */}
      <group ref={starRef} position={[0, 6.0, 0]}>
        <mesh>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#ffd700"
            emissiveIntensity={2.4}
            metalness={0.8}
            roughness={0.15}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.035, 8, 32]} />
          <meshStandardMaterial color="#ff2a85" emissive="#ff2a85" emissiveIntensity={2.2} />
        </mesh>
      </group>

      {/* Gate Lighting */}
      <pointLight position={[0, 4.2, 0.6]} color="#ffd700" intensity={4.5} distance={14} />
      <pointLight position={[0, 3.2, -0.6]} color="#ff2a85" intensity={3.0} distance={12} />
    </group>
  );
}

export default function FinalDestinationIsland({
  islandCenterZ,
  landingZ,
  bridgeEndZ,
  hasWonAllRows,
  hasLanded,
}) {
  // Perimeter circus carnival poles & glowing lanterns around the island arc
  const perimeterPoles = useMemo(() => {
    const count = 9;
    return Array.from({ length: count }, (_, i) => {
      const arcAngle = -Math.PI * 0.15 - (i / (count - 1)) * Math.PI * 0.7;
      const r = 6.1;
      return {
        id: i,
        x: Math.cos(arcAngle) * r,
        z: Math.sin(arcAngle) * r,
        color: CIRCUS_PALETTE[i % CIRCUS_PALETTE.length],
      };
    });
  }, []);

  // Circus tent scalloped roof wedges behind the victory plaza
  const canopySlices = useMemo(() => {
    const sliceCount = 12;
    return Array.from({ length: sliceCount }, (_, i) => ({
      id: i,
      angle: (i / sliceCount) * Math.PI * 2,
      color: i % 2 === 0 ? '#ff2a85' : '#ffd700',
    }));
  }, []);

  // Flower garden positions around the island perimeter
  const flowers = useMemo(() => {
    const spots = [];
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI * 0.08 - (i / 17) * Math.PI * 0.84;
      const r = 4.6 + (i % 3) * 0.65;
      spots.push({
        id: i,
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        color: CIRCUS_PALETTE[i % CIRCUS_PALETTE.length],
        scale: 0.9 + (i % 3) * 0.18,
      });
    }
    // Add symmetric front-side garden clusters near the entrance
    [-3.8, -4.6, 3.8, 4.6].forEach((x, idx) => {
      spots.push({
        id: 100 + idx,
        x,
        z: 3.1 + (idx % 2) * 0.7,
        color: CIRCUS_PALETTE[(idx + 2) % CIRCUS_PALETTE.length],
        scale: 1.05,
      });
    });
    return spots;
  }, []);

  // Bunting flags strung between perimeter poles
  const buntingFlags = useMemo(() => {
    const flags = [];
    for (let i = 0; i < perimeterPoles.length - 1; i++) {
      const a = perimeterPoles[i];
      const b = perimeterPoles[i + 1];
      for (let s = 1; s <= 3; s++) {
        const t = s / 4;
        const sag = Math.sin(t * Math.PI) * 0.35;
        flags.push({
          id: `${i}-${s}`,
          x: THREE.MathUtils.lerp(a.x, b.x, t),
          y: 3.15 - sag,
          z: THREE.MathUtils.lerp(a.z, b.z, t),
          rotY: Math.atan2(b.x - a.x, b.z - a.z),
          color: CIRCUS_PALETTE[(i * 3 + s) % CIRCUS_PALETTE.length],
        });
      }
    }
    return flags;
  }, [perimeterPoles]);

  const walkwayLength = Math.max(2.5, bridgeEndZ - (islandCenterZ + 5.2));
  const walkwayCenterZ = (bridgeEndZ + (islandCenterZ + 5.2)) / 2;
  const localLandingZ = landingZ - islandCenterZ;
  const gateLocalZ = islandCenterZ + 4.3 - islandCenterZ;

  return (
    <group>
      {/* Glowing Golden-Pink Entrance Walkway connecting Row 10 to the Island */}
      <group position={[0, -0.04, walkwayCenterZ]}>
        <mesh receiveShadow>
          <boxGeometry args={[3.4, 0.18, walkwayLength + 1.2]} />
          <meshStandardMaterial color="#1f0928" metalness={0.65} roughness={0.28} />
        </mesh>
        {/* Golden side trims */}
        {[-1.72, 1.72].map((x, idx) => (
          <mesh key={idx} position={[x, 0.1, 0]}>
            <boxGeometry args={[0.1, 0.1, walkwayLength + 1.2]} />
            <meshStandardMaterial color="#ffd700" emissive="#f59e0b" emissiveIntensity={1.4} />
          </mesh>
        ))}
        {/* Glowing walkway center strips */}
        {[-0.8, 0, 0.8].map((zOff, idx) => (
          <mesh key={idx} position={[0, 0.1, zOff]}>
            <boxGeometry args={[2.4, 0.02, 0.22]} />
            <meshBasicMaterial color={idx === 1 ? '#ffd700' : '#ff2a85'} />
          </mesh>
        ))}
      </group>

      {/* Main Fantasy Circus Island */}
      <group position={[0, 0, islandCenterZ]}>
        {/* Main Circular Island Platform (top surface at y = 0.05) */}
        <mesh position={[0, -0.2, 0]} receiveShadow>
          <cylinderGeometry args={[6.8, 6.3, 0.5, 48]} />
          <meshStandardMaterial color="#180624" roughness={0.35} metalness={0.55} />
        </mesh>

        {/* Crystalline Floating Island Underbelly */}
        <mesh position={[0, -1.65, 0]}>
          <coneGeometry args={[6.1, 2.4, 14]} />
          <meshStandardMaterial color="#12041c" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0, -2.95, 0]}>
          <octahedronGeometry args={[0.95, 0]} />
          <meshStandardMaterial color="#ff2a85" emissive="#ff007f" emissiveIntensity={1.8} />
        </mesh>

        {/* Outer Glowing Neon-Pink & Golden Perimeter Rings */}
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.52, 6.8, 64]} />
          <meshBasicMaterial color="#ffd700" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.2, 6.36, 64]} />
          <meshBasicMaterial color="#ff2a85" side={THREE.DoubleSide} />
        </mesh>

        {/* Circus Radial Floor Stripes */}
        {canopySlices.map((s) => (
          <mesh
            key={s.id}
            position={[0, 0.058, 0]}
            rotation={[0, s.angle, 0]}
          >
            <boxGeometry args={[0.28, 0.01, 12.2]} />
            <meshBasicMaterial color={s.color} transparent opacity={0.22} />
          </mesh>
        ))}

        {/* Raised Central Victory Stage Medallion (top surface at y = 0.12) */}
        <group position={[0, 0, localLandingZ]}>
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <cylinderGeometry args={[2.65, 2.9, 0.14, 48]} />
            <meshStandardMaterial color="#260a38" roughness={0.25} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.35, 2.62, 48]} />
            <meshBasicMaterial color="#ffd700" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.126, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.45, 1.6, 48]} />
            <meshBasicMaterial color="#ff2a85" side={THREE.DoubleSide} />
          </mesh>
          {/* Soft stage illumination */}
          <pointLight position={[0, 2.2, 0]} color="#ffd700" intensity={2.6} distance={10} />
        </group>

        {/* Golden Victory Gate at Island Entrance */}
        <GoldenVictoryGate position={[0, 0.05, gateLocalZ]} />

        {/* Magical Circus Canopy Crown / Gazebo Pavilion in the Rear */}
        <group position={[0, 0, -4.6]}>
          {/* Four Golden Pavilion Columns */}
          {[
            [-2.4, -0.4],
            [2.4, -0.4],
            [-1.7, -1.6],
            [1.7, -1.6],
          ].map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 2.1, cz]}>
              <cylinderGeometry args={[0.1, 0.13, 4.2, 12]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
            </mesh>
          ))}
          {/* Striped Circus Big-Top Roof */}
          <group position={[0, 4.5, -1.0]}>
            {canopySlices.map((s) => (
              <mesh
                key={s.id}
                rotation={[0, s.angle, 0]}
                position={[Math.sin(s.angle) * 0.02, 0, Math.cos(s.angle) * 0.02]}
              >
                <coneGeometry args={[3.15, 1.65, 3, 1, false, s.angle, Math.PI / 6]} />
                <meshStandardMaterial
                  color={s.color}
                  emissive={s.color}
                  emissiveIntensity={0.45}
                  roughness={0.35}
                />
              </mesh>
            ))}
            {/* Glowing Pennant Spire */}
            <mesh position={[0, 1.15, 0]}>
              <cylinderGeometry args={[0.04, 0.06, 0.85, 8]} />
              <meshStandardMaterial color="#ffd700" emissive="#ffd700" emissiveIntensity={1.2} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
              <octahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial color="#ff2a85" emissive="#ff2a85" emissiveIntensity={2.5} />
            </mesh>
          </group>
        </group>

        {/* Perimeter Circus Poles & Glowing Lantern Orbs */}
        {perimeterPoles.map((pole) => (
          <group key={pole.id} position={[pole.x, 0.05, pole.z]}>
            <mesh position={[0, 1.65, 0]}>
              <cylinderGeometry args={[0.065, 0.09, 3.3, 10]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.22} />
            </mesh>
            <mesh position={[0, 3.42, 0]}>
              <sphereGeometry args={[0.2, 14, 14]} />
              <meshStandardMaterial
                color={pole.color}
                emissive={pole.color}
                emissiveIntensity={2.0}
              />
            </mesh>
            {pole.id % 2 === 0 && (
              <pointLight position={[0, 3.5, 0]} color={pole.color} intensity={1.8} distance={7} />
            )}
          </group>
        ))}

        {/* Colorful Circus Bunting Pennant Flags */}
        {buntingFlags.map((flag) => (
          <mesh
            key={flag.id}
            position={[flag.x, flag.y, flag.z]}
            rotation={[Math.PI, flag.rotY, 0]}
          >
            <coneGeometry args={[0.18, 0.34, 3]} />
            <meshStandardMaterial
              color={flag.color}
              emissive={flag.color}
              emissiveIntensity={0.75}
            />
          </mesh>
        ))}

        {/* Garden of Glowing Flowers */}
        {flowers.map((f) => (
          <GlowingFlower
            key={f.id}
            position={[f.x, 0.05, f.z]}
            petalColor={f.color}
            scale={f.scale}
          />
        ))}

        {/* Floating Colorful Celebration Orbs & Stars */}
        {[
          [-4.8, 2.2, 1.5, '#38bdf8'],
          [4.8, 2.4, 1.4, '#ff2a85'],
          [-5.2, 3.1, -2.5, '#ffd700'],
          [5.2, 2.9, -2.6, '#c084fc'],
        ].map(([bx, by, bz, bColor], idx) => (
          <Float key={idx} speed={2.2 + idx * 0.3} floatIntensity={0.65} rotationIntensity={0.4}>
            <mesh position={[bx, by, bz]}>
              <icosahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial
                color={bColor}
                emissive={bColor}
                emissiveIntensity={1.6}
                roughness={0.15}
                metalness={0.4}
              />
            </mesh>
          </Float>
        ))}

        {/* Magical Golden & Rainbow Sparkles over the Island */}
        <Sparkles
          count={hasWonAllRows ? 220 : 90}
          scale={[13, 7, 13]}
          position={[0, 2.8, 0]}
          size={hasWonAllRows ? 3.5 : 2.2}
          speed={hasWonAllRows ? 0.9 : 0.35}
          color="#ffd700"
          opacity={0.85}
        />
        <Sparkles
          count={hasWonAllRows ? 160 : 60}
          scale={[12, 6, 12]}
          position={[0, 2.2, 0]}
          size={hasWonAllRows ? 3.0 : 2.0}
          speed={0.65}
          color="#38bdf8"
          opacity={0.75}
        />

        {/* Soft Landing Shockwave & Rising Sparks on Touchdown */}
        <LandingBurst position={[0, 0.13, localLandingZ]} active={hasLanded} />

        {/* Sky Fireworks on Celebration */}
        <SkyFireworks center={[0, 1.5, -1.2]} active={hasLanded} />

        {/* 3D Floating Victory Sign above the Island */}
        {hasLanded && (
          <Float speed={1.8} floatIntensity={0.25} rotationIntensity={0}>
            <group position={[0, 4.2, -1.6]}>
              <Text
                position={[0, 0.35, 0]}
                fontSize={0.58}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.04}
                outlineColor="#ff007f"
              >
                CONGRATULATIONS! YOU MADE IT!
              </Text>
              <Text
                position={[0, -0.25, 0]}
                fontSize={0.28}
                color="#fde047"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.02}
                outlineColor="#7c2d12"
              >
                You successfully crossed all 10 rows!
              </Text>
            </group>
          </Float>
        )}
      </group>
    </group>
  );
}
