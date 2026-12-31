-- L'archivio online di Ensō (Supabase). Facoltativo: senza account l'app funziona tutta sul telefono.
-- Le tabelle stanno in uno schema che dalla rete non si vede. Si passa solo dalle funzioni qui sotto, e ognuna controlla chi sta chiedendo (auth.uid()).

create schema if not exists enso;
revoke all on schema enso from public, anon, authenticated;

-- chi ha un account. scorta: l'impronta del codice di riserva, che serve se si dimentica la password (l'app non manda email)
create table enso.persone (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '' check (char_length(nome) <= 24),
  scorta text,
  creata timestamptz not null default now()
);

-- brani, progressi, registrazioni e impostazioni: un cassetto per ogni cosa. v nullo: è stata eliminata. s: a che punto della fila è stata scritta
create sequence enso.passo;
create table enso.cose (
  chi uuid not null references enso.persone (id) on delete cascade,
  k text not null check (char_length(k) between 3 and 120),
  v jsonb,
  s bigint not null,
  primary key (chi, k)
);
create index cose_novita on enso.cose (chi, s);

-- il gruppo: nome, repertorio, prove e scalette stanno insieme in dati. v cresce a ogni modifica: chi parte da una versione vecchia deve prima leggere quella nuova
create table enso.gruppi (
  id uuid primary key default gen_random_uuid(),
  codice text not null unique,
  dati jsonb not null,
  v integer not null default 1,
  stanza jsonb,
  creato timestamptz not null default now(),
  t timestamptz not null default now()
);
create table enso.membri (
  gruppo uuid not null references enso.gruppi (id) on delete cascade,
  chi uuid not null references enso.persone (id) on delete cascade,
  guida boolean not null default false,
  nome text not null check (char_length(nome) between 1 and 24),
  dati jsonb not null default '{}'::jsonb,
  entrato timestamptz not null default now(),
  t timestamptz not null default now(),
  primary key (gruppo, chi)
);
create index membri_chi on enso.membri (chi);

-- quante volte qualcuno ha provato una cosa: serve a fermare chi prova codici o password a caso. Si svuota da sola dopo un giorno
create table enso.tentativi (
  chiave text not null,
  quando timestamptz not null default now()
);
create index tentativi_chiave on enso.tentativi (chiave, quando);

alter table enso.persone enable row level security;
alter table enso.cose enable row level security;
alter table enso.gruppi enable row level security;
alter table enso.membri enable row level security;
alter table enso.tentativi enable row level security;

-- ---- attrezzi interni
create function enso.io() returns uuid language plpgsql stable set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from enso.persone where id = me) then
    raise exception 'accesso' using errcode = 'PT401';
  end if;
  return me;
end $$;

-- lettere e numeri che non si confondono: niente 0 e O, 1, I e L
create function enso.codice(n integer) returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('23456789ABCDEFGHJKMNPQRSTUVWXY', 1 + (get_byte(uuid_send(gen_random_uuid()), i % 6) % 30), 1), '')
  from generate_series(1, n) as i
$$;

create function enso.impronta(c text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to('enso:' || upper(regexp_replace(c, '[^0-9A-Za-z]', '', 'g')), 'UTF8')), 'hex')
$$;

create function enso.pulito(nome text) returns text language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(coalesce(nome, ''), '[[:cntrl:]]', '', 'g')), 24)
$$;

-- vero se questa chiave ha ancora tentativi: al massimo «quanti» in «secondi»
create function enso.ancora(p_chiave text, quanti integer, secondi integer) returns boolean language plpgsql volatile set search_path = '' as $$
begin
  delete from enso.tentativi where quando < now() - interval '1 day';
  if (select count(*) from enso.tentativi where chiave = p_chiave and quando > now() - make_interval(secs => secondi)) >= quanti then
    return false;
  end if;
  insert into enso.tentativi (chiave) values (p_chiave);
  return true;
end $$;

-- un gruppo come lo vede chi ne fa parte. Il codice per invitare lo vedono solo le guide
create function enso.vista(g uuid, me uuid, nota integer default null) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', x.id, 'v', x.v, 't', x.t,
    'codice', case when m.guida then x.codice end,
    'guida', m.guida,
    'dati', case when nota is distinct from x.v then x.dati end,
    'stanza', case when (x.stanza ->> 't')::bigint > extract(epoch from now()) * 1000 - 7200000 then x.stanza end,
    'membri', (select jsonb_agg(jsonb_build_object('id', o.chi, 'nome', o.nome, 'guida', o.guida, 'dati', o.dati, 'io', o.chi = me) order by o.entrato) from enso.membri o where o.gruppo = x.id))
  from enso.gruppi x join enso.membri m on m.gruppo = x.id and m.chi = me
  where x.id = g
$$;

