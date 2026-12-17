import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface ThreeApparatusViewerProps {
  title?: string;
}

const COMPONENT_INFO: Record<string, { name: string; description: string }> = {
  piston: {
    name: 'Aluminum Alloy Piston & Compression Rings',
    description: 'Reciprocates inside the cylinder liner, transferring combustion gas force to the connecting rod while sealing cylinder pressure.',
  },
  conrod: {
    name: 'Forged Steel Connecting Rod',
    description: 'Converts reciprocating piston motion into rotary crankshaft torque via small-end gudgeon pin and big-end crankpin bearings.',
  },
  crankshaft: {
    name: 'Counterweighted Crankshaft',
    description: 'Converts linear connecting-rod thrust into output shaft torque; crank throw R equals half of engine stroke (L/2).',
  },
  flywheel: {
    name: 'Cast-Iron Flywheel & Protractor Rim',
    description: 'Stores rotational kinetic energy (½ I ω²) to smooth single-cylinder cyclic torque pulses and acts as the rope-brake drum drive.',
  },
  cylinder: {
    name: 'Cutaway Cylinder Liner & Water Jacket',
    description: 'Precision-honed cylinder bore (87.5 mm) surrounded by cooling water passages to maintain safe liner wall temperature.',
  },
  intakeValve: {
    name: 'Intake Poppet Valve & Spring Assembly',
    description: 'Opens BTDC and closes ABDC to admit fresh air (CI) or air-fuel charge (SI) during the induction stroke.',
  },
  exhaustValve: {
    name: 'Exhaust Poppet Valve & Injector / Plug',
    description: 'Opens BBDC and closes ATDC to discharge high-temperature combustion products into the exhaust calorimeter.',
  },
};

const _vec3 = new THREE.Vector3();

