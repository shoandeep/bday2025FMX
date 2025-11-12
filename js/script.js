// Utility: safe query
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

// Footer year
$('#year').textContent = new Date().getFullYear();

// Smooth scroll to memories
$('#scrollBtn')?.addEventListener('click', () => {
  $('#memories')?.scrollIntoView({ behavior: 'smooth' });
});

// Typewriter lines
const LINES = [
  'Another year, another reason to adore you.',
  'Your smile is my favorite view.',
  'Thank you for being wonderfully you.',
];

function typewriter(el, lines, speed=36, pause=1400){
  if(!el) return;
  let line = 0, char = 0;
  function tick(){
    if(line >= lines.length){ line = 0; }
    const current = lines[line];
    el.textContent = current.slice(0, char++);
    if(char <= current.length){
      setTimeout(tick, speed);
    }else{
      setTimeout(() => { char = 0; line++; tick(); }, pause);
    }
  }
  tick();
}

typewriter($('#typewriter'), LINES);

// Modal logic
const modal = $('#surpriseModal');
$('#playBtn')?.addEventListener('click', () => {
  modal?.classList.add('show');
  modal?.setAttribute('open', '');
  modal?.setAttribute('aria-hidden', 'false');
});
$('#closeModal')?.addEventListener('click', () => {
  modal?.classList.remove('show');
  modal?.removeAttribute('open');
  modal?.setAttribute('aria-hidden', 'true');
});

// Music control (graceful if missing)
const bg = $('#bg-music');
const playMusicBtn = $('#playMusic');
function disableMusicBtn(msg='Music not found'){
  if(playMusicBtn){
    playMusicBtn.disabled = true;
    playMusicBtn.textContent = msg;
    playMusicBtn.classList.add('disabled');
  }
}
if(!bg || !bg.getAttribute('src')){
  disableMusicBtn();
}else{
  bg.addEventListener('error', () => disableMusicBtn());
  playMusicBtn?.addEventListener('click', async () => {
    try{
      await bg.play();
    }catch(err){ /* likely autoplay blocked or no source */ }
  });
}

// Confetti
function shootConfetti(){
  const fn = window.confetti;
  if(typeof fn !== 'function') return;
  const end = Date.now() + 800;
  (function frame(){
    fn({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.55 },
      colors: ['#ff5fa2','#ffc371','#ffffff']
    });
    fn({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.55 },
      colors: ['#ff5fa2','#ffc371','#ffffff']
    });
    if(Date.now() < end){ requestAnimationFrame(frame); }
  })();
}

$('#confettiBtn')?.addEventListener('click', (e) => {
  // Fallback injection if confetti missing (quick lightweight particles)
  if(typeof window.confetti !== 'function'){
    for(let i=0;i<28;i++){
      const d = document.createElement('div');
      const size = Math.random()*6+4;
      d.style.cssText = 'position:fixed;top:50%;left:50%;width:'+size+'px;height:'+size+'px;background:hsl('+Math.random()*360+'deg 90% 60%);border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);';
      document.body.appendChild(d);
      let x=window.innerWidth/2, y=window.innerHeight/2;
      const vx = (Math.random()-0.5)*14; let vy = (Math.random()-0.8)*14;
      let life=0, max=70+Math.random()*30;
      (function anim(){
        x+=vx; y+=vy; vy+=0.35; life++;
        d.style.left=x+'px'; d.style.top=y+'px'; d.style.opacity=(1-life/max).toFixed(2);
        if(life<max) requestAnimationFrame(anim); else d.remove();
      })();
    }
  } else {
    shootConfetti();
  }
  // If 3D cake is active, just celebrate
  if(document.body.getAttribute('data-cake3d') === '1'){
    // Additional burst for 3D as well
    setTimeout(()=> shootConfetti(), 500);
    const btn = e.currentTarget;
    if(btn && btn instanceof HTMLElement){ btn.textContent = 'Celebrate again!'; }
    return;
  }
  const flame = $('.flame');
  if(!flame) return;
  const btn = e.currentTarget;
  const isOut = !flame.classList.contains('out');
  if(isOut){
    // Extinguish
    flame.classList.add('out');
    // Create a few smoke puffs
    const cake = $('.cake');
    if(cake){
      for(let i=0;i<4;i++){
        const s = document.createElement('div');
        s.className = 'smoke';
        s.style.left = '50%';
        s.style.top = (-10 - Math.random()*4) + 'px';
        s.style.width = s.style.height = (10 + Math.random()*6) + 'px';
        s.style.animationDelay = (i*0.08)+'s';
        cake.appendChild(s);
        s.addEventListener('animationend', ()=> s.remove());
      }
    }
    if(btn && btn instanceof HTMLElement){ btn.textContent = 'Relight Candle'; btn.setAttribute('aria-pressed','true'); }
    shootConfetti();
    // Extra celebratory burst after a short delay
    setTimeout(()=> shootConfetti(), 450);
  }else{
    // Relight
    flame.classList.remove('out');
    if(btn && btn instanceof HTMLElement){ btn.textContent = 'Blow the Candle'; btn.setAttribute('aria-pressed','false'); }
  }
});

