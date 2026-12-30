/* =====================================================================
   MAPA DO ROADMAP (AI Engineer)
   ---------------------------------------------------------------------
   rota    -> a ordem recomendada. O primeiro passo que não terminou é o "atual".
                ate   -> o passo acaba quando esse vídeo é marcado
                fases -> o passo acaba quando essas etapas são concluídas no módulo
                (sem nada) -> acaba quando o módulo chega a 100%
   etapas  -> os blocos dentro de cada módulo, cada um com um mini-projeto. "fase" aqui é só o número
              interno do bloco (não mude): na tela, "fase N" é a posição do módulo no mapa. Cada item tem:
                modulo -> em que módulo do curso ele aparece (o padrão é o da etapa)
                peso   -> quanto vale dentro do módulo. Sem isso: essencial 3, leitura 0,5
                libera -> assunto que passa a aparecer nos exercícios do dia
                          quando você marca o item como estudado.
                lacuna -> true quando o tema não está no PDF do roadmap.
                opcional -> true quando NÃO conta em nenhuma porcentagem.
                curso  -> id de outro curso que ensina o mesmo assunto.
   topicos -> todos os tópicos do PDF: [id, nome, nível, item, motivo]
                nível  -> 'E' essencial, 'L' leitura rápida, 'O' opcional, 'C' cortado
                item   -> o item da rota onde você estuda esse tópico
   coberto -> o que os vídeos do curso já ensinam.
                trecho('ia', 'a19', 'e095') = do vídeo a19 até o e095.

   Em um módulo com aulas em vídeo (Python, Banco, POO), quem conta no progresso são as aulas.
   Nos outros, quem conta são os itens daqui. O vídeo de um item (campo "item" no curso.js) só ajuda a estudar.
   ===================================================================== */

