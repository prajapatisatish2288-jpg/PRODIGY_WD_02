# Stopwatch Web Application

A feature-rich, responsive stopwatch application built with vanilla JavaScript. Track time with precision, record laps, and analyze your performance with detailed statistics.

## Features

- **Precise Time Tracking**: Measures time with millisecond accuracy
- **Lap Timing**: Record and review lap times
- **Statistics**: View best, worst, and average lap times
- **Data Export**: Export lap times as CSV for further analysis
- **Responsive Design**: Works on both desktop and mobile devices
- **Persistent Storage**: Saves your session automatically
- **Dark/Light Theme**: Toggle between light and dark mode

## How to Use

1. **Basic Controls**:
   - Click **Start** to begin the stopwatch
   - Click **Pause** to pause the timing
   - Click **Reset** to clear the current session

2. **Lap Timing**:
   - Click **Lap** to record the current lap time
   - View all recorded laps in the lap list
   - Use **Clear Laps** to remove all recorded laps

3. **Data Export**:
   - Click **Export CSV** to download lap times as a CSV file
   - The exported file includes lap number, lap time, and total time

## Technologies Used

- **Frontend**:
  - HTML5
  - CSS3 (with Flexbox/Grid)
  - JavaScript (ES6+)
  - Web Storage API (for data persistence)

- **Features**:
  - Request Animation Frame for smooth timing
  - Local Storage for session persistence
  - Responsive design with CSS Media Queries
  - Accessible UI with proper ARIA labels

## Project Structure

```
Task-02-Stopwatch-App/
├── index.html      # Main HTML structure
├── script.js       # JavaScript functionality
├── style.css       # Styling and theming
└── README.md       # Project documentation
```

## License

This project is open source and available under the [MIT License](LICENSE).
