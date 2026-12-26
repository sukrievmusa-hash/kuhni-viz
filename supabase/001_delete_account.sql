-- Удаление аккаунта самим пользователем (требование Google Play).
-- Пароль проверяется заново. Удаляются аккаунт, все входы и все объекты.
create or replace function public.k_delete(p_phone text, p_pass text) returns void
language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare a accounts; begin
 select * into a from accounts where phone=k_norm(p_phone) for update;
 if a.id is null then raise exception 'Номер не найден'; end if;
 if a.locked_until>now() then raise exception 'Слишком много попыток, подождите 10 минут'; end if;
 if a.pass_hash<>crypt(coalesce(p_pass,''),a.pass_hash) then raise exception 'Неверный пароль'; end if;
 if a.is_admin then raise exception 'Аккаунт администратора здесь удалить нельзя'; end if;
 delete from user_data where account_id=a.id;
 delete from sessions where account_id=a.id;
 delete from accounts where id=a.id;
end $$;
revoke all on function public.k_delete(text,text) from public;
grant execute on function public.k_delete(text,text) to anon, authenticated;
