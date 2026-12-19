import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Sparkles, Text } from '@react-three/drei';
import * as THREE from 'three';
import FinalDestinationIsland from './FinalDestinationIsland';

const ROW_SPACING = 2.9;
const PANEL_WIDTH = 1.65;
const PANEL_DEPTH = 2.15;
const PANEL_HEIGHT = 0.1;
const PANEL_OFFSET_X = 1.15;
const TEXT_MAX_WIDTH = PANEL_WIDTH - 0.25;
const TEXT_MAX_HEIGHT = PANEL_DEPTH - 0.3;
const TEXT_LINE_HEIGHT = 1.2;
const CHAR_WIDTH_RATIO = 0.62;

function wrapPanelLabel(text) {
  const str = String(text);
  if (str.length <= 12) return str;

  if (str.startsWith('[[') && str.endsWith(']]') && str.includes('],[')) {
    return str.replaceAll('],[', '],\n[');
  }

  if (str.startsWith('[') && str.endsWith(']') && str.includes(',')) {
    const parts = str.split(',');
    const targetLineLen = Math.max(6, Math.ceil(str.length / 3));
    const lines = [];
    let current = '';

    for (let i = 0; i < parts.length; i++) {
      const piece = i < parts.length - 1 ? `${parts[i]},` : parts[i];
      if (!current) {
        current = piece;
      } else if (current.length + piece.length <= targetLineLen) {
        current += piece;
      } else {
        lines.push(current);
        current = piece;
      }
    }
    if (current) lines.push(current);
    return lines.join('\n');
  }

  return str;
}

function getFittedPanelLabel(label, isLocked) {
  if (!label) return null;
  const maxFontSize = isLocked ? 0.22 : 0.42;
  const formattedText = wrapPanelLabel(label);
  const lines = formattedText.split('\n');
  const maxLineLength = Math.max(...lines.map((line) => line.length), 1);

  const widthLimit = TEXT_MAX_WIDTH / (maxLineLength * CHAR_WIDTH_RATIO);
  const heightLimit = TEXT_MAX_HEIGHT / (lines.length * TEXT_LINE_HEIGHT * 1.05);
  const fontSize = Math.max(0.09, Math.min(maxFontSize, widthLimit, heightLimit));

  return {
    text: formattedText,
    fontSize,
  };
}

