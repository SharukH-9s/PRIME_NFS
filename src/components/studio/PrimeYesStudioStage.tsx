import { useImperativeHandle, useRef, type Ref } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface PrimeYesStudioStageHandle {
  applyProgress: (p: number) => void;
}

export interface PrimeYesStudioStageProps {
  ref?: Ref<PrimeYesStudioStageHandle>;
  activeBeat: 0 | 1 | 2 | 3;
  reticleLabel: string;
  langKey: string;
  isMobile?: boolean;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (p: number, start: number, end: number): number =>
  clamp01((p - start) / (end - start));
const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Deterministic crisp geometric QR matrix modules (inside the 21x21 interior) */
const QR_DATA_MODULES: ReadonlyArray<readonly [number, number]> = [
  [8, 1], [10, 1], [12, 1],
  [9, 2], [11, 2],
  [8, 3], [11, 3], [12, 3],
  [9, 4], [10, 4],
  [8, 5], [12, 5],
  [1, 8], [3, 8], [5, 8], [8, 8], [12, 8], [15, 8], [17, 8], [19, 8],
  [2, 9], [4, 9], [7, 9], [14, 9], [16, 9], [18, 9],
  [1, 10], [5, 10], [7, 10], [13, 10], [15, 10], [19, 10],
  [3, 11], [4, 11], [6, 11], [14, 11], [17, 11], [18, 11],
  [1, 12], [2, 12], [5, 12], [8, 12], [12, 12], [15, 12], [16, 12], [19, 12],
  [8, 14], [10, 14], [11, 14], [13, 14], [15, 14], [18, 14],
  [9, 15], [12, 15], [14, 15], [16, 15], [19, 15],
  [8, 16], [11, 16], [13, 16], [17, 16], [18, 16],
  [10, 17], [12, 17], [15, 17], [19, 17],
  [8, 18], [9, 18], [11, 18], [14, 18], [16, 18], [18, 18],
  [10, 19], [12, 19], [13, 19], [15, 19], [17, 19], [19, 19],
];

/**
 * Full-Viewport Borderless Light Studio Stage (Option A — 2.5D Photorealistic WebP Cutouts).
 * Exposes imperative `applyProgress(p)` so GSAP ScrollTrigger drives all 6 props, grounded
 * shadows, 3D CSS token flip, QR payment ripples, and SVG orbital arcs at 60/120fps with
 * ZERO React re-renders per scroll frame.
 */
export function PrimeYesStudioStage({
  ref,
  activeBeat,
  reticleLabel,
  langKey,
  isMobile = false,
}: PrimeYesStudioStageProps) {
  const prefersReducedMotion = useReducedMotion();

  const outerStageRef = useRef<HTMLDivElement>(null);
  const opticalFrameRef = useRef<HTMLDivElement>(null);
  const floorAxisRef = useRef<SVGSVGElement>(null);

  const folioRef = useRef<HTMLDivElement>(null);
  const folioShadowRef = useRef<HTMLDivElement>(null);
  const stampGlowRef = useRef<SVGCircleElement>(null);
  const stampRipple1Ref = useRef<SVGCircleElement>(null);
  const stampRipple2Ref = useRef<SVGCircleElement>(null);
  const stampBurstRef = useRef<SVGGElement>(null);
  const stampImprintRef = useRef<SVGGElement>(null);
  const headerLogoRef = useRef<SVGGElement>(null);
  const headerHaloRef = useRef<SVGRectElement>(null);
  const headerRuleRef = useRef<SVGLineElement>(null);

  const stampRef = useRef<HTMLDivElement>(null);
  const stampShadowRef = useRef<HTMLDivElement>(null);

  const tokenWrapRef = useRef<HTMLDivElement>(null);
  const tokenFlipRef = useRef<HTMLDivElement>(null);
  const tokenFrontRef = useRef<HTMLDivElement>(null);
  const tokenBackRef = useRef<HTMLDivElement>(null);
  const tokenShadowRef = useRef<HTMLDivElement>(null);
  const dropBarShadowRef = useRef<HTMLDivElement>(null);
  const dropImpactRingRef = useRef<HTMLDivElement>(null);
  const trailSvgRef = useRef<SVGSVGElement>(null);
  const trailGradRef = useRef<SVGLinearGradientElement>(null);
  const rampTraceLineRef = useRef<SVGLineElement>(null);
  const trailWakeRef = useRef<SVGPathElement>(null);
  const trailCoreRef = useRef<SVGPathElement>(null);
  const trailEdgeRef = useRef<SVGPathElement>(null);
  const slopeShadowRef = useRef<SVGEllipseElement>(null);

  const qrRef = useRef<HTMLDivElement>(null);
  const qrShadowRef = useRef<HTMLDivElement>(null);
  const qrRipple1Ref = useRef<SVGCircleElement>(null);
  const qrRipple2Ref = useRef<SVGCircleElement>(null);

  const yesRef = useRef<HTMLDivElement>(null);
  const yesShadowRef = useRef<HTMLDivElement>(null);
  const orbitWrapRef = useRef<SVGSVGElement>(null);
  const orbitArc1Ref = useRef<SVGEllipseElement>(null);
  const orbitArc2Ref = useRef<SVGEllipseElement>(null);
  const orbitNode0Ref = useRef<SVGGElement>(null);
  const orbitNode1Ref = useRef<SVGGElement>(null);
  const orbitNode2Ref = useRef<SVGGElement>(null);
  const orbitNode3Ref = useRef<SVGGElement>(null);

  const reticleWrapRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    applyProgress(rawP: number) {
      const p = clamp01(rawP);

      // Subtle -21deg architectural studio floor axis breathing across beats
      if (floorAxisRef.current) {
        const axisOp = p < 0.92 ? 0.55 - p * 0.12 : lerp(0.44, 0.25, seg(p, 0.92, 1.0));
        floorAxisRef.current.style.opacity = axisOp.toFixed(3);
      }

      // ================================================================
      // 1) BEAT 01: LINEN TRADE LICENSE FOLIO (0.00 -> 0.39, extended hold for lit-up logo glance)
      // ================================================================
      const fIntro = easeOut(seg(p, 0.0, 0.08));
      const fFocus = easeInOut(seg(p, 0.08, 0.22));
      const fExit = easeInOut(seg(p, 0.31, 0.39));
      // Subtle paper compression recoil right when stamp presses at 0.11..0.18
      const pressImpulse = Math.sin(seg(p, 0.11, 0.18) * Math.PI);

      const fX = lerp(38, 0, fIntro) + lerp(0, -290, fExit);
      const fY = lerp(22, -4, fIntro) + pressImpulse * 4 + lerp(0, 18, fExit);
      const fScale =
        lerp(0.84, 0.98, fIntro) +
        lerp(0, 0.05, fFocus) -
        pressImpulse * 0.022 -
        fExit * 0.14;
      const fRot = lerp(-3.5, -1.2, fIntro) + lerp(0, 1.2, fFocus) - fExit * 7;
      const fOp = 1 - fExit;

      if (folioRef.current) {
        folioRef.current.style.transform = `translate3d(${fX.toFixed(1)}px, ${fY.toFixed(1)}px, 0) scale(${fScale.toFixed(4)}) rotate(${fRot.toFixed(2)}deg)`;
        folioRef.current.style.opacity = fOp.toFixed(3);
      }
      if (folioShadowRef.current) {
        const shOp = (0.28 + pressImpulse * 0.1) * fOp;
        const shScaleX = (0.94 + fFocus * 0.08 + pressImpulse * 0.04) * (1 - fExit * 0.2);
        folioShadowRef.current.style.transform = `translate3d(${(fX + 8).toFixed(1)}px, 0, 0) scaleX(${shScaleX.toFixed(3)})`;
        folioShadowRef.current.style.opacity = shOp.toFixed(3);
      }

      // ================================================================
      // 2) BEAT 01: EMBOSSING STAMP PRESS & LIFT (0.00 -> 0.25)
      // ================================================================
      const sPoise = easeOut(seg(p, 0.0, 0.07));
      const sAim = easeInOut(seg(p, 0.07, 0.11));
      const sPress = easeOut(seg(p, 0.11, 0.15));
      const sLift = easeInOut(seg(p, 0.16, 0.24));

      const sX =
        lerp(136, 96, sPoise) +
        lerp(0, -34, sAim) +
        lerp(0, -6, sPress) +
        lerp(0, 145, sLift);
      const sY =
        lerp(-168, -116, sPoise) +
        lerp(0, 62, sAim) +
        lerp(0, 70, sPress) +
        lerp(0, -210, sLift);
      const sRot =
        lerp(15, 7, sPoise) +
        lerp(0, -8, sAim) +
        lerp(0, -1, sPress) +
        lerp(0, 19, sLift);
      const sScale = lerp(0.88, 0.98, sPoise) + sPress * 0.04 - sLift * 0.12;
      const sOp = lerp(0.75, 1, sPoise) * (1 - seg(p, 0.20, 0.26));

      if (stampRef.current) {
        stampRef.current.style.transform = `translate3d(${sX.toFixed(1)}px, ${sY.toFixed(1)}px, 0) scale(${sScale.toFixed(4)}) rotate(${sRot.toFixed(2)}deg)`;
        stampRef.current.style.opacity = sOp.toFixed(3);
      }
      if (stampShadowRef.current) {
        const stShOp = (0.08 + sAim * 0.1 + sPress * 0.26) * (1 - sLift);
        const stShScale = 1.25 - sPress * 0.42 + sLift * 0.3;
        stampShadowRef.current.style.transform = `translate3d(${(sX - 8).toFixed(1)}px, 0, 0) scale(${stShScale.toFixed(3)})`;
        stampShadowRef.current.style.opacity = stShOp.toFixed(3);
      }

      // Stamp Impact Ripples, Radial Emboss Burst, Seal Imprint & Upper Prime YES Logo Light-Up
      const glowFlash = Math.sin(seg(p, 0.13, 0.20) * Math.PI);
      if (stampGlowRef.current) {
        stampGlowRef.current.style.opacity = (glowFlash * 0.28).toFixed(3);
      }

      const stRip1 = seg(p, 0.135, 0.225);
      const stRip2 = seg(p, 0.155, 0.245);
      if (stampRipple1Ref.current) {
        const r1 = lerp(20, 74, easeOut(stRip1));
        const o1 = stRip1 > 0 && stRip1 < 1 ? Math.sin(stRip1 * Math.PI) * 0.88 : 0;
        stampRipple1Ref.current.setAttribute('r', r1.toFixed(1));
        stampRipple1Ref.current.style.opacity = o1.toFixed(3);
      }
      if (stampRipple2Ref.current) {
        const r2 = lerp(14, 92, easeOut(stRip2));
        const o2 = stRip2 > 0 && stRip2 < 1 ? Math.sin(stRip2 * Math.PI) * 0.56 : 0;
        stampRipple2Ref.current.setAttribute('r', r2.toFixed(1));
        stampRipple2Ref.current.style.opacity = o2.toFixed(3);
      }

      const burstT = seg(p, 0.135, 0.205);
      if (stampBurstRef.current) {
        const bScale = lerp(0.65, 1.38, easeOut(burstT));
        const bOp = burstT > 0 && burstT < 1 ? Math.sin(burstT * Math.PI) * 0.92 : 0;
        stampBurstRef.current.style.transform = `scale(${bScale.toFixed(3)})`;
        stampBurstRef.current.style.opacity = bOp.toFixed(3);
      }

      const imprintIn = easeOut(seg(p, 0.14, 0.185));
      if (stampImprintRef.current) {
        stampImprintRef.current.style.opacity = (imprintIn * 0.92).toFixed(3);
      }

      // Upper Prime YES logo ignites when seal lands (p = 0.145 -> 0.22) and stays vividly lit while notebook holds
      const logoIgnite = easeOut(seg(p, 0.145, 0.215));
      const logoFlare = Math.sin(seg(p, 0.145, 0.245) * Math.PI);
      if (headerLogoRef.current) {
        const logoOp = lerp(0.32, 1, logoIgnite);
        const logoScale = 1 + logoFlare * 0.085 + logoIgnite * 0.02;
        const grayAmt = lerp(0.85, 0, logoIgnite);
        const glowPx = logoIgnite * 3.5 + logoFlare * 7.5;
        const glowAlpha = logoIgnite * 0.34 + logoFlare * 0.42;
        headerLogoRef.current.style.opacity = logoOp.toFixed(3);
        headerLogoRef.current.style.transform = `scale(${logoScale.toFixed(3)})`;
        headerLogoRef.current.style.filter =
          logoIgnite > 0.01
            ? `grayscale(${grayAmt.toFixed(2)}) drop-shadow(0 0 ${glowPx.toFixed(1)}px rgba(52,176,74,${glowAlpha.toFixed(2)}))`
            : 'grayscale(0.85)';
      }
      if (headerHaloRef.current) {
        const haloOp = logoIgnite * 0.58 + logoFlare * 0.36;
        headerHaloRef.current.style.opacity = haloOp.toFixed(3);
      }
      if (headerRuleRef.current) {
        const ruleDraw = easeOut(seg(p, 0.15, 0.235));
        headerRuleRef.current.style.strokeDashoffset = (1 - ruleDraw).toFixed(4);
        headerRuleRef.current.style.opacity = (ruleDraw > 0.01 ? 0.95 : 0).toFixed(2);
      }

      // ================================================================
      // 3) BEAT 02: QR STANDEE & CHEQUE BOOK + PAYMENT RIPPLES (0.32 -> 0.60)
      // ================================================================
      const qIn = easeOut(seg(p, 0.32, 0.40));
      const qTapRecoil = Math.sin(seg(p, 0.42, 0.49) * Math.PI);
      const qOut = easeInOut(seg(p, 0.52, 0.60));

      const qX = lerp(260, 18, qIn) + lerp(0, -290, qOut);
      const qY = lerp(24, 4, qIn) + qTapRecoil * 3 + lerp(0, 32, qOut);
      const qScale = lerp(0.88, 1.02, qIn) - qTapRecoil * 0.02 - qOut * 0.14;
      const qOp = qIn * (1 - qOut);

      if (qrRef.current) {
        qrRef.current.style.transform = `translate3d(${qX.toFixed(1)}px, ${qY.toFixed(1)}px, 0) scale(${qScale.toFixed(4)})`;
        qrRef.current.style.opacity = qOp.toFixed(3);
      }
      if (qrShadowRef.current) {
        qrShadowRef.current.style.transform = `translate3d(${(qX - 10).toFixed(1)}px, 0, 0) scaleX(${(0.95 + qIn * 0.08).toFixed(3)})`;
        qrShadowRef.current.style.opacity = (0.3 * qOp).toFixed(3);
      }

      // Two expanding emerald SVG payment ripples centered on QR faceplate upon Taka token tap
      const rip1 = seg(p, 0.42, 0.52);
      const rip2 = seg(p, 0.45, 0.55);
      if (qrRipple1Ref.current) {
        const r1 = lerp(22, 118, easeOut(rip1));
        const o1 = rip1 > 0 && rip1 < 1 ? Math.sin(rip1 * Math.PI) * 0.85 : 0;
        qrRipple1Ref.current.setAttribute('r', r1.toFixed(1));
        qrRipple1Ref.current.style.opacity = o1.toFixed(3);
      }
      if (qrRipple2Ref.current) {
        const r2 = lerp(18, 134, easeOut(rip2));
        const o2 = rip2 > 0 && rip2 < 1 ? Math.sin(rip2 * Math.PI) * 0.62 : 0;
        qrRipple2Ref.current.setAttribute('r', r2.toFixed(1));
        qrRipple2Ref.current.style.opacity = o2.toFixed(3);
      }

      // ================================================================
      // 4) RECURRING THREAD PROP: DUAL-SIDED 3D SEAL <-> TAKA TOKEN
      // ================================================================
      const tReveal = easeOut(seg(p, 0.165, 0.22));
      const tFlip = easeInOut(seg(p, 0.29, 0.39));
      const tTap = easeInOut(seg(p, 0.39, 0.46));
      const tPoise = easeInOut(seg(p, 0.46, 0.53));
      const tLaunch = easeInOut(seg(p, 0.53, 0.67));
      const slideT = seg(p, 0.78, 1.0);

      // Gentle airborne arc during 180-deg flip (readable, unhurried)
      const flipArcLift = Math.sin(tFlip * Math.PI) * -72;
      const tapPulse = Math.sin(seg(p, 0.42, 0.48) * Math.PI);

      // Exact SVG xMidYMid slice projection for the -21deg diagonal axis line:
      // SVG line: (260, 860) -> (1420, 414) in 1440x900 viewBox
      const stageWidth = outerStageRef.current?.clientWidth || window.innerWidth || 1440;
      const stageHeight = outerStageRef.current?.clientHeight || window.innerHeight || 900;
      // On portrait phones, drive scale from width (only clamping for ultra-short viewports < 380px)
      // so mobile browser URL-bar height changes never jump the props' size or position.
      const mobileScale = isMobile
        ? Math.min(
            0.84,
            Math.max(
              0.54,
              stageHeight < 380
                ? Math.min((stageWidth - 12) / 560, (stageHeight - 56) / 390)
                : (stageWidth - 12) / 560,
            ),
          )
        : 1;

      if (opticalFrameRef.current) {
        // Tailwind v4's -translate-x-1/2 -translate-y-1/2 uses CSS `translate`, so keep `transform`
        // empty on desktop to avoid double-translating the stage frame by -100%/-100%.
        opticalFrameRef.current.style.transform = isMobile
          ? `translate3d(-50%, -50%, 0) scale(${mobileScale.toFixed(4)})`
          : '';
      }

      const anchorX = isMobile ? stageWidth * 0.5 : stageWidth * 0.66;
      const anchorY = isMobile
        ? opticalFrameRef.current?.offsetTop || Math.min(228, Math.max(176, stageHeight * 0.38))
        : stageHeight * 0.5;

      const svgScale = Math.max(stageWidth / 1440, stageHeight / 900);
      const svgOffX = (stageWidth - 1440 * svgScale) / 2;
      const svgOffY = (stageHeight - 900 * svgScale) / 2;
      const svgToTokenX = (sx: number) => (svgOffX + sx * svgScale - anchorX) / mobileScale;
      const svgToTokenY = (sy: number) => (svgOffY + sy * svgScale - anchorY) / mobileScale;

      const LINE_SLOPE = 446 / 1160; // (860 - 414) / (1420 - 260) ≈ tan(21.03°)
      const lineSy = (sx: number) => 860 - LINE_SLOPE * (sx - 260);
      // Normal unit vector perpendicular above the -21deg slope
      const NX = -0.3589;
      const NY = -0.9334;

      const tokenBaseH = isMobile ? 118 : tokenWrapRef.current?.offsetHeight || 120;
      const landedScale = 0.54;
      const coinR = tokenBaseH * 0.465 * landedScale;
      const barTargetY = (stageHeight - 3 - anchorY) / mobileScale - coinR;

      // Marked Perch Spot (settled mark on upper-right orbital ring above "S")
      const markedX = 184;
      const markedY = -104;
      const markedScale = 0.56;

      // Visible SVG horizontal bounds so mobile portrait keeps the entire coin slide cleanly on-screen
      const visMinSx = -svgOffX / svgScale;
      const visMaxSx = (stageWidth - svgOffX) / svgScale;
      // Entry point sitting flush on the -21deg diagonal line directly below "S"
      const rampStartSx = isMobile ? Math.min(1190, visMaxSx - 68) : 1190;
      const rampStartX = svgToTokenX(rampStartSx) + NX * coinR;
      const rampStartY = svgToTokenY(lineSy(rampStartSx)) + NY * coinR;

      // Exact bottom intersection where the -21deg line meets the 3px bottom bar (clamped safely on-screen)
      const barSyInSvg = (stageHeight - 3 - svgOffY) / svgScale;
      const rawEndSx = 260 + (860 - barSyInSvg) / LINE_SLOPE;
      const rampEndSx = isMobile
        ? Math.max(visMinSx + 68, Math.min(760, rawEndSx))
        : Math.max(240, Math.min(760, rawEndSx));
      const rampEndX = svgToTokenX(rampEndSx);

      const tokenToSvgX = (tx: number) => (anchorX + tx * mobileScale - svgOffX) / svgScale;
      const tokenToSvgY = (ty: number) => (anchorY + ty * mobileScale - svgOffY) / svgScale;

      // Reusable deterministic trajectory sampler for both the coin and its trailing wake
      const sampleSlidePose = (sampleP: number) => {
        const sSlide = seg(sampleP, 0.78, 1.0);
        const sRotOff = easeInOut(seg(sSlide, 0.0, 0.14));
        const sRoll = seg(sSlide, 0.14, 1.0);

        if (sSlide <= 0.14) {
          return {
            x: lerp(markedX, rampStartX, sRotOff),
            y: lerp(markedY, rampStartY, sRotOff),
            scale: lerp(markedScale, landedScale, sRotOff),
            rotX: Math.sin(sRotOff * Math.PI) * 10,
            rotY: 180,
            rotZ: lerp(0, -21, sRotOff),
            curSx: lerp(tokenToSvgX(markedX), rampStartSx, sRotOff),
            bounceLift: 0,
            barStrikeStrength: 0,
            barBlend: 0,
          };
        }

        const s =
          sRoll < 0.84
            ? easeInOut(sRoll / 0.84) * 0.96
            : 0.96 + easeOut((sRoll - 0.84) / 0.16) * 0.04;
        const curSx = lerp(rampStartSx, rampEndSx, s);
        const curSy = lineSy(curSx);

        const rampBaseX = svgToTokenX(curSx) + NX * coinR;
        const rampBaseY = svgToTokenY(curSy) + NY * coinR;
        const barBlend = easeInOut(seg(sRoll, 0.78, 0.94));

        let bounceLift = 0;
        let barStrike = 0;
        if (sRoll < 0.36) {
          const u = sRoll / 0.36;
          bounceLift = 38 * 4 * u * (1 - u);
        } else if (sRoll < 0.64) {
          const u = (sRoll - 0.36) / 0.28;
          bounceLift = 19 * 4 * u * (1 - u);
        } else if (sRoll < 0.84) {
          const u = (sRoll - 0.64) / 0.20;
          bounceLift = 7 * 4 * u * (1 - u);
        } else {
          const u = (sRoll - 0.84) / 0.16;
          bounceLift = 3.5 * 4 * u * (1 - u);
          barStrike = 1 - u;
        }

        const damp = 1 - easeOut(sRoll);
        return {
          x: lerp(rampBaseX, rampEndX, barBlend) + NX * bounceLift * (1 - barBlend),
          y: lerp(rampBaseY, barTargetY, barBlend) + NY * bounceLift,
          scale: landedScale,
          rotX: Math.sin(sRoll * Math.PI * 3) * 10 * damp,
          rotY: 180 + Math.sin(sRoll * Math.PI * 2.5) * 14 * damp,
          rotZ: lerp(-21, -360, easeInOut(sRoll)) + Math.sin(sRoll * Math.PI * 5) * 5 * damp,
          curSx,
          bounceLift,
          barStrikeStrength: barStrike,
          barBlend,
        };
      };

      let tX = 56;
      let tY = 82;
      let tScale = lerp(0.68, 0.94, tReveal);
      let tRotX = 0;
      let tRotY = 0;
      let tRotZ = 0;
      const tOp = tReveal;
      let barStrikeStrength = 0;
      let activePose: ReturnType<typeof sampleSlidePose> | null = null;

      if (p >= 0.29 && p < 0.39) {
        // Lift off folio and flip smoothly 180deg from Seal -> Taka
        tX = lerp(56, -74, tFlip);
        tY = lerp(82, -48, tFlip) + flipArcLift;
        tScale = lerp(0.94, 1.06, Math.sin(tFlip * Math.PI) * 0.55 + tFlip * 0.4);
        tRotY = lerp(0, 180, tFlip);
        tRotZ = Math.sin(tFlip * Math.PI) * 8;
      } else if (p >= 0.39 && p < 0.46) {
        // Calmly arc down to tap the QR faceplate
        tX = lerp(-74, -42, tTap);
        tY = lerp(-48, -16, tTap);
        tScale = lerp(1.06, 0.94, tTap) - tapPulse * 0.035;
        tRotY = 180;
        tRotZ = lerp(0, -6, tapPulse);
      } else if (p >= 0.46 && p < 0.53) {
        // Poise calmly beside QR standee
        tX = lerp(-42, -116, tPoise);
        tY = lerp(-16, 36, tPoise);
        tScale = lerp(0.94, 0.98, tPoise);
        tRotY = 180;
        tRotZ = lerp(-4, -10, tPoise);
      } else if (p >= 0.53 && p < 0.67) {
        // Glide along -21deg diagonal up to the marked position above "S"
        tX = lerp(-116, markedX, tLaunch);
        tY = lerp(36, markedY, tLaunch) - Math.sin(tLaunch * Math.PI) * 24;
        tScale = lerp(0.98, markedScale, tLaunch);
        tRotY = 180;
        tRotZ = lerp(-10, 0, tLaunch) + Math.sin(tLaunch * Math.PI) * 10;
      } else if (p >= 0.67 && p < 0.78) {
        // Hold cleanly at marked position before rotating onto the -21deg slope
        tX = markedX;
        tY = markedY;
        tScale = markedScale;
        tRotY = 180;
        tRotZ = 0;
      } else if (p >= 0.78) {
        activePose = sampleSlidePose(p);
        tX = activePose.x;
        tY = activePose.y;
        tScale = activePose.scale;
        tRotX = activePose.rotX;
        tRotY = activePose.rotY;
        tRotZ = activePose.rotZ;
        barStrikeStrength = activePose.barStrikeStrength;
      }

      // Clean architectural motion trail + dynamic -21deg slope shadow during coin slide
      if (trailSvgRef.current) {
        const trailVis = seg(p, 0.79, 0.825) * (1 - seg(p, 0.978, 1.0));
        trailSvgRef.current.style.opacity = trailVis.toFixed(3);

        if (trailVis > 0.01 && activePose) {
          // Taper trail tail cleanly to zero as coin decelerates to rest at p = 1.00
          const trailWindow = 0.078 * (1 - easeInOut(seg(p, 0.945, 1.0)));
          const pHead = p;
          const pMid1 = Math.max(0.78, p - trailWindow * 0.35);
          const pMid2 = Math.max(0.78, p - trailWindow * 0.7);
          const pTail = Math.max(0.78, p - trailWindow);

          const s0 = sampleSlidePose(pHead);
          const s1 = sampleSlidePose(pMid1);
          const s2 = sampleSlidePose(pMid2);
          const s3 = sampleSlidePose(pTail);

          const q0x = tokenToSvgX(s0.x);
          const q0y = tokenToSvgY(s0.y);
          const q1x = tokenToSvgX(s1.x);
          const q1y = tokenToSvgY(s1.y);
          const q2x = tokenToSvgX(s2.x);
          const q2y = tokenToSvgY(s2.y);
          const q3x = tokenToSvgX(s3.x);
          const q3y = tokenToSvgY(s3.y);

          const pathD = `M ${q3x.toFixed(1)} ${q3y.toFixed(1)} C ${q2x.toFixed(1)} ${q2y.toFixed(1)}, ${q1x.toFixed(1)} ${q1y.toFixed(1)}, ${q0x.toFixed(1)} ${q0y.toFixed(1)}`;
          const edgeD = `M ${(q3x + NX * 9).toFixed(1)} ${(q3y + NY * 9).toFixed(1)} C ${(q2x + NX * 9).toFixed(1)} ${(q2y + NY * 9).toFixed(1)}, ${(q1x + NX * 9).toFixed(1)} ${(q1y + NY * 9).toFixed(1)}, ${(q0x + NX * 9).toFixed(1)} ${(q0y + NY * 9).toFixed(1)}`;

          trailWakeRef.current?.setAttribute('d', pathD);
          trailCoreRef.current?.setAttribute('d', pathD);
          trailEdgeRef.current?.setAttribute('d', edgeD);

          if (trailGradRef.current) {
            trailGradRef.current.setAttribute('x1', q3x.toFixed(1));
            trailGradRef.current.setAttribute('y1', q3y.toFixed(1));
            trailGradRef.current.setAttribute('x2', q0x.toFixed(1));
            trailGradRef.current.setAttribute('y2', q0y.toFixed(1));
          }

          if (rampTraceLineRef.current) {
            const traceStartSx = Math.min(rampStartSx, activePose.curSx + 260);
            const traceEndSx = activePose.curSx;
            rampTraceLineRef.current.setAttribute('x1', traceStartSx.toFixed(1));
            rampTraceLineRef.current.setAttribute('y1', lineSy(traceStartSx).toFixed(1));
            rampTraceLineRef.current.setAttribute('x2', traceEndSx.toFixed(1));
            rampTraceLineRef.current.setAttribute('y2', lineSy(traceEndSx).toFixed(1));
            rampTraceLineRef.current.style.opacity = ((1 - activePose.barBlend) * 0.72).toFixed(3);
          }

          if (slopeShadowRef.current) {
            const shX = activePose.curSx;
            const shY = lineSy(shX);
            const liftNorm = clamp01(activePose.bounceLift / 42);
            const shOp = (1 - activePose.barBlend) * seg(slideT, 0.12, 0.20) * lerp(0.38, 0.12, liftNorm);
            const shRx = lerp(22, 34, liftNorm);
            const shRy = lerp(4.5, 6.5, liftNorm);
            slopeShadowRef.current.setAttribute('cx', shX.toFixed(1));
            slopeShadowRef.current.setAttribute('cy', shY.toFixed(1));
            slopeShadowRef.current.setAttribute('rx', shRx.toFixed(1));
            slopeShadowRef.current.setAttribute('ry', shRy.toFixed(1));
            slopeShadowRef.current.setAttribute('transform', `rotate(-21 ${shX.toFixed(1)} ${shY.toFixed(1)})`);
            slopeShadowRef.current.style.opacity = shOp.toFixed(3);
          }
        }
      }

      if (tokenWrapRef.current) {
        tokenWrapRef.current.style.transform = `translate3d(${tX.toFixed(1)}px, ${tY.toFixed(1)}px, 0) scale(${tScale.toFixed(4)})`;
        tokenWrapRef.current.style.opacity = tOp.toFixed(3);
      }
      if (tokenFlipRef.current) {
        tokenFlipRef.current.style.transform = `rotateX(${tRotX.toFixed(1)}deg) rotateY(${tRotY.toFixed(1)}deg) rotateZ(${tRotZ.toFixed(1)}deg)`;
      }
      // Deterministic 90-degree face swap prevents Safari/Chrome preserve-3d opacity flattening from ever showing mirrored ৳
      const showBackFace = tRotY > 90 && tRotY < 270;
      if (tokenFrontRef.current) {
        tokenFrontRef.current.style.visibility = showBackFace ? 'hidden' : 'visible';
      }
      if (tokenBackRef.current) {
        tokenBackRef.current.style.visibility = showBackFace ? 'visible' : 'hidden';
      }
      if (tokenShadowRef.current) {
        // Grounded studio floor shadow fades cleanly once coin leaves Beat 02 studio floor
        const heightNorm = clamp01((120 - tY) / 260);
        const dropFade = 1 - seg(p, 0.72, 0.78);
        const shOp = tOp * dropFade * lerp(0.32, 0.1, heightNorm);
        const shScale = lerp(0.95, 1.35, heightNorm) * tScale;
        tokenShadowRef.current.style.transform = `translate3d(${tX.toFixed(1)}px, 0, 0) scale(${shScale.toFixed(3)})`;
        tokenShadowRef.current.style.opacity = shOp.toFixed(3);
      }

      // Coin landing shadow & emerald clink ripple directly on the 3px bottom bar where the line ends
      const screenTX = tX * mobileScale;
      if (dropBarShadowRef.current) {
        const nearBar = seg(p, 0.955, 0.985);
        const heightAboveBar = Math.max(0, barTargetY - tY);
        const distNorm = clamp01(heightAboveBar / 140);
        const shadowOp = nearBar * lerp(0.55, 0.06, distNorm);
        const shadowScaleX = lerp(0.95, 1.6, distNorm) * mobileScale;
        dropBarShadowRef.current.style.transform = `translate3d(calc(-50% + ${screenTX.toFixed(1)}px), 0, 0) scaleX(${shadowScaleX.toFixed(3)})`;
        dropBarShadowRef.current.style.opacity = shadowOp.toFixed(3);
      }

      if (dropImpactRingRef.current) {
        const ringT = seg(p, 0.970, 0.996);
        const ringScaleX = lerp(0.45, 2.2, easeOut(ringT)) * mobileScale;
        const ringScaleY = lerp(0.45, 1.25, easeOut(ringT)) * mobileScale;
        const ringOp =
          ringT > 0 && ringT < 1
            ? Math.sin(ringT * Math.PI) * Math.max(0.45, barStrikeStrength) * 0.85
            : 0;
        dropImpactRingRef.current.style.transform = `translate3d(calc(-50% + ${screenTX.toFixed(1)}px), 50%, 0) scale(${ringScaleX.toFixed(3)}, ${ringScaleY.toFixed(3)})`;
        dropImpactRingRef.current.style.opacity = ringOp.toFixed(3);
      }

      // ================================================================
      // 5) BEAT 03 & 04: SCULPTED YES RIBBON + CONCENTRIC ORBITAL ARCS
      // ================================================================
      const yIn = easeOut(seg(p, 0.52, 0.65));
      const ySettle = easeInOut(seg(p, 0.84, 1.0));

      const yX = lerp(-148, 0, yIn);
      const yY = lerp(58, -6, yIn) + lerp(0, -10, ySettle);
      const yScale = lerp(0.68, 1.03, yIn) - lerp(0, 0.05, ySettle);
      const yOp = yIn;

      if (yesRef.current) {
        yesRef.current.style.transform = `translate3d(${yX.toFixed(1)}px, ${yY.toFixed(1)}px, 0) scale(${yScale.toFixed(4)})`;
        yesRef.current.style.opacity = yOp.toFixed(3);
      }
      if (yesShadowRef.current) {
        yesShadowRef.current.style.transform = `translate3d(${yX.toFixed(1)}px, 0, 0) scaleX(${(0.85 + yIn * 0.18).toFixed(3)})`;
        yesShadowRef.current.style.opacity = (0.28 * yOp).toFixed(3);
      }

      // Concentric SVG supplier & mentorship orbital arcs draw cleanly (strokeDashoffset: 1 -> 0)
      const arcDraw1 = easeOut(seg(p, 0.55, 0.68));
      const arcDraw2 = easeOut(seg(p, 0.58, 0.71));
      const orbitFade = lerp(1, 0.7, ySettle);

      if (orbitWrapRef.current) {
        orbitWrapRef.current.style.opacity = (seg(p, 0.53, 0.57) * orbitFade).toFixed(3);
      }
      if (orbitArc1Ref.current) {
        orbitArc1Ref.current.style.strokeDashoffset = (1 - arcDraw1).toFixed(4);
      }
      if (orbitArc2Ref.current) {
        orbitArc2Ref.current.style.strokeDashoffset = (1 - arcDraw2).toFixed(4);
      }

      const nodes = [orbitNode0Ref, orbitNode1Ref, orbitNode2Ref, orbitNode3Ref];
      nodes.forEach((nodeRef, idx) => {
        if (!nodeRef.current) return;
        const nt = easeOut(seg(p, 0.59 + idx * 0.02, 0.67 + idx * 0.02));
        nodeRef.current.style.opacity = nt.toFixed(3);
      });

      // Gently tuck technical reticle out during serene Beat 04 Resolution
      if (reticleWrapRef.current) {
        const rOp = 1 - seg(p, 0.83, 0.89);
        reticleWrapRef.current.style.opacity = rOp.toFixed(3);
      }
    },
  }), [isMobile]);

  return (
    <div
      ref={outerStageRef}
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Architectural -21deg Studio Floor Horizon Axis & Soft Spotlight */}
      <svg
        ref={floorAxisRef}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-50"
      >
        <defs>
          <linearGradient id="yes-studio-axis" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1A4621" stopOpacity="0" />
            <stop offset="42%" stopColor="#106B37" stopOpacity="0.22" />
            <stop offset="76%" stopColor="#34B04A" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#34B04A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="260" y1="860" x2="1420" y2="414" stroke="url(#yes-studio-axis)" strokeWidth="1.5" />
        <line
          x1="420"
          y1="880"
          x2="1440"
          y2="488"
          stroke="#CCEBD2"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
      </svg>

      {/* Clean Vector Coin Slide Motion Trail + Dynamic -21deg Floor Shadow */}
      <svg
        ref={trailSvgRef}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      >
        <defs>
          <linearGradient
            id="yes-coin-trail-grad"
            ref={trailGradRef}
            gradientUnits="userSpaceOnUse"
            x1="1200"
            y1="400"
            x2="1000"
            y2="500"
          >
            <stop offset="0%" stopColor="#34B04A" stopOpacity="0" />
            <stop offset="45%" stopColor="#34B04A" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#106B37" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* Illuminated trace segment sweeping along the -21deg slope behind the coin */}
        <line
          ref={rampTraceLineRef}
          x1="1190"
          y1="502"
          x2="1190"
          y2="502"
          stroke="#34B04A"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0"
        />

        {/* Grounded oval contact shadow tracking the coin's bounce height above the slope */}
        <ellipse
          ref={slopeShadowRef}
          cx="1190"
          cy="502"
          rx="22"
          ry="4.5"
          fill="#1A4621"
          opacity="0"
        />

        {/* Wide soft translucent emerald motion wake tracing the coin's parabolic arcs */}
        <path
          ref={trailWakeRef}
          d="M 0 0"
          stroke="url(#yes-coin-trail-grad)"
          strokeWidth="14"
          strokeLinecap="round"
          opacity="0.32"
        />

        {/* Razor-sharp precision core trail along exact bounce path */}
        <path
          ref={trailCoreRef}
          d="M 0 0"
          stroke="url(#yes-coin-trail-grad)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Fine upper architectural hairline offset echo */}
        <path
          ref={trailEdgeRef}
          d="M 0 0"
          stroke="url(#yes-coin-trail-grad)"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>

      {/* Optical Studio Stage Frame (Right-Centered 66% x 50% on Desktop; Stable svh-Anchored Studio on Mobile) */}
      <div
        ref={opticalFrameRef}
        className={
          isMobile
            ? 'absolute top-[clamp(176px,28svh,228px)] left-[50%] h-[500px] w-[580px] origin-center will-change-transform'
            : 'absolute top-[50%] left-[66%] h-[min(78vh,620px)] w-[min(56vw,780px)] -translate-x-1/2 -translate-y-1/2'
        }
      >
        {/* === GROUNDED FLOOR SHADOW ELLIPSES === */}
        <div
          ref={folioShadowRef}
          className="absolute bottom-[10%] left-1/2 h-9 w-[280px] -translate-x-1/2 rounded-full opacity-25 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(26,70,33,0.34) 0%, rgba(26,70,33,0.08) 55%, rgba(26,70,33,0) 75%)',
          }}
        />
        <div
          ref={stampShadowRef}
          className="absolute bottom-[19%] left-1/2 h-8 w-[140px] -translate-x-1/2 rounded-full opacity-0 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(14,43,20,0.42) 0%, rgba(26,70,33,0.12) 55%, rgba(26,70,33,0) 75%)',
          }}
        />
        <div
          ref={qrShadowRef}
          className="absolute bottom-[11%] left-1/2 h-10 w-[390px] -translate-x-1/2 rounded-full opacity-0 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(26,70,33,0.36) 0%, rgba(26,70,33,0.1) 58%, rgba(26,70,33,0) 78%)',
          }}
        />
        <div
          ref={tokenShadowRef}
          className="absolute bottom-[13%] left-1/2 h-7 w-[112px] -translate-x-1/2 rounded-full opacity-0 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(16,107,55,0.38) 0%, rgba(26,70,33,0.1) 55%, rgba(26,70,33,0) 76%)',
          }}
        />
        <div
          ref={yesShadowRef}
          className="absolute bottom-[20%] left-1/2 h-11 w-[430px] -translate-x-1/2 rounded-full opacity-0 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(26,70,33,0.32) 0%, rgba(26,70,33,0.08) 58%, rgba(26,70,33,0) 78%)',
          }}
        />

        {/* === BEAT 03: CONCENTRIC SUPPLIER & MENTORSHIP ORBITAL ARCS (BEHIND YES SCULPTURE) === */}
        <svg
          ref={orbitWrapRef}
          viewBox="0 0 680 440"
          fill="none"
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 ${
            isMobile ? 'w-[560px]' : 'w-[clamp(360px,46vw,640px)]'
          }`}
        >
          <g transform="rotate(-14 340 220)">
            <ellipse
              ref={orbitArc1Ref}
              cx="340"
              cy="220"
              rx="258"
              ry="128"
              stroke="#34B04A"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              opacity="0.72"
            />
            <ellipse
              ref={orbitArc2Ref}
              cx="340"
              cy="220"
              rx="302"
              ry="164"
              stroke="#106B37"
              strokeWidth="1.25"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              opacity="0.42"
            />
            {/* 4 Emerald Ecosystem Nodes */}
            <g ref={orbitNode0Ref} opacity="0">
              <circle cx="88" cy="196" r="10" fill="#EBF7ED" stroke="#34B04A" strokeWidth="2" />
              <circle cx="88" cy="196" r="4" fill="#1A4621" />
            </g>
            <g ref={orbitNode1Ref} opacity="0">
              <circle cx="592" cy="244" r="10" fill="#EBF7ED" stroke="#34B04A" strokeWidth="2" />
              <circle cx="592" cy="244" r="4" fill="#34B04A" />
            </g>
            <g ref={orbitNode2Ref} opacity="0">
              <circle cx="235" cy="70" r="8.5" fill="#FFFFFF" stroke="#106B37" strokeWidth="2" />
              <circle cx="235" cy="70" r="3.5" fill="#34B04A" />
            </g>
            <g ref={orbitNode3Ref} opacity="0">
              <circle cx="456" cy="368" r="8.5" fill="#FFFFFF" stroke="#106B37" strokeWidth="2" />
              <circle cx="456" cy="368" r="3.5" fill="#1A4621" />
            </g>
          </g>
        </svg>

        {/* === BEAT 01: LINEN TRADE LICENSE FOLIO + CRISP VECTOR CERTIFICATE OVERLAY === */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            ref={folioRef}
            className={`relative aspect-[545/760] will-change-transform ${
              isMobile ? 'w-[280px]' : 'w-[clamp(225px,22vw,310px)]'
            }`}
          >
            <img
              src="/assets/studio/prop-license-folio.webp"
              alt=""
              width={545}
              height={760}
              decoding="async"
              className="block h-full w-full object-contain"
            />
            {/* Crisp Vector Document Layout Bars Seated Inside Blind-Embossed Frame */}
            <svg
              viewBox="0 0 220 310"
              fill="none"
              className="absolute top-[11%] left-[21%] h-[78%] w-[68%] overflow-visible"
            >
              {/* Official Prime YES Header Mark (Quiet before stamp -> Lights up vividly when seal is placed) */}
              <rect
                ref={headerHaloRef}
                x="8"
                y="4"
                width="92"
                height="32"
                rx="8"
                fill="#EBF7ED"
                stroke="#34B04A"
                strokeOpacity="0.45"
                strokeWidth="1"
                opacity="0"
              />
              <g
                ref={headerLogoRef}
                opacity="0.32"
                style={{ transformOrigin: '54px 20px', filter: 'grayscale(0.85)' }}
              >
                <image
                  href="/assets/prime-yes-logo.png"
                  x="15"
                  y="6"
                  width="78"
                  height="28"
                  preserveAspectRatio="xMinYMid meet"
                />
              </g>
              <line x1="14" y1="40" x2="206" y2="40" stroke="#CCEBD2" strokeWidth="1.5" />
              <line
                ref={headerRuleRef}
                x1="14"
                y1="40"
                x2="206"
                y2="40"
                stroke="#34B04A"
                strokeWidth="2.2"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />

              {/* Clean Architectural Certificate Lines (Zero Garbled Text) */}
              <rect x="14" y="54" width="128" height="7" rx="3.5" fill="#1A4621" opacity="0.22" />
              <rect x="14" y="72" width="184" height="5" rx="2.5" fill="#106B37" opacity="0.16" />
              <rect x="14" y="86" width="166" height="5" rx="2.5" fill="#106B37" opacity="0.16" />
              <rect x="14" y="100" width="142" height="5" rx="2.5" fill="#106B37" opacity="0.14" />

              <rect x="14" y="128" width="102" height="6" rx="3" fill="#1A4621" opacity="0.2" />
              <rect x="14" y="144" width="176" height="5" rx="2.5" fill="#106B37" opacity="0.14" />
              <rect x="14" y="158" width="154" height="5" rx="2.5" fill="#106B37" opacity="0.14" />
              <rect x="14" y="172" width="118" height="5" rx="2.5" fill="#106B37" opacity="0.12" />

              {/* Lower Signature Rule + Circular Emboss Target Ring */}
              <line x1="14" y1="264" x2="94" y2="264" stroke="#1A4621" strokeOpacity="0.28" strokeWidth="1.25" />
              <rect x="14" y="272" width="54" height="4" rx="2" fill="#106B37" opacity="0.18" />

              <circle
                cx="154"
                cy="240"
                r="34"
                stroke="#34B04A"
                strokeOpacity="0.38"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <circle
                cx="154"
                cy="240"
                r="26"
                stroke="#1A4621"
                strokeOpacity="0.14"
                strokeWidth="1"
              />

              {/* Impact Flash Inside Target Ring */}
              <circle
                ref={stampGlowRef}
                cx="154"
                cy="240"
                r="36"
                fill="#34B04A"
                opacity="0"
              />

              {/* Inked Verification Stamp Imprint Left Behind As Stamp Lifts */}
              <g ref={stampImprintRef} opacity="0">
                <circle
                  cx="154"
                  cy="240"
                  r="27"
                  fill="#EBF7ED"
                  fillOpacity="0.65"
                  stroke="#106B37"
                  strokeWidth="2"
                />
                <circle
                  cx="154"
                  cy="240"
                  r="21"
                  stroke="#34B04A"
                  strokeWidth="1.25"
                />
                <path
                  d="M145 240.5L151.5 247L164 233.5"
                  stroke="#1A4621"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Concentric Stamp-Impact Shockwave Ripples */}
              <circle
                ref={stampRipple1Ref}
                cx="154"
                cy="240"
                r="20"
                stroke="#34B04A"
                strokeWidth="2.5"
                opacity="0"
              />
              <circle
                ref={stampRipple2Ref}
                cx="154"
                cy="240"
                r="14"
                stroke="#106B37"
                strokeWidth="1.6"
                opacity="0"
              />

              {/* 8-Tick Radial Dry-Emboss Impact Burst */}
              <g
                ref={stampBurstRef}
                opacity="0"
                style={{ transformOrigin: '154px 240px' }}
              >
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <line
                    key={deg}
                    x1="154"
                    y1="201"
                    x2="154"
                    y2="191"
                    stroke="#34B04A"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    transform={`rotate(${deg} 154 240)`}
                  />
                ))}
              </g>
            </svg>
          </div>
        </div>

        {/* === BEAT 02: QR STANDEE & CHEQUE BOOK + RAZOR-SHARP VECTOR QR FACEPLATE === */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            ref={qrRef}
            className={`relative aspect-[740/652] opacity-0 will-change-transform ${
              isMobile ? 'w-[400px]' : 'w-[clamp(290px,31vw,445px)]'
            }`}
          >
            <img
              src="/assets/studio/prop-qr-standee.webp"
              alt=""
              width={740}
              height={652}
              decoding="async"
              className="block h-full w-full object-contain"
            />

            {/* Razor-Sharp Vector QR Matrix + Prime YES Header Aligned to Exact Blank Faceplate */}
            <svg
              viewBox="0 0 180 288"
              fill="none"
              className="absolute top-[9.66%] left-[12.97%] h-[71.63%] w-[39.32%]"
            >
              {/* Header Bar Inside White Faceplate Using Official Prime YES Logo */}
              <rect x="18" y="15" width="144" height="28" rx="6" fill="#EBF7ED" />
              <image
                href="/assets/prime-yes-logo.png"
                x="50"
                y="17"
                width="80"
                height="24"
                preserveAspectRatio="xMidYMid meet"
              />
              <rect x="52" y="48" width="76" height="3" rx="1.5" fill="#34B04A" />

              {/* Crisp 21x21 Geometric QR Code Matrix */}
              <g transform="translate(27, 64) scale(6)">
                {/* Top-Left Finder Pattern */}
                <rect x="0" y="0" width="7" height="7" rx="0.8" fill="#1A4621" />
                <rect x="1" y="1" width="5" height="5" rx="0.4" fill="#FFFFFF" />
                <rect x="2" y="2" width="3" height="3" rx="0.3" fill="#1A4621" />

                {/* Top-Right Finder Pattern */}
                <rect x="14" y="0" width="7" height="7" rx="0.8" fill="#1A4621" />
                <rect x="15" y="1" width="5" height="5" rx="0.4" fill="#FFFFFF" />
                <rect x="16" y="2" width="3" height="3" rx="0.3" fill="#1A4621" />

                {/* Bottom-Left Finder Pattern */}
                <rect x="0" y="14" width="7" height="7" rx="0.8" fill="#1A4621" />
                <rect x="1" y="15" width="5" height="5" rx="0.4" fill="#FFFFFF" />
                <rect x="2" y="16" width="3" height="3" rx="0.3" fill="#1A4621" />

                {/* Deterministic Data Modules */}
                {QR_DATA_MODULES.map(([mx, my]) => (
                  <rect
                    key={`${mx}-${my}`}
                    x={mx}
                    y={my}
                    width="0.95"
                    height="0.95"
                    rx="0.18"
                    fill="#1A4621"
                  />
                ))}

                {/* Center Brand Emerald Emblem */}
                <rect x="8.2" y="8.2" width="4.6" height="4.6" rx="1" fill="#FFFFFF" />
                <rect x="8.8" y="8.8" width="3.4" height="3.4" rx="0.7" fill="#34B04A" />
              </g>

              {/* Verified Payment Rail Pills */}
              <rect x="18" y="210" width="42" height="18" rx="9" fill="#1A4621" />
              <text
                x="39"
                y="222.5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="Outfit, sans-serif"
              >
                QR
              </text>
              <rect x="66" y="210" width="48" height="18" rx="9" fill="#EBF7ED" stroke="#CCEBD2" strokeWidth="1" />
              <text
                x="90"
                y="222.5"
                textAnchor="middle"
                fill="#1A4621"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="Outfit, sans-serif"
              >
                bKash
              </text>
              <rect x="120" y="210" width="42" height="18" rx="9" fill="#EBF7ED" stroke="#CCEBD2" strokeWidth="1" />
              <text
                x="141"
                y="222.5"
                textAnchor="middle"
                fill="#1A4621"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="Outfit, sans-serif"
              >
                Nagad
              </text>

              <line x1="32" y1="246" x2="148" y2="246" stroke="#CCEBD2" strokeWidth="1.2" />
              <rect x="52" y="256" width="76" height="6" rx="3" fill="#106B37" opacity="0.24" />
            </svg>

            {/* Two Expanding Concentric SVG Payment Ripples Fired by Taka Token Tap */}
            <svg
              viewBox="0 0 320 320"
              fill="none"
              className="pointer-events-none absolute top-[12%] left-[-4%] h-[74%] w-[74%] overflow-visible"
            >
              <circle
                ref={qrRipple1Ref}
                cx="160"
                cy="160"
                r="22"
                stroke="#34B04A"
                strokeWidth="3"
                opacity="0"
              />
              <circle
                ref={qrRipple2Ref}
                cx="160"
                cy="160"
                r="18"
                stroke="#106B37"
                strokeWidth="2"
                opacity="0"
              />
            </svg>
          </div>
        </div>

        {/* === BEAT 03 & 04: MONUMENTAL SCULPTED PRIME YES RIBBON EMBLEM === */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            ref={yesRef}
            className={`relative aspect-[840/311] opacity-0 will-change-transform ${
              isMobile ? 'w-[420px]' : 'w-[clamp(290px,33vw,470px)]'
            }`}
          >
            <img
              src="/assets/studio/prop-yes-sculpture.webp"
              alt=""
              width={840}
              height={311}
              decoding="async"
              className="block h-full w-full object-contain"
            />
          </div>
        </div>

        {/* === RECURRING THREAD PROP: DUAL-SIDED 3D CSS SEAL <-> TAKA TOKEN === */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            ref={tokenWrapRef}
            style={{ perspective: '1000px' }}
            className={`relative opacity-0 will-change-transform ${
              isMobile ? 'h-[118px] w-[118px]' : 'h-[clamp(96px,9.5vw,132px)] w-[clamp(96px,9.5vw,132px)]'
            }`}
          >
            <div ref={tokenFlipRef} className="yes-token-3d h-full w-full">
              {/* Front Face: Official Emerald Verification Seal */}
              <div ref={tokenFrontRef} className="yes-token-face">
                <img
                  src="/assets/studio/prop-seal-token.webp"
                  alt=""
                  width={560}
                  height={560}
                  decoding="async"
                  className="block h-full w-full object-contain"
                />
              </div>
              {/* Back Face: Matching Bangladeshi Taka (৳) Minted Coin */}
              <div ref={tokenBackRef} className="yes-token-face yes-token-back">
                <img
                  src="/assets/studio/prop-taka-token.webp"
                  alt=""
                  width={560}
                  height={560}
                  decoding="async"
                  className="block h-full w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* === BEAT 01: EMBOSSING STAMP (TOP LAYER FOR PRESS-DOWN OVER FOLIO) === */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            ref={stampRef}
            className={`relative aspect-[447/640] will-change-transform ${
              isMobile ? 'w-[168px]' : 'w-[clamp(132px,13vw,186px)]'
            }`}
          >
            <img
              src="/assets/studio/prop-emboss-stamp.webp"
              alt=""
              width={447}
              height={640}
              decoding="async"
              className="block h-full w-full object-contain"
            />
          </div>
        </div>

        {/* === GOLFMASTER-STYLE FLOATING TECHNICAL RETICLE CALLOUT (Desktop Inside Frame) === */}
        {!isMobile && (
          <div
            ref={reticleWrapRef}
            className="absolute right-[6%] bottom-[8%] z-20 flex max-w-[92%] items-center will-change-[opacity]"
          >
            <svg
              viewBox="0 0 44 24"
              fill="none"
              className="h-6 w-11 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" fill="#FFFFFF" stroke="#106B37" strokeOpacity="0.45" strokeWidth="1.25" />
              <circle cx="12" cy="12" r="4.25" fill="#34B04A" />
              <line x1="22" y1="12" x2="44" y2="12" stroke="#106B37" strokeOpacity="0.55" strokeWidth="1.25" />
            </svg>

            {prefersReducedMotion ? (
              <span className="inline-flex min-w-fit items-center rounded-full border border-[#CCEBD2] bg-white px-4 py-1.5 text-sm font-bold text-[#1A4621] shadow-[0_10px_24px_-10px_rgba(26,70,33,0.22)]">
                {reticleLabel}
              </span>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`${langKey}-${activeBeat}`}
                  initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
                  exit={{ opacity: 0, clipPath: 'inset(0 0 0 100%)' }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex min-w-fit items-center rounded-full border border-[#CCEBD2] bg-white px-4 py-1.5 text-sm font-bold text-[#1A4621] shadow-[0_10px_24px_-10px_rgba(26,70,33,0.22)]"
                >
                  {reticleLabel}
                </motion.span>
              </AnimatePresence>
            )}
          </div>
        )}
      </div>

      {/* Mobile Centered Technical Reticle Callout (Unscaled crisp pill pinned near bottom) */}
      {isMobile && (
        <div
          ref={reticleWrapRef}
          className="absolute inset-x-0 bottom-5 z-20 flex justify-center px-4 will-change-[opacity]"
        >
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#CCEBD2] bg-white/95 px-3.5 py-1.5 shadow-[0_10px_24px_-10px_rgba(26,70,33,0.22)]">
            <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
              <circle cx="8" cy="8" r="6" stroke="#106B37" strokeOpacity="0.45" strokeWidth="1.25" />
              <circle cx="8" cy="8" r="2.75" fill="#34B04A" />
            </svg>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={`${langKey}-${activeBeat}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="truncate text-xs font-bold text-[#1A4621] sm:text-sm"
              >
                {reticleLabel}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Bottom-Bar Coin Landing Contact Shadow & Emerald Strike Ripple */}
      <div
        ref={dropBarShadowRef}
        className={`pointer-events-none absolute bottom-[3px] z-10 h-1.5 w-14 rounded-full opacity-0 will-change-[transform,opacity] ${
          isMobile ? 'left-[50%]' : 'left-[66%]'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(14,43,20,0.65) 0%, rgba(26,70,33,0.18) 55%, rgba(26,70,33,0) 80%)',
        }}
      />
      <div
        ref={dropImpactRingRef}
        className={`pointer-events-none absolute bottom-[3px] z-20 h-6 w-16 rounded-full border-2 border-[#34B04A] opacity-0 will-change-[transform,opacity] ${
          isMobile ? 'left-[50%]' : 'left-[66%]'
        }`}
      />
    </div>
  );
}
