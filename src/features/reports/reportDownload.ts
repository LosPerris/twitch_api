import type { MonthlyReportSummary } from './reportsApi';

function csvEscape(value: unknown): string {
    const s = String(value ?? '');
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
}

function row(cells: unknown[]): string {
    return cells.map(csvEscape).join(',');
}

export function buildMonthlyReportCsv(
    summary: MonthlyReportSummary,
    meta: { login: string; exportedAt: string }
): string {
    const sections: string[] = [];

    sections.push(
        [
            '# RESUMEN',
            row(['metrica', 'valor']),
            row(['login', meta.login]),
            row(['yearMonth', summary.yearMonth]),
            row(['exportedAt', meta.exportedAt]),
            row(['timezone', summary.timezone]),
            row(['totalRequests', summary.totalRequests]),
            row(['totalErrors', summary.totalErrors]),
            row(['successRate', summary.successRate]),
            row(['avgLatencyMs', summary.avgLatencyMs]),
            row(['uniqueCommands', summary.uniqueCommands]),
            ...(typeof summary.rateLimit === 'number'
                ? [row(['rateLimitPerMin', summary.rateLimit])]
                : []),
            ...(typeof summary.heavyLimit === 'number'
                ? [row(['heavyLimitPerMin', summary.heavyLimit])]
                : [])
        ].join('\n')
    );

    if (summary.previous) {
        sections.push(
            [
                '# COMPARACION_MES_ANTERIOR',
                row(['metrica', 'valor']),
                row(['yearMonth', summary.previous.yearMonth]),
                row(['totalRequests', summary.previous.totalRequests]),
                row(['successRate', summary.previous.successRate]),
                row(['avgLatencyMs', summary.previous.avgLatencyMs]),
                row(['requestsDelta', summary.previous.requestsDelta])
            ].join('\n')
        );
    }

    const cmdRows = [
        '# COMANDOS',
        row(['comando', 'peticiones', 'errores', 'latencia_media_ms'])
    ];
    for (const cmd of summary.commands) {
        cmdRows.push(row([cmd.name, cmd.requests, cmd.errors, cmd.avgLatencyMs]));
    }
    sections.push(cmdRows.join('\n'));

    const dailyRows = ['# SERIE_DIARIA', row(['fecha', 'peticiones', 'errores'])];
    for (const day of summary.daily) {
        dailyRows.push(row([day.date, day.requests, day.errors]));
    }
    sections.push(dailyRows.join('\n'));

    const viewerRows = ['# TOP_VIEWERS', row(['usuario', 'usos', 'ultimo_visto'])];
    for (const v of summary.topViewers) {
        viewerRows.push(row([v.user_name, v.total, v.last_seen]));
    }
    sections.push(viewerRows.join('\n'));

    return sections.join('\n\n') + '\n';
}

type ReportCopy = {
    h1: (month: string) => string;
    uses: (n: number) => string;
    ofCommands: string;
    moreThan: (n: number, month: string) => string;
    lessThan: (n: number, month: string) => string;
    sameAs: (month: string) => string;
    noErrors: string;
    errors: (n: number) => string;
    bestDay: (day: string, uses: string) => string;
    commands: string;
    colCommand: string;
    colUses: string;
    colShare: string;
    days: string;
    colDay: string;
    viewers: string;
    colUser: string;
    unknown: string;
    footer: (date: string) => string;
    heavyLimit: (n: number) => string;
};

