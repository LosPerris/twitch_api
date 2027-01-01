import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    confirmWordBadge,
    dangerInput,
    dangerInputGroup,
    dangerInputLabel,
    modalBtnPrimary,
    modalBtnSecondary,
    modalShake
} from '@/core/utils/tw';
import { useTranslation } from '@/core/i18n/I18nContext';
import { Modal, ModalCloseButton, useModalClose } from '../../../shared/ui/modals/ModalShell';

interface RegenKeyModalProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;
}

export function RegenKeyModal({ open, onClose, onConfirm }: RegenKeyModalProps) {
    const [loading, setLoading] = useState(false);
    const [confirmInput, setConfirmInput] = useState('');
    const [shake, setShake] = useState(false);
    const { t } = useTranslation();
    const rT = t.modals.regenKey;
    const dT = t.modals.danger;
    const ready = confirmInput.trim().toUpperCase() === rT.confirmWord.toUpperCase();

    useEffect(() => {
        if (!open) {
            setConfirmInput('');
            setShake(false);
            setLoading(false);
        }
    }, [open]);

    return (
        <Modal
            open={open}
            onClose={loading ? () => {} : onClose}
            closeOnBackdrop={!loading}
            title={rT.title}
            footer={
                <RegenKeyActions
                    loading={loading}
                    ready={ready}
                    setLoading={setLoading}
                    onReject={() => {
                        setShake(true);
                        window.setTimeout(() => setShake(false), 500);
                    }}
                    onConfirm={onConfirm}
                />
            }
        >
            <div className={shake ? modalShake : undefined}>
                <p className="mb-3 text-[0.9rem] text-text-muted">
                    {rT.prefixWarning} <strong>{rT.warning}</strong>.
                </p>
                <p>{rT.desc1}</p>
                <ul className="my-3">
                    <li>{rT.point1}</li>
                    <li>{rT.point2}</li>
                </ul>
                <p className="text-sm opacity-80">{rT.disclaimer}</p>
                <div className={dangerInputGroup}>
                    <label htmlFor="regen-key-confirm" className={dangerInputLabel}>
                        {dT.typeToConfirmBefore}{' '}
                        <span className={confirmWordBadge}>&quot;{rT.confirmWord}&quot;</span>{' '}
                        {dT.typeToConfirmAfter}
                    </label>
                    <input
                        id="regen-key-confirm"
                        type="text"
                        className={dangerInput}
                        value={confirmInput}
                        autoComplete="off"
                        placeholder={dT.placeholder}
                        disabled={loading}
                        onChange={(e) => setConfirmInput(e.target.value)}
                    />
                </div>
            </div>
        </Modal>
    );
}

function RegenKeyActions({
    loading,
    ready,
    setLoading,
    onReject,
    onConfirm
}: {
    loading: boolean;
    ready: boolean;
    setLoading: (v: boolean) => void;
    onReject: () => void;
    onConfirm: () => void | Promise<void>;
}) {
    const close = useModalClose();
    const { t } = useTranslation();
    const rT = t.modals.regenKey;

    const handleConfirm = async () => {
        if (!ready) {
            onReject();
            return;
        }
        setLoading(true);
        try {
            await onConfirm();
            close?.();
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                type="button"
                className={modalBtnPrimary}
                disabled={loading || !ready}
                onClick={() => void handleConfirm()}
            >
                {loading ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        {rT.regenerating}
                    </>
                ) : (
                    rT.confirm
                )}
            </button>
            <ModalCloseButton className={modalBtnSecondary} disabled={loading}>
                {rT.cancel}
            </ModalCloseButton>
        </>
    );
}
