/* Always open over https (secure): needed for install, offline, phone lock and camera */
(function(){try{var l=location;if(l.protocol==="http:"&&!/^(localhost|127\.|192\.168\.|10\.|\[)/.test(l.hostname))l.replace("https://"+l.host+l.pathname+l.search+l.hash)}catch(e){}})();
(function(){var d=document,R=d.documentElement,S={getItem:function(){},setItem:function(){}};try{S=localStorage}catch(e){}
function L(){return R.dataset.lang||'hi'}function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function setL(l){R.dataset.lang=l;R.lang=l;try{S.setItem('l',l)}catch(e){}d.querySelectorAll('[data-l]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l==l)})}
setL(S.getItem('l')||'hi');d.querySelectorAll('[data-l]').forEach(function(b){b.onclick=function(){setL(b.dataset.l)}});
var sn=d.getElementById('sn');function sen(on){d.body.classList.toggle('senior',on);if(sn)sn.setAttribute('aria-pressed',on);try{S.setItem('s',on?'1':'')}catch(e){}}sen(!!S.getItem('s'));if(sn)sn.onclick=function(){sen(!d.body.classList.contains('senior'))};
var bk=d.getElementById('bk');if(bk)bk.onclick=function(){history.length>1?history.back():location.href='/'};
d.querySelectorAll('.listen').forEach(function(b){b.onclick=function(){var m=d.getElementById('lm');if(!window.speechSynthesis){if(m)m.textContent=L()=='hi'?'इस ब्राउज़र में ऑडियो उपलब्ध नहीं है।':'Audio is not available in this browser.';return}
if(speechSynthesis.speaking){speechSynthesis.cancel();return}var t=[].map.call(d.querySelectorAll('main [lang="'+L()+'"]'),function(e){return e.innerText}).join('. ');var u=new SpeechSynthesisUtterance(t);u.lang=L()=='hi'?'hi-IN':'en-IN';speechSynthesis.speak(u)}});
var TY={schemes:['योजना','Scheme'],documents:['दस्तावेज़','Document'],scams:['स्कैम से सुरक्षा','Scam safety'],pages:['जानकारी पेज','Info page']},SV={verified:['🟢','आधिकारिक स्रोत से सत्यापित','Verified from official source'],pending:['🟡','सत्यापन बाकी','Verification pending'],unverified:['🔴','सत्यापन आवश्यक','Verification Required']},RK={verified:0,pending:1,unverified:2};
var IDX=null;function load(cb){if(IDX)return cb();fetch('/search-index.json').then(function(r){return r.json()}).then(function(a){IDX=a;cb()}).catch(function(){IDX=[];cb()})}
function norm(s){return String(s).toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu,' ')}
function row(x){var v=SV[x.status]||SV.unverified,t=TY[x.type]||TY.pages;return '<div class="res"><a href="'+x.url+'"><b><span lang="hi">'+esc(x.hi)+'</span><span lang="en">'+esc(x.en)+'</span></b></a><br><small>'+'<span lang="hi">'+t[0]+'</span><span lang="en">'+t[1]+'</span> · <span lang="hi">'+(/State/.test(x.scope)?'राज्य के अनुसार':'केंद्र / पूरे भारत')+'</span><span lang="en">'+(/State/.test(x.scope)?'Varies by state':'Central / All India')+'</span> · '+(x.status==='verified'?'<span class="badge s-verified">'+v[0]+' <span lang="hi">'+v[1]+'</span><span lang="en">'+v[2]+'</span></span>':'')+(x.last_verified?' · '+esc(x.last_verified):'')+'</small></div>'}
function show(el,a,none){el.innerHTML=a.length?a.map(row).join(''):none}
var q=d.getElementById('q'),res=d.getElementById('res');
if(res&&q){var p=new URLSearchParams(location.search).get('q')||'';q.value=p;load(function(){var w=norm(p).split(/\s+/).filter(function(x){return x.length>1});if(!w.length){res.innerHTML='';return}
var a=IDX.map(function(x){var k=norm(x.hi+' '+x.en+' '+(x.kw||'')),s=0;w.forEach(function(z){if(k.indexOf(z)>-1)s++});return{x:x,s:s}}).filter(function(o){return o.s>0}).sort(function(a,b){return b.s-a.s||RK[a.x.status]-RK[b.x.status]}).map(function(o){return o.x});
show(res,a,'<p lang="hi">सत्यापित जानकारी अभी उपलब्ध नहीं है। आधिकारिक खोज के लिए india.gov.in देखें।</p><p lang="en">Verified information is not currently available. See india.gov.in for official search.</p>')})}
var m=d.getElementById('mic'),SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(m&&SR&&q){m.hidden=false;m.onclick=function(){var r=new SR();r.lang=L()=='hi'?'hi-IN':'en-IN';r.onresult=function(e){q.value=e.results[0][0].transcript;q.form.submit()};r.start()}}
var ff=d.getElementById('ff');if(ff)ff.onsubmit=function(e){e.preventDefault();var c=ff.cat.value,age=ff.age.value,st=ff.st.value;load(function(){var a=IDX.filter(function(x){var t=x.tags||[];if(x.state&&x.state!==st)return false;return t.indexOf(c)>-1||(age=='60+'&&t.indexOf('senior')>-1)});show(d.getElementById('fr'),a,'<p lang="hi">इस चयन के लिए सत्यापित योजना जानकारी अभी उपलब्ध नहीं है। myScheme (आधिकारिक) पर खोजें।</p><p lang="en">Verified scheme information for this selection is not currently available. Search on myScheme (official).</p>');d.getElementById('fn').hidden=false})};
var CQ=[['🏦','बैंक की समस्या','Banking problem','पहले अपने बैंक की शिकायत प्रक्रिया अपनाएँ। हल न हो तो बैंकिंग नियामक की आधिकारिक शिकायत व्यवस्था देखें।',"First use your bank's grievance process. If unresolved, see the banking regulator's official complaint route.",''],['💻','साइबर फ्रॉड','Cyber fraud','साइबर क्राइम की आधिकारिक रिपोर्टिंग व्यवस्था पर जाएँ।','Go to the official cybercrime reporting route.','/cyber-safety/'],['🛒','उपभोक्ता विवाद','Consumer dispute','पहले संबंधित कंपनी, फिर आधिकारिक उपभोक्ता शिकायत तंत्र।','The company first, then the official consumer grievance mechanism.',''],['🏛️','सरकारी सेवा में समस्या','Government service issue','संबंधित विभाग की शिकायत व्यवस्था या आधिकारिक सरकारी शिकायत पोर्टल।','The concerned department\'s grievance route or the official government grievance portal.',''],['🚑','आपातकाल','Emergency','तुरंत स्थानीय आपातकालीन सेवाओं से संपर्क करें। नंबर आधिकारिक स्रोत से जाँचें।','Contact local emergency services immediately. Confirm numbers from an official source.','/helplines/']],ct=d.getElementById('ct');
if(ct){ct.innerHTML=CQ.map(function(x,i){return '<button type="button" data-i="'+i+'">'+x[0]+' <span lang="hi">'+x[1]+'</span><span lang="en">'+x[2]+'</span></button>'}).join(' ');ct.onclick=function(e){var b=e.target.closest('button');if(!b)return;var x=CQ[b.dataset.i];d.getElementById('ca').innerHTML='<p class="note"><span lang="hi">'+x[3]+'</span><span lang="en">'+x[4]+'</span>'+(x[5]?' <a href="'+x[5]+'">→</a>':'')+'</p>'}}
var cp=d.getElementById('cp');if(cp)cp.onclick=function(){var t='Nagrik Saathi report: '+d.getElementById('rt').value+' — '+d.getElementById('rx').value;try{navigator.clipboard.writeText(t);d.getElementById('cm').textContent=L()=='hi'?'कॉपी हो गया।':'Copied.'}catch(e){}};
})();

/* Install as an app (help with Play Protect comes from /install-help.js) */
(function(){var dp=null,b=document.getElementById('ninst');if(!b)return;
var std=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone;if(std)return;
b.hidden=false;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e});
window.addEventListener('appinstalled',function(){b.hidden=true});
b.addEventListener('click',function(){if(window.IDInstall){IDInstall.open(dp);dp=null}else if(dp){dp.prompt();dp.userChoice.finally(function(){dp=null;b.hidden=true})}})})();

