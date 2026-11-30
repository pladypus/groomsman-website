"use client";
import {
  type FC,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  r: number;
  color: string;
  phase: number;
}

const COLORS = [
  "#ffffff",
  "#ffe066",
  "#66d9ff",
  "#ff88cc",
  "#aaffaa",
  "#ffaa55",
];

// Backing-store pixels per design unit. Both canvases draw in fixed design
// units (`width` x `height`) and CSS stretches them to fit the layout, so
// scratch progress survives resizing and rotating the device.
const RESOLUTION = 2;

// How often (ms) to sample the overlay for scratch progress while drawing.
const REVEAL_CHECK_INTERVAL = 100;

const drawStar = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) => {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.lineTo(x + Math.cos(a) * r * 3, y + Math.sin(a) * r * 3);
    ctx.lineTo(
      x + Math.cos(a + Math.PI / 4) * r,
      y + Math.sin(a + Math.PI / 4) * r,
    );
  }
  ctx.closePath();
  ctx.fill();
};

const setupCanvas = (
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
) => {
  canvas.width = width * RESOLUTION;
  canvas.height = height * RESOLUTION;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx?.setTransform(RESOLUTION, 0, 0, RESOLUTION, 0, 0);
  return ctx;
};

// Maps a pointer to design units, whatever size the canvas is displayed at.
const getPointerPosition = (
  canvas: HTMLCanvasElement | null,
  event: MouseEvent | TouchEvent,
  width: number,
  height: number,
) => {
  if (!canvas) return { x: 0, y: 0 };
  const rect = canvas.getBoundingClientRect();
  const point = "clientX" in event ? event : event.touches[0];
  return {
    x: ((point.clientX - rect.left) / rect.width) * width,
    y: ((point.clientY - rect.top) / rect.height) * height,
  };
};

/**
 * A scratch-off overlay that fills its container's width and keeps the
 * `width` / `height` aspect ratio. `width`, `height` and `brushSize` are
 * design units, not CSS pixels.
 */
