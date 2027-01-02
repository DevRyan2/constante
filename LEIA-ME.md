# Constante

Sua plataforma de cursos. Não tem login nem servidor: é só HTML, CSS e JavaScript.

- A **tela inicial** mostra todos os cursos e o **Próximo passo**: uma ação só, com um botão grande que abre o vídeo e liga o Pomodoro. Ele mostra sempre a miniatura, o título, o módulo, a duração e o peso do próximo vídeo, mesmo com o Pomodoro rodando ou pausado (aí aparece uma linha com o tempo e o botão *Continuar o foco*). Antes do primeiro vídeo assistido, no lugar dele aparece *Escolha um curso para começar*.
- Um curso **com roadmap**, como Engenharia de IA, abre em um mapa com os módulos. Um curso **sem roadmap** abre na tela de hoje e na lista de vídeos.
- Cada curso tem vídeos, pesos, barra, checklist, exercícios e cores só dele.
- O **foguinho, o Pomodoro, o nível, as estatísticas e as conquistas** valem para todos. Nas estatísticas e conquistas dá para filtrar por curso.

## Como abrir

**Jeito rápido:** dois cliques em `index.html`. Quase tudo funciona. Só não funcionam a instalação como aplicativo e o modo sem internet, as notificações podem falhar, e o YouTube costuma recusar tocar o vídeo dentro do site (erro 153). Para assistir aqui, use um dos jeitos abaixo.

**Jeito completo no seu computador:** abra o terminal dentro desta pasta e rode:

```powershell
python -m http.server 8000
```

Depois entre em `http://localhost:8000`. Para desligar, aperte `Ctrl + C` no terminal.

**Jeito definitivo:** hospede de graça no GitHub Pages (abaixo). Funciona no computador e no celular.

> **Escolha um endereço e fique nele.** O progresso fica guardado no navegador, separado por endereço. Quem estuda no arquivo aberto com dois cliques não vê o mesmo progresso no GitHub Pages. Para mudar, use *Ajustes > Cópia de segurança e dados > Exportar tudo* no antigo e *Importar arquivo* no novo.

## Veio da versão anterior?

Abra **pelo mesmo endereço de sempre**. Na primeira vez, o site guarda uma cópia dos seus dados, converte, confere os totais e avisa.

- **A porcentagem do curso de IA cai, mas nada se perdeu.** O curso ganhou 4 módulos, então os vídeos, que valiam 100%, passaram a valer 45%. Veja o progresso de cada módulo: ele mostra o que você já fez.
- A cópia do original fica em *Ajustes > Cópia de segurança e dados* e não é apagada. Se a conferência falhar, nada é gravado e o site oferece baixar seus dados.
- Feche as outras abas do site antes: uma aba aberta na versão antiga continua salvando no lugar antigo.
- Backups exportados nas versões anteriores podem ser importados aqui.

- A versão nova só acrescenta campos. Vídeos, anotações, sessões, sequência, recorde e conquistas continuam iguais, e o XP não diminui.
- **Versão 15 (Ainda não fiz):** cada curso com prática ganha `desfeitos`, vazio. Nenhum desafio, XP ou projeto muda. Antes de converter, o site guarda a cópia `antes-da-v15` e confere tudo, agora também as práticas e os projetos.
- **Versão 16 (exercício feito uma vez):** só acrescenta `xpExercicioAntigo`, a hora do último *Fiz* de exercício que já existia. Até ela, cada toque deu XP, mesmo repetido, e esse XP fica. Depois, só o primeiro de cada exercício dá XP. Nenhum registro muda; a cópia `antes-da-v16` fica guardada e o XP é conferido antes e depois.
- **Versão 17 (Cederj no Histórico):** só acrescenta linhas ao Histórico: os vídeos do Cederj já concluídos, com a data da conclusão e sem hora. Vídeo só começado não tem data guardada e não entra. A gaveta do Cederj é só lida, a cópia `antes-da-v17` fica guardada e os mesmos totais são conferidos.
- **Versão 14 (modo simples):** os ajustes ganham `config.interface` (o modo e campos de uma versão anterior, guardados). Qualquer sinal de uso põe em *Mostrar tudo*, para nada mudar na tela. Antes de converter, o site guarda a cópia `antes-da-v14` e confere XP, sequência, recorde, vídeos, tópicos, práticas e histórico.
- **Versão 6 (vídeos dentro do site):** os dados ganham só a data em que o player chegou. Antes de converter, o site guarda a cópia `antes-da-v6` e confere 27 totais. O progresso do player entra em cada vídeo quando você assiste.

## Assistir dentro do site

O nome da aula, a miniatura, o botão *Assistir* e o *Começar* abrem a página do vídeo aqui mesmo (aula sem vídeo mostra *Abrir*, que abre a janela dela). O lápis ao lado de cada aula abre a janela com anotações e resumo; peso, duração, link e importância ficam recolhidos em *Avançado*, dentro dela. A página do vídeo usa o player oficial do YouTube (pelo domínio `youtube-nocookie.com`). A página é limpa: o vídeo grande, o título, o anel do curso, *Voltar*, *Anotações*, *Modo cinema* e *Abrir no YouTube*. No celular o vídeo ocupa a largura toda.

- **Progresso de verdade:** o site guarda, por vídeo, os trechos que você viu, a última posição e se a aula foi concluída. Com o vídeo tocando, a posição é salva a cada 5 segundos, numa gravação pequena só daquele vídeo (`constante:video-agora`), e a barra *Assistido de verdade* anda a cada 30. Ao pausar, terminar, trocar de aula ou sair, tudo vai para o progresso. Se o navegador fechar de repente, a gravação pequena é juntada na próxima abertura. Ao voltar, aparece *Continuar de 12:40*.
- **Como conta:** a cada segundo o site compara onde o vídeo estava e onde está. Se ele andou no ritmo normal (até a velocidade que você escolheu), o trecho conta. Se você pulou, para a frente ou para trás, o trecho pulado não conta. Rever um trecho não conta duas vezes. Com **90% da duração vista de verdade**, a aula é marcada sozinha, igual ao botão: soma o XP, atualiza a ofensiva e libera os exercícios. Pular para o final não conclui.
- **Marcar à mão continua valendo.** O XP do vídeo sai da marca, que é uma só: assistir de novo, ou concluir pelo player uma aula que você já marcou, não soma XP outra vez.
- **Pomodoro:** com ele parado, ao dar play o site pergunta uma vez *Iniciar o Pomodoro junto?*. O vídeo não mexe no contador. O tempo de vídeo **não** vira horas de foco: só o Pomodoro conta nas estatísticas.
- **O foco sabe o que você estuda:** não há curso, módulo nem aula para escolher. O cartão mostra uma linha, como *Estudando: Engenharia de IA · Python · Aula #12*, tirada da tela aberta. Se você muda de curso ou de aula no meio do foco, o relógio continua o mesmo e cada um fica só com o tempo dele (6 minutos num, 24 no outro). Trechos de menos de 10 segundos vão para o vizinho. No Início, nos Ajustes e no Perfil, o último estudo vale por mais 5 minutos; depois, o foco fica *livre*. As contas ficam em `js/contexto.js`.
- **Anotações com tempo:** a gaveta ao lado do vídeo (embaixo, no celular) é a mesma área de anotações da janela do vídeo. A tecla `N` (ou *Neste minuto*) cria uma linha com o minuto atual, como `12:40 — `. Toda linha que começa com um minuto vira um atalho: clicar leva o vídeo até lá. Se o foco estiver dentro do vídeo (depois de clicar nele), o `N` vai para o YouTube: clique fora do vídeo ou use o botão.
- **Quando não toca:** vídeo que não pode tocar fora do YouTube (erros 101 e 150), removido (100) ou sem identificação (153) mostra uma mensagem e o botão *Abrir no YouTube*. Sem internet, aparece *Sem internet agora* e o resto do site continua funcionando.
- **O que o site não faz:** não baixa nem copia vídeos, não esconde anúncios e não mexe em bloqueador de anúncios. O modo sem internet guarda só os arquivos do site e as letras, nunca nada do YouTube. No fim do vídeo, a tela *Fim da aula* cobre as sugestões de outros vídeos que o player mostra.
- Tudo isso pode ser desligado em *Ajustes > Avançado > Vídeos dentro do site*. Desligado, *Assistir* abre o YouTube em outra aba, como antes.

## Histórico de vídeos

A página *Histórico* fica no menu principal (no celular, na barra de baixo ou em *Mais*). Ela mostra o que você assistiu, agrupado por dia (*Hoje*, *Ontem*, data), como no YouTube: miniatura grande com a duração no canto e uma barra fina do quanto você já viu, título, curso e módulo, "Assisti há 2 h" e o tempo assistido. Clicar no título ou na miniatura abre o vídeo. Vale para todos os cursos com vídeo, também o Vestibular Cederj.

- **O que entra:** vídeo aberto ("Abri há 2 h", sem minutos), assistido (com o ponto em que parou) ou marcado à mão. Playlist, canal e busca do Cederj tocam no YouTube: entram sem minutos. O Inglês é de cartões e não tem vídeo.
- **Última atividade:** o *Próximo passo* fora de um curso usa a atividade mais recente entre todos os cursos, por data e hora (`Historico.atividades`): vídeo, tópico do mapa, prática, cartão de Inglês, e tarefa, questão, cartão ou prova do Cederj. Só abrir a tela de um curso não conta. O Inglês só entra se há cartão para hoje.
- **Continuar assistindo**, no topo: os vídeos começados e não concluídos, com o botão *Retomar*.
- **Ao lado** (no topo, quando a tela é estreita): busca pelo título, filtro por curso e *Limpar histórico*.
- **X** em cada linha: tira só aquela linha. Tirar do histórico **não** desmarca a aula nem mexe no progresso ou no XP; a confirmação diz isso.
- Carrega 40 linhas por vez e mais ao rolar, para ficar rápido mesmo com muitas.
- Dentro de um curso, *Aulas > Histórico* e o atalho da tela *Hoje* abrem a mesma página, já filtrada no curso.
- Os vídeos marcados antes do Histórico existir entram com a data salva, sem hora. O mesmo vale para os do Cederj concluídos antes da versão 17 dos dados.

## Prática obrigatória e desafios práticos

A cada **5 vídeos** concluídos num curso, o próximo vídeo **novo** desse curso espera você fazer 1 exercício. A cada **12**, espera 1 desafio prático (um mini-projeto). Os números mudam por curso em *Ajustes > Este curso > Prática obrigatória* (0 desliga). Aparecem 3 opções liberadas pelo que você já estudou; o site não corrige: você confere o *Deu certo quando…* e marca *Fiz*.

