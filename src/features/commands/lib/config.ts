import { CommandGenerator } from './commandGenerator';
import { UserRoundCheck, Clock, Video, Megaphone, Theater, Flame } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { MAGIC8_ICON, RUSSIAN_ICON, SLOTS_ICON, DUEL_ICON } from '@/features/minigames/lib/icons';

export interface ExtraSelector {
    id: string;
    label: string;
    icon: LucideIcon;
    options: { value: string; label: string }[];
}

export interface CommandConfigItem {
    id: string;
    /** Prefer i18n `t.commands.config[id].title`; leave empty so missing keys are visible. */
    title?: string;
    icon: LucideIcon;
    /** Prefer i18n `t.commands.config[id].desc`; leave empty so missing keys are visible. */
    desc?: string;
    info: string;
    /** Guía cuando el comando no se explica solo. */
    docs?: string;
    /** Bots sin soporte para este comando (p. ej. Wizebot ya trae !clip nativo). */
    excludedBots?: string[];
    templatePlaceholder?: string;
    templateVars?: string;
    extraSelectors?: ExtraSelector[];
    supportsLanguage?: boolean;
    /** Segundos del clip (Twitch: 5–60). El valor vive en extraValues[id]. */
    duration?: { min: number; max: number; fallback: number };
    generate: (
        domain: string,
        login: string,
        tokenParam: string,
        bot: string,
        templateVal: string,
        queryParams: string,
        extraValues?: Record<string, string>
    ) => { full: string; url: string };
}

const clipSeconds = (raw: string | undefined, fallback: number, min: number, max: number) => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
};

const appendLangParam = (params: string, extraValues?: Record<string, string>) => {
    const lang = extraValues?.lang;
    if (!lang) return params;
    return `${params}&lang=${encodeURIComponent(lang)}`;
};

