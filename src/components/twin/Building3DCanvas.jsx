import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const STATUS_COLORS = {
  normal: 0x10b981,
  warning: 0xf59e0b,
  abnormal: 0xef4444,
  offline: 0x64748b,
};

const ROOM_LAYOUT_OFFSETS = [
  [-2.35, -1.65],
  [2.35, -1.65],
  [-2.35, 1.65],
  [2.35, 1.65],
];

export default function Building3DCanvas({
  rooms,
  selectedFloor,
  selectedRoomId,
  exploded,
  onSelectRoom,
  onWebGLError,
  resetSignal,
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const roomMeshesRef = useRef({});
  const floorGroupsRef = useRef({});
  const roomsLatestRef = useRef(rooms);
  const onSelectRoomRef = useRef(onSelectRoom);

  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    roomsLatestRef.current = rooms;
  }, [rooms]);

  useEffect(() => {
    onSelectRoomRef.current = onSelectRoom;
  }, [onSelectRoom]);

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onWebGLError?.();
      return undefined;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09101d);
    scene.fog = new THREE.FogExp2(0x09101d, 0.018);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(13.5, 11.5, 14.5);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 8;
    controls.maxDistance = 32;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.target.set(0, 4.2, 0);
    controlsRef.current = controls;

    // Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.75);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(14, 22, 12);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 0.55);
    rimLight.position.set(-14, 10, -12);
    scene.add(rimLight);

    // Campus ground grid & base pad
    const grid = new THREE.GridHelper(32, 32, 0x1e3a5f, 0x111c2e);
    grid.position.y = -0.15;
    scene.add(grid);

    const baseGeo = new THREE.BoxGeometry(11.6, 0.25, 8.8);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.75,
      metalness: 0.2,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.05;
    scene.add(baseMesh);

    // Build 5 floors with 4 rooms each
    const floorMeshes = {};
    const roomMeshes = {};

    for (let floorNum = 1; floorNum <= 5; floorNum++) {
      const floorGroup = new THREE.Group();
      const baseY = (floorNum - 1) * 1.95;
      floorGroup.position.y = baseY;

      // Floor slab
      const slabGeo = new THREE.BoxGeometry(10.2, 0.16, 7.6);
      const slabMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.6,
        metalness: 0.3,
        transparent: true,
        opacity: 0.92,
      });
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.position.y = 0.08;
      floorGroup.add(slab);

      // Central elevator/corridor core
      const coreGeo = new THREE.BoxGeometry(1.1, 1.4, 5.8);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x172554,
        roughness: 0.5,
        metalness: 0.4,
        transparent: true,
        opacity: 0.6,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.y = 0.86;
      floorGroup.add(core);

      // 4 rooms on this floor
      const floorRooms = roomsLatestRef.current.filter((r) => r.floor === floorNum);
      floorRooms.forEach((room, idx) => {
        const [rx, rz] = ROOM_LAYOUT_OFFSETS[idx % 4];
        const roomGeo = new THREE.BoxGeometry(3.85, 1.32, 2.7);
        const statusColor = STATUS_COLORS[room.status] || STATUS_COLORS.normal;

        const roomMat = new THREE.MeshStandardMaterial({
          color: statusColor,
          emissive: statusColor,
          emissiveIntensity: 0.22,
          roughness: 0.35,
          metalness: 0.15,
          transparent: true,
          opacity: 0.86,
        });

        const roomMesh = new THREE.Mesh(roomGeo, roomMat);
        roomMesh.position.set(rx, 0.84, rz);
        roomMesh.userData = { roomId: room.id, floor: floorNum };

        // Wireframe outline for crisp architectural look
        const edges = new THREE.EdgesGeometry(roomGeo);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.35,
        });
        const wireframe = new THREE.LineSegments(edges, lineMat);
        roomMesh.add(wireframe);

        roomMesh.userData.wireframe = wireframe;
        floorGroup.add(roomMesh);
        roomMeshes[room.id] = roomMesh;
      });

      // Rooftop HVAC & solar crown on Floor 5
      if (floorNum === 5) {
        const roofGeo = new THREE.BoxGeometry(10.3, 0.14, 7.7);
        const roofMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.5,
          metalness: 0.4,
          transparent: true,
          opacity: 0.78,
        });
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.y = 1.62;
        floorGroup.add(roof);

        const hvacGeo = new THREE.BoxGeometry(2.4, 0.5, 1.5);
        const hvacMat = new THREE.MeshStandardMaterial({
          color: 0x06b6d4,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.25,
          roughness: 0.3,
          metalness: 0.5,
        });
        const hvac = new THREE.Mesh(hvacGeo, hvacMat);
        hvac.position.set(-2.4, 1.94, 0);
        floorGroup.add(hvac);

        const solarGeo = new THREE.BoxGeometry(3.6, 0.08, 2.2);
        const solarMat = new THREE.MeshStandardMaterial({
          color: 0x312e81,
          emissive: 0x4f46e5,
          emissiveIntensity: 0.2,
          roughness: 0.2,
          metalness: 0.8,
        });
        const solar = new THREE.Mesh(solarGeo, solarMat);
        solar.position.set(2.2, 1.82, 0);
        solar.rotation.x = -0.15;
        floorGroup.add(solar);
      }

      scene.add(floorGroup);
      floorMeshes[floorNum] = floorGroup;
    }

    floorGroupsRef.current = floorMeshes;
    roomMeshesRef.current = roomMeshes;

    // Raycaster for hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getIntersectedRoom = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const candidates = Object.values(roomMeshesRef.current).filter((m) => m.visible);
      const hits = raycaster.intersectObjects(candidates, false);
      if (hits.length > 0) {
        return hits[0].object.userData.roomId;
      }
      return null;
    };

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const hitRoomId = getIntersectedRoom(e.clientX, e.clientY);
      if (hitRoomId) {
        renderer.domElement.style.cursor = 'pointer';
        const roomData = roomsLatestRef.current.find((r) => r.id === hitRoomId);
        setHoveredRoom(roomData || null);
        setTooltipPos({ x: e.clientX - rect.left + 12, y: e.clientY - rect.top - 10 });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredRoom(null);
      }
    };

    const handlePointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drag
      const hitRoomId = getIntersectedRoom(e.clientX, e.clientY);
      if (hitRoomId) {
        onSelectRoomRef.current?.(hitRoomId);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, [onWebGLError]);

  // Sync room status colors, selection glow, floor isolation, and exploded spacing
  useEffect(() => {
    const roomMeshes = roomMeshesRef.current;
    const floorGroups = floorGroupsRef.current;
    if (!roomMeshes || !floorGroups) return;

    const spacing = exploded ? 2.85 : 1.95;

    for (let floorNum = 1; floorNum <= 5; floorNum++) {
      const group = floorGroups[floorNum];
      if (!group) continue;
      group.position.y = (floorNum - 1) * spacing;

      // Cutaway mode when a specific floor is selected: hide floors above selected floor
      const visible = selectedFloor === 'all' || floorNum <= Number(selectedFloor);
      group.visible = visible;
    }

    rooms.forEach((room) => {
      const mesh = roomMeshes[room.id];
      if (!mesh) return;
      const colorHex = STATUS_COLORS[room.status] || STATUS_COLORS.normal;
      const isSelected = room.id === selectedRoomId;
      const isDimmed = selectedFloor !== 'all' && room.floor !== Number(selectedFloor);

      mesh.visible = selectedFloor === 'all' || room.floor <= Number(selectedFloor);
      mesh.material.color.setHex(colorHex);
      mesh.material.emissive.setHex(isSelected ? 0xffffff : colorHex);
      mesh.material.emissiveIntensity = isSelected ? 0.45 : isDimmed ? 0.08 : 0.24;
      mesh.material.opacity = isSelected ? 0.96 : isDimmed ? 0.28 : 0.84;

      if (mesh.userData.wireframe) {
        mesh.userData.wireframe.material.color.setHex(isSelected ? 0x06b6d4 : 0xe2e8f0);
        mesh.userData.wireframe.material.opacity = isSelected ? 0.95 : isDimmed ? 0.15 : 0.38;
      }
    });
  }, [rooms, selectedFloor, selectedRoomId, exploded]);

  // Smooth camera focus when floor or reset changes
  useEffect(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    if (selectedFloor === 'all') {
      const centerY = exploded ? 5.6 : 4.0;
      camera.position.set(13.5, exploded ? 14.0 : 11.5, 14.5);
      controls.target.set(0, centerY, 0);
    } else {
      const floorNum = Number(selectedFloor);
      const spacing = exploded ? 2.85 : 1.95;
      const targetY = (floorNum - 1) * spacing + 0.8;
      camera.position.set(9.5, targetY + 6.5, 10.5);
      controls.target.set(0, targetY, 0);
    }
    controls.update();
  }, [selectedFloor, exploded, resetSignal]);

  return (
    <div className="relative w-full h-[460px] lg:h-[520px] rounded-xl overflow-hidden bg-[#09101D] border border-slate-400/15">
      <div ref={mountRef} className="w-full h-full" />

      {/* Top-left hint overlay */}
      <div className="pointer-events-none absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-[#0F172A]/85 border border-slate-400/15 text-[11px] text-slate-300">
        Drag to orbit • Scroll to zoom • Click any room block to inspect
      </div>

      {/* Hover Tooltip */}
      {hoveredRoom && (
        <div
          className="pointer-events-none absolute z-20 rounded-lg bg-[#0F172A]/95 border border-slate-400/25 px-3 py-2 shadow-xl text-xs"
          style={{
            left: Math.min(tooltipPos.x, 420),
            top: Math.max(12, tooltipPos.y),
          }}
        >
          <div className="font-semibold text-white">
            Room {hoveredRoom.id} — {hoveredRoom.name}
          </div>
          <div className="text-slate-300 mt-0.5 flex items-center gap-3 font-mono text-[11px]">
            <span>{hoveredRoom.energyConsumption.toFixed(2)} kW</span>
            <span>
              {hoveredRoom.temperature !== null ? `${hoveredRoom.temperature.toFixed(1)}°C` : 'OFFLINE'}
            </span>
            <span>Occ: {hoveredRoom.occupancy}</span>
          </div>
        </div>
      )}
    </div>
  );
}
