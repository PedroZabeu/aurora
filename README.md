# aurora

Site da disciplina Estratégia na Prática. Next.js (App Router) e TypeScript.

```bash
npm install
cp .env.example .env.local   # e preencha a chave publicável do Supabase
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
```

A landing é `/`. Quem não está logado vê Login e Cadastre-se; quem está, vê Entrar, que abre o dash, com `/aulas`, `/squads` e `/prova`. O dash pede login.

Os textos estão em `lib/conteudo.ts`, `components/ferramentas.tsx` e nas páginas de `app/(dash)`.

## Turma

O aluno se cadastra em `/cadastro` com o código da turma, que o professor vê em `/squads`. O sorteio também fica em `/squads`.

Em `/controle`, o professor abre e fecha cada aula para os alunos. A página de cada aula chama `exigirAula()` antes de montar o conteúdo.

O banco está em `supabase/migrations`. As tabelas só aceitam leitura pela API, e as gravações passam pelas funções da migration.

Quem esquece a senha pede uma provisória ao professor, que a gera em `/squads`. Para trocar a de um professor, use o SQL Editor:

```sql
update auth.users set encrypted_password = extensions.crypt('NOVA_SENHA', extensions.gen_salt('bf', 10))
where email = 'EMAIL';
```

Para dar acesso de professor a quem já se cadastrou, rode no SQL Editor do Supabase:

```sql
update public.perfis set papel = 'professor', squad = null
where id = (select id from auth.users where email = 'EMAIL');
```

O site é público: não inclua a resposta do case, metas ou números da Aurora.
