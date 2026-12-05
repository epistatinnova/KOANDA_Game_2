import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getNextExpectedNumber, getNumberAtCoord, getValidatedNumbersCount } from '../engine/rules';
import type { Coord, LevelData } from '../engine/types';
import { coordKey } from '../engine/validator';

interface GameBoardProps {
  level: LevelData;
  path: Coord[];
  revealedHintCells: Coord[];
  errorCell: Coord | null;
  errorMessage: string | null;
  lastValidatedNum: number | null;
  disabled?: boolean;
  onStartAt: (coord: Coord) => boolean;
  onAttemptMove: (coord: Coord) => boolean;
  onRewindToCoord: (coord: Coord) => boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  path,
  revealedHintCells,
  errorCell,
  errorMessage,
  lastValidatedNum,
  disabled = false,
  onStartAt,
  onAttemptMove,
  onRewindToCoord,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [boardBounds, setBoardBounds] = useState({ width: 340, height: 340 });

  useEffect(() => {
    const updateBounds = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxH = vw < 640 ? Math.max(240, vh * 0.48) : Math.max(300, vh * 0.56);
      const maxW = Math.min(rect.width || vw - 32, 520);
      setBoardBounds({
        width: Math.max(240, Math.floor(maxW)),
        height: Math.max(240, Math.floor(maxH)),
      });
    };

    updateBounds();
    const ro = new ResizeObserver(updateBounds);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', updateBounds);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateBounds);
    };
  }, []);

  const gap = level.cols >= 7 || level.rows >= 7 ? 5 : 7;
  const padding = 10;

  const cellSize = useMemo(() => {
    const availW = boardBounds.width - padding * 2 - gap * (level.cols - 1);
    const availH = boardBounds.height - padding * 2 - gap * (level.rows - 1);
    const raw = Math.floor(Math.min(availW / level.cols, availH / level.rows));
    return Math.max(32, Math.min(76, raw));
  }, [boardBounds.height, boardBounds.width, gap, level.cols, level.rows]);

  const gridWidth = level.cols * cellSize + (level.cols - 1) * gap;
  const gridHeight = level.rows * cellSize + (level.rows - 1) * gap;

  const cellCenter = useCallback(
    (coord: Coord) => ({
      x: coord.c * (cellSize + gap) + cellSize / 2,
      y: coord.r * (cellSize + gap) + cellSize / 2,
    }),
    [cellSize, gap]
  );

  const visitedSet = useMemo(() => {
    const s = new Set<string>();
    for (const c of path) s.add(coordKey(c));
    return s;
  }, [path]);

  const hintSet = useMemo(() => {
    const s = new Set<string>();
    for (const c of revealedHintCells) s.add(coordKey(c));
    return s;
  }, [revealedHintCells]);

  const validatedCount = useMemo(
    () => getValidatedNumbersCount(level, path),
    [level, path]
  );
  const nextExpectedNum = useMemo(
    () => getNextExpectedNumber(level, path),
    [level, path]
  );

  const resolveCoordFromPointer = useCallback(
    (clientX: number, clientY: number): Coord | null => {
      const el = gridRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;

      const stride = cellSize + gap;
      const c = Math.floor(x / stride);
      const r = Math.floor(y / stride);
      if (r < 0 || r >= level.rows || c < 0 || c >= level.cols) return null;

      // Reject hits deep in the gutter gap to prevent accidental diagonal corner clipping
      const localX = x - c * stride;
      const localY = y - r * stride;
      if (localX > cellSize + gap * 0.35 || localY > cellSize + gap * 0.35) {
        return null;
      }
      return { r, c };
    },
    [cellSize, gap, level.cols, level.rows]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const coord = resolveCoordFromPointer(e.clientX, e.clientY);
    if (!coord) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture errors
    }

    if (path.length === 0) {
      if (onStartAt(coord)) {
        setIsDragging(true);
      }
      return;
    }

    const head = path[path.length - 1];
    if (head.r === coord.r && head.c === coord.c) {
      setIsDragging(true);
      return;
    }

    const existingIdx = path.findIndex((p) => p.r === coord.r && p.c === coord.c);
    if (existingIdx >= 0 && existingIdx < path.length - 1) {
      if (onRewindToCoord(coord)) {
        setIsDragging(true);
      }
      return;
    }

    if (onAttemptMove(coord)) {
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !isDragging) return;
    const coord = resolveCoordFromPointer(e.clientX, e.clientY);
    if (!coord) return;

    if (path.length === 0) {
      onStartAt(coord);
      return;
    }

    const head = path[path.length - 1];
    if (head.r === coord.r && head.c === coord.c) return;
    onAttemptMove(coord);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  const pathSvgD = useMemo(() => {
    if (path.length === 0) return '';
    return path
      .map((pt, idx) => {
        const { x, y } = cellCenter(pt);
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }, [cellCenter, path]);

  const hintSvgD = useMemo(() => {
    if (revealedHintCells.length === 0) return '';
    const points =
      path.length > 0 ? [path[path.length - 1], ...revealedHintCells] : revealedHintCells;
    if (points.length < 2) return '';
    return points
      .map((pt, idx) => {
        const { x, y } = cellCenter(pt);
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }, [cellCenter, path, revealedHintCells]);

  const strokeWidth = Math.max(12, Math.round(cellSize * 0.36));
  const nodeRadius = Math.max(11, Math.round(cellSize * 0.31));
  const head = path.length > 0 ? path[path.length - 1] : null;
  const headCenter = head ? cellCenter(head) : null;

  return (
    <div
      ref={containerRef}
      className="flex w-full flex-col items-center justify-center select-none"
    >
      <div
        className="relative rounded-2xl border border-[#E6E8ED] bg-white shadow-sm"
        style={{ padding }}
      >
        <div
          ref={gridRef}
          data-testid="game-board"
          role="application"
          aria-label={`Grille ${level.rows} par ${level.cols}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="relative touch-none select-none"
          style={{
            width: gridWidth,
            height: gridHeight,
            display: 'grid',
            gridTemplateColumns: `repeat(${level.cols}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${level.rows}, ${cellSize}px)`,
            gap,
          }}
        >
          {/* Base Cells */}
          {Array.from({ length: level.rows }).map((_, r) =>
            Array.from({ length: level.cols }).map((__, c) => {
              const blocked = level.blockedCells[r][c];
              const key = `${r},${c}`;
              const visited = visitedSet.has(key);
              const isHint = hintSet.has(key);
              const isError = errorCell?.r === r && errorCell?.c === c;
              const num = getNumberAtCoord(level, { r, c });

              if (blocked) {
                return (
                  <div
                    key={key}
                    data-cell={`${r}-${c}`}
                    data-blocked="true"
                    aria-label={`Case ${r + 1},${c + 1} bloquée`}
                    className={`relative flex items-center justify-center rounded-xl border border-[#CBD2E0] bg-[#DDE2EC] ${
                      isError ? 'animate-subtle-shake ring-2 ring-[#E74C3C]' : ''
                    }`}
                  >
                    <svg
                      width={Math.round(cellSize * 0.42)}
                      height={Math.round(cellSize * 0.42)}
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="text-[#8A94A6]"
                    >
                      <path
                        d="M6 6L18 18M18 6L6 18"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                );
              }

              return (
                <div
                  key={key}
                  data-cell={`${r}-${c}`}
                  data-blocked="false"
                  data-visited={visited ? 'true' : 'false'}
                  data-number={num ?? undefined}
                  className={`relative rounded-xl border transition-colors duration-150 ${
                    isError
                      ? 'animate-subtle-shake border-[#E74C3C] bg-[#FDECEC]'
                      : isHint && !visited
                        ? 'border-dashed border-[#078FE0] bg-[#EBF6FE]/70'
                        : visited
                          ? 'cursor-pointer border-transparent'
                          : 'border-[#E6E8ED] bg-[#F9FAFD] hover:border-[#CBD5E1]'
                  }`}
                  style={
                    visited && !isError
                      ? { backgroundColor: level.palette.visitedCellBg }
                      : undefined
                  }
                />
              );
            })
          )}

          {/* Continuous Rounded Path + Hint Guide + Numbered Nodes SVG Overlay */}
          <svg
            width={gridWidth}
            height={gridHeight}
            viewBox={`0 0 ${gridWidth} ${gridHeight}`}
            className="pointer-events-none absolute inset-0 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`pathGrad-${level.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={level.palette.pathPrimary} />
                <stop offset="100%" stopColor={level.palette.pathSecondary} />
              </linearGradient>
            </defs>

            {/* Revealed Hint Guide Path */}
            {hintSvgD && (
              <path
                d={hintSvgD}
                fill="none"
                stroke={level.palette.pathPrimary}
                strokeOpacity="0.45"
                strokeWidth={Math.max(6, Math.round(strokeWidth * 0.48))}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 7"
              />
            )}

            {revealedHintCells.map((hc, idx) => {
              const center = cellCenter(hc);
              return (
                <circle
                  key={`hint-${idx}`}
                  cx={center.x}
                  cy={center.y}
                  r={Math.max(5, Math.round(cellSize * 0.14))}
                  fill={level.palette.pathPrimary}
                  fillOpacity="0.55"
                />
              );
            })}

            {/* Soft Path Glow */}
            {path.length >= 2 && (
              <path
                d={pathSvgD}
                fill="none"
                stroke={level.palette.pathGlow}
                strokeWidth={strokeWidth + 8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Main Thick Continuous Rounded Path */}
            {path.length >= 2 && (
              <path
                d={pathSvgD}
                fill="none"
                stroke={`url(#pathGrad-${level.id})`}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Single-cell Start Fill before 2nd cell */}
            {path.length === 1 && headCenter && (
              <circle
                cx={headCenter.x}
                cy={headCenter.y}
                r={strokeWidth * 0.55}
                fill={level.palette.pathPrimary}
                opacity="0.35"
              />
            )}

            {/* Active Head Indicator */}
            {headCenter && path.length >= 2 && (
              <circle
                cx={headCenter.x}
                cy={headCenter.y}
                r={Math.max(4, Math.round(strokeWidth * 0.28))}
                fill="#FFFFFF"
                opacity="0.9"
              />
            )}

            {/* Numbered Checkpoints */}
            {level.numberedPoints.map((pt) => {
              const { x, y } = cellCenter(pt);
              const isValidated = pt.num <= validatedCount;
              const isNextTarget = pt.num === nextExpectedNum;
              const isJustValidated = pt.num === lastValidatedNum;

              return (
                <g key={pt.num} transform={`translate(${x}, ${y})`}>
                  <g className={isJustValidated ? 'animate-node-pulse' : undefined}>
                    {isNextTarget && !isValidated && (
                      <circle
                        r={nodeRadius + 4}
                        fill="none"
                        stroke={level.palette.pathPrimary}
                        strokeOpacity="0.45"
                        strokeWidth="2.5"
                      />
                    )}
                    <circle
                      r={nodeRadius}
                      fill={isValidated ? '#111111' : '#1A1D24'}
                      stroke={isValidated ? '#20B26B' : '#FFFFFF'}
                      strokeWidth={isValidated ? 3 : 2.2}
                    />
                    <text
                      y={Math.round(nodeRadius * 0.36)}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={Math.max(11, Math.round(nodeRadius * 0.92))}
                      fontWeight="800"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {pt.num}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Non-intrusive inline feedback bar (fixed height so board never jumps) */}
      <div className="mt-2.5 flex h-6 items-center justify-center px-2 text-center">
        {errorMessage ? (
          <p className="text-xs font-semibold text-[#E74C3C]" role="status">
            {errorMessage}
          </p>
        ) : path.length === 0 ? (
          <p className="text-xs font-medium text-[#525866]">
            Touchez le point <strong className="font-bold text-[#111111]">1</strong> et faites
            glisser pour tracer
          </p>
        ) : (
          <p className="text-xs font-medium text-[#525866] tabular-nums">
            Cases : <strong className="font-bold text-[#111111]">{path.length}</strong> /{' '}
            {level.metrics.accessibleCount}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            Prochain point :{' '}
            <strong className="font-bold text-[#111111]">
              {Math.min(nextExpectedNum, level.numberedPoints.length)}
            </strong>
          </p>
        )}
      </div>
    </div>
  );
};
