# Teste de verdade, com duas contas

Faça isto **depois** de configurar a nuvem (`nuvem/PASSO-A-PASSO.md`, com o `esquema.sql`, a `migracao-perfil.sql`, a `migracao-visual.sql` **e** a `migracao-visual-2.sql`) e publicar o site. Leva uns 40 minutos.

Você precisa de:

- **Conta A:** a sua (a que está na tabela `donos`).
- **Conta B:** de um amigo, ou um segundo e-mail seu, aberto em **outro navegador** ou numa **janela anônima** (cada navegador guarda a sua própria sessão).

Anote o que der errado. Se algo falhar, **não** use a chave `service_role` para "consertar": ela nunca vai para o site.

---

## 1. Cadastro e privacidade

1. **A:** Ajustes > Conta > *Entrar com Google*. Crie o apelido. Confira o aviso de privacidade e a caixa dos 18 anos.
2. **B:** Ajustes > Conta > *Receber link por e-mail*. Abra o link **no mesmo navegador** em que pediu. Crie outro apelido.
3. **B:** tente criar o apelido igual ao de A (com outras maiúsculas). Deve recusar: *"Esse apelido já está em uso"*.
4. No Supabase, **Table Editor > perfis**: os dois aparecem com `publico = false` e `participa_rank = false`.

## 2. Ninguém enxerga os dados privados do outro

1. **A** e **B:** liguem *Backup na nuvem* (Ajustes > Conta).
2. No Supabase, **Table Editor > dados_privados**: há duas linhas (o painel mostra tudo, porque você é o administrador; o site não).
3. **B**, no navegador dele: abra o console do navegador (F12 > Console) e cole, trocando `ID-DA-CONTA-A` pelo `id` de A na tabela `perfis`:

   ```js
   await Nuvem.pedir(Nuvem.rest('dados_privados', 'select=*&id=eq.ID-DA-CONTA-A'))
   ```
   Deve voltar `dados: []` (vazio). **Se vier o conteúdo de A, PARE e não divulgue o site:** as regras não foram aplicadas (rode de novo, nesta ordem, o `esquema.sql`, a `migracao-perfil.sql`, a `migracao-visual.sql` e a `migracao-visual-2.sql`).
4. Ainda como **B**, tente gravar no resumo de A direto:

   ```js
   await Nuvem.pedir(Nuvem.rest('resumos_publicos', 'id=eq.ID-DA-CONTA-A'), { metodo: 'PATCH', corpo: { xp_total: 999999 } })
   ```
   Deve voltar `ok: false` (status 401 ou 403).
5. **B:** tente se esconder ou mudar o próprio "oculto":

   ```js
   await Nuvem.mudarPerfil({ oculto: true })
   ```
   O site ignora esse campo. E direto: `await Nuvem.pedir(Nuvem.rest('perfis', 'id=eq.' + Nuvem.usuarioId()), { metodo: 'PATCH', corpo: { oculto: true } })` deve falhar.

## 3. Perfil privado não aparece no rank

1. **A:** bolinha do canto > Editar perfil: ligue *Perfil público* e *Participar do rank*. Estude um pouco (marque um vídeo) e espere 1 a 2 minutos.
2. **B:** com o perfil ainda **privado**, ligue só o rank (não deixa: precisa do público). Abra Comunidade > Rank: **A aparece**, **B não**.
3. **A:** Comunidade > Rank e Pessoas: **B não aparece** (perfil privado).
4. **B:** ligue *Perfil público* e *Participar do rank*. Depois de 1 a 2 minutos, **A** atualiza a tela: agora **B** aparece.
5. **A:** abra o perfil de **B**: aparecem só apelido, foto ou desenho e o resumo (nada de e-mail, anotações, diário ou horas).

## 4. Só o dono vê o menu de dono

1. **A** (dono): deve ver *Dono* no menu da bolinha, o lápis *Editar e anotar* nas aulas, e *Ajustes > Avançado*.
2. **B**: **não** vê nada disso (o botão das aulas é só *Anotações e resumo*). Abrindo o endereço `#/dono`, aparece *Só para o dono do site*.
3. **B:** denuncie o perfil de A (Comunidade > Pessoas > A > *Denunciar*).
4. **A:** abra *Dono*: a denúncia aparece. Teste *Esconder perfil* em B: B some do rank e de Pessoas para os outros. Depois *Mostrar perfil* e *Resolvida*.
5. **A** (dono): mude a duração de uma aula pelo lápis. **B** recarrega o site: vê a duração nova.
6. **B**, no console: `await Nuvem.gravarConfigCurso('git', 'a03', 'duracao', '01:00')` deve voltar `ok: false`.

## 5. Dois aparelhos (ou dois navegadores) com a mesma conta

