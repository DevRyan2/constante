# Constante

Sua plataforma de cursos. Não tem login nem servidor: é só HTML, CSS e JavaScript.

- A **tela inicial** mostra todos os cursos e o **Próximo passo**: uma ação só, com um botão grande que abre o vídeo e liga o Pomodoro.
- Um curso **com roadmap**, como Engenharia de IA, abre em um mapa com os módulos. Um curso **sem roadmap** abre na tela de hoje e na lista de vídeos.
- Cada curso tem vídeos, pesos, barra, checklist, exercícios e cores só dele.
- O **foguinho, o Pomodoro, o nível, as estatísticas e as conquistas** valem para todos. Nas estatísticas e conquistas dá para filtrar por curso.

## Como abrir

**Jeito rápido:** dois cliques em `index.html`. Quase tudo funciona. Só não funcionam a instalação como aplicativo e o modo sem internet, e as notificações podem falhar.

**Jeito completo no seu computador:** abra o terminal dentro desta pasta e rode:

```powershell
python -m http.server 8000
```

Depois entre em `http://localhost:8000`. Para desligar, aperte `Ctrl + C` no terminal.

**Jeito definitivo:** hospede de graça no GitHub Pages (abaixo). Funciona no computador e no celular.

> **Escolha um endereço e fique nele.** O progresso fica guardado no navegador, separado por endereço. Quem estuda no arquivo aberto com dois cliques não vê o mesmo progresso no GitHub Pages. Para mudar, use *Ajustes > Backup > Exportar tudo* no antigo e *Importar arquivo* no novo.

## Veio da versão anterior?

Abra **pelo mesmo endereço de sempre**. Na primeira vez, o site guarda uma cópia dos seus dados, converte, confere os totais e avisa.

- **A porcentagem do curso de IA cai, mas nada se perdeu.** O curso ganhou 4 módulos, então os vídeos, que valiam 100%, passaram a valer 45%. Veja o progresso de cada módulo: ele mostra o que você já fez.
- A cópia do original fica em *Ajustes > Backup* e não é apagada. Se a conferência falhar, nada é gravado e o site oferece baixar seus dados.
- Feche as outras abas do site antes: uma aba aberta na versão antiga continua salvando no lugar antigo.
- Backups exportados nas versões anteriores podem ser importados aqui.

- A versão nova só acrescenta campos. Vídeos, anotações, sessões, sequência, recorde e conquistas continuam iguais, e o XP não diminui.

## Para não desistir

- **Hoje foi difícil:** o dia fica pequeno. 10 minutos de foco ou 1 vídeo já fecham. Também dá para descansar.
- **Só 5 minutos:** uma sessão curta. No fim, o site pergunta se você quer continuar. Continuando, as duas partes valem um Pomodoro completo.
- **Voltou depois de 3 dias ou mais?** 10 minutos fecham o dia. Também dão +50 XP, no máximo 1 vez a cada 7 dias.
- **Descanso:** 1 dia por semana sem estudar, guardando a sequência. Se você estudar nesse dia, o descanso continua livre.
- **Congeladores:** 2 por mês, mais 1 a cada 7 dias seguidos, guardando até 2 ganhos. São usados sozinhos, e só quando dá para cobrir todos os dias que faltaram.
- **Consistência:** "estudei X dos últimos 30 dias". Ela não volta a zero quando a sequência recomeça.
- **Diário:** junta as vitórias do dia, a semana, a carta, o seu porquê, o plano e o dia de descanso.
- **Você assistiu mesmo?** Aparece quando você marca um vídeo antes de metade da duração. É só uma pergunta: confirmando, ele vale igual.

### Memória e semana

- **O que ficou na memória?** Depois de marcar um vídeo, o site pede uma ou duas frases. É opcional: o vídeo já está marcado, e o botão *Pular* não muda nada.
- **Revisões:** só entram vídeos com resumo escrito. Eles voltam em 1, 3, 7 e 21 dias, no máximo 5 por dia. O que passar disso espera, sem aparecer como atraso. Em um dia difícil, 1 revisão já fecha o dia.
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

