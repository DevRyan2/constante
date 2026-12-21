# Pasta de cursos

Cada curso é um arquivo, ou alguns, desta pasta. A ordem em que eles carregam está em `lista.js`.

| Curso | Onde fica | De onde vem o conteúdo |
| --- | --- | --- |
| Engenharia de IA | `ia/` | próprio |
| Python | `python.js` | lê o módulo Python do curso de IA |
| Git e GitHub | `git*.js` | próprio |
| JavaScript | `javascript*.js` | próprio: 33 vídeos em 6 módulos |
| Inglês (cartões) | `ingles/deck/` + `js/ingles-*.js` | deck próprio, gerado por `ferramentas/gerar-deck.py` |

## Três jeitos de fazer um curso

1. **Com vídeos próprios:** copie `MODELO.js`. O passo a passo está em *Adicionar um curso*, no LEIA-ME da pasta principal.
2. **Com um módulo emprestado:** um módulo com `usar: 'javascript'` mostra os vídeos do outro curso. Marcar em um marca nos dois.
3. **Com parte do conteúdo de outro curso:** use `fonte`, como em `python.js`. O que é igual aparece feito nos dois, e cada curso tem a própria barra.

## Como funciona um curso com `fonte`

O arquivo não tem vídeos nem exercícios: ele aponta para as seções do curso de origem.

```js
registrarCurso({
  id: 'py',
  fonte: 'ia',
  modulos: [
    { id: 'fundamentos', nome: 'Fundamentos', icone: 'iniciar', descricao: '…', secoes: [
      { de: 'Estruturas Condicionais', nota: 'if / elif / else' },   // "de" é o nome da seção na origem
    ] },
  ],
  semFalarDe: [/LLM|prompt/i],      // exercício com estas palavras não entra
  manter: ['extensao-do-arquivo'],  // ids que entram mesmo assim
  chefoes: { objetos: { de: 'python', resumo: '…' } },   // só os textos que mudam
});
```

- **Corrigir um texto:** mude no curso de origem. O outro acompanha.
- **Vídeo novo:** se entrar no fim de uma seção da origem, aparece aqui sozinho.
- **Mudou o nome de uma seção na origem?** Mude também o `de`. O site avisa o dono se não achar.
- **Exercícios:** entram só os que pedem assuntos ensinados neste curso.

### O que é separado e o que é compartilhado

| Separado em cada curso | O mesmo nos dois cursos |
| --- | --- |
| porcentagem, mapa, previsão, checklist | feito ou não: vídeo, tópico, exercício, desafio e chefão |
| prática obrigatória (só conta o que foi visto ali) | anotação, resumo, revisões e minuto em que parou |
| peso das aulas e conquistas do curso | link e duração |

O que é igual fica salvo uma vez só, na ficha do curso de origem. O campo `em` do vídeo guarda em qual curso ele foi concluído de verdade.

**XP, conquistas gerais e totais contam uma vez só:** o mesmo vídeo, tópico, exercício, desafio ou chefão feito nos dois cursos vale pela primeira vez. As regras estão em `js/reuso.js`.

## O curso de cartões (Inglês)

É de outro tipo (`tipo: 'cartoes'`) e não passa por `registrarCurso`. Ele não tem módulos nem vídeos, e não entra em `Catalogo.cursos`. O objeto do curso é `CursoIngles` (`js/ingles-deck.js`), e `ehCursoCartoes(curso)` separa as telas dele (`TELAS_INGLES`) das telas dos cursos de vídeo.

