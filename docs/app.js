(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const track = $('#track'), cards = $$('.project'), section = $('#projetos');
  const dialog = $('dialog'), copy = $('#case-copy');
  const sections = $$('main > section'), nav = $$('nav a');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let english = new URL(location.href).searchParams.get('lang') === 'en';
  let all = false, current = 0, pageCount = 0, paused = false;
  try { paused = localStorage.getItem('portfolio:motion') === 'paused'; } catch {}
  const still = () => reduce.matches || paused || document.documentElement.classList.contains('keys');
  // Keyboard navigation changes state immediately, including repeated directional keys.
  document.addEventListener('keydown',()=>document.documentElement.classList.add('keys'),true);
  document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('keys'),true);
  document.addEventListener('wheel',()=>document.documentElement.classList.remove('keys'),{passive:true});
  const OUT='cubic-bezier(.23,1,.32,1)', SHEET='cubic-bezier(.32,.72,0,1)';
  // Theme and language repaint everything, so the page cross-fades as one picture.
  let swaps=0, fading=null;
  function swap(change) {
    const root=document.documentElement, turn=++swaps;
    if(still() || !document.startViewTransition || document.hidden) {change();return;}
    const fade=document.startViewTransition(async()=>{
      root.classList.add('swap');
      change();
      // A drawing in the other language may still be on its way.
      const late=$$('.poster img, .case-art img').filter(img=>{
        const r=img.getBoundingClientRect();
        return !img.complete && r.width && r.bottom>0 && r.top<innerHeight;
      }).map(img=>img.decode().catch(()=>{}));
      if(late.length)await Promise.race([Promise.all(late),new Promise(done=>setTimeout(done,180))]);
    });
    fading=fade;
    fade.ready.catch(()=>{});
    fade.finished.catch(()=>{}).then(()=>{if(turn===swaps){root.classList.remove('swap');fading=null;}});
  }
  // During the fade the page is a picture. A press ends it and still reaches the control below.
  addEventListener('click',e=>{
    if(!fading || e.target!==document.documentElement)return;
    fading.skipTransition();
    document.elementFromPoint(e.clientX,e.clientY)?.closest('a,button,summary')?.click();
  });
  // A picture of an element for the moment it takes to leave. It never takes focus.
  function picture(el) {
    const image=el.cloneNode(true);
    for(const x of [image,...image.querySelectorAll('[id]')])x.removeAttribute('id');
    for(const x of image.querySelectorAll('img')) {x.loading='eager';x.decoding='sync';}
    image.inert=true;
    image.setAttribute('aria-hidden','true');
    return image;
  }

  function translate(root) {
    for (const el of root.querySelectorAll('[data-en]')) {
      el.dataset.pt ??= el.textContent;
      el.textContent = english ? el.dataset.en : el.dataset.pt;
    }
    for (const el of root.querySelectorAll('[data-label-en]')) {
      el.dataset.labelPt ??= el.getAttribute('aria-label');
      el.setAttribute('aria-label', english ? el.dataset.labelEn : el.dataset.labelPt);
    }
    for (const el of root.querySelectorAll('[data-alt-en]')) {
      el.dataset.altPt ??= el.alt;
      el.alt = english ? el.dataset.altEn : el.dataset.altPt;
    }
    // Drawings with words or decimal marks have one file per language.
    for (const el of root.querySelectorAll('[data-src-en]')) {
      el.dataset.srcPt ??= el.getAttribute('src');
      el.src = artwork(english ? el.dataset.srcEn : el.dataset.srcPt);
    }
  }
  // Text enlargement is independent of viewport zoom on a number of devices.
  function typeScale(){
    const root=document.documentElement;
    root.classList.toggle('large-type',parseFloat(getComputedStyle(root).fontSize)>20);
  }
  typeScale();
  new ResizeObserver(typeScale).observe($('.hemisphere'));
  const compact=matchMedia('(max-width:535px)');
  const system=matchMedia('(prefers-color-scheme:dark)');
  const night=()=>document.documentElement.dataset.theme ? document.documentElement.dataset.theme==='dark' : system.matches;
  function themeLabel(){
    const label=night()?(english?'Use light theme':'Usar tema claro'):(english?'Use dark theme':'Usar tema escuro');
    $('#theme').setAttribute('aria-label',label);
    $('#theme').title=label;
  }
  $('#theme').onclick=()=>swap(()=>{
    const next=night()?'light':'dark';
    document.documentElement.dataset.theme=next;
    try {localStorage.setItem('portfolio:theme',next);}catch{}
    themeLabel();
    document.dispatchEvent(new Event('motionchange'));
  });
  system.addEventListener('change',themeLabel);
  function language() {
    document.documentElement.lang = english ? 'en' : 'pt-BR';
    document.title = english ? 'Cauã Vitor — Applied AI & Machine Learning' : 'Cauã Vitor — IA aplicada e machine learning';
    translate(document);
    themeLabel();
    $$('.cv-link').forEach(a=>a.href='./assets/caua-vitor-'+(english?'en':'pt')+'.pdf?v=463f30cb');
    $('#notice').textContent = '';
    motionLabel();
  }
  $('.lang').onclick = $('#case-lang').onclick = () => swap(() => {
    english = !english;
    const url = new URL(location.href);
    if (english) url.searchParams.set('lang','en');
    else url.searchParams.delete('lang');
    history.replaceState(history.state,'',url);
    language();
    updateTrack();
    if(dialog.open)renderCase(active,true);
  });
  function motionLabel() {
    const label = paused ? (english?'Play animations':'Reproduzir animações') : (english?'Pause animations':'Pausar animações');
    $('.motion').setAttribute('aria-label',label);
    $('.motion').title = label;
  }
  // Local SVG illustrations are isolated images. Their still versions keep
  // motion preferences and the page's pause control in sync.
  function artwork(src) {
    return src.replace(/(-still)?\.svg(?=\?|$)/, paused || reduce.matches ? '-still.svg' : '.svg');
  }
  function setMotion() {
    document.body.classList.toggle('paused',paused);
    $$('.poster img, .case-art img').forEach(img => {
      const src = img.getAttribute('src');
      if (src && src !== artwork(src)) img.src = artwork(src);
    });
    motionLabel();
    document.dispatchEvent(new Event('motionchange'));
  }
  $('.motion').onclick = () => {
    paused = !paused;
    try {localStorage.setItem('portfolio:motion',paused?'paused':'playing');} catch {}
    setMotion();
  };
  reduce.addEventListener('change',setMotion);
  language();
  setMotion();

  function stepSize() {return cards[1].offsetLeft - cards[0].offsetLeft;}
  function updateTrack() {
    if(all){
      $('#range').textContent=english?'All '+cards.length+' projects':'Todos os '+cards.length+' projetos';
      return;
    }
    if(compact.matches){
      const count=Math.min(3,cards.length);
      $('#range').textContent=english?count+' of '+cards.length+' projects':count+' de '+cards.length+' projetos';
      return;
    }
    const end = track.scrollWidth - track.clientWidth;
    const step = stepSize() || 1;
    const count = 1 + Math.ceil(Math.max(0,end-2)/step);
    if (count !== pageCount) {
      $('.dots').replaceChildren(...Array.from({length:count},()=>document.createElement('span')));
      pageCount = count;
    }
    current = track.scrollLeft >= end - 3 ? count-1 : Math.round(track.scrollLeft/step);
    const visible = Math.max(1, Math.round((track.clientWidth + step - cards[0].offsetWidth)/step));
    const first = Math.min(current+1,cards.length-visible+1);
    const last = Math.min(first+visible-1,cards.length);
    const range = english ? 'Projects '+first+' to '+last+' of '+cards.length : 'Projetos '+first+' a '+last+' de '+cards.length;
    if ($('#range').textContent!==range) $('#range').textContent=range;
    $('#prev').disabled = track.scrollLeft <= 2;
    $('#next').disabled = track.scrollLeft >= end-3;
    $$('.dots span').forEach((s,i)=>s.classList.toggle('on',i===current));
  }
  function go(n) {
    track.scrollTo({left:Math.max(0,n)*stepSize(),behavior:still()?'instant':'smooth'});
  }
  $('#next').onclick = () => go(current+1);
  $('#prev').onclick = () => go(current-1);
  // Cards that stay on screen glide to their new places. Only the others fade,
  // and the content below slides along instead of jumping.
  let moving=[];
  function rearrange(items,change,frame) {
    if(still() || dialog.open || !track.animate) {change();return;}
    const host=items[0].closest('section'), below=[...$$('main > section'),$('footer')];
    const later=[...host.querySelectorAll('.oss-more, .oss-review'),...below.slice(below.indexOf(host)+1)];
    const look=()=>{
      const clip=frame && !all && !compact.matches ? frame.getBoundingClientRect() : {left:0,right:innerWidth};
      return items.map(item=>{
        const r=item.getBoundingClientRect();
        return {r,seen:r.width>0 && r.bottom>0 && r.top<innerHeight && r.right>clip.left+1 && r.left<clip.right-1};
      });
    };
    const was=look(), tops=later.map(el=>el.getBoundingClientRect().top);
    moving.forEach(run=>run.cancel());
    moving=[];
    change();
    const now=look();
    const play=(el,frames,options)=>{
      const run=el.animate(frames,{fill:'backwards',...options});
      moving.push(run);
      return run;
    };
    // New cards wait only for the ones that leave the same place.
    let order=was.some((a,i)=>a.seen && !now[i].seen) ? 2 : 1;
    items.forEach((item,i)=>{
      const a=was[i], b=now[i];
      if(a.seen && b.seen) {
        const k=a.r.width/b.r.width, x=a.r.left-b.r.left, y=a.r.top-b.r.top;
        if(Math.abs(x)+Math.abs(y)>1 || Math.abs(k-1)>.01)
          play(item,[{transformOrigin:'0 0',transform:`translate(${x}px,${y}px) scale(${k})`},{transformOrigin:'0 0',transform:'none'}],{duration:380,easing:SHEET});
      } else if(b.seen) {
        play(item,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:280,delay:order++*35,easing:OUT});
      } else if(a.seen) {
        const ghost=picture(item);
        ghost.classList.add('ghost');
        ghost.style.cssText=`left:${a.r.left}px;top:${a.r.top}px;width:${a.r.width}px;height:${a.r.height}px`;
        item.parentElement.append(ghost);
        const run=play(ghost,[{opacity:1},{opacity:0}],{duration:110,easing:'ease',fill:'both'});
        run.onfinish=run.oncancel=()=>ghost.remove();
      }
    });
    later.forEach((el,i)=>{
      const y=tops[i]-el.getBoundingClientRect().top;
      if(Math.abs(y)>1)play(el,[{transform:`translateY(${y}px)`},{transform:'none'}],{duration:380,easing:SHEET});
    });
  }
  $('#grid').onclick = () => rearrange(cards,()=>{
    all = !all;
    section.classList.toggle('all',all);
    $('#grid').setAttribute('aria-pressed',String(all));
    track.scrollLeft=0;
    updateTrack();
  },track);
  // On phones the open source list starts with four projects.
  const oss=$('#opensource'), more=$('.oss-more');
  if(more)more.onclick=()=>{
    const open=!oss.classList.contains('all'), y=more.getBoundingClientRect().top;
    rearrange($$('.oss-card'),()=>{
      oss.classList.toggle('all',open);
      more.setAttribute('aria-expanded',String(open));
      // Closing keeps the button under the finger that pressed it.
      if(!open)scrollBy({top:more.getBoundingClientRect().top-y,behavior:'instant'});
    });
    if(open)oss.querySelector('.oss-card:nth-child(5) a').focus({preventScroll:true});
  };
  // Native touch scrolling, plus click-and-drag for mice.
  let drag=null;
  track.addEventListener('dragstart',e=>e.preventDefault());
  track.addEventListener('pointerdown',e=>{
    if(all || compact.matches || e.pointerType!=='mouse' || e.button!==0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    drag={id:e.pointerId,x:e.clientX,start:track.scrollLeft,moved:false};
  });
  track.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId || !(e.buttons&1))return;
    const diff=e.clientX-drag.x;
    if(!drag.moved && Math.abs(diff)<7) return;
    if(!drag.moved) {
      drag.moved=true;
      track.setPointerCapture(e.pointerId);
      track.classList.add('dragging');
    }
    track.scrollLeft=drag.start-diff;
  });
  function settle(e){
    if(!drag || drag.id!==e.pointerId)return;
    const {moved,start}=drag;
    drag=null;
    if(!moved)return;
    const delta=track.scrollLeft-start;
    const step=stepSize()||1;
    const n=Math.abs(delta)>step*.15 && Math.abs(delta)<step*.5 ?
      Math.round(start/step)+Math.sign(delta):Math.round(track.scrollLeft/step);
    track.classList.remove('dragging');
    go(n);
  }
  track.addEventListener('pointerup',settle);
  track.addEventListener('pointercancel',settle);
  track.addEventListener('lostpointercapture',settle);
  track.addEventListener('scroll',updateTrack,{passive:true});
  new ResizeObserver(updateTrack).observe(track);
  track.addEventListener('keydown',event=>{
    if(all || compact.matches || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    const i=cards.indexOf(event.target.closest('.project'))+(event.key==='ArrowLeft'?-1:1);
    if (!cards[i]) return;
    event.preventDefault();
    cards[i].querySelector('a').focus({preventScroll:true});
    go(i);
  });
  // Fits the original image first. Subsequent zooms keep the same point in view.
  function bindMap() {
    const find=s=>copy.querySelector(s);
    const map = find('.map'), img = find('.map img'), scale = find('.map-actions output');
    const smaller = find('.smaller'), larger = find('.larger'), fit = find('.fit');
    const levels = [1,2,4,8,16];
    let level=0;
    function show(n, x=map.clientWidth/2, y=map.clientHeight/2) {
      const r=map.getBoundingClientRect(), old=img.getBoundingClientRect();
      const fx=old.width?(x+r.left-old.left)/old.width:.5;
      const fy=old.height?(y+r.top-old.top)/old.height:.5;
      level=Math.max(0,Math.min(levels.length-1,n));
      const base=Math.min(map.offsetWidth,map.offsetHeight*5640/4377);
      const width=level===levels.length-1 ? 5640 : Math.floor(base*levels[level]);
      img.style.width=width+'px';
      map.classList.toggle('zoomed',level>0);
      const after=img.getBoundingClientRect();
      map.scrollLeft+=after.left-r.left+fx*after.width-x;
      map.scrollTop+=after.top-r.top+fy*after.height-y;
      if (!level) map.scrollTo(0,0);
      smaller.disabled=level===0;
      larger.disabled=level===levels.length-1;
      fit.disabled=level===0;
      scale.textContent=(level===0?'1':new Intl.NumberFormat(english?'en':'pt-BR',{maximumFractionDigits:1}).format(width/base))+'×';
    }
    smaller.onclick=()=>show(level-1);
    larger.onclick=()=>show(level+1);
    fit.onclick=()=>show(0);
    map.onkeydown=e=>{
      if (['+','=','-','0'].includes(e.key)) {
        e.preventDefault();
        show(e.key==='0'?0:level+(e.key==='-'?-1:1));
      }
    };
    map.ondblclick=e=>{
      const rect=map.getBoundingClientRect();
      show(level===levels.length-1?0:level+1,e.clientX-rect.left,e.clientY-rect.top);
    };
    map.onpointerdown=e=>{
      if (!level || e.pointerType!=='mouse' || e.button!==0 || e.target!==img) return;
      const x=e.clientX+map.scrollLeft, y=e.clientY+map.scrollTop;
      map.setPointerCapture(e.pointerId);
      map.onpointermove=move=>map.scrollTo(x-move.clientX,y-move.clientY);
      map.onlostpointercapture=()=>{map.onpointermove=null;};
    };
    const resize=new ResizeObserver(()=>show(level));
    resize.observe(map,{box:'border-box'});
    show(0);
    return ()=>resize.disconnect();
  }

  let active=-1, releaseMap, shareTimer, session, source;
  function pageURL(hash,params={}){
    const url=new URL(location.pathname,location.origin);
    if(english)url.searchParams.set('lang','en');
    for(const [key,value] of Object.entries(params))url.searchParams.set(key,value);
    url.hash=hash;
    return url;
  }
  let scenario={};
  const caseURL = (index) => {
    return pageURL(cards[index].id);
  };
  function clearShare() {
    clearTimeout(shareTimer);
    $('#share').classList.remove('done');
    $('#link-status').textContent='';
  }
  $('#share').onclick=async()=>{
    clearShare();
    const index=active;
    const url=pageURL(cards[index].id,scenario);
    try {
      await navigator.clipboard.writeText(url.href);
      if(active!==index) return;
      $('#share').classList.add('done');
      const message=document.createElement('span');
      message.textContent=english?'Project link copied':'Link do projeto copiado';
      $('#link-status').replaceChildren(message);
      shareTimer=setTimeout(clearShare,2300);
    } catch {
      const input=document.createElement('input');
      input.readOnly=true;
      input.value=url.href;
      input.setAttribute('aria-label',english?'Project link':'Link do projeto');
      $('#link-status').replaceChildren(input);
      input.focus();
      input.select();
    }
  };

  // The sheet grows out of its card and goes back to it. On phones it slides
  // from the bottom edge. Interrupting a movement continues from where it is.
  const narrow=matchMedia('(max-width:700px)');
  let journey=[], leaving=false, lifted=-1, face=null;
  function halt() {
    journey.forEach(run=>{run.onfinish=null;run.cancel();});
    journey=[];
    face?.remove();
    face=null;
  }
  function setLeaving(value) {
    leaving=value;
    dialog.toggleAttribute('data-leaving',value);
  }
  // The card that became the sheet leaves its place empty.
  function lift(i) {
    lifted=i;
    cards.forEach((card,n)=>card.classList.toggle('lifted',n===i));
  }
  function cardBox(i) {
    const r=cards[i].getBoundingClientRect(), view=all?{left:0,right:innerWidth}:track.getBoundingClientRect();
    return r.width && r.bottom>0 && r.top<innerHeight && r.right>view.left+8 && r.left<view.right-8 ? r : null;
  }
  // Not every browser animates the backdrop. There it changes at once.
  function dim(frames,options) {
    try {return [dialog.animate(frames.map(opacity=>({opacity})),{...options,pseudoElement:'::backdrop'})];}
    catch {return [];}
  }
  const shade=()=>getComputedStyle(dialog,'::backdrop').opacity || 1;
  // The sheet always opens and closes, even where a movement cannot run.
  function travel(out) {
    try {move(out);}
    catch {
      halt();
      if(out)dialog.close();
    }
  }
  function move(out) {
    const style=getComputedStyle(dialog), veil=shade();
    const here=journey.length ? {transform:style.transform,opacity:style.opacity} : {};
    if(journey.length && style.clipPath!=='none')here.clipPath=style.clipPath;
    const cover=face ? getComputedStyle(face).opacity : 0, ink=face ? getComputedStyle(face.querySelector('h3')).opacity : 0;
    const size=face ? getComputedStyle(face.firstChild).transform : '';
    halt();
    const sheet=dialog.getBoundingClientRect(), card=!narrow.matches && lifted===active ? cardBox(active) : null;
    let there, rest={transform:'none',opacity:1}, time, growth;
    if(narrow.matches) {
      there={transform:'translateY(100%)',opacity:1};
      time=out?280:420;
    } else if(card) {
      const across=card.width/sheet.width, down=card.height/sheet.height;
      const k=Math.max(across,down), wide=card.width/k, high=card.height/k;
      there={transform:`translate(${card.left-sheet.left}px,${card.top-sheet.top}px) scale(${k})`,opacity:1,
        clipPath:`inset(0px ${sheet.width-wide}px ${sheet.height-high}px 0px round ${28/k}px)`};
      rest.clipPath=`inset(0px 0px 0px 0px round ${parseFloat(style.borderTopLeftRadius)}px)`;
      time=out?300:440;
      // While it is small, the sheet wears the face of the card.
      face=document.createElement('div');
      face.className='face';
      const image=picture(cards[active]);
      image.classList.remove('lifted');
      image.style.cssText=`width:${card.width}px;height:${card.height}px`;
      face.style.cssText=`top:${dialog.scrollTop}px;height:${sheet.height}px`;
      // It grows with the opening, so that no edge of the sheet shows beside it.
      growth=[`scale(${1/k})`,`scale(${1/Math.min(across,down)})`];
      face.append(image);
      dialog.append(face);
    } else {
      there={transform:'translate(2%,calc(2% + 14px)) scale(.96)',opacity:0};
      time=out?170:240;
    }
    const fill=out?'forwards':'none';
    journey=[
      dialog.animate(out?[{...rest,...here},there]:[there,rest],{duration:time,easing:SHEET,fill}),
      ...dim([out?veil:0,out?0:1],{duration:out?time:Math.min(time,320),easing:'ease',fill})
    ];
    // Words never overlap: those that leave go first, then the colour changes under them.
    if(face)journey.push(face.firstChild.animate(out?[{transform:size||growth[1]},{transform:growth[0]}]:[{transform:growth[0]},{transform:growth[1]}],{duration:time,easing:SHEET,fill:'both'}),
      face.animate([{opacity:out?cover:1},{opacity:out?1:0}],{duration:out?110:150,delay:out?0:70,easing:'ease',fill:'both'}),
      ...[...face.querySelectorAll('.poster > *')].map(x=>x.animate([{opacity:out?ink:1},{opacity:out?1:0}],{duration:out?130:90,delay:out?100:0,easing:'ease',fill:'both'})));
    journey[0].onfinish=()=>{
      if(out) {lift(-1);dialog.close();}
      halt();
    };
  }
  // Between two projects, the old panel leaves as the new one arrives beside it.
  function turnPage(direction) {
    const panel=$('.case-panel'), sheet=dialog.getBoundingClientRect(), height=dialog.offsetHeight;
    const old=picture(panel), holder=document.createElement('div');
    const fields=panel.querySelectorAll('input');
    old.querySelectorAll('input').forEach((x,n)=>{x.value=fields[n].value;});
    const look=getComputedStyle(dialog), visual=$('.case-visual'), art=$('.case-art img');
    for(const name of ['--tint','--sky','--sky2'])old.style.setProperty(name,look.getPropertyValue(name));
    old.querySelector('.case-visual').style.cssText=`flex:none;width:${visual.offsetWidth}px;margin-right:${getComputedStyle(visual).marginRight}`;
    old.querySelector('.case-art img').style.cssText=`width:${art.offsetWidth}px;height:${art.offsetHeight}px`;
    old.style.top=panel.getBoundingClientRect().top-sheet.top+'px';
    holder.className='page';
    holder.append(old);
    return ready=>{
      dialog.append(holder);
      const slide=(el,frames,options)=>{const run=el.animate(frames,options);pages.push(run);return run;};
      const parts=el=>el.querySelectorAll('.case-art > *, .case-body');
      for(const x of parts(old))slide(x,[{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-14*direction}px)`}],{duration:90,easing:'ease-out',fill:'forwards'});
      for(const x of parts(panel))slide(x,[{opacity:0,transform:`translateX(${20*direction}px)`},{opacity:1,transform:'none'}],{duration:240,delay:70,easing:OUT,fill:'backwards'});
      const tint=slide($('.case-art'),[{opacity:0},{opacity:1}],{duration:200,easing:'ease'});
      tint.onfinish=tint.oncancel=()=>holder.remove();
      ready.then(()=>{
        const next=dialog.offsetHeight;
        if(dialog.open && Math.abs(next-height)>1)slide(dialog,[{height:height+'px'},{height:next+'px'}],{duration:300,easing:SHEET});
      });
    };
  }
  let pages=[];
  function renderCase(i,switching=false) {
    setLeaving(false);
    pages.forEach(run=>run.cancel());
    pages=[];
    dialog.querySelectorAll('.page').forEach(old=>old.remove());
    const turning=!switching && dialog.open && active!==-1 && i!==active && !still() && dialog.animate;
    if(turning && journey.length)halt();
    const turn=turning ? turnPage(i===(active+1)%cards.length?1:-1) : null;
    const previous=switching?session?.capture?.():undefined;
    const offset=switching?dialog.scrollTop:0;
    session=null;
    scenario={};
    const options=Object.fromEntries(new URL(location.href).searchParams);
    releaseMap?.();
    releaseMap=null;
    clearShare();
    const item=cards[i];
    active=i;
    if(lifted!==-1)lift(i);
    const title=item.querySelector('h3').textContent;
    const link=item.querySelector('.poster');
    const art=$('.case-art img');
    dialog.className=item.id;
    art.src=item.querySelector('img').getAttribute('src');
    $('.case-art .category').textContent=item.querySelector('.category').textContent;
    $('#case-title').textContent=title;
    $('#source-code').href=link.href;
    const github=link.host==='github.com';
    $('#source-code').setAttribute('aria-label',(english?'View '+title+' on ':'Ver '+title+' no ')+(github?'GitHub':'Hugging Face'));
    $('#source-code use').setAttribute('href',github?'#i-github':'#i-code');
    $('#case-number').textContent=(i+1)+' / '+cards.length;
    for(const b of $$('.case-bar button, .case-bar a')) b.title=b.getAttribute('aria-label');
    copy.replaceChildren(item.querySelector('template').content.cloneNode(true));
    translate(copy);
    const opening=!dialog.open;
    if(opening)dialog.showModal();
    dialog.scrollTop=0;
    dialog.scrollLeft=0;
    if(compact.matches && i>2 && !all) $('#grid').click();
    const box=copy.querySelector('.lab');
    const save=params=>{
      if(!box.isConnected || !dialog.open || location.hash!=='#'+item.id)return;
      scenario=params;
      const url=pageURL(item.id,params);
      if(url.href!==location.href)history.replaceState(history.state,'',url);
    };
    // Use only validated public scenarios for both deep links and copying,
    // including when the data is still on its way.
    save(window.labScenario(item.id,options));
    const warm=window.labReady(item.id);
    const ready=window.openLab(box,item.id,english,options,save).then(api=>{
      if(!box.isConnected || !dialog.open)return;
      session=api;
      if(previous!==undefined)api?.restore?.(previous);
      if(switching)dialog.scrollTop=offset;
    });
    if(copy.querySelector('.network')) releaseMap=bindMap();
    if(opening && !still() && dialog.animate) {
      if(!narrow.matches && source?.closest('.project')===item)lift(i);
      // With the data at hand the sheet already has its final height here.
      if(warm)ready.then(()=>{if(dialog.open && active===i && !leaving)travel(false);});
      else travel(false);
    }
    turn?.(ready);
    document.dispatchEvent(new Event('motionchange'));
  }
  function moveCase(step) {
    const next=(active+step+cards.length)%cards.length;
    history.replaceState(history.state,'',caseURL(next));
    renderCase(next);
  }
  $('#next-case').onclick=()=>moveCase(1);
  $('#back-case').onclick=()=>moveCase(-1);
  dialog.addEventListener('keydown', e=>{
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('.map, .lab, input, select, textarea')) return;
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      moveCase(e.key==='ArrowRight'?1:-1);
    }
  });
  const hover=matchMedia('(hover:hover) and (pointer:fine)');
  track.addEventListener('pointermove',event=>{
    if (!hover.matches || still() || drag?.moved) return;
    const poster=event.target.closest('.poster');
    if(!poster)return;
    const rect=poster.getBoundingClientRect();
    poster.style.setProperty('--px',(event.clientX-rect.left)+'px');
    poster.style.setProperty('--py',(event.clientY-rect.top)+'px');
  },{passive:true});
  const projectIndex=()=>cards.findIndex(card=>location.hash==='#'+card.id);
  let returning=null;
  function restoreLink(link){
    if(!link)return;
    returning=link;
    requestAnimationFrame(()=>{
      if(!dialog.open && returning===link){
        link.focus({preventScroll:true});
        const r=link.getBoundingClientRect(), floor=innerHeight-(innerWidth<=780?90:0);
        // A keyboard needs the whole link in view. A pointer finds the page where it left it.
        const lost=document.documentElement.classList.contains('keys') ? r.bottom>floor || r.top<80 : r.bottom<80 || r.top>floor;
        if(lost)link.scrollIntoView({block:'center',behavior:'instant'});
      }
      returning=null;
    });
  }
  function syncProject(){
    const i=projectIndex();
    const note=$$('.essay').find(el=>'#'+el.id===location.hash);
    if(note){
      note.open=true;
      if(!returning && !note.contains(document.activeElement) && (!source || !note.contains(source))) requestAnimationFrame(()=>note.scrollIntoView({behavior:'instant',block:'start'}));
    }
    if(i===-1) {
      if(dialog.open)dismiss();
    } else if(leaving && i===active) {
      setLeaving(false);
      halt();
    } else if(i!==active || !dialog.open) {
      if (!dialog.open && !all && !compact.matches) track.scrollLeft=stepSize()*i;
      renderCase(i);
    }
  }
  for (const link of $$('.poster,.to-case')) {
    const i=cards.findIndex(card=>card===link.closest('.project') || '#'+card.id===link.hash);
    link.setAttribute('aria-haspopup','dialog');
    // The data is ready by the time the link is pressed.
    link.addEventListener('pointerenter',()=>window.labWarm(),{once:true});
    link.addEventListener('click',event=>{
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal)return;
      event.preventDefault();
      source=link;
      history.pushState({fromGallery:true},'',caseURL(i));
      renderCase(i);
    });
  }
  for(const note of $$('.essay')){
    note.addEventListener('toggle',()=>{
      if(dialog.open)return;
      if(note.open && location.hash!=='#'+note.id && note.contains(document.activeElement))
        history.replaceState(null,'',pageURL(note.id));
      else if(!note.open && location.hash==='#'+note.id)history.replaceState(null,'',pageURL('notas'));
    });
  }
  dialog.addEventListener('click',e=>{
    const link=e.target.closest('.to-note');
    if(!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    e.preventDefault();
    swap(()=>{
      source=null;
      history.replaceState(null,'',pageURL(link.hash));
      dialog.close();
      syncProject();
      const note=document.querySelector(link.hash);
      note.scrollIntoView({behavior:'instant',block:'start'});
      note.querySelector('summary').focus({preventScroll:true});
    });
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    releaseMap?.();
    releaseMap=null;
    const old=active;
    active=-1;
    clearShare();
    copy.replaceChildren();
    document.dispatchEvent(new Event('motionchange'));
    if(!compact.matches && !all && old>=0 && !source?.closest(".essay")){
      const card=(source?.closest('.project')||cards[old]).getBoundingClientRect();
      const viewport=track.getBoundingClientRect();
      if(card.left<viewport.left-1 || card.right>viewport.right+1) {
        track.scrollTo({left:stepSize()*cards.indexOf(source?.closest('.project') || cards[old]),behavior:'instant'});
      }
    }
    const trigger=source;
    source=null;
    session=null;
    if(projectIndex()!==-1) {
      if(history.state?.fromGallery){
        returning=trigger;
        addEventListener('popstate',()=>{
          history.replaceState(null,'',pageURL(location.hash));
          restoreLink(trigger);
        },{once:true});
        history.back();
      }
      else {
        history.replaceState(null,'',pageURL('projetos'));
        section.scrollIntoView({behavior:'instant'});
        restoreLink(cards[old].querySelector('a'));
      }
    } else restoreLink(trigger);
  });
  // Closing follows the opening path backwards. With a keyboard it is immediate.
  function dismiss() {
    if(leaving)return;
    if(still() || !dialog.animate) {dialog.close();return;}
    setLeaving(true);
    travel(true);
  }
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();dismiss();};
  // The system's back gesture arrives as a cancel event.
  dialog.addEventListener('cancel',e=>{
    if(e.target!==dialog || still())return;
    e.preventDefault();
    dismiss();
  });
  dialog.addEventListener('close',()=>{setLeaving(false);halt();lift(-1);});
  // At the top of its content, the phone sheet follows a finger that pulls it down.
  let pull=null;
  dialog.addEventListener('touchstart',e=>{
    pull=null;
    if(!narrow.matches || still() || leaving || e.touches.length!==1 || dialog.scrollTop>0 || e.target.closest('.map, input'))return;
    pull={x:e.touches[0].clientX,y:e.touches[0].clientY,at:e.timeStamp,down:0,speed:0,on:false};
  },{passive:true});
  dialog.addEventListener('touchmove',e=>{
    if(!pull)return;
    const x=e.touches[0].clientX-pull.x, y=e.touches[0].clientY-pull.y;
    if(!pull.on) {
      if(Math.hypot(x,y)<4)return;
      if(y<=0 || Math.abs(x)>y || !e.cancelable) {pull=null;return;}
      pull.on=true;
      halt();
      const drag={duration:1000,fill:'both',easing:'linear'};
      journey=[dialog.animate([{transform:'none'},{transform:'translateY(100%)'}],drag),...dim([1,0],drag)];
      journey.forEach(run=>run.pause());
    }
    e.preventDefault();
    const down=Math.max(0,y), passed=Math.max(1,e.timeStamp-pull.at);
    pull.speed=(down-pull.down)/passed;
    pull.down=down;
    pull.at=e.timeStamp;
    journey.forEach(run=>{run.currentTime=Math.min(999,down/dialog.offsetHeight*1000);});
  },{passive:false});
  function release(e) {
    const last=pull;
    pull=null;
    if(!last?.on)return;
    if(e.type==='touchend' && (last.down>dialog.offsetHeight*.28 || last.speed>.5 && e.timeStamp-last.at<90)) {dismiss();return;}
    const from=getComputedStyle(dialog).transform, veil=shade();
    halt();
    journey=[dialog.animate([{transform:from},{transform:'none'}],{duration:260,easing:SHEET}),...dim([veil,1],{duration:260,easing:'ease'})];
    journey[0].onfinish=halt;
  }
  dialog.addEventListener('touchend',release);
  dialog.addEventListener('touchcancel',release);
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss();
  });
  addEventListener('popstate',syncProject);
  addEventListener('hashchange',syncProject);
  if(dialog.showModal)syncProject();

  let previous;
  function highlight() {
    let i=0;
    sections.forEach((section,n)=>{ if(section.getBoundingClientRect().top<=innerHeight*.36)i=n; });
    if(scrollY+innerHeight >= document.documentElement.scrollHeight-4)i=sections.length-1;
    if(previous===i) return;
    nav.forEach(a=>a.removeAttribute('aria-current'));
    nav[i].setAttribute('aria-current','location');
    previous=i;
  }
  highlight();
  addEventListener('scroll',highlight,{passive:true});
  addEventListener('resize',highlight,{passive:true});
  let timer;
  $('#copy').onclick=async()=>{
    const email=$('.email a');
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(email.textContent);
      $('#copy').classList.add('done');
      $('#notice').textContent=english?'Email copied':'E-mail copiado';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(email);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $('#notice').textContent=english?'Email selected. Copy it to your clipboard.':'E-mail selecionado. Use a opção Copiar.';
    }
    timer=setTimeout(()=>{ $('#copy').classList.remove('done'); $('#notice').textContent=''; },3200);
  };
})();
