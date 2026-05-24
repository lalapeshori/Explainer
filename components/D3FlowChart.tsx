/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { DataFlowGraph, D3Node, D3Link } from '../types';
import { ZoomIn, ZoomOut, Maximize, Info, Layers } from 'lucide-react';

interface D3FlowChartProps {
  data: DataFlowGraph;
  onNodeClick?: (node: D3Node) => void;
}

// More vibrant, neon-like colors for dark mode
const NEON_COLORS = [
  "#4cc9f0", // vivid cyan
  "#f72585", // vivid magenta
  "#7209b7", // deep violet
  "#3a0ca3", // dark blue
  "#4361ee", // bright blue
  "#4d908e", // teal
  "#57cc99", // mint
  "#f3722c", // orange
  "#f8961e", // yellow-orange
  "#f9c74f", // yellow
];

const D3FlowChart: React.FC<D3FlowChartProps> = ({ data, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [sim, setSim] = useState<d3.Simulation<D3Node, D3Link> | null>(null);
  const [showLegend, setShowLegend] = useState(true);

  useEffect(() => {
    if (!data || !svgRef.current) return;

    // Dynamically get dimensions from container or SVG
    const width = svgRef.current.clientWidth || 800;
    // Use clientHeight if available to respect responsive containers, default to 600 if 0
    const height = svgRef.current.clientHeight || 600;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    const g = svg.append("g"); // Create container group for zoom

    const simulation = d3.forceSimulation<D3Node, D3Link>(data.nodes)
      .force("link", d3.forceLink<D3Node, D3Link>(data.links).id(d => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-500))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("x", d3.forceX().strength(0.08))
      .force("y", d3.forceY().strength(0.08));
    
    setSim(simulation);

    const link = g.append("g")
      .attr("stroke", "#94a3b8") // slate-400
      .attr("stroke-opacity", 0.2)
      .selectAll("line")
      .data(data.links)
      .join("line")
      .attr("stroke-width", (d: any) => Math.sqrt(d.value || 1) * 1.5);

    const nodeGroup = g.append("g")
      .selectAll("g")
      .data(data.nodes)
      .join("g")
      .style("cursor", "pointer")
      .on("click", (event, d: any) => {
        if (onNodeClick) {
            event.stopPropagation();
            onNodeClick(d);
        }
      });

    nodeGroup.append("circle")
      .attr("r", (d: any) => d.id === 'root' ? 14 : 8)
      .attr("fill", (d: any) => NEON_COLORS[d.group % NEON_COLORS.length])
      .attr("stroke", "#0f172a") // slate-900 for contrast
      .attr("stroke-width", 2)
      .attr("class", "transition-all duration-300 ease-in-out hover:r-[12px] hover:stroke-white/50");

    nodeGroup.append("text")
      .text((d: any) => d.label)
      .attr("x", 16)
      .attr("y", 5)
      .attr("fill", "#e2e8f0") // slate-200
      .attr("font-size", "12px")
      .attr("font-family", "JetBrains Mono, monospace")
      .attr("font-weight", "500")
      .style("text-shadow", "0 2px 4px rgba(0,0,0,0.9)")
      .style("pointer-events", "none"); // Let clicks go through to the group/circle

    // Add simple drag behavior
    const drag = d3.drag<SVGGElement, D3Node>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    nodeGroup.call(drag as any); 

    // Add Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => (d.source as D3Node).x!)
        .attr("y1", (d: any) => (d.source as D3Node).y!)
        .attr("x2", (d: any) => (d.target as D3Node).x!)
        .attr("y2", (d: any) => (d.target as D3Node).y!);

      nodeGroup
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    // Add window resize listener to re-center/re-simulate if needed
    // For simplicity in this version, we rely on initial render, 
    // but in production you might want a resize observer.

    return () => {
      simulation.stop();
    };
  }, [data, onNodeClick]);

  const handleZoomIn = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, 0.7);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).transition().duration(500).call(zoomRef.current.transform, d3.zoomIdentity);
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 rounded-3xl overflow-hidden shadow-2xl shadow-black/30 border border-white/5 relative group">
      <svg 
        ref={svgRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing"
        style={{ background: 'radial-gradient(circle at center, rgba(30, 41, 59, 0.2) 0%, rgba(2, 6, 23, 1) 100%)' }}
      />
      
      {/* Legend Toggle Button */}
      <button 
        onClick={() => setShowLegend(prev => !prev)} 
        className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl backdrop-blur-md border border-white/10 transition-colors pointer-events-auto text-[10px] font-mono shadow-md font-medium"
        title="Toggle Graph Legend"
      >
        <Info className="w-3.5 h-3.5 text-violet-400" />
        <span>{showLegend ? 'HIDE_LEGEND' : 'SHOW_LEGEND'}</span>
      </button>

      {/* Floating Legend Panel */}
      {showLegend && (
        <div className="absolute top-14 right-4 z-10 w-64 bg-slate-950/90 border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-md text-slate-300 text-[10px] font-mono space-y-3 animate-in fade-in slide-in-from-top-1 duration-200 pointer-events-auto">
          <div className="flex items-center gap-1.5 border-b border-white/5 pb-1.5 font-bold text-slate-200">
            <Layers className="w-4 h-4 text-violet-400" />
            <span className="tracking-wider">GRAPH_LEGEND</span>
          </div>

          {/* Node section */}
          <div className="space-y-2">
            <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Node Weights & Colors</div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-violet-400 border border-white/20 animate-pulse flex-shrink-0" style={{ transform: 'scale(1.1)' }} />
                <div>
                  <span className="text-slate-200 font-semibold block">Root Anchor</span>
                  <p className="text-[10px] text-slate-400 leading-normal">Represents key repository entry points/core hubs.</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-1 flex-shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#4cc9f0]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#f72585]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#7209b7]" />
                </div>
                <div>
                  <span className="text-slate-200 font-semibold block">Submodule Clans</span>
                  <p className="text-[10px] text-slate-400 leading-normal">Color-coded domains indicating code grouping depths.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Link thickness section */}
          <div className="space-y-2 pt-1 border-t border-white/5">
            <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Dependency Coupling</div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-1.5 bg-slate-400 rounded flex-shrink-0" />
                <div>
                  <span className="text-slate-200 font-semibold block">Heavy Coupling</span>
                  <p className="text-[10px] text-slate-400 leading-normal">Strong structural dependency or high usage.</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-[1.5px] bg-slate-500/40 rounded flex-shrink-0" />
                <div>
                  <span className="text-slate-200 font-semibold block">Light Reference</span>
                  <p className="text-[10px] text-slate-400 leading-normal">Loose import connection or low-weight relationship.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
         <button onClick={handleZoomIn} className="p-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 rounded-lg backdrop-blur-md border border-white/10 transition-colors" title="Zoom In">
             <ZoomIn className="w-4 h-4" />
         </button>
         <button onClick={handleZoomOut} className="p-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 rounded-lg backdrop-blur-md border border-white/10 transition-colors" title="Zoom Out">
             <ZoomOut className="w-4 h-4" />
         </button>
         <button onClick={handleResetZoom} className="p-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 rounded-lg backdrop-blur-md border border-white/10 transition-colors" title="Reset View">
             <Maximize className="w-4 h-4" />
         </button>
      </div>

      <div className="absolute bottom-4 left-4 bg-slate-900/80 text-slate-500 text-[10px] font-medium px-3 py-1.5 rounded-full backdrop-blur-md border border-white/5 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity font-mono hidden sm:block">
        Drag to move • Scroll to Zoom • Click nodes
      </div>
    </div>
  );
};

export default D3FlowChart;
