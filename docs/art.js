/* A folded ribbon sampled along a closed curve. Only the sculpture moves. */
(() => {
  const canvas=document.querySelector('.art canvas');
  const ctx=canvas.getContext('2d');
  const parent=canvas.parentElement;
  if(!ctx) {parent.classList.add('fallback');return;}
  const dark=matchMedia('(prefers-color-scheme: dark)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,last=0,seconds=0,visible=true,size=0,dpr=1;
  let dx=0,dy=0,tx=0,ty=0,vx=0,vy=0;
  // In the gallery the same strands pick out a passage, two paths or groups.
  const emphasis=[0,0,0];
  let focus=-1;
  const featured=['jurix','newslens','clustering'].map(id=>document.querySelector('#'+id+' .poster'));
  featured.forEach((poster,i)=>{
    poster.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')focus=i;});
    poster.addEventListener('focus',()=>{focus=i;});
    const release=()=>{if(focus===i)focus=-1;};
    poster.addEventListener('pointerleave',release);
    poster.addEventListener('blur',release);
  });
  const tau=Math.PI*2, {sin,cos}=Math;
  let segments=180, strands=116;
  const strip=new Float32Array(181*6);
  function draw(time) {
    const mode=document.documentElement.dataset.theme,night=mode?mode==='dark':dark.matches;
    const w=canvas.width,h=canvas.height;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    const angle=-.42+sin(time*.28)*.095+dx*.12;
    // A moving source of light adds depth without rotating the page background.
    const lightX=.1*sin(time*.43)+dx*.27, lightY=.1*cos(time*.38)+dy*.22;
    const ink=ctx.createLinearGradient(-.72+lightX,-.73+lightY,.74+lightX,.83+lightY);
    const colors=night ?
      ['#2964fb','#3aafff','#89ebff','#5966fc','#995cff','#d9a1ff','#ffb4da'] :
      ['#143ebd','#2885ee','#48bbff','#4746e3','#7035de','#b44be9','#fa8aa4'];
    colors.forEach((c,i)=>ink.addColorStop(i/(colors.length-1),c));
    // The normal frame rotates along the ribbon, exposing both sides.
    const phase=.31*sin(time*.34)+time*.174;
    const pitch=.725+.095*sin(time*.43)+dy;
    const yaw=.2+.1*cos(time*.38)+dx;
    const cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
    for(let i=0;i<=segments;i++){
      const t=i*tau/segments;
      const cx=cos(t),sn=sin(t);
      const r=.65+.094*cos(3*t+phase*.9);
      const z=.30*sin(2*t+phase)+.045*cos(t*3-time*.36);
      const twist=1.5*t+phase+.18*sin(3*t);
      const n=.31*cos(twist),v=.34*sin(twist);
      const a=i*6;
      strip[a]=r*cx*cy+z*sy;
      strip[a+1]=r*sn*cp-(z*cy-r*cx*sy)*sp;
      strip[a+2]=r*sn*sp+(z*cy-r*cx*sy)*cp;
      strip[a+3]=n*cx*cy+v*sy;
      strip[a+4]=n*sn*cp-(v*cy-n*cx*sy)*sp;
      strip[a+5]=n*sn*sp+(v*cy-n*cx*sy)*cp;
    }
    // Both edges bound every intermediate strand. Fit them before painting
    // so the ribbon stays inside the canvas on short, wide displays.
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
    const sa=sin(angle), ca=cos(angle);
    for(let j=0;j<=segments*6;j+=6){
      for(let u=-1;u<=1;u+=2){
        const f=1/(1-.12*(strip[j+2]+u*strip[j+5]));
        const x=(strip[j]+u*strip[j+3])*f,y=(strip[j+1]+u*strip[j+4])*f;
        const X=x*ca-y*sa,Y=x*sa+y*ca;
        left=Math.min(left,X);right=Math.max(right,X);
        top=Math.min(top,Y);bottom=Math.max(bottom,Y);
      }
    }
    // Ease the transition between the width and height limits.
    const a=size*1.09, b=w*.89/(right-left), c=h*.89/(bottom-top);
    const scale=a/(1+(a/b)**20+(a/c)**20)**.05;
    ctx.scale(scale,scale);
    ctx.translate(-(left+right)/2,-(top+bottom)/2);
    ctx.rotate(angle);
    ctx.strokeStyle=ink;
    ctx.globalCompositeOperation=night?'lighter':'source-over';
    // With a half twist the end of u is the beginning of -u.
    // Draw each pair as one continuous closed strand, with a single exposure.
    function trace(u,start) {
      for (let i=start;i<=segments;i++){
        const j=i*6;
        const perspective=1/(1-.12*(strip[j+2]+u*strip[j+5]));
        const x=(strip[j]+u*strip[j+3])*perspective;
        const y=(strip[j+1]+u*strip[j+4])*perspective;
        if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
    }
    ctx.lineJoin='round';
    for(let k=0;k<=strands/2;k++){
      const u=2*k/strands-1;
      const light=.5+.5*cos(u*tau-time*.5);
      const specular=Math.pow(Math.max(0,cos(u*tau*1.45+time*.52)),18);
      ctx.lineWidth=(k===0?1.55:k%12===0?1.06:.82)*dpr/size;
      ctx.globalAlpha=night ? .27+light*.22+specular*.25 : .44+light*.33+specular*.18;
      ctx.beginPath();
      trace(u,0);
      if(u)trace(-u,1);
      ctx.closePath();
      ctx.stroke();
    }
    // All geometry uses the very same perspective projection as the ribbon.
    const point=(k,u)=>{
      const j=(k%segments)*6;
      const f=1/(1-.12*(strip[j+2]+u*strip[j+5]));
      return [(strip[j]+u*strip[j+3])*f,(strip[j+1]+u*strip[j+4])*f];
    };
    ctx.globalCompositeOperation='source-over';
    ctx.lineCap='round';
    ctx.strokeStyle=night?'#e2f7ff':'#2b5dc7';
    ctx.fillStyle=night?'#fdf2ff':'#4b2288';
    for(let m=0;m<3;m++){
      if(emphasis[m]<.01)continue;
      ctx.globalAlpha=emphasis[m]*.86;
      if(m===2){
        for(let group=0;group<3;group++){
          for(let i=-2;i<=2;i++){
            const k=Math.round(segments*(.17+group*.32+i*.012));
            const [x,y]=point(k,.56*sin(i*2.3+time+group));
            ctx.beginPath();ctx.arc(x,y,(i===0?3.2:2.15)*dpr/scale,0,tau);ctx.fill();
          }
        }
      }else{
        for(const u of m===0?[.1]:[-.86,.86]){
          ctx.lineWidth=(m===0?3:1.45)*dpr/scale;
          ctx.beginPath();
          const start=Math.round(segments*(m===0?.52:.12));
          for(let k=start;k<start+segments*(m===0?.15:.35);k++){
            const [x,y]=point(k,u);
            if(k===start)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          }
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }
  function canMove(){return visible && !document.hidden && !document.querySelector('dialog[open]') && !reduce.matches && !document.body.classList.contains('paused');}
  function loop(now){
    if(!canMove()){frame=0;return;}
    const interval=1000/(segments===108 ? 30 : 60);
    if(now-last>=interval-1){
      const dt=Math.min((now-last)/1000,.05);
      for(let m=0;m<3;m++)emphasis[m]+=((focus===m?1:0)-emphasis[m])*(1-Math.exp(-dt*16));
      seconds+=dt;
      last=now;
      // Damped, velocity-preserving follow. Use substeps for slow devices.
      const steps=Math.ceil(dt*120), h=dt/steps;
      for(let j=0;j<steps;j++){
        vx+=((tx-dx)*100-vx*14)*h;
        vy+=((ty-dy)*100-vy*14)*h;
        dx+=vx*h;dy+=vy*h;
      }
      draw(seconds);
    }
    frame=requestAnimationFrame(loop);
  }
  function run(){
    cancelAnimationFrame(frame);
    if(!canMove())emphasis.fill(0);
    if(reduce.matches){seconds=0;dx=dy=vx=vy=tx=ty=0;}
    if(size && visible && !document.hidden && !document.querySelector('dialog[open]'))draw(seconds);
    if(canMove()){last=performance.now();frame=requestAnimationFrame(loop);}
  }
  function fit(){
    dpr=Math.max(1.25,Math.min(devicePixelRatio,2));
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    size=Math.min(canvas.width*.445,canvas.height*.493);
    const small=size/dpr<100;
    segments=small?108:180;
    strands=small?68:116;
    run();
  }
  parent.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch' || !canMove())return;
    const b=canvas.getBoundingClientRect();
    tx=((e.clientX-b.left)/b.width-.5)*.46;
    ty=((e.clientY-b.top)/b.height-.5)*.32;
  });
  parent.addEventListener('pointerleave',()=>{tx=ty=0;});
  document.addEventListener('motionchange',run);
  document.addEventListener('visibilitychange',run);
  dark.addEventListener('change',run);
  new ResizeObserver(fit).observe(parent);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;run();}).observe(canvas);
  fit();
})();