export const ScratchCard: FC<{
  width?: number;
  height?: number;
  image?: string;
  finishPercent?: number;
  onComplete?: () => void;
  brushSize?: number;
  children?: ReactNode;
  color?: string;
}> = ({
  width = 300,
  height = 150,
  image = "",
  finishPercent = 60,
  onComplete = () => {},
  brushSize = 30,
  children,
  color,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const autoRevealedRef = useRef<boolean>(false);
  const lastRevealCheckRef = useRef<number>(0);
  const [canvasLoaded, setCanvasLoaded] = useState<boolean>(false);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);

  // --- Sparkle helpers ---

  const spawnParticle = useCallback((x: number, y: number, burst = false) => {
    const angle = Math.random() * Math.PI * 2;
    const spd = (0.5 + Math.random()) * (burst ? 5 : 2.5);
    particlesRef.current.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - (burst ? 2 : 0.5),
      life: 1,
      decay: burst
        ? 0.018 + Math.random() * 0.012
        : 0.012 + Math.random() * 0.01,
      r: (0.5 + Math.random()) * (burst ? 3 : 1.8),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      phase: Math.random() * Math.PI * 2,
    });
  }, []);

  const spawnBurst = useCallback(
    (x: number, y: number, count = 40) => {
      for (let i = 0; i < count; i++) spawnParticle(x, y, true);
    },
    [spawnParticle],
  );

  useEffect(() => {
    const sc = sparkCanvasRef.current;
    if (!sc) return;
    const ctx = setupCanvas(sc, width, height);
    if (!ctx) return;
    let t = 0;

    // Ambient idle sparks
    const ambientTimer = setInterval(() => {
      if (!autoRevealedRef.current) {
        spawnParticle(Math.random() * width, Math.random() * height);
      }
    }, 80);

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      t++;
      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life -= p.decay;
        if (p.life <= 0) continue;
        const twinkle = 0.5 + 0.5 * Math.sin(t * 0.15 + p.phase);
        ctx.save();
        ctx.globalAlpha = p.life * twinkle;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        // Shadow blur ignores the transform, so scale it by hand
        ctx.shadowBlur = p.r * 5 * RESOLUTION;
        drawStar(ctx, p.x, p.y, p.r);
        ctx.restore();
        alive.push(p);
      }
      particlesRef.current = alive;
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      clearInterval(ambientTimer);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [width, height, spawnParticle]);

  // --- Scratch logic ---

  const startDrawing = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if ("touches" in event && event.touches.length > 1) return;
      isDrawingRef.current = true;
      lastPositionRef.current = getPointerPosition(
        canvasRef.current,
        event,
        width,
        height,
      );
    },
    [width, height],
  );

  const checkReveal = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      if (autoRevealedRef.current) return;
      const { canvas } = ctx;
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pct = getClearedCanvasPercentage(imageData.data);
      if (pct >= finishPercent) {
        autoRevealedRef.current = true;
        ctx.clearRect(0, 0, width, height);
        // Nothing left to scratch, so let touches through to the page: a
        // finger can then pan across the card when zoomed in. Set on the
        // element rather than through state, as a re-render would re-run
        // the setup effect and redraw the overlay.
        canvas.style.pointerEvents = "none";
        // 🎉 Celebratory burst from center
        spawnBurst(width / 2, height / 2, 60);
        onComplete();
      }
    },
    [finishPercent, width, height, onComplete, spawnBurst],
  );

  const draw = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (
        !isDrawingRef.current ||
        autoRevealedRef.current ||
        !canvasRef.current ||
        ("touches" in event && event.touches.length > 1)
      ) {
        return;
      }
      event.preventDefault();
      const ctx = canvasRef.current.getContext("2d");
      const newPosition = getPointerPosition(
        canvasRef.current,
        event,
        width,
        height,
      );
      if (ctx) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = brushSize;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(lastPositionRef.current.x, lastPositionRef.current.y);
        ctx.lineTo(newPosition.x, newPosition.y);
        ctx.stroke();
        lastPositionRef.current = newPosition;

        // ✨ Sparks follow the brush
        for (let i = 0; i < 3; i++) {
          spawnParticle(newPosition.x, newPosition.y);
        }

        // Reading back the whole overlay is costly, so throttle it
        const now = performance.now();
        if (now - lastRevealCheckRef.current >= REVEAL_CHECK_INTERVAL) {
          lastRevealCheckRef.current = now;
          checkReveal(ctx);
        }
      }
    },
    [brushSize, checkReveal, spawnParticle, width, height],
  );

  const stopDrawing = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    // Catch the strokes the throttle skipped
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) checkReveal(ctx);
  }, [checkReveal]);

  useEffect(() => {
    if (!canvasRef.current) return () => {};
    const canvas = canvasRef.current;
    const ctx = setupCanvas(canvas, width, height);
    if (ctx) {
      if (image) {
        const bg = new Image();
        bg.crossOrigin = "anonymous";
        bg.src = image;
        bg.onload = () => {
          ctx.drawImage(bg, 0, 0, width, height);
          ctx.globalCompositeOperation = "source-over";
          setCanvasLoaded(true);
        };
        bg.onerror = () => console.error("Failed to load image");
      } else {
        ctx.fillStyle = color ?? "#000";
        ctx.fillRect(0, 0, width, height);
        setCanvasLoaded(true);
      }
      canvas.addEventListener("mousedown", startDrawing);
      canvas.addEventListener("mousemove", draw);
      canvas.addEventListener("mouseup", stopDrawing);
      canvas.addEventListener("mouseout", stopDrawing);
      canvas.addEventListener("touchstart", startDrawing, { passive: false });
      canvas.addEventListener("touchmove", draw, { passive: false });
      canvas.addEventListener("touchend", stopDrawing);
    }
    return () => {
      canvas.removeEventListener("mousedown", startDrawing);
      canvas.removeEventListener("mousemove", draw);
      canvas.removeEventListener("mouseup", stopDrawing);
      canvas.removeEventListener("mouseout", stopDrawing);
      canvas.removeEventListener("touchstart", startDrawing);
      canvas.removeEventListener("touchmove", draw);
      canvas.removeEventListener("touchend", stopDrawing);
    };
  }, [startDrawing, draw, stopDrawing, image, color, width, height]);

  return (
    <div
      className="relative w-full select-none"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {canvasLoaded && <div className="absolute inset-0">{children}</div>}
      {/* Sparkle layer — beneath the overlay, shows through scratched areas */}
      <canvas
        ref={sparkCanvasRef}
        className="pointer-events-none absolute inset-0 z-10 size-full"
      />
      {/* Scratch overlay — on top. A finger dragging on it scratches rather
          than scrolls the page, which the browser knows from the CSS without
          waiting on the touch handlers. Pinching still zooms. */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-20 size-full touch-pinch-zoom"
      />
    </div>
  );
};

const getClearedCanvasPercentage = (pixels: ImageDataArray) => {
  let transparentPixels = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] === 0) transparentPixels++;
  }
  return (transparentPixels / (pixels.length / 4)) * 100;
};
