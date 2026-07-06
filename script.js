// =========================================================
// DATA
// =========================================================
// Unit 1 content. As we add more units, each will be its own
// array like this one, and the placement quiz / home dashboard
// will pull from all of them.
const unit1 = [
  { id: "v1", sinhala: "අ", romanized: "a" },
  { id: "v2", sinhala: "ආ", romanized: "ā" },
  { id: "v3", sinhala: "ඇ", romanized: "æ" },
  { id: "v4", sinhala: "ඉ", romanized: "i" },
  { id: "v5", sinhala: "උ", romanized: "u" },
  { id: "c1", sinhala: "ක", romanized: "ka" },
  { id: "c2", sinhala: "ම", romanized: "ma" },
  { id: "c3", sinhala: "ත", romanized: "ta" },
  { id: "c4", sinhala: "ග", romanized: "ga" },
  { id: "c5", sinhala: "ද", romanized: "da" },
];

// The list of units for the Lessons Map.
// CHANGED: added a fake "unit2" with status "locked" so we can test that
// locked units render and behave correctly before real Unit 2 content exists.
const units = [
  { id: "unit1", title: "Unit 1: Vowels & Consonants", status: "current", data: unit1 },
  { id: "unit2", title: "Unit 2: Coming Soon", status: "locked", data: [] },
];

// =========================================================
// APP STATE
// =========================================================
let selectedLevel = null;   // set on the level-select screen
let quizState = null;       // holds { items, index, correct, title, onFinish } while a quiz is running

// Shortcut to grab the container we redraw into
const appEl = () => document.getElementById("app");

// =========================================================
// SCREEN 1: LEVEL SELECT
// =========================================================
function renderLevelSelect() {
  clearProgressDots();
  appEl().innerHTML = `
    <div class="card">
      <div class="letter-wrap">
        <div class="ink-blob"></div>
        <div class="sinhala-letter" style="font-size:44px;">ආයුබෝවන්</div>
      </div>
      <p class="prompt">Welcome! What's your level in Sinhala?</p>
      <div class="options" id="levelOptions"></div>
    </div>
  `;

  const levels = [
    { id: "beginner", label: "Beginner — I know nothing yet" },
    { id: "novice", label: "Novice — I know a few words" },
    { id: "intermediate", label: "Intermediate — I can read some" },
    { id: "master", label: "Master — I'm fairly fluent" },
  ];

  const optionsEl = document.getElementById("levelOptions");
  levels.forEach(level => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.textContent = level.label;
    btn.onclick = () => {
      selectedLevel = level.id;
      startPlacementQuiz();
    };
    optionsEl.appendChild(btn);
  });
}

// =========================================================
// SCREEN 2: PLACEMENT QUIZ
// =========================================================
function startPlacementQuiz() {
  // Right now we only have Unit 1's content to test against, so the
  // placement quiz just uses it directly. Once more units exist, this
  // should pull a handful of questions from across all units instead.
  startQuiz(unit1, "Placement Quiz", finishPlacementQuiz);
}

function finishPlacementQuiz(correct, total) {
  appEl().innerHTML = `
    <div class="card">
      <div class="done-screen">
        <h2>Placement quiz complete</h2>
        <p>You got ${correct} out of ${total} correct.</p>
        <p>Since this course only has Unit 1 so far, everyone starts there —
        once more units exist, a strong score here will let you skip ahead.</p>
        <button class="next-btn" id="startLessonBtn">Start Lesson 1</button>
      </div>
    </div>
  `;
  document.getElementById("startLessonBtn").onclick = () => {
    // CHANGED: instead of a separate finishLesson1 function, we now call
    // the shared completeUnit() helper directly, telling it which unit
    // ("unit1") just got finished.
    startQuiz(unit1, "Lesson 1: Vowels & Consonants", (correct, total) => {
      completeUnit("unit1", correct, total);
    });
  };
}

// =========================================================
// SHARED COMPLETION LOGIC
// =========================================================
// CHANGED: this replaces both the old finishLesson1() function AND the
// inline callback that used to live inside renderLessonsMap(). Both of
// those did the same job (mark a unit complete, then go home) slightly
// differently. Now there's exactly one function responsible for that,
// and it works for ANY unit id, not just "unit1".
function completeUnit(unitId, correct, total) {
  const unitObj = units.find(u => u.id === unitId);
  if (unitObj) {
    unitObj.status = "complete";
  }
  renderHome(correct, total);
}

