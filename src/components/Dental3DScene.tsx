import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  RotateCcw,
  Scan,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ALL_TEETH,
  getArchLabel,
  getLocalizedServices,
  getLocalizedToothMap,
  getSideLabel,
  Lang,
  ToothInfo,
} from '../data/dentalData';
import { getUiText } from '../data/translations';
import { buildProceduralJaw, JawViewMode, ToothRig } from '../three/proceduralJaw';

interface Dental3DSceneProps {
  lang: Lang;
  selectedFdi: string | null;
  onSelectTooth: (fdi: string | null) => void;
  onBookTooth: (fdi: string, recommendedServiceId?: string) => void;
  externalModeTrigger?: { fdi: string; mode: JawViewMode; dissect: number } | null;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _colorCyan = new THREE.Color('#00E5FF');
const _colorBlue = new THREE.Color('#0066FF');
const _colorBlack = new THREE.Color('#000000');
const _colorEnamel = new THREE.Color('#F2F6FA');
const _colorXray = new THREE.Color('#38BDF8');

const DEFAULT_CAMERA_POS = new THREE.Vector3(0.0, 0.35, 5.2);
const DEFAULT_TARGET_POS = new THREE.Vector3(0.0, 0.0, 0.2);

export const Dental3DScene: React.FC<Dental3DSceneProps> = ({
  lang,
  selectedFdi,
  onSelectTooth,
  onBookTooth,
  externalModeTrigger,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<JawViewMode>('enamel');
  const [dissectPercent, setDissectPercent] = useState<number>(0);
  const [hoveredFdi, setHoveredFdi] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [jawAnglePreset, setJawAnglePreset] = useState<'front' | 'upper' | 'lower'>('front');

  // Mutable refs for WebGL loop without re-initializing scene
  const selectedFdiRef = useRef<string | null>(selectedFdi);
  const hoveredFdiRef = useRef<string | null>(null);
  const viewModeRef = useRef<JawViewMode>(viewMode);
  const dissectRef = useRef<number>(dissectPercent / 100);
  const onSelectToothRef = useRef(onSelectTooth);
  const cameraGoalRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    targetPos: THREE.Vector3;
  }>({
    active: false,
    camPos: DEFAULT_CAMERA_POS.clone(),
    targetPos: DEFAULT_TARGET_POS.clone(),
  });

  useEffect(() => {
    selectedFdiRef.current = selectedFdi;
  }, [selectedFdi]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    dissectRef.current = dissectPercent / 100;
  }, [dissectPercent]);

  useEffect(() => {
    onSelectToothRef.current = onSelectTooth;
  }, [onSelectTooth]);

  // Handle external trigger (e.g. from symptom checker "Показать этот зуб в 3D-атласе")
  useEffect(() => {
    if (!externalModeTrigger) return;
    setViewMode(externalModeTrigger.mode);
    setDissectPercent(externalModeTrigger.dissect);
  }, [externalModeTrigger]);

  // Trigger smooth camera focus whenever selectedFdi changes
  const toothRigMapRef = useRef<Record<string, ToothRig>>({});

  useEffect(() => {
    if (!selectedFdi) return;
    const rig = toothRigMapRef.current[selectedFdi];
    if (!rig) return;

    // Position camera along tooth's outward normal, slightly angled for 3D depth
    const worldPos = rig.basePosition.clone();
    const outDir = rig.outwardNormal.clone();
    const sideOffset = new THREE.Vector3(-outDir.z, 0, outDir.x).multiplyScalar(0.32);
    const verticalOffset = rig.info.arch === 'upper' ? -0.18 : 0.22;

    const camTarget = worldPos
      .clone()
      .addScaledVector(outDir, 0.35)
      .add(new THREE.Vector3(0, rig.info.arch === 'upper' ? -0.05 : 0.05, 0));

    const camPos = worldPos
      .clone()
      .addScaledVector(outDir, 2.05)
      .add(sideOffset)
      .add(new THREE.Vector3(0, verticalOffset, 0));

    cameraGoalRef.current = {
      active: true,
      camPos,
      targetPos: camTarget,
    };
  }, [selectedFdi]);

