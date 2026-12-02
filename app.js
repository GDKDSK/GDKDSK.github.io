/* ==========================================================================
   개돌킹의 공간 — app.js
   순수 자바스크립트. 데이터는 localStorage에 저장되고 JSON으로 내보낼 수 있습니다.
   ========================================================================== */

(() => {
  'use strict';

  /* ---------------------------------------------------------------- 상수 */
  const STORE_KEY = 'gaedolking.site.v1';
  const CYCLE_BASE = '2026-12-01';           // 2026-12-01 = 당직, 이후 3일 주기
  const CATEGORIES = ['전체', '자전거/랜도너스', '캠핑/여행', '일상/육아', '리뷰'];
  const THUMB = { '자전거/랜도너스': '🚴', '캠핑/여행': '🏕️', '일상/육아': '🧸', '리뷰': '⭐' };
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const SHIFT_LABEL = { duty: '당직', off: '비번' };
  const TYPE_LABEL = { work: '근무', family: '가족', ride: '라이딩', etc: '일반' };
  const LOCK = "<svg class=\"ico-lock\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><rect x=\"4.5\" y=\"10.5\" width=\"15\" height=\"10\" rx=\"2.4\"/><path d=\"M8 10.5V7.6a4 4 0 0 1 8 0v2.9\"/></svg>";

  /* ---------------------------------------------------------- 초기 데이터 */
  /* 일정은 통째로 암호화되어 SCHEDULE_PAYLOAD에만 들어 있습니다(평문 없음).
     encrypt_schedule.py가 아래 두 표식 사이를 다시 씁니다. */
  /* ==== SCHEDULE_PAYLOAD_START ==== */
  const SCHEDULE_PAYLOAD = {
    "v": 1,
    "kdf": {
      "name": "PBKDF2",
      "hash": "SHA-256",
      "iterations": 150000,
      "salt": "he0DILQO48xzDFN0+/lW4g=="
    },
    "iv": "CTHZFz7E1VNhTmoH",
    "ct": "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"
  };
  /* ==== SCHEDULE_PAYLOAD_END ==== */

  const SEED = {
    posts: [
      {
        id: 'p01', cat: '자전거/랜도너스', date: '2025-06-17',
        title: '2025 코리아 랜도너스 대전 브레베 600(6월14일) 후기',
        tags: ['랜도너스', '브레베600', '슈랜', '청송'],
        stat: '603.97km · 획고 6,117m',
        excerpt: '슈랜을 향한 여정, 이제 600과 200이 남았다. 그중 600은 대전 브레베로. 날짜는 점점 다가오는데 비가 쏟아진다는 예보가… 우중라이딩을 매우 싫어하는 터라 정말 가기 싫었지만 7월에 복직도 하고 육아도 같이 해야 하므로 시간이 정말로 없다. 하반기 600은 광주 한 개뿐이라 대전 600을 해야만 하는 상황이었다. 이번에도 무계획으로 가려 했지만 빡무님의 청송 모텔 무료 나눔글을 발견해 좋은 숙소를 겟했고, 첫날 357km 지점 청송 모텔까지 가는 계획을 세웠다.',
        url: 'https://blog.naver.com/gaegurijump/223902268623', source: 'naver'
      },
      {
        id: 'p02', cat: '자전거/랜도너스', date: '2025-05-26',
        title: '2025 코리아 랜도너스 천안 브레베 400(5월24일) 후기',
        tags: ['랜도너스', '브레베400', '슈랜'],
        stat: '400km · 획고 2,634m',
        excerpt: '언제였더라… 나무메달 케이스가 너무 예쁘게 나와서 덜컥 사 버린 탓에 어떻게든 올해 모든 걸 채워야 한다. 2024년에 광주 300, 광주 400, SBS를 하면서 6칸 중 3칸을 채웠는데 육아에 전념하느라 슈랜은 하지 못했다. 올해 슈랜을 하려면 다시 200, 300, 400, 600을 해야 하므로 없는 시간과 일정을 쪼개서 천안 300, 천안 400을 진행하게 되었다. 남은 200과 600은 천안 200(당진)과 대전 600을 나가야 할 듯.',
        url: 'https://blog.naver.com/gaegurijump/223878857892', source: 'naver'
      },
      {
        id: 'p03', cat: '자전거/랜도너스', date: '2025-05-15',
        title: '2025 코리아 랜도너스 1300 LRM 후기',
        tags: ['LRM', '1300km', '장거리'],
        stat: '1,300km',
        excerpt: '2024년도 1500km LRM을 집안일로 인해 강제로 DNF 했던 한을 풀고자 1300km LRM은 꼭 나가기로 하고 신청했다. 와이프의 적극적인 참가 권유도 한몫했다. 19개월 예쁜 우리 딸은 와이프가 연가를 내고 처가에 가 있기로. 윈디를 보니 대충 14~20도를 왔다 갔다 하는 것 같아 복장 고민이 참 많았다. 시원하게 갈 것인가, 덥게 갈 것인가. 추위를 많이 타는지라 덥게 갔는데, 첫날 강릉 넘어갈 때 비를 맞고 덜덜덜 떨면서 넘어갈 때는 탁월한 선택이었다.',
        url: 'https://blog.naver.com/gaegurijump/223866578030', source: 'naver'
      },
      {
        id: 'p04', cat: '자전거/랜도너스', date: '2025-04-27',
        title: 'PT-121 the Victory of Chungmugong (충무공의 승리)',
        tags: ['퍼머넌트', 'R12', '목포'],
        stat: '퍼머넌트',
        excerpt: 'R12 4월 숙제는 목포 버스터미널에서 출발하는 PT-121 충무공의 승리 퍼머넌트를 가기로 했다. 와이프도 나도 뭔가 달력 일정이 빽빽해서 남는 시간이 21일 월요일밖에 없었는데 다행히 날씨가 좋았다. 애기 어린이집 보내고 준비해서 10시 16분쯤 출발. 코스는 긴 업힐은 없지만 중반부까지 끊임없는 낙타등 느낌이고 이후로는 평지. 경치는 매우 좋으나 도로 노면이 너무 불량해 라이딩 피로도가 높아지고 속도가 안 나왔다.',
        url: 'https://blog.naver.com/gaegurijump/223847744995', source: 'naver'
      },
      {
        id: 'p05', cat: '자전거/랜도너스', date: '2025-04-27',
        title: '제1회 2025 빙그레 그란폰도 후기',
        tags: ['그란폰도', '공주', '빙그레'],
        stat: '그란폰도',
        excerpt: '원래대로라면 올해 첫 그란폰도는 고성 그란폰도였으나, 아기가 폐렴에 걸려 입원하는 바람에 못 나가게 됐고 이번 연도 첫 그란폰도로 빙그레 그란폰도를 나가게 되었다. 참가자 이름으로 지역사회에 참가비가 기부되는 그란폰도라 참가하지 않을 이유가 없는 행사. 한마디로 말하면 갓 혜자 빙그레 그란폰도였고 내년에도 열리면 무조건 재참가 예정. 당일 새벽 3시쯤 일어나 차에 자전거 싣고 공주로 출발했다.',
        url: 'https://blog.naver.com/gaegurijump/223847715415', source: 'naver'
      },
      {
        id: 'p06', cat: '자전거/랜도너스', date: '2025-03-17',
        title: '2025 코리아 랜도너스 천안 브레베 300(3월15일) 후기',
        tags: ['랜도너스', '브레베300', '즈위프트'],
        stat: '300km',
        excerpt: '올해부터 다시 R12를 시작. 1월 2월은 벡터로 해결했고 3월은 천안 300, 광주 400이 예정되어 있었다. 올해는 슈랜 및 1300까지 하고 내년부터는 근무 및 육아 등으로 어려울 듯해 올해 조금 열심히 타야 한다. 와이프가 연가 사용 및 독박육아를 해주기로 해 별로 걱정은 되지 않았다. 겨울 동안 조금씩 탔기에 자신감도 있었고, 살이 95kg에서 85kg까지 10kg이나 빠진 것도 자신감을 붙여주는 데 한몫했다.',
        url: 'https://blog.naver.com/gaegurijump/223799393671', source: 'naver'
      },
      {
        id: 'p07', cat: '자전거/랜도너스', date: '2025-01-26',
        title: '2025 코리아 랜도너스 IC-200 Vector 200(벡터 200) 후기',
        tags: ['퍼머넌트', '벡터200', 'R12'],
        stat: '200km',
        excerpt: '올해부터 다시 R12를 시작해보기로 다짐. 겨울농사도 열심히 짓는 중이고 1월은 춥기도 하니 퍼머넌트 대신 벡터 200으로 숙제를 끝내기로 했다. 랜도너스 벡터는 처음이라 버벅이긴 했지만 어려운 건 없다. 랜도너스 홈페이지에서 벡터 200을 신청하면 참가 방법이 써진 메일이 오는데 그대로 따라 하면 되고, 당일 전까지 컴패니언 앱에서 밋업 참여를 누르면 끝.',
        url: 'https://blog.naver.com/gaegurijump/223739109303', source: 'naver'
      },
      {
        id: 'p08', cat: '자전거/랜도너스', date: '2024-10-20',
        title: '2024 통영그란폰도 코스 라이딩 후기',
        tags: ['그란폰도', '통영', '이사'],
        stat: '그란폰도',
        excerpt: '통영그란폰도는 첫 출전이다. 주 양육자로 매일매일 육아와 육퇴를 반복하며 찐 살들로 자전거 타기 힘든 몸이지만, 재밌어 보여서 와이프에게 말했더니 신청하고 갔다 오라고 난리. 그사이 이사라는 이벤트도 있었기에 주최측에 부랴부랴 전화해 배번표와 기념품 수령 주소도 바꿨다. 노란색 인식칩만 달아보다가 배번표와 통으로 합쳐진 기록칩은 처음 받아봤는데 자전거에 달면 더 예쁘다.',
        url: 'https://blog.naver.com/gaegurijump/223626178893', source: 'naver'
      },
      {
        id: 'p09', cat: '자전거/랜도너스', date: '2024-10-15',
        title: '2024 코리아 랜도너스 SBS 1000km 브레베 후기',
        tags: ['랜도너스', 'SBS1000', '75시간'],
        stat: '1,000km · 75시간',
        excerpt: '10월 3일, 75시간이라는 제한시간으로 SBS·BSB 1000k 브레베가 열린다. 서울에서 출발해 부산을 찍고 다시 서울로 가는 SBS 팀, 부산에서 출발해 서울을 찍고 다시 부산으로 돌아가는 BSB 팀. 1000km 넘는 장거리는 작년 2030 이후로 처음이라 걱정이 많았지만, 6월 5일 1500km 브레베를 첫날 DNF했던 아쉬운 마음이 가득했기에 SBS는 무탈하게 반드시 완주하겠다는 느낌으로 신청 완료. 육아휴직 중 주 양육자로 90kg을 넘어버린 몸무게를 보며 일주일 전부터 급하게 로라를 돌렸다.',
        url: 'https://blog.naver.com/gaegurijump/223619173512', source: 'naver'
      },
      {
        id: 'p10', cat: '리뷰', date: '2024-12-18',
        title: '하이뮨 아미노포텐 체험 후기',
        tags: ['리뷰', '하이뮨', '일동후디스', '로라'],
        stat: '체험 리뷰',
        excerpt: '(본 포스팅은 일동후디스로부터 제품을 제공받아 체험 후 작성한 후기입니다.) 그란폰도 등을 통해 경쟁적인 레이스의 재미가 붙어 로라를 열심히 굴리고 있다. 필드라이딩은 나가기 힘든 날씨고 육아하느라 어차피 로라만 굴리던 차에 일동후디스에서 하이뮨 아미노포텐 이벤트를 하게 되어 참여했다. 이벤트 당첨 후 제품은 칼같이 배송되었고 그날 저녁 로라 탈 때부터 바로 한 포씩 먹고 타기 시작. 질감은 물같은 질감인데, 살짝…',
        url: 'https://blog.naver.com/gaegurijump/223697681590', source: 'naver'
      },
      {
        id: 'p11', cat: '리뷰', date: '2024-04-01',
        title: 'Racknerd VPS로 저렴하게 갈라노드 돌리기(1년 54.99불)',
        tags: ['리뷰', 'VPS', '갈라노드', 'Racknerd'],
        stat: '1년 54.99불',
        excerpt: '갈라노드를 돌릴 때 비싼 AWS나 Vultr 대신 Racknerd를 쓰면 개꿀. 왠만한 VPS 한 달 요금으로 1년을 돌릴 수 있다. 사이트 상단의 REVEAL DEALS를 눌러 내려가다 보면 4GB KVM VPS가 보이는데 갈라가 요구하는 최소사양에 부합한다. 2025년 6월 5일 기준 4GB가 사라지고 3.5GB와 5GB가 생겨서 5GB를 선택하면 된다.',
        url: 'https://blog.naver.com/gaegurijump/223402532858', source: 'naver'
      }
    ],
    settings: { theme: 'dark', admin: false, showPrivate: true, showShifts: true },
    trackers: { ftp: 270, ftpGoal: 317, weight: null, weightGoal: null }
  };

  /* --------------------------------------------------------------- 상태 */
  const state = {
    events: [],
    unlocked: false,
    posts: [],
    settings: { ...SEED.settings },
    trackers: { ...SEED.trackers },
    view: 'month',
    cat: '전체',
    q: '',
    cursor: new Date(),
    selected: null,
    pendingImport: null
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* --------------------------------------------------------- 날짜 도우미 */
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / 86400000);
  const todayStr = () => ymd(new Date());
  const fmtDot = (s) => s ? s.replaceAll('-', '.') : '';
  const fmtKr = (s) => { const d = parseYmd(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  const fmtKrDow = (s) => { const d = parseYmd(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`; };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ------------------------------------------------------- 저장 / 불러오기 */
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { saved = null; }
    if (saved && Array.isArray(saved.posts)) {
      state.posts = saved.posts;
      state.settings = { ...SEED.settings, ...(saved.settings || {}) };
      state.settings.showPrivate = true;   // 잠금을 푼 일정은 처음에는 제목을 그대로 보여 줍니다.
      state.trackers = { ...SEED.trackers, ...(saved.trackers || {}) };
      // 이전 버전이 남긴 평문 일정은 지웁니다.
      if (saved.events) save();
    } else {
      state.posts = structuredClone(SEED.posts);
      state.settings = { ...SEED.settings };
      state.trackers = { ...SEED.trackers };
    }
    // 일정 원문은 저장소에 남기지 않습니다. 잠금을 풀 때만 메모리에 올립니다.
    state.events = [];
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        version: 2, posts: state.posts,
        settings: state.settings, trackers: state.trackers
      }));
    } catch (e) {
      toast('저장 공간을 쓸 수 없어 이번 변경은 유지되지 않습니다.');
    }
  }

  /* ------------------------------------------------- 가족 일정 잠금/복호화 */
  const REMEMBER_KEY = 'gaedolking.cal.key.v1';
  const b64ToBytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const bytesToB64 = (buf) => {
    const bytes = new Uint8Array(buf);
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return btoa(out);
  };
  const subtleAvailable = () => !!(window.crypto && window.crypto.subtle && window.isSecureContext !== false);

  async function deriveScheduleKey(password) {
    const salt = b64ToBytes(SCHEDULE_PAYLOAD.kdf.salt);
    const base = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: SCHEDULE_PAYLOAD.kdf.iterations, hash: SCHEDULE_PAYLOAD.kdf.hash },
      base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']
    );
  }

  async function decryptScheduleWith(key) {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: b64ToBytes(SCHEDULE_PAYLOAD.iv) },
      key, b64ToBytes(SCHEDULE_PAYLOAD.ct)
    );
    const data = JSON.parse(new TextDecoder().decode(plain));
    if (!data || !Array.isArray(data.events)) throw new Error('bad payload');
    return data;
  }

  function applyUnlocked(data) {
    state.events = data.events;
    state.unlocked = true;
    document.body.classList.add('schedule-open');
    renderHero();
    renderCalendar();
    renderUpcoming();
    renderDrawer();
  }

  async function unlockSchedule(password, remember) {
    if (!subtleAvailable()) throw new Error('insecure');
    const key = await deriveScheduleKey(password);
    const data = await decryptScheduleWith(key);
    if (remember) {
      try { localStorage.setItem(REMEMBER_KEY, bytesToB64(await crypto.subtle.exportKey('raw', key))); }
      catch (e) { /* 저장 실패는 무시하고 이번 방문만 열어 둡니다. */ }
    }
    applyUnlocked(data);
  }

  async function tryRememberedKey() {
    if (!subtleAvailable()) return false;
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (!saved) return false;
    try {
      const key = await crypto.subtle.importKey('raw', b64ToBytes(saved), 'AES-GCM', true, ['decrypt']);
      const data = await decryptScheduleWith(key);
      applyUnlocked(data);
      return true;
    } catch (e) {
      localStorage.removeItem(REMEMBER_KEY);
      return false;
    }
  }

  function lockSchedule(showToast) {
    state.events = [];
    state.unlocked = false;
    state.selected = null;
    localStorage.removeItem(REMEMBER_KEY);
    document.body.classList.remove('schedule-open');
    const pw = $('#calPw');
    if (pw) pw.value = '';
    renderHero();
    renderCalendar();
    renderUpcoming();
    closeDrawer();
    if (showToast) toast('일정을 다시 잠갔습니다.');
  }

  /* ------------------------------------------------------------ 당비비 */
  function shiftFor(dateStr) {
    const idx = ((daysBetween(parseYmd(CYCLE_BASE), parseYmd(dateStr)) % 3) + 3) % 3;
    return idx === 0 ? 'duty' : 'off';
  }

  /* ------------------------------------------------------------ 일정 조회 */
  function eventsOn(dateStr) {
    return state.events
      .filter((e) => dateStr >= e.start && dateStr <= (e.end || e.start))
      .sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00') || a.title.localeCompare(b.title, 'ko'));
  }

  const isHiddenPrivate = (e) => e.visibility === 'private' && !state.settings.showPrivate;

  function eventLabel(e) {
    return isHiddenPrivate(e) ? '개인 일정' : e.title;
  }

  function eventLabelHtml(e) {
    return isHiddenPrivate(e) ? `${LOCK}${esc(eventLabel(e))}` : esc(e.title);
  }

  /* ------------------------------------------------------------ 테마 */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const icon = $('#themeIcon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#080c11' : '#f3f5f8');
  }

  /* ------------------------------------------------------------ 토스트 */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------ 히어로 */
  function renderHero() {
    const now = new Date();
    $('#todayDate').textContent = `${now.getMonth() + 1}월 ${now.getDate()}일 ${DOW[now.getDay()]}요일`;

    const today = todayStr();
    const pill = $('#todayShift');
    const sidePill = $('#sideShift');

    if (!state.unlocked) {
      pill.textContent = '🔒';
      pill.classList.remove('duty');
      sidePill.textContent = '🔒';
      sidePill.classList.remove('duty');
      $('#todayCount').textContent = '🔒';
      $('#nextEvent').textContent = '🔒 가족 전용';
      $('#sideShiftText').textContent = '가족 비밀번호를 입력하면 표시됩니다.';
      $('#cycleStrip').innerHTML = '<p class="hint">가족 전용입니다.</p>';
      $('#sideCycle').innerHTML = '';
      return;
    }

    const shift = shiftFor(today);
    pill.textContent = SHIFT_LABEL[shift];
    pill.classList.toggle('duty', shift === 'duty');

    const todays = eventsOn(today);
    $('#todayCount').textContent = `${todays.length}건`;

    const next = nextUpcoming();
    const nextWhen = next ? (next.dday === 0 ? '오늘' : `D-${next.dday}`) : '';
    $('#nextEvent').textContent = next ? `${nextWhen} · ${next.label}` : '—';

    $('#cycleStrip').innerHTML = cycleStrip();
    $('#sideCycle').innerHTML = cycleStrip();

    // 사이드바 근무 카드
    sidePill.textContent = SHIFT_LABEL[shift];
    sidePill.classList.toggle('duty', shift === 'duty');

    let nextDuty = null;
    for (let i = 1; i <= 6; i++) {
      const d = ymd(addDays(parseYmd(today), i));
      if (shiftFor(d) === 'duty') { nextDuty = d; break; }
    }
    $('#sideShiftText').textContent = nextDuty
      ? `다음 당직 ${fmtKrDow(nextDuty)}`
      : '다음 당직 일정을 확인 중입니다';
  }

  function cycleStrip() {
    const today = todayStr();
    const out = [];
    for (let i = 0; i < 6; i++) {
      const d = addDays(parseYmd(today), i);
      const ds = ymd(d);
      const sh = shiftFor(ds);
      out.push(`<div class="cy ${sh} ${i === 0 ? 'today' : ''}"><b>${SHIFT_LABEL[sh]}</b>${d.getMonth() + 1}/${d.getDate()}</div>`);
    }
    return out.join('');
  }

  function nextUpcoming() {
    const today = todayStr();
    const items = state.events
      .map((e) => {
        const start = e.start >= today && e.start <= (e.end || e.start) ? e.start : (e.end && e.end >= today ? today : e.start);
        return { e, date: start };
      })
      .filter((x) => x.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.e.time || '').localeCompare(b.e.time || ''));
    if (!items.length) return null;
    const it = items[0];
    return { dday: Math.max(0, daysBetween(parseYmd(today), parseYmd(it.date))), label: eventLabel(it.e), date: it.date };
  }

  /* ------------------------------------------------------------ 캘린더 */
  const TYPE_ORDER = { work: 0, etc: 1, ride: 2, family: 3 };

  function shiftBadge(ds) {
    if (!state.settings.showShifts) return '';
    const sh = shiftFor(ds);
    return `<span class="shift-b ${sh}" title="${SHIFT_LABEL[sh]}"><span class="full">${SHIFT_LABEL[sh]}</span><span class="short">${SHIFT_LABEL[sh][0]}</span></span>`;
  }

  function monthWeeks(cursor) {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const from = addDays(first, -first.getDay());
    const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    const weeks = [];
    for (let d = from; d <= last; d = addDays(d, 7)) {
      const week = [];
      for (let i = 0; i < 7; i++) week.push(addDays(d, i));
      weeks.push(week);
    }
    return weeks;
  }

  /* 한 주 안에서 일정을 레인(줄)에 배치합니다. 기간 일정은 날짜를 가로지르는 막대로. */
  function layoutWeek(week) {
    const startDs = ymd(week[0]);
    const endDs = ymd(week[6]);
    const items = state.events
      .filter((e) => e.start <= endDs && (e.end || e.start) >= startDs)
      .map((e) => {
        const eEnd = e.end || e.start;
        return {
          e,
          c1: daysBetween(parseYmd(startDs), parseYmd(e.start < startDs ? startDs : e.start)),
          c2: daysBetween(parseYmd(startDs), parseYmd(eEnd > endDs ? endDs : eEnd)),
          span: eEnd !== e.start,
          contL: e.start < startDs,
          contR: eEnd > endDs
        };
      });

    // 기간 일정 → 근무 → 일반 → 개인 순으로 위에서부터 쌓습니다.
    items.sort((a, b) =>
      (Number(b.span) - Number(a.span)) ||
      a.c1 - b.c1 ||
      ((TYPE_ORDER[a.e.type] ?? 9) - (TYPE_ORDER[b.e.type] ?? 9)) ||
      (a.e.time || '').localeCompare(b.e.time || '') ||
      a.e.title.localeCompare(b.e.title, 'ko'));

    const lanes = [];
    for (const it of items) {
      let lane = 0;
      while (lanes[lane] && lanes[lane].some((r) => !(it.c2 < r.c1 || it.c1 > r.c2))) lane++;
      (lanes[lane] = lanes[lane] || []).push(it);
      it.lane = lane;
    }
    return { items, laneCount: Math.max(2, lanes.length) };
  }

  function renderCalendar() {
    const grid = $('#calGrid');
    const cursor = state.cursor;
    const locked = !state.unlocked;

    $('#calLockPanel').hidden = !locked;
    $('#calControls').hidden = locked;
    $('#calBar').hidden = locked;
    $('#calLegend').hidden = locked;
    grid.hidden = locked;
    $('#calNote').hidden = locked;

    if (locked) {
      grid.innerHTML = '';
      $('#calSummary').textContent = '🔒 가족 전용';
      return;
    }

    const today = todayStr();

    if (state.view === 'week') {
      const sunday = addDays(startOfDay(cursor), -cursor.getDay());
      const days = [];
      for (let i = 0; i < 7; i++) days.push(addDays(sunday, i));
      $('#monthLabel').textContent = `${fmtKr(ymd(days[0]))} ~ ${fmtKr(ymd(days[6]))}`;
      grid.className = 'cal-grid week';
      grid.innerHTML = days.map((d) => {
        const ds = ymd(d);
        const evs = eventsOn(ds);
        const chips = evs.length
          ? evs.map((e) => `<span class="ev-bar ${isHiddenPrivate(e) ? 'locked' : e.type}">${eventLabelHtml(e)}</span>`).join('')
          : '<span class="hint">일정 없음</span>';
        return `<div class="week-day ${ds === today ? 'today' : ''} ${ds === state.selected ? 'sel' : ''}" data-date="${ds}" role="button" tabindex="0" aria-label="${fmtKrDow(ds)} 일정 열기">
          <div class="week-head"><b>${d.getDate()}</b><span>${DOW[d.getDay()]}${state.settings.showShifts ? ' · ' + SHIFT_LABEL[shiftFor(ds)] : ''}</span></div>
          ${chips}
        </div>`;
      }).join('');
      renderCalSummary();
      return;
    }

    $('#monthLabel').textContent = `${cursor.getFullYear()}년 ${cursor.getMonth() + 1}월`;
    grid.className = 'cal-grid';
    const dows = DOW.map((w, i) => `<span class="dow ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</span>`).join('');

    const rows = monthWeeks(cursor).map((week) => {
      const { items, laneCount } = layoutWeek(week);
      const startDs = ymd(week[0]);
      const todayIdx = week.findIndex((d) => ymd(d) === today);

      const heads = week.map((d) => {
        const ds = ymd(d);
        const cls = ['dhead',
          d.getMonth() !== cursor.getMonth() ? 'out' : '',
          d.getDay() === 0 ? 'sun' : '', d.getDay() === 6 ? 'sat' : '',
          ds === today ? 'today' : '', ds === state.selected ? 'sel' : ''
        ].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-date="${ds}" aria-label="${fmtKrDow(ds)} 일정 열기">
          <span class="dnum">${d.getDate()}</span>${shiftBadge(ds)}
        </button>`;
      }).join('');

      const bars = items.map((it) => {
        const e = it.e;
        const span = it.c2 - it.c1 + 1;
        const cls = ['ev-bar', isHiddenPrivate(e) ? 'locked' : e.type,
          it.contL ? 'cont-l' : '', it.contR ? 'cont-r' : ''].filter(Boolean).join(' ');
        return `<span class="${cls}" data-date="${e.start}" data-week-start="${startDs}" data-c1="${it.c1}" data-span="${span}"
          style="grid-column:${it.c1 + 1} / span ${span};grid-row:${it.lane + 1}" title="${esc(eventLabel(e))}">${eventLabelHtml(e)}</span>`;
      }).join('');

      const tint = todayIdx >= 0
        ? `<span class="col-tint" style="left:${(todayIdx * 100) / 7}%;width:${100 / 7}%"></span>` : '';

      return `<div class="cal-week" data-week-start="${startDs}">
        ${heads}${tint}
        <div class="lanes" style="--lanes:${laneCount}">${bars}</div>
      </div>`;
    }).join('');

    grid.innerHTML = `<div class="cal-dows">${dows}</div>${rows}`;
    renderCalSummary();
  }

  function renderCalSummary() {
    if (!state.unlocked) { $('#calSummary').textContent = '🔒 가족 전용'; return; }
    const cursor = state.cursor;
    const today = todayStr();
    if (state.view === 'week') {
      const sunday = addDays(startOfDay(cursor), -cursor.getDay());
      let total = 0;
      for (let i = 0; i < 7; i++) total += eventsOn(ymd(addDays(sunday, i))).length;
      $('#calSummary').textContent = `이번 주 일정 ${total}건`;
      return;
    }
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    let duty = 0, total = 0;
    for (let d = new Date(first); d <= last; d = addDays(d, 1)) {
      const ds = ymd(d);
      if (shiftFor(ds) === 'duty') duty++;
      total += eventsOn(ds).length;
    }
    $('#calSummary').textContent = `당직 ${duty}일 · 일정 ${total}건`;
  }

  /* ------------------------------------------------------------ 드로어 */
  function openDrawer(dateStr) {
    state.selected = dateStr;
    renderCalendar();
    renderDrawer();
    const drawer = $('#dayDrawer');
    const back = $('#drawerBackdrop');
    back.hidden = false;
    requestAnimationFrame(() => back.classList.add('show'));
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const closeBtn = $('#drawerClose');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeDrawer() {
    const drawer = $('#dayDrawer');
    const back = $('#drawerBackdrop');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    back.classList.remove('show');
    setTimeout(() => { if (!back.classList.contains('show')) back.hidden = true; }, 240);
    document.body.style.overflow = '';
  }

  function renderDrawer() {
    if (!state.selected) return;
    const ds = state.selected;
    const sh = shiftFor(ds);
    $('#drawerDate').textContent = fmtKrDow(ds);
    $('#drawerShift').textContent = `당비비 · ${SHIFT_LABEL[sh]}`;
    $('#drawerEyebrow').textContent = `${parseYmd(ds).getFullYear()}년`;

    const evs = eventsOn(ds);
    const list = $('#drawerList');
    if (!evs.length) {
      list.innerHTML = '<li class="ev-empty">이 날은 일정이 없습니다. 아래에서 추가할 수 있습니다.</li>';
    } else {
      list.innerHTML = evs.map((e) => {
        const hidden = isHiddenPrivate(e);
        const range = e.end ? `<small>${fmtKr(e.start)} ~ ${fmtKr(e.end)}</small>` : '';
        const lockNote = e.visibility === 'private'
          ? `<small>${hidden ? '공개 화면에서는 잠김' : '개인 일정'}</small>`
          : '';
        return `<li class="ev-row ${hidden ? 'private' : ''}">
          <span class="ev-time">${e.time ? esc(e.time) : '종일'}</span>
          <span class="ev-name">${eventLabelHtml(e)}${range}${lockNote}</span>
          <span class="type-tag ${e.type}">${TYPE_LABEL[e.type] || '일반'}</span>
          <button class="ev-del" type="button" data-del="${e.id}">삭제</button>
        </li>`;
      }).join('');
    }

    $('#evForm').dataset.date = ds;
  }

  /* ------------------------------------------------------------ 블로그 */
  function renderFilters() {
    const box = $('#catFilters');
    box.innerHTML = CATEGORIES.map((c) => {
      const n = c === '전체' ? state.posts.length : state.posts.filter((p) => p.cat === c).length;
      return `<button type="button" class="filter ${state.cat === c ? 'is-active' : ''}" data-cat="${esc(c)}">${esc(c)} <span class="muted">${n}</span></button>`;
    }).join('');
  }

  function visiblePosts() {
    const q = state.q.trim().toLowerCase();
    return state.posts
      .filter((p) => {
        if (state.cat !== '전체' && p.cat !== state.cat) return false;
        if (!q) return true;
        const hay = [p.title, p.excerpt || '', p.body || '', p.cat, (p.tags || []).join(' ')].join(' ').toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  const statMain = (s) => esc(String(s || '').split(' · ')[0] || '');
  const statSub = (s) => {
    const parts = String(s || '').split(' · ').slice(1);
    return parts.length ? `<small>${esc(parts.join(' · '))}</small>` : '';
  };

  function renderPosts() {
    const grid = $('#postGrid');
    const posts = visiblePosts();
    if (!posts.length) {
      grid.innerHTML = `<div class="empty"><strong>${state.cat === '전체' ? '아직 글이 없습니다' : esc(state.cat) + ' 글이 아직 없습니다'}</strong>${state.q ? '검색어를 바꿔 보세요.' : '네이버 블로그의 글을 옮겨 오거나, 관리자 모드에서 새 글을 써 보세요.'}</div>`;
      return;
    }
    grid.innerHTML = posts.map((p) => `
      <button type="button" class="post-card" data-post="${esc(p.id)}">
        <span class="post-thumb" data-cat="${esc(p.cat)}">
          <span class="post-src">${p.source === 'naver' ? 'NAVER' : 'NEW'}</span>
          <span aria-hidden="true" class="thumb-watermark">${THUMB[p.cat] || '📝'}</span>
          <span class="thumb-stat">${statMain(p.stat)}${statSub(p.stat)}</span>
        </span>
        <span class="post-body">
          <span class="chip">${esc(p.cat)}</span>
          <span class="post-title">${esc(p.title)}</span>
          <span class="post-excerpt">${esc(p.excerpt || '')}</span>
          <span class="post-meta">
            <time datetime="${esc(p.date)}">${fmtDot(p.date)}</time>
            ${(p.tags || []).length ? '<span class="dot"></span><span>' + esc((p.tags || []).slice(0, 2).join(' · ')) + '</span>' : ''}
          </span>
        </span>
      </button>`).join('');
  }

  /* ------------------------------------------------------------ 마크다운 */
  function renderMarkdown(text) {
    const inline = (s) => s
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    return esc(text).split(/\n{2,}/).map((block) => {
      if (/^###\s/.test(block)) return inline(`<h4>${block.replace(/^###\s/, '')}</h4>`);
      if (/^##\s/.test(block)) return inline(`<h3>${block.replace(/^##\s/, '')}</h3>`);
      if (/^#\s/.test(block)) return inline(`<h2>${block.replace(/^#\s/, '')}</h2>`);
      if (/^>\s?/m.test(block) && block.split('\n').every((l) => /^>\s?/.test(l))) {
        return `<blockquote>${inline(block.replace(/^>\s?/gm, '').replace(/\n/g, '<br>'))}</blockquote>`;
      }
      if (/^[-*]\s/m.test(block)) {
        return `<ul>${block.split('\n').filter((l) => /^[-*]\s/.test(l)).map((l) => `<li>${inline(l.replace(/^[-*]\s/, ''))}</li>`).join('')}</ul>`;
      }
      return inline(`<p>${block.replace(/\n/g, '<br>')}</p>`);
    }).join('');
  }

  /* ------------------------------------------------------------ 리더 */
  function openReader(id) {
    const p = state.posts.find((x) => x.id === id);
    if (!p) return;
    $('#readerCat').textContent = p.cat;
    $('#readerTitle').textContent = p.title;
    $('#readerMeta').innerHTML = [
      `<span>${fmtDot(p.date)}</span>`,
      p.stat ? `<span>·</span><span>${esc(p.stat)}</span>` : '',
      `<span>·</span><span>${p.source === 'naver' ? '네이버 블로그 원문' : '개돌킹의 공간'}</span>`
    ].join('');

    let body = '';
    if (p.body) body = renderMarkdown(p.body);
    else if (p.excerpt) {
      body = `<p class="excerpt-label">본문 발췌</p><p>${esc(p.excerpt)}</p><p class="hint">전체 글은 원문 링크에서 이어집니다.</p>`;
    }
    $('#readerBody').innerHTML = body;

    const tags = (p.tags || []).map((t) => `<span class="tag">#${esc(t)}</span>`).join('');
    const link = p.url
      ? `<a class="btn btn-primary btn-sm" href="${esc(p.url)}" target="_blank" rel="noopener">원문 보기 ↗</a>`
      : '';
    $('#readerFoot').innerHTML = `<div class="tags">${tags}</div>${link}`;
    openModal('#readerModal');
  }

  /* ------------------------------------------------------------ 모달 */
  let lastFocus = null;
  function openModal(sel) {
    lastFocus = document.activeElement;
    const m = $(sel);
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const first = m.querySelector('input, textarea, button[data-close]');
    if (first) first.focus({ preventScroll: true });
  }
  function closeModal(sel) {
    const m = $(sel);
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    if (!$('#dayDrawer').classList.contains('open')) document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------ 일정 추가/삭제 */
  function addEvent(form) {
    const title = $('#evTitle').value.trim();
    if (!title) return;
    const start = form.dataset.date;
    const endVal = $('#evEnd').value || null;
    if (endVal && endVal < start) { toast('종료일이 시작일보다 빠릅니다.'); return; }
    state.events.push({
      id: 'e' + Date.now(),
      start,
      end: endVal,
      time: $('#evTime').value || '',
      title,
      type: $('#evType').value,
      visibility: $('#evVis').value
    });
    save();
    form.reset();
    renderCalendar();
    renderDrawer();
    renderHero();
    renderUpcoming();
    toast('일정을 추가했습니다.');
  }

  function deleteEvent(id) {
    const ev = state.events.find((x) => x.id === id);
    state.events = state.events.filter((x) => x.id !== id);
    save();
    renderCalendar();
    renderDrawer();
    renderHero();
    renderUpcoming();
    toast(ev ? `‘${eventLabel(ev)}’ 일정을 삭제했습니다.` : '일정을 삭제했습니다.');
  }

  /* ------------------------------------------------------------ 사이드: 다가오는 일정 */
  function renderUpcoming() {
    const ul = $('#upcomingList');
    if (!state.unlocked) {
      ul.innerHTML = '<li class="up-empty">🔒 가족 전용 일정입니다.<br /><span class="hint">일정 칸에서 비밀번호를 입력하면 보입니다.</span></li>';
      return;
    }
    const today = todayStr();
    const items = state.events
      .map((e) => {
        let date = e.start;
        if (e.end && e.start < today && e.end >= today) date = today;
        return { e, date };
      })
      .filter((x) => x.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.e.time || '').localeCompare(b.e.time || ''))
      .slice(0, 5);

    if (!items.length) {
      ul.innerHTML = '<li class="up-empty">다가오는 일정이 없습니다.</li>';
      return;
    }
    ul.innerHTML = items.map(({ e, date }) => {
      const n = daysBetween(parseYmd(today), parseYmd(date));
      const label = n === 0 ? 'D-DAY' : `D-${n}`;
      const hidden = isHiddenPrivate(e);
      return `<li class="up-item">
        <span class="dday ${n === 0 ? 'today' : n <= 3 ? 'soon' : ''}">${label}</span>
        <span class="up-title ${hidden ? 'locked' : ''}">${hidden ? LOCK + ' ' : ''}${esc(eventLabel(e))}</span>
        <time datetime="${date}">${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}</time>
      </li>`;
    }).join('');
  }

  /* ------------------------------------------------------------ 트래커 */
  function renderTrackers() {
    const t = state.trackers;
    $('#ftpNow').textContent = t.ftp ?? '—';
    const pct = t.ftp && t.ftpGoal ? Math.max(2, Math.min(100, Math.round((t.ftp / t.ftpGoal) * 100))) : 0;
    $('#ftpBar').style.width = pct + '%';

    const hasWeight = t.weight && t.weightGoal;
    $('#weightNow').textContent = t.weight ?? '미설정';
    $('#weightGoal').textContent = t.weightGoal ?? '미설정';
    $('#weightBar').style.width = hasWeight ? Math.max(2, Math.min(100, Math.round((t.weightGoal / t.weight) * 100))) + '%' : '0%';
    $('#weightHint').textContent = hasWeight
      ? `${t.weight}kg → ${t.weightGoal}kg · 목표까지 ${(t.weight - t.weightGoal).toFixed(1)}kg`
      : '현재·목표 체중을 입력하면 진행률이 표시됩니다.';

    $('#ftpInput').value = t.ftp ?? '';
    $('#weightInput').value = t.weight ?? '';
    $('#weightGoalInput').value = t.weightGoal ?? '';
  }

  /* ------------------------------------------------------------ 내보내기/불러오기 */
  function exportJSON() {
    const payload = {
      app: '개돌킹의 공간', version: 1, exportedAt: new Date().toISOString(),
      events: state.events, posts: state.posts, trackers: state.trackers,
      settings: { ...state.settings, admin: false }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gaedolking-backup-${todayStr()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    closePopover();
    toast('JSON 파일로 내보냈습니다.');
  }

  function applyImport(data) {
    if (!data || !Array.isArray(data.events) || !Array.isArray(data.posts)) {
      toast('이 파일은 개돌킹의 공간 백업이 아닙니다.');
      return;
    }
    state.events = data.events;
    state.posts = data.posts;
    state.trackers = { ...SEED.trackers, ...(data.trackers || {}) };
    save();
    renderAll();
    closePopover();
    toast('데이터를 불러왔습니다.');
  }

  function renderDataPop() {
    const pop = $('#dataPop');
    pop.innerHTML = `
      <button type="button" data-act="export">JSON 내보내기</button>
      <button type="button" data-act="import">JSON 불러오기</button>
      <input type="file" id="importFile" accept="application/json,.json" hidden />
      <p class="popover-note">데이터는 이 브라우저에만 저장됩니다.</p>`;
  }

  function closePopover() {
    $('#dataPop').hidden = true;
    $('#dataBtn').setAttribute('aria-expanded', 'false');
    renderDataPop();
  }

  /* ------------------------------------------------------------ 이벤트 바인딩 */
  function bind() {
    // 테마
    $('#themeToggle').addEventListener('click', () => {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.settings.theme);
      save();
    });

    // 관리자
    const adminToggle = $('#adminToggle');
    adminToggle.checked = !!state.settings.admin;
    document.body.classList.toggle('admin', !!state.settings.admin);
    adminToggle.addEventListener('change', () => {
      state.settings.admin = adminToggle.checked;
      document.body.classList.toggle('admin', adminToggle.checked);
      save();
      toast(adminToggle.checked ? '관리자 모드를 켰습니다. 이 브라우저에서만 적용됩니다.' : '관리자 모드를 껐습니다.');
    });

    // 데이터 메뉴
    $('#dataBtn').addEventListener('click', () => {
      const pop = $('#dataPop');
      pop.hidden = !pop.hidden;
      $('#dataBtn').setAttribute('aria-expanded', String(!pop.hidden));
    });
    $('#dataPop').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'export') exportJSON();
      if (act === 'import') $('#importFile')?.click();
      if (act === 'import-yes') applyImport(state.pendingImport);
      if (act === 'import-no') closePopover();
    });
    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'importFile') {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result));
            state.pendingImport = data;
            $('#dataPop').innerHTML = `
              <p class="popover-note" style="border:0;padding:6px 10px 8px">현재 글과 일정을 덮어씁니다.<br />계속할까요?</p>
              <button type="button" data-act="import-yes">불러오기</button>
              <button type="button" data-act="import-no">취소</button>`;
          } catch (err) {
            toast('JSON을 읽을 수 없습니다.');
            closePopover();
          }
        };
        reader.readAsText(file);
      }
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.data-menu') && !$('#dataPop').hidden) closePopover();
    });

    // 캘린더 보기 전환
    $$('.seg-btn').forEach((btn) => btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      $$('.seg-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderCalendar();
    }));

    $('#calPrev').addEventListener('click', () => {
      state.cursor = state.view === 'week' ? addDays(state.cursor, -7) : new Date(state.cursor.getFullYear(), state.cursor.getMonth() - 1, 1);
      renderCalendar();
    });
    $('#calNext').addEventListener('click', () => {
      state.cursor = state.view === 'week' ? addDays(state.cursor, 7) : new Date(state.cursor.getFullYear(), state.cursor.getMonth() + 1, 1);
      renderCalendar();
    });
    $('#calToday').addEventListener('click', () => {
      const now = new Date();
      state.cursor = now;
      state.selected = todayStr();
      renderCalendar();
    });

    $('#toggleShifts').checked = state.settings.showShifts;
    $('#toggleShifts').addEventListener('change', (e) => {
      state.settings.showShifts = e.target.checked;
      save();
      renderCalendar();
    });
    $('#togglePrivate').checked = state.settings.showPrivate;
    $('#togglePrivate').addEventListener('change', (e) => {
      state.settings.showPrivate = e.target.checked;
      save();
      renderAll();
      toast(e.target.checked ? '개인 일정 내용을 표시합니다. (이 브라우저에서만)' : '개인 일정을 잠금 표시로 되돌렸습니다.');
    });

    // 캘린더 클릭 → 드로어 (막대는 클릭한 날짜 칸으로)
    $('#calGrid').addEventListener('click', (e) => {
      const bar = e.target.closest('.ev-bar');
      if (bar) {
        const r = bar.getBoundingClientRect();
        const span = Math.max(1, Number(bar.dataset.span) || 1);
        const off = Math.min(span - 1, Math.max(0, Math.floor(((e.clientX - r.left) / Math.max(1, r.width)) * span)));
        const idx = Number(bar.dataset.c1) + off;
        openDrawer(ymd(addDays(parseYmd(bar.dataset.weekStart), idx)));
        return;
      }
      const cell = e.target.closest('[data-date]');
      if (cell) { openDrawer(cell.dataset.date); return; }
      const week = e.target.closest('.cal-week');
      if (week) {
        const r = week.getBoundingClientRect();
        const col = Math.min(6, Math.max(0, Math.floor(((e.clientX - r.left) / Math.max(1, r.width)) * 7)));
        openDrawer(ymd(addDays(parseYmd(week.dataset.weekStart), col)));
      }
    });

    // 가족 일정 잠금 해제 / 다시 잠그기
    const unlockForm = $('#unlockForm');
    if (unlockForm) {
      unlockForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pw = $('#calPw').value;
        const err = $('#unlockErr');
        const btn = $('#unlockBtn');
        err.textContent = '';
        if (!pw) { err.textContent = '비밀번호를 입력해 주세요.'; return; }
        if (!subtleAvailable()) { err.textContent = '보안 연결(HTTPS)에서만 일정을 열 수 있습니다.'; return; }
        btn.disabled = true;
        btn.textContent = '여는 중…';
        try {
          await unlockSchedule(pw, $('#calRemember').checked);
          $('#calPw').value = '';
          toast('일정을 열었습니다.');
        } catch (ex) {
          err.textContent = '비밀번호가 맞지 않습니다.';
        } finally {
          btn.disabled = false;
          btn.textContent = '열기';
        }
      });
    }
    const lockBtn = $('#calLock');
    if (lockBtn) lockBtn.addEventListener('click', () => lockSchedule(true));
    $('#calGrid').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const cell = e.target.closest('[data-date]');
      if (cell) { e.preventDefault(); openDrawer(cell.dataset.date); }
    });

    $('#drawerClose').addEventListener('click', closeDrawer);
    $('#drawerBackdrop').addEventListener('click', closeDrawer);

    // 일정 추가
    $('#evForm').addEventListener('submit', (e) => {
      e.preventDefault();
      addEvent(e.currentTarget);
    });

    // 일정 삭제(두 번 눌러 확인)
    $('#drawerList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del]');
      if (!btn) return;
      if (btn.dataset.arm === '1') { deleteEvent(btn.dataset.del); return; }
      btn.dataset.arm = '1';
      btn.classList.add('arm');
      btn.textContent = '정말 삭제?';
      setTimeout(() => {
        if (!btn.isConnected) return;
        btn.dataset.arm = '';
        btn.classList.remove('arm');
        btn.textContent = '삭제';
      }, 2600);
    });

    // 블로그 필터
    $('#catFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.cat = btn.dataset.cat;
      renderFilters();
      renderPosts();
    });

    // 검색
    $('#searchInput').addEventListener('input', (e) => {
      state.q = e.target.value;
      renderPosts();
    });

    // 글 카드 → 리더
    $('#postGrid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-post]');
      if (card) openReader(card.dataset.post);
    });

    // 글쓰기
    const openEditor = () => {
      $('#editorForm').reset();
      openModal('#editorModal');
    };
    $('#openEditor').addEventListener('click', openEditor);
    $('#heroWrite').addEventListener('click', openEditor);

    $('#postCat').innerHTML = CATEGORIES.filter((c) => c !== '전체')
      .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    $('#editorForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = $('#postTitle').value.trim();
      if (!title) return;
      const tags = $('#postTags').value.split(',').map((s) => s.trim()).filter(Boolean);
      state.posts.unshift({
        id: 'p' + Date.now(),
        cat: $('#postCat').value,
        date: todayStr(),
        title,
        tags,
        excerpt: ($('#postBody').value || '').replace(/[#>*\[\]]/g, '').slice(0, 160),
        body: $('#postBody').value.trim(),
        url: null,
        source: 'local'
      });
      save();
      closeModal('#editorModal');
      state.cat = '전체';
      state.q = '';
      $('#searchInput').value = '';
      renderFilters();
      renderPosts();
      toast('글을 저장했습니다. (이 브라우저에 보관)');
    });

    // 트래커 저장
    $('#saveTrackers').addEventListener('click', () => {
      const num = (v) => (v === '' ? null : Number(v));
      const ftp = num($('#ftpInput').value);
      const w = num($('#weightInput').value);
      const wg = num($('#weightGoalInput').value);
      if (ftp !== null && (!Number.isFinite(ftp) || ftp < 50 || ftp > 600)) { toast('FTP는 50~600W 사이로 입력해 주세요.'); return; }
      if (w !== null && (!Number.isFinite(w) || w < 30 || w > 200)) { toast('체중은 30~200kg 사이로 입력해 주세요.'); return; }
      if (wg !== null && (!Number.isFinite(wg) || wg < 30 || wg > 200)) { toast('목표 체중을 확인해 주세요.'); return; }
      state.trackers = { ...state.trackers, ftp, weight: w, weightGoal: wg };
      save();
      renderTrackers();
      toast('목표 값을 저장했습니다.');
    });

    // 모달 닫기
    document.addEventListener('click', (e) => {
      const closeTrigger = e.target.closest('[data-close]');
      if (closeTrigger) {
        const modal = closeTrigger.closest('.modal');
        if (modal) closeModal('#' + modal.id);
      }
    });

    // 키보드
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const open = $('.modal.open');
        if (open) closeModal('#' + open.id);
        else if ($('#dayDrawer').classList.contains('open')) closeDrawer();
        else if (!$('#dataPop').hidden) closePopover();
      }
    });
  }

  /* ------------------------------------------------------------ 렌더 총괄 */
  function renderAll() {
    renderHero();
    renderCalendar();
    renderFilters();
    renderPosts();
    renderUpcoming();
    renderTrackers();
    if (state.selected) renderDrawer();
  }

  /* ------------------------------------------------------------ 시작 */
  async function init() {
    load();
    applyTheme(state.settings.theme);

    const now = new Date();
    state.cursor = now;
    state.selected = null;

    bind();
    renderDataPop();
    renderAll();

    // 이 기기에서 기억한 키가 있으면 바로 열어 둡니다.
    await tryRememberedKey();
    renderCalendar();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