// Shattered glass shards that fall when a fragile panel breaks
function ShatteredShards({ position }) {
  const groupRef = useRef();
  const shards = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      offset: [
        (Math.random() - 0.5) * PANEL_WIDTH * 0.9,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * PANEL_DEPTH * 0.9,
      ],
      vel: [
        (Math.random() - 0.5) * 2.4,
        -Math.random() * 1.5 - 0.5,
        (Math.random() - 0.5) * 2.4,
      ],
      rotVel: [
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
      ],
      scale: [
        0.18 + Math.random() * 0.35,
        0.04 + Math.random() * 0.04,
        0.18 + Math.random() * 0.35,
      ],
    }));
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((mesh, idx) => {
      const s = shards[idx];
      if (!s) return;
      s.vel[1] -= 14 * delta;
      mesh.position.x += s.vel[0] * delta;
      mesh.position.y += s.vel[1] * delta;
      mesh.position.z += s.vel[2] * delta;
      mesh.rotation.x += s.rotVel[0] * delta;
      mesh.rotation.y += s.rotVel[1] * delta;
      mesh.rotation.z += s.rotVel[2] * delta;
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {shards.map((s) => (
        <mesh key={s.id} position={s.offset} scale={s.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshPhysicalMaterial
            color="#ff7ac3"
            transparent
            opacity={0.75}
            roughness={0.08}
            metalness={0.15}
            transmission={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

// Single glass panel in a row
function GlassPanel({
  position,
  isActiveRow,
  isLocked,
  isBroken,
  isSafeRevealed,
  label,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef();
  const fittedLabel = useMemo(
    () => getFittedPanelLabel(label, isLocked),
    [label, isLocked]
  );

  useFrame((state) => {
    if (!meshRef.current || isBroken) return;
    const t = state.clock.elapsedTime;
    if (isActiveRow && hovered) {
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        position[1] + 0.08,
        0.18
      );
    } else {
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        position[1] + Math.sin(t * 1.5 + position[2]) * 0.015,
        0.1
      );
    }
  });

  if (isBroken) {
    return <ShatteredShards position={position} />;
  }

  const edgeColor = isSafeRevealed
    ? '#ff2a85'
    : isLocked
      ? '#4a1533'
      : isActiveRow && hovered
        ? '#ff4da6'
        : '#ff007f';

  return (
    <group
      ref={meshRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (isActiveRow && onSelect) onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (isActiveRow) {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Main glass slab */}
      <mesh receiveShadow castShadow>
        <boxGeometry args={[PANEL_WIDTH, PANEL_HEIGHT, PANEL_DEPTH]} />
        <meshPhysicalMaterial
          color={
            isSafeRevealed
              ? '#ff2a85'
              : isLocked
                ? '#2a1020'
                : hovered && isActiveRow
                  ? '#ff99cc'
                  : '#ffcce6'
          }
          emissive={isSafeRevealed ? '#ff007f' : '#000000'}
          emissiveIntensity={isSafeRevealed ? 0.85 : 0}
          transparent
          opacity={isLocked ? 0.18 : hovered && isActiveRow ? 0.55 : 0.34}
          roughness={isLocked ? 0.35 : 0.05}
          metalness={0.1}
          transmission={isLocked ? 0.25 : 0.65}
          ior={1.52}
          reflectivity={0.95}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Output / Status label directly ON the glass panel */}
      {fittedLabel && (
        <Text
          position={[0, PANEL_HEIGHT / 2 + 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={fittedLabel.fontSize}
          maxWidth={TEXT_MAX_WIDTH}
          lineHeight={TEXT_LINE_HEIGHT}
          textAlign="center"
          overflowWrap="break-word"
          whiteSpace="normal"
          clipRect={[
            -PANEL_WIDTH / 2 + 0.05,
            -PANEL_DEPTH / 2 + 0.05,
            PANEL_WIDTH / 2 - 0.05,
            PANEL_DEPTH / 2 - 0.05,
          ]}
          color={isLocked ? '#9d4edd' : '#ffffff'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={Math.min(0.02, fittedLabel.fontSize * 0.048)}
          outlineColor="#ff007f"
        >
          {fittedLabel.text}
        </Text>
      )}

      {/* Neon glowing frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[PANEL_WIDTH + 0.04, PANEL_HEIGHT + 0.01, PANEL_DEPTH + 0.04]} />
        <meshBasicMaterial
          color={edgeColor}
          wireframe
          transparent
          opacity={isActiveRow ? (hovered ? 0.95 : 0.6) : 0.28}
        />
      </mesh>

      {/* Active row indicator glow underneath */}
      {isActiveRow && (
        <pointLight
          position={[0, -0.35, 0]}
          color={hovered ? '#ff2a85' : '#ff007f'}
          intensity={hovered ? 2.5 : 1.0}
          distance={3.2}
        />
      )}
    </group>
  );
}

// Futuristic Squid-Game inspired player figure
function PlayerAvatar({ targetPos, isFalling, hasWonAllRows, onLanded }) {
  const groupRef = useRef();
  const currentPos = useRef(new THREE.Vector3(...targetPos));
  const fallVelocity = useRef(0);
  const flightActive = useRef(false);
  const flightProgress = useRef(0);
  const launchStart = useRef(new THREE.Vector3(...targetPos));
  const landedNotified = useRef(false);
  const landElapsed = useRef(0);
  const wasFalling = useRef(false);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;

    if (isFalling) {
      if (!wasFalling.current) {
        wasFalling.current = true;
        flightActive.current = false;
        flightProgress.current = 0;
        landedNotified.current = false;
        fallVelocity.current = 0;
        currentPos.current.set(targetPos[0], targetPos[1], targetPos[2]);
      }
      fallVelocity.current -= 18 * delta;
      currentPos.current.y += fallVelocity.current * delta;
      groupRef.current.position.copy(currentPos.current);
      groupRef.current.rotation.x += 4.5 * delta;
      groupRef.current.rotation.z += 2.8 * delta;
    } else if (hasWonAllRows) {
      fallVelocity.current = 0;
      if (!flightActive.current) {
        flightActive.current = true;
        flightProgress.current = 0;
        landedNotified.current = false;
        landElapsed.current = 0;
        launchStart.current.copy(currentPos.current);
      }

      if (flightProgress.current < 1) {
        flightProgress.current = Math.min(1, flightProgress.current + delta / 1.35);
        const p = flightProgress.current;
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

        currentPos.current.x = THREE.MathUtils.lerp(launchStart.current.x, targetPos[0], ease);
        currentPos.current.z = THREE.MathUtils.lerp(launchStart.current.z, targetPos[2], ease);
        const baseY = THREE.MathUtils.lerp(launchStart.current.y, targetPos[1], p);
        const arc = Math.sin(p * Math.PI) * 2.25;
        currentPos.current.y = baseY + arc;

        groupRef.current.position.copy(currentPos.current);
        groupRef.current.rotation.set(-Math.sin(p * Math.PI) * 0.22, 0, 0);
      } else {
        if (!landedNotified.current) {
          landedNotified.current = true;
          if (onLanded) onLanded();
        }
        landElapsed.current += delta;
        const softBounce =
          Math.exp(-landElapsed.current * 7.5) *
          Math.abs(Math.sin(landElapsed.current * 13)) *
          0.09;
        const victoryBob = Math.abs(Math.sin(t * 2.6)) * 0.03;

        currentPos.current.set(targetPos[0], targetPos[1] + softBounce + victoryBob, targetPos[2]);
        groupRef.current.position.copy(currentPos.current);
        groupRef.current.rotation.set(0, 0, 0);
      }
    } else {
      flightActive.current = false;
      flightProgress.current = 0;
      landedNotified.current = false;
      landElapsed.current = 0;
      fallVelocity.current = 0;
      if (wasFalling.current) {
        wasFalling.current = false;
        currentPos.current.set(targetPos[0], targetPos[1] + 0.35, targetPos[2]);
      } else if (targetPos[2] > 0 && currentPos.current.y < -0.5) {
        currentPos.current.set(...targetPos);
      }
      currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetPos[0], 0.14);
      currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetPos[2], 0.14);

      const distZ = Math.abs(currentPos.current.z - targetPos[2]);
      const hop = distZ > 0.15 ? Math.sin((distZ / ROW_SPACING) * Math.PI) * 0.65 : 0;
      const idleBob = Math.sin(t * 3) * 0.04;

      currentPos.current.y = THREE.MathUtils.lerp(
        currentPos.current.y,
        targetPos[1] + hop + idleBob,
        0.2
      );

      groupRef.current.position.copy(currentPos.current);
      groupRef.current.rotation.set(0, 0, 0);
    }
  });

  return (
    <group ref={groupRef} position={targetPos}>
      {/* Torso */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.45, 8, 16]} />
        <meshStandardMaterial color="#1a0b16" roughness={0.35} metalness={0.5} />
      </mesh>
      {/* Neon pink chest trim */}
      <mesh position={[0, 0.62, 0.21]}>
        <boxGeometry args={[0.24, 0.05, 0.03]} />
        <meshBasicMaterial color="#ff2a85" />
      </mesh>
      {/* Head / Mask */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <sphereGeometry args={[0.19, 16, 16]} />
        <meshStandardMaterial color="#0d050c" roughness={0.2} metalness={0.7} />
      </mesh>
      {/* Glowing pink visor */}
      <mesh position={[0, 1.06, 0.16]}>
        <torusGeometry args={[0.08, 0.015, 8, 24]} />
        <meshBasicMaterial color="#ff2a85" />
      </mesh>
      <pointLight position={[0, 1.2, 0.3]} color="#ff2a85" intensity={1.8} distance={4} />
    </group>
  );
}

// Camera controller for Hero & Game modes
function CameraRig({ mode, playerZ, isFalling, hasWonAllRows, landingZ }) {
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0, 0, -8));

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mode === 'hero') {
      camera.position.x = Math.sin(t * 0.22) * 3.8;
      camera.position.y = 4.2 + Math.sin(t * 0.35) * 0.45;
      camera.position.z = 7.5 + Math.cos(t * 0.2) * 1.2;
      lookTarget.current.set(0, 0.2, -9);
      camera.lookAt(lookTarget.current);
    } else if (hasWonAllRows) {
      const targetCamX = Math.sin(t * 0.35) * 1.4;
      const targetCamY = 4.6;
      const targetCamZ = landingZ + 11.2;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.045);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.05);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.05);

      lookTarget.current.x = THREE.MathUtils.lerp(lookTarget.current.x, 0, 0.06);
      lookTarget.current.y = THREE.MathUtils.lerp(lookTarget.current.y, 1.4, 0.06);
      lookTarget.current.z = THREE.MathUtils.lerp(lookTarget.current.z, landingZ - 0.6, 0.06);
      camera.lookAt(lookTarget.current);
    } else {
      const targetCamZ = playerZ > 0 ? 10.5 : playerZ + 7.2;
      const targetCamY = isFalling ? 6.2 : playerZ > 0 ? 7.2 : 4.8;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.06);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.06);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.08);

      lookTarget.current.x = 0;
      lookTarget.current.y = THREE.MathUtils.lerp(lookTarget.current.y, isFalling ? -2.5 : 0.2, 0.08);
      lookTarget.current.z = THREE.MathUtils.lerp(
        lookTarget.current.z,
        playerZ > 0 ? -12 : playerZ - 5.5,
        0.08
      );
      camera.lookAt(lookTarget.current);
    }
  });

  return null;
}

