
import React, { useState, useEffect } from 'react';
import { generatePuzzleImage, editPuzzleImage } from './geminiService';
import { PuzzleBoard } from './components/PuzzleBoard';
import { ImageSize } from './types';

const App: React.FC = () => {
  const [apiKeySelected, setApiKeySelected] = useState(false);
  const [prompt, setPrompt] = useState('A cyberpunk neon forest with robotic owls');
  const [editPrompt, setEditPrompt] = useState('');
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [gridSize, setGridSize] = useState(3);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore - injected window properties
      if (window.aistudio?.hasSelectedApiKey) {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setApiKeySelected(hasKey);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    // @ts-ignore
    await window.aistudio.openSelectKey();
    setApiKeySelected(true);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setSolved(false);
    setStatus('Summoning Gemini to craft your masterpiece...');
    try {
      const img = await generatePuzzleImage(prompt, imageSize);
      setImage(img);
      setStatus('');
    } catch (error: any) {
      console.error(error);
      if (error.message?.includes('Requested entity was not found')) {
        setApiKeySelected(false);
        setStatus('API Key error. Please re-select your key.');
      } else {
        setStatus('Failed to generate image. Try a different prompt.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!image || !editPrompt) return;
    setLoading(true);
    setStatus('Applying AI edits to your image...');
    try {
      const editedImg = await editPuzzleImage(image, editPrompt);
      setImage(editedImg);
      setEditPrompt('');
      setStatus('');
    } catch (error) {
      console.error(error);
      setStatus('Editing failed. Try a simpler modification.');
    } finally {
      setLoading(false);
    }
  };

  if (!apiKeySelected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617] p-4">
        <div className="max-w-md w-full bg-[#1e293b] rounded-3xl p-8 border border-white/10 shadow-2xl text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-4">Gemini Jigsaw Pro</h1>
          <p className="text-slate-400 mb-8 leading-relaxed">
            To generate high-quality images with Gemini 3 Pro, you must select a paid API key from Google AI Studio.
          </p>
          <button 
            onClick={handleSelectKey}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
          >
            Select API Key
          </button>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            className="block mt-6 text-sm text-blue-400 hover:text-blue-300 underline"
          >
            Learn about billing & setup
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#020617] text-white overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-[#0f172a] border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
            </svg>
          </div>
          <h1 className="font-bold text-lg hidden sm:block">Gemini Jigsaw Pro</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-slate-800 rounded-lg p-1">
            {[3, 4, 5].map(s => (
              <button
                key={s}
                onClick={() => setGridSize(s)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${gridSize === s ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {s}x{s}
              </button>
            ))}
          </div>
          <select 
            value={imageSize} 
            onChange={(e) => setImageSize(e.target.value as ImageSize)}
            className="bg-slate-800 border-none rounded-lg text-xs font-semibold px-3 py-2 cursor-pointer focus:ring-2 ring-blue-500"
          >
            <option value="1K">1K Res</option>
            <option value="2K">2K Res</option>
            <option value="4K">4K Res</option>
          </select>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row min-h-0 relative">
        {/* Workspace */}
        <div className="flex-1 relative p-4 overflow-hidden flex items-center justify-center">
          {image ? (
            <div className="w-full h-full max-w-4xl max-h-[80vh] relative">
              <PuzzleBoard 
                image={image} 
                gridSize={gridSize} 
                onSolve={() => setSolved(true)} 
              />
              {solved && (
                <div className="absolute inset-0 z-[100] flex items-center justify-center pointer-events-none">
                  <div className="bg-green-500 text-white font-bold text-4xl px-8 py-4 rounded-full animate-bounce shadow-2xl">
                    PUZZLE SOLVED! 🎉
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5">
                <svg className="w-12 h-12 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold mb-2">No Puzzle Image</h2>
              <p className="text-slate-500">Generate an image below to start playing</p>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center flex-col gap-4">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="font-semibold text-blue-300 animate-pulse">{status}</p>
            </div>
          )}
        </div>

        {/* Sidebar / Controls */}
        <aside className="w-full md:w-80 bg-[#0f172a] border-t md:border-t-0 md:border-l border-white/5 flex flex-col p-6 overflow-y-auto shrink-0">
          <div className="space-y-6">
            <section>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Generate New Puzzle</h3>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your puzzle image..."
                className="w-full h-32 bg-slate-800/50 border border-white/10 rounded-xl p-3 text-sm focus:ring-2 ring-blue-500 outline-none resize-none placeholder:text-slate-600 mb-3"
              />
              <button 
                onClick={handleGenerate}
                disabled={loading || !prompt}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-[0.98]"
              >
                Generate Image
              </button>
            </section>

            {image && (
              <section className="pt-6 border-t border-white/5">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">AI Magic Edit</h3>
                <p className="text-[10px] text-slate-400 mb-3">Modify the current image using Gemini 2.5 Flash</p>
                <div className="relative">
                  <input 
                    type="text"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
                    placeholder="e.g. 'add a vintage filter'"
                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 ring-indigo-500 outline-none pr-12"
                  />
                  <button 
                    onClick={handleEdit}
                    className="absolute right-2 top-2 p-1.5 text-indigo-400 hover:text-white transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </button>
                </div>
              </section>
            )}

            <section className="pt-6 border-t border-white/5">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Preview</h3>
              {image ? (
                <div className="aspect-square w-full rounded-xl overflow-hidden border border-white/10 relative group">
                  <img src={image} alt="Target" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-xs font-bold">Target Image</span>
                  </div>
                </div>
              ) : (
                <div className="aspect-square w-full bg-slate-800/30 rounded-xl border border-dashed border-white/5 flex items-center justify-center text-slate-600 italic text-sm">
                  Waiting for generation...
                </div>
              )}
            </section>
          </div>
        </aside>
      </main>

      {/* Footer Stat Bar */}
      <footer className="px-6 py-2 bg-[#020617] border-t border-white/5 text-[10px] text-slate-500 flex justify-between items-center">
        <div className="flex gap-4">
          <span>PIECES: {gridSize * gridSize}</span>
          <span>COMPLEXITY: {gridSize === 3 ? 'EASY' : gridSize === 4 ? 'MEDIUM' : 'HARD'}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
          <span>GEMINI CLOUD CONNECTED</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
