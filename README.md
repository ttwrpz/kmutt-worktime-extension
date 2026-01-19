# KMUTT Work Time Auto Fill

A Chrome extension that automatically fills work time entries on the KMUTT New Acis timesheet system.

> [!CAUTION]
> Notice: This Chrome extension is not affiliated with, endorsed by, or officially connected to King Mongkut’s University of Technology Thonburi (KMUTT) or the KMUTT New Acis system in any way.

## Features

- **Auto-fill work time** - Automatically fills morning and afternoon time slots
- **Day selection** - Choose which days of the week to fill (Sun-Sat)
- **Flexible time options** - Configure start and end times for morning and afternoon shifts
- **Duty type selection** - Select from 5 different duty types
- **Floating panel** - Convenient on-page configuration panel
- **Auto "Show All"** - Automatically selects "Show All" to load all rows before filling
- **Time validation** - Visual feedback when start time is after end time
- **Settings persistence** - Your preferences are saved automatically

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top right corner)
4. Click **Load unpacked**
5. Select the extension folder

## Usage

1. Navigate to the KMUTT New Acis work time page (`sinfo.kmutt.ac.th`)
2. A floating panel will appear in the bottom-right corner
3. Configure your preferred settings:
   - Select which days to fill (click day buttons to toggle)
   - Set morning start and end times
   - Set afternoon start and end times
   - Choose your duty type
4. Click **Fill Work Time**

## Configuration Options

### Days to Fill
Toggle individual days (Sun-Sat). Selected days appear in red.

### Time Options

**Morning:**
- Start: 06:30 - 08:30
- End: 08:00 - 12:00

**Afternoon:**
- Start: 12:00 - 20:00
- End: 12:00 - 22:00

### Duty Types
- Document & Admin
- Media Design
- Academic Service
- Event Activities
- English Skills

## Permissions

- **storage** - Save your preferences
- **host_permissions** - Access only `sinfo.kmutt.ac.th`

## Files

```
kmutt-worktime-extension/
├── manifest.json    # Extension configuration
├── config.js        # Shared configuration (time options, defaults, etc.)
├── content.js       # Content script (floating panel & auto-fill logic)
├── popup.html       # Extension popup UI
├── popup.js         # Popup functionality
├── README.md        # This file
└── .gitignore       # Git ignore rules
```

## License

MIT License

## Disclaimer

This extension is provided as-is for convenience. Use at your own discretion. Always verify the filled data before submitting.

This extension is a third-party tool and has no affiliation with KMUTT or its official systems.
