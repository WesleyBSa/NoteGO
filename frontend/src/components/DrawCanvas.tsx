import React, { useRef, useState, useEffect } from "react";
import { Edit3, Palette } from "lucide-react";

export const DrawCanvas = ({
  actions = [],
  onDraw = () => {}
}: {
  actions?: any[];
  onDraw?: (a: any) => void;
}) => {
  const TOOLS = ["pen", "rect", "line", "circle", "erase"] as const;
  const COLORS = [
    "#1e40af", "#dc2626", "#059669", "#d97706", "#7c3aed", 
    "#be185d", "#000000", "#374151", "#0891b2", "#65a30d"
  ];

  const [tool, setTool] = useState("pen");
  const [color, setColor] = useState("#1e40af");
  const [stroke, setStroke] = useState(4);
  const [drawing, setDrawing] = useState(false);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const currentDrawAction = useRef<any>(null); 

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const lastClearIndex = actions.findLastIndex(action => action.tool === "clear");
    
    const actionsToRender = lastClearIndex >= 0 ? actions.slice(lastClearIndex + 1) : actions;

    actionsToRender.forEach(action => {
      if (action.tool === "clear") return;

      ctx.strokeStyle = action.color || "#000000";
      ctx.lineWidth = action.stroke || 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (action.tool === "pen" || action.tool === "erase") {
        if (action.points && action.points.length > 0) {
          ctx.beginPath();
          ctx.moveTo(action.points[0].x, action.points[0].y);
          action.points.forEach((point: {x: number, y: number}) => {
            ctx.lineTo(point.x, point.y);
          });
          ctx.stroke();
        }
      } else if (action.start && action.end) {
        ctx.beginPath();
        
        if (action.tool === "line") {
          ctx.moveTo(action.start.x, action.start.y);
          ctx.lineTo(action.end.x, action.end.y);
        } else if (action.tool === "rect") {
          const width = action.end.x - action.start.x;
          const height = action.end.y - action.start.y;
          ctx.rect(action.start.x, action.start.y, width, height);
        } else if (action.tool === "circle") {
          const centerX = (action.start.x + action.end.x) / 2;
          const centerY = (action.start.y + action.end.y) / 2;
          const radius = Math.sqrt(
            Math.pow(action.end.x - action.start.x, 2) + 
            Math.pow(action.end.y - action.start.y, 2)
          ) / 2;
          ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        }
        
        ctx.stroke();
      }
    });
  }, [actions]);

  const ToolIcons: any = {
    pen: <Edit3 className="w-5 h-5" />,
    rect: <div className="w-4 h-3 border-2 border-current"></div>,
    line: <div className="w-5 h-0.5 bg-current transform rotate-45"></div>,
    circle: <div className="w-4 h-4 border-2 border-current rounded-full"></div>,
    erase: <div className="w-4 h-4 bg-current rounded"></div>
  };

  const getCoordinates = (e: React.PointerEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const pointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    setDrawing(true);
    setStart(coords);
    isDrawing.current = true;

    if (tool === "pen" || tool === "erase") {
      currentDrawAction.current = {
        tool, 
        color: tool === "erase" ? "#ffffff" : color, 
        stroke,
        points: [coords]
      };
      
      onDraw(currentDrawAction.current);
    }
  };

  const pointerMove = (e: React.PointerEvent) => {
    e.preventDefault();
    if (!drawing || !isDrawing.current) return;
    
    const coords = getCoordinates(e);
    
    if (tool === "pen" || tool === "erase") {
      if (currentDrawAction.current) {
        currentDrawAction.current.points = [
          ...(currentDrawAction.current.points || []),
          coords
        ];
        
        onDraw(currentDrawAction.current);
      }
    }
  };

  const pointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    setDrawing(false);
    isDrawing.current = false;
    
    if (!start) {
      currentDrawAction.current = null;
      return;
    }
    
    const coords = getCoordinates(e);
    
    if (["line", "rect", "circle"].includes(tool)) {
      onDraw({
        tool, 
        color, 
        stroke,
        start, 
        end: coords
      });
    }
    
    setStart(null);
    currentDrawAction.current = null; 
  };

  const pointerLeave = (e: React.PointerEvent) => {
    if (drawing) {
      pointerUp(e);
    }
  };

  useEffect(() => {
    initCanvas();
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 space-y-6">
      {/* Toolbar */}
      <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Ferramentas */}
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-3 rounded-2xl">
              <Palette className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Quadro Colaborativo
              </h2>
              <p className="text-gray-500 text-sm">Desenho em tempo real</p>
            </div>
          </div>

          {/* Controles */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Ferramentas */}
            <div className="flex gap-2">
              {TOOLS.map(t => (
                <button
                  key={t}
                  onClick={() => setTool(t)}
                  className={`relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    tool === t 
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl shadow-blue-500/30" 
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  title={t}
                >
                  {ToolIcons[t]}
                  {tool === t && (
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  )}
                </button>
              ))}
            </div>

            <div className="relative">
              <button
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-300"
              >
                <div 
                  className="w-6 h-6 rounded-full border-2 border-white shadow-lg"
                  style={{ backgroundColor: color }}
                ></div>
                <span className="text-sm font-medium">Cor</span>
              </button>
              
              {showColorPicker && (
                <div className="absolute top-full mt-2 right-0 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 z-10">
                  <div className="grid grid-cols-5 gap-2">
                    {COLORS.map(c => (
                      <button
                        key={c}
                        onClick={() => {
                          setColor(c);
                          setShowColorPicker(false);
                        }}
                        className={`w-8 h-8 rounded-lg transition-all duration-300 hover:scale-110 shadow-lg ${
                          color === c ? 'scale-110 ring-2 ring-gray-400' : ''
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-xl">
              <span className="text-sm font-medium">Espessura:</span>
              <input
                type="range"
                min="2"
                max="20"
                value={stroke}
                onChange={e => setStroke(Number(e.target.value))}
                className="w-20"
              />
              <span className="text-sm font-medium min-w-[2rem]">{stroke}px</span>
            </div>

            <button
              onClick={() => onDraw({ tool: "clear" })}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-xl transition-all duration-300 hover:scale-105 shadow-lg"
            >
              Limpar
            </button>
          </div>
        </div>
      </div>

      <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={1200}
          height={700}
          className="w-full h-auto block touch-none cursor-crosshair"
          style={{ 
            touchAction: "none",
            maxHeight: "60vh",
            minHeight: "500px"
          }}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerUp}
          onPointerLeave={pointerLeave}
        />
        
        <div className="absolute top-4 left-4 bg-black/80 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm">
          🎨 {tool === 'pen' ? 'Caneta' : tool === 'rect' ? 'Retângulo' : tool === 'line' ? 'Linha' : tool === 'circle' ? 'Círculo' : 'Borracha'}
        </div>
      </div>
    </div>
  );
};