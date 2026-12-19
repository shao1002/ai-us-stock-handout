/* 行內的完整指令後面加「複製」鈕；只提到檔名或半截指令的不加（2026-12-19） */
(function(){
 'use strict';
 var START=/^(?:(?:python3?|py|pip3?|pytest|git|ssh|scp|sudo|systemctl|journalctl|npm|claude|codex|winget|curl|export|cp|mkdir|chmod|Set-Location) \S|cd [~.\/\\'"A-Za-z]|open -\S+ \S|\$env:\w+\s*=|\/[a-z][a-z-]+ \S)/;
 var PART=['python run.py','python minute_run.py','python run.py --compare','systemctl status'];
 var root=document.querySelector('main')||document.body;
 function full(text){return START.test(text)&&PART.indexOf(text)<0;}
 function copy(text,button){
  function done(ok){button.textContent=ok?'已複製':'請手動選取';clearTimeout(button._t);button._t=setTimeout(function(){button.textContent='複製';},2000);}
  function fallback(){var t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}document.body.removeChild(t);button.focus({preventScroll:true});done(ok);}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(function(){done(true);},fallback);else fallback();
 }
 function make(text,cls){
  var b=document.createElement('button');b.type='button';b.className=cls;b.textContent='複製';
  b.setAttribute('aria-live','polite');b.title='複製這段文字';
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();copy(text,b);});
  return b;
 }
 var style=document.createElement('style');
 style.textContent='.cmd-copy{display:inline-block;min-height:30px;min-width:0;margin:2px 2px 2px 6px;padding:1px 10px;font:inherit;font-size:13px;line-height:1.6;vertical-align:middle;white-space:nowrap;cursor:pointer;color:var(--teal,#1f6f6b);background:var(--panel,#fff);border:1px solid var(--teal,#1f6f6b);border-radius:8px}'
  +'.cmd-copy:hover{background:var(--teal-soft,#e0f0ee)}.cmd-copy:focus-visible{outline:2px solid var(--teal,#1f6f6b);outline-offset:2px}'
  +'.cmd-pre{position:relative}.cmd-pre>pre{padding-right:84px;white-space:pre-wrap;overflow-wrap:anywhere;min-height:52px;box-sizing:border-box}.cmd-pre>.cmd-copy{position:absolute;top:11px;right:10px;margin:0}'
  +'@media print{.cmd-copy{display:none!important}.cmd-pre>pre{padding-right:14px}}';
 document.head.appendChild(style);
 Array.prototype.slice.call(root.querySelectorAll('code')).forEach(function(code){
  if(code.closest('pre,a,button,summary,h1,h2,h3,h4,nav,noscript'))return;
  var text=code.textContent.replace(/\s+/g,' ').trim();
  if(full(text))code.after(make(text,'cmd-copy'));
 });
 Array.prototype.slice.call(root.querySelectorAll('pre')).forEach(function(pre){
  if(pre.closest('.codebox'))return;
  var box=document.createElement('div');box.className='cmd-pre';pre.before(box);box.appendChild(pre);
  box.appendChild(make(pre.textContent.replace(/\n+$/,''),'cmd-copy'));
 });
})();
