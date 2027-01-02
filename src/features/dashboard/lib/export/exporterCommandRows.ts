import { COMMAND_INTEGRATIONS } from './exporterData';
import { escapeHtml, getApiBaseUrl } from './exporterUtils';

const CMD_PATHS: Record<string, string> = {
    clips: '/dashboard/get-clips',
    followage: '/followage',
    watchtime: '/watchtime',
    so: '/shoutout',
    magic8: '/minigames/magic8',
    russian: '/minigames/russian',
    duel: '/minigames/duel',
    slots: '/minigames/slots',
};

/** Filas de la tabla de comandos: Nightbot en el texto, StreamElements en data-sl. */
export function buildCommandRows(apiKey: string, copyLabel: string): string {
    const apiBaseUrl = getApiBaseUrl();
    const copy = escapeHtml(copyLabel);
    const publicCmds = COMMAND_INTEGRATIONS.filter(c => !(c as { dashboard?: boolean }).dashboard);

    return publicCmds.map(cmd => {
        const path = CMD_PATHS[cmd.id] ?? `/${cmd.id}`;
        const label = escapeHtml(cmd.label);
        return cmd.variants.map((variant, index) => {
            const query = variant.params
                ? `${variant.params}&apiKey=${apiKey}`
                : `apiKey=${apiKey}`;
            const url = `${apiBaseUrl}${path}?${query}`;
            const nightbot = escapeHtml(`$(urlfetch ${url})`);
            const streamElements = escapeHtml(`\${customapi.${url}}`);
            const nameCell = index === 0
                ? `<td rowspan="${cmd.variants.length}">${label}</td>`
                : '';
            return `<tr>${nameCell}<td class="m">${escapeHtml(variant.name)}</td><td><code data-nb="${nightbot}" data-sl="${streamElements}">${nightbot}</code></td><td><button type="button" class="cp">${copy}</button></td></tr>`;
        }).join('');
    }).join('');
}