-- se resta un gruppo senza guida, guida chi c'è da più tempo; se non resta nessuno, il gruppo si cancella
create function enso.sistema(g uuid) returns void language plpgsql volatile set search_path = '' as $$
begin
  if not exists (select 1 from enso.membri where gruppo = g) then
    delete from enso.gruppi where id = g;
  elsif not exists (select 1 from enso.membri where gruppo = g and guida) then
    update enso.membri set guida = true where gruppo = g and chi = (select chi from enso.membri where gruppo = g order by entrato, chi limit 1);
  end if;
end $$;

-- ---- quello che l'app può chiamare
-- manda le cose cambiate e riceve quelle nuove. p_da: fin dove sono arrivato. Ogni cosa: k, v (null se eliminata), b la versione da cui partivo.
-- Se nel frattempo la cosa è cambiata altrove non si tocca: torna tra le novità, e il telefono unisce le due versioni e la rimanda
create function public.sincronizza(p_da bigint, p_cose jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me uuid := enso.io(); x record; era bigint; ora bigint; fatte jsonb := '{}'; scontri text[] := '{}'; nuove jsonb; fin bigint; tante boolean; peso bigint; n integer;
begin
  if jsonb_typeof(p_cose) is distinct from 'array' or jsonb_array_length(p_cose) > 400 or octet_length(p_cose::text) > 3000000 then
    raise exception 'troppo' using errcode = 'PT413';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 5));
  for x in select e ->> 'k' as k, e -> 'v' as v, coalesce((e ->> 'b')::bigint, 0) as b from jsonb_array_elements(p_cose) e loop
    era := (select s from enso.cose where chi = me and k = x.k);
    if era is not null and era > x.b then
      scontri := scontri || x.k;
      continue;
    end if;
    ora := nextval('enso.passo');
    insert into enso.cose (chi, k, v, s) values (me, x.k, nullif(x.v, 'null'::jsonb), ora)
      on conflict (chi, k) do update set v = excluded.v, s = excluded.s;
    fatte := fatte || jsonb_build_object(x.k, ora);
  end loop;
  if fatte <> '{}'::jsonb then
    select coalesce(sum(octet_length(v::text)), 0), count(*) into peso, n from enso.cose where chi = me;
    if peso > 6000000 or n > 9000 then raise exception 'spazio' using errcode = 'PT413'; end if;
  end if;
  -- le novità, a pagine: quello che ho appena scritto io non serve rimandarlo
  with q as (select k, v, s from enso.cose where chi = me and (s > coalesce(p_da, 0) or k = any (scontri)) and not (fatte ? k and s = (fatte ->> k)::bigint) order by s limit 401)
  select coalesce(jsonb_agg(jsonb_build_object('k', k, 'v', v, 's', s) order by s) filter (where r <= 400), '[]'), max(s) filter (where r <= 400), count(*) > 400
    into nuove, fin, tante from (select *, row_number() over (order by s) as r from q) z;
  return jsonb_build_object('fatte', fatte, 'nuove', nuove, 'altre', tante,
    's', case when tante then fin else greatest(coalesce(p_da, 0), coalesce((select max(s) from enso.cose where chi = me), 0)) end);
end $$;

-- i miei gruppi. p_note: le versioni che ho già, così il repertorio viaggia solo quando è cambiato
create function public.gruppi(p_note jsonb default '{}') returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := enso.io();
begin
  return coalesce((select jsonb_agg(enso.vista(m.gruppo, me, (p_note ->> m.gruppo::text)::integer) order by m.entrato) from enso.membri m where m.chi = me), '[]');
end $$;

