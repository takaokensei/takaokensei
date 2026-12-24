/* Interactive, local experiments. Only predefined scenarios may enter a shared URL. */
(() => {
  'use strict';
  const cache = new Map(), loaded = new Set();
  function getData(file) {
    if(!cache.has(file)) cache.set(file,fetch('./assets/'+file+'.json?v=8',{referrerPolicy:'no-referrer'})
      .then(response=>{if(!response.ok)throw Error('data');return response.json();})
      .then(data=>{loaded.add(file);return data;})
      .catch(err=>{cache.delete(file);throw err;}));
    return cache.get(file);
  }
  const fileOf=id=>id==='jurix'?'jurix-data':['verbaflow','research-agent'].includes(id)?null:'results';
  window.labReady=id=>!fileOf(id)||loaded.has(fileOf(id));
  window.labWarm=()=>{for(const file of ['jurix-data','results'])getData(file).catch(()=>{});};
  const el=(tag,cls='',label='')=>{
    const x=document.createElement(tag);x.className=cls;x.textContent=label;return x;
  };
  const button=(text,cls,fn)=>{const x=el('button',cls,text);x.type='button';x.onclick=fn;return x;};
  const status=()=>{const x=el('p','lab-status');x.setAttribute('role','status');x.setAttribute('aria-atomic','true');return x;};
  function group(title,options,select) {
    const g=el('div','choices'),thumb=el('span','thumb');thumb.hidden=true;g.setAttribute('role','group');g.setAttribute('aria-label',title);
    const keys=options.map(([key,label])=>{
      const b=button(label,'',()=>select(key));b.dataset.key=key;return b;
    });
    thumb.setAttribute('aria-hidden','true');g.append(thumb,...keys);
    // One highlight glides between the options, as in a segmented control.
    const place=()=>{
      const on=keys.find(b=>b.getAttribute('aria-pressed')==='true');
      if(!on?.offsetWidth){thumb.hidden=true;return;}
      // Shown only after it is in place, so its first appearance does not glide.
      thumb.style.cssText=`width:${on.offsetWidth}px;height:${on.offsetHeight}px;transform:translate(${on.offsetLeft}px,${on.offsetTop}px)`;
      thumb.hidden=false;
    };
    g.pick=key=>{for(const b of keys)b.setAttribute('aria-pressed',String(b.dataset.key===key));place();};
    new ResizeObserver(place).observe(g);
    return g;
  }
  const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function highlight(container,str,needle){
    const i=needle?fold(str).indexOf(needle):-1;
    if(i<0)container.textContent=str;
    else container.append(str.slice(0,i),el('mark','',str.slice(i,i+needle.length)),str.slice(i+needle.length));
  }
  function link(href,label) {
    const a=el('a','doc',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';
    const arrow=el('span','','↗');arrow.setAttribute('aria-hidden','true');a.append(' ',arrow);return a;
  }
  window.labScenario=(id,p)=>{
    switch(id){
      case 'jurix': return ['260','pinturas','protocolo'].includes(p.example)?{example:p.example}:{};
      case 'research-agent': return {run:['1','2','3'].includes(p.run)?p.run:'3'};
      case 'newslens': return {limit:(/^\d(\.\d{1,2})?$/.test(p.limit)&&Number(p.limit)<=3?Number(p.limit):.1).toFixed(2)};
      case 'clustering': return {dataset:p.dataset==='20ng6'?'20ng6':'pt6',metric:p.metric==='nmi'?'nmi':'ari'};
      case 'newsgraph': return {records:p.records==='text'?'text':'full'};
      case 'verbaflow': return {step:['1','2','3'].includes(p.step)?p.step:'1'};
      default: return {};
    }
  };
  function jurix({box,t,options,save,data}){
    const samples=[['protocolo','protocolo'],['260','Art. 260'],['pinturas','pinturas']];
    const field=el('div','lookup'),input=el('input'),results=el('div','hits'),msg=status();
    input.type='search';input.placeholder=t('Ex. 260 ou pinturas','Try 260 or pinturas');
    input.autocomplete='off';input.maxLength=90;input.spellcheck=false;input.lang='pt-BR';
    input.setAttribute('aria-label',t('Buscar na amostra','Search the sample'));
    const reset=button(t('Limpar','Clear'),'plain',()=>{input.value='';run('');input.focus({preventScroll:true});});
    const chips=group(t('Consultas guiadas','Example searches'),samples,key=>{input.value=key;run(key);});
    field.append(input,reset);
    box.append(field,chips,msg,results);
    const tail=el('div','fine');
    tail.append(t('Amostra de 18 trechos conferidos. A busca é local e não cobre a lei inteira. ','18 verified excerpts in Portuguese. This local search covers only the sample. '),
      link(data.catalog,t('Edição de ','Edition dated ')+data.edition));
    box.append(tail);
    function run(value){
      const raw=fold(value.trim()).replace(/^art(?:igo|icle)?\.?\s*(?=[0-9])/,'').replace(/(\d)[º°]$/,'$1');
      const match=samples.find(([q])=>q===raw);
      chips.pick(match?.[0]);save(match?{example:match[0]}:{});
      const found=data.items.filter(x=>/^\d+$/.test(raw)?x.article===raw:fold(x.text).includes(raw));
      results.replaceChildren();
      msg.textContent=found.length===0?t('Nada encontrado na amostra. Tente outro termo.','No match in the sample. Try another term.'):
        found.length===1?t('1 trecho encontrado','1 matching excerpt'):found.length+t(' trechos encontrados',' matching excerpts');
      for(const item of found){
        const row=el('article','excerpt'),bar=el('div','cite'),p=el('p');
        bar.append(el('strong','','Art. '+item.article+(+item.article<10?'º':'')),link(data.source+'#page='+item.page,'PDF · '+t('pág. ','p. ')+item.page));
        p.lang='pt-BR';highlight(p,item.text,raw);row.append(bar,p);results.append(row);
      }
    }
    input.oninput=()=>run(input.value);
    input.value=samples.some(([q])=>q===options.example)?options.example:'protocolo';run(input.value);
    return {capture:()=>input.value,restore:value=>{input.value=value;run(value);}};
  }

  function lens({box,t,num,options,save,data}){
    const field=el('div','limit'),label=el('label','',t('Tempo máximo','Time limit')),amount=el('input'),slider=el('input');
    label.htmlFor='budget';amount.id='budget';amount.type='number';amount.min='0';amount.step='.01';amount.max='3';amount.inputMode='decimal';amount.lang=t('pt-BR','en-US');
    slider.type='range';slider.min='0';slider.max='3';slider.step='.01';slider.setAttribute('aria-label',t('Limite em segundos','Limit in seconds'));
    const unit=el('span','unit');unit.append(amount,' s');field.append(label,unit);
    const presets=group(t('Limites de tempo','Time limits'),[['0.10',num(.1,2)+' s'],['0.12',num(.12,2)+' s'],['2.30',t('Todos','All')]],v=>set(+v));
    const msg=status(),list=el('div','timings');
    const header=el('div','duration header');
    header.append(el('span','',t('Configuração','Configuration')),el('span','',t('Tempo','Time')),el('span','',t('Acurácia','Accuracy')));
    const rows=data.news.slice().sort((a,b)=>a.time-b.time);
    box.append(field,slider,presets,msg,header,list,el('p','fine',t('Carga + primeira previsão · média de 5 tentativas.','Load + first prediction · mean of 5 trials.')));
    const cards=rows.map(r=>{
      const row=el('div','duration'),name=el('span','model',r.name),seconds=el('span','',num(r.time,4)+' s'),acc=el('strong','',num(r.accuracy*100,1)+'%');
      row.append(name,seconds,acc);list.append(row);return row;
    });
    function set(budget,keep=false){
      if(!keep)amount.value=budget.toFixed(2);
      slider.value=String(budget);slider.style.setProperty('--progress',(budget/3*100)+'%');
      save({limit:budget.toFixed(2)});
      let count=0;
      rows.forEach((r,i)=>{
        const within=r.time<=budget;
        if(within)count++;
        cards[i].classList.toggle('within',within);
        const status=within?t('Atende','Fits'):t('Acima','Over');
        cards[i].firstChild.textContent=r.name;
        cards[i].firstChild.prepend(el('small','fitmark',status));
      });
      presets.pick(budget.toFixed(2));
      msg.textContent=count===0?t('Nenhuma opção. O menor tempo foi ','No match. The shortest time was ')+num(rows[0].time,4)+' s.':
        count+t(' de 4 dentro do limite',' of 4 within the limit');
    }
    amount.oninput=()=>{if(amount.value!==''&&amount.validity.valid)set(+amount.value,true);};
    amount.onchange=()=>set(amount.value===''||!amount.validity.valid?+slider.value:+amount.value);
    slider.oninput=()=>set(+slider.value);
    set(Number(options.limit));
  }

  function clusters({box,t,num,options,save,data}){
    let {dataset,metric}=options;
    const toggle=el('div','split');
    const datasets=group(t('Base de textos','Dataset'),[['pt6','PT-6'],['20ng6','20NG6']],v=>{dataset=v;draw();});
    const metrics=group(t('Métrica','Metric'),[['ari','ARI'],['nmi','NMI']],v=>{metric=v;draw();});
    const msg=status(),grid=el('div','scores'),definition=el('p','fine');
    toggle.append(datasets,metrics);box.append(toggle,msg,grid,definition);
    // The cells stay in place, so a new filter shows which ones changed.
    const reps=[...new Set(data.clustering.map(r=>r.rep))],methods=[...new Set(data.clustering.map(r=>r.method))];
    const table=el('table','matrix'),head=table.createTHead().insertRow(),body=table.createTBody(),cells=new Map();
    for(const name of [t('Método','Method'),...reps]){const th=el('th','',name);th.scope='col';head.append(th);}
    for(const method of methods){
      const tr=body.insertRow(),th=el('th','',method);th.scope='row';tr.append(th);
      for(const rep of reps)cells.set(rep+'|'+method,tr.insertCell());
    }
    grid.append(table);
    function draw(){
      save({dataset,metric});
      const records=data.clustering.filter(r=>r.dataset===dataset).sort((a,b)=>b[metric]-a[metric]),best=records[0];
      table.setAttribute('aria-label',metric.toUpperCase()+' · '+dataset.toUpperCase());
      for(const r of records){
        const cell=cells.get(r.rep+'|'+r.method);
        cell.classList.toggle('best',r===best);
        cell.textContent=num(r[metric],4);
        cell.style.setProperty('--weight',Math.max(0,r[metric])*32+'%');
      }
      datasets.pick(dataset);metrics.pick(metric);
      const ranking=el('ol','ranking'),more=el('ol','ranking');more.start=6;
      records.forEach((r,i)=>{
        const li=el('li');li.append(el('span','',r.rep+' · '+r.method),el('strong','',num(r[metric],4)));
        (i<5?ranking:more).append(li);
      });
      const details=el('details','rank-extra');
      details.append(el('summary','',t('Ver as outras 19 combinações','See the remaining 19 combinations')),more);
      const before=grid.querySelectorAll(':scope > .ranking, .rank-extra');
      grid.classList.toggle('moved',before.length>0);
      before.forEach(x=>x.remove());
      grid.append(ranking,details);
      msg.textContent=t('Maior ','Highest ')+metric.toUpperCase()+' · '+best.rep+' + '+best.method+' · '+num(best[metric],4);
      definition.textContent=metric==='ari'?t('ARI mede a concordância dos grupos com os temas originais, descontando o acaso.','ARI measures agreement with the original topics, adjusted for chance.'):t('NMI mede quanta informação os grupos e os temas originais compartilham, em uma escala de 0 a 1.','NMI measures how much information the clusters share with the original topics, on a scale from 0 to 1.');
    }
    draw();
  }
  function graph({box,t,data,save,options}){
    const modes=group(t('Registros','Records'),[['full',t('Todos','All')],['text',t('Com texto','With text')]],draw);
    const msg=status(),list=el('div','bar-set');
    box.append(el('h3','',t('Textos por categoria','Articles by category')),modes,msg,list,el('p','fine',t('A seleção filtra as contagens abaixo do grafo. Quatro registros estão sem texto.','The filter changes the counts below the graph. Four records have no text.')));
    const rows=data.graph.map(g=>{
      const row=el('div','gbar'),bar=el('i'),count=el('strong');
      row.append(el('span','',t(g.name,g.en)),bar,count);list.append(row);
      return {g,bar,count};
    });
    function draw(mode){
      save({records:mode});
      let total=0;
      for(const {g,bar,count} of rows){
        const n=mode==='text'?g.count-g.empty:g.count;
        bar.style.setProperty('--size',n/60*100+'%');count.textContent=n;total+=n;
      }
      modes.pick(mode);
      msg.textContent=total+t(' registros em seis categorias',' records across six categories');
    }
    draw(options.records);
  }
  function flow({box,t,save,options}){
    const list=[
      [t('Classificar','Classify'),t('Trecho de um texto do 20 Newsgroups','An excerpt from 20 Newsgroups'),t('O primeiro agente escolhe uma categoria entre os grupos possíveis.','The first agent selects a category from the available newsgroups.'),t('Categoria prevista e grau de confiança','Predicted category and confidence')],
      [t('Pesquisar','Research'),t('Texto e classificação inicial','Text and initial classification'),t('O segundo agente busca referências com Tavily para contextualizar a época e verificar fatos.','The second agent uses Tavily to find historical context and check facts.'),t('Contexto histórico e fontes','Historical context and sources')],
      [t('Sintetizar','Synthesize'),t('Classificação, contexto e fontes','Classification, context and sources'),t('O terceiro agente organiza as evidências e prepara uma síntese para o leitor.','The third agent organizes the evidence into a summary for the reader.'),t('Relatório em Markdown','Markdown report')]
    ];
    const controls=group(t('Etapas','Steps'),list.map((r,i)=>[String(i+1),r[0]]),draw);
    const body=el('div','pipeline');body.setAttribute('aria-live','polite');
    box.append(controls,body,el('p','fine',t('Percurso guiado com as saídas esperadas. Nenhum agente é executado nesta página.','Guided walkthrough of expected outputs. No agents run on this page.')));
    let last=0;
    function draw(k){
      controls.pick(k);save({step:k});
      body.classList.toggle('moved',!!last);
      body.style.setProperty('--side',last&&+k!==last?Math.sign(+k-last):0);last=+k;
      const [,input,task,output]=list[+k-1];
      body.replaceChildren(el('small','',t('Entrada','Input')),el('strong','',input),el('p','',task),el('small','',t('Saída','Output')),el('strong','',output));
    }
    draw(options.step);
  }
  // Counts and fixes from the case study published with the agent.
  function runs({box,t,num,save,options}){
    const list=[
      {answered:7,fixes:[]},
      {answered:18,right:10,fixes:[
        [t('As buscas traziam páginas sem relação com a pergunta','Searches returned unrelated pages'),t('Troca do buscador pela biblioteca ddgs','Switched the search to the ddgs library')],
        [t('Os anexos não abriam','Attachments did not open'),t('Download direto do GAIA, sem o gabarito','Downloaded from GAIA, without the answer key')],
        [t('As tabelas da Wikipédia vinham longe do título','Wikipedia tables were read away from their headings'),t('Texto e tabelas na ordem da página','Text and tables in page order')],
        [t('O agente desistia cedo demais','The agent gave up too early'),t('Tentar outro caminho antes de desistir','Try another path before giving up')],
        [t('O modelo respondia sem raciocinar','The model answered without reasoning'),t('Raciocínio ligado, com mais contexto e tempo','Reasoning on, with more context and time')]
      ]},
      {answered:15,right:11,fixes:[
        [t('Os áudios não eram transcritos','Audio was not transcribed'),t('Decodificação com ffmpeg','Decoding with ffmpeg')],
        [t('A soma da planilha ficava incompleta','Spreadsheet sums were incomplete'),t('Listar todas as colunas antes de somar','List every column before adding')],
        [t('A revisão trocava respostas certas','The review replaced correct answers'),t('Aviso de checagem mais neutro','More neutral checking prompt')]
      ]}
    ];
    const total=20;
    const choices=group(t('Rodadas','Runs'),list.map((r,i)=>[String(i+1),t('Rodada ','Run ')+(i+1)]),draw);
    const msg=status(),answers=el('div','answers'),key=el('ul','key'),body=el('div','changes');
    answers.setAttribute('aria-hidden','true');
    const marks=Array.from({length:total},()=>el('i'));answers.append(...marks);
    box.append(choices,msg,answers,key,body);
    function draw(k){
      save({run:k});
      const {answered,right,fixes}=list[+k-1], blank=total-answered;
      const parts=right===undefined?
        [['wrong',answered,t(' respondidas',' answered')],['blank',blank,t(' sem resposta',' not answered')]]:
        [['right',right,t(' certas',' correct')],['wrong',answered-right,t(' erradas',' incorrect')],['blank',blank,t(' sem resposta',' not answered')]];
      msg.textContent=right===undefined?t('Sem nota. Esta rodada não foi enviada.','No score. This run was not submitted.'):
        right+t(' de ',' of ')+total+t(' certas · ',' correct · ')+num(right/total*100,0)+'%';
      parts.flatMap(([type,n])=>Array(n).fill(type)).forEach((type,i)=>{marks[i].className=type;});
      choices.pick(k);
      key.replaceChildren(...parts.map(([type,n,label])=>{
        const li=el('li',type);li.append(el('i'),n+label);return li;
      }));
      if(!fixes.length){body.replaceChildren(el('p','fine',t('Ponto de partida. O registro desta rodada mostrou as falhas corrigidas na segunda.','Starting point. Its record showed the failures fixed in the second run.')));return;}
      const table=el('dl','fixes');
      for(const [problem,fix] of fixes){
        const row=el('div');row.append(el('dt','',problem),el('dd','',fix));table.append(row);
      }
      body.replaceChildren(el('h3','',t('Falhas corrigidas','Failures fixed')),table,
        el('p','fine',t('Nota oficial do curso, por resposta exata.','Official course score, by exact match.')));
    }
    draw(options.run);
  }
  const tools={jurix,'research-agent':runs,newslens:lens,clustering:clusters,newsgraph:graph,verbaflow:flow};
  window.openLab=async function(box,id,english,options,save){
    const t=(pt,en)=>english?en:pt;
    const num=(n,d=2)=>n.toLocaleString(english?'en-US':'pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
    options=window.labScenario(id,options);
    const file=fileOf(id);
    box.setAttribute('aria-busy','true');
    box.replaceChildren(el('p','fine',t('Carregando dados…','Loading data…')));
    try{
      const data=file?await getData(file):null;
      if(!box.isConnected)return;
      box.replaceChildren();
      return tools[id]({box,t,num,options,save,data});
    }catch(err){
      if(!box.isConnected)return;
      cache.delete(file);
      const msg=el('p','',t('Os dados não carregaram. O método e o código estão disponíveis abaixo.','Data could not be loaded. The method and code are still available below.'));
      msg.setAttribute('role','alert');
      const retry=button(t('Tentar novamente','Retry'),'plain',()=>window.openLab(box,id,english,options,save));
      box.replaceChildren(msg,retry);
    }finally{box.removeAttribute('aria-busy');}
  };
})();
