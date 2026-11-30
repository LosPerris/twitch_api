import { SEGOE_STYLE } from './matrixConstants';

export function MatrixRebootScreen({ lines }: { lines: string[] }) {
    return (
        <div className="absolute inset-0 z-50 bg-[#0c0c0c] text-[#cccccc] font-['Consolas','Lucida_Console',monospace] text-sm p-1 flex flex-col leading-tight overflow-hidden pointer-events-auto">
            {lines.map((line, i) => (
                <div key={i} style={{ minHeight: '1.25rem' }}>{line === '' ? '\u00A0' : line}</div>
            ))}
            <div className="animate-pulse">_</div>
        </div>
    );
}

export function MatrixBsodScreen({ progress }: { progress: number }) {
    return (
        <div className="absolute inset-0 z-[60] bg-black text-white font-sans pointer-events-auto cursor-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 grid grid-cols-2 gap-1 mt-[-5vh]">
                <div className="w-16 h-16 bg-[#0078D4]"></div>
                <div className="w-16 h-16 bg-[#0078D4]"></div>
                <div className="w-16 h-16 bg-[#0078D4]"></div>
                <div className="w-16 h-16 bg-[#0078D4]"></div>
            </div>

            <div className="absolute bottom-[15%] left-0 w-full flex flex-col items-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" className="animate-spin h-10 w-10 text-white mb-6" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" /><path fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12zm2 5.291A7.96 7.96 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938z" className="opacity-75" /></svg>

                <div className="text-xl md:text-2xl font-normal tracking-wide" style={SEGOE_STYLE}>
                    Restableciendo este equipo {progress}%
                </div>
            </div>
        </div>
    );
}

export function MatrixNeoEndingScreen({ joke }: { joke: string }) {
    return (
        <div
            className="absolute inset-0 z-[70] bg-black text-[#00ff44] font-mono p-8 flex flex-col justify-center items-center pointer-events-auto cursor-none animate-fade-in"
            style={{ animationDuration: '0.8s' }}
        >
            <div className="max-w-4xl w-full flex flex-col gap-12">
                <div
                    className="text-2xl md:text-5xl leading-relaxed crt-text-glow font-bold animate-fade-in text-center md:text-left"
                    style={{ animationDuration: '2s', animationDelay: '0.5s', animationFillMode: 'both' }}
                >
                    {joke}
                </div>

                <div
                    className="text-xl md:text-3xl text-right opacity-80 crt-text-glow font-bold animate-fade-in flex items-center justify-end gap-3"
                    style={{ animationDuration: '1s', animationDelay: '3s', animationFillMode: 'both' }}
                >
                    - NEO
                    <span className="animate-pulse inline-block w-4 md:w-5 h-8 md:h-10 bg-[#00ff44]" />
                </div>
            </div>
        </div>
    );
}

export function MatrixEasterEggStyles() {
    return (
        <style>{`
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes slideUpFade { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
            .animate-fade-in { animation: fadeIn 2s ease-out forwards; }
            .animate-slide-up { animation: slideUpFade 0.8s ease-out forwards; opacity: 0; }
            .crt-text-glow   { text-shadow: 0 0 5px rgba(0,255,68,0.5), 0 0 10px rgba(0,255,68,0.3); }
        `}</style>
    );
}
