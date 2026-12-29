(() => {
  'use strict'
  const songs = [
    ['오후 네 시의 서점',156],
    ['학생, 저 유부녀예요',137],
    ['두 번째 잔',149],
    ['설탕 반 스푼',142],
    ['끝줄을 두 번',165]
  ]
  const pad = n => String(n).padStart(2,'0')
  const time = t => Math.floor(t/60)+':'+pad(Math.floor(t%60))
  const art = '<img class="ost-art" src="hd/gomphrena.png" fetchpriority="low" alt="">'
  const paths = {
    play:'M7 4.5v15l12-7.5z', pause:'M6 5h4v14H6zM14 5h4v14h-4z',
    next:'M4.5 5v14L15 12zM16.5 5h3v14h-3z',
    prev:'M19.5 5v14L9 12zM4.5 5h3v14h-3z',
    list:'M3 6h17M3 12h10M3 18h8M20 11v7.5a2.5 2 0 1 1-2.5-2H20',
    close:'M6 6l12 12M18 6 6 18', note:'M9 17.5V6l11-2v11M9 17.5a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0M20 15a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0',
    volume:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14',
    silent:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M16 15l6-6'
  }
  function icon(name) {
    const fill = ['play','pause','next','prev'].includes(name)
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(fill?1:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
  }
  const button = (name,label,symbol=name) => '<button type="button" data-music="'+name+'" aria-label="'+label+'" title="'+label+'">'+icon(symbol)+'</button>'
  const toggle = button('toggle','재생','play')
  const strip = document.getElementById('ost-strip')
  const drawer = document.createElement('dialog')
  const sound = document.createElement('audio')
  sound.id = 'ost-audio'
  sound.preload = 'none'
  drawer.id = 'ost-queue'
  drawer.setAttribute('aria-labelledby','ost-heading')
  const launch = '<button type="button" class="ost-launch" data-music="list" aria-label="배경음악 열기" aria-haspopup="dialog">'+icon('note')+'<span aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>'
  if (strip) {
    strip.innerHTML = '<button class="ost-info" data-music="list" aria-haspopup="dialog">'+art+
      '<span><small id="ost-meta"></small><b data-ost-title></b></span></button>'+
      toggle+button('next','다음 곡')+button('list','전체 곡 보기')+'<div class="ost-line"></div>'
    const home = document.getElementById('home')
    home.insertAdjacentHTML('beforeend',launch)
    const mini = home.querySelector('.ost-launch')
    mini.hidden = true
    function updateShortcut() {
      mini.hidden = home.hidden || strip.getBoundingClientRect().bottom > 0
    }
    new IntersectionObserver(updateShortcut).observe(strip)
    // Returning from a reader can move the cover straight from hidden to offscreen.
    window.addEventListener('hashchange',()=>requestAnimationFrame(updateShortcut))
    window.addEventListener('pageshow',()=>requestAnimationFrame(updateShortcut))
    document.querySelector('.readerTop>div').insertAdjacentHTML('beforeend',launch)
  }
  document.getElementById('game').insertAdjacentHTML('beforeend',launch)
  drawer.innerHTML = '<div class="ost-sheet">'+
    '<header><h2 id="ost-heading">서영의 서점 <span>OST</span></h2>'+button('close','닫기')+'</header>'+
    '<div class="ost-now">'+art+'<div><small id="ost-status" aria-live="polite"></small><b data-ost-title></b></div></div>'+
    '<input type="range" id="ost-seek" min="0" max="156" value="0" step="0.1" aria-label="재생 위치">'+
    '<div class="ost-clocks"><span id="ost-at">0:00</span><span id="ost-length"></span></div>'+
    '<div class="ost-controls">'+button('prev','이전 곡')+toggle+button('next','다음 곡')+'</div>'+
    '<div class="ost-volume">'+button('volume','음소거')+'<input aria-label="음량" id="ost-vol" type="range" min="0" max="100"></div>'+
    '<ol aria-label="전체 곡">'+songs.map(([name,duration],n)=>'<li><button data-song="'+n+'"><span>'+pad(n+1)+'</span><b>'+name+'</b><time>'+time(duration)+'</time></button></li>').join('')+'</ol></div>'
  document.body.append(sound,drawer)
  const get = id => document.getElementById('ost-'+id)
  const seek = get('seek'), volume = get('vol')
  const storageKey = 'seoyeong.ost.v1'
  let state
  try { state = JSON.parse(sessionStorage.getItem(storageKey)) } catch {}
  let current = songs[state?.index] ? Number(state.index) : 0
  let wanted = state?.wanted !== false
  let level = state?.volume >= 0 && state?.volume <= 1 ? Number(state.volume) : .34
  let lastLevel = level || .34
  let blocked = false, pending = false, failed = false, generation = 0
  function save() {
    try {
      sessionStorage.setItem(storageKey,JSON.stringify({index:current,wanted,volume:level,position:sound.currentTime}))
    } catch {}
  }
  function progress() {
    const pos = sound.currentTime || 0, end = songs[current][1]
    const pct = Math.min(100,100*pos/end)+'%'
    seek.max = end
    seek.value = pos
    seek.setAttribute('aria-valuetext',time(pos)+' / '+time(end))
    seek.style.setProperty('--at',pct)
    strip?.style.setProperty('--at',pct)
    get('at').textContent = time(pos)
    get('length').textContent = time(end)
  }
  function label(btn,txt,glyph) {
    btn.setAttribute('aria-label',txt)
    btn.title = txt
    btn.innerHTML = icon(glyph)
  }
  function render() {
    const on = !sound.paused && !failed
    const active = on || pending
    const number = pad(current+1)+' / '+pad(songs.length)
    const title = songs[current][0]
    document.querySelectorAll('[data-ost-title]').forEach(el=>el.textContent=title)
    document.querySelectorAll('[data-music="toggle"]').forEach(el=>
      label(el,active?'일시정지':failed?'다시 재생':'재생',active?'pause':'play'))
    document.querySelectorAll('.ost-launch').forEach(el=>{
      el.classList.toggle('ost-active',on)
      el.setAttribute('aria-label','배경음악 열기 · '+title+(on?' 재생 중':''))
    })
    drawer.querySelectorAll('[data-song]').forEach((b,i)=>b.setAttribute('aria-current',String(current===i)))
    const status = failed?'불러오지 못했어요':pending?'불러오는 중':on?'재생 중':blocked?'재생을 눌러 주세요': '일시정지'
    get('status').textContent = status+'  ·  '+number
    if(strip) get('meta').textContent = failed?'다시 재생해 주세요':'OST   '+number
    progress()
  }
  function setVolume(v) {
    level = v
    if(v>0) lastLevel = v
    sound.muted = !v
    sound.volume = v
    volume.value = Math.round(v*100)
    volume.style.setProperty('--at',volume.value+'%')
    label(drawer.querySelector('[data-music="volume"]'),v?'음소거':'소리 켜기',v?'volume':'silent')
  }
  function stop() {
    generation++
    pending = false
    sound.pause()
    render()
    save()
  }
  async function start() {
    if(!wanted || document.hidden || pending || (!sound.paused && !sound.error)) return
    const myTurn = ++generation
    pending = true
    blocked = failed = false
    if(sound.error) sound.load()
    try {
      const playing = sound.play()
      render()
      await playing
    } catch (e) {
      if (generation !== myTurn) return
      blocked = e.name==='NotAllowedError'
      failed = !blocked && e.name!=='AbortError'
    }
    if (generation === myTurn) {
      pending = false
      render()
    }
  }
  function select(n,position=0) {
    generation++
    pending = blocked = failed = false
    current = (n+songs.length)%songs.length
    sound.pause()
    sound.src = 'ost/'+pad(current+1)+'.mp3'
    if(position>0 && position<songs[current][1]) sound.currentTime = position
    render()
    start()
  }
  function cycle(n) {
    wanted = true
    select(n)
    save()
  }
  sound.addEventListener('ended',()=>{if(wanted)cycle(current+1)})
  sound.addEventListener('timeupdate',progress)
  sound.addEventListener('pause',()=>{if(sound.paused)render()})
  sound.addEventListener('playing',()=>{if(!wanted||document.hidden)stop();else render()})
  sound.addEventListener('error',()=>{if(sound.error){pending=false;failed=true;render()}})
  seek.oninput = () => { sound.currentTime=Number(seek.value); progress() }
  volume.oninput = () => { setVolume(volume.value/100); save() }
  drawer.addEventListener('keydown',e=>e.stopPropagation())
  drawer.addEventListener('click',e=>{if(e.target===drawer)drawer.close()})
  document.addEventListener('click',e=>{
    const song = e.target.closest('[data-song]')
    if(song){cycle(+song.dataset.song);return}
    const action = e.target.closest('[data-music]')?.dataset.music
    switch(action){
      case 'list': drawer.showModal();break
      case 'close': drawer.close();break
      case 'toggle':
        wanted = (sound.paused || failed) && !pending
        if(wanted) { if(!level)setVolume(lastLevel);start();save() }
        else {blocked=false;stop()}
        break
      case 'next': cycle(current+1);break
      case 'prev': cycle(current-1);break
      case 'volume': setVolume(level?0:lastLevel);save();break
    }
  })
  // A browser can require a real gesture before it will play audible media.
  function unlock(e) {
    if(!blocked || !wanted || e.target.closest?.('[data-music],#ost-queue') || e.metaKey || e.altKey || e.ctrlKey) return
    if(e.type==='keydown' && !['Enter',' '].includes(e.key)) return
    start()
  }
  for (const event of ['pointerup','click','keydown']) document.addEventListener(event,unlock,{capture:true,passive:true})
  document.addEventListener('visibilitychange',()=>{ if(document.hidden)stop();else start() })
  window.addEventListener('pagehide',stop)
  window.addEventListener('pageshow',e=>{if(e.persisted)start()})
  setVolume(level)
  // On iOS versions that only allow system volume, keep the mute button functional.
  if(level>0 && Math.abs(sound.volume-level)>.02) volume.hidden=true
  select(current,state?.position)
})()
