import { Images } from 'lucide-react';
import { COMMAND_CONFIG } from '@/features/commands/lib/config';
import { CommandGeneratorCard } from '@/features/commands/components/CommandGeneratorCard';
import { fadeIn, hoverSubtleBorderedRow } from '@/core/utils/tw';
import { useTranslation } from '@/core/i18n/I18nContext';

export function ClipCommandView({ onOpenList }: { onOpenList: () => void }) {
    const { t } = useTranslation();
    return (
        <div className={fadeIn} data-tour="clip-command">
            <CommandGeneratorCard
                config={COMMAND_CONFIG.clip}
                headerBadge={
                    <button
                        type="button"
                        onClick={onOpenList}
                        title={t.clips.openList}
                        aria-label={t.clips.openList}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-transparent px-2.5 text-[0.75rem] font-semibold text-text-muted ${hoverSubtleBorderedRow}`}
                    >
                        <Images className="size-3.5 shrink-0" aria-hidden />
                        {t.clips.openList}
                    </button>
                }
            />
        </div>
    );
}
