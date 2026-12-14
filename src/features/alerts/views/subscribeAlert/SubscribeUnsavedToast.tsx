import { useEffect, useRef } from 'react';
import { useToast } from '@/shared/ui/toast/ToastProvider';
import type { useSubscribeAlertView } from '@/features/alerts/views/subscribeAlert/useSubscribeAlertView';

type SubscribeVm = ReturnType<typeof useSubscribeAlertView>;

const UNSAVED_TOAST_ID = 'subscribe-alert-unsaved';

type SubscribeUnsavedToastProps = {
    dirty: boolean;
    aT: SubscribeVm['aT'];
    saveLocalConfig: SubscribeVm['saveLocalConfig'];
    cancelLocalConfig: SubscribeVm['cancelLocalConfig'];
};

export function SubscribeUnsavedToast({
    dirty,
    aT,
    saveLocalConfig,
    cancelLocalConfig
}: SubscribeUnsavedToastProps) {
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
