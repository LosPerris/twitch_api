import { API_ENDPOINTS } from '@/core/config/config';
import type { Session } from '@/core/config/config';
import { withApiCredentials, fetchRevealApiKey } from '@/core/auth';
import { buildReportHtml } from './exporterTemplate';
import type { Translations } from '@/core/i18n/locales/es';
import { getBcp47 } from '@/core/i18n/I18nContext';
import { buildCommandRows } from './exporterCommandRows';
import type { AnalyticsData } from './exporterData';
import { escapeHtml, maskKey } from './exporterUtils';
import { buildAnalyticsCsv } from './exporterCsv';

interface ExportUserInfo {
    followers?: number | string;
    broadcaster_type?: string;
    created_at?: string;
    description?: string;
    rateLimit?: number;
    roleLabel?: string;
    timezone?: string;
    discordId?: string | null;
    discordUsername?: string | null;
}

export async function resolveExportApiKey(
    includeApiKey: boolean,
    reveal: () => Promise<{ apiKey: string }> = fetchRevealApiKey
): Promise<string> {
    if (!includeApiKey) return 'TU_API_KEY';
    try {
        return (await reveal()).apiKey || 'TU_API_KEY';
    } catch {
        return 'TU_API_KEY';
    }
}

function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function buildActivitySection(
    activity: unknown[],
    bcp47: string,
    e: Translations['exporter']
): string {
    const rows = Array.isArray(activity) ? activity : [];
    const body = rows.length === 0
        ? `<tr><td colspan="5" class="m">${escapeHtml(e.noRecentActivity)}</td></tr>`
        : rows.map((item) => {
            const row = item as {
                timestamp?: string;
                type?: string;
                user?: string;
                metadata?: Record<string, unknown>;
            };
            const date = row.timestamp ? new Date(row.timestamp) : null;
            const when = date && !isNaN(date.getTime())
                ? date.toLocaleString(bcp47, {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })
                : '—';
            const response = typeof row.metadata?.response === 'string' && row.metadata.response
                ? row.metadata.response
                : '—';
            const latency = typeof row.metadata?.latencyMs === 'number'
                ? `${row.metadata.latencyMs} ms`
                : '—';
            return `<tr><td>${escapeHtml(when)}</td><td>${escapeHtml(row.user || '—')}</td><td>${escapeHtml(row.type || '—')}</td><td>${escapeHtml(response)}</td><td>${escapeHtml(latency)}</td></tr>`;
        }).join('');

    return `<section class="b"><h2>${escapeHtml(e.recentActivity)}</h2><table><tr><th>${escapeHtml(e.colDate)}</th><th>${escapeHtml(e.user)}</th><th>${escapeHtml(e.command)}</th><th>${escapeHtml(e.colResponse)}</th><th>${escapeHtml(e.colLatency)}</th></tr>${body}</table></section>`;
}

