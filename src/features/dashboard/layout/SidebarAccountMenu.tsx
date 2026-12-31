import { appPath, saveDocsReturnPath } from '@/core/config/paths';
import type { Translations } from '@/core/i18n/locales/es';
import { DropdownItem, DropdownLink, useDropdown } from '@/shared/ui/dropdown/Dropdown';
import { DiscordIcon } from '@/shared/ui/icons/BrandIcons';
import { BookOpen, LogOut, Settings } from 'lucide-react';

const panelShell =
    'overflow-hidden rounded-xl border border-border-strong bg-bg-modal p-1.5 text-text-main shadow-[0_8px_24px_rgba(0,0,0,0.35)]';

const itemIconClass = 'size-4 shrink-0';

function MenuSeparator() {
    return <div className="mx-2 my-1.5 h-px bg-border-strong" aria-hidden />;
}

type SidebarAccountMenuProps = {
    railCollapsed: boolean;
    t: Translations;
    onSettings: () => void;
    onClose: () => void;
    onLogout: () => void;
};

export function SidebarAccountMenu({
    railCollapsed,
    t,
    onSettings,
    onClose,
    onLogout
}: SidebarAccountMenuProps) {
    const { open, panelRef } = useDropdown();

    if (!open) return null;

    const placementClass = railCollapsed
        ? 'absolute left-full bottom-0 z-30 ml-2 w-[13.5rem] origin-left motion-safe:animate-dropdown-in-right motion-reduce:animate-none'
        : 'absolute bottom-full left-0 right-0 z-30 mb-1.5 origin-bottom motion-safe:animate-dropdown-in-up motion-reduce:animate-none';

    return (
        <div ref={panelRef} role="menu" className={`${panelShell} ${placementClass}`.trim()}>
            <DropdownItem
                className="rounded-lg"
                onClick={() => {
                    onSettings();
                    onClose();
                }}
            >
                <Settings className={itemIconClass} aria-hidden />
                {t.header.settings}
            </DropdownItem>
            <MenuSeparator />
            <DropdownLink
                className="rounded-lg"
                href={appPath('/docs')}
                onClick={saveDocsReturnPath}
            >
                <BookOpen className={itemIconClass} aria-hidden />
                {t.sidebar.docs}
            </DropdownLink>
            <DropdownLink
                className="rounded-lg"
                href="https://discord.gg/PJbExZe7Tp"
                target="_blank"
                rel="noopener noreferrer"
            >
                <DiscordIcon className={itemIconClass} aria-hidden />
                {t.sidebar.discord}
            </DropdownLink>
            <MenuSeparator />
            <DropdownItem className="rounded-lg" variant="danger" onClick={onLogout}>
                <LogOut className={itemIconClass} aria-hidden />
                {t.header.logout}
            </DropdownItem>
        </div>
    );
}
