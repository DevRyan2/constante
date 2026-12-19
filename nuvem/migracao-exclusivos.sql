-- =====================================================================
-- CONSTANTE: enfeites exclusivos (presentes do dono do site)
-- ---------------------------------------------------------------------
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- Rode DEPOIS do nuvem/migracao-visual-2.sql (a ordem está no
-- nuvem/PASSO-A-PASSO.md). Pode rodar quantas vezes quiser: não apaga
-- dados e não dá erro na segunda vez.
--
-- O site funciona SEM este arquivo: os exclusivos simplesmente não
-- aparecem para ninguém. Depois de rodar, o dono concede um item para uma
-- conta com o modelo nuvem/conceder-exclusivo.sql.
--
-- O que este arquivo acrescenta:
--  1. A tabela enfeites_concedidos: quem ganhou qual item "exclusivo-...".
--     Cada pessoa LÊ só as próprias linhas. NINGUÉM escreve pelo site
--     (não há política de insert, update nem delete): só pelas funções
--     abaixo, que conferem se quem chama é o dono do site.
--  2. conceder_enfeite(email, id) e revogar_enfeite(email, id): só o dono
--     do site (ou o SQL Editor do próprio Supabase) pode rodar.
--  3. Uma conferência no banco ao salvar o perfil: um item "exclusivo-..."
--     usado SEM concessão é tirado (vira vazio) antes de gravar. Revogar
--     tira o item do perfil público na hora.
--
-- Regra de ouro: exclusivos são só enfeite. Nada no banco nem no site lê
-- esta tabela para calcular XP, nível, sequência, conquistas, missões,
-- rank ou estatísticas.
--
-- Ser dono do site (tabela donos) e ter um exclusivo são coisas SEPARADAS:
-- o dono também só tem os itens que concedeu para a própria conta.
--
-- Segurança: funções SECURITY DEFINER só onde precisa (ler e-mail em
-- auth.users e conferir concessões de outra pessoa ao salvar), todas com
-- search_path vazio e nomes completos. Tirado de public e anon. Nenhuma
-- chave secreta. Nenhum e-mail fica escrito neste arquivo.
--
-- NÃO TESTADO EM BANCO REAL: revisado com cuidado e testado só com a
-- nuvem simulada do site. Confira com a seção 2.5 do PASSO-A-PASSO.
-- =====================================================================

-- Avisa com clareza se faltou rodar os outros antes.
do $$
begin
  if to_regclass('public.perfis') is null or to_regprocedure('public.e_dono()') is null
     or not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'perfis' and column_name = 'moldura_id') then
    raise exception 'Rode antes o nuvem/esquema.sql, o nuvem/migracao-perfil.sql, o nuvem/migracao-visual.sql e o nuvem/migracao-visual-2.sql. Nada foi mudado.';
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 1. A TABELA
-- ---------------------------------------------------------------------
create table if not exists public.enfeites_concedidos (
  usuario uuid not null references auth.users (id) on delete cascade,
  enfeite text not null check (enfeite ~ '^exclusivo-[a-z0-9-]{1,40}$'),
  concedido_em timestamptz not null default now(),
  primary key (usuario, enfeite)
);

alter table public.enfeites_concedidos enable row level security;

drop policy if exists enfeites_ler_os_meus on public.enfeites_concedidos;
create policy enfeites_ler_os_meus on public.enfeites_concedidos
  for select to authenticated
  using (usuario = (select auth.uid()));
-- Sem política de insert, update e delete: pelo site ninguém escreve aqui.

revoke all on public.enfeites_concedidos from public, anon, authenticated;
grant select on public.enfeites_concedidos to authenticated;


-- ---------------------------------------------------------------------
-- 2. CONFERÊNCIA AO SALVAR O PERFIL
-- ---------------------------------------------------------------------
-- Olha os campos de enfeite que existirem (moldura, título, cor e estilo
-- do nome, tags e insígnias) e tira todo "exclusivo-..." que a pessoa não
-- ganhou. Lê a linha como JSON: funciona com ou sem as colunas de
-- migracao-visual-2.sql.
create or replace function public.perfis_conferir_exclusivos()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  j jsonb := to_jsonb(new);
  campo text;
  lista jsonb;
