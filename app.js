"use strict";
const byId = (id) => document.getElementById(id);
const key = "vietnamese-quiz-learning-v2";
const data = { unlocked: 1, mistakes: {}, custom: [], history: [], best: 0, sound: true, speed: "1", direction: "ja" };
try {
  Object.assign(data, JSON.parse(localStorage.getItem(key)));
} catch {
  byId("storage-status").hidden = false;
}

const builtIn = levels.flatMap((level) => level.questions);
const synth = window.speechSynthesis;
let audioContext, activeSpeech, voiceFailed = false;
let session, displayedQuestion;
const directions = { ja: "日本語からベトナム語", vi: "ベトナム語から日本語" };

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    byId("storage-status").hidden = false;
  }
}

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function show(id) {
  for (const screen of ["home", "quiz", "result"]) byId(screen).hidden = screen !== id;
  const heading = byId(id).querySelector("h2");
  (heading.hidden ? byId("listen") : heading).focus();
}

function questionTask(question, direction) {
  const promptLang = question.format === "listen" ? "vi" : question.format === "situate" ? "ja" : direction;
  return { question, promptLang, answerLang: promptLang === "ja" ? "vi" : "ja" };
}

function taskKey(task) {
  return task.question.id + ":" + task.promptLang;
}

function reviewTasks() {
  const all = [...builtIn, ...data.custom];
  return Object.keys(data.mistakes).flatMap((saved) => {
    const [id, direction] = saved.split(":");
    const question = all.find((item) => item.id === id);
    return question ? [questionTask(question, direction)] : [];
  });
}

function appendTextItem(list, text) {
  const item = document.createElement("li");
  item.textContent = text;
  list.append(item);
}

function renderHome() {
  const list = byId("levels");
  list.replaceChildren();
  levels.forEach((level, index) => {
    const number = index + 1;
    const button = document.createElement("button");
    button.type = "button";
    button.disabled = number > data.unlocked;
    button.textContent = `レベル${number}  ${level.title}${button.disabled ? "（未解放）" : ""}`;
    button.addEventListener("click", () => start("level", number));
    list.append(button);
  });
  const reviews = reviewTasks().length;
  byId("review").disabled = !reviews;
  byId("review").textContent = `間違えた問題を復習（${reviews}問）`;
  byId("custom-start").disabled = !data.custom.length;
  byId("custom-start").textContent = `追加した単語を練習（${data.custom.length}語）`;
  const custom = byId("custom-list");
  custom.replaceChildren();
  for (const entry of data.custom) appendTextItem(custom, entry.ja + " ／ " + entry.vi);
  byId("best").textContent = `最高連続正解 ${data.best}問`;
  const history = byId("history");
  history.replaceChildren();
  if (!data.history.length) appendTextItem(history, "まだ学習履歴はありません。");
  for (const entry of data.history) {
    const time = new Date(entry.date).toLocaleString("ja-JP");
    appendTextItem(history, `${time}　${entry.label}　${entry.correct}/${entry.total}問（${entry.rate}%）${entry.reading ? "・文字代替あり" : ""}`);
  }
}

function start(mode, level, direction = data.direction) {
  const source = mode === "level" ? levels[level - 1].questions : data.custom;
  const tasks = mode === "review" ? reviewTasks() : source.map((question) => questionTask(question, direction));
  if (!tasks.length) return;
  let label = mode === "review" ? "間違いの復習" : "追加単語";
  if (mode === "level") label = `レベル${level} ${levels[level - 1].title}`;
  if (mode === "custom" || (mode === "level" && level < 5)) label += `（${directions[direction]}）`;
  session = { mode, level, direction, label, tasks: shuffled(tasks), index: 0, correct: 0, streak: 0, reading: false };
  byId("progress").max = tasks.length;
  renderQuestion();
  show("quiz");
}