Catalogo.cursos.ia.roadmap = {
  descricao: 'O caminho até AI Engineer. Cada módulo é uma fase do mapa.',
  nomeEtapa: 'Etapa',   // "fase" é o cartão do mapa; os blocos dentro de um módulo são "etapas"
  nomeLacunas: 'O que o PDF do roadmap não traz',

  rota: [
    { modulo: 'python', ate: 'a23' },
    { modulo: 'python', fases: [1] },    // itens da etapa Base que ficaram por marcar: os exercícios com IA precisam deles
    { modulo: 'python' },
    { modulo: 'banco' },
    { modulo: 'matematica' },
    { modulo: 'poo' },
    { modulo: 'dados' },
    { modulo: 'llms' },
    { modulo: 'ml' },
  ],

  etapas: [
    {
      fase: 1, modulo: 'python',
      nome: 'Base',
      quando: 'Agora, junto com as aulas',
      meta: 'Um script que consulta uma API pública e mostra o resultado.',
      projeto: 'projeto-base-cep',
      itens: [
        { id: 't-terminal', nome: 'Terminal básico', porque: 'Você vai instalar, rodar e publicar tudo por ele.', onde: 'Microsoft Learn, PowerShell 101', link: 'https://learn.microsoft.com/pt-br/powershell/scripting/learn/ps101/01-getting-started', libera: ['terminal'], lacuna: true },
        { id: 'i-carreira', nome: 'O que faz um AI Engineer', porque: 'Leituras curtas para saber o alvo antes de começar.', onde: 'roadmap.sh, AI Engineer (em inglês)', link: 'https://roadmap.sh/ai-engineer', libera: [] },
        { id: 't-git', nome: 'Git e GitHub', porque: 'Guarda o histórico e vira seu portfólio público desde o primeiro dia.', onde: 'Curso em Vídeo, Git e GitHub', link: 'https://www.cursoemvideo.com/curso/curso-de-git-e-github/', libera: ['git'], lacuna: true, curso: 'git' },
        { id: 't-listas2', nome: 'Comprehensions e sets', porque: 'Transformar e filtrar listas em uma linha é rotina em código de IA.', onde: 'Tutorial oficial do Python, cap. 5', link: 'https://docs.python.org/pt-br/3/tutorial/datastructures.html', libera: ['comprehensions'], lacuna: true },
        { id: 't-arquivos', nome: 'Arquivos e JSON', porque: 'É como os dados entram e saem dos seus programas.', onde: 'Tutorial oficial do Python, cap. 7', link: 'https://docs.python.org/pt-br/3/tutorial/inputoutput.html', libera: ['arquivos'], lacuna: true },
        { id: 't-venv', nome: 'Ambientes virtuais e pip', porque: 'Cada projeto com suas bibliotecas, sem um projeto quebrar o outro.', onde: 'Tutorial oficial do Python, cap. 12', link: 'https://docs.python.org/pt-br/3/tutorial/venv.html', libera: ['venv'], lacuna: true },
        { id: 't-http', nome: 'HTTP, REST e JSON na prática', porque: 'É o caminho até qualquer modelo.', onde: 'MDN, HTTP em português', link: 'https://developer.mozilla.org/pt-BR/docs/Web/HTTP', libera: ['http'], lacuna: true },
        { id: 'i-editores', nome: 'Editores com IA', porque: 'Use para tirar dúvida, não para escrever por você enquanto aprende a base.', onde: 'GitHub Docs, Copilot em português', link: 'https://docs.github.com/pt/copilot', libera: [] },
      ],
    },
    {
      fase: 2, modulo: 'llms',
      nome: 'Entender LLMs',
      quando: 'O primeiro passo desta fase',
      meta: 'Explicar, com as suas palavras, por que um modelo inventa coisas.',
      itens: [
        { id: 'i-llm', nome: 'LLMs, tokens, contexto e inferência', porque: 'Explica custo, limite e por que o modelo inventa coisas.', onde: 'Hugging Face, LLM Course, cap. 1', link: 'https://huggingface.co/learn/llm-course/pt/chapter1/1', libera: ['contexto'] },
      ],
    },
    {
      fase: 3, modulo: 'llms',
      nome: 'Usar LLMs por código',
      quando: 'Depois de "Entender LLMs"',
      meta: 'Um assistente de terminal que responde em JSON.',
      projeto: 'projeto-assistente-de-terminal',
      itens: [
        { id: 't-env', nome: 'Chaves de API seguras (.env)', porque: 'Chave publicada no GitHub pode ser usada por outra pessoa e virar cobrança.', onde: 'python-dotenv (em inglês)', link: 'https://pypi.org/project/python-dotenv/', libera: ['env'], lacuna: true },
        { id: 'i-api', nome: 'Chamar uma API de LLM', porque: 'É a habilidade central do trabalho. Comece pelo Ollama: roda no seu computador e não cobra nada.', onde: 'Ollama, início rápido (em inglês)', link: 'https://docs.ollama.com/quickstart', mais: [{ onde: 'Gemini API, início rápido', link: 'https://ai.google.dev/gemini-api/docs/quickstart?hl=pt-br' }], libera: ['llm', 'ollama'] },
        { id: 'i-prompts', nome: 'Escrever prompts', porque: 'Instrução clara, exemplos e formato resolvem a maioria dos casos.', onde: 'Guia de Prompts em português', link: 'https://www.promptingguide.ai/pt', libera: ['prompts'] },
        { id: 't-tipos', nome: 'Type hints e Pydantic', porque: 'Descrevem e conferem o formato que você espera da IA.', onde: 'Introdução do FastAPI aos tipos', link: 'https://fastapi.tiangolo.com/pt/python-types/', libera: ['typehints'], lacuna: true },
        { id: 'i-saida', nome: 'Saída estruturada', porque: 'Sem formato garantido, a resposta não entra em um sistema.', onde: 'Gemini API, saída estruturada', link: 'https://ai.google.dev/gemini-api/docs/structured-output?hl=pt-br', libera: ['saida'] },
        { id: 'i-tokens', nome: 'Contar tokens e calcular custo', porque: 'Você paga por token, então precisa saber prever a conta.', onde: 'Gemini API, tokens', link: 'https://ai.google.dev/gemini-api/docs/tokens?hl=pt-br', libera: ['tokens'] },
      ],
    },
    {
      fase: 4, modulo: 'llms',
      nome: 'Dados e busca',
      quando: 'Depois da Matemática leve e do Pandas',
      meta: 'Uma busca pelo sentido nas suas próprias anotações.',
      projeto: 'projeto-busca-nas-anotacoes',
      itens: [
        { id: 't-algebra', modulo: 'matematica', peso: 2, nome: 'Vetores e produto escalar', porque: 'Todo embedding é uma lista de números. Aqui você aprende a compará-las.', onde: '3Blue1Brown, álgebra linear', link: 'https://www.3blue1brown.com/topics/linear-algebra', libera: ['vetores'], lacuna: true },
        { id: 't-cosseno', modulo: 'matematica', peso: 2, nome: 'Similaridade de cosseno', porque: 'É a conta por trás da busca por significado.', onde: 'Wikipédia, similaridade por cosseno', link: 'https://pt.wikipedia.org/wiki/Similaridade_por_cosseno', libera: ['cosseno'], lacuna: true },
        { id: 't-estatistica', modulo: 'matematica', peso: 1.5, nome: 'Média, mediana e desvio padrão', porque: 'Você vai medir respostas, tempos e custos. A média sozinha engana.', onde: 'Khan Academy em português', link: 'https://pt.khanacademy.org/math/statistics-probability', libera: ['estatistica'], lacuna: true },
        { id: 't-probabilidade', modulo: 'matematica', peso: 1.5, nome: 'Probabilidade básica', porque: 'Um LLM escolhe cada palavra por probabilidade.', onde: 'Khan Academy em português', link: 'https://pt.khanacademy.org/math/statistics-probability/probability-library', libera: ['probabilidade'], lacuna: true },
        { id: 't-numpy', modulo: 'dados', peso: 1.5, nome: 'NumPy: contas com listas inteiras', porque: 'Os embeddings chegam como arrays do NumPy.', onde: 'NumPy para iniciantes (em inglês)', link: 'https://numpy.org/doc/stable/user/absolute_beginners.html', libera: ['numpy'], lacuna: true },
        { id: 't-dataframe', modulo: 'dados', peso: 2, nome: 'Series e DataFrame', porque: 'A tabela do Python. Quase todo dado de trabalho passa por ela.', onde: 'Pandas, primeiros passos (em inglês)', link: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/01_table_oriented.html', libera: ['pandas'], lacuna: true },
        { id: 't-csv', modulo: 'dados', peso: 2, nome: 'Ler e limpar um CSV', porque: 'Dado real vem com buraco, repetição e texto torto.', onde: 'Pandas, ler e gravar tabelas (em inglês)', link: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/02_read_write.html', mais: [{ onde: 'Dados que faltam', link: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' }], libera: ['limpeza'], lacuna: true },
        { id: 't-grupos', modulo: 'dados', peso: 1.5, nome: 'Filtrar, agrupar e juntar tabelas', porque: 'É como você responde perguntas com dados.', onde: 'Pandas, resumos por grupo (em inglês)', link: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/06_calculate_statistics.html', libera: ['agrupar'], lacuna: true },
        { id: 't-graficos', modulo: 'dados', peso: 1, nome: 'Gráficos simples', porque: 'Uma linha ou barra mostra o que a tabela esconde.', onde: 'Matplotlib, início rápido (em inglês)', link: 'https://matplotlib.org/stable/users/explain/quick_start.html', libera: [], lacuna: true },
        { id: 'i-embeddings', nome: 'Embeddings: gerar e buscar pelo sentido', porque: 'Encontra textos pelo sentido. Você gera os embeddings de graça no seu computador, com Sentence Transformers ou com o próprio Chroma. O RAG depende disto.', onde: 'Sentence Transformers (em inglês)', link: 'https://sbert.net/', mais: [{ onde: 'Chroma, gerar embeddings', link: 'https://docs.trychroma.com/docs/embeddings/embedding-functions' }, { onde: 'Ollama, embeddings', link: 'https://docs.ollama.com/capabilities/embeddings' }], libera: ['embeddings'] },
        { id: 'i-chroma', nome: 'Banco vetorial: Chroma', porque: 'Um só basta: o conceito é igual nos outros. Ele também gera os embeddings sozinho, sem API.', onde: 'Chroma, primeiros passos (em inglês)', link: 'https://docs.trychroma.com/docs/overview/getting-started', libera: ['chroma'] },
      ],
    },
    {
      fase: 5, modulo: 'llms',
      nome: 'RAG com SDK direto',
      quando: 'Depois de "Dados e busca"',
      meta: 'Um chat sobre PDFs que cita a fonte e tem nota de acerto medida por você.',
      projeto: 'projeto-chat-com-pdfs',
      itens: [
        { id: 'i-rag', nome: 'RAG com o SDK direto', porque: 'Fazer à mão mostra onde cada erro nasce.', onde: 'Hugging Face Cookbook (em inglês)', link: 'https://huggingface.co/learn/cookbook/index', libera: ['rag'] },
        { id: 't-evals', nome: 'Evals: avaliar apps com LLM', porque: 'Sem medir, você não sabe se a mudança melhorou ou piorou.', onde: 'Hamel Husain, guia de evals (em inglês)', link: 'https://hamel.dev/blog/posts/evals-faq/', libera: ['evals'], lacuna: true },
      ],
    },
    {
      fase: 6, modulo: 'llms',
      nome: 'Agentes',
      quando: 'Depois de "RAG com SDK direto"',
      meta: 'Um agente pequeno com 3 ferramentas, limite de passos e testes de ataque.',
      projeto: 'projeto-4-agente-da-loja',
      itens: [
        { id: 'i-tools', nome: 'Tool calling', porque: 'O modelo pede, o seu código executa.', onde: 'Gemini API, chamada de função', link: 'https://ai.google.dev/gemini-api/docs/function-calling?hl=pt-br', libera: ['ferramentas'] },
        { id: 'i-agente', nome: 'Agente feito à mão (ReAct)', porque: 'Um laço com ferramentas. Depois disso, os frameworks fazem sentido.', onde: 'Hugging Face, Agents Course (em inglês)', link: 'https://huggingface.co/learn/agents-course/unit0/introduction', libera: ['agentes'] },
        { id: 't-contexto', nome: 'Context engineering', porque: 'Escolher o que entra no contexto: histórico, documentos, memória.', onde: 'Anthropic, Building Effective Agents (em inglês)', link: 'https://www.anthropic.com/engineering/building-effective-agents', libera: ['memoria'], lacuna: true },
        { id: 't-mcp', nome: 'MCP', porque: 'Padrão aberto para ligar modelos a ferramentas.', onde: 'Documentação do MCP (em inglês)', link: 'https://modelcontextprotocol.io/docs/getting-started/intro', libera: ['mcp'], lacuna: true },
        { id: 'i-seguranca', nome: 'Segurança: prompt injection e privacidade', porque: 'É o risco número 1 da lista da OWASP.', onde: 'OWASP Top 10 para LLMs (em inglês)', link: 'https://genai.owasp.org/llm-top-10/', libera: ['seguranca'] },
      ],
    },
    {
      fase: 7, modulo: 'llms',
      nome: 'Modelos abertos',
      quando: 'Depois de "Agentes"',
      meta: 'O mesmo RAG rodando em dois modelos locais, com as notas lado a lado.',
      projeto: 'projeto-rag-em-dois-modelos',
      itens: [
        { id: 'i-abertos', nome: 'Hugging Face Hub e Ollama a fundo', porque: 'Escolher, baixar e comparar modelos abertos. Seus dados não saem do computador.', onde: 'Ollama, início rápido (em inglês)', link: 'https://docs.ollama.com/quickstart', libera: ['abertos'] },
      ],
    },
    {
      fase: 8, modulo: 'llms',
      nome: 'Colocar no ar',
      quando: 'Com o RAG e os agentes funcionando',
      meta: 'Uma API publicada, com uma tela simples na frente.',
      projeto: 'projeto-publicar-a-api',
      itens: [
        { id: 't-fastapi', nome: 'FastAPI', porque: 'Transforma seu código em um serviço que outros sistemas usam.', onde: 'Tutorial oficial em português', link: 'https://fastapi.tiangolo.com/pt/tutorial/', libera: ['fastapi'], lacuna: true },
        { id: 't-docker', nome: 'Docker básico', porque: 'Roda igual no seu computador e no servidor.', onde: 'Docker, primeiros passos (em inglês)', link: 'https://docs.docker.com/get-started/', libera: [], lacuna: true },
        { id: 't-pytest', nome: 'Testes com pytest', porque: 'Permite mudar o código sem medo. Também prepara você para os evals.', onde: 'pytest, primeiros passos (em inglês)', link: 'https://docs.pytest.org/en/stable/getting-started.html', libera: ['pytest'], lacuna: true },
        { id: 't-observabilidade', nome: 'Observabilidade', porque: 'Mostra o que o modelo recebeu e respondeu quando algo dá errado.', onde: 'Langfuse (em inglês)', link: 'https://langfuse.com/docs', libera: ['observabilidade'], lacuna: true },
        { id: 't-custo', nome: 'Custo e latência', porque: 'Cache, modelo menor e resposta em partes (streaming).', onde: 'Gemini API, preços', link: 'https://ai.google.dev/gemini-api/docs/pricing?hl=pt-br', libera: ['latencia'], lacuna: true },
        { id: 't-ci', nome: 'CI com GitHub Actions', porque: 'Roda testes e evals sozinho a cada mudança.', onde: 'GitHub Docs em português', link: 'https://docs.github.com/pt/actions', libera: [], lacuna: true },
      ],
    },
    {
      fase: 9, modulo: 'ml',
      nome: 'Machine Learning e extras',
      quando: 'Por último, ou quando uma vaga pedir',
      meta: 'Um projeto livre, do seu interesse.',
      itens: [
        { id: 't-ml-metricas', peso: 1.5, nome: 'Treino, teste e métricas', porque: 'Sem separar os dados, a nota do modelo é mentira.', onde: 'scikit-learn, primeiros passos (em inglês)', link: 'https://scikit-learn.org/stable/getting_started.html', mais: [{ onde: 'Métricas', link: 'https://scikit-learn.org/stable/modules/model_evaluation.html' }], libera: [], lacuna: true },
        { id: 't-ml-modelos', peso: 1.5, nome: 'Regressão e classificação', porque: 'Os dois tipos de problema que resolvem a maioria dos casos.', onde: 'scikit-learn, primeiros passos (em inglês)', link: 'https://scikit-learn.org/stable/getting_started.html', libera: [], lacuna: true },
        { id: 't-ml-validacao', peso: 0.75, nome: 'Overfitting e validação cruzada', porque: 'Mostra quando o modelo decorou em vez de aprender.', onde: 'scikit-learn, validação cruzada (em inglês)', link: 'https://scikit-learn.org/stable/modules/cross_validation.html', libera: [], lacuna: true },
        { id: 't-ml-tensores', peso: 0.75, nome: 'Tensores no PyTorch', porque: 'São os arrays em que todo LLM é feito.', onde: 'PyTorch, tensores (em inglês)', link: 'https://docs.pytorch.org/tutorials/beginner/basics/tensorqs_tutorial.html', libera: [], lacuna: true },
        { id: 't-ml-rede', peso: 0.5, nome: 'A primeira rede neural', porque: 'Tira o mistério de como um modelo aprende.', onde: 'PyTorch, montar um modelo (em inglês)', link: 'https://docs.pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html', libera: [], lacuna: true },

        // Daqui para baixo nada conta nos 100%.
        { id: 'i-langchain', opcional: true, nome: 'LangChain e LangGraph, o básico', porque: 'Aparece em 19% a 25% das vagas. Só depois do RAG feito à mão.', onde: 'LangChain Academy (em inglês)', link: 'https://academy.langchain.com/', libera: [] },
        { id: 't-nuvem', opcional: true, nome: 'Nuvem: publicar um serviço na AWS', porque: 'AWS aparece em 37% a 40% das vagas. Bom passo depois de publicar o primeiro projeto.', onde: 'AWS Skill Builder', link: 'https://skillbuilder.aws/', libera: [], lacuna: true },
        { id: 'i-multimodal', opcional: true, nome: 'Multimodal: imagem, áudio e vídeo', porque: 'O mais útil é ler documentos e notas por imagem.', onde: 'Gemini API, entender imagens', link: 'https://ai.google.dev/gemini-api/docs/image-understanding?hl=pt-br', libera: [] },
        { id: 'i-finetuning', opcional: true, nome: 'Fine-tuning', porque: 'Pouco cobrado. Prompt e RAG resolvem antes.', onde: 'Hugging Face, LLM Course, cap. 3', link: 'https://huggingface.co/learn/llm-course/pt/chapter3/1', libera: [] },
      ],
    },
  ],

  topicos: [
    { grupo: 'Pré-requisito', lista: [
      ['r-backend', 'Backend', 'E', '', 'O PDF pede um dos três. Backend é o que combina com Python. Seu curso cobre Python, funções, erros e SQL; o resto está nas lacunas.'],
      ['r-frontend', 'Frontend', 'C', '', 'Para o portfólio, uma tela simples feita em Python basta.'],
      ['r-full-stack', 'Full-Stack', 'C', '', 'Dobraria o tempo até a primeira vaga.'],
    ] },
    { grupo: 'Introdução', lista: [
      ['r-what-is-an-ai-engineer', 'What is an AI Engineer?', 'L', 'i-carreira', 'Uma leitura para saber o alvo.'],
      ['r-ai-engineer-vs-ml-engineer', 'AI Engineer vs ML Engineer', 'L', 'i-carreira', 'Explica por que você não começa treinando modelos.'],
      ['r-impact-on-product-development', 'Impact on Product Development', 'L', 'i-carreira', 'Contexto, não é habilidade.'],
      ['r-roles-and-responsibilities', 'Roles and Responsibilities', 'L', 'i-carreira', 'Ajuda a ler vagas.'],
      ['r-ai-vs-agi', 'AI vs AGI', 'L', 'i-carreira', 'Vocabulário de cinco minutos.'],
      ['r-llms', 'LLMs', 'E', 'i-llm', 'É a peça central do trabalho.'],
      ['r-inference', 'Inference', 'E', 'i-llm', 'É o que você paga e espera a cada chamada.'],
      ['r-training', 'Training', 'L', 'i-llm', 'Basta saber o que é. Você vai usar modelos prontos.'],
      ['r-embeddings-vector-databases-rag-ai-agents-', 'Embeddings, Vector Databases, RAG, AI Agents e Prompt Engineering (só os termos)', 'L', 'i-llm', 'Aqui são definições. O estudo de verdade vem nas próximas etapas desta fase.'],
    ] },
    { grupo: 'Modelos prontos', lista: [
      ['r-benefits-of-pre-trained-models', 'Benefits of Pre-trained Models', 'L', 'i-llm', 'Ideia simples: usar em vez de treinar.'],
      ['r-limitations-and-considerations', 'Limitations and Considerations', 'E', 'i-llm', 'Alucinação e dado velho definem o desenho do app.'],
      ['r-openai-models', 'OpenAI Models', 'L', 'i-api', 'Os nomes mudam rápido. Consulte na hora de usar.'],
      ['r-capabilities-context-length', 'Capabilities / Context Length', 'E', 'i-llm', 'Decide quanto texto cabe em uma chamada.'],
      ['r-cut-off-dates-knowledge', 'Cut-off Dates / Knowledge', 'E', 'i-llm', 'É o motivo de o RAG existir.'],
      ['r-anthropic-s-claude', 'Anthropic\'s Claude', 'L', 'i-api', 'Segundo provedor para comparar. Aprender um ensina os outros.'],
      ['r-google-s-gemini', 'Google\'s Gemini', 'E', 'i-api', 'Sugiro como seu primeiro: tem camada gratuita. Não envie dados pessoais nela.'],
      ['r-azure-ai', 'Azure AI', 'C', '', 'Provedor extra. A nuvem Azure aparece em 24% a 33% das vagas, mas uma nuvem basta para começar.'],
      ['r-aws-sagemaker', 'AWS SageMaker', 'C', '', 'É para treinar e hospedar modelos próprios. Publicar na AWS está nos extras.'],
      ['r-hugging-face-models', 'Hugging Face Models', 'E', 'i-abertos', 'É o catálogo dos modelos abertos.'],
      ['r-mistral-ai', 'Mistral AI', 'C', '', 'Provedor extra, sem conceito novo.'],
      ['r-cohere', 'Cohere', 'C', '', 'Provedor extra, sem conceito novo.'],
      ['r-replicate', 'Replicate', 'C', '', 'Hospedagem de modelos de terceiros. Ollama e Gemini já resolvem.'],
    ] },
    { grupo: 'OpenAI Platform', lista: [
      ['r-chat-completions-api', 'Chat Completions API', 'E', 'i-api', 'O conceito fica: mensagens que vão e voltam. A OpenAI recomenda a Responses API para projetos novos.'],
      ['r-writing-prompts', 'Writing Prompts', 'E', 'i-prompts', 'Base de tudo que vem depois.'],
      ['r-maximum-tokens', 'Maximum Tokens', 'E', 'i-api', 'Evita resposta cortada e conta surpresa.'],
      ['r-token-counting', 'Token Counting', 'E', 'i-tokens', 'É a unidade de preço e de limite.'],
      ['r-pricing-considerations', 'Pricing Considerations', 'E', 'i-tokens', 'Escolher o modelo é equilibrar preço e qualidade.'],
      ['r-openai-playground', 'OpenAI Playground', 'C', '', 'É uma tela de testes. Você já testa pelo código.'],
      ['r-fine-tuning', 'Fine-tuning', 'O', 'i-finetuning', 'Aparece em 8,5% das vagas, e a OpenAI encerrou o serviço aberto em 15/12/2026.'],
      ['r-prompt-engineering-roadmap', 'Prompt Engineering Roadmap', 'L', 'i-prompts', 'Um roadmap inteiro é exagero. O guia de prompts da fase 6 basta.'],
    ] },
    { grupo: 'Segurança e ética', lista: [
      ['r-prompt-injection-attacks', 'Prompt Injection Attacks', 'E', 'i-seguranca', 'Número 1 na lista de riscos da OWASP.'],
      ['r-security-and-privacy-concerns', 'Security and Privacy Concerns', 'E', 'i-seguranca', 'Envolve dado de cliente e LGPD.'],
      ['r-bias-and-fairness', 'Bias and Fairness', 'L', 'i-seguranca', 'Importante conhecer. Entra como caso de teste nos evals.'],
      ['r-openai-moderation-api', 'OpenAI Moderation API', 'L', 'i-seguranca', 'Saiba que existem filtros prontos. É uma chamada simples.'],
      ['r-adding-end-user-ids-in-prompts', 'Adding end-user IDs in prompts', 'C', '', 'Detalhe de um fornecedor. Não exige estudo.'],
      ['r-conducting-adversarial-testing', 'Conducting adversarial testing', 'E', 'i-seguranca', 'Atacar o próprio app antes que outra pessoa ataque.'],
      ['r-robust-prompt-engineering', 'Robust prompt engineering', 'E', 'i-seguranca', 'Separa instrução de dado do usuário.'],
      ['r-know-your-customers-usecases', 'Know your Customers / Usecases', 'L', 'i-seguranca', 'Bom senso de produto.'],
      ['r-constraining-outputs-and-inputs', 'Constraining outputs and inputs', 'E', 'i-saida', 'É a validação. Os vídeos #057 e #39 do seu curso ajudam.'],
    ] },
    { grupo: 'IA de código aberto', lista: [
      ['r-open-vs-closed-source-models', 'Open vs Closed Source Models', 'L', 'i-abertos', 'Comparação de custo, privacidade e qualidade.'],
      ['r-popular-open-source-models', 'Popular Open Source Models', 'L', 'i-abertos', 'A lista muda todo mês.'],
      ['r-hugging-face-hub', 'Hugging Face Hub', 'E', 'i-abertos', 'Onde você acha modelos e bases de dados.'],
      ['r-hugging-face-tasks', 'Hugging Face Tasks', 'L', 'i-abertos', 'Um passeio para ver o que dá para fazer.'],
      ['r-inference-sdk', 'Inference SDK', 'O', '', 'Outro jeito de chamar modelos. Ollama e Gemini já cobrem.'],
      ['r-transformers-js', 'Transformers.js', 'C', '', 'É JavaScript. Sua linha é Python.'],
      ['r-ollama-models', 'Ollama Models', 'E', 'i-abertos', 'Modelo no seu computador, sem custo por uso.'],
      ['r-ollama-sdk', 'Ollama SDK', 'E', 'i-abertos', 'Chamar o modelo local pelo Python.'],
    ] },
    { grupo: 'Embeddings', lista: [
      ['r-what-are-embeddings', 'What are Embeddings', 'E', 'i-embeddings', 'Texto vira números que dá para comparar.'],
      ['r-semantic-search', 'Semantic Search', 'E', 'i-embeddings', 'É metade de um RAG.'],
      ['r-data-classification', 'Data Classification', 'O', '', 'Uso interessante, pouco cobrado.'],
      ['r-recommendation-systems', 'Recommendation Systems', 'O', '', 'É uma área própria.'],
      ['r-anomaly-detection', 'Anomaly Detection', 'O', '', 'Mais comum em vaga de ciência de dados.'],
      ['r-openai-embeddings-api', 'OpenAI Embeddings API', 'C', '', 'No lugar dela, gere os embeddings no seu computador, com Sentence Transformers ou Chroma. A ideia é a mesma.'],
      ['r-openai-embedding-models', 'OpenAI Embedding Models', 'C', '', 'Lista de um fornecedor, para consultar quando usar.'],
      ['r-pricing-considerations-embeddings', 'Pricing Considerations (embeddings)', 'L', 'i-embeddings', 'O modelo aberto é grátis. Nos pagos, a conta também é por token.'],
      ['r-sentence-transformers', 'Sentence Transformers', 'E', 'i-embeddings', 'É com ela que você gera embeddings no seu computador, de graça. O RAG depende deste passo.'],
      ['r-models-on-hugging-face-embeddings', 'Models on Hugging Face (embeddings)', 'L', 'i-embeddings', 'Para escolher um que funcione bem em português.'],
    ] },
    { grupo: 'Bancos vetoriais', lista: [
      ['r-purpose-and-functionality', 'Purpose and Functionality', 'E', 'i-chroma', 'Entender o problema antes da ferramenta.'],
      ['r-chroma', 'Chroma', 'E', 'i-chroma', 'O escolhido: instala com pip, roda local e já sabe gerar embeddings sozinho.'],
      ['r-pinecone', 'Pinecone', 'C', '', 'Extra. Serviço pago, mesmo conceito.'],
      ['r-weaviate', 'Weaviate', 'C', '', 'Extra, mesmo conceito.'],
      ['r-faiss', 'FAISS', 'C', '', 'Extra. É biblioteca de busca, não um banco completo.'],
      ['r-lancedb', 'LanceDB', 'C', '', 'Extra, mesmo conceito.'],
      ['r-qdrant', 'Qdrant', 'C', '', 'Extra, mesmo conceito.'],
      ['r-supabase', 'Supabase', 'C', '', 'Extra. Se a vaga pedir, é Postgres com pgvector.'],
      ['r-mongodb-atlas', 'MongoDB Atlas', 'C', '', 'Extra, mesmo conceito.'],
      ['r-indexing-embeddings', 'Indexing Embeddings', 'E', 'i-chroma', 'Guardar direito define o que você consegue achar.'],
      ['r-performing-similarity-search', 'Performing Similarity Search', 'E', 'i-chroma', 'É a busca em si.'],
    ] },
    { grupo: 'RAG', lista: [
      ['r-rag-usecases', 'RAG Usecases', 'L', 'i-rag', 'Dá ideias para o seu projeto.'],
      ['r-rag-vs-fine-tuning', 'RAG vs Fine-tuning', 'L', 'i-rag', 'Saber quando cada um resolve evita gastar à toa.'],
      ['r-chunking', 'Chunking', 'E', 'i-rag', 'O corte do texto muda muito a qualidade.'],
      ['r-embedding-no-rag', 'Embedding (no RAG)', 'E', 'i-rag', 'Passo do projeto.'],
      ['r-vector-database-no-rag', 'Vector Database (no RAG)', 'E', 'i-rag', 'Passo do projeto.'],
      ['r-retrieval-process', 'Retrieval Process', 'E', 'i-rag', 'Se busca errado, responde errado.'],
      ['r-generation', 'Generation', 'E', 'i-rag', 'Responder só com o que foi achado e citar a fonte.'],
      ['r-using-sdks-directly', 'Using SDKs Directly', 'E', 'i-rag', 'O jeito certo de aprender.'],
      ['r-langchain', 'LangChain', 'O', 'i-langchain', 'Só depois do RAG feito à mão. Não conta nos 100%.'],
      ['r-llamaindex', 'LlamaIndex', 'O', '', 'Aparece em 5,8% das vagas. LangChain vem primeiro.'],
      ['r-openai-assistant-api-rag', 'OpenAI Assistant API (RAG)', 'C', '', 'Desligada em 26/08/2026.'],
    ] },
    { grupo: 'Agentes', lista: [
      ['r-agents-usecases', 'Agents Usecases', 'L', 'i-agente', 'Ajuda a saber quando NÃO usar agente.'],
      ['r-prompt-engineering-agentes', 'Prompt Engineering (agentes)', 'L', 'i-agente', 'Repete o item "Escrever prompts".'],
      ['r-react-prompting', 'ReAct Prompting', 'E', 'i-agente', 'Pensar, agir, observar: a base dos agentes.'],
      ['r-manual-implementation', 'Manual Implementation', 'E', 'i-agente', 'Um laço while e funções. Você já terá tudo.'],
      ['r-openai-functions-tools', 'OpenAI Functions / Tools', 'E', 'i-tools', 'É o tool calling. Vale para todos os provedores.'],
      ['r-openai-assistant-api-agentes', 'OpenAI Assistant API (agentes)', 'C', '', 'Desligada em 26/08/2026.'],
    ] },
    { grupo: 'Multimodal', lista: [
      ['r-multimodal-ai-usecases', 'Multimodal AI Usecases', 'O', 'i-multimodal', 'Depois do primeiro emprego ou por gosto.'],
      ['r-image-understanding', 'Image Understanding', 'O', 'i-multimodal', 'O mais útil do grupo: ler documentos e notas.'],
      ['r-image-generation', 'Image Generation', 'O', 'i-multimodal', 'Pouco cobrado.'],
      ['r-video-understanding', 'Video Understanding', 'O', 'i-multimodal', 'Pouco cobrado e caro.'],
      ['r-audio-processing', 'Audio Processing', 'O', 'i-multimodal', 'Só se o projeto pedir.'],
      ['r-text-to-speech', 'Text-to-Speech', 'O', 'i-multimodal', 'Uma chamada de API. Aprende no dia.'],
      ['r-speech-to-text', 'Speech-to-Text', 'O', 'i-multimodal', 'Uma chamada de API. Aprende no dia.'],
      ['r-openai-vision-api', 'OpenAI Vision API', 'O', 'i-multimodal', 'Hoje é só mandar a imagem na chamada comum.'],
      ['r-dall-e-api', 'DALL-E API', 'C', '', 'Desligada em 12/05/2026.'],
      ['r-whisper-api', 'Whisper API', 'C', '', 'Marcada para sair em 26/02/2027. O modelo aberto continua existindo.'],
      ['r-hugging-face-models-multimodal', 'Hugging Face Models (multimodal)', 'O', 'i-multimodal', 'Só se o projeto pedir.'],
      ['r-langchain-for-multimodal-apps', 'LangChain for Multimodal Apps', 'C', '', 'Framework em cima de tema opcional.'],
      ['r-llamaindex-for-multimodal-apps', 'LlamaIndex for Multimodal Apps', 'C', '', 'Framework em cima de tema opcional.'],
    ] },
    { grupo: 'Ferramentas e extras', lista: [
      ['r-ai-code-editors', 'AI Code Editors', 'L', 'i-editores', 'Use para tirar dúvida, não para escrever por você enquanto aprende a base.'],
      ['r-code-completion-tools', 'Code Completion Tools', 'L', 'i-editores', 'Deixe desligado até o fim da fase 1.'],
      ['r-scrimba-ai-engineer-path', 'Scrimba, AI Engineer Path', 'C', '', 'É propaganda de curso pago.'],
      ['r-ai-data-scientist-roadmap', 'AI & Data Scientist Roadmap', 'C', '', 'Outra carreira.'],
      ['r-data-analyst-roadmap', 'Data Analyst Roadmap', 'C', '', 'Outra carreira.'],
    ] },
  ],

  // Nem módulo, nem item: só para você saber que existem.
  opcionais: [
    ['pgvector', 'Busca vetorial no Postgres. Bom segundo banco depois do Chroma.'],
    ['Matrizes, gradiente e distribuições', 'A matemática mais pesada. Só faz falta para treinar modelos.'],
  ],

  coberto: [
    { nome: 'Python base', videos: trecho('ia', 'a01', 'e089') },
    { nome: 'Dicionários', videos: trecho('ia', 'a19', 'e095') },
    { nome: 'Funções', videos: trecho('ia', 'a20', 'e106') },
    { nome: 'Módulos e pacotes', videos: trecho('ia', 'a22', 'e112') },
    { nome: 'Tratamento de erros', videos: [...trecho('ia', 'a23', 'e114'), 'e2-28'] },
    { nome: 'Orientação a objetos', videos: trecho('ia', 'a2-00', 'e2-40') },
    { nome: 'SQL e SQLite', videos: trecho('ia', 'a3-16', 'a3-22') },
    { nome: 'ORM', videos: trecho('ia', 'a3-23', 'a3-24') },
    { nome: 'Validação de dados', parcial: 'Falta validar as respostas da IA, na fase 6.', videos: ['e057', 'e104', 'e112', 'e2-39'] },
    { nome: 'Arquivos', parcial: 'O #115b usa arquivos de texto. Falta o JSON, na fase 1.', videos: ['e115b'] },
    { nome: 'Acesso a sites (HTTP)', parcial: 'O #114 é só o primeiro contato. O resto está na fase 1.', videos: ['e114'] },
  ],
};

