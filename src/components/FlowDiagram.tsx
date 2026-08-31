import React, { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  securityLevel: "loose",
  themeVariables: {
    darkMode: true,
    background: "#090d16",
    primaryColor: "#6366f1",
    primaryTextColor: "#f8fafc",
    primaryBorderColor: "#818cf8",
    lineColor: "#38bdf8",
    secondaryColor: "#10b981",
    tertiaryColor: "#f59e0b",
  },
});

interface FlowDiagramProps {
  chart: string;
}

export const FlowDiagram: React.FC<FlowDiagramProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgHtml, setSvgHtml] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const renderDiagram = async () => {
      if (!chart.trim()) return;
      try {
        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const cleanedChart = chart
          .replace(/```mermaid/g, "")
          .replace(/```/g, "")
          .trim();

        const { svg } = await mermaid.render(id, cleanedChart);
        if (isMounted) {
          setSvgHtml(svg);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn("Mermaid rendering fallback:", err);
          setError(err?.message || "Diagram format processing");
        }
      }
    };

    renderDiagram();
    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (error) {
    return (
      <div className="p-3 my-2 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-xs text-indigo-300 overflow-x-auto">
        <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Flow Breakdown</div>
        <pre>{chart}</pre>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="my-3 p-4 rounded-xl bg-slate-950/90 border border-slate-800 overflow-x-auto shadow-inner flex justify-center items-center"
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};

export default FlowDiagram;