// Generic carousels (supports multiple instances); fade mode for .qualities
(function(){
  const cars = $$('.carousel');
  cars.forEach((car) => {
    const list = $('.slides', car);
    const slides = $$('.slide', car);
    if(!list || slides.length === 0) return;
    let index = 0;
  const isFade = car.classList.contains('qualities') || car.classList.contains('fade');
    // Dots removed

    // initialize
    if(isFade){
      slides.forEach((s,i)=> s.classList.toggle('active', i===0));
      // For fixed memories carousel, CSS controls height. Skip JS height set.
      if(!car.classList.contains('fixed-memories')){
        const firstImg = slides[0]?.querySelector('img');
        if(firstImg){
          const setH = ()=>{ list.style.height = firstImg.clientHeight + 'px'; };
          if(firstImg.complete){ setH(); } else { firstImg.addEventListener('load', setH, { once:true }); }
        }
      }
    }else{
      list.style.transform = 'translateX(0%)';
    }

    const goTo = (i)=>{
      index = (i + slides.length) % slides.length;
      if(isFade){
        const active = slides[index];
        slides.forEach((s,si)=> s.classList.toggle('active', si===index));
        // Adjust container height to natural image height
        if(active){
          const img = active.querySelector('img');
          if(img){
            const adjust = ()=>{
              const h = img.naturalHeight && img.naturalWidth ? (img.naturalHeight * (active.clientWidth / img.naturalWidth)) : img.clientHeight;
              // include caption only for qualities carousel
              if(car.classList.contains('qualities')){
                // Height adjustments skipped (fixed container). Update external caption.
                const captionEl = car.querySelector('.carousel-caption');
                const cap = active.querySelector('figcaption');
                if(captionEl){ captionEl.textContent = cap ? cap.textContent : ''; }
              } else if(!car.classList.contains('fixed-memories')){
                list.style.height = h + 'px';
              }
            };
            if(img.complete){ adjust(); } else { img.addEventListener('load', adjust, { once:true }); }
          }
        }
      }else{
        list.style.transform = `translateX(-${index*100}%)`;
        list.style.transition = 'transform .4s ease';
      }
      // (no dots)
    };

    $('.next', car)?.addEventListener('click', () => { goTo(index+1); });
    $('.prev', car)?.addEventListener('click', () => { goTo(index-1); });

    // Auto-rotate for qualities carousel
    let timer;
  const interval = 5000;
  const start = ()=>{ if(isFade && !timer){ timer = setTimeout(tick, interval); } };
    const stop = ()=>{ if(timer){ clearTimeout(timer); timer = null; } };
    function tick(){
      goTo(index+1);
      timer = setTimeout(tick, interval);
    }
    car.addEventListener('mouseenter', stop);
    car.addEventListener('mouseleave', start);
    start();
    // Initial height set for fade carousels
    if(isFade){ goTo(0); }
  });
})();

// 3D cake: attempt to show spline if loaded
function init3DCake(){
  const spline = $('#splineCake');
  const fallback = $('.fallback-cake');
  if(!spline) return;
  const actualURL = spline.getAttribute('data-spline-url') || '';
  // Do nothing if placeholder still present
  if(!actualURL || actualURL.includes('REPLACE_WITH_SCENE_URL')){
    spline.style.display='none';
    return;
  }
  const showViewer = () => {
    // Set the runtime URL attribute used by the web component
    spline.setAttribute('url', actualURL);
    spline.style.display='block';
    if(fallback) fallback.classList.add('hidden');
    // Mark 3D active and adjust UI
    document.body.setAttribute('data-cake3d','1');
    const btn = $('#confettiBtn');
    if(btn) btn.textContent = 'Celebrate!';
    const hint = document.querySelector('#wish .hint');
    if(hint) hint.textContent = 'Enjoy the 3D cake. Tap Celebrate for confetti!';
  };
  if('customElements' in window && typeof customElements.whenDefined === 'function'){
    customElements.whenDefined('spline-viewer').then(showViewer).catch(()=>{});
  }else{
    // If customElements unsupported, keep fallback
  }
}
document.addEventListener('DOMContentLoaded', init3DCake);

// Click-to-open envelope reveal
(function initLetterClick(){
  const section = document.getElementById('letter');
  if(!section) return;
  const envelope = section.querySelector('.envelope');
  const paper = section.querySelector('#love-letter-paper');
  if(!envelope || !paper) return;

  const open = () => {
    if(section.classList.contains('open')) return;
    section.classList.add('open');
    // ARIA updates
    if(envelope instanceof HTMLElement){
      envelope.setAttribute('aria-expanded', 'true');
    }
    if(paper instanceof HTMLElement){
      paper.setAttribute('aria-hidden', 'false');
    }
  };

  envelope.addEventListener('click', open);
  envelope.addEventListener('keydown', (e) => {
    const key = e.key;
    if(key === 'Enter' || key === ' '){
      e.preventDefault();
      open();
    }
  });
})();

// Cursor heart follower
(function initCursorHeart(){
  const el = document.querySelector('.cursor-heart');
  if(!el) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = window.innerWidth/2, ty = window.innerHeight/2; // target
  let x = tx, y = ty; // current
  let raf = 0;
  function move(){
    if(reduce){
      el.style.left = tx + 'px';
      el.style.top  = ty + 'px';
      raf = 0; return;
    }
    // lerp for a smooth follow
    x += (tx - x) * 0.22;
    y += (ty - y) * 0.22;
    el.style.left = x + 'px';
    el.style.top  = y + 'px';
    raf = requestAnimationFrame(move);
  }
  function onPoint(e){
    if(e.touches && e.touches.length){
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }else{
      tx = e.clientX; ty = e.clientY;
    }
    if(!raf){ raf = requestAnimationFrame(move); }
  }
  window.addEventListener('pointermove', onPoint, { passive:true });
  window.addEventListener('touchstart', onPoint, { passive:true });
  window.addEventListener('touchmove', onPoint, { passive:true });
  // place initially near center
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
})();
