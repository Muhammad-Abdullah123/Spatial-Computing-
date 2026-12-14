import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';

interface SpatialLab3DProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

type ScenePreset = 'core' | 'optics';
type FinishPreset = 'cobalt' | 'titanium' | 'obsidian';

const _scratchVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

export const SpatialLab3D: React.FC<SpatialLab3DProps> = ({
  theme,
  onToggleTheme,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [scenePreset, setScenePreset] = useState<ScenePreset>('core');
  const [collimatedFocus, setCollimatedFocus] = useState<boolean>(false);
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [finish, setFinish] = useState<FinishPreset>('cobalt');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglStatus, setWebglStatus] = useState<'ready' | 'fallback'>('ready');

  // Mutable refs read inside WebGL animation/render loop without tearing down renderer
  const stateRef = useRef({
    theme,
    scenePreset,
    collimatedFocus,
    explodeFactor,
    finish,
  });
  stateRef.current = { theme, scenePreset, collimatedFocus, explodeFactor, finish };

  const controlsApiRef = useRef<{
    requestRender: () => void;
    resetCamera: () => void;
    syncThemeAndMaterials: () => void;
  } | null>(null);

  // Keyboard shortcut H to collapse/expand bottom control dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Mount Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglStatus('fallback');
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 640;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    container.appendChild(canvasEl);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglStatus('fallback');
    };
    const onContextRestored = () => {
      setWebglStatus('ready');
      requestRender();
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const initialBg = stateRef.current.theme === 'dark' ? 0x090b10 : 0xf1f5f9;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(0, 1.8, 10.6);

    const controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 18;
    controls.target.set(0, -0.35, 0);

    // 3-Point Warm / Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.0);
    keyLight.position.set(6, 9, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-7, 4, -6);
    scene.add(rimLight);

    // Grounded Contact Shadow Disc
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
      grad.addColorStop(0, 'rgba(0,0,0,0.55)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(3.8, 32),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -2.25;
    scene.add(contactShadow);

    // Subtle Floor Reference Ring
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 3.46, 64),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -2.23;
    scene.add(floorRing);

    // Shared PBR Materials
    const primaryMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      metalness: 0.85,
      roughness: 0.2,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.72,
      roughness: 0.45,
    });

    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.82,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 1,
      ior: 1.52,
      thickness: 0.6,
      clearcoat: 1.0,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    });

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
    });

    // =========================================================
    // COMPOSITE MODEL A: SPATIAL COMPUTING CORE (Multi-part Group)
    // =========================================================
    const coreGroup = new THREE.Group();
    coreGroup.position.y = 0.45;
    scene.add(coreGroup);

    const centralDie = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.05, 1),
      frameMat
    );
    centralDie.castShadow = !isSoftwareGl;
    coreGroup.add(centralDie);

    const facetedCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.72, 0),
      primaryMetalMat
    );
    coreGroup.add(facetedCore);

    const innerLattice = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.42, 1),
      wireMat
    );
    coreGroup.add(innerLattice);

    const glassShell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.68, 2),
      lensMat
    );
    glassShell.renderOrder = 2;
    coreGroup.add(glassShell);

    const gimbalRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.055, 16, 64),
      primaryMetalMat
    );
    gimbalRing1.rotation.x = Math.PI / 2.6;
    coreGroup.add(gimbalRing1);

    const gimbalRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.72, 0.035, 16, 64),
      frameMat
    );
    gimbalRing2.rotation.y = Math.PI / 3;
    gimbalRing2.rotation.x = -Math.PI / 6;
    coreGroup.add(gimbalRing2);

    // 6 Orbiting Sensor Nodes around Gimbal
    const satelliteNodes: THREE.Mesh[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.11, 16, 16);
    for (let i = 0; i < 6; i++) {
      const sat = new THREE.Mesh(nodeGeo, primaryMetalMat);
      const angle = (i / 6) * Math.PI * 2;
      sat.userData.baseAngle = angle;
      sat.position.set(Math.cos(angle) * 2.25, 0, Math.sin(angle) * 2.25);
      satelliteNodes.push(sat);
      coreGroup.add(sat);
    }

    // =========================================================
    // COMPOSITE MODEL B: WIDE-FIELD OPTICS ARRAY (6 Lenses + 12 Beams)
    // =========================================================
    const opticsGroup = new THREE.Group();
    opticsGroup.position.y = 0.45;
    opticsGroup.visible = false;
    scene.add(opticsGroup);

    const lensStages: { ring: THREE.Mesh; glass: THREE.Mesh; baseZ: number }[] = [];
    const torusGeo = new THREE.TorusGeometry(2.4, 0.08, 16, 64);
    const discGeo = new THREE.CylinderGeometry(2.32, 2.32, 0.04, 48);

    for (let i = 0; i < 6; i++) {
      const baseZ = (i - 2.5) * 0.9;
      const ring = new THREE.Mesh(torusGeo, primaryMetalMat);
      ring.position.z = baseZ;

      const glass = new THREE.Mesh(discGeo, lensMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.z = baseZ;
      glass.renderOrder = 2;

      opticsGroup.add(ring);
      opticsGroup.add(glass);
      lensStages.push({ ring, glass, baseZ });
    }

    const laserBeams: { mesh: THREE.Mesh; angle: number }[] = [];
    const beamGeo = new THREE.CylinderGeometry(0.025, 0.025, 6.2, 8);
    const beamCount = 12;
    for (let i = 0; i < beamCount; i++) {
      const angle = (i / beamCount) * Math.PI * 2;
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.rotation.x = Math.PI / 2;
      beam.position.set(Math.cos(angle) * 2.1, Math.sin(angle) * 2.1, 0);
      opticsGroup.add(beam);
      laserBeams.push({ mesh: beam, angle });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth Damping State
    let currentExplode = 0;
    let currentCollimated = 0;
    let cameraResetting = false;
    const targetCamPos = new THREE.Vector3(0, 1.8, 10.6);

    const syncThemeAndMaterials = () => {
      const { theme: activeTheme, finish: activeFinish, scenePreset: preset } =
        stateRef.current;
      const bgHex = activeTheme === 'dark' ? 0x090b10 : 0xf1f5f9;
      (scene.background as THREE.Color).setHex(bgHex);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(bgHex);
      }

      if (activeFinish === 'cobalt') {
        primaryMetalMat.color.setHex(activeTheme === 'dark' ? 0x38bdf8 : 0x0284c7);
        primaryMetalMat.roughness = 0.2;
        primaryMetalMat.metalness = 0.85;
      } else if (activeFinish === 'titanium') {
        primaryMetalMat.color.setHex(activeTheme === 'dark' ? 0xcbd5e1 : 0x64748b);
        primaryMetalMat.roughness = 0.28;
        primaryMetalMat.metalness = 0.92;
      } else {
        primaryMetalMat.color.setHex(activeTheme === 'dark' ? 0x334155 : 0x1e293b);
        primaryMetalMat.roughness = 0.35;
        primaryMetalMat.metalness = 0.75;
      }

      wireMat.color.setHex(activeTheme === 'dark' ? 0x38bdf8 : 0x0369a1);
      beamMat.color.setHex(activeTheme === 'dark' ? 0x38bdf8 : 0x0284c7);
      floorRing.material.color.setHex(activeTheme === 'dark' ? 0x38bdf8 : 0x0284c7);

      coreGroup.visible = preset === 'core';
      opticsGroup.visible = preset === 'optics';
    };

    syncThemeAndMaterials();

    // Render scheduling (on-demand + smooth transition settling, software-GL safe)
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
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

    function stepSimulation(dt: number) {
      const targetExplode = stateRef.current.explodeFactor / 100;
      const targetCollimated = stateRef.current.collimatedFocus ? 1 : 0;

      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7, dt);
      currentCollimated = THREE.MathUtils.damp(currentCollimated, targetCollimated, 6, dt);

      // Explode Core Parts smoothly
      innerLattice.scale.setScalar(1 + currentExplode * 0.45);
      glassShell.scale.setScalar(1 + currentExplode * 0.75);
      gimbalRing1.scale.setScalar(1 + currentExplode * 0.35);
      gimbalRing2.scale.setScalar(1 + currentExplode * 0.55);
      gimbalRing1.position.y = currentExplode * 0.45;
      gimbalRing2.position.y = -currentExplode * 0.45;

      const satRadius = 2.25 * (1 + currentExplode * 0.35);
      satelliteNodes.forEach((sat) => {
        const angle = sat.userData.baseAngle as number;
        sat.position.set(
          Math.cos(angle) * satRadius,
          currentExplode * 0.45,
          Math.sin(angle) * satRadius
        );
      });

      // Optics Array Collimation & Exploded Spacing
      const lensScale = THREE.MathUtils.lerp(1, 0.42, currentCollimated);
      const beamRadius = THREE.MathUtils.lerp(2.1, 0.32, currentCollimated);
      const zSpread = 1 + currentExplode * 0.9;

      lensStages.forEach((stage) => {
        stage.ring.scale.set(lensScale, lensScale, 1);
        stage.glass.scale.set(lensScale, 1, lensScale);
        stage.ring.position.z = stage.baseZ * zSpread;
        stage.glass.position.z = stage.baseZ * zSpread;
      });

      laserBeams.forEach((b) => {
        b.mesh.position.x = Math.cos(b.angle) * beamRadius;
        b.mesh.position.y = Math.sin(b.angle) * beamRadius;
      });
      beamMat.opacity = THREE.MathUtils.lerp(0.28, 0.85, currentCollimated);

      if (cameraResetting) {
        camera.position.lerp(targetCamPos, 1 - Math.exp(-7 * dt));
        _scratchVec.set(0, -0.35, 0);
        controls.target.lerp(_scratchVec, 1 - Math.exp(-7 * dt));
        if (camera.position.distanceTo(targetCamPos) < 0.03) {
          camera.position.copy(targetCamPos);
          controls.target.set(0, -0.35, 0);
          cameraResetting = false;
        }
      }

      const stillSettling =
        Math.abs(currentExplode - targetExplode) > 0.002 ||
        Math.abs(currentCollimated - targetCollimated) > 0.002 ||
        cameraResetting;

      return stillSettling;
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const controlsChanged = controls.update();
        const needsAnotherFrame = stepSimulation(dt) || (controls.enableDamping && controlsChanged);

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsAnotherFrame) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    controls.addEventListener('start', () => {
      cameraResetting = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    controlsApiRef.current = {
      requestRender,
      resetCamera: () => {
        cameraResetting = true;
        requestRender();
      },
      syncThemeAndMaterials,
    };

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (canvasEl.parentElement === container) {
        container.removeChild(canvasEl);
      }
      controlsApiRef.current = null;
    };
  }, []);

  // Sync React controls to WebGL state without recreating renderer
  useEffect(() => {
    const api = controlsApiRef.current;
    if (!api) return;
    api.syncThemeAndMaterials();
    api.requestRender();
  }, [theme, scenePreset, collimatedFocus, explodeFactor, finish]);

  return (
    <div className="relative h-[calc(100vh-64px)] min-h-[600px] w-full overflow-hidden bg-slate-100 dark:bg-[#090B10]">
      {/* Isolated Empty WebGL Mount Container */}
      <div
        ref={mountRef}
        data-testid="spatial-3d-canvas"
        aria-label="Interactive 3D spatial computing hardware and optics viewport"
        className="h-full w-full"
      />

      {webglStatus === 'fallback' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 p-8 text-center dark:bg-[#090B10]">
          <p className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            WebGL Viewport Unavailable
          </p>
          <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Hardware graphics acceleration is paused in this browser session. Switch back to Platform Labs to inspect the interactive 2D schematics.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Spec Badge (Zero viewport clutter) */}
      <div className="pointer-events-none absolute left-6 top-6 z-10 flex items-center gap-3">
        <div className="pointer-events-auto rounded-xl border border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-[#11151D]/95">
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {scenePreset === 'core' ? 'Spatial Computing Core' : 'Wide-Field Optics Array'}
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
            {scenePreset === 'core'
              ? 'Drag to Orbit · Scroll to Zoom'
              : collimatedFocus
                ? 'Collimated Retinal Focus (Active)'
                : '110° Wide-Field Peripheral Orbit'}
          </p>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center px-4">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          className="pointer-events-auto mb-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#11151D]/95 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex w-full max-w-[920px] flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 px-5 py-3.5 shadow-lg dark:border-slate-800 dark:bg-[#11151D]/95">
            {/* Scene Selector */}
            <div role="group" aria-label="3D model selector" className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setScenePreset('core')}
                aria-pressed={scenePreset === 'core'}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  scenePreset === 'core'
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Computing Core
              </button>
              <button
                type="button"
                onClick={() => setScenePreset('optics')}
                aria-pressed={scenePreset === 'optics'}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  scenePreset === 'optics'
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Optics Array
              </button>
            </div>

            {/* Exploded Separation Slider */}
            <div className="flex items-center gap-3">
              <label
                htmlFor="explode-slider"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
              >
                Exploded
              </label>
              <input
                id="explode-slider"
                type="range"
                min={0}
                max={100}
                value={explodeFactor}
                onChange={(e) => setExplodeFactor(Number(e.target.value))}
                className="h-1.5 w-28 cursor-pointer accent-sky-600 dark:accent-sky-400"
              />
              <span className="font-mono-nums w-9 text-right text-xs font-medium text-slate-600 dark:text-slate-400">
                {explodeFactor}%
              </span>
            </div>

            {/* Optics Focus Toggle (or Material Finishes) */}
            {scenePreset === 'optics' ? (
              <button
                type="button"
                onClick={() => setCollimatedFocus((prev) => !prev)}
                aria-pressed={collimatedFocus}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  collimatedFocus
                    ? 'border-sky-600 bg-sky-700 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {collimatedFocus ? 'Collimated Focus: On' : 'Engage Collimated Focus'}
              </button>
            ) : (
              <div role="group" aria-label="Material finish" className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'cobalt', label: 'Cobalt' },
                    { id: 'titanium', label: 'Titanium' },
                    { id: 'obsidian', label: 'Obsidian' },
                  ] as { id: FinishPreset; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFinish(f.id)}
                    aria-pressed={finish === f.id}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      finish === f.id
                        ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}

            {/* Reset Camera & Theme Switch */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => controlsApiRef.current?.resetCamera()}
                aria-label="Reset camera view"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
