// A plate and its text always move together. Only the open section loads images.
(() => {
  'use strict';
  const portraits = [
    {
      tab:'레인', title:'레인 폰 루멘하르트', info:'20세　·　173cm　·　엘리아의 공식 동반자',
      plates:[
        ['소개','rain','당신의 계약자','남색 제복을 입고 팔짱을 낀 레인',
          '말수가 적고 지적은 날카롭다. 처음 보는 술식도 어디서 어긋났는지 단번에 짚어 낸다.',
          '마법 이론과 술식 구성 실력은 아카데미 역대 최고. 다만 제 손으로 마법을 펼칠 때는 늘 출력이 모자란다.'],
        ['맹세','vow','혼자만의 맹세','햇살이 비치는 저택 창가에서 가슴에 손을 얹은 레인',
          '일곱 살에 루멘하르트 가문에 입양됐다. 저택 어디를 가든 평민의 딸이 감히 여기까지 왔다는 수군거림이 따라붙었다.',
          '엘리아만은 망설임 없이 손을 내밀었다. 레인은 남몰래 다짐했다. 이 아이만큼은 평생 내 손으로 지키겠다고.'],
        ['야망','rival','같은 성을 받은 날','입술을 깨물고 시선을 떨구는 레인',
          '가주가 레인에게 폰 루멘하르트라는 성을 내렸다. 그날부터 가문의 두 번째 가법이 자꾸만 마음에 걸렸다.',
          '가장 빛나는 별이 가주가 된다. 만약 자신이 엘리아보다 더 빛난다면? 그 생각을 끝내 입 밖에 내지는 않았다.'],
        ['소환','calling','당신을 부른 순간','출렁이는 푸른 소환진 위로 손을 뻗는 레인',
          '엘리아의 등 뒤로 빛의 대정령이 날개를 펼쳤다. 환호 속에서 엘리아가 제일 먼저 돌아본 사람은 레인이었다.',
          '레인은 이를 악물었다. 이제 자신의 차례였다. 마지막 주문이 끝나고 푸른 마법진 한가운데 모습을 드러낸 건 당신이었다.']
      ]
    },
    {
      tab:'엘리아', title:'엘리아 폰 루멘하르트', info:'20세　·　162cm　·　에리엘의 계약자',
      plates:[
        ['소개','elia','루멘하르트의 직계 장녀','갈색 단발머리를 살짝 기울이며 웃는 엘리아',
          '좋아하는 사람을 보면 눈부터 반달로 접힌다. 처음 만난 일곱 살 때도 그랬다. 모두가 레인을 멀리하던 날, 엘리아는 먼저 손을 내밀었다.',
          '어느새 둘은 스무 살이 됐다. 엘리아는 레인과 나란히 아카데미에 입학하는 날을 손꼽아 기다렸다.'],
        ['이론','theory','이론 수업의 난제','두 손으로 볼을 감싸고 당황한 엘리아',
          '불과 물, 바람과 땅. 네 원소 모두에 적성이 있지만, 칠판에 술식이 길게 늘어서기 시작하면 금세 길을 잃는다.',
          '남들이 한참을 연습해야 겨우 쓸 마법도 곧잘 해낸다. 어떻게 했느냐고 물으면 그때부터가 문제다.'],
        ['마력','force','다섯 살에 쓰러뜨린 오거','팔짱을 끼고 눈썹을 찌푸린 엘리아',
          '다섯 살 때 이미 오거를 쓰러뜨렸다. 지금은 아카데미 학생 가운데 마력 출력이 가장 높다.',
          '즐겨 쓰는 마법은 단순한 에너지 볼. 엘리아가 쏘는 한 발의 위력을 알면 기초 마법이라고 얕볼 수 없다.'],
        ['동반자','joy','가장 먼저 돌아본 사람','환하게 웃는 엘리아',
          '소환식에서 S급 대정령을 불러낸 순간, 엘리아는 뒤를 돌아봤다. 기쁜 일이 생기면 가장 먼저 알려 주고 싶은 사람이 거기 있었다.',
          '언제나 자신을 지켜 주겠다고 마음먹은 레인. 엘리아에게도 그 애는 누구보다 소중한 동반자다.']
      ]
    },
    {
      tab:'에리엘', title:'에리엘', info:'S급　·　빛의 대정령　·　엘리아의 사역마',
      plates:[
        ['소개','ariel','엘리아를 지키는 빛','은백색 머리칼과 금빛 눈을 지닌 에리엘',
          '에리엘은 좀처럼 목소리를 높이지 않는다. 엘리아가 한참을 더듬어도 다음 말을 채우지 않고 가만히 기다려 준다.',
          '다만 엘리아의 마력이 한계에 다다랐을 때만은, 허락을 기다리는 법이 없다.'],
        ['현현','radiance','소환 의식장에 내린 빛','금빛 마법진 앞에서 거대한 흰 날개를 펼친 에리엘',
          '엘리아가 주문을 마치자 소환진에서 백금빛이 솟았다. 빛이 걷힌 자리에는 흰 날개를 펼친 대정령이 서 있었다.',
          '판정은 S급. 제국이 직접 관리할 만큼 강대한 존재가 이제 막 입학한 엘리아의 부름에 응했다.'],
        ['조율','balance','마력을 다스리는 손','고개를 숙여 아래를 살피는 에리엘',
          '결계를 펼치고, 오염을 정화하고, 필요하다면 계약자의 마법을 증폭한다. 엘리아 곁에서 가장 자주 쓰는 힘은 마력 조율이다.',
          '출력이 위험한 수준에 닿으면 즉시 개입한다. 술식이 무너지기 전에 엘리아의 마력을 안정시키는 일이 가장 먼저다.'],
        ['별자리','stars','밤하늘을 읽는 습관','생각에 잠긴 채 손끝을 입가에 댄 에리엘',
          '밤이 오면 에리엘은 별자리를 관측한다. 낮에는 엘리아의 곁에서 유독 한 사람을 오래 바라본다. 레인이다.',
          '복잡하게 얽힌 마력도 금세 풀어내는 에리엘이지만, 엘리아를 보는 레인의 눈빛은 좀처럼 읽을 수 없다.']
      ]
    }
  ];
  const world = {
    tab:'세계관',
    plates:[
      ['제국','assets/azure-world.webp','에테르 제국의 수도','푸른 바다 건너 아카데미가 바라보이는 회랑',
        '거대한 드래곤의 유해 위에 세워진 에테르 제국. 여전히 용이 하늘을 날고, 수도 외곽에는 마물이 출몰한다.',
        '수도의 에테르 아카데미는 마법사를 길러 내는 4년제 학교다. 신입생들은 봄 소환식에서 평생 함께할 사역마를 처음 만난다.',
        '에테르 아카데미'],
      ['가문','garden','가주를 정하는 두 문장','백장미가 핀 정원에서 어린 레인에게 손을 내미는 엘리아',
        '“피가 잇지 않으면 혈족이 아니다.”\n“가장 빛나는 별이 가주가 된다.”',
        '입양된 레인에게 가법은 늘 첫 문장에서 끝났다. 가주가 레인에게 루멘하르트의 성을 내린 날, 비로소 두 번째 문장이 눈에 들어왔다.',
        '루멘하르트 가문'],
      ['소환','circle','잠재력과 사역마의 격','마법진 한가운데서 소환 주문을 외우는 레인',
        '마법사가 사역마와 계약할 기회는 일생에 단 한 번뿐이다. 불려 오는 사역마의 격은 마법사가 지닌 잠재력에 비례한다.',
        '사역마는 소환 직후 등급을 판정받는다. 계약자인 학생의 등급은 첫 대련제를 치른 뒤에야 정해진다.',
        '사역마 소환식'],
      ['등급','library','출력 · 안정성 · 지속력 · 통제력','서고에서 깃펜으로 술식을 기록하는 레인',
        'F　E　D　C　B　A　S',
        '가장 낮은 F급부터 가장 높은 S급까지 일곱 단계다. 강한 마법을 오래 유지하면서도 원하는 대로 다룰 수 있어야 높은 평가를 받는다.\nC급부터 정규 토벌에 참여하며, S급은 제국이 직접 관리한다.',
        '마법사와 사역마의 등급'],
      ['대련','assets/cloister.webp','개인전과 동반자전','아치형 천장 아래 녹색 마력이 감도는 대련장',
        '매달 대련제가 열린다. 개인전에서는 혼자서, 동반자전에서는 짝과 함께 실력을 겨룬다. 결과에 따라 아카데미의 공개 순위가 바뀐다.',
        '정규 토벌에 나선 학생들은 사역마와 함께 수도 외곽에 출몰한 마물을 상대한다.',
        '대련제와 정규 토벌']
    ]
  };

  const root = document.querySelector('#stage');
  const reader = document.querySelector('#artwork');
  const full = reader.querySelector('img');
  const caption = reader.querySelector('.art-caption');
  const layout = document.querySelector('#guide-layout');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const source = key => key.startsWith('assets/') ? key : 'assets/folios/' + key + '.webp';
  const guides = new Map();
  let active = null;

  function picture(src) {
    const img = new Image();
    img.alt = '';
    img.draggable = false;
    img.src = source(src);
    return img;
  }

  function tap(label, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',label);
    button.addEventListener('click',handler);
    return button;
  }

  // Native taps still work after a short move. A deliberate swipe should not
  // also open or close the full-size plate on release.
  function swipeOn(element, step) {
    let start = null;
    let swallowUntil = 0;
    element.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button!==0 || e.target.closest('.cuts, #artwork button')) return;
      start = {x:e.clientX,y:e.clientY,id:e.pointerId};
    });
    element.addEventListener('pointercancel', () => {start=null});
    element.addEventListener('pointerup', e => {
      if (e.pointerId!==start?.id) return;
      const dx = e.clientX-start.x, dy = e.clientY-start.y;
      start=null;
      if (Math.abs(dx)<36 || Math.abs(dx)<1.5*Math.abs(dy)) return;
      swallowUntil=performance.now()+330;
      step(-Math.sign(dx));
    });
    element.addEventListener('click',e=>{
      if(e.detail && performance.now()<swallowUntil){
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },true);
  }

  function build(section) {
    const people = section.id==='characters';
    const groups = people ? portraits : [world];
    const positions = groups.map(()=>0);
    let slot = 0;
    section.append(layout.content.cloneNode(true));
    const get = selector => section.querySelector(selector);
    const top = get('.guide-top'), still = get('.plate'), paper = get('.guide-paper');
    const title=get('h2'), text=get('.guide-text'), meta=get('.bio'), strip=get('.cuts');
    const paras=get('.extract').querySelectorAll('p');
    const tabs=[];
    if(people){
      top.setAttribute('role','group');
      top.setAttribute('aria-label','인물 선택');
      groups.forEach((g,i)=>{
        const tab=tap(g.tab,()=>{
          if(i===slot)return;
          slot=i;
          render(true);
        });
        tab.append(picture(g.plates[0][1]),g.tab);
        top.append(tab);
        tabs.push(tab);
      });
    }else{
      top.textContent='제국력 782년, 봄';
    }
    function select(i) {
      const n = groups[slot].plates.length;
      positions[slot]=(i+n)%n;
      render(false);
    }
    function shift(delta) { select(positions[slot]+delta); }
    function displayFull(){
      const group = groups[slot], page = group.plates[positions[slot]];
      full.src=source(page[1]);
      full.alt=page[3];
      caption.textContent=(people?group.tab+' · '+page[0]:page[6])+'　'+(positions[slot]+1)+' / '+group.plates.length;
    }
    function render(rebuild) {
      const group=groups[slot], index=positions[slot];
      const [short,key,chapter,alt,first,second,heading]=group.plates[index];
      section.dataset.subject=people?['rain','elia','ariel'][slot]:'world';
      section.dataset.topic=key;
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===slot)));
      still.alt=alt;
      still.src=source(key);
      get('.enlarge').setAttribute('aria-label',alt+' · 크게 보기');
      get('.chapter').textContent=chapter;
      get('.leaf-index').textContent='0'+(index+1)+' / 0'+group.plates.length;
      title.textContent=heading||group.title;
      meta.hidden=!people;
      meta.textContent=group.info||'';
      paras[0].textContent=first;
      paras[1].textContent=second;
      if(rebuild){
        strip.replaceChildren();
        group.plates.forEach(([label,src],i)=>{
          const tab=tap(label,()=>select(i));
          tab.append(picture(src),label);
          strip.append(tab);
        });
      }
      [...strip.children].forEach((tab,i)=>{
        if(i===index)tab.setAttribute('aria-current','page');
        else tab.removeAttribute('aria-current');
      });
      if(reader.open) displayFull();
      paper.scrollTop=0;
      if(!reduceMotion.matches){
        for(const el of [still,text]){
          el.getAnimations().forEach(a=>a.cancel());
          el.animate([{opacity:.43},{opacity:1}],{duration:290,easing:'ease-out'});
        }
      }
    }
    swipeOn(get('.guide-spread'),shift);
    get('.enlarge').addEventListener('click',()=>{
      displayFull();
      reader.showModal();
    });
    render(true);
    return {shift,section};
  }

  function sync() {
    const section = root.querySelector('.guide[data-current]');
    if (reader.open && active?.section!==section) reader.close();
    root.classList.toggle('in-guide',!!section);
    if(!section){active=null;return;}
    if(!guides.has(section))guides.set(section,build(section));
    active=guides.get(section);
  }
  root.addEventListener('scene-change',sync);
  sync();
  swipeOn(reader,d=>active?.shift(d));
  reader.querySelector('.past').addEventListener('click',()=>active?.shift(-1));
  reader.querySelector('.future').addEventListener('click',()=>active?.shift(1));
  reader.addEventListener('click',e=>{
    if(!e.target.closest('.past,.future'))reader.close();
  });
  document.addEventListener('keydown', e=>{
    if(!active || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if(e.key==='Escape' && reader.open){
      e.preventDefault();
      e.stopImmediatePropagation();
      reader.close();
    }else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      e.stopImmediatePropagation();
      if(!e.repeat)active.shift(e.key==='ArrowRight'?1:-1);
    }
  },true);
})();
