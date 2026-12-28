-- Turma única: cadastro com código e sorteio dos squads.
-- As tabelas só aceitam leitura pela API. Toda gravação passa pelas funções abaixo.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.turma (
  id smallint primary key default 1 check (id = 1),
  codigo text not null check (codigo ~ '^[A-Z0-9]{6,12}$'),
  squads smallint check (squads > 0),
  sorteada_em timestamptz
);

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 3 and 80),
  papel text not null default 'aluno' check (papel in ('aluno', 'professor')),
  squad smallint check (squad > 0),
  criado_em timestamptz not null default now(),
  check (papel = 'aluno' or squad is null)
);

-- O código nasce aleatório para não ficar escrito no repositório.
insert into public.turma (codigo)
values (upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

create function private.eh_membro() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = (select auth.uid()));
$$;

create function private.eh_professor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = (select auth.uid()) and papel = 'professor');
$$;

alter table public.turma enable row level security;
alter table public.perfis enable row level security;

create policy "professor le a turma" on public.turma
  for select to authenticated using ((select private.eh_professor()));
create policy "membro le os perfis" on public.perfis
  for select to authenticated using ((select private.eh_membro()));

revoke all on public.turma, public.perfis from anon, authenticated;
grant select on public.turma, public.perfis to authenticated;

-- Cria o perfil de quem acabou de se cadastrar. Sem o código certo, a conta não vê nada.
create function public.entrar_na_turma(p_nome text, p_codigo text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_nome text := btrim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g'));
begin
  if auth.uid() is null then
    raise exception 'sem_sessao';
  end if;
  if not exists (
    select 1 from public.turma where codigo = upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g'))
  ) then
    raise exception 'codigo_invalido';
  end if;
  if char_length(v_nome) not between 3 and 80 then
    raise exception 'nome_invalido';
  end if;
  insert into public.perfis (id, nome) values (auth.uid(), v_nome) on conflict (id) do nothing;
end;
$$;

-- Divide os alunos em squads de até 5, com tamanhos que diferem em no máximo 1.
create function public.sortear_squads(p_refazer boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_sorteada timestamptz;
  v_squads integer;
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  -- A trava impede dois sorteios ao mesmo tempo.
  select sorteada_em into v_sorteada from public.turma where id = 1 for update;
  if v_sorteada is not null and not coalesce(p_refazer, false) then
    raise exception 'ja_sorteado';
  end if;
  select ceil(count(*) / 5.0)::integer into v_squads from public.perfis where papel = 'aluno';
  if v_squads = 0 then
    raise exception 'sem_alunos';
  end if;
  update public.perfis p
  set squad = s.squad
  from (
    select id, ((row_number() over (order by gen_random_uuid()) - 1) % v_squads + 1)::smallint as squad
    from public.perfis
    where papel = 'aluno'
  ) s
  where p.id = s.id;
  update public.turma set squads = v_squads, sorteada_em = now() where id = 1;
end;
$$;

create function public.mover_aluno(p_aluno uuid, p_squad integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  if not exists (select 1 from public.turma where p_squad between 1 and squads) then
    raise exception 'squad_invalido';
  end if;
  update public.perfis set squad = p_squad where id = p_aluno and papel = 'aluno';
  if not found then
    raise exception 'aluno_invalido';
  end if;
end;
$$;

create function public.remover_aluno(p_aluno uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  delete from public.perfis where id = p_aluno and papel = 'aluno';
  if not found then
    raise exception 'aluno_invalido';
  end if;
end;
$$;

revoke all on all functions in schema private from public, anon;
revoke all on function public.entrar_na_turma(text, text), public.sortear_squads(boolean),
  public.mover_aluno(uuid, integer), public.remover_aluno(uuid) from public, anon;
grant execute on function private.eh_membro(), private.eh_professor() to authenticated;
grant execute on function public.entrar_na_turma(text, text), public.sortear_squads(boolean),
  public.mover_aluno(uuid, integer), public.remover_aluno(uuid) to authenticated;
