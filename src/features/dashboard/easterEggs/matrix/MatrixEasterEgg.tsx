import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useTheme } from '@/core/theme/useTheme';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useSession } from '@/core/session/useSession';
import { BOOT_SEQUENCE, type DialogStep } from './matrixConstants';
import { getLocales } from './matrixLocales';
import { useMatrixRain } from './useMatrixRain';
import {
    MatrixBsodScreen,
    MatrixEasterEggStyles,
    MatrixNeoEndingScreen,
    MatrixRebootScreen
} from './MatrixSpecialScreens';

export function MatrixEasterEgg({ onClose }: { onClose: () => void }) {
    const { setTheme } = useTheme();
    const { locale } = useTranslation();
    const { session } = useSession();

    const username = session?.login || 'usuario';
    const LOCALES = useMemo(() => getLocales(username), [username]);

    const langKey = (locale?.split('-')[0] as keyof typeof LOCALES) || 'en';
    const T = LOCALES[langKey] ?? LOCALES.en;

    const [step, setStep] = useState(0);
    const textRef = useRef<HTMLSpanElement>(null);
    const [isTyping, setIsTyping] = useState(false);
    const [isRebooting, setIsRebooting] = useState(false);
    const [rebootLines, setRebootLines] = useState<string[]>([]);
    const [isBsod, setIsBsod] = useState(false);
    const [bsodProgress, setBsodProgress] = useState(0);
    const [isNeoEnding, setIsNeoEnding] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);

    const stepRef = useRef(step);
    useEffect(() => { stepRef.current = step; }, [step]);

    useMatrixRain(canvasRef, stepRef);

    const dialogs = useMemo<DialogStep[]>(() => [
        { text: T.intro1 },
        { text: T.intro2 },
        { text: T.intro3 },
        { text: T.intro4 },
        { text: T.intro5 },
        { text: T.morpheus_question },
        {
            text: T.choose,
            options: [
                {
                    label: T.blue_pill,
                    action: () => {
                        setStep(100);
                        setTheme('dark');
                        setTimeout(() => {
                            if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
                            onClose();
                        }, 5000);
                    },
                },
                {
                    label: T.red_pill,
                    action: () => {
                        setStep(200);
                        setTimeout(() => setIsRebooting(true), 4500);
                        setTimeout(() => { setIsRebooting(false); setIsBsod(true); }, 12500);
                        setTimeout(() => { setIsBsod(false); setIsNeoEnding(true); }, 17000);
                        setTimeout(() => {
                            setTheme('matrix');
                            setIsNeoEnding(false);
                            setBsodProgress(0);
                            if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
                            onClose();
                        }, 23000);
                    },
                },
            ],
        },
    ], [setTheme, T, onClose]);

    const currentDialog = useMemo(() => {
        if (step < dialogs.length) return dialogs[step];
        if (step === 100) return { text: T.final_blue };
        if (step === 200) return { text: T.final_red };
        return null;
    }, [step, dialogs, T]);

    const charInfo = useMemo(() => {
        if (currentDialog?.options) return { src: '/img/matrix/pildora.svg', alt: 'Pildora', label: 'PÍLDORA' };
        if (currentDialog?.text === T.morpheus_question) return { src: '/img/matrix/morfeo.svg', alt: 'Morfeo', label: 'MORFEO' };
        if (currentDialog?.text === T.intro1) return { src: '/img/matrix/neo-stop.svg', alt: 'Neo', label: T.sysadmin };
        return { src: '/img/matrix/neo.svg', alt: 'Neo', label: T.sysadmin };
    }, [currentDialog, T]);

    useEffect(() => {
        if (!currentDialog) return;

        setIsTyping(true);
        if (textRef.current) textRef.current.textContent = '';

        let timeoutId: ReturnType<typeof setTimeout>;
        let i = 0;

        const typeNext = () => {
            if (i < currentDialog.text.length) {
                if (textRef.current) textRef.current.textContent = currentDialog.text.slice(0, i + 1);
                i++;
                timeoutId = setTimeout(typeNext, 30 + Math.random() * 50);
            } else {
                setIsTyping(false);
            }
        };
        timeoutId = setTimeout(typeNext, 400);

        return () => clearTimeout(timeoutId);
    }, [step, currentDialog]);

    useEffect(() => {
        if (!isRebooting) {
            setRebootLines([]);
            return;
        }

        let index = 0;
        let charIndex = 0;
        let timeoutId: ReturnType<typeof setTimeout>;

        const addLine = () => {
            if (index >= BOOT_SEQUENCE.length) return;
            const line = BOOT_SEQUENCE[index];

            if (line.startsWith('TYPE:')) {
                const parts = line.replace('TYPE:', '').split('|');
                const prompt = parts[0];
                const command = parts[1];

                if (charIndex === 0) {
                    setRebootLines(prev => [...prev, prompt]);
                }

                if (charIndex < command.length) {
                    setRebootLines(prev => {
                        const newLines = [...prev];
                        newLines[newLines.length - 1] = prompt + command.substring(0, charIndex + 1);
                        return newLines;
                    });
                    charIndex++;
                    timeoutId = setTimeout(addLine, 20 + Math.random() * 50);
                } else {
                    charIndex = 0;
                    index++;
                    timeoutId = setTimeout(addLine, 500);
                }
            } else {
                setRebootLines(prev => [...prev, line]);
                index++;
                timeoutId = setTimeout(addLine, 150 + Math.random() * 300);
            }
        };
        timeoutId = setTimeout(addLine, 200);

        return () => clearTimeout(timeoutId);
    }, [isRebooting]);

    useEffect(() => {
        if (!isBsod) {
            setBsodProgress(0);
            return;
        }

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 10) + 2;
            if (progress >= 100) { progress = 100; clearInterval(interval); }
            setBsodProgress(progress);
        }, 800);

        return () => clearInterval(interval);
    }, [isBsod]);

    const handleNext = useCallback(() => {
        if (!currentDialog) return;

        if (isTyping) {
            if (textRef.current) textRef.current.textContent = currentDialog.text;
            setIsTyping(false);
            return;
        }

        if (currentDialog.options || step === 100 || step === 200 || isRebooting || isBsod || isNeoEnding) return;

        if (step < dialogs.length - 1) setStep(s => s + 1);
    }, [currentDialog, isTyping, step, dialogs.length, isRebooting, isBsod, isNeoEnding]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === ' ' || e.key === 'Enter') {
                handleNext();
            } else if (e.key === 'Escape') {
                onClose();
                if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isTyping, currentDialog, step, dialogs.length, onClose, handleNext]);

    const isRedStep = step === 200;
    const isSpecialScreen = isRebooting || isBsod || isNeoEnding;
    const isMorpheus = currentDialog?.text === T.morpheus_question;

    return (
        <div
            className="fixed inset-0 z-[99999] bg-black font-mono overflow-hidden select-none cursor-text text-[#00ff44]"
            role="dialog"
            aria-modal="true"
            onClick={handleNext}
        >
            <canvas
                ref={canvasRef}
                className="absolute inset-0 z-10 opacity-70"
                style={{ filter: 'contrast(1.2) brightness(1.2)' }}
            />

            {isRebooting && <MatrixRebootScreen lines={rebootLines} />}
            {isBsod && <MatrixBsodScreen progress={bsodProgress} />}

            <div className={`absolute inset-0 z-20 flex flex-col md:flex-row w-full h-full pointer-events-auto ${isSpecialScreen ? 'hidden' : ''}`}>

                <div className="w-full md:w-1/2 h-1/2 md:h-full p-8 md:p-16 lg:p-24 flex flex-col justify-center relative z-10">
                    <div className="max-w-2xl w-full mx-auto h-[300px] md:h-[450px] flex flex-col justify-start">
                        <div
                            className="text-xl md:text-3xl lg:text-4xl leading-relaxed tracking-wider crt-text-glow font-bold text-[#00ff44] font-['Consolas','Courier_New',monospace]"
                            style={isRedStep ? { color: '#ff3333', textShadow: '0 0 10px rgba(255,0,0,0.8)' } : undefined}
                        >
                            <span className="opacity-50 block text-xs md:text-sm mb-6 font-normal tracking-normal font-['Consolas','Courier_New',monospace]">C:\Windows\System32&gt; sys_override.exe</span>
                            <span ref={textRef} />
                            <span
                                className="animate-pulse inline-block w-2 md:w-3 h-[1em] bg-[#00ff44] align-baseline ml-1"
                                style={isRedStep ? { backgroundColor: '#ff3333' } : undefined}
                            />
                        </div>

                        {!isTyping && currentDialog?.options && (
                            <div className="mt-16 flex flex-col gap-6">
                                {currentDialog.options.map((opt, idx) => (
                                    <button
                                        key={opt.label}
                                        onClick={e => { e.stopPropagation(); opt.action(); }}
                                        className="animate-slide-up text-left px-8 py-5 border-l-4 border-[#00ff44] bg-[#002205] text-[#00ff44] font-bold text-lg md:text-2xl tracking-widest uppercase hover:bg-[#00ff44] hover:text-[#001100] transition-colors duration-300 shadow-lg"
                                        style={{
                                            animationDelay: `${idx * 0.5}s`,
                                            ...(isRedStep ? { borderColor: '#ff3333', backgroundColor: '#330000', color: '#ff3333' } : {})
                                        }}
                                    >
                                        &gt; {opt.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        {!isTyping && !currentDialog?.options && step !== 100 && step !== 200 && (
                            <div className="mt-12 flex gap-2 animate-pulse">
                                <div className="w-5 h-5 bg-[#00ff44]" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="w-full md:w-1/2 h-1/2 md:h-full relative flex items-center justify-center p-4">
                    <div className="relative animate-fade-in flex flex-col items-center w-full max-w-sm">

                        <div
                            className="relative border border-[#00ff44]/30 bg-[#001100]/40 pt-6 px-6 pb-0 w-full rounded-sm shadow-[0_0_30px_rgba(0,255,68,0.1)] overflow-hidden"
                            style={isRedStep ? { borderColor: 'rgba(255,51,51,0.4)', backgroundColor: 'rgba(34,0,0,0.6)', boxShadow: '0 0 30px rgba(255,0,0,0.2)' } : undefined}
                        >
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#00ff44]" style={isRedStep ? { borderColor: '#ff3333' } : undefined} />
                            <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#00ff44]" style={isRedStep ? { borderColor: '#ff3333' } : undefined} />
                            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#00ff44]" style={isRedStep ? { borderColor: '#ff3333' } : undefined} />
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#00ff44]" style={isRedStep ? { borderColor: '#ff3333' } : undefined} />

                            <div className="absolute top-3 left-4 flex items-center gap-2 z-20">
                                <div className="w-2 h-2 rounded-full bg-[#00ff44] animate-pulse" style={isRedStep ? { backgroundColor: '#ff3333' } : undefined} />
                                <span className="text-[10px] md:text-xs font-mono tracking-widest text-[#00ff44]/80 uppercase" style={isRedStep ? { color: '#ff3333' } : undefined}>
                                    LINK // {isMorpheus ? 'ENCRYPTED' : 'SYS.ADMIN'}
                                </span>
                            </div>

                            <div
                                className="absolute inset-0 pointer-events-none opacity-20 z-10"
                                style={{
                                    backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, ${isRedStep ? '#ff3333' : '#00ff44'} 3px, ${isRedStep ? '#ff3333' : '#00ff44'} 4px)`,
                                    backgroundSize: '100% 4px',
                                    mixBlendMode: 'overlay'
                                }}
                            />

                            <img
                                src={charInfo.src}
                                alt={charInfo.alt}
                                className={`w-full h-48 md:h-72 object-contain object-bottom origin-bottom pointer-events-none opacity-90 transition-transform duration-700 relative z-0 mt-4 ${isMorpheus ? 'scale-[1.4] md:scale-[1.6]' : 'scale-100'}`}
                                style={{
                                    filter: isRedStep
                                        ? 'invert(0.5) sepia(1) saturate(5) hue-rotate(330deg) brightness(0.9) drop-shadow(0 0 10px rgba(255,51,51,0.5))'
                                        : 'invert(0.5) sepia(1) saturate(5) hue-rotate(80deg) brightness(0.9) drop-shadow(0 0 10px rgba(0,255,68,0.5))'
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {isNeoEnding && <MatrixNeoEndingScreen joke={T.neo_joke} />}
            <MatrixEasterEggStyles />
        </div>
    );
}