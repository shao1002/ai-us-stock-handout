/* 附件 08：長的提示詞先收起來，跟第 7 章講義的提示詞框同一種操作（2026-12-21）。要排在 copy_command.js 後面。 */
(function(){
 'use strict';
 var MIN=12,boxes=[];
 var style=document.createElement('style');
 style.textContent='.cmd-pre.guide-fold{background:var(--code,#f6f8fa);border-radius:6px;padding-bottom:1px;margin:10px 0}.cmd-pre.guide-fold>pre{margin:0;background:none}'
  +'.cmd-pre.guide-fold.folded>pre{max-height:var(--preview,8em);overflow:hidden;-webkit-mask-image:linear-gradient(#000 65%,transparent);mask-image:linear-gradient(#000 65%,transparent)}'
  +'.guide-toggle{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 32px);margin:10px 16px 12px;border:1px solid var(--teal,#1f6f6b);border-radius:8px;background:var(--panel,#fff);color:var(--teal,#1f6f6b);font:inherit;font-size:14px;font-weight:700;min-height:40px;padding:6px 12px;cursor:pointer}'
  +'.guide-toggle:hover{background:var(--teal-soft,#e0f0ee)}.guide-toggle:focus-visible{outline:2px solid var(--teal,#1f6f6b);outline-offset:2px}'
  +'.guide-toggle::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg)}.guide-toggle[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}'
  +'@media print{.cmd-pre.guide-fold.folded>pre{max-height:none!important;overflow:visible;-webkit-mask-image:none;mask-image:none}.guide-toggle{display:none!important}}';
 document.head.appendChild(style);
 Array.prototype.slice.call(document.querySelectorAll('.cmd-pre>pre')).forEach(function(pre,index){
  if(pre.textContent.replace(/\n+$/,'').split('\n').length<MIN)return;
  var box=pre.parentNode,button=document.createElement('button');
  pre.id=pre.id||'guide-prompt-'+index;
  button.type='button';button.className='guide-toggle';button.setAttribute('aria-controls',pre.id);
  function set(folded){box.classList.toggle('folded',folded);button.textContent=folded?'展開全文':'收合';button.setAttribute('aria-expanded',String(!folded));if(folded)pre.scrollTop=0;}
  function measure(){var s=getComputedStyle(pre),line=parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.6;box.style.setProperty('--preview',(line*4+parseFloat(s.paddingTop)+parseFloat(s.paddingBottom))+'px');}
  button.addEventListener('click',function(){
   var folded=!box.classList.contains('folded');set(folded);
   if(folded){var top=box.getBoundingClientRect().top;if(top<90)window.scrollBy({top:top-90,behavior:'instant'});}
  });
  box.classList.add('guide-fold');pre.after(button);measure();set(true);
  window.addEventListener('resize',measure,{passive:true});
  boxes.push(function(){set(false);});
 });
 // 按 Ctrl+F 找字時先全部展開，不然找到的字會被蓋住
 document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f')boxes.forEach(function(open){open();});});
})();