- `ingles/deck/indice.json`: versão do deck, total, campos públicos, um resumo (hash) por nível e os IDs que saíram (`removidos`).
- `ingles/deck/a1.json` … `b2.json`: os cartões em colunas (`campos` + uma lista por cartão). São gerados por `ferramentas/gerar-deck.py`. Não edite à mão.
- `ingles/deck/colecoes.json`, `slang.json` e `phrasal.json`: as coleções Slang (IDs `SL0001`…, por Tier) e Phrasal verbs (IDs `PV0001`…, por nível), geradas por `ferramentas/gerar-colecoes.py`. O índice traz as contagens, o resumo (hash) e a versão de cada coleção, e os IDs vulgares ou ofensivos. A coleção de um cartão sai do prefixo do ID (`SL`, `PV`, o resto é vocabulário).
- O bloco `colecoes` (versão 3 dos dados do Inglês) guarda o filtro "O que estudar", os atalhos, os limites por coleção, "irmãs" e "esconder vulgar". Ele vai junto no backup e na nuvem. O filtro nunca muda o estado de um cartão.
- O progresso não fica nos dados dos cursos (`constante:plataforma`): fica numa gaveta só dele, `constante:ingles`, guardada no formato compacto descrito em `js/ingles-dados.js`. É guardado por **ID do cartão** (`ENG-000123`), nunca pela posição.
- O estado de cada cartão pode ser `ativo`, `suspenso` ou `conhecido` ("já sei", com `sabe`: `b` botão, `t` teste, `c` conferido). O bloco `nivel` (versão 2 dos dados) guarda o teste de nível: nível inicial, níveis conhecidos por estimativa, histórico e o que desfazer. O teste (`js/ingles-teste.js`) usa só o deck público: `Word`, `Example_EN`, o significado curto, `classe`, `sinonimos` e a ordem de frequência. O deck nunca muda: só o estado de quem estuda.
- A voz é a do próprio navegador (`js/voz-ingles.js`), sem serviço de fora. O que ela lê sai do deck: `Word`, `Example_EN` e, na Produção, a `Cloze_Sentence` com a `Cloze_Answer` no lugar dos buracos (`_____`, com ou sem letra de dica). Uma resposta em duas partes usa `...` ("look ... up"). Se a resposta não encaixar nos buracos, a voz lê o `Example_EN`. Nunca lê os campos em português. As vozes mais naturais (e de graça) estão no Microsoft Edge e no Google Chrome.

## Menus e abas de um curso (automático)

Um curso novo não precisa mexer em menu. No modo *Mostrar tudo* (o de sempre), as abas do curso são as de `abasDo(curso)`, como sempre foram. No **modo simples** (`js/descoberta.js`), o curso mostra *Hoje*, *Aulas* e *Mapa*; *Exercícios*, *Estatísticas* e *Conquistas* ficam no *Mais* e no Ctrl+K (a lista `FUNCOES`, em `js/funcoes.js`, diz quais). Nenhuma aba é trancada: o endereço (`#/<id>/exercicios`) abre sempre.

## Tag e insígnias de cada curso (automático)

Todo curso com conteúdo (e o Inglês) ganha sozinho, sem mexer em nada:

- **uma tag** com o nome curto do curso, ganha com 10% do curso;
- **5 insígnias:** Bronze (10%), Prata (25%), Ouro (50%), Platina (75%) e Diamante (100%), pela mesma barra de progresso que a pessoa vê.

Os ids ficam `curso-<id>` (a tag) e `<id>-bronze` … `<id>-diamante` (as insígnias). Por isso o `id` do curso deve ter só letras minúsculas, números e hífen. O código está em `js/perfil-selos.js` (`Selos.cursos`).

Campos opcionais no `registrarCurso`:

- `sigla`: o texto da tag, por exemplo `'JS'`. Sem ela, vale o nome (se for curto) ou o id em maiúsculas.
- `simbolo`: um dos desenhos de `ICONES_SELO`, por exemplo `'chaves'`. Sem ele, o símbolo vem do nome do curso: balão (idiomas), ramos (Git), circuito (IA), colchetes (Python), cilindro (banco de dados), chaves (JavaScript), código (outras linguagens) ou livro.

A cor da tag vem das cores do curso. Se ela não for legível nos dois temas, o site usa uma cor do catálogo.

**Nunca use o logo de verdade de uma tecnologia** (Python, Git, JavaScript, C#…). Os símbolos são desenhos genéricos e próprios.


Estilos de letra (`dados/estilos-letra.json`), molduras (`decoracoes/`, feitas por `ferramentas/decoracoes.py`) e presentes exclusivos (`js/exclusivos.js`) são do site inteiro, não de um curso: um curso novo não precisa mexer neles. Nenhum deles muda XP, progresso ou conquistas do curso.

## Nunca faça

- Mudar a ordem ou apagar linhas de um curso em uso. O progresso é guardado pela posição (`a01`, `a02`…).
- Mudar o `id` de um curso, vídeo, módulo ou chefão já publicado.
- Mudar o `ID` de um cartão do Inglês já publicado, ou reaproveitar o ID de um cartão que saiu: o progresso é guardado pelo ID.
- Usar o id `python`: era o nome antigo do curso de IA, e links e backups antigos ainda apontam para ele. Por isso o curso Python é `py`.
