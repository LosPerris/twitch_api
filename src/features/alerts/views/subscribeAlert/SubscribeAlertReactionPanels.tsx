import { useState } from 'react';
import { ImageOff, Plus, Trash2 } from 'lucide-react';
import {
    SUBSCRIBE_IMAGE_URL_MAX,
    SUBSCRIBE_IMAGE_URLS_MAX,
    SUBSCRIBE_IMAGE_URLS_MIN,
    SUBSCRIBE_MESSAGE_TEMPLATE_MAX,
    SUBSCRIBE_MESSAGE_TEMPLATES_MAX,
    SUBSCRIBE_MESSAGE_TEMPLATES_MIN,
    SUBSCRIBE_MESSAGE_VAR_TOKENS,
    SUBSCRIBE_SUB_KINDS,
    isValidSubscribeImageUrl,
    type SubscribeSubKind
} from '@/features/alerts/lib/subscribeAlertUrl';
import { toolConfigInput } from '@/core/utils/tw';
import { ChatEmoteInsertButton } from '@/features/alerts/components/ChatEmotePicker';
import { TemplateVarPicker } from '@/features/alerts/components/TemplateVarPicker';
import { SegmentToggle } from '@/shared/ui/SegmentToggle';
import type { useSubscribeAlertView } from '@/features/alerts/views/subscribeAlert/useSubscribeAlertView';

type SubscribeVm = ReturnType<typeof useSubscribeAlertView>;

type SubscribeAlertReactionPanelsProps = Pick<
    SubscribeVm,
    | 'aT'
    | 'reactionMode'
    | 'messageTemplates'
    | 'templateKind'
    | 'setTemplateKind'
    | 'onMessageTemplateChange'
    | 'addMessageTemplate'
    | 'removeMessageTemplate'
    | 'insertMessageVar'
    | 'messageInputRefs'
    | 'focusedMessageIndexRef'
    | 'imageUrls'
    | 'onImageUrlChange'
    | 'addImageUrl'
    | 'removeImageUrl'
    | 'imageUrlError'
>;

export function SubscribeAlertReactionPanels({
    aT,
    reactionMode,
    messageTemplates,
    templateKind,
    setTemplateKind,
    onMessageTemplateChange,
    addMessageTemplate,
    removeMessageTemplate,
    insertMessageVar,
    messageInputRefs,
    focusedMessageIndexRef,
    imageUrls,
    onImageUrlChange,
    addImageUrl,
    removeImageUrl,
    imageUrlError
}: SubscribeAlertReactionPanelsProps) {
    const intro =
        reactionMode === 'image' ? aT.reactionModeImageIntro : aT.reactionModeMessageIntro;

    return (
        <section className="flex min-h-0 flex-1 flex-col gap-2 text-left">
            <div className="flex shrink-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="text-[0.7rem] font-bold uppercase tracking-wide text-text-main">
                    {aT.sectionReaction}
                </h3>
                <p className="min-w-0 flex-1 truncate text-[0.65rem] text-text-muted" title={intro}>
                    {intro}
                </p>
            </div>

            {reactionMode === 'message' ? (
                <MessagePanel
                    aT={aT}
                    messageTemplates={messageTemplates}
                    templateKind={templateKind}
                    setTemplateKind={setTemplateKind}
                    onMessageTemplateChange={onMessageTemplateChange}
                    addMessageTemplate={addMessageTemplate}
                    removeMessageTemplate={removeMessageTemplate}
                    insertMessageVar={insertMessageVar}
                    messageInputRefs={messageInputRefs}
                    focusedMessageIndexRef={focusedMessageIndexRef}
                />
            ) : (
                <ImagePanel
                    aT={aT}
                    imageUrls={imageUrls}
                    onImageUrlChange={onImageUrlChange}
                    addImageUrl={addImageUrl}
                    removeImageUrl={removeImageUrl}
                    imageUrlError={imageUrlError}
                />
            )}
        </section>
    );
}

