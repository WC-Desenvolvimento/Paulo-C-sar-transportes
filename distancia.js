// Calcula os km de cada trecho. Só os endereços saem do aparelho (sem nome nem telefone):
// Photon acha o ponto no mapa e o OSRM da FOSSGIS mede o caminho pelas ruas. Dados © OpenStreetMap.
// Os dois são gratuitos e pedem uso moderado: no máximo 1 consulta por segundo. Para desligar, LIGADO:false.
const Distancia={
  LIGADO:true,BUSCA:'https://photon.komoot.io/api/',ROTA:'https://routing.openstreetmap.de/routed-car/route/v1/driving/',
  _c:new Map(),_f:Promise.resolve(),
  n:s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),
  // Uma consulta de cada vez, com 1,1 segundo entre elas.
  _pede(u){const r=this._f.then(async()=>{const x=await fetch(u,{signal:AbortSignal.timeout(9000)});if(!x.ok)throw Error('rede');return x.json()});this._f=r.catch(()=>{}).then(()=>new Promise(k=>setTimeout(k,1100)));return r},
  // Palavras iguais ou com uma letra de diferença (Artur/Arthur, Duval/Durval).
  _igual(a,b){if(a===b)return true;if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;let i=0;while(a[i]===b[i]&&i<a.length)i++;let j=0;while(j<Math.min(a.length,b.length)-i&&a[a.length-1-j]===b[b.length-1-j])j++;return Math.max(a.length,b.length)-i-j<=1},
  _parte(ps,ws){return ps.length?ps.filter(p=>ws.some(w=>this._igual(p,w))).length/ps.length:0},
  _longe:c=>Math.hypot((c[1]+19.92)*111,(c[0]+43.94)*104),
  texto:l=>[l.rua,l.bairro].filter(Boolean).join(', ').replace(/\bB\.?H\.?(?![a-z])/gi,'Belo Horizonte').replace(/(^|,\s*)R\.?\s+(?=\S)/i,'$1Rua ').replace(/(^|,\s*)Av\.?\s+(?=\S)/i,'$1Avenida ')
    .replace(/,?\s*\b(apto|ap|apartamento|bloco|bl|loja|sala|fundos|casa)\b\.?\s*(n[º°o.]\s*)?\d+\w*/gi,'').replace(/\bn[º°.]\s*(?=\d)/gi,'').replace(/\s+/g,' ').trim(),
  // Devolve {c:[lon,lat],nome,perto}. "perto" = achou só o bairro ou a cidade.
  acha(l){if(l.gps){const [a,b]=l.gps.split(',').map(Number);return Promise.resolve({c:[b,a],nome:'',perto:false})}
    const q=this.texto(l);if(q.length<4)return Promise.resolve(null);
    if(!this._c.has(q))this._c.set(q,this._acha(q).catch(e=>{this._c.delete(q);throw e}));return this._c.get(q)},
  async _acha(q){const n=' '+this.n(q)+' ',tem=s=>{s=this.n(s);return !!s&&n.includes(' '+s+' ')},base=this.BUSCA+'?limit=8&lat=-19.92&lon=-43.99&zoom=10&location_bias_scale=0.2&bbox=-51.1,-23,-39.8,-14.2&q=';
    const nome=p=>[...new Set([p.street||p.name,p.housenumber,p.district||p.locality,p.city||(p.type==='city'?'':p.county)].filter(Boolean))].join(', ');
    const rua=this.n(q.split(',')[0].replace(/\d+\D*$/,'')),num=(q.match(/\b(\d{1,5})\b/)||[])[1],pal=rua.split(' ').filter(w=>w.length>2&&!['rua','avenida','praca','rodovia','alameda','travessa','dos','das'].includes(w));
    let m=null;for(const f of (await this._pede(base+encodeURIComponent(q))).features||[]){const p=f.properties;if(!['house','street','locality','district'].includes(p.type)&&p.type!=='other')continue;
      const r=this._parte(pal,this.n((p.name||'')+' '+(p.street||'')).split(' ')),ci=tem(p.city),ba=tem(p.district)||tem(p.locality);
      if(r<.6||!(ci||ba||(r===1&&this._longe(f.geometry.coordinates)<60)))continue;
      const s=r*3+ci*3+ba*1.5+(num&&p.housenumber===num)*1+(p.type==='street')*.3;if(!m||s>m.s)m={s,c:f.geometry.coordinates,nome:nome(p),perto:p.type==='district'||p.type==='locality',ci}}
    if(m&&(m.ci||m.s>=4.5))return m;
    // Não achou a rua: tenta só o bairro e a cidade.
    const resto=q.includes(',')?q.split(',').slice(1).filter(x=>!/^\s*\d+\s*$/.test(x)).join(',').trim():q;let b=null;
    if(resto.length>3)for(const f of (await this._pede(base+encodeURIComponent(resto)+'&layer=district&layer=locality&layer=city')).features||[]){const p=f.properties;const nb=this.n(p.name).split(' ').filter(w=>w.length>2&&!['dos','das','bairro','parque','jardim','vila','conjunto','nucleo','regional','distrito'].includes(w));
      if(!tem(p.name)&&!(p.type!=='city'&&tem(p.city)&&this._parte(nb,this.n(resto).split(' '))===1))continue;
      if(p.type==='city'?this._longe(f.geometry.coordinates)<45:!tem(p.city)&&this._longe(f.geometry.coordinates)>60)continue;const s=(p.type==='city'?1:2)+tem(p.city)*2;if(!b||s>b.s)b={s,c:f.geometry.coordinates,nome:nome(p),perto:true}}
    return b||m},
  // Desenho do caminho: abre o formato compacto do OSRM e marca onde termina cada trecho.
  _linha(s){const o=[];let i=0,a=0,b=0;const n=()=>{let r=0,d=0,c;do{c=s.charCodeAt(i++)-63;r|=(c&31)<<d;d+=5}while(c>=32);return r&1?~(r>>1):r>>1};while(i<s.length){a+=n();b+=n();o.push([a/1e5,b/1e5])}return o},
  _cortes(li,ws){let de=0;return ws.map((w,k)=>{if(!k)return 0;if(k===ws.length-1)return li.length-1;let m=de,md=9;for(let i=de;i<li.length;i++){const d=Math.hypot(li[i][0]-w[1],li[i][1]-w[0]);if(d<md-1e-9){md=d;m=i;if(d<2e-5)break}}return de=m})},
  chave(v){return JSON.stringify([...Viagem.pontos(v).map(l=>l.gps||this.texto(l)),v.volta])},
  // Devolve {km:[...], achados:[...]} ou {erro, falta:posição do endereço que não achou}.
  async calcula(v){if(!this.LIGADO)return{erro:'desligado'};const ps=Viagem.pontos(v),ac=[];
    try{for(let i=0;i<ps.length;i++){const a=await this.acha(ps[i]);if(!a)return{erro:'endereco',falta:i};ac.push(a)}
      const c=ac.map(a=>a.c);if(v.volta==='Ida e volta')c.push(c[0]);
      const k='r'+JSON.stringify(c);if(!this._c.has(k))this._c.set(k,this._pede(this.ROTA+c.map(x=>x.map(y=>(+y).toFixed(6)).join(',')).join(';')+'?overview=full&geometries=polyline').catch(e=>{this._c.delete(k);throw e}));
      const r=await this._c.get(k);if(r.code!=='Ok')return{erro:'rota'};const li=this._linha(r.routes[0].geometry||'');return{km:r.routes[0].legs.map(x=>Math.max(.1,Math.round(x.distance/100)/10)),achados:ac,linha:li,cortes:this._cortes(li,(r.waypoints||[]).map(w=>w.location))}}
    catch{return{erro:'rede'}}}
};
