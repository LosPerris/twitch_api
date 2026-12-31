import { Bot, Check, Copy, FileCode, Languages, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { fadeIn, panelCard, textInput } from '@/core/utils/tw';
import { SelectField } from '@/shared/ui/SelectField';
import { API_ENDPOINTS } from '@/core/config/config';
import { buildAuthQueryParam, buildAuthQueryParamForDisplay } from '@/core/api/authQuery';
import { fetchRevealApiKey } from '@/core/auth';
import { BOT_OPTIONS } from '@/features/commands/lib/commandGenerator';
import type { CommandConfigItem } from '@/features/commands/lib/config';
import { useRequiredSession } from '@/core/session/useSession';
import { InfoTooltip } from '@/shared/ui/InfoTooltip';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import { copyText } from '@/core/utils/clipboard';
import { noteProductAction } from '@/features/dashboard/support/supportPromptStorage';
import { useCommandConfig } from '@/features/commands/hooks/useCommandStore';
import { getCommandConfig } from '@/features/commands/lib/commandStore';
import { useTranslation } from '@/core/i18n/I18nContext';
import { subtleIcon } from '@/shared/ui/subtleAccents';
import { CommandStep, CommandStepList } from './CommandSteps';

function TemplateVarsHelp({
    vars,
    onInsert
}: {
    vars: string;
    onInsert: (token: string) => void;
}) {
    const { t } = useTranslation();
    const text = vars
        .replace(/^(?:Variables(?:\s+disponibles)?|Available variables|Variáveis disponíveis):\s*/i, '')
        .trim();
    const parts = text.split(',').map((v) => v.trim()).filter(Boolean);
    return (
        <small className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1 text-[0.6875rem] leading-none text-text-muted">
            <span>{t.commands.generator.variables}</span>
            {parts.map((part) => {
                const match = part.match(/\{(\w+)\}/);
                const badge = match ? `{${match[1]}}` : part;
                return (
                    <button
                        key={badge}
                        type="button"
                        onClick={() => onInsert(badge)}
                        title={t.commands.generator.insertVar.replace('{var}', badge)}
                        aria-label={t.commands.generator.insertVar.replace('{var}', badge)}
                        className="rounded-md border border-primary/35 bg-primary/15 px-1.5 py-0.5 font-mono text-[0.75rem] font-medium text-brand-text transition-colors hover:border-primary/55 hover:bg-primary/25 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/40"
                    >
                        {badge}
                    </button>
                );
            })}
        </small>
    );
}

const selectFill = '!w-full !min-w-0 !max-w-none';

interface CommandGeneratorCardProps {
    config: CommandConfigItem;
    onExtraValuesChange?: (values: Record<string, string>) => void;
    headerBadge?: ReactNode;
    /** El paso 3 (probar) sigue debajo y la línea del paso 2 baja hasta él. */
    connectsToTest?: boolean;
}

export function CommandGeneratorCard({
    config,
    onExtraValuesChange,
    headerBadge,
    connectsToTest = false
}: CommandGeneratorCardProps) {
    const session = useRequiredSession();
    const { t } = useTranslation();
    const cmdT = t.commands.generator;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const configT: any = t.commands.config[config.id as keyof typeof t.commands.config] || {};

    const title = configT.title || '';
    const desc = configT.desc || '';
    const info = configT.info || config.info;
    const templatePlaceholder = configT.templatePlaceholder || config.templatePlaceholder;
    const templateVars = configT.templateVars || config.templateVars;

    const { showToast } = useToast();
    const [stored, updateConfig] = useCommandConfig(config.id);
    const [isCopied, setIsCopied] = useState(false);
    const [isCopying, setIsCopying] = useState(false);
    const templateInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!config.extraSelectors?.length) return;

        const defaults: Record<string, string> = {};
        config.extraSelectors.forEach((sel) => {
            defaults[sel.id] = sel.options[0]?.value ?? '';
        });

        const saved = getCommandConfig(config.id);
        const hasStoredExtras = config.extraSelectors.some((sel) => saved.extraValues[sel.id] !== undefined);
        if (!hasStoredExtras) {
            updateConfig({ extraValues: defaults });
        }
    }, [config.id, config.extraSelectors, updateConfig]);

    const { bot, template, format, extraValues } = stored;

    const insertTemplateVar = (token: string) => {
        const el = templateInputRef.current;
        const start = el?.selectionStart ?? template.length;
        const end = el?.selectionEnd ?? template.length;
        const next = `${template.slice(0, start)}${token}${template.slice(end)}`;
        updateConfig({ template: next });
        requestAnimationFrame(() => {
            const input = templateInputRef.current;
            if (!input) return;
            input.focus();
            const caret = start + token.length;
            input.setSelectionRange(caret, caret);
        });
    };

    const botOptions = useMemo(
        () => BOT_OPTIONS.filter((opt) => !config.excludedBots?.includes(opt.value)),
        [config.excludedBots]
    );

    const langOptions = useMemo(
        () => [
            { value: 'es', label: cmdT.langOptions.es },
            { value: 'en', label: cmdT.langOptions.en },
            { value: 'pt', label: cmdT.langOptions.pt }
        ],
        [cmdT.langOptions]
    );

    useEffect(() => {
        if (!botOptions.length) return;
        if (!botOptions.some((opt) => opt.value === bot)) {
            updateConfig({ bot: botOptions[0].value });
        }
    }, [bot, botOptions, updateConfig]);

    useEffect(() => {
        onExtraValuesChange?.(extraValues);
    }, [extraValues, onExtraValuesChange]);

    const langValue = extraValues.lang && extraValues.lang !== 'custom' ? extraValues.lang : 'es';
    const isCustomReply =
        Boolean(config.templatePlaceholder) &&
        (extraValues.reply === 'custom' || (extraValues.reply == null && template.trim().length > 0));
    const templateForCommand = isCustomReply ? template.trim() : '';
    const extrasForCommand = isCustomReply
        ? { ...extraValues, lang: '' }
        : { ...extraValues, lang: langValue };
    const responseValue = isCustomReply ? 'custom' : config.supportsLanguage ? langValue : 'default';
    const responseOptions = useMemo(() => {
        const options: { value: string; label: string }[] = [];
        if (config.supportsLanguage) options.push(...langOptions);
        else if (config.templatePlaceholder) {
            options.push({ value: 'default', label: cmdT.responseDefault });
        }
        if (config.templatePlaceholder) options.push({ value: 'custom', label: cmdT.responseCustom });
        return options;
    }, [cmdT.responseCustom, cmdT.responseDefault, config.supportsLanguage, config.templatePlaceholder, langOptions]);

    const generated = useMemo(() => {
        const { login } = session;
        if (!login) return { masked: '', full: '' };

        const domain = `${window.location.origin}${API_ENDPOINTS.BASE}`;
        const displayParam = buildAuthQueryParamForDisplay({});
        const displayQuery = `channel=${login}&${displayParam}`;

        const displayResult = config.generate(
            domain,
            login,
            displayParam,
            bot,
            templateForCommand,
            displayQuery,
            extrasForCommand
        );

        const masked = format === 'full' ? displayResult.full : displayResult.url;

        return { masked, full: masked };
    }, [session, bot, templateForCommand, format, extrasForCommand, config]);

    const copyCommand = async () => {
        if (isCopying) return;
        setIsCopying(true);
        try {
            const { login } = session;
            if (!login) {
                showToast(cmdT.toasts.noCommand, 'error');
                return;
            }
            const { apiKey } = await fetchRevealApiKey();
            const tokenParam = buildAuthQueryParam({ apiKey });
            const domain = `${window.location.origin}${API_ENDPOINTS.BASE}`;
            const queryParams = `channel=${login}&${tokenParam}`;
            const result = config.generate(
                domain,
                login,
                tokenParam,
                bot,
                templateForCommand,
                queryParams,
                extrasForCommand
            );
            const full = format === 'full' ? result.full : result.url;
            const ok = await copyText(full);
            if (ok) {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
                noteProductAction();
            }
            showToast(
                ok ? t.settings.panels.commandCopiedSecretWarning : cmdT.toasts.copyError,
                ok ? 'success' : 'error'
            );
        } catch {
            showToast(cmdT.toasts.apiError, 'error');
        } finally {
            setIsCopying(false);
        }
    };

    const setResponse = (value: string) => {
        if (value === 'custom') {
            updateConfig({ extraValues: { ...extraValues, reply: 'custom' } });
            return;
        }
        if (value === 'default') {
            updateConfig({ extraValues: { ...extraValues, reply: 'default' } });
            return;
        }
        updateConfig({ extraValues: { ...extraValues, reply: 'default', lang: value } });
    };

    const Icon = config.icon;

    return (
        <div
            data-tour="command-generator"
            className={`${panelCard} ${fadeIn} relative z-10 mb-4 p-4 focus-within:z-20`}
        >
            <header className="mb-3 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${subtleIcon('primary')}`}
                    >
                        <Icon className="h-4 w-4" aria-hidden />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-[0.9375rem] font-medium tracking-tight text-text-main">{title}</h2>
                        {desc ? <p className="mt-0.5 truncate text-[0.75rem] leading-snug text-text-muted">{desc}</p> : null}
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    {headerBadge}
                    <InfoTooltip text={info} placement="bottom" />
                </div>
            </header>

            <CommandStepList>
                <CommandStep
                    n={1}
                    title={cmdT.stepConfig}
                    hint={config.supportsLanguage ? cmdT.stepConfigHint : cmdT.stepConfigHintShort}
                    connect
                >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <SelectField
                            id={`${config.id}-bot`}
                            className={selectFill}
                            aria-label={cmdT.botSelect}
                            leadingIcon={Bot}
                            value={bot}
                            onChange={(e) => updateConfig({ bot: e.target.value })}
                            options={botOptions}
                        />

                        {responseOptions.length > 0 ? (
                            <SelectField
                                id={`${config.id}-lang`}
                                className={selectFill}
                                aria-label={cmdT.langSelect}
                                leadingIcon={Languages}
                                value={responseValue}
                                onChange={(e) => setResponse(e.target.value)}
                                options={responseOptions}
                            />
                        ) : null}

                        <SelectField
                            id={`${config.id}-format`}
                            className={selectFill}
                            aria-label={cmdT.copyFormat}
                            leadingIcon={FileCode}
                            value={format}
                            onChange={(e) => updateConfig({ format: e.target.value as 'full' | 'url' })}
                            options={[
                                { value: 'full', label: cmdT.formatFull },
                                { value: 'url', label: cmdT.formatUrl }
                            ]}
                        />

                        {config.extraSelectors?.map((sel) => {
                            const selT = configT.extraSelectors?.[sel.id];
                            const label = (selT?.label || sel.label).replace(/:$/, '');
                            const options = sel.options.map((opt) => ({
                                value: opt.value,
                                label: selT?.options?.[opt.value] || opt.label
                            }));

                            return (
                                <SelectField
                                    key={sel.id}
                                    id={`${config.id}-extra-${sel.id}`}
                                    className={selectFill}
                                    aria-label={label}
                                    leadingIcon={sel.icon}
                                    value={extraValues[sel.id] ?? ''}
                                    onChange={(e) =>
                                        updateConfig({
                                            extraValues: { ...extraValues, [sel.id]: e.target.value }
                                        })
                                    }
                                    options={options}
                                />
                            );
                        })}
                    </div>
                </CommandStep>

                {isCustomReply && config.templatePlaceholder ? (
                    <CommandStep n={2} title={cmdT.stepCustom} hint={cmdT.stepCustomHint} connect>
                        <div className="flex flex-col gap-1.5">
                            {templateVars ? (
                                <TemplateVarsHelp vars={templateVars} onInsert={insertTemplateVar} />
                            ) : null}
                            <input
                                ref={templateInputRef}
                                id={`${config.id}-template`}
                                type="text"
                                value={template}
                                onChange={(e) => updateConfig({ template: e.target.value })}
                                placeholder={templatePlaceholder}
                                aria-label={cmdT.customMsg}
                                className={textInput}
                            />
                        </div>
                    </CommandStep>
                ) : null}

                <CommandStep
                    n={isCustomReply ? 3 : 2}
                    title={cmdT.stepCopy}
                    hint={cmdT.stepCopyHint}
                    connect={connectsToTest}
                >
                    <div className="flex items-center gap-2">
                        <pre
                            aria-label={cmdT.ariaGenerated}
                            className="m-0 h-8 min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg border border-border-subtle bg-bg-secondary px-3 py-1.5 font-mono text-[0.75rem] leading-5 text-text-main"
                        >
                            {generated.masked}
                        </pre>
                        <button
                            type="button"
                            onClick={() => void copyCommand()}
                            disabled={!generated.full || isCopying}
                            aria-busy={isCopying}
                            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-primary-btn px-2.5 text-[0.75rem] font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isCopying ? (
                                <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
                            ) : isCopied ? (
                                <Check className="size-4 shrink-0" aria-hidden />
                            ) : (
                                <Copy className="size-4 shrink-0" aria-hidden />
                            )}
                            {isCopying ? cmdT.btnCopying : isCopied ? cmdT.btnCopied : cmdT.btnCopy}
                        </button>
                    </div>
                </CommandStep>
            </CommandStepList>
        </div>
    );
}

export { ApiTestCard } from './ApiTestCard';
export { FormField } from './FormField';
