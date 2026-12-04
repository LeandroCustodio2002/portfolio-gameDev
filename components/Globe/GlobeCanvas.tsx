"use client";

import { useLayoutEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Globe from "./Globe";
import RotatingTitle from "./CurvedTitle";
import PlayerRing from "./PlayerRing";
import type { Project } from "@/lib/projects";

type Props = {
  projects: Project[];
  onHover: (project: Project, localPos: [number, number, number]) => void;
  onLeave: () => void;
  // telas de toque: primeiro toque seleciona, segundo abre o projeto
  onSelect?: (project: Project, localPos: [number, number, number]) => void;
  activeProjectId?: string;
  activeSlotPos: [number, number, number] | null;
};

// raio que precisa caber na largura da tela em pé (globo + anel 1P)
const PORTRAIT_FIT_RADIUS = 4.5;
// em pé, o centro do globo fica nessa altura da tela (0 = topo)
const PORTRAIT_CENTER_Y = 0.3;

function ShiftViewToRight({ amount = 0.38 }: { amount?: number }) {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    const { width, height } = size;
    const extra = width * amount;

    if (width >= height) {
      camera.position.setZ(8);
      camera.setViewOffset(width + extra, height, 0, 0, width, height);
    } else {
      // tela em pé: mesmo esticamento horizontal, mas globo centralizado,
      // mais para cima e afastado o suficiente para caber na largura
      const fullHeight = 2 * height * (1 - PORTRAIT_CENTER_Y);
      const fullWidth = ((width + extra) / height) * fullHeight;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

      camera.position.setZ(
        Math.max(
          8,
          (PORTRAIT_FIT_RADIUS * fullWidth) / (tan * (width / height) * width)
        )
      );
      camera.setViewOffset(
        fullWidth,
        fullHeight,
        (fullWidth - width) / 2,
        fullHeight - height,
        width,
        height
      );
    }
    camera.updateProjectionMatrix();

    return () => {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
  }, [camera, size, amount]);

  return null;
}

export default function GlobeCanvas({ projects, onHover, onLeave, onSelect, activeProjectId, activeSlotPos }: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8] }}
      onPointerMissed={onSelect ? onLeave : undefined}
    >
      <ShiftViewToRight />
      <ambientLight intensity={2} />
      <Globe
        projects={projects}
        onHover={onHover}
        onLeave={onLeave}
        onSelect={onSelect}
        activeProjectId={activeProjectId}
      />
      <RotatingTitle />
      {activeSlotPos && (
        <>
          <mesh renderOrder={9}>
            <sphereGeometry args={[4.3, 32, 32]} />
            <meshBasicMaterial colorWrite={false} />
          </mesh>
          <PlayerRing activeSlotPos={activeSlotPos} />
        </>
      )}
    </Canvas>
  );
}
