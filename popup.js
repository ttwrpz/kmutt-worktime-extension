function createSelect(id, options, selectedValue, disabled) {
  const select = document.createElement("select");
  select.id = id;
  select.disabled = disabled;
  options.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt.value;
    option.textContent = opt.label;
    if (opt.value === selectedValue) option.selected = true;
    select.appendChild(option);
  });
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

function createTimeRow(label, startId, endId, startOptions, endOptions, startVal, endVal, onSave, disabled) {
  const section = document.createElement("div");
  section.className = "time-section";

  const labelEl = document.createElement("div");
  labelEl.className = "section-label";
  labelEl.textContent = label;
  section.appendChild(labelEl);

  const row = document.createElement("div");
  row.className = "time-row";

  const startSelect = createSelect(startId, startOptions, startVal, disabled);
  const endSelect = createSelect(endId, [], endVal, disabled);

  if (!disabled) {
    const update = () => {
      updateEndOptions(startSelect, endSelect, endOptions);
      onSave();
    };
    startSelect.addEventListener("change", update);
    endSelect.addEventListener("change", onSave);
  }
  updateEndOptions(startSelect, endSelect, endOptions);

  row.appendChild(startSelect);
  const toLabel = document.createElement("span");
  toLabel.className = "to-label";
  toLabel.textContent = "to";
  row.appendChild(toLabel);
  row.appendChild(endSelect);
  section.appendChild(row);

  return section;
}

function createDaysSelector(settings, onSave, disabled) {
  const container = document.createElement("div");

  const label = document.createElement("div");
  label.className = "section-label";
  label.textContent = "Days to fill:";
  container.appendChild(label);

  const row = document.createElement("div");
  row.className = "days-row";

  CONFIG.dayKeys.forEach((key, i) => {
    const btn = document.createElement("label");
    btn.className = "day-btn" + (settings.days?.[key] ? " active" : "") + (disabled ? " disabled" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `day-${key}`;
    checkbox.checked = settings.days?.[key] ?? CONFIG.defaults.days[key];
    checkbox.disabled = disabled;
    if (!disabled) {
      checkbox.addEventListener("change", () => {
        btn.classList.toggle("active", checkbox.checked);
        onSave();
      });
    }

    btn.appendChild(checkbox);
    btn.appendChild(document.createTextNode(CONFIG.dayLabels[i]));
    row.appendChild(btn);
  });

  container.appendChild(row);
  return container;
}

function getSettings() {
  const data = {
    morningStart: document.getElementById("morningStart")?.value || CONFIG.defaults.morningStart,
    morningEnd: document.getElementById("morningEnd")?.value || CONFIG.defaults.morningEnd,
    afternoonStart: document.getElementById("afternoonStart")?.value || CONFIG.defaults.afternoonStart,
    afternoonEnd: document.getElementById("afternoonEnd")?.value || CONFIG.defaults.afternoonEnd,
    dutyType: document.getElementById("dutyType")?.value || CONFIG.defaults.dutyType,
    days: {}
  };
  CONFIG.dayKeys.forEach(key => {
    data.days[key] = document.getElementById(`day-${key}`)?.checked ?? CONFIG.defaults.days[key];
  });
  return data;
}

function saveSettings() {
  chrome.storage.local.set({ workTimeSettings: getSettings() });
}

async function sendMessage(message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) throw new Error("No active tab");
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tab.id, message, response => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
      else resolve(response);
    });
  });
}

async function fillWorkTime() {
  const btn = document.getElementById("fillBtn");
  const status = document.getElementById("status");
  btn.disabled = true;
  btn.textContent = "Filling...";
  status.style.display = "none";

  try {
    saveSettings();
    const response = await sendMessage({ action: "fillWorkTime", values: getSettings() });

    if (response?.success) {
      status.textContent = `Filled ${response.filledRows} rows!`;
      status.style.cssText = "margin-top:10px; font-size:12px; text-align:center; display:block; color:#27ae60;";
    } else {
      status.textContent = response?.error || "Failed";
      status.style.cssText = "margin-top:10px; font-size:12px; text-align:center; display:block; color:#e74c3c;";
    }
  } catch (error) {
    status.textContent = "Error: " + error.message;
    status.style.cssText = "margin-top:10px; font-size:12px; text-align:center; display:block; color:#e74c3c;";
  }

  btn.disabled = false;
  btn.textContent = "Fill Work Time";
}

async function checkSiteAccess() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) return false;
    return tab.url.includes("sinfo.kmutt.ac.th/NewAcis");
  } catch {
    return false;
  }
}

function renderDisabledState(container) {
  const notice = document.createElement("div");
  notice.style.cssText = "text-align:center; padding:20px 10px; color:#666;";

  const icon = document.createElement("div");
  icon.textContent = "🔒";
  icon.style.cssText = "font-size:32px; margin-bottom:12px;";
  notice.appendChild(icon);

  const title = document.createElement("div");
  title.textContent = "Not Available";
  title.style.cssText = "font-weight:600; font-size:14px; margin-bottom:8px; color:#333;";
  notice.appendChild(title);

  const message = document.createElement("div");
  message.textContent = "This extension only works on";
  message.style.cssText = "font-size:12px; margin-bottom:4px;";
  notice.appendChild(message);

  const site = document.createElement("div");
  site.textContent = "sinfo.kmutt.ac.th/NewAcis";
  site.style.cssText = "font-size:12px; font-weight:600; color:#e74c3c;";
  notice.appendChild(site);

  container.appendChild(notice);

  return true;
}

function renderUI(container, settings, disabled) {
  if (disabled) return false;
  const onSave = disabled ? () => {} : saveSettings;

  container.appendChild(createDaysSelector(settings, onSave, disabled));
  container.appendChild(createTimeRow("Morning:", "morningStart", "morningEnd", CONFIG.timeOptions.morningStart, CONFIG.timeOptions.morningEnd, settings.morningStart, settings.morningEnd, onSave, disabled));
  container.appendChild(createTimeRow("Afternoon:", "afternoonStart", "afternoonEnd", CONFIG.timeOptions.afternoonStart, CONFIG.timeOptions.afternoonEnd, settings.afternoonStart, settings.afternoonEnd, onSave, disabled));

  const dutySection = document.createElement("div");
  dutySection.className = "time-section";
  const dutyLabel = document.createElement("div");
  dutyLabel.className = "section-label";
  dutyLabel.textContent = "Duty Type:";
  dutySection.appendChild(dutyLabel);
  const dutySelect = createSelect("dutyType", CONFIG.dutyOptions, settings.dutyType, disabled);
  dutySelect.style.width = "100%";
  if (!disabled) dutySelect.addEventListener("change", saveSettings);
  dutySection.appendChild(dutySelect);
  container.appendChild(dutySection);

  const btn = document.createElement("button");
  btn.id = "fillBtn";
  btn.textContent = disabled ? "Go to sinfo.kmutt.ac.th" : "Fill Work Time";
  btn.disabled = disabled;
  if (!disabled) btn.addEventListener("click", fillWorkTime);
  container.appendChild(btn);

  const status = document.createElement("div");
  status.id = "status";
  container.appendChild(status);
}

async function init() {
  const isOnSite = await checkSiteAccess();

  chrome.storage.local.get(["workTimeSettings"], (result) => {
    const settings = { ...CONFIG.defaults, ...result.workTimeSettings };
    const container = document.getElementById("container");

    if (!isOnSite) {
      renderDisabledState(container);
    }

    renderUI(container, settings, !isOnSite);
  });
}

init();
