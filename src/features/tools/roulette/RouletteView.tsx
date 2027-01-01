import { Dices, History, Loader2, MessageSquare, Pause, Play, RotateCcw, RotateCw, Trash2, Users } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useDashboardScreen } from '@/features/dashboard/lib/tabs/useDashboardScreen';
import { appPath } from '@/core/config/paths';
import { useRequiredSession } from '@/core/session/useSession';
import { useRouletteController } from '@/features/tools/roulette/hooks/useRouletteController';
import { RouletteWheelDisplay } from '@/features/tools/roulette/RouletteWheelDisplay';
import { OverlayConnectionBadge } from '@/features/overlay/components/OverlayConnectionBadge';
import { OverlayHeaderActions } from '@/features/overlay/components/OverlayHeaderActions';
import { UpdateTwitchPermissionsCallout } from '@/features/dashboard/components/UpdateTwitchPermissions';
import { useOverlayPublish } from '@/features/overlay/hooks/useOverlayPublish';
import {
    fadeIn,
    hoverSubtleIconBtn,
    toolPanelShell,
    toolHeaderIconBtn,
    toolHeaderDivider,
    toolConfigInput,
    toolConfigSegment
} from '@/core/utils/tw';
import { EligibilityDropdown } from '@/features/tools/components/EligibilityDropdown';
import { ToolPanelHeader } from '@/features/tools/components/ToolPanelHeader';
import { ToolOverlayConfigPanel } from '@/features/tools/components/ToolOverlayConfigPanel';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { InfoTooltip } from '@/shared/ui/InfoTooltip';
import { useTranslation } from '@/core/i18n/I18nContext';
import { useToolFocus } from '@/features/dashboard/lib/ui/ToolFocusContext';

