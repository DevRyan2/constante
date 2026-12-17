-- =====================================================================
-- CONSTANTE: esquema da nuvem (Supabase, plano grátis)
-- ---------------------------------------------------------------------
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- Pode rodar de novo sem estragar nada (usa "if not exists" e recria
-- as políticas e as funções).
--
-- Regras de segurança deste arquivo:
--  * RLS (Row Level Security) ligada em TODAS as tabelas.
--  * Nenhuma tabela fica sem política. Sem política = ninguém acessa.
--  * Os dados privados só são lidos e gravados pelo próprio dono deles.
--  * O resumo público só é gravado pela função enviar_resumo.
--  * Todas as funções têm search_path fixo (vazio) e nomes completos.
--  * Nenhum segredo aqui. A chave "service_role" NUNCA vai para o site.
--
-- NÃO TESTADO EM BANCO REAL: este arquivo foi escrito e revisado com
-- cuidado, e o site foi testado com uma nuvem simulada, mas ele ainda
-- não rodou num projeto Supabase de verdade. Confira com
-- nuvem/TESTE-COM-DUAS-CONTAS.md.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. TABELAS
-- ---------------------------------------------------------------------

-- Perfil: só apelido e avatar (sem nome real, sem e-mail).
create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  apelido text not null check (apelido ~ '^[A-Za-z0-9_]{3,20}$'),
  avatar text not null default 'chama' check (avatar ~ '^[a-z0-9-]{1,30}$'),
  publico boolean not null default false,          -- começa DESLIGADO
  participa_rank boolean not null default false,   -- começa DESLIGADO
  oculto boolean not null default false,           -- só o dono do site mexe (função marcar_oculto)
  criado_em timestamptz not null default now()
);
-- Apelido único sem ligar para maiúsculas: "Ana" e "ana" são o mesmo.
create unique index if not exists perfis_apelido_unico on public.perfis (lower(apelido));

-- O progresso inteiro, num bloco só (o mesmo formato do arquivo exportado, comprimido).
create table if not exists public.dados_privados (
  id uuid primary key references auth.users (id) on delete cascade,
  conteudo text not null check (octet_length(conteudo) <= 1500000),   -- até ~1,5 MB
  versao int not null check (versao between 1 and 1000),             -- versão dos dados do site
  revisao bigint not null default 1,                                  -- sobe a cada gravação (evita sobrescrever sem querer)
  atualizado_em timestamptz not null default now()
);

-- O que aparece para os outros (só de quem tem perfil público).
create table if not exists public.resumos_publicos (
  id uuid primary key references public.perfis (id) on delete cascade,
  curso_atual text check (char_length(curso_atual) <= 40),
  xp_total int not null default 0 check (xp_total >= 0),
  semana date not null,                                     -- a segunda-feira da semana do xp_semana
  xp_semana int not null default 0 check (xp_semana >= 0),
  dias_semana int not null default 0 check (dias_semana between 0 and 7),
  sequencia_atual int not null default 0 check (sequencia_atual >= 0),
  sequencia_maxima int not null default 0 check (sequencia_maxima >= 0),
  conquistas text[] not null default '{}' check (cardinality(conquistas) <= 300),
  nivel int not null default 1 check (nivel between 1 and 1000),
  titulo text check (char_length(titulo) <= 40),
  atualizado_em timestamptz not null default now()
);

-- Donos do site. Só entra aqui à mão, pelo SQL Editor (veja o PASSO-A-PASSO).
create table if not exists public.donos (
  id uuid primary key references auth.users (id) on delete cascade
);

-- Denúncias de perfis. Só o dono lê.
create table if not exists public.denuncias (
  id bigint generated always as identity primary key,
  denunciante uuid not null references auth.users (id) on delete cascade,
  alvo uuid not null references public.perfis (id) on delete cascade,
  motivo text not null check (char_length(motivo) between 1 and 300),
  criado_em timestamptz not null default now()
);
create index if not exists denuncias_por_denunciante on public.denuncias (denunciante, criado_em);

