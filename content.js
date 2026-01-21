function selectShowAll() {
  return new Promise((resolve) => {
    const selects = document.querySelectorAll("select");
    for (const select of selects) {
      for (const option of select.options) {
        if (option.text.includes("แสดงทั้งหมด") && select.value !== option.value) {
          select.value = option.value;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          return setTimeout(resolve, 1500);
        }
      }
    }
    resolve();
  });
}

function createSelect(id, options, selectedValue, onChange) {
  const select = document.createElement("select");
  select.id = id;
  select.style.cssText = "flex:1; padding:6px; border:1px solid #ddd; border-radius:4px; font-size:12px;";
  options.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt.value;
    option.textContent = opt.label;
    if (opt.value === selectedValue) option.selected = true;
    select.appendChild(option);
  });
  if (onChange) select.addEventListener("change", onChange);
  return select;
}

function updateEndOptions(startSelect, endSelect, allOptions) {
  const startVal = parseInt(startSelect.value);
  const currentEndVal = endSelect.value;
  while (endSelect.firstChild) endSelect.removeChild(endSelect.firstChild);
  allOptions.filter(opt => parseInt(opt.value) > startVal).forEach(opt => {
    const option = document.createElement("option");
    option.value = opt.value;
    option.textContent = opt.label;
    if (opt.value === currentEndVal) option.selected = true;
    endSelect.appendChild(option);
  });
  if (!endSelect.value && endSelect.options.length) endSelect.selectedIndex = 0;
}

function createTimeRow(label, startId, endId, startOptions, endOptions, startVal, endVal, onSave) {
  const container = document.createElement("div");
  container.style.cssText = "margin-bottom:12px;";

  const labelEl = document.createElement("div");
  labelEl.textContent = label;
  labelEl.style.cssText = "font-size:12px; font-weight:600; margin-bottom:6px; color:#333;";
  container.appendChild(labelEl);

  const row = document.createElement("div");
  row.style.cssText = "display:flex; gap:8px; align-items:center;";

  const startSelect = createSelect(startId, startOptions, startVal);
  const endSelect = createSelect(endId, [], endVal);

  const update = () => {
    updateEndOptions(startSelect, endSelect, endOptions);
    onSave();
  };

  startSelect.addEventListener("change", update);
  endSelect.addEventListener("change", onSave);

  updateEndOptions(startSelect, endSelect, endOptions);

  row.appendChild(startSelect);
  const toLabel = document.createElement("span");
  toLabel.textContent = "to";
  toLabel.style.cssText = "font-size:12px;";
  row.appendChild(toLabel);
  row.appendChild(endSelect);
  container.appendChild(row);

  return container;
}

function createDaysSelector(settings, onSave) {
  const container = document.createElement("div");
  container.style.cssText = "margin-bottom:12px;";

  const label = document.createElement("div");
  label.textContent = "Days to fill:";
  label.style.cssText = "font-size:12px; font-weight:600; margin-bottom:8px; color:#333;";
  container.appendChild(label);

  const row = document.createElement("div");
  row.style.cssText = "display:flex; gap:4px; flex-wrap:wrap;";

  CONFIG.dayKeys.forEach((key, i) => {
    const btn = document.createElement("label");
    const isActive = settings.days?.[key] ?? CONFIG.defaults.days[key];
    btn.style.cssText = `display:flex; align-items:center; justify-content:center; width:36px; height:28px; border:1px solid #ddd; border-radius:4px; font-size:11px; cursor:pointer; background:${isActive ? "#e74c3c" : "#f5f5f5"}; color:${isActive ? "white" : "#333"};`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `day-${key}`;
    checkbox.checked = isActive;
    checkbox.style.display = "none";
    checkbox.addEventListener("change", () => {
      btn.style.background = checkbox.checked ? "#e74c3c" : "#f5f5f5";
      btn.style.color = checkbox.checked ? "white" : "#333";
      onSave();
    });

    btn.appendChild(checkbox);
    btn.appendChild(document.createTextNode(CONFIG.dayLabels[i]));
    row.appendChild(btn);
  });

  container.appendChild(row);
  return container;
}

