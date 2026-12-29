import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Layers, Expand, Minimize2, Box, Sparkles } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import { ErrorBoundary } from '../components/layout/ErrorBoundary';
import { NetBlueprint2D } from '../components/geometry/NetBlueprint2D';
import { formatNum } from '../utils/cn';
import type { LearningMode } from '../types/math';

type SolidId =
  | 'cube'
  | 'cuboid'
  | 'cylinder'
  | 'cone'
  | 'tri-prism'
  | 'pent-prism'
  | 'hex-prism'
  | 'sq-pyramid'
  | 'tri-pyramid'
  | 'tetrahedron'
  | 'sphere'
  | 'hemisphere'
  | 'frustum'
  | 'octahedron'
  | 'dodecahedron'
  | 'icosahedron'
  | 'torus';

interface SolidDef {
  id: SolidId;
  name: string;
  hasHingedNet: boolean;
  vertices: number | string;
  edges: number | string;
  faces: number | string;
  saFormula: string;
  volFormula: string;
}

const SOLIDS: SolidDef[] = [
  { id: 'cube', name: 'Cube', hasHingedNet: true, vertices: 8, edges: 12, faces: 6, saFormula: '6a²', volFormula: 'a³' },
  { id: 'cuboid', name: 'Cuboid', hasHingedNet: true, vertices: 8, edges: 12, faces: 6, saFormula: '2(lw + lh + wh)', volFormula: 'l·w·h' },
  { id: 'cylinder', name: 'Cylinder', hasHingedNet: true, vertices: 0, edges: 2, faces: 3, saFormula: '2πr(r + h)', volFormula: 'πr²h' },
  { id: 'cone', name: 'Cone', hasHingedNet: true, vertices: 1, edges: 1, faces: 2, saFormula: 'πr(r + l)', volFormula: '⅓πr²h' },
  { id: 'tri-prism', name: 'Triangular Prism', hasHingedNet: true, vertices: 6, edges: 9, faces: 5, saFormula: '2A_b + P_b·h', volFormula: 'A_b·h' },
  { id: 'pent-prism', name: 'Pentagonal Prism', hasHingedNet: true, vertices: 10, edges: 15, faces: 7, saFormula: '2A_b + 5sh', volFormula: 'A_b·h' },
  { id: 'hex-prism', name: 'Hexagonal Prism', hasHingedNet: true, vertices: 12, edges: 18, faces: 8, saFormula: '3√3s² + 6sh', volFormula: '(3√3/2)s²h' },
  { id: 'sq-pyramid', name: 'Square Pyramid', hasHingedNet: true, vertices: 5, edges: 8, faces: 5, saFormula: 'a² + 2al', volFormula: '⅓a²h' },
  { id: 'tri-pyramid', name: 'Triangular Pyramid', hasHingedNet: true, vertices: 4, edges: 6, faces: 4, saFormula: 'A_b + 3A_side', volFormula: '⅓A_b·h' },
  { id: 'tetrahedron', name: 'Tetrahedron', hasHingedNet: true, vertices: 4, edges: 6, faces: 4, saFormula: '√3·a²', volFormula: 'a³ / (6√2)' },
  { id: 'frustum', name: 'Frustum', hasHingedNet: false, vertices: 0, edges: 2, faces: 3, saFormula: 'π(R+r)l + π(R²+r²)', volFormula: '⅓πh(R²+Rr+r²)' },
  { id: 'sphere', name: 'Sphere', hasHingedNet: false, vertices: 0, edges: 0, faces: 1, saFormula: '4πr²', volFormula: '4/3·πr³' },
  { id: 'hemisphere', name: 'Hemisphere', hasHingedNet: false, vertices: 0, edges: 1, faces: 2, saFormula: '3πr²', volFormula: '2/3·πr³' },
  { id: 'octahedron', name: 'Octahedron', hasHingedNet: true, vertices: 6, edges: 12, faces: 8, saFormula: '2√3·a²', volFormula: '(√2/3)a³' },
  { id: 'dodecahedron', name: 'Dodecahedron', hasHingedNet: false, vertices: 20, edges: 30, faces: 12, saFormula: '3√(25+10√5)·a²', volFormula: '¼(15+7√5)a³' },
  { id: 'icosahedron', name: 'Icosahedron', hasHingedNet: false, vertices: 12, edges: 30, faces: 20, saFormula: '5√3·a²', volFormula: '(5/12)(3+√5)a³' },
  { id: 'torus', name: 'Torus', hasHingedNet: false, vertices: 0, edges: 0, faces: 1, saFormula: '4π²Rr', volFormula: '2π²Rr²' },
];

interface FaceMatProps {
  color: string;
  opacity: number;
  wireframe: boolean;
  explode?: number;
  showEdges: boolean;
  w: number;
  h: number;
}

const HingedPanel: React.FC<FaceMatProps> = ({ color, opacity, wireframe, showEdges, w, h }) => (
  <group>
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial
        color={color}
        transparent={opacity < 1}
        opacity={opacity}
        wireframe={wireframe}
        roughness={0.28}
        metalness={0.25}
        side={THREE.DoubleSide}
      />
    </mesh>
    {showEdges && (
      <lineSegments>
        <edgesGeometry args={[new THREE.PlaneGeometry(w, h)]} />
        <lineBasicMaterial color="#e0f2fe" />
      </lineSegments>
    )}
  </group>
);