function BridgeScene({
  mode,
  totalRows,
  currentRow,
  playerRow,
  brokenPanels,
  revealedSafe,
  playerSide,
  isFalling,
  hasWonAllRows,
  challenges = [],
  onSelectPanel,
}) {
  const [hasLanded, setHasLanded] = useState(false);
  const rows = useMemo(() => Array.from({ length: totalRows }, (_, i) => i), [totalRows]);
  const bridgeLength = totalRows * ROW_SPACING;
  const bridgeEndZ = -(totalRows - 1) * ROW_SPACING - 1.5 - PANEL_DEPTH / 2;
  const islandCenterZ = -bridgeLength - 7.5;
  const landingZ = islandCenterZ + 0.7;

  useEffect(() => {
    if (!hasWonAllRows) {
      setHasLanded(false);
    }
  }, [hasWonAllRows]);

  const effectivePlayerRow = playerRow !== undefined ? playerRow : currentRow;

  const playerZ =
    hasWonAllRows || effectivePlayerRow >= totalRows
      ? landingZ
      : effectivePlayerRow === -1
        ? 2.2
        : -effectivePlayerRow * ROW_SPACING - 1.5;

  const playerX =
    hasWonAllRows || effectivePlayerRow === -1 || effectivePlayerRow >= totalRows
      ? 0
      : playerSide === 'left'
        ? -PANEL_OFFSET_X
        : PANEL_OFFSET_X;

  const playerY = hasWonAllRows || effectivePlayerRow >= totalRows ? 0.12 : 0.1;

  return (
    <>
      <color attach="background" args={['#050208']} />
      <fog attach="fog" args={['#050208', 16, 68]} />

      <ambientLight intensity={0.4} color="#ffd6eb" />
      <directionalLight position={[6, 12, 8]} intensity={1.3} color="#ff85c1" castShadow />
      <directionalLight position={[-6, 10, -10]} intensity={0.9} color="#a855f7" />
      <spotLight
        position={[0, 14, -bridgeLength / 2]}
        angle={0.6}
        penumbra={0.8}
        intensity={2.5}
        color="#ff007f"
      />

      <Environment preset="night" />

      {/* Floating ambient pink particles */}
      <Sparkles
        count={140}
        scale={[18, 12, bridgeLength + 16]}
        position={[0, 2, -bridgeLength / 2]}
        size={2.4}
        speed={0.4}
        color="#ff2a85"
        opacity={0.75}
      />

      {/* Side neon bridge rails */}
      {[-2.35, 2.35].map((xPos, idx) => (
        <group key={idx} position={[xPos, -0.05, -bridgeLength / 2 - 0.5]}>
          <mesh>
            <boxGeometry args={[0.08, 0.12, bridgeLength + 3]} />
            <meshStandardMaterial
              color="#ff007f"
              emissive="#ff007f"
              emissiveIntensity={2.2}
            />
          </mesh>
        </group>
      ))}

      {/* Start Platform */}
      <group position={[0, -0.15, 2.2]}>
        <mesh receiveShadow>
          <boxGeometry args={[5.2, 0.3, 3.2]} />
          <meshStandardMaterial color="#120616" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[5.24, 0.03, 3.24]} />
          <meshBasicMaterial color="#ff2a85" wireframe transparent opacity={0.5} />
        </mesh>
      </group>

      {/* Glass Panel Rows */}
      {rows.map((rowIdx) => {
        const z = -rowIdx * ROW_SPACING - 1.5;
        const challenge = challenges[rowIdx];
        const isLocked = mode === 'game' && challenge ? !challenge.unlocked : false;
        const isActiveRow = mode === 'game' && rowIdx === currentRow && !isFalling && !isLocked;
        const showOptions =
          mode === 'game' && Boolean(challenge) && !isLocked && !hasWonAllRows && rowIdx === currentRow;
        const leftBroken = brokenPanels[`${rowIdx}-left`] || false;
        const rightBroken = brokenPanels[`${rowIdx}-right`] || false;
        const leftSafe = revealedSafe[`${rowIdx}-left`] || false;
        const rightSafe = revealedSafe[`${rowIdx}-right`] || false;

        return (
          <group key={rowIdx}>
            {/* Row number 1 to 10 */}
            {mode === 'game' && (
              <Text
                position={[-2.95, 0.15, z]}
                rotation={[-Math.PI / 2, 0, 0]}
                fontSize={0.42}
                color={isActiveRow ? '#ff2a85' : isLocked ? '#6b2148' : '#f472b6'}
                anchorX="center"
                anchorY="middle"
              >
                {String(rowIdx + 1)}
              </Text>
            )}
            <GlassPanel
              position={[-PANEL_OFFSET_X, 0, z]}
              isActiveRow={isActiveRow}
              isLocked={isLocked}
              isBroken={leftBroken}
              isSafeRevealed={leftSafe}
              label={showOptions ? challenge.leftLabel : undefined}
              onSelect={() => onSelectPanel && onSelectPanel(rowIdx, 'left')}
            />
            <GlassPanel
              position={[PANEL_OFFSET_X, 0, z]}
              isActiveRow={isActiveRow}
              isLocked={isLocked}
              isBroken={rightBroken}
              isSafeRevealed={rightSafe}
              label={showOptions ? challenge.rightLabel : undefined}
              onSelect={() => onSelectPanel && onSelectPanel(rowIdx, 'right')}
            />
          </group>
        );
      })}

      {/* Final Destination Fantasy Circus Island */}
      <FinalDestinationIsland
        islandCenterZ={islandCenterZ}
        landingZ={landingZ}
        bridgeEndZ={bridgeEndZ}
        hasWonAllRows={hasWonAllRows}
        hasLanded={hasLanded}
      />

      {/* Player Avatar (visible in game mode) */}
      {mode === 'game' && (
        <PlayerAvatar
          targetPos={[playerX, playerY, playerZ]}
          isFalling={isFalling}
          hasWonAllRows={hasWonAllRows}
          onLanded={() => setHasLanded(true)}
        />
      )}

      <CameraRig
        mode={mode}
        playerZ={playerZ}
        isFalling={isFalling}
        hasWonAllRows={hasWonAllRows}
        landingZ={landingZ}
      />
    </>
  );
}

export default function GlassBridge3D({
  mode = 'hero',
  totalRows = 8,
  currentRow = -1,
  playerRow,
  brokenPanels = {},
  revealedSafe = {},
  playerSide = 'left',
  isFalling = false,
  hasWonAllRows = false,
  challenges = [],
  onSelectPanel,
}) {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 4.2, 7.5], fov: 52, near: 0.1, far: 120 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <BridgeScene
          mode={mode}
          totalRows={totalRows}
          currentRow={currentRow}
          playerRow={playerRow}
          brokenPanels={brokenPanels}
          revealedSafe={revealedSafe}
          playerSide={playerSide}
          isFalling={isFalling}
          hasWonAllRows={hasWonAllRows}
          challenges={challenges}
          onSelectPanel={onSelectPanel}
        />
      </Canvas>
    </div>
  );
}
