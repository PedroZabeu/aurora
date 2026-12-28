-- Aula e prova liberadas em separado, squads com rascunho, alunos online e uma prova por aula.
-- As questões entram direto no banco. Este repositório é público, então nenhuma delas vem escrita aqui.

-- Liberações

alter table public.liberacoes drop constraint liberacoes_item_check;
-- A prova única vira a prova da aula 1.
update public.liberacoes set item = 'prova-1', aberta = false where item = 'prova';
alter table public.liberacoes
  add constraint liberacoes_item_check check (item ~ '^(conceitos|(aula|prova)-[1-7])$'),
  add column abriu_em timestamptz;
insert into public.liberacoes (item)
select 'conceitos' union all select 'prova-' || n from generate_series(2, 7) n;

-- Perfis: o squad sai da leitura direta, para o aluno não ver o rascunho do sorteio.

alter table public.turma add column confirmada_em timestamptz;
alter policy "membro le os perfis" on public.perfis
  using (id = (select auth.uid()) or (select private.eh_professor()));
alter policy "membro le os perfis" on public.perfis rename to "le o proprio perfil";
revoke select on public.perfis from authenticated;
grant select (id, nome, papel, senha_provisoria) on public.perfis to authenticated;

-- Presença

create table public.presencas (
  aluno uuid primary key references public.perfis (id) on delete cascade,
  onde text not null check (onde ~ '^(conceitos|squad|aula-[1-7])$'),
  visto_em timestamptz not null default now()
);

-- Provas

create table public.questoes (
  id uuid primary key default gen_random_uuid(),
  aula smallint not null check (aula between 1 and 7),
  enunciado text not null,
  alternativas text[] not null check (cardinality(alternativas) between 2 and 5),
  correta smallint not null check (correta >= 1),
  check (correta <= cardinality(alternativas))
);
create index on public.questoes (aula);

create table public.tentativas (
  id uuid primary key default gen_random_uuid(),
  aluno uuid not null references public.perfis (id) on delete cascade,
  aula smallint not null check (aula between 1 and 7),
  questoes uuid[] not null,
  posicao smallint not null default 1,
  questao_desde timestamptz not null default now(),
  terminou_em timestamptz,
  unique (aluno, aula)
);

create table public.respostas (
  tentativa uuid not null references public.tentativas (id) on delete cascade,
  posicao smallint not null,
  escolha smallint,
  certa boolean not null,
  primary key (tentativa, posicao)
);

-- Sem políticas: estas tabelas só são lidas e gravadas pelas funções abaixo.
alter table public.presencas enable row level security;
alter table public.questoes enable row level security;
alter table public.tentativas enable row level security;
alter table public.respostas enable row level security;
revoke all on public.presencas, public.questoes, public.tentativas, public.respostas from anon, authenticated;

create function private.eh_aluno() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = (select auth.uid()) and papel = 'aluno');
$$;

