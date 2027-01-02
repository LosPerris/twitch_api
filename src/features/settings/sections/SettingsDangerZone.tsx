import { AlertTriangle, LogOut } from 'lucide-react';
import { SettingsGroup, SettingsRow, settingsActionClass } from '@/features/settings/components/SettingsGroup';
import { useTranslation } from '@/core/i18n/I18nContext';
import { appPath } from '@/core/config/paths';

interface SettingsDangerZoneProps {
    onRevokeSessions: () => void;
    onDeleteAccount: () => void;
}

/** Cerrar sesiones + eliminar cuenta. */
export function SettingsDangerZone({ onRevokeSessions, onDeleteAccount }: SettingsDangerZoneProps) {
    const { t } = useTranslation();
    const gT = t.settings.groups;
    const pT = t.settings.panels;

    return (
        <SettingsGroup title={gT.dangerZone.title} description={gT.dangerZone.desc} delay={120}>
            <SettingsRow
                icon={LogOut}
                title={pT.revokeSessions}
                description={pT.revokeSessionsDesc}
                control={
                    <button type="button" onClick={onRevokeSessions} className={settingsActionClass}>
                        {pT.revokeSessionsAction}
                    </button>
                }
            />
            <SettingsRow
                icon={AlertTriangle}
                title={pT.deleteAccount}
                description={pT.deleteAccountDesc}
                docsHref={appPath('/docs/profile/')}
                control={
                    <button type="button" onClick={onDeleteAccount} className={settingsActionClass}>
                        {pT.deleteAccountAction}
                    </button>
                }
            />
        </SettingsGroup>
    );
}
