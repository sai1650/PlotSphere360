'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Eye,
  RotateCcw,
  Layers,
  Palette,
  Lightbulb,
  Check,
  Sparkles,
  Maximize2,
  Navigation,
  Compass,
  Key
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

type RoomId = 'gate' | 'living' | 'kitchen' | 'master' | 'bedroom2' | 'bathroom';

interface MaterialConfig {
  wallColor: string;
  wallName: string;
  floorType: 'marble' | 'wood';
  floorColor: string;
  floorName: string;
  lightingTemp: 'warm' | 'neutral' | 'daylight';
  chandelierGlow: boolean;
}

const ROOM_PRESETS: Record<
  RoomId,
  {
    name: string;
    sub: string;
    cameraPos: [number, number, number];
    lookAt: [number, number, number];
    features: string[];
  }
> = {
  gate: {
    name: 'Front Gate & Entrance',
    sub: 'Grand compound gate with paved driveway & foyer',
    cameraPos: [0, 2.8, 14],
    lookAt: [0, 2.0, 0],
    features: ['Motorized wrought-iron gate', 'Granite pavers driveway', 'Landscape verge']
  },
  living: {
    name: 'Double-Height Living Atrium',
    sub: '20-foot ceiling atrium with signature crystal chandelier',
    cameraPos: [0, 3.2, 8.5],
    lookAt: [0, 2.5, 0],
    features: ['20-foot clear height', 'Acoustic wall paneling', 'Floor-to-ceiling glass']
  },
  kitchen: {
    name: 'Modular Italian Kitchen',
    sub: 'Open breakfast counter with quartz island & soft-close cabinets',
    cameraPos: [-3.5, 2.4, 4.5],
    lookAt: [-3.5, 1.8, -2],
    features: ['Quartz waterfall counter', 'Concealed chimney duct', 'Tandem drawer boxes']
  },
  master: {
    name: 'Master Bedroom Suite',
    sub: 'Spacious 16x14 master suite with timber acoustic wall',
    cameraPos: [4.5, 2.4, 5.0],
    lookAt: [4.5, 1.9, -1],
    features: ['King platform bed alcove', 'Walk-in dresser zone', 'Laminated wooden floor']
  },
  bedroom2: {
    name: 'Second Bedroom / Guest Suite',
    sub: 'Well-lit corner bedroom designed for guests or family',
    cameraPos: [-4.5, 2.2, -3.5],
    lookAt: [-4.5, 1.8, -8],
    features: ['Corner garden window', 'Built-in study nook', 'Warm ambient cove']
  },
  bathroom: {
    name: 'Designer En-Suite Bathroom',
    sub: 'Full-height vitrified porcelain with floating vanity',
    cameraPos: [4.0, 2.2, -4.0],
    lookAt: [4.0, 1.8, -7.5],
    features: ['Toughened glass partition', 'Grohe concealed cistern', 'Anti-skid floor']
  }
};