const REPORT_COPY: Record<'es' | 'en' | 'pt', ReportCopy> = {
    es: {
        h1: (month) => `Tu ${month} en el chat`,
        uses: (n) => (n === 1 ? '1 uso' : `${n} usos`),
        ofCommands: 'de comandos',
        moreThan: (n, month) => `${n} más que en ${month}`,
        lessThan: (n, month) => `${n} menos que en ${month}`,
        sameAs: (month) => `igual que en ${month}`,
        noErrors: 'Sin errores.',
        errors: (n) => (n === 1 ? '1 error.' : `${n} errores.`),
        bestDay: (day, uses) => `Tu mejor día fue el <strong>${day}</strong>, con ${uses}.`,
        commands: 'Comandos',
        colCommand: 'Comando',
        colUses: 'Usos',
        colShare: 'Del total',
        days: 'Días con actividad',
        colDay: 'Día',
        viewers: 'Quién usó los comandos',
        colUser: 'Usuario',
        unknown: 'Sin usuario registrado',
        footer: (date) =>
            `Solo incluye el uso de la API de LosPerris, no datos de Twitch. Generado el ${date}.`,
        heavyLimit: (n) => `Descargas y pesadas: <b>${n}</b> por minuto.`
    },
    en: {
        h1: (month) => `Your ${month} in chat`,
        uses: (n) => (n === 1 ? '1 use' : `${n} uses`),
        ofCommands: 'of commands',
        moreThan: (n, month) => `${n} more than in ${month}`,
        lessThan: (n, month) => `${n} fewer than in ${month}`,
        sameAs: (month) => `the same as in ${month}`,
        noErrors: 'No errors.',
        errors: (n) => (n === 1 ? '1 error.' : `${n} errors.`),
        bestDay: (day, uses) => `Your best day was <strong>${day}</strong>, with ${uses}.`,
        commands: 'Commands',
        colCommand: 'Command',
        colUses: 'Uses',
        colShare: 'Share',
        days: 'Active days',
        colDay: 'Day',
        viewers: 'Who used the commands',
        colUser: 'User',
        unknown: 'No user recorded',
        footer: (date) =>
            `Only LosPerris API usage, not Twitch data. Generated on ${date}.`,
        heavyLimit: (n) => `Downloads and heavy requests: <b>${n}</b> per minute.`
    },
    pt: {
        h1: (month) => `Seu ${month} no chat`,
        uses: (n) => (n === 1 ? '1 uso' : `${n} usos`),
        ofCommands: 'de comandos',
        moreThan: (n, month) => `${n} a mais que em ${month}`,
        lessThan: (n, month) => `${n} a menos que em ${month}`,
        sameAs: (month) => `igual a ${month}`,
        noErrors: 'Sem erros.',
        errors: (n) => (n === 1 ? '1 erro.' : `${n} erros.`),
        bestDay: (day, uses) => `Seu melhor dia foi <strong>${day}</strong>, com ${uses}.`,
        commands: 'Comandos',
        colCommand: 'Comando',
        colUses: 'Usos',
        colShare: 'Do total',
        days: 'Dias com atividade',
        colDay: 'Dia',
        viewers: 'Quem usou os comandos',
        colUser: 'Usuário',
        unknown: 'Sem usuário registrado',
        footer: (date) =>
            `Inclui só o uso da API LosPerris, não dados da Twitch. Gerado em ${date}.`,
        heavyLimit: (n) => `Downloads e pesadas: <b>${n}</b> por minuto.`
    }
};

function reportCopy(locale: string): ReportCopy {
    if (locale.startsWith('en')) return REPORT_COPY.en;
    if (locale.startsWith('pt')) return REPORT_COPY.pt;
    return REPORT_COPY.es;
}

function monthDate(yearMonth: string): Date {
    const [y, m] = yearMonth.split('-').map(Number);
    return new Date(Date.UTC(y, (m || 1) - 1, 1));
}

function dayDate(isoDay: string): Date {
    return new Date(`${isoDay}T12:00:00Z`);
}

