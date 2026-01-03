/* =====================================
   GÜNLÜK ÇALIŞMA TAKİBİ
   SADE & SAĞLAM JS
   + UI STATE KORUMA
   + CUSTOM DROPDOWN
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ===== DOM (CUSTOM SELECT) ===== */
  const yearBox = document.getElementById("year-select");
  const monthBox = document.getElementById("month-select");
  const dayBox = document.getElementById("day-select");

  const yearSelected = document.getElementById("year-selected");
  const monthSelected = document.getElementById("month-selected");
  const daySelected = document.getElementById("day-selected");

  const yearOptions = document.getElementById("year-options");
  const monthOptions = document.getElementById("month-options");
  const dayOptions = document.getElementById("day-options");

  /* ===== DİĞER DOM ===== */
  const keystrokesInput = document.getElementById("keystrokes-input");
  const correctInput = document.getElementById("correct-input");
  const wrongInput = document.getElementById("wrong-input");
  const totalInput = document.getElementById("total-input");

  const addAttemptBtn = document.getElementById("add-attempt-btn");
  const attemptList = document.getElementById("attempt-list");
  const noAttemptMsg = document.getElementById("no-attempt-message");

  const minutesInput = document.getElementById("minutes-input");
  const saveDayBtn = document.getElementById("save-day-btn");
  const saveStatusMsg = document.getElementById("save-status-message");

  /* ===== STATE ===== */
  let selectedYear = "";
  let selectedMonth = "";
  let selectedDay = "";
  let selectedDateKey = null;
  let attempts = [];

  const STORAGE_KEY = "daily-study-v1";
  const STATE_KEY = "daily-study-ui-state";

  /* ===== STORAGE ===== */
  function loadData() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  /* ===== UI STATE ===== */
  function saveUIState() {
    localStorage.setItem(STATE_KEY, JSON.stringify({
      year: selectedYear,
      month: selectedMonth,
      day: selectedDay,
      attempts,
      minutes: minutesInput.value
    }));
  }

  function loadUIState() {
    return JSON.parse(localStorage.getItem(STATE_KEY));
  }

  /* ===============================
     CUSTOM SELECT HELPERS
     =============================== */

  function closeAllSelects() {
    document.querySelectorAll(".custom-select").forEach(el => {
      el.classList.remove("open");
    });
  }

  function toggleSelect(box) {
    const isOpen = box.classList.contains("open");
    closeAllSelects();
    if (!box.classList.contains("disabled") && !isOpen) {
      box.classList.add("open");
    }
  }

  document.addEventListener("click", closeAllSelects);

  /* ===============================
     YEAR INIT
     =============================== */

  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= currentYear - 5; y--) {
    const div = document.createElement("div");
    div.className = "option";
    div.textContent = y;
    div.addEventListener("click", () => {
      selectedYear = String(y);
      yearSelected.textContent = y;
      yearBox.classList.remove("open");

      selectedMonth = "";
      selectedDay = "";
      monthSelected.textContent = "Ay seç";
      daySelected.textContent = "Gün seç";

      monthBox.classList.remove("disabled");
      dayBox.classList.add("disabled");

      monthOptions.innerHTML = "";
      dayOptions.innerHTML = "";

      for (let m = 1; m <= 12; m++) {
        const opt = document.createElement("div");
        opt.className = "option";
        opt.textContent = new Date(2000, m - 1).toLocaleDateString("tr-TR", { month: "long" });
        opt.dataset.value = String(m).padStart(2, "0");
        monthOptions.appendChild(opt);

        opt.addEventListener("click", () => {
          selectedMonth = opt.dataset.value;
          monthSelected.textContent = opt.textContent;
          monthBox.classList.remove("open");

          selectedDay = "";
          daySelected.textContent = "Gün seç";
          dayBox.classList.remove("disabled");
          dayOptions.innerHTML = "";

          const daysInMonth = new Date(selectedYear, Number(selectedMonth), 0).getDate();
          for (let d = 1; d <= daysInMonth; d++) {
            const dOpt = document.createElement("div");
            dOpt.className = "option";
            dOpt.textContent = d;
            dOpt.dataset.value = String(d).padStart(2, "0");
            dayOptions.appendChild(dOpt);

            dOpt.addEventListener("click", () => {
              selectedDay = dOpt.dataset.value;
              daySelected.textContent = d;
              dayBox.classList.remove("open");

              selectedDateKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;

              const data = loadData();
              const dayData = data[selectedDateKey];

              attempts = dayData ? dayData.attempts : [];
              minutesInput.value = dayData ? dayData.minutes : "";

              saveDayBtn.textContent = dayData ? "Günü Güncelle" : "Günü Kaydet";
              saveStatusMsg.textContent = dayData
                ? "Bu gün için kayıt yüklendi."
                : "Bu gün için yeni kayıt oluşturuyorsun.";

              renderAttempts();
              saveUIState();
            });
          }

          saveUIState();
        });
      }

      saveUIState();
    });
    yearOptions.appendChild(div);
  }

  /* ===== OPEN HANDLERS ===== */
  yearSelected.addEventListener("click", e => {
    e.stopPropagation();
    toggleSelect(yearBox);
  });

  monthSelected.addEventListener("click", e => {
    e.stopPropagation();
    toggleSelect(monthBox);
  });

  daySelected.addEventListener("click", e => {
    e.stopPropagation();
    toggleSelect(dayBox);
  });

  /* ===============================
     RENDER ATTEMPTS (AYNI)
     =============================== */

  function renderAttempts() {
    attemptList.innerHTML = "";

    if (attempts.length === 0) {
      noAttemptMsg.style.display = "block";
      return;
    }

    noAttemptMsg.style.display = "none";

    attempts.forEach((attempt, index) => {
      const li = document.createElement("li");
      li.style.display = "flex";
      li.style.justifyContent = "space-between";
      li.style.alignItems = "center";

      const textSpan = document.createElement("span");
      textSpan.textContent =
        `⌨️ ${attempt.keystrokes} | ✅ ${attempt.correct} | ❌ ${attempt.wrong} | 📄 ${attempt.total}`;

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Sil";
      deleteBtn.className = "delete-btn";

      deleteBtn.addEventListener("click", () => {
        attempts.splice(index, 1);
        saveStatusMsg.textContent = "🗑️ Deneme silindi.";
        renderAttempts();
        saveUIState();
      });

      li.appendChild(textSpan);
      li.appendChild(deleteBtn);
      attemptList.appendChild(li);
    });
  }

  /* ===============================
     ADD ATTEMPT / SAVE DAY (AYNI)
     =============================== */

  addAttemptBtn.addEventListener("click", () => {
    if (!selectedDateKey) {
      saveStatusMsg.textContent = "⚠️ Önce yıl / ay / gün seç.";
      return;
    }

    if (!keystrokesInput.value || !correctInput.value || !wrongInput.value || !totalInput.value) {
      saveStatusMsg.textContent = "⚠️ Tüm deneme alanlarını doldur.";
      return;
    }

    attempts.push({
      keystrokes: Number(keystrokesInput.value),
      correct: Number(correctInput.value),
      wrong: Number(wrongInput.value),
      total: Number(totalInput.value)
    });

    keystrokesInput.value = "";
    correctInput.value = "";
    wrongInput.value = "";
    totalInput.value = "";

    saveStatusMsg.textContent = "✅ Deneme eklendi.";
    renderAttempts();
    saveUIState();
  });

  saveDayBtn.addEventListener("click", () => {
    if (!selectedDateKey) {
      saveStatusMsg.textContent = "⚠️ Önce bir gün seç.";
      return;
    }

    if (attempts.length === 0) {
      saveStatusMsg.textContent = "⚠️ En az bir deneme eklemelisin.";
      return;
    }

    const data = loadData();
    data[selectedDateKey] = {
      minutes: Number(minutesInput.value || 0),
      attempts
    };

    saveData(data);
    saveUIState();

    saveDayBtn.textContent = "Günü Güncelle";
    saveStatusMsg.textContent = "💾 Gün başarıyla kaydedildi.";
  });

  /* ===============================
   UI STATE RESTORE (CUSTOM SELECT)
   =============================== */

