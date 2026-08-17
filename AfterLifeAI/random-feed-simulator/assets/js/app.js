// ================================================================
// assets/js/app.js — 사후관리 AI · 랜덤 피드 + 핵심 노출 시뮬레이터
// version: 1.0.0
// ================================================================

(function () {

  /* ---------------- 데이터 ---------------- */
  const AVATARS = [
    {emoji:"🕵️", color:"#5b8cff"}, {emoji:"🌙", color:"#8a63ff"}, {emoji:"📷", color:"#3ddc97"},
    {emoji:"🔍", color:"#ff8a5b"}, {emoji:"🌃", color:"#ff5c9d"}, {emoji:"🗝️", color:"#ffb020"},
    {emoji:"👤", color:"#5bc4ff"}, {emoji:"🎭", color:"#c15bff"}, {emoji:"📼", color:"#5bffb0"},
    {emoji:"🌫️", color:"#a3a8b8"}, {emoji:"🕯️", color:"#ff6b6b"}, {emoji:"🧭", color:"#6bd9ff"}
  ];
  const NAMES = [
    "익명의_목격자","밤하늘여행자","제보자92","도시전설연구소","무명의추적자","비밀수집가",
    "기억보관소","흔적탐정","야간순찰자","그림자관찰자","떠도는소문","낡은수첩"
  ];

  let uid = 0;
  function makePost(text, isCore){
    const idx = uid++;
    const av = AVATARS[idx % AVATARS.length];
    return {
      id: idx,
      text,
      isCore: !!isCore,
      author: NAMES[idx % NAMES.length],
      avatarEmoji: av.emoji,
      avatarColor: av.color,
      likes: 20 + Math.floor(Math.random()*480),
      comments: Math.floor(Math.random()*60),
      time: `${1+Math.floor(Math.random()*11)}시간 전`
    };
  }

  function defaultGroups(){
    uid = 0;
    return [
      {
        name:"1번 그룹",
        core: makePost("이것은 핵심 게시글 1입니다. 현재 퀘스트의 단서와 연결되는 실제 내용을 여기에 작성하세요.", true),
        normals:[
          makePost("일반 게시글 1의 예시 내용입니다. 편집 탭에서 실제 내용으로 수정하세요."),
          makePost("일반 게시글 2의 예시 내용입니다."),
          makePost("일반 게시글 3의 예시 내용입니다.")
        ]
      },
      {
        name:"2번 그룹",
        core: makePost("이것은 핵심 게시글 2입니다. 2번 퀘스트의 단서와 연결되는 내용을 작성하세요.", true),
        normals:[
          makePost("일반 게시글 4의 예시 내용입니다."),
          makePost("일반 게시글 5의 예시 내용입니다."),
          makePost("일반 게시글 6의 예시 내용입니다.")
        ]
      },
      {
        name:"3번 그룹",
        core: makePost("이것은 핵심 게시글 3입니다. 3번 퀘스트(반복 패턴)의 단서와 연결되는 내용을 작성하세요.", true),
        normals:[
          makePost("일반 게시글 7의 예시 내용입니다."),
          makePost("일반 게시글 8의 예시 내용입니다."),
          makePost("일반 게시글 9의 예시 내용입니다.")
        ]
      }
    ];
  }

  let groups = defaultGroups();
  let currentQuest = 1;
  let highlightOn = true;
  let lastFeed = []; // {post, isCorePlacement}

  /* ---------------- 로직 ---------------- */
  function shuffle(arr){
    const a = arr.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }

  function buildFeed(questNum){
    const cap = Math.max(1, parseInt(document.getElementById('capInput').value,10) || 20);
    let pool = [];
    for(let i=0;i<questNum && i<groups.length;i++){
      pool = pool.concat(groups[i].normals);
    }
    // 상한 초과 시 오래된(앞쪽) 게시글부터 제외
    if(pool.length > cap){
      pool = pool.slice(pool.length - cap);
    }
    const shuffled = shuffle(pool);
    const core = groups[questNum-1] ? groups[questNum-1].core : null;
    const insertIndex = Math.floor(Math.random() * Math.min(3, shuffled.length+1));
    const feed = shuffled.slice();
    if(core) feed.splice(insertIndex, 0, core);
    return { feed, poolSizeRaw: (()=>{
        let raw=0; for(let i=0;i<questNum && i<groups.length;i++) raw+=groups[i].normals.length; return raw;
      })(), corePosIndex: core ? insertIndex : -1, core };
  }

  function render(){
    renderQuestButtons();
    const data = buildFeed(currentQuest);
    lastFeed = data;
    renderFeed(data);
    renderStats(data);
    document.getElementById('appBarQuest').textContent = `퀘스트 ${currentQuest}`;
  }

  function renderQuestButtons(){
    const wrap = document.getElementById('questBtns');
    wrap.innerHTML = "";
    groups.forEach((g,i)=>{
      const n = i+1;
      const btn = document.createElement('button');
      btn.className = 'quest-btn' + (n===currentQuest ? ' active':'');
      btn.textContent = `퀘스트 ${n}`;
      btn.onclick = ()=>{ currentQuest = n; render(); };
      wrap.appendChild(btn);
    });
  }

  function renderFeed(data){
    const el = document.getElementById('feedEl');
    el.innerHTML = "";
    data.feed.forEach((post, i)=>{
      const div = document.createElement('div');
      div.className = 'post' + (highlightOn && post.isCore ? ' is-core' : '');
      const badge = (highlightOn && post.isCore)
        ? `<span class="core-badge">🔎 핵심 단서</span>`
        : "";
      const ribbon = (highlightOn && post.isCore) ? `<div class="pos-ribbon">${i+1}번째 노출</div>` : "";
      div.innerHTML = `
        ${ribbon}
        <div class="post-head">
          <div class="avatar" style="background:${post.avatarColor}22;color:${post.avatarColor};">${post.avatarEmoji}</div>
          <div class="post-meta">
            <div class="name">${post.author}</div>
            <div class="time">${post.time}</div>
          </div>
          ${badge}
        </div>
        <div class="post-text">${escapeHtml(post.text)}</div>
        <div class="post-foot">
          <span>♡ ${post.likes}</span>
          <span>💬 ${post.comments}</span>
          <span>↗ 공유</span>
        </div>
      `;
      el.appendChild(div);
    });
  }

  function renderStats(data){
    document.getElementById('statQuest').textContent = `${currentQuest} / ${groups.length}`;
    document.getElementById('statPool').textContent = `${data.poolSizeRaw}개 (노출 상한 ${document.getElementById('capInput').value}개)`;
    document.getElementById('statShown').textContent = `${data.feed.length}개`;
    document.getElementById('statCoreLabel').textContent = data.core ? truncate(data.core.text, 16) : '-';
    document.getElementById('statCorePos').textContent = data.corePosIndex >= 0 ? `${data.corePosIndex+1}번째` : '-';
  }

  function truncate(s,n){ return s.length>n ? s.slice(0,n)+'…' : s; }
  function escapeHtml(s){
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ---------------- 편집 탭 렌더 ---------------- */
  function renderEditTab(){
    const grid = document.getElementById('groupGrid');
    grid.innerHTML = "";
    groups.forEach((g, gi)=>{
      const card = document.createElement('div');
      card.className = 'group-card';
      card.innerHTML = `
        <div class="group-card-head">
          <input class="gname" value="${escapeAttr(g.name)}" data-role="gname" />
          ${groups.length>1 ? `<button class="del-group-btn" data-role="delgroup">그룹 삭제</button>` : ``}
        </div>
        <div class="field-label" style="color:var(--core);">🔑 핵심 게시글</div>
        <div class="core-field">
          <textarea rows="2" data-role="core">${escapeHtml(g.core.text)}</textarea>
        </div>
        <div class="field-label">💬 일반 게시글</div>
        <div data-role="normals"></div>
        <button class="add-normal-btn" data-role="addnormal">+ 일반 게시글 추가</button>
      `;
      const normalsWrap = card.querySelector('[data-role="normals"]');
      g.normals.forEach((p, pi)=>{
        const item = document.createElement('div');
        item.className = 'normal-item';
        item.innerHTML = `
          <textarea rows="2" data-role="normal" data-pi="${pi}">${escapeHtml(p.text)}</textarea>
          ${g.normals.length>1 ? `<button class="icon-btn" data-role="delnormal" data-pi="${pi}">✕</button>` : ``}
        `;
        normalsWrap.appendChild(item);
      });

      // 이벤트 바인딩
      card.querySelector('[data-role="gname"]').addEventListener('input', e=>{
        g.name = e.target.value;
      });
      card.querySelector('[data-role="core"]').addEventListener('input', e=>{
        g.core.text = e.target.value;
      });
      card.querySelectorAll('[data-role="normal"]').forEach(ta=>{
        ta.addEventListener('input', e=>{
          const pi = parseInt(e.target.dataset.pi,10);
          g.normals[pi].text = e.target.value;
        });
      });
      card.querySelectorAll('[data-role="delnormal"]').forEach(btn=>{
        btn.addEventListener('click', e=>{
          const pi = parseInt(e.target.dataset.pi,10);
          g.normals.splice(pi,1);
          renderEditTab(); render();
        });
      });
      const addNormalBtn = card.querySelector('[data-role="addnormal"]');
      if(addNormalBtn){
        addNormalBtn.addEventListener('click', ()=>{
          g.normals.push(makePost(`일반 게시글 ${g.normals.length+1}의 새 내용을 입력하세요.`));
          renderEditTab(); render();
        });
      }
      const delGroupBtn = card.querySelector('[data-role="delgroup"]');
      if(delGroupBtn){
        delGroupBtn.addEventListener('click', ()=>{
          groups.splice(gi,1);
          if(currentQuest > groups.length) currentQuest = groups.length;
          renderEditTab(); render();
        });
      }
      grid.appendChild(card);
    });

    const newCard = document.createElement('div');
    newCard.className = 'new-group-card';
    newCard.textContent = '+ 새 퀘스트 그룹 추가';
    newCard.onclick = addGroup;
    grid.appendChild(newCard);
  }

  function escapeAttr(s){ return s.replace(/"/g,'&quot;'); }

  function addGroup(){
    const n = groups.length+1;
    groups.push({
      name:`${n}번 그룹`,
      core: makePost(`이것은 핵심 게시글 ${n}입니다. ${n}번 퀘스트의 단서와 연결되는 내용을 작성하세요.`, true),
      normals:[
        makePost(`일반 게시글 ${n}-1의 예시 내용입니다.`),
        makePost(`일반 게시글 ${n}-2의 예시 내용입니다.`),
        makePost(`일반 게시글 ${n}-3의 예시 내용입니다.`)
      ]
    });
    currentQuest = n;
    renderEditTab();
    render();
  }

  /* ---------------- 탭 전환 ---------------- */
  document.querySelectorAll('.tab-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
      document.querySelectorAll('.tabpane').forEach(p=>p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-'+btn.dataset.tab).classList.add('active');
    });
  });

  /* ---------------- 컨트롤 이벤트 ---------------- */
  document.getElementById('addQuestBtn').addEventListener('click', ()=>{ addGroup(); });
  document.getElementById('reshuffleBtn').addEventListener('click', render);
  document.getElementById('capInput').addEventListener('change', render);
  document.getElementById('highlightToggle').addEventListener('change', e=>{
    highlightOn = e.target.checked;
    render();
  });
  document.getElementById('revealInfoBtn').addEventListener('click', ()=>{
    highlightOn = !highlightOn;
    document.getElementById('highlightToggle').checked = highlightOn;
    document.getElementById('revealInfoBtn').textContent = highlightOn
      ? '하이라이트 끄고 플레이어 시점으로 보기'
      : '하이라이트 다시 켜기 (기획자 시점)';
    render();
  });
  document.getElementById('resetBtn').addEventListener('click', ()=>{
    groups = defaultGroups();
    currentQuest = 1;
    document.getElementById('capInput').value = 20;
    renderEditTab();
    render();
  });

  /* ---------------- 시계 ---------------- */
  function tickClock(){
    const d = new Date();
    document.getElementById('clock').textContent =
      d.getHours().toString().padStart(2,'0') + ':' + d.getMinutes().toString().padStart(2,'0');
  }
  tickClock();
  setInterval(tickClock, 30000);

  /* ---------------- 초기 렌더 ---------------- */
  renderEditTab();
  render();

})();
