-- O que o professor já abriu para os alunos. Tudo começa fechado.

create table public.liberacoes (
  item text primary key check (item ~ '^(aula-[1-7]|prova)$'),
  aberta boolean not null default false,
  mudou_em timestamptz not null default now()
);

insert into public.liberacoes (item)
select 'aula-' || n from generate_series(1, 7) n
union all select 'prova';

alter table public.liberacoes enable row level security;
create policy "membro le as liberacoes" on public.liberacoes
  for select to authenticated using ((select private.eh_membro()));
revoke all on public.liberacoes from anon, authenticated;
grant select on public.liberacoes to authenticated;

create function public.liberar(p_item text, p_aberta boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  update public.liberacoes set aberta = p_aberta, mudou_em = now() where item = p_item;
  if not found then
    raise exception 'item_invalido';
  end if;
end;
$$;

revoke all on function public.liberar(text, boolean) from public, anon;
grant execute on function public.liberar(text, boolean) to authenticated;
