import React from "react";
import { FileText, Palette, Users, Wifi, WifiOff } from "lucide-react";

export const ModeSwitcher = ({
  mode,
  setMode,
  isConnected
}: {
  mode: "text" | "draw";
  setMode: (m: "text" | "draw") => void;
  isConnected: boolean;
}) => (
  <div className="w-full flex justify-center mb-8 px-4">
    <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-3 max-w-lg w-full">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl"></div>
      
      <div className="flex items-center justify-center mb-4 gap-2">
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
          isConnected 
            ? "bg-green-100 text-green-700" 
            : "bg-red-100 text-red-700"
        }`}>
          {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isConnected ? "Conectado" : "Desconectado"}
        </div>
        <div className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          <Users className="w-3 h-3" />
          2 online
        </div>
      </div>

      <div className="relative flex items-center gap-2">
        <button
          onClick={() => setMode("text")}
          className={`relative flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-all duration-500 ease-out transform
            ${mode === "text"
              ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-xl shadow-blue-500/30 scale-105 translate-y-[-2px]"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50/80 hover:scale-102"
            }
          `}
        >
          <FileText className={`w-5 h-5 ${mode === "text" ? "text-white" : "text-blue-500"}`} />
          <span className="hidden sm:inline">Editor</span>
          {mode === "text" && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
          )}
        </button>

        <button
          onClick={() => setMode("draw")}
          className={`relative flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-all duration-500 ease-out transform
            ${mode === "draw"
              ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-xl shadow-purple-500/30 scale-105 translate-y-[-2px]"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50/80 hover:scale-102"
            }
          `}
        >
          <Palette className={`w-5 h-5 ${mode === "draw" ? "text-white" : "text-purple-500"}`} />
          <span className="hidden sm:inline">Desenho</span>
          {mode === "draw" && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
          )}
        </button>
      </div>
    </div>
  </div>
);
