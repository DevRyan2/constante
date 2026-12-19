-- =====================================================================
-- CONSTANTE: migração do estilo e da cor do nome, das tags e das
-- insígnias destacadas do perfil
-- ---------------------------------------------------------------------
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- Rode DEPOIS do nuvem/esquema.sql, do nuvem/migracao-perfil.sql e do
-- nuvem/migracao-visual.sql. Pode rodar quantas vezes quiser: não apaga
-- dados e não dá erro na segunda vez. Se um dia você rodar um daqueles
-- três de novo, rode este logo depois (eles voltam a ficha, o rank e as
-- permissões para a forma deles).
--
-- O site funciona SEM este arquivo: o estilo das letras, a cor, as tags e as
-- insígnias destacadas ficam só no aparelho da pessoa. Depois de rodar,
-- os outros passam a ver no rank, na lista de pessoas e no perfil público.
--
-- O que este arquivo acrescenta:
--  1. Em perfis: nome_estilo, nome_cor (um nome cada), tags_equipadas
--     (até 2 nomes) e insignias_destaque (até 3 nomes). Só NOMES de
--     itens: letras minúsculas, números, hífen e sublinhado, de 1 a 40.
--     Nenhum texto livre. O desenho fica no site, num catálogo fixo, e o
--     site ignora um nome que não conhece (e nunca monta HTML com eles).
--  2. ver_perfil passa a devolver os quatro campos.
--  3. rank_semanal_visual2: o rank com os quatro campos.
--  4. restaurar_visual (o dono volta um perfil ao padrão) limpa também
--     os quatro campos.
--
-- JÁ RODOU A VERSÃO ANTIGA DESTE ARQUIVO (com nome_fonte)? Sem problema:
-- rodar esta troca a coluna nome_fonte por nome_estilo, apaga as fontes
-- antigas (que não existem mais no site; cada pessoa escolhe um estilo de
-- novo) e refaz a ficha e o rank. As outras colunas não mudam.
--
-- Segurança: a RLS de perfis continua a mesma (cada um só muda o seu).
-- A única permissão nova na tabela é mudar estas quatro colunas, só para
-- quem entrou. Quem não entrou continua sem ler tabela nenhuma: só chama
-- ver_perfil, com um apelido exato. SECURITY DEFINER só onde já era usado
-- (ver_perfil e restaurar_visual); o rank novo roda com as permissões de
-- quem chama. Todas as funções com search_path vazio e nomes completos.
-- Nenhuma chave secreta: o site usa só a chave pública (sb_publishable_).
--
-- HONESTIDADE, NÃO SEGURANÇA: quem decide se a pessoa GANHOU um item é o
-- navegador dela (as regras ficam no site). O banco só confere o FORMATO.
-- Alguém que mexa no próprio navegador pode mostrar um item que não
-- ganhou. Por isso tudo isto é só enfeite: não dá XP, não muda o rank e
-- não libera nada.
--
-- NÃO TESTADO EM BANCO REAL: revisado com cuidado e testado só com a
-- nuvem simulada do site. Confira com a seção 8 do nuvem/PASSO-A-PASSO.md.
-- =====================================================================

-- Avisa com clareza se faltou rodar os outros antes.
do $$
begin
  if to_regclass('public.perfis') is null or to_regclass('public.perfis_extra') is null
     or to_regprocedure('public.rank_semanal_visual(text)') is null or to_regprocedure('public.e_dono()') is null
     or not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'perfis' and column_name = 'moldura_id') then
    raise exception 'Rode antes o nuvem/esquema.sql, o nuvem/migracao-perfil.sql e o nuvem/migracao-visual.sql. Nada foi mudado.';
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 1. AS QUATRO COLUNAS
-- ---------------------------------------------------------------------
-- A versão antiga deste arquivo criava "nome_fonte" (fontes de arquivo, que
-- saíram do site). Agora é "nome_estilo" (estilos de letra). Se só existir a
-- antiga, ela muda de nome (as permissões vão junto) e os valores antigos,
-- que não são estilos, são apagados. Se as duas existirem, a antiga fica
-- quieta, sem uso.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'perfis' and column_name = 'nome_fonte')
     and not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'perfis' and column_name = 'nome_estilo') then
    alter table public.perfis drop constraint if exists perfis_nome_fonte_formato;
    alter table public.perfis rename column nome_fonte to nome_estilo;
  end if;