- **Nunca trava:** revisões, aulas já vistas, anotações, histórico e Pomodoro. Sem exercício ou desafio liberado, também não trava.
- **Válvulas:** *Hoje foi difícil* suspende a trava no dia, e cada bloco aceita 1 *Adiar até amanhã*. Nenhuma das duas quebra a ofensiva.
- **Conta:** exercício feito vale 10 XP e desafio 40 XP, **uma vez por exercício ou desafio**. Uma prática feita também conta para a ofensiva, o dia mínimo e as metas.
- **Fiz este exercício:** grava pela chave do exercício (`f:id`, ou `m:modelo:cenário` sem a semente dos números), com a data. O botão vira *Feito em* com a data, sem festa, e ao lado aparece *Ainda não fiz*. Marcar de novo (também pelo *Fiz* da prática) fica guardado como refeito: conta como prática do dia e libera o próximo vídeo, mas não dá XP nem conta de novo. *Ainda não fiz* (com confirmação) tira o exercício das contas, mas **não tira o XP já ganho**; marcar de novo depois não dá XP a mais. Em *Exercícios > Praticar por assunto* fica a lista *Exercícios que você já fez*, com a data, e cada exercício feito do assunto mostra *Feito em*. Conquistas, missões, retrospectiva e o rank contam exercícios diferentes. Na nuvem, os exercícios feitos dos dois aparelhos juntam.
- **Desafio relâmpago:** em *Exercícios*, um desafio de 15 minutos sorteado por dia, sem obrigação.
- **Já fiz este desafio:** a frase e o link do GitHub são opcionais. O botão mostra *Feito em* com a data e a janela fecha. O desafio vai sozinho para a página *Projetos* e **nunca mais é oferecido** (nem nas 3 opções, nem no relâmpago, nem para travar um vídeo). Abrir de novo pela lista de *Exercícios* e registrar outra vez é refazer: fica guardado, sem XP a mais.
- **Desafios feitos:** na página *Projetos*, a lista com o título, o curso e a data de cada desafio concluído. *Ainda não fiz* (com confirmação) devolve o desafio para os que faltam e tira do XP, das contas e da Vitrine, sem apagar nada; o aviso tem *Desfazer*. Na nuvem, os desafios feitos dos dois aparelhos juntam, e o *Ainda não fiz* também viaja.

## Estou travado

Embaixo de cada exercício e desafio há um botão discreto, *Estou travado*. A ajuda vem em 3 degraus, um por vez: (1) uma dica de direção, com a aula que ensina o assunto; (2) uma dica mais específica; (3) a solução comentada, só depois de confirmar (*Tem certeza? Tentar mais 10 min costuma ensinar mais*). Pedir ajuda não tira XP nem ofensiva. Quem vê a solução recebe o item de volta no dia seguinte, em *Exercícios > Para refazer sozinho*, com o botão *Refiz*.

As dicas dos desafios práticos e das missões de Git estão em `cursos/ia/ajuda.js` e `cursos/git-ajuda.js`. Os outros exercícios usam a própria `dica` e `solucao`, com uma dica de direção pelo assunto (`DICAS_POR_TEMA` em `js/travado.js`). As soluções marcadas com `testada: false` não foram rodadas (precisam de biblioteca ou programa instalado) e avisam isso na tela.

## Caderno de erros

Junta o que ficou confuso e traz de volta até ficar fácil. Só você vê.

- **Entra sozinho** quando você toca em *Estou travado*, em *Hoje foi difícil* ou responde *Mais ou menos* ou *Não entendi* no mini-check. Em qualquer vídeo, exercício ou desafio há também o botão *Anotar no caderno*.
- **Notas opcionais:** *O que eu errei* e *Como eu resolvi*.
- **Revisão:** aparece no cartão de revisões de sempre, em 2, 7 e 21 dias, no máximo 3 por dia. *Já domino* avança; *Ainda erro* volta ao começo. Na terceira vez, o item vai para *Dominados*.
- **Onde fica:** menu do perfil (a bolinha), cartão de revisões, *Estou travado* e `Ctrl + K`.

## Mini-check depois do vídeo

Ao concluir uma aula, uma janela curta pergunta como foi: *Entendi tudo*, *Mais ou menos* ou *Não entendi*. Embaixo, três começos de frase viram anotação com um toque. É opcional, aparece uma vez por vídeo e não mexe em XP. Só uma resposta, *Pular* ou o X contam como resposta: fechar com Esc ou clicando fora não grava nada, e a pergunta volta em outro dia (no máximo uma vez por dia, nunca com o Pomodoro rodando, com a tela cheia ou com você digitando). Não aparece com o Pomodoro ligado, nem em vídeo que já tem anotação, e espera o vídeo parar. Para desligar: *Ajustes > Notificações e novidades*.

## Previsão de término e melhor horário

- **Previsão:** em *Hoje*, *Estatísticas* e *Meu perfil*. Usa o quanto a barra do curso andou nos últimos 14 dias de estudo (os mais recentes pesam mais) e quantos dias por semana você estuda. É uma estimativa, com uma faixa de datas.
- **Melhor horário:** em *Estatísticas*, depois de 10 dias de estudo. Soma foco, vídeo e itens concluídos em blocos de 2 horas, no horário de Brasília. O botão *Usar como horário do lembrete* só muda o plano se você confirmar.
- O dia de descanso planejado não conta como estudo nem como falta nessas contas.

## Preparar ambiente

Cada curso tem a página *Preparar ambiente* (atalho na tela *Hoje* enquanto falta algo, e em *Exercícios*): o que instalar, para que serve, tamanho do download, link oficial, como conferir que funcionou e como desinstalar. Cada item tem *Já instalei*, que vale para todos os cursos que usam o mesmo item. Não trava nada. Links, versões e os tamanhos marcados como confirmados foram conferidos nas páginas oficiais em 17/12/2026; o resto está escrito como palpite, e nada foi instalado para testar.

## Projetos

A página *Projetos* (menu da esquerda) mostra o seu título (sobe com os desafios feitos), *O que eu já sei fazer* (habilidades que acendem quando você registra um desafio ou projeto ligado a elas) e a *Vitrine*: os desafios registrados e os projetos que você colocar à mão, com nome, data, descrição e link. Projetos de fase do mapa e missões de Git que pedem repositório aparecem como sugestão para registrar.

Cada projeto da vitrine tem dois botões: *README*, que monta o texto do repositório com o que você preencher, e *Para recrutador*, uma lista de 7 itens que você marca.

## Currículo e portfólio

Abre pela página *Projetos* ou pelo `Ctrl + K`. O site não escreve nada no seu lugar: só organiza o que você digita e marca.

- **Currículo:** uma coluna, fonte comum, uma página. Sai em PDF (*Imprimir ou salvar em PDF*), Word (`.docx`), texto simples e Markdown. O quadro *Conferir* mostra o que falta.
- **Adaptar para uma vaga:** cole o texto da vaga e veja o que combina e o que falta. É uma comparação de palavras, feita no navegador. Até 5 versões além da principal.
- **Portfólio:** um arquivo `index.html` pronto para publicar no GitHub Pages do **seu** perfil. Não busca nada na internet.
- **README do perfil** e **Checklist** de GitHub, LinkedIn e currículo.

**Seus dados:** nome, telefone, e-mail e links ficam só neste navegador, no arquivo de *Exportar* e na sua cópia particular da nuvem, se você tiver conta. Nunca vão para o perfil público, o rank ou os arquivos do site. Não guarde o arquivo exportado, o currículo ou o portfólio dentro da pasta do Constante: o repositório dele é público.

## Missões, chefão e retrospectiva

- **Missões da semana:** três metas sorteadas na segunda-feira, calculadas pelo seu ritmo das últimas 4 semanas. Aparecem em *Hoje*. Dá para trocar uma por semana. O dia de descanso nunca conta como falta.
- **Chefão do módulo:** um desafio opcional que abre quando você conclui o módulo. Aparece em *Hoje*, em *Aulas* e no mapa. Para mudar ou criar um, edite `cursos/chefoes.js`.
- **Retrospectiva do mês:** menu do perfil ou `Ctrl + K`. A imagem para salvar não mostra horas nem anotações.

## Desenhos das conquistas

Cada conquista tem um desenho em SVG (sem imagens de fora), com a moldura do nível: bronze, prata (com anel), roxo (com gemas) e dourado (com coroa e faíscas). A biblioteca fica em `js/desenhos.js`, com 40 desenhos. Para uma conquista nova escolher o seu, escreva uma linha em `DESENHO_DA_CONQUISTA`, por exemplo `'minha-conquista': 'foguete',`. O "Primeiro Vídeo" de cada curso usa o campo `desenho` do arquivo do curso.

## Fogo e personalização do perfil

O **fogo** muda de forma e de cor com a sequência: brasa (0), chama pequena (1), intensa (7), azul (30), roxa (100), verde-água (200) e dourada (365). Se a sequência cai, o estágio cai junto, mas o selinho *Maior fogo* do perfil fica. As regras da sequência são as mesmas de sempre.

Tudo se escolhe em **Editar perfil > Personalizar perfil** (ou no botão de mesmo nome em *Meu perfil*). A tela tem as abas Nome, Moldura, Tags, Insígnias e Título, um filtro por raridade (e, na aba Moldura, por tipo de desenho), a **prévia ao vivo** (o alto do perfil, a linha do rank e a bolinha do topo, desenhados pelas mesmas funções das telas de verdade) e *Restaurar padrão*. Itens bloqueados aparecem com a dica de como ganhar e podem ser vistos só na prévia. O que você ganhou nunca sai. Nada disso dá XP.

- **Estilo das letras:** 20 estilos de letra para o apelido (gótico, cursiva, em círculos, largo…), todos livres. São letras Unicode: o apelido guardado, o do link e o que os leitores de tela leem continua o normal; só o desenho muda. O site confere, num canvas, se o aparelho tem essas letras; se não tiver, mostra o apelido normal. O catálogo fica em `dados/estilos-letra.json` e é lido por `js/perfil-nome.js`.
- **Nome:** 32 cores. As cores sólidas são livres. Os degradês são Raros; os efeitos (brilho, neon, arco-íris) se ganham.
- **Molduras (decorações de avatar):** 61, de Comum a Lendária, em 26 famílias de desenho (gato, coelho, raposa, auréola, asas, coroa, fogo, gelo, planeta…). Cada uma é família + paleta de 4 cores. Os desenhos são SVG originais em `decoracoes/<família>.svg`, feitos por `ferramentas/decoracoes.py`, baixados só quando usados e limpos antes de entrar na página (`js/decoracoes.js`). Ficam por fora da foto, sem cobrir o rosto. Quanto mais rara, mais detalhe e mais movimento. Pequenas (topo, listas) usam uma versão simples ou só um anel.
- **Presentes exclusivos:** alguns enfeites (ids `exclusivo-…`, em `js/exclusivos.js`) só aparecem para quem o dono do site concedeu, pelo SQL Editor (`nuvem/migracao-exclusivos.sql` e o modelo `nuvem/conceder-exclusivo.sql`). Ser dono não dá nenhum. São só enfeite: não mudam XP, nível, sequência, conquistas, missões, rank nem as contas da coleção, e não vão no backup.
- **Tags:** até 2 ao lado do nome. 28 gerais e uma por curso, ganha com 10% do curso.
- **Insígnias:** cada curso tem 5, pelo progresso: Bronze (10%), Prata (25%), Ouro (50%), Platina (75%) e Diamante (100%). Dá para destacar até 3 ao lado do nome; todas aparecem em *Meu perfil* e em *Conquistas*. Um curso novo ganha a sua tag e as suas insígnias sozinho.
- **Títulos:** 48 frases curtas embaixo do nome.
- **Movimento:** só se mexe o que está grande (perfil aberto e prévia), no máximo 4 coisas ao mesmo tempo. Para fora da tela, com a aba escondida, no modo economia e com *Reduzir movimento*. Nas listas e no rank, tudo fica parado.
- **Segurança:** o apelido entra sempre como texto, nunca como HTML. Da nuvem só vêm nomes do catálogo; um nome desconhecido é ignorado.
- **Nuvem:** a moldura e o título vão com `nuvem/migracao-visual.sql`. O estilo e a cor do nome, as tags e as insígnias destacadas vão com `nuvem/migracao-visual-2.sql` (coluna `nome_estilo`; a versão antiga, com `nome_fonte`, é trocada sozinha ao rodar a nova). Sem esse SQL, tudo funciona, mas só neste aparelho. Quem decide se a pessoa ganhou um item é o navegador dela: é enfeite, na base da confiança. Os exclusivos são a exceção: o banco confere a concessão e tira o que não foi dado.

