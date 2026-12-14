import { useMemo, useState } from 'react';
import { Braces } from 'lucide-react';
import { useTranslation } from '@/core/i18n/I18nContext';
import { Modal } from '@/shared/ui/modals/ModalShell';

type TemplateVarPickerProps = {
    tokens: readonly string[];
    onInsert: (token: string) => void;
};

export function TemplateVarPicker({ tokens, onInsert }: TemplateVarPickerProps) {
    const { t } = useTranslation();
    const copy = t.alerts.templateVars;
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');

    const items = useMemo(() => {
        const q = query.trim().toLowerCase();
        return tokens.flatMap((token) => {
            const key = token.replace(/[{}]/g, '');
            const entry = copy.items[key as keyof typeof copy.items];
            if (!entry) return [];
            const hay = `${token} ${entry.title} ${entry.detail}`.toLowerCase();
            if (q && !hay.includes(q)) return [];
            return [{ token, title: entry.title, detail: entry.detail }];
        });
    }, [tokens, query, copy.items]);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 text-[0.7rem] font-medium text-brand-text transition-colors hover:border-primary/50 hover:bg-primary/25"
            >
                <Braces className="size-3" aria-hidden />
                {copy.open}
            </button>
            <Modal open={open} onClose={() => setOpen(false)} title={copy.title}>
                <div className="space-y-3">
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={copy.search}
                        aria-label={copy.search}
                        className="w-full rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5 text-[0.8rem] text-text-main"
                    />
                    <p className="text-[0.65rem] leading-snug text-text-muted">{copy.hint}</p>
                    {items.length === 0 ? (
                        <p className="text-[0.75rem] text-text-muted">{copy.empty}</p>
                    ) : (
                        <ul className="max-h-[24rem] space-y-1 overflow-y-auto pe-1 [scrollbar-gutter:stable]">
                            {items.map((item) => (
                                <li key={item.token}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onInsert(item.token);
                                            setOpen(false);
                                        }}
                                        className="flex w-full items-center gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2 text-left hover:border-border-strong"
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[0.8rem] text-text-main">
                                                {item.title}
                                            </span>
                                            <span className="mt-0.5 block text-[0.65rem] leading-snug text-text-muted">
                                                {item.detail}
                                            </span>
                                        </span>
                                        <span className="shrink-0 rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 font-mono text-[0.7rem] text-brand-text">
                                            {item.token}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </Modal>
        </>
    );
}
