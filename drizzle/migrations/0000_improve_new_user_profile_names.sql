create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare primeiro boolean;
begin
  select count(*) = 0 into primeiro from public.profiles;
  insert into public.profiles (id, nome, email, status)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'nome', ''),
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      ''
    ),
    coalesce(new.email, ''),
    case when primeiro then 'aprovado' else 'pendente' end
  )
  on conflict (id) do nothing;
  return new;
end $$;