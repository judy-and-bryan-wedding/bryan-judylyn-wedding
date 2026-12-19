(function(){
  const monogram=document.querySelector('.hero>.mono');
  if(!monogram||monogram.closest('.monogram-magic'))return;

  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const magic=document.createElement('div');
  magic.className='monogram-magic';
  magic.tabIndex=0;
  magic.setAttribute('role','button');
  magic.setAttribute('aria-label','Celebrate Judylyn and Bryan');
  magic.title='Tap for a little wedding magic';
  monogram.before(magic);
  magic.append(monogram);

  const shine=monogram.cloneNode(false);
  shine.className='monogram-shine';
  shine.alt='';
  shine.setAttribute('aria-hidden','true');
  magic.append(shine);

  let celebrationTimer=0;
  function celebrate(){
    if(reducedMotion.matches)return;
    clearTimeout(celebrationTimer);
    magic.classList.remove('is-celebrating');
    void magic.offsetWidth;
    magic.classList.add('is-celebrating');

    const count=16;
    for(let index=0;index<count;index++){
      const angle=(Math.PI*2*index/count)-Math.PI/2+(Math.random()-.5)*.22;
      const distance=72+Math.random()*82;
      const spark=document.createElement('span');
      const leaf=index%4===1;
      spark.className='mono-spark'+(leaf?' is-leaf':'');
      spark.textContent=leaf?'❧':index%3===0?'✦':'·';
      spark.setAttribute('aria-hidden','true');
      spark.style.setProperty('--spark-x',(Math.cos(angle)*distance).toFixed(1)+'px');
      spark.style.setProperty('--spark-y',(Math.sin(angle)*distance).toFixed(1)+'px');
      spark.style.setProperty('--spark-r',Math.round((Math.random()-.5)*220)+'deg');
      spark.style.setProperty('--spark-size',(leaf?14+Math.random()*8:12+Math.random()*9).toFixed(1)+'px');
      spark.style.setProperty('--spark-time',(1.05+Math.random()*.5).toFixed(2)+'s');
      magic.append(spark);
      spark.addEventListener('animationend',()=>spark.remove(),{once:true});
    }
    celebrationTimer=setTimeout(()=>magic.classList.remove('is-celebrating'),900);
  }

  magic.addEventListener('click',celebrate);
  magic.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){
      event.preventDefault();
      celebrate();
    }
  });

  if(!reducedMotion.matches){
    setTimeout(()=>{
      if(document.visibilityState==='visible')celebrate();
    },2100);
  }
})();