const savedState = loadUIState();

if (savedState && savedState.year) {
  // ---- YEAR ----
  selectedYear = savedState.year;
  yearSelected.textContent = selectedYear;
  monthBox.classList.remove("disabled");

  // Ayları yeniden oluştur
  monthOptions.innerHTML = "";
  for (let m = 1; m <= 12; m++) {
    const opt = document.createElement("div");
    opt.className = "option";
    opt.textContent = new Date(2000, m - 1).toLocaleDateString("tr-TR", { month: "long" });
    opt.dataset.value = String(m).padStart(2, "0");
    monthOptions.appendChild(opt);

    opt.addEventListener("click", () => {
      selectedMonth = opt.dataset.value;
      monthSelected.textContent = opt.textContent;
      monthBox.classList.remove("open");

      selectedDay = "";
      daySelected.textContent = "Gün seç";
      dayBox.classList.remove("disabled");
      dayOptions.innerHTML = "";

      const daysInMonth = new Date(selectedYear, Number(selectedMonth), 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const dOpt = document.createElement("div");
        dOpt.className = "option";
        dOpt.textContent = d;
        dOpt.dataset.value = String(d).padStart(2, "0");
        dayOptions.appendChild(dOpt);

        dOpt.addEventListener("click", () => {
          selectedDay = dOpt.dataset.value;
          daySelected.textContent = d;
          dayBox.classList.remove("open");

          selectedDateKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;

          const data = loadData();
          const dayData = data[selectedDateKey];

          attempts = dayData ? dayData.attempts : [];
          minutesInput.value = dayData ? dayData.minutes : "";

          saveDayBtn.textContent = dayData ? "Günü Güncelle" : "Günü Kaydet";
          saveStatusMsg.textContent = dayData
            ? "Bu gün için kayıt yüklendi."
            : "Bu gün için yeni kayıt oluşturuyorsun.";

          renderAttempts();
          saveUIState();
        });
      }

      saveUIState();
    });
  }

  // ---- MONTH ----
  if (savedState.month) {
    selectedMonth = savedState.month;

    const monthOpt = [...monthOptions.children]
      .find(o => o.dataset.value === selectedMonth);

    if (monthOpt) {
      monthSelected.textContent = monthOpt.textContent;
      dayBox.classList.remove("disabled");

      // Günleri yeniden oluştur
      dayOptions.innerHTML = "";
      const daysInMonth = new Date(selectedYear, Number(selectedMonth), 0).getDate();

      for (let d = 1; d <= daysInMonth; d++) {
        const dOpt = document.createElement("div");
        dOpt.className = "option";
        dOpt.textContent = d;
        dOpt.dataset.value = String(d).padStart(2, "0");
        dayOptions.appendChild(dOpt);

        dOpt.addEventListener("click", () => {
          selectedDay = dOpt.dataset.value;
          daySelected.textContent = d;
          dayBox.classList.remove("open");

          selectedDateKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;

          const data = loadData();
          const dayData = data[selectedDateKey];

          attempts = dayData ? dayData.attempts : [];
          minutesInput.value = dayData ? dayData.minutes : "";

          saveDayBtn.textContent = dayData ? "Günü Güncelle" : "Günü Kaydet";
          saveStatusMsg.textContent = dayData
            ? "Bu gün için kayıt yüklendi."
            : "Bu gün için yeni kayıt oluşturuyorsun.";

          renderAttempts();
          saveUIState();
        });
      }
    }
  }

  // ---- DAY ----
  if (savedState.day) {
    selectedDay = savedState.day;
    daySelected.textContent = Number(selectedDay);

    selectedDateKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;

    attempts = savedState.attempts || [];
    minutesInput.value = savedState.minutes || "";
    renderAttempts();
  }
}

});
