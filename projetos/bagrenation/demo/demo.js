/* BAGRENATION · demonstração local (portfólio).
   A interface é a do app real; aqui nada conecta em servidor: a sala, as pessoas e as mensagens são fictícias,
   a "tela compartilhada" e a "webcam" são desenhadas neste arquivo, e o que você digita fica só nesta aba. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  const estreita = () => window.matchMedia('(max-width: 960px)').matches;
  let visivel = true;

  // ---------- aviso de demonstração ----------
  const aviso = document.querySelector('.demo-aviso');
  let dentro = false; try { dentro = window.self !== window.top; } catch (e) { dentro = true; }
  if (aviso && dentro) aviso.remove(); // dentro do case a moldura já diz que é demonstração
  else if (aviso) {
    aviso.querySelector('.demo-x').addEventListener('click', () => aviso.remove());
    const pb = document.createElement('button');
    pb.type = 'button'; pb.className = 'demo-pausa'; pb.setAttribute('data-reduzir-movimento', '');
    const pinta = () => { pb.textContent = pausado ? 'Retomar' : 'Pausar'; pb.setAttribute('aria-label', pausado ? 'Retomar animação' : 'Pausar animação'); pb.setAttribute('aria-pressed', String(pausado)); };
    pb.addEventListener('click', () => { pausado = !pausado; try { localStorage.setItem('calmo', pausado ? '1' : '0'); } catch (e) {} pinta(); aplicaPausa(); });
    aviso.insertBefore(pb, aviso.querySelector('.demo-x'));
    setTimeout(pinta, 0);
  }

  const st = $('statusText'); if (st) st.textContent = 'Demo';

  // ---------- recado curto (role=status) ----------
  const recado = document.createElement('div');
  recado.className = 'demo-recado';
  recado.setAttribute('role', 'status');
  recado.setAttribute('aria-live', 'polite');
  document.body.append(recado);
  let recadoT = 0;
  function diz(txt) {
    recado.textContent = txt;
    recado.classList.add('on');
    clearTimeout(recadoT);
    recadoT = setTimeout(() => recado.classList.remove('on'), 3600);
  }

  // ---------- tela compartilhada: um jogo inventado, desenhado aqui ----------
  function jogo(W, H) {
    const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const g = c.getContext('2d');
    let t = 0;
    function quadro() {
      t += 1;
      const hz = H * 0.46;
      const ceu = g.createLinearGradient(0, 0, 0, hz);
      ceu.addColorStop(0, '#07040f'); ceu.addColorStop(1, '#3a0f5c');
      g.fillStyle = ceu; g.fillRect(0, 0, W, hz);
      // sol em faixas
      const sx = W / 2, sy = hz - 6, r = H * 0.2;
      for (let i = 0; i < 9; i++) {
        g.fillStyle = i % 2 ? '#ff2bd6' : '#ffd23c';
        const y0 = sy - r + i * (r / 9) * 1.05;
        const half = Math.sqrt(Math.max(0, r * r - (sy - y0) ** 2));
        g.fillRect(sx - half, y0, half * 2, (r / 9) * 0.7);
      }
      // chão
      g.fillStyle = '#0d0a1c'; g.fillRect(0, hz, W, H - hz);
      g.strokeStyle = '#00f0ff'; g.lineWidth = 2;
      for (let i = -12; i <= 12; i++) {
        g.beginPath(); g.moveTo(sx + i * 18, hz); g.lineTo(sx + i * W * 0.11, H); g.stroke();
      }
      const off = (t * 4) % 40;
      for (let k = 0; k < 14; k++) {
        const y = hz + ((k * 40 + off) ** 1.6) / 22;
        if (y > H) break;
        g.globalAlpha = Math.min(1, (y - hz) / 60);
        g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      }
      g.globalAlpha = 1;
      // estrada e faixas
      g.fillStyle = '#1a1433';
      g.beginPath(); g.moveTo(sx - 24, hz); g.lineTo(sx + 24, hz); g.lineTo(sx + W * 0.36, H); g.lineTo(sx - W * 0.36, H); g.fill();
      g.fillStyle = '#ffd23c';
      for (let k = 0; k < 8; k++) {
        const p = ((k / 8) + (t % 30) / 240) % 1, y = hz + (H - hz) * p * p, w = 3 + 14 * p;
        g.fillRect(sx - w / 2, y, w, 6 + 30 * p * p);
      }
      // carro (pixel)
      const cx = sx + Math.sin(t / 26) * W * 0.07, cy = H * 0.8, u = Math.round(W / 120);
      const carro = ['....aaaaaa....', '...abbbbbba...', '..abbccccbba..', '.aaaaaaaaaaaa.', 'addddddddddddd', 'add.dddddd.dda', '.ee........ee.'];
      const cor = { a: '#ff2bd6', b: '#7b2dff', c: '#00f0ff', d: '#ff2bd6', e: '#05030b' };
      carro.forEach((linha, y) => [...linha].forEach((ch, x) => {
        if (ch === '.') return; g.fillStyle = cor[ch]; g.fillRect(cx - 7 * u + x * u, cy + y * u, u, u);
      }));
      // HUD
      g.font = `${Math.round(H / 22)}px "Press Start 2P", monospace`;
      g.fillStyle = '#39ff88'; g.fillText('VOLTA 2/3', W * 0.04, H * 0.88);
      g.fillStyle = '#ffd23c'; g.fillText(`${String(98000 + t * 7).replace(/\B(?=(\d{3})+$)/g, '.')}`, W * 0.04, H * 0.95);
      g.fillStyle = '#00f0ff'; g.textAlign = 'right'; g.fillText('NEON RUN · FASE 3', W * 0.96, H * 0.09); g.textAlign = 'left';
    }
    quadro();
    return { canvas: c, quadro };
  }

  function webcam(W, H) {
    const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const g = c.getContext('2d');
    let t = 0;
    function quadro() {
      t += 1;
      const fundo = g.createLinearGradient(0, 0, W, H);
      fundo.addColorStop(0, '#1d1640'); fundo.addColorStop(1, '#3a1d4f');
      g.fillStyle = fundo; g.fillRect(0, 0, W, H);
      g.fillStyle = '#ff2bd6'; g.globalAlpha = 0.25; g.fillRect(W * 0.62, H * 0.12, W * 0.3, H * 0.42); g.globalAlpha = 1; // quadro na parede
      const bob = Math.sin(t / 18) * 3, cx = W * 0.42;
      g.fillStyle = '#120d26';
      g.beginPath(); g.ellipse(cx, H * 1.05, W * 0.26, H * 0.36, 0, 0, Math.PI * 2); g.fill(); // ombros
      g.beginPath(); g.arc(cx, H * 0.48 + bob, H * 0.2, 0, Math.PI * 2); g.fill(); // cabeça
      g.strokeStyle = '#00f0ff'; g.lineWidth = H * 0.035; // fone
      g.beginPath(); g.arc(cx, H * 0.48 + bob, H * 0.23, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      g.fillStyle = '#00f0ff'; g.fillRect(cx - H * 0.27, H * 0.44 + bob, H * 0.07, H * 0.14); g.fillRect(cx + H * 0.2, H * 0.44 + bob, H * 0.07, H * 0.14);
    }
    quadro();
    return { canvas: c, quadro };
  }

  const fontes = [];
  function liga(video, fonte, fps) {
    if (!video || !fonte.canvas.captureStream) return;
    video.muted = true; video.playsInline = true; video.autoplay = true;
    video.srcObject = fonte.canvas.captureStream(fps);
    video.play().catch(() => {});
    fontes.push(fonte);
  }
  const telaVideo = document.querySelector('#stage .tile video');
  liga(telaVideo, jogo(960, 540), 30);
  for (const v of document.querySelectorAll('#camList video')) liga(v, webcam(480, 270), 15);

  let pausado = false;
  try { pausado = localStorage.getItem('calmo') === '1'; } catch (e) {}
  function aplicaPausa() {
    const parar = pausado || reduz.matches;
    document.documentElement.classList.toggle('demo-calmo', parar);
    for (const v of document.querySelectorAll('#stage video, #camList video')) { if (parar) v.pause(); else v.play().catch(() => {}); }
  }
  window.demoControle = { pausa(b) { pausado = !!b; aplicaPausa(); }, visivel(b) { visivel = !!b; } };
  reduz.addEventListener('change', aplicaPausa);
  aplicaPausa();
  let ultimo = 0;
  function laco(ts) {
    if (visivel && !pausado && !reduz.matches && document.visibilityState === 'visible' && ts - ultimo > 33) {
      ultimo = ts;
      for (const f of fontes) f.quadro();
    }
    requestAnimationFrame(laco);
  }
  requestAnimationFrame(laco);

  // ---------- quem está falando (anel verde), como no app ----------
  const falantes = ['demo-p2', 'demo-p3', 'demo-p4'];
  function falando() {
    const quem = falantes[Math.floor(Math.random() * falantes.length)];
    for (const el of document.querySelectorAll('[data-id] > .avatar.speaking')) el.classList.remove('speaking');
    if (!mudoSala) for (const el of document.querySelectorAll(`[data-id="${quem}"] > .avatar`)) el.classList.add('speaking');
  }
  setInterval(falando, 1700);

  // ---------- tempo de chamada ----------
  let seg = 10;
  const relogio = [$('callTime'), ...document.querySelectorAll('.chan-time')].filter(Boolean);
  setInterval(() => {
    seg += 1;
    const txt = `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
    for (const el of relogio) el.textContent = txt;
  }, 1000);

  // ---------- microfone e som da sala ----------
  let mudoMic = false, mudoSala = false;
  function icone(btn, nome) { const u = btn && btn.querySelector('use'); if (u) u.setAttribute('href', `#i-${nome}`); }
  function pintaVoz() {
    for (const b of [$('micBtn'), $('sideMic')].filter(Boolean)) {
      b.setAttribute('aria-pressed', String(mudoMic)); icone(b, mudoMic ? 'mic-off' : 'mic');
      b.setAttribute('aria-label', mudoMic ? 'Ativar microfone' : 'Silenciar microfone');
    }
    for (const b of [$('deafBtn'), $('sideDeaf')].filter(Boolean)) {
      b.setAttribute('aria-pressed', String(mudoSala)); icone(b, mudoSala ? 'headset-off' : 'headset');
      b.setAttribute('aria-label', mudoSala ? 'Ligar o som da sala' : 'Desligar o som da sala');
    }
    const txt = $('vbText');
    if (txt) txt.textContent = `Na voz com 2 pessoas · ${mudoSala ? 'som da sala desligado' : mudoMic ? 'microfone mudo' : 'microfone ligado'}`;
  }
  for (const id of ['micBtn', 'sideMic']) $(id)?.addEventListener('click', () => { mudoMic = !mudoMic; pintaVoz(); });
  for (const id of ['deafBtn', 'sideDeaf']) $(id)?.addEventListener('click', () => { mudoSala = !mudoSala; if (mudoSala) mudoMic = true; pintaVoz(); });

  // ---------- canal de voz x #chat (tela estreita mostra um por vez) ----------
  const sala = $('room');
  function vista(v) {
    sala.dataset.view = v;
    $('roomTitle').textContent = v === 'chat' ? 'chat' : 'Canal de voz';
    $('topIcon')?.setAttribute('href', v === 'chat' ? '#i-hash' : '#i-vol');
    $('chanChat')?.setAttribute('aria-current', v === 'chat' ? 'page' : 'false');
    $('chanVoice')?.setAttribute('aria-current', v === 'voice' ? 'page' : 'false');
    if (estreita()) painel(false);
    if (v === 'chat') rolaChat();
  }
  $('chanChat')?.addEventListener('click', () => vista('chat'));
  $('chanVoice')?.addEventListener('click', () => vista('voice'));
  $('vconnGo')?.addEventListener('click', () => vista('voice'));

  // ---------- gaveta de canais (celular) ----------
  const lateral = $('panel');
  let voltaFoco = null;
  function painel(abre, lado) {
    if (!lateral) return;
    const gaveta = estreita();
    if (abre && gaveta) voltaFoco = document.activeElement;
    if (abre) lateral.dataset.lado = lado || 'esq';
    lateral.hidden = !abre;
    $('panelScrim').hidden = !(abre && estreita());
    $('chanBtn')?.setAttribute('aria-expanded', String(abre && lateral.dataset.lado !== 'dir'));
    $('panelBtn')?.setAttribute('aria-expanded', String(abre && lateral.dataset.lado === 'dir'));
    document.body.classList.toggle('demo-gaveta', !!(gaveta && abre));
    if (gaveta && abre) setTimeout(() => focaveis()[0]?.focus(), 0);
    if (gaveta && !abre && voltaFoco && voltaFoco.focus) { voltaFoco.focus(); voltaFoco = null; }
  }
  function focaveis() { return [...lateral.querySelectorAll('button, input, a[href], [tabindex="0"]')].filter((el) => !el.closest('[hidden]') && el.offsetParent !== null); }
  document.addEventListener('keydown', (e) => { // gaveta do celular: Esc fecha, Tab fica dentro
    if (!estreita() || lateral.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); painel(false); return; }
    if (e.key !== 'Tab') return;
    const f = focaveis(); if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  });
  $('chanBtn')?.addEventListener('click', () => painel(lateral.hidden, 'esq'));
  $('panelBtn')?.addEventListener('click', () => painel(lateral.hidden, 'dir'));
  $('panelClose')?.addEventListener('click', () => painel(false));
  $('panelScrim')?.addEventListener('click', () => painel(false));
  function ajusta() { if (estreita()) { painel(false); if (sala.dataset.view !== 'chat') sala.dataset.view = 'voice'; } else painel(true); }
  window.matchMedia('(max-width: 960px)').addEventListener('change', ajusta);
  ajusta();

  // ---------- modo foco e retrair chat ----------
  let foco = '', chatFora = false;
  function pintaFoco() {
    if (foco) sala.dataset.focus = foco; else delete sala.dataset.focus;
    $('focusBar').hidden = !foco;
    if (chatFora) sala.dataset.chatoff = ''; else delete sala.dataset.chatoff;
    $('chatTop').setAttribute('aria-pressed', String(chatFora));
    $('chatTopLabel').textContent = chatFora ? 'Mostrar chat' : 'Retrair chat';
    $('chatTop').hidden = !!foco;
    $('focusBtn')?.setAttribute('aria-pressed', String(!!foco));
    $('focusScreen')?.setAttribute('aria-pressed', String(foco === 'screen'));
    $('focusPeople')?.setAttribute('aria-pressed', String(foco === 'people'));
    const tela = document.querySelector('#stage .tile');
    if (tela) tela.classList.toggle('focused', foco === 'screen');
    $('stage').classList.toggle('has-focus', foco === 'screen');
    $('empty').hidden = foco !== 'people';
  }
  const alterna = () => { foco = foco ? '' : 'screen'; if (sala.dataset.view !== 'voice') vista('voice'); pintaFoco(); };
  $('focusTop')?.addEventListener('click', alterna);
  $('focusBtn')?.addEventListener('click', alterna);
  $('focusScreen')?.addEventListener('click', () => { foco = 'screen'; pintaFoco(); });
  $('focusPeople')?.addEventListener('click', () => { foco = 'people'; pintaFoco(); });
  $('focusExit')?.addEventListener('click', () => { foco = ''; pintaFoco(); });
  $('chatTop')?.addEventListener('click', () => { chatFora = !chatFora; pintaFoco(); });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'Escape' && foco) { foco = ''; pintaFoco(); }
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) alterna();
  });

  // ---------- tela cheia da transmissão (como no app) ----------
  for (const b of document.querySelectorAll('.tile .js-full')) {
    b.addEventListener('click', () => {
      const tile = b.closest('.tile');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (tile.requestFullscreen) tile.requestFullscreen().catch(() => diz('Tela cheia bloqueada aqui: abra a demo em tela própria.'));
    });
  }

  // ---------- volume por pessoa (barra com preenchimento) ----------
  for (const r of document.querySelectorAll('input[type="range"]')) {
    const pinta = () => r.style.setProperty('--fill', `${(r.value - (r.min || 0)) / ((r.max || 1) - (r.min || 0)) * 100}%`);
    r.addEventListener('input', pinta);
  }

  // ---------- popups da barra (voz, câmera, qualidade, status) ----------
  function popup(btnId, popId) {
    const b = $(btnId), p = $(popId);
    if (!b || !p) return;
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const abre = p.hidden;
      for (const q of document.querySelectorAll('.pop')) q.hidden = true;
      p.hidden = !abre; b.setAttribute('aria-expanded', String(abre));
    });
  }
  popup('voiceBtn', 'voicePop'); popup('settingsBtn', 'settings'); popup('camPickBtn', 'camPop'); popup('statusBtn', 'statusPop');
  document.addEventListener('click', (e) => { if (!e.target.closest('.pop')) for (const q of document.querySelectorAll('.pop')) q.hidden = true; });
  for (const seg of document.querySelectorAll('.q-seg')) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      for (const x of seg.querySelectorAll('.seg-btn')) x.setAttribute('aria-pressed', String(x === b));
    });
  }

  // ---------- ações que na demo só explicam ----------
  const explica = {
    shareBtn: 'No app, aqui você escolhe a tela, a janela ou o jogo, com o som junto.',
    swapBtn: 'No app, troca a tela transmitida sem encerrar a transmissão.',
    audioBtn: 'No app, liga ou desliga o som da sua transmissão para todos.',
    camBtn: 'No app, liga a sua webcam no canal de voz.',
    djBtn: 'Bagre DJ: no app, a música toca para todo mundo do canal, no mesmo ponto.',
    leaveBtn: 'No app, sai do canal de voz e continua no #chat.',
    vconnLeave: 'No app, sai do canal de voz e continua no #chat.',
    joinVoiceBtn: 'Você já está no canal de voz desta demonstração.',
    fileBtn: 'No app, manda imagem, GIF ou vídeo (até 25 MB). Aqui nada é enviado.',
  };
  for (const [id, txt] of Object.entries(explica)) $(id)?.addEventListener('click', (e) => { e.preventDefault(); diz(txt); });
  for (const b of document.querySelectorAll('.chan-add, .chan-gear, .js-avatar, .js-sfx, .wbtn, .vwatch')) {
    b.addEventListener('click', (e) => { e.preventDefault(); diz('Demonstração: isto funciona no app de verdade.'); });
  }

  // ---------- #chat: o que você digita fica só nesta aba ----------
  const log = $('chatLog'), rolagem = $('chatScroll'), campo = $('chatInput');
  function rolaChat() { if (rolagem) rolagem.scrollTop = rolagem.scrollHeight; }
  function hora() { const d = new Date(); return `hoje ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
  function molde(nome) {
    const base = [...log.querySelectorAll('.msg')].reverse().find((li) => li.querySelector('.msg-name')?.textContent === nome && li.querySelector('.msg-text'));
    return base ? base.cloneNode(true) : null;
  }
  function poe(nome, texto) {
    const li = molde(nome);
    if (!li) return;
    li.querySelector('.msg-media')?.remove();
    li.dataset.id = String(log.children.length + 1);
    li.querySelector('time').textContent = hora();
    li.querySelector('time').removeAttribute('datetime');
    li.querySelector('.msg-text').textContent = texto; // texto puro: nada de HTML vindo do campo
    log.append(li);
    rolaChat();
  }
  const respostas = [
    ['Player3', 'kkkk essa curva aí é a pior'],
    ['Player2', 'segura no meio da pista que o turbo vem'],
    ['Player4', 'GG demais'],
  ];
  let r = 0, digitando = 0;
  $('chatForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = (campo.value || '').trim().slice(0, 300);
    if (!t) return;
    poe('Player1', t);
    campo.value = '';
    const [quem, fala] = respostas[r++ % respostas.length];
    const aviso2 = $('typing');
    clearTimeout(digitando);
    if (aviso2) { aviso2.textContent = `${quem} está digitando…`; aviso2.hidden = false; }
    digitando = setTimeout(() => { if (aviso2) { aviso2.textContent = ''; } poe(quem, fala); }, 1400);
  });
  rolaChat();
  pintaVoz();
})();
