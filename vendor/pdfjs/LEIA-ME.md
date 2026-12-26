# PDF.js 6.5.438 (Mozilla, licença Apache 2.0)

Mostra as provas do Cederj dentro da página, no celular e onde o navegador não tem leitor de PDF. Quem usa: `js/cederj-leitor.js`.

Origem: pacote oficial `pdfjs-dist` 6.5.438 do npm, sem nenhuma alteração.

- `pdf.min.mjs` e `pdf.worker.min.mjs`: a biblioteca (versão "legacy", para navegadores mais antigos).
- `fontes/`: as fontes padrão que muitos PDFs não trazem (Foxit e Liberation, licenças na pasta).
- `wasm/`: imagens de PDFs digitalizados e cores (licenças na pasta). Só baixa se o PDF precisar.

Para trocar de versão: troque os arquivos, a versão em `js/cederj-leitor.js` (`versao`) e a de `CAIXA_LEITOR` no `sw.js`.
