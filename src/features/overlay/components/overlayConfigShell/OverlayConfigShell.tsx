import { useRef, useState, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { OverlayConnectionBadge } from '@/features/overlay/components/OverlayConnectionBadge';
import { OverlayUrlButton } from '@/features/overlay/components/OverlayUrlButton';
import type { OverlayTool } from '@/features/overlay/lib/types';
import { useOverlayConfigNavPill } from '@/features/overlay/components/overlayConfigShell/useOverlayConfigNavPill';
import { useOverlayConfigPanelHeight } from '@/features/overlay/components/overlayConfigShell/useOverlayConfigPanelHeight';
import { fadeIn, panelCard, sidebarNavItem, toolHeaderIconBtn } from '@/core/utils/tw';

export type OverlayConfigSection<T extends string> = {
    id: T;
    label: string;
};

type OverlayConfigShellProps<T extends string> = {
    tool: OverlayTool;
    title: string;
    description?: string;
    backLabel: string;
    onBack: () => void;
    sections: OverlayConfigSection<T>[];
    initialSection?: T;
    savingLabel?: string | null;
    enableToggle?: ReactNode;
    preview?: ReactNode;
    previewTitle?: string;
    previewHint?: string;
    /** Antes de abrir el modal de URL (p. ej. flush draft home → prefs). */
    onBeforeOverlayUrl?: () => void;
    children: (active: T) => ReactNode;
};

export function OverlayConfigShell<T extends string>({
    tool,
    title,
    description,
    backLabel,
    onBack,
    sections,
    initialSection,
    savingLabel,
    enableToggle,
    preview,
    previewTitle,
    previewHint,
    onBeforeOverlayUrl,
    children
}: OverlayConfigShellProps<T>) {
    const [active, setActive] = useState<T>(initialSection ?? sections[0]!.id);
    const rootRef = useRef<HTMLDivElement>(null);
    const navListRef = useRef<HTMLElement>(null);
    const navBtnRefs = useRef(new Map<T, HTMLButtonElement | null>());
    const panelHeight = useOverlayConfigPanelHeight(rootRef);
    const { navPill, smoothPill } = useOverlayConfigNavPill({
        active,
        navListRef,
        navBtnRefs
    });

    const hasPreview = Boolean(preview);
    const gridCols = hasPreview
        ? 'lg:grid-cols-[11.5rem_minmax(0,1fr)_minmax(260px,0.85fr)]'
        : 'lg:grid-cols-[11.5rem_minmax(0,1fr)]';

    const selectId = `overlay-config-section-${tool}`;

    return (
        <div
            ref={rootRef}
            className={`${fadeIn} flex min-h-0 flex-col overflow-hidden [overflow-anchor:none]`}
        >
            <div
                className={`${panelCard} flex w-full flex-col overflow-hidden`}
                style={
                    panelHeight != null
                        ? { height: panelHeight, maxHeight: panelHeight }
                        : { maxHeight: 'calc(100dvh - 12rem)' }
                }
            >
                <header className="shrink-0 border-b border-border-subtle">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={onBack}
                                className={toolHeaderIconBtn}
                                aria-label={backLabel}
                                title={backLabel}
                            >
                                <ArrowLeft className="size-4" />
                            </button>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-[0.9375rem] font-semibold tracking-tight text-text-main">
                                        {title}
                                    </h2>
                                    {savingLabel ? (
                                        <span className="text-[0.6875rem] font-medium text-text-muted">
                                            {savingLabel}
                                        </span>
                                    ) : null}
                                </div>
                                {description ? (
                                    <p className="mt-0.5 truncate text-[0.75rem] leading-snug text-text-muted">
                                        {description}
                                    </p>
                                ) : null}
                            </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                            {enableToggle}
                            <OverlayConnectionBadge tool={tool} active compact />
                            <OverlayUrlButton
                                tool={tool}
                                compact
                                onBeforeOpen={onBeforeOverlayUrl}
                            />
                        </div>
                    </div>
                </header>

                <div className={`grid min-h-0 flex-1 gap-0 overflow-hidden ${gridCols}`}>
                    <nav
                        ref={navListRef}
                        className="relative hidden min-h-0 flex-col overflow-y-auto overscroll-contain border-r border-border-subtle px-2 py-2 [scrollbar-width:thin] lg:flex"
                        aria-label={title}
                    >
                        {navPill ? (
                            <span
                                aria-hidden
                                className={`pointer-events-none absolute z-0 rounded-lg bg-primary/15 dark:bg-primary/20 dark:shadow-md dark:shadow-black/40 motion-reduce:transition-none ${
                                    smoothPill
                                        ? 'transition-[top,left,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                                        : ''
                                }`}
                                style={{
                                    top: navPill.top,
                                    left: navPill.left,
                                    width: navPill.width,
                                    height: navPill.height
                                }}
                            />
                        ) : null}
                        {sections.map((section) => {
                            const on = active === section.id;
                            return (
                                <button
                                    key={section.id}
                                    type="button"
                                    ref={(el) => {
                                        navBtnRefs.current.set(section.id, el);
                                    }}
                                    aria-current={on ? 'page' : undefined}
                                    onClick={() => setActive(section.id)}
                                    className={`${sidebarNavItem(on, false, Boolean(navPill))} relative z-[1] !mx-0 !w-full !text-[0.8125rem]`}
                                >
                                    {section.label}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="flex min-h-0 flex-col overflow-hidden">
                        <div className="shrink-0 border-b border-border-subtle px-3 py-2 lg:hidden">
                            <label className="sr-only" htmlFor={selectId}>
                                {title}
                            </label>
                            <select
                                id={selectId}
                                value={active}
                                onChange={(e) => setActive(e.target.value as T)}
                                className="h-8 w-full rounded-lg border border-border-subtle bg-bg-secondary px-2.5 text-[0.75rem] text-text-main outline-none focus:border-primary/40"
                            >
                                {sections.map((section) => (
                                    <option key={section.id} value={section.id}>
                                        {section.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 [scrollbar-width:thin]">
                            <h3 className="mb-3 text-[0.8125rem] font-semibold tracking-tight text-text-main">
                                {sections.find((s) => s.id === active)?.label}
                            </h3>
                            {children(active)}
                        </div>
                    </div>

                    {hasPreview ? (
                        <aside className="flex min-h-0 flex-col overflow-hidden border-t border-border-subtle bg-bg-secondary/35 p-4 lg:border-l lg:border-t-0">
                            {previewTitle ? (
                                <div className="mb-2.5 shrink-0">
                                    <h3 className="text-[0.8125rem] font-semibold tracking-tight text-text-main">
                                        {previewTitle}
                                    </h3>
                                    {previewHint ? (
                                        <p className="mt-0.5 text-[0.75rem] leading-snug text-text-muted">
                                            {previewHint}
                                        </p>
                                    ) : null}
                                </div>
                            ) : null}
                            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                                {preview}
                            </div>
                        </aside>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
