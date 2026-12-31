/** Fragmento i18n: overlay (pt). */
export const overlay = {
overlay: {
        button: {
            title: 'Abrir guia do overlay',
            aria: 'Abrir guia do overlay',
            label: 'Overlay'
        },
        badge: {
            connected: 'Conectado',
            noSignal: 'Sem sinal',
            connecting: 'Conectando…',
            unauthorized: 'Link inválido'
        },
        shell: {
            content: 'Conteúdo',
            appearance: 'Aparência',
            test: 'Teste',
            saved: 'Salvo'
        },
        setupModal: {
            titlePrefix: 'Overlay ·',
            description: 'Cole esta URL como Browser Source no OBS ou Streamlabs.',
            sizeCaption: 'Medidas',
            warning: 'A URL contém seu token secreto.',
            warningBold: 'Não a compartilhe.',
            generating: 'Gerando link…',
            copying: 'Copiando…',
            copied: 'Copiado!',
            copySrc: 'Copiar URL',
            generateError: 'Não foi possível gerar a URL do overlay',
            copySuccess: 'URL do overlay copiada',
            copyError: 'Não foi possível copiar a URL'
        },
        guide: {
            obsTitle: 'Passos no OBS',
            obsSteps: {
                sourceTitle: 'Nova fonte',
                sourceDetail: 'Fontes → Fonte de Navegador.',
                urlTitle: 'Colar URL',
                urlDetail: 'Copie com o botão abaixo e cole na fonte.',
                sizeTitle: 'Largura e altura',
                sizeDetail: (size: string): string =>
                    `Exatamente ${size}, fundo transparente.`,
                refreshTitle: 'Ao ativar cena',
                refreshDetail:
                    'Marque “Atualizar navegador quando a cena ficar ativa”.'
            },
            obsNote:
                'Cor e tamanho se escolhem em Aparência no painel. O overlay só exibe; controle pelo painel.',
            slTitle: 'Passos no Streamlabs',
            slSteps: {
                sourceTitle: 'Nova fonte',
                sourceDetail: 'Fontes → Widget Personalizado ou Fonte de Navegador.',
                urlTitle: 'Colar URL',
                urlDetail: 'Copie com o botão abaixo e cole na fonte.',
                sizeTitle: 'Largura e altura',
                sizeDetail: (size: string): string =>
                    `Exatamente ${size}, sem cor de fundo.`,
                refreshTitle: 'Ao mostrar cena',
                refreshDetail: 'Ative a atualização automática se seu plano permitir.'
            },
            slNote:
                'Cor e tamanho se escolhem em Aparência no painel. Se ficar preto, confira medidas e fundo transparente.',
            tools: {
                trends: 'Tendências',
                roulette: 'Roleta',
                questions: 'Perguntas',
                'bits-roulette': 'Bits',
                shoutout: 'Shoutout',
                'follow-alert': 'Follows',
                'subscribe-alert': 'Subs',
                'raid-alert': 'Raids',
                timers: 'Extensível'
            },
            sizes: {
                trends: (w: number, h: number): string =>
                    `${w} × ${h} px (top 10; largura total se preferir)`,
                roulette: (w: number, h: number): string => `${w} × ${h} px`,
                questions: (w: number, h: number): string =>
                    `${w} × ${h} px (pergunta atual; largura total se preferir)`,
                'bits-roulette': (w: number, h: number): string => `${w} × ${h} px`,
                shoutout: (w: number, h: number): string => `${w} × ${h} px`,
                'follow-alert': (w: number, h: number): string => `${w} × ${h} px`,
                'subscribe-alert': (w: number, h: number): string => `${w} × ${h} px`,
                'raid-alert': (w: number, h: number): string => `${w} × ${h} px`,
                timers: (w: number, h: number): string => `${w} × ${h} px`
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
            shoutoutErrorTitle: 'Overlay de Shoutout',
            subscribeAlertErrorTitle: 'Overlay de assinaturas',
            raidAlertErrorTitle: 'Overlay de raids',
            followAlertErrorTitle: 'Overlay de Follows',
            timersErrorTitle: 'Overlay de Extensível'
        }
    }
};
