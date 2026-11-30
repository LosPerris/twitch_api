import { useEffect, useRef } from 'react';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import type { useBitsRouletteView } from '@/features/alerts/views/bitsRoulette/useBitsRouletteView';

type BitsVm = ReturnType<typeof useBitsRouletteView>;

const UNSAVED_TOAST_ID = 'bits-roulette-unsaved';

type BitsUnsavedToastProps = {
    dirty: boolean;
    aT: BitsVm['aT'];
    saveLocalConfig: BitsVm['saveLocalConfig'];
    cancelLocalConfig: BitsVm['cancelLocalConfig'];
};

export function BitsUnsavedToast({
    dirty,
    aT,
    saveLocalConfig,
    cancelLocalConfig
}: BitsUnsavedToastProps) {
    const { showConfirmToast, dismissToast } = useToast();
    const saveRef = useRef(saveLocalConfig);
    const cancelRef = useRef(cancelLocalConfig);
    const titleRef = useRef(aT.unsavedHint);
    const cancelLabelRef = useRef(aT.cancel);
    const saveLabelRef = useRef(aT.save);
    saveRef.current = saveLocalConfig;
    cancelRef.current = cancelLocalConfig;
    titleRef.current = aT.unsavedHint;
    cancelLabelRef.current = aT.cancel;
    saveLabelRef.current = aT.save;

    useEffect(() => {
        if (!dirty) {
            dismissToast(UNSAVED_TOAST_ID);
            return;
        }

        showConfirmToast({
            id: UNSAVED_TOAST_ID,
            title: titleRef.current,
            cancelLabel: cancelLabelRef.current,
            confirmLabel: saveLabelRef.current,
            onCancel: () => cancelRef.current(),
            onConfirm: () => saveRef.current()
        });

        return () => {
            dismissToast(UNSAVED_TOAST_ID);
        };
    }, [dirty, showConfirmToast, dismissToast]);

    return null;
}
