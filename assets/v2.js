/* Portfolio v2 (S-0183). Sem dependencia. Tudo funciona sem JS (links e posters); JS so toca video, troca idioma e filtra. */
(function(){
  var root=document.documentElement, D=document;
  var PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';

  /* ---------- idioma ---------- */
  var T=window.__T||{};
  function setLang(l){
    root.dataset.lang=l; root.lang=l==='pt'?'pt-BR':'en';
    if(T[l]){D.title=T[l].title;var m=D.querySelector('meta[name=description]');if(m)m.setAttribute('content',T[l].desc)}
    D.querySelectorAll('[data-en-aria]').forEach(function(el){
      if(!el.hasAttribute('data-pt-aria'))el.setAttribute('data-pt-aria',el.getAttribute('aria-label')||'');
      el.setAttribute('aria-label',l==='en'?el.getAttribute('data-en-aria'):el.getAttribute('data-pt-aria'));
    });
    D.querySelectorAll('[data-en-href]').forEach(function(el){
      if(!el.hasAttribute('data-pt-href'))el.setAttribute('data-pt-href',el.getAttribute('href'));
      el.setAttribute('href',l==='en'?el.getAttribute('data-en-href'):el.getAttribute('data-pt-href'));
    });
    D.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===l?'true':'false')});
    try{localStorage.setItem('lang',l)}catch(e){}
  }
  D.querySelectorAll('.lang button').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.l)})});
  var saved=null;try{saved=localStorage.getItem('lang')}catch(e){}
  setLang(saved||((navigator.language||'pt').toLowerCase().indexOf('pt')===0?'pt':'en'));

  /* ---------- links antigos (#automacoes, #videos-social...) ---------- */
  var old={'videos-social':'#audiovisual','projetos':'#audiovisual','servicos':'desenvolvimento/#precos','sites-negocios':'desenvolvimento/#sites',
    'automacoes':'desenvolvimento/#automacoes','rag':'desenvolvimento/#rag','crms':'desenvolvimento/#crms','dashboards':'desenvolvimento/#dashboards',
    'websites':'desenvolvimento/#sites','landing-pages':'desenvolvimento/#landing-pages','apps-e-codigo':'desenvolvimento/#apps-e-codigo','sobre':'#contato','processo':'#contato'};
  if(D.body.dataset.page==='home'){var h=location.hash.slice(1);if(old[h]){var to=old[h];if(to.charAt(0)==='#'){var t=D.getElementById(to.slice(1));if(t)t.scrollIntoView()}else location.replace(to)}}

  /* ---------- video: carrega so ao tocar ---------- */
  var current=null;
  function stop(c){if(!c)return;var v=c.querySelector('video');if(v&&!v.paused)v.pause()}
  function wireVideo(c){
    var btn=c.querySelector('.play'), v=c.querySelector('video'), bar=c.querySelector('.bar i');
    if(!btn||!v)return;
    btn.addEventListener('click',function(){
      if(current&&current!==c)stop(current);
      current=c; c.classList.add('on'); v.controls=true; v.preload='auto';
      var p=v.play(); if(p&&p.catch)p.catch(function(){v.muted=true;v.play().catch(function(){})});
      v.focus({preventScroll:true});
    });
    if(bar)v.addEventListener('timeupdate',function(){if(v.duration)bar.style.width=(100*v.currentTime/v.duration)+'%'});
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)stop(e.target)})},{threshold:.2});
  }
  function wireAllVideos(scope){(scope||D).querySelectorAll('.clip[data-k="v"]').forEach(function(c){wireVideo(c);if(io)io.observe(c)})}

  /* ---------- YouTube: fachada, iframe so ao tocar ---------- */
  function wireYT(scope){(scope||D).querySelectorAll('.clip[data-k="yt"]').forEach(function(c){
    var btn=c.querySelector('.play');if(!btn)return;
    btn.addEventListener('click',function(){
      if(current)stop(current);
      var f=D.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+c.dataset.id+'?autoplay=1&rel=0&playsinline=1';
      f.title=btn.getAttribute('aria-label')||'YouTube';
      f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
      c.querySelector('.frame').appendChild(f); c.classList.add('on'); f.focus();
    });
  })}

  /* ---------- carrossel de post (rolagem nativa + setas) ---------- */
  D.querySelectorAll('.post').forEach(function(p){
    var s=p.querySelector('.slides'),n=s.children.length,cnt=p.querySelector('.ctl span'),pr=p.querySelector('.prev'),nx=p.querySelector('.next');
    function idx(){return Math.round(s.scrollLeft/s.clientWidth)}
    function upd(z){var i=z===0?0:idx();cnt.textContent=(i+1)+' / '+n;pr.disabled=i<=0;nx.disabled=i>=n-1}
    var raf=0;s.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){upd()})},{passive:true});
    function go(d){s.scrollTo({left:(idx()+d)*s.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
    pr.addEventListener('click',function(){go(-1)});nx.addEventListener('click',function(){go(1)});
    s.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
    s.addEventListener('focus',function(){var st=p.closest('.strip');if(st){var r=p.getBoundingClientRect(),q=st.getBoundingClientRect();if(r.left<q.left||r.right>q.right)st.scrollLeft+=r.left-q.left-parseFloat(getComputedStyle(st).scrollPaddingLeft||0)}});
    upd(0);
  });

  /* ---------- videos novos: assets/video/videos.json ---------- */
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function bi(o){if(o==null)return'';if(typeof o==='string')return esc(o);return '<span lang="pt">'+esc(o.pt||o.en||'')+'</span><span lang="en">'+esc(o.en||o.pt||'')+'</span>'}
  function clip(v,i,base){
    var h=v.formato==='16:9', id='nv-'+i, name=(v.titulo&&(v.titulo.pt||v.titulo))||'';
    return '<figure class="clip" data-k="v"><div class="frame'+(h?' h':'')+'">'
      +'<video id="'+id+'" preload="none" playsinline poster="'+esc(base+v.poster)+'"'+(v.legenda?'':'')+' aria-label="'+esc(name)+'">'
      +'<source src="'+esc(base+v.arquivo)+'" type="video/mp4">'+(v.legenda?'<track kind="captions" srclang="pt" label="Português" src="'+esc(base+v.legenda)+'" default>':'')+'</video>'
      +(v.duracao?'<span class="tc">'+esc(v.duracao)+(v.formato?' · '+esc(v.formato):'')+'</span>':'')
      +'<button type="button" class="play" aria-controls="'+id+'" aria-label="Tocar: '+esc(name)+'" data-en-aria="Play: '+esc((v.titulo&&v.titulo.en)||name)+'"><span class="ic">'+PLAY+'</span></button>'
      +'<span class="bar"><i></i></span></div>'
      +'<figcaption class="cap"><strong>'+bi(v.titulo)+'</strong>'+((v.cliente||v.descricao)?'<span>'+(v.cliente?esc(v.cliente)+(v.descricao?' · ':''):'')+bi(v.descricao)+'</span>':'')+'</figcaption></figure>';
  }
  var box=D.getElementById('novos');
  if(box&&window.fetch){
    fetch(box.dataset.src,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
      var list=(j&&j.videos||[]).filter(function(v){return v&&v.arquivo&&v.poster&&v.titulo});
      if(!list.length)return;
      if(list.map(function(v){return v.arquivo}).join('|')===box.dataset.sig)return;
      var base=box.dataset.base||'';
      var tops=list.filter(function(v){return v.destaque}).slice(0,2), rest=list.filter(function(v){return tops.indexOf(v)<0}), nt=tops.length;
      var html='';
      if(nt===1)html+='<div class="reel-main'+(tops[0].formato==='16:9'?'':' v')+'">'+clip(tops[0],0,base)+'</div>';
      else if(nt>1)html+='<div class="reel-main duo">'+tops.map(function(v,i){return clip(v,i,base)}).join('')+'</div>';
      if(rest.length)html+='<div class="strip r">'+rest.map(function(v,i){return clip(v,i+nt,base)}).join('')+'</div>';
      box.querySelector('.slot').innerHTML=html; box.hidden=false;
      wireAllVideos(box); setLang(root.dataset.lang);
    }).catch(function(){});
  }

  wireAllVideos(D); wireYT(D);

  /* ---------- desenvolvimento: filtro por area ---------- */
  var chips=D.querySelectorAll('.areas .chip[data-a]');
  if(chips.length){
    var rows=D.querySelectorAll('.list .row');
    function filt(a,push){
      chips.forEach(function(c){c.setAttribute('aria-pressed',c.dataset.a===a?'true':'false')});
      var Lm=D.getElementById('lista'),mp=D.getElementById('mais-p');if(Lm){if(a!=='todos')Lm.classList.add('tudo');else if(!Lm.dataset.aberta)Lm.classList.remove('tudo');if(mp)mp.hidden=Lm.classList.contains('tudo')}
      var n=0;rows.forEach(function(r){var ok=a==='todos'||r.dataset.a===a;r.hidden=!ok;if(ok)n++});
      var st=D.getElementById('conta');if(st)st.textContent=n;
      if(push)history.replaceState(null,'',a==='todos'?location.pathname:'#'+a);
    }
    var bm=D.getElementById('mais');if(bm)bm.addEventListener('click',function(){var L=D.getElementById('lista'),r=L.querySelector('.row.mais');L.dataset.aberta='1';filt('todos',false);L.classList.add('tudo');D.getElementById('mais-p').hidden=true;if(r)r.querySelector('a').focus()});
    chips.forEach(function(c){c.addEventListener('click',function(){filt(c.dataset.a,true)})});
    var h0=location.hash.slice(1); if(h0==='crm')h0='crms';
    var has=[].some.call(chips,function(c){return c.dataset.a===h0});
    if(has){filt(h0,false);var L=D.getElementById('lista');if(L)L.scrollIntoView()}
    else filt('todos',false);
    window.addEventListener('hashchange',function(){var h=location.hash.slice(1);if([].some.call(chips,function(c){return c.dataset.a===h})){filt(h,false);D.getElementById('lista').scrollIntoView()}});
  }
})();
