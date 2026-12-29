import { useEffect, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  OFFICIAL_LOGO_HEIGHT,
  OFFICIAL_LOGO_WIDTH,
  OFFICIAL_PRIME_GLYPHS,
  OFFICIAL_YES_SHARDS,
  OFFICIAL_YES_WHOLE,
  type LogoPoint,
} from './officialPrimeYesLogoGeometry';

export interface PrimeYesRibbon3DProps {
  /** Normalized scroll assembly progress from 0 (distant exploded shards) to 1 (locked official logo) */
  progress: number;
  /** Mutable progress ref for zero-re-render 60fps scroll updates */
  progressRef?: RefObject<number>;
  /** Optional mutable 0..1 ref driven during the short post-assembly glance pause */
  holdProgressRef?: RefObject<number>;
  /** Accessible fallback alt text (decorative by default) */
  fallbackAlt?: string;
}

const LOGO_CX = OFFICIAL_LOGO_WIDTH * 0.5;
const LOGO_CY = OFFICIAL_LOGO_HEIGHT * 0.515;
const WORLD_SCALE = 0.0033;

function toWorld(px: number, py: number): [number, number] {
  return [(px - LOGO_CX) * WORLD_SCALE, (LOGO_CY - py) * WORLD_SCALE];
}

function buildShapeFromPoints(pts: readonly LogoPoint[]): THREE.Shape {
  const s = new THREE.Shape();
  const [x0, y0] = toWorld(pts[0][0], pts[0][1]);
  s.moveTo(x0, y0);
  for (let i = 1; i < pts.length; i += 1) {
    const [x, y] = toWorld(pts[i][0], pts[i][1]);
    s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function buildPathFromPoints(pts: readonly LogoPoint[]): THREE.Path {
  const path = new THREE.Path();
  const [x0, y0] = toWorld(pts[0][0], pts[0][1]);
  path.moveTo(x0, y0);
  for (let i = 1; i < pts.length; i += 1) {
    const [x, y] = toWorld(pts[i][0], pts[i][1]);
    path.lineTo(x, y);
  }
  path.closePath();
  return path;
}

type PieceGroupTag = 'y' | 'e' | 's';

interface PieceRig {
  group: PieceGroupTag;
  mesh: THREE.Mesh;
  assembledPos: THREE.Vector3;
  baseOffset: THREE.Vector3;
  explodedPos: THREE.Vector3;
  explodedRot: THREE.Euler;
  startAt: number;
  lockAt: number;
  floatPhase: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Crisp magnetic convergence curve: brisk travel from far space into architectural lock-in */
function magneticSnap(edge0: number, edge1: number, x: number): number {
  const u = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  const smooth = u * u * (3 - 2 * u);
  const cubicOut = 1 - Math.pow(1 - u, 3);
  return smooth * 0.65 + cubicOut * 0.35;
}

/**
 * Lazy-loaded Three.js r188 thick architectural 3D renderer built from the exact pixel-traced
 * contours of the official Prime YES logo (`public/assets/prime-yes-logo.png`).
 *
 * - 10 dispersed 3D shards (Y = 3, E = 4, S = 3) converge with bold sculpted depth (0.36).
 * - Two-material extrusion ([satin official front cap, brushed metallic 3D side walls]) makes
 *   the thick 3D depth unmistakably clear while keeping the front colors 100% brand-accurate.
 * - Seamless zero-seam lock-in: the instant Y and S shards seat, they swap invisibly to
 *   unsplit whole-letter 3D meshes (`yWhole` / `sWhole`) so zero joining edges remain visible.
 */
export function PrimeYesRibbon3D({
  progress,
  progressRef: externalProgressRef,
  holdProgressRef,
  fallbackAlt = '',
}: PrimeYesRibbon3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propProgressRef = useRef(progress);
  const [webglReady, setWebglReady] = useState(true);

  propProgressRef.current = progress;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const getSize = () => ({
      w: Math.max(container.clientWidth || container.getBoundingClientRect().width, 280),
      h: Math.max(container.clientHeight || container.getBoundingClientRect().height, 260),
    });

    const initial = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;

    // Telephoto architectural studio lens (fov = 18deg) prevents perspective foreshortening
    // so Y, E, S, and Prime keep exact 1:1 official logo proportions even at a 3/4 3D angle!
    const camera = new THREE.PerspectiveCamera(18, initial.w / initial.h, 0.1, 220);
    let baseCamZ = 13.5;
    let spreadScaleX = 1;
    let spreadScaleY = 1;
    const pieces: PieceRig[] = [];

    const updateSpreadPositions = () => {
      for (const piece of pieces) {
        piece.explodedPos.set(
          piece.assembledPos.x + piece.baseOffset.x * spreadScaleX,
          piece.assembledPos.y + piece.baseOffset.y * spreadScaleY,
          piece.assembledPos.z + piece.baseOffset.z,
        );
      }
    };

    const fitCameraToAspect = (aspect: number) => {
      const targetHalfWidth = aspect < 1.25 ? 3.55 : 3.35;
      const targetHalfHeight = 1.65;
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const vTan = Math.tan(vFovRad / 2);
      const hTan = vTan * Math.max(aspect, 0.62);
      const zForWidth = targetHalfWidth / hTan;
      const zForHeight = targetHalfHeight / vTan;
      baseCamZ = Math.max(10.8, Math.min(28.0, Math.max(zForWidth, zForHeight)));
      // Keep wide desktop wings dramatic while pulling mobile portrait scatter safely inside 360px+ edges
      spreadScaleX =
        aspect < 1.3
          ? Math.max(0.5, Math.min(0.68, aspect * 0.56))
          : Math.min(1.58, Math.max(0.88, aspect / 1.75));
      spreadScaleY = aspect >= 1.6 ? 1.18 : 1.08;
      updateSpreadPositions();
      camera.position.set(0, 0.0, baseCamZ);
      camera.lookAt(0, 0, 0);
    };
    fitCameraToAspect(initial.w / initial.h);

    // Sculptural 3-point studio lighting: crisp frontal fill + strong side/top rim to showcase thick 3D walls
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(2.4, 5.4, 6.8);
    scene.add(keyLight);

    const sideRimLight = new THREE.DirectionalLight(0x6ee788, 1.55);
    sideRimLight.position.set(6.5, 2.2, 2.2);
    scene.add(sideRimLight);

    const backRimLight = new THREE.DirectionalLight(0x34b04a, 1.25);
    backRimLight.position.set(-5.8, 3.0, -2.5);
    scene.add(backRimLight);

    const glintLight = new THREE.DirectionalLight(0xffffff, 1.1);
    glintLight.position.set(-5.5, 2.2, 6.0);
    scene.add(glintLight);

    scene.add(new THREE.HemisphereLight(0xf6fbf7, 0x0b2210, 0.78));

    // Dual-material system: [0] Satin official front face, [1] Brushed metallic thick 3D side walls
    const deepGreenFront = new THREE.MeshPhysicalMaterial({
      color: 0x163d1c,
      metalness: 0.08,
      roughness: 0.48,
      clearcoat: 0.18,
      clearcoatRoughness: 0.34,
    });
    const deepGreenSide = new THREE.MeshPhysicalMaterial({
      color: 0x0d2b13,
      metalness: 0.38,
      roughness: 0.24,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
    });
    const deepGreenMats: [THREE.Material, THREE.Material] = [deepGreenFront, deepGreenSide];

    const midGreenFront = new THREE.MeshPhysicalMaterial({
      color: 0x0e6131,
      metalness: 0.08,
      roughness: 0.44,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
    });
    const midGreenSide = new THREE.MeshPhysicalMaterial({
      color: 0x0a4924,
      metalness: 0.36,
      roughness: 0.24,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
    });
    const midGreenMats: [THREE.Material, THREE.Material] = [midGreenFront, midGreenSide];

    const brightGreenFront = new THREE.MeshPhysicalMaterial({
      color: 0x2ea643,
      metalness: 0.06,
      roughness: 0.38,
      clearcoat: 0.24,
      clearcoatRoughness: 0.26,
    });
    const brightGreenSide = new THREE.MeshPhysicalMaterial({
      color: 0x1e8332,
      metalness: 0.34,
      roughness: 0.22,
      clearcoat: 0.76,
      clearcoatRoughness: 0.16,
    });
    const brightGreenMats: [THREE.Material, THREE.Material] = [brightGreenFront, brightGreenSide];

    const primeFront = new THREE.MeshPhysicalMaterial({
      color: 0x1e1b1c,
      metalness: 0.06,
      roughness: 0.5,
      clearcoat: 0.12,
      clearcoatRoughness: 0.38,
      transparent: true,
      opacity: prefersReducedMotion ? 1 : 0,
    });
    const primeSide = new THREE.MeshPhysicalMaterial({
      color: 0x111011,
      metalness: 0.34,
      roughness: 0.26,
      clearcoat: 0.6,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: prefersReducedMotion ? 1 : 0,
    });
    const primeMats: [THREE.Material, THREE.Material] = [primeFront, primeSide];

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Bold, unmistakable architectural 3D slab depth (0.36) with crisp precision chamfer bevels
    const yesExtrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.008,
      bevelSegments: 4,
      curveSegments: 1,
    };

    const primeExtrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.0008,
      bevelSegments: 2,
      curveSegments: 1,
    };

    const buildCenteredMesh = (
      pts: readonly LogoPoint[],
      materials: [THREE.Material, THREE.Material],
      zOffset: number,
    ) => {
      const shape = buildShapeFromPoints(pts);
      const geo = new THREE.ExtrudeGeometry(shape, yesExtrudeOpts);
      geo.computeBoundingBox();
      const box = geo.boundingBox;
      const centroid = new THREE.Vector3();
      if (box) {
        box.getCenter(centroid);
      }
      geo.translate(-centroid.x, -centroid.y, -centroid.z);
      const mesh = new THREE.Mesh(geo, materials);
      const assembledPos = new THREE.Vector3(centroid.x, centroid.y, zOffset);
      mesh.position.copy(assembledPos);
      return { mesh, assembledPos };
    };

    const createPiece = (
      group: PieceGroupTag,
      pts: readonly LogoPoint[],
      materials: [THREE.Material, THREE.Material],
      zOffset: number,
      explodedOffset: [number, number, number],
      explodedRot: [number, number, number],
      startAt: number,
      lockAt: number,
      floatPhase: number,
    ): PieceRig => {
      const { mesh, assembledPos } = buildCenteredMesh(pts, materials, zOffset);
      const baseOffset = new THREE.Vector3(explodedOffset[0], explodedOffset[1], explodedOffset[2]);
      const explodedPos = new THREE.Vector3(
        assembledPos.x + baseOffset.x * spreadScaleX,
        assembledPos.y + baseOffset.y * spreadScaleY,
        assembledPos.z + baseOffset.z,
      );
      mesh.position.copy(explodedPos);
      rootGroup.add(mesh);

      return {
        group,
        mesh,
        assembledPos,
        baseOffset,
        explodedPos,
        explodedRot: new THREE.Euler(explodedRot[0], explodedRot[1], explodedRot[2]),
        startAt,
        lockAt,
        floatPhase,
      };
    };

    // 10 widely dispersed interlocking YES shards (scaled further across wide viewports via spreadScaleX/Y)
    pieces.push(
      // Y — 3 exact shards (open V-notch)
      createPiece(
        'y',
        OFFICIAL_YES_SHARDS.yLeft,
        deepGreenMats,
        0.002,
        [-3.25, 1.48, 2.05],
        [-0.86, -1.24, 0.76],
        0.0,
        0.54,
        0.0,
      ),
      createPiece(
        'y',
        OFFICIAL_YES_SHARDS.yRight,
        deepGreenMats,
        0.0,
        [-1.35, 1.72, -1.95],
        [0.82, 1.14, -0.68],
        0.05,
        0.6,
        0.7,
      ),
      createPiece(
        'y',
        OFFICIAL_YES_SHARDS.yStem,
        deepGreenMats,
        -0.002,
        [-2.95, -1.36, 1.62],
        [0.94, -0.98, -0.62],
        0.09,
        0.64,
        1.4,
      ),

      // E — 4 exact ribbon & bar shards
      createPiece(
        'e',
        OFFICIAL_YES_SHARDS.eTop,
        deepGreenMats,
        0.0,
        [0.32, 1.78, -1.72],
        [0.94, 0.74, -0.7],
        0.11,
        0.68,
        2.1,
      ),
      createPiece(
        'e',
        OFFICIAL_YES_SHARDS.eMid,
        deepGreenMats,
        0.0,
        [0.78, -1.28, -2.25],
        [-0.88, 1.08, 0.56],
        0.15,
        0.72,
        2.8,
      ),
      createPiece(
        'e',
        OFFICIAL_YES_SHARDS.eFold,
        midGreenMats,
        0.0,
        [-0.95, -1.06, 1.82],
        [0.84, -0.88, -0.76],
        0.19,
        0.77,
        3.5,
      ),
      createPiece(
        'e',
        OFFICIAL_YES_SHARDS.eSpine,
        brightGreenMats,
        0.004,
        [-0.48, 1.38, 2.38],
        [-0.68, 1.36, -0.86],
        0.24,
        0.82,
        4.2,
      ),

      // S — 3 exact curved shards
      createPiece(
        's',
        OFFICIAL_YES_SHARDS.sTop,
        deepGreenMats,
        0.002,
        [2.35, 1.48, -1.35],
        [0.86, 1.2, 0.66],
        0.16,
        0.76,
        4.9,
      ),
      createPiece(
        's',
        OFFICIAL_YES_SHARDS.sMid,
        deepGreenMats,
        0.0,
        [2.65, 0.14, 1.82],
        [-0.78, 1.34, -0.72],
        0.22,
        0.83,
        5.6,
      ),
      createPiece(
        's',
        OFFICIAL_YES_SHARDS.sBot,
        deepGreenMats,
        -0.002,
        [2.15, -0.92, 1.35],
        [0.78, -1.16, -0.56],
        0.27,
        0.87,
        6.3,
      ),
    );

    // Seamless unsplit master 3D meshes for Y and S — swapped in the instant their shards lock
    // so ZERO internal cut seams or bevel lines appear once joined!
    const { mesh: yWholeMesh } = buildCenteredMesh(OFFICIAL_YES_WHOLE.yWhole, deepGreenMats, 0);
    yWholeMesh.visible = false;
    rootGroup.add(yWholeMesh);

    const { mesh: sWholeMesh } = buildCenteredMesh(OFFICIAL_YES_WHOLE.sWhole, deepGreenMats, 0);
    sWholeMesh.visible = false;
    rootGroup.add(sWholeMesh);

    // Official `Prime` wordmark glyphs seated flush with the front face of `YES`
    const primeGroup = new THREE.Group();
    primeGroup.visible = prefersReducedMotion;
    rootGroup.add(primeGroup);

    // YES front face sits at +depth/2 = +0.18; Prime depth is 0.18 so z = 0..+0.18 sits flush with YES front
    for (const glyph of OFFICIAL_PRIME_GLYPHS) {
      const shape = buildShapeFromPoints(glyph.outer);
      for (const holePts of glyph.holes) {
        shape.holes.push(buildPathFromPoints(holePts));
      }
      const geo = new THREE.ExtrudeGeometry(shape, primeExtrudeOpts);
      const mesh = new THREE.Mesh(geo, primeMats);
      primeGroup.add(mesh);
    }

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      pointerTarget.x = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      pointerTarget.y = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));
    };
    const onViewportLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onViewportLeave, { passive: true });

    const getCurrentProgress = () =>
      prefersReducedMotion
        ? 1
        : externalProgressRef
          ? externalProgressRef.current
          : propProgressRef.current;

    const getHoldProgress = () => (prefersReducedMotion ? 0 : (holdProgressRef?.current ?? 0));

    let smoothedProgress = getCurrentProgress();
    let smoothedHold = getHoldProgress();
    let isVisible = true;

    const timer = new THREE.Timer();
    timer.connect(document);

    const renderFrame = (elapsed: number, dt: number) => {
      const incoming = getCurrentProgress();
      const incomingHold = getHoldProgress();
      const safeDt = Math.min(dt, 0.05);
      const alpha = prefersReducedMotion ? 1 : 1 - Math.exp(-24 * safeDt);
      const pointerAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-8 * safeDt);
      smoothedProgress += (incoming - smoothedProgress) * alpha;
      smoothedHold += (incomingHold - smoothedHold) * alpha;
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * pointerAlpha;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * pointerAlpha;

      const lockFactor = smoothstep(0.82, 0.96, smoothedProgress);

      // Swap Y and S shards cleanly to seamless solid unsplit meshes the instant they seat
      const yLocked = smoothedProgress >= 0.66;
      const sLocked = smoothedProgress >= 0.89;
      yWholeMesh.visible = yLocked;
      sWholeMesh.visible = sLocked;

      for (const piece of pieces) {
        if ((piece.group === 'y' && yLocked) || (piece.group === 's' && sLocked)) {
          piece.mesh.visible = false;
          continue;
        }
        piece.mesh.visible = true;

        const t = magneticSnap(piece.startAt, piece.lockAt, smoothedProgress);
        const inv = 1 - t;

        const floatY = prefersReducedMotion
          ? 0
          : Math.sin(elapsed * 1.45 + piece.floatPhase) * 0.1 * inv;
        const floatZ = prefersReducedMotion
          ? 0
          : Math.cos(elapsed * 1.15 + piece.floatPhase) * 0.07 * inv;

        piece.mesh.position.set(
          THREE.MathUtils.lerp(piece.explodedPos.x, piece.assembledPos.x, t),
          THREE.MathUtils.lerp(piece.explodedPos.y, piece.assembledPos.y, t) + floatY,
          THREE.MathUtils.lerp(piece.explodedPos.z, piece.assembledPos.z, t) + floatZ,
        );

        piece.mesh.rotation.set(
          piece.explodedRot.x * inv,
          piece.explodedRot.y * inv,
          piece.explodedRot.z * inv,
        );
      }

      // Smoothly settle official `Prime` wordmark above `Y` right as YES locks
      const primeT = smoothstep(0.74, 0.95, smoothedProgress);
      primeFront.opacity = primeT;
      primeSide.opacity = primeT;
      primeGroup.visible = primeT > 0.01;
      primeGroup.position.set(
        0,
        THREE.MathUtils.lerp(0.16, 0, primeT),
        THREE.MathUtils.lerp(-0.22, 0, primeT),
      );

      // Refined architectural 3/4 showcase angle (-7deg yaw, +4deg pitch) paired with 18deg telephoto lens:
      // thick 3D side walls remain crystal clear with zero left-to-right perspective size mismatch.
      const restYaw = THREE.MathUtils.lerp(-0.12, -0.05, smoothedHold);
      const restPitch = THREE.MathUtils.lerp(0.068, 0.048, smoothedHold);
      const baseYaw = THREE.MathUtils.lerp(-0.46, restYaw, smoothstep(0.0, 0.88, smoothedProgress));
      const basePitch = THREE.MathUtils.lerp(0.18, restPitch, smoothstep(0.0, 0.88, smoothedProgress));
      const idleDrift = prefersReducedMotion
        ? 0
        : Math.sin(elapsed * 0.85) * 0.035 * (1 - lockFactor * 0.65);

      rootGroup.rotation.set(
        basePitch - pointerCurrent.y * (0.14 - lockFactor * 0.04),
        baseYaw + idleDrift + pointerCurrent.x * (0.22 - lockFactor * 0.06),
        0,
      );

      // Pull camera back proportionally for 18deg telephoto lens while shards are dispersed
      const dollyExtra = THREE.MathUtils.lerp(10.2, 0.0, smoothstep(0.0, 0.88, smoothedProgress));
      camera.position.z = baseCamZ + dollyExtra;

      const scaleVal = THREE.MathUtils.lerp(0.96, 1.0, lockFactor);
      rootGroup.scale.setScalar(scaleVal);

      // Studio glint sweeps across the locked 3D bevels during the glance pause
      const glintSweep = Math.max(smoothstep(0.76, 1.0, smoothedProgress) * 0.45, smoothedHold);
      const glintX = THREE.MathUtils.lerp(-5.8, 5.8, glintSweep);
      glintLight.position.set(glintX, 2.2, 6.0);

      renderer.render(scene, camera);
    };

    const animate = () => {
      if (document.hidden || !isVisible) return;
      timer.update();
      renderFrame(timer.getElapsed(), timer.getDelta());
    };

    renderFrame(0, 1);
    if (!prefersReducedMotion) {
      renderer.setAnimationLoop(animate);
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting);
        isVisible = nextVisible;
        if (nextVisible) {
          timer.update();
          renderFrame(timer.getElapsed(), 0.016);
        }
      },
      { rootMargin: '160px 0px' },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden && isVisible) {
        timer.update();
        renderFrame(timer.getElapsed(), 0.016);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const resizeObserver = new ResizeObserver(() => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fitCameraToAspect(camera.aspect);
      renderer.setSize(w, h, false);
      renderFrame(timer.getElapsed(), 0.016);
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      renderer.setAnimationLoop(null);
      timer.dispose();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onViewportLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });

      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [externalProgressRef, holdProgressRef]);

  if (!webglReady) {
    return (
      <div className="flex h-full w-full items-center justify-center px-6">
        <img
          src="/assets/prime-yes-logo.png"
          alt={fallbackAlt}
          width={1672}
          height={796}
          decoding="async"
          className="w-[min(86%,420px)] object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full min-h-[280px] w-full cursor-default select-none"
      aria-hidden="true"
    />
  );
}