const PolygonPanel: React.FC<{
  sides: number;
  radius: number;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
}> = ({ sides, radius, color, opacity, wireframe, showEdges }) => {
  const geo = useMemo(() => new THREE.CircleGeometry(radius, sides), [radius, sides]);
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial
          color={color}
          transparent={opacity < 1}
          opacity={opacity}
          wireframe={wireframe}
          roughness={0.28}
          metalness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      {showEdges && (
        <lineSegments>
          <edgesGeometry args={[geo]} />
          <lineBasicMaterial color="#e0f2fe" />
        </lineSegments>
      )}
    </group>
  );
};

/* ---------- Hinged 3D Net Renderers ---------- */

const BoxNet: React.FC<{
  l: number;
  w: number;
  h: number;
  unfold: number;
  explode: number;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
  showLabels: boolean;
}> = ({ l, w, h, unfold, explode, color, opacity, wireframe, showEdges, showLabels }) => {
  // unfold: 0 = closed box, 1 = completely flat 2D net on XZ plane
  const a = unfold * (Math.PI / 2);
  const gap = explode * 0.45;
  const cTop = '#818cf8';
  const cSide = '#38bdf8';

  return (
    <group position={[0, -h / 2 * (1 - unfold), 0]}>
      {/* Base (l x w on XZ plane) */}
      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -gap, 0]}>
        <HingedPanel w={l} h={w} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        {showLabels && <Html center distanceFactor={6}><span className="text-[10px] font-mono bg-space-950/80 px-1 rounded text-cyan-200">Base</span></Html>}
      </group>

      {/* Front (+Z): folds outward (+X rotation) */}
      <group position={[0, 0, w / 2 + gap]} rotation={[a, 0, 0]}>
        <group position={[0, h / 2, 0]}>
          <HingedPanel w={l} h={h} color={cSide} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
          {/* Top attached to Front: closed (-90 deg toward -Z) at unfold=0, flat along Front +Y at unfold=1 */}
          <group position={[0, h / 2 + gap * 0.6, 0]} rotation={[-(Math.PI / 2) + a, 0, 0]}>
            <group position={[0, w / 2, 0]}>
              <HingedPanel w={l} h={w} color={cTop} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
            </group>
          </group>
        </group>
      </group>

      {/* Back (-Z) */}
      <group position={[0, 0, -w / 2 - gap]} rotation={[-a, 0, 0]}>
        <group position={[0, h / 2, 0]}>
          <HingedPanel w={l} h={h} color={cSide} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        </group>
      </group>

      {/* Left (-X) */}
      <group position={[-l / 2 - gap, 0, 0]} rotation={[0, 0, a]}>
        <group position={[0, h / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <HingedPanel w={w} h={h} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        </group>
      </group>

      {/* Right (+X) */}
      <group position={[l / 2 + gap, 0, 0]} rotation={[0, 0, -a]}>
        <group position={[0, h / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <HingedPanel w={w} h={h} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        </group>
      </group>
    </group>
  );
};

/** Genuine unrolling cylinder wall + hinged top & bottom circular caps */
const CylinderNet: React.FC<{
  r: number;
  h: number;
  unfold: number;
  explode: number;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
}> = ({ r, h, unfold, explode, color, opacity, wireframe, showEdges }) => {
  const wallGeo = useMemo(() => {
    const segs = 48;
    const g = new THREE.PlaneGeometry(1, h, segs, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const circum = 2 * Math.PI * r;
    const bendFactor = Math.max(0.0001, 1 - unfold);
    const totalAngle = 2 * Math.PI * bendFactor;
    const currR = circum / totalAngle;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i); // -0.5 to 0.5
      const y = pos.getY(i);
      const theta = u * totalAngle;
      const x = currR * Math.sin(theta);
      const z = currR * (Math.cos(theta) - 1) + r * (1 - unfold);
      pos.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  }, [r, h, unfold]);

  const gap = explode * 0.5;
  const capTilt = unfold * (Math.PI / 2);

  return (
    <group>
      {/* Curved / unrolling wall */}
      <mesh geometry={wallGeo}>
        <meshStandardMaterial
          color={color}
          transparent={opacity < 1}
          opacity={opacity}
          wireframe={wireframe}
          roughness={0.3}
          metalness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      {showEdges && (
        <lineSegments>
          <edgesGeometry args={[wallGeo, 25]} />
          <lineBasicMaterial color="#e0f2fe" />
        </lineSegments>
      )}
      {/* Top cap */}
      <group position={[0, h / 2 + gap, r * (1 - unfold)]} rotation={[capTilt, 0, 0]}>
        <group position={[0, 0, -r * (1 - unfold) + r * unfold]} rotation={[-Math.PI / 2, 0, 0]}>
          <PolygonPanel sides={40} radius={r} color="#818cf8" opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        </group>
      </group>
      {/* Bottom cap */}
      <group position={[0, -h / 2 - gap, r * (1 - unfold)]} rotation={[-capTilt, 0, 0]}>
        <group position={[0, 0, -r * (1 - unfold) + r * unfold]} rotation={[Math.PI / 2, 0, 0]}>
          <PolygonPanel sides={40} radius={r} color="#22d3ee" opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        </group>
      </group>
    </group>
  );
};

/** Genuine cone unrolling into a flat circular sector + hinged base circle */
const ConeNet: React.FC<{
  r: number;
  h: number;
  unfold: number;
  explode: number;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
}> = ({ r, h, unfold, explode, color, opacity, wireframe, showEdges }) => {
  const slant = Math.hypot(r, h);
  const sectorGeo = useMemo(() => {
    const segs = 48;
    const g = new THREE.PlaneGeometry(1, 1, segs, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const arcLen = 2 * Math.PI * r;
    const thetaClosed = arcLen / slant; // sector angle in radians
    const betaClosed = Math.asin(Math.min(1, r / slant)); // half apex angle
    const beta = betaClosed + unfold * (Math.PI / 2 - betaClosed); // opens to flat plane
    const coneR = Math.sin(beta) * slant;
    const coneH = Math.cos(beta) * slant;
    const totalPhi = arcLen / Math.max(0.001, coneR);

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i); // -0.5 to 0.5
      const v = pos.getY(i) + 0.5; // 0 = bottom rim, 1 = apex
      const phi = u * totalPhi;
      const rad = (1 - v) * coneR;
      const x = rad * Math.sin(phi);
      const z = (rad * Math.cos(phi) - coneR * (unfold)) * (1 - unfold * 0.1);
      const y = v * coneH - coneH / 2;
      void thetaClosed;
      pos.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  }, [r, slant, unfold]);

  const gap = explode * 0.55;
  return (
    <group>
      <mesh geometry={sectorGeo}>
        <meshStandardMaterial
          color={color}
          transparent={opacity < 1}
          opacity={opacity}
          wireframe={wireframe}
          roughness={0.3}
          metalness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      {showEdges && (
        <lineSegments>
          <edgesGeometry args={[sectorGeo, 25]} />
          <lineBasicMaterial color="#e0f2fe" />
        </lineSegments>
      )}
      {/* Base circle */}
      <group position={[0, -h / 2 - gap - unfold * r * 0.55, 0]} rotation={[-Math.PI / 2 + unfold * (Math.PI / 2), 0, 0]}>
        <PolygonPanel sides={40} radius={r} color="#22d3ee" opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
      </group>
    </group>
  );
};

/** Hinged Regular Pyramid Net (square, triangle, tetrahedron) */
const PyramidNet: React.FC<{
  sides: number;
  baseRadius: number;
  h: number;
  unfold: number;
  explode: number;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
}> = ({ sides, baseRadius, h, unfold, explode, color, opacity, wireframe, showEdges }) => {
  const apothem = baseRadius * Math.cos(Math.PI / sides);
  const edgeLen = 2 * baseRadius * Math.sin(Math.PI / sides);
  const slant = Math.hypot(apothem, h);
  const closedTilt = Math.acos(Math.min(1, apothem / slant)); // from horizontal to apex
  const angleFromBase = closedTilt * (1 - unfold); // 0 = flat on XZ plane

  const triGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const verts = new Float32Array([
      -edgeLen / 2, 0, 0,
      edgeLen / 2, 0, 0,
      0, slant, 0,
    ]);
    g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }, [edgeLen, slant]);

  const gap = explode * 0.45;
  return (
    <group position={[0, -h / 3 * (1 - unfold), 0]}>
      {/* Base polygon */}
      <group rotation={[-Math.PI / 2, 0, Math.PI / sides]}>
        <PolygonPanel sides={sides} radius={baseRadius} color="#22d3ee" opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
      </group>
      {/* Triangular side faces hinged along base edges */}
      {Array.from({ length: sides }).map((_, i) => {
        const theta = (i * 2 * Math.PI) / sides;
        return (
          <group key={i} rotation={[0, theta, 0]}>
            <group position={[0, 0, apothem + gap]}>
              <group rotation={[Math.PI / 2 - angleFromBase, 0, 0]}>
                <mesh geometry={triGeo}>
                  <meshStandardMaterial
                    color={i % 2 === 0 ? color : '#818cf8'}
                    transparent={opacity < 1}
                    opacity={opacity}
                    wireframe={wireframe}
                    roughness={0.28}
                    metalness={0.25}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {showEdges && (
                  <lineSegments>
                    <edgesGeometry args={[triGeo]} />
                    <lineBasicMaterial color="#e0f2fe" />
                  </lineSegments>
                )}
              </group>
            </group>
          </group>
        );
      })}
    </group>
  );
};

