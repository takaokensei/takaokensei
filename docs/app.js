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
  }
  function language() {
    document.documentElement.lang = english ? 'en' : 'pt-BR';
    document.title = english ? 'Cauã Vitor — Applied AI & NLP' : 'Cauã Vitor — IA aplicada e NLP';
    translate(document);
    $('#notice').textContent = '';
    $('.newslens .poster img').src = artwork(english?'./assets/newslens.svg?v=5':'./assets/newslens-pt.svg?v=5');
    motionLabel();
  }
  $('.lang').onclick = () => {
    english = !english;
    const url = new URL(location.href);
    if (english) url.searchParams.set('lang','en');
    else url.searchParams.delete('lang');
    history.replaceState(history.state,'',url);
    language();
    updateTrack();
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
    if(all) return;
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
    if(all)$('#range').textContent=english?'All six projects':'Todos os seis projetos';
    cards.forEach(card=>card.getAnimations?.().forEach(anim=>anim.cancel()));
    if(all && !still() && track.animate) {
      cards.forEach((card,index)=>{
        card.animate([{opacity:.68,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
          {duration:235,delay:(index%3)*36,fill:'backwards',easing:'cubic-bezier(.23,1,.32,1)'});
      });
    }
    updateTrack();
  };
  // Native touch scrolling, plus click-and-drag for mice.
  let drag=null;
  track.addEventListener('dragstart',e=>e.preventDefault());
  track.addEventListener('pointerdown',e=>{
    if(all || e.pointerType!=='mouse' || e.button!==0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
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
    if(all || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    const i=cards.indexOf(event.target.closest('.project'))+(event.key==='ArrowLeft'?-1:1);
    if (!cards[i]) return;
    event.preventDefault();
    cards[i].querySelector('a').focus({preventScroll:true});
    go(i);
  });
  // Values come from the recorded experiments.
  function bindChart() {
    const control = $('.comparison');
    const buttons = $$('.segments button');
    const formatter = new Intl.NumberFormat(english ? 'en' : 'pt-BR', {maximumFractionDigits:2});
    function select(metric) {
      const accuracy = metric === 1;
      const values = accuracy ? [100,96.8] : [2.23,.08];
      control.classList.toggle('accuracy',accuracy);
      buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === metric)));
      $$('.measure').forEach((row,i) => {
        row.querySelector('strong').textContent = formatter.format(values[i]) + (accuracy ? '%' : ' s');
        row.style.setProperty('--value', values[i]/values[0]);
      });
      $('.finding').textContent = accuracy ?
        (english ? 'TF-IDF lost 3.2 percentage points in test accuracy.' : 'Com TF-IDF, a acurácia no teste caiu 3,2 pontos percentuais.') :
        (english ? 'With TF-IDF, the service started almost 28 times faster.' : 'Com TF-IDF, o serviço iniciou quase 28 vezes mais rápido.');
    }
    buttons.forEach((button, i) => {
      button.onclick = () => select(i);
      button.onkeydown = e => {
        if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
        e.preventDefault();
        buttons[1-i].focus();
        select(1-i);
      };
    });
    select(0);
  }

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

  let active=-1, releaseMap, shareTimer;
  const caseURL = (index) => {
    const url=new URL(location.href);
    url.hash=cards[index].id;
    return url;
  };
  function clearShare() {
    clearTimeout(shareTimer);
    $('#share').classList.remove('done');
    $('#link-status').textContent='';
  }
  $('#share').onclick=async()=>{
    clearShare();
    const index=active;
    const url=caseURL(index);
    url.search=english?'?lang=en':'';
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

  function renderCase(i) {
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
    $('#source-code').setAttribute('aria-label',english?'View '+title+' on GitHub':'Ver '+title+' no GitHub');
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
    if($('.comparison')) bindChart();
    if($('.network')) releaseMap=bindMap();
    panelMotion?.cancel();
    if(prior!==-1 && !still() && $('.case-panel').animate) {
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
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('.map, .segments, input')) return;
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
  function syncProject(){
    const i=projectIndex();
    if(i===-1) {
      if(dialog.open)dialog.close();
    } else if(i!==active || !dialog.open) {
      if (!dialog.open && !all) track.scrollLeft=stepSize()*i;
      renderCase(i);
    }
  }
  for (const [i,card] of cards.entries()) {
    const link=card.querySelector('.poster');
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      history.pushState({fromGallery:true},'',caseURL(i));
      renderCase(i);
    });
  }
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    releaseMap?.();
    releaseMap=null;
    const old=active;
    active=-1;
    clearShare();
    copy.replaceChildren();
    document.dispatchEvent(new Event('motionchange'));
    if(!all && old>=0){
      const card=cards[old].getBoundingClientRect();
      const viewport=track.getBoundingClientRect();
      if(card.left<viewport.left-1 || card.right>viewport.right+1) {
        track.scrollTo({left:stepSize()*old,behavior:'instant'});
      }
    }
    if(old>=0 && !all && projectIndex()!==-1) cards[old].querySelector('a').focus({preventScroll:true});
    if(projectIndex()!==-1) {
      if(history.state?.fromGallery) history.back();
      else {
        history.replaceState(null,'','#projetos');
        section.scrollIntoView({behavior:'instant'});
        cards[old].querySelector('a').focus({preventScroll:true});
      }
    }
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
