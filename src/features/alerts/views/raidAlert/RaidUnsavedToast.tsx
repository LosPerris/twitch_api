import { useEffect, useRef } from 'react';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import type { useRaidAlertView } from '@/features/alerts/views/raidAlert/useRaidAlertView';

type RaidVm = ReturnType<typeof useRaidAlertView>;

const UNSAVED_TOAST_ID = 'raid-alert-unsaved';

type RaidUnsavedToastProps = {
    dirty: boolean;
    aT: RaidVm['aT'];
    saveLocalConfig: RaidVm['saveLocalConfig'];
    cancelLocalConfig: RaidVm['cancelLocalConfig'];
};

export function RaidUnsavedToast({
    dirty,
    aT,
    saveLocalConfig,
    cancelLocalConfig
}: RaidUnsavedToastProps) {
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
