/* =====================================================================
   DESENHOS DAS CONQUISTAS (SVG embutido, sem imagens de fora)
   ---------------------------------------------------------------------
   Cada conquista = moldura do nível + desenho central + (às vezes) um número.
     moldura -> hexágono. Rara ganha um anel por dentro, Épica ganha gemas,
                Lendária ganha coroa e faíscas.
     desenho -> um dos desenhos de DESENHOS, abaixo (caixa de 32 x 32).
     número  -> a meta da conquista (7, 30, 100...), quando ela é uma marca.
   As cores vêm do CSS (.desenho-conquista em css/constancia.css): seguem o
   nível, o tema claro/escuro e o estado (ganha, bloqueada, secreta).

   PARA UMA CONQUISTA NOVA: escreva uma linha em DESENHO_DA_CONQUISTA,
       'id-da-conquista': 'nome-do-desenho',
   ou passe { desenho: 'nome-do-desenho' } ao criar a conquista. Sem nada,
   ela usa o desenho do grupo (veja desenhoPara, no fim).
   ===================================================================== */

// Biblioteca: 40 desenhos originais, em traço (currentColor), numa caixa de 32 x 32.
const DESENHOS = {
  chama: '<path d="M16 4c1 5 8 8 8 15a8 8 0 0 1-16 0c0-3.400 1.600-5.600 3.200-7.200.4 2 1.400 3 2.800 3.400C13.600 11 14 7.400 16 4z"/><path d="M16 19c.6 2.200 3.400 3.400 3.400 6a3.400 3.400 0 0 1-6.800 0c0-1.800 1-3 2-3.800" opacity=".7"/>',
  'chama-dupla': '<path d="M12 6c.8 4 6 6 6 11.500a6 6 0 0 1-12 0c0-2.600 1.300-4.200 2.400-5.400.4 1.500 1.100 2.300 2.200 2.600C10.200 11.700 10.500 8.800 12 6z"/><path d="M22 10c.6 3 4.500 4.500 4.500 9a4.500 4.500 0 0 1-9 0c0-2 1-3.200 1.800-4 .3 1.100.8 1.700 1.600 1.900-.2-2.700.1-4.900 1.100-6.900z" opacity=".75"/>',
  faisca: '<path d="M16 3l2.600 9.400L28 15l-9.400 2.600L16 27l-2.600-9.400L4 15l9.400-2.600z"/><path d="M26 4l.8 2.200L29 7l-2.200.8L26 10l-.8-2.200L23 7l2.200-.8z" opacity=".7"/>',
  relogio: '<circle cx="16" cy="16" r="11"/><path d="M16 9v7l5 3"/><path d="M16 5v1.500M27 16h-1.500M16 27v-1.500M5 16h1.500" opacity=".6"/>',
  ampulheta: '<path d="M9 4h14M9 28h14"/><path d="M10 4c0 6 12 6 12 12S10 22 10 28"/><path d="M22 4c0 6-12 6-12 12s12 6 12 12"/><path d="M13 25h6" opacity=".7"/>',
  cronometro: '<circle cx="16" cy="18" r="10"/><path d="M13 4h6M16 4v4M16 18l4-4M24.500 9.500l1.800-1.800"/>',
  livro: '<path d="M4 7c4-1.500 8-1.500 12 1v18c-4-2.500-8-2.500-12-1z"/><path d="M28 7c-4-1.500-8-1.500-12 1v18c4-2.500 8-2.500 12-1z"/><path d="M7 12c2.500-.6 4.500-.4 6 .4M7 16c2.500-.6 4.500-.4 6 .4M25 12c-2.500-.6-4.500-.4-6 .4" opacity=".6"/>',
  caderno: '<rect x="7" y="4" width="19" height="24" rx="2.500"/><path d="M11 4v24"/><path d="M15 10h7M15 14h7M15 18h5" opacity=".7"/><path d="M5 9h4M5 15h4M5 21h4"/>',
  lapis: '<path d="M6 26l2-7L21 6a2.800 2.800 0 0 1 4 4L12 23z"/><path d="M18 9l4 4M8 19l4 4"/><path d="M6 26l3.500-1" opacity=".7"/>',
  lampada: '<path d="M12 21c0-3-4-5-4-10a8 8 0 0 1 16 0c0 5-4 7-4 10"/><path d="M12 24h8M13 27.500h6"/><path d="M16 21v-6l-2-2M16 15l2-2" opacity=".7"/>',
  'nuvem-ideia': '<path d="M9 22a5 5 0 0 1-.6-10 7 7 0 0 1 13.400-2A5.500 5.500 0 0 1 23 22z"/><circle cx="8" cy="26" r="1.600"/><circle cx="4.500" cy="29" r="1"/><path d="M14 16h6" opacity=".7"/>',
  foguete: '<path d="M16 3c5 4 6.500 10 5 17h-10C9.500 13 11 7 16 3z"/><circle cx="16" cy="12" r="2.500"/><path d="M11 17l-4 5 4.500-.5M21 17l4 5-4.500-.5"/><path d="M14 23l2 5 2-5" opacity=".75"/>',
  trofeu: '<path d="M10 4h12v7a6 6 0 0 1-12 0z"/><path d="M10 7H5.500a4.500 4.500 0 0 0 5 5M22 7h4.500a4.500 4.500 0 0 1-5 5"/><path d="M16 17v5M11 27h10M12 27a4 4 0 0 1 8 0"/>',
  medalha: '<path d="M10 3l4 9M22 3l-4 9"/><circle cx="16" cy="20" r="8"/><path d="M16 15.500l1.400 2.900 3.100.4-2.300 2.200.6 3.100-2.800-1.500-2.800 1.500.6-3.100-2.300-2.200 3.100-.4z" opacity=".85"/>',
  estrela: '<path d="M16 3.500l3.800 7.900 8.600 1.200-6.300 6 1.500 8.600L16 23.100l-7.600 4.100 1.500-8.600-6.300-6 8.600-1.200z"/>',
  coroa: '<path d="M5 24l-1-14 7 6 5-9 5 9 7-6-1 14z"/><path d="M5 28h22"/><circle cx="16" cy="19" r="1.800" opacity=".75"/>',
  chave: '<circle cx="10" cy="16" r="6"/><circle cx="10" cy="16" r="2" opacity=".6"/><path d="M16 16h12M24 16v4M28 16v3"/>',
  cadeado: '<rect x="7" y="14" width="18" height="14" rx="3"/><path d="M11 14v-4a5 5 0 0 1 10 0v4"/><path d="M16 20v3" opacity=".75"/>',
  interrogacao: '<path d="M11 11a5 5 0 1 1 7 4.600c-1.300.6-2 1.700-2 3.200V20"/><circle cx="16" cy="25.500" r="1.400"/>',
  ferramenta: '<path d="M20 4a7 7 0 0 0-6.300 9.600L4.500 22.800a2.700 2.700 0 0 0 3.800 3.800l9.200-9.200A7 7 0 0 0 27 11l-4 1.500-2.600-2.500L22 6z"/>',
  engrenagem: '<circle cx="16" cy="16" r="4.500"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.800 6.800l2.800 2.800M22.400 22.400l2.800 2.800M6.800 25.200l2.800-2.800M22.400 9.600l2.800-2.800"/><circle cx="16" cy="16" r="9" opacity=".6"/>',
  python: '<g transform="scale(1.333)"><path d="M8.5 12H6a2.5 2.5 0 0 1-2.5-2.500v-1A2.5 2.5 0 0 1 6 6h2.500V5.500A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.500V9a3 3 0 0 1-3 3h-4z"/><path d="M15.5 12H18a2.5 2.5 0 0 1 2.5 2.500v1A2.5 2.5 0 0 1 18 18h-2.500v.5A2.5 2.5 0 0 1 13 21h-2a2.5 2.5 0 0 1-2.5-2.500V15a3 3 0 0 1 3-3h4z"/><path d="M11.5 6h.01M12.5 18h.01"/></g>',
  // Uma janela de navegador com chaves de código: desenho próprio, sem logo de ninguém.
  'codigo-web': '<rect x="3.500" y="5" width="25" height="22" rx="3"/><path d="M3.500 11h25M7 8h.1M10 8h.1"/><path d="M13 14.500c-2 0-1 4-3 4.500 2 .5 1 4.500 3 4.500M19 14.500c2 0 1 4 3 4.500-2 .5-1 4.500-3 4.500" opacity=".85"/>',
  ramo: '<circle cx="9" cy="6" r="3"/><circle cx="9" cy="26" r="3"/><circle cx="23" cy="10" r="3"/><path d="M9 9v14M23 13c0 6-14 3.500-14 10"/>',
  alvo: '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7.500" opacity=".75"/><circle cx="16" cy="16" r="3"/><path d="M16 16l10-10M22 6h4v4" opacity=".9"/>',
  raio: '<path d="M18 3L7 18h8l-2 11 12-16h-8z"/>',
  montanha: '<path d="M3 27l9-14 5 7 3-4 9 11z"/><path d="M20 16V5l6 2.500-6 2.500" opacity=".85"/>',
  bandeira: '<path d="M8 29V4"/><path d="M8 5c5-3 9 3 16 0v11c-7 3-11-3-16 0" /><path d="M8 29h6" opacity=".7"/>',
  calendario: '<rect x="5" y="7" width="22" height="20" rx="3"/><path d="M10 4v6M22 4v6M5 13h22"/><path d="M11 20l3 3 6-6" opacity=".85"/>',
  sol: '<circle cx="16" cy="16" r="5.500"/><path d="M16 3v3.500M16 25.500V29M3 16h3.500M25.500 16H29M6.800 6.800l2.500 2.500M22.700 22.700l2.500 2.500M6.800 25.200l2.500-2.500M22.700 9.300l2.500-2.500"/>',
  lua: '<path d="M25 20A11 11 0 0 1 12 5a11 11 0 1 0 13 15z"/><path d="M22 6l.7 1.600 1.600.7-1.600.7-.7 1.600-.7-1.600-1.600-.7 1.600-.7z" opacity=".75"/>',
  fenix: '<path d="M16 28V15"/><path d="M16 17c-2-6-7-8-12-8 2 4 5 7 12 8z"/><path d="M16 17c2-6 7-8 12-8-2 4-5 7-12 8z"/><path d="M16 15c-1.500-4 0-8 0-11 0 3 1.500 7 0 11z" opacity=".8"/><path d="M12 28c1-2 2.500-3 4-3s3 1 4 3" opacity=".7"/>',
  coracao: '<path d="M16 27C6 20 4 15.500 4 11.500A6 6 0 0 1 16 9a6 6 0 0 1 12 2.500C28 15.500 26 20 16 27z"/>',
  escudo: '<path d="M16 3l11 4v8c0 7-5 11.500-11 14C10 26.500 5 22 5 15V7z"/><path d="M11 16l3.500 3.500L21 13" opacity=".85"/>',
  mapa: '<path d="M4 8l7-3 10 3 7-3v19l-7 3-10-3-7 3z"/><path d="M11 5v19M21 8v19" opacity=".7"/><path d="M14 15c1.500 0 1.500 2 3 2s2-2 3-1" opacity=".8"/>',
  bussola: '<circle cx="16" cy="16" r="12"/><path d="M20.500 11.500L18 18l-6.500 2.500L14 14z"/><circle cx="16" cy="16" r="1.200" opacity=".8"/>',
  broto: '<path d="M16 28V15"/><path d="M16 17c0-5-4-8-9-8 0 5 4 8 9 8z"/><path d="M16 14c0-4 3.500-7 8-7 0 4.500-3.500 7-8 7z"/><path d="M10 28h12" opacity=".7"/>',
  arvore: '<path d="M16 29V18"/><path d="M16 4a8 8 0 0 0-7 11.800A6 6 0 0 0 12 25h8a6 6 0 0 0 3-9.200A8 8 0 0 0 16 4z"/><path d="M16 21l-3-3M16 19l3-3" opacity=".7"/>',
  envelope: '<rect x="4" y="8" width="24" height="17" rx="2.500"/><path d="M4.500 9l11.500 9 11.500-9"/><path d="M22 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" opacity=".75"/>',
  lista: '<path d="M13 9h14M13 16h14M13 23h10"/><path d="M4 9l2 2 3.500-3.500M4 16l2 2 3.500-3.500M4 23l2 2 3.500-3.500"/>',
  diamante: '<path d="M9 5h14l5 7-12 16L4 12z"/><path d="M4 12h24M12 5l-3 7 7 16 7-16-3-7" opacity=".7"/>',
  'chefao-python': '<path d="M9 28h13a5 5 0 0 0 0-10H12a4.500 4.500 0 0 1 0-9h7"/><path d="M19 9c0-3 2.500-5 5-5s4 1.800 4 4-1.800 4-4 4c-3 0-5-1-5-3z"/><circle cx="24" cy="7.500" r=".9"/><path d="M28 9l2.500 1.500M9 28l-4-2" opacity=".8"/><path d="M13 13.500h7M12 23.500h9" opacity=".6"/>',
  'chefao-banco': '<ellipse cx="13" cy="8" rx="9" ry="3.500"/><path d="M4 8v15c0 2 4 3.500 9 3.500M22 8v5M4 13c0 2 4 3.500 9 3.500M4 18c0 2 4 3.500 9 3.500"/><path d="M22.500 15l6.500 2.500v4.500c0 4-3 6.300-6.500 7.500-3.500-1.200-6.500-3.500-6.500-7.500v-4.500z"/><path d="M19.500 22l2.200 2.200 4-4.200" opacity=".85"/>',
  'carreira-curriculo': '<path d="M8 4h12l5 5v19H8z"/><path d="M20 4v5h5"/><path d="M12 10h4M12 14.500h9M12 18.500h6" opacity=".75"/><path d="M14 23.500l2 2 4.500-4.500"/>',
  'carreira-projeto': '<rect x="4" y="6" width="24" height="18" rx="2.500"/><path d="M4 11h24M7.500 8.500h.1M10.500 8.500h.1"/><path d="M12 14.500l-3 3 3 3M20 14.500l3 3-3 3" opacity=".8"/><path d="M17.300 14l-2.600 7M11 28h10"/>',
  'chefao-git': '<circle cx="8" cy="25" r="3"/><circle cx="16" cy="15" r="3"/><circle cx="26" cy="22" r="3"/><path d="M8 22V13M9.500 22.500L14 17.300M19 16c4 .5 6 1.500 6.700 3"/><path d="M9 11L8 4l4.500 3L16 3l3.500 4L24 4l-1 7z"/><path d="M12 9.200h8" opacity=".7"/>',
  'chefao-javascript': '<path d="M10 6L9 2.500l4 2L16 2l3 2.500 4-2L22 6z"/><rect x="3.500" y="8" width="25" height="21" rx="3"/><path d="M3.500 13h25"/><path d="M7 10.500h.1M10 10.500h.1"/><path d="M13 16c-2 0-1 4-3 4.500 2 .5 1 4.500 3 4.500M19 16c2 0 1 4 3 4.500-2 .5-1 4.500-3 4.500" opacity=".85"/>',
  cartas: '<rect x="4" y="9" width="15" height="19" rx="2" opacity=".55" transform="rotate(-12 11 18)"/><rect x="12" y="5" width="15" height="20" rx="2"/><path d="M16 11h7M16 15h5M16 19h6" opacity=".8"/>',
  balao: '<path d="M6 6h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H14l-6 5v-5H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M10 18l3.500-8 3.500 8M11.300 15h4.400"/><path d="M21 10v8M19 14h4" opacity=".8"/>',
  globo: '<circle cx="16" cy="16" r="12"/><path d="M4 16h24M16 4c4 4 4 20 0 24M16 4c-4 4-4 20 0 24"/><path d="M6.500 9.500h19M6.500 22.500h19" opacity=".7"/>',
  // As 11 conquistas do Vestibular Cederj: alguém subindo o primeiro degrau, a semana com 7 marcas, uma fatia, tijolos, a folha com linhas,
  // a curva do log, o cartão-resposta, meio círculo, a barra que passa da linha, o pico com bandeira e o capelo.
  'cederj-passo': '<path d="M3 28h9v-6h9v-6h8"/><circle cx="9" cy="6" r="2.800"/><path d="M9 9v6l4.500 2.500V22M9 15l-3 6M9 11l5 2" opacity=".85"/>',
  'cederj-semana': '<rect x="4" y="6" width="24" height="21" rx="3"/><path d="M10 3.500v5M22 3.500v5"/><path d="M9.500 15h.1M14 15h.1M18.500 15h.1M23 15h.1M9.500 20.500h.1M14 20.500h.1" stroke-width="3.400"/><path d="M18 20.500l2 2 4-4" opacity=".85"/>',
  'cederj-fracao': '<path d="M14 6a11 11 0 1 0 11 11H14z"/><path d="M14 17L6.500 9.500M14 17v11M14 17l7.800 7.800" opacity=".6"/><path d="M18 3v10h10A10 10 0 0 0 18 3z"/>',
  'cederj-base': '<path d="M3 28h26v-6H3zM7 22v-6h18v6M12 28v-6M20 28v-6M16 22v-6"/><path d="M11 9l3.500 3.500L21.500 5" opacity=".85"/>',
  'cederj-linhas': '<path d="M20 28H5V4h16v7"/><path d="M9 9h8M9 13.500h7M9 18h5M9 22.500h4" opacity=".7"/><path d="M27.500 10.500l2 2L19 25l-3.500 1.500L17 23z"/>',
  'cederj-log': '<path d="M5 3v25h24"/><path d="M8.500 27C9 14 15 8.500 28 7"/><path d="M14 27V14M21 27V9" opacity=".5" stroke-dasharray="1.500 3"/>',
  'cederj-prova': '<rect x="5" y="3.500" width="22" height="25" rx="3"/><path d="M10 10h.1M10 16h.1M10 22h.1"/><circle cx="16" cy="10" r="1.700"/><circle cx="21.500" cy="10" r="1.700" fill="currentColor"/><circle cx="16" cy="16" r="1.700" fill="currentColor"/><circle cx="21.500" cy="16" r="1.700"/><circle cx="16" cy="22" r="1.700"/><circle cx="21.500" cy="22" r="1.700" fill="currentColor"/>',
  'cederj-metade': '<circle cx="16" cy="16" r="12"/><path d="M16 4a12 12 0 0 0 0 24z" fill="currentColor" fill-opacity=".4"/><path d="M20.500 11.500h3M20.500 16h4M20.500 20.500h3" opacity=".7"/>',
  'cederj-acima': '<path d="M3 28h26"/><path d="M6 28v-6h4v6M14 28V18h4v10M22 28V5h4v23"/><path d="M3 13h16" stroke-dasharray="2 3.500" opacity=".85"/>',
  'cederj-pico': '<path d="M2.500 28L13 11l5.500 8.500L22 15l7.500 13z"/><path d="M13 11V3l7 2.600-7 2.600"/><path d="M9 17.500l2.500 2 2-2 2.700 2" opacity=".7"/>',
  'cederj-fim': '<path d="M16 4L2.500 10 16 16l13.500-6z"/><path d="M8 12.800V19c4.500 3.500 11.500 3.500 16 0v-6.200M28 11v8"/><path d="M10.500 26l3.500 3 7.500-6" opacity=".85"/>',
  'quimfis-passo': '<path d="M12 4h8M13.500 4v8L6 25a2 2 0 0 0 1.800 3h16.400a2 2 0 0 0 1.800-3l-7.500-13V4"/><path d="M9.500 20h13l3 5.500a1 1 0 0 1-.9 1.500H7.400a1 1 0 0 1-.9-1.500z" fill="currentColor" fill-opacity=".4" stroke="none"/><path d="M14 23.500h.1M18.500 22h.1" stroke-width="2.800"/>',
  'quimfis-semana': '<rect x="4" y="6" width="24" height="21" rx="3"/><path d="M10 3.500v5M22 3.500v5M4 12h24" /><path d="M9.500 19.500l4 4 9-8" opacity=".85"/>',
  'quimfis-prefixo': '<path d="M3 11h26v10H3z"/><path d="M8 11v5M13 11v3.500M18 11v5M23 11v3.500"/><path d="M6 26h20M9 23.500L6 26l3 2.500M23 23.500l3 2.500-3 2.500" opacity=".7"/>',
  'quimfis-diagonal': '<path d="M25 4L7 22M25 13L13 25M16 4L7 13"/><path d="M7 17v5h5M13 20v5h5M7 8v5h5" opacity=".8"/>',
  'quimfis-ligacao': '<circle cx="11" cy="16" r="8"/><circle cx="21" cy="16" r="8"/><path d="M16 13.500h.1M16 18.500h.1" stroke-width="3.400"/>',
  'quimfis-teste': '<rect x="6" y="4" width="20" height="25" rx="2.500"/><path d="M11 11l1.800 1.800L16 9.500M11 19l1.800 1.800L16 17.500M19 11.500h3M19 19.500h3"/><path d="M11 25.500h11" opacity=".6"/>',
  'quimfis-fim': '<path d="M12.500 13.500L9 10M19.500 13.500L23 10M16 20v4"/><circle cx="16" cy="15.500" r="5" fill="currentColor" fill-opacity=".4"/><circle cx="7" cy="8" r="3"/><circle cx="25" cy="8" r="3"/><circle cx="16" cy="27" r="3"/>',
  escada: '<path d="M4 27h6v-6h6v-6h6V9h6"/><path d="M22 5l4 0 0 4" opacity=".8"/><path d="M26 5l-5 5" opacity=".8"/>',
};