function renderQuestion() {
  stopSpeech();
  displayedQuestion = session.tasks[session.index];
  const { question, promptLang, answerLang } = displayedQuestion;
  session.answered = false;
  byId("position").textContent = `第 ${session.index + 1} 問 / 全 ${session.tasks.length} 問`;
  byId("streak").textContent = `${session.streak}問連続正解`;
  byId("progress").value = session.index;
  byId("instruction").textContent = question.format === "listen" ? "音声を聞いて、日本語の意味を選んでください。"
    : question.format === "situate" ? "この場面で使えるベトナム語を選んでください。"
      : `対応する${answerLang === "vi" ? "ベトナム語" : "日本語"}を選んでください。`;
  byId("word").textContent = question[promptLang];
  byId("word").lang = promptLang;
  byId("feedback").textContent = "";
  for (const id of ["note", "next", "replay"]) byId(id).hidden = true;
  updateAudio();

  const levelIndex = Number(question.id.split("-")[0]) - 1;
  const sameLevel = levels[levelIndex]?.questions ?? data.custom;
  const peers = sameLevel.filter((entry) => entry.format === question.format);
  const answer = question[answerLang];
  const distractors = new Set();
  for (const entry of [...shuffled(peers), ...shuffled(levels[0].questions)]) {
    const value = entry[answerLang];
    if (value !== answer) distractors.add(value);
    if (distractors.size === 3) break;
  }
  const choices = byId("choices");
  choices.replaceChildren();
  for (const value of shuffled([answer, ...distractors])) {
    const button = document.createElement("button");
    button.type = "button";
    button.lang = answerLang;
    button.textContent = value;
    button.addEventListener("click", () => mark(button, answer));
    choices.append(button);
  }
}

function mark(button, answer) {
  if (session.answered) return;
  session.answered = true;
  const correct = button.textContent === answer;
  const { question, answerLang } = displayedQuestion;
  const saved = taskKey(displayedQuestion);
  if (question.format === "listen" && !byId("listen-fallback").hidden) session.reading = true;
  if (correct) {
    session.correct++;
    session.streak++;
    data.best = Math.max(data.best, session.streak);
    delete data.mistakes[saved];
  } else {
    session.streak = 0;
    data.mistakes[saved] = true;
    button.classList.add("wrong");
  }
  save();
  for (const choice of byId("choices").children) {
    choice.disabled = true;
    if (choice.textContent === answer) choice.classList.add("correct");
  }
  const solution = document.createElement("span");
  solution.lang = answerLang;
  solution.textContent = answer;
  byId("feedback").replaceChildren(correct ? "正解！ " : "不正解。正解は ", solution, " です。");
  byId("streak").textContent = `${session.streak}問連続正解`;
  byId("progress").value++;
  byId("note").hidden = !question.note;
  byId("note").textContent = question.note ?? "";
  const next = byId("next");
  next.textContent = session.index + 1 === session.tasks.length ? "結果を見る" : "次の問題";
  next.hidden = false;
  updateAudio();
  next.focus();
  playEffect(correct);
  speak(question.vi);
}

function finish() {
  const total = session.tasks.length;
  const rate = Math.round(session.correct * 100 / total);
  const unlocked = session.mode === "level" && session.level === data.unlocked
    && session.level < levels.length && session.correct * 100 >= total * 80;
  if (unlocked) data.unlocked++;
  data.history.unshift({ date: Date.now(), total, rate, correct: session.correct, label: session.label, reading: session.reading });
  save();
  byId("score").textContent = `${total}問中 ${session.correct}問正解（正解率 ${rate}%）`;
  byId("unlock").textContent = unlocked ? `レベル${data.unlocked}に進めます。` : "";
  byId("retry").disabled = session.mode === "review" && !reviewTasks().length;
  stopSpeech();
  show("result");
}

function home() {
  stopSpeech();
  displayedQuestion = null;
  renderHome();
  show("home");
}

function findVoice() {
  const voices = (synth?.getVoices() ?? []).filter((voice) => /^vi(?:[-_]|$)/i.test(voice.lang) && voice.localService);
  return voices.find((voice) => /hanoi|hà nội|northern|bắc bộ/i.test(voice.name + " " + voice.voiceURI))
    ?? voices.find((voice) => voice.default) ?? voices[0];
}

function updateAudio() {
  const voice = findVoice();
  const available = data.sound && voice && window.SpeechSynthesisUtterance && !voiceFailed;
  byId("voice-status").textContent = !data.sound ? "音声はオフです。"
    : !voice || !window.SpeechSynthesisUtterance ? "この端末ではオフライン対応のベトナム語音声を利用できません。"
      : voiceFailed ? "ベトナム語音声を再生できませんでした。"
        : `使用するベトナム語音声：${voice.name}`;
  if (!displayedQuestion) return;
  const listening = displayedQuestion.question.format === "listen";
  if (listening && !available && !session.answered) session.reading = true;
  byId("word").hidden = listening && !!available && !session.answered;
  byId("listen-fallback").hidden = !listening || !!available || session.answered;
  byId("instruction").textContent = listening
    ? (available ? "音声を聞いて、日本語の意味を選んでください。" : "この単語や文の日本語の意味を選んでください。")
    : byId("instruction").textContent;
  byId("listen").hidden = !listening || !available || session.answered;
  byId("replay").hidden = !session.answered || !voice || !window.SpeechSynthesisUtterance || !data.sound;
}

