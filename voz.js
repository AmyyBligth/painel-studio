// O navegador grava em WebM. O WhatsApp só mostra como mensagem de voz se for OGG, então a embalagem é trocada aqui, sem mexer no som.
const DENTRO=new Set([0x18538067,0x1F43B675,0x1654AE6B,0xAE,0xA0]);
function pacotes(b){let i=0,cab=null;const P=[],id=()=>{const n=Math.clz32(b[i])-23;if(n>4)throw Error('webm');let v=0;for(let k=0;k<n;k++)v=v*256+b[i++];return v},tam=()=>{const n=Math.clz32(b[i])-23;if(n>8)throw Error('webm');let v=b[i++]&(255>>n),cheio=v==(255>>n);for(let k=1;k<n;k++){const x=b[i++];if(x!=255)cheio=false;v=v*256+x}return cheio?-1:v};
 while(i<b.length-1){const x=id(),n=tam();if(DENTRO.has(x))continue;if(n<0)throw Error('webm');const f=Math.min(b.length,i+n);if(x==0x63A2)cab=b.slice(i,f);else if((x==0xA3||x==0xA1)&&i+n<=b.length){const w=Math.clz32(b[i])-23,l=b[i+w+2]&6;if(l)throw Error('webm');P.push(b.slice(i+w+3,f))}i=f}
 return{cab,P}}
// Quantas amostras cada pacote Opus toca, a 48 mil por segundo.
const dura=p=>{const c=p[0]>>3,q=c<12?[480,960,1920,2880][c&3]:c<16?[480,960][c&1]:[120,240,480,960][c&3],k=p[0]&3;return q*(k==0?1:k==3?p[1]&63:2)};
const CRC=Array.from({length:256},(_,n)=>{let r=n<<24;for(let k=0;k<8;k++)r=r&0x80000000?(r<<1)^0x04c11db7:r<<1;return r>>>0});
function pagina(L,gr,n,fl){const S=[];for(const p of L){let t=p.length;while(t>=255){S.push(255);t-=255}S.push(t)}const b=new Uint8Array(27+S.length+L.reduce((a,p)=>a+p.length,0)),v=new DataView(b.buffer);b.set([79,103,103,83,0,fl]);v.setBigUint64(6,BigInt(gr),true);v.setUint32(14,0x414c5331,true);v.setUint32(18,n,true);b[26]=S.length;b.set(S,27);let i=27+S.length;for(const p of L){b.set(p,i);i+=p.length}
 let c=0;for(const x of b)c=((c<<8)^CRC[((c>>>24)^x)&255])>>>0;v.setUint32(22,c,true);return b}
export function emOgg(webm){const{cab,P}=pacotes(webm);if(!P.length)throw Error('vazio');const te=new TextEncoder(),h=cab?.length>=19&&te.encode('OpusHead').every((x,i)=>cab[i]==x)?cab.slice(0,19):new Uint8Array([...te.encode('OpusHead'),1,1,0x38,1,0x80,0xbb,0,0,0,0,0]);h[9]=1;h[18]=0;
 const O=[pagina([h],0,0,2),pagina([new Uint8Array([...te.encode('OpusTags'),3,0,0,0,...te.encode('CRM'),0,0,0,0])],0,1,0)];let g=0,L=[],s=0;
 P.forEach((p,i)=>{const n=Math.floor(p.length/255)+1;if(s+n>250||L.length==50){O.push(pagina(L,g,O.length,0));L=[];s=0}L.push(p);s+=n;g+=dura(p);if(i==P.length-1)O.push(pagina(L,g,O.length,4))});
 return{b:new Uint8Array(O.reduce((a,p)=>(a.push(...p),a),[])),seg:g/48000}}
const TIPOS=['audio/ogg;codecs=opus','audio/webm;codecs=opus','audio/mp4'];
export const podeGravar=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder&&TIPOS.some(t=>MediaRecorder.isTypeSupported(t)));
// Começa a gravar. Volta como parar (com o áudio) e como desistir.
export async function gravaVoz(){const t=TIPOS.find(t=>MediaRecorder.isTypeSupported(t)),s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}}),r=new MediaRecorder(s,{mimeType:t,audioBitsPerSecond:24000}),D=[],solta=()=>s.getTracks().forEach(x=>x.stop());r.ondataavailable=e=>e.data.size&&D.push(e.data);r.start(1000);
 return{desiste(){r.onstop=null;try{r.stop()}catch{}solta()},para:()=>new Promise((ok,no)=>{r.onstop=async()=>{solta();try{let b=new Uint8Array(await new Blob(D).arrayBuffer()),m=t.split(';')[0];if(m=='audio/webm'){b=emOgg(b).b;m='audio/ogg'}if(!b.length)throw Error('vazio');ok({b,m})}catch(e){no(e)}};r.state=='inactive'?r.onstop():r.stop()})}}
