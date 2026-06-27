import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Aperture,
  AudioWaveform,
  CircleDot,
  Crosshair,
  Gauge,
  Layers3,
  Power,
  Radar,
  Sparkles,
} from "lucide-react";
import gsap from "gsap";
import * as THREE from "three";

const MODES = [
  {
    name: "Pulse",
    icon: Activity,
    color: "#47f5d6",
    hot: "#ff4f8b",
    speed: 0.86,
    label: "REACTOR ONLINE",
  },
  {
    name: "Bloom",
    icon: Sparkles,
    color: "#fff06a",
    hot: "#40a9ff",
    speed: 1.18,
    label: "LIGHTFIELD OPEN",
  },
  {
    name: "Zero",
    icon: Crosshair,
    color: "#ff5a3d",
    hot: "#b1ff67",
    speed: 1.46,
    label: "GRAVITY LOCK",
  },
];

const CHAPTERS = [
  {
    kicker: "01 / WAKE",
    title: "IGNITION",
    copy: "第一屏只是开机。继续往下，镜头会推进，粒子会拉伸，整个界面开始失重。",
    mode: 0,
    signal: "REACTOR ONLINE",
    meta: ["CORE 91%", "FLOW 1.8 TW", "SYNC 0.82"],
  },
  {
    kicker: "02 / DESCENT",
    title: "DATA FALL",
    copy: "滚动进入数据坠落层，HUD 重新排布，光束和轨道被拉成长距离的扫描通道。",
    mode: 1,
    signal: "LIGHTFIELD OPEN",
    meta: ["CORE 94%", "FLOW 2.5 TW", "SYNC 0.89"],
  },
  {
    kicker: "03 / COLLISION",
    title: "WARP FIELD",
    copy: "中段进入高速场，背景、线框、粒子和数据带同步冲刺，像穿过一个视觉反应堆。",
    mode: 2,
    signal: "GRAVITY LOCK",
    meta: ["CORE 98%", "FLOW 3.2 TW", "SYNC 0.96"],
  },
  {
    kicker: "04 / BLOOM",
    title: "AFTERIMAGE",
    copy: "画面反向扩散，界面模块悬浮在不同深度上，滚动变成一次空间切换。",
    mode: 1,
    signal: "ECHO BLOOM",
    meta: ["CORE 95%", "FLOW 2.9 TW", "SYNC 0.91"],
  },
  {
    kicker: "05 / LAUNCH",
    title: "OVERRIDE",
    copy: "最后一段把所有视觉层压到同一个启动瞬间，能量核心进入超载状态。",
    mode: 0,
    signal: "SYSTEM ARMED",
    meta: ["CORE 100%", "FLOW 4.7 TW", "SYNC 1.00"],
  },
];

function createParticleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.34, "rgba(255,255,255,.72)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  return new THREE.CanvasTexture(canvas);
}

