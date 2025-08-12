// --- Local KUSHO AI-style Acceptance Criteria & Test Suggestion Generator ---
function generateRichAcceptanceCriteria(events) {
  let criteria = [];
  console.log('[RichCriteria] Events received:', JSON.stringify(events, null, 2));
  let hasForm = events.some(ev => ev.type === 'input');
  let hasSubmit = events.some(ev => ev.type === 'click' && /submit|register|save|sign in|log in|create|next|continue|ok/i.test(ev.text || ''));
  let inputFields = events.filter(ev => ev.type === 'input');
  let fieldTypes = inputFields.map(ev => ev.inputType || '').filter(Boolean);
  let requiredFields = inputFields.filter(ev => ev.required);
  let urlNav = events.find(ev => ev.type === 'navigation');

  if (urlNav) {
    criteria.push(`The user can navigate to the page at ${urlNav.url}.`);
  }
  if (hasForm && hasSubmit) {
    criteria.push('The user can submit the form with valid data.');
    if (requiredFields.length) {
      criteria.push('The user cannot submit the form with missing required fields.');
      requiredFields.forEach(ev => {
        criteria.push(`A validation message is shown if the ${ev.selector} field is left blank.`);
      });
    }
    fieldTypes.forEach(type => {
      if (type === 'email') {
        criteria.push('The user cannot submit the form with an invalid email address.');
        criteria.push('A validation message is shown for invalid email input.');
      }
      if (type === 'number' || type === 'range') {
        criteria.push('The user cannot submit the form with non-numeric input in number fields.');
      }
      if (type === 'password') {
        criteria.push('The user is prompted if the password is too short.');
      }
    });
    criteria.push('The form displays a success message after submission.');
    criteria.push('The form is accessible via keyboard navigation.');
    criteria.push('The user can submit the form multiple times in a row.');
    criteria.push('The form handles special characters and long input values.');
  } else if (hasForm) {
    criteria.push('The user can fill out the form fields.');
  }
  // Add click-only flows
  let clickEvents = events.filter(ev => ev.type === 'click');
  if (clickEvents.length && !hasForm) {
    clickEvents.forEach(ev => {
      criteria.push(`The user can click on the element ${ev.selector}.`);
    });
  }
  if (criteria.length === 0 && events && events.length > 0) {
    criteria.push('User actions were recorded, but no rich acceptance criteria could be generated for this flow. Please review the recorded steps.');
  }
  console.log('[RichCriteria] Criteria generated:', JSON.stringify(criteria, null, 2));
  return criteria;
}
// ...existing code...

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'openMainPopup') {
    // Open the extension popup.html in the current tab
    if (sender && sender.tab && sender.tab.id && chrome && chrome.tabs && chrome.runtime && chrome.runtime.getURL) {
      chrome.tabs.update(sender.tab.id, { url: chrome.runtime.getURL('popup.html') });
    }
    return true;
  }
  // Always update activeTabId if sender.tab.id is available (for popup-originated messages, use chrome.storage.local)
  if (message.action === 'generateRichCriteria') {
    // 1. Use message.tabId if present
    if (message.tabId !== undefined && message.tabId !== null) {
      const tabId = message.tabId;
      console.log('[Service Worker] [RichCriteria] Using message.tabId:', tabId);
      const events = recordings[tabId] || [];
      console.log('[Service Worker] [RichCriteria] Using tabId:', tabId, 'Events:', events);
      const criteria = generateRichAcceptanceCriteria(events).join('\n');
      sendResponse(criteria);
      return true;
    }
    // 2. Use sender.tab.id if present
    if (sender && sender.tab && sender.tab.id !== undefined) {
      const tabId = sender.tab.id;
      console.log('[Service Worker] [RichCriteria] Using sender.tab.id:', tabId);
      const events = recordings[tabId] || [];
      console.log('[Service Worker] [RichCriteria] Using tabId:', tabId, 'Events:', events);
      const criteria = generateRichAcceptanceCriteria(events).join('\n');
      sendResponse(criteria);
      return true;
    }
    // 3. Fallback to chrome.storage.local
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['recordingTabId'], (result) => {
        const tabId = result.recordingTabId;
        console.log('[Service Worker] [RichCriteria] Fallback to recordingTabId from storage:', tabId);
        const events = recordings[tabId] || [];
        console.log('[Service Worker] [RichCriteria] Using tabId:', tabId, 'Events:', events);
        const criteria = generateRichAcceptanceCriteria(events).join('\n');
        sendResponse(criteria);
      });
      return true;
    }
    // 4. Last resort: use activeTabId
    const tabId = activeTabId;
    console.log('[Service Worker] [RichCriteria] Using last resort activeTabId:', tabId);
    const events = recordings[tabId] || [];
    console.log('[Service Worker] [RichCriteria] Using tabId:', tabId, 'Events:', events);
    const criteria = generateRichAcceptanceCriteria(events).join('\n');
    sendResponse(criteria);
    return true;
  }
  // ...existing code...
  if (message.action === 'startRecording') {
    // ...existing code...
    return true;
  } else if (message.action === 'stopRecording') {
    // ...existing code...
    return true;
  } else if (message.action === 'getRecordingState') {
    // ...existing code...
    return true;
  } else if (message.action === 'recordingEvent') {
    // ...existing code...
    return true;
  } else if (message.action === 'generateScript') {
    // ...existing code...
    return true;
  } else if (message.action === 'generateCriteria') {
    // ...existing code...
    return true;
  } else if (message.action === 'analyzeScriptWithAI') {
    // ...existing code...
    return true;
  }
});
// --- LLM Integration for Automated Test Documentation ---
async function callOpenAI(prompt) {
  // Get API key from chrome.storage.local
  return new Promise((resolve, reject) => {
    chrome.storage.local.get('openaiApiKey', async (result) => {
      const apiKey = result.openaiApiKey;
      if (!apiKey) {
        reject(new Error('OpenAI API key not set.'));
        return;
      }
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }]
          })
        });
        const data = await response.json();
        if (!data.choices || !Array.isArray(data.choices) || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content) {
          let apiError = data.error && data.error.message ? data.error.message : JSON.stringify(data);
          reject(new Error('OpenAI API error: ' + apiError));
          return;
        }
        resolve(data.choices[0].message.content.trim());
      } catch (err) {
        reject(err);
      }
    });
  });
}