const DataExport = {
    async fetchAnalytics(_session: Session): Promise<AnalyticsData> {
        try {
            const res = await fetch(API_ENDPOINTS.ANALYTICS, withApiCredentials());
            if (res.ok) {
                const body = await res.json() as { analytics?: AnalyticsData };
                return body.analytics ?? {};
            }
        } catch (error) {
            console.error('[DataExport] Error fetching analytics:', error);
        }
        return {};
    },


    async fetchUserInfo(session: Session): Promise<ExportUserInfo> {
        try {
            const url = `${API_ENDPOINTS.USER_INFO}?login=${encodeURIComponent(session.login ?? '')}`;
            const res = await fetch(url, withApiCredentials());
            if (res.ok) {
                const data = await res.json() as Record<string, unknown>;
                return {
                    followers: (data.followers ?? data.follower_count) as number | undefined,
                    broadcaster_type: data.broadcaster_type as string | undefined,
                    created_at: (data.created_at ?? data.createdAt) as string | undefined,
                    description: data.description as string | undefined,
                    rateLimit: typeof data.rateLimit === 'number'
                        ? data.rateLimit
                        : typeof data.rate_limit === 'number'
                            ? data.rate_limit
                            : undefined,
                    roleLabel: typeof data.roleLabel === 'string' ? data.roleLabel : undefined,
                    timezone: data.timezone as string | undefined,
                    discordId: data.discordId as string | null | undefined,
                    discordUsername: data.discordUsername as string | null | undefined,
                };
            }
        } catch (error) {
            console.error('[DataExport] Error fetching user info:', error);
        }
        return {
            followers: undefined,
            broadcaster_type: '---',
            created_at: '---',
            description: '---',
            rateLimit: undefined
        };
    },

    async fetchActivity(): Promise<unknown[]> {
        try {
            const res = await fetch(API_ENDPOINTS.ACTIVITY, withApiCredentials());
            if (res.ok) return await res.json();
        } catch (error) {
            console.error('[DataExport] Error fetching activity:', error);
        }
        return [];
    },

    async export(
        session: Session,
        t: Translations,
        locale: string,
        onSuccess?: (message: string) => void,
        options: { includeApiKey?: boolean; includeActivity?: boolean } = {}
    ) {
        const includeApiKey = options.includeApiKey === true;
        const includeActivity = options.includeActivity === true;
        const bcp47 = getBcp47(locale);
        const user = session;
        const name = escapeHtml(
            user.displayName || user.login || t.settings.panels.exportFallbackUser
        );
        const safeLogin = escapeHtml(user.login || '---');
        const safeUserId = escapeHtml(user.userId || '---');
        const safeAvatarUrl = escapeHtml(user.profile_image_url || '');
        const now = new Date();
        const exportedAt = escapeHtml(now.toLocaleString(bcp47, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }));

        const [userInfo, analytics, activity] = await Promise.all([
            this.fetchUserInfo(session),
            this.fetchAnalytics(session),
            includeActivity ? this.fetchActivity() : Promise.resolve([])
        ]);

        const apiKey = await resolveExportApiKey(includeApiKey);
        const maskedKey = includeApiKey
            ? maskKey(apiKey)
            : t.settings.panels.exportApiKeyOmitted;

        const e = t.exporter;
        const planLabel = escapeHtml(userInfo.roleLabel || 'Default');
        const followerCount =
            typeof userInfo.followers === 'number'
                ? userInfo.followers.toLocaleString(bcp47)
                : escapeHtml(userInfo.followers ?? '—');

        const createdAtDate = new Date(userInfo.created_at || '');
        const createdAtOk = !isNaN(createdAtDate.getTime());
        const createdAtStr = createdAtOk
            ? escapeHtml(createdAtDate.toLocaleDateString(bcp47, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }))
            : '—';
        const memberYear = createdAtOk ? String(createdAtDate.getFullYear()) : '—';
        const rateLimitLabel = typeof userInfo.rateLimit === 'number'
            ? escapeHtml(e.perMin.replace('{n}', String(userInfo.rateLimit)))
            : '—';
        const discord = userInfo.discordUsername
            ? `${escapeHtml(userInfo.discordUsername)}${userInfo.discordId ? ` (${escapeHtml(userInfo.discordId)})` : ''}`
            : '—';
        const timezone = escapeHtml(userInfo.timezone || '—');
        const activitySection = includeActivity
            ? buildActivitySection(activity, bcp47, e)
            : '';
        const commandRows = buildCommandRows(apiKey, e.copy);

        const html = buildReportHtml({
            lang: locale === 'en' || locale === 'pt' ? locale : 'es',
            name,
            safeLogin,
            safeUserId,
            safeAvatarUrl,
            planLabel,
            memberYear,
            createdAtStr,
            followerCount,
            rateLimitLabel,
            discord,
            timezone,
            maskedKey: escapeHtml(maskedKey),
            exportedAt,
            activitySection,
            commandRows,
            copyLabel: escapeHtml(e.copy),
            copiedLabel: escapeHtml(e.copied),
            copyManualLabel: escapeHtml(e.copyManual),
            snapshotJson: JSON.stringify({
                exportedAt: now.toISOString(),
                includeActivity,
                includeApiKey,
                profile: {
                    login: user.login,
                    userId: user.userId,
                    displayName: user.displayName,
                    plan: userInfo.roleLabel,
                    timezone: userInfo.timezone,
                    discordId: userInfo.discordId,
                    discordUsername: userInfo.discordUsername
                },
                analytics,
                activity: includeActivity ? activity : []
            }).replace(/</g, '\\u003c')
        }, t);

        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        downloadBlob(blob, `MisDatos_LosPerrisAPI_${user.login || 'usuario'}.html`);

        onSuccess?.(t.settings.toasts.exportSuccess);
    },

    async exportCsv(
        session: Session,
        t: Translations,
        onSuccess?: (message: string) => void
    ) {
        const [analytics, userInfo] = await Promise.all([
            this.fetchAnalytics(session),
            this.fetchUserInfo(session)
        ]);
        const now = new Date();
        const dateTag = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const csv = buildAnalyticsCsv(analytics, {
            login: session.login || 'usuario',
            exportedAt: now.toISOString(),
            timezone: userInfo.timezone || 'UTC'
        });
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
        downloadBlob(blob, `Analytics_LosPerrisAPI_${session.login || 'usuario'}_${dateTag}.csv`);
        onSuccess?.(t.settings.toasts.exportSuccess);
    }
};

export { DataExport };
