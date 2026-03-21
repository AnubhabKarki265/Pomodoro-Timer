let customMinutes = 25;
let timeLeft = customMinutes * 60;
let timerId = null;
let isRunning = false;

const timeDisplay = document.getElementById('time');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const alarmSound = document.getElementById('alarm-sound');
const timeInput = document.getElementById('custom-time');

timeInput.addEventListener('change', (e) => {
    let val = parseInt(e.target.value);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 120) val = 120;
    
    e.target.value = val;
    customMinutes = val;
    resetTimer();
});

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    // ensure time is always formatted as mm:ss
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
    if (isRunning) {
        clearInterval(timerId);
        startBtn.textContent = 'Start';
        isRunning = false;
        return;
    }

    if (timeLeft === 0) {
        timeLeft = customMinutes * 60;
        updateDisplay();
    }

    isRunning = true;
    startBtn.textContent = 'Pause';
    timeInput.disabled = true;
    
    // Play slightly to unlock audio context in some browsers
    alarmSound.volume = 0;
    alarmSound.play().then(() => {
        alarmSound.pause();
        alarmSound.currentTime = 0;
        alarmSound.volume = 1;
    }).catch(() => {
        alarmSound.volume = 1;
    });

    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft === 0) {
            clearInterval(timerId);
            isRunning = false;
            startBtn.textContent = 'Start';
            timeInput.disabled = false;
            alarmSound.currentTime = 0;
            alarmSound.play().catch(e => console.error('Audio play failed', e));
            
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('Pomodoro Timer', {
                    body: 'Time is up! Take a break.',
                    icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI1MCIgZmlsbD0iI2ZmNDQ2NiIvPjwvc3ZnPg=='
                });
            }
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timerId);
    isRunning = false;
    timeLeft = customMinutes * 60;
    startBtn.textContent = 'Start';
    timeInput.disabled = false;
    updateDisplay();
}

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);

// Initialize display
updateDisplay();

// Request notification permission if supported
if ('Notification' in window && Notification.permission !== 'denied' && Notification.permission !== 'granted') {
    startBtn.addEventListener('click', () => {
        if (Notification.permission !== 'granted') {
             Notification.requestPermission();
        }
    }, { once: true });
}