function createFloatingPanel() {
  if (document.getElementById("kmutt-autofill-panel")) return;
  if (!document.querySelector("[id$='workTimeDetailDt:tb']")) return;

  chrome.storage.local.get(["workTimeSettings"], (result) => {
    const settings = { ...CONFIG.defaults, ...result.workTimeSettings };

    const panel = document.createElement("div");
    panel.id = "kmutt-autofill-panel";
    panel.style.cssText = "position:fixed; bottom:20px; right:20px; z-index:99999; background:white; border-radius:12px; box-shadow:0 4px 20px rgba(0,0,0,0.25); font-family:'Segoe UI',Tahoma,sans-serif; width:280px; overflow:hidden;";

    const header = document.createElement("div");
    header.style.cssText = "background:#e74c3c; color:white; padding:12px 16px; font-weight:bold; font-size:14px; cursor:move; position:relative;";
    header.textContent = "Work Time Auto Fill";

    const toggleBtn = document.createElement("span");
    toggleBtn.textContent = "−";
    toggleBtn.style.cssText = "position:absolute; top:8px; right:12px; cursor:pointer; font-size:18px;";
    toggleBtn.onclick = () => {
      const isHidden = content.style.display === "none";
      content.style.display = isHidden ? "block" : "none";
      toggleBtn.textContent = isHidden ? "−" : "+";
    };
    header.appendChild(toggleBtn);
    panel.appendChild(header);

    const content = document.createElement("div");
    content.id = "kmutt-panel-content";
    content.style.cssText = "padding:16px;";

    const saveSettings = () => {
      const data = {
        morningStart: document.getElementById("kmutt-morning-start")?.value || CONFIG.defaults.morningStart,
        morningEnd: document.getElementById("kmutt-morning-end")?.value || CONFIG.defaults.morningEnd,
        afternoonStart: document.getElementById("kmutt-afternoon-start")?.value || CONFIG.defaults.afternoonStart,
        afternoonEnd: document.getElementById("kmutt-afternoon-end")?.value || CONFIG.defaults.afternoonEnd,
        dutyType: document.getElementById("kmutt-duty-type")?.value || CONFIG.defaults.dutyType,
        days: {}
      };
      CONFIG.dayKeys.forEach(key => {
        data.days[key] = document.getElementById(`day-${key}`)?.checked ?? CONFIG.defaults.days[key];
      });
      chrome.storage.local.set({ workTimeSettings: data });
    };

    content.appendChild(createDaysSelector(settings, saveSettings));
    content.appendChild(createTimeRow("Morning:", "kmutt-morning-start", "kmutt-morning-end", CONFIG.timeOptions.morningStart, CONFIG.timeOptions.morningEnd, settings.morningStart, settings.morningEnd, saveSettings));
    content.appendChild(createTimeRow("Afternoon:", "kmutt-afternoon-start", "kmutt-afternoon-end", CONFIG.timeOptions.afternoonStart, CONFIG.timeOptions.afternoonEnd, settings.afternoonStart, settings.afternoonEnd, saveSettings));

    const dutyLabel = document.createElement("div");
    dutyLabel.textContent = "Duty Type:";
    dutyLabel.style.cssText = "font-size:12px; font-weight:600; margin-bottom:6px; color:#333;";
    content.appendChild(dutyLabel);

    const dutySelect = createSelect("kmutt-duty-type", CONFIG.dutyOptions, settings.dutyType, saveSettings);
    dutySelect.style.width = "100%";
    dutySelect.style.marginBottom = "16px";
    content.appendChild(dutySelect);

    const fillBtn = document.createElement("button");
    fillBtn.id = "kmutt-fill-btn";
    fillBtn.textContent = "Fill Work Time";
    fillBtn.style.cssText = "width:100%; padding:10px; background:#e74c3c; color:white; border:none; border-radius:6px; font-size:14px; font-weight:bold; cursor:pointer;";
    fillBtn.onmouseover = () => fillBtn.style.background = "#c0392b";
    fillBtn.onmouseout = () => fillBtn.style.background = "#e74c3c";
    fillBtn.onclick = handleFill;
    content.appendChild(fillBtn);

    const status = document.createElement("div");
    status.id = "kmutt-status";
    status.style.cssText = "margin-top:10px; font-size:12px; text-align:center; display:none;";
    content.appendChild(status);

    panel.appendChild(content);
    document.body.appendChild(panel);

    let isDragging = false, offsetX, offsetY;
    header.onmousedown = (e) => { isDragging = true; offsetX = e.clientX - panel.offsetLeft; offsetY = e.clientY - panel.offsetTop; };
    document.onmousemove = (e) => { if (isDragging) { panel.style.left = (e.clientX - offsetX) + "px"; panel.style.top = (e.clientY - offsetY) + "px"; panel.style.right = "auto"; panel.style.bottom = "auto"; } };
    document.onmouseup = () => isDragging = false;
  });
}

