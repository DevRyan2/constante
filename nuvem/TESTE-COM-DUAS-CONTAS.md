# Teste de verdade, com duas contas

Faça isto **depois** de configurar a nuvem (`nuvem/PASSO-A-PASSO.md`) e publicar o site. Leva uns 20 minutos.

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
   Deve voltar `dados: []` (vazio). **Se vier o conteúdo de A, PARE e não divulgue o site:** as regras não foram aplicadas (rode o `esquema.sql` de novo).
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

1. **A:** Comunidade > Meu perfil: ligue *Perfil público* e *Participar do rank*. Estude um pouco (marque um vídeo) e espere 1 a 2 minutos.
2. **B:** com o perfil ainda **privado**, ligue só o rank (não deixa: precisa do público). Abra Comunidade > Rank: **A aparece**, **B não**.
3. **A:** Comunidade > Rank e Pessoas: **B não aparece** (perfil privado).
4. **B:** ligue *Perfil público* e *Participar do rank*. Depois de 1 a 2 minutos, **A** atualiza a tela: agora **B** aparece.
5. **A:** abra o perfil de **B**: aparecem só apelido, avatar e o resumo (nada de e-mail, anotações, diário ou horas).

## 4. Só o dono vê o menu de dono

1. **A** (dono): deve ver *Dono* no menu, o lápis *Editar e anotar* nas aulas, e *Ajustes > Avançado*.
2. **B**: **não** vê nada disso (o botão das aulas é só *Anotações e resumo*). Abrindo o endereço `#/dono`, aparece *Só para o dono do site*.
3. **B:** denuncie o perfil de A (Comunidade > Pessoas > A > *Denunciar*).
4. **A:** abra *Dono*: a denúncia aparece. Teste *Esconder perfil* em B: B some do rank e de Pessoas para os outros. Depois *Mostrar perfil* e *Resolvida*.
5. **A** (dono): mude a duração de uma aula pelo lápis. **B** recarrega o site: vê a duração nova.
6. **B**, no console: `await Nuvem.gravarConfigCurso('git', 'a03', 'duracao', '01:00')` deve voltar `ok: false`.

## 5. Dois aparelhos (ou dois navegadores) com a mesma conta

1. Entre com **A** num segundo navegador. Se o progresso dali for diferente, o site pergunta **"Qual manter?"**. Escolha e confira que nada sumiu sem você escolher.

## 6. Apagar a conta

1. **B:** Ajustes > Conta > *Apagar minha conta e meus dados*. Escreva o apelido e confirme.
2. No Supabase: B sumiu de `perfis`, `dados_privados`, `resumos_publicos` e de **Authentication > Users**.
3. **B:** o progresso no aparelho continua lá. Entrar de novo cria uma conta nova, vazia.

> `apagar_minha_conta` nunca foi testada num banco real. Se ela falhar ao apagar de **Authentication > Users**, apague o usuário à mão pelo painel e me avise para ajustar.

## 7. Nuvem fora do ar

1. No Supabase, **Project Settings > General > Pause project** (ou espere o plano grátis pausar).
2. Abra o site: tudo funciona no aparelho, e aparece *"Nuvem indisponível agora"* onde for preciso.
3. Volte com **Restore project**.

---

Tudo certo? Pode chamar os amigos. Lembre: o rank é diversão. Os números vêm de cada aparelho e o banco só limita os exageros.