// Ícones da moldura que mudam com o nível (fora da caixa do desenho).
const COROA_LENDARIA = '<path class="dc-coroa" d="M21 9.500l-2-6.500 6.500 3.500L32 1l6.500 5.500L45 3l-2 6.500z"/>';
const FAISCAS_LENDARIA = '<path class="dc-faisca" d="M5 14l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500L1.500 17.500l2.500-1zM59 44l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>';
const GEMAS_EPICA = '<path class="dc-gema" d="M32 6.500l2.200 2.700L32 11.900l-2.200-2.700zM9.500 45l2.700.6-.6 2.700-2.700-.6zM54.500 45l-.6 2.700-2.700.6.6-2.700z"/>';

// Uma linha por conquista: qual desenho ela usa. Conquistas novas: escreva aqui.
const DESENHO_DA_CONQUISTA = {
  'seq-1': 'faisca', 'seq-3': 'chama', 'seq-7': 'chama', 'seq-14': 'chama-dupla', 'seq-21': 'broto', 'seq-30': 'chama-dupla',
  'seq-60': 'calendario', 'seq-66': 'arvore', 'seq-100': 'escudo', 'seq-365': 'sol',
  'listas-7': 'lista', 'listas-30': 'lista', 'descanso-saudavel': 'lua',
  'semana-1': 'calendario', 'semana-4': 'calendario', 'semana-12': 'montanha',
  'nunca-duas-vezes': 'escada', 'volta-por-cima': 'montanha', fenix: 'fenix', 'dia-dificil': 'coracao', sobrevivente: 'escudo',
  'pomo-1': 'cronometro', 'pomo-100': 'cronometro', 'foco-profundo': 'alvo', 'sem-distracao': 'raio', 'hora-marcada': 'relogio',
  'horas-1': 'ampulheta', 'horas-10': 'ampulheta', 'horas-50': 'relogio', 'horas-100': 'relogio', 'horas-250': 'montanha', 'horas-500': 'diamante', 'horas-1000': 'coroa',
  'videos-10': 'foguete', 'videos-50': 'foguete', 'videos-100': 'medalha', 'modulos-3': 'mapa',
  'resumo-1': 'lapis', 'resumo-20': 'caderno', 'revisao-1': 'lampada', 'revisao-50': 'lampada', 'memoria-longa': 'nuvem-ideia', 'memoria-longa-20': 'nuvem-ideia',
  'maos-na-massa': 'ferramenta', construtor: 'engrenagem', 'obra-completa': 'montanha', praticante: 'alvo', relampago: 'raio', automatizador: 'engrenagem',
  'portfolio-vivo': 'estrela', 'projeto-de-fase': 'bandeira', 'vitrine-cheia': 'coroa', turbinado: 'raio',
  'carreira-curriculo': 'carreira-curriculo', 'carreira-projeto': 'carreira-projeto',
  'caderno-1': 'caderno', 'caderno-10': 'livro', 'caderno-em-dia': 'lista',
  'ingles-cartao-1': 'cartas', 'ingles-palavras-100': 'balao', 'ingles-palavras-500': 'balao', 'ingles-palavras-1000': 'coroa', 'ingles-dias-7': 'cartas', 'ingles-a1': 'globo',
  planejador: 'bussola', 'meu-porque': 'coracao', 'aprendi-7': 'caderno', 'aprendi-30': 'livro', 'domingo-4': 'calendario', carta: 'envelope', 'carta-aberta': 'chave',
};
// Conquistas de cada curso: o final do id decide o desenho. "Primeiro Vídeo" usa o desenho do curso (campo desenho no arquivo do curso).
const DESENHO_DO_CURSO = { 'video-1': null, 'pct-25': 'bandeira', 'pct-50': 'bandeira', 'pct-75': 'bandeira', 'pct-100': 'trofeu', 'trilha-25': 'mapa', 'trilha-100': 'bussola', 'notas-10': 'caderno' };

