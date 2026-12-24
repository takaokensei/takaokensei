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
  let panelMotion=null;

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
  $('#theme').onclick=()=>{
    const next=night()?'light':'dark';
    document.documentElement.dataset.theme=next;
    try {localStorage.setItem('portfolio:theme',next);}catch{}
    themeLabel();
    document.dispatchEvent(new Event('motionchange'));
  };
  system.addEventListener('change',themeLabel);
  function language() {
    document.documentElement.lang = english ? 'en' : 'pt-BR';
    document.title = english ? 'Cauã Vitor — Applied AI & Machine Learning' : 'Cauã Vitor — IA aplicada e machine learning';
    translate(document);
    themeLabel();
    $$('.cv-link').forEach(a=>a.href='./assets/caua-vitor-'+(english?'en':'pt')+'.pdf?v=ae240cd9');
    $('#notice').textContent = '';
    motionLabel();
  }
  $('.lang').onclick = $('#case-lang').onclick = () => {
    english = !english;
    const url = new URL(location.href);
    if (english) url.searchParams.set('lang','en');
    else url.searchParams.delete('lang');
    history.replaceState(history.state,'',url);
    language();
    updateTrack();
    if(dialog.open)renderCase(active,true);
  };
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
  $('#grid').onclick = () => {
    all = !all;
    section.classList.toggle('all',all);
    $('#grid').setAttribute('aria-pressed',String(all));
    track.scrollLeft=0;
    cards.forEach(card=>card.getAnimations?.().forEach(anim=>anim.cancel()));
    if(all && !still() && track.animate) {
      cards.forEach((card,index)=>{
        card.animate([{opacity:.68,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
          {duration:235,delay:(index%3)*36,fill:'backwards',easing:'cubic-bezier(.23,1,.32,1)'});
      });
    }
    updateTrack();
  };
  // On phones the open source list starts with four projects.
  const oss=$('#opensource'), more=$('.oss-more');
  if(more)more.onclick=()=>{
    const open=oss.classList.toggle('all');
    more.setAttribute('aria-expanded',String(open));
    if(open)oss.querySelector('.oss-card:nth-child(5) a').focus({preventScroll:true});
    else more.scrollIntoView({block:'center',behavior:'instant'});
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
    const map = $('.map'), img = $('.map img');
    const smaller = $('.smaller'), larger = $('.larger'), fit = $('.fit');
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
      $('.map-actions output').textContent=(level===0?'1':new Intl.NumberFormat(english?'en':'pt-BR',{maximumFractionDigits:1}).format(width/base))+'×';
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

  function renderCase(i,switching=false) {
    const previous=switching?session?.capture?.():undefined;
    const offset=switching?dialog.scrollTop:0;
    session=null;
    scenario={};
    const options=Object.fromEntries(new URL(location.href).searchParams);
    releaseMap?.();
    releaseMap=null;
    clearShare();
    const item=cards[i], prior=active;
    active=i;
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
    if(!dialog.open) {
      const r=item.getBoundingClientRect();
      const origin=history.state?.fromGallery && !still();
      dialog.style.setProperty('--from-x',(origin?(r.left+r.width/2-innerWidth/2)*.1:0)+'px');
      dialog.style.setProperty('--from-y',(origin?(r.top+r.height/2-innerHeight/2)*.12:14)+'px');
      dialog.showModal();
    }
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
    window.openLab(box,item.id,english,options,save).then(api=>{
      if(!box.isConnected || !dialog.open)return;
      session=api;
      if(previous!==undefined)api?.restore?.(previous);
      if(switching)dialog.scrollTop=offset;
    });
    if($('.network')) releaseMap=bindMap();
    panelMotion?.cancel();
    if(!switching && prior!==-1 && !still() && $('.case-panel').animate) {
      const direction=i===(prior+1)%cards.length?1:-1;
      panelMotion=$('.case-panel').animate([{opacity:.68,transform:'translateX('+direction*16+'px)'},{opacity:1,transform:'none'}],{duration:200,easing:'cubic-bezier(.23,1,.32,1)'});
    }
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
        const r=link.getBoundingClientRect();
        if(r.bottom>innerHeight-(innerWidth<=780?90:0) || r.top<80)
          link.scrollIntoView({block:'center',behavior:'instant'});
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
      if(dialog.open)dialog.close();
    } else if(i!==active || !dialog.open) {
      if (!dialog.open && !all && !compact.matches) track.scrollLeft=stepSize()*i;
      renderCase(i);
    }
  }
  for (const link of $$('.poster,.to-case')) {
    const i=cards.findIndex(card=>card===link.closest('.project') || '#'+card.id===link.hash);
    link.setAttribute('aria-haspopup','dialog');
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
    source=null;
    history.replaceState(null,'',pageURL(link.hash));
    dialog.close();
    syncProject();
    document.querySelector(link.hash+' summary').focus({preventScroll:true});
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
  // Pointer dismissal follows the opening path. Escape and browser history remain instant.
  let leaving = null;
  function dismiss() {
    if (leaving) return;
    if(still() || !dialog.animate) { dialog.close(); return; }
    const mobile=matchMedia('(max-width:700px)').matches;
    const to=mobile?'translateY(2.4rem)':'translate(var(--from-x,0px),var(--from-y,14px)) scale(.955)';
    leaving=dialog.animate([{opacity:1,transform:'none'},{opacity:0,transform:to}],{
      duration:mobile?235:180,easing:mobile?'cubic-bezier(.32,.72,0,1)':'cubic-bezier(.23,1,.32,1)'
    });
    leaving.onfinish=()=>{leaving=null;dialog.close();};
  }
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();dismiss();};
  dialog.addEventListener('close',()=>{leaving?.cancel();leaving=null;});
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
