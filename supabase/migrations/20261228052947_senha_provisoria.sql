-- Senha esquecida: o professor gera uma provisória e o aluno a troca ao entrar.
-- O e-mail embutido do Supabase só entrega para a equipe do projeto, por isso o reset não usa e-mail.

alter table public.perfis add column senha_provisoria boolean not null default false;

-- Trocar a senha é a única forma de sair do estado provisório.
create function private.senha_trocada() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.perfis set senha_provisoria = false where id = new.id and senha_provisoria;
  return new;
end;
$$;

create trigger senha_trocada
  after update of encrypted_password on auth.users
  for each row when (old.encrypted_password is distinct from new.encrypted_password)
  execute function private.senha_trocada();

-- Devolve a senha uma única vez. No banco fica só o hash, no formato usado pelo Supabase Auth.
create function public.gerar_senha_provisoria(p_aluno uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  -- 32 símbolos, sem 0, O, 1 e I, que se confundem ao ditar.
  c_letras constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_bytes bytea := extensions.gen_random_bytes(10);
  v_senha text := '';
begin
  if not private.eh_professor() then
    raise exception 'so_professor';
  end if;
  perform 1 from public.perfis where id = p_aluno and papel = 'aluno' for update;
  if not found then
    raise exception 'aluno_invalido';
  end if;
  for i in 0..9 loop
    v_senha := v_senha || substr(c_letras, get_byte(v_bytes, i) % 32 + 1, 1);
  end loop;
  update auth.users
  set encrypted_password = extensions.crypt(v_senha, extensions.gen_salt('bf', 10)), updated_at = now()
  where id = p_aluno;
  -- Depois do update acima, porque o gatilho desmarca a senha provisória.
  update public.perfis set senha_provisoria = true where id = p_aluno;
  -- Encerra as sessões abertas com a senha antiga.
  delete from auth.sessions where user_id = p_aluno;
  return v_senha;
end;
$$;

revoke all on function private.senha_trocada() from public, anon, authenticated;
revoke all on function public.gerar_senha_provisoria(uuid) from public, anon;
grant execute on function public.gerar_senha_provisoria(uuid) to authenticated;
