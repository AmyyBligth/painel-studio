// Miolo compartilhado pelo aplicativo e pela porta da Luz: etapas, mensagens, datas e transições.
export const ET=[['novo','Para contatar'],['contato','Primeiro contato'],['respondeu','Respondeu'],['previa','Fazendo a prévia'],['enviada','Prévia enviada'],['proposta','Em fechamento'],['fechado','Fechado'],['perdido','Desistiu']],EN=Object.fromEntries(ET),OR=ET.map(e=>e[0]);
export const TN={frio:'Frio',morno:'Morno',quente:'Quente'},META=10;
const F=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const pt=()=>Object.fromEntries(F.formatToParts(new Date()).map(p=>[p.type,p.value]));
export const dia=()=>{const p=pt();return`${p.year}-${p.month}-${p.day}`},hora=()=>+pt().hour,agora=()=>{const p=pt();return`${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`};
export const mais=n=>{const[a,m,d]=dia().split('-').map(Number),x=new Date(Date.UTC(a,m-1,d+n));if(x.getUTCDay()==0)x.setUTCDate(x.getUTCDate()+1);return x.toISOString().slice(0,10)};
export const saud=()=>{const h=hora();return h>=5&&h<12?'Bom dia':h>=12&&h<18?'Boa tarde':'Boa noite'};
export const T={
m1A:'{saudacao}, pessoal da {nome}! Tudo bem?\n\n{detalhe}\n\nAqui é do Amity Luna Studio, a gente cria sites. Queria montar uma prévia para vocês, sem custo: {oferta}.\n\nPosso mandar para vocês verem?',
m1B:'{saudacao}! Tudo bem?\n\n{detalhe}\n\nMe tira uma dúvida: hoje, quem quer fechar um serviço com a {nome} resolve tudo por mensagem?\n\nPergunto porque crio sites no Amity Luna Studio e pensei numa ideia para vocês: {oferta}. Quer ver uma prévia, sem custo?',
f1:'{saudacao}! Tudo bem?\n\nSei que a rotina aí deve ser corrida, então volto rapidinho. A prévia do site da {nome} é sem custo e sem compromisso.\n\nSe quiser ver, é só me responder "pode mandar".',
f2:'{saudacao}! Tudo bem?\n\nPensei em como ficaria para a {nome}: {oferta}.\n\nPosso te mostrar num vídeo curto?',
f3:'{saudacao}! Não quero incomodar, então essa é minha última mensagem sobre a prévia.\n\nSe um dia quiser ver como ficaria o site da {nome}, é só me chamar aqui. Bom trabalho para vocês!',
q:'Que bom! Para a prévia ficar com a cara de vocês, me diz duas coisas:\n\nQual serviço vocês mais querem vender agora?\n\nE posso continuar com você pelo WhatsApp? Se puder, me passa o número.',
pv:'{saudacao}! Tudo bem?\n\nA prévia do site da {nome} ficou pronta. Gravei um vídeo curto para você ver funcionando.\n\nPosso te mandar o link para testar no seu celular?',
e1:'{saudacao}! Tudo bem?\n\nConseguiu ver a prévia da {nome}? Queria sua opinião sincera: o que você mudaria primeiro?',
p1:'{saudacao}! Tudo bem?\n\nFicou alguma dúvida sobre a proposta? Se preferir, te explico por áudio.'};
export const PN={m1:'Primeiro contato',f1:'1º follow-up',f2:'2º follow-up',f3:'Despedida',q:'Perguntas para a prévia',pv:'Entrega da prévia',e1:'Pedir opinião',p1:'Follow-up da proposta'};
export const passo=l=>({novo:'m1',respondeu:'q',previa:'pv',enviada:'e1',proposta:'p1'})[l.etapa]||(l.etapa=='contato'?['f1','f1','f2','f3'][l.toques||1]||'':'');
export const bruto=l=>{const p=passo(l);if(!p)return'';if(l.msg&&l.msgPasso==p)return l.msg;return p=='m1'?T['m1'+(l.v=='B'?'B':'A')]:T[p]};
export const falta=l=>[['{detalhe}','detalhe'],['{oferta}','oferta']].filter(([k,f])=>bruto(l).includes(k)&&!l[f]).map(x=>x[1]);
export const pronto=(l,t=bruto(l))=>t.replaceAll('{saudacao}',saud).replaceAll('{nome}',()=>l.nome||'').replaceAll('{detalhe}',()=>l.detalhe||'[detalhe real do perfil]').replaceAll('{oferta}',()=>(l.oferta||'[o que a prévia mostraria]').replace(/\.\s*$/,''));
export const tarefa=l=>l.etapa=='contato'&&!passo(l)?'Sem resposta: encerrar?':({novo:'Mandar o primeiro contato',respondeu:'Responder e combinar a prévia',previa:'Terminar e entregar a prévia',enviada:'Pedir opinião sobre a prévia',proposta:'Tirar dúvidas da proposta'})[l.etapa]||PN[passo(l)]||'';
export const vivo=l=>l.etapa!='fechado'&&l.etapa!='perdido';
export const doDia=(L,ate=dia())=>L.filter(l=>l.prox&&l.prox<=ate&&vivo(l)).sort((a,b)=>(a.prox<ate?'':a.hora||'99').localeCompare(b.prox<ate?'':b.hora||'99')||OR.indexOf(b.etapa)-OR.indexOf(a.etapa)||a.prox.localeCompare(b.prox));
export const enviadosHoje=L=>L.filter(l=>l.envio1?.d==dia()).length;
export const novoLead=(L,c={})=>{const N=L.filter(l=>!l.antigo),a=N.filter(l=>l.v!='B').length;return{nome:'Novo negócio',nicho:'',bairro:'',insta:'',whats:'',waOk:false,decisor:'',detalhe:'',oferta:'',fonte:'',notas:'',etapa:'novo',temp:'frio',prox:'',hora:'',toques:0,v:a>N.length-a?'B':'A',marcos:{},envio1:{},hist:[{d:agora(),t:'Cadastrado'}],criado:Date.now(),...c}};
export const limpaInsta=v=>String(v||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//,'').replace(/^@/,'').split(/[/?]/)[0];
export const limpaWhats=v=>{v=String(v||'').replace(/\D/g,'');return v.length==10||v.length==11?'55'+v:v};
export const okInsta=v=>/^[\w.]{1,40}$/.test(v||''),okWhats=v=>/^\d{10,15}$/.test(v||'');
// Cada transição devolve [campos que mudam, frase do histórico]
export function mover(l,e,x={}){const m={...(l.marcos||{})},i=OR.indexOf(e);if(i<0)throw Error('Etapa inválida');
 if(e=='perdido')m.perdido=dia();else{for(const k of OR.slice(i+1))delete m[k];if(e!='novo'){m[e]=m[e]||dia();if(i>=2&&!m.respondeu)m.respondeu=dia();if(!m.contato)m.contato=dia()}}
 return[{etapa:e,hora:'',marcos:m,temp:{novo:'frio',contato:'frio',respondeu:'morno',previa:'morno',enviada:'morno',proposta:'quente',fechado:'quente',perdido:l.temp||'frio'}[e],prox:['fechado','perdido','novo'].includes(e)?'':e=='contato'||e=='proposta'?mais(3):e=='enviada'?mais(2):dia(),...(e=='contato'&&!l.toques?{toques:1}:{}),...(e=='novo'?{toques:0,envio1:{}}:{}),...x},'Foi para '+EN[e]]}
export function enviei(l){const p=passo(l);if(!p)throw Error('Não há mensagem pendente');const t='Enviado: '+PN[p],m={...(l.marcos||{})};
 if(p=='m1')return[{etapa:'contato',temp:'frio',toques:1,hora:'',prox:mais(3),marcos:{...m,contato:dia()},envio1:{d:dia(),h:hora()}},t];
 if(l.etapa=='contato')return[{toques:(l.toques||0)+1,hora:'',prox:mais({f1:4,f2:7,f3:3}[p])},t];
 if(p=='pv')return[{etapa:'enviada',hora:'',prox:mais(2),marcos:{...m,enviada:dia()}},t];
 return[{hora:'',prox:mais(p=='q'?2:3)},t]}
export const respondeu=l=>l.etapa=='contato'?mover(l,'respondeu'):[{prox:dia(),hora:''},'A pessoa respondeu'];
export function numeros(L){const C=L.filter(l=>l.marcos?.contato&&!l.antigo),q=k=>C.filter(l=>l.marcos[k]).length;return{contatados:C.length,responderam:q('respondeu'),receberamPrevia:q('enviada'),emFechamento:q('proposta'),fecharam:q('fechado')}}
// Reconhece quem já está no CRM: mesmo @, mesmo telefone (8 últimos dígitos), mesmo nome ou nome parecido.
const GEN=new Set('de da do das dos the and salao otica petshop pet shop store clinica barbearia barber barbers barbershop lava jato lavajato estetica automotiva beleza beauty hair studio estudio pizzaria churrascaria hamburgueria floricultura flores papelaria confeitaria cafeteria restaurante academia moveis projetados planejados fortaleza oficial loja auto car detailing detail'.split(' '));
export const raiz=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const chave=s=>raiz(s).split(' ').filter(p=>p.length>1&&!GEN.has(p));
export function repetido(L,c,id){const i=limpaInsta(c.insta).toLowerCase(),w=limpaWhats(c.whats).slice(-8),n=raiz(c.nome),k=chave(c.nome),O=L.filter(l=>l.id!=id);
 const a=O.find(l=>(i&&(l.insta||'').toLowerCase()==i)||(w.length==8&&String(l.whats||'').slice(-8)==w)||(n&&n!='novo negocio'&&raiz(l.nome)==n));if(a)return{l:a,certo:true};
 const b=k.some(p=>p.length>3)&&n!='novo negocio'&&O.find(l=>{const q=chave(l.nome),[x,y]=k.length<q.length?[k,q]:[q,k];return x.some(p=>p.length>3)&&x.every(p=>y.includes(p))});return b?{l:b,certo:false}:null}