/* ===== ऊपर की "ऐप की तरह इंस्टॉल करें" पट्टी (सिर्फ़ जब browser अनुमति दे; ✕ से बंद) ===== */
/* Install help with Play Protect guidance: shared file install-help.js */
(function(){if(window.IDInstall||document.getElementById("id-install-js"))return;var s=document.createElement("script");s.id="id-install-js";s.src="/install-help.js";s.setAttribute("data-app","नागरिक साथी|Nagrik Saathi");(document.head||document.documentElement).appendChild(s)})();
(function(){try{var K="ia_bar_x",dp=null;
try{if(localStorage.getItem(K)==="1")return}catch(e){}
if((window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)||navigator.standalone)return;
if(/[?&]src=app/.test(location.search)||document.documentElement.classList.contains("app"))return;
function hi(){return /^hi/i.test(document.documentElement.lang||"")}
function txt(b){var h=hi();b.querySelector(".ia-t").textContent=h?"📲 इसे ऐप की तरह फ़ोन में रखें, इंस्टॉल करने पर बिना इंटरनेट भी चलेगी":"📲 Keep it on your phone like an app: once installed, it works even without internet";b.querySelector(".ia-i").textContent=h?"इंस्टॉल":"Install";b.querySelector(".ia-x").setAttribute("aria-label",h?"बंद करें":"Close")}
function show(){if(document.getElementById("iabar"))return;var b=document.createElement("div");b.id="iabar";
b.innerHTML='<span class="ia-t"></span><button type="button" class="ia-i"></button><button type="button" class="ia-x">✕</button>';txt(b);
b.querySelector(".ia-i").onclick=function(){if(window.IDInstall){IDInstall.open(dp);dp=null}else if(dp){dp.prompt();dp.userChoice.finally(function(){dp=null;b.remove()})}};
b.querySelector(".ia-x").onclick=function(){try{localStorage.setItem(K,"1")}catch(e){}b.remove()};
var h=document.querySelector("body > header, header#hd, header.site-header, header");if(h&&h.parentNode)h.parentNode.insertBefore(b,h.nextSibling);else document.body.insertBefore(b,document.body.firstChild);
try{new MutationObserver(function(){txt(b)}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})}catch(e){}}
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e;if(document.body)show();else document.addEventListener("DOMContentLoaded",show)});if(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||"")){if(document.body)show();else document.addEventListener("DOMContentLoaded",show)}
window.addEventListener("appinstalled",function(){var b=document.getElementById("iabar");if(b)b.remove()});
}catch(e){}})();

/* Offline helper for the installed app (see /sw.js). In the installed app, or once someone
   opens the install help, it saves every page so the whole site works without internet. */
(function(){try{if(!("serviceWorker" in navigator)||location.protocol!=="https:"||window.self!==window.top)return;
window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})});
function saveAll(){try{navigator.serviceWorker.ready.then(function(r){if(r.active)r.active.postMessage("save-all-pages")})}catch(e){}}
var std=(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
if(std)window.addEventListener("load",saveAll);
window.addEventListener("appinstalled",saveAll);document.addEventListener("id-install-open",saveAll)}catch(e){}})();
