-- =====================================================================
-- CONSTANTE: migração da moldura e do título do perfil
-- ---------------------------------------------------------------------
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- Rode DEPOIS do nuvem/esquema.sql e do nuvem/migracao-perfil.sql.
-- Pode rodar quantas vezes quiser: não apaga dados e não dá erro na
-- segunda vez. Se um dia você rodar um daqueles dois de novo, rode este
-- logo depois (eles voltam a ficha e as permissões para a forma antiga).
--
-- O que este arquivo acrescenta:
--  1. perfis.moldura_id e perfis.titulo_id: só o NOME do item escolhido
--     (letras minúsculas, números e hífen, até 40). O desenho e o texto
--     ficam no site, num catálogo fixo. Um nome desconhecido é ignorado.
--  2. ver_perfil passa a devolver os dois campos.
--  3. rank_semanal_visual: o rank com foto, moldura e título.
--  4. restaurar_visual: o dono do site volta um perfil ao padrão.
--
-- Segurança: a RLS de perfis continua a mesma (cada um só muda o seu).
-- A única permissão nova na tabela é mudar estas duas colunas. Quem não
-- entrou continua sem ler tabela nenhuma: só chama ver_perfil, com um
-- apelido exato. Funções com search_path vazio e nomes completos.
--
-- O banco não confere se a pessoa GANHOU o item: é só enfeite, e quem
-- confere é o navegador dela.
--
-- NÃO TESTADO EM BANCO REAL: revisado com cuidado e testado só com a
-- nuvem simulada do site. Confira com nuvem/TESTE-COM-DUAS-CONTAS.md.
-- =====================================================================

-- Avisa com clareza se faltou rodar os outros dois antes.
do $$
begin
  if to_regclass('public.perfis') is null or to_regclass('public.perfis_extra') is null
     or to_regprocedure('public.rank_semanal_foto(text)') is null or to_regprocedure('public.e_dono()') is null then
    raise exception 'Rode antes o nuvem/esquema.sql e o nuvem/migracao-perfil.sql. Nada foi mudado.';
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 1. AS DUAS COLUNAS
-- ---------------------------------------------------------------------
alter table public.perfis add column if not exists moldura_id text;
alter table public.perfis add column if not exists titulo_id text;

alter table public.perfis drop constraint if exists perfis_moldura_formato;
alter table public.perfis add constraint perfis_moldura_formato check (moldura_id is null or moldura_id ~ '^[a-z0-9-]{1,40}$');
alter table public.perfis drop constraint if exists perfis_titulo_formato;
alter table public.perfis add constraint perfis_titulo_formato check (titulo_id is null or titulo_id ~ '^[a-z0-9-]{1,40}$');

-- A política perfis_mudar (esquema.sql) já garante que cada um só muda a própria linha.
revoke update (moldura_id, titulo_id) on public.perfis from public, anon;
grant update (moldura_id, titulo_id) on public.perfis to authenticated;


-- ---------------------------------------------------------------------
-- 2. A FICHA PÚBLICA (a mesma de migracao-perfil.sql, com dois campos a mais)
-- ---------------------------------------------------------------------
create or replace function public.ver_perfil(p_apelido text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'apelido', p.apelido,
    'avatar', case when coalesce(e.foto_oculta, false) then null else p.avatar end,   -- foto escondida pelo dono: o site mostra as iniciais
    'foto', case when coalesce(e.foto_oculta, false) then null else e.foto end,
    'moldura_id', p.moldura_id,
    'titulo_id', p.titulo_id,
    'nivel', coalesce(r.nivel, 1),
    'titulo', r.titulo,
    'curso_atual', r.curso_atual,
    'sequencia_atual', coalesce(r.sequencia_atual, 0),
    'sequencia_maxima', coalesce(r.sequencia_maxima, 0),
    'xp_total', coalesce(r.xp_total, 0),
    'conquistas', case when coalesce(e.mostrar_conquistas, true) then to_jsonb(coalesce(r.conquistas, '{}'::text[])) else null end,
    'projetos', case when coalesce(e.mostrar_projetos, false) then e.projetos else null end
  )
  from public.perfis p
  left join public.resumos_publicos r on r.id = p.id
  left join public.perfis_extra e on e.id = p.id
  where p_apelido ~ '^[A-Za-z0-9_]{3,20}$'
    and lower(p.apelido) = lower(p_apelido)
    and p.publico and not p.oculto
  limit 1;
$$;


-- ---------------------------------------------------------------------
-- 3. O RANK COM MOLDURA E TÍTULO
-- ---------------------------------------------------------------------
-- É uma função nova de propósito: trocar o formato de rank_semanal_foto faria o
-- migracao-perfil.sql dar erro se rodado de novo. Quem participa é decidido em rank_semanal.
create or replace function public.rank_semanal_visual(p_tipo text)
returns table (posicao bigint, id uuid, apelido text, avatar text, xp_semana int, dias_semana int, sequencia_atual int, sou_eu boolean, foto text, moldura_id text, titulo_id text)
language sql stable security definer
set search_path = ''
as $$
  select k.posicao, k.id, k.apelido, k.avatar, k.xp_semana, k.dias_semana, k.sequencia_atual, k.sou_eu, k.foto, p.moldura_id, p.titulo_id
  from public.rank_semanal_foto(p_tipo) k
  join public.perfis p on p.id = k.id
  order by k.posicao;
$$;


-- ---------------------------------------------------------------------
-- 4. MODERAÇÃO
-- ---------------------------------------------------------------------
-- Dono: volta a moldura e o título de um perfil ao padrão (não apaga mais nada).
create or replace function public.restaurar_visual(p_alvo uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.e_dono() then raise exception 'só o dono do site pode fazer isso'; end if;
  update public.perfis set moldura_id = null, titulo_id = null where id = p_alvo;
end;
$$;


-- ---------------------------------------------------------------------
-- 5. QUEM PODE CHAMAR CADA FUNÇÃO
-- ---------------------------------------------------------------------
revoke all on function public.rank_semanal_visual(text) from public, anon;
revoke all on function public.restaurar_visual(uuid) from public, anon;
grant execute on function public.rank_semanal_visual(text) to authenticated;
grant execute on function public.restaurar_visual(uuid) to authenticated;   -- a função confere se é o dono

-- Continua sendo a única função aberta a quem não entrou.
revoke all on function public.ver_perfil(text) from public;
grant execute on function public.ver_perfil(text) to anon, authenticated;

-- A API do Supabase percebe as novidades na hora.
notify pgrst, 'reload schema';

-- Conferência (opcional). Rode separado; as quatro colunas devem vir "true":
--   select has_column_privilege('authenticated', 'public.perfis', 'moldura_id', 'update') as logado_muda_moldura,
--          not has_column_privilege('authenticated', 'public.perfis', 'oculto', 'update') as logado_nao_muda_oculto,
--          not has_table_privilege('anon', 'public.perfis', 'select') as anon_nao_le,
--          not has_function_privilege('anon', 'public.rank_semanal_visual(text)', 'execute') as anon_nao_ve_rank;
