import {
    clampMessage,
    clampMessageDraft,
    isShoutoutPresetMessage,
    SHOUTOUT_MESSAGE_TEMPLATE_IDS,
    SHOUTOUT_MESSAGE_TEMPLATES,
    SHOUTOUT_MESSAGE_VARS,
    type ShoutoutMessageTemplateId
} from '@/features/commands/lib/shoutoutOverlayPrefs';
import { toolConfigInput } from '@/core/utils/tw';
import { fieldLabel } from '@/features/commands/components/shoutoutOverlayConfigUi';
import type { ShoutoutStyleMessageProps } from '@/features/commands/components/shoutoutStyle/types';

export function ShoutoutStyleMessage({
    overlay,
    overlayT,
    controlsOff,
    patch,
    overlayRef,
    messageInputRef
}: ShoutoutStyleMessageProps) {
    return (
        <div>
            <span className={fieldLabel}>{overlayT.message}</span>
            <input
                ref={messageInputRef}
                type="text"
                value={overlay.message}
                disabled={controlsOff || !overlay.showMessage}
                maxLength={120}
                onChange={(e) =>
                    patch({ message: clampMessageDraft(e.target.value) })
                }
                onBlur={() => {
                    const next = clampMessage(overlayRef.current.message);
                    if (next !== overlayRef.current.message) {
                        patch({ message: next }, true);
                    }
                }}
                className={toolConfigInput}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
                {SHOUTOUT_MESSAGE_TEMPLATE_IDS.map((id) => {
                    const active =
                        overlay.message === SHOUTOUT_MESSAGE_TEMPLATES[id];
                    return (
                        <button
                            key={id}
                            type="button"
                            disabled={controlsOff || !overlay.showMessage}
                            onClick={() =>
                                patch(
                                    {
                                        message: SHOUTOUT_MESSAGE_TEMPLATES[id]
                                    },
                                    true
                                )
                            }
                            className={`inline-flex h-7 items-center rounded-md border px-2 text-[0.6875rem] font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                active
                                    ? 'border-primary/35 bg-primary/10 text-text-main'
                                    : 'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main'
                            }`}
                        >
                            {
                                overlayT.messageTemplates[
                                    id as ShoutoutMessageTemplateId
                                ]
                            }
                        </button>
                    );
                })}
                <button
                    type="button"
                    disabled={controlsOff || !overlay.showMessage}
                    onClick={() => {
                        if (isShoutoutPresetMessage(overlay.message)) {
                            patch({ message: '' }, true);
                        }
                        requestAnimationFrame(() => {
                            messageInputRef.current?.focus();
                        });
                    }}
                    className={`inline-flex h-7 items-center rounded-md border px-2 text-[0.6875rem] font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        !isShoutoutPresetMessage(overlay.message)
                            ? 'border-primary/35 bg-primary/10 text-text-main'
                            : 'border-border-subtle text-text-muted hover:bg-white/[0.02] hover:text-text-main'
                    }`}
                >
                    {overlayT.messageTemplates.custom}
                </button>
            </div>
            {!isShoutoutPresetMessage(overlay.message) ? (
                <small className="mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-1 text-[0.6875rem] leading-snug text-text-muted">
                    <span>{overlayT.messageVars}</span>
                    {SHOUTOUT_MESSAGE_VARS.map((token) => (
                        <button
                            key={token}
                            type="button"
                            disabled={controlsOff || !overlay.showMessage}
                            title={token}
                            onClick={() => {
                                const el = messageInputRef.current;
                                const cur = overlayRef.current.message;
                                if (!el) {
                                    patch(
                                        {
                                            message: clampMessageDraft(
                                                `${cur}${token}`
                                            )
                                        },
                                        true
                                    );
                                    return;
                                }
                                const start = el.selectionStart ?? cur.length;
                                const end = el.selectionEnd ?? cur.length;
                                const next = clampMessageDraft(
                                    `${cur.slice(0, start)}${token}${cur.slice(end)}`
                                );
                                patch({ message: next }, true);
                                requestAnimationFrame(() => {
                                    el.focus();
                                    const caret = start + token.length;
                                    el.setSelectionRange(caret, caret);
                                });
                            }}
                            className="rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 font-mono text-[0.75rem] font-medium text-brand-text transition-colors hover:border-primary/50 hover:bg-primary/25 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {token}
                        </button>
                    ))}
                </small>
            ) : null}
        </div>
    );
}