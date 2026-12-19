-- =====================================================================
-- CONSTANTE: conceder (ou revogar) um enfeite exclusivo
-- ---------------------------------------------------------------------
-- Precisa do nuvem/migracao-exclusivos.sql já rodado.
-- Como usar: Supabase > SQL Editor > New query > cole UMA das linhas
-- abaixo, troque EMAIL_AQUI pelo e-mail da conta (a pessoa precisa ter
-- entrado no site uma vez) e ID_DO_ENFEITE_AQUI pelo id da lista > Run.
-- A pessoa vê o item depois de recarregar o site.
--
-- NÃO salve e-mails de verdade neste arquivo: o repositório é público.
-- Troque só na janela do SQL Editor.
--
-- Exclusivos são só enfeite: não mudam XP, nível, sequência, conquistas,
-- missões, rank nem estatísticas. Ser dono do site não dá nenhum: até a
-- sua conta precisa receber o presente.
-- =====================================================================

-- CONCEDER um item:
select public.conceder_enfeite('EMAIL_AQUI', 'ID_DO_ENFEITE_AQUI');

-- REVOGAR um item (ele sai do perfil público na hora):
--   select public.revogar_enfeite('EMAIL_AQUI', 'ID_DO_ENFEITE_AQUI');

-- CONFERIR o que uma conta tem:
--   select c.enfeite, c.concedido_em
--     from public.enfeites_concedidos c join auth.users u on u.id = c.usuario
--    where lower(u.email) = lower('EMAIL_AQUI');

-- ---------------------------------------------------------------------
-- OS IDS (cada linha é um item)
-- ---------------------------------------------------------------------
-- Do dono do site:
--   exclusivo-dono                tag "Dono"
--   exclusivo-dono-realeza        cor do nome "Realeza" (animada)
--   exclusivo-dono-coroa          moldura "Coroa do dono" (Lendária)
--   exclusivo-dono-astro          moldura "Astro do dono" (Única)
-- Conjunto Fundador:
--   exclusivo-fundador            tag "Fundador"
--   exclusivo-fundador-brilho     cor do nome "Brilho do fundador" (com efeito)
--   exclusivo-fundador-estrela    moldura "Estrela do fundador" (animada)
--
-- Para dar um conjunto inteiro, rode uma linha por item, por exemplo:
--   select public.conceder_enfeite('EMAIL_AQUI', 'exclusivo-fundador');
--   select public.conceder_enfeite('EMAIL_AQUI', 'exclusivo-fundador-brilho');
--   select public.conceder_enfeite('EMAIL_AQUI', 'exclusivo-fundador-estrela');