type MessagePanelProps = Pick<
    SubscribeAlertReactionPanelsProps,
    | 'aT'
    | 'messageTemplates'
    | 'templateKind'
    | 'setTemplateKind'
    | 'onMessageTemplateChange'
    | 'addMessageTemplate'
    | 'removeMessageTemplate'
    | 'insertMessageVar'
    | 'messageInputRefs'
    | 'focusedMessageIndexRef'
>;

function MessagePanel({
    aT,
    messageTemplates,
    templateKind,
    setTemplateKind,
    onMessageTemplateChange,
    addMessageTemplate,
    removeMessageTemplate,
    insertMessageVar,
    messageInputRefs,
    focusedMessageIndexRef
}: MessagePanelProps) {
    const filled = messageTemplates.filter((t) => t.trim()).length;
    const hint =
        templateKind === 'resub'
            ? aT.messageTemplatesHintResub
            : templateKind === 'gift'
              ? aT.messageTemplatesHintGift
              : aT.messageTemplatesHintNew;
    const tokens = SUBSCRIBE_MESSAGE_VAR_TOKENS[templateKind];

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5">
            <SegmentToggle
                value={templateKind}
                aria-label={aT.messageTemplatesTitle}
                onChange={(id) => setTemplateKind(id as SubscribeSubKind)}
                options={SUBSCRIBE_SUB_KINDS.map((id) => ({
                    id,
                    label: aT.subKinds[id]
                }))}
            />
            <div className="flex shrink-0 items-center gap-2">
                <p
                    className="min-w-0 flex-1 truncate text-[0.65rem] font-bold uppercase tracking-wide text-text-muted"
                    title={hint}
                >
                    {aT.messageTemplatesTitle}{' '}
                    <span className="font-medium normal-case tracking-normal text-text-muted/80">
                        ({filled}/{SUBSCRIBE_MESSAGE_TEMPLATES_MAX})
                    </span>
                </p>
                <button
                    type="button"
                    onClick={addMessageTemplate}
                    disabled={messageTemplates.length >= SUBSCRIBE_MESSAGE_TEMPLATES_MAX}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-text hover:bg-primary/10 disabled:opacity-40"
                >
                    <Plus className="size-3.5" aria-hidden />
                    {aT.addMessageTemplate}
                </button>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1">
                <TemplateVarPicker tokens={tokens} onInsert={insertMessageVar} />
                <ChatEmoteInsertButton onInsert={(emote) => insertMessageVar(emote.name)} />
            </div>

            <ul className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden rounded-lg border border-border-subtle bg-bg-secondary p-1 [scrollbar-width:thin]">
                {messageTemplates.map((text, index) => (
                    <li
                        key={index}
                        className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition hover:bg-white/[0.03]"
                    >
                        <span className="w-4 shrink-0 text-center text-[0.65rem] tabular-nums text-text-muted">
                            {index + 1}
                        </span>
                        <input
                            ref={(el) => {
                                messageInputRefs.current[index] = el;
                            }}
                            type="text"
                            value={text}
                            maxLength={SUBSCRIBE_MESSAGE_TEMPLATE_MAX}
                            onFocus={() => {
                                focusedMessageIndexRef.current = index;
                            }}
                            onChange={(e) => onMessageTemplateChange(index, e.target.value)}
                            placeholder={aT.messageTemplatePlaceholder}
                            aria-label={`${aT.messageTemplatesTitle} ${index + 1}`}
                            className={`${toolConfigInput} flex-1 border-0 shadow-none`}
                        />
                        <button
                            type="button"
                            onClick={() => removeMessageTemplate(index)}
                            disabled={
                                messageTemplates.length <= SUBSCRIBE_MESSAGE_TEMPLATES_MIN &&
                                !text.trim()
                            }
                            className="rounded-lg p-1.5 text-text-muted hover:bg-white/[0.04] hover:text-text-main disabled:opacity-40"
                            aria-label={aT.removeMessageTemplate}
                        >
                            <Trash2 className="size-3.5" aria-hidden />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

type ImagePanelProps = Pick<
    SubscribeAlertReactionPanelsProps,
    | 'aT'
    | 'imageUrls'
    | 'onImageUrlChange'
    | 'addImageUrl'
    | 'removeImageUrl'
    | 'imageUrlError'
>;

function ImageThumb({ url, eager = false }: { url: string; eager?: boolean }) {
    const [broken, setBroken] = useState(false);
    const valid = isValidSubscribeImageUrl(url);

    if (!valid || broken) {
        return (
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-bg-primary text-text-muted">
                <ImageOff className="size-3" aria-hidden />
            </span>
        );
    }

    return (
        <img
            src={url}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className="size-7 shrink-0 rounded-md border border-border-subtle object-cover bg-bg-primary"
        />
    );
}

function ImagePanel({
    aT,
    imageUrls,
    onImageUrlChange,
    addImageUrl,
    removeImageUrl,
    imageUrlError
}: ImagePanelProps) {
    const filled = imageUrls.filter((u) => u.trim()).length;
    const [focusedImage, setFocusedImage] = useState(0);

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5">
            <div className="flex shrink-0 items-center gap-2">
                <p
                    className="min-w-0 flex-1 truncate text-[0.65rem] font-bold uppercase tracking-wide text-text-muted"
                    title={aT.imageUrlsHint}
                >
                    {aT.imageUrlsTitle}{' '}
                    <span className="font-medium normal-case tracking-normal text-text-muted/80">
                        ({filled}/{SUBSCRIBE_IMAGE_URLS_MAX})
                    </span>
                </p>
                <button
                    type="button"
                    onClick={addImageUrl}
                    disabled={imageUrls.length >= SUBSCRIBE_IMAGE_URLS_MAX}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-text hover:bg-primary/10 disabled:opacity-40"
                >
                    <Plus className="size-3.5" aria-hidden />
                    {aT.addImageUrl}
                </button>
                <ChatEmoteInsertButton
                    onInsert={(emote) => {
                        const index = Math.min(focusedImage, Math.max(0, imageUrls.length - 1));
                        onImageUrlChange(index, emote.url);
                    }}
                />
            </div>

            <ul className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden rounded-lg border border-border-subtle bg-bg-secondary p-1 [scrollbar-width:thin]">
                {imageUrls.map((url, index) => (
                    <li
                        key={index}
                        className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition hover:bg-white/[0.03]"
                    >
                        <ImageThumb url={url} eager={index < 3} />
                        <span className="w-4 shrink-0 text-center text-[0.65rem] tabular-nums text-text-muted">
                            {index + 1}
                        </span>
                        <input
                            type="url"
                            value={url}
                            maxLength={SUBSCRIBE_IMAGE_URL_MAX}
                            onFocus={() => setFocusedImage(index)}
                            onChange={(e) => onImageUrlChange(index, e.target.value)}
                            placeholder={aT.imageUrlPlaceholder}
                            aria-label={`${aT.imageUrlsTitle} ${index + 1}`}
                            className={`${toolConfigInput} flex-1 border-0 shadow-none`}
                        />
                        <button
                            type="button"
                            onClick={() => removeImageUrl(index)}
                            disabled={imageUrls.length <= SUBSCRIBE_IMAGE_URLS_MIN && !url.trim()}
                            className="rounded-lg p-1.5 text-text-muted hover:bg-white/[0.04] hover:text-text-main disabled:opacity-40"
                            aria-label={aT.removeImageUrl}
                        >
                            <Trash2 className="size-3.5" aria-hidden />
                        </button>
                    </li>
                ))}
            </ul>
            {imageUrlError ? (
                <p className="shrink-0 text-[0.65rem] text-warning">{aT.imageUrlError}</p>
            ) : null}
        </div>
    );
}