create or replace function public.liberar(p_item text, p_aberta boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  if p_aberta and p_item like 'prova-%'
    and not exists (select 1 from public.questoes where 'prova-' || aula = p_item) then
    raise exception 'sem_questoes';
  end if;
  update public.liberacoes
  set aberta = p_aberta, mudou_em = now(), abriu_em = case when p_aberta then coalesce(abriu_em, now()) else abriu_em end
  where item = p_item;
  if not found then
    raise exception 'item_invalido';
  end if;
end;
$$;

-- Squads

-- Refazer só é exigido depois da confirmação. No rascunho, o professor sorteia quantas vezes quiser.
create or replace function public.sortear_squads(p_refazer boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_confirmada timestamptz;
  v_squads integer;
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  -- A trava impede dois sorteios ao mesmo tempo.
  select confirmada_em into v_confirmada from public.turma where id = 1 for update;
  if v_confirmada is not null and not coalesce(p_refazer, false) then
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
  update public.turma set squads = v_squads, sorteada_em = now(), confirmada_em = null where id = 1;
end;
$$;

create function public.confirmar_squads() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  update public.turma set confirmada_em = coalesce(confirmada_em, now()) where id = 1 and sorteada_em is not null;
  if not found then
    raise exception 'sem_sorteio';
  end if;
end;
$$;

-- Squad nulo devolve o aluno para "Sem squad", o que permite desfazer o encaixe.
create or replace function public.mover_aluno(p_aluno uuid, p_squad integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  if p_squad is not null and not exists (select 1 from public.turma where p_squad between 1 and squads) then
    raise exception 'squad_invalido';
  end if;
  update public.perfis set squad = p_squad where id = p_aluno and papel = 'aluno';
  if not found then
    raise exception 'aluno_invalido';
  end if;
end;
$$;

-- "onde" vem nulo para quem está offline.
create function public.listar_alunos()
returns table (id uuid, nome text, squad smallint, onde text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  return query
  select p.id, p.nome, p.squad, r.onde
  from public.perfis p
  left join public.presencas r on r.aluno = p.id and r.visto_em > now() - interval '90 seconds'
  where p.papel = 'aluno'
  order by p.nome, p.id;
end;
$$;

-- Vazio até o professor confirmar.
create function public.meu_squad() returns table (id uuid, nome text, squad smallint)
language sql stable security definer set search_path = '' as $$
  select c.id, c.nome, c.squad
  from public.perfis eu
  join public.perfis c on c.squad = eu.squad
  where eu.id = (select auth.uid()) and exists (select 1 from public.turma where confirmada_em is not null)
  order by c.nome, c.id;
$$;

-- Marca o aluno como online e devolve uma versão do que ele vê. Quando ela muda, a tela busca os dados de novo.
create function public.marcar_presenca(p_onde text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_aluno() then
    raise exception 'so_aluno';
  end if;
  insert into public.presencas (aluno, onde) values (auth.uid(), p_onde)
  on conflict (aluno) do update set onde = excluded.onde, visto_em = now();
  return md5(concat_ws('|',
    (select max(mudou_em) from public.liberacoes),
    (select confirmada_em from public.turma),
    (select string_agg(m.id || ':' || m.squad, ',') from public.meu_squad() m)
  ));
end;
$$;

create function public.sair_da_tela() returns void
language sql security definer set search_path = '' as $$
  delete from public.presencas where aluno = (select auth.uid());
$$;

-- Prova: o relógio é o do banco, e a questão só sai daqui na vez dela, sem o gabarito.

-- Fecha as questões vencidas. São 30 s por questão, mais 3 s de tolerância para a resposta chegar pela rede.
create function private.vencer_questoes(p_tentativa uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t public.tentativas;
begin
  select * into t from public.tentativas where id = p_tentativa for update;
  while t.terminou_em is null and clock_timestamp() > t.questao_desde + interval '33 seconds' loop
    insert into public.respostas values (t.id, t.posicao, null, false);
    t.questao_desde := t.questao_desde + interval '33 seconds';
    if t.posicao = cardinality(t.questoes) then
      t.terminou_em := t.questao_desde;
    else
      t.posicao := t.posicao + 1;
    end if;
  end loop;
  update public.tentativas
  set posicao = t.posicao, questao_desde = t.questao_desde, terminou_em = t.terminou_em
  where id = t.id;
end;
$$;

create function public.ler_prova(p_aula integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  t public.tentativas;
  l public.liberacoes;
  v_total integer;
begin
  if not private.eh_aluno() then
    raise exception 'so_aluno';
  end if;
  select * into l from public.liberacoes where item = 'prova-' || p_aula;
  select * into t from public.tentativas where aluno = auth.uid() and aula = p_aula;
  if t.id is null then
    select least(count(*), 10) into v_total from public.questoes where aula = p_aula;
    return jsonb_build_object('total', v_total, 'situacao',
      case when l.aberta then 'aberta' when l.abriu_em is not null then 'encerrada' else 'fechada' end);
  end if;
  perform private.vencer_questoes(t.id);
  select * into t from public.tentativas where id = t.id;
  v_total := cardinality(t.questoes);
  if t.terminou_em is null then
    return (
      select jsonb_build_object('situacao', 'andamento', 'total', v_total, 'posicao', t.posicao,
        'restam', greatest(0, round(30000 - extract(epoch from clock_timestamp() - t.questao_desde) * 1000)),
        'enunciado', q.enunciado, 'alternativas', q.alternativas)
      from public.questoes q where q.id = t.questoes[t.posicao]
    );
  end if;
  -- A nota só sai depois que o professor encerra a prova.
  if l.aberta then
    return jsonb_build_object('situacao', 'enviada', 'total', v_total);
  end if;
  return jsonb_build_object('situacao', 'corrigida', 'total', v_total,
    'acertos', (select count(*) from public.respostas where tentativa = t.id and certa));
end;
$$;

create function public.comecar_prova(p_aula integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_questoes uuid[];
begin
  if not private.eh_aluno() then
    raise exception 'so_aluno';
  end if;
  if not exists (select 1 from public.tentativas where aluno = auth.uid() and aula = p_aula) then
    -- A trava espera um fechamento em andamento, para ninguém começar depois dele.
    perform 1 from public.liberacoes where item = 'prova-' || p_aula and aberta for share;
    if not found then
      raise exception 'prova_fechada';
    end if;
    select array_agg(id) into v_questoes
    from (select id from public.questoes where aula = p_aula order by gen_random_uuid() limit 10) q;
    if v_questoes is null then
      raise exception 'sem_questoes';
    end if;
    insert into public.tentativas (aluno, aula, questoes, questao_desde)
    values (auth.uid(), p_aula, v_questoes, clock_timestamp())
    on conflict (aluno, aula) do nothing;
  end if;
  return public.ler_prova(p_aula);
end;
$$;

-- A posição evita que um envio atrasado ou repetido responda à questão seguinte.
create function public.responder_prova(p_aula integer, p_posicao integer, p_escolha integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  t public.tentativas;
  q public.questoes;
begin
  if not private.eh_aluno() then
    raise exception 'so_aluno';
  end if;
  select * into t from public.tentativas where aluno = auth.uid() and aula = p_aula;
  if t.id is null then
    raise exception 'prova_fechada';
  end if;
  perform private.vencer_questoes(t.id);
  select * into t from public.tentativas where id = t.id for update;
  if t.terminou_em is null and t.posicao = p_posicao then
    select * into q from public.questoes where id = t.questoes[t.posicao];
    if p_escolha is not null and p_escolha not between 1 and cardinality(q.alternativas) then
      raise exception 'resposta_invalida';
    end if;
    insert into public.respostas values (t.id, t.posicao, p_escolha, coalesce(p_escolha = q.correta, false));
    update public.tentativas
    set posicao = least(posicao + 1, cardinality(questoes)), questao_desde = clock_timestamp(),
      terminou_em = case when posicao = cardinality(questoes) then clock_timestamp() end
    where id = t.id;
  end if;
  return public.ler_prova(p_aula);
end;
$$;

create function public.resumir_prova(p_aula integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  perform private.vencer_questoes(id) from public.tentativas where aula = p_aula and terminou_em is null;
  return (
    select jsonb_build_object(
      'questoes', (select least(count(*), 10) from public.questoes where aula = p_aula),
      'alunos', (select count(*) from public.perfis where papel = 'aluno'),
      'comecaram', count(*),
      'terminaram', count(t.terminou_em),
      'media', round(avg(n.nota) filter (where t.terminou_em is not null), 1))
    from public.tentativas t
    cross join lateral (
      select 10.0 * count(*) filter (where r.certa) / cardinality(t.questoes) as nota
      from public.respostas r where r.tentativa = t.id
    ) n
    where t.aula = p_aula
  );
end;
$$;

create function public.provas_com_questoes() returns setof smallint
language sql stable security definer set search_path = '' as $$
  select distinct aula from public.questoes where private.eh_professor();
$$;

revoke all on function private.eh_aluno(), private.vencer_questoes(uuid) from public, anon, authenticated;
revoke all on function public.confirmar_squads(), public.listar_alunos(), public.meu_squad(),
  public.marcar_presenca(text), public.sair_da_tela(), public.ler_prova(integer), public.comecar_prova(integer),
  public.responder_prova(integer, integer, integer), public.resumir_prova(integer),
  public.provas_com_questoes() from public, anon;
grant execute on function public.confirmar_squads(), public.listar_alunos(), public.meu_squad(),
  public.marcar_presenca(text), public.sair_da_tela(), public.ler_prova(integer), public.comecar_prova(integer),
  public.responder_prova(integer, integer, integer), public.resumir_prova(integer),
  public.provas_com_questoes() to authenticated;