// Nome bonito de cada tópico, usado nas etiquetas dos exercícios.
Catalogo.cursos.ia.nomesTopicos = {
  print: 'print', input: 'input', variaveis: 'variáveis', tipos: 'tipos', formatacao: 'formatação', operadores: 'operadores',
  modulos: 'módulos', strings: 'strings', condicoes: 'if/else', cores: 'cores', elif: 'elif', for: 'for', while: 'while', break: 'break',
  tuplas: 'tuplas', listas: 'listas', classes: 'classes', bibliotecas: 'bibliotecas', heranca: 'herança', abstracao: 'abstração',
  encapsulamento: 'encapsulamento', property: '@property', excecoes: 'try/except', hash: 'hash', polimorfismo: 'polimorfismo',
  dunder: 'métodos especiais', regex: 'regex', sql: 'SQL', sqlite: 'SQLite', datas: 'datas', crud: 'CRUD', orm: 'ORM',
  funcoes: 'funções', dicionarios: 'dicionários', comprehensions: 'comprehensions', pacotes: 'pacotes', arquivos: 'arquivos e JSON',
  terminal: 'terminal', git: 'Git', venv: 'ambientes virtuais', env: 'chaves de API', http: 'HTTP', contexto: 'tokens e contexto', llm: 'API de LLM',
  prompts: 'prompts', typehints: 'type hints', saida: 'saída estruturada', tokens: 'custo', ollama: 'Ollama', pytest: 'testes', vetores: 'vetores', cosseno: 'cosseno', estatistica: 'estatística', probabilidade: 'probabilidade', numpy: 'NumPy', pandas: 'Pandas', limpeza: 'limpeza de dados', agrupar: 'agrupar dados',
  embeddings: 'embeddings', chroma: 'Chroma', rag: 'RAG', evals: 'evals', ferramentas: 'ferramentas', agentes: 'agentes', seguranca: 'segurança',
  fastapi: 'FastAPI', observabilidade: 'observabilidade', latencia: 'latência', memoria: 'memória do chat', mcp: 'MCP', abertos: 'modelos abertos',
};
