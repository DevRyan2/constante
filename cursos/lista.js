/* =====================================================================
   LISTA DE CURSOS
   ---------------------------------------------------------------------
   Para ADICIONAR UM CURSO NOVO:
   1. Copie o arquivo MODELO.js desta pasta e dê outro nome,
      por exemplo  fastapi.js
   2. Preencha nome, cores, ícone e vídeos dentro dele. O roadmap é opcional.
   3. Escreva o nome do arquivo na lista ARQUIVOS, aqui embaixo.
   4. Se o curso estiver em EM_BREVE, apague a linha dele.
   O resto (tela, barra, estatísticas, conquistas, backup) o site faz sozinho.
   ===================================================================== */

const ARQUIVOS = [
  // Engenharia de IA. É grande, por isso foi dividido em vários arquivos.
  'ia/curso.js',
  'ia/roadmap.js',
  'ia/exercicios.js',
  'ia/modelos.js',
  'ia/desafios.js',
  'ia/pratica-ia.js',
  'ia/simulados.js',
  'ia/matematica-dados.js',
  'ia/projetos.js',
  'ia/desafios-praticos.js',   // mini-projetos liberados por assunto e "O que eu já sei fazer"
  'ia/ajuda.js',               // "Estou travado": as 3 dicas de cada desafio
  'ia/ambiente.js',            // "Preparar ambiente": o que instalar

  'python.js',   // Python: lê o conteúdo de Python do curso de IA, sem copiar. Precisa vir depois dele

  'javascript.js',
  'javascript-exercicios.js',   // exercícios e desafios da semana, depois do curso
  'javascript-desafios-praticos.js',
  'javascript-ajuda.js',
  'javascript-ambiente.js',

  'git.js',
  'git-exercicios.js',   // exercícios e desafios de Git, depois do curso
  'git-desafios-praticos.js',
  'git-ajuda.js',
  'git-ambiente.js',

  'chefoes.js',   // o "Chefão do módulo" de cada curso com vídeos

  // Escreva os próximos aqui, um por linha.
];

// Cursos que aparecem na tela inicial só como "em breve", sem abrir. cores: [destaque, fundo do cartão]
const EM_BREVE = [
  // { nome: 'FastAPI', descricao: 'APIs em Python', icone: 'codigo', cores: ['#4FC7A1', '#0E2F29'] },
];

// Erro de digitação em um arquivo de curso vira um aviso na tela.
const errosDeCurso = e => {
  const arquivo = (e.filename || '').split('/cursos/')[1]?.split('?')[0];
  Catalogo.problemas.push(`Há um erro ${arquivo ? `em cursos/${arquivo}, linha ${e.lineno}` : 'em um arquivo da pasta cursos'}. Aperte F12 e veja a aba Console.`);
};
addEventListener('error', errosDeCurso);

// Carrega os arquivos na ordem. Se um deles faltar ou tiver erro, os outros cursos abrem normalmente.
{
  const aqui = document.currentScript.src, pasta = aqui.slice(0, aqui.lastIndexOf('/') + 1), versao = aqui.split('?')[1] || '';
  for (const nome of ARQUIVOS) {
    document.write(`<script src="${pasta}${nome}?${versao}" data-curso="${nome}" onerror="Catalogo.problemas.push('Não achei o arquivo cursos/${nome}. Confira o nome em cursos/lista.js.')"><\/script>`);
  }
}
