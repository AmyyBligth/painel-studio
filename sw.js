// Só recebe avisos. Não guarda páginas nem dados.
addEventListener('install',()=>skipWaiting());addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(registration.showNotification(String(d.t||'Painel do Studio'),{body:String(d.c||'Uma conversa precisa de você.'),lang:'pt-BR',tag:'c'+(d.f||''),renotify:true,data:{f:/^(\d{8,15}|l:[\w-]{1,60})$/.test(d.f)?d.f:''}}))});
addEventListener('notificationclick',e=>{e.notification.close();const f=e.notification.data?.f||'';
 e.waitUntil((async()=>{const w=(await clients.matchAll({type:'window'}))[0];if(w){w.postMessage({abre:f});return w.focus()}return clients.openWindow('./'+(f.startsWith('l:')?'#f-'+f.slice(2):f?'#c-'+f:'#conversas'))})())});
