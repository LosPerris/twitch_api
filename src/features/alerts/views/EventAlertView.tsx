import type { EventAlertKind } from '@/features/alerts/lib/eventAlertTypes';
import { FollowAlertView } from '@/features/alerts/views/followAlert/FollowAlertView';
import { SubscribeAlertView } from '@/features/alerts/views/subscribeAlert/SubscribeAlertView';
import { RaidAlertView } from '@/features/alerts/views/raidAlert/RaidAlertView';

export function EventAlertView({
    kind,
    active = true
}: {
    kind: EventAlertKind;
    active?: boolean;
}) {
    if (kind === 'follow') {
        return <FollowAlertView active={active} />;
    }
    if (kind === 'subscribe') {
        return <SubscribeAlertView active={active} />;
    }
    return <RaidAlertView active={active} />;
}
