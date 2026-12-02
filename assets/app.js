/* Viktorija Fitness · demo sajt (WebGlow Studio). Prijava na trening radi samo u ovom pregledaču (localStorage); ništa se ne šalje. */
(function(){
var CFG=window.VF||{};
var CITIES={sarajevo:"Sarajevo",bijeljina:"Bijeljina",online:"Online"};
/* primer rasporeda: dan (0=ned) -> [vreme, naziv] */
var SCHED={
 sarajevo:{1:[["18:00","Balkan Fit Step Kolo"]],3:[["18:00","Folk aerobik"]],5:[["17:30","Balkan Fit Step Kolo"]]},
 bijeljina:{2:[["18:00","Balkan Fit Step Kolo"]],4:[["18:00","Folk aerobik"]],6:[["10:00","Vikend kolo"]]},
 online:{1:[["20:00","Online trening uživo"]],2:[["20:00","Online trening uživo"]],4:[["20:00","Online trening uživo"]],0:[["19:00","Nedeljno istezanje"]]}
};
var DOWF=["Nedelja","Ponedjeljak","Utorak","Srijeda","Četvrtak","Petak","Subota"];
var DOWS=["ned","pon","uto","sri","čet","pet","sub"];
var MON=["januara","februara","marta","aprila","maja","juna","jula","avgusta","septembra","oktobra","novembra","decembra"];
var KEY="vf_booking_v1";
var IC={x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
var $=function(s,r){return(r||document).querySelector(s)};
var pad=function(n){return n<10?"0"+n:""+n};
var ymd=function(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
var parse=function(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])};
var fmt=function(s){var d=parse(s);return DOWF[d.getDay()].toLowerCase()+", "+d.getDate()+". "+MON[d.getMonth()]};
var esc=function(s){return String(s).replace(/[<>&"]/g,"")};
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function load(){try{var b=JSON.parse(localStorage.getItem(KEY));if(b&&parse(b.date)>=new Date(new Date().setHours(0,0,0,0)))return b}catch(e){}return null}
function save(b){try{localStorage.setItem(KEY,JSON.stringify(b))}catch(e){}}
function drop(){try{localStorage.removeItem(KEY)}catch(e){}}
function full(city,date,time){return hash(city+date+time)%100<22}
function opts(city){
 var out=[],now=new Date(),t0=new Date();t0.setHours(0,0,0,0);
 for(var i=0;i<21&&out.length<7;i++){
  var d=new Date(t0);d.setDate(d.getDate()+i);var sl=(SCHED[city]||{})[d.getDay()];if(!sl)continue;
  var ts=sl.filter(function(s){var p=s[0].split(":");return i>0||(+p[0]*60+ +p[1])>now.getHours()*60+now.getMinutes()+30});
  if(ts.length)out.push({date:ymd(d),slots:ts});
 }
 return out;
}
function nextDate(city,dow,time){var o=opts(city).filter(function(x){return parse(x.date).getDay()===dow});return o.length?o[0].date:null}

/* ---------- raspored ---------- */
var cur="sarajevo";
function renderSched(){
 var box=$("#sch");if(!box)return;var h="",n=0;
 [1,2,3,4,5,6,0].forEach(function(d){((SCHED[cur]||{})[d]||[]).forEach(function(s){
  h+='<div class="row" style="animation-delay:'+(n++*70)+'ms"><span class="d">'+DOWF[d]+'</span><span class="t">'+s[0]+'</span><span class="n">'+s[1]+'</span><button class="btn sm" type="button" data-book data-city="'+cur+'" data-dow="'+d+'" data-time="'+s[0]+'">Prijavi se</button></div>'});
 });
 box.innerHTML=h;
 document.querySelectorAll(".tab").forEach(function(t){var on=t.dataset.city===cur;t.classList.toggle("on",on);t.setAttribute("aria-selected",on)});
}
function renderMine(){
 var b=load(),m=$("#mine");
 var go=$(".fab .go span");if(go)go.textContent=b?"Moja prijava":"Prijavi se";
 if(!m)return;
 if(!b){m.hidden=true;return}
 m.hidden=false;
 m.innerHTML='<div><b>Tvoja prijava je sačuvana</b><p>'+esc(CITIES[b.city])+' · '+fmt(b.date)+' u '+b.time+' · '+esc(b.name)+'</p></div><button class="btn sm alt" type="button" data-book>Pogledaj / promijeni</button>';
}
document.addEventListener("click",function(e){var t=e.target.closest(".tab");if(t){cur=t.dataset.city;renderSched()}});

/* ---------- modal ---------- */
var root=document.createElement("div");root.className="bk";root.hidden=true;root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-labelledby","bk-t");
root.innerHTML='<div class="bk-ov" data-x></div><div class="bk-box" tabindex="-1"><div class="bk-top"><div><span class="bk-demo">DEMO</span><h2 id="bk-t">Prijava na trening</h2></div><button class="bk-x" type="button" data-x aria-label="Zatvori">'+IC.x+'</button></div><div class="bk-body"></div></div>';
document.body.appendChild(root);
var body=$(".bk-body",root),box=$(".bk-box",root),st={},last=null;
function open(pre){
 last=document.activeElement;var b=load();
 st={city:"sarajevo",date:null,time:null,name:"",phone:"",view:b?"mine":"form",edit:false};
 if(pre&&pre.city){st.city=pre.city;st.view="form";st.edit=!!b;if(b){st.name=b.name;st.phone=b.phone||""}
  var d=pre.dow!=null?nextDate(pre.city,pre.dow,pre.time):null;if(d){st.date=d;st.time=pre.time}}
 render();root.hidden=false;document.documentElement.classList.add("bk-open");
 requestAnimationFrame(function(){root.classList.add("on");box.focus()});
}
function close(){root.classList.remove("on");document.documentElement.classList.remove("bk-open");setTimeout(function(){root.hidden=true},260);if(last&&last.focus)last.focus()}
document.addEventListener("click",function(e){
 var b=e.target.closest("[data-book]");
 if(b){e.preventDefault();var d=b.dataset;open(d.city?{city:d.city,dow:d.dow!=null?+d.dow:null,time:d.time}:null);return}
 if(e.target.closest("[data-x]")&&root.contains(e.target))close();
});
document.addEventListener("keydown",function(e){if(!root.hidden&&e.key==="Escape")close()});
if(location.hash==="#prijava")setTimeout(function(){open()},400);

function render(){st.view==="mine"?viewMine():st.view==="gone"?viewGone():viewForm()}
function viewForm(){
 var o=opts(st.city),day=null;o.forEach(function(x){if(x.date===st.date)day=x});
 if(!day){st.date=null;st.time=null}
 var h='<p class="bk-n">Demo prikaz: prijava se čuva samo u tvom pregledaču i nigdje se ne šalje.</p>';
 h+='<p class="bk-l">1 · Gdje treniraš</p><div class="bk-c">'+Object.keys(CITIES).map(function(c){return '<button type="button" data-city="'+c+'" class="'+(st.city===c?"sel":"")+'">'+CITIES[c]+'</button>'}).join("")+'</div>';
 h+='<p class="bk-l">2 · Dan</p><div class="bk-c">'+o.map(function(x){var d=parse(x.date);return '<button type="button" data-date="'+x.date+'" class="'+(st.date===x.date?"sel":"")+'">'+DOWS[d.getDay()]+' '+d.getDate()+'.'+(d.getMonth()+1)+'.</button>'}).join("")+'</div>';
 if(day)h+='<p class="bk-l">3 · Termin</p><div class="bk-c">'+day.slots.map(function(s){var f=full(st.city,day.date,s[0]);return '<button type="button" data-time="'+s[0]+'" class="'+(st.time===s[0]?"sel":"")+'"'+(f?" disabled":"")+'>'+s[0]+'<small>'+(f?"popunjeno":s[1])+'</small></button>'}).join("")+'</div>';
 h+='<p class="bk-l">'+(day?"4":"3")+' · Tvoji podaci</p><form class="bk-f" novalidate><input name="n" placeholder="Ime i prezime" autocomplete="name" maxlength="50" value="'+esc(st.name)+'"><em class="bk-e" data-e="n"></em><input name="p" type="tel" placeholder="Telefon (nije obavezno)" autocomplete="tel" maxlength="24" value="'+esc(st.phone)+'"></form>';
 var ok=st.date&&st.time;
 h+='<div class="bk-a">'+(st.edit?'<button class="btn alt" type="button" data-cancel-edit>Nazad</button>':'')+'<button class="btn" type="button" data-save'+(ok?"":" disabled")+'>'+(st.edit?"Sačuvaj izmjenu":"Prijavi me")+'</button></div>';
 body.innerHTML=h;
}
function viewMine(){
 var b=load();if(!b){st.view="form";return render()}
 body.innerHTML='<div class="bk-card"><span class="ok">'+IC.ok+'</span><h3>Prijava je sačuvana</h3><dl><dt>Ime</dt><dd>'+esc(b.name)+'</dd><dt>Grad</dt><dd>'+esc(CITIES[b.city])+'</dd><dt>Dan</dt><dd>'+fmt(b.date)+'</dd><dt>Vrijeme</dt><dd>'+b.time+'</dd></dl></div>'+
 '<p class="bk-n">Ovo je demo: termin nije stvarno rezervisan. Na pravom sajtu bi Ivana dobila obavještenje, a ti potvrdu.</p>'+
 '<div class="bk-a"><button class="btn alt" type="button" data-edit>Promijeni</button><button class="btn" type="button" data-x>Zatvori</button></div>'+
 '<div style="text-align:center;margin-top:6px" id="cx"><button class="bk-link" type="button" data-ask>Otkaži prijavu</button></div>';
}
function viewGone(){
 body.innerHTML='<div class="bk-card"><h3>Prijava je otkazana</h3><p style="margin-top:6px;color:var(--muted)">Možeš se prijaviti za neki drugi termin kad god želiš.</p></div><div class="bk-a"><button class="btn alt" type="button" data-x>Zatvori</button><button class="btn" type="button" data-new>Nova prijava</button></div>';
}
root.addEventListener("click",function(e){
 var t=e.target.closest("button");if(!t)return;var d=t.dataset;
 if(d.city){var f=$(".bk-f",body);if(f){st.name=f.n.value;st.phone=f.p.value}st.city=d.city;st.date=null;st.time=null;render()}
 else if(d.date){var f2=$(".bk-f",body);st.name=f2.n.value;st.phone=f2.p.value;st.date=d.date;st.time=null;render()}
 else if(d.time){var f3=$(".bk-f",body);st.name=f3.n.value;st.phone=f3.p.value;st.time=d.time;render()}
 else if("save" in d){
  var f4=$(".bk-f",body),n=f4.n.value.trim();
  if(n.length<2){$('[data-e="n"]',f4).textContent="Upiši ime.";f4.n.focus();return}
  save({city:st.city,date:st.date,time:st.time,name:n,phone:f4.p.value.trim()});renderMine();st.view="mine";render();box.scrollTop=0}
 else if("edit" in d){var b=load();st.view="form";st.edit=true;st.city=b.city;st.date=b.date;st.time=b.time;st.name=b.name;st.phone=b.phone||"";render()}
 else if("cancelEdit" in d){st.view="mine";render()}
 else if("ask" in d){$("#cx").innerHTML='<span style="font-weight:700;font-size:14.5px">Sigurno otkazuješ? </span><button class="bk-link" type="button" data-yes>Da, otkaži</button><button class="bk-link" style="color:var(--muted)" type="button" data-no>Ne</button>'}
 else if("no" in d){st.view="mine";render()}
 else if("yes" in d){drop();renderMine();st.view="gone";render()}
 else if("new" in d){st={city:"sarajevo",date:null,time:null,name:"",phone:"",view:"form",edit:false};render()}
});

/* ---------- ostalo ---------- */
document.querySelectorAll(".mtab").forEach(function(b){b.addEventListener("click",function(){
 document.querySelectorAll(".mtab").forEach(function(x){x.classList.toggle("on",x===b)});
 $("#mapf").src="https://www.google.com/maps?q="+encodeURIComponent(b.dataset.q)+"&output=embed&z=12";
 $("#mapl").href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(b.dataset.q);
 $("#mapt").textContent=b.dataset.t;
})});
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.08});
document.querySelectorAll(".rv").forEach(function(e,i){e.style.transitionDelay=(i%3)*90+"ms";io.observe(e)});
renderSched();renderMine();
})();