create function public.gruppo_crea(p_nome text, p_mio text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io(); g uuid; c text; mio text := enso.pulito(p_mio); nome text := enso.pulito(p_nome);
begin
  if nome = '' or mio = '' then raise exception 'nome' using errcode = 'PT400'; end if;
  if (select count(*) from enso.membri where chi = me) >= 10 then raise exception 'troppi' using errcode = 'PT409'; end if;
  loop
    c := enso.codice(6);
    exit when not exists (select 1 from enso.gruppi where codice = c);
  end loop;
  insert into enso.gruppi (codice, dati) values (c, jsonb_build_object('n', nome, 'r', '[]'::jsonb, 'p', '[]'::jsonb, 's', '[]'::jsonb)) returning id into g;
  insert into enso.membri (gruppo, chi, guida, nome) values (g, me, true, mio);
  return enso.vista(g, me);
end $$;

create function public.gruppo_entra(p_codice text, p_mio text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io(); g uuid; mio text := enso.pulito(p_mio); c text := upper(regexp_replace(coalesce(p_codice, ''), '[^0-9A-Za-z]', '', 'g'));
begin
  if mio = '' then raise exception 'nome' using errcode = 'PT400'; end if;
  g := (select id from enso.gruppi where codice = c);
  -- un codice sbagliato conta: dopo dieci in un'ora ci si ferma. La risposta non è un errore, altrimenti il conto tornerebbe indietro
  if g is null then
    return jsonb_build_object('no', case when enso.ancora('codice:' || me, 10, 3600) then 'codice' else 'aspetta' end);
  end if;
  if (select count(*) from enso.tentativi where chiave = 'codice:' || me and quando > now() - interval '1 hour') >= 10 then return jsonb_build_object('no', 'aspetta'); end if;
  if exists (select 1 from enso.membri where gruppo = g and chi = me) then return enso.vista(g, me); end if;
  if (select count(*) from enso.membri where chi = me) >= 10 then raise exception 'troppi' using errcode = 'PT409'; end if;
  perform 1 from enso.gruppi where id = g for update;
  if (select count(*) from enso.membri where gruppo = g) >= 40 then raise exception 'pieno' using errcode = 'PT409'; end if;
  insert into enso.membri (gruppo, chi, nome) values (g, me, mio);
  update enso.gruppi set t = now() where id = g;
  return enso.vista(g, me);
end $$;

-- solo le guide cambiano repertorio, prove e scalette
create function public.gruppo_scrivi(p_id uuid, p_v integer, p_dati jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io(); ora integer;
begin
  if not exists (select 1 from enso.membri where gruppo = p_id and chi = me and guida) then raise exception 'guida' using errcode = 'PT403'; end if;
  if jsonb_typeof(p_dati) is distinct from 'object' or octet_length(p_dati::text) > 400000 or enso.pulito(p_dati ->> 'n') = '' then raise exception 'troppo' using errcode = 'PT413'; end if;
  select v into ora from enso.gruppi where id = p_id for update;
  if ora <> p_v then return enso.vista(p_id, me) || jsonb_build_object('vecchia', true); end if;
  update enso.gruppi set dati = p_dati || jsonb_build_object('n', enso.pulito(p_dati ->> 'n')), v = v + 1, t = now() where id = p_id;
  return enso.vista(p_id, me, p_v + 1);
end $$;

-- ognuno cambia solo la sua riga: come si chiama, che cosa suona, a che punto è, se viene alla prova
create function public.gruppo_mio(p_id uuid, p_nome text, p_dati jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io();
begin
  if jsonb_typeof(p_dati) is distinct from 'object' or octet_length(p_dati::text) > 30000 then raise exception 'troppo' using errcode = 'PT413'; end if;
  update enso.membri set nome = coalesce(nullif(enso.pulito(p_nome), ''), nome), dati = p_dati, t = now() where gruppo = p_id and chi = me;
  if not found then raise exception 'gruppo' using errcode = 'PT404'; end if;
  return enso.vista(p_id, me, (select v from enso.gruppi where id = p_id));
end $$;

create function public.gruppo_ruolo(p_id uuid, p_chi uuid, p_guida boolean) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io();
begin
  if not exists (select 1 from enso.membri where gruppo = p_id and chi = me and guida) then raise exception 'guida' using errcode = 'PT403'; end if;
  perform 1 from enso.gruppi where id = p_id for update;
  update enso.membri set guida = p_guida where gruppo = p_id and chi = p_chi;
  if not exists (select 1 from enso.membri where gruppo = p_id and guida) then raise exception 'ultima' using errcode = 'PT409'; end if;
  return enso.vista(p_id, me, (select v from enso.gruppi where id = p_id));
end $$;

-- uscire, o far uscire qualcuno se si è guida
create function public.gruppo_esci(p_id uuid, p_chi uuid default null) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io(); lui uuid := coalesce(p_chi, me);
begin
  if lui <> me and not exists (select 1 from enso.membri where gruppo = p_id and chi = me and guida) then raise exception 'guida' using errcode = 'PT403'; end if;
  perform 1 from enso.gruppi where id = p_id for update;
  delete from enso.membri where gruppo = p_id and chi = lui;
  -- chi è stato tolto non deve poter rientrare con il codice vecchio
  if lui <> me then update enso.gruppi set codice = enso.codice(6), t = now() where id = p_id; end if;
  perform enso.sistema(p_id);
  return enso.vista(p_id, me);
end $$;

create function public.gruppo_codice(p_id uuid) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io();
begin
  if not exists (select 1 from enso.membri where gruppo = p_id and chi = me and guida) then raise exception 'guida' using errcode = 'PT403'; end if;
  update enso.gruppi set codice = enso.codice(6), t = now() where id = p_id;
  return enso.vista(p_id, me, (select v from enso.gruppi where id = p_id));
end $$;

create function public.gruppo_elimina(p_id uuid) returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io();
begin
  if not exists (select 1 from enso.membri where gruppo = p_id and chi = me and guida) then raise exception 'guida' using errcode = 'PT403'; end if;
  delete from enso.gruppi where id = p_id;
  return true;
end $$;

-- la stanza aperta adesso, così gli altri entrano senza scrivere il codice. p_codice vuoto: la stanza è chiusa
create function public.gruppo_stanza(p_id uuid, p_codice text, p_brano text default '') returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io(); mio text;
begin
  mio := (select nome from enso.membri where gruppo = p_id and chi = me);
  if mio is null then raise exception 'gruppo' using errcode = 'PT404'; end if;
  if coalesce(p_codice, '') = '' then
    update enso.gruppi set stanza = null where id = p_id and stanza ->> 'u' = me::text;
  elsif p_codice ~ '^[0-9]{4}$' then
    update enso.gruppi set stanza = jsonb_build_object('c', p_codice, 'n', mio, 'u', me, 'b', left(p_brano, 60), 't', floor(extract(epoch from now()) * 1000)) where id = p_id;
  else raise exception 'codice' using errcode = 'PT400';
  end if;
  return enso.vista(p_id, me, (select v from enso.gruppi where id = p_id));
end $$;

-- un codice di riserva nuovo, per chi è già dentro
create function public.scorta_nuova() returns text language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io(); c text := enso.codice(12);
begin
  update enso.persone set scorta = enso.impronta(c) where id = me;
  return substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4);
end $$;

-- cancella l'account e tutto quello che contiene. Nei gruppi resta tutto, senza questa persona
create function public.account_elimina() returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := enso.io(); g uuid[];
begin
  g := array(select gruppo from enso.membri where chi = me);
  delete from auth.users where id = me;
  perform enso.sistema(x) from unnest(g) as x;
  return true;
end $$;

-- ---- quello che chiama solo la funzione «conto», con la chiave segreta
-- dopo la registrazione: crea la persona e dà il codice di riserva
create function public.srv_nuovo(p_id uuid, p_nome text) returns text language plpgsql volatile security definer set search_path = '' as $$
declare c text := enso.codice(12);
begin
  insert into enso.persone (id, nome, scorta) values (p_id, enso.pulito(p_nome), enso.impronta(c)) on conflict (id) do update set scorta = excluded.scorta, nome = excluded.nome;
  return substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4);
end $$;

create function public.srv_ancora(p_chiave text, p_quanti integer, p_secondi integer) returns boolean language sql volatile security definer set search_path = '' as $$
  select enso.ancora(p_chiave, p_quanti, p_secondi)
$$;

-- email e codice di riserva giusti: torna chi è, e il codice usato non vale più. Tutti i telefoni collegati escono
create function public.srv_scorta(p_email text, p_codice text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare chi uuid; c text := enso.codice(12);
begin
  chi := (select u.id from auth.users u join enso.persone p on p.id = u.id where lower(u.email) = lower(btrim(p_email)) and p.scorta = enso.impronta(p_codice) limit 1);
  if chi is null then return null; end if;
  update enso.persone set scorta = enso.impronta(c) where id = chi;
  delete from auth.sessions where user_id = chi;
  return jsonb_build_object('id', chi, 'scorta', substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4));
end $$;

-- ---- chi può chiamare che cosa. Postgres lascia eseguire le funzioni a tutti: si toglie e si ridà una per una
revoke execute on all functions in schema enso from public, anon, authenticated;
revoke execute on function
  public.sincronizza(bigint, jsonb), public.gruppi(jsonb), public.gruppo_crea(text, text), public.gruppo_entra(text, text), public.gruppo_scrivi(uuid, integer, jsonb),
  public.gruppo_mio(uuid, text, jsonb), public.gruppo_ruolo(uuid, uuid, boolean), public.gruppo_esci(uuid, uuid), public.gruppo_codice(uuid), public.gruppo_elimina(uuid),
  public.gruppo_stanza(uuid, text, text), public.scorta_nuova(), public.account_elimina(),
  public.srv_nuovo(uuid, text), public.srv_ancora(text, integer, integer), public.srv_scorta(text, text)
  from public, anon, authenticated;
grant execute on function
  public.sincronizza(bigint, jsonb), public.gruppi(jsonb), public.gruppo_crea(text, text), public.gruppo_entra(text, text), public.gruppo_scrivi(uuid, integer, jsonb),
  public.gruppo_mio(uuid, text, jsonb), public.gruppo_ruolo(uuid, uuid, boolean), public.gruppo_esci(uuid, uuid), public.gruppo_codice(uuid), public.gruppo_elimina(uuid),
  public.gruppo_stanza(uuid, text, text), public.scorta_nuova(), public.account_elimina()
  to authenticated;
grant execute on function public.srv_nuovo(uuid, text), public.srv_ancora(text, integer, integer), public.srv_scorta(text, text) to service_role;
