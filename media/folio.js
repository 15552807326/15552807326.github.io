// Airflow study in the reference frame of the original 1672 × 941 plate.
// The still field is painted once per resize; only the small travelling glints
// are animated. Neither layer can receive input or obscure the native range.
function air() {
  const field=document.querySelector('.folio-current'), traces=document.querySelector('.folio-traces');
  if (!field || !traces) return;
  const surface=field.parentElement;
  const base=field.getContext('2d'), motion=traces.getContext('2d');
  if (!base || !motion) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const pi=Math.PI;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const positions=[-120,-36,42,105,164,236,308,390,493,610,739,855,1000];
  const profiles=[
    [296,291,277,259,235,194,151,111,72,39,18,13,22],
    [286,283,276,252,215,169,127,91,58,27,4,-6,-5],
    [175,186,186,178,159,129,93,61,28,2,-24,-34,-47],
    [333,349,365,392,410,406,381,341,310,303,324,363,401],
    [390,395,409,433,448,444,425,388,357,349,367,395,435]
  ];
  function at(track,x){
    const {profile:y,spread,shift}=track;
    let i=1;
    while(i<positions.length-3 && x>positions[i+1])i++;
    const t=(x-positions[i])/(positions[i+1]-positions[i]);
    const slope=j=>(y[j+1]-y[j-1])/(positions[j+1]-positions[j-1]);
    const bend=(1-t)*slope(i)-t*slope(i+1);
    return y[i]+(y[i+1]-y[i])*t*t*(3-2*t)+bend*t*(1-t)*(positions[i+1]-positions[i])
      +spread*(.6+.45*Math.cos(x*.008+shift))+Math.sin(x*.014+shift)*1.75;
  }
  const beam=(c,x,y,r,rgba)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba);g.addColorStop(1,'rgba(45,114,231,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  };
  let beams=[],active=false,frame=0,prev=0,time=0,sx=1,sy=1,ox=0,oy=0;
  function render(){
    const w=surface.clientWidth,h=surface.clientHeight;
    if(!w||!h)return;
    let seed=4107;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const scale=Math.max(w/836,h/470.5);
    const pos=getComputedStyle(surface.querySelector('img')).objectPosition.split(' ');
    const left=(w-scale*836)*parseFloat(pos[0])/100,top=(h-scale*470.5)*parseFloat(pos[1])/100;
    for(const c of [base,motion]){
      const ratio=Math.min(devicePixelRatio,c===base?2:1.5);
      c.canvas.width=Math.round(w*ratio);c.canvas.height=Math.round(h*ratio);
      c.setTransform(scale*ratio,0,0,scale*ratio,left*ratio,top*ratio);
      c.lineCap='round';
      if(c===motion){sx=sy=scale*ratio;ox=left*ratio;oy=top*ratio;}
    }
    const c=base;
    c.globalCompositeOperation='lighter';
    beam(c,377,120,186,'rgba(26,95,205,.09)');
    beam(c,192,269,144,'rgba(28,110,245,.065)');
    beam(c,296,380,126,'rgba(45,126,254,.045)');
    for(let i=0;i<650;i++){
      const x=rand()*840,y=rand()*460;
      if(y>at({profile:profiles[0],shift:0,spread:0},x)+5 && y<at({profile:profiles[3],shift:0,spread:0},x)-8)continue;
      c.fillStyle='rgba(179,211,255,'+(.07+Math.pow(rand(),3)*.39)+')';
      c.beginPath();c.arc(x,y,.12+rand()**3*.64,0,pi*2);c.fill();
    }
    beams=[];
    profiles.forEach((profile,k)=>{
      const lower=k>2,n=[26,16,10,17,9][k];
      for(let j=0;j<n;j++){
        const spread=j===0?0:(rand()-.5)*[26,35,40,19,34][k];
        const route={profile,spread,shift:rand()*2*pi};
        const path=new Path2D();
        for(let x=-20;x<=850;x+=3)path.lineTo(x,at(route,x));
        const strength=[1,.68,.36,.54,.33][k]*(j===0?.65:.055+rand()*.115);
        const g=c.createLinearGradient(1,0,756,0);
        const peak=.29+rand()*.24;
        g.addColorStop(0,'rgba(48,88,169,0)');g.addColorStop(.14,'rgba(69,130,221,'+strength*.27+')');
        g.addColorStop(peak,'rgba(126,191,255,'+strength+')');
        g.addColorStop(.74,'rgba(76,163,241,'+strength*.52+')');
        g.addColorStop(1,'rgba(66,122,198,0)');
        c.strokeStyle=g;
        c.lineWidth=j===0?.71:.19+rand()*.48;
        c.stroke(path);
        if(j===0){
          c.globalAlpha=.12;c.lineWidth=3.3;c.stroke(path);c.globalAlpha=.04;c.lineWidth=10;c.stroke(path);c.globalAlpha=1;
        }
        for(let i=0;i<9;i++){
          const x=rand()*690,y=at(route,x)+rand()*10-5;
          c.fillStyle='rgba(172,217,255,'+(.04+rand()*.48)*clamp((x-85)/200)+')';
          c.beginPath();c.arc(x,y,.1+rand()**2*.69,0,pi*2);c.fill();
        }
        if(j<6)beams.push({route,phase:rand(),speed:.065+rand()*.073,length:8+rand()**2*50,alpha:(lower?.47:.8)*(.2+rand()*.8)});
      }
    });
    travel();
  }
  function travel(){
    motion.resetTransform();motion.clearRect(0,0,traces.width,traces.height);
    motion.setTransform(sx,0,0,sy,ox,oy);
    for(const b of beams){
      const phase=(time*b.speed+b.phase)%1,x=45+phase*617,y=at(b.route,x),tail=x-b.length;
      const alpha=b.alpha*Math.sin(pi*phase)**2;
      const g=motion.createLinearGradient(tail,0,x,0);
      g.addColorStop(0,'rgba(63,140,255,0)');g.addColorStop(.82,'rgba(125,192,255,'+alpha*.64+')');g.addColorStop(1,'rgba(231,248,255,'+alpha+')');
      motion.beginPath();motion.moveTo(tail,at(b.route,tail));
      for(let i=1;i<=8;i++){const u=tail+i*b.length/8;motion.lineTo(u,at(b.route,u));}
      motion.lineWidth=.76;motion.strokeStyle=g;motion.stroke();
      beam(motion,x,y,5,'rgba(81,157,255,'+alpha*.5+')');
    }
  }
  function tick(now){
    if(now-prev>33){time+=Math.min(.09,(now-prev)/1000);prev=now;travel();}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(active&&!document.hidden&&!reduced.matches&&!document.documentElement.classList.contains('space-intro-active'))
      frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(render).observe(surface);
  new IntersectionObserver(([e])=>{active=e.isIntersecting;sync();}).observe(surface);
  reduced.addEventListener('change',sync);
  for(const type of ['visibilitychange','space-intro-state','space-intro-boot-skip'])document.addEventListener(type,sync);
}
// Replace the contact shortcut with a chapter picker only while reading the
// long scroll studies. A selection jumps to the original section anchor.
function reader(){
  const header=document.querySelector('.atlas-header');
  const jump=header?.querySelector('.folio-jump');
  const select=jump?.querySelector('select');
  if(!select)return;
  const chapters=Array.from(select.options,o=>document.getElementById(o.value.slice(1)));
  const next=document.getElementById('experience');
  if(!next||!chapters.every(Boolean))return;
  let pending=0,current=-1;
  function paint(){
    pending=0;
    const line=header.offsetHeight+36;
    let at=-1;
    if(next.getBoundingClientRect().top>line){
      for(let k=0;k<chapters.length;k++){
        if(chapters[k].getBoundingClientRect().top>line)break;
        at=k;
      }
    }
    const max=document.documentElement.scrollHeight-innerHeight;
    const amount=max>0?Math.max(0,Math.min(1,scrollY/max)):0;
    header.style.setProperty('--folio-progress',amount.toFixed(4));
    if(current===at)return;
    current=at;
    jump.hidden=at<0;
    if(at>=0)select.selectedIndex=at;
  }
  select.addEventListener('change',()=>{
    const to=chapters[select.selectedIndex];
    if(!to)return;
    if(location.hash==='#'+to.id)to.scrollIntoView();
    else location.hash=to.id;
  });
  function schedule(){if(!pending)pending=requestAnimationFrame(paint);}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  new ResizeObserver(schedule).observe(document.getElementById('top'));
  paint();
}
function screening(){
  const play=document.querySelector('.folio-play'),video=document.getElementById('research-summary-video');
  if(!play||!video||!video.paused||video.currentTime>0)return;
  const restore=()=>{play.hidden=true;video.controls=true;};
  const preview=()=>{video.controls=false;play.hidden=false;};
  play.addEventListener('click',()=>{
    restore();video.focus({preventScroll:true});
    video.play()?.catch(restore);
  });
  video.addEventListener('playing',restore);
  video.addEventListener('error',restore);
  video.addEventListener('ended',()=>{if(!document.fullscreenElement){video.currentTime=0;preview();}});
  preview();
}
// Attach enhancements after React has bound the static document.
function enhance(){
  const limit=performance.now()+10000;
  function check(){
    const item=document.querySelector('#research-summary-video');
    if(item&&Object.keys(item).some(k=>k.startsWith('__reactFiber$'))){
      reader();screening();
    }else if(performance.now()<limit)setTimeout(check,80);
  }
  air();check();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance,{once:true});else enhance();
