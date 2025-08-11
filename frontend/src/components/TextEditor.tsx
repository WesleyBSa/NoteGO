import React, { useEffect, useRef, useState } from "react";
import { FileText, Hash, Eye, Edit3, Save } from "lucide-react";

export const TextEditor = ({
  value = "",
  onChange = () => {},
}: {
  value?: string;
  onChange?: (val: string) => void;
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [showStats, setShowStats] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const words = value.trim() ? value.trim().split(/\s+/).length : 0;
    const chars = value.length;
    setWordCount(words);
    setCharCount(chars);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newValue = value.substring(0, start) + "  " + value.substring(end);

      onChange(newValue);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };

  const insertTemplate = (template: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newValue = value.substring(0, start) + template + value.substring(end);

    onChange(newValue);
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + template.length;
    }, 0);
  };

  const templates = [
    { name: "Lista", content: "• Item 1\n• Item 2\n• Item 3\n", icon: "📋", gradient: "from-blue-500 to-cyan-500" },
    { name: "Tarefas", content: "☐ Tarefa 1\n☐ Tarefa 2\n☐ Tarefa 3\n", icon: "✅", gradient: "from-green-500 to-emerald-500" },
    { name: "Código", content: "``````\n", icon: "💻", gradient: "from-purple-500 to-violet-500" },
    { name: "Citação", content: "> \"Sua citação aqui\"\n> — Autor\n\n", icon: "💬", gradient: "from-orange-500 to-red-500" }
  ];

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-6">
      {/* Header com Templates */}
      <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-2xl">
              <Edit3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Editor Colaborativo
              </h2>
              <p className="text-gray-500 text-sm">Sincronização em tempo real</p>
            </div>
          </div>

          {/* Templates */}
          <div className="flex gap-3 overflow-x-auto w-full lg:w-auto">
            {templates.map((template) => (
              <button
                key={template.name}
                onClick={() => insertTemplate(template.content)}
                className={`group relative flex flex-col items-center justify-center min-w-[100px] px-4 py-4 rounded-2xl bg-gradient-to-r ${template.gradient} text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 transform`}
              >
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">
                  {template.icon}
                </div>
                <div className="text-xs font-semibold">{template.name}</div>
                <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        {showStats && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-semibold text-gray-700">{wordCount}</span>
                <span className="text-xs text-gray-500">palavras</span>
              </div>
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-semibold text-gray-700">{charCount}</span>
                <span className="text-xs text-gray-500">caracteres</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {isFocused && (
                <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full animate-pulse">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs font-medium text-green-700">Sincronizando</span>
                </div>
              )}
              
              <button
                onClick={() => setShowStats(!showStats)}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Editor Principal */}
      <div className={`relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border transition-all duration-500 overflow-hidden transform ${
        isFocused ? "border-blue-300 shadow-blue-200/50 scale-[1.01]" : "border-white/30"
      }`}>
        {/* Header do Editor */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50/80 to-transparent">
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-red-400 rounded-full shadow-sm"></div>
              <div className="w-3 h-3 bg-yellow-400 rounded-full shadow-sm"></div>
              <div className="w-3 h-3 bg-green-400 rounded-full shadow-sm"></div>
            </div>
            <span className="text-sm font-medium text-gray-600">documento.md</span>
          </div>

          {isFocused && (
            <div className="flex items-center gap-2 bg-blue-100 text-blue-700 px-3 py-1 rounded-full animate-pulse">
              <Save className="w-3 h-3" />
              <span className="text-xs font-medium">Auto-salvando</span>
            </div>
          )}
        </div>

        {/* Área do Editor */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            className="w-full bg-transparent border-none p-8 font-mono text-gray-800 leading-relaxed resize-none outline-none text-lg placeholder:text-gray-400 placeholder:font-normal"
            style={{ minHeight: "60vh", lineHeight: "1.8" }}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder={`✨ Comece a escrever sua história...

💡 Recursos disponíveis:
• Tab para indentação automática
• Templates para formatação rápida  
• Suporte completo ao Markdown
• Auto-save em tempo real
• Colaboração instantânea

🚀 Experimente os templates acima para começar rapidamente!`}
            spellCheck={false}
          />

          {isFocused && (
            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-blue-400 to-purple-500 rounded-r"></div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col lg:flex-row items-center justify-between px-8 py-4 border-t border-gray-100 bg-gradient-to-r from-gray-50/50 to-transparent">
          <div className="flex items-center gap-6 text-xs text-gray-500 mb-2 lg:mb-0">
            <span className="flex items-center gap-1">
              <span>📝</span>
              <span>Markdown</span>
            </span>
            <span className="flex items-center gap-1">
              <span>⌨️</span>
              <span>Atalhos</span>
            </span>
            <span className="flex items-center gap-1">
              <span>☁️</span>
              <span>Sync automático</span>
            </span>
          </div>

          <div className="text-xs text-gray-400 flex items-center gap-2">
            <Save className="w-3 h-3" />
            <span>Salvo às {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
