// =========================================================
// DATA — UNIT 1
// =========================================================
const vowels1 = [
  { id: "v1", sinhala: "අ", romanized: "a" },
  { id: "v2", sinhala: "ආ", romanized: "ā" },
  { id: "v3", sinhala: "ඇ", romanized: "æ" },
  { id: "v4", sinhala: "ඉ", romanized: "i" },
  { id: "v5", sinhala: "උ", romanized: "u" },
];

const consonants1 = [
  { id: "c1", sinhala: "ක", romanized: "ka" },
  { id: "c2", sinhala: "ම", romanized: "ma" },
  { id: "c3", sinhala: "ත", romanized: "ta" },
  { id: "c4", sinhala: "ග", romanized: "ga" },
  { id: "c5", sinhala: "ද", romanized: "da" },
];

const unit1Review = [...vowels1, ...consonants1];

// =========================================================
// DATA — UNIT 2
// =========================================================
const vowels2 = [
  { id: "v6", sinhala: "ඊ", romanized: "ī" },
  { id: "v7", sinhala: "ඌ", romanized: "ū" },
  { id: "v8", sinhala: "එ", romanized: "e" },
  { id: "v9", sinhala: "ඔ", romanized: "o" },
  { id: "v10", sinhala: "ඈ", romanized: "ǣ" },
];

const consonants2 = [
  { id: "c6", sinhala: "ප", romanized: "pa" },
  { id: "c7", sinhala: "බ", romanized: "ba" },
  { id: "c8", sinhala: "ල", romanized: "la" },
  { id: "c9", sinhala: "ර", romanized: "ra" },
  { id: "c10", sinhala: "ස", romanized: "sa" },
];

const unit2Review = [...vowels2, ...consonants2];

// =========================================================
// DATA — UNIT 3: Dependent vowel signs (pili)
// =========================================================
const aSignLesson = [
  { id: "d1", sinhala: "කා", romanized: "kā" },
  { id: "d2", sinhala: "මා", romanized: "mā" },
  { id: "d3", sinhala: "තා", romanized: "tā" },
  { id: "d4", sinhala: "ගා", romanized: "gā" },
  { id: "d5", sinhala: "දා", romanized: "dā" },
];

const iSignLesson = [
  { id: "d6", sinhala: "කි", romanized: "ki" },
  { id: "d7", sinhala: "මි", romanized: "mi" },
  { id: "d8", sinhala: "ති", romanized: "ti" },
  { id: "d9", sinhala: "ගි", romanized: "gi" },
  { id: "d10", sinhala: "දි", romanized: "di" },
];

const unit3Review = [...aSignLesson, ...iSignLesson];

// =========================================================
// THE LESSON PATH
// Every lesson starts "locked" here — real status gets computed by
// recomputeLessonStatuses() based on saved progress, not hardcoded.
// =========================================================
const units = [
  {
    id: "unit1",
    title: "Unit 1: Vowels & Consonants",
    lessons: [
      { id: "u1l1", title: "Lesson 1: Core Vowels", status: "locked", data: vowels1 },
      { id: "u1l2", title: "Lesson 2: Core Consonants", status: "locked", data: consonants1 },
      { id: "u1l3", title: "Lesson 3: Mixed Review", status: "locked", data: unit1Review },
    ],
  },
  {
    id: "unit2",
    title: "Unit 2: More Vowels & Consonants",
    lessons: [
      { id: "u2l1", title: "Lesson 1: More Vowels", status: "locked", data: vowels2 },
      { id: "u2l2", title: "Lesson 2: More Consonants", status: "locked", data: consonants2 },
      { id: "u2l3", title: "Lesson 3: Mixed Review", status: "locked", data: unit2Review },
    ],
  },
  {
    id: "unit3",
    title: "Unit 3: Vowel Signs (Pili)",
    lessons: [
      { id: "u3l1", title: "Lesson 1: The ā Sign", status: "locked", data: aSignLesson },
      { id: "u3l2", title: "Lesson 2: The i Sign", status: "locked", data: iSignLesson },
      { id: "u3l3", title: "Lesson 3: Mixed Review", status: "locked", data: unit3Review },
    ],
  },
];

// =========================================================
// APP STATE
// =========================================================
let selectedLevel = null;
let quizState = null;