begin
  foreach campo in array array['moldura_id', 'titulo_id', 'nome_cor', 'nome_estilo', 'nome_fonte'] loop
    if j ? campo and jsonb_typeof(j -> campo) = 'string' and (j ->> campo) like 'exclusivo-%'
       and not exists (select 1 from public.enfeites_concedidos c where c.usuario = new.id and c.enfeite = j ->> campo) then
      j := jsonb_set(j, array[campo], 'null'::jsonb);
    end if;
  end loop;
  foreach campo in array array['tags_equipadas', 'insignias_destaque'] loop
    if j ? campo and jsonb_typeof(j -> campo) = 'array' then
      select coalesce(jsonb_agg(t.x order by t.n), '[]'::jsonb) into lista
        from jsonb_array_elements_text(j -> campo) with ordinality as t(x, n)
       where t.x not like 'exclusivo-%'
          or exists (select 1 from public.enfeites_concedidos c where c.usuario = new.id and c.enfeite = t.x);
      j := jsonb_set(j, array[campo], lista);
    end if;
  end loop;
  new := jsonb_populate_record(new, j);
  return new;
end;
$$;

drop trigger if exists perfis_exclusivos on public.perfis;
create trigger perfis_exclusivos
  before insert or update on public.perfis
  for each row execute function public.perfis_conferir_exclusivos();

revoke all on function public.perfis_conferir_exclusivos() from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 3. CONCEDER E REVOGAR (só o dono do site)
-- ---------------------------------------------------------------------
-- Quem pode: uma conta da tabela donos (pelo site) ou o próprio SQL Editor
-- do Supabase (que entra como postgres). Mais ninguém.
create or replace function public.conceder_enfeite(p_email text, p_enfeite text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  alvo uuid;
begin
  if not (public.e_dono() or session_user in ('postgres', 'supabase_admin')) then
    raise exception 'só o dono do site pode conceder enfeites';
  end if;
  if p_enfeite is null or p_enfeite !~ '^exclusivo-[a-z0-9-]{1,40}$' then
    raise exception 'id inválido: use um id que comece com exclusivo- (veja a lista no nuvem/conceder-exclusivo.sql)';
  end if;
  select u.id into alvo from auth.users u where lower(u.email) = lower(trim(p_email)) limit 1;
  if alvo is null then
    raise exception 'nenhuma conta com este e-mail. A pessoa precisa entrar no site uma vez antes.';
  end if;
  insert into public.enfeites_concedidos (usuario, enfeite) values (alvo, p_enfeite)
    on conflict (usuario, enfeite) do nothing;
  return 'concedido: ' || p_enfeite;
end;
$$;

create or replace function public.revogar_enfeite(p_email text, p_enfeite text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  alvo uuid;
begin
  if not (public.e_dono() or session_user in ('postgres', 'supabase_admin')) then
    raise exception 'só o dono do site pode revogar enfeites';
  end if;
  select u.id into alvo from auth.users u where lower(u.email) = lower(trim(p_email)) limit 1;
  if alvo is null then
    raise exception 'nenhuma conta com este e-mail.';
  end if;
  delete from public.enfeites_concedidos c where c.usuario = alvo and c.enfeite = p_enfeite;
  -- Uma gravação "sem mudança" faz a conferência acima rodar: o item sai do perfil público na hora.
  update public.perfis set moldura_id = moldura_id where id = alvo;
  return 'revogado: ' || p_enfeite;
end;
$$;

revoke all on function public.conceder_enfeite(text, text) from public, anon;
revoke all on function public.revogar_enfeite(text, text) from public, anon;
grant execute on function public.conceder_enfeite(text, text) to authenticated;   -- a função confere se é o dono
grant execute on function public.revogar_enfeite(text, text) to authenticated;


-- ---------------------------------------------------------------------
-- 4. LIMPEZA (só na primeira vez faz algo): um exclusivo que já estivesse
-- gravado sem concessão sai do perfil.
-- ---------------------------------------------------------------------
update public.perfis p set moldura_id = p.moldura_id
 where to_jsonb(p)::text like '%"exclusivo-%';

-- A API do Supabase percebe as novidades na hora.
notify pgrst, 'reload schema';

-- Conferência (opcional). Rode separado; tudo deve vir "true":
--   select (select relrowsecurity from pg_class where oid = 'public.enfeites_concedidos'::regclass) as rls_ligada,
--          not has_table_privilege('anon', 'public.enfeites_concedidos', 'select') as anon_nao_le,
--          not has_table_privilege('authenticated', 'public.enfeites_concedidos', 'insert') as site_nao_grava,
--          not has_function_privilege('anon', 'public.conceder_enfeite(text, text)', 'execute') as anon_nao_concede,
--          exists (select 1 from pg_trigger where tgname = 'perfis_exclusivos') as conferencia_ligada;
