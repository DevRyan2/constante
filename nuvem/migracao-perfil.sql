-- =====================================================================
-- CONSTANTE: migração do perfil com foto, perfil público e versões da nuvem
-- ---------------------------------------------------------------------
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- Rode DEPOIS do nuvem/esquema.sql. Pode rodar quantas vezes quiser:
-- não apaga dados e não dá erro na segunda vez.
-- Se um dia você rodar o esquema.sql de novo, rode este arquivo logo
-- depois (o esquema.sql recria uma política que este arquivo aperta).
--
-- O que este arquivo acrescenta:
--  1. dados_privados_versoes: as 3 últimas versões do backup de cada um.
--  2. perfis_extra: foto, "mostrar projetos", "mostrar conquistas" e
--     a lista curta de projetos (nome e data). Só a própria pessoa e o
--     dono do site leem a tabela; os outros só pela função ver_perfil.
--  3. Funções: guardar_versao_atual, salvar_perfil_extra, ver_perfil,
--     rank_semanal_foto, denunciar_apelido e marcar_foto_oculta.
--
-- Segurança: RLS ligada, GRANT de menor privilégio, funções com
-- search_path vazio e nomes completos, execute tirado de public e anon
-- onde não é preciso. A única coisa nova que quem NÃO entrou consegue
-- fazer é chamar ver_perfil com um apelido exato. Não existe função nem
-- consulta que liste perfis para quem não está logado.
--
-- NÃO TESTADO EM BANCO REAL: revisado com cuidado e testado só com a
-- nuvem simulada do site. Confira com nuvem/TESTE-COM-DUAS-CONTAS.md.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. VERSÕES ANTERIORES DO BACKUP
-- ---------------------------------------------------------------------
create table if not exists public.dados_privados_versoes (
  id bigint generated always as identity primary key,
  dono uuid not null references auth.users (id) on delete cascade,
  conteudo text not null check (octet_length(conteudo) <= 1500000),   -- o mesmo limite do bloco atual
  versao int not null check (versao between 1 and 1000),
  revisao bigint not null,
  atualizado_em timestamptz not null,                                  -- quando este bloco tinha sido gravado
  guardado_em timestamptz not null default now()                       -- quando virou "versão anterior"
);
create index if not exists dados_versoes_por_dono on public.dados_privados_versoes (dono, id desc);

alter table public.dados_privados_versoes enable row level security;
revoke all on public.dados_privados_versoes from public, anon, authenticated;
grant select on public.dados_privados_versoes to authenticated;        -- só leitura; quem grava são as funções abaixo
drop policy if exists versoes_ler on public.dados_privados_versoes;
create policy versoes_ler on public.dados_privados_versoes for select to authenticated using (dono = (select auth.uid()));

-- Guarda um bloco como "versão anterior" e deixa só as 3 mais novas da pessoa. Uso interno.
create or replace function public.guardar_versao(p_dono uuid, p_conteudo text, p_versao int, p_revisao bigint, p_atualizado_em timestamptz)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.dados_privados_versoes v where v.dono = p_dono and v.revisao = p_revisao) then
    return;   -- esta já está guardada
  end if;
  insert into public.dados_privados_versoes (dono, conteudo, versao, revisao, atualizado_em)
  values (p_dono, p_conteudo, p_versao, p_revisao, p_atualizado_em);
  delete from public.dados_privados_versoes v
  where v.dono = p_dono
    and v.id not in (select x.id from public.dados_privados_versoes x where x.dono = p_dono order by x.id desc limit 3);
end;
$$;

-- A cada gravação: se a última versão guardada tem mais de 6 horas (ou não há nenhuma),
-- guarda a que está sendo trocada. Assim as 3 cobrem dias diferentes, não os últimos segundos.
create or replace function public.dados_privados_versionar()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.dados_privados_versoes v
    where v.dono = old.id and v.guardado_em > now() - interval '6 hours'
  ) then
    perform public.guardar_versao(old.id, old.conteudo, old.versao, old.revisao, old.atualizado_em);
  end if;
  return null;   -- roda depois da gravação: o retorno não é usado
end;
$$;
drop trigger if exists dados_privados_versionar on public.dados_privados;
create trigger dados_privados_versionar after update on public.dados_privados
  for each row execute function public.dados_privados_versionar();

-- O site chama antes de trocar a nuvem inteira (aparelho venceu, ou "voltar para a versão anterior").
create or replace function public.guardar_versao_atual()
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  linha public.dados_privados%rowtype;
begin
  if eu is null then raise exception 'entre na sua conta primeiro'; end if;
  select * into linha from public.dados_privados d where d.id = eu;
  if found then perform public.guardar_versao(linha.id, linha.conteudo, linha.versao, linha.revisao, linha.atualizado_em); end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 2. FOTO E ESCOLHAS DO PERFIL PÚBLICO