// =========================================================
// SCREEN: LESSONS MAP
// =========================================================
function renderLessonsMap() {
  clearProgressDots();

  appEl().innerHTML = `
    <div class="card">
      <p class="quiz-title">Your Learning Path</p>
      <div class="map-path" id="mapPath"></div>
      <button class="next-btn" style="background: var(--surface-2); color: var(--text); margin-top: 24px;" id="backHomeBtn">← Back to Home</button>
    </div>
  `;

  const mapPathEl = document.getElementById("mapPath");

  units.forEach(unit => {
    const btn = document.createElement("button");
    btn.className = `unit-item ${unit.status}`;

    if (unit.status === "locked") {
      btn.innerHTML = `🔒 ${unit.title}`;
    } else if (unit.status === "complete") {
      btn.innerHTML = `✅ ${unit.title}`;
    } else {
      btn.innerHTML = `🎯 ${unit.title}`;
    }

    btn.onclick = () => {
      if (unit.status === "locked") {
        alert("This unit is locked! Complete previous lessons to unlock.");
      } else {
        // CHANGED: uses the shared completeUnit() helper, passing this
        // unit's own id — no more hardcoded "unit1" here.
        startQuiz(unit.data, unit.title, (correct, total) => {
          completeUnit(unit.id, correct, total);
        });
      }
    };

    mapPathEl.appendChild(btn);
  });

  document.getElementById("backHomeBtn").onclick = () => renderHome(0, 0);
}

// =========================================================
// SCREEN 4: HOME DASHBOARD
// =========================================================
function renderHome(correct, total) {
  clearProgressDots();

  const subtitle = total > 0
    ? `Last session: ${correct}/${total} correct`
    : "Welcome back! Ready to practice?";

  appEl().innerHTML = `
    <div class="card">
      <p class="quiz-title">Sinhala Dashboard</p>
      <p style="color:var(--text-dim); font-size:14px; margin-bottom:20px;">${subtitle}</p>
      <div class="nav-grid">
        <button class="nav-item" id="navLessons">📚 Lessons</button>
        <button class="nav-item" onclick="alert('Quests — coming later')">🎯 Quests</button>
        <button class="nav-item" onclick="alert('League — comes once multi-user is set up')">🏆 League</button>
        <button class="nav-item" onclick="alert('Character reference — coming later')">🔤 Characters</button>
        <button class="nav-item" onclick="alert('Profile — coming later')">👤 Profile</button>
      </div>
    </div>
  `;

  document.getElementById("navLessons").onclick = renderLessonsMap;
}

// =========================================================
// REUSABLE QUIZ ENGINE
// (Placement quiz, Lesson 1, and every future lesson all share this.)
// =========================================================
function startQuiz(items, title, onFinish) {
  quizState = { items, index: 0, correct: 0, title, onFinish };
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const { items, index, title } = quizState;
  const item = items[index];
  const options = buildOptions(item, items);

  renderProgressDots(items.length, index);

  appEl().innerHTML = `
    <div class="card">
      <p class="quiz-title">${title}</p>
      <div class="letter-wrap">
        <div class="ink-blob"></div>
        <div class="sinhala-letter">${item.sinhala}</div>
      </div>
      <p class="prompt">What sound does this make?</p>
      <div class="options" id="options"></div>
      <p class="feedback" id="feedback"></p>
    </div>
  `;

  const optionsEl = document.getElementById("options");
  options.forEach(sound => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.textContent = sound;
    btn.onclick = () => checkQuizAnswer(btn, sound, item.romanized);
    optionsEl.appendChild(btn);
  });
}

function buildOptions(correctItem, pool) {
  const others = pool.filter(i => i.id !== correctItem.id);
  const wrongChoices = shuffle(others).slice(0, 3).map(i => i.romanized);
  return shuffle([correctItem.romanized, ...wrongChoices]);
}

function checkQuizAnswer(button, chosen, correct) {
  document.querySelectorAll(".option").forEach(b => (b.onclick = null));
  const feedback = document.getElementById("feedback");

  if (chosen === correct) {
    button.classList.add("correct");
    feedback.textContent = "Correct!";
    quizState.correct++;
  } else {
    button.classList.add("wrong");
    feedback.textContent = `Not quite — the answer is "${correct}".`;
    document.querySelectorAll(".option").forEach(b => {
      if (b.textContent === correct) b.classList.add("correct");
    });
  }

  const nextBtn = document.createElement("button");
  nextBtn.className = "next-btn";
  nextBtn.textContent = quizState.index < quizState.items.length - 1 ? "Next →" : "Finish";
  nextBtn.onclick = goNextQuizQuestion;
  document.querySelector(".card").appendChild(nextBtn);
}

function goNextQuizQuestion() {
  quizState.index++;
  if (quizState.index < quizState.items.length) {
    renderQuizQuestion();
  } else {
    quizState.onFinish(quizState.correct, quizState.items.length);
  }
}

// =========================================================
// SMALL HELPERS
// =========================================================
function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function renderProgressDots(total, current) {
  const progressEl = document.getElementById("progress");
  progressEl.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const dot = document.createElement("div");
    dot.className = "dot" + (i < current ? " done" : "");
    progressEl.appendChild(dot);
  }
}

function clearProgressDots() {
  document.getElementById("progress").innerHTML = "";
}

// =========================================================
// START THE APP
// =========================================================
renderLevelSelect();