"use strict";

(() => {
  const WORDS = Object.freeze([
    { id: "book", thai: "หนังสือ", korean: "책" },
    { id: "water", thai: "น้ำ", korean: "물" },
    { id: "cat", thai: "แมว", korean: "고양이" },
    { id: "house", thai: "บ้าน", korean: "집" },
    { id: "school", thai: "โรงเรียน", korean: "학교" },
    { id: "car", thai: "รถ", korean: "자동차" },
    { id: "rice", thai: "ข้าว", korean: "밥" },
    { id: "fish", thai: "ปลา", korean: "생선" },
    { id: "milk", thai: "นม", korean: "우유" },
    { id: "coffee", thai: "กาแฟ", korean: "커피" },
    { id: "dog", thai: "สุนัข", korean: "개" },
    { id: "apple", thai: "แอปเปิล", korean: "사과" }
  ]);
  const STORAGE_KEY = "jam-thai-review:v1";
  const wordById = new Map(WORDS.map(word => [word.id, word]));
  const $ = id => document.getElementById(id);
  const freshRecord = () => ({ version: 1, wrongIds: [], completedSessions: 0, lastScore: null });
  let storageAvailable = true;
  let storageWarning = "";
  let record = loadRecord();
  let session = null;
  let currentView = "home";
  let pendingConfirmation = null;

  function isValidRecord(value) {
    if (!value || typeof value !== "object" || value.version !== 1) return false;
    if (!Array.isArray(value.wrongIds) || value.wrongIds.length > WORDS.length) return false;
    if (new Set(value.wrongIds).size !== value.wrongIds.length || value.wrongIds.some(id => !wordById.has(id))) return false;
    if (!Number.isSafeInteger(value.completedSessions) || value.completedSessions < 0) return false;
    if (value.lastScore !== null) {
      const score = value.lastScore;
      if (!score || !Number.isInteger(score.correct) || !Number.isInteger(score.total)) return false;
      if (score.total < 1 || score.total > WORDS.length || score.correct < 0 || score.correct > score.total) return false;
      if (!["quiz", "review"].includes(score.mode)) return false;
    }
    return true;
  }

  function loadRecord() {
    let raw;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
      const probeKey = `${STORAGE_KEY}:probe`;
      window.localStorage.setItem(probeKey, "1");
      window.localStorage.removeItem(probeKey);
    } catch (_error) {
      storageAvailable = false;
      storageWarning = "브라우저 저장 기능을 사용할 수 없어요. 지금은 연습할 수 있지만, 새로고침하거나 창을 닫으면 이번 학습 기록이 사라져요.";
    }
    if (raw == null) return freshRecord();
    try {
      const parsed = JSON.parse(raw);
      if (!isValidRecord(parsed)) throw new Error("Invalid saved record");
      return { version: 1, wrongIds: [...parsed.wrongIds], completedSessions: parsed.completedSessions, lastScore: parsed.lastScore ? { ...parsed.lastScore } : null };
    } catch (_error) {
      if (storageAvailable) storageWarning = "저장된 학습 기록을 읽을 수 없어 빈 기록으로 시작했어요. 다음 답변부터 새 기록을 저장해요.";
      return freshRecord();
    }
  }

  function persistRecord() {
    if (storageAvailable) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      } catch (_error) {
        storageAvailable = false;
        storageWarning = "학습 기록을 브라우저에 저장하지 못했어요. 지금 화면에서는 계속 연습할 수 있지만, 새로고침하면 마지막으로 저장된 기록만 남아요.";
      }
    }
    renderStorageNotice();
    renderStats();
  }

  function renderStorageNotice() {
    $("storage-warning").hidden = !storageWarning;
    $("storage-warning").textContent = storageWarning;
    $("storage-status").textContent = storageAvailable
      ? "학습 기록은 이 브라우저에 저장돼요. 다른 기기와는 공유되지 않아요."
      : "현재 기록은 이 화면에서만 유지돼요. 브라우저에 저장되지 않습니다.";
  }

  function shuffle(values) {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function savedWrongWords() {
    return record.wrongIds.map(id => wordById.get(id));
  }

  function renderStats() {
    $("stat-sessions").textContent = record.completedSessions;
    $("stat-wrong").textContent = record.wrongIds.length;
    $("nav-wrong-count").textContent = record.wrongIds.length;
    $("stat-score").textContent = record.lastScore ? Math.round(record.lastScore.correct / record.lastScore.total * 100) : "—";
    $("stat-score-unit").textContent = record.lastScore ? "%" : "";
    $("home-review").disabled = record.wrongIds.length === 0;
    $("home-review-description").textContent = record.wrongIds.length
      ? `${record.wrongIds.length}개 단어가 기다리고 있어요. 맞힌 단어는 오답노트에서 빠져요.`
      : "다시 볼 단어가 없어요. 퀴즈를 풀면 틀린 단어가 여기에 모여요.";
    const chips = savedWrongWords().slice(0, 5).map(word => {
      const chip = document.createElement("span");
      chip.className = "word-chip";
      chip.lang = "th";
      chip.textContent = word.thai;
      return chip;
    });
    if (record.wrongIds.length > 5) {
      const more = document.createElement("span");
      more.className = "word-chip more";
      more.textContent = `외 ${record.wrongIds.length - 5}개`;
      chips.push(more);
    }
    $("home-wrong-preview").replaceChildren(...chips);
  }

  function showView(view, focusHeading = true) {
    currentView = view;
    for (const name of ["home", "quiz", "result", "notebook"]) $("view-" + name).hidden = name !== view;
    for (const [id, target] of [["nav-home", "home"], ["nav-notebook", "notebook"]]) {
      $(id).classList.toggle("is-current", view === target);
      if (view === target) $(id).setAttribute("aria-current", "page");
      else $(id).removeAttribute("aria-current");
    }
    $("reset-records").hidden = view === "quiz";
    if (focusHeading) {
      const headings = { home: "home-title", quiz: "quiz-heading", result: "result-heading", notebook: "notebook-heading" };
      $(headings[view]).focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function confirmAction(title, description, confirmLabel, action) {
    pendingConfirmation = action;
    $("dialog-title").textContent = title;
    $("dialog-description").textContent = description;
    $("dialog-confirm").textContent = confirmLabel;
    $("confirm-dialog").showModal();
  }

  function navigate(view) {
    const go = () => {
      session = null;
      renderStats();
      if (view === "notebook") renderNotebook();
      showView(view);
    };
    if (currentView === "quiz" && session && !session.finished) {
      confirmAction("진행 중인 학습을 나갈까요?", "현재 문제 진행은 종료돼요. 이미 답한 단어의 오답 기록은 유지됩니다.", "나가기", go);
    } else go();
  }

  function startSession(mode) {
    const questions = mode === "review" ? shuffle(savedWrongWords()) : shuffle(WORDS).slice(0, 10);
    if (questions.length === 0) {
      renderNotebook();
      showView("notebook");
      $("announcement").textContent = "복습할 오답이 없어요. 10문제 퀴즈를 시작할 수 있어요.";
      return;
    }
    session = { mode, questions, index: 0, correct: 0, wrongIds: [], selectedId: null, finished: false };
    $("quiz-mode").textContent = mode === "review" ? "오답 복습" : "기초 어휘 퀴즈";
    renderQuestion();
    showView("quiz");
  }

  function renderQuestion() {
    const question = session.questions[session.index];
    session.selectedId = null;
    $("question-count").textContent = `${session.index + 1} / ${session.questions.length}`;
    $("question-word").textContent = question.thai;
    $("question-word").dataset.questionId = question.id;
    $("quiz-progress").setAttribute("aria-valuemax", session.questions.length);
    $("quiz-progress").setAttribute("aria-valuenow", session.index);
    $("quiz-progress-fill").style.width = `${session.index / session.questions.length * 100}%`;
    $("next-question").disabled = true;
    $("next-question").textContent = session.index === session.questions.length - 1 ? "결과 보기" : "다음 문제";
    $("answer-feedback").className = "answer-feedback";
    const prompt = document.createElement("span");
    prompt.className = "feedback-prompt";
    prompt.textContent = "보기에서 하나를 골라 주세요.";
    $("answer-feedback").replaceChildren(prompt);
    const distractors = shuffle(WORDS.filter(word => word.id !== question.id)).slice(0, 3);
    const options = shuffle([question, ...distractors]).map((word, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-option";
      button.dataset.optionId = word.id;
      button.dataset.optionValue = word.korean;
      const number = document.createElement("span");
      number.className = "answer-number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = index + 1;
      const label = document.createElement("span");
      label.textContent = word.korean;
      button.append(number, label);
      button.addEventListener("click", () => answerQuestion(word.id));
      return button;
    });
    $("answer-options").replaceChildren(...options);
    $("quiz-heading").focus({ preventScroll: true });
  }

  function answerQuestion(selectedId) {
    if (!session || session.finished || session.selectedId !== null) return;
    const question = session.questions[session.index];
    session.selectedId = selectedId;
    const correct = selectedId === question.id;
    if (correct) {
      session.correct += 1;
      record.wrongIds = record.wrongIds.filter(id => id !== question.id);
    } else {
      session.wrongIds.push(question.id);
      if (!record.wrongIds.includes(question.id)) record.wrongIds.push(question.id);
    }
    for (const button of $("answer-options").children) {
      button.disabled = true;
      if (button.dataset.optionId === question.id) button.classList.add("is-correct");
      else if (button.dataset.optionId === selectedId) button.classList.add("is-wrong");
      else button.classList.add("is-muted");
      if (button.dataset.optionId === question.id) button.setAttribute("aria-label", `${button.dataset.optionValue}, 정답`);
      else if (button.dataset.optionId === selectedId) button.setAttribute("aria-label", `${button.dataset.optionValue}, 선택한 오답`);
    }
    const feedbackTitle = document.createElement("strong");
    feedbackTitle.textContent = correct ? "정답이에요!" : "괜찮아요, 다시 기억해 봐요.";
    const feedbackText = document.createElement("span");
    feedbackText.textContent = `${question.thai}의 뜻은 ‘${question.korean}’입니다.`;
    $("answer-feedback").className = `answer-feedback ${correct ? "is-correct" : "is-wrong"}`;
    $("answer-feedback").replaceChildren(feedbackTitle, feedbackText);
    $("quiz-progress").setAttribute("aria-valuenow", session.index + 1);
    $("quiz-progress-fill").style.width = `${(session.index + 1) / session.questions.length * 100}%`;
    $("next-question").disabled = false;
    persistRecord();
  }

  function nextQuestion() {
    if (!session || session.finished || session.selectedId === null) return;
    if (session.index === session.questions.length - 1) {
      finishSession();
    } else {
      session.index += 1;
      renderQuestion();
    }
  }

  function renderWordList(target, words, emptyText = "") {
    const children = words.map(word => {
      const row = document.createElement("div");
      row.className = "word-row";
      row.dataset.wordId = word.id;
      const thai = document.createElement("span");
      thai.className = "word-row-thai";
      thai.lang = "th";
      thai.textContent = word.thai;
      const korean = document.createElement("span");
      korean.className = "word-row-meaning";
      korean.textContent = word.korean;
      row.append(thai, korean);
      return row;
    });
    if (!words.length && emptyText) {
      const message = document.createElement("p");
      message.className = "list-empty-message";
      message.textContent = emptyText;
      children.push(message);
    }
    target.replaceChildren(...children);
  }

  function finishSession() {
    if (!session || session.finished) return;
    session.finished = true;
    record.completedSessions += 1;
    record.lastScore = { correct: session.correct, total: session.questions.length, mode: session.mode };
    persistRecord();
    $("result-mode").textContent = session.mode === "review" ? "오답 복습 완료" : "기초 어휘 학습 완료";
    $("result-heading").textContent = session.correct === session.questions.length ? "모든 문제를 맞혔어요!" : "오늘도 한 걸음 나아갔어요.";
    $("result-correct").textContent = session.correct;
    $("result-total").textContent = session.questions.length;
    $("result-percent").textContent = `정답률 ${Math.round(session.correct / session.questions.length * 100)}%`;
    $("result-message").textContent = record.wrongIds.length
      ? `오답노트에 ${record.wrongIds.length}개 단어가 있어요. 한 번 더 연습해 볼까요?`
      : "오답노트가 비었어요. 다음 퀴즈에서도 기억하는지 확인해 보세요.";
    $("result-review").hidden = record.wrongIds.length === 0;
    renderWordList($("result-wrong-list"), session.wrongIds.map(id => wordById.get(id)), "이번 학습에서는 틀린 단어가 없어요.");
    showView("result");
  }

  function renderNotebook() {
    const words = savedWrongWords();
    $("notebook-description").textContent = words.length ? `${words.length}개 단어를 다시 연습해요. 맞힌 단어는 목록에서 자동으로 빠져요.` : "배운 단어를 확인하고, 필요한 만큼 다시 연습해요.";
    $("notebook-review").disabled = words.length === 0;
    $("notebook-empty").hidden = words.length > 0;
    renderWordList($("notebook-list"), words);
  }

  function resetRecords() {
    confirmAction("학습 기록을 초기화할까요?", "오답노트와 완료한 학습 횟수, 최근 결과를 모두 지워요. 지운 기록은 되돌릴 수 없어요.", "초기화", () => {
      record = freshRecord();
      session = null;
      if (storageAvailable) storageWarning = "";
      persistRecord();
      showView("home");
      $("announcement").textContent = storageAvailable ? "학습 기록을 초기화했어요." : "현재 화면의 학습 기록을 초기화했어요. 브라우저에 남은 기록은 변경하지 못했어요.";
    });
  }

  $("start-quiz").addEventListener("click", () => startSession("quiz"));
  $("restart-quiz").addEventListener("click", () => startSession("quiz"));
  $("notebook-start").addEventListener("click", () => startSession("quiz"));
  for (const id of ["home-review", "result-review", "notebook-review"]) $(id).addEventListener("click", () => startSession("review"));
  for (const id of ["brand-home", "nav-home", "quit-quiz"]) $(id).addEventListener("click", () => navigate("home"));
  $("nav-notebook").addEventListener("click", () => navigate("notebook"));
  $("next-question").addEventListener("click", nextQuestion);
  $("reset-records").addEventListener("click", resetRecords);
  $("dialog-cancel").addEventListener("click", () => { pendingConfirmation = null; $("confirm-dialog").close(); });
  $("confirm-dialog").addEventListener("cancel", () => { pendingConfirmation = null; });
  $("confirm-form").addEventListener("submit", event => {
    event.preventDefault();
    const action = pendingConfirmation;
    pendingConfirmation = null;
    $("confirm-dialog").close();
    if (action) action();
  });
  renderStorageNotice();
  renderStats();
  showView("home", false);
})();