function capitalize(value: string): string {
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

export function buildMonthlyReportHtml(
    summary: MonthlyReportSummary,
    meta: { login: string; locale: string; exportedAt: string; heavyLimit?: number }
): string {
    const copy = reportCopy(meta.locale);
    const locale = meta.locale || 'es';
    const monthOnly = new Intl.DateTimeFormat(locale, {
        month: 'long',
        timeZone: 'UTC'
    }).format(monthDate(summary.yearMonth));
    const monthYear = capitalize(
        new Intl.DateTimeFormat(locale, {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC'
        }).format(monthDate(summary.yearMonth))
    );
    const heading = copy.h1(monthOnly);
    const activeDays = summary.daily
        .filter((day) => day.requests > 0)
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date));
    const best = activeDays.reduce<(typeof activeDays)[number] | null>(
        (top, day) => (!top || day.requests > top.requests ? day : top),
        null
    );
    const formatDay = (isoDay: string) =>
        new Intl.DateTimeFormat(locale, {
            day: 'numeric',
            month: 'long',
            timeZone: 'UTC'
        }).format(dayDate(isoDay));
    const generated = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(dayDate(meta.exportedAt.slice(0, 10)));

    let lead = `<b>${escape(copy.uses(summary.totalRequests))}</b> ${escape(copy.ofCommands)}`;
    if (summary.previous) {
        const prevMonth = new Intl.DateTimeFormat(locale, {
            month: 'long',
            timeZone: 'UTC'
        }).format(monthDate(summary.previous.yearMonth));
        const delta = summary.previous.requestsDelta;
        const compared =
            delta > 0
                ? copy.moreThan(delta, prevMonth)
                : delta < 0
                  ? copy.lessThan(Math.abs(delta), prevMonth)
                  : copy.sameAs(prevMonth);
        lead += `, ${escape(compared)}`;
    }
    lead += `. ${escape(summary.totalErrors === 0 ? copy.noErrors : copy.errors(summary.totalErrors))}`;
    const heavyLimit =
        typeof meta.heavyLimit === 'number' && meta.heavyLimit > 0
            ? meta.heavyLimit
            : typeof summary.heavyLimit === 'number' && summary.heavyLimit > 0
              ? summary.heavyLimit
              : null;
    const heavyLimitLine = heavyLimit
        ? `<p class="muted">${copy.heavyLimit(heavyLimit)}</p>`
        : '';

    const highlight = best
        ? `<p class="destacado">${copy.bestDay(escape(formatDay(best.date)), escape(copy.uses(best.requests)))}</p>`
        : '';

    const commands = summary.commands
        .slice()
        .sort((a, b) => b.requests - a.requests)
        .map((command) => {
            const share =
                summary.totalRequests > 0
                    ? Math.round((command.requests / summary.totalRequests) * 100)
                    : 0;
            return `<tr><td>${escape(command.name)}</td><td>${command.requests}</td><td>${share}%</td></tr>`;
        })
        .join('');
    const days = activeDays
        .map((day) => `<tr><td>${escape(formatDay(day.date))}</td><td>${day.requests}</td></tr>`)
        .join('');
    const viewers = (
        summary.topViewers.length > 0
            ? summary.topViewers
            : summary.totalRequests > 0
              ? [{ user_name: '', total: summary.totalRequests }]
              : []
    )
        .map(
            (viewer) =>
                `<tr><td>${escape(viewer.user_name.trim() || copy.unknown)}</td><td>${viewer.total}</td></tr>`
        )
        .join('');

    return `<!DOCTYPE html>
<html lang="${escape(locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(heading)} · @${escape(meta.login)}</title>
<style>
:root{color-scheme:light;--bg:#fff;--fg:#18181b;--muted:#63636b;--line:#e4e4e7;--accent:#7c3aed;--soft:#f3eefe}
@media screen and (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#0f0f12;--fg:#f4f4f5;--muted:#a1a1aa;--line:#27272a;--accent:#a970ff;--soft:#21162f}}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,sans-serif}
main{max-width:640px;margin:auto;padding:40px 20px}
h1{font-size:2.2rem;line-height:1.15;margin:8px 0}
h2{font-size:1.05rem;margin:40px 0 8px}
.muted,small{color:var(--muted)}
.lead{font-size:1.35rem}
.lead b,.muted b{color:var(--accent)}
.destacado{background:var(--soft);border-radius:10px;padding:16px 20px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
table{width:100%;border-collapse:collapse}
th,td{text-align:left;padding:10px 0;border-bottom:1px solid var(--line)}
th{color:var(--muted);font-weight:400}
th:not(:first-child),td:not(:first-child){text-align:right}
footer{margin-top:40px;font-size:.85rem}
</style>
</head>
<body>
<main>
<div class="muted">@${escape(meta.login)} · ${escape(monthYear)}</div>
<h1>${escape(heading)}</h1>
<p class="lead">${lead}</p>
${heavyLimitLine}
${highlight}
<h2>${escape(copy.commands)}</h2>
<table>
<thead><tr><th>${escape(copy.colCommand)}</th><th>${escape(copy.colUses)}</th><th>${escape(copy.colShare)}</th></tr></thead>
<tbody>
${commands}
</tbody>
</table>
<h2>${escape(copy.days)}</h2>
<table>
<thead><tr><th>${escape(copy.colDay)}</th><th>${escape(copy.colUses)}</th></tr></thead>
<tbody>
${days}
</tbody>
</table>
<h2>${escape(copy.viewers)}</h2>
<table>
<thead><tr><th>${escape(copy.colUser)}</th><th>${escape(copy.colUses)}</th></tr></thead>
<tbody>
${viewers}
</tbody>
</table>
<footer class="muted">${escape(copy.footer(generated))}</footer>
</main>
</body>
</html>`;
}

function escape(value: unknown): string {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function downloadTextFile(content: string, filename: string, mime: string): void {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
