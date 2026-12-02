import React, { useState, useMemo } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, ArrowRight, Maximize2, Minimize2 } from 'lucide-react';
import { MIND_MAP_TREE } from '../../data/mindMapData';
import { MindMapNodeData, ModuleId } from '../../types';

interface Module07MindMapProps {
  onNavigate: (id: ModuleId) => void;
}

interface PositionedNode {
  data: MindMapNodeData;
  x: number;
  y: number;
  depth: number;
  parentX?: number;
  parentY?: number;
  hasChildren: boolean;
  isCollapsed: boolean;
}

const ACCENT_STYLES: Record<
  'indigo' | 'teal' | 'amber',
  { fill: string; stroke: string; text: string }
> = {
  indigo: { fill: '#EEF2FF', stroke: '#4F46E5', text: '#312E81' },
  teal: { fill: '#F0FDFA', stroke: '#0D9488', text: '#134E4A' },
  amber: { fill: '#FFFBEB', stroke: '#D97706', text: '#78350F' },
};

function collectAllBranchIds(node: MindMapNodeData): string[] {
  const ids: string[] = [];
  if (node.children && node.children.length > 0) {
    if (node.id !== 'root') ids.push(node.id);
    for (const child of node.children) {
      ids.push(...collectAllBranchIds(child));
    }
  }
  return ids;
}

