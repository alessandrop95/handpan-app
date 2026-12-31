// Registrazione e password dimenticata. L'app non manda email: chi si registra riceve un codice di riserva, che serve a scegliere una password nuova.
// Accesso, rinnovo e cambio password passano direttamente da Supabase Auth; tutto il resto dalle funzioni in schema.sql.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const CHIAVE = (() => {
  try {
    const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    if (k.default) return k.default as string;
  } catch { /* si usa quella di prima */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
})();
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400' };
const di = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
// le chiavi nuove (sb_secret_…) vanno solo in apikey; quelle di prima sono JWT e servono anche in Authorization
const capo = { apikey: CHIAVE, 'Content-Type': 'application/json', ...(CHIAVE.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + CHIAVE }) };
const chiama = (via: string, corpo: unknown, metodo = 'POST') => fetch(URL_ + via, { method: metodo, headers: capo, body: JSON.stringify(corpo) });
async function rpc(nome: string, args: unknown) {
  const r = await chiama('/rest/v1/rpc/' + nome, args);
  if (!r.ok) throw new Error(nome + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}
// l'indirizzo di chi chiama non si salva: se ne tiene un'impronta per un giorno, per contare i tentativi
async function impronta(s: string) {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(CHIAVE.slice(-16) + s)));
  return [...b.slice(0, 12)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const chi = (req: Request) => impronta((req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'ignoto');
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  // aperta da un browser dice solo se è collegata bene all'archivio e agli account: sì o no, nient'altro
  if (req.method === 'GET') {
    try {
      if (!(await rpc('srv_ancora', { p_chiave: 'stato:' + await chi(req), p_quanti: 30, p_secondi: 3600 }))) return di({ no: 'aspetta' }, 429);
      const r = await fetch(URL_ + '/auth/v1/admin/users?page=1&per_page=1', { headers: capo });
      await r.body?.cancel();
      if (!r.ok) throw new Error('account ' + r.status);
      return di({ ok: true });
    } catch (e) {
      console.error('stato: ' + String(e));
      return di({ ok: false }, 500);
    }
  }
  if (req.method !== 'POST') return di({ no: 'metodo' }, 405);
  let c: Record<string, unknown>;
  try {
    const t = await req.text();
    if (t.length > 4000) throw 0;
    c = JSON.parse(t);
    if (!c || typeof c !== 'object') throw 0;
  } catch {
    return di({ no: 'dati' }, 400);
  }
  const email = String(c.email || '').trim().toLowerCase(), password = String(c.password || ''), nome = String(c.nome || '').trim().slice(0, 24);
  if (email.length > 200 || !EMAIL.test(email)) return di({ no: 'email' }, 400);
  if (password.length < 8 || new TextEncoder().encode(password).length > 72) return di({ no: 'password' }, 400);
  const ip = await chi(req);
  try {
    if (c.a === 'nuovo') {
      if (!nome) return di({ no: 'nome' }, 400);
      // un gruppo intero può registrarsi insieme dalla stessa rete, in palestra
      if (!(await rpc('srv_ancora', { p_chiave: 'nuovo:' + ip, p_quanti: 40, p_secondi: 3600 }))) return di({ no: 'aspetta' }, 429);
      const r = await chiama('/auth/v1/admin/users', { email, password, email_confirm: true });
      const u = await r.json().catch(() => ({}));
      if (!r.ok) {
        const m = String(u.error_code || u.code || '') + ' ' + String(u.msg || u.message || '');
        if (/exist|registered/i.test(m)) return di({ no: 'esiste' }, 409);
        if (/weak|password/i.test(m)) return di({ no: 'password' }, 400);
        if (/email/i.test(m)) return di({ no: 'email' }, 400);
        throw new Error('utente ' + r.status + ' ' + m);
      }
      try {
        return di({ ok: true, scorta: await rpc('srv_nuovo', { p_id: u.id, p_nome: nome }) });
      } catch (e) {
        // senza la sua riga l'account non servirebbe a niente: si torna indietro
        await fetch(URL_ + '/auth/v1/admin/users/' + u.id, { method: 'DELETE', headers: capo });
        throw e;
      }
    }
    if (c.a === 'scorta') {
      const io = await impronta(email);
      if (!(await rpc('srv_ancora', { p_chiave: 'scorta:' + ip, p_quanti: 20, p_secondi: 3600 })) || !(await rpc('srv_ancora', { p_chiave: 'scorta:' + io, p_quanti: 8, p_secondi: 3600 }))) return di({ no: 'aspetta' }, 429);
      const x = await rpc('srv_scorta', { p_email: email, p_codice: String(c.scorta || '').slice(0, 40) });
      if (!x) return di({ no: 'scorta' }, 403);
      const r = await chiama('/auth/v1/admin/users/' + x.id, { password }, 'PUT');
      if (!r.ok) throw new Error('password ' + r.status + ' ' + (await r.text()).slice(0, 200));
      return di({ ok: true, scorta: x.scorta });
    }
    return di({ no: 'dati' }, 400);
  } catch (e) {
    console.error(String(e));
    return di({ no: 'guasto' }, 500);
  }
});