async function analyzeScriptWithAI(script) {
  // 1. Summarize user actions
  const summaryPrompt = `Based on this recorded Playwright script, what do you understand about the user actions performed?\n\n${script}`;
  const summary = await callOpenAI(summaryPrompt);

  // 2. Generate test cases
  const testCasePrompt = `What kind of test cases can be built around these actions?\n\n${summary}`;
  const testCases = await callOpenAI(testCasePrompt);

  // 3. Generate one-line acceptance criteria
  const acceptancePrompt = `Write one-line acceptance criteria for the above tests.\n\n${testCases}`;
  const acceptanceCriteria = await callOpenAI(acceptancePrompt);

  return {
    summary,
    testCases,
    acceptanceCriteria
  };
}
// ...existing code...

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // ...existing code...
  if (message.action === 'startRecording') {
    // ...existing code...
    return true;
  } else if (message.action === 'stopRecording') {
    // ...existing code...
    return true;
  } else if (message.action === 'getRecordingState') {
    // ...existing code...
    return true;
  } else if (message.action === 'recordingEvent') {
    // ...existing code...
    return true;
  } else if (message.action === 'generateScript') {
    // ...existing code...
    return true;
  } else if (message.action === 'generateCriteria') {
    // ...existing code...
    return true;
  } else if (message.action === 'analyzeScriptWithAI') {
    // Use the last active recording for generating script
    const events = recordings[activeTabId] || [];
    const script = generatePlaywrightScript(events);
    analyzeScriptWithAI(script).then((result) => {
      sendResponse(result);
    }).catch((err) => {
      sendResponse({ error: err.message });
    });
    return true;
  }
});
// Service worker for the Playwright recorder extension.
// Manages injection of content scripts, stores recorded events and generates
// Playwright scripts and acceptance criteria.

