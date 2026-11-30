/** Fragmento i18n: alerts (pt). */
export const alerts = {
alerts: {
        bitsRoulette: {
            title: 'Bits',
            desc: 'Quando alguém cheer a quantidade que escolheres, reage no OBS: roleta, mensagem ou imagem.',
            reactionMode: 'Reação',
            reactionModeRoulette: 'Roleta',
            reactionModeMessage: 'Mensagem',
            reactionModeImage: 'Imagem',
            reactionModeRouletteIntro:
                'O cheer gira uma roleta com os teus prémios. Aqui defines a lista; o look e o teste ficam no overlay.',
            reactionModeMessageIntro:
                'O cheer mostra uma mensagem no OBS. Podes ter vários textos com {name}/{bits}; o look e aleatório/sequencial ficam no overlay.',
            reactionModeImageIntro:
                'O cheer mostra uma imagem no OBS. Aqui colas os links; texto, seleção, confete e teste ficam no overlay.',
            imageUrl: 'URL da imagem (https)',
            imageUrlPlaceholder: 'https://exemplo.com/imagem.png',
            imageUrlHint: 'Imgur, Discord CDN ou outro host público. Só https.',
            imageUrlError: 'Adiciona pelo menos um URL https válido (máx. 500 caracteres cada).',
            imageUrlsTitle: 'Imagens',
            imageUrlsHint: 'Até 5 URLs https públicos. Cada linha é uma imagem diferente que pode sair no cheer.',
            addImageUrl: 'Adicionar',
            removeImageUrl: 'Remover',
            imageUrlsEmpty: 'Ainda sem imagens',
            imagePickMode: 'Seleção',
            imagePickSequential: 'Sequencial',
            imagePickRandom: 'Aleatório',
            imagePickSequentialHint: 'Cada cheer mostra o próximo item em ordem.',
            imagePickRandomHint: 'Cada cheer escolhe um item ao acaso.',
            imageCaption: 'Texto sob a imagem',
            imageCaptionPlaceholder: '{name} cheerou {bits} bits',
            imageCaptionHint: 'Opcional. Marcadores: {name} e {bits}. Deixa vazio para só imagem.',
            messageTemplate: 'Modelo da mensagem',
            messageTemplateHint: 'Marcadores: {name} e {bits}',
            messageTemplatesTitle: 'Mensagens',
            messageTemplatesHint:
                'Até 5 textos. Usa as variáveis para o nome e os bits. Aleatório/sequencial no overlay.',
            addMessageTemplate: 'Adicionar',
            removeMessageTemplate: 'Remover',
            messageTemplateVars: 'Variáveis:',
            messageTemplateInsertVar: 'Inserir {var}',
            messageTemplatesMin: 'Adiciona pelo menos uma mensagem.',
            triggerTitle: 'Disparo',
            enabled: 'Ativar alerta',
            threshold: 'Bits',
            matchMode: 'Modo',
            matchExact: 'Exato',
            matchMin: 'Mínimo',
            matchExactHint: 'Só se o cheer for exatamente essa quantidade.',
            matchMinHint: 'Se o cheer for igual ou maior a essa quantidade.',
            cooldown: 'Cooldown (s)',
            cooldownHint: 'Segundos mínimos entre uma reação e a seguinte.',
            openConfig: 'Configurar overlay',
            back: 'Voltar',
            configTitle: 'Aparência do overlay',
            configDesc:
                'Look no OBS, texto sob a imagem, seleção aleatória/sequencial, confete e teste. O disparo e os links editam-se em Bits.',
            sectionRules: 'Quando reage',
            sectionRulesHint: 'Quantidade de bits, se é exata ou mínima, e o tempo de espera entre alertas.',
            sectionReaction: 'O que mostra',
            sectionAppearance: 'Aparência',
            sectionLook: 'Cor e tamanho',
            sectionBanner: 'Banner',
            sectionSelection: 'Seleção',
            sectionText: 'Texto',
            sectionLayout: 'Posição',
            sectionCard: 'Cartão',
            sectionEffects: 'Efeitos',
            sectionTest: 'Testar',
            overlayExtrasTitle: 'Aparência e teste no OBS',
            overlayExtrasImageHint:
                'Texto sob a imagem, sequencial ou aleatório, confete, duração e teste ao vivo.',
            overlayExtrasMessageHint: 'Estilo do cartão, doador, duração e teste ao vivo.',
            overlayExtrasRouletteHint: 'Cores, escala, banner ao girar, confete e teste ao vivo.',
            overlayExtrasOpen: 'Abrir overlay',
            previewTitle: 'Pré-visualização',
            previewHint: 'Referência visual do overlay. O teste real vai para o OBS.',
            triggerHint:
                'Aqui defines quando e o que reage. A engrenagem do overlay é só look, texto e teste no OBS.',
            optionsTitle: 'Prémios',
            addOption: 'Adicionar',
            removeOption: 'Remover',
            optionsMin: 'Põe pelo menos 2 prémios.',
            optionsMaxHint: 'Máximo {max} (plano {plan}).',
            save: 'Guardar',
            cancel: 'Cancelar',
            saving: 'A guardar…',
            saved: 'Alerta guardada',
            savedLocal: 'Config pronta: copia a URL do overlay e atualiza-a no OBS',
            unsavedHint: 'Há alterações por guardar',
            enabledOn: 'Escuta de bits ativada',
            enabledOff: 'Escuta de bits desativada',
            saveError: 'Não foi possível guardar a alerta',
            permissionsNeeded:
                'Para ouvir bits reais é preciso uma permissão da Twitch. Se ao ativar falhar, atualiza-a aqui e tenta de novo.',
            permissionsError:
                'Falta a permissão de bits. Atualiza as permissões da Twitch e volta a ativar.',
            loadError: 'Não foi possível carregar a alerta',
            testSpin: 'Testar no OBS',
            testing: 'A enviar…',
            testOk: 'Cheer de teste enviado (o overlay usa a sua URL)',
            testError: 'Não foi possível testar o spin',
            announceChat: 'Enviar prémio vencedor no chat',
            announceChatHint: 'Quando a roleta para, o canal escreve no chat o prémio e quem ganhou.',
            announceChatOn: 'Anúncio no chat ativado',
            announceChatOff: 'Anúncio no chat desativado',
            appearanceTitle: 'Overlay',
            toggleOn: 'Ativado',
            toggleOff: 'Desligado',
            showDonor: 'Quem fez cheer no cartão',
            showDonorHint: 'Abaixo do prémio quando termina.',
            confetti: 'Confete ao ganhar',
            confettiSound: 'Som ao ganhar',
            confettiSoundHint:
                'Toca ao revelar o prémio. Volta a copiar o URL do overlay se mudaste o som. No OBS, sobe o volume do Browser Source.',
            confettiSoundPreview: 'Testar',
            confettiSounds: {
                none: 'Sem som',
                confetti: 'Confete',
                pop: 'Pop',
                chime: 'Sinos',
                fanfare: 'Fanfarra',
                sparkle: 'Brilho'
            },
            cardStyle: 'Cartão',
            cardGlass: 'Transparente',
            cardSolid: 'Sólido',
            winnerHold: 'Tempo visível (s)',
            winnerHoldHint: 'Quanto tempo o cartão do vencedor fica. De 3 a 15 segundos.',
            donorLabel: 'Cheer de {name}',
            spinBanner: 'Texto enquanto gira',
            spinBannerHint: '{name} e {bits}',
            spinBannerText: 'Texto',
            spinBannerVars: 'Variáveis disponíveis:',
            spinBannerInsertVar: 'Inserir {var}',
            spinBannerDefault: '{name} girou a roleta com {bits} bits',
            fontSize: 'Tamanho do texto',
            fontSizeHint:
                'Afeta só a mensagem ou o texto sob a imagem no OBS (não a imagem nem a escala do overlay).',
            fontSizes: { sm: 'Pequeno', md: 'Médio', lg: 'Grande' },
            fontFamily: 'Tipografia',
            fontFamilyHint: 'Estilo da letra da mensagem no OBS.',
            fontFamilies: {
                sans: 'Sem serifa',
                display: 'Serifa / Display',
                mono: 'Monoespaçada',
                rounded: 'Arredondada'
            },
            layoutAlign: 'Posição no ecrã',
            layoutAlignHint:
                'Âncora rápida. Também podes arrastar o bloco na pré-visualização.',
            layoutAligns: {
                center: 'Centro',
                tl: 'Cima esq.',
                tr: 'Cima dir.',
                bl: 'Baixo esq.',
                br: 'Baixo dir.'
            },
            layoutDragHint: 'Arrasta o bloco na pré-visualização para o posicionar.'
        },
        eventAlert: {
            comingSoon: {
                title: 'Ainda em construção',
                body: 'Ainda estamos a definir como vão ser. Dúvidas ou comentários? Escreve-me no Discord: ponsschiquito.',
                discordCta: 'Abrir Discord'
            },
            follow: {
                title: 'Follows',
                desc: 'Alertas quando alguém novo te seguir.'
            },
            subscribe: {
                title: 'Subs',
                desc: 'Alertas em novas assinaturas.'
            },
            raid: {
                title: 'Raids',
                desc: 'Alertas quando receberes um raid.'
            }
        }
    }
};
