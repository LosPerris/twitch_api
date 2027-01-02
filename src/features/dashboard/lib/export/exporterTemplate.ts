export interface ReportTemplateData {
    lang: string;
    name: string;
    safeLogin: string;
    safeUserId: string;
    safeAvatarUrl: string;
    planLabel: string;
    memberYear: string;
    createdAtStr: string;
    followerCount: string | number;
    rateLimitLabel: string;
    discord: string;
    timezone: string;
    maskedKey: string;
    exportedAt: string;
    /** Sección completa, o vacío si no se incluyó el historial. */
    activitySection: string;
    commandRows: string;
    snapshotJson: string;
    copyLabel: string;
    copiedLabel: string;
    copyManualLabel: string;
}

import type { Translations } from '@/core/i18n/locales/es';

export function buildReportHtml(d: ReportTemplateData, t: Translations): string {
    const e = t.exporter;
    const note = e.privateNote.replace('{login}', d.safeLogin);
    const planTag = e.planTag.replace('{plan}', d.planLabel);
    const avatar = d.safeAvatarUrl
        ? `<img src="${d.safeAvatarUrl}" alt="" class="avatar">`
        : '';

    return `<!DOCTYPE html>
<html lang="${d.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e.myData} · @${d.safeLogin}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Inter:ital,opsz,wght@0,14..32,300;0,14..32,400;0,14..32,500;0,14..32,600;1,14..32,400&display=swap" rel="stylesheet">
<style>
body{margin:0;background:#09090b;color:#f4f4f5;font:14px/1.5 Inter,system-ui,sans-serif}
main{max-width:1312px;margin:auto;padding:32px 20px}
h1{margin:0;font-size:24px}
.m,th{color:#a1a1aa}
.b{background:#0f0f12;border:1px solid #1f1f23;border-radius:12px;margin-top:16px;overflow:auto}
h2{margin:0;padding:14px 20px;font-size:16px;border-bottom:1px solid #1f1f23}
.s{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
.s div{padding:8px 20px;margin:14px 0;border-left:1px solid #1f1f23}
.s b{display:block;font-size:24px}
table{width:100%;border-collapse:collapse}
th,td{text-align:left;padding:10px 20px;border-bottom:1px solid #1f1f23;font-weight:400}
tr:last-child td{border:0}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px}
.h{display:flex;align-items:center;gap:16px}
.h .avatar{width:64px;height:64px;border-radius:50%;border:2px solid #9146ff;object-fit:cover}
h2::before{content:"";display:inline-block;width:3px;height:14px;margin-right:10px;vertical-align:-2px;border-radius:2px;background:#9146ff}
.tag{display:inline-block;margin-top:4px;font-size:12px;color:#c4a0ff}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
code{display:block;overflow-wrap:anywhere;color:#a1a1aa;font-family:'JetBrains Mono',ui-monospace,monospace}
.ct code{font-size:12px;min-width:240px}
.ct td{vertical-align:top}
.bt{display:flex;gap:6px;padding:12px 20px}
button{background:transparent;color:#a1a1aa;border:1px solid #27272a;border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit}
button[aria-pressed=true]{background:#21162f;border-color:#6d3fc0;color:#fff}
</style>
</head>
<body data-copied="${d.copiedLabel}" data-copy="${d.copyLabel}" data-manual="${d.copyManualLabel}">
<main>
<header class="h">${avatar}<div><h1>${e.myData}</h1><div class="m">${note}</div><span class="tag">${planTag}</span></div></header>
<section class="b s">
<div><span class="m">${e.plan}</span><b>${d.planLabel}</b></div>
<div><span class="m">${e.memberSince}</span><b>${d.memberYear}</b></div>
<div><span class="m">${e.followers}</span><b>${d.followerCount}</b></div>
<div><span class="m">${e.rateLimit}</span><b>${d.rateLimitLabel}</b></div>
</section>
${d.activitySection}
<div class="two">
<section class="b"><h2>${e.profile}</h2><table>
<tr><td class="m">${e.name}</td><td>${d.name}</td></tr>
<tr><td class="m">${e.user}</td><td>@${d.safeLogin}</td></tr>
<tr><td class="m">${e.userId}</td><td>${d.safeUserId}</td></tr>
<tr><td class="m">${e.discord}</td><td>${d.discord}</td></tr>
<tr><td class="m">${e.timezone}</td><td>${d.timezone}</td></tr>
</table></section>
<section class="b"><h2>${e.account}</h2><table>
<tr><td class="m">${e.access}</td><td>${e.fullApi}</td></tr>
<tr><td class="m">${e.status}</td><td>${e.active}</td></tr>
<tr><td class="m">${e.apiKey}</td><td>${d.maskedKey}</td></tr>
<tr><td class="m">${e.memberSince}</td><td>${d.createdAtStr}</td></tr>
<tr><td class="m">${e.exported}</td><td>${d.exportedAt}</td></tr>
</table></section>
</div>
<section class="b"><h2>${e.commands}</h2>
<div class="bt"><button type="button" data-bot="nb" aria-pressed="true">${e.nightbot}</button><button type="button" data-bot="sl" aria-pressed="false">${e.streamElements}</button></div>
<table class="ct"><tr><th>${e.command}</th><th>${e.variant}</th><th>${e.botLine}</th><th></th></tr>
${d.commandRows}
</table></section>
</main>
<script type="application/json" id="snapshot">${d.snapshotJson}</script>
<script>
var cs=[].slice.call(document.querySelectorAll('code')),bot='nb';
var root=document.body;
function show(){cs.forEach(function(c){c.textContent=c.getAttribute('data-'+bot)||''})}
show();
document.addEventListener('click',function(ev){
var b=ev.target.closest('button');
if(!b)return;
if(b.dataset.bot){bot=b.dataset.bot;document.querySelectorAll('[data-bot]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});show();return}
var row=b.closest('tr');
var c=row&&row.querySelector('code');
if(!c)return;
function no(){getSelection().selectAllChildren(c);b.textContent=root.dataset.manual||'Ctrl+C'}
if(!navigator.clipboard)return no();
navigator.clipboard.writeText(c.textContent).then(function(){b.textContent=root.dataset.copied||'OK'},no);
});
</script>
</body>
</html>`;
}
