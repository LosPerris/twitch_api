/** Fragmento i18n: overlay (pt). */
export const overlay = {
overlay: {
        button: {
            title: 'Abrir guia do overlay',
            aria: 'Configurar overlay',
            label: 'Overlay'
        },
        badge: {
            connected: 'Conectado',
            noSignal: 'Sem sinal',
            connecting: 'Conectando…',
            unauthorized: 'Link inválido'
        },
        setupModal: {
            titlePrefix: 'Overlay —',
            description:
                'Copie a URL da fonte e siga o guia do OBS ou Streamlabs. Cor e tamanho são definidos no painel da ferramenta.',
            warning: 'A URL contém seu token secreto.',
            warningBold: 'Não a compartilhe publicamente.',
            generating: 'Gerando link…',
            copying: 'Copiando…',
            copied: 'Copiado para a Área de Transferência!',
            copySrc: 'Copiar URL da Fonte',
            generateError: 'Não foi possível gerar a URL do overlay',
            copySuccess: 'URL do overlay copiada',
            copyError: 'Não foi possível copiar a URL'
        },
        guide: {
            obsTitle: 'Configuração no OBS',
            obsSteps: {
                sourceTitle: 'Nova fonte',
                sourceDetail: 'Fontes → Fonte de Navegador.',
                urlTitle: 'Colar URL',
                urlDetail:
                    'Copie a URL do botão abaixo e cole no OBS (inclui cor e tamanho do painel).',
                sizeTitle: 'Largura e altura',
                sizeDetail: (size: string): string =>
                    `Defina exatamente ${size}, fundo transparente. Se mudar o tamanho no painel, use estas medidas.`,
                refreshTitle: 'Ao ativar cena',
                refreshDetail:
                    'Marque "Atualizar navegador quando a cena ficar ativa". Se ficar em branco ao voltar, tente "Desligar fonte quando não estiver visível".'
            },
            obsNote:
                'Cor e tamanho se escolhem em Configurar overlay no painel. O overlay só exibe; para iniciar, girar ou resetar, use o painel.',
            slTitle: 'Configuração no Streamlabs',
            slSteps: {
                sourceTitle: 'Nova fonte',
                sourceDetail: 'Fontes → Widget Personalizado ou Fonte de Navegador.',
                urlTitle: 'Colar URL',
                urlDetail:
                    'Copie a URL do botão abaixo e cole no Streamlabs (inclui cor e tamanho do painel).',
                sizeTitle: 'Largura e altura',
                sizeDetail: (size: string): string =>
                    `Defina exatamente ${size}, sem cor de fundo. Se mudar o tamanho no painel, use estas medidas.`,
                refreshTitle: 'Ao mostrar cena',
                refreshDetail: 'Ative a atualização automática se seu plano permitir.'
            },
            slNote:
                'Cor e tamanho se escolhem em Configurar overlay no painel. Se a fonte ficar preta, verifique medidas, fundo transparente e atualização ao mostrar cena.',
            tools: {
                trends: 'Tendências',
                roulette: 'Roleta',
                questions: 'Perguntas',
                'bits-roulette': 'Bits',
                shoutout: 'Shoutout'
            },
            sizes: {
                trends: (w: number, h: number): string =>
                    `${w} × ${h} px (top 10; largura total se preferir)`,
                roulette: (w: number, h: number): string => `${w} × ${h} px`,
                questions: (w: number, h: number): string =>
                    `${w} × ${h} px (pergunta atual; largura total se preferir)`,
                'bits-roulette': (w: number, h: number): string => `${w} × ${h} px`,
                shoutout: (w: number, h: number): string => `${w} × ${h} px`
            }
        },
        appearance: {
            title: 'Aparência ao vivo',
            badge: 'Só overlay',
            desc: 'Cor e tamanho ficam na URL ao copiá-la. Volta a copiar a fonte em Overlay se mudares estes valores.',
            colorLabel: 'Cor',
            customColor: 'Cor personalizada',
            preset: 'Preset',
            scaleLabel: 'Tamanho',
            scaleSm: 'Pequeno',
            scaleMd: 'Normal',
            scaleLg: 'Grande',
            bitsRouletteTitle: 'Aparência da roleta',
            bitsRouletteHint: 'Banner ao girar, cartão do prémio, confete e som.',
            bitsMessageTitle: 'Aparência da mensagem',
            bitsMessageHint: 'Estilo do cartão do texto no OBS.',
            bitsImageTitle: 'Aparência da imagem',
            bitsImageHint: 'Tempo no ecrã, quem cheerou e efeito ao aparecer.'
        },
        questions: {
            now: 'Pergunta atual',
            waitingTitle: 'Ouvindo',
            waitingHint: 'Os viewers perguntam com !{keyword}',
            queue: '{count} na fila'
        },
        banners: {
            connecting: 'Conectando overlay…',
            waiting: 'Aguardando dados do painel…',
            unauthorized: 'Link de overlay inválido ou expirado. Gere um novo no painel.'
        },
        gate: {
            invalidLink: 'Link de overlay inválido. Gere um novo no painel.'
        },
        apps: {
            rouletteErrorTitle: 'Overlay de Roleta',
            bitsRouletteErrorTitle: 'Overlay de Roleta por bits',
            trendsErrorTitle: 'Overlay de Tendências',
            questionsErrorTitle: 'Overlay de Perguntas',
            shoutoutErrorTitle: 'Overlay de Shoutout'
        }
    }
};