Use **A** no navegador 1 (o seu de sempre) e entre com **A** também num navegador 2.

1. **Aparelho novo:** o navegador 2 está vazio. Ao entrar, ele baixa tudo da nuvem **sem perguntar**. O XP fica igual ao do navegador 1.
2. **O mais avançado vence:** no navegador 1, marque um vídeo e espere aparecer *Salvo na nuvem às …* no menu da bolinha. Recarregue o navegador 2: ele baixa sozinho, avisa, e o vídeo aparece marcado.
3. **Caso misto:** desligue a internet do navegador 2 (F12 > Network > Offline) e marque ali **dois vídeos**. No navegador 1, escreva **três anotações** e espere salvar. Ligue a internet do navegador 2: ele mostra **"Qual manter?"**, com o resumo de cada lado. Escolha um e confira que o outro lado ficou em *Voltar para a versão anterior da nuvem* ou nas cópias de *Ajustes > Cópia de segurança e dados*.
4. **Voltar à versão anterior:** em *Ajustes > Conta*, toque em *Voltar para a versão anterior da nuvem*, escolha uma e confirme. O progresso volta para aquele momento. O de agora fica guardado nas cópias, e dá para voltar a ele.

> O banco guarda as 3 últimas versões, com pelo menos 6 horas entre uma e outra. No primeiro dia pode haver só uma.

## 6. Perfil público, foto e link

1. **B:** em *Editar perfil*, deixe *Perfil público* **desligado** e escolha uma foto.
2. **Privado não aparece:** numa janela anônima, **sem login**, abra `https://devryan2.github.io/constante/#/u/APELIDO-DE-B`. Deve aparecer *Este perfil não está disponível*. Troque por um apelido que não existe: a mensagem é **a mesma**.
3. No Supabase, **Table Editor > perfis_extra**: a linha de B, se existir, está com `foto` vazia. A foto não sai do aparelho com o perfil privado.
4. **Público aparece sem login:** **B** liga *Perfil público*, salva e usa *Copiar link do meu perfil*. Abra na janela anônima: aparecem apelido, foto, nível, curso, sequência, XP e conquistas. **Não** aparecem e-mail, anotações, diário, histórico nem horas.
5. **B:** ligue *Mostrar projetos no perfil* e desligue *Mostrar conquistas*. Espere 1 minuto e recarregue a janela anônima: os projetos aparecem e as conquistas somem.
6. **Ninguém lista perfis sem login:** no console da janela anônima (F12 > Console), cole:

   ```js
   for (const t of ['perfis', 'perfis_extra', 'resumos_publicos', 'dados_privados', 'dados_privados_versoes']) console.log(t, await Nuvem.pedir(Nuvem.rest(t, 'select=*')))
   ```
   Todas devem dar erro (401 ou 403) ou `dados: []`. **Se vier alguma linha, PARE e não divulgue o site.**
7. **Foto inválida é recusada:** em *Editar perfil*, tente um arquivo `.svg` e um `.gif`. O site recusa os dois. Depois, no console de **B**, pule a conferência do site:

   ```js
   await Nuvem.salvarExtra({ foto: 'data:image/svg+xml;base64,PHN2Zz4=', mostrarProjetos: false, mostrarConquistas: true, projetos: [] })
   await Nuvem.salvarExtra({ foto: 'data:image/jpeg;base64,/9j/' + 'A'.repeat(30000), mostrarProjetos: false, mostrarConquistas: true, projetos: [] })
   ```
   As duas devem voltar `ok: false`.
8. **O dono esconde uma foto:** **A** abre `#/u/APELIDO-DE-B` e toca em *Esconder a foto*. Na janela anônima, recarregue: no lugar da foto ficam as iniciais. **B** vê um aviso em *Editar perfil*. Depois, **A** volta atrás na tela *Dono*.
9. **A:** teste *Esconder o perfil*. Na janela anônima aparece *Este perfil não está disponível*.
10. **B** desliga *Perfil público*: a foto some de `perfis_extra` e o link para de funcionar.

## 7. Moldura, título e fogo

1. **A**, com o perfil público e no rank: *Editar perfil > Personalizar perfil*. Escolha uma moldura e um título liberados e espere uns 5 segundos.
2. No Supabase, **Table Editor > perfis**: a linha de A tem `moldura_id` e `titulo_id` preenchidos.
3. **B:** abra `#/u/APELIDO-DE-A`: aparecem a moldura em volta da foto, o título embaixo do apelido e o fogo do estágio de A. O mesmo em *Comunidade > Rank*.
4. Na janela anônima, sem login, a ficha de A também mostra os três.
5. **Formato inválido é recusado.** No console de **B**:

   ```js
   await Nuvem.mudarVisual({ moldura: 'A<b>', titulo: '' })
   ```
   Deve voltar `ok: false`.