function getCurrentSettings() {
  const data = {
    morningStart: document.getElementById("kmutt-morning-start")?.value || CONFIG.defaults.morningStart,
    morningEnd: document.getElementById("kmutt-morning-end")?.value || CONFIG.defaults.morningEnd,
    afternoonStart: document.getElementById("kmutt-afternoon-start")?.value || CONFIG.defaults.afternoonStart,
    afternoonEnd: document.getElementById("kmutt-afternoon-end")?.value || CONFIG.defaults.afternoonEnd,
    dutyType: document.getElementById("kmutt-duty-type")?.value || CONFIG.defaults.dutyType,
    days: {}
  };
  CONFIG.dayKeys.forEach(key => {
    data.days[key] = document.getElementById(`day-${key}`)?.checked ?? CONFIG.defaults.days[key];
  });
  return data;
}

async function handleFill() {
  const fillBtn = document.getElementById("kmutt-fill-btn");
  const status = document.getElementById("kmutt-status");
  fillBtn.disabled = true;
  fillBtn.textContent = "Loading...";
  status.style.display = "none";

  try {
    await selectShowAll();
    fillBtn.textContent = "Filling...";
    const settings = getCurrentSettings();
    chrome.storage.local.set({ workTimeSettings: settings });
    const count = await fillAllRows(settings);

    status.textContent = `Filled ${count} rows!`;
    status.style.cssText = "margin-top:10px; font-size:12px; text-align:center; display:block; color:#27ae60;";
    fillBtn.textContent = "Done!";
    fillBtn.style.background = "#27ae60";

    setTimeout(() => {
      fillBtn.textContent = "Fill Work Time";
      fillBtn.style.background = "#e74c3c";
      fillBtn.disabled = false;
    }, 2000);
  } catch (error) {
    status.textContent = "Error: " + error.message;
    status.style.cssText = "margin-top:10px; font-size:12px; text-align:center; display:block; color:#e74c3c;";
    fillBtn.textContent = "Fill Work Time";
    fillBtn.disabled = false;
  }
}

function getRowCount() {
  const tableBody = document.querySelector("[id$='workTimeDetailDt:tb']");
  return tableBody ? tableBody.querySelectorAll("tr").length : 0;
}

function getDayKey(index) {
  const tableBody = document.querySelector("[id$='workTimeDetailDt:tb']");
  if (!tableBody) return null;
  const rows = tableBody.querySelectorAll("tr");
  if (!rows[index]) return null;
  const rowText = rows[index].textContent;
  for (const { pattern, key } of CONFIG.dayPatterns) {
    if (rowText.includes(pattern)) return key;
  }
  return null;
}

async function fillRow(index, settings) {
  const fields = [
    { pattern: CONFIG.patterns.morningStart, value: settings.morningStart },
    { pattern: CONFIG.patterns.morningEnd, value: settings.morningEnd },
    { pattern: CONFIG.patterns.afternoonStart, value: settings.afternoonStart },
    { pattern: CONFIG.patterns.afternoonEnd, value: settings.afternoonEnd },
    { pattern: CONFIG.patterns.dutyType, value: settings.dutyType }
  ];
  for (const { pattern, value } of fields) {
    const el = document.querySelector(`select[name="${pattern.replace("{index}", index)}"]`);
    if (el && !el.disabled) {
      el.value = value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise(r => setTimeout(r, 100));
    }
  }
}

async function fillAllRows(settings) {
  const rowCount = getRowCount();
  let filled = 0;
  for (let i = 0; i < rowCount; i++) {
    const dayKey = getDayKey(i);
    if (dayKey && settings.days[dayKey] !== true) continue;
    await fillRow(i, settings);
    filled++;
    await new Promise(r => setTimeout(r, 200));
  }
  return filled;
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "fillWorkTime") {
    selectShowAll()
      .then(() => fillAllRows(request.values || CONFIG.defaults))
      .then(count => sendResponse({ success: true, filledRows: count }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
  if (request.action === "checkPage") {
    sendResponse({ isValidPage: !!document.querySelector("[id$='workTimeDetailDt:tb']") });
  }
});

function init() {
  createFloatingPanel();
  new MutationObserver(() => createFloatingPanel()).observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
