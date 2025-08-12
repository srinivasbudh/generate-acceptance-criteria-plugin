// --- Rich Acceptance Criteria (Local) UI Integration ---
// Removed old richCriteriaBtn and richCriteriaOutput handler, richCriteriaOutput is declared below with other UI elements
// Popup script controlling the recorder UI and communication with the background service worker

// Helper to query active tab
async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

// UI elements
const startBtn = document.getElementById('start');
const stopBtn = document.getElementById('stop');
const generateAllBtn = document.getElementById('generateAll');
const copyBtn = document.getElementById('copy');
const scriptArea = document.getElementById('script');
const criteriaArea = document.getElementById('criteria');
const richCriteriaOutput = document.getElementById('richCriteriaOutput');

// On popup load, check recording state and update UI
function updateUIForRecordingState(recording) {
  if (recording) {
    startBtn.disabled = true;
    stopBtn.disabled = false;
    generateAllBtn.disabled = true;
    copyBtn.disabled = true;
  } else {
    startBtn.disabled = false;
    stopBtn.disabled = true;
    generateAllBtn.disabled = false;
  }
}

function checkRecordingState() {
  chrome.runtime.sendMessage({ action: 'getRecordingState' }, (result) => {
    console.log('[Popup] getRecordingState response:', result);
    updateUIForRecordingState(result && result.recording);
  });
}


document.addEventListener('DOMContentLoaded', checkRecordingState);

startBtn.addEventListener('click', async () => {
  const tab = await getActiveTab();
  console.log('[Popup] Start Recording clicked, tab:', tab);
  chrome.runtime.sendMessage({ action: 'startRecording', tabId: tab.id }, (response) => {
    console.log('[Popup] startRecording response:', response);
    // Toggle button states when recording starts
    startBtn.disabled = true;
    stopBtn.disabled = false;
    generateBtn.disabled = true;
    copyBtn.disabled = true;
    generateCriteriaBtn.disabled = true;
    scriptArea.value = '';
    criteriaArea.value = '';
  });
});

stopBtn.addEventListener('click', async () => {
  const tab = await getActiveTab();
  console.log('[Popup] Stop Recording clicked, tab:', tab);
  chrome.runtime.sendMessage({ action: 'stopRecording', tabId: tab.id }, (response) => {
    console.log('[Popup] stopRecording response:', response);
    // Enable generation buttons after recording stops
    startBtn.disabled = false;
    stopBtn.disabled = true;
    generateBtn.disabled = false;
    generateCriteriaBtn.disabled = false;
  });
});

generateAllBtn.addEventListener('click', async () => {
  scriptArea.value = 'Generating...';
  criteriaArea.value = '';
  richCriteriaOutput.textContent = '';
  const tab = await getActiveTab();
  // 1. Generate Script
  chrome.runtime.sendMessage({ action: 'generateScript' }, (script) => {
    scriptArea.value = script || '';
    copyBtn.disabled = !script;
    // 2. Generate Acceptance Criteria
    chrome.runtime.sendMessage({ action: 'generateCriteria' }, (criteria) => {
      criteriaArea.value = criteria || '';
      // 3. Generate Rich Acceptance Criteria
      chrome.runtime.sendMessage({ action: 'generateRichCriteria', tabId: tab.id }, (richCriteria) => {
        richCriteriaOutput.textContent = richCriteria || 'No result.';
      });
    });
  });
});

copyBtn.addEventListener('click', async () => {
  const text = scriptArea.value;
  console.log('[Popup] Copy Script clicked');
  if (text) {
    try {
      await navigator.clipboard.writeText(text);
      alert('Script copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy', err);
    }
  }
});

// Removed individual generateCriteriaBtn and richCriteriaBtn handlers