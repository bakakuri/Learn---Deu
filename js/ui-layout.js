/* DeutschGeo v4 responsive interface layout; keeps old page IDs and actions. */
(function(){
  const markup=String.raw`
<form class="v4-search" onsubmit="return modernSearch(event)" role="search">
  <span aria-hidden="true">⌕</span><input id="modern-search-input" type="search" placeholder="მოძებნე სიტყვა, თემა ან გაკვეთილი..." aria-label="ძებნა" autocomplete="off">
  <button type="submit">ძებნა</button>
</form>
<section class="v4-hero">
  <div class="v4-hero-text">
    <span class="v4-hello" id="home-title">გამარჯობა! 👋</span>
    <h1>ისწავლე <em>გერმანული</em><br>ახლა, მარტივად და<br>საინტერესოდ! 🇩🇪</h1>
    <p>სიტყვები, გრამატიკა და პრაქტიკა — ყველაფერი ქართულად, შენს ტემპში.</p>
    <button class="v4-cta" onclick="startLearningSession()">დაიწყე სწავლა <span>→</span></button>
  </div>
  <div class="v4-hero-art" aria-hidden="true">
    <span class="v4-hero-sun"></span>
    <img class="v4-student" src="assets/png/student.png" alt="" width="360" height="390">
    <img class="v4-gate" src="assets/png/brandenburg-gate.png" alt="" width="450" height="300">
    <span class="v4-speech">Hallo! 👋</span><span class="v4-german-ribbon">🇩🇪</span>
  </div>
</section>
<section class="v4-panel v4-progress">
  <div class="v4-section-head"><h2><span class="v4-yellow-icon">↗</span> ჩემი პროგრესი</h2><button onclick="navigate('achievements')" class="v4-inline-link">მიღწევები →</button></div>
  <div class="v4-progress-content">
    <div class="v4-ring" id="modern-progress-ring"><div><strong id="modern-percent">0%</strong><small>შესწავლილი</small></div></div>
    <div class="v4-progress-details">
      <div class="v4-metric"><span>📖 სიტყვები</span><strong id="modern-word-fraction">0 / 0</strong></div>
      <div class="home-progress-bar"><div class="home-progress-fill" id="home-progress-fill" style="width:0%"></div></div>
      <div class="v4-metric"><span>⚡ ქულები</span><strong><span id="stat-xp">0</span> XP</strong></div>
      <div class="v4-metric"><span>🏆 გავლილი კვიზები</span><strong id="stat-tests">0</strong></div>
      <div class="v4-meta-progress" id="home-progress-text">0 / 0 სიტყვა ნასწავლია</div>
    </div>
    <div class="v4-skyline" aria-hidden="true">🏙️</div>
  </div>
</section>
<div class="v4-two-col">
  <section class="v4-panel v4-phrase">
    <div id="daily-phrase" class="daily-phrase-card"></div>
    <div class="v4-tip">💡 მოუსმინე და გაიმეორე ყოველდღე.</div>
  </section>
  <section class="v4-panel v4-words">
    <div class="v4-section-head"><h2><span class="v4-yellow-icon">▱</span> დღის სიტყვები</h2></div>
    <div id="modern-daily-words" class="v4-word-grid" aria-live="polite"></div>
    <button class="v4-inline-link v4-all-words" onclick="navigate('vocab')">ყველა სიტყვა →</button>
  </section>
</div>
<section class="v4-panel v4-pronunciation">
  <div class="v4-pronunciation-copy">
    <h2><span class="v4-yellow-icon">🎙</span> გამოთქმა</h2>
    <p>მოუსმინე გერმანულ გამოთქმას და გაიმეორე.</p>
    <button class="v4-sound" onclick="speak('Guten Tag')" aria-label="Guten Tag-ის მოსმენა">Guten Tag <span>🔊</span></button>
    <div class="v4-wave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
  </div>
  <img class="v4-mic" src="assets/png/microphone.png" alt="" width="190" height="230" loading="lazy">
</section>
<section class="v4-panel v4-roadmap">
  <div class="v4-section-head"><h2><span class="v4-yellow-icon">▤</span> სწავლის რუკა</h2><button class="v4-inline-link" onclick="navigate('vocab')">ყველა დონე →</button></div>
  <p>გაიარე A1-დან C2-მდე სიტყვების სასწავლო გზა.</p>
  <div id="modern-levels" class="v4-level-list"></div>
</section>
<section class="v4-panel v4-quiz-preview">
  <div class="v4-quiz-copy"><h2><span class="v4-yellow-icon">🏆</span> სწრაფი ქვიზი</h2><p>შეამოწმე ნასწავლი სიტყვები მოკლე კითხვებით.</p></div>
  <span class="v4-target" aria-hidden="true">🎯</span>
  <button class="v4-cta" onclick="navigate('quiz')">დაიწყე ქვიზი <span>→</span></button>
</section>
<section class="v4-panel v4-goals">
  <div class="v4-section-head"><h2><span class="v4-yellow-icon">☑</span> დღის მიზნები</h2><span id="modern-goal-count" class="v4-goal-count">0 / 3</span></div>
  <div id="modern-goal-items" class="v4-goal-items"></div>
</section>
<div class="v4-secondary">
  <section class="weekly-chart-wrap"><div class="section-card-title">📊 ბოლო 7 დღის XP</div><div class="weekly-chart" id="weekly-chart"></div></section>
  <section class="section-card"><div class="section-card-title">📚 სწრაფი გაკვეთილები</div><div class="lesson-list" id="quick-lessons"></div></section>
</div>
<div class="v4-visually-hidden" aria-hidden="true"><span id="stat-words">0</span><span id="stat-streak">0</span></div>
`;
  const header=String.raw`
<button class="hamburger-btn v4-cat-menu" onclick="toggleLeft()" aria-label="კატეგორიები">☰</button>
<div class="v4-brand"><span class="v4-flag" aria-hidden="true">🇩🇪</span><div><strong>DeutschGeo</strong><small>Learn Deu</small></div></div>
<div class="header-spacer"></div>
<span class="header-streak" id="streak-display">🔥 0 დღე</span>
<span class="header-greeting" id="header-greeting">გამარჯობა!</span>
<button class="v4-round-action" onclick="navigate('achievements')" aria-label="მიღწევები">🏆</button>
<button class="v4-account" onclick="toggleRight()" aria-label="მენიუს გახსნა"><span class="v4-user-emoji">👩‍🎓</span><span id="header-profile-name">სტუდენტი</span><span aria-hidden="true">⌄</span></button>
`;
  const nav=String.raw`
<nav id="mobile-nav" class="v4-bottom-nav" aria-label="ძირითადი ნავიგაცია">
  <button data-mobile-page="home" class="active" onclick="navigate('home')"><span>⌂</span><small>მთავარი</small></button>
  <button data-mobile-page="vocab" onclick="navigate('vocab')"><span>📖</span><small>სიტყვები</small></button>
  <button data-mobile-page="flash" onclick="navigate('flash')"><span>▣</span><small>ბარათები</small></button>
  <button data-mobile-page="phonetics" onclick="navigate('phonetics')"><span>🎙</span><small>გამოთქმა</small></button>
  <button data-mobile-page="settings" onclick="toggleRight()"><span>☰</span><small>მენიუ</small></button>
</nav>
`;
  document.addEventListener("DOMContentLoaded",()=>{
    const home=document.getElementById("page-home");
    const head=document.getElementById("header");
    const app=document.getElementById("app");
    if(!home||!head||!app)return;
    home.classList.add("v4-home");
    home.innerHTML=markup;
    head.classList.add("v4-header");
    head.innerHTML=header;
    app.insertAdjacentHTML("beforeend",nav);
  });
})();
