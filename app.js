// Pedido de transporte do Paulo César. O pedido só segue pelo WhatsApp do cliente; para medir os km, só os endereços são consultados no mapa (distancia.js).
{
const ZAP='5531992522144', CHAVE='paulo_pedidos';
const $=i=>document.getElementById(i), e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const vazio=()=>({carga:'',oque:'',saida:{},destino:{},volta:'Só ida',dia:'',hora:'',per:'',agora:false,nome:'',fone:'',obs:'',paradas:[],km:[]});
let PI=0; // parada que está na tela
const L=p=>p==='parada'?S.paradas[PI]:S[p];
let S=vazio(), erro='';
const PASSOS=['carga','saida','destino','quando','nome','revisar'];
const CARGAS=[['Documento','documento'],['Pacote ou caixa','caixa'],['Compras','compras'],['Peça ou ferramenta','peca'],['Presente','presente'],['Outra coisa','outro']];
const ler=()=>{try{const a=JSON.parse(localStorage.getItem(CHAVE));return Array.isArray(a)?a:[]}catch{return[]}};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hoje=()=>iso(new Date()), data=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d)};
const SEM=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const diaTxt=s=>{const d=data(s);return SEM[d.getDay()]+', '+d.toLocaleDateString('pt-BR')};
const quando=()=>S.agora?'Hoje, o quanto antes':diaTxt(S.dia)+', '+Viagem.quando(S);
const lugar=l=>[l.rua,l.bairro].filter(Boolean).join(', ')||(l.gps?'Localização marcada no mapa':'');
const rota=()=>Viagem.rota(S);
const um=s=>String(s||'').replace(/\s+/g,' ').trim();
// Endereço do painel do Paulo. Dentro do Claude não há endereço público, então o link não entra.
const PAINEL=/claude|localhost\.frame/.test(location.hostname)?'':new URL('painel/',location.href.split('#')[0]).href;
const viagem=()=>Viagem.limpa({...S,id:S.id||(S.id=Viagem.novoId()),dia:S.agora?hoje():S.dia,hora:S.agora?'':S.hora,per:S.agora||S.hora?'':S.per,km:kmVale()?S.km:[]});
// Os km só valem para os endereços com que foram calculados.
const kmVale=()=>S.km.length>0&&S.kmk===Distancia.chave(S);
const distTxt=()=>{if(!kmVale())return'';const t=S.km,n=i=>i>S.paradas.length+1?'volta':i===0?'saída':i<=S.paradas.length?'parada '+i:'destino';return `*Distância:* ${Viagem.fkm(Viagem.total(S))}`+(t.length>1?'\n'+t.map((k,i)=>`- ${n(i)} até ${i+1>S.paradas.length+1?'a saída (volta)':n(i+1)}: ${Viagem.fkm(k)}`).join('\n'):'')};
function texto(){
  const l=(t,p)=>[`*${t}:* ${um(lugar(p))}`,p.ref?'Referência: '+um(p.ref):'',p.quem?'Falar com: '+um(p.quem):''].filter(Boolean).join('\n');
  return ['*NOVO PEDIDO DE TRANSPORTE*',`*Cliente:* ${um(S.nome)}\n*WhatsApp:* ${Viagem.fone(S.fone)}`,`*O que levar:* ${S.carga}${S.oque?' ('+um(S.oque)+')':''}`,l('SAI DE',S.saida),...S.paradas.map((p,i)=>l('PARADA '+(i+1),p)),l('VAI PARA',S.destino),distTxt(),`*Quando:* ${quando()}`,`*Viagem:* ${S.volta}`,S.obs?`*Observação:* ${um(S.obs)}`:'',PAINEL?'*Paulo, toque para salvar:*\n'+PAINEL+'#'+Viagem.curto(viagem()):'',S.saida.gps?'*Local exato de saída:*\nhttps://maps.google.com/?q='+S.saida.gps:''].filter(Boolean).join('\n\n');
}
const zap=t=>'https://wa.me/'+ZAP+'?text='+encodeURIComponent(t);
$('direto').href=zap('Olá, Paulo! Quero falar sobre um transporte.');