Onde mexer:
- **Molduras e títulos:** uma linha em `js/visual-catalogo.js` (o arquivo explica cada campo). Desenho novo: uma família em `ferramentas/decoracoes.py`, depois `python3 ferramentas/decoracoes.py`. A folha de contato (`notas-privadas/folha-de-contato.html`, só local) mostra todas em 32, 64 e 128 px.
- **Cores do nome:** `js/perfil-nome.js`. **Estilos de letra:** `dados/estilos-letra.json`.
- **Exclusivos:** `js/exclusivos.js` (o id sempre começa com `exclusivo-`).
- **Tags, ícones, símbolos dos cursos e insígnias:** `js/perfil-selos.js`.
- **Nunca mude um `id` já publicado:** ele está salvo nos dados das pessoas e na nuvem.
- Ao acrescentar itens, suba `VERSAO_CATALOGO_VISUAL` (em `js/visual.js`): quem já merecia ganha os itens em silêncio, com um aviso só.
- Os estágios do fogo ficam em `ESTAGIOS`, no `js/fogo.js`.

## Tela de pausa

Quando o foco acaba, a pausa começa sozinha e o site escurece de leve, com o tempo dela grande no meio da tela (*Hora de pausar*, curta ou longa). Se um vídeo estava tocando, ele para e volta de onde estava quando a pausa acabar ou for pulada.

- **Sair a qualquer momento:** `Esc`, o X, *Pular pausa*, clicar fora do cartão, deslizar o cartão para baixo ou o botão voltar do celular. Fechar não cancela a pausa: o tempo continua num indicador pequeno no canto (*Pausa 03:12*), que reabre a tela. Na página do vídeo, quem faz esse papel é o Pomodoro do topo.
- **Quando a pausa acaba:** toca o aviso, a tela fecha sozinha e aparece *Pausa acabou. Bora voltar?*, com o botão *Começar o foco*. O foco não começa sozinho e o vídeo não volta sozinho: os dois só voltam quando você toca no botão, porque você pode não estar no computador.
- **Com o vídeo em tela cheia:** a tela da pausa e o convite aparecem por cima, e o botão funciona sem sair dela (também com `P` ou `Enter`). Clicar no vídeo, ou outra tecla, guarda o convite, que volta ao sair da tela cheia. O clique na notificação do sistema também começa o foco nesse caso; fora da tela cheia, ele só traz o site para a frente.
- **Frases da pausa:** cada pausa mostra uma frase sorteada (sem repetir as últimas 5), com listas próprias para pausa curta e longa. Para acrescentar frases, abra `js/frases-pausa.js` e escreva uma linha nova entre aspas, com vírgula no fim, na lista `curta` ou `longa`.
- O tempo usa a hora real: com a aba escondida ou a tela do celular apagada, ao voltar o tempo está certo, ou a tela já fechou. A pausa não soma horas de foco.
- Para desligar: *Ajustes > Pomodoro > Escurecer a tela na pausa*. Desligada, tudo volta a ser como antes.

## Para não desistir

- **Hoje foi difícil:** o dia fica pequeno. 10 minutos de foco ou 1 vídeo já fecham. Também dá para descansar. Se o dia já estiver fechado, o botão só lembra que está tudo certo.
- **Só 5 minutos:** uma sessão curta. No fim, o site pergunta se você quer continuar. Continuando, as duas partes valem um Pomodoro completo.
- **Voltou depois de 3 dias ou mais?** 10 minutos fecham o dia. Também dão +50 XP, no máximo 1 vez a cada 7 dias.
- **Descanso:** 1 dia por semana sem estudar, guardando a sequência. Se você estudar nesse dia, o descanso continua livre.
- **Congeladores:** 2 por mês, mais 1 a cada 7 dias seguidos, guardando até 2 ganhos. São usados sozinhos, e só quando dá para cobrir todos os dias que faltaram.
- **Consistência:** "estudei X dos últimos 30 dias". Ela não volta a zero quando a sequência recomeça.
- **Diário:** junta as vitórias do dia, a semana, a carta, o seu porquê, o plano e o dia de descanso.
- **Você assistiu mesmo?** Aparece quando você marca um vídeo antes de metade da duração. É só uma pergunta: confirmando, ele vale igual.

### Memória e semana

- **O que ficou na memória?** Depois de marcar um vídeo, o site pede uma ou duas frases. É opcional: o vídeo já está marcado, e o botão *Pular* não muda nada.
- **Revisões:** entram os vídeos com resumo escrito e os que você colocar pelo botão *Colocar na revisão*, na janela de qualquer vídeo já assistido. Eles voltam em 1, 3, 7 e 21 dias, no máximo 5 por dia. O que passar disso espera, sem aparecer como atraso. Sem resumo, a revisão pede uma linha do que você lembra, e ela fica guardada como o resumo. Em um dia difícil, 1 revisão já fecha o dia.
- **Vitórias de hoje:** aparecem sozinhas. A linha *O que eu aprendi hoje?* é opcional.
- **Meta da semana:** 4 dias de estudo, e dá para mudar. No domingo ou na segunda, o site convida a olhar a semana.
- **Marcos:** um aviso curto em 25%, 50% e 75% de cada módulo e ao completar uma seção.
- **Carta para o futuro:** fica fechada até o dia que você escolher.

Cada item pode ser desligado em *Ajustes*, nos cartões *Ajuda para continuar* e *Memória e diário*.

### Lembrete no celular

O site só avisa enquanto está aberto, no máximo 1 vez por dia. Para ser avisado sempre, use a sua agenda:

1. No *Diário*, monte o plano, clique em *Lembrete no celular* e baixe `constante-plano.ics`.
2. **No computador**, abra https://calendar.google.com com a mesma conta do celular.
3. Engrenagem > *Configurações* > *Importar e exportar*.
4. *Selecione um arquivo do computador*, escolha o arquivo e clique em *Importar*.
5. No celular, abra o evento no Google Agenda e confira se ele tem notificação.

Se mudar o horário, apague o evento antigo antes de importar o novo.

## Fechar janelas clicando fora

Toda janela, folha e painel fecha com um clique no fundo escuro **só quando o clique começa e termina no fundo**. Apertar dentro da janela e soltar fora (por exemplo, ao selecionar um texto para copiar), arrastar no fundo ou clicar com um texto selecionado não fecha nada. Esc, o X e os botões continuam iguais. O código é um só, `fecharAoClicarFora` em `js/util.js`. As janelas que aparecem sozinhas (boas-vindas, *Como foi essa aula?*, enfeites liberados, novidades) só guardam uma decisão quando você escolhe um botão.

## Atalhos

| Tecla | O que faz |
|---|---|
| `Ctrl + K` | Ir para qualquer curso, página ou aula, também do Cederj. Procura enquanto você digita, sem ligar para acento, plural ou um erro de digitação |
| `P` / `S` | Iniciar ou pausar o Pomodoro / pular a fase |
| `M` | Marcar a próxima aula (o aviso tem *Desfazer*) |
| `1` a `9` | Trocar de página (na ordem do menu) |
| `N` | Outro exercício. Na página do vídeo: anotar o minuto atual |
| `T` / `H` | Trocar o tema / tela inicial |
| `?` | Ver esta lista no site |

## Efeitos visuais

Fundo animado, fagulhas e inclinação dos cartões aparecem só em tela grande com mouse. Se o Windows estiver com as animações desligadas, o site começa parado e pergunta se você quer ligar. Para mudar depois: *Ajustes > Aparência e efeitos > Efeitos visuais*. Se o computador ficar lento, desligue ali.

## Modo dono

O site não tem servidor: tudo que uma pessoa muda fica só no navegador dela. Quem muda o site para todos é você, editando os arquivos e enviando ao GitHub.

Por isso, o que é configuração do conteúdo fica escondido de quem não é o dono: peso, duração e link de cada aula (o lápis, em *Avançado*), *Editar pesos*, *Todos os tópicos do mapa*, *Zerar ajuste de dificuldade*, os detalhes técnicos de *Sobre este site* (com *Verificar atualização*) e os avisos de erro nos arquivos dos cursos. O estudo continua igual para todos: marcar aula, anotações, resumo, memória.

- **Com a nuvem configurada**, o dono é quem está na tabela `donos` do banco (veja `nuvem/PASSO-A-PASSO.md`, passo 7), e o interruptor abaixo deixa de valer.
- **Ligar ou desligar (só sem nuvem):** abra o endereço do site com `#/dono` no fim (por exemplo `https://devryan2.github.io/constante/#/dono`) e toque no botão, ou toque 7 vezes seguidas no nome *Constante* do menu. Fica guardado só neste navegador.
- **Honestidade:** isso só esconde menus. Não é senha nem segurança de verdade, e não dá poder sobre os dados de ninguém.
- **Exportar alterações dos cursos** (*Ajustes > Dono*): baixa um resumo (`alteracoes-dos-cursos-DATA.md`) com o que você mudou pela tela (pesos, duração e link) e a *linha nova* de cada vídeo, pronta para colar no arquivo do curso. Depois rode `python ferramentas/subir-versao.py` e envie ao GitHub: aí vale para todos.

## Nuvem, conta, perfil e rank (opcional)

Sem configurar nada, o site é igual a antes: tudo no navegador, funcionando sem internet. Para ligar contas grátis (backup na nuvem, perfil, Comunidade e rank da semana), siga `nuvem/PASSO-A-PASSO.md`: criar o projeto no Supabase (plano grátis), rodar `nuvem/esquema.sql` e depois `nuvem/migracao-perfil.sql`, e colocar a URL e a chave **pública** em `js/nuvem-config.js`. **Nunca** coloque a chave `service_role` / `secret` no site. Depois, teste com um amigo usando `nuvem/TESTE-COM-DUAS-CONTAS.md`.

**O envio é automático.** Quando algo muda, o site espera alguns segundos, junta as mudanças e grava de uma vez: no máximo 1 gravação a cada 10 segundos (20 ou 30, se o progresso for muito grande). Parado, não envia nada. Ele também envia ao esconder a aba, ao voltar a internet e ao abrir o site. O menu da bolinha e *Ajustes > Conta* mostram o estado (*Salvo na nuvem às 17:40*) ou o motivo real da falha, com *Detalhes* e *Tentar agora*.

**Dois aparelhos:** se um lado está à frente em tudo, ele vence sozinho, e o que foi trocado fica guardado numa cópia. Se cada lado tem algo a mais, o site pergunta *Qual manter?*. Aparelho novo baixa da nuvem sem perguntar. A nuvem guarda as 3 últimas versões: *Ajustes > Conta > Voltar para a versão anterior da nuvem*.

**Sem a migração rodada**, o site percebe e usa o jeito antigo: nada quebra.

**Edições do dono valem para todos:** com a nuvem ligada e você logado como dono (tabela `donos`), o que você muda pelo lápis (duração, link, importância e peso) e em *Editar pesos* vai para a tabela `configuracao_curso` e vale para todo mundo. **Os arquivos dos cursos continuam sendo a base**: a nuvem só ajusta por cima, com validação (valor inválido é ignorado; os pesos de cada curso continuam somando 100%) e cache no navegador para funcionar sem internet. Se a nuvem falhar, o site usa o cache; sem cache, os arquivos. O XP de cada vídeo continua usando a importância do arquivo, para uma edição nunca mudar o XP de ninguém. Para deixar uma mudança fixa de vez, passe-a para o arquivo do curso (o *Exportar alterações dos cursos* ajuda).

## Menus e perfil

Como o site aparece no modo *Mostrar tudo* (o de sempre, igual à v116):