function findNodeById(node: MindMapNodeData, id: string): MindMapNodeData | null {
  if (node.id === id) return node;
  if (!node.children) return null;
  for (const child of node.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}

export const Module07MindMap: React.FC<Module07MindMapProps> = ({ onNavigate }) => {
  const [selectedId, setSelectedId] = useState<string>('root');
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);
  const [zoom, setZoom] = useState<number>(1);

  const allBranchIds = useMemo(() => collectAllBranchIds(MIND_MAP_TREE), []);

  const { nodes, svgWidth, svgHeight } = useMemo(() => {
    const positioned: PositionedNode[] = [];
    const colWidths = [245, 255, 275];
    const rowGap = 62;
    let leafRow = 0;

    function layout(
      node: MindMapNodeData,
      depth: number
    ): { y: number; x: number } {
      const x =
        depth === 0
          ? 26
          : depth === 1
          ? 26 + colWidths[0] + 64
          : 26 + colWidths[0] + 64 + colWidths[1] + 64;

      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isCollapsed = collapsedIds.includes(node.id);

      let y = 0;
      const childCoords: Array<{ child: MindMapNodeData; x: number; y: number }> = [];

      if (hasChildren && !isCollapsed && node.children) {
        for (const ch of node.children) {
          const coord = layout(ch, depth + 1);
          childCoords.push({ child: ch, x: coord.x, y: coord.y });
        }
        y =
          (childCoords[0].y + childCoords[childCoords.length - 1].y) / 2;
      } else {
        y = 46 + leafRow * rowGap;
        leafRow += 1;
      }

      positioned.push({
        data: node,
        x,
        y,
        depth,
        hasChildren,
        isCollapsed,
      });

      // Attach parent coords to immediate children in positioned array
      for (const cc of childCoords) {
        const target = positioned.find((p) => p.data.id === cc.child.id);
        if (target) {
          target.parentX = x + (depth === 0 ? 226 : 234);
          target.parentY = y;
        }
      }

      return { x, y };
    }

    layout(MIND_MAP_TREE, 0);
    const totalHeight = Math.max(460, leafRow * rowGap + 64);
    const totalWidth = 960;

    return { nodes: positioned, svgWidth: totalWidth, svgHeight: totalHeight };
  }, [collapsedIds]);

  const selectedNode = useMemo(
    () => findNodeById(MIND_MAP_TREE, selectedId) ?? MIND_MAP_TREE,
    [selectedId]
  );

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
            Modul 07 · Visualisasi Pokok (SVG Tidy Tree)
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Peta Minda Interaktif Topik 1
          </h1>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCollapsedIds([])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Kembang Semua</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsedIds(allBranchIds)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 whitespace-nowrap shrink-0"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Ringkas Cabang</span>
          </button>

          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
              className="px-2.5 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Zum keluar"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
              className="px-2.5 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Zum masuk"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-2.5 py-1.5 border-l border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Set semula zum"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Tree Canvas + Selected Node Inspector */}
      <div className="grid xl:grid-cols-12 gap-5 items-stretch flex-1 min-h-0">
        <div className="xl:col-span-8 rounded-2xl bg-white border border-slate-200 dark:border-slate-700 overflow-auto max-h-[calc(100vh-195px)] p-4">
          <div
            style={{
              width: `${svgWidth * zoom}px`,
              height: `${svgHeight * zoom}px`,
              minWidth: '100%',
            }}
          >
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              width={svgWidth * zoom}
              height={svgHeight * zoom}
              className="select-none"
              role="img"
              aria-label="Peta Minda Interaktif Topik 1 Meter Arus Terus"
            >
              {/* Bezier Connectors */}
              {nodes.map((node) => {
                if (node.parentX === undefined || node.parentY === undefined) return null;
                const midX = (node.parentX + node.x) / 2;
                const isSelectedBranch = node.data.id === selectedId;
                return (
                  <path
                    key={`link-${node.data.id}`}
                    d={`M ${node.parentX} ${node.parentY} C ${midX} ${node.parentY}, ${midX} ${node.y}, ${node.x} ${node.y}`}
                    fill="none"
                    stroke={isSelectedBranch ? '#4F46E5' : '#CBD5E1'}
                    strokeWidth={isSelectedBranch ? 2.8 : 2}
                  />
                );
              })}

              {/* Nodes */}
              {nodes.map((node) => {
                const isSelected = node.data.id === selectedId;
                const accent = ACCENT_STYLES[node.data.accent ?? 'indigo'];
                const width = node.depth === 0 ? 226 : node.depth === 1 ? 234 : 254;
                const height = 44;

                return (
                  <g
                    key={node.data.id}
                    transform={`translate(${node.x}, ${node.y - height / 2})`}
                    onClick={() => setSelectedId(node.data.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(node.data.id);
                      }
                    }}
                  >
                    <rect
                      x="0"
                      y="0"
                      width={width}
                      height={height}
                      rx="10"
                      fill={isSelected ? accent.stroke : accent.fill}
                      stroke={accent.stroke}
                      strokeWidth={isSelected ? 2.8 : 1.6}
                    />
                    <text
                      x="14"
                      y="26"
                      fontSize="12.5"
                      fontWeight="700"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fill={isSelected ? '#FFFFFF' : accent.text}
                    >
                      {node.data.label.length > 30
                        ? `${node.data.label.slice(0, 29)}…`
                        : node.data.label}
                    </text>

                    {/* Collapse / Expand button for branch nodes */}
                    {node.hasChildren && node.depth > 0 && (
                      <g
                        transform={`translate(${width - 14}, ${height / 2})`}
                        onClick={(e) => toggleCollapse(node.data.id, e)}
                      >
                        <circle
                          cx="0"
                          cy="0"
                          r="10"
                          fill="#FFFFFF"
                          stroke={accent.stroke}
                          strokeWidth="1.8"
                        />
                        <text
                          x="0"
                          y="4"
                          textAnchor="middle"
                          fontSize="13"
                          fontWeight="700"
                          fill={accent.stroke}
                          fontFamily="monospace"
                        >
                          {node.isCollapsed ? '+' : '−'}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Node Inspector Panel */}
        <aside className="xl:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
          <div>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-1">
              {selectedNode.section}
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
              {selectedNode.label}
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedNode.summary}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              ISI PENTING DARIPADA NOTA
            </p>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 leading-relaxed">
              {selectedNode.keyPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(selectedNode.moduleId)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <span>Lompat ke Modul Berkaitan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
