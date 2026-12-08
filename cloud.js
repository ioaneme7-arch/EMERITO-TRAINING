/* EMERITO cloud sync — Supabase Auth + Postgres. Never place service_role keys here. */
(() => {
  const CONFIG_KEY = 'emerito-supabase-config-v1';
  // Project EMERITO provisioned for this app. Publishable key is intended for browser use; RLS protects user rows.
  const DEFAULT_CONFIG = {
    url: 'https://fkvftyryfzxpjtisqyrq.supabase.co',
    anonKey: 'sb_publishable_xt5RiJou4JXd8WVmiSQLtQ_9tQLVdzf'
  };
  const AUTO_KEY = 'emerito-cloud-auto-sync-v1';
  let client = null, config = null, timer = null, syncing = false, queued = false;
  const readConfig = () => { try { const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null'); return saved?.url && saved?.anonKey ? saved : DEFAULT_CONFIG; } catch { return DEFAULT_CONFIG; } };
  function init() {
    config = readConfig();
    if (!config?.url || !config?.anonKey || !window.supabase?.createClient) { client = null; return null; }
    if (!client) client = window.supabase.createClient(config.url, config.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    return client;
  }
  function configure(url, anonKey) {
    if (!window.supabase?.createClient) throw new Error('No se pudo cargar el SDK de Supabase. Comprueba tu conexión e inténtalo de nuevo.');
    const cleanUrl = String(url || '').trim().replace(/\/$/, '');
    const cleanKey = String(anonKey || '').trim();
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cleanUrl)) throw new Error('Introduce la URL del proyecto Supabase (https://…supabase.co).');
    if (cleanKey.length < 20) throw new Error('La clave anon/public de Supabase parece incompleta.');
    localStorage.setItem(CONFIG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
    config = { url: cleanUrl, anonKey: cleanKey }; client = null; init();
    return true;
  }
  async function requireUser() {
    const c = init(); if (!c) throw new Error('Configura primero la URL y la clave pública de Supabase.');
    const { data, error } = await c.auth.getUser();
    if (error || !data?.user) throw new Error('Inicia sesión antes de sincronizar.');
    return { c, user: data.user };
  }
  async function signUp(email, password) {
    const c = init(); if (!c) throw new Error('Configura primero Supabase y comprueba la conexión.');
    const { data, error } = await c.auth.signUp({ email: String(email).trim(), password });
    if (error) throw error;
    return data;
  }
  async function signIn(email, password) {
    const c = init(); if (!c) throw new Error('Configura primero Supabase y comprueba la conexión.');
    const { data, error } = await c.auth.signInWithPassword({ email: String(email).trim(), password });
    if (error) throw error;
    // Force an explicit first sync on each login to avoid uploading this device's stale local state.
    localStorage.removeItem(AUTO_KEY);
    return data;
  }
  async function signOut() { const c=init(); if(!c) return; const {error}=await c.auth.signOut(); if(error) throw error; localStorage.removeItem(AUTO_KEY); }
  async function session() { const c=init(); if(!c) return null; const {data}=await c.auth.getSession(); return data?.session || null; }
  function safePayload() {
    const current = window.EMERITO_GET_STATE?.();
    if (!current) throw new Error('No se pudo leer el estado local de EMERITO.');
    const payload = JSON.parse(JSON.stringify(current));
    // Fotos pueden ocupar cientos de MB y se quedan en el dispositivo. El resto de datos sí se sincroniza.
    payload.photos = [];
    // No sincronizar secretos locales como el token de acceso del coach.
    payload.preferences = { ...(payload.preferences || {}), coachAccessToken: '' };
    return payload;
  }
  async function syncUp() {
    if (syncing) { queued=true; return { queued:true }; }
    syncing=true;
    try {
      const {c,user}=await requireUser();
      const payload=safePayload();
      const {error}=await c.from('emerito_user_data').upsert({ user_id:user.id, payload, updated_at:new Date().toISOString() }, { onConflict:'user_id' });
      if(error) throw error;
      localStorage.setItem(AUTO_KEY,'1');
      localStorage.setItem('emerito-cloud-last-sync-v1',new Date().toISOString());
      return { ok:true, updatedAt:new Date().toISOString() };
    } finally { syncing=false; if(queued){queued=false;scheduleSync();} }
  }
  async function syncDown() {
    const {c,user}=await requireUser();
    const {data,error}=await c.from('emerito_user_data').select('payload,updated_at').eq('user_id',user.id).maybeSingle();
    if(error) throw error;
    if(!data?.payload) throw new Error('La cuenta todavía no tiene una copia en la nube. En el primer dispositivo pulsa «Subir datos actuales».');
    const local=window.EMERITO_GET_STATE?.();
    const merged={...data.payload, photos:local?.photos || [], preferences:{...(data.payload.preferences||{}),coachAccessToken:local?.preferences?.coachAccessToken||''}};
    await window.EMERITO_REPLACE_STATE?.(merged);
    localStorage.setItem(AUTO_KEY,'1');
    localStorage.setItem('emerito-cloud-last-sync-v1',data.updated_at || new Date().toISOString());
    return { ok:true, updatedAt:data.updated_at };
  }
  function scheduleSync() {
    if(localStorage.getItem(AUTO_KEY)!=='1' || !client || syncing) return;
    clearTimeout(timer);
    timer=setTimeout(async()=>{
      try { await syncUp(); window.dispatchEvent(new CustomEvent('emerito-cloud-sync',{detail:{ok:true}})); }
      catch(error) { console.warn('EMERITO cloud auto-sync:',error); window.dispatchEvent(new CustomEvent('emerito-cloud-sync',{detail:{ok:false,message:error.message}})); }
    },5000);
  }
  async function status() {
    const c=init();
    if(!config || !c) return {configured:false,user:null,lastSync:localStorage.getItem('emerito-cloud-last-sync-v1')};
    const {data}=await c.auth.getSession();
    return {configured:true,user:data?.session?.user?.email || null,lastSync:localStorage.getItem('emerito-cloud-last-sync-v1')};
  }
  window.EMERITO_CLOUD={configure,signUp,signIn,signOut,session,syncUp,syncDown,status,scheduleSync,getConfig:()=>readConfig()};
})();