- **Computador:** o menu lateral tem só *Início*, *Histórico*, *Estatísticas*, *Conquistas* e *Projetos*, mais as páginas do curso aberto.
- **Celular:** a barra de baixo tem 5 itens: *Hoje*, *Aulas*, *Exercícios*, *Mapa* e *Mais*, que abre o resto.
- **Bolinha do canto:** abre o menu do perfil, com *Meu perfil*, *Editar perfil*, *Diário*, *Caderno de erros*, *Retrospectiva do mês*, *Novidades*, *O que ele faz*, *Ajustes*, *Conta e nuvem*, *Cópia de segurança* e *Sair*. O pontinho avisa que há novidade.
- **Ajustes:** em seções, uma aberta por vez. `#/ajustes/pomodoro` (ou `aparencia`, `avisos`, `copia`, `conta`, `avancado`) abre direto na seção.

**Modo simples** (`js/descoberta.js`): uma chave em *Ajustes > Aparência* (*Modo simples*). Ela só muda o que aparece, na hora, e nunca os dados, o XP, a sequência ou o rank. Quem já usava o site fica em *Mostrar tudo*. Só uma instalação nova, sem nenhum dado, começa no simples, e a nuvem ou um arquivo com *Mostrar tudo* nunca voltam para o simples.
- **Computador:** o menu lateral tem *Início*, *Aulas* (o curso em andamento), *Cartões* e *Ajustes*, a lista de cursos e *Ver todas as funções*.
- **Celular:** a barra de baixo tem *Início*, *Aulas*, *Cartões* e *Mais*. *Mais* abre o resto, *Ir para…* e *Ver todas as funções*.
- **Bolinha do canto:** *Meu perfil*, *Editar perfil*, *Novidades*, *O que ele faz*, *Ajustes*, *Conta e nuvem*, *Cópia de segurança* e *Sair*.
- **Tela inicial e Hoje do curso:** em cima, um botão para começar (a próxima aula ou *Estudar cartões*) e o foguinho; embaixo, 4 cartões à vista e o resto em *Ver mais*. Sem Dica do dia e sem convites para escrever.
- **Sem interrupção:** as novidades não abrem sozinhas (só o pontinho na bolinha), as boas-vindas não abrem, a janela de resumo da aula não abre sozinha e conquistas novas avisam sem festa.
- **Nada é bloqueado:** o Ctrl+K busca em tudo, *Mais* e *Ver todas as funções* levam ao resto, e todo endereço (`#/caderno`, `#/ia/estatisticas`...) abre. A tela *Rotina* (`#/rotina`: plano se-então, dia de descanso e melhor horário em abas) fica no Ctrl+K do simples; no *Mostrar tudo*, como na v116, essas três coisas ficam em *Ajustes > Avançado* e em *Estatísticas*.
- O menu do simples sai da lista `FUNCOES` (`js/funcoes.js`). No *Mostrar tudo*, os menus, as telas e os Ajustes usam o código da v116, para ficarem idênticos.

**Foto:** JPEG, PNG ou WebP. O site corta em quadrado, reduz para 128x128 e guarda só no navegador (`constante:perfil`), fora do arquivo de backup. Nunca aceita SVG. Ela só vai para a nuvem se você tiver conta **e** ligar *Perfil público*.

**Perfil público:** `#/u/APELIDO` mostra a ficha de quem ligou *Perfil público*, sem exigir login. Mostra apelido, foto, nível, curso, sequência, XP e, se a pessoa quiser, conquistas e projetos. Nunca e-mail, anotações, diário, histórico nem horas. Perfil privado, escondido ou que não existe dá a mesma mensagem.

## Boas-vindas

As boas-vindas de 3 passos (escolher o curso, assistir ao primeiro vídeo, usar o Pomodoro, com *Pular*) continuam no código da v116, mas só abrem no *Mostrar tudo* para quem ainda não tem dados. Como toda instalação nova começa no modo simples, na prática o site abre direto, sem janela. Esc ou clicar fora fecham só por hoje: elas voltam numa abertura do site em outro dia. *Pular*, o X e *Começar* encerram de vez.

## Hospedar no GitHub Pages

1. Crie uma conta em https://github.com, se ainda não tiver.
2. Clique em **New repository**, dê um nome (por exemplo `constante`) e deixe como **Public**. No plano grátis, o Pages exige repositório público.
3. Na página do repositório, clique em **uploading an existing file**.
4. Arraste **o que está dentro** desta pasta (o `index.html` precisa ficar na raiz) e clique em **Commit changes**.
5. Vá em **Settings > Pages**. Em *Branch*, escolha `main` e `/ (root)`. Clique em **Save**.
6. Espere alguns minutos. O endereço aparece ali: `https://SEU-USUARIO.github.io/constante/`.

O código fica público, mas seu progresso não: ele nunca sai do seu navegador.

## Instalar como aplicativo

Com o site aberto pelo GitHub Pages:

- **Computador (Chrome ou Edge):** clique no ícone de instalar, na barra de endereço.
- **Android:** menu do Chrome > *Instalar aplicativo* ou *Adicionar à tela inicial*.
- **iPhone:** no Safari, *Compartilhar > Adicionar à Tela de Início*. As notificações só funcionam com ele instalado.

Depois ligue as notificações em *Ajustes > Pomodoro*.

## Como a porcentagem é calculada

| Módulo de Engenharia de IA | Vale | O que conta |
|---|---|---|
| Python | 24,1% | 141 vídeos |
| Banco de dados | 10% | 10 vídeos |
| Matemática para ML | 7% | tópicos do mapa |
| Orientação a objetos | 10,9% | 42 vídeos |
| Dados com Pandas | 8% | tópicos do mapa |
| LLMs, RAG e Agentes | 35% | tópicos do mapa |
| Machine Learning | 5% | tópicos do mapa |

- Python e Orientação a objetos eram um módulo só, de 35%. O peso foi dividido pela importância dos vídeos de cada um: cada aula continua valendo o mesmo.
- **LangChain, AWS, multimodal e fine-tuning** são extras e não contam em nenhuma barra.
- **Vídeos dos itens do mapa** (os que têm `item` na linha, em `curso.js`) ajudam a estudar, mas não contam na porcentagem: quem conta é o item, quando você marca. Se um módulo ganhar vídeos sem `item`, eles passam a contar no lugar dos tópicos.
- Para mudar qualquer peso: *Ajustes > Avançado > Editar pesos*. O botão *Ajustar as somas* faz tudo voltar a somar 100%.
- **Progresso no Roadmap** é outra barra: mede só os tópicos que você marca.

**Nível e XP** somam todos os cursos: 2 XP por minuto de foco, 5, 10 ou 20 por vídeo conforme a importância, 10 por tópico, 20 por dia fechado e 50 por voltar depois de uma parada (no máximo 1 vez a cada 7 dias). Cada revisão dá 3 XP, contando no máximo 5 por dia (revisões feitas antes de 16/12/2026 continuam sem XP). Dá para desligar em *Ajustes > Avançado > Memória e diário*. Resumos não dão XP, e o tempo de vídeo também não vira minutos de foco. O que você marcou antes desta versão mantém o valor antigo. Vencer um item do Caderno de erros dá 5 XP, até 3 por dia e uma vez por item; esse XP não entra no rank da semana.

## Subir a versão do site

Depois de mudar qualquer arquivo do site, rode `python ferramentas/subir-versao.py` dentro desta pasta (não precisa instalar nada).
Ela sobe o `?v=` do `index.html`, troca o cache do `sw.js` e grava a versão, a data e a hora em `js/versao.js`, tudo de uma vez.
A versão aparece em *Ajustes > Avançado > Sobre este site*, com o botão *Verificar atualização*.

São dois números:

- **Versão** (`2.0`, `2.1`... `2.9`, `2.10`): a que a pessoa vê. Cada atualização soma 1 no segundo número. `python ferramentas/subir-versao.py --grande` é só para uma mudança grande: vai de `2.7` para `3.0`.
- **Build** (`148`, `149`...): o contador interno. Só cresce, também com `--grande`. É ele que fica no `?v=`, no cache (`constante-v148`) e em `versao:` nas novidades, e que diz se há versão nova.

`--ver` mostra os dois sem mudar nada. A versão dos **dados** salvos (`Migracao.ATUAL`) é outra coisa e não muda aqui.

**Novidades (por dia):** as novidades ficam em `js/novidades.js`, agrupadas por **dia** (fuso de Brasília). Para contar o que mudou numa atualização:

1. No bloco do dia de hoje (`dia: 'AAAA-MM-DD'`), escreva uma linha por novidade, **sem** `versao`:
   `{ titulo: 'Histórico novo', texto: 'Uma frase simples e curta.', ir: '#/historico' },`
   - `titulo` com até uns 30 letras; `texto` com UMA frase de até uns 60 letras; `destaque: 1`, `2` ou `3` marca as 3 que a janela mostra (as outras ficam na página); `ir` é a tela do botão *Experimentar* (`{curso}` vira o último curso aberto; em vez de `ir`, dá para usar `acao: 'paleta'`, `'tema'`, `'perfil'` ou `'editarPerfil'`). `soComNuvem: true` mostra só com a nuvem configurada.
2. Rode `python ferramentas/subir-versao.py`. Ela cria o dia de hoje se faltar, carimba `versao` nas novidades novas (várias atualizações no mesmo dia ficam juntas no mesmo dia) e avisa quando não há texto para hoje.

A janela aparece **toda vez que a página é carregada no dia da novidade**, com no máximo 3 novidades, *e mais N novidades* e uma linha com o que saiu nos últimos dias. *Fechar* (ou Esc, X, clicar fora) fecha só agora; Esc e clicar fora nem marcam como vistas (o pontinho continua); *Não mostrar mais hoje* vale até a meia-noite de Brasília, mas uma atualização nova no mesmo dia aparece de novo (só ela). Trocar de tela não a traz de volta. Ela só espera outra janela, uma comemoração ou um vídeo tocando; o Pomodoro não a impede. Quem abre pela primeira vez vê só as boas-vindas. A página *Novidades* (bolinha do perfil, *Ver tudo* ou `Ctrl + K`) mostra todos os dias. Desligar: *Ajustes > Notificações e novidades*. No modo simples, a janela não abre sozinha: só o pontinho na bolinha avisa.

**O que o Constante faz:** uma página (*O que ele faz*, no menu da bolinha, link nas Novidades e nas boas-vindas) com todas as funções do site em cartões, cada um com *Experimentar*. A lista fica em `js/funcoes.js` (`FUNCOES`, uma linha por função: `icone`, `titulo`, `texto`, `ir` ou `acao`). A mesma lista alimenta a **Dica do dia** da tela *Hoje*: uma função por dia, sem repetir em dias seguidos; fecha no X (volta amanhã) e desliga em *Ajustes > Notificações e novidades*. Os campos `menu`, `rotulo`, `tipo`, `barra`, `aba`, `pos` e `naPagina` de cada linha servem só ao menu do modo simples.

## Os arquivos