6. **Nome fora do catálogo é ignorado.** No console de **B**: `await Nuvem.mudarVisual({ moldura: 'nao-existe', titulo: '' })` volta `ok: true`, mas **A** vê o perfil de B sem moldura.
7. **B não mexe no de A.** No console de **B**, com o `id` de A: `await Nuvem.pedir(Nuvem.rest('perfis', 'id=eq.ID-DA-CONTA-A'), { metodo: 'PATCH', corpo: { moldura_id: null }, prefer: 'return=representation' })` deve voltar `dados: []`, e a moldura de A continua.
8. **Só o dono restaura.** **B**, no console: `await Nuvem.restaurarVisual('ID-DA-CONTA-A')` deve voltar `ok: false`. **A** (dono) abre `#/u/APELIDO-DE-B` e toca em *Voltar o visual ao padrão*: some para todos.
9. **A:** *Personalizar perfil > Remover moldura* e *Remover título*. Em alguns segundos, some também para B.
10. **Estilo, cor, tags e insígnias (migração do passo 2.3).** **A:** em *Personalizar perfil*, escolha um estilo de letra, uma cor, 2 tags e 1 insígnia destacada. Espere uns 5 segundos. No Supabase, a linha de A tem `nome_estilo`, `nome_cor`, `tags_equipadas` e `insignias_destaque` preenchidos. **B** vê tudo isso em *Comunidade > Rank*, em *Pessoas* e em `#/u/APELIDO-DE-A`.
11. **Lista fora do formato é recusada.** No console de **B**:

   ```js
   await Nuvem.pedir(Nuvem.rest('perfis', 'id=eq.' + Nuvem.usuarioId()), { metodo: 'PATCH', corpo: { tags_equipadas: ['a', 'b', 'c'] } })
   await Nuvem.pedir(Nuvem.rest('perfis', 'id=eq.' + Nuvem.usuarioId()), { metodo: 'PATCH', corpo: { nome_estilo: '<b>oi</b>' } })
   ```
   Os dois devem voltar `ok: false` (3 tags é demais; HTML não é um nome).
12. **Restaurar padrão.** **A:** *Personalizar perfil > Restaurar padrão*. Em alguns segundos, B vê A sem estilo, cor, tags, insígnias, moldura e título. As conquistas e insígnias ganhas de A continuam no perfil.
13. **Exclusivos (migração do passo 2.4).** No SQL Editor, conceda `exclusivo-fundador` para **B** (modelo `nuvem/conceder-exclusivo.sql`, com o e-mail de B só na janela do SQL Editor). **B** recarrega: em *Personalizar perfil > Tags* aparece *Fundador* com o selo *Presente exclusivo*. B equipa, e **A** vê a tag na ficha de B. O XP e o nível de B não mudam.
14. **Exclusivo sem presente é tirado pelo banco.** No console de **A** (sem concessão):

   ```js
   await Nuvem.pedir(Nuvem.rest('perfis', 'id=eq.' + Nuvem.usuarioId()), { metodo: 'PATCH', corpo: { tags_equipadas: ['exclusivo-fundador'] }, prefer: 'return=representation' })
   ```
   Volta `ok: true`, mas com `tags_equipadas: []`: o banco tirou a tag.
15. **Revogar.** No SQL Editor, revogue `exclusivo-fundador` de **B**. Na hora, A recarrega a ficha de B e a tag sumiu.

> Conta nova: o banco limita a sequência que aceita nos primeiros dias, contra exageros. Por isso o fogo da ficha pública pode começar menor que o do seu aparelho e alcançar depois.

## 8. Apagar a conta

1. **B:** Ajustes > Conta > *Apagar minha conta e meus dados*. Escreva o apelido e confirme.
2. No Supabase: B sumiu de `perfis`, `perfis_extra`, `dados_privados`, `dados_privados_versoes`, `resumos_publicos` e de **Authentication > Users**.
3. **B:** o progresso no aparelho continua lá. Entrar de novo cria uma conta nova, vazia.

> `apagar_minha_conta` nunca foi testada num banco real. Se ela falhar ao apagar de **Authentication > Users**, apague o usuário à mão pelo painel e me avise para ajustar.

## 9. Nuvem fora do ar

1. No Supabase, **Project Settings > General > Pause project** (ou espere o plano grátis pausar).
2. Abra o site: tudo funciona no aparelho, e aparece *"Nuvem indisponível agora"* onde for preciso.
3. Volte com **Restore project**.

---

Tudo certo? Pode chamar os amigos. Lembre: o rank é diversão. Os números vêm de cada aparelho e o banco só limita os exageros.
