const song=document.getElementById('song');
const player=document.getElementById('music-player');
const music=document.getElementById('music');
const musicPanel=document.getElementById('music-panel');
const musicToggle=document.getElementById('music-toggle');
let fadeFrame=0;
let playerOpen=false;

const mediaSession='mediaSession' in navigator&&'MediaMetadata' in window?navigator.mediaSession:null;

function setMediaAction(action,handler){
  if(!mediaSession)return;
  try{mediaSession.setActionHandler(action,handler);}catch{}
}

function syncLockScreen(){
  if(!mediaSession)return;
  mediaSession.playbackState=song.paused?'paused':'playing';
  if(!Number.isFinite(song.duration)||song.duration<=0)return;
  try{
    mediaSession.setPositionState({
      duration:song.duration,
      playbackRate:song.playbackRate,
      position:Math.min(song.currentTime,song.duration)
    });
  }catch{}
}

function seekBy(seconds){
  if(!Number.isFinite(song.duration))return;
  song.currentTime=Math.max(0,Math.min(song.duration,song.currentTime+seconds));
  syncLockScreen();
}

if(mediaSession){
  mediaSession.metadata=new MediaMetadata({
    title:'Judylyn & Bryan Wedding Theme Song',
    artist:'Libu-Libong Buwan (Uuwian) · Kyle Raphael',
    album:'Judylyn & Bryan · December 27, 2026',
    artwork:[{
      src:new URL('assets/soundtrack-wedding.jpg',document.baseURI).href,
      sizes:'484x463',
      type:'image/jpeg'
    }]
  });
  setMediaAction('play',()=>playMusic());
  setMediaAction('pause',()=>{
    cancelAnimationFrame(fadeFrame);
    song.pause();
  });
  setMediaAction('seekbackward',details=>seekBy(-(details.seekOffset||10)));
  setMediaAction('seekforward',details=>seekBy(details.seekOffset||10));
  setMediaAction('seekto',details=>{
    if(details.seekTime==null||!Number.isFinite(song.duration))return;
    const time=Math.max(0,Math.min(song.duration,details.seekTime));
    if(details.fastSeek&&'fastSeek' in song)song.fastSeek(time);
    else song.currentTime=time;
    syncLockScreen();
  });
}

const petalShapes=[
  'M20 62C12 52 2 40 3 22C4 10 10 4 15 5C18 5.5 19.5 9 20 12C20.5 9 22 5.5 25 5C30 4 36 10 37 22C38 40 28 52 20 62Z',
  'M18 62C10 52 2 38 6 22C9 10 16 4 21 6C26 8 25 15 22 21C28 14 34 14 36 20C39 31 31 46 18 62Z',
  'M20 62C11 53 1 42 4 24C6 12 12 5 17 7C20 8 20 12 20 16C20 12 20 8 24 7C31 5 36 13 36 24C39 42 29 53 20 62Z',
  'M23 62C13 54 5 46 4 30C3 18 8 8 14 7C19 6 21 11 21 17C24 11 29 8 33 11C38 16 35 31 31 40C28 49 25 56 23 62Z'
];

document.querySelectorAll('.petals b').forEach((petal,index)=>{
  const type=index%4;
  petal.querySelectorAll('svg > path:first-of-type').forEach(path=>path.setAttribute('d',petalShapes[type]));
  const fall=[34,32,37,35][type]+(index%3)*1.25;
  const drift=[19,21,23,18][type]+(index%2)*1.1;
  const turn=[20,22,24,21][type]+(index%3)*.9;
  petal.style.setProperty('--fall-time',`${fall}s`);
  petal.style.setProperty('--drift-time',`${drift}s`);
  petal.style.setProperty('--turn-time',`${turn}s`);
  petal.style.setProperty('--fl',`${-(Math.random()*fall).toFixed(2)}s`);
});

function syncMusicButton(){
  const isPaused=song.paused;
  player.classList.toggle('is-playing',!isPaused);
  document.documentElement.classList.toggle('music-is-playing',!isPaused);
  musicToggle.setAttribute('aria-label',isPaused?'Play Libu-Libong Buwan (Uuwian)':'Pause Libu-Libong Buwan (Uuwian)');
  music.title=isPaused?'Open music player':'Libu-Libong Buwan (Uuwian) is playing';
  syncLockScreen();
}

function setPlayerOpen(open){
  playerOpen=open;
  player.classList.toggle('is-open',open);
  music.setAttribute('aria-expanded',String(open));
  music.setAttribute('aria-label',open?'Close music player':'Open music player');
  musicPanel.setAttribute('aria-hidden',String(!open));
}

async function playMusic(){
  cancelAnimationFrame(fadeFrame);
  try{
    song.volume=0;
    await song.play();
    const started=performance.now();
    function fade(now){
      if(song.paused)return;
      const progress=Math.min(1,(now-started)/4000);
      song.volume=.65*progress;
      if(progress<1)fadeFrame=requestAnimationFrame(fade);
    }
    fadeFrame=requestAnimationFrame(fade);
  }catch{
    music.title='Tap to retry music playback';
  }
  syncMusicButton();
}

music.addEventListener('click',()=>{
  music.classList.remove('is-shining');
  void music.offsetWidth;
  music.classList.add('is-shining');
  setPlayerOpen(!playerOpen);
});
music.addEventListener('animationend',event=>{
  if(event.animationName==='music-label-glow')music.classList.remove('is-shining');
});
musicToggle.addEventListener('click',()=>{
  if(song.paused)playMusic();
  else{cancelAnimationFrame(fadeFrame);song.pause();}
});
window.addEventListener('scroll',()=>{
  if(playerOpen&&!song.paused)setPlayerOpen(false);
},{passive:true});
song.addEventListener('play',syncMusicButton);
song.addEventListener('pause',syncMusicButton);
song.addEventListener('loadedmetadata',syncLockScreen);
song.addEventListener('durationchange',syncLockScreen);
song.addEventListener('timeupdate',syncLockScreen);
setPlayerOpen(false);
syncMusicButton();