| Onde | O que tem |
|---|---|
| `index.html` | A página. Só carrega os outros arquivos |
| `cursos/lista.js` | Quais cursos existem e quais estão "em breve" |
| `cursos/MODELO.js` | Exemplo pronto para copiar e criar um curso |
| `cursos/ia/curso.js` | Engenharia de IA: módulos, vídeos, durações, importância e cores |
| `cursos/ia/roadmap.js` | O mapa: rota, etapas, tópicos e o que os vídeos cobrem |
| `cursos/ia/exercicios.js` | Exercícios fixos |
| `cursos/ia/modelos.js` | Modelos que geram variações |
| `cursos/ia/desafios.js` | Desafios da semana |
| `cursos/ia/pratica-ia.js` | Exercícios e projetos que usam uma IA de verdade |
| `cursos/ia/simulados.js` | LLMs, RAG e agentes, quase tudo com respostas simuladas |
| `cursos/ia/matematica-dados.js` | Matemática, NumPy e Pandas |
| `cursos/ia/projetos.js` | Mini-projetos que fecham as fases |
| `cursos/python.js` | Python: lê as aulas e os exercícios de Python do curso de IA, sem copiar |
| `cursos/cederj/` | O Vestibular Cederj: `curso.js` (a ficha) e o conteúdo em `.json` (roadmap, aulas, exercícios, testes, vídeos, gabaritos das provas, cards e o guia da redação) |
| `cursos/quimfis/` | Química e Física: base: `curso.js` (a ficha) e o conteúdo em `.json` (roadmap, aulas, exercícios, testes, vídeos e cartões) |
| `cursos/ingles/deck/` | O deck público do Inglês: `indice.json` e um arquivo por nível do vocabulário, mais `colecoes.json`, `slang.json` e `phrasal.json` (gerados, não edite à mão) |
| `cursos/LEIA-ME.md` | Os três jeitos de fazer um curso e como funciona o reaproveitamento |
| `cursos/git.js` | Git e GitHub: os 13 vídeos em lista de texto, o que cada um ensina, missões e "Falta aprender" |
| `cursos/git-exercicios.js` | Exercícios e desafios de Git, sem terminal (o terminal é opcional) |
| `cursos/javascript.js` | JavaScript: os 33 vídeos em 6 módulos, o que cada aula ensina, missões e "Falta aprender" |
| `cursos/javascript-exercicios.js` | Exercícios de JavaScript por assunto e os desafios da semana |
| `cursos/ia/ajuda.js`, `cursos/git-ajuda.js`, `cursos/javascript-ajuda.js` | As 3 dicas do *Estou travado* de cada desafio e missão |
| `cursos/ia/ambiente.js`, `cursos/git-ambiente.js`, `cursos/javascript-ambiente.js` | O checklist do *Preparar ambiente* de cada curso |
| `cursos/ia/desafios-praticos.js`, `cursos/git-desafios-praticos.js`, `cursos/javascript-desafios-praticos.js` | Desafios práticos (mini-projetos) e as habilidades de *O que eu já sei fazer* |
| `ferramentas/gerar-deck.py` | Gera o deck público do Inglês a partir da fonte particular |
| `ferramentas/gerar-colecoes.py` | Gera as coleções Slang e Phrasal verbs (e o `colecoes.json`) a partir das fontes particulares |
| `ferramentas/importar-playlist.py` | Transforma o link de uma playlist do YouTube nas linhas da lista |
| `js/catalogo.js` | Recebe os cursos, confere e calcula os pesos |
| `js/reuso.js` | Curso feito com o conteúdo de outro: monta, guarda e conta cada coisa uma vez só |
| `js/migracao.js` | Traz o progresso da versão anterior |
| `js/util.js` | Funções pequenas de data, texto e sorteio |
| `js/estado.js` | Salvar, carregar, exportar e importar |
| `js/progresso.js` | Porcentagem, próximo passo, foguinho, XP e conquistas |
| `js/constancia.js` | Dia mínimo, descanso, congeladores, retorno, consistência e plano |
| `js/memoria.js` | Resumos, revisões, vitórias, semana, marcos e carta |
| `js/recomendador.js` | Escolhe os exercícios |
| `js/pomodoro.js` | O relógio |
| `js/contexto.js` | O que você está estudando agora, pela tela aberta. É ele que diz de quem é o tempo de foco |
| `js/pratica.js`, `js/projetos.js` | Prática obrigatória, desafios práticos e a página Projetos |
| `js/novidades.js`, `js/funcoes.js` | As novidades por dia (janela e página *Novidades*) e a lista de funções (*O que o Constante faz* e a Dica do dia) |
| `js/descoberta.js`, `js/rotina.js` | O modo simples: a chave, o menu dele a partir de `FUNCOES`, o botão principal do *Hoje* e a tela *Rotina* (só no simples) |
| `js/perfil.js`, `css/perfil.css` | A bolinha, o menu do perfil, a folha *Mais*, a foto, *Meu perfil*, *Editar perfil* e a página pública |
| `js/nuvem-config.js` | A URL e a chave **pública** do Supabase (vazias = sem nuvem). Nunca a `service_role` |
| `js/nuvem.js` | A única porta para a nuvem (API REST com `fetch`, login PKCE) |
| `js/nuvem-simulada.js` | Nuvem de mentira, só para testes (liga com `constante:nuvem-simulada` = 1) |
| `js/conta.js`, `js/sincronia.js`, `js/comunidade.js`, `js/config-cursos.js` | Conta e privacidade, backup na nuvem, Comunidade e rank, edições do dono para todos |
| `js/fogo.js`, `js/visual.js`, `js/visual-catalogo.js`, `css/visual.css` | O fogo da sequência, as molduras, os títulos e a tela *Personalizar perfil* |
| `js/decoracoes.js`, `decoracoes/`, `ferramentas/decoracoes.py` | As decorações de avatar: o desenho por família, a limpeza do SVG e as versões simples |
| `js/exclusivos.js` | Os presentes exclusivos e as concessões (`Concessoes`) |
| `js/perfil-nome.js`, `dados/estilos-letra.json` | A cor e o estilo das letras do nome (`desenharNome`, `Estilos`) e o que se mexe (`Animadas`) |
| `js/perfil-selos.js` | Tags, ícones próprios, símbolos genéricos dos cursos e insígnias por curso |
| `nuvem/esquema.sql`, `nuvem/migracao-perfil.sql`, `nuvem/migracao-visual.sql`, `nuvem/migracao-visual-2.sql`, `nuvem/migracao-exclusivos.sql`, `nuvem/conceder-exclusivo.sql`, `nuvem/PASSO-A-PASSO.md`, `nuvem/TESTE-COM-DUAS-CONTAS.md` | O banco (tabelas e regras), como ligar e como testar com um amigo |
| `js/dono.js`, `js/boas-vindas.js` | Modo dono (com *Exportar alterações dos cursos*) e as boas-vindas de 3 passos (só no *Mostrar tudo*) |
| `js/fsrs.js` | O algoritmo FSRS-6 (repetição espaçada) |
| `js/cederj-dados.js`, `js/cederj-gerador.js`, `js/telas-cederj.js`, `css/cederj.css` | O curso Vestibular Cederj: datas e progresso, o treino infinito e as telas |
| `js/quimfis.js`, `js/quimfis-gerador.js` | O curso Química e Física: base: o registro, os desenhos das aulas (com o diagrama de Linus Pauling) e o treino infinito. As telas são as do Cederj |
| `js/cederj-aulas.js` | As aulas do Cederj em partes: a conta armada, a divisão na chave, os desenhos em SVG e o enunciado com o texto de Inglês |
| `js/cederj-cards.js`, `js/cederj-redacao.js` | Os cards (com o motor e o visual do Inglês, em gaveta própria) e a redação do Cederj |
| `provas/` | Os 9 cadernos de prova do Vestibular Cederj, em PDF (públicos, do Cecierj). A lista fica em `cursos/cederj/curso.js` |
| `js/cederj-provas.js`, `js/cederj-correcao.js` | As provas do Cederj: PDF na tela inteira, cartão-resposta no botão flutuante, relógio, resultado e histórico; e a conta da correção |
| `js/cederj-leitor.js`, `vendor/pdfjs/` | O leitor de PDF do celular: o código do site e o PDF.js 6.5.438 da Mozilla (Apache 2.0, licenças na pasta) |
| `js/ingles-deck.js`, `js/ingles-dados.js`, `js/voz-ingles.js`, `js/ingles-teste.js`, `js/telas-ingles.js`, `css/ingles.css` | O curso Inglês: o deck, o seu progresso, a voz, o teste de nível e as telas |
| `js/caderno.js`, `js/mini-check.js` | Caderno de erros e a pergunta rápida depois do vídeo |
| `js/previsao.js`, `js/melhor-horario.js`, `css/ritmo.css` | Previsão de término, melhor horário e o visual das quatro novidades |
| `js/missoes.js`, `js/chefao.js`, `js/retrospectiva.js`, `css/jornada.css` | Missões da semana, chefão do módulo e retrospectiva do mês |
| `cursos/chefoes.js` | O texto, os critérios e as dicas de cada chefão |
| `js/carreira.js`, `js/telas-carreira.js`, `js/docx.js`, `css/carreira.css` | O currículo: regras, tela, arquivo do Word e folha de impressão |
| `js/portfolio.js`, `js/checklist-carreira.js` | README dos projetos, portfólio em um arquivo, README do perfil e checklist |
| `js/travado.js`, `js/ambiente.js` | *Estou travado* e *Preparar ambiente* (com os itens comuns: Python, VS Code, Git...) |
| `js/historico.js`, `js/desenhos.js`, `js/frases-pausa.js`, `js/sobre.js`, `js/versao.js` | Histórico, desenhos das conquistas, frases da pausa e *Sobre este site* |
| `js/interface.js` | Ícones, gráficos, janelas e confete |
| `js/telas-plataforma.js` | Tela inicial, menu e painel da direita |
| `js/telas-mapa.js` | O mapa, os módulos e o aviso da nova porcentagem |
| `js/telas-estudo.js`, `js/telas-dados.js` | As outras telas do curso, estatísticas, conquistas e ajustes |
| `js/telas-constancia.js` | Próximo passo, avisos do topo, plano e arquivo de agenda |
| `js/telas-memoria.js` | Resumo do vídeo, revisões, vitórias, carta e página Diário |
| `js/efeitos.js` | Fundo, cartões, números e transições |
| `js/busca.js` | A regra da pesquisa: o que combina com o que foi digitado, e em que ordem. Usada no `Ctrl + K`, nas Aulas e no Histórico |
| `js/paleta.js` | A janela do `Ctrl + K` e o que ela pesquisa |
| `js/player.js`, `css/player.css` | A página do vídeo: player do YouTube, progresso de verdade e anotações com tempo |
| `js/app.js` | Liga tudo: rotas, cliques e atalhos |
| `css/base.css`, `css/telas.css`, `css/constancia.css`, `css/memoria.css`, `css/efeitos.css` | Visual |
| `sw.js`, `manifest.webmanifest` | Instalação e modo sem internet (só arquivos do site e letras, nada do YouTube) |

Para entender o código, comece por `cursos/MODELO.js`, depois `js/util.js` e `js/progresso.js`.

## Git e GitHub

O curso está em `cursos/git.js`, com os 13 vídeos da playlist do Curso em Vídeo. Ele não tem roadmap: abre em *Hoje*, com progresso, checklist, foguinho, Pomodoro, resumo e revisões, como os outros.

- **Os 13 vídeos têm link, capa e duração** (cerca de 8h08min no total). As aulas 3, 4, 6, 8, 11 e 12 ainda têm peso provisório, escolhido pelo título (o `?` depois da importância), e tópicos `PENDENTE`. Para confirmar, mude a linha do vídeo e tire o `?`. Em qualquer curso, uma linha com `PENDENTE` no id ou na duração mostra "duração a confirmar", uma capa com o número da aula e o selo *a confirmar*, e o botão *Assistir* abre a playlist.
- **Na janela de cada vídeo:** os pré-requisitos, *O que você vai aprender* e a *Missão prática*, com *Como saber que deu certo*. Isso fica em `detalhes`, pelo número da aula.
- **Exercícios:** cada missão vira um exercício, e há práticas extras (3 commits, branch e merge, conflito, fork e pull request, .gitignore, desfazer commit). Todos dizem o que você deve ver no GitHub ao terminar e trazem uma versão opcional com terminal. Os que geram um repositório lembram de guardar o link para a Vitrine de projetos.
- **Falta aprender:** terminal e fluxo de pull request, que o curso não ensina. Ficam fora dos 100%. O *Terminal básico* é a mesma marca do item do mapa de Engenharia de IA: marcar em um marca no outro, e conta uma vez só. E o item *Git e GitHub* do mapa de IA fica completo quando este curso chega a 100%.

