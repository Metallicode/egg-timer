// 1. Listen for the Alarm
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "timer-done") {
    
    // Get the title the user set
    chrome.storage.local.get(["timerTitle"], (result) => {
      const title = result.timerTitle || "Timer Done!";
      
      // 2. Show the Notification
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icon.png",
        title: title,
        message: "Your time is up!",
        priority: 2
      });

      // Cleanup
      chrome.storage.local.set({ isRunning: false, targetTime: null });
    });
  }
});
