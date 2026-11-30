/** Fragmento i18n: commands (pt). */
export const commands = {
commands: {
        config: {
            follow: {
                title: 'Comando !followage',
                desc: 'Mostra há quanto tempo alguém te segue',
                info: 'Gera o código para seu bot responder com o tempo exato que um usuário te segue.',
                templatePlaceholder: 'Ex: {user} está sofrendo há {time}.',
                templateVars: 'Variáveis disponíveis: {user}, {time}, {channel}',
            },
            watchtime: {
                title: 'Comando !watchtime',
                desc: 'Mostra há quanto tempo alguém assiste à transmissão',
                info: 'Gera o código para seu bot responder com o tempo exato que um espectador está no canal.',
                templatePlaceholder: 'Ex: {user} está assistindo há {time}.',
                templateVars: 'Variáveis disponíveis: {user}, {time}, {channel}',
            },
            clip: {
                title: 'Comando !clip',
                desc: 'Permite criar clips pelo chat',
                info: 'Seus mods podem criar clips instantâneos digitando !clip. Requer estar ao vivo. Wizebot e Fossabot já incluem um !clip nativo, sem necessidade de integrar a API.',
                templatePlaceholder: 'Ex: Olha esse clip de {user}! 👉 {url}',
                templateVars: 'Variáveis disponíveis: {user}, {url}',
            },
            shoutout: {
                title: 'Comando !so',
                desc: 'Dê um shoutout para outro streamer',
                info: 'Gera um link para seu bot fazer um Shoutout com o jogo e link do canal.',
                templatePlaceholder: 'Ex: Vai lá seguir {user}, jogando {game} 👉 {url}',
                templateVars: 'Variáveis disponíveis: {user}, {game}, {url}',
            },
            magic8: {
                title: 'Comando !8ball',
                desc: 'Comando para seus espectadores perguntarem à IA',
                info: 'Gera o código para adicionar o comando Bola 8 Mágica ao seu bot de chat.',
                extraSelectors: {
                    mood: {
                        label: 'Personalidade',
                        options: {
                            classic: 'Clássica',
                            sarcastic: 'Sarcástica',
                            toxic: 'Tóxica',
                            helpful: 'Prestativa'
                        }
                    }
                }
            },
            russian: {
                title: 'Comando !roulette',
                desc: 'Jogo de Roleta Russa para o chat',
                info: 'Seus espectadores podem jogar Roleta Russa digitando !roulette.',
                extraSelectors: {
                    hardcore: {
                        label: 'Modo Hardcore',
                        options: {
                            false: 'Desativado',
                            true: 'Ativado (timeout de 60s)'
                        }
                    }
                }
            },
            duel: {
                title: 'Comando !duel',
                desc: 'Duelo 1vs1 narrado (Nightbot: 3 mensagens)',
                info: 'Com Nightbot o bot narra o duelo em 3 mensagens. Em outros bots aparece em uma única linha.',
            },
            slots: {
                title: 'Comando !slots',
                desc: 'Caça-níqueis para o chat',
                info: 'No Nightbot os rolos saem em 3 mensagens. Em outros bots, só o resultado final.',
            }
        },
        generator: {
            variables: 'Variáveis disponíveis:',
            insertVar: 'Inserir {var} na mensagem',
            botSelect: 'Selecionar Bot',
            langSelect: 'Idioma de resposta do bot',
            langOptions: {
                es: 'Español',
                en: 'English',
                pt: 'Português',
            },
            customMsg: 'Mensagem Personalizada',
            copyFormat: 'Copiar Formato',
            formatFull: 'Comando Completo',
            formatUrl: 'Apenas URL',
            ariaGenerated: 'Comando gerado',
            btnCopied: 'Copiado!',
            btnCopy: 'Copiar',
            toasts: {
                noCommand: 'Não foi possível gerar',
                copied: 'Comando copiado',
                copyError: 'Erro ao copiar',
                apiError: 'Erro de conexão',
            },
        },
        views: {
            errors: {
                missingFields: 'Campos obrigatórios ausentes',
            },
            followage: {
                testTitle: 'Testar Followage',
                testDesc: 'Verifique há quanto tempo alguém te segue',
                testTooltip: 'Ferramenta de teste',
                channelLabel: 'Canal',
                channelPlaceholder: 'Canal',
                userLabel: 'Usuário',
                userPlaceholder: 'Usuário',
            },
            watchtime: {
                testTitle: 'Testar Watchtime',
                testDesc: 'Verifique há quanto tempo alguém assiste ao canal',
                testTooltip: 'Ferramenta de teste',
                channelLabel: 'Canal',
                channelPlaceholder: 'Canal',
                userLabel: 'Usuário',
                userPlaceholder: 'Usuário',
                disclaimerTitle: 'Requer StreamElements',
                disclaimerWhat: 'O que é o watchtime?',
                disclaimerSubtitle: 'Como funciona o watchtime?',
                disclaimerText: 'Este comando obtém o tempo que um usuário está assistindo ao seu canal usando a API pública do StreamElements. Não utiliza dados nativos da Twitch.',
                disclaimerStep1: '⚠️ Só funciona se o canal tiver o sistema de Lealdade/Pontos ativado no StreamElements (streamelements.com). Se o canal não estiver registrado lá, o comando retornará um erro.',
                disclaimerStep2: '💡 Para ativar, o streamer deve ir ao StreamElements › Loyalty e habilitar o sistema de pontos. Uma vez ativo, o bot começa a registrar o tempo automaticamente.',
            },
            shoutout: {
                testTitle: 'Testar Shoutout',
                testDesc: 'Dê um shoutout para outro canal',
                testTooltip: 'Ferramenta de teste',
                channelLabel: 'Canal de origem',
                channelPlaceholder: 'Seu canal',
                userLabel: 'Canal alvo',
                userPlaceholder: 'Usuário para o shoutout',
                overlay: {
                    title: 'Overlay de clip',
                    homeDesc: 'Configure como o shoutout aparece no OBS com !so.',
                    openConfig: 'Configurar overlay',
                    configTitle: 'Configuração do overlay',
                    configDesc: 'Clip, estilo, animação e teste no OBS.',
                    back: 'Voltar',
                    saving: 'Salvando…',
                    desc: 'Ao usar !so, mostra um clip do canal no OBS se estiver ativado.',
                    enabled: 'Ativar overlay',
                    clipMode: 'Modo do clip',
                    volume: 'Volume',
                    maxDuration: 'Duração máxima',
                    fallback: 'Se não houver clips',
                    fallbackModes: {
                        avatar: 'Mostrar avatar',
                        none: 'Não mostrar nada'
                    },
                    sectionClip: 'Clip',
                    sectionClipDesc: 'Como o vídeo é escolhido e quanto tempo fica na tela.',
                    sectionStyle: 'Estilo',
                    sectionStyleDesc: 'O que aparece no clip e como entra/sai.',
                    sectionPresets: 'Modelo',
                    sectionMessage: 'Mensagem',
                    elements: 'Elementos',
                    toggleOn: 'Ativado',
                    toggleOff: 'Desligado',
                    showLogo: 'Logo',
                    showGame: 'Jogo',
                    showBoxArt: 'Capa',
                    showMessage: 'Mensagem',
                    visualPreset: 'Modelo visual',
                    visualPresets: {
                        minimal: 'Minimal',
                        bold: 'Bold',
                        soft: 'Soft'
                    },
                    sectionHud: 'HUD',
                    sectionFrame: 'Frame',
                    sectionFrameDesc:
                        'Onde o clip fica no OBS, se tem moldura/sombra e o tamanho na tela.',
                    sectionMotion: 'Movimento',
                    sectionPositions: 'Posições',
                    sectionPositionsDesc:
                        'Arraste logo, nome, mensagem e capa separadamente. Encaixe suave só bem perto das bordas ou do centro.',
                    logoPosition: 'Logo / avatar',
                    namePosition: 'Nome e jogo',
                    messagePosition: 'Mensagem',
                    boxArtPosition: 'Capa do jogo',
                    boxArtSize: 'Tamanho da capa',
                    alignAllPositions: 'Alinhar logo + nome + mensagem',
                    resetPositions: 'Redefinir posições',
                    avatarSize: 'Tamanho do avatar',
                    avatarSizes: { sm: 'S', md: 'M', lg: 'L' },
                    avatarShape: 'Forma do avatar',
                    avatarShapes: {
                        circle: 'Círculo',
                        rounded: 'Arredondado',
                        square: 'Quadrado'
                    },
                    fontSize: 'Texto',
                    fontSizes: { sm: 'S', md: 'M', lg: 'L' },
                    hudOpacity: 'Opacidade do HUD',
                    frameAlign: 'Posição na tela',
                    frameAligns: {
                        center: 'Centro',
                        tl: '↖',
                        tr: '↗',
                        bl: '↙',
                        br: '↘'
                    },
                    frameStyle: 'Estilo do frame',
                    frameStyles: { card: 'Card', bleed: 'Full-bleed' },
                    cornerRadius: 'Bordas',
                    cornerRadii: { none: 'Nenhuma', sm: 'S', md: 'M', lg: 'L' },
                    shadow: 'Sombra da moldura',
                    shadowOn: 'Sombra ligada',
                    shadowOff: 'Sem sombra',
                    shadowHint:
                        'Só afeta a moldura do clip (Card): dá profundidade atrás. No Full-bleed não aplica.',
                    animSpeed: 'Velocidade',
                    animSpeeds: { slow: 'Lenta', normal: 'Normal', fast: 'Rápida' },
                    showProgress: 'Barra de progresso',
                    progressOn: 'Barra visível',
                    progressOff: 'Sem barra',
                    progressHint:
                        'Linha inferior que avança enquanto o shoutout fica na tela.',
                    message: 'Mensagem',
                    messageVars: 'Variáveis:',
                    messageTemplates: {
                        follow: 'Seguir',
                        game: 'Jogo',
                        raid: 'Raid',
                        hype: 'Hype',
                        custom: 'Custom'
                    },
                    hudPosition: 'Posição do HUD',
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
                    sectionColors: 'Cores',
                    sectionColorsDesc:
                        'Destaque, textos e fundos separados. Auto usa os padrões.',
                    accent: 'Destaque (borda / barra)',
                    nameColor: 'Texto do nome',
                    gameColor: 'Texto do jogo',
                    messageTextColor: 'Texto da mensagem',
                    chipColor: 'Fundo do nome',
                    messageBgColor: 'Fundo da mensagem',
                    accentAuto: 'Auto',
                    enterAnim: 'Entrada',
                    exitAnim: 'Saída',
                    exitDelay: 'Pausa antes de sair',
                    exitDelayHint: 'Segundos extras de hold antes da animação de saída.',
                    anims: {
                        fade: 'Fade',
                        slide: 'Slide',
                        zoom: 'Zoom',
                        pop: 'Pop'
                    },
                    previewTitle: 'Pré-visualização',
                    previewHint: 'Simula clip, HUD e animações. No OBS o tamanho pode variar.',
                    previewReplay: 'Repetir animação',
                    previewPause: 'Pausar',
                    previewPlay: 'Retomar',
                    previewClipSample: 'Exemplo de clip',
                    previewModeClip: 'Clip',
                    previewModeFallback: 'Sem clips',
                    previewFallbackAvatar: 'Fallback: avatar em tela cheia',
                    previewFallbackNone: 'Sem clips → não mostra nada',
                    hint: 'Copie a URL do overlay no OBS. O clip só aparece com o overlay ativado e um !so.',
                    modes: {
                        most_viewed: 'Mais visto',
                        latest: 'Mais recente',
                        random: 'Aleatório'
                    },
                    testTitle: 'Testar no OBS',
                    testHint:
                        'Com a Browser Source aberta, teste o clip aqui. Não é o teste de comando: este botão só envia o overlay ao OBS.',
                    testUserPlaceholder: 'ex. pokimane',
                    testChannelHint:
                        'Digite um canal real da Twitch (login). Não use o texto de exemplo do campo.',
                    testBtn: 'Testar overlay',
                    testing: 'Testando…',
                    testOk: 'Clip enviado ao overlay. Veja o OBS.',
                    testError: 'Não foi possível testar o overlay',
                    testDisabled: 'Ative o overlay antes de testar',
                    testMissingUser: 'Digite um canal real da Twitch'
                }
            },
        },
        apiTest: {
            btnTest: 'Testar',
            btnTesting: 'Testando...',
            httpError: (status: number): string => `Erro HTTP ${status}.`,
            docsErrors: 'Ver ajuda de erros',
            docsLimits: 'Ver limites de cota',
        },
    }
};
