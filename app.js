import {config} from './config.js';
const $=id=>document.getElementById(id);const status=t=>$('status').textContent=t;
function tick(){let s=Math.max(0,Math.floor((new Date(config.date)-Date.now())/1000));$('countdown').replaceChildren(...[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map((v,i)=>{let d=document.createElement('div');d.className='unit';d.innerHTML=`<b>${String(v).padStart(2,'0')}</b><small>${['DAYS','HOURS','MINS','SECS'][i]}</small>`;return d}));if(!s){$('occasion').textContent='Our forever begins.';$('countdown').hidden=true}}tick();setInterval(tick,1000);
const song=$('song'), music=$('music'), intro=$('intro');
let fadeFrame=0, audioContext, gain;
if(config.music){song.src=config.music;}
function syncMusic(){music.textContent=song.paused?'♫ Play':'Ⅱ Pause';music.setAttribute('aria-label',song.paused?'Play background music':'Pause background music');}
async function playMusic(){
  cancelAnimationFrame(fadeFrame);
  try{
    // Web Audio gain also supports gradual volume changes on mobile Safari.
    if(!audioContext && (window.AudioContext||window.webkitAudioContext)){
      audioContext=new (window.AudioContext||window.webkitAudioContext)();
      gain=audioContext.createGain();gain.gain.value=0;
      audioContext.createMediaElementSource(song).connect(gain).connect(audioContext.destination);
    }
    if(gain){gain.gain.cancelScheduledValues(audioContext.currentTime);gain.gain.setValueAtTime(0,audioContext.currentTime);audioContext.resume().catch(()=>{});}else{song.volume=0;}
    await song.play();
    if(gain){gain.gain.linearRampToValueAtTime(.65,audioContext.currentTime+4);}else{const start=performance.now();function fade(now){if(song.paused)return;const t=Math.min(1,(now-start)/4000);song.volume=.65*t;if(t<1)fadeFrame=requestAnimationFrame(fade);}fadeFrame=requestAnimationFrame(fade);}
  }catch(e){music.title='Tap to retry music playback';}syncMusic();
}
song.addEventListener('play',syncMusic);song.addEventListener('pause',syncMusic);
$('enter').onclick=()=>{ $('enter').disabled=true; if(config.music){music.hidden=false;playMusic();} intro.classList.add('leaving');document.body.classList.add('entered');setTimeout(()=>{intro.hidden=true;},1300); };
music.onclick=()=>{if(song.paused)playMusic();else{cancelAnimationFrame(fadeFrame);song.pause();}};
let page=0;
function chapter(){
  const c=config.chapters[page], album=$('album');
  const photoPage=document.createElement('div');
  photoPage.className='journal-page photo-page';
  const photoCutout=document.createElement('div');
  photoCutout.className='photo-cutout';
  const tape=document.createElement('span');
  tape.className='paper-tape';
  tape.setAttribute('aria-hidden','true');
  const photo=document.createElement(c.photo?'img':'div');
  if(c.photo){photo.src=c.photo;photo.alt=c.title;}
  else{photo.className='placeholder';photo.innerHTML='<span>our memory<br>goes here</span>';}
  const photoLabel=document.createElement('span');
  photoLabel.className='photo-label';
  photoLabel.textContent='a page from our story';
  photoCutout.append(tape,photo,photoLabel);
  const littleNote=document.createElement('p');
  littleNote.className='margin-note';
  littleNote.textContent='keep this moment forever';
  photoPage.append(photoCutout,littleNote);

  const copyPage=document.createElement('div');
  copyPage.className='journal-page copy-page';
  const salutation=document.createElement('p');
  salutation.className='salutation';
  salutation.textContent='dear diary,';
  const title=document.createElement('h3');
  title.textContent=c.title;
  const caption=document.createElement('p');
  caption.className='chapter-caption';
  caption.textContent=c.caption;
  const keepsake=document.createElement('p');
  keepsake.className='keepsake-note';
  keepsake.textContent='A moment worth keeping, tucked safely between these pages.';
  const flower=document.createElement('span');
  flower.className='pressed-flower';
  flower.setAttribute('aria-hidden','true');
  copyPage.append(salutation,title,caption,keepsake,flower);

  album.replaceChildren(photoPage,copyPage);
  $('page-status').textContent=`${page+1} of ${config.chapters.length}`;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    album.animate(
      [{opacity:.35,transform:'translateY(10px) rotate(.6deg)'},{opacity:1,transform:'translateY(0) rotate(0)'}],
      {duration:520,easing:'ease-out'}
    );
  }
}
chapter();
$('prev').onclick=()=>{page=(page+config.chapters.length-1)%config.chapters.length;chapter()};
$('next').onclick=()=>{page=(page+1)%config.chapters.length;chapter()};
$('close').onclick=()=>$('viewer').close();
if(config.url&&config.key){try{const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');const db=createClient(config.url,config.key);let user;async function session(){user=(await db.auth.getUser()).data.user;$('login').hidden=!!user;$('upload').hidden=!user}await session();db.auth.onAuthStateChange((_e,s)=>{user=s?.user;$('login').hidden=!!user;$('upload').hidden=!user});$('login').onsubmit=async e=>{e.preventDefault();let {error}=await db.auth.signInWithOtp({email:$('email').value,options:{emailRedirectTo:location.origin+location.pathname}});status(error?error.message:'Check your email for the sign-in link.')};async function gallery(){let {data,error}=await db.storage.from('wedding').list('',{limit:1000});if(error){status(error.message);return}let grid=$('pictures');grid.replaceChildren();for(let folder of data.filter(x=>!x.id)){let {data:files}=await db.storage.from('wedding').list(folder.name,{limit:3});for(let f of files||[]){if(!f.id)continue;let url=db.storage.from('wedding').getPublicUrl(folder.name+'/'+f.name).data.publicUrl;let fig=document.createElement('figure'),img=document.createElement('img');img.src=url;img.loading='lazy';img.alt='Guest wedding photograph';img.onclick=()=>{$('viewer').querySelector('img').src=url;$('viewer').showModal()};fig.append(img);grid.append(fig)}}}await gallery();setInterval(gallery,60000);async function compress(file){let img=await createImageBitmap(file),scale=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();for(let q of [.8,.65,.45,.3]){let b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=350000)return b}throw Error('Image too large after compression')}$('upload').onsubmit=async e=>{e.preventDefault();let btn=e.target.querySelector('button');btn.disabled=true;try{if(!user)throw Error('Sign in first');let files=[...$('photos').files];let {data:existing,error}=await db.storage.from('wedding').list(user.id);if(error)throw error;let used=new Set(existing.map(f=>f.name));let slots=['1.jpg','2.jpg','3.jpg'].filter(n=>!used.has(n));if(files.length>slots.length)throw Error(`You have ${slots.length} upload slots left.`);for(let i=0;i<files.length;i++){let blob=await compress(files[i]);let {error}=await db.storage.from('wedding').upload(user.id+'/'+slots[i],blob,{contentType:'image/jpeg',upsert:false});if(error)throw error}status('Thank you for sharing your memories!');await gallery()}catch(e){status(e.message)}finally{btn.disabled=false}}}catch(e){status(e.message)}}else{$('login').hidden=true;status('Our shared wedding gallery is coming soon.');}
