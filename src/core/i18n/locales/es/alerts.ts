/** Fragmento i18n: alerts (es). */
export const alerts = {
alerts: {
        bitsRoulette: {
            title: 'Bits',
            desc: 'Cuando alguien cheeréa la cantidad que elijas, reacciona en OBS: ruleta, mensaje o imagen.',
            reactionMode: 'Reacción',
            reactionModeRoulette: 'Ruleta',
            reactionModeMessage: 'Mensaje',
            reactionModeImage: 'Imagen',
            reactionModeRouletteIntro:
                'El cheer gira una ruleta con tus premios. Aquí defines la lista; el look y la prueba van en el overlay.',
            reactionModeMessageIntro:
                'El cheer muestra un mensaje en OBS. Puedes tener varios textos con {name}/{bits}; el look y random/escalonado van en el overlay.',
            reactionModeImageIntro:
                'El cheer muestra una imagen en OBS. Aquí pegas los links; texto, selección, confeti y prueba van en el overlay.',
            imageUrl: 'URL de imagen (https)',
            imageUrlPlaceholder: 'https://ejemplo.com/imagen.png',
            imageUrlHint: 'Imgur, Discord CDN u otro host público. Solo https.',
            imageUrlError: 'Añade al menos una URL https válida (máx. 500 caracteres cada una).',
            imageUrlsTitle: 'Imágenes',
            imageUrlsHint: 'Hasta 5 URLs https públicas. Cada fila es una imagen distinta que puede salir en el cheer.',
            addImageUrl: 'Añadir',
            removeImageUrl: 'Quitar',
            imageUrlsEmpty: 'Sin imágenes aún',
            imagePickMode: 'Selección',
            imagePickSequential: 'Escalonado',
            imagePickRandom: 'Random',
            imagePickSequentialHint: 'Cada cheer muestra el siguiente ítem en orden.',
            imagePickRandomHint: 'Cada cheer elige un ítem al azar.',
            imageCaption: 'Texto bajo la imagen',
            imageCaptionPlaceholder: '{name} cheerió {bits} bits',
            imageCaptionHint: 'Opcional. Placeholders: {name} y {bits}. Déjalo vacío para solo imagen.',
            messageTemplate: 'Plantilla del mensaje',
            messageTemplateHint: 'Placeholders: {name} y {bits}',
            messageTemplatesTitle: 'Mensajes',
            messageTemplatesHint:
                'Hasta 5 textos. Usa las variables para el nombre y los bits. Random/escalonado en el overlay.',
            addMessageTemplate: 'Añadir',
            removeMessageTemplate: 'Quitar',
            messageTemplateVars: 'Variables:',
            messageTemplateInsertVar: 'Insertar {var}',
            messageTemplatesMin: 'Añade al menos un mensaje.',
            triggerTitle: 'Disparo',
            enabled: 'Activar alerta',
            threshold: 'Bits',
            matchMode: 'Modo',
            matchExact: 'Exacto',
            matchMin: 'Mínimo',
            matchExactHint: 'Solo si el cheer es exactamente esa cantidad.',
            matchMinHint: 'Si el cheer es igual o mayor a esa cantidad.',
            cooldown: 'Cooldown (s)',
            cooldownHint: 'Segundos mínimos entre una reacción y la siguiente.',
            openConfig: 'Configurar overlay',
            back: 'Volver',
            configTitle: 'Apariencia del overlay',
            configDesc:
                'Look en OBS, texto bajo la imagen, selección random/escalonado, confeti y prueba. El disparo y los links se editan en Bits.',
            sectionRules: 'Cuándo reacciona',
            sectionRulesHint: 'Cantidad de bits, si es exacta o mínima, y el tiempo de espera entre alertas.',
            sectionReaction: 'Qué muestra',
            sectionAppearance: 'Apariencia',
            sectionLook: 'Color y tamaño',
            sectionBanner: 'Banner',
            sectionSelection: 'Selección',
            sectionText: 'Texto',
            sectionLayout: 'Posición',
            sectionCard: 'Tarjeta',
            sectionEffects: 'Efectos',
            sectionTest: 'Probar',
            overlayExtrasTitle: 'Apariencia y prueba en OBS',
            overlayExtrasImageHint:
                'Texto bajo la imagen, escalonado o random, confeti, duración y prueba en vivo.',
            overlayExtrasMessageHint: 'Estilo de tarjeta, donante, duración y prueba en vivo.',
            overlayExtrasRouletteHint: 'Colores, escala, banner al girar, confeti y prueba en vivo.',
            overlayExtrasOpen: 'Abrir overlay',
            previewTitle: 'Vista previa',
            previewHint: 'Referencia visual del overlay. La prueba real va a OBS.',
            triggerHint:
                'Aquí defines cuándo y qué reacciona. El engranaje del overlay es solo look, texto y prueba en OBS.',
            optionsTitle: 'Premios',
            addOption: 'Añadir',
            removeOption: 'Quitar',
            optionsMin: 'Pon al menos 2 premios.',
            optionsMaxHint: 'Máximo {max} (plan {plan}).',
            save: 'Guardar',
            cancel: 'Cancelar',
            saving: 'Guardando…',
            saved: 'Alerta guardada',
            savedLocal: 'Config lista: copia la URL del overlay y actualízala en OBS',
            unsavedHint: 'Hay cambios sin guardar',
            enabledOn: 'Escucha de bits activada',
            enabledOff: 'Escucha de bits desactivada',
            saveError: 'No se pudo guardar la alerta',
            permissionsNeeded:
                'Para escuchar bits reales hace falta un permiso de Twitch. Si al activar falla, actualízalo aquí y vuelve a intentarlo.',
            permissionsError:
                'Falta el permiso de bits. Actualiza los permisos de Twitch y vuelve a activar.',
            loadError: 'No se pudo cargar la alerta',
            testSpin: 'Probar en OBS',
            testing: 'Lanzando…',
            testOk: 'Cheer de prueba enviado (el overlay usa su URL)',
            testError: 'No se pudo probar el spin',
            announceChat: 'Enviar premio ganador en el chat',
            announceChatHint: 'Al terminar el giro, el canal escribe en el chat el premio y quién lo ganó.',
            announceChatOn: 'Anuncio en chat activado',
            announceChatOff: 'Anuncio en chat desactivado',
            appearanceTitle: 'Overlay',
            toggleOn: 'Activado',
            toggleOff: 'Apagado',
            showDonor: 'Quién cheeró en la tarjeta',
            showDonorHint: 'Debajo del premio al terminar.',
            confetti: 'Confeti al ganar',
            confettiSound: 'Sonido al ganar',
            confettiSoundHint:
                'Suena al revelar el premio. Vuelve a copiar la URL del overlay si cambiaste el sonido. En OBS sube el volumen del Browser Source.',
            confettiSoundPreview: 'Probar',
            confettiSounds: {
                none: 'Sin sonido',
                confetti: 'Confeti',
                pop: 'Pop',
                chime: 'Campanitas',
                fanfare: 'Fanfarria',
                sparkle: 'Brillo'
            },
            cardStyle: 'Tarjeta',
            cardGlass: 'Transparente',
            cardSolid: 'Sólida',
            winnerHold: 'Tiempo visible (s)',
            winnerHoldHint: 'Cuánto se queda la tarjeta del ganador. De 3 a 15 segundos.',
            donorLabel: 'Cheer de {name}',
            spinBanner: 'Texto mientras gira',
            spinBannerHint: '{name} y {bits}',
            spinBannerText: 'Texto',
            spinBannerVars: 'Variables disponibles:',
            spinBannerInsertVar: 'Insertar {var}',
            spinBannerDefault: '{name} giró la ruleta con {bits} bits',
            fontSize: 'Tamaño del texto',
            fontSizeHint:
                'Afecta solo al mensaje o al texto bajo la imagen en OBS (no a la imagen ni a la escala del overlay).',
            fontSizes: { sm: 'Pequeño', md: 'Mediano', lg: 'Grande' },
            fontFamily: 'Tipografía',
            fontFamilyHint: 'Estilo de letra del mensaje en OBS.',
            fontFamilies: {
                sans: 'Sin serifa',
                display: 'Serifa / Display',
                mono: 'Monoespaciada',
                rounded: 'Redondeada'
            },
            layoutAlign: 'Posición en pantalla',
            layoutAlignHint:
                'Ancla rápida. También puedes arrastrar el bloque en la vista previa.',
            layoutAligns: {
                center: 'Centro',
                tl: 'Arriba izq.',
                tr: 'Arriba der.',
                bl: 'Abajo izq.',
                br: 'Abajo der.'
            },
            layoutDragHint: 'Arrastra el bloque en la vista previa para colocarlo.'
        },
        eventAlert: {
            comingSoon: {
                title: 'Todavía en construcción',
                body: 'Aún estamos definiendo cómo serán. Cualquier duda o comentario, escríbeme en Discord: ponsschiquito.',
                discordCta: 'Abrir Discord'
            },
            follow: {
                title: 'Follows',
                desc: 'Alertas cuando alguien nuevo te sigue.'
            },
            subscribe: {
                title: 'Subs',
                desc: 'Alertas en nuevas suscripciones.'
            },
            raid: {
                title: 'Raids',
                desc: 'Alertas cuando recibes un raid.'
            }
        }
    }
};
