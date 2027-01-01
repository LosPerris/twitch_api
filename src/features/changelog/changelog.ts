export type ChangelogLocale = 'es' | 'en' | 'pt';

export type ChangelogCopy = Record<ChangelogLocale, string>;

export type ChangelogSection = {
    title: ChangelogCopy;
    /** Texto plano. Lo que vaya entre `acentos` se pinta como comando. */
    items: ChangelogCopy[];
};

/**
 * Novedades del panel y de la API. Lo más nuevo va primero.
 * Una entrada es una entrega: fecha, título y secciones con viñetas.
 * `notify: true` la muestra en la campana hasta que se marque como leída.
 */
export type ChangelogEntry = {
    id: string;
    /** YYYY-MM-DD */
    date: string;
    notify: boolean;
    title: ChangelogCopy;
    /** Texto corto para la campana. */
    summary: ChangelogCopy;
    sections: ChangelogSection[];
};

export const CHANGELOG: readonly ChangelogEntry[] = [
    {
        id: 'panel-2026-12-31',
        date: '2026-12-31',
        notify: true,
        title: {
            es: 'Clips, API key y ayuda',
            en: 'Clips, API key, and help',
            pt: 'Clips, API key e ajuda'
        },
        summary: {
            es: 'El clip puede durar lo que escribas en el chat, la galería cambia de vista y regenerar la clave pide confirmación.',
            en: 'A clip can last as long as you type in chat, the gallery can change view, and replacing the key asks for confirmation.',
            pt: 'O clip pode durar o que você escrever no chat, a galeria muda de vista e regenerar a chave pede confirmação.'
        },
        sections: [
            {
                title: { es: 'Comandos', en: 'Commands', pt: 'Comandos' },
                items: [
                    {
                        es: 'Duración del clip: `!clip hola 15` guarda solo esos segundos, de 5 a 60. Si no escribes un número, se usa lo que elegiste en el panel.',
                        en: 'Clip length: `!clip hello 15` keeps only those seconds, from 5 to 60. With no number, the panel setting is used.',
                        pt: 'Duração do clip: `!clip olá 15` guarda só esses segundos, de 5 a 60. Sem número, vale o que você escolheu no painel.'
                    }
                ]
            },
            {
                title: { es: 'Panel', en: 'Panel', pt: 'Painel' },
                items: [
                    {
                        es: 'Galería de clips: Ver clips abre su propia página. Puedes verla en cuadrícula o en filas, y dejar solo los favoritos.',
                        en: 'Clips gallery: View clips opens its own page. You can see it as a grid or as rows, and keep only favorites.',
                        pt: 'Galeria de clips: Ver clips abre a própria página. Dá para ver em grade ou em linhas, e deixar só os favoritos.'
                    },
                    {
                        es: 'API key: para reemplazarla hay que escribir REGENERAR. El ojo muestra que está cargando mientras llega la clave.',
                        en: 'API key: replacing it requires typing REGENERATE. The eye shows a spinner while the key loads.',
                        pt: 'API key: para trocá-la é preciso escrever REGENERAR. O olho mostra que está carregando enquanto a chave chega.'
                    },
                    {
                        es: 'Ayuda: en las acciones que no se explican solas, el icono de información incluye un enlace a su guía.',
                        en: 'Help: on actions that are not obvious, the info icon includes a link to the guide.',
                        pt: 'Ajuda: nas ações que não se explicam sozinhas, o ícone de informação inclui um link para o guia.'
                    }
                ]
            }
        ]
    },
    {
        id: 'bits-roulette-2026-09',
        date: '2026-09-01',
        notify: false,
        title: {
            es: 'Ruleta por bits',
            en: 'Bits roulette',
            pt: 'Roleta por bits'
        },
        summary: {
            es: 'Alerta en OBS cuando alguien manda bits.',
            en: 'OBS alert when someone cheers.',
            pt: 'Alerta no OBS quando alguém manda bits.'
        },
        sections: [
            {
                title: { es: 'Alertas', en: 'Alerts', pt: 'Alertas' },
                items: [
                    {
                        es: 'Nueva alerta en OBS cuando alguien manda bits. Si el panel ya estaba abierto, hay que actualizar los permisos de Twitch.',
                        en: 'New OBS alert when someone cheers. If the panel was already open, Twitch permissions need an update.',
                        pt: 'Nova alerta no OBS quando alguém manda bits. Se o painel já estava aberto, é preciso atualizar as permissões da Twitch.'
                    }
                ]
            }
        ]
    },
    {
        id: 'clips-mp4-2026-08',
        date: '2026-08-01',
        notify: false,
        title: {
            es: 'Descarga de clips',
            en: 'Clip downloads',
            pt: 'Download de clips'
        },
        summary: {
            es: 'Los clips se descargan en MP4 desde la galería.',
            en: 'Clips download as MP4 from the gallery.',
            pt: 'Os clips baixam em MP4 a partir da galeria.'
        },
        sections: [
            {
                title: { es: 'Panel', en: 'Panel', pt: 'Painel' },
                items: [
                    {
                        es: 'Desde la galería se descarga el clip en MP4. Hace falta el permiso de clips en Twitch.',
                        en: 'The gallery downloads the clip as MP4. It needs the Twitch clips permission.',
                        pt: 'A galeria baixa o clip em MP4. Precisa da permissão de clips na Twitch.'
                    }
                ]
            }
        ]
    }
];