// The single source of truth for progress: which lesson IDs are done.
// Everything else (locked/current/complete) is derived from this set.
let completedLessonIds = new Set();

const appEl = () => document.getElementById("app");

// =========================================================
// LESSON PATH HELPERS
// =========================================================
function getFlattenedLessons() {
  return units.flatMap(unit => unit.lessons.map(lesson => ({ ...lesson, unitId: unit.id })));
}

function findLessonById(lessonId) {
  for (const unit of units) {
    const lesson = unit.lessons.find(l => l.id === lessonId);
    if (lesson) return lesson;
  }
  return null;
}

// Walks the whole path in order and sets each lesson's status based on
// completedLessonIds: complete if it's in the set, "current" for the
// first one after that which isn't, "locked" for everything after that.
function recomputeLessonStatuses() {
  const flat = getFlattenedLessons();
  let foundCurrent = false;

  flat.forEach(flatLesson => {
    const lessonObj = findLessonById(flatLesson.id);
    if (!lessonObj) return;

    if (completedLessonIds.has(lessonObj.id)) {
      lessonObj.status = "complete";
    } else if (!foundCurrent) {
      lessonObj.status = "current";
      foundCurrent = true;
    } else {
      lessonObj.status = "locked";
    }
  });
}

// =========================================================
// FIRESTORE PERSISTENCE
// =========================================================
// Saves the current completedLessonIds set under this user's UID.
// Fire-and-forget from the caller's perspective is fine here, but we
// still use async/await internally so errors don't vanish silently.
async function saveProgress() {
  const user = window.firebaseAuth.currentUser;
  if (!user) return; // shouldn't happen, but don't crash if it does

  const progressRef = window.firestoreDoc(window.firestoreDb, "userProgress", user.uid);
  try {
    await window.firestoreSetDoc(progressRef, {
      completedLessons: Array.from(completedLessonIds),
    });
  } catch (error) {
    console.error("Failed to save progress:", error.message);
  }
}

// Loads this user's saved progress (if any), rebuilds lesson statuses
// from it, then decides where to send them: straight to the dashboard
// if they've already made progress, or level select if they're new.
async function loadProgressAndContinue() {
  const user = window.firebaseAuth.currentUser;
  const progressRef = window.firestoreDoc(window.firestoreDb, "userProgress", user.uid);

  try {
    const snapshot = await window.firestoreGetDoc(progressRef);
    if (snapshot.exists()) {
      const data = snapshot.data();
      completedLessonIds = new Set(data.completedLessons || []);
    } else {
      completedLessonIds = new Set();
    }
  } catch (error) {
    console.error("Failed to load progress:", error.message);
    completedLessonIds = new Set();
  }

  recomputeLessonStatuses();

  if (completedLessonIds.size > 0) {
    renderHome(0, 0); // returning user with progress — skip straight to dashboard
  } else {
    renderLevelSelect(); // brand new user — start the normal first-time flow
  }
}

// Marks a lesson complete, saves it, and moves to whatever's next.
function completeLesson(lessonId, correct, total) {
  completedLessonIds.add(lessonId);
  recomputeLessonStatuses();
  saveProgress(); // not awaited — UI moves on immediately, save happens in background
  renderHome(correct, total);
}

// =========================================================
// AUDIO (Web Speech API — no mp3 files needed)
// =========================================================
function playSinhala(text) {
  if (!("speechSynthesis" in window)) {
    alert("Audio isn't supported in this browser.");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "si-LK";
  window.speechSynthesis.speak(utterance);
}

// =========================================================
// SCREEN 0: LOGIN / SIGN UP
// =========================================================
function renderAuthScreen() {
  clearProgressDots();
  appEl().innerHTML = `
    <div class="card">
      <p class="quiz-title">Sign in to Sinhala Basics</p>
      <input type="email" id="emailInput" placeholder="Email" class="option" style="margin-bottom:10px;">
      <input type="password" id="passwordInput" placeholder="Password" class="option" style="margin-bottom:16px;">
      <button class="next-btn" id="signUpBtn">Sign Up</button>
      <button class="next-btn" style="background:var(--surface-2); color:var(--text); margin-top:10px;" id="logInBtn">Log In</button>
      <p class="feedback" id="authFeedback"></p>
    </div>
  `;

  const emailInput = document.getElementById("emailInput");
  const passwordInput = document.getElementById("passwordInput");
  const feedback = document.getElementById("authFeedback");

  document.getElementById("signUpBtn").onclick = async () => {
    const email = emailInput.value;
    const password = passwordInput.value;
    feedback.textContent = "Creating account...";
    try {
      await window.createUserWithEmailAndPassword(window.firebaseAuth, email, password);
      await loadProgressAndContinue();
    } catch (error) {
      feedback.textContent = error.message;
    }
  };

  document.getElementById("logInBtn").onclick = async () => {
    const email = emailInput.value;
    const password = passwordInput.value;
    feedback.textContent = "Logging in...";
    try {
      await window.signInWithEmailAndPassword(window.firebaseAuth, email, password);
      await loadProgressAndContinue();
    } catch (error) {
      feedback.textContent = error.message;
    }
  };
}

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
  startQuiz(unit1Review, "Placement Quiz", finishPlacementQuiz);
}

