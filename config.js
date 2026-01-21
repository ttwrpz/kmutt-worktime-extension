const CONFIG = {
  defaults: {
    morningStart: "16",
    morningEnd: "18",
    afternoonStart: "27",
    afternoonEnd: "35",
    dutyType: "02",
    days: { sun: false, mon: true, tue: true, wed: true, thu: true, fri: true, sat: false }
  },

  timeOptions: {
    morningStart: Array.from({ length: 25 }, (_, i) => ({
      value: String(i + 1),
      label: `${String(Math.floor(i / 2)).padStart(2, "0")}.${i % 2 === 0 ? "00" : "30"}`
    })),
    morningEnd: Array.from({ length: 25 }, (_, i) => ({
      value: String(i + 1),
      label: `${String(Math.floor((i + 1) / 2)).padStart(2, "0")}.${(i + 1) % 2 === 0 ? "00" : "30"}`
    })),
    afternoonStart: Array.from({ length: 24 }, (_, i) => ({
      value: String(i + 25),
      label: `${String(Math.floor((i + 24) / 2)).padStart(2, "0")}.${i % 2 === 0 ? "00" : "30"}`
    })),
    afternoonEnd: Array.from({ length: 24 }, (_, i) => ({
      value: String(i + 25),
      label: `${String(Math.floor((i + 25) / 2)).padStart(2, "0")}.${(i + 1) % 2 === 0 ? "00" : "30"}`
    }))
  },

  dutyOptions: [
    { value: "01", label: "Document and Administrative" },
    { value: "02", label: "Media Design" },
    { value: "04", label: "Academic Service" },
    { value: "05", label: "Event Activities" },
    { value: "06", label: "English Skills" }
  ],

  dayPatterns: [
    { pattern: "อา.", key: "sun" },
    { pattern: "พฤ.", key: "thu" },
    { pattern: "จ.", key: "mon" },
    { pattern: "อ.", key: "tue" },
    { pattern: "พ.", key: "wed" },
    { pattern: "ศ.", key: "fri" },
    { pattern: "ส.", key: "sat" }
  ],

  dayLabels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  dayKeys: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"],

  patterns: {
    morningStart: "j_id27:workTimeDetailDt:{index}:j_id82",
    morningEnd: "j_id27:workTimeDetailDt:{index}:j_id88",
    afternoonStart: "j_id27:workTimeDetailDt:{index}:j_id94",
    afternoonEnd: "j_id27:workTimeDetailDt:{index}:j_id100",
    dutyType: "j_id27:workTimeDetailDt:{index}:j_id111"
  }
};
