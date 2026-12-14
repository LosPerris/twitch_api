import { useState } from 'react';
import { ImageOff, Plus, Trash2 } from 'lucide-react';
import {
    BITS_IMAGE_URL_MAX,
    BITS_IMAGE_URLS_MAX,
    BITS_IMAGE_URLS_MIN,
    BITS_MESSAGE_TEMPLATE_MAX,
    BITS_MESSAGE_TEMPLATES_MAX,
    BITS_MESSAGE_TEMPLATES_MIN,
    BITS_ROULETTE_OPTIONS_MIN,
    isValidBitsImageUrl
} from '@/features/alerts/lib/bitsRouletteUrl';
import { toolConfigInput } from '@/core/utils/tw';
import { ChatEmoteInsertButton } from '@/features/alerts/components/ChatEmotePicker';
import { TemplateVarPicker } from '@/features/alerts/components/TemplateVarPicker';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsRouletteViewState = ReturnType<typeof useBitsRouletteView>;

type BitsRouletteReactionPanelsProps = Pick<
    BitsRouletteViewState,
    | 'aT'
    | 'reactionMode'
    | 'messageTemplates'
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
    | 'options'
    | 'setOptions'
    | 'maxOptions'
    | 'profile'
>;

export function BitsRouletteReactionPanels({
    aT,
    reactionMode,
    messageTemplates,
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
    imageUrlError,
    options,
    setOptions,
    maxOptions,
    profile
}: BitsRouletteReactionPanelsProps) {
    const intro =
        reactionMode === 'image'
            ? aT.reactionModeImageIntro
            : reactionMode === 'message'
              ? aT.reactionModeMessageIntro
              : aT.reactionModeRouletteIntro;

    return (
        <section className="flex h-full min-h-0 flex-col gap-2 text-left">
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
                    onMessageTemplateChange={onMessageTemplateChange}
                    addMessageTemplate={addMessageTemplate}
                    removeMessageTemplate={removeMessageTemplate}
                    insertMessageVar={insertMessageVar}
                    messageInputRefs={messageInputRefs}
                    focusedMessageIndexRef={focusedMessageIndexRef}
                />
            ) : null}

            {reactionMode === 'image' ? (
                <ImagePanel
                    aT={aT}
                    imageUrls={imageUrls}
                    onImageUrlChange={onImageUrlChange}
                    addImageUrl={addImageUrl}
                    removeImageUrl={removeImageUrl}
                    imageUrlError={imageUrlError}
                />
            ) : null}

            {reactionMode === 'roulette' ? (
                <RouletteOptionsPanel
                    aT={aT}
                    options={options}
                    setOptions={setOptions}
                    maxOptions={maxOptions}
                    profile={profile}
                />
            ) : null}
        </section>
    );
}

