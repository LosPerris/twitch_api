/** Fragmento i18n: overlay (es). */
export const overlay = {
overlay: {
        button: {
            title: 'Abrir guía del overlay',
            aria: 'Configurar overlay',
            label: 'Overlay'
        },
        badge: {
            connected: 'Conectado',
            noSignal: 'Sin señal',
            connecting: 'Conectando…',
            unauthorized: 'Enlace inválido'
        },
        setupModal: {
            titlePrefix: 'Overlay —',
            description:
                'Copia la URL de la fuente y sigue la guía para OBS o Streamlabs. Color y tamaño se configuran en el panel de la herramienta.',
            warning: 'La URL lleva tu token secreto.',
            warningBold: 'No la compartas públicamente.',
            generating: 'Generando enlace…',
            copying: 'Copiando…',
            copied: '¡Copiado al Portapapeles!',
            copySrc: 'Copiar URL de la Fuente',
            generateError: 'No se pudo generar la URL del overlay',
            copySuccess: 'URL del overlay copiada',
            copyError: 'No se pudo copiar la URL'
        },
        guide: {
            obsTitle: 'Configurar en OBS',
            obsSteps: {
                sourceTitle: 'Nueva fuente',
                sourceDetail: 'Fuentes → Navegador (Browser Source).',
                urlTitle: 'Pegar URL',
                urlDetail:
                    'Copia la URL del botón de abajo y pégala en OBS (incluye color y tamaño del panel).',
                sizeTitle: 'Ancho y alto',
                sizeDetail: (size: string): string =>
                    `Pon exactamente ${size}, fondo transparente. Si cambias el tamaño en el panel, usa estas medidas.`,
                refreshTitle: 'Al activar escena',
                refreshDetail:
                    'Marca «Actualizar navegador cuando la escena se active». Si se queda en blanco al volver, prueba «Apagar fuente cuando no sea visible».'
            },
            obsNote:
                'Color y tamaño se eligen en Configurar overlay del panel. El overlay solo muestra; para iniciar, girar o reiniciar usa el panel.',
            slTitle: 'Configurar en Streamlabs',
            slSteps: {
                sourceTitle: 'Nueva fuente',
                sourceDetail: 'Fuentes → Custom Widget o Browser Source.',
                urlTitle: 'Pegar URL',
                urlDetail:
                    'Copia la URL del botón de abajo y pégala en Streamlabs (incluye color y tamaño del panel).',
                sizeTitle: 'Ancho y alto',
                sizeDetail: (size: string): string =>
                    `Pon exactamente ${size}, sin color de fondo. Si cambias el tamaño en el panel, usa estas medidas.`,
                refreshTitle: 'Al mostrar escena',
                refreshDetail: 'Activa el refresco automático si tu plan lo permite.'
            },
            slNote:
                'Color y tamaño se eligen en Configurar overlay del panel. Si la fuente se ve negra, revisa medidas, fondo transparente y refresco al mostrar la escena.',
            tools: {
                trends: 'Tendencias',
                roulette: 'Ruleta',
                questions: 'Preguntas',
                'bits-roulette': 'Bits',
                shoutout: 'Shoutout'
            },
            sizes: {
                trends: (w: number, h: number): string =>
                    `${w} × ${h} px (top 10; ancho de escena si prefieres)`,
                roulette: (w: number, h: number): string => `${w} × ${h} px`,
                questions: (w: number, h: number): string =>
                    `${w} × ${h} px (pregunta actual; ancho de escena si prefieres)`,
                'bits-roulette': (w: number, h: number): string => `${w} × ${h} px`,
                shoutout: (w: number, h: number): string => `${w} × ${h} px`
            }
        },
        appearance: {
            title: 'Apariencia en directo',
            badge: 'Solo overlay',
            desc: 'Color y tamaño se guardan en la URL al copiarla. Vuelve a copiar la fuente en Overlay si cambias estos valores.',
            colorLabel: 'Color',
            customColor: 'Color personalizado',
            preset: 'Preset',
            scaleLabel: 'Tamaño',
            scaleSm: 'Pequeño',
            scaleMd: 'Normal',
            scaleLg: 'Grande',
            bitsRouletteTitle: 'Apariencia de la ruleta',
            bitsRouletteHint: 'Banner al girar, tarjeta del premio, confeti y sonido.',
            bitsMessageTitle: 'Apariencia del mensaje',
            bitsMessageHint: 'Estilo de la tarjeta del texto en OBS.',
            bitsImageTitle: 'Apariencia de la imagen',
            bitsImageHint: 'Tiempo en pantalla, quién cheeró y efecto al aparecer.'
        },
        questions: {
            now: 'Pregunta actual',
            waitingTitle: 'Escuchando',
            waitingHint: 'Los viewers preguntan con !{keyword}',
            queue: '{count} en cola'
        },
        banners: {
            connecting: 'Conectando overlay…',
            waiting: 'Esperando datos del panel…',
            unauthorized: 'Enlace de overlay inválido o caducado. Genera uno nuevo en el panel.'
        },
        gate: {
            invalidLink: 'Enlace de overlay inválido. Genera uno nuevo desde el panel.'
        },
        apps: {
            rouletteErrorTitle: 'Overlay de ruleta',
            bitsRouletteErrorTitle: 'Overlay de ruleta por bits',
            trendsErrorTitle: 'Overlay de tendencias',
            questionsErrorTitle: 'Overlay de preguntas',
            shoutoutErrorTitle: 'Overlay de shoutout'
        }
    }
};
