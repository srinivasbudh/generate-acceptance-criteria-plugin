// Content script injected into the page to record user interactions and send them back to the service worker

if (!window.__playwrightRecorderInjected) {
  window.__playwrightRecorderInjected = true;
  let recording = false;
  console.log('[Content Script] Loaded');

  // --- Floating Widget UI ---
  function createRecorderWidget() {
    if (document.getElementById('__playwrightRecorderWidget')) return;
    const widget = document.createElement('div');
    widget.id = '__playwrightRecorderWidget';
    widget.style.position = 'fixed';
  widget.style.top = '24px';
  widget.style.right = '24px';
    widget.style.zIndex = '999999';
    widget.style.background = 'white';
    widget.style.border = '1px solid #888';
    widget.style.borderRadius = '8px';
    widget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
    widget.style.padding = '12px 16px';
    widget.style.fontFamily = 'Arial, sans-serif';
    widget.style.fontSize = '14px';
    widget.style.display = 'flex';
    widget.style.flexDirection = 'column';
    widget.style.alignItems = 'center';
    widget.style.gap = '8px';

    const status = document.createElement('div');
    status.id = '__playwrightRecorderStatus';
    status.textContent = 'Recorder: stopped';
    status.style.marginBottom = '4px';

    const startBtn = document.createElement('button');
    startBtn.textContent = 'Start Recording';
    startBtn.style.margin = '2px';
    startBtn.style.padding = '4px 10px';
    startBtn.style.borderRadius = '4px';
    startBtn.style.border = '1px solid #4CAF50';
    startBtn.style.background = '#4CAF50';
    startBtn.style.color = 'white';
    startBtn.style.cursor = 'pointer';

    const stopBtn = document.createElement('button');
    stopBtn.textContent = 'Stop Recording';
    stopBtn.style.margin = '2px';
    stopBtn.style.padding = '4px 10px';
    stopBtn.style.borderRadius = '4px';
    stopBtn.style.border = '1px solid #f44336';
    stopBtn.style.background = '#f44336';
    stopBtn.style.color = 'white';
    stopBtn.style.cursor = 'pointer';
    stopBtn.style.display = 'none';

    startBtn.onclick = () => {
      chrome.runtime.sendMessage({ action: 'startRecording', tabId: null }, (response) => {
        status.textContent = 'Recorder: recording...';
        startBtn.style.display = 'none';
        stopBtn.style.display = '';
        recording = true;
      });
    };
    stopBtn.onclick = () => {
      chrome.runtime.sendMessage({ action: 'stopRecording', tabId: null }, (response) => {
        // Transform widget into results UI
        recording = false;
        widget.innerHTML = '';
        const resultsTitle = document.createElement('div');
        resultsTitle.textContent = 'Test Results';
        resultsTitle.style.fontWeight = 'bold';
        resultsTitle.style.fontSize = '16px';
        resultsTitle.style.marginBottom = '8px';

        const generateAllBtn = document.createElement('button');
        generateAllBtn.textContent = 'Generate All';
        generateAllBtn.style.margin = '8px 0';
        generateAllBtn.style.padding = '6px 16px';
        generateAllBtn.style.borderRadius = '4px';
        generateAllBtn.style.border = '1px solid #1976d2';
        generateAllBtn.style.background = '#1976d2';
        generateAllBtn.style.color = 'white';
        generateAllBtn.style.fontWeight = 'bold';
        generateAllBtn.style.cursor = 'pointer';

        const scriptBox = document.createElement('pre');
        scriptBox.style.background = '#f6f8fa';
        scriptBox.style.padding = '8px';
        scriptBox.style.borderRadius = '4px';
        scriptBox.style.margin = '8px 0';
        scriptBox.style.maxHeight = '120px';
        scriptBox.style.overflow = 'auto';
        scriptBox.style.fontSize = '12px';
        scriptBox.style.whiteSpace = 'pre-wrap';
        scriptBox.textContent = '';

        const criteriaBox = document.createElement('pre');
        criteriaBox.style.background = '#f6f8fa';
        criteriaBox.style.padding = '8px';
        criteriaBox.style.borderRadius = '4px';
        criteriaBox.style.margin = '8px 0';
        criteriaBox.style.maxHeight = '100px';
        criteriaBox.style.overflow = 'auto';
        criteriaBox.style.fontSize = '12px';
        criteriaBox.style.whiteSpace = 'pre-wrap';
        criteriaBox.textContent = '';

        const richCriteriaBox = document.createElement('pre');
        richCriteriaBox.style.background = '#f6f8fa';
        richCriteriaBox.style.padding = '8px';
        richCriteriaBox.style.borderRadius = '4px';
        richCriteriaBox.style.margin = '8px 0';
        richCriteriaBox.style.maxHeight = '100px';
        richCriteriaBox.style.overflow = 'auto';
        richCriteriaBox.style.fontSize = '12px';
        richCriteriaBox.style.whiteSpace = 'pre-wrap';
        richCriteriaBox.textContent = '';

        const label1 = document.createElement('div');
        label1.textContent = 'Playwright Script:';
        label1.style.fontWeight = 'bold';
        label1.style.marginTop = '8px';
        const label2 = document.createElement('div');
        label2.textContent = 'Acceptance Criteria:';
        label2.style.fontWeight = 'bold';
        label2.style.marginTop = '8px';
        const label3 = document.createElement('div');
        label3.textContent = 'Rich Acceptance Criteria:';
        label3.style.fontWeight = 'bold';
        label3.style.marginTop = '8px';

        generateAllBtn.onclick = async function() {
          scriptBox.textContent = 'Generating...';
          criteriaBox.textContent = '';
          richCriteriaBox.textContent = '';
          // Get current tab id
          chrome.runtime.sendMessage({ action: 'getRecordingState' }, (result) => {
            const tabId = result && result.recordingTabId;
            // 1. Generate Script
            chrome.runtime.sendMessage({ action: 'generateScript' }, (script) => {
              scriptBox.textContent = script || 'No script.';
              // 2. Generate Acceptance Criteria
              chrome.runtime.sendMessage({ action: 'generateCriteria' }, (criteria) => {
                criteriaBox.textContent = criteria || 'No criteria.';
                // 3. Generate Rich Acceptance Criteria
                chrome.runtime.sendMessage({ action: 'generateRichCriteria', tabId: tabId }, (richCriteria) => {
                  richCriteriaBox.textContent = richCriteria || 'No rich criteria.';
                });
              });
            });
          });
        };

        widget.appendChild(resultsTitle);
        widget.appendChild(generateAllBtn);
        widget.appendChild(label1);
        widget.appendChild(scriptBox);
        widget.appendChild(label2);
        widget.appendChild(criteriaBox);
        widget.appendChild(label3);
        widget.appendChild(richCriteriaBox);
      });
    };

  widget.appendChild(status);
  widget.appendChild(startBtn);
  widget.appendChild(stopBtn);

    // Drag handle
    widget.onmousedown = function (e) {
      if (e.target !== widget) return;
      e.preventDefault();
      let shiftX = e.clientX - widget.getBoundingClientRect().left;
      let shiftY = e.clientY - widget.getBoundingClientRect().top;
      function moveAt(pageX, pageY) {
        widget.style.left = pageX - shiftX + 'px';
        widget.style.top = pageY - shiftY + 'px';
        widget.style.right = '';
        widget.style.bottom = '';
        widget.style.position = 'fixed';
      }
      function onMouseMove(e) {
        moveAt(e.clientX, e.clientY);
      }
      document.addEventListener('mousemove', onMouseMove);
      document.onmouseup = function () {
        document.removeEventListener('mousemove', onMouseMove);
        document.onmouseup = null;
      };
    };
    widget.ondragstart = function () { return false; };

    document.body.appendChild(widget);

    // Set initial button visibility based on current recording state
    chrome.runtime.sendMessage({ action: 'getRecordingState' }, (response) => {
      if (response && response.recording) {
        startBtn.style.display = 'none';
        stopBtn.style.display = '';
        status.textContent = 'Recorder: recording...';
      } else {
        startBtn.style.display = '';
        stopBtn.style.display = 'none';
        status.textContent = 'Recorder: stopped';
      }
    });
  }

  createRecorderWidget();
  console.log('[Content Script] Loaded');
  // Build a unique selector for an element. This is a simplified
  // implementation and may not uniquely identify deeply nested elements, but
  // suffices for simple test cases.
  function getSelector(element) {
    if (element.id) {
      return `#${element.id}`;
    }
    let path = element.tagName.toLowerCase();
    let parent = element.parentElement;
    while (parent) {
      const siblings = Array.from(parent.children).filter((child) => child.tagName === element.tagName);
      const index = siblings.indexOf(element);
      const segment = siblings.length > 1 ? `${element.tagName.toLowerCase()}:nth-of-type(${index + 1})` : element.tagName.toLowerCase();
      path = `${segment} > ${path}`;
      element = parent;
      parent = element.parentElement;
    }
    return path;
  }

  // Record initial navigation when recording starts
  function recordInitialNavigation() {
    const url = window.location.href;
    console.log('[Content Script] Recording initial navigation:', url);
    chrome.runtime.sendMessage({ action: 'recordingEvent', event: { type: 'navigation', url: url } });
  }

  function handleClick(event) {
    if (!recording) return;
    const target = event.target;
    // Ignore clicks on <html>, <body>, or elements with no bounding box (not visible)
    if (!target || target === document.body || target === document.documentElement) return;
    // Ignore clicks inside the recorder widget
    if (target.closest && target.closest('#__playwrightRecorderWidget')) return;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    // Only record clicks on interactive or meaningful elements
    const tag = target.tagName.toLowerCase();
    const interactiveTags = ['a', 'button', 'input', 'select', 'textarea', 'label', 'summary', 'details'];
    const isInteractive = interactiveTags.includes(tag) || target.onclick || target.tabIndex >= 0 || target.getAttribute('role');
    if (!isInteractive) return;

    // Collect all ancestor IDs
    let ancestorIds = [];
    let el = target;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.id) ancestorIds.push(el.id);
      el = el.parentElement;
    }

    const selector = getSelector(target);
    const text = (target.innerText || target.value || '').trim();
    const clickEvent = {
      type: 'click',
      selector: selector,
      text: text,
      ancestorIds: ancestorIds
    };
    console.log('[Content Script] Click event:', clickEvent);
    chrome.runtime.sendMessage({ action: 'recordingEvent', event: clickEvent });
    // Here you can later add logic to suggest functional test cases based on ancestorIds and action
  }

  // Debounce input events to only record the final value after typing
  const inputDebounceMap = new Map();
  function handleInput(event) {
    if (!recording) return;
    const target = event.target;
    // Ignore inputs inside the recorder widget
    if (target.closest && target.closest('#__playwrightRecorderWidget')) return;
    const selector = getSelector(target);
    const value = target.value;
    const inputType = target.type || target.tagName.toLowerCase();
    const required = target.required || false;
    if (inputDebounceMap.has(target)) {
      clearTimeout(inputDebounceMap.get(target));
    }
    const timeout = setTimeout(() => {
      const inputEvent = { type: 'input', selector: selector, value: value, inputType: inputType, required: required };
      console.log('[Content Script] Input event:', inputEvent);
      chrome.runtime.sendMessage({ action: 'recordingEvent', event: inputEvent });
      inputDebounceMap.delete(target);
    }, 400); // 400ms debounce
    inputDebounceMap.set(target, timeout);
  }

  // Listen for messages from the extension to start/stop recording
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('[Content Script] Received message:', message);
    if (message.action === 'startRecording') {
      recording = true;
      console.log('[Content Script] Started recording');
      recordInitialNavigation();
    } else if (message.action === 'stopRecording') {
      recording = false;
      console.log('[Content Script] Stopped recording');
    }
  });
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('[Content Script] Received message:', message);
      if (message.action === 'startRecording') {
        recording = true;
        status.textContent = 'Recorder: recording...';
        startBtn.style.display = 'none';
        stopBtn.style.display = '';
        console.log('[Content Script] Started recording');
        recordInitialNavigation();
      } else if (message.action === 'stopRecording') {
        recording = false;
        // Remove widget
        const widgetEl = document.getElementById('__playwrightRecorderWidget');
        if (widgetEl) widgetEl.remove();
        // Open extension popup
        chrome.runtime.sendMessage({ action: 'openMainPopup' });
        console.log('[Content Script] Stopped recording');
      }
    });
  createRecorderWidget();
  // If the background script says we're already recording, update the UI accordingly
  chrome.runtime.sendMessage({ action: 'getRecordingState' }, (response) => {
  // No longer needed: handled in createRecorderWidget for button visibility
  });

  // Attach event listeners (use capture phase to ensure we record events before page handlers)
  window.addEventListener('click', handleClick, true);
  window.addEventListener('input', handleInput, true);
}