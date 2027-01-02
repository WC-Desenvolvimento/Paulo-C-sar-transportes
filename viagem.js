// A viagem inteira vai dentro do link, depois do "#". Essa parte não é enviada a nenhum servidor.
const Viagem={
  codifica(v){const l=p=>[p.rua||'',p.bairro||'',p.ref||'',p.quem||'',p.gps||''];
    const a=[1,v.id,v.nome,v.fone,v.carga,v.oque,l(v.saida),l(v.destino),v.volta==='Ida e volta'?1:0,v.dia,v.hora,v.agora?1:0,v.obs];
    return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(a)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  decodifica(s){try{
    if(!/^[\w-]{20,6000}$/.test(s))return null;
    const a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
    return a[0]===1?this.limpa({id:a[1],nome:a[2],fone:a[3],carga:a[4],oque:a[5],saida:this.lugar(a[6]),destino:this.lugar(a[7]),volta:a[8]?'Ida e volta':'Só ida',dia:a[9],hora:a[10],agora:!!a[11],obs:a[12]}):null}catch{return null}},
  lugar:a=>({rua:a?.[0],bairro:a?.[1],ref:a?.[2],quem:a?.[3],gps:a?.[4]}),
  // Só aceita o que tem o formato esperado, no tamanho esperado.
  limpa(v){const t=(x,n)=>typeof x==='string'?x.replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,n):'';
    const l=p=>({rua:t(p?.rua,120),bairro:t(p?.bairro,100),ref:t(p?.ref,120),quem:t(p?.quem,80),gps:/^-?\d{1,2}\.\d+,-?\d{1,3}\.\d+$/.test(p?.gps)?p.gps:''});
    const r={id:t(v.id,24).replace(/[^\w-]/g,''),nome:t(v.nome,60),fone:t(v.fone,20).replace(/\D/g,'').slice(0,13),carga:t(v.carga,40),oque:t(v.oque,120),saida:l(v.saida),destino:l(v.destino),volta:v.volta==='Ida e volta'?'Ida e volta':'Só ida',dia:/^\d{4}-\d\d-\d\d$/.test(v.dia)?v.dia:'',hora:/^\d\d:\d\d$/.test(v.hora)?v.hora:'',agora:!!v.agora,per:!v.agora&&!/^\d\d:\d\d$/.test(v.hora)&&/^[MTND]$/.test(v.per)?v.per:'',obs:t(v.obs,300),paradas:(Array.isArray(v.paradas)?v.paradas:[]).map(l).filter(p=>p.rua||p.bairro||p.gps).slice(0,5),km:(Array.isArray(v.km)?v.km:[]).map(x=>Math.round(+x*10)/10).filter(x=>x>0&&x<1600).slice(0,7)};
    return r.id&&r.nome&&r.dia?r:null},
  // Manhã, tarde, noite ou qualquer horário (em minutos do dia).
  PERIODOS:{M:['Manhã','de manhã',360,720],T:['Tarde','à tarde',720,1080],N:['Noite','à noite',1080,1440],D:['Qualquer horário','qualquer horário',0,1440]},
  quando(v){return v.agora?'o quanto antes':v.hora?'às '+v.hora:this.PERIODOS[v.per]?.[1]||''},
  // Caminho: saída, paradas na ordem e destino. km tem um número por trecho, ou um só com o total.
  pontos:v=>[v.saida,...(v.paradas||[]),v.destino],
  nomePonto:(v,i)=>i===0?'Saída':i<=(v.paradas||[]).length?'Parada '+i:'Destino',
  trechos(v){return (v.km||[]).length===this.pontos(v).length-1+(v.volta==='Ida e volta'?1:0)?v.km:null},
  total:v=>Math.round((v.km||[]).reduce((a,b)=>a+b,0)*10)/10,
  fkm:n=>n.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+' km',
  onde:l=>[l.rua,l.bairro].filter(Boolean).join(', ')||(l.gps?'Localização marcada no mapa':''),
  rota(v){const p=l=>encodeURIComponent(l.gps||[l.rua,l.bairro].filter(Boolean).join(', '));return 'https://www.google.com/maps/dir/?api=1&origin='+p(v.saida)+'&destination='+p(v.destino)+((v.paradas||[]).length?'&waypoints='+v.paradas.map(p).join('%7C'):'')},
  hoje(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},
  novoId:()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),
  zap:(n,t)=>'https://wa.me/'+(n.length>11?n:'55'+n)+'?text='+encodeURIComponent(t),
  fone:f=>{const n=f.length>11?f.slice(2):f;return n.length===11?`(${n.slice(0,2)}) ${n[2]} ${n.slice(3,7)}-${n.slice(7)}`:n.length===10?`(${n.slice(0,2)}) ${n.slice(2,6)}-${n.slice(6)}`:f}
};
// Versão curta do link: letras e palavras comuns em endereços ocupam menos espaço.
// NÃO mude estas listas depois de publicado: links antigos deixariam de abrir.
{
const PAL=['Rua ','Avenida ','Av. ','R. ',', ',' de ',' da ',' do ',' dos ',' das ','Belo Horizonte','BH','Contagem','Betim','Ibirité','Nova Lima','Ribeirão das Neves','Santa Luzia','Sabará','Vespasiano','Sarzedo','Centro','Santa ','São ','Santo ','Jardim ','Vila ','Bairro ','Praça ','Rodovia ','apto ','apartamento ','casa ','bloco ','loja ','próximo ','ao lado ','em frente ','Maria ','João ','José ','Ana ','caixa','(31) 9 ','(31) '];
const LET='\u0001 aeosrindmtlcuvpghbfqzjxkywãçéáíóêõâúôàüAEOSRINDMTLCUVPGHBFQZJXKYWÁÉÍÓÚÂÊÔÃÕÇ0123456789,.-()/ºª:;!?&+\'"°#@%*=_$[]<>\n';
const PES=[400,190,110,95,90,60,60,55,52,48,42,40,38,35,33,18,24,18,16,16,10,6,8,4,8,3,5,5,8,8,7,6,6,5,3,2,2,2,2,1];
const SIM=[...PAL.map((s,i)=>[s,i<4?14:i===4?60:i<10?12:i<22?9:5]),...[...LET].map((s,i)=>[s,i<PES.length?PES[i]:i<66?6:i<77?2:i<87?22:i<90?8:1]),['\u0000',2]];
// árvore de Huffman, sempre igual nos dois lados
let f=SIM.map(([s,w],i)=>({w,i,s}));let n=SIM.length;
while(f.length>1){f.sort((a,b)=>a.w-b.w||a.i-b.i);const[a,b]=f.splice(0,2);f.push({w:a.w+b.w,i:n++,a,b})}
const COD=new Map();(function anda(x,c){if(x.s!==undefined)COD.set(x.s,c);else{anda(x.a,c+'0');anda(x.b,c+'1')}})(f[0],'');
const ORD=[...PAL].sort((a,b)=>b.length-a.length),A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-.';
const bin=(v,q)=>BigInt(v).toString(2).padStart(q,'0').slice(-q);
const escreve=s=>{let o='';for(let i=0;i<s.length;){const p=ORD.find(x=>s.startsWith(x,i));if(p){o+=COD.get(p);i+=p.length;continue}const c=String.fromCodePoint(s.codePointAt(i));o+=c!=='\u0000'&&COD.has(c)?COD.get(c):COD.get('\u0000')+bin(c.codePointAt(0),21);i+=c.length}return o};
const soma=b=>{let h=7;for(let i=0;i<b.length;i++)h=(h*31+(b[i]==='1'?1:2))%4093;return bin(h,12)};
const D0=Date.UTC(2026,0,1),CPS=[['rua','bairro','ref','quem']][0];
Viagem.CARGAS=['Documento','Pacote ou caixa','Compras','Peça ou ferramenta','Presente','Outra coisa'];
Viagem.novoId=()=>(crypto.getRandomValues(new Uint32Array(1))[0]%2147483648).toString(36).padStart(6,'0');
// O link termina em "p" (simples) ou "q" (com paradas ou km).
Viagem.curto=v=>{v={paradas:[],km:[],...v};const ext=v.paradas.length>0||v.km.length>0;const g=p=>{if(!p.gps)return'0';const[a,b]=p.gps.split(',').map(Number);return'1'+bin(Math.round((a+90)*1e5),25)+bin(Math.round((b+180)*1e5),26)};
  const [a,m,d]=v.dia.split('-').map(Number),h=v.hora?+v.hora.slice(0,2)*60+ +v.hora.slice(3):1440+(v.agora?0:' MTND'.indexOf(v.per||' '));
  const b=bin(parseInt(v.id,36)%2147483648,31)+bin(Math.max(0,Viagem.CARGAS.indexOf(v.carga)),3)+(v.volta==='Ida e volta'?'1':'0')+(v.agora?'1':'0')+bin(Math.round((Date.UTC(a,m-1,d)-D0)/864e5),14)+bin(h,11)+bin(v.fone.length>11?v.fone.slice(2):v.fone||0,37)+g(v.saida)+g(v.destino)
    +(ext?bin(v.paradas.length,3)+v.paradas.map(g).join('')+bin(v.km.length,3)+v.km.map(x=>bin(Math.round(x*10),14)).join(''):'')
    +escreve([v.nome,v.oque,v.obs,...CPS.map(k=>v.saida[k]),...CPS.map(k=>v.destino[k]),...v.paradas.flatMap(p=>CPS.map(k=>p[k]))].map(x=>x||'').join('\u0001')+'\u0001');
  let t=soma(b)+b;while(t.length%6)t+='0';return t.match(/.{6}/g).map(x=>A64[parseInt(x,2)]).join('')+(ext?'q':'p')};
Viagem.abreCurto=s=>{try{if(!/^[A-Za-z0-9.-]{20,4500}[pq]$/.test(s))return null;const t=[...s.slice(0,-1)].map(c=>bin(A64.indexOf(c),6)).join('');let i=12;const le=q=>{if(i+q>t.length)throw 0;const x=parseInt(t.slice(i,i+q),2);i+=q;return x};
  const id=le(31).toString(36).padStart(6,'0'),c=le(3),vo=le(1),ag=le(1),di=le(14),h=le(11),fo=String(le(37)),g=()=>le(1)?((le(25)/1e5-90).toFixed(5)+','+(le(26)/1e5-180).toFixed(5)):'';const g1=g(),g2=g(),gp=[],km=[];if(s.endsWith('q')){for(let n=le(3);n--;)gp.push(g());for(let n=le(3);n--;)km.push(le(14)/10)}
  const p=[''];while(p.length<12+gp.length*4){let x=f[0];while(x.s===undefined)x=le(1)?x.b:x.a;if(x.s==='\u0001')p.push('');else p[p.length-1]+=x.s==='\u0000'?String.fromCodePoint(le(21)):x.s}
  if(soma(t.slice(12,i))!==t.slice(0,12)||/1/.test(t.slice(i))||t.length-i>5)return null;
  const l=(o,gps)=>({rua:p[o],bairro:p[o+1],ref:p[o+2],quem:p[o+3],gps});
  return Viagem.limpa({id,nome:p[0],oque:p[1],obs:p[2],carga:Viagem.CARGAS[c]||'Transporte',volta:vo?'Ida e volta':'Só ida',agora:!!ag,dia:new Date(D0+di*864e5).toISOString().slice(0,10),hora:h<1440?String(h/60|0).padStart(2,'0')+':'+String(h%60).padStart(2,'0'):'',per:' MTND'[h-1440]||'',fone:fo.length<10?'':fo,saida:l(3,g1),destino:l(7,g2),paradas:gp.map((x,i)=>l(11+i*4,x)),km})}catch{return null}};
}