export const ThreeApparatusViewer: React.FC<ThreeApparatusViewerProps> = ({
  title = 'Interactive 3D Cutaway Single-Cylinder 4-Stroke Engine Assembly',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [rpmSpeed, setRpmSpeed] = useState(45); // Visual rad/s scaled slow for inspection
  const [explode, setExplode] = useState(0);
  const [selectedPart, setSelectedPart] = useState<string>('piston');
  const [cameraPreset, setCameraPreset] = useState<'iso' | 'front' | 'top'>('iso');

  const stateRef = useRef({
    isPlaying: true,
    rpmSpeed: 45,
    explode: 0,
    presetRequest: null as 'iso' | 'front' | 'top' | null,
  });

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
    stateRef.current.rpmSpeed = rpmSpeed;
    stateRef.current.explode = explode;
  }, [isPlaying, rpmSpeed, explode]);

  const handlePreset = (preset: 'iso' | 'front' | 'top') => {
    setCameraPreset(preset);
    stateRef.current.presetRequest = preset;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);
    scene.fog = new THREE.Fog(0xf1f5f9, 14, 34);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(5.4, 3.8, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 1.4, 0);
    controls.minDistance = 3.2;
    controls.maxDistance = 13;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;

    controls.addEventListener('start', () => {
      stateRef.current.presetRequest = null;
    });

    // 3-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.9);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Materials with varied metalness & roughness (>=0.25 contrast)
    const bedplateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.88 });
    const brushedAlMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.9 });
    const navyPaintMat = new THREE.MeshStandardMaterial({ color: 0x0f294a, roughness: 0.55, metalness: 0.2 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.35, metalness: 0.82 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.1,
      metalness: 0.05,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const intakeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.65 });
    const exhaustMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.65 });

    // Ground floor & bedplate
    const floorGeo = new THREE.PlaneGeometry(30, 30);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0.05 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 24, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = 0.01;
    scene.add(grid);

    const engineRoot = new THREE.Group();
    scene.add(engineRoot);

    const clickables: THREE.Object3D[] = [];
    const registerClickable = (obj: THREE.Object3D, partKey: string) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.partKey = partKey;
          child.layers.enable(1);
          clickables.push(child);
        }
      });
    };

    // 1. Cast-iron bedplate & crankcase block (primary silhouette)
    const bedplate = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.26, 2.2), bedplateMat);
    bedplate.position.set(0, 0.13, 0);
    bedplate.castShadow = true;
    bedplate.receiveShadow = true;
    engineRoot.add(bedplate);

    const crankcase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 1.4), navyPaintMat);
    crankcase.position.set(0, 0.78, 0);
    crankcase.castShadow = true;
    engineRoot.add(crankcase);

    // 2. Crankshaft Group
    const crankGroup = new THREE.Group();
    crankGroup.position.set(0, 0.85, 0);
    engineRoot.add(crankGroup);

    const mainJournal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.3, 24), steelMat);
    mainJournal.rotation.z = Math.PI / 2;
    crankGroup.add(mainJournal);

    const crankRadius = 0.45;
    const webL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.75, 0.34), steelMat);
    webL.position.set(-0.26, crankRadius * 0.45, 0);
    crankGroup.add(webL);

    const webR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.75, 0.34), steelMat);
    webR.position.set(0.26, crankRadius * 0.45, 0);
    crankGroup.add(webR);

    const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.56, 20), bronzeMat);
    crankPin.rotation.z = Math.PI / 2;
    crankPin.position.set(0, crankRadius, 0);
    crankGroup.add(crankPin);
    registerClickable(crankGroup, 'crankshaft');

    // 3. Flywheel Group
    const flywheelGroup = new THREE.Group();
    flywheelGroup.position.set(-1.18, 0.85, 0);
    engineRoot.add(flywheelGroup);

    const flywheelRim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.24, 36), bedplateMat);
    flywheelRim.rotation.z = Math.PI / 2;
    flywheelRim.castShadow = true;
    flywheelGroup.add(flywheelRim);

    const flywheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 24), steelMat);
    flywheelHub.rotation.z = Math.PI / 2;
    flywheelGroup.add(flywheelHub);

    // Timing marker notch
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), exhaustMat);
    marker.position.set(0, 0.86, 0);
    flywheelGroup.add(marker);
    registerClickable(flywheelGroup, 'flywheel');

    // 4. Connecting Rod Group
    const conrodLen = 1.45;
    const conrodGroup = new THREE.Group();
    engineRoot.add(conrodGroup);

    const conrodBeam = new THREE.Mesh(new THREE.BoxGeometry(0.12, conrodLen, 0.16), steelMat);
    conrodBeam.position.set(0, conrodLen / 2, 0);
    conrodGroup.add(conrodBeam);

    const bigEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 20), bronzeMat);
    bigEnd.rotation.z = Math.PI / 2;
    conrodGroup.add(bigEnd);
    registerClickable(conrodGroup, 'conrod');

    // 5. Piston Group
    const pistonGroup = new THREE.Group();
    engineRoot.add(pistonGroup);

    const pistonBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.56, 28), brushedAlMat);
    pistonBody.castShadow = true;
    pistonGroup.add(pistonBody);

    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.015, 8, 32), bedplateMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.2 - r * 0.09;
      pistonGroup.add(ring);
    }
    registerClickable(pistonGroup, 'piston');

    // 6. Glass Cutaway Cylinder Liner & Cooling Jacket Rings
    const cylinderGroup = new THREE.Group();
    cylinderGroup.position.set(0, 2.25, 0);
    engineRoot.add(cylinderGroup);

    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 1.55, 32, 1, true), glassMat);
    liner.renderOrder = 4;
    cylinderGroup.add(liner);

    const flangeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.1, 32), navyPaintMat);
    flangeTop.position.y = 0.78;
    cylinderGroup.add(flangeTop);

    const flangeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.1, 32), navyPaintMat);
    flangeBot.position.y = -0.78;
    cylinderGroup.add(flangeBot);
    registerClickable(cylinderGroup, 'cylinder');

    // 7. Cylinder Head & Valves
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 3.22, 0);
    engineRoot.add(headGroup);

    const headBlock = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.36, 1.15), brushedAlMat);
    headBlock.castShadow = true;
    headGroup.add(headBlock);

    const intakeValve = new THREE.Group();
    intakeValve.position.set(-0.24, -0.1, 0);
    const ivStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 12), intakeMat);
    const ivDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.05, 20), intakeMat);
    ivDisc.position.y = -0.25;
    intakeValve.add(ivStem, ivDisc);
    headGroup.add(intakeValve);
    registerClickable(intakeValve, 'intakeValve');

    const exhaustValve = new THREE.Group();
    exhaustValve.position.set(0.24, -0.1, 0);
    const evStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 12), exhaustMat);
    const evDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.05, 20), exhaustMat);
    evDisc.position.y = -0.25;
    exhaustValve.add(evStem, evDisc);
    headGroup.add(exhaustValve);
    registerClickable(exhaustValve, 'exhaustValve');

    // Raycasting on click
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      if (hits.length > 0 && hits[0].object.userData.partKey) {
        setSelectedPart(String(hits[0].object.userData.partKey));
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Resize observer
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    // Animation loop
    let crankAngle = 0; // 0 to 4*PI (720 deg 4-stroke)
    let currentExplode = 0;
    let lastTime = performance.now();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (stateRef.current.isPlaying) {
        crankAngle = (crankAngle + dt * (stateRef.current.rpmSpeed * 0.08)) % (Math.PI * 4);
      }

      // Smoothly damp explode & camera presets
      currentExplode = THREE.MathUtils.damp(currentExplode, stateRef.current.explode, 6, dt);

      if (stateRef.current.presetRequest) {
        const targetPos =
          stateRef.current.presetRequest === 'iso'
            ? _vec3.set(5.4, 3.8, 6.2)
            : stateRef.current.presetRequest === 'front'
            ? _vec3.set(0, 2.2, 7.2)
            : _vec3.set(0.2, 7.5, 2.6);
        camera.position.lerp(targetPos, 1 - Math.exp(-6 * dt));
        if (camera.position.distanceTo(targetPos) < 0.05) {
          stateRef.current.presetRequest = null;
        }
      }

      // Slider-crank kinematics
      const theta = crankAngle;
      crankGroup.rotation.x = theta;
      flywheelGroup.rotation.x = theta;

      const pinY = 0.85 + crankRadius * Math.cos(theta);
      const pinZ = crankRadius * Math.sin(theta);

      const wristY =
        0.85 +
        crankRadius * Math.cos(theta) +
        Math.sqrt(Math.max(0.01, conrodLen * conrodLen - pinZ * pinZ));

      conrodGroup.position.set(0, pinY, pinZ + currentExplode * 0.6);
      conrodGroup.rotation.x = Math.atan2(-pinZ, wristY - pinY);

      pistonGroup.position.set(0, wristY + currentExplode * 0.35, currentExplode * 0.9);
      cylinderGroup.position.set(0, 2.25 + currentExplode * 0.6, 0);
      headGroup.position.set(0, 3.22 + currentExplode * 1.25, 0);
      flywheelGroup.position.set(-1.18 - currentExplode * 0.9, 0.85, 0);

      // 4-Stroke Valve lift (0-180 Suction, 180-360 Comp, 360-540 Power, 540-720 Exhaust)
      const deg = ((crankAngle * 180) / Math.PI) % 720;
      const intakeLift = deg < 200 ? Math.sin((deg / 200) * Math.PI) * 0.18 : 0;
      const exhaustLift = deg > 510 ? Math.sin(((deg - 510) / 210) * Math.PI) * 0.18 : 0;
      intakeValve.position.y = -0.1 - intakeLift;
      exhaustValve.position.y = -0.1 - exhaustLift;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  const info = COMPONENT_INFO[selectedPart] ?? COMPONENT_INFO.piston;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
          <p className="text-xs text-slate-500">
            Drag to orbit · Scroll to zoom · Click any 3D component to inspect its mechanical role
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {(['iso', 'front', 'top'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handlePreset(preset)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                cameraPreset === preset
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {preset === 'iso' ? 'Isometric' : preset === 'front' ? 'Front View' : 'Top Valves'}
            </button>
          ))}
        </div>
      </div>

      {/* Unobstructed 3D Viewport */}
      <div className="relative w-full h-[380px] bg-slate-100">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      </div>

      {/* Bottom Dock Controls + Inspected Component Panel */}
      <div className="p-4 border-t border-slate-200 bg-white space-y-4">
        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause Crank' : 'Run Crank'}
          </button>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 min-w-[190px]">
            <span className="font-medium whitespace-nowrap">Animation Speed</span>
            <input
              type="range"
              min={10}
              max={100}
              value={rpmSpeed}
              onChange={(e) => setRpmSpeed(Number(e.target.value))}
              className="lab-slider flex-1"
            />
            <span className="font-mono tabular-nums w-9 text-right text-slate-600">{rpmSpeed}%</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 min-w-[200px]">
            <span className="font-medium whitespace-nowrap">Exploded View</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              className="lab-slider flex-1"
            />
            <span className="font-mono tabular-nums w-9 text-right text-slate-600">
              {Math.round(explode * 100)}%
            </span>
          </label>

          <button
            type="button"
            onClick={() => {
              setExplode(0);
              setRpmSpeed(45);
              handlePreset('iso');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 ml-auto whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset 3D View
          </button>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 pt-3 border-t border-slate-100">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-teal-700">Selected Component</div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5">{info.name}</div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{info.description}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(COMPONENT_INFO).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedPart(key)}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap ${
                  selectedPart === key
                    ? 'bg-teal-600 text-white font-medium'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {item.name.split(' ')[0]} {item.name.split(' ')[1]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
