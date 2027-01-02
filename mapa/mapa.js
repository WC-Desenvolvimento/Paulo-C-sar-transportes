// Desenha o caminho num mapa de verdade (Leaflet, com imagens do OpenStreetMap). Só carrega quando precisa.
const Mapa={
  B:new URL('.',document.currentScript.src).href,
  carrega(){return this._p||(this._p=new Promise((ok,ruim)=>{for(const f of['leaflet.css','mapa.css']){const l=document.createElement('link');l.rel='stylesheet';l.href=this.B+f;document.head.append(l)}
    const s=document.createElement('script');s.src=this.B+'leaflet.js';s.onload=ok;s.onerror=()=>{this._p=null;s.remove();ruim(Error('mapa'))};document.head.append(s)}))},
  // r: resultado de Distancia.calcula; v: viagem; vivo: pode mexer no mapa.
  async poe(el,r,v,vivo){await this.carrega();if(!el.isConnected)return null;this.tira(el);
    const m=L.map(el,{zoomControl:vivo,dragging:vivo,touchZoom:vivo,scrollWheelZoom:vivo,doubleClickZoom:vivo,boxZoom:false,keyboard:vivo,zoomSnap:.5,attributionControl:true});el._mapa=m;
    m.attributionControl.setPrefix(false);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>'}).addTo(m);
    const li=r.linha,ps=Viagem.pontos(v),u=ps.length-1,I=this.B+'../img/';
    L.polyline(li,{color:'#fff',weight:11,opacity:.95,interactive:false}).addTo(m);L.polyline(li,{color:'#1d4b8f',weight:7,interactive:false}).addTo(m);L.polyline(li,{color:'#ffd05a',weight:3,dashArray:'1 9',interactive:false}).addTo(m);
    ps.forEach((p,i)=>{const par=i>0&&i<u;L.marker([r.achados[i].c[1],r.achados[i].c[0]],{interactive:vivo,keyboard:false,zIndexOffset:500,icon:L.divIcon({className:'mpi',html:par?`<b>${i}</b>`:`<img src="${I}${i?'chegada':'saida'}.webp" alt="">`,iconSize:par?[30,30]:[38,38],iconAnchor:par?[15,15]:i?[10,36]:[19,37]})}).addTo(m).bindTooltip(Viagem.nomePonto(v,i),{direction:'top',offset:[0,-30]})});
    // Os km ficam no meio de cada trecho.
    r.km.forEach((k,i)=>{const a=r.cortes[i],b=r.cortes[i+1],c=this.meio(li,a,b);if(c)L.marker(c,{interactive:false,keyboard:false,zIndexOffset:300,icon:L.divIcon({className:'mpk',html:`<span>${Viagem.fkm(k)}</span>`,iconSize:[0,0]})}).addTo(m)});
    m.fitBounds(L.latLngBounds(li).pad(.02),{paddingTopLeft:[30,48],paddingBottomRight:[30,26],maxZoom:16,animate:false});
    this.anda(m,li,I,vivo);return m},
  tira(el){if(el._mapa){el._mapa.remove();el._mapa=null}},
  soma(li){const s=[0];for(let i=1;i<li.length;i++)s.push(s[i-1]+Math.hypot(li[i][0]-li[i-1][0],(li[i][1]-li[i-1][1])*.94));return s},
  em(li,s,d){let a=0,b=s.length-1;while(b-a>1){const k=a+b>>1;s[k]<=d?a=k:b=k}const t=(d-s[a])/(s[b]-s[a]||1);return[li[a][0]+(li[b][0]-li[a][0])*t,li[a][1]+(li[b][1]-li[a][1])*t]},
  meio(li,a,b){if(!(b>a))return null;const p=li.slice(a,b+1),s=this.soma(p);return this.em(p,s,s[s.length-1]/2)},
  // A moto percorre a trilha. Para quem pede menos movimento, não anda.
  anda(m,li,I,repete){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const s=this.soma(li),T=s[s.length-1];if(!T)return;
    const k=L.marker(li[0],{interactive:false,keyboard:false,zIndexOffset:900,icon:L.divIcon({className:'mpm',html:`<img src="${I}moto.webp" alt="">`,iconSize:[58,40],iconAnchor:[29,38]})}).addTo(m),D=7000;let t0=0,lado=1;
    const q=t=>{if(!m._container||!m._loaded||!k._map)return;if(!t0)t0=t+600;let x=(t-t0)/D;if(x>1.25&&repete){t0=t;x=0}const z=Math.min(1,Math.max(0,x)),e=z<.5?2*z*z:1-2*(1-z)*(1-z),p=this.em(li,s,e*T),f=this.em(li,s,Math.min(T,e*T+T*.015));
      if(Math.abs(f[1]-p[1])>1e-5)lado=f[1]>p[1]?1:-1;k.setLatLng(p);const g=k.getElement()?.firstChild;if(g)g.style.transform=lado<0?'scaleX(-1)':'';if(x<=1||repete)requestAnimationFrame(q);else k.remove()};requestAnimationFrame(q)},
  // Mapa pequeno dentro da página; ao tocar, abre grande.
  async mini(el,r,v){try{el.hidden=false;el.className='mpb';el.innerHTML='<div class="mpc"></div><button type="button" class="mpa">Abrir o mapa grande</button>';el.querySelector('button').onclick=()=>this.grande(()=>Promise.resolve(r),v);await this.poe(el.firstChild,r,v,false)}catch{el.hidden=true}},
  // Mapa em tela cheia. pega() devolve o resultado do cálculo.
  async grande(pega,v){const antes=document.activeElement,d=document.createElement('div');d.className='mpg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Mapa do caminho');
    d.innerHTML='<div class="mpt"><b>Procurando o caminho…</b><button type="button">Fechar</button></div><div class="mpc"></div><a class="mpn" target="_blank" rel="noopener">Abrir no Google Maps</a>';d.querySelector('a').href=Viagem.rota(v);
    // Estilo mínimo, para abrir em tela cheia mesmo antes de o resto carregar.
    d.style.cssText='position:fixed;inset:0;z-index:50;background:#fff;display:flex;flex-direction:column';
    const rola=document.body.style.overflow,sai=()=>{this.tira(d.querySelector('.mpc'));d.remove();document.body.style.overflow=rola;document.removeEventListener('keydown',esc,true);antes?.focus?.({preventScroll:true})},esc=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();sai()}};
    d.querySelector('button').onclick=sai;document.addEventListener('keydown',esc,true);document.body.append(d);document.body.style.overflow='hidden';d.querySelector('button').focus();const t=d.querySelector('b');
    try{await this.carrega();const r=await pega();if(!d.isConnected)return;if(!r.km){t.textContent=r.aviso||'Não consegui desenhar o caminho agora.';return}
      t.textContent=Viagem.fkm(Viagem.total(r))+(v.volta==='Ida e volta'?' com a volta':' no total');await this.poe(d.querySelector('.mpc'),r,v,true)}catch{t.textContent='Não consegui abrir o mapa. Confira a internet.'}}
};
