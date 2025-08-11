import React, { useEffect, useState } from "react";
import { Home, Wifi, WifiOff, Zap, Heart, Github, Globe } from "lucide-react";
import { ModeSwitcher } from "./components/ModeSwitcher";
import { TextEditor } from "./components/TextEditor";
import { DrawCanvas } from "./components/DrawCanvas";
import GopherIcon from "./assets/gopher.svg";

const createMockWebSocket = (room: string) => {
  const mockWs = {
    readyState: 1,
    send: (data: string) => {
      console.log(`[${room}] Enviado:`, JSON.parse(data));
    },
    close: () => {},
    onmessage: null as any,
    onclose: null as any
  };

  setTimeout(() => {
    if (mockWs.onmessage) {
      mockWs.onmessage({
        data: JSON.stringify({
          type: "welcome",
          content: "Bem-vindo ao NoteGO! Colaboração em tempo real desenvolvido com Go!"
        })
      });
    }
  }, 1000);

  return mockWs;
};

export default function App() {
  const [currentRoom] = useState("demo-room");
  const [ws, setWs] = useState<any>(null);
  const [mode, setMode] = useState<"text" | "draw">("text");
  const [doc, setDoc] = useState<string>("");
  const [drawActions, setDrawActions] = useState<any[]>([]);
  const [welcomeShown, setWelcomeShown] = useState(false); 

  useEffect(() => {
    const mockSocket = createMockWebSocket(currentRoom);
    setWs(mockSocket);

    mockSocket.onmessage = (e: any) => {
      const msg = JSON.parse(e.data);
      
      if (msg.type === "text") {
        setDoc(msg.content);
      }
      
      if (msg.type === "welcome" && !welcomeShown) {
        console.log(msg.content);
        setDoc(msg.content + "\n\n");
        setWelcomeShown(true);
      }
      
      if (msg.type === "draw") {
        setDrawActions(actions => [...actions, msg]);
      }
    };

    return () => {
      mockSocket.close();
    };
  }, [currentRoom, welcomeShown]); 

  const sendMsg = (msg: any) => {
    if (ws?.readyState === 1) {
      ws.send(JSON.stringify(msg));
      
      if (msg.type === "text") {
        setDoc(msg.content);
      }
      if (msg.type === "draw") {
        setDrawActions(actions => [...actions, msg]);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-300/20 to-pink-300/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-blue-300/20 to-cyan-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <header className="relative overflow-hidden z-10">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-600/10"></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center py-8 sm:py-12 mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-2xl transform hover:scale-105 transition-all duration-300 hover:rotate-3">
                <div className="text-3xl sm:text-4xl font-black text-white">🗒</div>
              </div>

              <div className="text-center sm:text-left">
                <h1 className="text-4xl sm:text-6xl font-black tracking-tight">
                  <span className="bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">Note</span>
                  <span className="bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">GO</span>
                </h1>
                <p className="text-gray-600 text-lg sm:text-xl font-medium mt-1">
                  Colaboração em Tempo Real • Desenvolvido com 
                  <span className="text-blue-600 font-bold"> GO</span>
                </p>
              </div>

              <div className="transform hover:scale-110 hover:rotate-6 transition-all duration-500 hover:drop-shadow-xl">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-lg opacity-20 animate-pulse"></div>
                  <img src={GopherIcon} alt="Gopher" className="relative w-14 h-14 sm:w-16 sm:h-16" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-4xl">
              <div className="group flex items-center gap-3 px-4 sm:px-6 py-4 bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border border-white/30 hover:shadow-2xl hover:bg-white/95 transition-all duration-300 hover:-translate-y-1">
                <div className="bg-gradient-to-br from-purple-100 to-purple-200 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Home className="w-5 h-5 text-purple-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-500 font-medium">Sala Atual</p>
                  <p className="text-gray-800 font-bold truncate">/{currentRoom}</p>
                </div>
              </div>

              <div className={`group flex items-center gap-3 px-4 sm:px-6 py-4 backdrop-blur-xl rounded-2xl shadow-lg border border-white/30 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 ${
                ws 
                  ? "bg-gradient-to-br from-green-50/90 to-emerald-50/90 hover:from-green-100/95 hover:to-emerald-100/95" 
                  : "bg-gradient-to-br from-red-50/90 to-rose-50/90 hover:from-red-100/95 hover:to-rose-100/95"
              }`}>
                <div className={`p-3 rounded-xl group-hover:scale-110 transition-transform duration-300 ${
                  ws 
                    ? "bg-gradient-to-br from-green-100 to-green-200" 
                    : "bg-gradient-to-br from-red-100 to-red-200"
                }`}>
                  {ws ? <Wifi className="w-5 h-5 text-green-600" /> : <WifiOff className="w-5 h-5 text-red-600" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-500 font-medium">Status</p>
                  <p className={`font-bold ${ws ? "text-green-700" : "text-red-700"}`}>
                    {ws ? "🟢 Online" : "🔴 Offline"}
                  </p>
                </div>
              </div>

              <div className="group sm:col-span-2 lg:col-span-1 flex items-center gap-3 px-4 sm:px-6 py-4 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                <div className="bg-white/20 p-3 rounded-xl group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-blue-100 text-sm font-medium">Backend</p>
                  <p className="font-bold">Go Language</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 px-4 sm:px-6 lg:px-8">
        <ModeSwitcher mode={mode} setMode={setMode} isConnected={!!ws} />
      </div>

      <main className="flex-1 relative z-10 px-4 sm:px-6 lg:px-8 pb-8">
        <div className="transform transition-all duration-300">
          {mode === "text" ? (
            <TextEditor value={doc} onChange={(v) => sendMsg({ type: "text", content: v })} />
          ) : (
            <DrawCanvas actions={drawActions} onDraw={(a) => sendMsg({ type: "draw", ...a })} />
          )}
        </div>
      </main>

      <footer className="relative z-10 mt-auto">
        <div className="bg-gradient-to-r from-slate-900 via-gray-900 to-slate-900 text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
              <div className="lg:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-3 rounded-xl">
                    <div className="text-2xl font-black text-white">🗒</div>
                  </div>
                  <h3 className="text-2xl font-black">
                    <span className="text-purple-400">N</span>
                    <span className="text-blue-400">GO</span>
                  </h3>
                </div>
                <p className="text-gray-300 max-w-md mb-6 leading-relaxed">
                  Plataforma de colaboração em tempo real construída com React e Go. 
                  Edite documentos e desenhe junto com sua equipe, onde quer que estejam.
                </p>
                <div className="flex items-center gap-4">
                  <a href="#" className="group flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 hover:scale-105">
                    <Github className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
                    <span className="text-sm font-medium">GitHub</span>
                  </a>
                  <a href="#" className="group flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 hover:scale-105">
                    <Globe className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
                    <span className="text-sm font-medium">Website</span>
                  </a>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-bold mb-4 text-white">Recursos</h4>
                <ul className="space-y-3 text-gray-300">
                  <li className="hover:text-white transition-colors duration-200 cursor-pointer">✨ Edição Colaborativa</li>
                  <li className="hover:text-white transition-colors duration-200 cursor-pointer">🎨 Canvas de Desenho</li>
                  <li className="hover:text-white transition-colors duration-200 cursor-pointer">⚡ Tempo Real</li>
                </ul>
              </div>

              <div>
                <h4 className="text-lg font-bold mb-4 text-white">Tecnologias</h4>
                <ul className="space-y-3 text-gray-300">
                  <li className="hover:text-white transition-colors duration-200 cursor-pointer"> React + TypeScript</li>
                  <li className="hover:text-white transition-colors duration-200 cursor-pointer"> Go (Golang)</li>
                  <li className="hover:text-white transition-colors duration-200 cursor-pointer"> WebSockets</li>
                  <li className="hover:text-white transition-colors duration-200 cursor-pointer"> Tailwind CSS</li>
                </ul>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent mb-8"></div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-gray-400">
                <span>Feito com React & Go</span>
              </div>
              
              <div className="flex items-center gap-6 text-sm text-gray-400">
                <span>© 2025 NoteGO</span>
                <a href="#" className="hover:text-white transition-colors duration-200">Privacidade</a>
                <a href="#" className="hover:text-white transition-colors duration-200">Termos</a>
              </div>
            </div>
          </div>
        </div>

        <div className="sm:hidden fixed bottom-6 right-6 z-20">
          <button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
            <Zap className="w-6 h-6" />
          </button>
        </div>
      </footer>
    </div>
  );
}