## Atalhos

| Tecla | O que faz |
|---|---|
| `Ctrl + K` | Ir para qualquer curso, página ou aula |
| `P` / `S` | Iniciar ou pausar o Pomodoro / pular a fase |
| `M` | Marcar a próxima aula (o aviso tem *Desfazer*) |
| `1` a `6` | Trocar de página |
| `N` | Outro exercício |
| `T` / `H` | Trocar o tema / tela inicial |
| `?` | Ver esta lista no site |

## Efeitos visuais

Fundo animado, fagulhas e inclinação dos cartões aparecem só em tela grande com mouse. Se o Windows estiver com as animações desligadas, o site começa parado e pergunta se você quer ligar. Para mudar depois: *Ajustes > Aparência > Efeitos visuais*. Se o computador ficar lento, desligue ali.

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
| Python | 35% | 183 vídeos |
| Banco de dados | 10% | 10 vídeos |
| Matemática para ML | 7% | tópicos do mapa |
| Dados com Pandas | 8% | tópicos do mapa |
| LLMs, RAG e Agentes | 35% | tópicos do mapa |
| Machine Learning | 5% | tópicos do mapa |

- **LangChain, AWS, multimodal e fine-tuning** são extras e não contam em nenhuma barra.
- Quando um módulo ganha vídeos no arquivo do curso, eles passam a contar no lugar dos tópicos. O que você marcou continua salvo.
- Para mudar qualquer peso: *Aulas > Editar pesos*. O botão *Ajustar as somas* faz tudo voltar a somar 100%.
- **Progresso no Roadmap** é outra barra: mede só os tópicos que você marca.

**Nível e XP** somam todos os cursos: 2 XP por minuto de foco, 5, 10 ou 20 por vídeo conforme a importância, 10 por tópico, 20 por dia fechado e 50 por voltar depois de uma parada (no máximo 1 vez a cada 7 dias). Resumos e revisões não dão XP. O que você marcou antes desta versão mantém o valor antigo.

## Os arquivos

| Onde | O que tem |
|---|---|
| `index.html` | A página. Só carrega os outros arquivos |
| `cursos/lista.js` | Quais cursos existem e quais estão "em breve" |
| `cursos/MODELO.js` | Exemplo pronto para copiar e criar um curso |
| `cursos/ia/curso.js` | Engenharia de IA: módulos, vídeos, durações, importância e cores |
| `cursos/ia/roadmap.js` | O mapa: rota, fases, tópicos e o que os vídeos cobrem |
| `cursos/ia/exercicios.js` | Exercícios fixos |
| `cursos/ia/modelos.js` | Modelos que geram variações |
| `cursos/ia/desafios.js` | Desafios da semana |
| `cursos/ia/pratica-ia.js` | Exercícios e projetos que usam uma IA de verdade |
| `cursos/ia/simulados.js` | LLMs, RAG e agentes, quase tudo com respostas simuladas |
| `cursos/ia/matematica-dados.js` | Matemática, NumPy e Pandas |
| `cursos/ia/projetos.js` | Mini-projetos que fecham as fases |
| `cursos/javascript.js`, `cursos/git.js` | Cursos prontos, esperando a lista de vídeos |
| `js/catalogo.js` | Recebe os cursos, confere e calcula os pesos |
| `js/migracao.js` | Traz o progresso da versão anterior |
| `js/util.js` | Funções pequenas de data, texto e sorteio |
| `js/estado.js` | Salvar, carregar, exportar e importar |
| `js/progresso.js` | Porcentagem, próximo passo, foguinho, XP e conquistas |
| `js/constancia.js` | Dia mínimo, descanso, congeladores, retorno, consistência e plano |
| `js/memoria.js` | Resumos, revisões, vitórias, semana, marcos e carta |
| `js/recomendador.js` | Escolhe os exercícios |
| `js/pomodoro.js` | O relógio |
| `js/interface.js` | Ícones, gráficos, janelas e confete |
| `js/telas-plataforma.js` | Tela inicial, menu e painel da direita |
| `js/telas-mapa.js` | O mapa, os módulos e o aviso da nova porcentagem |
| `js/telas-estudo.js`, `js/telas-dados.js` | As outras telas do curso, estatísticas, conquistas e ajustes |
| `js/telas-constancia.js` | Próximo passo, avisos do topo, plano e arquivo de agenda |
| `js/telas-memoria.js` | Resumo do vídeo, revisões, vitórias, carta e página Diário |
| `js/efeitos.js` | Fundo, cartões, números e transições |
| `js/paleta.js` | A busca do `Ctrl + K` |
| `js/app.js` | Liga tudo: rotas, cliques e atalhos |
| `css/base.css`, `css/telas.css`, `css/constancia.css`, `css/memoria.css`, `css/efeitos.css` | Visual |
| `sw.js`, `manifest.webmanifest` | Instalação e modo sem internet |

