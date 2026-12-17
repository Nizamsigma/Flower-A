const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// huruf judul muncul satu per satu
let i=0;
all('.line').forEach(l=>{
  l.innerHTML=[...l.textContent].map(c=>`<span class="ch" style="transition-delay:${i++*40}ms">${c===' '?'&nbsp;':c}</span>`).join('');
});

// loader: hitung angka hanya di kunjungan pertama
const loader=$('#loader');
const show=()=>{loader.classList.add('done');document.body.classList.add('ready')};
let seen=false;
try{seen=sessionStorage.getItem('seen');sessionStorage.setItem('seen','1')}catch(e){}
if(seen||calm){loader.textContent='';setTimeout(show,100)}
else{let n=0;const t=setInterval(()=>{n=Math.min(n+4,100);loader.textContent=n;if(n===100){clearInterval(t);show()}},30)}
addEventListener('pageshow',e=>{if(e.persisted)show()});

// transisi pindah halaman
all('a[href]').forEach(l=>l.addEventListener('click',e=>{
  if(calm||l.target||l.protocol!==location.protocol||l.pathname===location.pathname||e.ctrlKey||e.metaKey)return;
  e.preventDefault();loader.textContent='';loader.classList.remove('done');
  setTimeout(()=>location.href=l.href,700);
}));

// gambar cadangan kalau file di folder img belum ada
all('img[data-backup]').forEach(im=>{
  const pakai=()=>{im.onerror=null;im.src=im.dataset.backup};
  im.onerror=pakai; if(im.complete&&!im.naturalWidth)pakai();
});

// menu
const burger=$('#burger'), menu=$('#menu');
const toggle=o=>{menu.classList.toggle('open',o);burger.textContent=o?'Tutup':'Menu';burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>toggle(!menu.classList.contains('open'));
all('#menu a').forEach(a=>a.onclick=()=>toggle(false));

// cursor, magnetic, marquee, parallax
const cur=$('#cur');
let mx=-200,my=-200,x=-200,y=-200,off=0,last=scrollY,dir=1;
addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
const hover=(sel,cls,text='')=>all(sel).forEach(el=>{
  el.addEventListener('mouseenter',()=>{cur.classList.add(cls);cur.textContent=text});
  el.addEventListener('mouseleave',()=>{cur.classList.remove(cls);cur.textContent=''});
});
hover('a,button,.row','hover'); hover('.work','view','Lihat');
if(!calm){
  all('.mag').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.3}px,${(e.clientY-r.top-r.height/2)*.4}px)`});
    b.addEventListener('mouseleave',()=>b.style.transform='');
  });
  const mq=$('#mq'); if(mq)mq.innerHTML=mq.innerHTML.repeat(4);
  (function loop(){
    x+=(mx-x)*.15; y+=(my-y)*.15; cur.style.transform=`translate(${x}px,${y}px)`;
    const d=scrollY-last; last=scrollY; if(d) dir=Math.sign(d);
    off-=(1+Math.abs(d)*.3)*dir;
    if(mq){const w=mq.offsetWidth/4; off=((off%w)-w)%w; mq.style.transform=`translateX(${off}px)`}
    const bn=$('.banner'); if(bn){const r=bn.getBoundingClientRect(); $('#par').style.transform=`translateY(${(r.top+r.height/2-innerHeight/2)*-.08}px)`}
    requestAnimationFrame(loop);
  })();
}

// reveal saat scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
all('.rv').forEach(el=>io.observe(el));

// form -> WhatsApp
if($('#form'))$('#form').onsubmit=e=>{
  e.preventDefault();
  open('https://wa.me/6285166983268?text='+encodeURIComponent(`Halo Nizam, aku ${$('#nama').value}. ${$('#pesan').value}`),'_blank');
};

// garis progres + teks menyala saat scroll
all('.big').forEach(p=>p.innerHTML=p.textContent.split(' ').map(w=>`<span class="w">${w}</span>`).join(' '));
const onScroll=()=>{
  $('#bar').style.transform=`scaleX(${scrollY/(document.body.scrollHeight-innerHeight||1)})`;
  all('.big').forEach(p=>{
    const k=(innerHeight*.9-p.getBoundingClientRect().top)/(innerHeight*.45);
    const s=p.querySelectorAll('.w');
    s.forEach((w,j)=>w.classList.toggle('on',calm||j<k*s.length));
  });
};
addEventListener('scroll',onScroll,{passive:true}); onScroll();

// kartu miring 3D + klik untuk perbesar
all('.work .pic').forEach(p=>{
  p.addEventListener('mousemove',e=>{if(calm)return;const r=p.getBoundingClientRect();
    p.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*14}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*14}deg)`});
  p.addEventListener('mouseleave',()=>p.style.transform='');
  p.onclick=()=>{if(!p.querySelector('img').naturalWidth)return;$('#box img').src=p.querySelector('img').src;$('#box').classList.add('open')};
});
if($('#box'))$('#box').onclick=()=>$('#box').classList.remove('open');
addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);$('#box')?.classList.remove('open')}});

// video maju-mundur mengikuti scroll
const sc=$('.scrub');
if(sc){
  const vid=sc.querySelector('video'); let now=0;
  // ambient light: salinan kecil video yang diburamkan di belakangnya
  const glow=document.createElement('canvas'); glow.width=32; glow.height=18;
  vid.before(glow);
  const kuas=glow.getContext('2d');
  addEventListener('touchstart',()=>vid.play().then(()=>vid.pause()).catch(()=>{}),{once:true});
  (function step(){
    const r=sc.getBoundingClientRect();
    const p=Math.min(Math.max(-r.top/(r.height-innerHeight),0),1);
    if(vid.duration){
      now+=(p*vid.duration-now)*.12;
      if(!vid.seeking&&Math.abs(vid.currentTime-now)>.02)vid.currentTime=now;
    }
    // transisi: membesar saat masuk, mengecil saat keluar
    if(!calm){
      const k=Math.min(Math.max(r.top/innerHeight,(innerHeight-r.bottom)/innerHeight,0),1);
      vid.style.transform=glow.style.transform=`scale(${1-k*.2})`;
    }
    if(vid.readyState>=2)kuas.drawImage(vid,0,0,32,18);
    requestAnimationFrame(step);
  })();
}
