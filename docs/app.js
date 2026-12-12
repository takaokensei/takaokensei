(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const header = $('#top'), menu = $('#menu'), nav = $$('nav a');
  const sections = nav.map(a => $(a.hash));
  const dialog = $('dialog'), copy = $('#case-copy');
  const metrics = $$('.segments button');
  let english = new URL(location.href).searchParams.get('lang') === 'en';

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

  function chart(accuracy) {
    const values = accuracy ? [100, 96.8] : [2.23, .08];
    const format = new Intl.NumberFormat(english ? 'en' : 'pt-BR', { maximumFractionDigits: 2 });
    $('.chart').classList.toggle('accuracy', accuracy);
    metrics.forEach((b, i) => b.setAttribute('aria-pressed', String(i === Number(accuracy))));
    $$('.bar-item').forEach((row, i) => {
      row.querySelector('i').style.width = (values[i] / values[0] * 100) + '%';
      row.querySelector('strong').textContent = format.format(values[i]) + (accuracy ? '%' : ' s');
    });
  }
  metrics.forEach((button, i) => button.onclick = () => chart(i === 1));
  function language() {
    document.documentElement.lang = english ? 'en' : 'pt-BR';
    document.title = english ? 'Cauã Vitor — Applied AI and NLP research' : 'Cauã Vitor — IA aplicada e pesquisa em NLP';
    translate(document);
    chart($('.chart').classList.contains('accuracy'));
    $('#notice').textContent = '';
  }
  $('.lang').onclick = () => {
    const url = new URL(location.href);
    english = !english;
    if (english) url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    language();
  };
  language();

  const natal = new Intl.DateTimeFormat('pt-BR', {hour:'2-digit', minute:'2-digit', timeZone:'America/Fortaleza'});
  function clock() {
    const now = new Date();
    $('time').dateTime = now.toISOString();
    $('time').textContent = natal.format(now);
    setTimeout(clock, (60 - now.getSeconds()) * 1000);
  }
  clock();
  function toggle(open) {
    header.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.onclick = e => {
    const open = !header.classList.contains('open');
    toggle(open);
    if (open && e.detail === 0) nav[0].focus();
  };
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) toggle(false);
  });
  document.addEventListener('focusin', e => { if (!header.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  function highlight() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const idx = atEnd ? sections.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .32);
    header.classList.toggle('scrolled',scrollY > 24);
    nav.forEach((a,i) => {
      if (i === idx) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll',highlight,{passive:true});
  addEventListener('resize',() => { if (innerWidth > 680) toggle(false); highlight(); });
  highlight();

  $('#cite').onclick = () => {
    const panel = $('#citation');
    panel.hidden = !panel.hidden;
    $('#cite').setAttribute('aria-expanded',String(!panel.hidden));
  };
  function show(title, template, network = false) {
    dialog.classList.toggle('network',network);
    $('#case-title').textContent = title;
    copy.replaceChildren(template.content.cloneNode(true));
    translate(copy);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $$('.detail').forEach(b => b.onclick = () => {
    const project = b.closest('article');
    show(project.querySelector('h3,.mini-title strong').textContent, project.querySelector('template'));
  });
  $('.graph').onclick = () => {
    show('NewsGraph',$('#network'),true);
    const map = $('.scrollmap');
    // Touch uses native two-axis scrolling. Let mouse users drag the map as well.
    const image = map.querySelector('img');
    image.draggable = false;
    map.onpointerdown = e => {
      if (e.pointerType !== 'mouse' || e.button || e.target !== image || !map.classList.contains('large')) return;
      const x = e.clientX + map.scrollLeft;
      const y = e.clientY + map.scrollTop;
      map.setPointerCapture(e.pointerId);
      map.onpointermove = move => map.scrollTo(x - move.clientX, y - move.clientY);
      map.onlostpointercapture = () => { map.onpointermove = null; };
    };
    $('#zoom').onclick = () => {
      const large = map.classList.toggle('large');
      $('#zoom').setAttribute('aria-pressed', String(large));
      map.scrollTo((map.scrollWidth-map.clientWidth)/2, (map.scrollHeight-map.clientHeight)/2);
      if (large) map.focus({preventScroll:true});
    };
  };
  dialog.addEventListener('close', () => { if (!dialog.open) copy.replaceChildren(); });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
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
