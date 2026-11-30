/** Fragmento i18n: commands (es). */
export const commands = {
commands: {
        config: {
            follow: {
                title: 'Comando !followage',
                desc: 'Muestra cuánto tiempo lleva alguien siguiéndote',
                info: 'Genera el código para que tu bot responda con el tiempo exacto que un usuario te sigue.',
                templatePlaceholder: 'Ej: {user} lleva sufriendo {time}.',
                templateVars: 'Variables disponibles: {user}, {time}, {channel}',
            },
            watchtime: {
                title: 'Comando !watchtime',
                desc: 'Muestra cuánto tiempo lleva alguien viendo el stream',
                info: 'Genera el código para que tu bot responda con el tiempo exacto que un espectador lleva en el canal.',
                templatePlaceholder: 'Ej: {user} lleva {time} viendo el stream.',
                templateVars: 'Variables disponibles: {user}, {time}, {channel}',
            },
            clip: {
                title: 'Comando !clip',
                desc: 'Permite crear clips desde el chat',
                info: 'Tus moderadores podrán crear clips instantáneos escribiendo !clip. Requiere estar en vivo. Wizebot y Fossabot ya incluyen !clip nativo, no hace falta integrar la API.',
                templatePlaceholder: 'Ej: ¡Miren este clip de {user}! 👉 {url}',
                templateVars: 'Variables disponibles: {user}, {url}',
            },
            shoutout: {
                title: 'Comando !so',
                desc: 'Promociona a otro streamer',
                info: 'Genera un enlace para que tu bot haga un Shoutout con el juego y el enlace del canal.',
                templatePlaceholder: 'Ej: Dale follow a {user}, jugando {game} 👉 {url}',
                templateVars: 'Variables disponibles: {user}, {game}, {url}',
            },
            magic8: {
                title: 'Comando !8ball',
                desc: 'Comando para que tus viewers pregunten a la IA',
                info: 'Genera el código para añadir el comando de la Bola 8 a tu bot de chat.',
                extraSelectors: {
                    mood: {
                        label: 'Personalidad',
                        options: {
                            classic: 'Clásica',
                            sarcastic: 'Sarcástica',
                            toxic: 'Tóxica',
                            helpful: 'Servicial'
                        }
                    }
                }
            },
            russian: {
                title: 'Comando !ruleta',
                desc: 'Juego de Ruleta Rusa para el chat',
                info: 'Tus viewers podrán jugar a la Ruleta Rusa escribiendo !ruleta.',
                extraSelectors: {
                    hardcore: {
                        label: 'Modo Hardcore',
                        options: {
                            false: 'Desactivado',
                            true: 'Activado (60s timeout)'
                        }
                    }
                }
            },
            duel: {
                title: 'Comando !duelo',
                desc: 'Duelo 1vs1 narrado (Nightbot: 3 mensajes)',
                info: 'Con Nightbot el bot cuenta el duelo en 3 mensajes. En otros bots sale en una sola línea.',
            },
            slots: {
                title: 'Comando !slots',
                desc: 'Tragamonedas para el chat',
                info: 'Con Nightbot los carretes salen en 3 mensajes. En otros bots, solo el resultado final.',
            }
        },
        generator: {
            variables: 'Variables disponibles:',
            insertVar: 'Insertar {var} en el mensaje',
            botSelect: 'Seleccionar Bot',
            langSelect: 'Idioma de respuesta del bot',
            langOptions: {
                es: 'Español',
                en: 'English',
                pt: 'Português',
            },
            customMsg: 'Mensaje Personalizado',
            copyFormat: 'Formato de Copia',
            formatFull: 'Comando Completo',
            formatUrl: 'Solo URL',
            ariaGenerated: 'Comando generado',
            btnCopied: 'Copiado!',
            btnCopy: 'Copiar',
            toasts: {
                noCommand: 'No se pudo generar',
                copied: 'Comando copiado',
                copyError: 'Error al copiar',
                apiError: 'Error de conexión',
            },
        },
        views: {
            errors: {
                missingFields: 'Faltan campos obligatorios',
            },
            followage: {
                testTitle: 'Probar Followage',
                testDesc: 'Verifica cuánto tiempo lleva alguien siguiendo',
                testTooltip: 'Herramienta de prueba',
                channelLabel: 'Canal',
                channelPlaceholder: 'Canal',
                userLabel: 'Usuario',
                userPlaceholder: 'Usuario',
            },
            watchtime: {
                testTitle: 'Probar Watchtime',
                testDesc: 'Verifica cuánto tiempo lleva alguien viendo el canal',
                testTooltip: 'Herramienta de prueba',
                channelLabel: 'Canal',
                channelPlaceholder: 'Canal',
                userLabel: 'Usuario',
                userPlaceholder: 'Usuario',
                disclaimerTitle: 'Requiere StreamElements',
                disclaimerWhat: '¿Qué es el watchtime?',
                disclaimerSubtitle: '¿Cómo funciona el watchtime?',
                disclaimerText: 'Este comando obtiene el tiempo que lleva un usuario viendo tu canal usando la API pública de StreamElements. No utiliza datos propios de Twitch.',
                disclaimerStep1: '⚠️ Solo funciona si el canal tiene activado el sistema de Lealtad/Puntos en StreamElements (streamelements.com). Si el canal no está registrado ahí, el comando devolverá un error.',
                disclaimerStep2: '💡 Para activarlo, el streamer debe ir a StreamElements › Loyalty y habilitar el sistema de puntos. Una vez activo, el bot empieza a registrar el tiempo automáticamente.',
            },
            shoutout: {
                testTitle: 'Probar Shoutout',
                testDesc: 'Lanza un shoutout a otro canal',
                testTooltip: 'Herramienta de prueba',
                channelLabel: 'Canal origen',
                channelPlaceholder: 'Tu canal',
                userLabel: 'Canal destino',
                userPlaceholder: 'Usuario a promocionar',
                overlay: {
                    title: 'Overlay de clip',
                    homeDesc: 'Configura cómo se ve el shoutout en OBS al usar !so.',
                    openConfig: 'Configurar overlay',
                    configTitle: 'Configuración del overlay',
                    configDesc: 'Clip, estilo, animación y prueba en OBS.',
                    back: 'Volver',
                    saving: 'Guardando…',
                    desc: 'Al usar !so, muestra un clip del canal en OBS si está activado.',
                    enabled: 'Activar overlay',
                    clipMode: 'Modo de clip',
                    volume: 'Volumen',
                    maxDuration: 'Duración máxima',
                    fallback: 'Si no hay clips',
                    fallbackModes: {
                        avatar: 'Mostrar avatar',
                        none: 'No mostrar nada'
                    },
                    sectionClip: 'Clip',
                    sectionClipDesc: 'Cómo se elige el video y cuánto dura en pantalla.',
                    sectionStyle: 'Estilo',
                    sectionStyleDesc: 'Qué se muestra encima del clip y cómo entra/sale.',
                    sectionPresets: 'Plantilla',
                    sectionMessage: 'Mensaje',
                    elements: 'Elementos',
                    toggleOn: 'Activado',
                    toggleOff: 'Apagado',
                    showLogo: 'Logo',
                    showGame: 'Juego',
                    showBoxArt: 'Portada',
                    showMessage: 'Mensaje',
                    visualPreset: 'Plantilla visual',
                    visualPresets: {
                        minimal: 'Minimal',
                        bold: 'Bold',
                        soft: 'Soft'
                    },
                    sectionHud: 'HUD',
                    sectionFrame: 'Frame',
                    sectionFrameDesc:
                        'Dónde va el clip en OBS, si lleva marco/sombra y qué tan grande se ve.',
                    sectionMotion: 'Movimiento',
                    sectionPositions: 'Posiciones',
                    sectionPositionsDesc:
                        'Arrastra logo, nombre, mensaje y portada por separado. Encaje suave solo si te acercas mucho a bordes o centro.',
                    logoPosition: 'Logo / avatar',
                    namePosition: 'Nombre y juego',
                    messagePosition: 'Mensaje',
                    boxArtPosition: 'Portada del juego',
                    boxArtSize: 'Tamaño de la portada',
                    alignAllPositions: 'Alinear logo + nombre + mensaje',
                    resetPositions: 'Restablecer posiciones',
                    avatarSize: 'Tamaño del avatar',
                    avatarSizes: { sm: 'S', md: 'M', lg: 'L' },
                    avatarShape: 'Forma del avatar',
                    avatarShapes: {
                        circle: 'Círculo',
                        rounded: 'Redondeado',
                        square: 'Cuadrado'
                    },
                    fontSize: 'Texto',
                    fontSizes: { sm: 'S', md: 'M', lg: 'L' },
                    hudOpacity: 'Opacidad del HUD',
                    frameAlign: 'Posición en pantalla',
                    frameAligns: {
                        center: 'Centro',
                        tl: '↖',
                        tr: '↗',
                        bl: '↙',
                        br: '↘'
                    },
                    frameStyle: 'Estilo del frame',
                    frameStyles: { card: 'Card', bleed: 'Full-bleed' },
                    cornerRadius: 'Bordes',
                    cornerRadii: { none: 'Nada', sm: 'S', md: 'M', lg: 'L' },
                    shadow: 'Sombra del marco',
                    shadowOn: 'Sombra activada',
                    shadowOff: 'Sin sombra',
                    shadowHint:
                        'Solo afecta al marco del clip (Card): añade profundidad detrás. En Full-bleed no aplica.',
                    animSpeed: 'Velocidad',
                    animSpeeds: { slow: 'Lenta', normal: 'Normal', fast: 'Rápida' },
                    showProgress: 'Barra de progreso',
                    progressOn: 'Barra visible',
                    progressOff: 'Sin barra',
                    progressHint:
                        'Línea inferior que avanza mientras dura el shoutout en pantalla.',
                    message: 'Mensaje',
                    messageVars: 'Variables:',
                    messageTemplates: {
                        follow: 'Seguir',
                        game: 'Juego',
                        raid: 'Raid',
                        hype: 'Hype',
                        custom: 'Custom'
                    },
                    hudPosition: 'Posición del HUD',
                    hudPositions: {
                        tl: '↖',
                        tc: '↑',
                        tr: '↗',
                        ml: '←',
                        mc: '·',
                        mr: '→',
                        bl: '↙',
                        bc: '↓',
                        br: '↘'
                    },
                    scale: 'Escala',
                    sectionColors: 'Colores',
                    sectionColorsDesc:
                        'Acento, textos y fondos por separado. Auto usa los valores por defecto.',
                    accent: 'Acento (borde / barra)',
                    nameColor: 'Texto del nombre',
                    gameColor: 'Texto del juego',
                    messageTextColor: 'Texto del mensaje',
                    chipColor: 'Fondo del nombre',
                    messageBgColor: 'Fondo del mensaje',
                    accentAuto: 'Auto',
                    enterAnim: 'Entrada',
                    exitAnim: 'Salida',
                    exitDelay: 'Pausa antes de salir',
                    exitDelayHint: 'Segundos extra de hold antes de la animación de salida.',
                    anims: {
                        fade: 'Fade',
                        slide: 'Slide',
                        zoom: 'Zoom',
                        pop: 'Pop'
                    },
                    previewTitle: 'Vista previa',
                    previewHint: 'Simula clip, HUD y animaciones. En OBS el tamaño puede variar.',
                    previewReplay: 'Repetir animación',
                    previewPause: 'Pausar',
                    previewPlay: 'Reanudar',
                    previewClipSample: 'Ejemplo de clip',
                    previewModeClip: 'Clip',
                    previewModeFallback: 'Sin clips',
                    previewFallbackAvatar: 'Fallback: avatar a pantalla',
                    previewFallbackNone: 'Sin clips → no muestra nada',
                    hint: 'Copia la URL del overlay a OBS. El clip solo aparece cuando el overlay está activado y llega un !so.',
                    modes: {
                        most_viewed: 'Más visto',
                        latest: 'Más reciente',
                        random: 'Aleatorio'
                    },
                    testTitle: 'Probar en OBS',
                    testHint:
                        'Con la Browser Source abierta, prueba el clip aquí. Es independiente del test de comando !so: este botón solo empuja el overlay a OBS.',
                    testUserPlaceholder: 'ej. pokimane',
                    testChannelHint:
                        'Escribe un canal real de Twitch (login). No uses el texto de ejemplo del campo.',
                    testBtn: 'Probar overlay',
                    testing: 'Probando…',
                    testOk: 'Clip enviado al overlay. Mira OBS.',
                    testError: 'No se pudo probar el overlay',
                    testDisabled: 'Activa el overlay antes de probar',
                    testMissingUser: 'Escribe un canal real de Twitch (ej. un login válido)'
                }
            },
        },
        apiTest: {
            btnTest: 'Probar',
            btnTesting: 'Probando...',
            httpError: (status: number): string => `Error HTTP ${status}.`,
            docsErrors: 'Ver ayuda de errores',
            docsLimits: 'Ver límites de cuota',
        },
    }
};
