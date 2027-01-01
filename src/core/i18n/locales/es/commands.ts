/** Fragmento i18n: commands (es). */
export const commands = {
commands: {
        config: {
            follow: {
                title: 'Comando !followage',
                desc: 'Muestra cuánto tiempo lleva alguien siguiéndote',
                info: 'El chat pregunta cuánto tiempo lleva siguiendo el canal y el bot responde con el tiempo real. Si esa persona no te sigue, el bot lo dice.',
                templatePlaceholder: 'Ej: {user} lleva sufriendo {time}.',
                templateVars: 'Variables disponibles: {user}, {time}, {channel}',
            },
            watchtime: {
                title: 'Comando !watchtime',
                desc: 'Muestra cuánto tiempo lleva alguien viendo el stream',
                info: 'El chat pregunta cuánto lleva viendo el canal. Solo responde si tienes los puntos de lealtad activos en StreamElements; si no, el bot devuelve error.',
                templatePlaceholder: 'Ej: {user} lleva {time} viendo el stream.',
                templateVars: 'Variables disponibles: {user}, {time}, {channel}',
            },
            clip: {
                title: 'Comando !clip',
                desc: 'Permite crear clips desde el chat',
                info: 'Quien tenga permiso escribe !clip en directo y el bot publica el enlace. !clip hola deja el título; !clip hola 15 además guarda solo los últimos 15 segundos (de 5 a 60). Wizebot y Fossabot ya traen !clip: en esos bots no hace falta este comando.',
                durationLabel: 'Segundos',
                durationHint: 'De 5 a 60. En el chat también vale !clip hola 15.',
                durationPresets: {
                    '5': '5 s',
                    '15': '15 s',
                    '30': '30 s',
                    custom: 'Personalizado'
                },
                templatePlaceholder: 'Ej: ¡Miren este clip de {user}! 👉 {url}',
                templateVars: 'Variables disponibles: {user}, {url}',
            },
            shoutout: {
                title: 'Comando !so',
                desc: 'Promociona a otro streamer',
                info: 'El chat nombra un canal y el bot responde con el juego y el enlace. Si activas el overlay de shoutout, el mismo comando también lo muestra en OBS.',
                templatePlaceholder: 'Ej: Dale follow a {user}, jugando {game} 👉 {url}',
                templateVars: 'Variables disponibles: {user}, {game}, {url}',
            },
            magic8: {
                title: 'Comando !8ball',
                desc: 'Comando para que tus viewers pregunten a la IA',
                info: 'El chat hace una pregunta y el bot contesta al azar, con la personalidad que elijas. No consulta datos reales: es un juego.',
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
                info: 'Quien escriba el comando dispara una vez y puede salir bien o mal. Con hardcore es más fácil fallar.',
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
                info: 'Dos viewers se enfrentan y el bot elige un ganador al azar. En Nightbot el relato sale en 3 mensajes; en los demás, en una sola línea.',
            },
            slots: {
                title: 'Comando !slots',
                desc: 'Tragamonedas para el chat',
                info: 'El chat gira y el bot muestra si ganó. En Nightbot los carretes salen en 3 mensajes; en los demás, solo el resultado final.',
            }
        },
        generator: {
            variables: 'Variables disponibles:',
            insertVar: 'Insertar {var} en el mensaje',
            botSelect: 'Seleccionar Bot',
            langSelect: 'Idioma',
            langOptions: {
                es: 'Español',
                en: 'English',
                pt: 'Português',
            },
            responseCustom: 'Personalizado',
            responseDefault: 'Predeterminada',
            customMsg: 'Mensaje Personalizado',
            copyFormat: 'Modo',
            formatFull: 'Comando Completo',
            formatUrl: 'Solo URL',
            ariaGenerated: 'Comando generado',
            btnCopied: 'Copiado!',
            btnCopy: 'Copiar',
            btnCopying: 'Copiando…',
            stepConfig: 'Elegí tu bot y la respuesta',
            stepConfigHint: 'el idioma en que contesta el chat, y si copias el comando completo o solo el enlace',
            stepConfigHintShort: 'el bot que lo publica y si copias el comando completo o solo el enlace',
            stepCustom: 'Escribí el mensaje',
            stepCustomHint: 'las variables se cambian por el nombre, el juego o el enlace cuando alguien usa el comando',
            stepDuration: 'Elegí los segundos',
            stepDurationHint: 'de 5 a 60, son los últimos del directo',
            stepCustomDuration: 'Escribí el mensaje y los segundos',
            stepCustomDurationHint: 'el texto a la izquierda y la duración a la derecha',
            stepCopy: 'Copiá el comando',
            stepCopyHint: 'pégalo en tu bot para que el chat pueda usarlo',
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
                testTooltip: 'Consulta el followage de un usuario sin pegar el comando en el bot. La respuesta es la misma que vería el chat.',
                channelLabel: 'Canal',
                channelPlaceholder: 'Canal',
                userLabel: 'Usuario',
                userPlaceholder: 'Usuario',
            },
            watchtime: {
                testTitle: 'Probar Watchtime',
                testDesc: 'Verifica cuánto tiempo lleva alguien viendo el canal',
                testTooltip: 'Consulta el watchtime de un usuario. Solo responde si el canal tiene los puntos de lealtad activos en StreamElements.',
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
                testTooltip: 'Muestra el mensaje de shoutout como lo vería el chat. No mueve el overlay: para eso usa Probar en la apariencia del overlay.',
                channelLabel: 'Canal origen',
                channelPlaceholder: 'Tu canal',
                userLabel: 'Canal destino',
                userPlaceholder: 'Usuario a promocionar',
                overlay: {
                    title: 'Overlay de clip',
                    homeDesc: 'Configura cómo se ve el shoutout en OBS al usar !so.',
                    openConfig: 'Apariencia',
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
            hidesIn: 'se oculta en {s}s',
            chatEmpty: 'La respuesta aparece aquí, como en el chat',
            chatNow: 'ahora',
        },
    }
};
