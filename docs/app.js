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
    $('.newslens .poster img').src = artwork(english?'./assets/newslens.svg':'./assets/newslens-pt.svg');
    motionLabel();
  }
  $('.lang').onclick = () => {
    english = !english;
    const url = new URL(location.href);
    if (english) url.searchParams.set('lang','en');
    else url.searchParams.delete('lang');
    history.replaceState(null,'',url);
    language();
  };
  function motionLabel() {
    const label = paused ? (english?'Play animations':'Reproduzir animações') : (english?'Pause animations':'Pausar animações');
    $('.motion').setAttribute('aria-label',label);
    $('.motion').title = label;
  }
  // Local SVG illustrations are isolated images. Their still versions keep
  // motion preferences and the page's pause control in sync.
  function artwork(src) {
    return src.replace(/(-still)?\.svg$/, paused || reduce.matches ? '-still.svg' : '.svg');
  }
  function setMotion() {
    document.body.classList.toggle('paused',paused);
    $$('.poster img, .case-art img').forEach(img => {
      const src = img.getAttribute('src');
      if (src !== artwork(src)) img.src = artwork(src);
    });
    motionLabel();
    document.dispatchEvent(new Event('motionchange'));
  }
  $('.motion').onclick = () => { paused = !paused; setMotion(); };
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
    $('#prev').disabled = track.scrollLeft <= 2;
    $('#next').disabled = track.scrollLeft >= end-3;
    $$('.dots span').forEach((s,i)=>s.classList.toggle('on',i===current));
  }
  function go(n) {
    track.scrollTo({left:Math.max(0,n)*stepSize(),behavior:reduce.matches?'instant':'smooth'});
  }
  $('#next').onclick = () => go(current+1);
  $('#prev').onclick = () => go(current-1);
  $('#grid').onclick = () => {
    all = !all;
    section.classList.toggle('all',all);
    $('#grid').setAttribute('aria-pressed',String(all));
    track.scrollLeft=0;
    updateTrack();
  };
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
  for (const card of cards) {
    const link = card.querySelector('a');
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      const img=card.querySelector('img');
      $('.case-art img').src=img.getAttribute('src');
      dialog.className=card.id;
      $('#case-title').textContent=card.querySelector('h3').textContent;
      copy.replaceChildren(card.querySelector('template').content.cloneNode(true));
      translate(copy);
      dialog.showModal();
      dialog.scrollTop=0;
    });
  }
  dialog.addEventListener('click', e=>{
    if(e.target !== dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });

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
