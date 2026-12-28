// Daily totals only (opens, store taps): no cookies, no ids. <script data-src="card|web">
(function(){
var s=document.currentScript.getAttribute('data-src'),u=navigator.userAgent;
if(navigator.webdriver)return;
var d=/iPhone|iPod/.test(u)?'iphone':/Android/.test(u)?'android':'other';
function hit(e){
try{if(sessionStorage.getItem('ts-'+s+e))return;sessionStorage.setItem('ts-'+s+e,'1')}catch(x){}
var a='https://pa-flyfishing-backend.onrender.com/link-stats/'+s+'/'+e+'/'+d;
if(!(navigator.sendBeacon&&navigator.sendBeacon(a)))fetch(a,{method:'POST',mode:'no-cors',keepalive:true}).catch(function(){})}
hit('open');
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.store');
if(a)hit(a.href.indexOf('play.google')>0?'googleplay':'appstore')});
})();