export function RouletteView({ active = true }: { active?: boolean }) {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const rlT = t.tools.roulette;
    const cT = t.tools.overlayConfig;
    const { showToast } = useToast();
    const { focusMode } = useToolFocus();
    const listRef = useRef<HTMLUListElement>(null);
    const screen = useDashboardScreen('appearance');
    const configOpen = screen.open;

    const handleStateChange = useOverlayPublish({
        tool: 'roulette',
        session,
        active,
        isCritical: (state) =>
            state.isSpinning || state.winner !== null || !state.isOpen,
        resetCacheWhen: (state) => !state.isOpen || state.winner !== null
    });

    const {
        chatters,
        filters,
        setFilters,
        isOpen,
        isSpinning,
        winner,
        lastSpinCount,
        announceWinnerInChat,
        entryMode,
        setEntryMode,
        keywordInput,
        setKeywordInput,
        winnerHistory,
        clearHistory,
        resetAll,
        wheelRotation,
        wheelTransition,
        toggleOpen,
        loadChatters,
        spin,
        onWheelTransitionEnd,
        toggleAnnounceWinner,
        dismissWinner,
        removeWinnerAndRespin,
        setWheelColor
    } = useRouletteController({
        session,
        active,
        onStateChange: handleStateChange,
        showToast
    });

    useEffect(() => {
        const el = listRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    }, [chatters]);

    useEffect(() => {
        const el = document.querySelector<HTMLElement>('[data-dashboard-scroll]');
        if (el) el.scrollTop = 0;
    }, [configOpen]);

    const entryLocked = isOpen || isSpinning;

    if (configOpen) {
        return (
            <div className="animate-fade-soft min-h-0" style={{ animationDuration: '0.28s' }}>
                <ToolOverlayConfigPanel
                    tool="roulette"
                    onBack={screen.hide}
                    showPreview
                    onColorChange={setWheelColor}
                />
            </div>
        );
    }

    return (
        <div className={`${toolPanelShell(focusMode)} ${focusMode ? '' : fadeIn}`}>
            <ToolPanelHeader
                icon={Dices}
                title={rlT.title}
                description={rlT.desc}
                status={
                    <>
                        <OverlayConnectionBadge tool="roulette" active={active} compact />
                        <span className={toolHeaderDivider} aria-hidden />
                        <OverlayHeaderActions
                            tool="roulette"
                            configLabel={cT.openConfig}
                            onOpenConfig={screen.show}
                            trailing={
                                <InfoTooltip
                                    text={rlT.infoTooltip}
                                    docsHref={appPath('/docs/herramientas/roulette/')}
                                />
                            }
                        />
                    </>
                }
                config={
                    <>
                        <EligibilityDropdown
                            filters={filters}
                            disabled={isSpinning}
                            onChange={setFilters}
                        />
                        <span className={toolHeaderDivider} aria-hidden />
                        <div className="flex flex-wrap items-center gap-2">
                            <div className={toolConfigSegment}>
                                <button
                                    type="button"
                                    disabled={entryLocked}
                                    onClick={() => setEntryMode('presence')}
                                    className={`inline-flex h-full items-center rounded-md px-2.5 text-[0.75rem] font-medium leading-none transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                        entryMode === 'presence'
                                            ? 'bg-primary/15 text-primary'
                                            : 'text-text-muted hover:bg-white/[0.06] hover:text-text-main'
                                    }`}
                                >
                                    {rlT.entryPresence}
                                </button>
                                <button
                                    type="button"
                                    disabled={entryLocked}
                                    onClick={() => setEntryMode('keyword')}
                                    className={`inline-flex h-full items-center rounded-md px-2.5 text-[0.75rem] font-medium leading-none transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                        entryMode === 'keyword'
                                            ? 'bg-primary/15 text-primary'
                                            : 'text-text-muted hover:bg-white/[0.06] hover:text-text-main'
                                    }`}
                                >
                                    {rlT.entryKeyword}
                                </button>
                            </div>
                            {entryMode === 'keyword' ? (
                                <div className="relative w-[140px]">
                                    <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[0.75rem] font-bold leading-none text-text-muted">
                                        !
                                    </span>
                                    <input
                                        type="text"
                                        value={keywordInput}
                                        onChange={(e) => setKeywordInput(e.target.value)}
                                        disabled={entryLocked}
                                        className={`${toolConfigInput} pl-6`}
                                        placeholder={rlT.keywordPlaceholder}
                                        aria-label={rlT.keywordLabel}
                                    />
                                </div>
                            ) : null}
                        </div>
                    </>
                }
                trailing={
                    <>
                        <button
                            type="button"
                            onClick={toggleAnnounceWinner}
                            disabled={isSpinning}
                            title={
                                announceWinnerInChat
                                    ? rlT.announceChatOn
                                    : rlT.announceChatOff
                            }
                            aria-pressed={announceWinnerInChat}
                            aria-label={
                                announceWinnerInChat
                                    ? rlT.announceChatOn
                                    : rlT.announceChatOff
                            }
                            className={`${toolHeaderIconBtn} disabled:opacity-50 ${
                                announceWinnerInChat ? 'bg-primary/10 text-primary' : ''
                            }`}
                        >
                            <MessageSquare className="size-4" />
                        </button>
                        <span className={toolHeaderDivider} aria-hidden />
                        {entryMode === 'presence' ? (
                            <button
                                type="button"
                                onClick={() => {
                                    void loadChatters({ force: true });
                                    showToast(rlT.listUpdated, 'success');
                                }}
                                disabled={!isOpen || isSpinning}
                                title={rlT.reloadUsers}
                                aria-label={rlT.reloadUsers}
                                className={toolHeaderIconBtn}
                            >
                                <RotateCw className="size-4" />
                            </button>
                        ) : null}
                        <button
                            type="button"
                            onClick={resetAll}
                            title={rlT.reset}
                            aria-label={rlT.reset}
                            className={`${toolHeaderIconBtn} text-warning hover:bg-warning/10`}
                        >
                            <RotateCcw className="size-4" />
                        </button>
                        <span className={toolHeaderDivider} aria-hidden />
                        <button
                            type="button"
                            onClick={() => void toggleOpen()}
                            title={isOpen ? rlT.pauseEntries : rlT.openEntries}
                            aria-label={isOpen ? rlT.pauseEntries : rlT.openEntries}
                            className={`${toolHeaderIconBtn} ${
                                isOpen
                                    ? 'text-warning hover:bg-warning/10'
                                    : 'text-success hover:bg-success/10'
                            }`}
                        >
                            {isOpen ? <Pause className="size-4" /> : <Play className="size-4" />}
                        </button>
                    </>
                }
            />

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 sm:p-5">
                <UpdateTwitchPermissionsCallout
                    hints={['chatters']}
                    message={rlT.permissionsNeeded}
                    className="mb-3 shrink-0"
                />

                <div className="flex min-h-0 flex-1 flex-col gap-4 md:flex-row md:items-stretch md:gap-5">
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center">
                        <div className="w-full max-w-[320px]">
                            <RouletteWheelDisplay
                                chatters={chatters}
                                wheelRotation={wheelRotation}
                                wheelTransition={wheelTransition}
                                isSpinning={isSpinning}
                                winner={winner}
                                lastSpinCount={lastSpinCount}
                                wheelColor="auto"
                                variant="full"
                                announceWinnerInChat={announceWinnerInChat}
                                onWheelTransitionEnd={onWheelTransitionEnd}
                                onDismissWinner={dismissWinner}
                                onRespinWithoutWinner={removeWinnerAndRespin}
                            />
                        </div>

                        <div className="mt-3 text-center">
                            <button
                                type="button"
                                onClick={spin}
                                disabled={isSpinning || chatters.length === 0}
                                className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-2.5 text-[0.9375rem] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-primary-hover active:translate-y-px disabled:opacity-50 disabled:hover:translate-y-0"
                            >
                                {isSpinning ? (
                                    <Loader2 className="size-4 animate-spin" />
                                ) : (
                                    <Play className="size-4" />
                                )}
                                {isSpinning ? rlT.spinning : rlT.spinBtn}
                            </button>
                            <p className="mt-2 text-[0.6875rem] italic text-text-muted">
                                {entryMode === 'keyword' ? rlT.keywordHint : rlT.twitchDelay}
                            </p>
                        </div>
                    </div>

                    <aside className="flex w-full min-h-0 shrink-0 flex-col gap-3 md:w-[220px] lg:w-[240px]">
                        <div className="flex min-h-0 flex-1 flex-col text-left">
                            <p className="mb-1.5 shrink-0 truncate text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
                                {rlT.participants}
                                <span className="ml-1 tabular-nums text-text-main/80">
                                    ({chatters.length})
                                </span>
                            </p>
                            <div className="flex min-h-[140px] flex-1 flex-col overflow-hidden rounded-lg border border-border-strong bg-bg-secondary md:min-h-0">
                                {chatters.length === 0 ? (
                                    <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-4 py-6 text-center">
                                        <span
                                            className={`inline-flex size-10 items-center justify-center rounded-full border border-border-subtle bg-bg-tertiary/80 text-text-muted ${
                                                isOpen ? 'animate-pulse text-primary' : ''
                                            }`}
                                        >
                                            {isOpen && entryMode === 'keyword' ? (
                                                <MessageSquare className="size-4" aria-hidden />
                                            ) : (
                                                <Users className="size-4" aria-hidden />
                                            )}
                                        </span>
                                        <div className="space-y-1">
                                            <p className="text-[0.8rem] font-semibold text-text-main">
                                                {rlT.waitingEmptyTitle}
                                            </p>
                                            <p className="text-[0.7rem] leading-snug text-text-muted">
                                                {!isOpen
                                                    ? rlT.waitingEmptyClosed
                                                    : entryMode === 'keyword'
                                                      ? rlT.waitingEmptyKeyword
                                                      : rlT.waitingEmptyPresence}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <ul
                                        ref={listRef}
                                        className="flex-1 overflow-y-auto overflow-x-hidden p-1"
                                    >
                                        {chatters.map((u) => (
                                            <li
                                                key={u.user_login}
                                                className="flex items-center gap-1.5 border-b border-border-subtle px-2.5 py-1.5 text-[0.8rem] last:border-0"
                                            >
                                                <span className="min-w-0 flex-1 truncate font-medium text-text-main">
                                                    {u.user_name}
                                                </span>
                                                {(u.sub || u.mod || u.vip) && (
                                                    <span className="flex shrink-0 gap-0.5">
                                                        {u.mod ? (
                                                            <span className="rounded bg-green-500/20 px-1 py-px text-[0.55rem] font-bold text-green-400">
                                                                M
                                                            </span>
                                                        ) : null}
                                                        {u.vip ? (
                                                            <span className="rounded bg-amber-500/20 px-1 py-px text-[0.55rem] font-bold text-amber-400">
                                                                V
                                                            </span>
                                                        ) : null}
                                                        {u.sub ? (
                                                            <span className="rounded bg-primary/20 px-1 py-px text-[0.55rem] font-bold text-brand-text">
                                                                S
                                                            </span>
                                                        ) : null}
                                                    </span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>

                        {winnerHistory.length > 0 ? (
                            <div className="shrink-0 text-left">
                                <div className="mb-1.5 flex items-center gap-1.5">
                                    <History className="size-3.5 shrink-0 text-text-muted" />
                                    <p className="min-w-0 truncate text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
                                        {rlT.historyTitle}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={clearHistory}
                                        title={rlT.historyClear}
                                        aria-label={rlT.historyClear}
                                        className={`ml-auto shrink-0 rounded-md p-1 text-text-muted ${hoverSubtleIconBtn}`}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </button>
                                </div>
                                <ul className="max-h-[110px] overflow-y-auto rounded-lg border border-border-subtle bg-bg-overlay/40 p-1">
                                    {winnerHistory.map((h) => (
                                        <li
                                            key={`${h.user_login}-${h.at}`}
                                            className="border-b border-border-subtle px-2.5 py-1.5 text-[0.75rem] last:border-0"
                                            title={new Date(h.at).toLocaleString()}
                                        >
                                            <span className="block truncate font-medium text-text-main">
                                                {h.user_name}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}
                    </aside>
                </div>
            </div>
        </div>
    );
}