/** Hinged Regular Prism Net (triangular, pentagonal, hexagonal) */
const PrismNet: React.FC<{
  sides: number;
  baseRadius: number;
  h: number;
  unfold: number;
  explode: number;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
}> = ({ sides, baseRadius, h, unfold, explode, color, opacity, wireframe, showEdges }) => {
  const apothem = baseRadius * Math.cos(Math.PI / sides);
  const edgeLen = 2 * baseRadius * Math.sin(Math.PI / sides);
  const gap = explode * 0.4;

  // Build radial strip of side panels around center face
  const sidePanels = Array.from({ length: sides }).map((_, i) => {
    const theta = (i * 2 * Math.PI) / sides;
    const spread = unfold * ((i - (sides - 1) / 2) * (edgeLen + 0.04));
    const xPos = Math.sin(theta) * (apothem + gap) * (1 - unfold) + spread * unfold;
    const zPos = Math.cos(theta) * (apothem + gap) * (1 - unfold);
    const rotY = theta * (1 - unfold);
    return { xPos, zPos, rotY, i };
  });

  const capTilt = unfold * (Math.PI / 2);

  return (
    <group>
      {sidePanels.map(({ xPos, zPos, rotY, i }) => (
        <group key={i} position={[xPos, 0, zPos]} rotation={[0, rotY, 0]}>
          <HingedPanel w={edgeLen} h={h} color={i % 2 === 0 ? color : '#38bdf8'} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        </group>
      ))}
      {/* Top Base Cap */}
      <group position={[0, h / 2 + gap + unfold * apothem, 0]} rotation={[-Math.PI / 2 + capTilt, 0, Math.PI / sides]}>
        <PolygonPanel sides={sides} radius={baseRadius} color="#818cf8" opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
      </group>
      {/* Bottom Base Cap */}
      <group position={[0, -h / 2 - gap - unfold * apothem, 0]} rotation={[Math.PI / 2 - capTilt, 0, Math.PI / sides]}>
        <PolygonPanel sides={sides} radius={baseRadius} color="#22d3ee" opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
      </group>
    </group>
  );
};