end;
$$;
alter table public.perfis add column if not exists nome_estilo text;
alter table public.perfis add column if not exists nome_cor text;
alter table public.perfis add column if not exists tags_equipadas text[] default '{}'::text[];
alter table public.perfis add column if not exists insignias_destaque text[] default '{}'::text[];

-- Um nome: letras minúsculas, números, hífen e sublinhado, de 1 a 40.
alter table public.perfis drop constraint if exists perfis_nome_estilo_formato;
alter table public.perfis add constraint perfis_nome_estilo_formato check (nome_estilo is null or nome_estilo ~ '^[a-z0-9_-]{1,40}$');
alter table public.perfis drop constraint if exists perfis_nome_cor_formato;
alter table public.perfis add constraint perfis_nome_cor_formato check (nome_cor is null or nome_cor ~ '^[a-z0-9_-]{1,40}$');

-- Uma lista: vazia, ou de 1 dimensão, com no máximo N nomes, cada um no formato acima.
-- Juntando com vírgula, a lista inteira tem de casar com "nome(,nome)*"; como nenhum nome
-- pode ter vírgula (conferido juntando sem separador), cada pedaço é um item. Item nulo
-- vira "*" e não passa; item vazio também não passa.
alter table public.perfis drop constraint if exists perfis_tags_formato;
alter table public.perfis add constraint perfis_tags_formato check (
  tags_equipadas is null or cardinality(tags_equipadas) = 0 or (
    array_ndims(tags_equipadas) = 1
    and cardinality(tags_equipadas) <= 2
    and position(',' in array_to_string(tags_equipadas, '')) = 0
    and array_to_string(tags_equipadas, ',', '*') ~ '^[a-z0-9_-]{1,40}(,[a-z0-9_-]{1,40})*$'
  )
);
alter table public.perfis drop constraint if exists perfis_insignias_formato;
alter table public.perfis add constraint perfis_insignias_formato check (
  insignias_destaque is null or cardinality(insignias_destaque) = 0 or (
    array_ndims(insignias_destaque) = 1
    and cardinality(insignias_destaque) <= 3
    and position(',' in array_to_string(insignias_destaque, '')) = 0
    and array_to_string(insignias_destaque, ',', '*') ~ '^[a-z0-9_-]{1,40}(,[a-z0-9_-]{1,40})*$'
  )
);

-- A política perfis_mudar (esquema.sql) já garante que cada um só muda a própria linha.
-- Ler: o "grant select on public.perfis to authenticated" do esquema.sql já vale para colunas novas,
-- e a política perfis_ler continua mostrando só o próprio perfil e os públicos não ocultos.
revoke update (nome_estilo, nome_cor, tags_equipadas, insignias_destaque) on public.perfis from public, anon;
grant update (nome_estilo, nome_cor, tags_equipadas, insignias_destaque) on public.perfis to authenticated;

-- Só os 20 estilos do site (dados/estilos-letra.json) ficam. O resto (fontes antigas) vira "sem estilo".
update public.perfis set nome_estilo = null
 where nome_estilo is not null
   and nome_estilo <> all (array['fraktur', 'fraktur-negrito', 'monoespaco', 'duplo', 'script', 'script-negrito', 'negrito', 'italico', 'negrito-italico', 'sans', 'sans-negrito', 'sans-italico', 'sans-negrito-italico', 'largura-total', 'circulado', 'quadrado', 'circulo-preenchido', 'versalete', 'canadense', 'oriental']);


