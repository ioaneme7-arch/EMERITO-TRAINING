/* EMERITO TRAINING — cloud, AI diagnostics and real exercise video integration */
(() => {
  const $ = (s,root=document)=>root.querySelector(s);
  const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toast = msg => { const el=$('#toast'); if(el){el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3500);} };
  const setStatus=(id,msg,ok=false)=>{const el=$('#'+id);if(el){el.textContent=msg;el.classList.toggle('is-ok',ok);}};
  async function refreshCloudStatus(){
    try{const s=await window.EMERITO_CLOUD.status();setStatus('cloudStatus',!s.configured?'Pendiente de configurar Supabase.':s.user?`Sesión iniciada: ${s.user}${s.lastSync?' · Última copia: '+new Date(s.lastSync).toLocaleString('es-ES'):''}`:'Supabase configurado. Inicia sesión o crea una cuenta.',!!s.user);}
    catch(e){setStatus('cloudStatus',e.message,false);}
  }
  async function cloudAction(action){
    try{
      if(action==='cloud-download'){
        if(!confirm('Descargar la copia de la nube sustituirá los registros locales actuales. Las fotos locales se conservarán. ¿Continuar?'))return;
        const result=await window.EMERITO_CLOUD.syncDown();toast('Datos descargados de la nube.');window.dispatchEvent(new Event('emerito-cloud-refresh'));
      } else if(action==='cloud-upload'){
        if(!confirm('Subir los datos actuales reemplazará la copia de tu cuenta en la nube. ¿Continuar?'))return;
        await window.EMERITO_CLOUD.syncUp({force:true});toast('Datos locales subidos a la nube. La sincronización automática queda activada.');
      } else if(action==='cloud-logout'){
        await window.EMERITO_CLOUD.signOut();toast('Sesión cerrada. Los datos locales siguen en este dispositivo.');
      }
      await refreshCloudStatus();
    }catch(e){toast(e.message||'No se pudo completar la operación.');}
  }
  async function testAI(){
    setStatus('aiStatus','Comprobando conexión con el backend de IA…');
    try{
      let session=null;try{session=await window.EMERITO_CLOUD?.session();}catch{}
      const token=session?.access_token||window.EMERITO_GET_STATE?.()?.preferences?.coachAccessToken||'';
      const headers={'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;
      const r=await fetch('./api/coach',{method:'POST',headers,body:JSON.stringify({question:'Responde exactamente: conexión correcta.',context:{test:true}})});
      const data=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(data.error||`Error HTTP ${r.status}`);
      setStatus('aiStatus','IA generativa conectada correctamente. Respuesta: '+String(data.reply||'').slice(0,150),true);toast('Conexión IA correcta.');
    }catch(e){setStatus('aiStatus','IA no conectada: '+e.message);toast('No se pudo conectar con la IA. Revisa las variables de Vercel.');}
  }
  async function loadVideos(name){
    const panel=$('#exerciseVideoResults');if(!panel)return;
    panel.innerHTML='<p class="muted">Buscando demostraciones reales…</p>';
    try{
      const r=await fetch('./api/videos?q='+encodeURIComponent(name));
      const data=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(data.error||`Error HTTP ${r.status}`);
      if(!data.videos?.length){panel.innerHTML='<p class="muted">No se han encontrado vídeos embebibles. Prueba la búsqueda directa de YouTube.</p>';return;}
      const first=data.videos[0];
      panel.innerHTML=`<div class="video-player-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(first.id)}?rel=0" title="${esc(first.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><div class="video-result-list">${data.videos.map((v,i)=>`<a class="video-result ${i===0?'active':''}" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener"><img src="${esc(v.thumbnail)}" alt="" loading="lazy"><span><strong>${esc(v.title)}</strong><small>${esc(v.channel)}</small></span><b>↗</b></a>`).join('')}</div><small class="help">Vídeos de YouTube. EMERITO no verifica la calidad técnica de cada canal; contrasta la ejecución con las claves de la ficha.</small>`;
    }catch(e){panel.innerHTML=`<div class="notice info">${esc(e.message)}<br>También puedes abrir la búsqueda directa de YouTube mediante el enlace inferior.</div>`;}
  }
  document.addEventListener('submit',async e=>{
    const config=e.target.closest('form[data-form="cloud-config"]');
    if(config){e.preventDefault();const d=Object.fromEntries(new FormData(config));try{window.EMERITO_CLOUD.configure(d.projectUrl,d.anonKey);toast('Conexión Supabase guardada.');await refreshCloudStatus();}catch(err){toast(err.message);}return;}
    const auth=e.target.closest('form[data-form="cloud-auth"]');
    if(auth){e.preventDefault();const d=Object.fromEntries(new FormData(auth));const mode=e.submitter?.value||'login';try{if(mode==='register'){const result=await window.EMERITO_CLOUD.signUp(d.email,d.password);toast(result.session?'Cuenta creada e iniciada.':'Cuenta creada. Revisa tu correo si Supabase exige confirmación.');}else{await window.EMERITO_CLOUD.signIn(d.email,d.password);toast('Sesión iniciada.');}await refreshCloudStatus();}catch(err){toast(err.message||'No se pudo autenticar.');}return;}
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-integration]');if(!b)return;
    const a=b.dataset.integration;
    if(a==='cloud-download'||a==='cloud-upload'||a==='cloud-logout'){cloudAction(a);return;}
    if(a==='test-ai'){testAI();return;}
    if(a==='load-video'){loadVideos(b.dataset.name||'ejercicio gimnasio');return;}
  });
  window.addEventListener('emerito-cloud-sync',e=>{if(e.detail?.ok)refreshCloudStatus();else if(e.detail?.message)console.warn('Cloud sync:',e.detail.message);});
  window.addEventListener('emerito-cloud-refresh',()=>{if(location.hash==='#ajustes')location.reload();});
  if(location.hash==='#ajustes')setTimeout(refreshCloudStatus,500);
})();
