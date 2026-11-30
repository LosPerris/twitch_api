import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    Binoculars,
    Clapperboard,
    Clock,
    Crosshair,
    CircleDot,
    Cherry,
    Dices,
    Megaphone,
    MessageSquare,
    Sword,
    TrendingUp,
    UserRoundCheck
} from 'lucide-react';
import { subtleIcon } from '@/shared/ui/subtleAccents';
import type {
    ActivityLogType,
    DashboardActivityLog
} from '@contracts/dashboardContracts';
import { isActivityLogType } from '@contracts/commandCatalog';
import type { Translations } from '@/core/i18n/locales/es';

/** Consumidor UI — campos opcionales por tolerancia a payloads parciales. */
export type ActivityLogItem = Partial<DashboardActivityLog>;

/** Safely reads a string field from metadata (unknown values). */
function metaStr(meta: Record<string, unknown> | undefined, key: string): string {
    const val = meta?.[key];
    return typeof val === 'string' ? val.trim() : '';
}

export interface ActivityMeta {
    label: string;
    icon: LucideIcon;
    iconClass: string;
    detailText: (item: ActivityLogItem) => string;
}

const ACTIVITY_ICON_CLASS = subtleIcon('primary');

function getActivityMetaDict(t: Translations): Record<ActivityLogType, Omit<ActivityMeta, 'iconClass'>> {
    const act = t.home.activityLog.types;
    return {
        clip: {
            label: act.clip.label,
            icon: Clapperboard,
            detailText: (item) => metaStr(item.metadata, 'title') || metaStr(item.metadata, 'raw_detail') || act.clip.defaultDetail
        },
        followage: {
            label: act.followage.label,
            icon: UserRoundCheck,
            detailText: (item) => {
                const target = metaStr(item.metadata, 'target') || metaStr(item.metadata, 'raw_detail');
                return target ? act.followage.channel(target) : act.followage.defaultDetail;
            }
        },
        watchtime: {
            label: act.watchtime.label,
            icon: Clock,
            detailText: (item) => {
                const target = metaStr(item.metadata, 'target') || metaStr(item.metadata, 'raw_detail');
                return target ? act.watchtime.channel(target) : act.watchtime.defaultDetail;
            }
        },
        shoutout: {
            label: act.shoutout.label,
            icon: Megaphone,
            detailText: (item) => {
                const target = metaStr(item.metadata, 'target') || metaStr(item.metadata, 'raw_detail');
                return target ? act.shoutout.to(target) : act.shoutout.defaultDetail;
            }
        },
        message: {
            label: act.message.label,
            icon: MessageSquare,
            detailText: (item) => {
                const msg = metaStr(item.metadata, 'message') || metaStr(item.metadata, 'raw_detail');
                return msg ? `"${msg}"` : act.message.defaultDetail;
            }
        },
        russian: {
            label: act.russian.label,
            icon: Crosshair,
            detailText: (item) => {
                const target = metaStr(item.metadata, 'target') || metaStr(item.metadata, 'raw_detail');
                return target ? act.russian.channel(target) : act.russian.defaultDetail;
            }
        },
        magic8: {
            label: act.magic8.label,
            icon: CircleDot,
            detailText: (item) => metaStr(item.metadata, 'question') || metaStr(item.metadata, 'raw_detail') || act.magic8.defaultDetail
        },
        duel: {
            label: act.duel.label,
            icon: Sword,
            detailText: (item) => {
                const target = metaStr(item.metadata, 'target') || metaStr(item.metadata, 'raw_detail');
                return target ? act.duel.vs(target) : act.duel.defaultDetail;
            }
        },
        slots: {
            label: act.slots.label,
            icon: Cherry,
            detailText: () => act.slots.defaultDetail
        },
        stalker: {
            label: act.stalker.label,
            icon: Binoculars,
            detailText: () => act.stalker.defaultDetail
        },
        trends: {
            label: act.trends.label,
            icon: TrendingUp,
            detailText: () => act.trends.defaultDetail
        },
        roulette: {
            label: act.roulette.label,
            icon: Dices,
            detailText: (item) => {
                const msg = metaStr(item.metadata, 'message');
                if (msg) return `"${msg}"`;
                return act.roulette.defaultDetail;
            }
        },
        other: {
            label: act.other.label,
            icon: Activity,
            detailText: (item) => metaStr(item.metadata, 'raw_detail') || item.type || act.other.defaultDetail
        }
    };
}

export function normalizeActivityType(type?: string): ActivityLogType {
    if (type && isActivityLogType(type)) {
        return type;
    }
    return 'other';
}

export function getActivityMeta(type: string | undefined, t: Translations): ActivityMeta {
    const meta = getActivityMetaDict(t)[normalizeActivityType(type)];
    return {
        ...meta,
        iconClass: ACTIVITY_ICON_CLASS
    };
}

export function sanitizeActivityUser(user?: string): string {
    const trimmed = user?.trim() || '';
    if (/^\d{5,}$/.test(trimmed)) return '';
    return trimmed;
}