function stopSpeech() {
  activeSpeech = null;
  synth?.cancel();
}

function speak(text) {
  const voice = findVoice();
  if (!data.sound || !voice || !window.SpeechSynthesisUtterance) return;
  stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  activeSpeech = utterance;
  utterance.lang = voice.lang;
  utterance.voice = voice;
  utterance.rate = Number(data.speed);
  utterance.onstart = () => {
    if (activeSpeech !== utterance) return;
    voiceFailed = false;
    updateAudio();
  };
  utterance.onerror = () => {
    if (activeSpeech !== utterance) return;
    voiceFailed = true;
    updateAudio();
  };
  synth.speak(utterance);
}

function playEffect(correct) {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!data.sound || !AudioContext) return;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state !== "running") void audioContext.resume().catch(() => {});
    const tones = correct ? [[880, 0, .12], [660, .1, .12]] : [[145, 0, .23]];
    for (const [frequency, offset, duration] of tones) {
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      const start = audioContext.currentTime + offset;
      oscillator.type = correct ? "sine" : "triangle";
      oscillator.frequency.value = frequency;
      volume.gain.setValueAtTime(.001, start);
      volume.gain.exponentialRampToValueAtTime(.14, start + .015);
      volume.gain.exponentialRampToValueAtTime(.001, start + duration);
      oscillator.connect(volume).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
      oscillator.onended = () => { oscillator.disconnect(); volume.disconnect(); };
    }
  } catch {
    // The quiz remains usable on browsers that block audio.
  }
}

byId("sound").checked = data.sound;
byId("speed").value = data.speed;
byId("direction").value = data.direction;
byId("sound").addEventListener("change", (event) => {
  data.sound = event.target.checked;
  voiceFailed = false;
  stopSpeech();
  if (!data.sound && audioContext?.state === "running") void audioContext.suspend().catch(() => {});
  save();
  updateAudio();
});
byId("speed").addEventListener("change", (event) => { data.speed = event.target.value; save(); });
byId("direction").addEventListener("change", (event) => { data.direction = event.target.value; save(); });
synth?.addEventListener("voiceschanged", () => { voiceFailed = false; updateAudio(); });
byId("listen").addEventListener("click", () => speak(displayedQuestion.question.vi));
byId("replay").addEventListener("click", () => speak(displayedQuestion.question.vi));
byId("next").addEventListener("click", () => {
  if (!session.answered) return;
  session.index++;
  if (session.index === session.tasks.length) finish();
  else {
    renderQuestion();
    (byId("word").hidden ? byId("listen") : byId("word")).focus();
  }
});
byId("retry").addEventListener("click", () => start(session.mode, session.level, session.direction));
byId("review").addEventListener("click", () => start("review"));
byId("custom-start").addEventListener("click", () => start("custom"));
byId("quit").addEventListener("click", home);
byId("back").addEventListener("click", home);
byId("custom-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const ja = form.elements.ja.value.trim().normalize();
  const vi = form.elements.vi.value.trim().normalize();
  const status = byId("custom-status");
  if (!ja || !vi) {
    status.textContent = "日本語とベトナム語の両方を入力してください。";
    return;
  }
  if (data.custom.some((entry) => entry.ja === ja && entry.vi.toLowerCase() === vi.toLowerCase())) {
    status.textContent = "この単語は追加済みです。";
    return;
  }
  data.custom.push({ id: "custom-" + (data.custom.length + 1), ja, vi, format: "translate" });
  save();
  form.reset();
  renderHome();
  status.textContent = "単語を追加しました。";
});

renderHome();
updateAudio();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  const status = byId("offline-status");
  let currentWorker = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    status.textContent = currentWorker
      ? "新版の準備ができました。学習を終えてから開き直してください。"
      : "オフラインで使う準備ができました。";
    status.hidden = false;
    currentWorker = navigator.serviceWorker.controller;
  });
  navigator.serviceWorker.register("./sw.js").catch(() => {
    status.textContent = "オフライン用に保存できませんでした。通信できる状態で開き直してください。";
    status.hidden = false;
  });
}
