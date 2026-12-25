// Aviso no celular (Web Push): cifra o texto para um aparelho so e assina o pedido. Padroes RFC 8291, 8188 e 8292.
const T=new TextEncoder(),S=crypto.subtle,EC={name:'ECDH',namedCurve:'P-256'},ES={name:'ECDSA',namedCurve:'P-256'};
export const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const un64=s=>Uint8Array.from(atob(String(s).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const junta=(...p)=>{const r=new Uint8Array(p.reduce((n,x)=>n+x.length,0));let i=0;for(const x of p){r.set(x,i);i+=x.length}return r};
const hkdf=async(sal,k,info,n)=>new Uint8Array(await S.deriveBits({name:'HKDF',hash:'SHA-256',salt:sal,info},await S.importKey('raw',k,'HKDF',false,['deriveBits']),n*8));
// So os servicos de aviso dos navegadores. O servidor nunca chama um endereco qualquer.
export const servico=u=>{try{const x=new URL(u);return x.protocol=='https:'&&!x.port&&!x.username&&(x.hostname=='fcm.googleapis.com'||x.hostname=='web.push.apple.com'||/\.(push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/.test(x.hostname))}catch{return false}};
export function aparelho(s){try{const e=String(s?.endpoint??''),p=String(s?.keys?.p256dh??''),a=String(s?.keys?.auth??'');return e.length<2000&&servico(e)&&un64(p).length==65&&un64(p)[0]==4&&un64(a).length==16?{endpoint:e,p256dh:p,auth:a}:null}catch{return null}}
export async function novaChave(){const k=await S.generateKey(ES,true,['sign','verify']);return{publica:b64(await S.exportKey('raw',k.publicKey)),privada:await S.exportKey('jwk',k.privateKey)}}
export async function cifra(ap,texto){const dela=un64(ap.p256dh),k=await S.generateKey(EC,true,['deriveBits']),minha=new Uint8Array(await S.exportKey('raw',k.publicKey)),sal=crypto.getRandomValues(new Uint8Array(16));
 const seg=new Uint8Array(await S.deriveBits({name:'ECDH',public:await S.importKey('raw',dela,EC,false,[])},k.privateKey,256)),ikm=await hkdf(un64(ap.auth),seg,junta(T.encode('WebPush: info\0'),dela,minha),32);
 const cek=await hkdf(sal,ikm,T.encode('Content-Encoding: aes128gcm\0'),16),iv=await hkdf(sal,ikm,T.encode('Content-Encoding: nonce\0'),12);
 const c=new Uint8Array(await S.encrypt({name:'AES-GCM',iv},await S.importKey('raw',cek,'AES-GCM',false,['encrypt']),junta(T.encode(texto),new Uint8Array([2]))));
 return junta(sal,new Uint8Array([0,0,16,0,65]),minha,c)}
export async function assina(chave,endpoint,quem,agora=Date.now()){const j=o=>b64(T.encode(JSON.stringify(o))),t=j({typ:'JWT',alg:'ES256'})+'.'+j({aud:new URL(endpoint).origin,exp:Math.floor(agora/1000)+12*3600,sub:quem});
 return`vapid t=${t}.${b64(await S.sign({name:'ECDSA',hash:'SHA-256'},await S.importKey('jwk',chave.privada,ES,false,['sign']),T.encode(t)))}, k=${chave.publica}`}
// Devolve "foi", "sumiu" (o aparelho desligou o aviso) ou "falhou".
export async function manda(chave,ap,quem,dados){if(!servico(ap.endpoint))return'sumiu';
 const r=await fetch(ap.endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),headers:{authorization:await assina(chave,ap.endpoint,quem),'content-type':'application/octet-stream','content-encoding':'aes128gcm',ttl:'43200',urgency:'high'},body:await cifra(ap,JSON.stringify(dados))});
 await r.body?.cancel();if(r.ok)return'foi';console.error('sinal',r.status);return r.status==404||r.status==410?'sumiu':'falhou'}
