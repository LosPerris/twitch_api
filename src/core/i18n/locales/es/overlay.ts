/** Fragmento i18n: overlay (es). */
export const overlay = {
overlay: {
        button: {
            title: 'Abrir guía del overlay',
            aria: 'Abrir guía del overlay',
            label: 'Overlay'
        },
        badge: {
            connected: 'Conectado',
            noSignal: 'Sin señal',
            connecting: 'Conectando…',
            unauthorized: 'Enlace inválido'
        },
        shell: {
            content: 'Contenido',
            appearance: 'Apariencia',
            test: 'Prueba',
            saved: 'Guardado'
        },
        setupModal: {
            titlePrefix: 'Overlay ·',
            description: 'Pega esta URL como Browser Source en OBS o Streamlabs.',
            sizeCaption: 'Medidas',
            warning: 'La URL lleva tu token secreto.',
            warningBold: 'No la compartas.',
            generating: 'Generando enlace…',
            copying: 'Copiando…',
            copied: '¡Copiado!',
            copySrc: 'Copiar URL',
            generateError: 'No se pudo generar la URL del overlay',
            copySuccess: 'URL del overlay copiada',
            copyError: 'No se pudo copiar la URL'
        },
        guide: {
            obsTitle: 'Pasos en OBS',
            obsSteps: {
                sourceTitle: 'Nueva fuente',
                sourceDetail: 'Fuentes → Navegador (Browser Source).',
                urlTitle: 'Pegar URL',
                urlDetail: 'Copia con el botón de abajo y pégala en la fuente.',
                sizeTitle: 'Ancho y alto',
                sizeDetail: (size: string): string =>
                    `Exactamente ${size}, fondo transparente.`,
                refreshTitle: 'Al activar escena',
                refreshDetail:
                    'Marca «Actualizar navegador cuando la escena se active».'
            },
            obsNote:
                'Color y tamaño se eligen en Apariencia del panel. El overlay solo muestra; controla desde el panel.',
            slTitle: 'Pasos en Streamlabs',
            slSteps: {
                sourceTitle: 'Nueva fuente',
                sourceDetail: 'Fuentes → Custom Widget o Browser Source.',
                urlTitle: 'Pegar URL',
                urlDetail: 'Copia con el botón de abajo y pégala en la fuente.',
                sizeTitle: 'Ancho y alto',
                sizeDetail: (size: string): string =>
                    `Exactamente ${size}, sin color de fondo.`,
                refreshTitle: 'Al mostrar escena',
                refreshDetail: 'Activa el refresco automático si tu plan lo permite.'
            },
            slNote:
                'Color y tamaño se eligen en Apariencia del panel. Si se ve negro, revisa medidas y fondo transparente.',
            tools: {
                trends: 'Tendencias',
                roulette: 'Ruleta',
                questions: 'Preguntas',
                'bits-roulette': 'Bits',
                shoutout: 'Shoutout',
                'follow-alert': 'Follows',
                'subscribe-alert': 'Subs',
                'raid-alert': 'Raids',
                timers: 'Extensible'
            },
            sizes: {
                trends: (w: number, h: number): string =>
                    `${w} × ${h} px (top 10; ancho de escena si prefieres)`,
                roulette: (w: number, h: number): string => `${w} × ${h} px`,
                questions: (w: number, h: number): string =>
                    `${w} × ${h} px (pregunta actual; ancho de escena si prefieres)`,
                'bits-roulette': (w: number, h: number): string => `${w} × ${h} px`,
                shoutout: (w: number, h: number): string => `${w} × ${h} px`,
                'follow-alert': (w: number, h: number): string => `${w} × ${h} px`,
                'subscribe-alert': (w: number, h: number): string => `${w} × ${h} px`,
                'raid-alert': (w: number, h: number): string => `${w} × ${h} px`,
                timers: (w: number, h: number): string => `${w} × ${h} px`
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
            shoutoutErrorTitle: 'Overlay de shoutout',
            subscribeAlertErrorTitle: 'Overlay de suscripciones',
            raidAlertErrorTitle: 'Overlay de raids',
            followAlertErrorTitle: 'Overlay de follows',
            timersErrorTitle: 'Overlay de Extensible'
        }
    }
};
