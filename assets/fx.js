/* Camada premium (S-0199). Sem dependência. Celular: só entrada ao rolar e progresso. */
(function(){
  var D=document,root=D.documentElement,$=function(s,c){return [].slice.call((c||D).querySelectorAll(s))};
  var mq=matchMedia('(prefers-reduced-motion:reduce)'),FINE=matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine)').matches;
  var base=(D.currentScript&&D.currentScript.src||'').replace(/fx\.js.*$/,'');
  function calm(){return root.classList.contains('calm')}
  function setCalm(v){root.classList.toggle('calm',v);$('.mv').forEach(function(b){b.setAttribute('aria-pressed',v?'true':'false')});D.dispatchEvent(new Event('calmo'))}
  if(mq.addEventListener)mq.addEventListener('change',function(){setCalm(mq.matches)});
  $('.mv').forEach(function(b){b.addEventListener('click',function(){var v=!calm();setCalm(v);try{localStorage.setItem('calmo',v?'1':'0')}catch(e){}})});

  /* progresso */
  var bar=D.createElement('div');bar.className='fx-bar';bar.setAttribute('aria-hidden','true');D.body.appendChild(bar);
  var pt=false,maxS=1;
  function meas(){maxS=Math.max(1,root.scrollHeight-innerHeight)}
  addEventListener('scroll',function(){if(!pt){pt=true;requestAnimationFrame(function(){pt=false;bar.style.transform='scaleX('+Math.min(scrollY/maxS,1)+')'})}},{passive:true});
  addEventListener('load',meas);
  if('ResizeObserver' in window)new ResizeObserver(meas).observe(D.body);else addEventListener('resize',meas);

  /* entrada ao rolar: observa o pai, porque o elemento recortado não conta como visível */
  function reveal(){
    if(!('IntersectionObserver' in window)||calm())return;
    var io=new IntersectionObserver(function(es){
      var i=0;
      es.forEach(function(e){
        var kids=e.target._rv;
        if(!e.isIntersecting){if(e.target._n!==1){e.target._n=1;if(e.boundingClientRect.top>innerHeight)kids.forEach(function(k){k.classList.add('rv');if(k.tagName==='H2')k.classList.add('t')})}return}
        io.unobserve(e.target);if(e.target._n!==1)return;
        var d=Math.min(i++,4)*80;
        kids.forEach(function(k){k.style.setProperty('--d',d+'ms');k.classList.add('in');setTimeout(function(){k.classList.add('done')},1500)});
      });
    },{rootMargin:'0px 0px -5% 0px'});
    $(FINE?'.clip>.frame,.post .slides,.sec .sh h2,.ct h2':'.reel-main .frame,.sec .sh h2,.ct h2').forEach(function(k){var h=k.closest('.post')||k.parentNode;(h._rv=h._rv||[]).push(k);io.observe(h)});
  }
  function late(){(window.requestIdleCallback||function(f){setTimeout(f,200)})(reveal)}
  if(D.readyState==='complete')late();else addEventListener('load',late);
  if(!FINE){setCalm(calm());return}

  /* ---------- palco ---------- */
  var stage=D.querySelector('.stage'),S=null;
  if(stage)S=buildStage(stage);
  function buildStage(st){
    var wall=st.querySelector('.wall'),veil=st.querySelector('.veil'),dust=st.querySelector('.dust'),head=st.querySelector('.head');
    var V=['imovel-tour','produto-smartwatch','restaurante-pizzaria','reel-01-black-friday','reel-02-cronograma','reel-03-oleo-sublime','reel-promo-black'];
    var plan=[['v5','v0','v2','v4'],['c9','dclaquete-dashboard-d','c8','c0','derp-dashboard','c4'],['v2','v1','v3','v0'],['c10','c2','dcaso-triagem-ia-d','c6','c1','dcentral-operacoes-d']];
    var cols=D.createElement('div');cols.className='cols';var tiles=[],imgs={};
    plan.forEach(function(c,ci){
      var col=D.createElement('div');col.className='col'+(ci%2?' wide':'');
      c.forEach(function(k,ti){
        var t=D.createElement('div'),ty=k.charAt(0),x;
        if(ty==='d'){t.className='tile d';x=D.createElement('img');x.alt='';x.decoding='async';x.fetchPriority='low';x.onload=function(){t.classList.add('on')};x.dataset.s=base+'img/'+k.slice(1)+'.webp'}
        else{var n=ty==='c'?'cidade-s':V[+k.slice(1)];t.className='tile'+(ty==='c'?' h':'');x=D.createElement('i');x.dataset.s=base+'fx/'+n+'.webp';var ph=ty==='c'?+k.slice(1):ci*2.3+ti*1.7;x.style.backgroundPosition=(Math.floor(9+ph)%12/11*100)+'% 0';tiles.push({x:x,ph:ph,f:-1})}
        t.appendChild(x);col.appendChild(t);
      });
      cols.appendChild(col);
    });
    wall.appendChild(cols);
    function load(){
      $('.tile i,.tile img',cols).forEach(function(x,i){
        var src=x.dataset.s;
        if(x.tagName==='IMG'){setTimeout(function(){x.src=src},120+i*40);return}
        var p=imgs[src]||(imgs[src]=new Promise(function(ok){var im=new Image();im.fetchPriority='low';im.onload=function(){(im.decode?im.decode():Promise.resolve()).then(ok,ok)};im.src=src}));
        p.then(function(){x.style.backgroundImage='url('+src+')';setTimeout(function(){x.parentNode.classList.add('on')},i*35)});
      });
    }
    if(D.readyState==='complete')load();else addEventListener('load',load);
    var W=0,H=0,vw=0,vh=0,q=8,vc=veil.getContext('2d'),dc=dust.getContext('2d'),ps=[];
    function size(){
      W=st.clientWidth;H=st.clientHeight;vw=Math.ceil(W/q);vh=Math.ceil(H/q);veil.width=vw;veil.height=vh;dust.width=W;dust.height=H;
      var n=Math.round(Math.min(W*H/15000,90));ps=[];
      for(var i=0;i<n;i++)ps.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.5,vx:(Math.random()-.5)*.2,vy:-Math.random()*.22-.04,a:Math.random()*.5+.2,o:i%5===0});
    }
    var lx=.7,ly=.42,tx=.7,ty=.42,last=-1e9,trail=[],seen=true,run=false;
    function blob(x,y,r,a){var g=vc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.45,'rgba(0,0,0,'+a*.72+')');g.addColorStop(1,'rgba(0,0,0,0)');vc.fillStyle=g;vc.fillRect(x-r,y-r,2*r,2*r)}
    function frame(t){
      if(!run)return;
      var c=calm(),i,k,d;
      if(!c&&t-last>2600){var s=t/1000;tx=.68+.16*Math.sin(s*.42);ty=.44+.2*Math.sin(s*.6+1)}
      lx+=(tx-lx)*.11;ly+=(ty-ly)*.11;
      /* véu com furo de luz e rastro */
      trail.push(lx,ly);if(trail.length>52)trail.splice(0,2);
      vc.globalCompositeOperation='source-over';vc.clearRect(0,0,vw,vh);vc.fillStyle='rgba(11,10,9,.74)';vc.fillRect(0,0,vw,vh);
      vc.globalCompositeOperation='destination-out';
      var R=Math.min(vw*.23,vh*.42);
      for(k=0;k<trail.length;k+=8){var e=(k+2)/trail.length;blob(trail[k]*vw,trail[k+1]*vh,R*(.45+.35*e),.10*e)}
      blob(lx*vw,ly*vh,R*1.4,1);
      vc.globalCompositeOperation='source-over';var w=vc.createRadialGradient(lx*vw,ly*vh,0,lx*vw,ly*vh,R*1.7);w.addColorStop(0,'rgba(255,158,92,.16)');w.addColorStop(.6,'rgba(255,122,47,.07)');w.addColorStop(1,'rgba(255,122,47,0)');vc.fillStyle=w;vc.fillRect(0,0,vw,vh);
      /* poeira no facho */
      dc.clearRect(0,0,W,H);
      var px=lx*W,py=ly*H,L=R*q*1.5;
      for(i=0;i<ps.length;i++){
        d=ps[i];if(!c){d.x+=d.vx;d.y+=d.vy}
        if(d.y<-4){d.y=H+4;d.x=Math.random()*W}if(d.x<-4)d.x=W+4;else if(d.x>W+4)d.x=-4;
        var dx=d.x-px,dy=d.y-py,ds=Math.sqrt(dx*dx+dy*dy)||1,g=Math.max(0,1-ds/L);
        if(!c&&ds<130){d.x+=dx/ds*(1-ds/130)*1.6;d.y+=dy/ds*(1-ds/130)*1.6}
        dc.globalAlpha=Math.min(1,d.a*(.35+1.5*g));dc.fillStyle=d.o||g>.35?'#ffb27f':'#f2f1ec';
        dc.beginPath();dc.arc(d.x,d.y,d.r*(1+g*.9),0,6.283);dc.fill();
      }
      dc.globalAlpha=1;
      /* agulha, parede e varredura */
      head.style.transform='translate3d('+px+'px,0,0)';
      if(!c){
        cols.style.setProperty('--wy',(-20+(lx-.5)*9)+'deg');cols.style.setProperty('--wx',(10-(ly-.5)*7)+'deg');
        cols.style.setProperty('--tx3',(.5-lx)*46+'px');cols.style.setProperty('--ty3',(.5-ly)*34+'px');
        for(i=0;i<tiles.length;i++){var T=tiles[i],f=Math.floor(lx*13+T.ph)%12;if(f!==T.f){T.f=f;T.x.style.backgroundPosition=(f/11*100)+'% 0'}}
      }
      if(c&&Math.abs(tx-lx)+Math.abs(ty-ly)<.002){run=false;return}
      requestAnimationFrame(frame);
    }
    function sync(){var on=seen&&!D.hidden;if(on&&!run){run=true;requestAnimationFrame(frame)}else if(!on)run=false}
    size();addEventListener('resize',function(){size();sync()});
    new IntersectionObserver(function(es){seen=es[0].isIntersecting;st.classList.toggle('off',!seen);sync()}).observe(st);
    D.addEventListener('visibilitychange',sync);D.addEventListener('calmo',sync);
    sync();
    return function(e,r){if(calm())return;tx=(e.clientX-r.left)/W;ty=(e.clientY-r.top)/H;last=performance.now()};
  }

  setTimeout(function(){root.classList.add('liton')},1700);

  /* ---------- quadros ---------- */
  $('.clip').forEach(function(c){
    var f=c.querySelector('.frame');if(!f)return;f.classList.add('tilt');
    var g=D.createElement('span');g.className='gl';
    if(c.dataset.k==='v'){
      var so=c.querySelector('source');if(so){
        var nm=so.getAttribute('src').replace(/^.*\//,'').replace('.mp4',''),s=D.createElement('span'),n=D.createElement('span');
        s.className='scrub';n.className='needle';var v=f.querySelector('video');v.after(s);s.after(n);
        var tc=f.querySelector('.tc'),m=tc&&/(\d+):(\d+)/.exec(tc.textContent),hz=f.classList.contains('h');
        c._s={el:s,n:n,src:base+'fx/'+nm+'.webp',cols:hz?5:12,rows:hz?4:1,tc:tc,tt:tc&&tc.textContent,dur:m?+m[1]*60+ +m[2]:0,ok:0,f:-1};
      }
    }
    f.appendChild(g);
  });
  $('.post .slides').forEach(function(s){s.classList.add('tilt')});
  function mmss(q){return Math.floor(q/60)+':'+('0'+q%60).slice(-2)}
  function scrub(c,p){
    var s=c._s;if(!s||c.classList.contains('on'))return;
    if(!s.ok){s.ok=1;var im=new Image();im.onload=function(){s.el.style.backgroundImage='url('+s.src+')';s.el.style.backgroundSize=s.cols*100+'% '+s.rows*100+'%';s.ok=2;s.f=-1};im.src=s.src}
    if(s.ok!==2)return;
    var n=s.cols*s.rows,f=Math.max(0,Math.min(n-1,Math.floor(p*n)));
    s.el.classList.add('on');s.n.style.transform='translate3d('+p*c._w+'px,0,0)';
    if(f!==s.f){s.f=f;s.el.style.backgroundPosition=(s.cols>1?(f%s.cols)/(s.cols-1)*100:0)+'% '+(s.rows>1?Math.floor(f/s.cols)/(s.rows-1)*100:0)+'%';
      if(s.tc&&s.dur)s.tc.textContent=mmss(Math.round(p*s.dur))+' / '+mmss(s.dur)}
  }
  function unscrub(c){var s=c&&c._s;if(!s)return;s.el.classList.remove('on');s.f=-1;if(s.tc)s.tc.textContent=s.tt}

  /* ---------- prévia que segue o mouse (lista) ---------- */
  var prev=null,pA,pB,prow=null,ptmr=0;
  function mkPrev(){prev=D.createElement('div');prev.className='fx-prev';prev.setAttribute('aria-hidden','true');pA=new Image();pB=new Image();pA.alt=pB.alt='';prev.appendChild(pB);prev.appendChild(pA);D.body.appendChild(prev)}
  function setRow(r){
    if(r===prow)return;prow=r;clearTimeout(ptmr);
    if(!r){if(prev)prev.classList.remove('on');return}
    var th=r.querySelector('img');if(!th)return;
    ptmr=setTimeout(function(){
      var u=th.getAttribute('src').replace('/t/','/'),n=new Image();
      n.onload=function(){if(prow!==r)return;if(!prev)mkPrev();if(pA.src){pB.src=pA.src;pB.className='on'}pA.className='';pA.src=u;requestAnimationFrame(function(){pA.className='on';kick()});prev.classList.add('on')};n.src=u;
    },90);
  }

  /* ---------- um ouvinte, um quadro ---------- */
  var glow=D.createElement('div');glow.className='fx-glow';glow.setAttribute('aria-hidden','true');D.body.appendChild(glow);
  var mx=0,my=0,gx=0,gy=0,vx=0,qx=-1,qy=0,ev=null,run=false,cur=null,lits=$('.lit');
  function leave(){if(cur){cur.classList.remove('mv3');cur.style.transform='';var c=cur.closest('.clip');if(c)unscrub(c);cur=null}}
  function kick(){if(!run){run=true;requestAnimationFrame(step)}}
  function step(){
    var c=calm(),more=false;
    gx+=(mx-gx)*.14;gy+=(my-gy)*.14;glow.style.transform='translate3d('+gx+'px,'+gy+'px,0)';
    if(Math.abs(mx-gx)+Math.abs(my-gy)>.5)more=true;
    if(prev&&prow){
      var ox=mx>innerWidth-460?mx-434:mx+34,oy=Math.max(84,Math.min(my-125,innerHeight-266));
      if(qx<0){qx=ox;qy=oy}
      vx+=((ox-qx)*.18-vx)*.4;qx+=(ox-qx)*(c?1:.18);qy+=(oy-qy)*(c?1:.18);
      prev.style.transform='translate3d('+qx+'px,'+qy+'px,0) rotate('+(c?0:Math.max(-7,Math.min(7,vx*.22)))+'deg)';
      if(Math.abs(ox-qx)+Math.abs(oy-qy)>.5)more=true;
    }else qx=-1;
    if(ev){
      var e=ev,tg=e.target;ev=null;
      var near=function(s){return tg.closest?tg.closest(s):null};
      var t=near('.tilt');
      if(cur&&cur!==t)leave();
      if(t){
        var r=t.getBoundingClientRect(),w=t.offsetWidth,px=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),py=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height)),cl=t.closest('.clip');
        t.style.setProperty('--mx',px*100+'%');t.style.setProperty('--my',py*100+'%');cur=t;
        if(cl&&cl.classList.contains('on')){t.style.transform='';t.classList.remove('mv3')}
        else{t.classList.add('mv3');if(!c){var k=w>700?2.4:7;t.style.transform='perspective(1000px) rotateX('+(.5-py)*k+'deg) rotateY('+(px-.5)*k+'deg)'}}
        if(cl){cl._w=w;if(!c)scrub(cl,px)}
      }
      var b=near('.btn');
      if(b){var rb=b.getBoundingClientRect(),bx=(e.clientX-rb.left)/rb.width,by=(e.clientY-rb.top)/rb.height;b.style.setProperty('--mx',bx*100+'%');b.style.setProperty('--my',by*100+'%');b.style.setProperty('--bx',(bx-.5)*8+'px');b.style.setProperty('--by',((by-.5)*6-1)+'px')}
      var rw=near('.row');
      if(rw){var rr=rw.getBoundingClientRect();rw.style.setProperty('--mx',(e.clientX-rr.left)/rr.width*100+'%')}
      setRow(rw);
      if(!c)for(var i=0;i<lits.length;i++){var L=lits[i],rl=L.getBoundingClientRect();if(rl.bottom>0&&rl.top<innerHeight){L.style.setProperty('--mx',(e.clientX-rl.left)+'px');L.style.setProperty('--my',(e.clientY-rl.top)+'px')}}
      if(S){var rs=stage.getBoundingClientRect();if(e.clientY<rs.bottom)S(e,rs)}
    }
    if(more)requestAnimationFrame(step);else run=false;
  }
  D.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;mx=e.clientX;my=e.clientY;ev=e;glow.classList.add('on');kick()},{passive:true});
  addEventListener('scroll',function(){setRow(null)},{passive:true});
  root.addEventListener('mouseleave',function(){glow.classList.remove('on');leave();setRow(null)});
  D.addEventListener('calmo',function(){leave();setRow(null)});
  setCalm(calm());
})();
