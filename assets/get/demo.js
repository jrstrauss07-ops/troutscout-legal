// Phone demo on /, /get and /qr: Scout Scanner's filters and cards lift off the phone (a see-through
// layer that starts POP seconds into tour.mp4), and the video rests while it is off screen.
// The tap hint and the "Get the app" button point at the visitor's own store.
(function(){
var u=navigator.userAgent,an=/Android/i.test(u),ip=/iPhone|iPod|iPad/.test(u),
b=document.querySelector('.download-button'),
g=document.querySelector('a.store[href*="play.google"],a.gd-store[href*="play.google"]'),
t=document.querySelector('a.store.tap,a.gd-store.gd-tap');
if(b&&(an||ip))b.href=an?'https://play.google.com/store/apps/details?id=com.jrstrauss.paflyfishing':'https://apps.apple.com/us/app/troutscout-fishing-forecasts/id6811968545';
if(an&&g&&t){var c=t.classList.contains('tap')?'tap':'gd-tap';
[].slice.call(t.querySelectorAll('i,svg')).forEach(function(x){g.appendChild(x)});t.classList.remove(c);g.classList.add(c)}
})();
(function(){
var v=document.querySelector('[data-demo] video'),box=document.querySelector('[data-pops]');
if(!v||!box)return;
if(matchMedia('(prefers-reduced-motion:reduce)').matches){v.removeAttribute('autoplay');v.pause();return}
var POP=27.9,END=35.7,blob,img,url;
function drop(){if(img){img.remove();URL.revokeObjectURL(url);img=null}}
v.addEventListener('timeupdate',function load(){if(v.currentTime<8)return;v.removeEventListener('timeupdate',load);
fetch('/assets/get/pop.webp').then(function(r){return r.ok?r.blob():null}).then(function(b){blob=b}).catch(function(){})});
(function tick(){var t=v.currentTime;
if(img&&(t<POP-.1||t>END||v.paused))drop();
else if(!img&&blob&&!v.paused&&t>=POP&&t<POP+.25){url=URL.createObjectURL(blob);img=new Image();img.alt='';img.src=url;box.appendChild(img)}
requestAnimationFrame(tick)})();
if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){var p=v.play();if(p)p.catch(function(){})}else v.pause()}).observe(v);
})();
