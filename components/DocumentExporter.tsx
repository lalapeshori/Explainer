/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RepoFileTree, Citation } from '../types';
import { 
  FileText, 
  Presentation, 
  HelpCircle, 
  Loader2, 
  Sparkles, 
  Check, 
  Copy, 
  Download, 
  Code, 
  BookOpen, 
  Layers,
  Eye
} from 'lucide-react';
import { 
  exportToPDF, 
  exportToDOCX, 
  exportToPPTX, 
  exportToTextFile 
} from '../utils/exportUtils';
import { 
  generateMermaidDiagram, 
  generateArticleMermaid 
} from '../services/geminiService';
import MermaidVisualizer from './MermaidVisualizer';

interface DocumentExporterProps {
  type: 'repo' | 'article';
  title: string;
  sourceUrl?: string;
  style: string;
  language: string;
  base64Image: string;
  fileTree?: RepoFileTree[];
  citations?: Citation[];
}

const DocumentExporter: React.FC<DocumentExporterProps> = ({
  type,
  title,
  sourceUrl,
  style,
  language,
  base64Image,
  fileTree = [],
  citations = []
}) => {
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [mermaidCode, setMermaidCode] = useState<string | null>(null);
  const [showMermaidViewer, setShowMermaidViewer] = useState<boolean>(false);
  const [viewerTab, setViewerTab] = useState<'visual' | 'code'>('visual');

  // Helper to compile details list for report files
  const getReportDetails = (): string[] => {
    const detailsList: string[] = [];
    detailsList.push(`Project/Document Identifier: ${title}`);
    detailsList.push(`Output Representation Language: ${language}`);
    detailsList.push(`Artistic Blueprint Theme: ${style}`);
    if (sourceUrl) {
      detailsList.push(`Analyzed Reference Link: ${sourceUrl}`);
    }

    if (type === 'repo') {
      detailsList.push(`Total analyzed repository codebase files: ${fileTree.length}`);
      // Add a couple sample file structures
      if (fileTree.length > 0) {
        detailsList.push("Codebase Component Hierarchy Samples:");
        fileTree.slice(0, 8).forEach(file => {
          detailsList.push(`  └─ [${file.type.toUpperCase()}] ${file.path}`);
        });
        if (fileTree.length > 8) {
          detailsList.push(`  └─ ... and ${fileTree.length - 8} more source components`);
        }
      }
    } else {
      detailsList.push(`Source grounding facts verified from webpage analysis.`);
      if (citations.length > 0) {
        detailsList.push("Source verification and validation links:");
        citations.forEach(c => {
          detailsList.push(`  • [${c.title || 'Source Fact'}] ${c.uri}`);
        });
      }
    }

    return detailsList;
  };

  const handleExportPDF = async () => {
    setLoadingType('pdf');
    try {
      const filename = `${title.toLowerCase().replace(/\s+/g, '-')}-architecture-report.pdf`;
      const subtitle = type === 'repo' 
        ? `GitFlow Codebase System Blueprint • Build with ${style} Style`
        : `SiteSketch Interactive Outline Brief • Mapped from webpage`;
      
      const details = getReportDetails();
      exportToPDF(filename, `${title} System Blueprint`, subtitle, base64Image, details);
    } catch (err) {
      console.error(err);
      alert('Failed to construct PDF document format.');
    } finally {
      setLoadingType(null);
    }
  };

  const handleExportDOCX = async () => {
    setLoadingType('docx');
    try {
      const filename = `${title.toLowerCase().replace(/\s+/g, '-')}-system-spec.docx`;
      const subtitle = type === 'repo'
        ? `Comprehensive Codebase Blueprint & Systems Architecture Report`
        : `Structured Web Article Brief & Infographic Outline`;
      
      const details = getReportDetails();
      await exportToDOCX(filename, `${title} Documentation`, subtitle, base64Image, details);
    } catch (err) {
      console.error(err);
      alert('Failed to generate Word (.docx) document format.');
    } finally {
      setLoadingType(null);
    }
  };

  const handleExportPPTX = async () => {
    setLoadingType('pptx');
    try {
      const filename = `${title.toLowerCase().replace(/\s+/g, '-')}-presentation.pptx`;
      const subtitle = type === 'repo'
        ? `System Architecture & Blueprint presentation via Link2Ink`
        : `Structured Web Content presentation summary via Link2Ink`;
      
      const details = getReportDetails();
      exportToPPTX(filename, title, subtitle, base64Image, details, false);
    } catch (err) {
      console.error(err);
      alert('Failed to compile PowerPoint Presentation.');
    } finally {
      setLoadingType(null);
    }
  };

  const handleExportPOT = async () => {
    setLoadingType('pot');
    try {
      const filename = `${title.toLowerCase().replace(/\s+/g, '-')}-template.pot`;
      const subtitle = type === 'repo'
        ? `Corporate System Blueprint Template Outline (Link2Ink)`
        : `Professional Information Slide Deck Master Layout (Link2Ink)`;
      
      const details = getReportDetails();
      exportToPPTX(filename, title, subtitle, base64Image, details, true);
    } catch (err) {
      console.error(err);
      alert('Failed to generate PowerPoint Template (.pot).');
    } finally {
      setLoadingType(null);
    }
  };

  const handleMermaidGeneration = async () => {
    if (mermaidCode) {
      setShowMermaidViewer(true);
      return;
    }

    setLoadingType('mermaid');
    try {
      let code = '';
      if (type === 'repo') {
        code = await generateMermaidDiagram(title, fileTree, language);
      } else {
        code = await generateArticleMermaid(title, sourceUrl || '', language);
      }
      setMermaidCode(code);
      setShowMermaidViewer(true);
    } catch (err) {
      console.error(err);
      alert('Failed to generate Mermaid codebase flowchart.');
    } finally {
      setLoadingType(null);
    }
  };

  const copyToClipboard = () => {
    if (!mermaidCode) return;
    navigator.clipboard.writeText(mermaidCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadMermaidFile = () => {
    if (!mermaidCode) return;
    const filename = `${title.toLowerCase().replace(/\s+/g, '-')}-diagram.mermaid`;
    exportToTextFile(filename, mermaidCode);
  };

  return (
    <div className="mt-8 border-t border-white/5 pt-8 animate-in fade-in duration-500">
      <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden">
        {/* Glow visual highlights */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/5 text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
              Docx_Exporter v4.2
            </span>
            <h4 className="text-xl font-bold font-sans text-white tracking-tight mt-2">
              Professional Documentation Exports
            </h4>
            <p className="text-slate-400 text-xs mt-1">
              Construct enterprise-ready, formatted documentation packages directly of this visualization model.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {/* PDF Export */}
            <button
              onClick={handleExportPDF}
              disabled={loadingType !== null}
              className="px-4 py-2.5 rounded-xl bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white font-mono text-xs transition-all flex items-center gap-2 hover:shadow-neon-violet group disabled:opacity-50"
              title="Download formatted system document"
            >
              {loadingType === 'pdf' ? (
                <Loader2 className="w-4 h-4 animate-spin text-red-400" />
              ) : (
                <FileText className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
              )}
              EXPORT_PDF
            </button>

            {/* DOCX Export */}
            <button
              onClick={handleExportDOCX}
              disabled={loadingType !== null}
              className="px-4 py-2.5 rounded-xl bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white font-mono text-xs transition-all flex items-center gap-2 hover:shadow-neon-violet group disabled:opacity-50"
              title="Download Microsoft Word brief (.docx)"
            >
              {loadingType === 'docx' ? (
                <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
              ) : (
                <FileText className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
              )}
              EXPORT_DOCX
            </button>

            {/* PPTX Export */}
            <button
              onClick={handleExportPPTX}
              disabled={loadingType !== null}
              className="px-4 py-2.5 rounded-xl bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white font-mono text-xs transition-all flex items-center gap-2 hover:shadow-neon-violet group disabled:opacity-50"
              title="Download standard PowerPoint slide deck presentation (.pptx)"
            >
              {loadingType === 'pptx' ? (
                <Loader2 className="w-4 h-4 animate-spin text-orange-400" />
              ) : (
                <Presentation className="w-4 h-4 text-orange-400 group-hover:scale-110 transition-transform" />
              )}
              EXPORT_PPTX
            </button>

            {/* POT (PowerPoint Template) Export */}
            <button
              onClick={handleExportPOT}
              disabled={loadingType !== null}
              className="px-4 py-2.5 rounded-xl bg-slate-900/40 hover:bg-white/5 border border-white/10 text-white font-mono text-xs transition-all flex items-center gap-2 hover:shadow-neon-violet group disabled:opacity-50"
              title="Download Microsoft PowerPoint Template layout (.pot)"
            >
              {loadingType === 'pot' ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
              ) : (
                <Presentation className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
              )}
              EXPORT_POT
            </button>

            {/* Mermaid Blueprint Flow */}
            <button
              onClick={handleMermaidGeneration}
              disabled={loadingType !== null}
              className="px-4 py-2.5 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/20 text-violet-300 font-mono text-xs transition-all flex items-center gap-2 hover:shadow-neon-violet group disabled:opacity-50"
              title="AI compile of clean Mermaid.js text blueprint flowchart code"
            >
              {loadingType === 'mermaid' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Code className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
              )}
              COMPILE_MERMAID
            </button>
          </div>
        </div>

        {/* Dynamic Mermaid Code Blueprint Overlay */}
        {showMermaidViewer && mermaidCode && (
          <div className="mt-6 border-t border-white/5 pt-6 animate-in slide-in-from-top-4 duration-300">
            <div className="bg-slate-950/80 rounded-2xl border border-white/5 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex bg-slate-900/80 p-1 rounded-xl border border-white/5 self-start">
                  <button
                    type="button"
                    onClick={() => setViewerTab('visual')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                      viewerTab === 'visual'
                        ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/25'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    VISUAL_GRAPH
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewerTab('code')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                      viewerTab === 'code'
                        ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/25'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" />
                    RAW_CODE
                  </button>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={copyToClipboard}
                    className="p-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] text-slate-300 font-mono flex items-center gap-1.5 transition-all"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> COPIED!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> COPY_CODE
                      </>
                    )}
                  </button>
                  <button
                    onClick={downloadMermaidFile}
                    className="p-1.5 px-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-[10px] text-emerald-300 font-mono flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" /> DOWNLOAD_DIAGRAM
                  </button>
                  <button
                    onClick={() => setShowMermaidViewer(false)}
                    className="text-xs text-slate-400 hover:text-slate-100 font-mono px-2 py-1 transition-all"
                  >
                    CLOSE
                  </button>
                </div>
              </div>

              {/* Dynamic Viewer content */}
              {viewerTab === 'visual' ? (
                <div className="animate-in fade-in duration-300">
                  <MermaidVisualizer code={mermaidCode} />
                </div>
              ) : (
                <pre className="font-mono text-xs bg-slate-950 p-4 rounded-xl text-slate-300 max-h-[350px] overflow-y-auto overflow-x-auto border border-white/5 leading-relaxed animate-in fade-in duration-300">
                  <code>{mermaidCode}</code>
                </pre>
              )}

              <div className="bg-white/5 p-3.5 rounded-xl flex items-start gap-2.5 border border-white/5">
                <HelpCircle className="w-4.5 h-4.5 text-violet-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-400 leading-normal">
                  <strong>PRO-TIP:</strong> You can load this raw Mermaid syntax directly inside any markdown reader, GitHub markdown comments, Notion blocks, or compile it natively visual on <a href="https://mermaid.live" target="_blank" rel="noreferrer" className="text-violet-400 hover:underline">mermaid.live</a>.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentExporter;
