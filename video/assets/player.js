// Interactive controls are outside the canvas and never appear in exports.
(() => {
  const el=id=>document.getElementById(id);
  const play=el('play'), bar=el('scrub'), screen=el('film');
  const secs=36, fps=30;
  let frame=0, running=false, base=0, raf;
  const audio=new URLSearchParams(location.search).get('audio')==='1'
    ? new Audio('local/mix.wav') : null;
  function showError(e){
    el('error').hidden=false;
    el('error').textContent=e.message;
  }
  function seek(n){
    frame=Math.max(0,Math.min(n,secs*fps));
    window.renderFilm(frame/fps);
    bar.value=frame;
    el('time').textContent='00:'+String(Math.floor(frame/fps)).padStart(2,'0')+' / 00:36';
  }
  function pause(){
    running=false;
    cancelAnimationFrame(raf);
    if(audio)audio.pause();
    play.textContent='播放';
  }
  function tick(){
    if(!running)return;
    const current=audio&&!audio.ended&&!audio.paused ? audio.currentTime
      : (performance.now()-base)/1000;
    const n=Math.floor(current*fps);
    if(n!==frame)seek(n);
    if(frame===secs*fps)pause();
    else raf=requestAnimationFrame(tick);
  }
  function toggle(){
    if(play.disabled)return;
    if(running){pause();return;}
    if(frame===secs*fps)seek(0);
    running=true;
    play.textContent='暂停';
    base=performance.now()-frame*1000/fps;
    if(audio){
      audio.currentTime=frame/fps;
      audio.play().catch(showError);
    }
    raf=requestAnimationFrame(tick);
  }
  function fullscreen(){
    if(document.fullscreenElement)document.exitFullscreen();
    else screen.requestFullscreen().catch(showError);
  }
  if(!screen.requestFullscreen)el('full').hidden=true;
  window.readyFilm.then(()=>{
    play.disabled=bar.disabled=false;
    play.onclick=screen.onclick=toggle;
    el('full').onclick=fullscreen;
    bar.oninput=()=>{pause();seek(Number(bar.value));};
    window.addEventListener('keydown',event=>{
      if(event.target.tagName==='BUTTON' && !document.fullscreenElement)return;
      if(event.code==='Space'){event.preventDefault();toggle();}
      if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
        event.preventDefault();
        pause();seek(frame+(event.key==='ArrowRight'?1:-1));
      }
      if(event.key.toLowerCase()==='f'&&screen.requestFullscreen)fullscreen();
    });
  }).catch(showError);
})();