function NexusScene({ mode, burst, progress, sectionIndex }) {
  const mountRef = useRef(null);
  const stateRef = useRef(null);
  const modeRef = useRef(mode);
  const burstRef = useRef(0);
  const progressRef = useRef(progress);
  const sectionRef = useRef(sectionIndex);

  useEffect(() => {
    progressRef.current = progress;
    sectionRef.current = sectionIndex;
  }, [progress, sectionIndex]);

  useEffect(() => {
    modeRef.current = mode;
    if (!stateRef.current) return;
    const nextColor = new THREE.Color(mode.color);
    const nextHot = new THREE.Color(mode.hot);
    const { coreMaterial, shellMaterial, particleMaterial, beamMaterial, tunnelMaterial, pointA, pointB } =
      stateRef.current;

    gsap.to(coreMaterial.color, { ...nextColor, duration: 0.55, ease: "power2.out" });
    gsap.to(coreMaterial.emissive, { ...nextColor, duration: 0.55, ease: "power2.out" });
    gsap.to(shellMaterial.color, { ...nextHot, duration: 0.55, ease: "power2.out" });
    gsap.to(particleMaterial.color, { ...nextColor, duration: 0.55, ease: "power2.out" });
    gsap.to(beamMaterial.color, { ...nextHot, duration: 0.55, ease: "power2.out" });
    gsap.to(tunnelMaterial.color, { ...nextColor, duration: 0.55, ease: "power2.out" });
    pointA.color.copy(nextColor);
    pointB.color.copy(nextHot);
  }, [mode]);

  useEffect(() => {
    burstRef.current = 1;
    gsap.to(burstRef, { current: 0, duration: 1.25, ease: "expo.out" });
  }, [burst]);

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
    camera.position.set(0, 0.2, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const coreGeometry = new THREE.IcosahedronGeometry(1.1, 8);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: modeRef.current.color,
      emissive: modeRef.current.color,
      emissiveIntensity: 1.55,
      roughness: 0.22,
      metalness: 0.62,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);

    const shellMaterial = new THREE.MeshBasicMaterial({
      color: modeRef.current.hot,
      transparent: true,
      opacity: 0.2,
      wireframe: true,
    });
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.95, 3), shellMaterial);
    group.add(shell);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const rings = [0, 1, 2, 3].map((index) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55 + index * 0.38, 0.008, 12, 220), ringMaterial);
      ring.rotation.set(index * 0.74, index * 0.46, index * 0.32);
      group.add(ring);
      return ring;
    });

    const particleCount = 2600;
    const basePositions = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i += 1) {
      const radius = 2.1 + Math.random() * 4.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      basePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      basePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      basePositions[i * 3 + 2] = radius * Math.cos(phi);
      seeds[i] = Math.random();
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(basePositions.slice(), 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: modeRef.current.color,
      size: 0.044,
      map: createParticleTexture(),
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    group.add(particles);

    const beamGeometry = new THREE.BufferGeometry();
    const beamPositions = new Float32Array(42 * 3);
    for (let i = 0; i < 42; i += 1) {
      const angle = (i / 41) * Math.PI * 2;
      beamPositions[i * 3] = Math.cos(angle) * (1.45 + (i % 5) * 0.42);
      beamPositions[i * 3 + 1] = Math.sin(angle * 2.2) * 0.38;
      beamPositions[i * 3 + 2] = Math.sin(angle) * (1.45 + (i % 5) * 0.42);
    }
    beamGeometry.setAttribute("position", new THREE.BufferAttribute(beamPositions, 3));
    const beamMaterial = new THREE.LineBasicMaterial({
      color: modeRef.current.hot,
      transparent: true,
      opacity: 0.76,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.LineLoop(beamGeometry, beamMaterial);
    group.add(beam);

    const tunnel = new THREE.Group();
    const tunnelMaterial = new THREE.LineBasicMaterial({
      color: modeRef.current.color,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
    });
    for (let i = 0; i < 120; i += 1) {
      const angle = (i / 120) * Math.PI * 2;
      const inner = 1.9 + (i % 7) * 0.16;
      const outer = 8 + (i % 11) * 0.34;
      const z = -5.2 - (i % 14) * 0.22;
      const lineGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(Math.cos(angle) * inner, Math.sin(angle) * inner, z),
        new THREE.Vector3(Math.cos(angle) * outer, Math.sin(angle) * outer, z - 3.4),
      ]);
      tunnel.add(new THREE.Line(lineGeometry, tunnelMaterial));
    }
    scene.add(tunnel);

    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    const pointA = new THREE.PointLight(modeRef.current.color, 24, 13);
    pointA.position.set(2.8, 2.2, 3.5);
    const pointB = new THREE.PointLight(modeRef.current.hot, 18, 13);
    pointB.position.set(-3.4, -1.6, 2.6);
    scene.add(ambient, pointA, pointB);

    const pointer = new THREE.Vector2();
    const clock = new THREE.Clock();

    function resize() {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    function onPointerMove(event) {
      const rect = mount.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = -((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove);
    resize();

    let raf = 0;
    function animate() {
      const t = clock.getElapsedTime();
      const active = modeRef.current;
      const burstValue = burstRef.current;
      const scroll = progressRef.current;
      const phase = sectionRef.current;
      const speed = active.speed;

      core.rotation.x = t * 0.28 * speed + pointer.y * 0.26;
      core.rotation.y = t * (0.42 + scroll * 1.1) * speed + pointer.x * 0.36;
      core.rotation.z = scroll * Math.PI * 1.8;
      core.scale.setScalar(1 + Math.sin(t * 2.6) * 0.04 + burstValue * 0.22 + scroll * 0.42);

      shell.rotation.x = -t * 0.18 * speed;
      shell.rotation.y = t * (0.34 + scroll * 0.9) * speed;
      shell.scale.setScalar(1 + burstValue * 0.32 + phase * 0.1);
      shell.material.opacity = 0.14 + Math.sin(t * 3.2) * 0.045 + burstValue * 0.18 + scroll * 0.12;

      rings.forEach((ring, index) => {
        ring.rotation.x += 0.0025 * (index + 1) * speed * (1 + scroll * 2.2);
        ring.rotation.y -= 0.0018 * (index + 1) * speed * (1 + scroll * 2);
        ring.scale.setScalar(1 + scroll * (0.25 + index * 0.18));
        ring.material.opacity = 0.13 + Math.sin(t * 1.8 + index) * 0.05 + scroll * 0.08;
      });

      const positionAttr = particleGeometry.getAttribute("position");
      for (let i = 0; i < particleCount; i += 1) {
        const offset = i * 3;
        const seed = seeds[i];
        const x = basePositions[offset];
        const y = basePositions[offset + 1];
        const z = basePositions[offset + 2];
        const swirl = t * (0.22 + seed * 0.28 + scroll * 0.7) * speed + burstValue * 1.8;
        const cos = Math.cos(swirl);
        const sin = Math.sin(swirl);
        const stretch = 1 + scroll * (0.35 + seed * 0.8);
        positionAttr.array[offset] = (x * cos - z * sin) * stretch + Math.sin(t + seed * 16) * 0.035;
        positionAttr.array[offset + 1] = y * (1 + scroll * 0.22) + Math.cos(t * 1.4 + seed * 20) * 0.055;
        positionAttr.array[offset + 2] = (x * sin + z * cos) * stretch - scroll * 1.6;
      }
      positionAttr.needsUpdate = true;
      particleMaterial.size = 0.04 + burstValue * 0.026 + scroll * 0.025;

      beam.rotation.y = -t * (0.55 + scroll * 1.7) * speed;
      beam.rotation.z = t * 0.24 * speed + scroll * Math.PI * 2;
      beam.scale.setScalar(1 + burstValue * 0.52 + scroll * 0.75);
      beam.material.opacity = 0.52 + scroll * 0.36;

      tunnel.rotation.z = t * (0.05 + scroll * 0.22);
      tunnel.rotation.x = pointer.y * 0.08;
      tunnel.rotation.y = pointer.x * 0.08;
      tunnel.scale.setScalar(0.8 + scroll * 1.7);
      tunnelMaterial.opacity = Math.max(0.06, scroll * 0.58);

      group.position.x += ((phase % 2 === 0 ? -0.58 : 0.58) * scroll - group.position.x) * 0.035;
      group.position.y += (0.24 - phase * 0.11 - group.position.y) * 0.035;
      camera.position.x += (pointer.x * 0.42 + Math.sin(scroll * Math.PI * 2) * 0.45 - camera.position.x) * 0.04;
      camera.position.y += (pointer.y * 0.28 + 0.2 - scroll * 0.38 - camera.position.y) * 0.04;
      camera.position.z += (7.8 - scroll * 3.35 + Math.sin(phase) * 0.35 - camera.position.z) * 0.035;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    }

    stateRef.current = {
      coreMaterial,
      shellMaterial,
      particleMaterial,
      beamMaterial,
      tunnelMaterial,
      pointA,
      pointB,
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      mount.removeChild(renderer.domElement);
      coreGeometry.dispose();
      shell.geometry.dispose();
      rings.forEach((ring) => ring.geometry.dispose());
      particleGeometry.dispose();
      beamGeometry.dispose();
      tunnel.children.forEach((line) => line.geometry.dispose());
      coreMaterial.dispose();
      shellMaterial.dispose();
      ringMaterial.dispose();
      particleMaterial.map.dispose();
      particleMaterial.dispose();
      beamMaterial.dispose();
      tunnelMaterial.dispose();
      renderer.dispose();
      stateRef.current = null;
    };
  }, []);

  return <div className="scene" ref={mountRef} aria-hidden="true" />;
}

function App() {
  const [active, setActive] = useState(0);
  const [burst, setBurst] = useState(0);
  const [progress, setProgress] = useState(0);
  const [sectionIndex, setSectionIndex] = useState(0);
  const mode = MODES[active];
  const chapter = CHAPTERS[sectionIndex];

  useEffect(() => {
    let ticking = false;

    function updateScrollState() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const nextProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const nextIndex = Math.min(CHAPTERS.length - 1, Math.floor(nextProgress * CHAPTERS.length));
      setProgress(nextProgress);
      setSectionIndex(nextIndex);
      setActive(CHAPTERS[nextIndex].mode);
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    }

    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const telemetry = useMemo(() => {
    return chapter.meta.map((item) => {
      const [key, ...rest] = item.split(" ");
      return [key, rest.join(" ")];
    });
  }, [chapter]);

  function triggerMode(index) {
    setActive(index);
    setBurst((value) => value + 1);
  }

  return (
    <main
      className="app"
      style={{
        "--accent": mode.color,
        "--hot": mode.hot,
        "--scroll": progress,
        "--chapter": sectionIndex,
      }}
    >
      <NexusScene mode={mode} burst={burst} progress={progress} sectionIndex={sectionIndex} />
      <div className="noise" />
      <div className="scanlines" />
      <div className="grid" />
      <div className="scrollBeam" />

      <header className="topbar">
        <div className="brand">
          <CircleDot size={18} />
          <span>NEXUS</span>
        </div>
        <div className="status">
          <Radar size={16} />
          <span>{chapter.signal}</span>
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <Aperture size={17} />
          <span>{chapter.kicker}</span>
        </div>
        <h1>{chapter.title}</h1>
        <p>{chapter.copy}</p>
        <div className="heroActions">
          <button className="ignite" onClick={() => setBurst((value) => value + 1)}>
            <Power size={19} />
            <span>IGNITE</span>
          </button>
          <div className="modeSwitch" aria-label="视觉模式">
            {MODES.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  className={index === active ? "isActive" : ""}
                  onClick={() => triggerMode(index)}
                  title={item.name}
                  aria-label={item.name}
                >
                  <Icon size={18} />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <aside className="telemetry" aria-label="系统状态">
        <div className="panelTitle">
          <Gauge size={16} />
          <span>TELEMETRY</span>
        </div>
        {telemetry.map(([key, value]) => (
          <div className="metric" key={key}>
            <span>{key}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <div className="progressTrack">
          <span style={{ width: `${Math.max(6, progress * 100)}%` }} />
        </div>
      </aside>

      <section className="lowerBand">
        <div className="dataRail">
          {["VECTOR", "PHOTON", "KINETIC", "SIGNAL", "FUSION", "DRIFT", "OVERRIDE"].map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <div className="dock">
          <button title="Layer map" aria-label="Layer map">
            <Layers3 size={18} />
          </button>
          <button title="Waveform" aria-label="Waveform">
            <AudioWaveform size={18} />
          </button>
          <button title="Aperture" aria-label="Aperture">
            <Aperture size={18} />
          </button>
        </div>
      </section>

      <div className="chapters" aria-hidden="true">
        {CHAPTERS.map((item, index) => (
          <section className="chapter" key={item.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
          </section>
        ))}
      </div>
    </main>
  );
}

export default App;