export const COMMAND_CONFIG: Record<string, CommandConfigItem> = {
    follow: {
        id: 'follow',
        title: '',
        icon: UserRoundCheck,
        desc: '',
        info: 'El chat pregunta cuánto tiempo lleva siguiendo el canal y el bot responde con el tiempo real. Si esa persona no te sigue, el bot lo dice.',
        docs: '/docs/comandos/followage/',
        templatePlaceholder: 'Ej: {user} lleva sufriendo {time}.',
        templateVars: 'Variables: {user}, {time}, {channel}',
        supportsLanguage: true,
        generate: (domain, login, tokenParam, bot, templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot] || CommandGenerator.bots.nightbot;
            const userArg = botUtils.arg('touser');
            let params = `channel=${login}&user=${userArg}&${tokenParam}`;
            params = appendLangParam(params, extraValues);
            if (templateVal) params += `&template=${encodeURIComponent(templateVal)}`;
            const cmd = CommandGenerator.generate(bot, `${domain}/followage`, params);
            return { full: botUtils.addcmd('!followage', cmd), url: cmd };
        }
    },
    watchtime: {
        id: 'watchtime',
        title: '',
        icon: Clock,
        desc: '',
        info: 'El chat pregunta cuánto lleva viendo el canal. Solo responde si tienes los puntos de lealtad activos en StreamElements; si no, el bot devuelve error.',
        docs: '/docs/comandos/watchtime/',
        templatePlaceholder: 'Ej: {user} lleva {time} viendo el stream.',
        templateVars: 'Variables: {user}, {time}, {channel}',
        supportsLanguage: true,
        generate: (domain, login, tokenParam, bot, templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot] || CommandGenerator.bots.nightbot;
            const userArg = botUtils.arg('touser');
            let params = `channel=${login}&user=${userArg}&${tokenParam}`;
            params = appendLangParam(params, extraValues);
            if (templateVal) params += `&template=${encodeURIComponent(templateVal)}`;
            const cmd = CommandGenerator.generate(bot, `${domain}/watchtime`, params);
            return { full: botUtils.addcmd('!watchtime', cmd), url: cmd };
        }
    },
    clip: {
        id: 'clip',
        title: '',
        icon: Video,
        desc: '',
        info: 'Quien tenga permiso escribe !clip en directo y el bot publica el enlace. !clip hola deja el título; !clip hola 15 además guarda solo los últimos 15 segundos (de 5 a 60). Wizebot y Fossabot ya traen !clip: en esos bots no hace falta este comando.',
        docs: '/docs/comandos/clips/',
        excludedBots: ['wizebot', 'fossabot'],
        templatePlaceholder: 'Ej: ¡Miren este clip de {user}! 👉 {url}',
        templateVars: 'Variables: {user}, {url}',
        duration: { min: 5, max: 60, fallback: 30 },
        generate: (domain, login, tokenParam, bot, templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot] || CommandGenerator.bots.nightbot;
            const userArg = botUtils.arg('user');
            const titleArg = botUtils.arg('query') || botUtils.arg('args') || '';
            const seconds = clipSeconds(extraValues.duration, 30, 5, 60);
            let params = `channel=${login}&${tokenParam}`;
            if (titleArg) params += `&title=${titleArg}`;
            params += `&user=${userArg}`;
            if (seconds !== 30) params += `&duration=${seconds}`;
            const apiCall = CommandGenerator.generate(bot, `${domain}/create-clip`, params);
            const cmd = templateVal
                ? templateVal.replace('{user}', userArg).replace('{url}', apiCall)
                : `VoHiYo Clip creado por ${userArg}: ${apiCall}`;
            return { full: botUtils.addcmd('!clip', cmd), url: cmd };
        }
    },
    shoutout: {
        id: 'shoutout',
        title: '',
        icon: Megaphone,
        desc: '',
        info: 'El chat nombra un canal y el bot responde con el juego y el enlace. Si activas el overlay de shoutout, el mismo comando también lo muestra en OBS.',
        docs: '/docs/comandos/shoutout/',
        templatePlaceholder: 'Ej: Dale follow a {user}, jugando {game} 👉 {url}',
        templateVars: 'Variables disponibles: {user}, {game}, {url}',
        supportsLanguage: true,
        generate: (domain, login, tokenParam, bot, templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot];
            const targetArg = botUtils.arg('touser') || botUtils.arg('1');
            let params = `channel=${login}&touser=${targetArg}&${tokenParam}`;
            params = appendLangParam(params, extraValues);
            if (templateVal) params += `&template=${encodeURIComponent(templateVal)}`;
            const cmd = CommandGenerator.generate(bot, `${domain}/shoutout`, params);
            return { full: botUtils.addcmd('!so', cmd), url: cmd };
        }
    },
    magic8: {
        id: 'magic8',
        title: '',
        icon: MAGIC8_ICON,
        desc: '',
        info: 'El chat hace una pregunta y el bot contesta al azar, con la personalidad que elijas. No consulta datos reales: es un juego.',
        docs: '/docs/minijuegos/magic8/',
        extraSelectors: [
            {
                id: 'mood',
                label: 'Personalidad',
                icon: Theater,
                options: [
                    { value: 'classic', label: 'Clásica' },
                    { value: 'sarcastic', label: 'Sarcástica' },
                    { value: 'toxic', label: 'Tóxica' },
                    { value: 'helpful', label: 'Servicial' }
                ]
            }
        ],
        generate: (domain, login, tokenParam, bot, templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot];
            const mood = extraValues.mood || 'classic';
            const userArg = botUtils.arg('user');
            const queryArg = botUtils.arg('query') || botUtils.arg('args') || '(?)';
            let params = `channel=${login}&question=${queryArg}&user=${userArg}&mood=${mood}&${tokenParam}`;
            params = appendLangParam(params, extraValues);
            if (templateVal) params += `&template=${encodeURIComponent(templateVal)}`;
            const cmd = CommandGenerator.generate(bot, `${domain}/minigames/magic8`, params);
            return { full: botUtils.addcmd('!8ball', cmd), url: cmd };
        }
    },
    russian: {
        id: 'russian',
        title: '',
        icon: RUSSIAN_ICON,
        desc: '',
        info: 'Quien escriba el comando dispara una vez y puede salir bien o mal. Con hardcore es más fácil fallar.',
        docs: '/docs/minijuegos/russian/',
        extraSelectors: [
            {
                id: 'hardcore',
                label: 'Modo Hardcore',
                icon: Flame,
                options: [
                    { value: 'false', label: 'Desactivado' },
                    { value: 'true', label: 'Activado (60s timeout)' }
                ]
            }
        ],
        supportsLanguage: true,
        generate: (domain, login, tokenParam, bot, _templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot];
            const userArg = botUtils.arg('user');
            let params = `channel=${login}&user=${userArg}&hardcore=${extraValues.hardcore === 'true'}&${tokenParam}`;
            params = appendLangParam(params, extraValues);
            const cmd = CommandGenerator.generate(bot, `${domain}/minigames/russian`, params);
            return { full: botUtils.addcmd('!ruleta', cmd), url: cmd };
        }
    },
    duel: {
        id: 'duel',
        title: '',
        icon: DUEL_ICON,
        desc: '',
        info: 'Dos viewers se enfrentan y el bot elige un ganador al azar. En Nightbot el relato sale en 3 mensajes; en los demás, en una sola línea.',
        docs: '/docs/minijuegos/duel/',
        supportsLanguage: true,
        generate: (domain, login, tokenParam, bot, _templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot];
            const challengerArg = botUtils.arg('user');
            const targetArg = botUtils.arg('touser') || botUtils.arg('1');
            let params = `channel=${login}&challenger=${challengerArg}&target=${targetArg}&${tokenParam}`;
            params = appendLangParam(params, extraValues);
            const cmd = CommandGenerator.generate(bot, `${domain}/minigames/duel`, params);
            return { full: botUtils.addcmd('!duelo', cmd), url: cmd };
        }
    },
    slots: {
        id: 'slots',
        title: '',
        icon: SLOTS_ICON,
        desc: '',
        info: 'El chat gira y el bot muestra si ganó. En Nightbot los carretes salen en 3 mensajes; en los demás, solo el resultado final.',
        docs: '/docs/minijuegos/slots/',
        supportsLanguage: true,
        generate: (domain, login, tokenParam, bot, _templateVal, _queryParams, extraValues = {}) => {
            const botUtils = CommandGenerator.bots[bot];
            const userArg = botUtils.arg('user');
            let params = `channel=${login}&user=${userArg}&${tokenParam}`;
            params = appendLangParam(params, extraValues);
            const cmd = CommandGenerator.generate(bot, `${domain}/minigames/slots`, params);
            return { full: botUtils.addcmd('!slots', cmd), url: cmd };
        }
    }
};
