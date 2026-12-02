'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { 
  Compass, 
  Maximize2, 
  Minimize2, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Navigation, 
  CheckCircle2, 
  ShieldCheck, 
  MapPin, 
  Info, 
  Eye, 
  Calendar, 
  ArrowRight,
  Layers,
  Sparkles,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { ApiPlot, ApiVentureMedia } from '@/services/api';

export interface PanoramaNode {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  plotNumber?: string;
  imageUrl: string;
  defaultPitch?: number;
  defaultYaw?: number;
  mapCoords: { x: number; y: number }; // percentage on minimap
  hotspots: Array<{
    targetId: string;
    label: string;
    sublabel?: string;
    pitch: number;
    yaw: number;
  }>;
}

// Authentic Indian Plotted Development Panoramas
const DEFAULT_PANORAMA_NODES: Record<string, PanoramaNode> = {
  pano_entrance: {
    id: 'pano_entrance',
    title: 'Venture Entrance & Security Gatehouse',
    subtitle: '60ft Monumental Entrance Arch · 24/7 RFID Security Desk',
    category: 'ENTRANCE',
    imageUrl: '/ventures/celestial-greens/pano_entrance.png',
    defaultPitch: 0,
    defaultYaw: 0,
    mapCoords: { x: 50, y: 88 },
    hotspots: [
      {
        targetId: 'pano_main_junction',
        label: 'Walk to 60ft Main Avenue Junction',
        sublabel: '75 meters ahead',
        pitch: -4,
        yaw: 0
      }
    ]
  },
  pano_main_junction: {
    id: 'pano_main_junction',
    title: '60ft Central Avenue & 40ft Sector Road Cross-Junction',
    subtitle: 'Blacktop Asphalt Avenues · Kerbstones & Solar Illumination',
    category: 'ROADS_INFRA',
    imageUrl: '/ventures/celestial-greens/pano_main_junction.png',
    defaultPitch: -2,
    defaultYaw: 0,
    mapCoords: { x: 50, y: 52 },
    hotspots: [
      {
        targetId: 'pano_entrance',
        label: 'Return to Security Gatehouse',
        sublabel: 'South Entrance',
        pitch: -3,
        yaw: 180
      },
      {
        targetId: 'pano_plot_42',
        label: 'Step into Plot #42 (200 sq. yd.)',
        sublabel: 'East Facing · Survey Stone P-42',
        pitch: -5,
        yaw: 85
      },
      {
        targetId: 'pano_plot_01',
        label: 'Walk to Plot #01 (Corner Parcel)',
        sublabel: '60ft × 40ft Junction',
        pitch: -4,
        yaw: -75
      }
    ]
  },
  pano_plot_42: {
    id: 'pano_plot_42',
    title: 'Standing Inside Plot #42 (200 sq. yd.)',
    subtitle: 'Authentic Demarcation Stone P-42 · East Facing · 40ft Road',
    category: 'PLOT_SPECIFIC',
    plotNumber: '42',
    imageUrl: '/ventures/celestial-greens/pano_plot_42.png',
    defaultPitch: -5,
    defaultYaw: 0,
    mapCoords: { x: 75, y: 40 },
    hotspots: [
      {
        targetId: 'pano_main_junction',
        label: 'Walk out to 40ft Sector Road Junction',
        sublabel: 'Main Avenue Access',
        pitch: -6,
        yaw: 180
      },
      {
        targetId: 'pano_plot_01',
        label: 'View Adjacent Corner Parcel (Plot #01)',
        sublabel: 'West Sector',
        pitch: -3,
        yaw: -110
      }
    ]
  },
  pano_plot_01: {
    id: 'pano_plot_01',
    title: 'Standing Inside Plot #01 (240 sq. yd. Corner)',
    subtitle: 'Dual Road Frontage (60ft & 40ft) · Survey Stone P-01',
    category: 'PLOT_SPECIFIC',
    plotNumber: '01',
    imageUrl: '/ventures/celestial-greens/pano_plot_01.png',
    defaultPitch: -4,
    defaultYaw: 0,
    mapCoords: { x: 25, y: 35 },
    hotspots: [
      {
        targetId: 'pano_main_junction',
        label: 'Return to Central Avenue Junction',
        sublabel: 'East Access',
        pitch: -5,
        yaw: 90
      },
      {
        targetId: 'pano_plot_42',
        label: 'Navigate to Plot #42',
        sublabel: 'East Facing Standard Parcel',
        pitch: -4,
        yaw: 70
      }
    ]
  }
};