const falta={
 carga:()=>S.carga?'':'Toque em uma das imagens para continuar.',
 saida:()=>end(S.saida), destino:()=>end(S.destino), parada:()=>end(S.paradas[PI]),
 quando(){if(S.agora)return'';if(!S.dia)return'Escolha o dia.';if(S.dia<hoje())return'Esse dia já passou. Escolha outro.';if(!S.hora&&!S.per)return pers?'Escolha a hora.':'Escolha o horário.';if(!S.hora)return perPassou(S.per)?'Esse horário já passou. Escolha outro.':'';
  const n=new Date();if(S.dia===hoje()&&S.hora<String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'))return'Essa hora já passou. Escolha outra.';return''},
 nome:()=>!um(S.nome)?'Escreva seu nome para o Paulo saber quem pediu.':/^\d{10,11}$/.test(S.fone)?'':'Escreva seu WhatsApp com o DDD.', revisar:()=>''};
function end(l){if(l.gps)return'';if(!um(l.rua))return'Escreva a rua e o número.';if(!um(l.bairro))return'Escreva o bairro e a cidade.';return''}

// O Paulo aparece em cada etapa, com uma pose para cada momento.
const guia=(pose,tit,sub='')=>`<div class="guia"><img id="pp" src="img/paulo/b-${pose}.webp" data-pose="${pose}" alt=""><div class="fala"><h2 tabindex="-1">${tit}</h2>${sub?`<p class="sub">${sub}</p>`:''}</div></div>`;
const rosto=susto=>{const g=$('pp');if(g){const n=`img/paulo/b-${susto?'susto':g.dataset.pose}.webp`;if(!g.src.endsWith(n))g.src=n;g.classList.toggle('pula',!!susto)}};
addEventListener('load',()=>setTimeout(()=>['capacete','saindo','aponta','espera','oi','prancheta','susto'].forEach(p=>{new Image().src=`img/paulo/b-${p}.webp`}),1500));
const campo=(id,rot,val,ex,extra='')=>`<label for="${id}">${rot}</label><input id="${id}" value="${e(val)}" placeholder="${e(ex)}" ${extra}>`;
const local=(k,tit,pose,sub)=>{const l=L(k);return `${guia(pose,tit,sub)}
${k==='saida'?`<button class="gps" id="gps" ${l.gps?'data-ok':''}><img src="img/${l.gps?'ok':'mapa'}.webp" alt=""><span>${l.gps?'Localização marcada. Toque para tirar':'Usar minha localização'}</span></button><p class="av" id="avgps" role="status">${l.gps?'Se puder, escreva também o endereço, para ajudar o Paulo.':'Ou escreva o endereço:'}</p>`:''}
${campo('rua','Rua e número',l.rua,'Ex.: Rua das Flores, 120','autocomplete="off" maxlength="120"')}${campo('bairro','Bairro e cidade',l.bairro,'Ex.: Centro, Ibirité','autocomplete="off" maxlength="100"')}
<details ${l.ref||l.quem?'open':''}><summary>Colocar ponto de referência ou contato</summary>${campo('ref','Ponto de referência',l.ref,'Ex.: ao lado da padaria','maxlength="120"')}${campo('quem','Com quem falar nesse lugar',l.quem,'Nome e telefone','maxlength="80"')}</details>`};
const NOTA='<p class="nt">Para calcular os km, só o endereço é consultado em um mapa público. Seu nome e telefone não vão junto.</p>';
// Calendário e relógio próprios: a janela do celular corta o botão de confirmar em alguns aparelhos.
let mesCal='',maisH=false,pers=false;
const d2=n=>String(n).padStart(2,'0');
const passou=(h,m)=>{const n=new Date();return S.dia===hoje()&&h*60+m<n.getHours()*60+n.getMinutes()};
const QUARTOS=[0,15,30,45];
const perPassou=p=>{const n=new Date();return S.dia===hoje()&&n.getHours()*60+n.getMinutes()>=(p==='N'?1320:Viagem.PERIODOS[p][3])};
const horario=()=>`<label id="lp">Qual horário?</label><div class="per" role="group" aria-labelledby="lp">${[['M','manha','6h às 12h'],['T','tarde','12h às 18h'],['N','noite','depois das 18h'],['D','dia','o Paulo escolhe']].map(([p,i,s])=>`<button data-per="${p}" aria-pressed="${!pers&&!S.hora&&S.per===p}" ${perPassou(p)?'disabled':''}><img src="img/${i}.webp" alt=""><span>${Viagem.PERIODOS[p][0]}<small>${s}</small></span></button>`).join('')}<button id="pers" class="tt" aria-pressed="${pers||!!S.hora}"><img src="img/hora.webp" alt=""><span>Escolher a hora certa</span></button></div>${pers||S.hora?relogio():''}`;
function calendario(){const h=hoje(),m=mesCal||(S.dia||h).slice(0,7),[a,b]=m.split('-').map(Number),n=new Date(a,b,0).getDate(),vz=new Date(a,b-1,1).getDay(),mv=k=>iso(new Date(a,b-1+k,1)).slice(0,7),lim=iso(new Date(new Date().getFullYear()+1,new Date().getMonth(),1)).slice(0,7);
  return `<div class="cal"><div class="mes"><button data-mes="${mv(-1)}" aria-label="Mês anterior" ${m<=h.slice(0,7)?'disabled':''}>‹</button><b>${new Date(a,b-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</b><button data-mes="${mv(1)}" aria-label="Próximo mês" ${m>=lim?'disabled':''}>›</button></div><div class="sem">${['D','S','T','Q','Q','S','S'].map(x=>`<span aria-hidden="true">${x}</span>`).join('')}${'<span></span>'.repeat(vz)}${[...Array(n)].map((_,i)=>{const d=m+'-'+d2(i+1);return `<button data-dia="${d}" data-cal aria-label="${diaTxt(d)}" aria-pressed="${S.dia===d}" ${d<h?'disabled':''}>${i+1}</button>`}).join('')}</div></div>`}
function relogio(){const [h,m]=S.hora?S.hora.split(':').map(Number):[-1,-1],hs=[...Array(24).keys()].map(i=>(i+6)%24),ver=maisH||(h>=0&&(h<6||h>21))?hs:hs.slice(0,16);
  return `<label id="lh">Que horas?</label><div class="horas" role="group" aria-labelledby="lh">${ver.map(x=>`<button data-h="${x}" aria-pressed="${x===h}" ${passou(x,45)?'disabled':''}>${x}h</button>`).join('')}</div>${ver.length<24?'<button class="t" id="maish" style="color:var(--azul)">Mais cedo ou mais tarde</button>':''}${h>=0?`<label id="lm">Minutos</label><div class="horas mi" role="group" aria-labelledby="lm">${[...new Set([...QUARTOS,m])].sort((a,b)=>a-b).map(x=>`<button data-m="${x}" aria-pressed="${x===m}" ${passou(h,x)?'disabled':''}>${h}h${d2(x)}</button>`).join('')}</div>`:''}`}
const li=(i,t,v,p)=>`<div><img src="img/${i}.webp" alt=""><div><small>${t}</small><b>${e(v)}</b></div><button class="t" data-ir="${p}" aria-label="Mudar: ${t}">Mudar</button></div>`;
// Caminho na conferência: cada lugar, com os km entre um e outro.
let DK={};
function caminho(){const ps=Viagem.pontos(S),u=ps.length-1,ok=kmVale(),t=ok?S.km:[],ac=ok?S.kma||[]:[],r=DK.k===Distancia.chave(S)?DK:{};
  const km=i=>t[i]?`<div class="kmr"><span>${Viagem.fkm(t[i])}</span></div>`:'';
  const pt=(l,i)=>{const a=ac[i],m=a&&a.nome?`<small>No mapa: ${e(a.nome)}${a.perto?' (aproximado)':''}</small>`:r.erro==='endereco'&&r.falta===i?'<small style="color:#a31515">Não achei este endereço no mapa</small>':'';
    return `<div><img src="img/${i===0?'saida':i===u?'chegada':'mapa'}.webp" alt=""><div><small>${i===0?'Sai de':i===u?'Vai para':'Parada '+i}</small><b>${e(lugar(l))}</b>${m}</div><span class="mv2"><button class="t" ${i===0?'data-ir="saida"':i===u?'data-ir="destino"':`data-par="${i-1}"`} aria-label="Mudar: ${Viagem.nomePonto(S,i)}">Mudar</button>${i>1?`<button class="sobe" data-sobe="${i}" aria-label="Passar antes em ${e(lugar(l))}">↑ Antes</button>`:''}</span></div>`};
  const fim=ok?`<div class="kmt">${S.volta==='Só ida'?'':'Com a volta, '}total de <b>${Viagem.fkm(Viagem.total(S))}</b>${ac.some(a=>a.perto)?'<small>Distância aproximada: um dos lugares foi achado só pelo bairro.</small>':'<small>Distância pelas ruas, calculada no mapa.</small>'}<small>Mapa: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:inherit">© OpenStreetMap</a></small></div>`
    :r.erro?r.erro==='desligado'?'':`<div class="kmt"><small>${r.erro==='endereco'?`Não consegui medir os km. Confira o endereço marcado${ps[r.falta].bairro?'':', com bairro e cidade'}, ou envie assim mesmo.`:'Não consegui medir os km agora. Pode enviar assim mesmo.'}</small>${r.erro==='endereco'?'':'<button class="t" id="km2" style="color:var(--azul)">Tentar de novo</button>'}</div>`
    :'<div class="kmt" role="status"><small>Calculando a distância…</small></div>';
  return ps.map((l,i)=>pt(l,i)+(i<u?km(i):'')).join('')+(S.volta!=='Só ida'&&t[u]?`<div class="kmr"><span>${Viagem.fkm(t[u])} de volta até a saída</span></div>`:'')+fim}
const mapinha=()=>{const m=$('mp');if(m&&DK.linha?.length>1&&DK.k===Distancia.chave(S)&&DK.km)Mapa.mini(m,DK,Viagem.limpa({...viagem(),km:DK.km}))};
async function mede(){const k=Distancia.chave(S);if(DK.k===k&&DK.km)return mapinha();if(DK.k===k&&(DK.erro||DK.indo))return;DK={k,indo:true};const r=await Distancia.calcula(S);if(k!==Distancia.chave(S))return;
  DK={k,...r};if(r.km){S.km=r.km;S.kmk=k;S.kma=r.achados.map(a=>({nome:a.nome,perto:a.perto}))}
  if(atual()==='revisar'){$('cam').innerHTML=caminho();$('env').href=zap(texto());mapinha()}}
const TELA={
 carga:()=>`${guia('capacete','O que vamos levar?','Toque na imagem.')}<div class="op">${CARGAS.map(([n,i])=>`<button data-carga="${n}" aria-pressed="${S.carga===n}"><img src="img/${i}.webp" alt="">${n}</button>`).join('')}</div>${campo('oque','Quer explicar melhor? <small>(opcional)</small>',S.oque,'Ex.: caixa média, uns 5 kg','maxlength="120"')}`,
 saida:()=>local('saida','De onde sai?','saindo','Eu vou até lá buscar.')+NOTA,
 parada:()=>local('parada',`Onde é a parada ${PI+1}?`,'capacete','Eu passo aqui antes do destino final.')+'<button class="t" id="tirap" style="width:100%;margin-top:10px">Tirar esta parada</button>'+NOTA,
 destino:()=>local('destino','Para onde vai?','aponta',S.paradas.length?'Aqui é o último lugar.':'Eu levo até a porta.')+`${S.paradas.length?`<label>Paradas antes do destino</label>${S.paradas.map((p,i)=>`<div class="pal"><span><b>${i+1}.</b> ${e(lugar(p))}</span><button class="t" data-par="${i}" aria-label="Mudar a parada ${i+1}">Mudar</button></div>`).join('')}`:''}${S.paradas.length<5?`<button class="par" id="maisp"><img src="img/mapa.webp" alt=""><span>Adicionar parada<small>${S.paradas.length?'Passar em mais um lugar antes do destino':'Precisa passar em outro lugar antes?'}</small></span></button>`:''}<label id="lv">Precisa trazer algo de volta?</label><div class="op d2" role="group" aria-labelledby="lv">${['Só ida','Ida e volta'].map(v=>`<button data-volta="${v}" aria-pressed="${S.volta===v}">${v}</button>`).join('')}</div>${NOTA}`,
 quando(){const ds=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d});
  return `${guia('espera','Que dia e que horas?','O horário fica combinado quando eu responder.')}
<button class="gps" id="agora" aria-pressed="${S.agora}" ${S.agora?'data-ok':''}><img src="img/${S.agora?'ok':'agora'}.webp" alt=""><span>${S.agora?'Hoje, o quanto antes. Toque para mudar':'Hoje, o quanto antes'}</span></button>
<div ${S.agora?'hidden':''}><label id="ld">Ou escolha o dia</label><div class="dias" role="group" aria-labelledby="ld">${ds.map((d,i)=>`<button data-dia="${iso(d)}" aria-pressed="${S.dia===iso(d)}">${i===0?'Hoje':i===1?'Amanhã':SEM[d.getDay()].slice(0,3)}<b>${d.getDate()}</b></button>`).join('')}<button id="outro" aria-pressed="${!!mesCal||(!!S.dia&&S.dia>iso(ds[6]))}">Outro dia<b aria-hidden="true">+</b></button></div>
${mesCal||(S.dia&&S.dia>iso(ds[6]))?calendario():''}
${S.dia?horario():''}</div>`},
 nome:()=>`${guia('oi','Qual é o seu nome?','Assim eu sei com quem falar.')}${campo('nome','Seu nome',S.nome,'Ex.: Maria Souza','autocomplete="name" maxlength="60"')}${campo('fone','Seu WhatsApp, com DDD',S.fone?Viagem.fone(S.fone):'','Ex.: (31) 9 9999-9999','type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20"')}<label for="obs">Algum recado para o Paulo? <small>(opcional)</small></label><textarea id="obs" maxlength="300" placeholder="Ex.: é frágil, cuidado">${e(S.obs)}</textarea>`,
 revisar(){
  return `${guia('prancheta','Está tudo certo?','Confira e envie.')}<p class="sub">O Paulo combina o valor com você na conversa e guarda este pedido no celular dele, para organizar as viagens.</p><div class="res">${li((CARGAS.find(c=>c[0]===S.carga)||[0,'caixa'])[1],'O que levar',S.carga+(S.oque?' ('+S.oque+')':''),'carga')}<div id="cam" style="display:contents">${caminho()}</div>${li('dia','Quando',quando(),'quando')}${li('balao','Nome',S.nome+', '+Viagem.fone(S.fone)+(S.obs?'. Recado: '+S.obs:''),'nome')}</div><div id="mp" hidden></div><p style="text-align:center;margin:8px 0 0"><a class="t" style="display:inline-flex;align-items:center;color:var(--azul)" href="${e(rota())}" target="_blank" rel="noopener">Ver a rota no Google Maps</a></p>`},
 enviado:()=>`<div class="fim"><img src="img/paulo/joia2.webp" alt=""><h2 tabindex="-1">Agora toque em enviar no WhatsApp</h2><p class="sub">A mensagem já está escrita. O Paulo só recebe depois que você tocar em enviar.</p><a class="b zap" href="${e(zap(texto()))}" target="_blank" rel="noopener">Abrir o WhatsApp de novo</a><button class="b" id="novo">Fazer outro pedido</button><button class="t" id="limpa" style="margin-top:10px">Apagar meus dados deste aparelho</button></div>`};