-- Edições do dono que valem para todos (por cima dos arquivos dos cursos).
create table if not exists public.configuracao_curso (
  curso text not null check (curso ~ '^[a-z0-9-]{1,40}$'),
  video text not null check (video ~ '^[A-Za-z0-9_.-]{1,60}$'),
  campo text not null check (campo in ('peso', 'duracao', 'link', 'importancia')),
  valor text not null check (char_length(valor) <= 300),
  atualizado_em timestamptz not null default now(),
  primary key (curso, video, campo),
  -- cada campo com o seu formato (o CASE garante que só vira número depois de conferir o formato)
  check (
    case campo
      when 'peso' then case when valor ~ '^[0-9]{1,3}(\.[0-9]{1,6})?$' then valor::numeric <= 100 else false end
      when 'duracao' then valor ~ '^[0-9]{1,2}(:[0-5][0-9]){1,2}$'
      when 'link' then valor ~ '^https://[^\s<>"]{4,290}$'
      when 'importancia' then valor in ('alto', 'medio', 'minimo')
      else false
    end
  )
);


-- ---------------------------------------------------------------------
-- 2. RLS LIGADA EM TODAS AS TABELAS
-- ---------------------------------------------------------------------
alter table public.perfis enable row level security;
alter table public.dados_privados enable row level security;
alter table public.resumos_publicos enable row level security;
alter table public.donos enable row level security;
alter table public.denuncias enable row level security;
alter table public.configuracao_curso enable row level security;


-- ---------------------------------------------------------------------
-- 2b. PERMISSÕES (GRANT) DE MENOR PRIVILÉGIO
-- ---------------------------------------------------------------------
-- O projeto deve ser criado com "Grant API access to new tables
-- automatically" DESLIGADO: nada fica acessível pela API sem um GRANT
-- daqui. Cada papel recebe só o que o site usa. A RLS (acima) e as
-- políticas (abaixo) continuam valendo POR CIMA destas permissões:
-- o GRANT diz "pode tentar"; a política diz "em quais linhas".
--   anon          = quem abriu o site sem login
--   authenticated = quem entrou na conta

-- O esquema em si (sem isto, nenhuma tabela é alcançável pela API).
grant usage on schema public to anon, authenticated;

-- Começa do zero: tira tudo dos papéis do site e devolve só o necessário.
revoke all on public.perfis, public.dados_privados, public.resumos_publicos, public.donos, public.denuncias, public.configuracao_curso from anon, authenticated;

-- perfis: ler (a política mostra o meu e os públicos), criar o meu e mudar só 4 colunas.
grant select on public.perfis to authenticated;
grant insert (id, apelido, avatar, publico, participa_rank) on public.perfis to authenticated;   -- "oculto" e "criado_em" vêm do banco
grant update (apelido, avatar, publico, participa_rank) on public.perfis to authenticated;       -- "oculto" fica de fora

-- dados_privados: ler, criar e atualizar o MEU (a política exige id = auth.uid()). Sem apagar direto:
-- a conta é apagada pela função apagar_minha_conta.
grant select, insert, update on public.dados_privados to authenticated;

-- resumos_publicos: só leitura. NENHUMA escrita direta: só a função enviar_resumo grava.
grant select on public.resumos_publicos to authenticated;

-- donos: só leitura (cada um só vê se ELE é dono). NENHUMA escrita: entra à mão, pelo SQL Editor.
grant select on public.donos to authenticated;

-- denuncias: o dono lê e apaga (resolvida). Inserir só pela função denunciar.
grant select, delete on public.denuncias to authenticated;

-- configuracao_curso: o site lê sem login (é o conteúdo dos cursos, nada pessoal).
-- Gravar (insert e update, usados no "upsert"): a política deixa só o dono. Sem apagar pelo site.
grant select on public.configuracao_curso to anon, authenticated;
grant insert, update on public.configuracao_curso to authenticated;

-- anon não recebe NADA além da leitura de configuracao_curso.


-- ---------------------------------------------------------------------
-- 3. FUNÇÕES DE APOIO
-- ---------------------------------------------------------------------

-- Esta pessoa é dona do site? (lê a tabela donos)
create or replace function public.e_dono()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.donos d where d.id = (select auth.uid()));
$$;

-- A segunda-feira desta semana, no horário de Brasília.
create or replace function public.segunda_desta_semana()
returns date
language sql stable
set search_path = ''
as $$
  select date_trunc('week', now() at time zone 'America/Sao_Paulo')::date;
