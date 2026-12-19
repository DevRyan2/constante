# Ligar a nuvem do Constante (passo a passo)

Isto é opcional. Sem fazer nada daqui, o site continua igual: tudo fica no navegador e funciona sem internet.

Com a nuvem ligada, quem quiser pode criar uma conta **grátis** para guardar o progresso na nuvem, usar em mais de um aparelho, ter um perfil e entrar no rank da semana. Quem não criar conta usa o site como sempre.

O serviço é o **Supabase**, no plano grátis. Leva uns 30 minutos.

---

> ## ⚠️ Leia antes
> - **NUNCA** coloque a chave **`service_role`** (ou **"secret"**) em nenhum arquivo do site. O repositório é público: com ela, qualquer pessoa teria acesso total ao banco. No site vão **só** a *Project URL* e a chave **pública** (*anon public* ou *publishable*).
> - A senha do banco que o Supabase pede ao criar o projeto também **não** vai para o site. Guarde-a num gerenciador de senhas.
> - **Plano grátis pausa o projeto** depois de cerca de 1 semana com pouco uso. Enquanto estiver pausado, o site mostra "Nuvem indisponível agora" e segue funcionando no aparelho. Para voltar: entre em [supabase.com](https://supabase.com), abra o projeto e clique em **Restore project** (leva alguns minutos). Nada se perde.
> - **O e-mail padrão do login tem limite baixo** de envios (poucos por hora). Se muita gente pedir o link ao mesmo tempo, alguns não chegam. **O login com Google não tem esse problema**: prefira ele.

---

## 1. Criar a conta e o projeto (grátis)

1. Abra [supabase.com](https://supabase.com) e clique em **Start your project**. Entre com o GitHub (é o mais simples).
2. Clique em **New project**:
   - **Name:** `constante`
   - **Database Password:** clique em *Generate a password* e guarde num gerenciador de senhas. Ela **não** vai para o site.
   - **Region:** a mais perto de você (ex.: *South America (São Paulo)*).
   - **Plan:** Free.
   - **Security options** (ou *Data API*): deixe **DESLIGADA** a opção **"Grant API access to new tables automatically"**. Assim nenhuma tabela fica aberta sem querer: o `esquema.sql` dá, uma a uma, só as permissões que o site usa.
3. Clique em **Create new project** e espere uns 2 minutos.

## 2. Criar as tabelas e as regras de segurança

1. No menu da esquerda, abra **SQL Editor** e clique em **New query**.
2. Abra o arquivo `nuvem/esquema.sql` deste site, copie **tudo** e cole lá.
3. Clique em **Run**. Deve aparecer *Success. No rows returned*.
4. Confira em **Table Editor**: devem existir `perfis`, `dados_privados`, `resumos_publicos`, `donos`, `denuncias` e `configuracao_curso`, todas com o selo **RLS enabled**.

Pode rodar o arquivo de novo depois (por exemplo, numa versão nova do site): ele não apaga dados.

### 2.1. Rodar também a migração do perfil

Ela acrescenta a foto, o perfil público e as versões anteriores da nuvem. Se você já rodou esta, vá para o passo 2.2.

1. Ainda no **SQL Editor**, clique em **New query**.
2. Abra o arquivo `nuvem/migracao-perfil.sql` deste site, copie **tudo** e cole lá.
3. Clique em **Run**. Deve aparecer *Success. No rows returned*.
4. Confira em **Table Editor**: agora existem também `perfis_extra` e `dados_privados_versoes`, com o selo **RLS enabled**.

- A ordem importa: primeiro o `esquema.sql`, depois a `migracao-perfil.sql`.
- Pode rodar a migração quantas vezes quiser: ela não apaga dados.
- **Se um dia rodar o `esquema.sql` de novo, rode a migração logo depois.** O `esquema.sql` devolve uma regra antiga, mais aberta.
- Enquanto a migração não for rodada, o site funciona como antes. Só a foto para os outros, o link público e "Voltar para a versão anterior" ficam esperando.

### 2.2. Rodar a migração da moldura e do título

Ela faz a moldura e o título do perfil aparecerem para os outros, na ficha pública e no rank. **Se você já tinha rodado as outras duas, este é o único passo novo.**

1. No **SQL Editor**, clique em **New query**.
2. Abra o arquivo `nuvem/migracao-visual.sql` deste site, copie **tudo** e cole lá.
3. Clique em **Run**. Deve aparecer *Success. No rows returned*. Se aparecer *Rode antes o nuvem/esquema.sql…*, falta um dos passos anteriores.
4. Confira em **Table Editor > perfis**: agora existem as colunas `moldura_id` e `titulo_id`.

- A ordem dos três é: `esquema.sql`, `migracao-perfil.sql`, `migracao-visual.sql`.
- **Se um dia rodar um dos dois primeiros de novo, rode os que vêm depois dele, na ordem.**
- Pode rodar quantas vezes quiser: não apaga dados.
- Enquanto não rodar, a moldura e o título funcionam normalmente, mas só cada pessoa vê os seus.

### 2.3. Rodar a migração do estilo, da cor, das tags e das insígnias

Ela faz o estilo das letras e a cor do nome, as tags e as insígnias destacadas aparecerem para os outros: no rank, na lista de pessoas e na ficha pública. **Se você já tinha rodado as outras três, este é o único passo novo.**

1. No **SQL Editor**, clique em **New query**.
2. Abra o arquivo `nuvem/migracao-visual-2.sql` deste site, copie **tudo** e cole lá.
3. Clique em **Run**. Deve aparecer *Success. No rows returned*. Se aparecer *Rode antes o nuvem/esquema.sql…*, falta um dos passos anteriores (2, 2.1 ou 2.2).
4. Confira em **Table Editor > perfis**: agora existem as colunas `nome_estilo`, `nome_cor`, `tags_equipadas` e `insignias_destaque`.

**Já tinha rodado uma versão antiga deste arquivo** (com a coluna `nome_fonte`)? Rode a nova do mesmo jeito. Ela troca `nome_fonte` por `nome_estilo`, apaga as fontes antigas (elas saíram do site; cada pessoa escolhe um estilo de novo) e refaz a ficha e o rank. As outras colunas e os dados ficam. Para conferir: em **Table Editor > perfis** aparece `nome_estilo` e não aparece mais `nome_fonte`. Até rodar a nova, o site segue funcionando: moldura e título os outros veem; estilo, cor, tags e insígnias ficam só no aparelho.
5. Para conferir as permissões, rode o bloco **Conferência** do fim do arquivo (sem os `--` do começo das linhas), numa query separada. As seis colunas devem vir `true`.

- A ordem dos quatro é: `esquema.sql`, `migracao-perfil.sql`, `migracao-visual.sql`, `migracao-visual-2.sql`.
- **Se um dia rodar um dos três primeiros de novo, rode os que vêm depois dele, na ordem.**
- Pode rodar quantas vezes quiser: não apaga dados.
- Enquanto não rodar, nada quebra: o estilo, a cor, as tags e as insígnias destacadas funcionam, mas só cada pessoa vê as suas. Em *Personalizar perfil* aparece o aviso "falta o dono do site atualizar o banco".
- **É enfeite, na base da confiança.** Quem decide se a pessoa ganhou um item é o navegador dela. O banco só confere o formato (só nomes curtos do catálogo, nada de texto livre). Alguém que mexa no próprio navegador pode mostrar um item que não ganhou. Isso não dá XP, não muda o rank e não libera nada.

### 2.4. Rodar a migração dos enfeites exclusivos

Ela cria a lista de **presentes exclusivos** (enfeites que só o dono do site dá: a tag *Dono*, a tag *Fundador*, molduras e cores do nome especiais). **Rode depois da `migracao-visual-2.sql`.**

1. No **SQL Editor**, clique em **New query**.
2. Abra o arquivo `nuvem/migracao-exclusivos.sql` deste site, copie **tudo** e cole lá.
3. Clique em **Run**. Deve aparecer *Success. No rows returned*. Se aparecer *Rode antes…*, falta um dos passos anteriores.
4. Confira em **Table Editor**: agora existe a tabela `enfeites_concedidos` (vazia).

- A ordem completa é: `esquema.sql`, `migracao-perfil.sql`, `migracao-visual.sql`, `migracao-visual-2.sql`, `migracao-exclusivos.sql`.
- Pode rodar quantas vezes quiser: não apaga dados nem presentes já dados.
- Enquanto não rodar, nada quebra: ninguém vê nenhum exclusivo.
- **São só enfeite.** Não mudam XP, nível, sequência, conquistas, missões, rank nem estatísticas.
- Aqui o banco confere de verdade: se alguém tentar salvar no perfil um exclusivo que não ganhou, o banco tira o item antes de gravar.
- **Ser dono do site não dá nenhum exclusivo.** Até a sua conta precisa receber o presente (veja abaixo).

#### Dar um exclusivo para a sua conta

1. Entre no site com a sua conta pelo menos uma vez.
2. No **SQL Editor > New query**, abra o modelo `nuvem/conceder-exclusivo.sql` e copie a linha do *CONCEDER*:

   ```sql
   select public.conceder_enfeite('EMAIL_AQUI', 'ID_DO_ENFEITE_AQUI');
   ```
3. **Só na janela do SQL Editor**, troque `EMAIL_AQUI` pelo seu e-mail e `ID_DO_ENFEITE_AQUI` por um id da lista do fim do modelo (por exemplo `exclusivo-dono`). Clique em **Run**. Nunca salve o e-mail no arquivo: o repositório é público.
4. Rode uma linha por item. Para os quatro do dono: `exclusivo-dono`, `exclusivo-dono-realeza`, `exclusivo-dono-coroa` e `exclusivo-dono-astro`.
5. Recarregue o site. Em **Editar perfil > Personalizar perfil**, os itens aparecem com o selo *Presente exclusivo*.

#### Dar um exclusivo para um amigo

Igual ao de cima, com o e-mail da conta do amigo (ele precisa ter entrado no site uma vez). Para o conjunto *Fundador*, rode as três linhas: `exclusivo-fundador`, `exclusivo-fundador-brilho` e `exclusivo-fundador-estrela`.

#### Tirar um exclusivo

```sql
select public.revogar_enfeite('EMAIL_AQUI', 'ID_DO_ENFEITE_AQUI');
```

O item sai na hora do perfil público, do rank e da comunidade. Para a pessoa, some da lista quando ela recarregar o site.

#### Conferir quem tem o quê

```sql
select c.enfeite, c.concedido_em
  from public.enfeites_concedidos c join auth.users u on u.id = c.usuario
 where lower(u.email) = lower('EMAIL_AQUI');
```

Para ver tudo de uma vez: **Table Editor > enfeites_concedidos**.

## 3. Ligar o login por link no e-mail

1. Abra **Authentication > Sign In / Providers** (em versões antigas: *Providers*).
2. Em **Email**, deixe ligado. Não precisa de senha: o site só usa o link mágico.
3. (Opcional) Em **Authentication > Emails**, dá para traduzir o texto do e-mail para português.

## 4. Ligar o login com Google

Você precisa de um "cliente OAuth" do Google. A chave secreta dele fica **só no painel do Supabase**, nunca no site.

1. No Supabase, abra **Authentication > Sign In / Providers > Google** e copie a **Callback URL** (algo como `https://xxxx.supabase.co/auth/v1/callback`).
2. Abra [console.cloud.google.com](https://console.cloud.google.com), crie um projeto (ex.: `constante`) e vá em **APIs e serviços > Tela de consentimento OAuth**:
   - Tipo **Externo**, nome do app `Constante`, seu e-mail de suporte. Salve.
   - Depois clique em **Publicar app**, para qualquer pessoa conseguir entrar.
3. Em **APIs e serviços > Credenciais > Criar credenciais > ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**.
   - **URIs de redirecionamento autorizados:** cole a *Callback URL* do passo 1.
   - Clique em **Criar** e copie o **ID do cliente** e a **Chave secreta do cliente**.
4. Volte ao Supabase (Google), ligue **Enable Sign in with Google**, cole os dois e clique em **Save**.

## 5. Dizer ao Supabase qual é o endereço do site

Em **Authentication > URL Configuration**:

- **Site URL:** `https://devryan2.github.io/constante/`
- **Redirect URLs:** clique em *Add URL* e coloque `https://devryan2.github.io/constante/`
  - (Opcional, para testar no computador: `http://localhost:8765/constante/`.)

Sem isso, o login volta para o lugar errado ou é recusado.

## 6. Colocar a URL e a chave pública no site

1. No Supabase, abra **Project Settings > API** (ou **API Keys**).
2. Copie:
   - **Project URL** (`https://xxxx.supabase.co`)
   - a chave **pública**: **anon public** (ou **publishable**, que começa com `sb_publishable_`).
   - ⚠️ **NÃO** copie a `service_role` / `secret`.
3. Abra `js/nuvem-config.js` e preencha:

   ```js
   const NUVEM_CONFIG = {
     url: 'https://xxxx.supabase.co',
     chavePublica: 'cole aqui a chave anon public / publishable',
   };
   ```
4. Rode `python ferramentas/subir-versao.py` e envie ao GitHub como sempre.

## 7. Virar o dono do site

1. Abra o site publicado, vá em **Ajustes > Conta** e entre (com Google ou link). Crie o seu apelido.
2. No Supabase, abra **SQL Editor > New query**, cole isto **trocando pelo seu e-mail** e clique em **Run**:

   ```sql
   insert into public.donos (id)
   select id from auth.users where email = 'SEU-EMAIL-AQUI'
   on conflict do nothing;
   ```
3. Recarregue o site. Os menus de dono (lápis de editar aula, *Editar pesos*, a tela *Dono*) aparecem só para você.

O seu e-mail aparece só nesse comando, dentro do painel do Supabase. Ele nunca vai para o site.

## 8. Conferir que funcionou

- [ ] Em **Ajustes** aparece a seção **Conta**, com *Entrar com Google* e *Receber link por e-mail*.
- [ ] Entrando, o site pede apelido, avatar e a caixa dos 18 anos, e mostra o aviso de privacidade.
- [ ] Em **Table Editor > perfis** aparece o seu apelido, com `publico = false`.
- [ ] Ligando o **Backup na nuvem**, aparece uma linha sua em `dados_privados`.
- [ ] O menu **Comunidade** aparece depois de entrar.
- [ ] Depois do passo 7, a tela **Dono** aparece para você.
- [ ] Com a migração (passo 2.1): ligue *Perfil público* em **Editar perfil**, copie o link e abra numa janela anônima, sem login. A ficha aparece.
- [ ] Com a migração do passo 2.3: em **Editar perfil > Personalizar perfil**, escolha um estilo de letra (aba Nome) e uma tag. Recarregue o site. Em **Table Editor > perfis**, a sua linha mostra `nome_estilo` e `tags_equipadas` preenchidos. O aviso "falta o dono do site atualizar o banco" sumiu. Na janela anônima, a sua ficha pública mostra o nome com o estilo e a tag.
- [ ] Com a migração do passo 2.4: dê `exclusivo-dono` para a sua conta (passo 2.4) e recarregue o site. Em **Personalizar perfil > Tags** aparece a tag *Dono* com o selo *Presente exclusivo*. Equipe, e na janela anônima a sua ficha pública mostra a tag. Revogue: a tag some da ficha pública.
- [ ] Faça o roteiro de `nuvem/TESTE-COM-DUAS-CONTAS.md` com um amigo.

## Se algo der errado

- **"permission denied for table …"** (ou *for function …* / *for schema public*): falta uma permissão (GRANT). Isso acontece porque o projeto foi criado com o acesso automático desligado, como deve ser. O que fazer:
  1. Rode de novo o `nuvem/esquema.sql` **inteiro** (o mais novo) no SQL Editor. Ele tem todos os GRANT necessários e não apaga dados. Depois, rode de novo a `nuvem/migracao-perfil.sql`, a `nuvem/migracao-visual.sql`, a `nuvem/migracao-visual-2.sql` e a `nuvem/migracao-exclusivos.sql`, nesta ordem.
  2. Se continuar, anote o nome da tabela ou função da mensagem e me avise.
  3. **Não** "conserte" ligando o acesso automático, dando `grant all` nem desligando a RLS de nenhuma tabela: isso abriria os dados para todo mundo.
- **O progresso não foi salvo na nuvem:** em **Ajustes > Conta**, leia o motivo e abra **Detalhes**: ali fica o código do erro. *Tentar agora* manda de novo.
- **"Este perfil não está disponível" num perfil que é público:** a migração do passo 2.1 ainda não foi rodada.
- **A moldura ou o título não aparecem para os outros:** a migração do passo 2.2 ainda não foi rodada, ou o perfil não está público. Depois de rodar, recarregue o site e troque a moldura uma vez.
- **O estilo, a cor, as tags ou as insígnias destacadas não aparecem para os outros:** a migração do passo 2.3 (a versão nova, com `nome_estilo`) ainda não foi rodada, ou o perfil não está público. Depois de rodar, recarregue o site: ele manda sozinho o que você já tinha escolhido.
- **Dei um exclusivo e ele não aparece:** a pessoa precisa recarregar o site (ou sair e entrar). Confira o e-mail e o id com o bloco *Conferir quem tem o quê* do passo 2.4. *"nenhuma conta com este e-mail"* quer dizer que a pessoa ainda não entrou no site com aquele e-mail.
- **"só o dono do site pode conceder enfeites":** a sua conta ainda não é dona (passo 7), ou rode pelo SQL Editor do Supabase, que já tem permissão.
- **"violates check constraint" ao rodar o teste do fim da `migracao-visual-2.sql`:** é o esperado. O banco recusou um nome fora do formato.
- **"Nuvem indisponível agora":** o projeto pode estar pausado (veja o aviso lá em cima) ou sem internet. O site segue no aparelho.
- **O login volta com erro:** confira o passo 5 (as URLs) e, no Google, a *Callback URL*.
- **O link do e-mail não chega:** limite de envios. Espere uma hora ou use o Google.
- **Quero desligar tudo:** apague a URL e a chave de `js/nuvem-config.js` e publique. Os dados no aparelho continuam.