-- ---------------------------------------------------------------------
create table if not exists public.perfis_extra (
  id uuid primary key references public.perfis (id) on delete cascade,
  -- miniatura 128x128: só JPEG ou WebP (nunca SVG), começando com a assinatura do formato, até 24 KB
  foto text check (
    foto is null or (
      octet_length(foto) <= 24576
      and (foto ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]+={0,2}$' or foto ~ '^data:image/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$')
    )
  ),
  foto_oculta boolean not null default false,          -- só o dono do site mexe (função marcar_foto_oculta)
  mostrar_projetos boolean not null default false,     -- começa DESLIGADO
  mostrar_conquistas boolean not null default true,
  projetos jsonb not null default '[]'::jsonb check (jsonb_typeof(projetos) = 'array' and octet_length(projetos::text) <= 20000),
  atualizado_em timestamptz not null default now()
);

alter table public.perfis_extra enable row level security;
revoke all on public.perfis_extra from public, anon, authenticated;
grant select on public.perfis_extra to authenticated;                  -- só leitura; quem grava são as funções abaixo
drop policy if exists extra_ler on public.perfis_extra;
create policy extra_ler on public.perfis_extra for select to authenticated
  using (id = (select auth.uid()) or (select public.e_dono()));

-- "Mostrar conquistas" desligado precisa valer também para quem consulta a tabela direto:
-- a partir daqui, o resumo dos OUTROS só sai pelas funções ver_perfil e rank_semanal_foto.
drop policy if exists resumos_ler on public.resumos_publicos;
create policy resumos_ler on public.resumos_publicos for select to authenticated
  using (id = (select auth.uid()) or (select public.e_dono()));

-- Grava a foto e as escolhas de quem está logado. Com o perfil privado, a foto e os projetos NÃO ficam na nuvem.
create or replace function public.salvar_perfil_extra(p_foto text, p_mostrar_projetos boolean, p_mostrar_conquistas boolean, p_projetos jsonb)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  eh_publico boolean;
  v_foto text := nullif(p_foto, '');
  v_projetos jsonb := '[]'::jsonb;
