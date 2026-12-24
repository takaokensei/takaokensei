/* The decorative surfaces never own focus, hit testing or page content. */
(() => {
  'use strict';
  const nav=document.querySelector('nav');
  const pill=nav.querySelector('.selection');
  const compact=matchMedia('(max-width:780px)');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const opaque=matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const mouse=matchMedia('(hover: hover) and (pointer: fine)');
  const stop=()=>motion.matches || document.body.classList.contains('paused') || document.documentElement.classList.contains('keys');
  const {createGlass,createSpring}=window.PortfolioGlass || {};
  const panes=[...document.querySelectorAll('.glaze')];
  const modal=document.querySelector('dialog');
  const instances=new Map();
  function mount(){
    for(const pane of panes){
      const host=pane.parentElement;
      const isSheet=host.classList.contains('case-bar');
      const wanted=!opaque.matches && (host!==nav || compact.matches) && (!isSheet || modal.open);
      if(!wanted){
        instances.get(pane)?.destroy();
        instances.delete(pane);
      }else if(createGlass && !instances.has(pane)){
        const radius=isSheet?24:40;
        const instance=createGlass(pane,{
          fit:true,mode:'backdrop',radius,
          refraction:isSheet?9:18,bezel:.49,curvature:4,chroma:0,
          blur:6,specular:.52,specularWidth:1.8,lightAngle:-120,
          fallback:'blur(18px) saturate(165%)'
        });
        instances.set(pane,instance);
      }
    }
  }
  for(const pane of panes){
    const host=pane.parentElement;
    const spec=document.createElement('span');
    spec.className='spec';
    pane.append(spec);
    host.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||!mouse.matches||stop()||opaque.matches||!pane.offsetWidth)return;
      pane.classList.add('follow');
      spec.style.setProperty('--shine',(e.clientX-pane.getBoundingClientRect().left)+'px');
    },{passive:true});
    host.addEventListener('pointerleave',()=>pane.classList.remove('follow'));
  }
  // A single highlight glides between native section links. Its speed slightly stretches the lens.
  let x=0,stretch=1,press=0;
  function paint(){
    pill.style.transform='translate3d('+x+'px,0,0) scale('+stretch+','+(1-press*.055)+')';
  }
  function spring(value,render){
    return createSpring?createSpring(value,render):{set:target=>render(target,0)};
  }
  const position=spring(0,(p,v)=>{
    x=p;
    stretch=1+Math.min(.095,Math.abs(v)*.000065);
    paint();
  });
  const pressure=spring(0,p=>{press=p;paint();});
  function align(instant=false){
    const selected=nav.querySelector('[aria-current]');
    if(!selected?.offsetWidth){pill.classList.remove('ready');return;}
    const immediate=instant||stop()||!pill.classList.contains('ready');
    pill.style.width=selected.offsetWidth+'px';
    pill.style.height=selected.offsetHeight+'px';
    pill.style.top=selected.offsetTop+'px';
    position.set(selected.offsetLeft,{immediate});
    pill.classList.add('ready');
  }
  nav.addEventListener('pointerdown',e=>{
    if(!stop()&&e.target.closest('[aria-current]')) pressure.set(1);
  });
  function release(){pressure.set(0,{immediate:stop()});}
  for(const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,release);
  new ResizeObserver(()=>align(true)).observe(nav);
  new MutationObserver(()=>align()).observe(nav,{attributes:true,attributeFilter:['aria-current'],subtree:true});
  new MutationObserver(()=>align(true)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new MutationObserver(mount).observe(modal,{attributes:true,attributeFilter:['open']});
  for (const q of [compact,opaque]) q.addEventListener('change',()=>{mount();align(true);});
  document.addEventListener('motionchange',()=>{
    if(stop()){
      for(const pane of panes)pane.classList.remove('follow');
      align(true);
      release();
    }
  });
  window.addEventListener('pagehide',()=>{
    for(const item of instances.values())item.destroy();
    instances.clear();
  });
  window.addEventListener('pageshow',mount);
  align(true);
  mount();
})();
