// Miolo compartilhado pelo aplicativo e pela porta da Luz: etapas, mensagens, datas e transições.
export const ET=[['novo','Para contatar'],['contato','Primeiro contato'],['respondeu','Respondeu'],['previa','Fazendo a prévia'],['enviada','Prévia enviada'],['proposta','Em fechamento'],['fechado','Fechado'],['perdido','Desistiu']],EN=Object.fromEntries(ET),OR=ET.map(e=>e[0]);
export const TN={frio:'Frio',morno:'Morno',quente:'Quente'},META=10;
const F=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const pt=()=>Object.fromEntries(F.formatToParts(new Date()).map(p=>[p.type,p.value]));
export const dia=()=>{const p=pt();return`${p.year}-${p.month}-${p.day}`},hora=()=>+pt().hour,agora=()=>{const p=pt();return`${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`};
export const mais=n=>{const[a,m,d]=dia().split('-').map(Number),x=new Date(Date.UTC(a,m-1,d+n));if(x.getUTCDay()==0)x.setUTCDate(x.getUTCDate()+1);return x.toISOString().slice(0,10)};
// Horários espalhados: n conversas, tantas por dia, entre a primeira e a última hora, com intervalos desiguais.
export function espalha(n,{d,de='09:00',ate='17:30',por=10},sorte=Math.random){const m=h=>{const[a,b]=h.split(':').map(Number);return a*60+b},a=m(de),z=Math.max(a,m(ate)),x=new Date(d+'T12:00Z'),R=[];
 for(let i=0;i<n;){while(x.getUTCDay()==0)x.setUTCDate(x.getUTCDate()+1);const q=Math.min(por,n-i),p=q>1?(z-a)/(q-1):0;for(let k=0;k<q;k++,i++){const v=Math.round(Math.min(z,Math.max(a,a+k*p+(k&&k<q-1?(sorte()-.5)*p*.6:0))));R.push([x.toISOString().slice(0,10),String(v/60|0).padStart(2,'0')+':'+String(v%60).padStart(2,'0')])}x.setUTCDate(x.getUTCDate()+1)}return R}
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
p1:'{saudacao}! Tudo bem?\n\nFicou alguma dúvida sobre a proposta? Se preferir, te explico por áudio.',
rv:'{saudacao}! Tudo bem?\n\nA gente conversou um tempo atrás sobre o site da {nome}, e não era o melhor momento. Como está agora?\n\nSe quiser, atualizo a ideia e te mostro, sem custo.'};
// Modelos editados no aplicativo valem por cima dos originais.
const T0={...T};export const ORIG=T0,aplica=(o={})=>{for(const k in T0)T[k]=o[k]||T0[k]};
export const PN={m1:'Primeiro contato',f1:'1º follow-up',f2:'2º follow-up',f3:'Despedida',q:'Perguntas para a prévia',pv:'Entrega da prévia',e1:'Pedir opinião',p1:'Follow-up da proposta',rv:'Retomar a conversa'};
export const passo=l=>({novo:'m1',respondeu:'q',previa:'pv',enviada:'e1',proposta:'p1'})[l.etapa]||(l.etapa=='contato'?['f1','f1','f2','f3'][l.toques||1]||'':l.etapa=='perdido'&&naFila(l)?'rv':'');
export const bruto=l=>{const p=passo(l);if(!p)return'';if(l.msg&&l.msgPasso==p)return l.msg;return p=='m1'?T['m1'+(l.v=='B'?'B':'A')]:T[p]};
export const falta=l=>[['{detalhe}','detalhe'],['{oferta}','oferta']].filter(([k,f])=>bruto(l).includes(k)&&!l[f]).map(x=>x[1]);
export const pronto=(l,t=bruto(l))=>t.replaceAll('{saudacao}',saud).replaceAll('{nome}',()=>l.nome||'').replaceAll('{detalhe}',()=>l.detalhe||'[detalhe real do perfil]').replaceAll('{oferta}',()=>(l.oferta||'[o que a prévia mostraria]').replace(/\.\s*$/,''));
export const tarefa=l=>bloq(l)?'Não contatar':l.acao?l.acao:l.etapa=='contato'&&!passo(l)?'Sem resposta: encerrar?':({novo:'Mandar o primeiro contato',respondeu:'Responder e combinar a prévia',previa:'Terminar e entregar a prévia',enviada:'Pedir opinião sobre a prévia',proposta:'Tirar dúvidas da proposta',fechado:'Cuidar da entrega',perdido:'Retomar a conversa'})[l.etapa]||PN[passo(l)]||'';
export const vivo=l=>l.etapa!='fechado'&&l.etapa!='perdido';
export const PARAR='Pediu para parar',bloq=l=>l.etapa=='perdido'&&l.motivo==PARAR,naFila=l=>!!l.prox&&!bloq(l);
export const doDia=(L,ate=dia())=>L.filter(l=>l.prox&&l.prox<=ate&&naFila(l)).sort((a,b)=>(a.prox<ate?'':a.hora||'99').localeCompare(b.prox<ate?'':b.hora||'99')||OR.indexOf(b.etapa)-OR.indexOf(a.etapa)||(b.nota||0)-(a.nota||0)||a.prox.localeCompare(b.prox));
export const enviadosHoje=L=>L.filter(l=>l.envio1?.d==dia()).length;
export const novoLead=(L,c={})=>{const N=L.filter(l=>!l.antigo),a=N.filter(l=>l.v!='B').length;return{nome:'Novo negócio',nicho:'',bairro:'',insta:'',whats:'',waOk:false,decisor:'',detalhe:'',oferta:'',fonte:'',notas:'',etapa:'novo',temp:'frio',prox:'',hora:'',toques:0,v:a>N.length-a?'B':'A',marcos:{},envio1:{},hist:[{d:agora(),t:'Cadastrado'}],criado:Date.now(),...c}};
export const limpaInsta=v=>String(v||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//,'').replace(/^@/,'').split(/[/?]/)[0];
export const limpaWhats=v=>{v=String(v||'').replace(/\D/g,'');return v.length==10||v.length==11?'55'+v:v};
export const okInsta=v=>/^[\w.]{1,40}$/.test(v||''),okWhats=v=>/^\d{10,15}$/.test(v||'');
// Cada transição devolve [campos que mudam, frase do histórico]
export function mover(l,e,x={}){const m={...(l.marcos||{})},i=OR.indexOf(e);if(i<0)throw Error('Etapa inválida');
 if(e=='perdido')m.perdido=dia();else{for(const k of OR.slice(i+1))delete m[k];if(e!='novo'){m[e]=m[e]||dia();if(i>=2&&!m.respondeu)m.respondeu=dia();if(!m.contato)m.contato=dia()}}
 return[{etapa:e,hora:'',acao:'',marcos:m,temp:{novo:'frio',contato:'frio',respondeu:'morno',previa:'morno',enviada:'morno',proposta:'quente',fechado:'quente',perdido:l.temp||'frio'}[e],prox:['perdido','novo'].includes(e)?'':e=='contato'||e=='proposta'?mais(3):e=='enviada'?mais(2):dia(),...(e=='contato'&&!l.toques?{toques:1}:{}),...(e=='novo'?{toques:0,envio1:{}}:{}),...x},'Foi para '+EN[e]]}
// Devolve também o tipo e o canal, para o ritmo do dia e os resultados.
export function enviei(l,c){const p=passo(l);if(!p)throw Error('Não há mensagem pendente');const t='Enviado: '+PN[p]+(c?' ('+CN[c]+')':''),m={...(l.marcos||{})},x={k:p=='m1'?'novo':'envio',...(c?{c}:{})},z={hora:'',acao:''};
 if(p=='m1')return[{...z,etapa:'contato',temp:'frio',toques:1,prox:mais(3),marcos:{...m,contato:dia()},envio1:{d:dia(),h:hora(),...(c?{c}:{})}},t,x];
 if(p=='rv'){delete m.perdido;return[{...z,etapa:'contato',temp:'frio',toques:3,motivo:'',prox:mais(7),marcos:m},t,x]}
 if(l.etapa=='contato')return[{...z,toques:(l.toques||0)+1,prox:mais({f1:4,f2:7,f3:3}[p])},t,x];
 if(p=='pv')return[{...z,etapa:'enviada',prox:mais(2),marcos:{...m,enviada:dia()}},t,x];
 return[{...z,prox:mais(p=='q'?2:3)},t,x]}
export const CN={wa:'WhatsApp',ig:'Instagram',tel:'Telefone'};
export const LIG={nao:'não atendeu',sim:'atendeu e topou conversar',whats:'pediu mensagem no WhatsApp',recusou:'não quis'};
export function ligou(l,r){if(!LIG[r])throw Error('Resultado inválido');const t='Ligação: '+LIG[r],x={k:'ligacao',c:'tel'};
 if(r=='nao')return[{prox:mais(1),hora:''},t,x];if(r=='recusou')return[mover(l,'perdido',{motivo:'Não quis'})[0],t,x];
 const p=OR.indexOf(l.etapa)<2||l.etapa=='perdido'?mover(l,'respondeu')[0]:{prox:dia(),hora:''};return[r=='whats'?{...p,waOk:true,acao:'Mandar a mensagem no WhatsApp'}:p,t,x]}
export const concluir=l=>[{acao:'',hora:'',prox:vivo(l)?mais(3):''},'Feito: '+tarefa(l),{k:'feito'}];
export const respondeu=l=>l.etapa=='contato'?mover(l,'respondeu'):[{prox:dia(),hora:''},'A pessoa respondeu'];
export function numeros(L){const C=L.filter(l=>l.marcos?.contato&&!l.antigo),q=k=>C.filter(l=>l.marcos[k]).length;return{contatados:C.length,responderam:q('respondeu'),receberamPrevia:q('enviada'),emFechamento:q('proposta'),fecharam:q('fechado')}}
// Reconhece quem já está no CRM: mesmo @, mesmo telefone (8 últimos dígitos), mesmo nome ou nome parecido.
const GEN=new Set('de da do das dos the and salao otica petshop pet shop store clinica barbearia barber barbers barbershop lava jato lavajato estetica automotiva beleza beauty hair studio estudio pizzaria churrascaria hamburgueria floricultura flores papelaria confeitaria cafeteria restaurante academia moveis projetados planejados fortaleza oficial loja auto car detailing detail'.split(' '));
export const raiz=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const chave=s=>raiz(s).split(' ').filter(p=>p.length>1&&!GEN.has(p));
export function repetido(L,c,id){const i=limpaInsta(c.insta).toLowerCase(),w=limpaWhats(c.whats).slice(-8),n=raiz(c.nome),k=chave(c.nome),O=L.filter(l=>l.id!=id);
 const a=O.find(l=>(i&&(l.insta||'').toLowerCase()==i)||(w.length==8&&String(l.whats||'').slice(-8)==w)||(n&&n!='novo negocio'&&raiz(l.nome)==n));if(a)return{l:a,certo:true};
 const b=k.some(p=>p.length>3)&&n!='novo negocio'&&O.find(l=>{const q=chave(l.nome),[x,y]=k.length<q.length?[k,q]:[q,k];return x.some(p=>p.length>3)&&x.every(p=>y.includes(p))});return b?{l:b,certo:false}:null}

// Tipo de um registro do histórico. Registros antigos não têm k, então olho o texto.
export const tipo=h=>h.k||(t=>t.startsWith('Enviado: Primeiro contato')?'novo':t.startsWith('Enviado: ')?'envio':t.startsWith('Ligação')?'ligacao':t.startsWith('Feito')?'feito':t=='A pessoa respondeu'||t=='Foi para Respondeu'?'resposta':'')(String(h.t||'').replace(/^Luz: /,''));
export const FEZ=new Set(['novo','envio','ligacao','feito']);
export const RIT={wa:['Novos no WhatsApp',10],fu:['Follow-ups',9],tel:['Ligações',5],ig:['Mensagens frias no Instagram',3]};
export function ritmo(L,d=dia()){const o={wa:0,fu:0,tel:0,ig:0};for(const l of L)for(const h of l.hist||[])if(h.d?.startsWith(d)){const k=tipo(h);if(k=='novo')o[(h.c||(l.waOk?'wa':'ig'))=='ig'?'ig':'wa']++;else if(k=='envio')o.fu++;else if(k=='ligacao')o.tel++}return o}
// Parado: passou do tempo da etapa sem nenhum movimento e sem data marcada para frente.
export const PZ={contato:15,respondeu:3,previa:5,enviada:5,proposta:5};
const dd=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
export const semMover=l=>{const u=(l.hist||[]).reduce((m,h)=>(h.d||'')>m?h.d:m,'').slice(0,10);return u?dd(u,dia()):0};
export const parado=l=>!!PZ[l.etapa]&&!(l.prox>=dia())&&semMover(l)>=PZ[l.etapa],semData=l=>vivo(l)&&l.etapa!='novo'&&!l.prox;
// Chance: estimativa de partida por etapa. Um número escrito na ficha vale mais.
export const CH={novo:5,contato:5,respondeu:20,previa:30,enviada:40,proposta:60,fechado:100,perdido:0};
export const chance=l=>!vivo(l)||l.chance===undefined||l.chance===''?CH[l.etapa]:Math.min(100,Math.max(0,+l.chance||0));
export function dinheiro(L){const F=L.filter(l=>l.etapa=='fechado'),A=L.filter(l=>vivo(l)&&+l.valor),s=(X,f)=>X.reduce((t,l)=>t+(+f(l)||0),0);return{fechado:s(F,l=>l.valor),recebido:s(F,l=>l.recebido),mensal:s(F,l=>l.mensal),aberto:s(A,l=>l.valor),previsto:Math.round(s(A,l=>l.valor*chance(l)/100))}}
export const diasNoMes=(a,m)=>new Date(Date.UTC(a,m,0)).getUTCDate();
// Mensalidades e domínios que pedem atenção nos próximos dias.
export function cobrancas(L){const h=dia(),[a,m]=h.split('-').map(Number),o=[];for(const l of L)if(l.etapa=='fechado'){if(+l.mensal&&+l.vence){for(const k of[0,1]){const y=m+k>12?a+1:a,n=(m+k-1)%12+1,mes=y+'-'+String(n).padStart(2,'0'),v=mes+'-'+String(Math.min(l.vence,diasNoMes(y,n))).padStart(2,'0');if((l.pago||'')<mes&&dd(h,v)<=3&&(!l.desde||v>=l.desde)){o.push({l,t:'mensal',mes,v});break}}}if(l.dominio&&dd(h,l.dominio)<=30)o.push({l,t:'dominio',v:l.dominio})}return o.sort((x,y)=>x.v.localeCompare(y.v))}
export const ENT=[['material','Recebi logo, fotos e textos'],['montado','Site montado'],['aprovado','Cliente aprovou'],['noar','Site no ar, no domínio do cliente'],['pago','Pagamento combinado recebido'],['depo','Pedi um depoimento'],['indica','Pedi uma indicação']];
export const reais=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:Number.isInteger(+v)?0:2});
export const proposta=l=>[`Proposta do site da ${l.nome}`,l.inclui&&'O que está incluído:\n'+l.inclui,[+l.valor&&'Valor do site: '+reais(l.valor),+l.mensal&&'Plano mensal: '+reais(l.mensal)+' por mês',l.prazo&&'Prazo: '+l.prazo].filter(Boolean).join('\n'),'Se tiver qualquer dúvida, me chama. Posso seguir com vocês?'].filter(Boolean).join('\n\n');
export const RS=[['preco','Quanto custa?','Depende do que vocês precisam, por isso prefiro mostrar a prévia primeiro. Ela é sem custo. Depois te passo o valor certinho, antes de você decidir. Pode ser?'],
['funciona','Como funciona?','É simples: eu monto uma prévia do site da {nome}, você vê funcionando e me diz o que mudaria. Se gostar, a gente combina valor e prazo. Se não gostar, fica por isso mesmo.'],
['temsite','Já tenho site','Que bom! Posso dar uma olhada e te dizer, com sinceridade, o que eu melhoraria? Se estiver tudo certo, te falo também.'],
['insta','O Instagram já resolve','O Instagram é ótimo para mostrar o trabalho. O site ajuda na hora de decidir: a pessoa vê os serviços, tira as dúvidas e já chega no WhatsApp sabendo o que quer. Quer ver como ficaria o de vocês?'],
['tempo','Estou sem tempo','Tranquilo! Não precisa preparar nada: eu monto a prévia e te mando um vídeo curto. Qual dia fica melhor para eu te chamar?'],
['pensar','Vou pensar','Claro! Só para eu entender: ficou alguma dúvida sobre o valor, o prazo ou o site em si?'],
['caro','Achei caro','Entendo. Quer que eu veja uma versão mais enxuta para começar? Me diz o que não pode faltar para vocês.'],
['quem','Quem é você?','Aqui é do Amity Luna Studio, a gente cria sites para negócios. Vi o trabalho de vocês e tive uma ideia. Posso te mostrar uma prévia, sem custo?'],
['parar','Não quero receber','Sem problema, não mando mais mensagens. Agradeço o retorno e bom trabalho para vocês!'],
['depo','Pedir depoimento','{saudacao}! Tudo bem? Agora que o site está no ar, você me conta em uma ou duas frases como foi trabalhar com a gente? Se puder, uso como depoimento, com o nome da {nome}.'],
['indica','Pedir indicação','{saudacao}! Tudo bem? Você conhece mais alguém que precise de um site? Se lembrar de um nome, me apresenta por aqui.']];
// Planilha: separador ponto e vírgula, com proteção contra fórmula escondida em texto.
export const csv=R=>'\ufeff'+R.map(r=>r.map(c=>{c=String(c??'');if(/^[=+\-@\t\r]/.test(c))c="'"+c;return/[";\n\r]/.test(c)?'"'+c.replaceAll('"','""')+'"':c}).join(';')).join('\r\n');
export function leCsv(s){s=String(s).replace(/^\ufeff/,'').trim();const l1=s.split(/\r?\n/)[0]||'',S=['\t',';',','].reduce((m,c)=>l1.split(c).length>l1.split(m).length?c:m,';'),R=[[]];let c='',q=false;for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x=='"'){if(s[i+1]=='"'){c+=x;i++}else q=false}else c+=x}else if(x=='"'&&!c)q=true;else if(x==S){R.at(-1).push(c);c=''}else if(x=='\n'){R.at(-1).push(c.replace(/\r$/,''));c='';R.push([])}else c+=x}R.at(-1).push(c);return R}
const COL={nome:['nome','negocio','empresa','nome do negocio'],nicho:['nicho','categoria','segmento'],bairro:['bairro','cidade','bairro ou cidade','endereco'],insta:['instagram','insta','perfil'],whats:['whatsapp','whats','telefone','celular','numero'],decisor:['decisor','contato','responsavel','com quem falo'],detalhe:['detalhe','detalhe real do perfil'],oferta:['oferta','previa','o que a previa mostraria'],fonte:['fonte','link','origem'],nota:['nota'],notas:['notas','anotacoes','observacoes'],tags:['etiquetas','tags']};
export function importa(s,L){const R=leCsv(s),H=(R.shift()||[]).map(h=>Object.keys(COL).find(k=>COL[k].includes(raiz(h)))),novos=[],pulados=[];if(!H.includes('nome'))throw Error('A primeira linha precisa ter os títulos das colunas, com uma coluna "Nome".');
 for(const r of R){const o={};H.forEach((k,i)=>{const v=(r[i]||'').trim();if(k&&v)o[k]??=v});if(!o.nome)continue;o.insta=limpaInsta(o.insta);o.whats=limpaWhats(o.whats);if(o.nota)o.nota=Math.min(10,Math.max(0,parseInt(o.nota)||0));if(!/^https:\/\//.test(o.fonte||''))delete o.fonte;const j=repetido([...L,...novos],o,'');if(j)pulados.push([o.nome,j.l.nome]);else novos.push({...novoLead([...L,...novos],o),hist:[{d:agora(),t:'Cadastrado por planilha'}]})}return{novos,pulados}}