// Mapping from tabId to array of recorded events
const recordings = {};
let activeTabId = null;

console.log('[Service Worker] Loaded');
console.log('chrome:', typeof chrome, 'chrome.storage:', typeof chrome?.storage, 'chrome.storage.local:', typeof chrome?.storage?.local);

// Generate Playwright script from recorded events
function generatePlaywrightScript(events) {
  if (!events || events.length === 0) return '';
  let script = '';
  script += "const { test, expect } = require('@playwright/test');\n\n";
  script += "test('recorded test', async ({ page }) => {\n";
  events.forEach((ev) => {
    if (ev.type === 'navigation') {
      script += `  await page.goto('${ev.url}');\n`;
    } else if (ev.type === 'click') {
      script += `  await page.click('${ev.selector}');\n`;
    } else if (ev.type === 'input') {
      const sanitized = (ev.value || '').replace(/'/g, "\\'");
      script += `  await page.fill('${ev.selector}', '${sanitized}');\n`;
    }
  });
  script += "});\n";
  return script;
}

// Generate acceptance criteria from recorded events
function generateAcceptanceCriteria(events) {
  if (!events || events.length === 0) return '';
  let output = '';
  let scenarios = [];
  let currentScenario = [];
  let lastNav = null;

  // Split events into scenarios by navigation (or could add form submit logic)
  events.forEach(ev => {
    if (ev.type === 'navigation') {
      if (currentScenario.length > 0) {
        scenarios.push(currentScenario);
        currentScenario = [];
      }
      lastNav = ev;
    }
    currentScenario.push(ev);
  });
  if (currentScenario.length > 0) scenarios.push(currentScenario);

  scenarios.forEach((actions, idx) => {
    // --- Scenario Title ---
    let nav = actions.find(ev => ev.type === 'navigation');
    let formInputs = actions.filter(ev => ev.type === 'input');
    let submitClick = actions.find(ev => ev.type === 'click' && /submit|register|sign in|log in|create|next|continue|save|ok/i.test(ev.text || ''));
    let scenarioTitle = '';
    if (formInputs.length && submitClick) {
      scenarioTitle = `User successfully completes the form and submits (${submitClick.text || submitClick.selector})`;
    } else if (formInputs.length) {
      scenarioTitle = 'User fills out a form';
    } else if (nav) {
      scenarioTitle = `User visits ${nav.url}`;
    } else {
      scenarioTitle = 'User performs a flow';
    }
    output += `Scenario: ${scenarioTitle}\n`;

    // --- Summary ---
    let summary = '';
    if (nav && formInputs.length) {
      summary = `A user navigates to ${nav.url}, enters information into the form fields, and submits the form.`;
    } else if (nav) {
      summary = `A user navigates to ${nav.url} and interacts with the page.`;
    } else {
      summary = 'A user performs a series of actions.';
    }
    output += `Summary: ${summary}\n`;

    // --- Steps ---
    output += 'Steps:\n';
    if (nav) {
      output += `- The user navigates to ${nav.url}.\n`;
    }
    actions.forEach(ev => {
      if (ev.type === 'input') {
        let fieldLabel = ev.selector;
        if (ev.text && ev.text.length < 40) fieldLabel = ev.text;
        output += `- The user enters "${ev.value}" into the ${fieldLabel} field.\n`;
      } else if (ev.type === 'click') {
        const label = ev.text || ev.selector;
        if (/submit|register|sign in|log in|create|next|continue|save|ok/i.test(label)) {
          output += `- The user clicks the "${label}" button to submit the form.\n`;
        } else {
          output += `- The user clicks on "${label}".\n`;
        }
      }
    });
    if (submitClick) {
      output += '- The system processes the submission and responds appropriately.\n';
    }

    // --- Notes & Edge Cases ---
    let notes = [];
    formInputs.forEach(ev => {
      if (ev.required) {
        notes.push(`If the ${ev.selector} field is left blank, a validation message should appear.`);
      }
      if (ev.inputType === 'email') {
        notes.push('If the email is invalid, an error message should be shown.');
      }
      if (ev.inputType === 'number' || ev.inputType === 'range') {
        notes.push(`If non-numeric text is entered in ${ev.selector}, a validation error should be shown.`);
      }
      if (ev.inputType === 'password') {
        notes.push('If the password is too short, the user should be prompted to enter a longer password.');
      }
    });
    if (notes.length) {
      output += 'Notes & Edge Cases:\n';
      notes.forEach(n => output += `- ${n}\n`);
    }
    output += '\n';
  });
  return output;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[Service Worker] Received message:', message, 'from', sender);
  if (message.action === 'startRecording') {
    activeTabId = message.tabId;
    recordings[activeTabId] = [];
    console.log('[Service Worker] Starting recording on tab', activeTabId);
    // Persist recording state
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ recording: true, recordingTabId: activeTabId }, () => {
        // Inject the content script if not already injected
        chrome.scripting.executeScript({
          target: { tabId: activeTabId },
          files: ['contentScript.js'],
        }).then(() => {
          console.log('[Service Worker] Content script injected');
          // Tell the content script to begin recording
          chrome.tabs.sendMessage(activeTabId, { action: 'startRecording' });
          sendResponse('started');
        }).catch((err) => {
          console.error('[Service Worker] Failed to inject content script:', err);
          sendResponse('error');
        });
      });
    } else {
      console.error('[Service Worker] chrome.storage.local is not available!');
      sendResponse('error: chrome.storage.local not available');
    }
    return true; // keep sendResponse alive until asynchronous injection completes
  } else if (message.action === 'stopRecording') {
    if (activeTabId !== null) {
      chrome.tabs.sendMessage(activeTabId, { action: 'stopRecording' });
      console.log('[Service Worker] Stopped recording on tab', activeTabId);
    }
    // Clear recording state
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ recording: false, recordingTabId: null }, () => {
        sendResponse('stopped');
      });
    } else {
      console.error('[Service Worker] chrome.storage.local is not available!');
      sendResponse('error: chrome.storage.local not available');
    }
    return true;
  } else if (message.action === 'getRecordingState') {
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['recording', 'recordingTabId'], (result) => {
        sendResponse({ recording: result.recording, recordingTabId: result.recordingTabId });
      });
      return true;
    } else {
      console.error('[Service Worker] chrome.storage.local is not available!');
      sendResponse({ recording: false, recordingTabId: null, error: 'chrome.storage.local not available' });
      return true;
    }
  } else if (message.action === 'recordingEvent') {
    const tabId = sender.tab && sender.tab.id;
    console.log('[Service Worker] Received recording event for tab', tabId, message.event);
    if (tabId !== undefined) {
      if (!recordings[tabId]) {
        recordings[tabId] = [];
      }
      recordings[tabId].push(message.event);
    }
    sendResponse('received');
    return true;
  } else if (message.action === 'generateScript') {
    // Use the last active recording for generating script
    const events = recordings[activeTabId] || [];
    console.log('[Service Worker] Generating script for tab', activeTabId, events);
    const script = generatePlaywrightScript(events);
    sendResponse(script);
    return true;
  } else if (message.action === 'generateCriteria') {
    const events = recordings[activeTabId] || [];
    console.log('[Service Worker] Generating criteria for tab', activeTabId, events);
    const criteria = generateAcceptanceCriteria(events);
    sendResponse(criteria);
    return true;
  }
});