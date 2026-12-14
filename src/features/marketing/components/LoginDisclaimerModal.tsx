import { useEffect, useId, useState } from 'react';
import { startTwitchLogin } from '@/core/auth';
import { legalPath } from '@/core/config/paths';
import { modalBtnSecondary, modalBtnPrimary } from '@/core/utils/tw';
import { Modal, ModalCloseButton } from '@/shared/ui/modals/Modal';
import { Loader2 } from 'lucide-react';
import { TwitchIcon } from '@/shared/ui/icons/BrandIcons';
import { useTranslation } from '@/core/i18n/I18nContext';

interface LoginDisclaimerModalProps {
    open: boolean;
    onClose: () => void;
}

export function LoginDisclaimerModal({ open, onClose }: LoginDisclaimerModalProps) {
    const [loading, setLoading] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const acceptId = useId();
    const { t } = useTranslation();
    const mT = t.modals.login;

    useEffect(() => {
        if (!open) {
            setLoading(false);
            setAccepted(false);
        }
    }, [open]);

    const handleConfirm = () => {
        if (!accepted || loading) return;
        setLoading(true);
        startTwitchLogin();
    };

    const canConnect = accepted && !loading;

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={mT.title}
            closeOnBackdrop={!loading}
            closeDisabled={loading}
            footer={
                <>
                    <button
                        type="button"
                        className={modalBtnPrimary}
                        disabled={!canConnect}
                        onClick={handleConfirm}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                                {mT.validating}
                            </>
                        ) : (
                            <>
                                <TwitchIcon className="h-4 w-4" aria-hidden="true" />
                                {mT.accept}
                            </>
                        )}
                    </button>
                    <ModalCloseButton className={modalBtnSecondary} disabled={loading}>
                        {mT.cancel}
                    </ModalCloseButton>
                </>
            }
        >
            <p>
                {mT.desc1}
                <strong>{mT.desc1Bold}</strong>
                {mT.desc1End}
            </p>
            <p>{mT.desc2}</p>
            <ul className="my-4">
                <li>{mT.point1}</li>
                <li>{mT.point2}</li>
                <li>{mT.point3}</li>
            </ul>
            <p className="text-sm opacity-80">{mT.disclaimer}</p>
            <label
                htmlFor={acceptId}
                className={`mt-4 flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                    accepted
                        ? 'border-border-strong bg-bg-secondary'
                        : 'border-border-subtle bg-bg-main/40 hover:border-border-strong'
                } ${loading ? 'pointer-events-none opacity-60' : ''}`}
            >
                <input
                    id={acceptId}
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-primary"
                    checked={accepted}
                    disabled={loading}
                    onChange={(e) => setAccepted(e.target.checked)}
                />
                <span className="min-w-0 text-[0.8125rem] leading-snug text-text-main">
                    {mT.acceptPoliciesBefore}{' '}
                    <a
                        href={legalPath('privacidad')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary underline underline-offset-2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {mT.privacyLink}
                    </a>{' '}
                    {mT.acceptPoliciesAnd}{' '}
                    <a
                        href={legalPath('terminos')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary underline underline-offset-2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {mT.termsLink}
                    </a>
                    {mT.acceptPoliciesAfter}
                </span>
            </label>
        </Modal>
    );
}
