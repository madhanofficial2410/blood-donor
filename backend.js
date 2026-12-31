// Paste your project values here (Supabase dashboard > Project Settings > API).
// Use the anon / publishable key only, never the service_role / secret key.
const SUPABASE_URL = 'https://nfoqlvxwduwjbirhafve.supabase.co';
const SUPABASE_KEY = 'sb_publishable_7QRhuR7HhuweBBCk4V6sOQ_2oYeRwQl';

window.backend = (function () {
  if (!SUPABASE_URL || !SUPABASE_KEY || !window.supabase) return null; // app stays local-only
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  let uid = null;
  const check = ({ data, error }) => { if (error) throw error; return data; };

  const ready = (async () => {
    let session = check(await db.auth.getSession()).session;
    if (!session) session = check(await db.auth.signInAnonymously()).session;
    uid = session.user.id;
  })();
  ready.catch(console.error);
  const run = async (query) => { await ready; return check(await query()); };

  return {
    async listAppointments() {
      const rows = await run(() => db.from('appointments').select('data').order('created_at', { ascending: false }));
      return rows.map((r) => r.data);
    },
    addAppointment: (a) => run(() => db.from('appointments').insert({ ref: a.ref, data: a })),
    cancelAppointment: (ref) => run(() => db.from('appointments').delete().eq('ref', ref)),
    async listAppeals() {
      const rows = await run(() => db.from('appeals').select('*').order('created_at', { ascending: false }).limit(30));
      return rows.map((r) => ({
        ...r.data,
        dbId: r.id,
        posted: new Date(r.created_at).toLocaleString(),
        sample: r.user_id !== uid, // hides "Remove" on other people's appeals
      }));
    },
    async addAppeal(a) {
      const row = await run(() => db.from('appeals').insert({ data: a }).select().single());
      return row.id;
    },
    removeAppeal: (id) => run(() => db.from('appeals').delete().eq('id', id)),
  };
})();