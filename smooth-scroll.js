(() => {
  if (!window.Lenis) return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  let lenis;
  const headerOffset=()=>Math.ceil(document.querySelector('header')?.getBoundingClientRect().height || 0)+20;
  function syncDialogs(){
    if(!lenis)return;
    if(document.querySelector('dialog[open]'))lenis.stop();else lenis.start();
  }
  function configure(){
    document.documentElement.style.scrollPaddingTop=`${headerOffset()}px`;
    if(preference.matches){lenis?.destroy();lenis=undefined;return;}
    if(!lenis){
      lenis=new window.Lenis({autoRaf:true,lerp:0.09,smoothWheel:true,syncTouch:false,anchors:true,prevent:node=>Boolean(node.closest?.('dialog,[data-lenis-prevent]'))});
      syncDialogs();
    }
  }
  const observer=new MutationObserver(syncDialogs);
  observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  const resize=()=>{document.documentElement.style.scrollPaddingTop=`${headerOffset()}px`;lenis?.resize();};
  preference.addEventListener('change',configure);
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('pagehide',()=>{lenis?.destroy();lenis=undefined;});
  window.addEventListener('pageshow',configure);
  configure();
})();
