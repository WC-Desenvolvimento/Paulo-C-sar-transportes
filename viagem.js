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
    const r={id:t(v.id,24).replace(/[^\w-]/g,''),nome:t(v.nome,60),fone:t(v.fone,20).replace(/\D/g,'').slice(0,13),carga:t(v.carga,40),oque:t(v.oque,120),saida:l(v.saida),destino:l(v.destino),volta:v.volta==='Ida e volta'?'Ida e volta':'Só ida',dia:/^\d{4}-\d\d-\d\d$/.test(v.dia)?v.dia:'',hora:/^\d\d:\d\d$/.test(v.hora)?v.hora:'',agora:!!v.agora,obs:t(v.obs,300)};
    return r.id&&r.nome&&r.dia?r:null},
  onde:l=>[l.rua,l.bairro].filter(Boolean).join(', ')||(l.gps?'Localização marcada no mapa':''),
  rota(v){const p=l=>encodeURIComponent(l.gps||[l.rua,l.bairro].filter(Boolean).join(', '));return 'https://www.google.com/maps/dir/?api=1&origin='+p(v.saida)+'&destination='+p(v.destino)},
  hoje(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},
  novoId:()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),
  zap:(n,t)=>'https://wa.me/'+(n.length>11?n:'55'+n)+'?text='+encodeURIComponent(t),
  fone:f=>{const n=f.length>11?f.slice(2):f;return n.length===11?`(${n.slice(0,2)}) ${n[2]} ${n.slice(3,7)}-${n.slice(7)}`:n.length===10?`(${n.slice(0,2)}) ${n.slice(2,6)}-${n.slice(6)}`:f}
};