$$;

-- Cada gravação dos dados privados sobe a revisão e a data (o site não escolhe esses valores).
create or replace function public.dados_privados_carimbo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if old.atualizado_em > now() - interval '5 seconds' then
      raise exception 'espere alguns segundos entre as gravações';
    end if;
    new.revisao := old.revisao + 1;
  else
    new.revisao := 1;
  end if;
  new.atualizado_em := now();
  return new;
end;
$$;
drop trigger if exists dados_privados_carimbo on public.dados_privados;
create trigger dados_privados_carimbo before insert or update on public.dados_privados
  for each row execute function public.dados_privados_carimbo();


-- ---------------------------------------------------------------------
-- 4. POLÍTICAS (quem pode o quê)
-- ---------------------------------------------------------------------

-- perfis: cada um vê o seu; logados veem os públicos e não ocultos; o dono vê todos.
drop policy if exists perfis_ler on public.perfis;
create policy perfis_ler on public.perfis for select to authenticated
  using (id = (select auth.uid()) or (publico and not oculto) or (select public.e_dono()));
drop policy if exists perfis_criar on public.perfis;
create policy perfis_criar on public.perfis for insert to authenticated
  with check (id = (select auth.uid()) and oculto = false);
drop policy if exists perfis_mudar on public.perfis;
create policy perfis_mudar on public.perfis for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- (sem política de apagar: a conta é apagada pela função apagar_minha_conta)

-- dados_privados: só a própria pessoa, em tudo.
drop policy if exists dados_ler on public.dados_privados;
create policy dados_ler on public.dados_privados for select to authenticated using (id = (select auth.uid()));
drop policy if exists dados_criar on public.dados_privados;
create policy dados_criar on public.dados_privados for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists dados_mudar on public.dados_privados;
create policy dados_mudar on public.dados_privados for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists dados_apagar on public.dados_privados;
create policy dados_apagar on public.dados_privados for delete to authenticated using (id = (select auth.uid()));

-- resumos_publicos: logados leem o seu e os de perfis públicos (não ocultos). Ninguém grava direto.
drop policy if exists resumos_ler on public.resumos_publicos;
create policy resumos_ler on public.resumos_publicos for select to authenticated
  using (
    id = (select auth.uid())
    or exists (select 1 from public.perfis p where p.id = resumos_publicos.id and p.publico and not p.oculto)
    or (select public.e_dono())
  );

-- donos: cada um só consegue ver se ELE é dono. Ninguém grava pelo site.
drop policy if exists donos_ler on public.donos;
create policy donos_ler on public.donos for select to authenticated using (id = (select auth.uid()));

-- denuncias: só o dono lê e apaga (resolvida). Inserir só pela função denunciar.
drop policy if exists denuncias_dono_ler on public.denuncias;
create policy denuncias_dono_ler on public.denuncias for select to authenticated using ((select public.e_dono()));
drop policy if exists denuncias_dono_apagar on public.denuncias;
create policy denuncias_dono_apagar on public.denuncias for delete to authenticated using ((select public.e_dono()));

-- configuracao_curso: todo mundo lê (é o conteúdo do curso, nada pessoal); só o dono grava.
drop policy if exists config_ler on public.configuracao_curso;
create policy config_ler on public.configuracao_curso for select to anon, authenticated using (true);
drop policy if exists config_dono_criar on public.configuracao_curso;
create policy config_dono_criar on public.configuracao_curso for insert to authenticated with check ((select public.e_dono()));
drop policy if exists config_dono_mudar on public.configuracao_curso;
create policy config_dono_mudar on public.configuracao_curso for update to authenticated using ((select public.e_dono())) with check ((select public.e_dono()));
drop policy if exists config_dono_apagar on public.configuracao_curso;
create policy config_dono_apagar on public.configuracao_curso for delete to authenticated using ((select public.e_dono()));


-- ---------------------------------------------------------------------
-- 5. FUNÇÕES CHAMADAS PELO SITE
-- ---------------------------------------------------------------------