function finishPlacementQuiz(correct, total) {
  appEl().innerHTML = `
    <div class="card">
      <div class="done-screen">
        <h2>Placement quiz complete</h2>
        <p>You got ${correct} out of ${total} correct.</p>
        <p>Since this course is still early, everyone starts at Lesson 1 —
        once more units exist, a strong score here will let you skip ahead.</p>
        <button class="next-btn" id="startLessonBtn">Start Lesson 1</button>
      </div>
    </div>
  `;
  document.getElementById("startLessonBtn").onclick = () => {
    // recomputeLessonStatuses already ran in loadProgressAndContinue, so
    // u1l1 is guaranteed "current" for any first-time user reaching here.
    const firstLesson = findLessonById("u1l1");
    startQuiz(firstLesson.data, firstLesson.title, (correct, total) => {
      completeLesson("u1l1", correct, total);
    });
  };
}

// =========================================================
// SCREEN: LESSONS MAP
// =========================================================
function renderLessonsMap() {
  clearProgressDots();

  appEl().innerHTML = `
    <div class="card">
      <p class="quiz-title">Your Learning Path</p>
      <div id="mapPath"></div>
      <button class="next-btn" style="background: var(--surface-2); color: var(--text); margin-top: 24px;" id="backHomeBtn">← Back to Home</button>
    </div>
  `;

  const mapPathEl = document.getElementById("mapPath");

  units.forEach(unit => {
    const unitHeader = document.createElement("p");
    unitHeader.className = "quiz-title";
    unitHeader.style.textAlign = "left";
    unitHeader.style.margin = "20px 0 8px";
    unitHeader.textContent = unit.title;
    mapPathEl.appendChild(unitHeader);

    const lessonGroup = document.createElement("div");
    lessonGroup.className = "map-path";

    if (unit.lessons.length === 0) {
      const placeholder = document.createElement("button");
      placeholder.className = "unit-item locked";
      placeholder.innerHTML = "🔒 Content coming soon";
      placeholder.onclick = () => alert("This unit's lessons haven't been added yet.");
      lessonGroup.appendChild(placeholder);
    } else {
      unit.lessons.forEach(lesson => {
        const btn = document.createElement("button");
        btn.className = `unit-item ${lesson.status}`;

        if (lesson.status === "locked") {
          btn.innerHTML = `🔒 ${lesson.title}`;
        } else if (lesson.status === "complete") {
          btn.innerHTML = `✅ ${lesson.title}`;
        } else {
          btn.innerHTML = `🎯 ${lesson.title}`;
        }

        btn.onclick = () => {
          if (lesson.status === "locked") {
            alert("This lesson is locked! Complete the previous lesson first.");
          } else {
            startQuiz(lesson.data, lesson.title, (correct, total) => {
              completeLesson(lesson.id, correct, total);
            });
          }
        };

        lessonGroup.appendChild(btn);
      });
    }

    mapPathEl.appendChild(lessonGroup);
  });

  document.getElementById("backHomeBtn").onclick = () => renderHome(0, 0);
}

// =========================================================
// SCREEN: HOME DASHBOARD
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
      <button class="speaker-btn" id="speakerBtn">🔊 Hear it</button>
      <p class="prompt">What sound does this make?</p>
      <div class="options" id="options"></div>
      <p class="feedback" id="feedback"></p>
    </div>
  `;

  document.getElementById("speakerBtn").onclick = () => playSinhala(item.sinhala);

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
renderAuthScreen();