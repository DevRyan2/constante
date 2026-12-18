/* =====================================================================
   DOCX: escreve um arquivo do Word no próprio navegador
   ---------------------------------------------------------------------
   Um .docx é um ZIP com alguns textos em XML. Aqui os arquivos entram no
   ZIP sem compressão, então não é preciso nenhuma biblioteca.
   Recebe o mesmo "modelo" do currículo (Curriculo.modelo, js/carreira.js).
   ===================================================================== */

const Docx = {
  tipo: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',

  /* ---------- ZIP sem compressão ---------- */
  crc(bytes) {
    this.tabela ||= Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
    let c = 0xFFFFFFFF;
    for (const b of bytes) c = this.tabela[(c ^ b) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  },
  // arquivos: [[nome, texto]] -> Blob
  zip(arquivos) {
    const partes = [], central = [], cod = new TextEncoder();
    let lugar = 0, tamanhoCentral = 0;
    // Números do ZIP: 2 ou 4 bytes, do menor para o maior.
    const cabeca = campos => { const b = new Uint8Array(campos.reduce((t, [, n]) => t + n, 0)), v = new DataView(b.buffer); let i = 0; for (const [valor, n] of campos) { if (n === 2) v.setUint16(i, valor, true); else v.setUint32(i, valor, true); i += n; } return b; };
    for (const [nome, texto] of arquivos) {
      const n = cod.encode(nome), dados = cod.encode(texto), crc = this.crc(dados);
      const comum = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [0x21, 2], [crc, 4], [dados.length, 4], [dados.length, 4], [n.length, 2], [0, 2]];   // 0x0800: nomes em UTF-8. 0x21: 01/01/1980
      partes.push(cabeca([[0x04034b50, 4], ...comum]), n, dados);
      const c = cabeca([[0x02014b50, 4], [20, 2], ...comum, [0, 2], [0, 2], [0, 2], [0, 4], [lugar, 4]]);
      central.push(c, n);
      tamanhoCentral += c.length + n.length;
      lugar += 30 + n.length + dados.length;
    }
    const fim = cabeca([[0x06054b50, 4], [0, 2], [0, 2], [arquivos.length, 2], [arquivos.length, 2], [tamanhoCentral, 4], [lugar, 4], [0, 2]]);
    return new Blob([...partes, ...central, fim], { type: this.tipo });
  },

  /* ---------- o documento ---------- */
  xml: t => String(t ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  criar(m) {
    const x = this.xml, links = [], W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    const r = (t, negrito = false) => `<w:r>${negrito ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
    const link = l => { if (!l.href) return r(l.texto); links.push(l.href); return `<w:hyperlink r:id="rLink${links.length}">${r(l.texto)}</w:hyperlink>`; };
    const p = (dentro, estilo = '', extra = '') => `<w:p><w:pPr>${estilo ? `<w:pStyle w:val="${estilo}"/>` : ''}${extra}</w:pPr>${dentro}</w:p>`;
    const juntos = lista => lista.map(link).join(r(' | '));
    const corpo = [p(r(m.nome || 'Currículo'), 'Title'), m.contato.length ? p(juntos(m.contato)) : ''];
    for (const s of m.secoes) {
      corpo.push(p(r(s.titulo), 'Heading1'));
      for (const b of s.blocos) {
        if (b.tipo === 'p') { corpo.push(p((b.rotulo ? r(`${b.rotulo}: `, true) : '') + r(b.texto))); continue; }
        corpo.push(p(r(b.titulo, true) + (b.sub ? r(` | ${b.sub}`) : '') + (b.periodo ? r(` | ${b.periodo}`) : ''), '', '<w:keepNext/>'));
        for (const l of b.linhas) corpo.push(p(r(l), 'ListBullet'));
        if (b.links.length) corpo.push(p(juntos(b.links)));
      }
    }
    const documento = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${corpo.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="907" w:bottom="850" w:left="907" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const estilo = (id, nome, ppr, rpr, base = true) => `<w:style w:type="paragraph" ${id === 'Normal' ? 'w:default="1" ' : ''}w:styleId="${id}"><w:name w:val="${nome}"/>${base ? '<w:basedOn w:val="Normal"/>' : ''}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
    const estilos = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="21"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault></w:docDefaults>
      ${estilo('Normal', 'Normal', '<w:spacing w:after="40" w:line="259" w:lineRule="auto"/>', '', false)}${estilo('Title', 'Title', '<w:spacing w:after="40"/>', '<w:b/><w:sz w:val="36"/>')}
      ${estilo('Heading1', 'heading 1', '<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="808080"/></w:pBdr><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="0"/>', '<w:b/><w:sz w:val="24"/>')}
      ${estilo('ListBullet', 'List Bullet', '<w:numPr><w:numId w:val="1"/></w:numPr><w:spacing w:after="20"/>', '')}</w:styles>`;
    const numeros = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="284" w:hanging="227"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', topo = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', REL = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"', CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
    return this.zip([
      ['[Content_Types].xml', `${topo}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${CT}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${CT}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${CT}.numbering+xml"/></Types>`],
      ['_rels/.rels', `${topo}<Relationships ${REL}><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`],
      ['word/document.xml', documento],
      ['word/styles.xml', estilos],
      ['word/numbering.xml', numeros],
      ['word/_rels/document.xml.rels', `${topo}<Relationships ${REL}><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/numbering" Target="numbering.xml"/>${links.map((l, i) => `<Relationship Id="rLink${i + 1}" Type="${R}/hyperlink" Target="${x(l)}" TargetMode="External"/>`).join('')}</Relationships>`],
    ]);
  },
};