## Curso JavaScript

O *Curso Grátis de JavaScript e ECMAScript para Iniciantes*, do canal Curso em Vídeo, com o professor Gustavo Guanabara. São 33 vídeos em 6 módulos, na ordem da playlist, e funciona como os outros cursos: Mapa, Hoje, Aulas, Exercícios, desafios práticos, insígnias e um chefão no último módulo.

- **Mapa:** o mesmo do Python, com os 6 módulos em trilha e as aulas de cada um dentro. No arquivo do curso, o `roadmap` tem só `descricao` e `etapas: []` (sem itens de fora), então nenhuma porcentagem muda por causa dele. Link direto para um módulo: `#/javascript/roadmap/dom`.

- **"Aula 4" é a posição na playlist.** O número do professor (#01) está no título do vídeo.
- **Exercícios:** com `linguagem: 'javascript'`, o gabarito ganha as cores do JavaScript. `entrada` é o que se digita no `prompt()`. Para páginas, use `conferir` no lugar de `exemplos`.
- **Não mude** o `id` do curso, a ordem das linhas nem os ids dos exercícios e desafios: o progresso é salvo por eles.

Um curso sem vídeos (`modulos: []`) aparece como *Em breve* e não abre. Com o primeiro vídeo, ele passa a abrir sozinho.

**O mesmo conteúdo em dois cursos:** um módulo com `usar: 'javascript'` mostra os vídeos do curso de JavaScript. Marcar em um conta nos dois.

## Curso Python

Para quem quer só a linguagem: 183 vídeos em 4 módulos, cerca de 53 horas. O conteúdo é o do módulo Python do curso de Engenharia de IA, lido de lá (`cursos/python.js`). SQL, bancos de dados, IA e ciência de dados ficam de fora, e os exercícios que falam disso também.

- **Progresso compartilhado:** vídeo, tópico, exercício, desafio ou chefão feito em um curso aparece feito no outro, na hora. Desmarcar também vale para os dois (o site avisa antes).
- **Cada curso tem a própria conta:** porcentagem, mapa, previsão e checklist. A prática obrigatória conta só no curso em que você estudou.
- **Nada conta em dobro:** o mesmo vídeo, tópico, exercício, desafio ou chefão feito nos dois vale XP, conquistas gerais e totais uma vez só.
- **Anotações, resumos, revisões e o minuto em que você parou** são do vídeo: aparecem nos dois cursos.
- O endereço é `#/py`. Links antigos com `#/python` continuam abrindo o curso de IA.

Como funciona por dentro: `cursos/LEIA-ME.md`.

## Curso Inglês (cartões)

Um curso de outro tipo: em vez de vídeos, **cartões de vocabulário com repetição espaçada**, no estilo do Anki, tudo no navegador. São 5.200 cartões (4.362 palavras, do A1 ao B2), um por sentido da palavra. O endereço é `#/ingles`.

- **Três coleções:** *Vocabulário* (os 5.200 cartões acima), *Slang* (720 gírias e expressões de hoje, por Tier S, A, B e C, com 336 de produção) e *Phrasal verbs* (360, do A1 ao B2, só reconhecimento).
  - **O que estudar** (`#/ingles/colecoes`, também em *Ajustes do curso* e no Ctrl+K): marque as coleções e os níveis ou Tiers. Há os atalhos "Tudo", "Só vocabulário", "Só slang" e "Só phrasal", e até 5 atalhos com nome seu.
  - O filtro só escolhe a fila de hoje e nunca muda um cartão. As revisões de coleções desmarcadas esperam e voltam quando você marca de novo; o Hoje mostra quantas estão esperando.
  - **Novos:** um limite por dia para tudo junto, com as coleções marcadas se revezando (vocabulário, slang, phrasal). Em *Ajustes do curso* dá para pôr um limite próprio por coleção.
  - **Ordem dos novos:** o vocabulário como antes. O phrasal começa no seu nível (sem nível, do A1) e segue o Rank dentro do nível. O slang segue o Rank.
  - **Irmãs:** duas palavras novas com o mesmo termo (dois sentidos de "pick up", ou a mesma expressão no vocabulário e no slang) não aparecem no mesmo dia; a segunda fica para outro dia. Pode ser desligado; as revisões nunca esperam por isso.
  - O teste de nível e os "conhecidos por estimativa" valem só para o vocabulário. O "Já sei" vale para qualquer coleção.
  - **Conteúdo vulgar ou ofensivo** (86 expressões do slang): aparece normalmente, com um selo discreto. Em *Ajustes do curso*, "Esconder conteúdo vulgar e ofensivo" tira esses cartões da fila e das contagens, sem apagar nada.
  - **Cartões:** a mesma família visual do vocabulário. Slang: a expressão, o sentido em português e em inglês, o exemplo, Registro, Região e Status, a origem e o uso. No "Say it" você escreve a gíria: vale qualquer variante separada por "/". Phrasal: o verbo numa frase, o sentido, a definição e Separável, Transitivo e Registro.

- **Dois modos.** *Reconhecimento*, em todos os cartões: você vê a palavra e lembra o significado. *Produção*, em 1.260 cartões: você escreve a palavra que falta na frase, e o site confere, sem ligar para maiúsculas ou espaços a mais. A produção de um cartão só aparece no dia seguinte ao primeiro estudo dele. Cada modo tem o próprio estado.
- **FSRS-6** (`js/fsrs.js`) decide quando cada cartão volta, com os parâmetros padrão e meta de 90% de acerto, que pode ir de 80% a 97%. Os 4 botões (*Errei, Difícil, Bom, Fácil*) mostram quando o cartão volta.
- **Por dia:** 10 novos (0 a 50) e até 100 revisões (ou sem limite), em *Ajustes do curso*. A meta do dia (10 cartões) conta como dia de estudo na sequência e nas missões. Cada cartão vale 1 XP, até 30 XP por dia.
- **Voz:** usa só a síntese de voz do próprio navegador (`speechSynthesis`): nada é baixado e nenhum serviço de fora é chamado (`js/voz-ingles.js`).
  - O botão de ouvir aparece sempre, nos dois lados do cartão. Se o navegador não tiver voz, o toque mostra um aviso gentil, uma vez por sessão, com a dica: as vozes mais naturais (e de graça) estão no Microsoft Edge (vozes Natural), no Google Chrome, no Android e no iPhone. No Linux, Brave e Firefox costumam não ter vozes.
  - A melhor voz em inglês é escolhida sozinha: naturais ou neurais, depois Google, depois as boas da Apple, depois a padrão do sistema em en-US, depois qualquer outra em inglês. As robóticas (eSpeak, "compact") só entram se não houver outra.
  - Em Ajustes do curso: a lista real de vozes, "Testar voz" e a velocidade (0,95x é o padrão). A voz e a velocidade ficam só neste aparelho (`constante:voz-ingles`), fora do backup e da nuvem, porque as vozes mudam de aparelho para aparelho.
  - Leitura automática (ligada por padrão; as chaves vão junto com os ajustes do curso): a frente do Reconhecimento (palavra e frase), o verso (palavra e frase) e, na Produção, a frase completa depois de conferir. A frente da Produção nunca é lida sozinha. "Voz desligada" desliga a leitura automática, mas o botão continua.
  - Lê só o inglês: tira as marcações, troca "sb/sth" por "someone or something" e lê a lacuna como "blank" só no botão da frente da Produção. Virar, responder ou trocar de cartão interrompe a fala; cada lado é lido uma vez só. Sem um toque na página antes, o navegador não deixa falar sozinho: aparece uma dica discreta, uma vez.
- **"Já sei":** numa palavra nova, o botão "Já sei" (tecla `J`) tira a palavra da fila de novos, com "Desfazer". Ela não recebe revisões, não dá XP e não conta como aprendida nem como dominada. Fica em *Palavras que já sei* (`#/ingles/sei`), com busca, filtro por nível, "Estudar esta" e "Devolver todas do nível ao estudo".
- **Teste de nível** (`#/ingles/teste`, uns 3 minutos, sem cronômetro):
  - Mostra a palavra numa frase com 4 significados e "Não sei" (teclas `1` a `4` e `N`). Os significados errados são do mesmo nível e da mesma classe, nunca sinônimos.
  - Adaptativo: começa no A2, sobe depois de 2 acertos e desce depois de 2 erros. Faz de 24 a 36 perguntas, com no mínimo 6 em cada nível testado.
  - O resultado mostra o nível e "cerca de X%" por nível, com a margem.
  - Três escolhas:
    - começar pelo meu nível: os acertos viram "já sei", e os níveis abaixo com 95% ou mais ficam "conhecidos por estimativa";
    - começar do A1;
    - escolher o nível na mão.
  - Os níveis conhecidos por estimativa só aparecem em *Conferir o que já sei* (opcional, até 20 por dia).
  - Em *Ajustes do curso > Nível e teste*: refazer o teste (o histórico fica) e "Desfazer a configuração do teste" (com cópia antes).
  - O teste não dá XP nem conta como dia de estudo. O resultado é só seu: não vai ao perfil, ao rank nem ao currículo, a não ser que você toque em "Usar" na sugestão de nível do currículo.
- **Teclado:** `Espaço` vira o cartão, `1` a `4` respondem, `J` marca "já sei", `Z` desfaz e `V` ouve.
- **O deck é público e igual para todos** (`cursos/ingles/deck/`, um arquivo por nível, carregado só quando precisa e guardado para usar sem internet). **O progresso é seu:** fica no navegador (`constante:ingles`), no arquivo de *Exportar tudo* e, se você ligar, no backup da nuvem. Nunca vai para o perfil público, o rank ou a ficha.
- **Dois aparelhos:** com o backup na nuvem ligado, o Inglês dos dois é juntado cartão por cartão (vale a revisão mais recente) e nada é apagado. As 3 últimas cópias ficam em *Ajustes do curso > Cópias do Inglês*.
- **Créditos e licença:** na tela *Créditos do deck*. O vocabulário é compartilhado sob a licença CC BY-SA 4.0. Slang e Phrasal verbs são conteúdo próprio do Constante.

**Atualizar o deck:** edite a fonte (`notas-privadas/deck-fonte/deck-ingles-fonte.json`, fora do GitHub) e rode `python ferramentas/gerar-deck.py`. A ferramenta confere a fonte e publica só os 22 campos permitidos. Quando algo muda, ela sobe a versão do deck. Cartão alterado mantém o ID e o histórico. Cartão que saiu fica oculto (o histórico continua guardado) e volta se voltar ao deck. Depois rode `python ferramentas/subir-versao.py`. Para só conferir a fonte: `--conferir`.

**Atualizar Slang e Phrasal verbs:** edite as fontes (`deck-slang-fonte.json` e `deck-phrasal-fonte.json`, na mesma pasta particular) e rode `python ferramentas/gerar-colecoes.py`. Ela confere as fontes (IDs, Ranks, Tiers, níveis), gera `slang.json`, `phrasal.json` e `colecoes.json`, sobe a versão só da coleção que mudou e recusa publicar se algum arquivo citar a pasta particular. Cada coleção é baixada só quando está marcada e fica guardada para usar sem internet. Depois rode `python ferramentas/subir-versao.py`.

## Curso Vestibular Cederj (plano por data)

Um terceiro tipo de curso: um **plano de 24 semanas (168 dias)**, com as tarefas de cada dia em ordem. Fica fora da lista de cursos de vídeo, como o Inglês, e não muda nenhuma conta dos outros.

- **Hoje** (`#/cederj`): o dia do plano sai da data de início. Um botão grande abre a próxima tarefa, e ao terminar uma ele já aponta para a seguinte. Uma tarefa feita já conta para a sequência.
  - **Dia ruim:** troca o dia por 10 minutos de cards e 1 exercício. Conta como feito.
  - **Atrasou?** Duas opções: "Continuar de onde parei" (as datas andam) ou "Pular para hoje". Nada se acumula.
- **Roadmap:** as 3 fases na trilha do mapa, e as semanas embaixo, com a atual aberta.
- **Aulas:** 90 mini-aulas com vídeos, exercícios por nível e, em 28 delas, o treino infinito (contas novas a cada vez).
  - **Matemática do zero:** `z01` a `z09`, da soma até os problemas, antes de qualquer aula de prova. Têm também o nível 0 (só para pegar o jeito) e nenhum relógio na tela. Em *Aulas*, a Matemática fica em 2 grupos: *do zero* e *da prova*. O plano segue até logaritmo, probabilidade, polinômios e circunferência, tudo no dia, nada opcional.
  - **Partes:** `partes`, no `aulas.json`, divide a aula em passos `{ t, b }`. Cada bloco de `b` é um texto, uma lista, um quadro, uma conta armada, uma divisão na chave ou um desenho (`BLOCOS_DA_AULA`, em `js/cederj-aulas.js`). Sem `partes`, a aula mostra `resumo` e `exemplo`, como antes.
  - **Matemática e Física** são as específicas (peso 2,5) e ficam com pouco mais da metade do tempo: Matemática em 3 dias ou mais por semana e Física em 2, desde a semana 1. As gerais valem 1 e se revezam, para nenhuma ficar para trás.
  - **Cobertura:** toda questão das 9 provas que o site indica para revisar tem uma aula em `aulasParaRevisar`.
- **Opcional:** as tarefas em `opcionais` do dia ficam em "Prática a mais (opcional)", no Hoje. Hoje são só repetições. Uma aula também pode ser opcional (`"opcional": true`). Não entram nos minutos, no dia feito, no progresso nem nos cartões, a menos que você comece.
- **Semanas de respiro:** 6 e 16 (`"respiro": true` no `roadmap.json`), mais leves, para pôr em dia o que atrasou.
- **Diagnóstico e mini-simulados:** a semana 3 tem uma prova inteira e uma redação, só para medir (`diagnostico`). Não conta como simulado nas conquistas. As semanas 4, 8 e 12 têm 16 questões de prova do que já foi estudado (`mini`), com o acerto por matéria e os pontos com peso, sem nota final e sem veredito. A comparação entre eles fica na tela *Provas e simulados*.
- **Meta de tempo:** dentro do Cederj, a meta mostra os minutos do dia do plano. A meta geral dos outros cursos não muda.
- **Vídeos e mini-aulas:** a mesma página de vídeo dos outros cursos (`js/player.js`): anel, *Foco*, *Anotações* (tecla `N`), *Modo cinema*, *Marcar como assistido* e *Próxima aula*. O curso só entrega textos e destinos (`Cederj.fichaDaPagina`).
  - **Grupos na aula:** *Vídeos*, *Ver mais no canal* (playlist, canal ou busca) e *Vídeos extras (opcional)*. O extra leva `"extra": true` em `videos.json`, fica no fim da lista `videos` da aula e nunca entra em tarefa do plano. `duracao` (`"27:34"`) aparece na lista, e `obs` é um aviso curto embaixo.
  - **Próxima aula** é a próxima tarefa do dia, a mesma do botão grande do Hoje; no fim, volta ao Hoje. Aberto pelas *Aulas*, segue os vídeos da mesma aula e depois a próxima aula da matéria.
  - **Marcar** conclui também a tarefa do dia. Cada vídeo dá 5 XP, uma vez só.
  - **Playlist, canal e busca** abrem em nova aba; a página fica com *Foco*, *Anotações* e *Marcar como assistido*.
  - **Foco** aparece também parado, para começar por ele, e está no topo dos exercícios.
- **Exercícios:** 3 XP na primeira vez que você acerta cada questão, e nunca de novo. O treino infinito não dá XP. Teclado: `A` a `D` respondem e as setas andam.
- **Caderno de erros:** toda questão errada (ou "Não sei") entra nele e só sai depois de 2 acertos em dias diferentes. Os erros do treino infinito não entram.
- **Provas e simulados** (`#/cederj/provas`, pelo botão em *Aulas*): 9 provas anteriores. O site tem o gabarito, a matéria e o assunto, e traz os cadernos de prova em `provas/`.
  - **Prova completa:** 45 questões e 3 horas, com pausa e aviso aos 30 e aos 10 minutos. Tudo salva a cada marca. O relógio usa a hora em que começou: fechar a página não para o tempo, pausar para.
  - **Treino:** só as questões que a tarefa do dia indica, sem relógio.
  - **A tela:** o PDF ocupa tudo, menos uma barra fina (voltar, nome, relógio, *Pausar* e *⋯*). O cartão fica no botão flutuante *Cartão · 12/45*. No computador ele abre uma gaveta à direita; no celular, uma folha de baixo, que dá para arrastar. Aberto ou fechado fica lembrado no aparelho (`constante:cederj-cartao`).
  - **No cartão:** uma matéria por vez, com quantas você marcou. *Rever* e *Em branco* filtram a lista. Tocar de novo na letra marcada limpa.
  - **Teclado:** `K` abre e fecha o cartão e `Esc` fecha. As setas mudam de questão, `A` a `D` marcam, `R` deixa para rever e `Backspace` limpa, com o cartão aberto ou fechado (o botão diz a questão atual). Depois de um clique no PDF, o teclado volta sozinho para a página (`Provas.devolverFoco`).
  - **PDF:** cada prova já vem no site (`provas/2023.1.pdf`...). No computador, quem mostra é o leitor do navegador. No celular, em tela pequena ou de toque, é o PDF.js (`vendor/pdfjs/`), com zoom de pinça. PDF e leitor só baixam quando a prova abre, e depois disso funcionam sem internet. Em *⋯*: o PDF em outra aba, o link oficial, *Usar outro PDF do meu computador* (fica só neste navegador), a fonte e *Finalizar a prova*.
  - **Fonte:** as provas são públicas, do Cecierj/Consórcio Cederj. Para retirar as cópias, apague `provas/` e deixe `provasNoSite: {}` em `cursos/cederj/curso.js`: a tela volta ao link oficial.
  - **Resultado:** pontos (de 63), os das específicas (de 30) e os das gerais (de 33), tempo, meta, nota da redação em 3 critérios, nota final estimada, veredito, acerto por matéria e assunto, e as erradas com as aulas para rever (Matemática e Física primeiro). Questão anulada dá o ponto, com o peso da matéria.
  - **Nota final estimada:** objetiva + redação × 0,37. Sem a redação, o site mostra a faixa possível. Com até 31 pontos na objetiva, só ela: a redação não seria corrigida.
  - **Veredito estimado:** compara a nota final com uma **nota de corte estimada**, que NÃO é oficial: 45 + 9 × ln(`candidatosPorVaga`), entre 45 e 85, mais `margemDificuldade`. Os valores ficam em `corte`, no `cursos/cederj/curso.js` (2.33 e 5, que dão 57,6). `notaCorteManual` troca a conta por um número seu. Não há tela para isso. A conta está em *Como foi calculado*.
  - **Redação do simulado:** todo simulado completo e o diagnóstico têm, logo depois, a redação com o tema daquela prova (tarefa com `doSimulado`). Ao finalizar a prova, ela fica ligada ao resultado, e a nota vale nas duas telas.
  - **Histórico:** o gráfico mostra a nota final estimada (quando há nota da redação), a objetiva e, dentro dela, os pontos de Matemática e Física. Prova feita mais de uma vez aparece todas as vezes: da segunda em diante, com a etiqueta *Refeita* e a marca vazada no gráfico.
  - **Meu caminho:** bloco dentro de *Provas feitas*, a partir da primeira prova completa. A conta é o `caminho`, em `js/cederj-correcao.js`, e nada novo é guardado. É a média das 3 últimas notas finais, com pesos 3, 2 e 1, comparada com o corte estimado: 15 ou mais abaixo, *Ainda longe do corte*; de 15 a 5 abaixo, *No caminho, ainda falta*; até 5 para cima ou para baixo, *Perto do corte*; mais que isso, *Acima do corte estimado*. Só a primeira vez de cada prova conta (`Provas.primeiras`): as refeitas ficam fora da média, da tendência, da redação e de *Onde melhorar*. Com menos de 2 provas diferentes, não diz a situação. Não é chance de passar. Também mostra o que elimina, onde você perde mais pontos e a média da redação. Mini-simulados ficam numa linha à parte.
  - **Copiar resumo do meu desempenho:** copia um texto simples, sem dado pessoal, para colar num bate-papo de IA.
  - **Erros de prova:** vão para o Caderno de erros só quando você manda, como referência. Saem depois de 2 acertos em dias diferentes, no treino, com o PDF aberto.
  - **Onde fica:** a prova no meio, em `constante:cederj-provas` (só neste aparelho). O resultado, em `provas`, dentro de `constante:cederj` (vai na cópia e na nuvem).
- **Cartões** (`#/cederj/cartoes`): 342 cards próprios, com o motor FSRS e a tela dos cartões do Inglês, sem misturar os dois. O *Cartões* do menu principal continua no Inglês.
  - **Um card, uma aula:** o card aparece depois que você estuda a aula dele, ou seja, com a tarefa *Ler a mini-aula* feita. No domingo, você revisa tudo que já estudou. Desmarcar a tarefa esconde os cards ainda não estudados; os outros ficam, com o histórico.
  - **Cards de hoje** (última tarefa do dia, de segunda a sábado): só cards novos, no máximo 8 por dia (`cardsNovosPorDia`, no `curso.js`). São os das aulas de hoje e os que ficaram pendentes, a aula mais antiga primeiro. A tarefa se conclui sozinha quando a fila acaba. Sem cards, o site avisa e é só concluir: o dia conta igual.
  - **Revisão da semana** (última tarefa do domingo, `"acumulada": true` no `roadmap.json`): os cards da semana 1 até a atual, do mais esquecido ao mais firme, pela conta do FSRS. A sessão tem 2 cards por minuto da tarefa: 40 nos domingos comuns e 20 na semana 1 e nos domingos de simulado. O resto fica para o domingo seguinte. Na semana 24, ela é a última revisão, na véspera da prova.
  - **Aba Cartões:** a fila completa, em qualquer dia: os novos liberados e as revisões que venceram.
  - **Tabuada:** só depois da aula *Multiplicar e montar a tabuada*, com no máximo 2 cards novos por dia.
  - **Virar card:** depois de errar um exercício. A frente é o enunciado; o verso, a resposta certa e a explicação. Entra no dia seguinte, dentro dos 8. Erro de prova não vira card: fica no caderno, com as aulas para rever.
  - **XP:** 1 por card do deck, só na primeira vez. Card de erro não dá XP.
- **Redação** (`#/cederj/redacao`): 24 redações no plano, cada uma com um tema diferente, e 26 temas para treinar, um guia para o tema do dia, repertório seguro, um modelo comentado, as 4 partes, o texto com relógio, as linhas no papel (menos de 20 zera na prova) e uma lista para conferir.
  - **Vídeos:** a lista da tela fica em `videos`, no `redacao.json`, na ordem de aprender. O campo `apoio` da tarefa de redação, no `roadmap.json`, é uma lista de ids: os *Vídeos de apoio* daquele domingo, na mesma ordem da lista geral. As redações do diagnóstico e dos simulados também têm o seu. A lista abre em *Aulas > Redação* e no link *Ver todos os vídeos de redação*. O apoio não é tarefa e não muda os minutos do dia.
  - **Copiar para corrigir** põe o tema, o texto e os 3 critérios na área de transferência. O site não envia nada: você cola onde quiser e anota a nota.
  - A nota da redação de uma prova é a mesma do resultado dela.
- **Conquistas:** 11, por progresso de verdade. As regras estão em `conquistas`, no `curso.js`, e quem confere é `RegrasCederj` (`js/cederj-dados.js`). Não dão XP, só aparecem para quem usa o curso e não vão para o perfil público.
- **Datas:** inscrição, isenção e prova, no *Ver mais* do Hoje. São só lembretes para marcar: o site não avisa.
- **Depois de uma prova:** nos 6 dias seguintes, o Hoje mostra *Revisar o que errou*, com as aulas (Matemática e Física primeiro), os pontos perdidos nas gerais e os erros, até não sobrar nada para o dia.
- **Ajustes do curso:** a data de início, a data da prova e a retenção dos cards. Mudar o início move o plano inteiro.
- **Dados:** o formato está na versão 18 (`VERSAO_DADOS_CEDERJ`, só do Cederj). Ao abrir um progresso mais antigo, o site guarda uma cópia (`constante:cederj-copia:`), confere os totais e só então grava. O progresso fica em `constante:cederj` e vai na cópia de segurança e na nuvem (dois aparelhos se juntam por união). A sessão no meio (`constante:cederj-andamento`) fica só no aparelho.
- **Mudar o conteúdo:** edite o `.json` em `cursos/cederj/` sem mexer nos `id` e troque o resumo dele em `arquivos`, no `curso.js`. Sem isso, o navegador continua usando o arquivo antigo.

## Curso Química e Física: base (6 semanas)

Do zero às ligações químicas, com 30 a 45 minutos por dia. Usa o mesmo motor e as mesmas telas do Cederj, com tema, ícone, conquistas e progresso próprios. Não tem nada do vestibular (provas, nota, redação, data da prova).

- **Começo:** ao abrir o curso pela primeira vez, a pessoa escolhe *Começar hoje* ou *Começar na segunda*. Outra data: *Ajustes* do curso. Mudar a data move o plano inteiro e não apaga nada.
- **Conteúdo:** 12 aulas, 246 exercícios e 42 dias. Semana 1: potências de 10, unidades do SI e prefixos. Semana 2: regra de três e conversão. Semana 3: átomo e tabela, distribuição eletrônica, camada de valência. Semana 4: raio atômico, energia de ionização e eletronegatividade. Semana 5: íons, octeto e ligações químicas. Semana 6: revisão, dois simulados curtos e teste final. Há dias só de prática e de revisão, sem assunto novo. As de apoio têm `apoio: true` e mostram "apoio" na lista.
- **O dia:** mini-aula, vídeo, exercícios, treino infinito, caderno de erros e cartões, nesta ordem. Nos dias de prática não há mini-aula. No 7º dia, um teste e a revisão acumulada dos cartões.
- **Cartões:** a mesma regra do Cederj. Cada um é de uma aula e só aparece depois que ela é concluída.
- **Testes:** sem nota de corte. Mostram os acertos por aula e o que vale rever. Teste sem o campo `meta` funciona assim em qualquer curso deste tipo.
- **Treino infinito** (`js/quimfis-gerador.js`): as 12 aulas têm gerador. Cromo, cobre e os pares que fogem da tendência da tabela ficam de fora. Não dá XP.
- **Dados:** `constante:quimfis`, formato versão 2, com cópia antes de qualquer mudança de formato. O progresso do plano de 4 semanas (versão 1) passa sozinho para o de 6: cada dia antigo continua inteiro em outro lugar (`QuimFisDe4Para6`, em `js/quimfis.js`). Não mude essa lista. Vai em *Exportar tudo*, volta em *Importar* e vai no mesmo bloco da nuvem, sem mudança de SQL. Backup antigo continua importando.
- **Mudar o conteúdo:** como no Cederj: edite o `.json` sem mexer nos `id` e troque o resumo em `arquivos`, no `curso.js`.

### Outro curso deste tipo

`Planos`, no fim de `js/cederj-dados.js`, guarda todos os cursos de plano. Para criar mais um: uma pasta em `cursos/` com a ficha (`tipo: 'plano'`) e os `.json`, um arquivo com `Planos.novo(ficha, { chave: 'constante:id', versao: 1, gerador })` (se um dia os dias mudarem de lugar, suba a `versao` e passe também `virar`, que converte o progresso antigo) e as linhas no `index.html` (a ficha antes, o registro depois de `cederj-aulas.js`). Em `sw.js`, ponha a pasta em `caixaPropria`. As provas, a nota e a redação só aparecem com `vestibular: true`. Sem `inicio` na ficha, a pessoa escolhe a data.

## Adicionar um curso

Todo curso segue o mesmo padrão: capa, nome, duração e peso de cada vídeo, pesos somando 100%, módulos quando houver, exercícios que desbloqueiam pelos vídeos e as mesmas telas e recursos. Para criar um, basta a lista de vídeos.

1. Na pasta `cursos`, copie `MODELO.js` e dê um nome, por exemplo `fastapi.js`.
2. Pegue a lista de vídeos da playlist. No terminal, dentro desta pasta:

   ```powershell
   python ferramentas/importar-playlist.py "https://www.youtube.com/playlist?list=..."
   ```

   Aparece uma linha por vídeo, `título | id | duração`, e no Windows ela já vai para a área de transferência. Não precisa instalar nada. Se a ferramenta falhar porque o YouTube mudou a página, instale o yt-dlp (`pip install yt-dlp`) e rode de novo, ou monte as linhas à mão.
3. Cole as linhas no campo `lista` do arquivo novo, entre as duas crases. Em cada linha dá para acrescentar a importância e os tópicos:

   ```
   título | id | duração | importância | tópicos
   O que é Git? | xEKo29OWILE | 30:26 | alta | versionamento, commit, push
   A Evolução do Git e GitHub | PENDENTE | PENDENTE | mínima?
   ```

   - **duração:** `30:26` ou `30m26s`. `PENDENTE` mostra "duração a confirmar".
   - **id:** o que vem depois de `watch?v=`. Dele saem o link e a capa. `PENDENTE` mostra uma capa com o número da aula.
   - **importância:** `alta`, `média` ou `mínima`, como no curso de IA. Com `?` no fim, o peso aparece como provisório. Sem nada, vale `média?`.
   - **tópicos:** separados por vírgula. São as etiquetas que desbloqueiam os exercícios. Toda aula também ensina a etiqueta do número dela (`aula-05`), para um exercício poder pedir aquela aula.
   - Linhas começando com `//` são comentários.
4. Troque `id`, nome, cores e ícone (`icone`, um nome da lista `ICONES` em `js/interface.js`; se faltar, aparece um livro). `detalhes`, `faltaAprender`, roadmap e exercícios são opcionais: apague o que não for usar.
5. Em `cursos/lista.js`, escreva `'fastapi.js',` na lista `ARQUIVOS`.
   - **Desafios práticos (opcional):** crie também `fastapi-desafios-praticos.js`, copiando `cursos/javascript-desafios-praticos.js`, e escreva o nome dele em `ARQUIVOS`. Cada desafio tem `requer` com os tópicos das aulas (é o que libera). A prática obrigatória já vale para o curso novo sem mexer em código: com exercícios, trava a cada 5; com desafios, a cada 12.
   - **Ajuda e ambiente (opcional):** `fastapi-ajuda.js` (as 3 dicas de cada desafio) e `fastapi-ambiente.js` (o checklist do que instalar), como no fim do `MODELO.js`. Sem eles, o *Estou travado* usa a dica e a solução de cada exercício, e a página *Preparar ambiente* avisa que ainda não tem lista.
6. Em `index.html`, troque todos os `?v=` pelo número seguinte, e em `sw.js` mude `CAIXA` também. Assim o navegador e o modo sem internet buscam os arquivos novos.

Os pesos saem da importância de cada vídeo e já somam 100%. Para mudar: *Ajustes > Avançado > Editar pesos* (aparece com o modo dono ligado). Se houver erro de digitação, o site avisa o arquivo e a linha, e os outros cursos continuam abrindo.

**Depois de usar, não mude a ordem das linhas nem apague nenhuma.** Na lista de texto o progresso é salvo pela posição (Aula 1 é `a01`). Vídeo novo entra no fim. Nos cursos com linhas `[id, ...]`, como o de IA, não mude o `id` de um vídeo que você já marcou.

## Mapa do Roadmap

O mapa é a primeira tela do curso de IA. São 7 fases, uma por módulo: Python, Banco de dados, Matemática para ML, Orientação a objetos, Dados com Pandas, LLMs, RAG e Agentes, e Machine Learning. Clique em uma para ver as etapas dela, inclusive as que ainda estão mais à frente. Quando você marca um item inteiro, os exercícios daquele assunto passam a aparecer.

O botão *Continuar* segue a rota recomendada: Python até a Aula 23, os itens da etapa Base, o resto do Python e depois as outras fases, na ordem do mapa. Um item com vídeo abre o vídeo primeiro. Você pode seguir em outra ordem.

Os exercícios com a etiqueta *Com IA de verdade* usam o Ollama, que roda no seu computador. A resposta muda a cada vez, então eles trazem uma lista do que conferir.

## Adicionar vídeos novos

Em `cursos/ia/curso.js`, copie uma linha da mesma seção e mude os campos. Dê um `id` novo, começando com `a` (aula) ou `e` (exercício). O código do YouTube é o que vem depois de `watch?v=` no link: dele saem o link e a miniatura. Os pesos são refeitos sozinhos. Só os que você editou à mão ficam como estão: nesse caso, use *Ajustes > Avançado > Editar pesos > Ajustar as somas*.

Para ligar um vídeo a um item do mapa, termine a linha com `{ item: 'id-do-item', canal: 'Nome do canal' }`, como os que começam com `av-`. Ele aparece no item e na tela Aulas, sem mexer na porcentagem.

## Adicionar exercícios

Copie um bloco de `cursos/ia/exercicios.js` (ou de `cursos/git-exercicios.js`, para práticas sem código), cole no fim da lista e mude os campos. Dê um `id` novo. Em `requer`, coloque os assuntos que a pessoa precisa ter visto: é isso que libera o exercício. Ele nunca pode ficar vazio. Nos cursos em lista de texto, use os tópicos das linhas e `aula-05` para pedir uma aula específica.

**Quando um exercício aparece:** só depois que você marca como assistido o vídeo que **ensina** cada assunto do `requer` e do `topicos` (é o último campo da linha do vídeo em `curso.js`), ou marca no mapa o item que libera o assunto. Um vídeo de exercício não libera o assunto da aula de antes. Enquanto isso, o exercício fica com cadeado e a frase *Desbloqueia depois da Aula X*, e não abre. Se um assunto não tiver nenhum vídeo nem item do mapa ligado, o exercício continua trancado e avisa *Ainda sem vídeo ligado a este assunto*.

## Se algo der errado

- **O progresso sumiu:** confira se está no mesmo navegador e endereço. Depois veja *Ajustes > Cópia de segurança e dados*: o site guarda cópias automáticas dos últimos dias em que foi usado.
- **Lembrete de backup:** quando a última cópia exportada passa de 7 dias, aparece uma linha discreta na tela inicial e em *Hoje*. A data da última cópia fica em *Ajustes > Cópia de segurança e dados*, onde também dá para mudar os dias ou usar 0 para desligar.
- **Limpou os dados do navegador:** as cópias automáticas vão junto. Só o arquivo exportado salva.
- **O alarme não tocou:** com o navegador fechado, nenhum site consegue tocar. Ao voltar, o Pomodoro terminado é contado.
