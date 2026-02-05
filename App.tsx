
import React, { useState, useEffect, useRef } from 'react';
import { ARCHITECTURE, PLANS } from './constants';
import { SummaryResult, PricingPlan } from './types';
import { GoogleGenAI, Type } from "@google/genai";

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tool' | 'architecture' | 'pricing'>('tool');
  const [currentPlan, setCurrentPlan] = useState<PricingPlan>(PLANS[0]); // Te bagă automat în planul Standard
  const [transcriptInput, setTranscriptInput] = useState<string>(`Speaker 1: VoxSync transformă acum discursul în date structurate.
Speaker 2: Utilizăm un design Bauhaus modern, bazat pe curbe organice.
Speaker 1: Rapoartele sunt acum gata pentru export în format PDF.`);
  
  const [summaryData, setSummaryData] = useState<SummaryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRecording]);

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setTranscriptInput(prev => prev + "\n[Sesiune nouă de înregistrare finalizată]");
      setRecordingTime(0);
    } else {
      setIsRecording(true);
      setSummaryData(null);
    }
  };

  const runAnalysis = async () => {
    if (!transcriptInput.trim()) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analizează această transcriere și oferă un rezumat structurat în ROMÂNĂ pentru un proces verbal de ședință: ${transcriptInput}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overview: { type: Type.STRING },
              keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
              decisions: { type: Type.ARRAY, items: { type: Type.STRING } },
              sentiment: { type: Type.STRING },
              language: { type: Type.STRING }
            },
            required: ["overview", "keyPoints", "actionItems", "decisions", "sentiment", "language"]
          }
        }
      });
      const result = JSON.parse(response.text || '{}');
      setSummaryData(result);
    } catch (e) {
      console.error(e);
      alert("Eroare la procesarea motorului AI.");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleDownloadPDF = () => {
    if (currentPlan.price === "0 lei") {
      alert("⚠️ Funcția de export PDF este disponibilă doar în planurile Pro sau Business. Planul Standard permite doar copierea textului.");
      setActiveTab('pricing');
      return;
    }
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert("Documentul 'VoxSync_Raport.pdf' este gata.");
      window.print();
    }, 1500);
  };

  const copyResultsToClipboard = () => {
    if (!summaryData) return;
    const textToCopy = `
REZUMAT EXECUTIV:
${summaryData.overview}

ACTION ITEMS:
${summaryData.actionItems.join('\n')}

DECIZII:
${summaryData.decisions.join('\n')}

SENTIMENT: ${summaryData.sentiment}
LIMBĂ: ${summaryData.language}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const selectPlan = (plan: PricingPlan) => {
    setCurrentPlan(plan);
    alert(`Ați activat ${plan.name}.`);
    setActiveTab('tool');
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="blob w-[500px] h-[500px] bg-[#D62828] -top-48 -left-48" />
      <div className="blob w-[400px] h-[400px] bg-[#FCBF49] -bottom-24 -right-24" />
      <div className="blob w-[300px] h-[300px] bg-[#003049] top-1/2 left-1/2 -translate-x-1/2" />

      {/* HEADER FUNCTIONAL */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-50 bg-white/80 backdrop-blur-xl border-4 border-black rounded-full px-6 py-3 flex justify-between items-center shadow-xl">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('tool')}>
          <div className="w-10 h-10 circle-accent bg-[#D62828] flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-full" />
          </div>
          <span className="text-xl font-black uppercase tracking-tighter">VoxSync</span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setActiveTab('tool')} className={`bh-nav-link ${activeTab === 'tool' ? 'bg-black text-white' : 'hover:bg-black/5'}`}>Atelier AI</button>
          <button onClick={() => setActiveTab('architecture')} className={`bh-nav-link ${activeTab === 'architecture' ? 'bg-[#003049] text-white' : 'hover:bg-black/5'}`}>Sistem</button>
          <button onClick={() => setActiveTab('pricing')} className={`bh-nav-link ${activeTab === 'pricing' ? 'bg-[#D62828] text-white' : 'hover:bg-black/5'}`}>Upgrade</button>
        </div>

        <div className="hidden md:flex items-center gap-4 border-l-4 border-black pl-6">
           <div className={`w-3 h-3 rounded-full animate-pulse ${currentPlan.price === '0 lei' ? 'bg-blue-500' : 'bg-green-500'}`} />
           <span className="mono text-[10px] font-black uppercase">{currentPlan.name}</span>
        </div>
      </nav>

      <main className="flex-grow pt-32 pb-24">
        
        {/* VIEW: ATELIER AI */}
        {activeTab === 'tool' && (
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* INPUT PANEL */}
            <div className="lg:col-span-5 space-y-8">
              <div className="bh-card p-10 flex flex-col gap-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 circle-accent bg-[#FCBF49]" />
                  <h2 className="text-4xl font-black uppercase tracking-tighter">Fluxul.</h2>
                </div>

                <div className="p-6 bg-[#FDF0D5] border-4 border-black rounded-[2.5rem] flex flex-col gap-6">
                  <div className="flex justify-between items-center px-4">
                    <span className="mono text-[10px] font-black uppercase opacity-40">Status: {isRecording ? 'Ascultare' : 'Așteptare'}</span>
                    {isRecording && <span className="text-2xl font-black mono text-[#D62828]">{formatTime(recordingTime)}</span>}
                  </div>
                  <button 
                    onClick={toggleRecording}
                    className={`bh-button-pill justify-center ${isRecording ? 'bg-[#D62828]' : 'bg-black'}`}
                  >
                    <div className={`w-3 h-3 rounded-full border-2 border-white ${isRecording ? 'bg-white animate-pulse' : 'bg-red-500'}`} />
                    {isRecording ? 'Stop' : 'Start'}
                  </button>
                </div>

                <div className="space-y-4">
                  <label className="mono text-[10px] font-black uppercase px-4 opacity-40">Text Transcris</label>
                  <textarea 
                    className="bh-input h-64 resize-none"
                    value={transcriptInput}
                    onChange={(e) => setTranscriptInput(e.target.value)}
                    placeholder="Vorbește sau scrie..."
                  />
                </div>

                <button 
                  onClick={runAnalysis}
                  disabled={loading || isRecording}
                  className="bh-button-pill w-full justify-center py-6 text-xl bg-[#003049]"
                >
                  {loading ? 'Procesare...' : 'Analiză AI'}
                </button>
              </div>
            </div>

            {/* PREVIEW PANEL */}
            <div className="lg:col-span-7">
              {!summaryData && !loading && (
                <div className="h-full bh-card flex flex-col items-center justify-center p-20 text-center opacity-20">
                  <div className="w-32 h-32 border-8 border-black rounded-full mb-8 flex items-center justify-center">
                    <div className="w-12 h-12 bg-black rounded-full" />
                  </div>
                  <h3 className="text-5xl font-black uppercase tracking-tighter">Rezultate</h3>
                  <p className="mono font-bold mt-4">Analizează conținutul pentru a genera raportul.</p>
                </div>
              )}

              {loading && (
                <div className="h-full bh-card flex flex-col items-center justify-center p-20">
                  <div className="relative w-48 h-48 animate-spin">
                    <div className="absolute top-0 left-0 w-20 h-20 bg-[#D62828] rounded-full border-4 border-black" />
                    <div className="absolute bottom-0 right-0 w-24 h-24 bg-[#FCBF49] rounded-full border-4 border-black" />
                  </div>
                  <p className="mt-12 mono font-black uppercase tracking-[0.5em] animate-pulse">Sincronizare...</p>
                </div>
              )}

              {summaryData && (
                <div className="bh-card p-12 md:p-16 animate-in slide-in-from-bottom-8 duration-500 bg-white">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-16 border-b-4 border-black pb-12">
                    <div>
                       <div className="flex items-center gap-3 mb-4">
                         <div className="w-8 h-8 bg-[#D62828] circle-accent" />
                         <span className="mono text-[10px] font-black uppercase opacity-40">Raport Activ</span>
                       </div>
                       <h2 className="text-6xl font-black uppercase tracking-tighter leading-none">Vox<span className="text-[#D62828]">Report.</span></h2>
                    </div>
                    <div className="flex flex-col gap-3">
                      <button 
                        onClick={copyResultsToClipboard}
                        className={`bh-button-pill text-xs px-6 py-3 border-black shadow-[4px_4px_0_black] ${copyFeedback ? 'bg-green-500' : 'bg-[#FCBF49] text-black'}`}
                      >
                        {copyFeedback ? 'Copiat!' : 'Copiază Text'}
                      </button>
                      <button 
                        onClick={handleDownloadPDF}
                        className={`bh-button-pill text-xs px-6 py-3 border-black shadow-[4px_4px_0_black] ${currentPlan.price === '0 lei' ? 'bg-slate-200 text-slate-400 opacity-60' : 'bg-black text-white'}`}
                      >
                        {currentPlan.price === '0 lei' ? '🔒 PDF (Upgrade)' : 'Descarcă PDF'}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-20">
                    <div className="p-10 bg-[#FDF0D5] rounded-[2.5rem] border-4 border-black">
                      <h4 className="mono text-[10px] font-black uppercase mb-6 opacity-40">Overview</h4>
                      <p className="text-3xl font-bold italic text-slate-800 leading-tight">{summaryData.overview}</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-10">
                      <div className="p-8 border-4 border-black rounded-[2.5rem] bg-[#003049]/5">
                        <h4 className="text-lg font-black uppercase mb-8 border-b-4 border-black pb-2 inline-block">Misiuni</h4>
                        <ul className="space-y-4">
                          {summaryData.actionItems.map((item, i) => (
                            <li key={i} className="flex gap-4 items-start font-bold uppercase text-xs tracking-tight">
                              <div className="w-2 h-2 bg-[#D62828] rounded-full mt-1.5" /> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-8 border-4 border-black rounded-[2.5rem] bg-[#FCBF49]/10">
                        <h4 className="text-lg font-black uppercase mb-8 border-b-4 border-black pb-2 inline-block">Concluzii</h4>
                        <ul className="space-y-4">
                          {summaryData.decisions.map((item, i) => (
                            <li key={i} className="flex gap-4 items-start font-bold italic text-xs tracking-tighter">
                              <div className="w-3 h-3 bg-black rounded-full mt-0.5" /> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW: ARCHITECTURE */}
        {activeTab === 'architecture' && (
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center gap-12 mb-24">
              <div className="w-32 h-32 circle-accent bg-[#FCBF49] flex items-center justify-center">
                 <div className="w-12 h-4 bg-black rounded-full" />
              </div>
              <h2 className="text-9xl font-black uppercase tracking-tighter italic text-[#003049]">Arhitectură.</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
              {ARCHITECTURE.map((node, i) => (
                <div key={i} className="bh-card p-12 flex flex-col items-center text-center group">
                  <div className="mb-8 w-24 h-24 bg-black rounded-full border-4 border-black flex items-center justify-center text-white group-hover:bg-[#D62828] transition-colors">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={node.icon} />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-black mb-6 uppercase tracking-tighter">{node.title}</h3>
                  <p className="mono text-[10px] font-bold opacity-60 leading-relaxed uppercase tracking-widest">{node.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: PRICING */}
        {activeTab === 'pricing' && (
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-32">
              <div className="inline-block px-12 py-6 bg-black text-white rounded-full border-4 border-black mb-12 shadow-[12px_12px_0_#FCBF49]">
                <h2 className="text-8xl font-black uppercase tracking-tighter italic">Prețuri.</h2>
              </div>
              <p className="mono text-sm font-black uppercase tracking-[0.2em] opacity-40 italic">Abonament curent: {currentPlan.name}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-12">
              {PLANS.map((plan, i) => (
                <div key={i} className={`bh-card p-16 flex flex-col relative transition-transform ${plan.recommended ? 'bg-[#FCBF49] scale-105' : 'bg-white'} ${currentPlan.name === plan.name ? 'border-[#D62828] border-8' : ''}`}>
                  {plan.recommended && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white px-10 py-2 rounded-full font-black uppercase tracking-widest text-[10px] border-4 border-black whitespace-nowrap z-20">
                      CEL MAI CUMPĂRAT
                    </div>
                  )}
                  {currentPlan.name === plan.name && (
                    <div className="absolute top-4 right-8 mono text-[8px] font-black uppercase text-[#D62828] tracking-widest bg-white/60 px-3 py-1 rounded-full border border-[#D62828]">Activ</div>
                  )}
                  <h3 className="mono text-[10px] font-black uppercase tracking-[0.4em] mb-12 opacity-50">{plan.name}</h3>
                  
                  <div className="flex items-baseline gap-2 mb-1">
                    <div className="text-8xl font-black tracking-tighter leading-none">{plan.price.split(' ')[0]}</div>
                    <div className="text-3xl font-black uppercase">{plan.price.split(' ')[1]}</div>
                  </div>
                  <div className="mono text-[10px] font-bold uppercase tracking-widest opacity-40 mb-6">/ lună</div>

                  <div className="text-[11px] font-black uppercase tracking-[0.3em] mb-16 bg-white/40 rounded-full py-2 px-6 inline-block w-fit border-2 border-black/10 text-[#003049]">
                    {plan.minutes}
                  </div>
                  <ul className="space-y-8 mb-20 flex-grow">
                    {plan.features.map((f, idx) => (
                      <li key={idx} className="text-xs font-bold uppercase tracking-widest flex items-center gap-6">
                        <div className="w-3 h-3 rounded-full bg-[#D62828] border-2 border-black" /> {f}
                      </li>
                    ))}
                  </ul>
                  <button 
                    onClick={() => selectPlan(plan)}
                    disabled={currentPlan.name === plan.name}
                    className={`bh-button-pill w-full justify-center ${currentPlan.name === plan.name ? 'bg-slate-100 border-slate-300 cursor-not-allowed text-slate-400' : (plan.recommended ? 'bg-black' : 'bg-[#D62828]')}`}
                  >
                    {currentPlan.name === plan.name ? 'Planul tău' : 'Activează'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-black text-white rounded-t-[5rem] border-t-8 border-black p-16 md:p-24 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-20">
          <div className="col-span-1 md:col-span-1 flex flex-col justify-center gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-white flex items-center justify-center">
                <div className="w-4 h-4 bg-[#D62828] rounded-full" />
              </div>
              <span className="text-3xl font-black uppercase italic tracking-tighter">VoxSync</span>
            </div>
            <p className="mono text-[9px] font-bold uppercase tracking-[0.5em] opacity-40">
              Bauhaus Collective Design.<br />Est. 2025
            </p>
          </div>
          
          <div className="bg-[#D62828] rounded-[3.5rem] p-10 flex flex-col gap-6 shadow-[8px_8px_0_white]">
            <h4 className="mono text-[10px] font-black uppercase tracking-widest opacity-60">Status</h4>
            <div className="flex flex-col gap-3 font-bold uppercase text-[11px] tracking-tight">
              <span>Node: Bucharest_01</span>
              <span>Sync: Stabil</span>
              <span className="text-black">Prețuri actualizate: lei</span>
            </div>
          </div>

          <div className="bg-[#FCBF49] text-black rounded-[3.5rem] p-10 flex flex-col gap-6 shadow-[8px_8px_0_#003049]">
            <h4 className="mono text-[10px] font-black uppercase tracking-widest opacity-60 text-black/40">Suport</h4>
            <div className="text-xl font-black uppercase tracking-tighter underline hover:no-underline transition-all">hello@voxsync.ai</div>
          </div>

          <div className="flex flex-col justify-center items-center gap-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#003049] rounded-full border-4 border-white" />
              <div className="w-12 h-12 bg-white rounded-full border-4 border-black" />
            </div>
            <span className="mono text-[10px] uppercase opacity-30 tracking-[0.3em]">v2.6.5-LEI</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
