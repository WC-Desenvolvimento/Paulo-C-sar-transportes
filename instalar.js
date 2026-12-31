// Botão "Instalar no celular", usado nas duas telas.
const Instalar={
  ev:null,mudou:()=>{},
  usando:()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,
  iphone:()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
  pode(){return !this.usando()&&!/claude/.test(location.hostname)},
  // Devolve true quando o próprio celular mostrou a janela de instalar.
  async tenta(){if(!this.ev)return false;const e=this.ev;this.ev=null;await e.prompt();const r=await e.userChoice;if(r.outcome==='accepted')this.feito=true;this.mudou();return true}
};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();Instalar.ev=e;Instalar.mudou()});
addEventListener('appinstalled',()=>{Instalar.feito=true;Instalar.mudou()});