-- Envia o resumo público. Valida e limita os valores para dificultar fraude.
-- Seja honesto: quem quiser trapacear ainda consegue mandar números dentro
-- dos limites. O rank é diversão entre amigos, não competição séria.
create or replace function public.enviar_resumo(
  p_curso text, p_xp_total int, p_xp_semana int, p_dias int,
  p_sequencia int, p_sequencia_max int, p_conquistas text[], p_nivel int, p_titulo text
)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  perfil public.perfis%rowtype;
  antes public.resumos_publicos%rowtype;
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;          -- o dia no horário de Brasília
  segunda date := public.segunda_desta_semana();
  dias_na_semana int := (hoje - segunda) + 1;                         -- 1 (segunda) a 7 (domingo)
  teto_xp_dia constant int := 1500;                                     -- XP máximo aceito por dia
  dias_conta int;
  dias_desde int;
  v_seq int; v_seq_max int; v_xp_total int; v_xp_semana int; v_dias int;
begin
  if eu is null then raise exception 'entre na sua conta primeiro'; end if;
  select * into perfil from public.perfis where id = eu;
  if not found then raise exception 'crie o seu perfil primeiro'; end if;
  select * into antes from public.resumos_publicos where id = eu;
  if found and antes.atualizado_em > now() - interval '1 minute' then
    raise exception 'espere um minuto entre os envios';
  end if;

  dias_conta := greatest(1, (hoje - (perfil.criado_em at time zone 'America/Sao_Paulo')::date) + 1);
  dias_desde := case when antes.id is null then dias_conta else greatest(1, ceil(extract(epoch from now() - antes.atualizado_em) / 86400)::int) end;

  v_dias := least(greatest(coalesce(p_dias, 0), 0), 7, dias_na_semana);
  v_xp_semana := least(greatest(coalesce(p_xp_semana, 0), 0), teto_xp_dia * dias_na_semana);
  v_xp_total := greatest(coalesce(p_xp_total, 0), 0);
  if antes.id is not null then
    v_xp_total := least(v_xp_total, antes.xp_total + teto_xp_dia * dias_desde);
  else
    v_xp_total := least(v_xp_total, 10000000);
  end if;
  v_xp_total := greatest(v_xp_total, v_xp_semana);
  -- sequência atual: no máximo os dias desde a criação da conta mais o valor anterior
  v_seq := least(greatest(coalesce(p_sequencia, 0), 0), dias_conta + coalesce(antes.sequencia_atual, 0));
  v_seq_max := greatest(v_seq, least(greatest(coalesce(p_sequencia_max, 0), 0), dias_conta + coalesce(antes.sequencia_maxima, 0)));

  insert into public.resumos_publicos as r
    (id, curso_atual, xp_total, semana, xp_semana, dias_semana, sequencia_atual, sequencia_maxima, conquistas, nivel, titulo, atualizado_em)
  values (
    eu,
    left(nullif(regexp_replace(coalesce(p_curso, ''), '[^a-z0-9-]', '', 'g'), ''), 40),
    v_xp_total, segunda, v_xp_semana, v_dias, v_seq, v_seq_max,
    coalesce((select array_agg(c) from (select distinct c from unnest(coalesce(p_conquistas, '{}')) as c where c ~ '^[a-z0-9-]{1,60}$' limit 300) x), '{}'),
    least(greatest(coalesce(p_nivel, 1), 1), 1000),
    left(regexp_replace(coalesce(p_titulo, ''), '[<>]', '', 'g'), 40),
    now()
  )
  on conflict (id) do update set
    curso_atual = excluded.curso_atual, xp_total = excluded.xp_total, semana = excluded.semana,
    xp_semana = excluded.xp_semana, dias_semana = excluded.dias_semana,
    sequencia_atual = excluded.sequencia_atual, sequencia_maxima = excluded.sequencia_maxima,
    conquistas = excluded.conquistas, nivel = excluded.nivel, titulo = excluded.titulo, atualizado_em = now();
end;
$$;