/** Hinged Regular Octahedron Net: two exact 4-triangle pyramids meeting at the equator that open flat side-by-side */
const OctahedronNet: React.FC<{
  edgeLen: number;
  unfold: number;
  explode: number;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
}> = ({ edgeLen, unfold, explode, color, opacity, wireframe, showEdges }) => {
  const half = edgeLen / 2;
  const slant = (Math.sqrt(3) / 2) * edgeLen;
  const closedTilt = Math.acos(Math.min(1, half / slant)); // ~54.74 deg from horizontal
  const rotX = -(Math.PI / 2 - closedTilt) * (1 - unfold) + (Math.PI / 2) * unfold;
  const gap = explode * 0.42;
  const splitX = unfold * (edgeLen * 1.6);

  const triGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const verts = new Float32Array([
      -half, 0, 0,
      half, 0, 0,
      0, slant, 0,
    ]);
    g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }, [half, slant]);

  const renderCrown = (dir: 1 | -1, paletteA: string, paletteB: string, offsetX: number) => (
    <group position={[offsetX, dir * gap * 0.6, 0]} scale={[1, dir, 1]}>
      {Array.from({ length: 4 }).map((_, i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
          <group position={[0, 0, half + gap]}>
            <group rotation={[rotX, 0, 0]}>
              <mesh geometry={triGeo}>
                <meshStandardMaterial
                  color={i % 2 === 0 ? paletteA : paletteB}
                  transparent={opacity < 1}
                  opacity={opacity}
                  wireframe={wireframe}
                  roughness={0.28}
                  metalness={0.28}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {showEdges && (
                <lineSegments>
                  <edgesGeometry args={[triGeo]} />
                  <lineBasicMaterial color="#e0f2fe" />
                </lineSegments>
              )}
            </group>
          </group>
        </group>
      ))}
    </group>
  );

  return (
    <group>
      {renderCrown(1, color, '#38bdf8', -splitX)}
      {renderCrown(-1, '#818cf8', '#a78bfa', splitX)}
    </group>
  );
};

interface SceneProps {
  solidId: SolidId;
  dimA: number;
  dimB: number;
  dimC: number;
  unfold: number;
  explode: number;
  sliceY: number;
  showSlice: boolean;
  color: string;
  opacity: number;
  wireframe: boolean;
  showEdges: boolean;
  showVertices: boolean;
  showLabels: boolean;
  autoRotate: boolean;
  animTarget: number | null;
  animSpeed: number;
  onSyncUnfold: (v: number) => void;
}

