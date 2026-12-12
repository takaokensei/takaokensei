/* A folded ribbon sampled along a closed curve. Only the sculpture moves. */
(() => {
  const canvas=document.querySelector('.art canvas');
  const ctx=canvas.getContext('2d');
  const parent=canvas.parentElement;
  if(!ctx) {parent.classList.add('fallback');return;}
  const dark=matchMedia('(prefers-color-scheme: dark)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,last=0,seconds=0,visible=true,size=0,dpr=1;
  let dx=0,dy=0,tx=0,ty=0;
  const tau=Math.PI*2, {sin,cos}=Math;
  let segments=180, strands=116;
  const strip=new Float32Array(181*6);
  function draw(time) {
    const night=dark.matches;
    const w=canvas.width,h=canvas.height;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    const angle=-.42+sin(time*.31)*.1;
    const ink=ctx.createLinearGradient(-.72,-.73,.74,.83);
    const colors=night ?
      ['#1a50f9','#38a7ff','#7de0ff','#5966fc','#9461ff','#d695ff','#ffadd3'] :
      ['#143ebd','#2885ee','#48bbff','#4746e3','#7035de','#b44be9','#fa8aa4'];
    colors.forEach((c,i)=>ink.addColorStop(i/(colors.length-1),c));
    // The normal frame rotates along the ribbon, exposing both sides.
    const phase=.42*sin(time*.34)+time*.175;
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
      const light=.5+.5*cos(u*tau-time*.55);
      ctx.lineWidth=(k%12===0?1.12:.86)*dpr/size;
      ctx.globalAlpha=night ? .29+light*.25 : .47+light*.37;
      ctx.beginPath();
      trace(u,0);
      if(u)trace(-u,1);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }
  function canMove(){return visible && !document.hidden && !document.querySelector('dialog[open]') && !reduce.matches && !document.body.classList.contains('paused');}
  function loop(now){
    if(!canMove()){frame=0;return;}
    const interval=1000/(canvas.clientWidth < 280 ? 30 : 60);
    if(now-last>=interval-1){
      const dt=Math.min((now-last)/1000,.05);
      seconds+=dt;
      last=now;
      const follow=1-Math.exp(-4.6*dt);
      dx+=(tx-dx)*follow;dy+=(ty-dy)*follow;
      draw(seconds);
    }
    frame=requestAnimationFrame(loop);
  }
  function run(){
    cancelAnimationFrame(frame);
    if(reduce.matches){seconds=0;dx=dy=0;}
    if(size && visible && !document.hidden && !document.querySelector('dialog[open]'))draw(seconds);
    if(canMove()){last=performance.now();frame=requestAnimationFrame(loop);}
  }
  function fit(){
    dpr=Math.max(1.5,Math.min(devicePixelRatio,2));
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    size=Math.min(canvas.width*.445,canvas.height*.493);
    const small=size/dpr<100;
    segments=small?108:180;
    strands=small?68:116;
    run();
  }
  parent.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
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
