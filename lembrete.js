// Lembrete da conversa marcada. O endereço traz só o dia, a hora e o número do Studio.
const $=i=>document.getElementById(i),m=/^#(\d{4})(\d\d)(\d\d)([01]\d|2[0-3])([0-5]\d)-(\d{10,15})$/.exec(location.hash);
const d=m&&new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00-03:00`);
if(d&&!isNaN(d)){
 const conversa=`https://wa.me/${m[6]}?text=${encodeURIComponent('Oi! Podemos conversar agora?')}`,fim=new Date(+d+12e5),z=x=>x.toISOString().replace(/[-:]|\.\d+/g,''),nome='Conversa com o Amity Luna Studio',texto='Para começar, abra a conversa: '+conversa;
 const dia=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Fortaleza',weekday:'long',day:'numeric',month:'long'}).format(d);
 $('q').textContent=dia[0].toUpperCase()+dia.slice(1)+', às '+ +m[4]+'h'+(m[5]=='00'?'':m[5]);
 $('c').href=conversa;$('c').hidden=false;
 if(+d<Date.now())$('t').textContent='Esse horário já passou, mas é só chamar.';
 else{$('t').textContent='Salve e o seu celular te lembra. A conversa é pelo WhatsApp.';
  const google='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:nome,dates:z(d)+'/'+z(fim),details:texto}),
   ics='data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Amity Luna Studio//PT','BEGIN:VEVENT','UID:'+z(d)+'@amity-luna-studio','DTSTAMP:'+z(new Date()),'DTSTART:'+z(d),'DTEND:'+z(fim),'SUMMARY:'+nome,'DESCRIPTION:'+texto,'URL:'+conversa,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+nome,'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')),
   iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
  $('s').href=iphone?ics:google;$('s').hidden=false;if(iphone){$('g').href=google;$('g').hidden=false}}
}
