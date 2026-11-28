'use strict';
/* iPhone: never zoom the page (pinch or double tap), so it can't get stuck zoomed in */
for(const ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
/* Draws the progress ring around the timer clock. Read-only: it only looks at the timer state from app.js. */
(()=>{
 const clock=document.getElementById('clock'),next=document.getElementById('next');
 if(!clock||!next)return;
 const wrap=document.createElement('div');wrap.className='clockWrap';
 clock.parentNode.insertBefore(wrap,clock);
 wrap.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ringBg" cx="50" cy="50" r="45" pathLength="100"/><circle class="ringFg" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg>';
 wrap.append(clock,next);
 const ring=wrap.querySelector('.ringFg');
 function draw(){
  try{
   const t=data&&data.timers[index],total=t?t.minutes*60000:0;
   let left=mode==='done'||mode==='announcing'?0:mode==='idle'?1:total?Math.max(0,Math.min(1,remaining/total)):0;
   ring.setAttribute('stroke-dashoffset',String(100-left*100));
   if(document.body.dataset.mode!==mode)document.body.dataset.mode=mode;
  }catch(e){}
 }
 setInterval(draw,250);draw();
})();