  const handleModeChange = (nextMode: JawViewMode) => {
    setViewMode(nextMode);
    if (nextMode === 'anatomy' && dissectPercent < 40) {
      setDissectPercent(82);
    } else if (nextMode === 'enamel' && dissectPercent === 82) {
      setDissectPercent(0);
    }
  };

  const handleResetView = () => {
    onSelectTooth(null);
    setJawAnglePreset('front');
    setDissectPercent(0);
    setViewMode('enamel');
    cameraGoalRef.current = {
      active: true,
      camPos: DEFAULT_CAMERA_POS.clone(),
      targetPos: DEFAULT_TARGET_POS.clone(),
    };
  };

  const handlePresetAngle = (preset: 'front' | 'upper' | 'lower') => {
    setJawAnglePreset(preset);
    onSelectTooth(null);
    if (preset === 'front') {
      cameraGoalRef.current = {
        active: true,
        camPos: new THREE.Vector3(0, 0.35, 5.2),
        targetPos: new THREE.Vector3(0, 0, 0.2),
      };
    } else if (preset === 'upper') {
      cameraGoalRef.current = {
        active: true,
        camPos: new THREE.Vector3(0, -3.4, 3.3),
        targetPos: new THREE.Vector3(0, 0.55, 0.35),
      };
    } else {
      cameraGoalRef.current = {
        active: true,
        camPos: new THREE.Vector3(0, 3.6, 3.2),
        targetPos: new THREE.Vector3(0, -0.55, 0.35),
      };
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#05070A');
    scene.fog = new THREE.FogExp2('#05070A', 0.048);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.copy(DEFAULT_CAMERA_POS);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    // Studio reflection environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting + Neon Rim
    const hemiLight = new THREE.HemisphereLight('#B8EAFF', '#081226', 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF9F2', 2.15);
    keyLight.position.set(3.5, 4.8, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      const d = 3.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#38BDF8', 0.95);
    fillLight.position.set(-4.5, 1.5, 3.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#00E5FF', 1.45);
    rimLight.position.set(0.0, 2.5, -5.0);
    scene.add(rimLight);

    // Subtle futuristic diagnostic floor ring beneath jaw
    const ringGeo = new THREE.RingGeometry(2.35, 2.42, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#00E5FF',
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -1.68;
    scene.add(ringMesh);

    const innerRingGeo = new THREE.RingGeometry(1.65, 1.67, 64);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: '#0066FF',
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
    });
    const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRingMesh.rotation.x = -Math.PI / 2;
    innerRingMesh.position.y = -1.70;
    scene.add(innerRingMesh);

    // Build Procedural Jaw
    const jawAssembly = buildProceduralJaw(isSoftwareGl);
    scene.add(jawAssembly.jawGroup);

    const mapByFdi: Record<string, ToothRig> = {};
    jawAssembly.teeth.forEach((t) => {
      mapByFdi[t.info.fdi] = t;
    });
    toothRigMapRef.current = mapByFdi;

    // OrbitControls
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.65;
    controls.maxDistance = 8.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI - 0.35;
    controls.target.copy(DEFAULT_TARGET_POS);
    controls.update();

    const handleControlStart = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Pre-compile shaders on hardware WebGL
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting setup (Layer 1 only -> simplified hit proxies)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastMoveRaycast = 0;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveRaycast < 40) return;
      lastMoveRaycast = now;

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(jawAssembly.hitMeshes, false);

      const hitFdi = hits.length > 0 ? (hits[0].object.userData.fdi as string) : null;
      if (hoveredFdiRef.current !== hitFdi) {
        hoveredFdiRef.current = hitFdi;
        setHoveredFdi(hitFdi);
        canvas.style.cursor = hitFdi ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (!hoveredFdiRef.current) {
        canvas.style.cursor = 'grabbing';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) {
        canvas.style.cursor = hoveredFdiRef.current ? 'pointer' : 'grab';
        return; // was a drag/orbit gesture
      }
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(jawAssembly.hitMeshes, false);
      if (hits.length > 0) {
        const fdi = hits[0].object.userData.fdi as string;
        onSelectToothRef.current(fdi);
      }
      canvas.style.cursor = hoveredFdiRef.current ? 'pointer' : 'grab';
    };

    const onPointerLeave = () => {
      if (hoveredFdiRef.current !== null) {
        hoveredFdiRef.current = null;
        setHoveredFdi(null);
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      const activeSelected = selectedFdiRef.current;
      const activeHovered = hoveredFdiRef.current;
      const mode = viewModeRef.current;
      const dissectTarget = dissectRef.current;

      // Subtle floating breathing of entire jaw when nothing selected
      if (!activeSelected) {
        jawAssembly.jawGroup.position.y = Math.sin(elapsed * 0.9) * 0.035;
      } else {
        jawAssembly.jawGroup.position.y = THREE.MathUtils.damp(
          jawAssembly.jawGroup.position.y,
          0,
          6,
          delta
        );
      }

      // Gum opacity depending on mode
      const targetGumOpacity = mode === 'xray' ? 0.2 : mode === 'anatomy' ? 0.45 : 0.84;
      jawAssembly.upperGumMaterial.opacity = THREE.MathUtils.damp(
        jawAssembly.upperGumMaterial.opacity,
        targetGumOpacity,
        7,
        delta
      );
      jawAssembly.lowerGumMaterial.opacity = jawAssembly.upperGumMaterial.opacity;

      // Pulse values for nerves and blood vessels
      const nervePulse = 1.15 + Math.sin(elapsed * 3.4) * 0.45;
      const arteryPulse = 0.95 + Math.pow(Math.max(0, Math.sin(elapsed * 4.2)), 2) * 0.85;
      const veinPulse = 0.95 + Math.sin(elapsed * 2.1 + 1.2) * 0.32;

      // Update every tooth
      for (let i = 0; i < jawAssembly.teeth.length; i++) {
        const rig = jawAssembly.teeth[i];
        const isSel = rig.info.fdi === activeSelected;
        const isHov = rig.info.fdi === activeHovered;

        rig.selectAmount = THREE.MathUtils.damp(
          rig.selectAmount,
          isSel ? 1 : 0,
          7.5,
          delta
        );
        rig.hoverAmount = THREE.MathUtils.damp(
          rig.hoverAmount,
          isHov ? 1 : 0,
          10,
          delta
        );

        // Smooth pop-out along outward normal + slight vertical separation + scale up
        const popOutDist = rig.selectAmount * 0.46 + rig.hoverAmount * 0.08;
        const verticalSep =
          rig.selectAmount * (rig.info.arch === 'upper' ? -0.08 : 0.08);
        _vec3A
          .copy(rig.basePosition)
          .addScaledVector(rig.outwardNormal, popOutDist);
        _vec3A.y += verticalSep;
        rig.rootGroup.position.copy(_vec3A);

        const targetScale = 1 + rig.selectAmount * 0.22 + rig.hoverAmount * 0.04;
        rig.rootGroup.scale.setScalar(targetScale);

        // Dissection / Exploded view applies to selected tooth (or all teeth in anatomy mode if no tooth selected)
        const applyDissect = isSel || (!activeSelected && mode === 'anatomy');
        const toothExplode = applyDissect ? dissectTarget : 0;

        // Smoothly separate enamel halves & dentin halves laterally
        const enamelSplitX = toothExplode * 0.28;
        const enamelSplitZ = toothExplode * 0.05;
        rig.leftEnamel.position.set(-enamelSplitX, 0, enamelSplitZ);
        rig.rightEnamel.position.set(enamelSplitX, 0, enamelSplitZ);

        const dentinSplitX = toothExplode * 0.14;
        rig.leftDentin.position.set(-dentinSplitX, 0.025, 0);
        rig.rightDentin.position.set(dentinSplitX, 0.025, 0);

        // Material appearance based on mode, dissection & selection/hover
        let targetEnamelOpacity = 1.0;
        let targetDentinOpacity = 0.95;
        let targetRootOpacity = 0.72;

        if (mode === 'xray') {
          targetEnamelOpacity = 0.2;
          targetDentinOpacity = 0.16;
          targetRootOpacity = 0.24;
        } else if (mode === 'anatomy') {
          targetEnamelOpacity = isSel || !activeSelected ? 0.34 : 0.65;
          targetDentinOpacity = isSel || !activeSelected ? 0.28 : 0.58;
          targetRootOpacity = isSel || !activeSelected ? 0.28 : 0.45;
        } else if (isSel && toothExplode > 0.05) {
          targetEnamelOpacity = THREE.MathUtils.lerp(1.0, 0.34, toothExplode);
          targetDentinOpacity = THREE.MathUtils.lerp(0.95, 0.28, toothExplode);
          targetRootOpacity = THREE.MathUtils.lerp(0.72, 0.28, toothExplode);
        }

        rig.enamelMaterial.opacity = THREE.MathUtils.damp(
          rig.enamelMaterial.opacity,
          targetEnamelOpacity,
          8,
          delta
        );
        rig.enamelMaterial.depthWrite = rig.enamelMaterial.opacity > 0.85;

        rig.dentinMaterial.opacity = THREE.MathUtils.damp(
          rig.dentinMaterial.opacity,
          targetDentinOpacity,
          8,
          delta
        );
        rig.dentinMaterial.depthWrite = rig.dentinMaterial.opacity > 0.85;

        rig.rootMaterial.opacity = THREE.MathUtils.damp(
          rig.rootMaterial.opacity,
          targetRootOpacity,
          8,
          delta
        );
        rig.rootMaterial.depthWrite = rig.rootMaterial.opacity > 0.85;

        // Color & emissive outline glow on hover/select/xray
        if (mode === 'xray') {
          rig.enamelMaterial.color.lerp(_colorXray, 0.18);
        } else {
          rig.enamelMaterial.color.lerp(_colorEnamel, 0.18);
        }

        const glowStrength = isSel
          ? 0.42
          : isHov
            ? 0.34
            : mode === 'xray'
              ? 0.22
              : 0.0;

        if (isSel) {
          rig.enamelMaterial.emissive.copy(_colorCyan);
        } else if (isHov) {
          rig.enamelMaterial.emissive.copy(_colorBlue);
        } else if (mode === 'xray') {
          rig.enamelMaterial.emissive.copy(_colorCyan);
        } else {
          rig.enamelMaterial.emissive.copy(_colorBlack);
        }
        rig.enamelMaterial.emissiveIntensity = THREE.MathUtils.damp(
          rig.enamelMaterial.emissiveIntensity,
          glowStrength,
          10,
          delta
        );

        // Internal nerve & vessel pulse
        const internalBoost = isSel ? 1.45 : 1.0;
        rig.pulpMaterial.emissiveIntensity = nervePulse * 1.15 * internalBoost;
        rig.nerveMaterial.emissiveIntensity = nervePulse * 1.2 * internalBoost;
        rig.arteryMaterial.emissiveIntensity = arteryPulse * internalBoost;
        rig.veinMaterial.emissiveIntensity = veinPulse * internalBoost;
      }

      // Smooth damped camera goal transition
      if (cameraGoalRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          cameraGoalRef.current.camPos.x,
          5.5,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          cameraGoalRef.current.camPos.y,
          5.5,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          cameraGoalRef.current.camPos.z,
          5.5,
          delta
        );

        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          cameraGoalRef.current.targetPos.x,
          6.5,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          cameraGoalRef.current.targetPos.y,
          6.5,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          cameraGoalRef.current.targetPos.z,
          6.5,
          delta
        );

        _vec3B.copy(camera.position).sub(cameraGoalRef.current.camPos);
        if (_vec3B.lengthSq() < 0.0004) {
          cameraGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      jawAssembly.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const t = getUiText(lang).scene3d;
  const toothMap = getLocalizedToothMap(lang);
  const localizedServices = getLocalizedServices(lang);

  const selectedTooth: ToothInfo | null = selectedFdi
    ? toothMap[selectedFdi] ?? null
    : null;
  const hoveredTooth: ToothInfo | null = hoveredFdi
    ? toothMap[hoveredFdi] ?? null
    : null;

  const recommendedService = selectedTooth
    ? localizedServices.find((s) => s.id === selectedTooth.recommendedServiceId)
    : null;

  return (
    <div className="relative w-full h-[580px] sm:h-[650px] lg:h-[710px] rounded-3xl overflow-hidden border border-[#00E5FF]/20 bg-[#05070A] shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
      {/* Isolated WebGL Mount Container */}
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label={t.ariaLabel}
      />

      {/* WebGL Fallback Overlay */}
      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#05070A]/95 p-6 text-center">
          <div className="max-w-sm space-y-3">
            <p className="text-lg font-semibold text-white">
              {t.contextLostTitle}
            </p>
            <p className="text-sm text-slate-400">
              {t.contextLostDesc}
            </p>
          </div>
        </div>
      )}

      {/* Top-Left Minimal Spec & Quick Tooth Selector */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto hud-panel rounded-2xl px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="font-display font-semibold text-[#00E5FF]">
              {t.badge}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>
              {hoveredTooth
                ? `${hoveredTooth.fdi} — ${hoveredTooth.shortLabel}`
                : selectedTooth
                  ? `${t.selectedPrefix} ${selectedTooth.fdi} · ${getArchLabel(selectedTooth.arch, lang)}`
                  : t.idleHint}
            </span>
          </div>
        </div>

        {/* Angle Presets */}
        <div className="pointer-events-auto hud-panel flex items-center gap-1 rounded-xl p-1">
          {(
            [
              { id: 'front', label: t.presets.front },
              { id: 'upper', label: t.presets.upper },
              { id: 'lower', label: t.presets.lower },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetAngle(preset.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                jawAnglePreset === preset.id && !selectedTooth
                  ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right Slide-in Tooth Inspector Panel */}
      <div
        className={`absolute top-16 right-4 z-20 w-[calc(100%-2rem)] sm:w-[340px] max-h-[calc(100%-156px)] overflow-y-auto transition-all duration-300 ease-out ${
          selectedTooth
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : 'translate-x-8 opacity-0 pointer-events-none'
        }`}
      >
        {selectedTooth && (
          <div className="hud-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#00E5FF] font-display font-semibold">
                  <span>FDI #{selectedTooth.fdi}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="text-slate-300 font-sans font-normal capitalize">
                    {getSideLabel(selectedTooth.side, lang)}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-white leading-snug">
                  {selectedTooth.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectTooth(null)}
                aria-label={t.closeToothAria}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-white/10">
              <div>
                <div className="text-[11px] text-slate-400">{t.rootsLabel}</div>
                <div className="mt-0.5 text-sm font-semibold text-white font-display tabular-nums">
                  {selectedTooth.roots}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{t.canalsLabel}</div>
                <div className="mt-0.5 text-xs font-medium text-[#00E5FF]">
                  {selectedTooth.canals}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300 mb-1">
                {t.roleLabel}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {selectedTooth.role}
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300 mb-1.5">
                {t.issuesLabel}
              </div>
              <ul className="space-y-1">
                {selectedTooth.commonIssues.map((issue) => (
                  <li
                    key={issue}
                    className="text-xs text-slate-400 leading-snug flex items-start gap-2"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1 w-1 rounded-full bg-[#00E5FF] shrink-0"
                    />
                    <span>{issue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Anatomy Color Legend when dissecting */}
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00E5FF]" />
                {t.legendNerve}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF2A55]" />
                {t.legendArtery}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1D7AFC]" />
                {t.legendVein}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onBookTooth(selectedTooth.fdi, recommendedService?.id)
              }
              className="neon-button w-full py-2.5 px-4 rounded-xl text-xs font-bold tracking-wide text-center cursor-pointer"
            >
              {t.bookToothCta}
            </button>
          </div>
        )}
      </div>

      {/* Quick Tooth Jump Bar (only when no tooth selected on desktop, helps discoverability) */}
      {!selectedTooth && !dockCollapsed && (
        <div className="hidden md:flex pointer-events-auto absolute bottom-[92px] left-1/2 -translate-x-1/2 z-10 items-center gap-1.5 hud-panel rounded-xl px-3 py-1.5">
          <span className="text-[11px] text-slate-400 mr-1 whitespace-nowrap">
            {t.quickJumpLabel}
          </span>
          {t.quickJumpItems.map((item) => (
            <button
              key={item.fdi}
              type="button"
              onClick={() => {
                onSelectTooth(item.fdi);
                if (dissectPercent < 20) setDissectPercent(65);
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-200 hover:text-[#00E5FF] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(920px,calc(100%-1.5rem))] transition-transform duration-300 ease-out ${
          dockCollapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center mb-1">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="hud-panel px-3 py-1 rounded-t-xl text-[11px] font-medium text-slate-300 hover:text-[#00E5FF] flex items-center gap-1.5 transition-colors"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>{t.showPanel}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>{t.hidePanel}</span>
              </>
            )}
          </button>
        </div>

        <div className="hud-panel rounded-2xl px-4 py-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Layer Modes */}
          <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10 overflow-x-auto">
            <button
              type="button"
              onClick={() => handleModeChange('enamel')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                viewMode === 'enamel'
                  ? 'bg-[#00E5FF] text-[#05070A] shadow-[0_0_16px_rgba(0,229,255,0.45)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.modes.enamel}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('xray')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                viewMode === 'xray'
                  ? 'bg-[#00E5FF] text-[#05070A] shadow-[0_0_16px_rgba(0,229,255,0.45)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Scan className="w-3.5 h-3.5" />
              <span>{t.modes.xray}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('anatomy')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                viewMode === 'anatomy'
                  ? 'bg-[#00E5FF] text-[#05070A] shadow-[0_0_16px_rgba(0,229,255,0.45)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t.modes.anatomy}</span>
            </button>
          </div>

          {/* Dissection Slider */}
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <label
              htmlFor="dissect-slider"
              className="text-xs font-medium text-slate-300 whitespace-nowrap flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>{t.dissectLabel}</span>
            </label>
            <input
              id="dissect-slider"
              type="range"
              min={0}
              max={100}
              value={dissectPercent}
              onChange={(e) => {
                const val = Number(e.target.value);
                setDissectPercent(val);
                if (val > 0 && !selectedFdi && viewMode === 'enamel') {
                  // Auto-select central incisor so user immediately sees the dissection
                  onSelectTooth(ALL_TEETH[7].fdi); // Tooth 11
                }
              }}
              className="neon-range flex-1"
            />
            <span className="font-display text-xs font-bold text-[#00E5FF] tabular-nums w-10 text-right">
              {dissectPercent}%
            </span>
          </div>

          {/* Reset View */}
          <button
            type="button"
            onClick={handleResetView}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 text-xs font-medium text-slate-300 hover:text-white hover:border-[#00E5FF]/50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