TELA.pedidos=()=>{const a=ler();return `${guia('folga','Meus pedidos','Ficam guardados só neste aparelho.')}${a.map((v,i)=>`<div class="ped"><img src="img/${(CARGAS.find(c=>c[0]===v.carga)||[0,'caixa'])[1]}.webp" alt=""><div><b>${e(lugar(v.saida))}</b><b>para ${e(lugar(v.destino))}</b><small>${v.paradas?.length?`${v.paradas.length} ${v.paradas.length===1?'parada':'paradas'}. `:''}${v.km?.length?Viagem.fkm(Viagem.total(v))+'. ':''}${e(diaTxt(v.dia))}${Viagem.quando(v)&&!v.agora?', '+e(Viagem.quando(v)):''}</small><button class="b" data-rep="${i}">Pedir de novo</button></div></div>`).join('')||'<p>Você ainda não fez nenhum pedido neste aparelho.</p>'}${a.length?'<button class="t" id="limpa" style="width:100%;margin-top:10px">Apagar meus pedidos deste aparelho</button>':''}`};
TELA.instalar=()=>`${guia('joia','Instalar no celular','Fica fácil me chamar.')}<ol class="passos">${(Instalar.iphone()?['Abra esta página no <b>Safari</b>.','Toque no botão <b>Compartilhar</b> (o quadrado com a seta para cima).','Escolha <b>Adicionar à Tela de Início</b>.']:['Abra esta página no <b>Chrome</b>.','Toque nos <b>três pontinhos</b>, no canto de cima.','Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.']).map(x=>'<li>'+x+'</li>').join('')}</ol><button class="b" data-ir="inicio">Entendi</button>`;
Instalar.mudou=()=>{$('inst').hidden=!Instalar.pode()||Instalar.feito};Instalar.mudou();
$('inst').onclick=async()=>{if(!await Instalar.tenta())ir('instalar')};
const atual=()=>location.hash.slice(1);
function mostrar(foco=true){
  let p=atual(); if(p==='parada'&&!S.paradas[PI]){location.replace('#destino');return} if(!TELA[p]){ $('ini').hidden=false;$('app').hidden=true;const n=ler().length;$('rep').hidden=!n;$('rep').textContent=`Meus pedidos (${n})`;return }
  const fora=p==='enviado'||p==='pedidos'||p==='instalar',i=PASSOS.indexOf(p==='parada'?'destino':p),ate=p==='enviado'?PASSOS.length:Math.max(i,0);
  for(let k=0;k<ate;k++) if(falta[PASSOS[k]]()){location.replace('#'+(k?PASSOS[k]:'carga'));return}
  if(p!=='quando')mesCal='';
  $('ini').hidden=true;$('app').hidden=false;
  $('passo').textContent=fora?'':`Passo ${i+1} de ${PASSOS.length}`;
  $('m').style.left=`calc((100% - 74px) * ${p==='enviado'?1:Math.max(i,0)/PASSOS.length})`;
  $('tela').innerHTML=TELA[p]()+`<p class="er" id="er" role="alert">${e(erro)}</p>`+(fora?'':`<div class="rod">${p==='revisar'?`<a class="b zap" id="env" href="${e(zap(texto()))}" target="_blank" rel="noopener">Enviar no WhatsApp</a>`:'<button class="b" id="seg">Continuar</button>'}</div>`);
  if(p==='revisar')mede();
  if(foco){scrollTo(0,0);$('tela').querySelector('h2').focus({preventScroll:true})}
  erro='';
}
// Redesenha sem mexer na rolagem nem perder o botão em foco.
const refaz=s=>{const y=scrollY;mostrar(false);document.querySelector('.guia>img')?.style.setProperty('animation','none');scrollTo(0,y);document.querySelector(s)?.focus({preventScroll:true})};
const ir=p=>{if(atual()===p)mostrar();else location.hash=p};
let revendo=false;
function seguir(){const p=atual(),f=falta[p]();
  if(f){rosto(true);$('er').textContent=f;$('er').scrollIntoView({block:'center'});const alvo=p==='nome'?(um(S.nome)?'fone':'nome'):$('rua')?(um(L(p).rua)?'bairro':'rua'):'';if(alvo&&$(alvo)){$(alvo).classList.add('ruim');$(alvo).focus()}return}
  if($('rua'))Distancia.LIGADO&&Distancia.acha(L(p)).catch(()=>{}); // já vai procurando no mapa
  if(p==='parada'){const r=revendo;revendo=false;ir(r?'revisar':'destino')}
  else if(revendo){revendo=false;ir('revisar')}else ir(PASSOS[PASSOS.indexOf(p)+1])}
