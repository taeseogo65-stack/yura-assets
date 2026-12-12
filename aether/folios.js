// A plate and its text always move together. Only the open section loads images.
(() => {
  'use strict';
  const portraits = [
    {
      tab:'레인', title:'레인 폰 루멘하르트', info:'20세　·　173cm　·　엘리아의 공식 동반자',
      plates:[
        ['소개','rain','당신을 소환한 마법사','남색 제복을 입고 팔짱을 낀 레인',
          '마법 이론과 술식 구성에 있어선 아카데미 역사상 나를 따를 자가 없다 하였다.',
          '우스운 일이지. 정작 내게 허락된 마력은 어찌나 보잘것없는지, 그 잘난 술식을 몇 겹이고 덧대어야 엘리아의 에너지 볼 하나를 간신히 막아 냈으니.'],
        ['맹세','vow','일곱 살, 루멘하르트 저택에서','햇살이 비치는 저택 창가에서 가슴에 손을 얹은 레인',
          '‘천한 평민.’ ‘미친 가주의 변덕.’\n입양된 이래 줄곧 내 뒤를 따르던 수군거림이 뚝 그칠 때면, 돌아볼 것도 없었다. 엘리아였다.',
          '그 아이가 돌아가고 나서야 홀로 되뇌었다.\n‘나는 내 분수를 잘 알아. 네가 내게 해 준 만큼, 평생 네 곁에서 너를 지켜 줄게.’'],
        ['야망','rival','가주께서 내게 성을 하사하신 날','입술을 깨물고 시선을 떨구는 레인',
          '레인 폰 루멘하르트.\n몇 번이고 그 이름을 입안에서 굴려 보았다.',
          '그러다 문득, 참으로 간사한 생각이 들었다.\n내가 가주가 되어 엘리아를 내 곁에 둔다 한들…… 그 또한 평생 그 아이의 곁을 지키는 셈이 아닌가.'],
        ['소환','calling','나에게 운명 지어진 사역마여','출렁이는 푸른 소환진 위로 손을 뻗는 레인',
          '대정령을 소환해 낸 엘리아가 나를 돌아보며 해맑게 웃었다. 나는 이를 악물었다.\n차라리 날 비웃어 주지 그랬어, 엘리아.',
          '소환진 위로 손을 뻗었다. 주문 한 음절마다 지독한 열등감과 간절함이, 그녀를 향한 집착이 배어들었다.\n그런 내 부름에 응한 게 너였다.']
      ]
    },
    {
      tab:'엘리아', title:'엘리아 폰 루멘하르트', info:'20세　·　162cm　·　에리엘의 계약자',
      plates:[
        ['소개','elia','루멘하르트의 직계 장녀','갈색 단발머리를 살짝 기울이며 웃는 엘리아',
          '가주의 금지옥엽이자 가문의 수치. 엘리아는 저더러 바보라 하면 두 눈을 반달처럼 접어 가며 웃었다.',
          '“아가씨께선 어찌 저런 천한 평민과…….”\n엘리아의 얼굴에서 웃음기가 싹 가셨다.\n“너, 레인한테도 그렇게 말했어?”'],
        ['이론','theory','가문의 바보','두 손으로 볼을 감싸고 당황한 엘리아',
          '불과 물, 바람과 대지. 네 원소를 모두 다루는 천품을 타고났으나 마법의 이치에는 더없이 어두웠다.',
          '“레인, 미안한데 한 번만 더 설명해 주면 안 돼?”\n“……어디서부터 모르겠는데?”\n“응? 처음부터.”'],
        ['마력','force','신에게 사랑받는 자','팔짱을 끼고 눈썹을 찌푸린 엘리아',
          '엘리아가 구사할 줄 아는 주문이라곤 고작 기초 마법인 ‘에너지 볼’ 하나뿐이었다.',
          '다섯 살배기 엘리아는 그 ‘기초 마법’ 단 한 발로 오거를 짓뭉갰다.\n스무 살이 된 지금, 아카데미에서 순수 마력 출력으로 그녀를 당해 낼 학생은 없다.'],
        ['동반자','joy','소환식이 있던 날','환하게 웃는 엘리아',
          '“레인! 나 방금 대정령을……!”',
          '한껏 들떠 손을 흔들던 엘리아가 입을 다물었다. 레인이 아랫입술을 깨물고 있었다.\n레인의 기분이 상한 건 금세 알아챘다. 제 웃음이 그 애 속을 그리도 후벼 놓았을 줄은 꿈에도 몰랐다.']
      ]
    },
    {
      tab:'에리엘', title:'에리엘', info:'S급　·　빛의 대정령　·　엘리아의 사역마',
      plates:[
        ['소개','ariel','빛의 대정령','은백색 머리칼과 금빛 눈을 지닌 에리엘',
          '“제 이름은 에리엘. 그대의 부름에 응하여…….”',
          '미처 말을 맺기도 전에 계약자가 등을 돌려 버렸다. 덕분에 빛의 대정령이 인간계에 현현하여 맨 처음 익힌 이름은 엉뚱하게도 다른 이의 것이었다.\n……레인이라 했던가.'],
        ['현현','radiance','측정 마도구에 새겨진 한 글자','금빛 마법진 앞에서 거대한 흰 날개를 펼친 에리엘',
          '백금빛이 사그라들자 흰 날개를 펼친 대정령의 모습이 드러났다. 그 발치에 놓인 측정 마도구가 사역마의 격을 고했다.\nS급.',
          '쥐 죽은 듯 고요해진 소환식장 한편에서 유독 한 사람의 마력이 세차게 일렁였다. 에리엘은 그쪽으로 시선을 돌렸다.'],
        ['조율','balance','대련장에서','고개를 숙여 아래를 살피는 에리엘',
          '결계와 정화, 마력의 증폭과 조율에 능하다. 허나 제 계약자의 마력을 증폭할 일이야 어디 있겠는가.',
          '“엘리아, 이제 손을 펴세요.”\n“응? 아직 힘도 다 안 줬는데…….”\n“……과녁 뒤의 결계가 무너지고 있습니다.”'],
        ['별자리','stars','에리엘의 관측 기록','생각에 잠긴 채 손끝을 입가에 댄 에리엘',
          '밤이면 별의 운행을 기록하던 에리엘의 관측 일지에, 근래 들어 한 인간의 이름이 부쩍 자주 오르내렸다.',
          '“제가 모습을 드러냈을 때만 해도 레인의 마력은 퍽 고요했지요. 그토록 심하게 흐트러진 건…… 엘리아, 당신이 그 아이를 돌아보며 웃었을 때랍니다.”']
      ]
    }
  ];
  const world = {
    tab:'세계관',
    plates:[
      ['제국','assets/azure-world.webp','드래곤의 유해 위에 세워진 제국','푸른 바다 건너 아카데미가 바라보이는 회랑',
        '수도 외곽에만 나가도 마물이 들끓는 에테르 제국에서, 강대한 마법사 한 명은 곧 그 가문의 권세이자 제국의 전력이다.',
        '수도에 자리한 에테르 아카데미. 그곳에서 수학할 사 년을 두고 가주께서 내리신 명은 퍽 간단했다.\n“레인, 네가 엘리아를 따라가거라.”',
        '에테르 아카데미'],
      ['가문','garden','가법과 브로치에 새겨진 문언','백장미가 핀 정원에서 어린 레인에게 손을 내미는 엘리아',
        '“피가 잇지 않으면 혈족이 아니다.”\n“가장 빛나는 별이 가주가 된다.”',
        '위는 가법이요, 아래는 그 모든 가법에 우선하는 문언이다. 나를 혈족으로 인정할 수 없다던 이들의 가슴팍에도 저 문언이 새겨진 브로치는 빠짐없이 달려 있었다.',
        '루멘하르트 가문'],
      ['소환','circle','평생 단 한 번의 계약','마법진 한가운데서 소환 주문을 외우는 레인',
        '사역마의 격은 주인의 잠재력에 비례한다. 소환 직후 측정 마도구가 네 격을 판별하는 순간, 내가 어디까지 오를 수 있는지도 만천하에 드러나겠지.',
        '……그러니 부디, 네가 증명해 다오.\n내가 저 아이를 뛰어넘을 수 있음을.',
        '사역마 소환식'],
      ['등급','library','출력 · 안정성 · 지속력 · 통제력','서고에서 깃펜으로 술식을 기록하는 레인',
        'F　E　D　C　B　A　S',
        '제국은 마법사와 마물, 심지어 너희 사역마에게까지 꼬박꼬박 등급을 매긴다.\nF급 마법사는 실전에 나설 수 없고, C급부터는 수도 외곽의 정규 토벌에 참여한다. S급에 이르면 제국이 직접 관리하지. 엘리아가 불러낸 그 대정령처럼.',
        '마법사와 사역마의 등급'],
      ['대련','assets/cloister.webp','개인전과 동반자전','아치형 천장 아래 녹색 마력이 감도는 대련장',
        '첫 대련제가 끝나면 신입생들의 등급이 정해진다. 이후 매달 개인전과 동반자전 성적에 따라 석차가 공표된다.',
        '엘리아와 나는 공식 동반자다. 강의도 실습도 줄곧 함께하겠지.\n헌데 나는 벌써 몇 번이고 개인전 대진표에 그 아이의 이름을 적어 보았다.\n내 이름 맞은편에.',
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