interface Plot360ViewerProps {
  ventureName?: string;
  reraNumber?: string;
  selectedPlotId?: string | null;
  plots?: ApiPlot[];
  onSelectPlot?: (plot: ApiPlot) => void;
  onBookPlot?: (plot: ApiPlot) => void;
  onScheduleSiteVisit?: (plotId?: string) => void;
  onBackToDetails?: () => void;
}

export function Plot360Viewer({
  ventureName = 'Aura Celestial Greens',
  reraNumber = 'P02400004921',
  selectedPlotId,
  plots = [],
  onSelectPlot,
  onBookPlot,
  onScheduleSiteVisit,
  onBackToDetails
}: Plot360ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sphereMeshRef = useRef<THREE.Mesh | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Active Panorama Node & View Mode
  const [currentNodeId, setCurrentNodeId] = useState<string>('pano_plot_42');
  const [currentNode, setCurrentNode] = useState<PanoramaNode>(DEFAULT_PANORAMA_NODES.pano_plot_42);
  const [displayMode, setDisplayMode] = useState<'PANORAMA' | 'STREET_VIEW'>('PANORAMA');
  const [isLoadingTexture, setIsLoadingTexture] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(false);
  const [viewFov, setViewFov] = useState<number>(70);
  const [unsupportedPlot, setUnsupportedPlot] = useState<{ plotNumber: string; plotId: string } | null>(null);

  // Rotation angles in degrees
  const latRef = useRef<number>(0);
  const lonRef = useRef<number>(0);
  const [currentYawDisplay, setCurrentYawDisplay] = useState<number>(0);

  // Interaction tracking
  const isPointerDownRef = useRef<boolean>(false);
  const onPointerDownMouseXRef = useRef<number>(0);
  const onPointerDownMouseYRef = useRef<number>(0);
  const onPointerDownLonRef = useRef<number>(0);
  const onPointerDownLatRef = useRef<number>(0);

  // Screen-projected hotspots
  const [screenHotspots, setScreenHotspots] = useState<
    Array<{
      targetId: string;
      label: string;
      sublabel?: string;
      screenX: number;
      screenY: number;
      visible: boolean;
    }>
  >([]);

  // Find Plot #42 object from plots list
  const plot42 = plots.find(p => p.plot_number === '42' || p.id === 'plt_cg_42');
  const activePlotData = plots.find(p => p.id === selectedPlotId);

  // Handle selectedPlotId changes from parent
  useEffect(() => {
    if (!selectedPlotId) return;

    if (selectedPlotId === 'plt_cg_42' || selectedPlotId.includes('42')) {
      setCurrentNodeId('pano_plot_42');
      setUnsupportedPlot(null);
    } else if (selectedPlotId === 'plt_cg_01' || selectedPlotId.includes('01')) {
      setCurrentNodeId('pano_plot_01');
      setUnsupportedPlot(null);
    } else {
      const found = plots.find(p => p.id === selectedPlotId);
      if (found) {
        setUnsupportedPlot({
          plotNumber: found.plot_number,
          plotId: found.id
        });
      }
    }
  }, [selectedPlotId, plots]);

  // Update current node whenever currentNodeId changes
  useEffect(() => {
    const node = DEFAULT_PANORAMA_NODES[currentNodeId];
    if (node) {
      setCurrentNode(node);
      latRef.current = node.defaultPitch || 0;
      lonRef.current = node.defaultYaw || 0;
      loadPanoramaTexture(node.imageUrl);
    }
  }, [currentNodeId]);

  // Load equirectangular texture into Three.js sphere
  const loadPanoramaTexture = useCallback((imageUrl: string) => {
    if (!sphereMeshRef.current) return;
    setIsLoadingTexture(true);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      imageUrl,
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;

        if (sphereMeshRef.current) {
          const material = sphereMeshRef.current.material as THREE.MeshBasicMaterial;
          if (material.map) {
            material.map.dispose();
          }
          material.map = texture;
          material.needsUpdate = true;
        }
        setIsLoadingTexture(false);
      },
      undefined,
      (err) => {
        console.warn('Failed to load 360 panorama texture:', err);
        setIsLoadingTexture(false);
      }
    );
  }, []);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 550;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(70, width / height, 1, 1200);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    rendererRef.current = renderer;

    // 4. Inverted Sphere for Equirectangular Projection
    // Standard 360 sphere radius 500
    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1); // Invert so normals face inside the sphere

    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    sphereMeshRef.current = mesh;

    // Initial load
    loadPanoramaTexture(currentNode.imageUrl);

    // 5. Animation Loop
    let lastTime = performance.now();
    const animate = (currentTime: number) => {
      animationFrameRef.current = requestAnimationFrame(animate);

      if (isAutoRotating) {
        const delta = (currentTime - lastTime) * 0.001;
        lonRef.current += 5 * delta;
      }
      lastTime = currentTime;

      // Clamp latitude (pitch) to prevent polar gimbal flipping
      latRef.current = Math.max(-85, Math.min(85, latRef.current));

      const phi = THREE.MathUtils.degToRad(90 - latRef.current);
      const theta = THREE.MathUtils.degToRad(lonRef.current);

      const targetX = 500 * Math.sin(phi) * Math.cos(theta);
      const targetY = 500 * Math.cos(phi);
      const targetZ = 500 * Math.sin(phi) * Math.sin(theta);

      camera.lookAt(targetX, targetY, targetZ);
      renderer.render(scene, camera);

      // Update screen-projected hotspot coordinates
      if (currentNode && containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight;

        const updated = currentNode.hotspots.map((hs) => {
          const hsPhi = THREE.MathUtils.degToRad(90 - hs.pitch);
          const hsTheta = THREE.MathUtils.degToRad(hs.yaw);

          const hsVector = new THREE.Vector3(
            -450 * Math.sin(hsPhi) * Math.cos(hsTheta),
            450 * Math.cos(hsPhi),
            450 * Math.sin(hsPhi) * Math.sin(hsTheta)
          );

          // Check if hotspot is in front of the camera
          const camDirection = new THREE.Vector3();
          camera.getWorldDirection(camDirection);
          const isFront = hsVector.dot(camDirection) > 0;

          // Project 3D sphere coordinate to 2D screen coordinate
          hsVector.project(camera);

          const screenX = ((hsVector.x + 1) * containerWidth) / 2;
          const screenY = ((-hsVector.y + 1) * containerHeight) / 2;

          return {
            targetId: hs.targetId,
            label: hs.label,
            sublabel: hs.sublabel,
            screenX,
            screenY,
            visible: isFront && screenX >= 20 && screenX <= containerWidth - 20 && screenY >= 20 && screenY <= containerHeight - 20
          };
        });

        setScreenHotspots(updated);
      }

      // Update displayed compass yaw
      const normalizedYaw = ((lonRef.current % 360) + 360) % 360;
      setCurrentYawDisplay(Math.round(normalizedYaw));
    };

    animate(performance.now());

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (sphereMeshRef.current) {
        sphereMeshRef.current.geometry.dispose();
        const mat = sphereMeshRef.current.material as THREE.MeshBasicMaterial;
        if (mat.map) mat.map.dispose();
        mat.dispose();
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, [loadPanoramaTexture, currentNode, isAutoRotating]);

  // Pointer Interaction Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    isPointerDownRef.current = true;
    onPointerDownMouseXRef.current = e.clientX;
    onPointerDownMouseYRef.current = e.clientY;
    onPointerDownLonRef.current = lonRef.current;
    onPointerDownLatRef.current = latRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDownRef.current) return;
    const deltaX = e.clientX - onPointerDownMouseXRef.current;
    const deltaY = e.clientY - onPointerDownMouseYRef.current;

    // Smooth drag sensitivity
    lonRef.current = onPointerDownLonRef.current - deltaX * 0.15;
    latRef.current = onPointerDownLatRef.current + deltaY * 0.15;
  };

  const handlePointerUp = () => {
    isPointerDownRef.current = false;
  };

  // Zoom Wheel Handler
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (!cameraRef.current) return;
    const nextFov = Math.max(35, Math.min(85, cameraRef.current.fov + e.deltaY * 0.05));
    cameraRef.current.fov = nextFov;
    cameraRef.current.updateProjectionMatrix();
    setViewFov(Math.round(nextFov));
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (!cameraRef.current) return;
    const delta = direction === 'in' ? -10 : 10;
    const nextFov = Math.max(35, Math.min(85, cameraRef.current.fov + delta));
    cameraRef.current.fov = nextFov;
    cameraRef.current.updateProjectionMatrix();
    setViewFov(Math.round(nextFov));
  };

  const handleResetView = () => {
    latRef.current = currentNode.defaultPitch || 0;
    lonRef.current = currentNode.defaultYaw || 0;
    if (cameraRef.current) {
      cameraRef.current.fov = 70;
      cameraRef.current.updateProjectionMatrix();
      setViewFov(70);
    }
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleNavigateToNode = (targetId: string) => {
    if (DEFAULT_PANORAMA_NODES[targetId]) {
      setCurrentNodeId(targetId);
      setUnsupportedPlot(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden transition-all duration-200">
      {/* 1. Clean, Minimal Header with Venture Info, Mode Switcher & Back Button */}
      <div className="p-4 sm:p-5 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-200">
              <Compass className="w-3.5 h-3.5 text-emerald-700 animate-spin-slow" />
              <span>360° Virtual Plotted Development Walkthrough</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>TG-RERA: {reraNumber}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              <MapPin className="w-3 h-3 text-amber-600" />
              <span>{ventureName}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <h3 className="text-lg sm:text-xl font-bold font-serif text-stone-900">
              {displayMode === 'PANORAMA'
                ? currentNode.title
                : 'Google Maps Street View — Mokila Highway Approach'}
            </h3>
            {currentNode.plotNumber && displayMode === 'PANORAMA' && (
              <span className="px-2 py-0.5 text-xs font-bold rounded-md bg-emerald-800 text-white font-mono">
                Plot #{currentNode.plotNumber}
              </span>
            )}
          </div>
          <p className="text-xs text-stone-600">
            {displayMode === 'PANORAMA'
              ? 'Genuine 360° spherical photography of surveyed land, road networks, and natural surroundings.'
              : 'Actual Google Maps street-level perspective along the Mokila - Shankarpally Highway corridor.'}
          </p>
        </div>

        {/* Header Actions: View Mode Switcher + Back to Property Details */}
        <div className="flex items-center gap-2 flex-wrap self-start md:self-center">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-stone-100 border border-stone-200 text-xs font-semibold">
            <button
              onClick={() => setDisplayMode('PANORAMA')}
              data-testid="mode-panorama-btn"
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                displayMode === 'PANORAMA'
                  ? 'bg-emerald-800 text-white shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>360° Site View</span>
            </button>
            <button
              onClick={() => setDisplayMode('STREET_VIEW')}
              data-testid="mode-streetview-btn"
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                displayMode === 'STREET_VIEW'
                  ? 'bg-emerald-800 text-white shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Google Street View</span>
            </button>
          </div>

          {/* External Street View Link */}
          <a
            href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.4318,78.1865"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="street-view-external-btn"
            title="Open Google Street View for Mokila - Shankarpally Highway"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-semibold transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 text-blue-600" />
            <span>Nearby Street View (External GIS Coverage)</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>

          {/* Back to Property Details Button */}
          <button
            onClick={() => {
              if (onBackToDetails) {
                onBackToDetails();
              } else {
                const el = document.getElementById('property-detail-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            data-testid="back-to-property-details-btn"
            className="px-3.5 py-1.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>Back to Property Details</span>
          </button>
        </div>
      </div>

      {/* 2. Main Viewport Stage */}
      <div 
        ref={containerRef}
        data-testid="viewer-360-container"
        className="relative w-full h-[520px] md:h-[600px] bg-stone-950 select-none overflow-hidden"
      >
        {displayMode === 'PANORAMA' ? (
          /* True 360 Photographic Equirectangular Viewport */
          <div
            className="w-full h-full cursor-grab active:cursor-grabbing relative"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onWheel={handleWheel}
          >
            {/* Three.js WebGL Canvas */}
            <canvas ref={canvasRef} className="w-full h-full block" />

            {/* Texture Loading Overlay */}
            {isLoadingTexture && (
              <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex flex-col items-center justify-center text-white z-20 pointer-events-none transition-opacity">
                <div className="w-10 h-10 border-3 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin mb-3" />
                <p className="text-xs font-semibold tracking-wide">Loading Photographic 360° Panorama...</p>
                <p className="text-[11px] text-stone-300 mt-0.5">Real surveyed land, trees & road infrastructure</p>
              </div>
            )}

            {/* Sleek Minimal Cadastral Minimap (Top-Right) */}
            <div className="absolute top-4 right-4 z-20 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 text-stone-900 shadow-md border border-stone-200/90 w-44 pointer-events-auto">
              <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-stone-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                  <Layers className="w-3 h-3 text-emerald-700" />
                  <span>Venture Cadastral Minimap</span>
                </span>
                <span className="text-[9px] font-mono text-stone-500">TG-RERA</span>
              </div>

              <div className="relative w-full h-24 bg-stone-50 rounded-xl border border-stone-200 overflow-hidden">
                {/* Roads */}
                <div className="absolute inset-x-0 bottom-3 h-2.5 bg-stone-200 border-t border-b border-stone-300" />
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-stone-200 border-l border-r border-stone-300" />

                {/* Plot demarcations */}
                <div className="absolute top-1.5 right-2 px-1.5 py-0.5 border border-emerald-500 bg-emerald-50 rounded text-[9px] font-bold text-emerald-800">
                  P-42
                </div>
                <div className="absolute top-1.5 left-2 px-1.5 py-0.5 border border-stone-400 bg-stone-100 rounded text-[9px] font-bold text-stone-600">
                  P-01
                </div>

                {/* Panorama node dots */}
                {Object.values(DEFAULT_PANORAMA_NODES).map((node) => {
                  const isSelected = currentNodeId === node.id;
                  return (
                    <button
                      key={node.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNavigateToNode(node.id);
                      }}
                      style={{
                        left: `${node.mapCoords.x}%`,
                        top: `${node.mapCoords.y}%`,
                        transform: 'translate(-50%, -50%)'
                      }}
                      title={node.title}
                      className="absolute p-0.5 rounded-full z-10 cursor-pointer"
                    >
                      <div className={`w-3 h-3 rounded-full border border-white flex items-center justify-center ${
                        isSelected ? 'bg-amber-400 ring-2 ring-amber-300' : 'bg-emerald-600 hover:bg-emerald-500'
                      }`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Location Navigation Pills (Bottom-Left) */}
            <div className="absolute bottom-5 left-4 z-20 flex items-center gap-1.5 flex-wrap max-w-[80%]">
              {Object.values(DEFAULT_PANORAMA_NODES).map((node) => {
                const isActive = currentNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNavigateToNode(node.id);
                    }}
                    data-testid={`node-${node.id}`}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-700 text-white ring-2 ring-emerald-400/50'
                        : 'bg-stone-900/80 hover:bg-stone-900 text-stone-200 border border-stone-700/60'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-amber-300' : 'bg-emerald-400'}`} />
                    <span>{node.plotNumber ? `Plot #${node.plotNumber}` : node.title.split('&')[0].trim()}</span>
                  </button>
                );
              })}
            </div>

            {/* Floating Minimal Controls Bar (Bottom-Right) */}
            <div className="absolute bottom-5 right-4 z-20 flex items-center gap-1 bg-stone-900/85 backdrop-blur-md px-2.5 py-1.5 rounded-full text-white shadow-xl border border-stone-700/80">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleZoom('in');
                }}
                data-testid="zoom-in-360"
                title="Zoom In"
                className="p-2 hover:bg-stone-800 rounded-full text-stone-200 hover:text-white transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleZoom('out');
                }}
                data-testid="zoom-out-360"
                title="Zoom Out"
                className="p-2 hover:bg-stone-800 rounded-full text-stone-200 hover:text-white transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <div className="w-px h-3.5 bg-stone-700 mx-0.5" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetView();
                }}
                data-testid="reset-view-360"
                title="Reset View"
                className="p-2 hover:bg-stone-800 rounded-full text-stone-200 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsAutoRotating(!isAutoRotating);
                }}
                data-testid="auto-rotate-360"
                title={isAutoRotating ? 'Pause Rotation' : 'Auto 360 Rotation'}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  isAutoRotating ? 'bg-emerald-600 text-white' : 'hover:bg-stone-800 text-stone-200'
                }`}
              >
                <Compass className="w-4 h-4" />
              </button>
              <div className="w-px h-3.5 bg-stone-700 mx-0.5" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleFullscreen();
                }}
                data-testid="fullscreen-360"
                title={isFullscreen ? 'Exit Fullscreen' : 'View Fullscreen'}
                className="p-2 hover:bg-stone-800 rounded-full text-stone-200 hover:text-white transition-colors cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ) : (
          /* Google Street View Embedded Interactive Layer */
          <div className="w-full h-full relative bg-stone-900 flex flex-col">
            <iframe
              src="https://maps.google.com/maps?q=17.4318,78.1865&layer=c&cbll=17.4318,78.1865&cbp=11,0,0,0,0&output=svembed"
              className="w-full h-full border-0 flex-1"
              allowFullScreen
              loading="lazy"
              title="Google Maps Street View — Mokila Approach Road"
            />
            {/* Attribution Banner */}
            <div className="p-3 bg-stone-900/95 border-t border-stone-800 text-stone-300 text-xs flex flex-wrap items-center justify-between gap-2 z-10">
              <div className="flex items-center gap-2">
                <Navigation className="w-3.5 h-3.5 text-blue-400" />
                <span>
                  <strong>Google Maps Street View:</strong> Mokila - Shankarpally Highway Corridor (17.4318° N, 78.1865° E)
                </span>
              </div>
              <span className="text-[10px] text-stone-400">
                © Google Maps • Public approach road imagery adjacent to venture gatehouse; not interior plot.
              </span>
            </div>
          </div>
        )}

        {/* Unsupported Plot Honest Notice Toast */}
        {unsupportedPlot && (
          <div className="absolute top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-30 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-amber-300 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-stone-900">
                  Plot #{unsupportedPlot.plotNumber} 360° Imagery Status
                </h4>
                <p className="text-[11px] text-stone-600 leading-relaxed">
                  360° spherical imagery is not captured for Plot #{unsupportedPlot.plotNumber} yet. On-site surveyors capture 360° photography in verified phases.
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={() => handleNavigateToNode('pano_plot_42')}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View Nearest Captured (Plot #42)</span>
                  </button>
                  <button
                    onClick={() => setUnsupportedPlot(null)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium text-stone-500 hover:text-stone-800"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Detailed Plot #42 Real Estate Specifications & Action HUD */}
      {currentNodeId === 'pano_plot_42' && (
        <div className="p-4 sm:p-6 bg-gradient-to-r from-emerald-50/50 via-white to-stone-50 border-t border-stone-200/90">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-800 text-white shadow-xs">
                  Active 360° Plot Inspection: Plot #42
                </span>
                <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Status: AVAILABLE
                </span>
                <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200">
                  Facing: East Facing (Vaastu Compliant)
                </span>
                <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200">
                  Survey Stone: P-42 Planted & Leveled
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="p-2.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">Plot Size</span>
                  <span className="text-sm sm:text-base font-bold text-stone-900">200 sq. yd.</span>
                  <span className="text-[10px] text-stone-400 block">36&apos; × 50&apos; Dimensions</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">Road Frontage</span>
                  <span className="text-sm sm:text-base font-bold text-stone-900">40 ft Wide</span>
                  <span className="text-[10px] text-stone-400 block">Blacktop Avenue</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">Rate / Sq. Yard</span>
                  <span className="text-sm sm:text-base font-bold text-emerald-800">₹25,000</span>
                  <span className="text-[10px] text-stone-400 block">All-Inclusive Base</span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 shadow-2xs">
                  <span className="text-[10px] text-emerald-800 uppercase font-bold block">Total Agreed Price</span>
                  <span className="text-sm sm:text-base font-extrabold text-emerald-950 font-mono">₹50,00,000</span>
                  <span className="text-[10px] text-emerald-700 block font-medium">200 sq. yd. × ₹25,000</span>
                </div>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch lg:items-center gap-3 shrink-0">
              <button
                onClick={() => {
                  if (plot42 && onBookPlot) {
                    onBookPlot(plot42);
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Book Plot #42 (₹50,000 Token)</span>
              </button>

              <button
                onClick={() => {
                  if (onScheduleSiteVisit) {
                    onScheduleSiteVisit(plot42?.id || 'plt_cg_42');
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 font-semibold text-xs shadow-2xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span>Book Site Visit with Pickup</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
