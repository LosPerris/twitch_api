import { Gift, MessageSquare, Settings2 } from 'lucide-react';
import { OverlayConnectionBadge } from '@/features/overlay/components/OverlayConnectionBadge';
import { OverlayUrlButton } from '@/features/overlay/components/OverlayUrlButton';
import { ToolPanelHeader } from '@/features/tools/components/ToolPanelHeader';
import { InfoTooltip } from '@/shared/ui/InfoTooltip';
import {
    hoverSubtleChip,
    toolConfigSegment,
    toolHeaderDivider,
    toolHeaderIconBtn
} from '@/core/utils/tw';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsRouletteViewState = ReturnType<typeof useBitsRouletteView>;

type BitsRouletteHeaderProps = Pick<
    BitsRouletteViewState,
    | 'active'
    | 'aT'
    | 'enabled'
    | 'saving'
    | 'toggleEnabled'
    | 'reactionGroupRef'
    | 'reactionPill'
    | 'smoothReactionPill'
    | 'reactionModes'
    | 'reactionMode'
    | 'reactionBtnRefs'
    | 'selectReactionMode'
    | 'announceChat'
    | 'toggleAnnounceChat'
> & {
    onOpenConfig: () => void;
};

export function BitsRouletteHeader({
    active,
    aT,
    enabled,
    saving,
    toggleEnabled,
    reactionGroupRef,
    reactionPill,
    smoothReactionPill,
    reactionModes,
    reactionMode,
    reactionBtnRefs,
    selectReactionMode,
    announceChat,
    toggleAnnounceChat,
    onOpenConfig
}: BitsRouletteHeaderProps) {
    return (
        <ToolPanelHeader
            icon={Gift}
            title={aT.title}
            description={aT.desc}
            status={
                <>
                    <OverlayConnectionBadge tool="bits-roulette" active={active} compact />
                    <span className={toolHeaderDivider} aria-hidden />
                    <OverlayUrlButton tool="bits-roulette" compact />
                    <button
                        type="button"
                        onClick={onOpenConfig}
                        title={aT.openConfig}
                        aria-label={aT.openConfig}
                        className={toolHeaderIconBtn}
                    >
                        <Settings2 className="size-4" />
                    </button>
                    <InfoTooltip text={aT.triggerHint} />
                </>
            }
            config={
                <>
                    <label
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[0.75rem] font-medium transition ${
                            enabled
                                ? 'border-success/30 bg-success/10 text-success'
                                : 'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main'
                        } ${saving ? 'cursor-not-allowed opacity-50' : ''}`}
                    >
                        <input
                            type="checkbox"
                            checked={enabled}
                            disabled={saving}
                            onChange={(e) => void toggleEnabled(e.target.checked)}
                            className="size-3.5 shrink-0 accent-primary"
                        />
                        {aT.enabled}
                    </label>
                    <span className={toolHeaderDivider} aria-hidden />
                    <div
                        ref={reactionGroupRef}
                        className={`relative ${toolConfigSegment}`}
                        role="tablist"
                        aria-label={aT.reactionMode}
                    >
                        {reactionPill ? (
                            <span
                                aria-hidden
                                className={`pointer-events-none absolute z-0 rounded-md bg-primary/20 motion-reduce:transition-none ${
                                    smoothReactionPill
                                        ? 'transition-[top,left,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                                        : ''
                                }`}
                                style={{
                                    top: reactionPill.top,
                                    left: reactionPill.left,
                                    width: reactionPill.width,
                                    height: reactionPill.height
                                }}
                            />
                        ) : null}
                        {reactionModes.map(({ id, label }, i) => {
                            const selected = reactionMode === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    ref={(el) => {
                                        reactionBtnRefs.current[i] = el;
                                    }}
                                    onClick={() => selectReactionMode(id)}
                                    className={`relative z-[1] inline-flex h-full items-center rounded-md px-2.5 text-[0.75rem] leading-none transition-colors duration-200 ${
                                        selected
                                            ? 'font-semibold text-primary'
                                            : `font-medium text-text-muted ${hoverSubtleChip}`
                                    }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                </>
            }
            trailing={
                <button
                    type="button"
                    onClick={toggleAnnounceChat}
                    title={
                        announceChat
                            ? `${aT.announceChat} · ${aT.announceChatHint}`
                            : aT.announceChat
                    }
                    aria-pressed={announceChat}
                    aria-label={aT.announceChat}
                    className={`${toolHeaderIconBtn} ${
                        announceChat ? 'bg-primary/10 text-primary' : ''
                    }`}
                >
                    <MessageSquare className="size-4" />
                </button>
            }
        />
    );
}
