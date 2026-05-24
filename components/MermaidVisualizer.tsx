/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { ZoomIn, ZoomOut, RefreshCw, AlertTriangle, Move } from 'lucide-react';

interface MermaidVisualizerProps {
  code: string;
}

const MermaidVisualizer: React.FC<MermaidVisualizerProps> = ({ code }) => {
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [scale, setScale] = useState<number>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  
  // Create a unique container ID each time to prevent cached collisions
  const elementId = useRef(`mermaid-${Math.floor(Math.random() * 1000000)}`);

  useEffect(() => {
    let active = true;
    const renderChart = async () => {
      setLoading(true);
      setError(null);
      try {
        // Initialize mermaid for each run with dark flow/theme
        mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          securityLevel: 'loose',
          fontFamily: 'JetBrains Mono, SFMono-Regular, Consolas, monospace',
          themeVariables: {
            background: '#020617',
            primaryColor: '#6366f1',
            primaryTextColor: '#f8fafc',
            lineColor: '#475569',
            secondaryColor: '#1e1b4b',
            tertiaryColor: '#0f172a',
          }
        });

        // To render cleanly, mermaid needs the string to be clean
        // Trim and ensure we have actual code
        const cleanedCode = code.trim();
        if (!cleanedCode) {
          throw new Error('Mermaid string is empty');
        }

        const { svg } = await mermaid.render(elementId.current, cleanedCode);
        if (active) {
          setSvgContent(svg);
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Mermaid render error: ', err);
        if (active) {
          setError(err?.message || 'Failed to render Mermaid diagram. Check parser syntax.');
          setLoading(false);
        }
      }
    };

    renderChart();

    return () => {
      active = false;
      // Cleanup any injected styles or wrapper elements created by mermaid if needed
      const tempElement = document.getElementById(elementId.current);
      if (tempElement) tempElement.remove();
      const tempBindElement = document.getElementById(`d${elementId.current}`);
      if (tempBindElement) tempBindElement.remove();
    };
  }, [code]);

  // Handle Zoom operations
  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.15, 3));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.15, 0.45));
  const handleReset = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  // Drag and Pan interactions
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className="flex flex-col h-[450px] bg-slate-950 border border-white/5 rounded-xl overflow-hidden relative group">
      {/* Visual Controls bar */}
      <div className="flex items-center justify-between border-b border-white/5 bg-slate-900/60 px-4 py-2 z-10 shrink-0">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Move className="w-3.5 h-3.5 text-violet-400" />
          INTERACTIVE_GRAPH_VISUALIZER
        </span>
        <div className="flex items-center gap-2">
          <button 
            type="button" 
            onClick={handleZoomIn} 
            className="p-1 px-2 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[10px] font-mono flex items-center gap-1 transition-all"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5 text-slate-300" /> Zoom+
          </button>
          <button 
            type="button" 
            onClick={handleZoomOut} 
            className="p-1 px-2 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[10px] font-mono flex items-center gap-1 transition-all"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5 text-slate-300" /> Zoom-
          </button>
          <button 
            type="button" 
            onClick={handleReset} 
            className="p-1 px-2 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[10px] font-mono flex items-center gap-1 transition-all"
            title="Reset position and zoom scale"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-300" /> Reset
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-3 bg-slate-950">
          <div className="relative">
            <div className="w-8 h-8 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
            <div className="absolute inset-0 m-auto w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Compiling Mermaid to SVG...</span>
        </div>
      ) : error ? (
        <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-3 bg-slate-950">
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 animate-bounce">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <p className="text-xs font-mono text-slate-300 max-w-md bg-slate-900 border border-white/5 p-3 rounded-lg overflow-auto max-h-[120px]">
            {error}
          </p>
          <span className="text-[9px] font-mono text-slate-500 leading-normal max-w-xs">
            The Mermaid syntax could not be resolved. Please export clean syntax or review custom layouts.
          </span>
        </div>
      ) : (
        <div 
          className="flex-1 overflow-hidden relative cursor-grab active:cursor-grabbing select-none bg-slate-950 flex items-center justify-center"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
        >
          {/* Draggable & zoomable canvas container */}
          <div 
            className="w-full h-full flex items-center justify-center transition-transform duration-75 ease-out origin-center mermaid-svg-container"
            style={{ 
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
            }}
            dangerouslySetInnerHTML={{ __html: svgContent }}
          />

          {/* Quick instructions indicator overlay */}
          <div className="absolute bottom-3 left-3 bg-slate-900/80 border border-white/5 px-2.5 py-1 rounded-md pointer-events-none text-[8px] font-mono text-slate-500 tracking-wider">
            DRAG_TO_PAN • USE_BUTTONS_TO_ZOOM
          </div>
        </div>
      )}
    </div>
  );
};

export default MermaidVisualizer;
