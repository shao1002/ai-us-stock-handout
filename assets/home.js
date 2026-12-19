/* Same state owner as the chapter and guide sidebar; no network requests. */
(function(){
 'use strict';
 var resume=document.getElementById('rd-resume');
 var last=window.mtCourseState&&window.mtCourseState.readLast();
 if(last&&/^(ch[1-9]\.html|a0[89]\/)\s*$/.test(last.page)&&/^#[\w-]+$/.test(last.hash)){
  resume.href=last.page+last.hash;
  resume.textContent='接著上次看到的地方 →';
  resume.title=last.title||'';
 }
})();
