# Pasta de cursos

Cada curso é um arquivo, ou alguns, desta pasta. A ordem em que eles carregam está em `lista.js`.

| Curso | Onde fica | De onde vem o conteúdo |
| --- | --- | --- |
| Engenharia de IA | `ia/` | próprio |
| Python | `python.js` | lê o módulo Python do curso de IA |
| Git e GitHub | `git*.js` | próprio |
| JavaScript | `javascript*.js` | ainda sem vídeos (*Em breve*) |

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

## Nunca faça

- Mudar a ordem ou apagar linhas de um curso em uso. O progresso é guardado pela posição (`a01`, `a02`…).
- Mudar o `id` de um curso, vídeo, módulo ou chefão já publicado.
- Usar o id `python`: era o nome antigo do curso de IA, e links e backups antigos ainda apontam para ele. Por isso o curso Python é `py`.