addEventListener('hashchange',()=>mostrar());
$('volta').onclick=()=>{if(atual()==='parada'){const l=S.paradas[PI];if(!um(l.rua)&&!um(l.bairro)&&!l.gps)S.paradas.splice(PI,1);const r=revendo;revendo=false;return ir(r?'revisar':'destino')}const i=PASSOS.indexOf(atual());revendo=false;ir(atual()==='enviado'?'revisar':i>0?PASSOS[i-1]:'inicio')};
$('rep').onclick=()=>ir('pedidos');
document.addEventListener('click',ev=>{const b=ev.target.closest('button,a');if(!b)return;const d=b.dataset;
  if(d.ir){if(b.closest('#ini')){pers=false;const u=ler()[0];S={...vazio(),nome:u?.nome||S.nome,fone:u?.fone||S.fone}}revendo=atual()==='revisar';ir(d.ir)}
  else if(b.id==='maisp'){S.paradas.push({});PI=S.paradas.length-1;ir('parada')}
  else if(d.par){PI=+d.par;revendo=atual()==='revisar';ir('parada')}
  else if(b.id==='tirap'){S.paradas.splice(PI,1);const r=revendo;revendo=false;ir(r?'revisar':'destino')}
  else if(d.sobe){const a=Viagem.pontos(S),i=+d.sobe;[a[i-1],a[i]]=[a[i],a[i-1]];S.paradas=a.slice(1,-1);S.destino=a[a.length-1];refaz(`[data-sobe="${i-1}"]`)}
  else if(b.id==='km2'){DK={};$('cam').innerHTML=caminho();mede()}
  else if(d.carga){S.carga=d.carga;document.querySelectorAll('[data-carga]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('er').textContent='';rosto()}
  else if(d.volta){S.volta=d.volta;document.querySelectorAll('[data-volta]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else if(d.dia){S.dia=d.dia;mesCal='cal' in d?d.dia.slice(0,7):'';if(S.hora&&passou(...S.hora.split(':').map(Number)))S.hora='';if(S.per&&perPassou(S.per))S.per='';refaz(`[data-dia="${d.dia}"]`)}
  else if(d.mes){mesCal=d.mes;refaz('.mes b')}
  else if(d.per){S.per=d.per;S.hora='';pers=false;refaz(`[data-per="${d.per}"]`)}
  else if(b.id==='pers'){pers=true;S.per='';refaz('#pers');document.querySelector('.horas')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else if(d.h){S.per='';const h=+d.h,m=S.hora?+S.hora.slice(3):0;S.hora=d2(h)+':'+d2(passou(h,m)?QUARTOS.find(x=>!passou(h,x)):m);refaz(`[data-h="${h}"]`);document.querySelector('.mi')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else if(d.m){S.hora=S.hora.slice(0,3)+d2(+d.m);refaz(`[data-m="${+d.m}"]`)}
  else if(b.id==='maish'){maisH=true;refaz('[data-h="22"]')}
  else if(b.id==='outro'){const n=new Date();n.setDate(n.getDate()+7);S.dia='';mesCal=iso(n).slice(0,7);refaz('#outro')}
  else if(b.id==='agora'){S.agora=!S.agora;mostrar(false)}
  else if(b.id==='seg')seguir();
  else if(b.id==='gps')localizar(L(atual()));
  else if(b.id==='env'){try{const v=viagem();localStorage.setItem(CHAVE,JSON.stringify([v,...ler().filter(x=>x.id!==v.id)].slice(0,60)))}catch{}setTimeout(()=>ir('enviado'),400)}
  else if(d.rep){const u=ler()[d.rep];if(u){S={...vazio(),...structuredClone(u),km:[],id:'',dia:'',hora:'',per:'',agora:false};pers=false;revendo=false;ir('quando')}}
  else if(b.id==='novo'){pers=false;S={...vazio(),nome:S.nome,fone:S.fone};ir('carga')}
  else if(b.id==='limpa'&&!b.dataset.sim){b.dataset.sim=1;b.textContent='Toque de novo para apagar de vez'}
  else if(b.id==='limpa'){try{localStorage.removeItem(CHAVE)}catch{}S=vazio();ir('inicio')}
});
document.addEventListener('input',ev=>{const t=ev.target,p=atual();t.classList.remove('ruim');rosto();if($('er'))$('er').textContent='';
  if(['rua','bairro','ref','quem'].includes(t.id))L(p)[t.id]=t.value;else if(t.id==='fone')S.fone=t.value.replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');else if(t.id in S)S[t.id]=t.value});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.tagName==='INPUT'){ev.preventDefault();seguir()}});
function localizar(l){const p=atual();if(l.gps){delete l.gps;mostrar(false);return}
  const ruim=()=>{if(atual()===p&&$('avgps'))$('avgps').textContent='Não consegui ver sua localização. Sem problema: escreva o endereço aqui embaixo.'};
  if(!navigator.geolocation)return ruim();$('avgps').textContent='Procurando sua localização…';
  navigator.geolocation.getCurrentPosition(r=>{l.gps=r.coords.latitude.toFixed(6)+','+r.coords.longitude.toFixed(6);if(atual()===p)mostrar(false)},ruim,{enableHighAccuracy:true,timeout:12000,maximumAge:60000})}
window.claude?.hot?.snapshot?.(()=>S);
const abre=d=>{if(d&&d.saida)S={...vazio(),...d};mostrar(false)};
if(window.claude?.hot?.ready)window.claude.hot.ready(abre);else abre(window.claude?.hot?.data);
}