function desenhoPara(id) {
  if (DESENHO_DA_CONQUISTA[id]) return DESENHO_DA_CONQUISTA[id];
  for (const curso of Object.values(Catalogo.cursos)) {
    if (!id.startsWith(`${curso.id}-`)) continue;
    const resto = id.slice(curso.id.length + 1);
    if (resto.startsWith('mod-')) return 'medalha';
    if (resto in DESENHO_DO_CURSO) return DESENHO_DO_CURSO[resto] || curso.desenho || 'foguete';
  }
  return 'trofeu';
}

// O número que aparece embaixo, quando a conquista é uma marca: 7, 30, 1k...
const numeroDoDesenho = c => !c.meta || c.meta < 2 || c.unidade?.startsWith('%') ? '' : c.meta >= 1000 ? `${c.meta / 1000}k` : String(c.meta);

// O desenho completo de uma conquista. A secreta ainda não ganha mostra só a interrogação, sem revelar nada.
function desenhoConquista(c) {
  const secreta = c.surpresa && !c.ganhou, nivel = secreta ? 0 : c.raridade, nome = secreta ? 'interrogacao' : (c.desenho || desenhoPara(c.id));
  const numero = secreta ? '' : numeroDoDesenho(c);
  const hex = 'M32 8 55 21v24L32 58 9 45V21z';
  return `<svg class="desenho-conquista nivel-${nivel}" viewBox="0 0 64 64" aria-hidden="true">
    ${nivel === 3 ? COROA_LENDARIA : ''}
    <path class="dc-fundo" d="${hex}"/><path class="dc-brilho" d="M32 8 55 21 32 33 9 21z"/>
    ${nivel >= 1 ? '<path class="dc-anel" d="M32 13.500 50.500 24v18L32 52.500 13.500 42V24z"/>' : ''}
    ${nivel === 2 ? GEMAS_EPICA : ''}${nivel === 3 ? FAISCAS_LENDARIA : ''}
    <g class="dc-desenho" transform="translate(19 ${numero ? 16 : 20}) scale(.8125)">${DESENHOS[nome] || DESENHOS.trofeu}</g>
    ${numero ? `<rect class="dc-placa" x="${32 - (numero.length * 3.4 + 4)}" y="44" width="${numero.length * 6.8 + 8}" height="10" rx="5"/><text class="dc-numero" x="32" y="51.600" text-anchor="middle">${numero}</text>` : ''}
  </svg>`;
}
