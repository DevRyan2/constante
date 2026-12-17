/* =====================================================================
   CONFIGURAÇÃO DA NUVEM (Supabase)
   ---------------------------------------------------------------------
   Enquanto os dois campos estiverem vazios, tudo de conta fica escondido
   e o site funciona igual a antes, sem internet.

   Coloque aqui SÓ:
     url          -> a "Project URL" (https://xxxx.supabase.co)
     chavePublica -> a chave pública: "anon public" ou "publishable"
   As duas são feitas para ficar públicas: quem protege os dados são as
   regras do banco (RLS), em nuvem/esquema.sql.

   NUNCA coloque aqui (nem em nenhum arquivo do site) a chave
   "service_role" / "secret", senhas ou tokens. O repositório é público.
   Passo a passo: nuvem/PASSO-A-PASSO.md
   ===================================================================== */
const NUVEM_CONFIG = {
  url: 'https://abcdbksoizxbijnldjcw.supabase.co',            // ex.: 'https://abcdefghijkl.supabase.co'
  chavePublica: 'sb_publishable_RrL445mACfet76L-e1niXQ_nR2Fyn7B',   // ex.: 'eyJhbGciOi...' (anon public) ou 'sb_publishable_...'
};
