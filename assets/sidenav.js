/* 左側可收合目錄（講義網站用）：照本頁標題自動產生 */
(function(){
 'use strict';
 var me=document.currentScript;
 var ROOT=me.src.replace(/assets\/sidenav\.js(\?.*)?$/,'');
 var LEVELS=(me.getAttribute('data-levels')||'h2,h3').split(',');
 var PAGES=[
  ['index.html','電子講義首頁'],
  ['ch1.html','第 1 章　課程定位、風險與 AI 分工'],
  ['ch2.html','第 2 章　開發環境與金鑰安全'],
  ['ch3.html','第 3 章　規格與篩選條件'],
  ['ch4.html','第 4 章　用 AI 做出第一支投資工具'],
  ['ch5.html','第 5 章　回測與驗收'],
  ['ch6.html','第 6 章　Alpaca 模擬下單與風控防呆'],
  ['ch7.html','第 7 章　雲端排程與通知'],
  ['ch8.html','第 8 章　資訊整理與儀表板'],
  ['ch9.html','第 9 章　上線檢核與失效情境'],
  ['a08/','附件 08｜雲端排程與通知＋Alpaca 設定指南'],
  ['a09/','附件 09｜AI 開發工具對照表']
 ];
 var root=document.documentElement;
 var isHome=false;
 var mqWide=window.matchMedia('(min-width:1100px)');
 var KEY='mt-sn-collapsed';
 function store(v){try{localStorage.setItem(KEY,v);}catch(e){}}
 function stored(){try{return localStorage.getItem(KEY);}catch(e){return null;}}

 function el(tag,attrs,text){var n=document.createElement(tag);if(attrs)for(var k in attrs)n.setAttribute(k,attrs[k]);if(text!=null)n.textContent=text;return n;}
 function clean(t){return t.replace(/\s+/g,' ').replace(/^\s+|\s+$/g,'');}

 /* 目前是哪一頁 */
 var here=location.href.split('#')[0].split('?')[0];
 var rel=here.indexOf(ROOT)===0?here.slice(ROOT.length):'';
 if(rel==='')rel='index.html';
 else if(rel!=='index.html')rel=rel.replace(/index\.html$/,'');
 var cur=null;
 PAGES.forEach(function(p){if(p[0]===rel)cur=p;});
 isHome=rel==='index.html';

 /* Only course preferences and the last section are saved; no network APIs. */
 function getPref(key){try{return localStorage.getItem(key);}catch(e){return null;}}
 function putPref(key,value){try{localStorage.setItem(key,value);}catch(e){}}
 var carried={};
 try{if(window.name.indexOf('mt-course:')===0)carried=JSON.parse(window.name.slice(10));}catch(e){}
 if(!carried||typeof carried!=='object')carried={};
 function carry(){if(location.protocol==='file:')window.name='mt-course:'+JSON.stringify(carried);}
 var themeButton=document.getElementById('theme');
 function setTheme(theme){
  theme=theme==='dark'?'dark':'light';
  root.setAttribute('data-theme',theme);
  if(themeButton){themeButton.textContent=theme==='dark'?'淺色':'深色';themeButton.setAttribute('aria-pressed',String(theme==='dark'));themeButton.setAttribute('aria-label',theme==='dark'?'切換淺色主題':'切換深色主題');}
 }
 setTheme(carried.theme||getPref('mt-theme')||'light');
 document.addEventListener('click',function(e){if(!themeButton||!themeButton.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();var theme=root.dataset.theme==='dark'?'light':'dark';setTheme(theme);putPref('mt-theme',theme);carried.theme=theme;carry();},true);
 window.addEventListener('storage',function(e){if(e.key==='mt-theme'){carried.theme=e.newValue==='dark'?'dark':'light';setTheme(carried.theme);carry();}});
 window.mtCourseState={readLast:function(){try{var saved=JSON.parse(getPref('mt-last')||'null');return carried.last&&(!saved||(carried.last.at||0)>(saved.at||0))?carried.last:saved;}catch(e){return carried.last||null;}}};

 /* 側欄骨架 */
 var aside=el('aside',{'class':'sn',id:'sn','aria-label':'講義目錄'});
 var head=el('div',{'class':'sn-head'});
 var home=el('a',{'class':'sn-home',href:ROOT+'index.html'},'電子講義｜目錄');
 var close=el('button',{type:'button','class':'sn-x','aria-controls':'sn','aria-label':'收起目錄'},'« 收起');
 head.appendChild(home);
 if(!themeButton){themeButton=el('button',{type:'button','class':'sn-x sn-theme',id:'theme'},'深色');head.appendChild(themeButton);setTheme(root.dataset.theme);}
 head.appendChild(close);aside.appendChild(head);

 var pages=el('details',{'class':'sn-pages'});
 var sum=el('summary');sum.appendChild(document.createTextNode('切換講義：'));
 sum.appendChild(el('b',null,cur?cur[1].replace(/｜.*$/,'').replace(/　.*$/,''):'選一份'));
 pages.appendChild(sum);
 var pol=el('ol');
 PAGES.forEach(function(p){
  var li=el('li');var a=el('a',{href:ROOT+(p[0]==='index.html'?'index.html':p[0])},p[1]);
  if(cur&&p[0]===cur[0])a.setAttribute('aria-current','page');
  li.appendChild(a);pol.appendChild(li);
 });
 pages.appendChild(pol);aside.appendChild(pages);
 if(isHome){pages.open=true;pages.classList.add('sn-home-pages');}
 pages.addEventListener('toggle',function(){if(!pages.open)requestAnimationFrame(keepVisible);});

 /* 本頁標題 */
 var scope=document.querySelector('main')||document.body;
 var hs=isHome?[]:[].slice.call(scope.querySelectorAll(LEVELS.join(','))).filter(function(h){
  return !h.closest('nav,noscript,.sn,[hidden]')&&clean(h.textContent).length;
 });
 var items=[];var n=0;
 hs.forEach(function(h){
  var target=h;
  if(!h.id){
   var s=h.closest('summary');
   if(s&&s.parentElement&&s.parentElement.tagName==='DETAILS'&&s.parentElement.id)target=s.parentElement;
   else h.id='sn-h'+(++n);
  }
  items.push({lv:h.tagName.toLowerCase(),text:clean(h.textContent),t:target});
 });
 var links=[];
 var groups=[],stack=[],manual={};
 try{manual=JSON.parse(getPref('mt-tree-'+rel)||'{}');}catch(e){}
 function setGroup(group,open){group.list.hidden=!open;group.button.setAttribute('aria-expanded',String(open));}
 if(items.length){
  var nav=el('nav',{'class':'sn-toc','aria-label':'本頁段落'});
  var ol=el('ol');
  items.forEach(function(it,index){
   var level=Number(it.lv.slice(1));
   while(stack.length&&stack[stack.length-1].level>=level)stack.pop();
   var parent=stack.length?stack[stack.length-1]:null;
   var li=el('li',{'class':'l'+it.lv.slice(1)});
   var row=el('div',{'class':'sn-row'});
   var a=el('a',{href:'#'+it.t.id},it.text);a._t=it.t;
   a._groups=parent?parent.groups:[];
   row.appendChild(a);li.appendChild(row);(parent?parent.list:ol).appendChild(li);links.push(a);
   var children=index+1<items.length&&Number(items[index+1].lv.slice(1))>level;
   if(children){
    var list=el('ol',{id:'sn-group-'+index});
    var button=el('button',{type:'button','class':'sn-branch','aria-label':'展開或收合：'+it.text,'aria-controls':list.id});
    row.insertBefore(button,a);li.appendChild(list);
    var group={list:list,button:button,id:it.t.id,level:level,groups:a._groups};groups.push(group);
    var open=Object.prototype.hasOwnProperty.call(manual,group.id)?manual[group.id]:rel.indexOf('ch')===0;
    setGroup(group,open);
    button.addEventListener('click',function(){var open=button.getAttribute('aria-expanded')!=='true';manual[group.id]=open;putPref('mt-tree-'+rel,JSON.stringify(manual));setGroup(group,open);});
    stack.push({level:level,list:list,groups:a._groups.concat([group])});
   }
  });
  nav.appendChild(ol);aside.appendChild(nav);
 }else{
  pages.open=true;
 }

 var btn=el('button',{type:'button','class':'sn-open-btn','aria-controls':'sn','aria-expanded':'false','aria-label':'打開目錄'});
 btn.appendChild(el('span',{'aria-hidden':'true'},'☰'));btn.appendChild(document.createTextNode('目錄'));
 var back=el('div',{'class':'sn-backdrop','aria-hidden':'true'});
 document.body.appendChild(aside);document.body.appendChild(back);document.body.appendChild(btn);

 /* 開關 */
 function isOpen(){return root.classList.contains('sn-open');}
 function setMode(){
  var wide=mqWide.matches;
  root.classList.toggle('sn-docked',wide);root.classList.toggle('sn-overlay',!wide);
 }
 function setOpen(open,remember){
  root.classList.toggle('sn-open',open);
  btn.setAttribute('aria-expanded',String(open));
  aside.setAttribute('aria-hidden',String(!open));
  if('inert' in aside)aside.inert=!open;
  if(remember&&mqWide.matches)store(open?'0':'1');
 }
 setMode();
 setOpen(mqWide.matches&&stored()!=='1',false);
 var onMq=function(){setMode();setOpen(mqWide.matches&&stored()!=='1',false);};
 if(mqWide.addEventListener)mqWide.addEventListener('change',onMq);else if(mqWide.addListener)mqWide.addListener(onMq);
 btn.addEventListener('click',function(){setOpen(true,true);var f=links.filter(function(a){return a.classList.contains('on');})[0]||close;f.focus({preventScroll:true});keepVisible();});
 close.addEventListener('click',function(){setOpen(false,true);btn.focus({preventScroll:true});});
 back.addEventListener('click',function(){setOpen(false,false);});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen()&&!mqWide.matches){setOpen(false,false);btn.focus();}});

 /* 點目錄：先打開收合的段落，再捲過去 */
 function reveal(t){for(var p=t;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true;}}
 aside.addEventListener('click',function(e){
  var a=e.target.closest('a');if(!a||!a._t)return;
  e.preventDefault();e.stopPropagation();
  reveal(a._t);
  if(!mqWide.matches)setOpen(false,false);
  mark(a);lockFor();
  requestAnimationFrame(function(){
   a._t.scrollIntoView({block:'start'});
   try{history.replaceState(null,'','#'+a._t.id);}catch(err){}
  });
 });
 /* 點了目錄之後，捲動停下來之前不改標示（避免捲到頁尾時標錯） */
 var locked=false,settle=null;
 function lockFor(){locked=true;clearTimeout(settle);settle=setTimeout(function(){locked=false;},400);}

 /* 捲動時標出目前段落 */
 function mark(on){
  links.forEach(function(a){a.classList.toggle('on',a===on);if(a===on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  if(rel.indexOf('a0')===0)groups.forEach(function(g){if(!Object.prototype.hasOwnProperty.call(manual,g.id))setGroup(g,(on._groups||[]).indexOf(g)>=0||on._t.id===g.id);});
  if(!isHome&&cur){var last={page:rel,hash:'#'+on._t.id,title:on.textContent,at:Date.now()};putPref('mt-last',JSON.stringify(last));carried.last=last;carry();}
  keepVisible();
 }
 function keepVisible(){
  var on=links.filter(function(a){return a.classList.contains('on');})[0];var box=aside.querySelector('.sn-toc');
  if(!on||!box)return;
  var r=on.getBoundingClientRect(),b=box.getBoundingClientRect();
  if(r.top<b.top+8||r.bottom>b.bottom-8)box.scrollTop+=r.top-b.top-b.height/3;
 }
 var ticking=false;
 function spy(){
  ticking=false;if(!links.length)return;
  var tops=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
  var vh=window.innerHeight,atEnd=window.scrollY+vh>=document.documentElement.scrollHeight-4;
  var best=null,lastSeen=null;
  links.forEach(function(a){
   var t=a._t;if(!t.offsetParent&&t!==document.body)return;
   var top=t.getBoundingClientRect().top,line=tops+(parseFloat(getComputedStyle(t).scrollMarginTop)||0)+32;
   if(top<=line)best=a;
   if(top<vh*0.85)lastSeen=a;
  });
  if(atEnd&&lastSeen)best=lastSeen;
  if(!best)best=links[0];
  if(!best.classList.contains('on'))mark(best);
 }
 window.addEventListener('scroll',function(){
  if(locked){lockFor();return;}
  if(!ticking){ticking=true;requestAnimationFrame(spy);}
 },{passive:true});
 window.addEventListener('load',spy);spy();

 /* 頁首原本的「目錄」按鈕改叫「搜尋」（它的功能是找節號、檔名） */
 var old=document.getElementById('toc-toggle');
 if(old){old.textContent='搜尋';old.setAttribute('aria-label','搜尋節號或檔名');}
})();