const SolidScene: React.FC<SceneProps> = (props) => {
  const { solidId, dimA, dimB, dimC, unfold, explode, sliceY, showSlice, color, opacity, wireframe, showEdges, showVertices, showLabels, autoRotate } = props;
  const groupRef = useRef<THREE.Group>(null);
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), sliceY), [sliceY]);

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.4;
    }
    clipPlane.constant = sliceY;
  });

  const stdSolidGeo = useMemo(() => {
    switch (solidId) {
      case 'sphere':
        return new THREE.SphereGeometry(dimA * 0.65, 36, 28);
      case 'hemisphere':
        return new THREE.SphereGeometry(dimA * 0.68, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2);
      case 'frustum':
        return new THREE.CylinderGeometry(dimB * 0.35, dimA * 0.62, dimC * 0.9, 36);
      case 'dodecahedron':
        return new THREE.DodecahedronGeometry(dimA * 0.68);
      case 'icosahedron':
        return new THREE.IcosahedronGeometry(dimA * 0.7);
      case 'torus':
        return new THREE.TorusGeometry(dimA * 0.55, Math.max(0.18, dimB * 0.18), 24, 48);
      default:
        return null;
    }
  }, [solidId, dimA, dimB, dimC]);

  const vertexPositions = useMemo(() => {
    if (!stdSolidGeo || !showVertices) return [];
    const pos = stdSolidGeo.attributes.position as THREE.BufferAttribute;
    const seen = new Set<string>();
    const pts: [number, number, number][] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        pts.push([x, y, z]);
      }
      if (pts.length > 60) break;
    }
    return pts;
  }, [stdSolidGeo, showVertices]);

  return (
    <>
      <ambientLight intensity={0.68} />
      <directionalLight position={[6, 8, 6]} intensity={1.2} />
      <pointLight position={[-6, -3, -5]} intensity={0.45} color="#22d3ee" />

      <group ref={groupRef}>
        {solidId === 'cube' && (
          <BoxNet l={dimA * 0.8} w={dimA * 0.8} h={dimA * 0.8} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} showLabels={showLabels} />
        )}
        {solidId === 'cuboid' && (
          <BoxNet l={dimA * 0.9} w={dimB * 0.72} h={dimC * 0.65} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} showLabels={showLabels} />
        )}
        {solidId === 'cylinder' && (
          <CylinderNet r={dimA * 0.45} h={dimB * 0.85} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'cone' && (
          <ConeNet r={dimA * 0.5} h={dimB * 0.95} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'tri-prism' && (
          <PrismNet sides={3} baseRadius={dimA * 0.58} h={dimB * 0.9} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'pent-prism' && (
          <PrismNet sides={5} baseRadius={dimA * 0.55} h={dimB * 0.9} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'hex-prism' && (
          <PrismNet sides={6} baseRadius={dimA * 0.55} h={dimB * 0.9} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'sq-pyramid' && (
          <PyramidNet sides={4} baseRadius={dimA * 0.68} h={dimB * 0.92} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'tri-pyramid' && (
          <PyramidNet sides={3} baseRadius={dimA * 0.72} h={dimB * 0.92} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'tetrahedron' && (
          <PyramidNet sides={3} baseRadius={dimA * 0.7} h={dimA * 0.7 * Math.sqrt(2)} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}
        {solidId === 'octahedron' && (
          <OctahedronNet edgeLen={dimA * 0.78} unfold={unfold} explode={explode} color={color} opacity={opacity} wireframe={wireframe} showEdges={showEdges} />
        )}

        {/* Non-hinged solids with full slice, wireframe, transparency, vertex dots, explode scale */}
        {stdSolidGeo && (
          <group scale={1 + explode * 0.25}>
            <mesh geometry={stdSolidGeo}>
              <meshStandardMaterial
                color={color}
                transparent={opacity < 1}
                opacity={opacity}
                wireframe={wireframe}
                roughness={0.25}
                metalness={0.3}
                side={THREE.DoubleSide}
                clippingPlanes={showSlice ? [clipPlane] : []}
              />
            </mesh>
            {showEdges && (
              <lineSegments>
                <edgesGeometry args={[stdSolidGeo, 18]} />
                <lineBasicMaterial color="#e0f2fe" />
              </lineSegments>
            )}
            {showVertices &&
              vertexPositions.map((p, idx) => (
                <mesh key={idx} position={p}>
                  <sphereGeometry args={[0.045, 8, 8]} />
                  <meshStandardMaterial color="#f59e0b" />
                </mesh>
              ))}
          </group>
        )}

        {/* Visible Cross-section slicing plane */}
        {showSlice && (
          <mesh position={[0, sliceY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4, 4]} />
            <meshBasicMaterial color="#34d399" transparent opacity={0.18} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      <Grid position={[0, -2.0, 0]} args={[12, 12]} cellColor="#1e3a5f" sectionColor="#22d3ee" sectionThickness={0.7} cellThickness={0.4} fadeDistance={14} infiniteGrid />
      <OrbitControls enableDamping dampingFactor={0.07} />
    </>
  );
};

export const Geometry3DModule: React.FC = () => {
  const [mode, setMode] = useState<LearningMode>('visualize');
  const [solidId, setSolidId] = useState<SolidId>('cube');
  const [dimA, setDimA] = useState(2.2);
  const [dimB, setDimB] = useState(2.0);
  const [dimC, setDimC] = useState(1.8);
  const [unfold, setUnfold] = useState(0);
  const [targetUnfold, setTargetUnfold] = useState<number | null>(null);
  const [explode, setExplode] = useState(0);
  const [targetExplode, setTargetExplode] = useState<number | null>(null);
  const [animSpeed, setAnimSpeed] = useState(1);
  const [color, setColor] = useState('#0ea5e9');
  const [opacity, setOpacity] = useState(0.82);
  const [wireframe, setWireframe] = useState(false);
  const [showEdges, setShowEdges] = useState(true);
  const [showVertices, setShowVertices] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [showSlice, setShowSlice] = useState(false);
  const [sliceY, setSliceY] = useState(0.2);
  const [autoRotate, setAutoRotate] = useState(true);

  const solid = useMemo(() => SOLIDS.find((s) => s.id === solidId) ?? SOLIDS[0], [solidId]);

  const unfoldRef = useRef(unfold);
  const explodeRef = useRef(explode);
  unfoldRef.current = unfold;
  explodeRef.current = explode;

  // Smooth RAF animation for OPEN / UNFOLD / FOLD / EXPLODE / ASSEMBLE
  useEffect(() => {
    if (targetUnfold === null && targetExplode === null) return;
    let raf = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      if (last === null) last = now;
      const dt = Math.max(0.008, Math.min(0.05, (now - last) / 1000)) * animSpeed * 1.6;
      last = now;
      let done = true;

      if (targetUnfold !== null) {
        const curr = unfoldRef.current;
        const diff = targetUnfold - curr;
        if (Math.abs(diff) <= dt) {
          unfoldRef.current = targetUnfold;
          setUnfold(targetUnfold);
        } else {
          const next = Math.max(0, Math.min(1, curr + Math.sign(diff) * dt));
          unfoldRef.current = next;
          setUnfold(next);
          done = false;
        }
      }

      if (targetExplode !== null) {
        const curr = explodeRef.current;
        const diff = targetExplode - curr;
        if (Math.abs(diff) <= dt) {
          explodeRef.current = targetExplode;
          setExplode(targetExplode);
        } else {
          const next = Math.max(0, Math.min(1, curr + Math.sign(diff) * dt));
          explodeRef.current = next;
          setExplode(next);
          done = false;
        }
      }

      if (!done) {
        raf = requestAnimationFrame(tick);
      } else {
        setTargetUnfold(null);
        setTargetExplode(null);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [targetUnfold, targetExplode, animSpeed]);

  // Exact Surface Area & Volume calculations
  const stats = useMemo(() => {
    const a = dimA;
    const b = dimB;
    const c = dimC;
    let sa = 0;
    let vol = 0;
    switch (solidId) {
      case 'cube':
        sa = 6 * a * a;
        vol = a ** 3;
        break;
      case 'cuboid':
        sa = 2 * (a * b + a * c + b * c);
        vol = a * b * c;
        break;
      case 'sphere':
        sa = 4 * Math.PI * a * a;
        vol = (4 / 3) * Math.PI * a ** 3;
        break;
      case 'hemisphere':
        sa = 3 * Math.PI * a * a;
        vol = (2 / 3) * Math.PI * a ** 3;
        break;
      case 'cylinder':
        sa = 2 * Math.PI * a * (a + b);
        vol = Math.PI * a * a * b;
        break;
      case 'cone': {
        const l = Math.hypot(a, b);
        sa = Math.PI * a * (a + l);
        vol = (1 / 3) * Math.PI * a * a * b;
        break;
      }
      case 'frustum': {
        const R = Math.max(a, b);
        const r = Math.min(a, b) * 0.65;
        const l = Math.hypot(R - r, c);
        sa = Math.PI * (R + r) * l + Math.PI * (R * R + r * r);
        vol = ((Math.PI * c) / 3) * (R * R + R * r + r * r);
        break;
      }
      case 'tri-prism': {
        const ab = (Math.sqrt(3) / 4) * a * a;
        sa = 2 * ab + 3 * a * b;
        vol = ab * b;
        break;
      }
      case 'pent-prism': {
        const ab = 0.25 * Math.sqrt(5 * (5 + 2 * Math.sqrt(5))) * a * a;
        sa = 2 * ab + 5 * a * b;
        vol = ab * b;
        break;
      }
      case 'hex-prism': {
        const ab = ((3 * Math.sqrt(3)) / 2) * a * a;
        sa = 2 * ab + 6 * a * b;
        vol = ab * b;
        break;
      }
      case 'sq-pyramid': {
        const l = Math.hypot(a / 2, b);
        sa = a * a + 2 * a * l;
        vol = (1 / 3) * a * a * b;
        break;
      }
      case 'tri-pyramid':
      case 'tetrahedron':
        sa = Math.sqrt(3) * a * a;
        vol = a ** 3 / (6 * Math.SQRT2);
        break;
      case 'octahedron':
        sa = 2 * Math.sqrt(3) * a * a;
        vol = (Math.SQRT2 / 3) * a ** 3;
        break;
      case 'dodecahedron':
        sa = 3 * Math.sqrt(25 + 10 * Math.sqrt(5)) * a * a;
        vol = 0.25 * (15 + 7 * Math.sqrt(5)) * a ** 3;
        break;
      case 'icosahedron':
        sa = 5 * Math.sqrt(3) * a * a;
        vol = (5 / 12) * (3 + Math.sqrt(5)) * a ** 3;
        break;
      case 'torus': {
        const R = a;
        const r = Math.max(0.2, b * 0.35);
        sa = 4 * Math.PI * Math.PI * R * r;
        vol = 2 * Math.PI * Math.PI * R * r * r;
        break;
      }
    }
    return { sa, vol };
  }, [solidId, dimA, dimB, dimC]);

  const COLORS = ['#0ea5e9', '#22d3ee', '#818cf8', '#a78bfa', '#10b981', '#f59e0b', '#f43f5e'];

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Real-Time Three.js Engine · Hinged 2D Nets"
        title="3D Geometry & Net Unfolding Lab"
        subtitle="Rotate 360°, zoom, inspect vertices/edges/faces, slice cross-sections, and smoothly unfold solids into flat 2D nets."
        mode={mode}
        onModeChange={setMode}
      />

      {/* Solid Picker */}
      <div className="flex flex-wrap gap-1.5">
        {SOLIDS.map((s) => (
          <button
            key={s.id}
            id={`solid-${s.id}`}
            type="button"
            onClick={() => {
              setSolidId(s.id);
              setTargetUnfold(null);
              setTargetExplode(null);
              setUnfold(0);
              setExplode(0);
            }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 ${
              solidId === s.id
                ? 'bg-cyan-500 text-space-950 font-semibold border-cyan-400 shadow-sm'
                : 'bg-space-900/70 text-slate-300 border-slate-700/35 hover:border-cyan-400/40'
            }`}
          >
            {s.name}
            {s.hasHingedNet && <span className={`text-[9px] px-1 rounded ${solidId === s.id ? 'bg-space-950/20' : 'bg-cyan-500/15 text-cyan-300'}`}>NET</span>}
          </button>
        ))}
      </div>

      {mode === 'learn' && (
        <GlassCard className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Solid Properties</div>
            <h2 className="font-display text-xl font-bold text-white mt-1">{solid.name}</h2>
            <p className="text-xs text-slate-300 mt-2">
              Vertices: <strong className="text-white">{solid.vertices}</strong> · Edges: <strong className="text-white">{solid.edges}</strong> · Faces: <strong className="text-white">{solid.faces}</strong>
            </p>
            {typeof solid.vertices === 'number' && typeof solid.edges === 'number' && typeof solid.faces === 'number' && solid.vertices > 0 && (
              <div className="text-[11px] font-mono text-emerald-300 mt-1">
                Euler check: {solid.vertices} − {solid.edges} + {solid.faces} = {solid.vertices - solid.edges + solid.faces} ✓
              </div>
            )}
          </div>
          <div className="mv-formula flex flex-col justify-center">
            <span className="text-[10px] text-slate-400 uppercase">Surface Area Formula</span>
            <span className="text-base mt-0.5">{solid.saFormula}</span>
          </div>
          <div className="mv-formula flex flex-col justify-center">
            <span className="text-[10px] text-slate-400 uppercase">Volume Formula</span>
            <span className="text-base mt-0.5">{solid.volFormula}</span>
          </div>
        </GlassCard>
      )}

      {mode === 'practice' && (
        <GlassCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-cyan-300 uppercase">Live Calculation Challenge</div>
            <p className="text-sm text-slate-200 mt-1">
              Set the dimensions using the sliders, unfold the net, and verify how <strong className="text-white">{solid.saFormula}</strong> matches the total area of the flat faces!
            </p>
          </div>
          <div className="font-mono text-sm text-emerald-300 shrink-0">
            SA = {formatNum(stats.sa)} u² · V = {formatNum(stats.vol)} u³
          </div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Main 3D Viewport */}
        <GlassCard className="xl:col-span-8 flex flex-col p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-cyan-400" />
              <span className="font-display font-bold text-white text-sm sm:text-base">{solid.name}</span>
              <span className="text-[11px] font-mono text-slate-400">
                ({solid.vertices}V · {solid.edges}E · {solid.faces}F)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-cyan-300 bg-space-950/80 px-2.5 py-1 rounded-lg border border-cyan-500/20">
                SA: {formatNum(stats.sa)} u²
              </span>
              <span className="font-mono text-xs text-indigo-300 bg-space-950/80 px-2.5 py-1 rounded-lg border border-indigo-500/20">
                Vol: {formatNum(stats.vol)} u³
              </span>
            </div>
          </div>

          <div className="h-[390px] sm:h-[460px] rounded-xl bg-space-950 border border-slate-700/45 overflow-hidden relative touch-none">
            <ErrorBoundary fallbackTitle="WebGL 3D Viewport Error">
              <Canvas camera={{ position: [4.2, 3.3, 4.8], fov: 44 }} gl={{ localClippingEnabled: true, antialias: true }}>
                <SolidScene
                  solidId={solidId}
                  dimA={dimA}
                  dimB={dimB}
                  dimC={dimC}
                  unfold={unfold}
                  explode={explode}
                  sliceY={sliceY}
                  showSlice={showSlice}
                  color={color}
                  opacity={opacity}
                  wireframe={wireframe}
                  showEdges={showEdges}
                  showVertices={showVertices}
                  showLabels={showLabels}
                  autoRotate={autoRotate}
                  animTarget={targetUnfold}
                  animSpeed={animSpeed}
                  onSyncUnfold={setUnfold}
                />
              </Canvas>
            </ErrorBoundary>
            <div className="absolute bottom-2.5 left-3 text-[11px] text-slate-400 bg-space-950/70 px-2 py-1 rounded-lg pointer-events-none">
              Drag to rotate · Pinch/Scroll to zoom · Right-drag to pan
            </div>
            {unfold > 0.05 && (
              <div className="absolute top-2.5 right-3 text-[11px] font-mono text-cyan-200 bg-cyan-500/20 border border-cyan-400/35 px-2 py-1 rounded-lg">
                NET {Math.round(unfold * 100)}% OPEN
              </div>
            )}
          </div>

          {/* Action Bar: OPEN / UNFOLD / FOLD / EXPLODE / ASSEMBLE / RESET */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
            <button
              type="button"
              id="btn-3d-open"
              onClick={() => { setAutoRotate(false); setTargetUnfold(0.5); }}
              className="mv-btn-ghost text-xs py-2 px-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> OPEN
            </button>
            <button
              type="button"
              id="btn-3d-unfold"
              onClick={() => { setAutoRotate(false); setTargetUnfold(1); }}
              className="mv-btn-primary text-xs py-2 px-2"
            >
              <Expand className="w-3.5 h-3.5" /> UNFOLD
            </button>
            <button
              type="button"
              id="btn-3d-fold"
              onClick={() => setTargetUnfold(0)}
              className="mv-btn-ghost text-xs py-2 px-2"
            >
              <Minimize2 className="w-3.5 h-3.5" /> FOLD
            </button>
            <button
              type="button"
              id="btn-3d-explode"
              onClick={() => setTargetExplode(1)}
              className="mv-btn-ghost text-xs py-2 px-2"
            >
              <Layers className="w-3.5 h-3.5 text-violet-400" /> EXPLODE
            </button>
            <button
              type="button"
              id="btn-3d-assemble"
              onClick={() => { setTargetExplode(0); setTargetUnfold(0); }}
              className="mv-btn-ghost text-xs py-2 px-2"
            >
              ASSEMBLE
            </button>
            <button
              type="button"
              id="btn-3d-reset"
              onClick={() => {
                setTargetUnfold(null);
                setTargetExplode(null);
                setUnfold(0);
                setExplode(0);
                setDimA(2.2);
                setDimB(2.0);
                setDimC(1.8);
                setShowSlice(false);
                setAutoRotate(true);
              }}
              className="mv-btn-ghost text-xs py-2 px-2"
            >
              <RotateCcw className="w-3.5 h-3.5" /> RESET
            </button>
          </div>
          {solid.hasHingedNet ? (
            <NetBlueprint2D
              solidId={solid.id}
              solidName={solid.name}
              dimA={dimA}
              dimB={dimB}
              dimC={dimC}
              sa={stats.sa}
              unfold={unfold}
              color={color}
            />
          ) : (
            <div className="mt-2 text-[11px] text-slate-400">
              Note: {solid.name} supports full 3D Explode, Cross-Section Slice, Wireframe & Transparency inspection (switch to Cube, Cuboid, Cylinder, Cone, Prisms, Pyramids, Tetrahedron, or Octahedron for animated hinged 2D net unfolding).
            </div>
          )}
        </GlassCard>

        {/* Controls Panel */}
        <GlassCard className="xl:col-span-4 space-y-4">
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Net & Explosion Stage</div>
            <ControlSlider label="Fold ↔ Unfold Net" value={unfold} min={0} max={1} step={0.01} displayValue={`${Math.round(unfold * 100)}%`} onChange={(v) => { setTargetUnfold(null); setUnfold(v); }} />
            <ControlSlider label="Explode Factor" value={explode} min={0} max={1} step={0.01} displayValue={`${Math.round(explode * 100)}%`} onChange={(v) => { setTargetExplode(null); setExplode(v); }} />
            <ControlSlider label="Animation Speed" value={animSpeed} min={0.3} max={2.5} step={0.1} displayValue={`${animSpeed.toFixed(1)}×`} onChange={setAnimSpeed} />
          </div>

          <div className="pt-3 border-t border-slate-700/35 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Dimensions</div>
            <ControlSlider label="Edge / Radius (a / r)" value={dimA} min={0.8} max={3.5} step={0.1} onChange={setDimA} />
            <ControlSlider label="Width / Height (b / h)" value={dimB} min={0.8} max={3.5} step={0.1} onChange={setDimB} />
            <ControlSlider label="Depth / Height (c)" value={dimC} min={0.8} max={3.5} step={0.1} onChange={setDimC} />
          </div>

          <div className="pt-3 border-t border-slate-700/35 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Appearance & Display</div>
            <div className="flex items-center gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
            <ControlSlider label="Opacity (Transparent ↔ Solid)" value={opacity} min={0.15} max={1} step={0.05} displayValue={`${Math.round(opacity * 100)}%`} onChange={setOpacity} />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer"><input type="checkbox" checked={wireframe} onChange={(e) => setWireframe(e.target.checked)} className="accent-cyan-400" /> Wireframe</label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer"><input type="checkbox" checked={showEdges} onChange={(e) => setShowEdges(e.target.checked)} className="accent-cyan-400" /> Show Edges</label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer"><input type="checkbox" checked={showVertices} onChange={(e) => setShowVertices(e.target.checked)} className="accent-cyan-400" /> Vertices</label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer"><input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="accent-cyan-400" /> Labels</label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer"><input type="checkbox" checked={autoRotate} onChange={(e) => setAutoRotate(e.target.checked)} className="accent-cyan-400" /> Auto-Rotate</label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer"><input type="checkbox" checked={showSlice} onChange={(e) => setShowSlice(e.target.checked)} className="accent-cyan-400" /> Cross-Section</label>
            </div>
            {showSlice && <ControlSlider label="Slice Plane Height (Y)" value={sliceY} min={-1.5} max={1.5} step={0.05} onChange={setSliceY} />}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