-- ---------------------------------------------------------------------
-- 2. A FICHA PÚBLICA (a mesma de migracao-visual.sql, com quatro campos a mais)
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
    'nome_estilo', p.nome_estilo,
    'nome_cor', p.nome_cor,
    'tags_equipadas', to_jsonb(coalesce(p.tags_equipadas, '{}'::text[])),
    'insignias_destaque', to_jsonb(coalesce(p.insignias_destaque, '{}'::text[])),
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
-- 3. O RANK COM ESTILO, COR, TAGS E INSÍGNIAS
-- ---------------------------------------------------------------------
-- Função nova de propósito: mudar o formato de rank_semanal_visual faria o
-- migracao-visual.sql dar erro se rodado de novo. Quem participa continua
-- decidido em rank_semanal. Esta roda com as permissões de quem chama
-- (security invoker): os quatro campos vêm da tabela perfis, que a pessoa
-- logada já pode ler pelas regras de sempre (só perfis públicos e não ocultos,
-- e o próprio). "left join": se a linha não puder ser lida, a pessoa
-- continua no rank, só sem os enfeites novos.
-- "drop" antes de criar: as colunas de saída mudaram (nome_fonte virou nome_estilo),
-- e o Postgres não deixa trocar isso com "create or replace". As permissões voltam no passo 5.
drop function if exists public.rank_semanal_visual2(text);
create function public.rank_semanal_visual2(p_tipo text)
returns table (posicao bigint, id uuid, apelido text, avatar text, xp_semana int, dias_semana int, sequencia_atual int, sou_eu boolean, foto text, moldura_id text, titulo_id text,
               nome_estilo text, nome_cor text, tags_equipadas text[], insignias_destaque text[])
language sql stable security invoker
set search_path = ''
as $$
  select k.posicao, k.id, k.apelido, k.avatar, k.xp_semana, k.dias_semana, k.sequencia_atual, k.sou_eu, k.foto, k.moldura_id, k.titulo_id,
         p.nome_estilo, p.nome_cor, coalesce(p.tags_equipadas, '{}'::text[]), coalesce(p.insignias_destaque, '{}'::text[])
  from public.rank_semanal_visual(p_tipo) k
  left join public.perfis p on p.id = k.id
  order by k.posicao;
$$;


-- ---------------------------------------------------------------------
-- 4. MODERAÇÃO (a mesma de migracao-visual.sql, limpando também os campos novos)
-- ---------------------------------------------------------------------
create or replace function public.restaurar_visual(p_alvo uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.e_dono() then raise exception 'só o dono do site pode fazer isso'; end if;
  update public.perfis
     set moldura_id = null, titulo_id = null, nome_estilo = null, nome_cor = null,
         tags_equipadas = '{}'::text[], insignias_destaque = '{}'::text[]
   where id = p_alvo;
end;
$$;


-- ---------------------------------------------------------------------
-- 5. QUEM PODE CHAMAR CADA FUNÇÃO (o mínimo)
-- ---------------------------------------------------------------------
revoke all on function public.rank_semanal_visual2(text) from public, anon;
grant execute on function public.rank_semanal_visual2(text) to authenticated;
revoke all on function public.restaurar_visual(uuid) from public, anon;
grant execute on function public.restaurar_visual(uuid) to authenticated;   -- a função confere se é o dono

-- Continua sendo a única função aberta a quem não entrou.
revoke all on function public.ver_perfil(text) from public;
grant execute on function public.ver_perfil(text) to anon, authenticated;

-- A API do Supabase percebe as novidades na hora.
notify pgrst, 'reload schema';

-- Conferência (opcional). Rode separado; as seis colunas devem vir "true":
-- (a coluna nova: select column_name from information_schema.columns
--   where table_name = 'perfis' and column_name in ('nome_estilo', 'nome_fonte');
--  deve vir só nome_estilo, ou as duas se o banco já tinha as duas)
--   select has_column_privilege('authenticated', 'public.perfis', 'nome_estilo', 'update') as logado_muda_estilo,
--          has_column_privilege('authenticated', 'public.perfis', 'tags_equipadas', 'update') as logado_muda_tags,
--          not has_column_privilege('anon', 'public.perfis', 'nome_estilo', 'update') as anon_nao_muda,
--          not has_column_privilege('authenticated', 'public.perfis', 'oculto', 'update') as logado_nao_muda_oculto,
--          not has_table_privilege('anon', 'public.perfis', 'select') as anon_nao_le,
--          not has_function_privilege('anon', 'public.rank_semanal_visual2(text)', 'execute') as anon_nao_ve_rank;
-- E o formato (deve dar ERRO "violates check constraint"; troque SEU_APELIDO pelo seu):
--   update public.perfis set tags_equipadas = array['<b>oi</b>'] where apelido = 'SEU_APELIDO';
