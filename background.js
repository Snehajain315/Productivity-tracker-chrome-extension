// let currentDomain = null;
// let startTime = null;

// //Extracts the domain from full URL
// function getDomain(url) {
//   try {
//     return new URL(url).hostname.replace("www", "");
//   } catch {
//     return null;
//   }
// }
// console.log("⏱ Time Tracker background loaded");

// //switching tracks from one site to another
// function switchToDomain(newDomain) {
//   const now = Date.now();

//   if (currentDomain && startTime) {
//     const seconds = Math.floor((now - startTime) / 1000);

//     //save time to chrome storage
//     chrome.storage.local.get(["timeData"], (result) => {
//       const timeData = result.timeData || {};
//       timeData[currentDomain] = (timeData[currentDomain] || 0) + seconds;
//       chrome.storage.local.set({ timeData });
//     });
//   }

//   //start tracking new site
//   currentDomain = newDomain;
//   startTime = now;

//   //when user switches to other site
//   chrome.tabs.onActivated.addListener(async (activeInfo) => {
//     const tab = chrome.tabs.get(activeInfo.tabId);
//     switchToDomain(getDomain(tab.url));
//   });

//   //when tab url changes
//   chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//     if (tab.active && changeInfo.url) {
//       switchToDomain(getDomain(changeInfo.url));
//     }
//   });

//   //when user goes idle
//   chrome.idle.onStateChanged.addListener((state) => {
//     if (state !== "active" && currentDomain) {
//       const now = Date.now();
//       const seconds = Math.floor((now - startTime) / 1000);
//       chrome.storage.local.get(["timeData"], (result) => {
//         const timeData = result.timeData || {};
//         timeData[currentDomain] = (timeData[currentDomain] || 0) + seconds;
//         chrome.storage.local.set({ timeData });
//       });
//       currentDomain = null;
//       startTime = null;
//     }
//   });
// }
console.log("⏱ Time Tracker background loaded");

let currentDomain = null;
let startTime = null;

// Extract domain name from a URL
function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

// Save time data to Chrome storage
function saveTime(domain, seconds) {
  if (!domain || seconds <= 0) return;

  chrome.storage.local.get(["timeData"], (result) => {
    const timeData = result.timeData || {};
    timeData[domain] = (timeData[domain] || 0) + seconds;
    chrome.storage.local.set({ timeData }, () => {
      console.log(`✅ Saved ${seconds}s for ${domain}`);
    });
  });
}

// Switch domain tracking
function switchToDomain(newDomain) {
  const now = Date.now();

  if (currentDomain && startTime) {
    const seconds = Math.floor((now - startTime) / 1000);
    saveTime(currentDomain, seconds);
  }

  currentDomain = newDomain;
  startTime = now;

  console.log("🔁 Switched to:", newDomain);
}

// Handle tab activation
chrome.tabs.onActivated.addListener((activeInfo) => {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (tab && tab.url) {
      const domain = getDomain(tab.url);
      switchToDomain(domain);
    }
  });
});

// Handle tab URL changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.url) {
    const domain = getDomain(changeInfo.url);
    switchToDomain(domain);
  }
});

// Handle user idle state
chrome.idle.onStateChanged.addListener((state) => {
  if (state !== "active" && currentDomain) {
    const now = Date.now();
    const seconds = Math.floor((now - startTime) / 1000);
    saveTime(currentDomain, seconds);
    console.log(`💤 User went idle, saved ${seconds}s for ${currentDomain}`);
    currentDomain = null;
    startTime = null;
  }
});
