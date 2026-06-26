import { useCallback, useEffect, useRef, useState } from 'react';
import type { GraphSettings, Point, SolutionCurve, SlopeFunction, ViewBounds } from '../types';
import { SOLUTION_COLORS } from '../constants/presets';
import { createTransform, zoomBounds } from '../utils/coordinates';
import { renderGraph } from '../utils/graphRenderer';
import { integrateSolutionCurve } from '../utils/rk4';

interface GraphCanvasProps {
  bounds: ViewBounds;
  defaultBounds: ViewBounds;
  slopeFn: SlopeFunction;
  settings: GraphSettings;
  curves: SolutionCurve[];
  onAddCurve: (curve: SolutionCurve) => void;
  onBoundsChange: (bounds: ViewBounds) => void;
  exportRef?: React.RefObject<HTMLCanvasElement | null>;
}

export function GraphCanvas({
  bounds,
  defaultBounds,
  slopeFn,
  settings,
  curves,
  onAddCurve,
  onBoundsChange,
  exportRef,
}: GraphCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (exportRef && canvasRef.current) {
      (exportRef as React.MutableRefObject<HTMLCanvasElement | null>).current =
        canvasRef.current;
    }
  }, [exportRef, size]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize({ width: Math.floor(width), height: Math.floor(height) });
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.width * dpr;
    canvas.height = size.height * dpr;
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderGraph({
      ctx,
      width: size.width,
      height: size.height,
      bounds,
      slopeFn,
      settings,
      curves,
    });
  }, [size, bounds, slopeFn, settings, curves]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const screenPoint: Point = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };

      const transform = createTransform(size.width, size.height, bounds);
      if (!transform.isInsideGraph(screenPoint.x, screenPoint.y)) return;

      const mathPoint = transform.screenToMath(screenPoint);
      const points = integrateSolutionCurve(mathPoint, slopeFn, bounds);
      if (points.length < 2) return;

      onAddCurve({
        id: crypto.randomUUID(),
        points,
        initial: mathPoint,
        color: SOLUTION_COLORS[curves.length % SOLUTION_COLORS.length],
      });
    },
    [size, bounds, slopeFn, curves.length, onAddCurve],
  );

  const handleWheel = useCallback(
    (event: React.WheelEvent<HTMLCanvasElement>) => {
      event.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const screenPoint: Point = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };

      const transform = createTransform(size.width, size.height, bounds);
      const center = transform.isInsideGraph(screenPoint.x, screenPoint.y)
        ? transform.screenToMath(screenPoint)
        : undefined;

      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      onBoundsChange(zoomBounds(bounds, factor, center));
    },
    [size, bounds, onBoundsChange],
  );

  const handleReset = useCallback(() => {
    onBoundsChange({ ...defaultBounds });
  }, [defaultBounds, onBoundsChange]);

  const handleZoomIn = useCallback(() => {
    onBoundsChange(zoomBounds(bounds, 1.25));
  }, [bounds, onBoundsChange]);

  const handleZoomOut = useCallback(() => {
    onBoundsChange(zoomBounds(bounds, 1 / 1.25));
  }, [bounds, onBoundsChange]);

  return (
    <div className="graph-container" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className={`graph-canvas ${isHovering ? 'graph-canvas--interactive' : ''}`}
        onClick={handleClick}
        onWheel={handleWheel}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      />
      <div className="graph-controls">
        <button type="button" className="graph-btn" onClick={handleZoomIn} title="Zoom in">
          +
        </button>
        <button type="button" className="graph-btn" onClick={handleZoomOut} title="Zoom out">
          −
        </button>
        <button type="button" className="graph-btn graph-btn--reset" onClick={handleReset} title="Reset view">
          ⟲
        </button>
      </div>
    </div>
  );
}
