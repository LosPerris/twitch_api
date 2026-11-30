import { Plus, Trash2 } from 'lucide-react';
import {
    BITS_IMAGE_URL_MAX,
    BITS_MESSAGE_TEMPLATE_MAX,
    BITS_ROULETTE_OPTIONS_MIN
} from '@/features/alerts/lib/bitsRouletteUrl';
import { toolConfigInput } from '@/core/utils/tw';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsRouletteViewState = ReturnType<typeof useBitsRouletteView>;

type BitsRouletteReactionPanelsProps = Pick<
    BitsRouletteViewState,
    | 'aT'
    | 'reactionMode'
    | 'messageTemplate'
    | 'setMessageTemplate'
    | 'imageUrlDraft'
    | 'onImageUrlDraftChange'
    | 'imageUrlError'
    | 'imageCaption'
    | 'setImageCaption'
    | 'previewImageUrl'
    | 'options'
    | 'setOptions'
    | 'maxOptions'
    | 'profile'
>;

export function BitsRouletteReactionPanels({
    aT,
    reactionMode,
    messageTemplate,
    setMessageTemplate,
    imageUrlDraft,
    onImageUrlDraftChange,
    imageUrlError,
    imageCaption,
    setImageCaption,
    previewImageUrl,
    options,
    setOptions,
    maxOptions,
    profile
}: BitsRouletteReactionPanelsProps) {
    return (
        <>
            {reactionMode === 'message' ? (
                <MessagePanel
                    aT={aT}
                    messageTemplate={messageTemplate}
                    setMessageTemplate={setMessageTemplate}
                />
            ) : null}

            {reactionMode === 'image' ? (
                <ImagePanel
                    aT={aT}
                    imageUrlDraft={imageUrlDraft}
                    onImageUrlDraftChange={onImageUrlDraftChange}
                    imageUrlError={imageUrlError}
                    imageCaption={imageCaption}
                    setImageCaption={setImageCaption}
                    previewImageUrl={previewImageUrl}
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
        </>
    );
}

type MessagePanelProps = Pick<
    BitsRouletteReactionPanelsProps,
    'aT' | 'messageTemplate' | 'setMessageTemplate'
>;

function MessagePanel({ aT, messageTemplate, setMessageTemplate }: MessagePanelProps) {
    return (
        <div className="text-left">
            <label className="mb-2 block text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
                {aT.messageTemplate}
            </label>
            <input
                type="text"
                value={messageTemplate}
                maxLength={BITS_MESSAGE_TEMPLATE_MAX}
                onChange={(e) => setMessageTemplate(e.target.value)}
                placeholder={aT.messageTemplateHint}
                className={`${toolConfigInput} w-full`}
            />
            <p className="mt-1.5 text-[0.65rem] text-text-muted">{aT.messageTemplateHint}</p>
        </div>
    );
}

type ImagePanelProps = Pick<
    BitsRouletteReactionPanelsProps,
    | 'aT'
    | 'imageUrlDraft'
    | 'onImageUrlDraftChange'
    | 'imageUrlError'
    | 'imageCaption'
    | 'setImageCaption'
    | 'previewImageUrl'
>;

function ImagePanel({
    aT,
    imageUrlDraft,
    onImageUrlDraftChange,
    imageUrlError,
    imageCaption,
    setImageCaption,
    previewImageUrl
}: ImagePanelProps) {
    return (
        <div className="space-y-4 text-left">
            <div>
                <label className="mb-2 block text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
                    {aT.imageUrl}
                </label>
                <input
                    type="url"
                    value={imageUrlDraft}
                    maxLength={BITS_IMAGE_URL_MAX}
                    onChange={(e) => onImageUrlDraftChange(e.target.value)}
                    placeholder={aT.imageUrlPlaceholder}
                    aria-invalid={imageUrlError}
                    className={`${toolConfigInput} w-full ${imageUrlError ? 'ring-1 ring-warning/60' : ''}`}
                />
                {imageUrlError ? (
                    <p className="mt-1.5 text-[0.65rem] text-warning">{aT.imageUrlError}</p>
                ) : (
                    <p className="mt-1.5 text-[0.65rem] text-text-muted">{aT.imageUrlHint}</p>
                )}
            </div>

            <div>
                <label className="mb-2 block text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
                    {aT.imageCaption}
                </label>
                <input
                    type="text"
                    value={imageCaption}
                    maxLength={BITS_MESSAGE_TEMPLATE_MAX}
                    onChange={(e) => setImageCaption(e.target.value)}
                    placeholder={aT.imageCaptionPlaceholder}
                    className={`${toolConfigInput} w-full`}
                />
                <p className="mt-1.5 text-[0.65rem] text-text-muted">{aT.imageCaptionHint}</p>
            </div>

            {previewImageUrl ? (
                <div className="overflow-hidden rounded-lg border border-border-subtle bg-bg-secondary p-3">
                    <img
                        src={previewImageUrl}
                        alt=""
                        className="mx-auto max-h-36 w-auto max-w-full object-contain"
                    />
                    {imageCaption.trim() ? (
                        <p className="mt-2 text-center text-[0.8125rem] text-text-main">
                            {imageCaption}
                        </p>
                    ) : null}
                </div>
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
        <div className="text-left">
            <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                    <p className="text-[0.7rem] font-bold uppercase tracking-wide text-text-muted">
                        {aT.optionsTitle}{' '}
                        <span className="font-medium normal-case tracking-normal text-text-muted/80">
                            ({options.length}/{maxOptions})
                        </span>
                    </p>
                    <p className="mt-0.5 text-[0.65rem] text-text-muted">
                        {aT.optionsMaxHint
                            .replace('{max}', String(maxOptions))
                            .replace('{plan}', profile?.roleLabel || 'Default')}
                    </p>
                </div>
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
            <ul className="overflow-hidden rounded-lg border border-border-strong bg-bg-secondary p-1">
                {options.map((opt, index) => (
                    <li
                        key={index}
                        className="flex items-center gap-2 border-b border-border-subtle px-2 py-1.5 last:border-0"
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
                            className={`${toolConfigInput} flex-1 border-0 bg-transparent hover:bg-transparent focus:bg-transparent`}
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
                            className="rounded-lg p-2 text-text-muted hover:bg-white/[0.04] hover:text-text-main disabled:opacity-40"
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