export function Interior3DViewer() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { setQuickNotification } = useAppStore();

  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [gateOpen, setGateOpen] = useState(false);

  const [config, setConfig] = useState<MaterialConfig>({
    wallColor: '#F4ECE1',
    wallName: 'Warm Champagne Beige',
    floorType: 'marble',
    floorColor: '#F5F5F7',
    floorName: 'White Italian Marble',
    lightingTemp: 'warm',
    chandelierGlow: true
  });

  // Three.js References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetCameraPos = useRef<THREE.Vector3>(new THREE.Vector3(0, 3.2, 8.5));
  const targetLookAt = useRef<THREE.Vector3>(new THREE.Vector3(0, 2.5, 0));
  const currentLookAt = useRef<THREE.Vector3>(new THREE.Vector3(0, 2.5, 0));

  const leftGateRef = useRef<THREE.Mesh | null>(null);
  const rightGateRef = useRef<THREE.Mesh | null>(null);
  const chandelierGroupRef = useRef<THREE.Group | null>(null);
  const chandelierLightRef = useRef<THREE.PointLight | null>(null);
  const wallsGroupRef = useRef<THREE.Group | null>(null);
  const floorMeshRef = useRef<THREE.Mesh | null>(null);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf6f5f0);
    scene.fog = new THREE.FogExp2(0xf6f5f0, 0.012);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 120);
    camera.position.set(0, 3.2, 8.5);
    camera.lookAt(0, 2.5, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // 1. LIGHTING
    const ambientLight = new THREE.AmbientLight(0xfff7ed, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff4e6, 2.0);
    sunLight.position.set(12, 16, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    const chandelierLight = new THREE.PointLight(0xffedd5, 2.4, 20);
    chandelierLight.position.set(0, 5.8, 0);
    chandelierLight.castShadow = true;
    scene.add(chandelierLight);
    chandelierLightRef.current = chandelierLight;

    // 2. FLOOR & DRIVEWAY
    const floorGeo = new THREE.PlaneGeometry(28, 32);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.floorColor),
      roughness: config.floorType === 'marble' ? 0.08 : 0.45,
      metalness: 0.05
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    floorMeshRef.current = floor;

    const grid = new THREE.GridHelper(28, 14, 0xd0c4b2, 0xebe5dc);
    grid.position.y = 0.005;
    scene.add(grid);

    // Exterior driveway border
    const drivewayGeo = new THREE.PlaneGeometry(8, 12);
    const drivewayMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const driveway = new THREE.Mesh(drivewayGeo, drivewayMat);
    driveway.rotation.x = -Math.PI / 2;
    driveway.position.set(0, 0.006, 12);
    driveway.receiveShadow = true;
    scene.add(driveway);

    // 3. ARCHITECTURAL WALLS (2BHK LAYOUT)
    const wallsGroup = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.wallColor),
      roughness: 0.85
    });

    const createWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, wallMat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      wallsGroup.add(mesh);
      return mesh;
    };

    // Double-Height Living Room Back Wall
    createWall(20, 8.5, 0.4, 0, 4.25, -6);
    // Left exterior wall
    createWall(0.4, 6.0, 20, -10, 3.0, 4);
    // Right exterior wall
    createWall(0.4, 6.0, 20, 10, 3.0, 4);
    // Interior divider between Living and Master Suite
    createWall(0.3, 4.0, 8, 3.0, 2.0, 0);
    // Interior divider between Living and Kitchen
    createWall(0.3, 4.0, 8, -3.0, 2.0, 0);

    scene.add(wallsGroup);
    wallsGroupRef.current = wallsGroup;

    // Glass French Windows in Living Atrium
    const glassGeo = new THREE.BoxGeometry(0.1, 7.5, 8);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.25,
      roughness: 0.05,
      transmission: 0.9
    });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.set(9.8, 3.75, 1);
    scene.add(glass);

    // 4. INTERACTIVE FRONT COMPOUND GATE
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4 });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.5, 0.8), pillarMat);
    leftPillar.position.set(-3.5, 1.75, 14.5);
    leftPillar.castShadow = true;
    scene.add(leftPillar);

    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.5, 0.8), pillarMat);
    rightPillar.position.set(3.5, 1.75, 14.5);
    rightPillar.castShadow = true;
    scene.add(rightPillar);

    // Gate Leaf Material
    const gateLeafMat = new THREE.MeshStandardMaterial({
      color: 0xc28e2a, // Champagne Gold
      metalness: 0.8,
      roughness: 0.25
    });
    const leftGate = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.8, 0.15), gateLeafMat);
    leftGate.geometry.translate(1.5, 0, 0);
    leftGate.position.set(-3.5, 1.4, 14.5);
    leftGate.castShadow = true;
    scene.add(leftGate);
    leftGateRef.current = leftGate;

    const rightGate = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.8, 0.15), gateLeafMat);
    rightGate.geometry.translate(-1.5, 0, 0);
    rightGate.position.set(3.5, 1.4, 14.5);
    rightGate.castShadow = true;
    scene.add(rightGate);
    rightGateRef.current = rightGate;

    // 5. SIGNATURE CRYSTAL CHANDELIER
    const chandelier = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xc28e2a,
      metalness: 0.9,
      roughness: 0.15
    });
    for (let r = 1; r <= 3; r++) {
      const ringGeo = new THREE.TorusGeometry(r * 0.5, 0.03, 10, 36);
      const ring = new THREE.Mesh(ringGeo, goldMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 6.4 - r * 0.45;
      chandelier.add(ring);
    }
    chandelier.position.set(0, 0, 0);
    scene.add(chandelier);
    chandelierGroupRef.current = chandelier;

    // 6. FURNITURE ACCENTS
    // Living Sofa
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 1.8), sofaMat);
    sofaBase.position.set(0, 0.3, -3.5);
    sofaBase.castShadow = true;
    scene.add(sofaBase);

    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 0.4), sofaMat);
    sofaBack.position.set(0, 0.8, -4.2);
    scene.add(sofaBack);

    // Kitchen Island
    const quartzMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.1 });
    const kitchenIsland = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 1.4), quartzMat);
    kitchenIsland.position.set(-6.5, 0.55, 1.5);
    kitchenIsland.castShadow = true;
    scene.add(kitchenIsland);

    // Master Platform Bed
    const bedBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.6, 3.4),
      new THREE.MeshStandardMaterial({ color: 0x854d0e })
    );
    bedBase.position.set(6.5, 0.3, 1.5);
    bedBase.castShadow = true;
    scene.add(bedBase);

    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.5, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
    );
    mattress.position.set(6.5, 0.7, 1.5);
    scene.add(mattress);

    // 7. ANIMATION RENDER LOOP
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Smooth Camera Interpolation
      if (cameraRef.current) {
        cameraRef.current.position.lerp(targetCameraPos.current, 0.05);
        currentLookAt.current.lerp(targetLookAt.current, 0.05);
        cameraRef.current.lookAt(currentLookAt.current);
      }

      // Smooth Gate Swing Animation
      const targetAngle = gateOpen ? Math.PI * 0.45 : 0;
      if (leftGateRef.current && rightGateRef.current) {
        leftGateRef.current.rotation.y = THREE.MathUtils.lerp(
          leftGateRef.current.rotation.y,
          -targetAngle,
          0.08
        );
        rightGateRef.current.rotation.y = THREE.MathUtils.lerp(
          rightGateRef.current.rotation.y,
          targetAngle,
          0.08
        );
      }

      // Chandelier slow rotation
      if (chandelierGroupRef.current) {
        chandelierGroupRef.current.rotation.y += 0.003;
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      cameraRef.current.aspect = w / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // Keyboard shortcut: Press 'E' to toggle Gate
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E') {
        setGateOpen((prev) => {
          const nextState = !prev;
          setQuickNotification(
            nextState ? 'Main Entrance Gate opened' : 'Main Entrance Gate secured'
          );
          return nextState;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setQuickNotification]);

  // Handle Room Switching
  const navigateToRoom = (roomId: RoomId) => {
    setActiveRoom(roomId);
    const preset = ROOM_PRESETS[roomId];
    targetCameraPos.current.set(...preset.cameraPos);
    targetLookAt.current.set(...preset.lookAt);
    setQuickNotification(`Walkthrough: Entered ${preset.name}`);
  };

  // Sync Materials and Colors
  useEffect(() => {
    if (wallsGroupRef.current) {
      wallsGroupRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          child.material.color.set(config.wallColor);
        }
      });
    }

    if (
      floorMeshRef.current &&
      floorMeshRef.current.material instanceof THREE.MeshStandardMaterial
    ) {
      floorMeshRef.current.material.color.set(config.floorColor);
      floorMeshRef.current.material.roughness = config.floorType === 'marble' ? 0.08 : 0.45;
    }

    if (chandelierLightRef.current) {
      chandelierLightRef.current.intensity = config.chandelierGlow ? 2.4 : 0.2;
      const col =
        config.lightingTemp === 'warm'
          ? 0xffecd1
          : config.lightingTemp === 'neutral'
          ? 0xffffff
          : 0xe0f0ff;
      chandelierLightRef.current.color.setHex(col);
    }
  }, [config]);

  const currentPreset = ROOM_PRESETS[activeRoom];

  return (
    <div className="customer-card rounded-2xl overflow-hidden bg-white border border-border-subtle space-y-0 shadow-soft">
      {/* Viewport Header */}
      <div className="p-5 bg-ivory-100 border-b border-border-subtle flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full">
              Demonstration House Model • Real Connected 3D Geometry
            </span>
            <span className="text-xs text-stone-600 font-medium">Interactive Three.js Spatial Walkthrough (Demo House)</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-charcoal-900 flex items-center gap-2">
            <span>{currentPreset.name}</span>
          </h2>
          <p className="text-xs text-charcoal-600 mt-0.5">{currentPreset.sub}</p>
        </div>

        {/* Action Controls: Gate Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setGateOpen(!gateOpen);
              setQuickNotification(
                !gateOpen ? 'Main Entrance Gate opened' : 'Main Entrance Gate secured'
              );
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
              gateOpen
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-charcoal-900 text-white hover:bg-charcoal-800'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>{gateOpen ? 'Gate Open [Press E]' : 'Open Gate [Press E]'}</span>
          </button>
        </div>
      </div>

      {/* Main 3D Canvas + Floorplan Minimap Overlay */}
      <div className="relative w-full h-[480px] bg-[#F6F5F0]">
        <div ref={mountRef} className="w-full h-full" />

        {/* Room Navigation Pill Bar */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 p-1 bg-white/95 backdrop-blur-md rounded-xl border border-border-subtle shadow-md pointer-events-auto overflow-x-auto max-w-full">
            {(
              [
                { id: 'gate', label: '1. Gate / Entrance' },
                { id: 'living', label: '2. Living Atrium' },
                { id: 'kitchen', label: '3. Modular Kitchen' },
                { id: 'master', label: '4. Master Suite' },
                { id: 'bedroom2', label: '5. Second Bed' },
                { id: 'bathroom', label: '6. Luxury Bath' }
              ] as { id: RoomId; label: string }[]
            ).map((r) => (
              <button
                key={r.id}
                onClick={() => navigateToRoom(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  activeRoom === r.id
                    ? 'bg-forest-700 text-white shadow-soft'
                    : 'text-charcoal-600 hover:text-charcoal-900 hover:bg-ivory-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2D Interactive Minimap (Bottom-Right) */}
        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-border-subtle shadow-lg w-64 pointer-events-auto">
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-border-subtle text-[11px] font-bold text-charcoal-800">
            <span className="flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-forest-700" />
              <span>2BHK Architectural Floorplan</span>
            </span>
            <span className="text-[10px] text-forest-700 bg-forest-50 px-1.5 py-0.5 rounded">
              Interactive
            </span>
          </div>

          {/* Minimap Grid */}
          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-medium text-center">
            <button
              onClick={() => navigateToRoom('master')}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                activeRoom === 'master'
                  ? 'bg-forest-700 text-white border-forest-700 font-bold ring-2 ring-forest-300'
                  : 'bg-ivory-50 text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              Master Suite
              <span className="block text-[8px] opacity-80">16×14 ft</span>
            </button>

            <button
              onClick={() => navigateToRoom('bedroom2')}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                activeRoom === 'bedroom2'
                  ? 'bg-forest-700 text-white border-forest-700 font-bold ring-2 ring-forest-300'
                  : 'bg-ivory-50 text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              Second Bedroom
              <span className="block text-[8px] opacity-80">12×11 ft</span>
            </button>

            <button
              onClick={() => navigateToRoom('living')}
              className={`col-span-1 p-2.5 rounded-lg border transition-all cursor-pointer ${
                activeRoom === 'living'
                  ? 'bg-forest-700 text-white border-forest-700 font-bold ring-2 ring-forest-300'
                  : 'bg-ivory-50 text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              Living Atrium
              <span className="block text-[8px] opacity-80">20ft Ceiling</span>
            </button>

            <button
              onClick={() => navigateToRoom('kitchen')}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                activeRoom === 'kitchen'
                  ? 'bg-forest-700 text-white border-forest-700 font-bold ring-2 ring-forest-300'
                  : 'bg-ivory-50 text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              Modular Kitchen
              <span className="block text-[8px] opacity-80">Island Counter</span>
            </button>

            <button
              onClick={() => navigateToRoom('bathroom')}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                activeRoom === 'bathroom'
                  ? 'bg-forest-700 text-white border-forest-700 font-bold ring-2 ring-forest-300'
                  : 'bg-ivory-50 text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              En-Suite Bath
            </button>

            <button
              onClick={() => navigateToRoom('gate')}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                activeRoom === 'gate'
                  ? 'bg-amber-600 text-white border-amber-600 font-bold ring-2 ring-amber-300'
                  : 'bg-ivory-50 text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              Main Gate {gateOpen ? '(Open)' : '(Closed)'}
            </button>
          </div>
          <p className="text-[9px] text-charcoal-400 mt-2 text-center">
            Click any zone on minimap to teleport
          </p>
        </div>

        {/* Architectural Specs Badge (Bottom-Left) */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-border-subtle shadow-md text-xs space-y-1 pointer-events-none hidden sm:block">
          <span className="font-bold text-charcoal-900 block text-[11px] mb-1">
            Zone Specifications:
          </span>
          {currentPreset.features.map((feat, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-charcoal-700 text-[11px]">
              <Check className="w-3.5 h-3.5 text-forest-700 shrink-0" />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Material & Lighting Customization Toolbar */}
      <div className="p-6 bg-ivory-50 border-t border-border-subtle grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
        {/* Wall Paint Swatches */}
        <div>
          <label className="font-bold uppercase tracking-wider text-charcoal-700 block mb-2">
            Wall Color Finish:
          </label>
          <div className="flex items-center gap-2">
            {[
              { name: 'Warm Beige', hex: '#F4ECE1' },
              { name: 'Pure Ivory', hex: '#FFFFFF' },
              { name: 'Soft Greige', hex: '#DDD7CC' },
              { name: 'Sage Green', hex: '#DEE8E1' }
            ].map((p) => (
              <button
                key={p.hex}
                title={p.name}
                onClick={() => {
                  setConfig({ ...config, wallColor: p.hex, wallName: p.name });
                  setQuickNotification(`Applied wall shade: ${p.name}`);
                }}
                className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                  config.wallColor === p.hex
                    ? 'border-forest-700 scale-110 shadow-sm'
                    : 'border-border-medium hover:scale-105'
                }`}
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>
          <span className="text-[11px] text-charcoal-500 block mt-1.5">{config.wallName}</span>
        </div>

        {/* Flooring Selector */}
        <div>
          <label className="font-bold uppercase tracking-wider text-charcoal-700 block mb-2">
            Flooring Material:
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setConfig({
                  ...config,
                  floorType: 'marble',
                  floorColor: '#F5F5F7',
                  floorName: 'White Italian Marble'
                });
                setQuickNotification('Flooring set to White Italian Marble');
              }}
              className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                config.floorType === 'marble'
                  ? 'bg-forest-700 text-white border-forest-700'
                  : 'bg-white text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              Italian Marble
            </button>
            <button
              onClick={() => {
                setConfig({
                  ...config,
                  floorType: 'wood',
                  floorColor: '#8C6747',
                  floorName: 'Warm Oak Hardwood'
                });
                setQuickNotification('Flooring set to Warm Oak Hardwood');
              }}
              className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                config.floorType === 'wood'
                  ? 'bg-forest-700 text-white border-forest-700'
                  : 'bg-white text-charcoal-700 border-border-subtle hover:bg-ivory-100'
              }`}
            >
              Oak Wood
            </button>
          </div>
          <span className="text-[11px] text-charcoal-500 block mt-1.5">{config.floorName}</span>
        </div>

        {/* Lighting Temp */}
        <div>
          <label className="font-bold uppercase tracking-wider text-charcoal-700 block mb-2">
            Lighting Ambiance:
          </label>
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'warm', label: 'Warm 2700K' },
                { id: 'neutral', label: 'Neutral 4000K' },
                { id: 'daylight', label: 'Daylight 6000K' }
              ] as const
            ).map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  setConfig({ ...config, lightingTemp: l.id });
                  setQuickNotification(`Lighting ambiance set to ${l.label}`);
                }}
                className={`px-2.5 py-1.5 rounded-lg border font-semibold text-[11px] cursor-pointer ${
                  config.lightingTemp === l.id
                    ? 'bg-forest-700 text-white border-forest-700'
                    : 'bg-white text-charcoal-700 border-border-subtle hover:bg-ivory-100'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chandelier Glow Toggle */}
        <div>
          <label className="font-bold uppercase tracking-wider text-charcoal-700 block mb-2">
            Atrium Chandelier:
          </label>
          <button
            onClick={() => {
              setConfig({ ...config, chandelierGlow: !config.chandelierGlow });
              setQuickNotification(
                !config.chandelierGlow
                  ? 'Atrium Chandelier illuminated'
                  : 'Atrium Chandelier dimmed'
              );
            }}
            className={`px-4 py-1.5 rounded-lg border font-semibold cursor-pointer ${
              config.chandelierGlow
                ? 'bg-forest-700 text-white border-forest-700'
                : 'bg-white text-charcoal-700 border-border-subtle hover:bg-ivory-100'
            }`}
          >
            {config.chandelierGlow ? '✓ Chandelier Glow ON' : 'Turn OFF Glow'}
          </button>
        </div>
      </div>
    </div>
  );
}