-- Rank da semana: os 20 primeiros e a minha posição. Só quem tem perfil
-- público, ligou o rank e não está oculto. Zera toda segunda (semana nova).
create or replace function public.rank_semanal(p_tipo text)
returns table (posicao bigint, id uuid, apelido text, avatar text, xp_semana int, dias_semana int, sequencia_atual int, sou_eu boolean)
language sql stable security definer
set search_path = ''
as $$
  with participantes as (
    select p.id, p.apelido, p.avatar, r.xp_semana, r.dias_semana, r.sequencia_atual
    from public.perfis p
    join public.resumos_publicos r on r.id = p.id
    where p.publico and p.participa_rank and not p.oculto
      and r.semana = public.segunda_desta_semana()
      and (select auth.uid()) is not null
  ), ordenado as (
    select row_number() over (
             order by
               case when p_tipo = 'constancia' then x.dias_semana else x.xp_semana end desc,
               case when p_tipo = 'constancia' then x.sequencia_atual else x.dias_semana end desc,
               x.apelido
           ) as posicao, x.*
    from participantes x
  )
  select o.posicao, o.id, o.apelido, o.avatar, o.xp_semana, o.dias_semana, o.sequencia_atual, o.id = (select auth.uid())
  from ordenado o
  where o.posicao <= 20 or o.id = (select auth.uid());
$$;

-- Denunciar um perfil. No máximo 5 por dia por pessoa.
create or replace function public.denunciar(p_alvo uuid, p_motivo text)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'entre na sua conta primeiro'; end if;
  if p_alvo = eu then raise exception 'não dá para denunciar o próprio perfil'; end if;
  if char_length(coalesce(trim(p_motivo), '')) not between 1 and 300 then raise exception 'escreva o motivo (até 300 letras)'; end if;
  if (select count(*) from public.denuncias where denunciante = eu and criado_em > now() - interval '1 day') >= 5 then
    raise exception 'limite de denúncias por hoje';
  end if;
  insert into public.denuncias (denunciante, alvo, motivo) values (eu, p_alvo, trim(p_motivo));
end;
$$;

-- Dono: esconder ou mostrar um perfil (não apaga nada).
create or replace function public.marcar_oculto(p_alvo uuid, p_oculto boolean)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.e_dono() then raise exception 'só o dono do site pode fazer isso'; end if;
  update public.perfis set oculto = coalesce(p_oculto, false) where id = p_alvo;
end;
$$;

-- Apaga TODOS os dados da pessoa e a própria conta de login.
-- NÃO TESTADO EM BANCO REAL. Precisa ser criada por um usuário com
-- permissão no esquema auth (no SQL Editor do Supabase, o padrão é o "postgres").
create or replace function public.apagar_minha_conta()
returns void
language plpgsql security definer
set search_path = ''
as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'entre na sua conta primeiro'; end if;
  delete from public.denuncias where denunciante = eu or alvo = eu;
  delete from public.resumos_publicos where id = eu;
  delete from public.dados_privados where id = eu;
  delete from public.donos where id = eu;
  delete from public.perfis where id = eu;
  delete from auth.users where id = eu;
end;
$$;

-- Quem pode chamar cada função: só quem está logado (nunca o "public" nem o anônimo).
-- segunda_desta_semana e o gatilho dados_privados_carimbo não são chamados pelo site:
-- rodam só dentro das outras funções e da tabela, então ninguém recebe execute neles.
revoke all on function public.e_dono() from public, anon;
revoke all on function public.segunda_desta_semana() from public, anon, authenticated;
revoke all on function public.enviar_resumo(text, int, int, int, int, int, text[], int, text) from public, anon;
revoke all on function public.rank_semanal(text) from public, anon;
revoke all on function public.denunciar(uuid, text) from public, anon;
revoke all on function public.marcar_oculto(uuid, boolean) from public, anon;
revoke all on function public.apagar_minha_conta() from public, anon;
revoke all on function public.dados_privados_carimbo() from public, anon, authenticated;
grant execute on function public.e_dono() to authenticated;   -- usada pelas políticas (rodam como quem está logado)
grant execute on function public.enviar_resumo(text, int, int, int, int, int, text[], int, text) to authenticated;
grant execute on function public.rank_semanal(text) to authenticated;
grant execute on function public.denunciar(uuid, text) to authenticated;
grant execute on function public.marcar_oculto(uuid, boolean) to authenticated;
grant execute on function public.apagar_minha_conta() to authenticated;

-- Fim. Para se tornar dono, veja nuvem/PASSO-A-PASSO.md (um insert em public.donos).