Para entender o código, comece por `cursos/MODELO.js`, depois `js/util.js` e `js/progresso.js`.

## Preencher JavaScript e Git

Os dois já aparecem na tela inicial, sem nenhum vídeo. Abra `cursos/javascript.js` ou `cursos/git.js` e preencha `modulos` como no `MODELO.js`. Não mude o `id` deles.

**O mesmo conteúdo em dois cursos:** um módulo com `usar: 'javascript'` mostra os vídeos do curso de JavaScript. Marcar em um conta nos dois.

## Adicionar um curso

1. Na pasta `cursos`, copie `MODELO.js` e dê um nome, por exemplo `fastapi.js`.
2. Dentro dele, troque `id`, nome, cores, ícone e vídeos. Roadmap e exercícios são opcionais: apague o que não for usar.
3. Em `cursos/lista.js`, escreva `'javascript.js',` na lista `ARQUIVOS`.

Os pesos saem da importância de cada vídeo e já somam 100%. Se houver erro de digitação, o site avisa o arquivo e a linha, e os outros cursos continuam abrindo.

**Não mude o `id` de um vídeo que você já marcou.** É por ele que o site lembra do progresso.

## Mapa do Roadmap

O mapa é a primeira tela do curso de IA. Clique em um módulo para ver as fases dele, inclusive os que ainda estão mais à frente. Quando você marca um item inteiro, os exercícios daquele assunto passam a aparecer.

O botão *Continuar* segue a rota recomendada: Python até a Aula 23, os itens da fase 1, as fases 2 e 3 de LLMs, o resto do Python e os outros módulos. Você pode seguir em outra ordem.

Os exercícios com a etiqueta *Com IA de verdade* usam o Ollama, que roda no seu computador. A resposta muda a cada vez, então eles trazem uma lista do que conferir.

## Adicionar vídeos novos

Em `cursos/ia/curso.js`, copie uma linha da mesma seção e mude os campos. Dê um `id` novo, começando com `a` (aula) ou `e` (exercício). O código do YouTube é o que vem depois de `watch?v=` no link: dele saem o link e a miniatura. Os pesos são refeitos sozinhos. Só os que você editou à mão ficam como estão: nesse caso, use *Aulas > Editar pesos > Ajustar as somas*.

## Adicionar exercícios

Copie um bloco de `cursos/ia/exercicios.js`, cole no fim da lista e mude os campos. Dê um `id` novo. Em `requer`, coloque os assuntos que a pessoa precisa ter visto: é isso que libera o exercício.

## Se algo der errado

- **O progresso sumiu:** confira se está no mesmo navegador e endereço. Depois veja *Ajustes > Backup*: o site guarda cópias automáticas dos últimos dias em que foi usado.
- **Limpou os dados do navegador:** as cópias automáticas vão junto. Só o arquivo exportado salva.
- **O alarme não tocou:** com o navegador fechado, nenhum site consegue tocar. Ao voltar, o Pomodoro terminado é contado.