type MessagePanelProps = Pick<
    BitsRouletteReactionPanelsProps,
    | 'aT'
    | 'messageTemplates'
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
    onMessageTemplateChange,
    addMessageTemplate,
    removeMessageTemplate,
    insertMessageVar,
    messageInputRefs,
    focusedMessageIndexRef
}: MessagePanelProps) {
    const filled = messageTemplates.filter((t) => t.trim()).length;

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5">
            <div className="flex shrink-0 items-center gap-2">
                <p
                    className="min-w-0 flex-1 truncate text-[0.65rem] font-bold uppercase tracking-wide text-text-muted"
                    title={aT.messageTemplatesHint}
                >
                    {aT.messageTemplatesTitle}{' '}
                    <span className="font-medium normal-case tracking-normal text-text-muted/80">
                        ({filled}/{BITS_MESSAGE_TEMPLATES_MAX})
                    </span>
                </p>
                <button
                    type="button"
                    onClick={addMessageTemplate}
                    disabled={messageTemplates.length >= BITS_MESSAGE_TEMPLATES_MAX}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-text hover:bg-primary/10 disabled:opacity-40"
                >
                    <Plus className="size-3.5" aria-hidden />
                    {aT.addMessageTemplate}
                </button>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1">
                <TemplateVarPicker
                    tokens={['{name}', '{user}', '{bits}']}
                    onInsert={insertMessageVar}
                />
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
                            maxLength={BITS_MESSAGE_TEMPLATE_MAX}
                            onFocus={() => {
                                focusedMessageIndexRef.current = index;
                            }}
                            onChange={(e) => onMessageTemplateChange(index, e.target.value)}
                            placeholder={aT.messageTemplateHint}
                            aria-label={`${aT.messageTemplatesTitle} ${index + 1}`}
                            className={`${toolConfigInput} flex-1 border-0 shadow-none`}
                        />
                        <button
                            type="button"
                            onClick={() => removeMessageTemplate(index)}
                            disabled={
                                messageTemplates.length <= BITS_MESSAGE_TEMPLATES_MIN &&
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
    BitsRouletteReactionPanelsProps,
    | 'aT'
    | 'imageUrls'
    | 'onImageUrlChange'
    | 'addImageUrl'
    | 'removeImageUrl'
    | 'imageUrlError'
>;

function ImageThumb({ url, eager = false }: { url: string; eager?: boolean }) {
    const [broken, setBroken] = useState(false);
    const valid = isValidBitsImageUrl(url);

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
                        ({filled}/{BITS_IMAGE_URLS_MAX})
                    </span>
                </p>
                <button
                    type="button"
                    onClick={addImageUrl}
                    disabled={imageUrls.length >= BITS_IMAGE_URLS_MAX}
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
                            maxLength={BITS_IMAGE_URL_MAX}
                            onFocus={() => setFocusedImage(index)}
                            onChange={(e) => onImageUrlChange(index, e.target.value)}
                            placeholder={aT.imageUrlPlaceholder}
                            aria-label={`${aT.imageUrlsTitle} ${index + 1}`}
                            className={`${toolConfigInput} flex-1 border-0 shadow-none`}
                        />
                        <button
                            type="button"
                            onClick={() => removeImageUrl(index)}
                            disabled={imageUrls.length <= BITS_IMAGE_URLS_MIN && !url.trim()}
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

type RouletteOptionsPanelProps = Pick<
    BitsRouletteReactionPanelsProps,
    'aT' | 'options' | 'setOptions' | 'maxOptions' | 'profile'
>;

function RouletteOptionsPanel({
    aT,
    options,
    setOptions,
    maxOptions,
    profile
}: RouletteOptionsPanelProps) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5">
            <div className="flex shrink-0 items-center justify-between gap-2">
                <p
                    className="min-w-0 truncate text-[0.65rem] font-bold uppercase tracking-wide text-text-muted"
                    title={aT.optionsMaxHint
                        .replace('{max}', String(maxOptions))
                        .replace('{plan}', profile?.roleLabel || 'Default')}
                >
                    {aT.optionsTitle}{' '}
                    <span className="font-medium normal-case tracking-normal text-text-muted/80">
                        ({options.length}/{maxOptions})
                    </span>
                </p>
                <button
                    type="button"
                    onClick={() =>
                        setOptions((prev) =>
                            prev.length >= maxOptions
                                ? prev
                                : [...prev, `Premio ${prev.length + 1}`]
                        )
                    }
                    disabled={options.length >= maxOptions}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-text hover:bg-primary/10 disabled:opacity-40"
                >
                    <Plus className="size-3.5" aria-hidden />
                    {aT.addOption}
                </button>
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden rounded-lg border border-border-subtle bg-bg-secondary p-1 [scrollbar-width:thin]">
                {options.map((opt, index) => (
                    <li
                        key={index}
                        className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition hover:bg-white/[0.03]"
                    >
                        <span className="w-4 shrink-0 text-center text-[0.65rem] tabular-nums text-text-muted">
                            {index + 1}
                        </span>
                        <input
                            type="text"
                            value={opt}
                            maxLength={40}
                            onChange={(e) =>
                                setOptions((prev) =>
                                    prev.map((item, i) => (i === index ? e.target.value : item))
                                )
                            }
                            className={`${toolConfigInput} flex-1 border-0 shadow-none`}
                            aria-label={`${aT.optionsTitle} ${index + 1}`}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setOptions((prev) =>
                                    prev.length <= BITS_ROULETTE_OPTIONS_MIN
                                        ? prev
                                        : prev.filter((_, i) => i !== index)
                                )
                            }
                            disabled={options.length <= BITS_ROULETTE_OPTIONS_MIN}
                            className="rounded-lg p-1.5 text-text-muted hover:bg-white/[0.04] hover:text-text-main disabled:opacity-40"
                            aria-label={aT.removeOption}
                        >
                            <Trash2 className="size-3.5" aria-hidden />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