begin
  if eu is null then raise exception 'entre na sua conta primeiro'; end if;
  select p.publico into eh_publico from public.perfis p where p.id = eu;
  if not found then raise exception 'crie o seu perfil primeiro'; end if;

  if not eh_publico then v_foto := null; end if;
  if v_foto is not null and (
       octet_length(v_foto) > 24576
       or not (v_foto ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]+={0,2}$' or v_foto ~ '^data:image/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$')) then
    raise exception 'foto inválida: use JPEG ou WebP de até 24 KB';
  end if;

  if eh_publico and coalesce(p_mostrar_projetos, false) and jsonb_typeof(p_projetos) = 'array' then
    if octet_length(p_projetos::text) > 60000 then raise exception 'projetos demais'; end if;
    -- só nome (sem < > nem caracteres de controle, até 60 letras) e data
    select coalesce(jsonb_agg(jsonb_build_object('nome', x.nome, 'data', x.data) order by x.ordem), '[]'::jsonb) into v_projetos
    from (
      select left(trim(regexp_replace(t.item ->> 'nome', '[<>]|[[:cntrl:]]', '', 'g')), 60) as nome, t.item ->> 'data' as data, t.ordem
      from jsonb_array_elements(p_projetos) with ordinality as t (item, ordem)
      where jsonb_typeof(t.item) = 'object'
        and trim(regexp_replace(coalesce(t.item ->> 'nome', ''), '[<>]|[[:cntrl:]]', '', 'g')) <> ''
        and coalesce(t.item ->> 'data', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      order by t.ordem
      limit 50
    ) x;
  end if;

  insert into public.perfis_extra as e (id, foto, mostrar_projetos, mostrar_conquistas, projetos, atualizado_em)
  values (eu, v_foto, coalesce(p_mostrar_projetos, false), coalesce(p_mostrar_conquistas, true), v_projetos, now())
  on conflict (id) do update set
    foto = excluded.foto, mostrar_projetos = excluded.mostrar_projetos,
    mostrar_conquistas = excluded.mostrar_conquistas, projetos = excluded.projetos, atualizado_em = now();
  -- foto_oculta não muda aqui: foto escondida pelo dono continua escondida, mesmo trocando a foto
end;
$$;

-- Desligou "Perfil público": a foto e os projetos saem da nuvem na hora, mesmo que o site não peça.
create or replace function public.perfil_ficou_privado()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if old.publico and not new.publico then
    update public.perfis_extra set foto = null, projetos = '[]'::jsonb, atualizado_em = now() where id = new.id;
  end if;
  return null;
end;
$$;
drop trigger if exists perfil_ficou_privado on public.perfis;
create trigger perfil_ficou_privado after update of publico on public.perfis
  for each row execute function public.perfil_ficou_privado();


-- ---------------------------------------------------------------------
-- 3. PERFIL VISÍVEL PARA QUALQUER PESSOA
-- ---------------------------------------------------------------------
-- Devolve SÓ os campos da ficha, SÓ de perfil público e não escondido. Para inexistente, privado
-- ou escondido a resposta é a mesma: null. Não devolve id, e-mail, datas de acesso nem dados privados.
create or replace function public.ver_perfil(p_apelido text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'apelido', p.apelido,
    'avatar', case when coalesce(e.foto_oculta, false) then null else p.avatar end,   -- foto escondida pelo dono: o site mostra as iniciais
    'foto', case when coalesce(e.foto_oculta, false) then null else e.foto end,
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

-- O rank da semana com a miniatura (só de quem participa, é público e não teve a foto escondida).
-- É uma função nova de propósito: trocar o formato de rank_semanal faria o esquema.sql dar erro se rodado de novo.
create or replace function public.rank_semanal_foto(p_tipo text)
returns table (posicao bigint, id uuid, apelido text, avatar text, xp_semana int, dias_semana int, sequencia_atual int, sou_eu boolean, foto text)
language sql stable security definer
set search_path = ''
as $$
  select k.posicao, k.id, k.apelido, case when coalesce(e.foto_oculta, false) then null else k.avatar end, k.xp_semana, k.dias_semana, k.sequencia_atual, k.sou_eu,
         case when coalesce(e.foto_oculta, false) then null else e.foto end
  from public.rank_semanal(p_tipo) k
  left join public.perfis_extra e on e.id = k.id
  order by k.posicao;
$$;


-- ---------------------------------------------------------------------
-- 4. MODERAÇÃO
-- ---------------------------------------------------------------------
-- Denunciar pela página pública (#/u/APELIDO), que não conhece o id. Só para quem está logado.
create or replace function public.denunciar_apelido(p_apelido text, p_motivo text)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare alvo uuid;
begin
  if auth.uid() is null then raise exception 'entre na sua conta primeiro'; end if;
  select p.id into alvo from public.perfis p where lower(p.apelido) = lower(p_apelido) and p.publico and not p.oculto;
  if alvo is null then raise exception 'este perfil não está disponível'; end if;
  perform public.denunciar(alvo, p_motivo);   -- confere o motivo e o limite de 5 por dia
end;
$$;

-- Dono: esconder ou mostrar só a foto (o perfil continua; no lugar da foto aparecem as iniciais).
create or replace function public.marcar_foto_oculta(p_alvo uuid, p_oculta boolean)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.e_dono() then raise exception 'só o dono do site pode fazer isso'; end if;
  insert into public.perfis_extra as e (id, foto_oculta) values (p_alvo, coalesce(p_oculta, false))
  on conflict (id) do update set foto_oculta = excluded.foto_oculta;
end;
$$;


-- ---------------------------------------------------------------------
-- 5. QUEM PODE CHAMAR CADA FUNÇÃO
-- ---------------------------------------------------------------------
-- Uso interno (gatilhos e apoio): ninguém do site chama.
revoke all on function public.guardar_versao(uuid, text, int, bigint, timestamptz) from public, anon, authenticated;
revoke all on function public.dados_privados_versionar() from public, anon, authenticated;
revoke all on function public.perfil_ficou_privado() from public, anon, authenticated;

-- Só quem está logado.
revoke all on function public.guardar_versao_atual() from public, anon;
revoke all on function public.salvar_perfil_extra(text, boolean, boolean, jsonb) from public, anon;
revoke all on function public.rank_semanal_foto(text) from public, anon;
revoke all on function public.denunciar_apelido(text, text) from public, anon;
revoke all on function public.marcar_foto_oculta(uuid, boolean) from public, anon;
grant execute on function public.guardar_versao_atual() to authenticated;
grant execute on function public.salvar_perfil_extra(text, boolean, boolean, jsonb) to authenticated;
grant execute on function public.rank_semanal_foto(text) to authenticated;
grant execute on function public.denunciar_apelido(text, text) to authenticated;
grant execute on function public.marcar_foto_oculta(uuid, boolean) to authenticated;   -- a função confere se é o dono

-- A única função aberta a quem não entrou: ver UM perfil público, sabendo o apelido.
revoke all on function public.ver_perfil(text) from public;
grant execute on function public.ver_perfil(text) to anon, authenticated;

-- A API do Supabase percebe as novidades na hora.
notify pgrst, 'reload schema';

-- Conferência (opcional). Rode separado; as duas colunas devem vir "true" em todas as linhas:
--   select relname, relrowsecurity as rls_ligada, not has_table_privilege('anon', oid, 'select') as anon_nao_le
--   from pg_class where relname in ('perfis', 'dados_privados', 'resumos_publicos', 'dados_privados_versoes', 'perfis_extra');
