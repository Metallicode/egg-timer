let interval;

// 1. Initialize: Check if timer is already running
chrome.storage.local.get(["isRunning", "targetTime", "timerTitle"], (res) => {
  if (res.isRunning && res.targetTime) {
    showRunningView(res.targetTime, res.timerTitle);
  } else {
    showSetupView();
  }
});

// 2. Start Button Logic
document.getElementById("startBtn").addEventListener("click", () => {
  const hrs = parseInt(document.getElementById("hrs").value) || 0;
  const mins = parseInt(document.getElementById("mins").value) || 0;
  const title = document.getElementById("title").value || "Timer Done";

  if (hrs === 0 && mins === 0) return;

  // Calculate Target Time
  const totalMinutes = (hrs * 60) + mins;
  const targetTime = Date.now() + (totalMinutes * 60 * 1000);

  // A. Save State
  chrome.storage.local.set({ 
    isRunning: true, 
    targetTime: targetTime, 
    timerTitle: title 
  });

  // B. Create Alarm (The background worker handles the actual alert)
  chrome.alarms.create("timer-done", { when: targetTime });

  showRunningView(targetTime, title);
});

// 3. Reset Button Logic
document.getElementById("resetBtn").addEventListener("click", () => {
  clearInterval(interval);
  chrome.alarms.clear("timer-done");
  chrome.storage.local.set({ isRunning: false, targetTime: null });
  showSetupView();
});

// --- HELPER FUNCTIONS ---

function showSetupView() {
  document.getElementById("setup-view").style.display = "block";
  document.getElementById("running-view").style.display = "none";
  document.getElementById("resetBtn").style.display = "none";
}

function showRunningView(targetTime, title) {
  document.getElementById("setup-view").style.display = "none";
  document.getElementById("running-view").style.display = "block";
  document.getElementById("resetBtn").style.display = "block";
  document.getElementById("timer-title-display").innerText = title;

  // Update immediately, then every second
  updateCountdown(targetTime);
  interval = setInterval(() => updateCountdown(targetTime), 1000);
}

function updateCountdown(targetTime) {
  const now = Date.now();
  const diff = targetTime - now;

  if (diff <= 0) {
    clearInterval(interval);
    document.getElementById("countdown").innerText = "00:00:00";
    // The background script handles the alert, we just reset the UI
    setTimeout(() => {
        showSetupView();
        chrome.storage.local.set({ isRunning: false });
    }, 1000);
    return;
  }

  // Math: Milliseconds -> HH:MM:SS
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diff % (1000 * 60)) / 1000);

  // Formatting (01:05:09)
  document.getElementById("countdown").innerText = 
    `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function pad(num) {
  return num.toString().padStart(2, '0');
}
