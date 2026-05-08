class Game {
    constructor() {
        this.currentLevel = 1;
        this.maxLevel = 50;
        this.completedLevels = this.loadProgress();
        this.hintShown = false;
        this.currentPuzzle = null;
        this.currentStorySlide = 1;
        this.totalStorySlides = 5;
        this.soundEnabled = true;
        this.backgroundMusic = null;

        this.init();
    }

    init() {
        this.updateStats();
        this.loadSounds();
        this.initStoryDots();
        this.initBackgroundMusic();
    }

    initStoryDots() {
        const dotsContainer = document.getElementById('story-dots');
        if (!dotsContainer) return;

        dotsContainer.innerHTML = '';
        for (let i = 1; i <= this.totalStorySlides; i++) {
            const dot = document.createElement('div');
            dot.className = 'story-dot' + (i === 1 ? ' active' : '');
            dot.onclick = () => this.goToStorySlide(i);
            dotsContainer.appendChild(dot);
        }
    }

    nextStorySlide() {
        if (this.currentStorySlide < this.totalStorySlides) {
            this.currentStorySlide++;
            this.updateStorySlide();
            this.sounds.click();
        } else {
            this.skipStory();
        }
    }

    prevStorySlide() {
        if (this.currentStorySlide > 1) {
            this.currentStorySlide--;
            this.updateStorySlide();
            this.sounds.click();
        }
    }

    goToStorySlide(slideNumber) {
        this.currentStorySlide = slideNumber;
        this.updateStorySlide();
        this.sounds.click();
    }

    updateStorySlide() {
        document.querySelectorAll('.story-slide').forEach((slide, index) => {
            slide.classList.remove('active');
            if (index + 1 === this.currentStorySlide) {
                slide.classList.add('active');
            }
        });

        document.querySelectorAll('.story-dot').forEach((dot, index) => {
            dot.classList.remove('active');
            if (index + 1 === this.currentStorySlide) {
                dot.classList.add('active');
            }
        });

        const prevBtn = document.querySelector('.btn-prev');
        const nextBtn = document.querySelector('.btn-next');

        if (prevBtn) {
            prevBtn.disabled = this.currentStorySlide === 1;
        }

        if (nextBtn) {
            nextBtn.textContent = this.currentStorySlide === this.totalStorySlides ? 'Почати гру →' : 'Далі →';
        }
    }

    skipStory() {
        this.sounds.click();
        this.showMainMenu();
    }

    saveProgress() {
        localStorage.setItem('mars100doors_progress', JSON.stringify({
            completedLevels: this.completedLevels,
            currentLevel: this.currentLevel
        }));
    }

    loadProgress() {
        const saved = localStorage.getItem('mars100doors_progress');
        if (saved) {
            const data = JSON.parse(saved);
            this.currentLevel = data.currentLevel || 1;
            return data.completedLevels || [];
        }
        return [];
    }

    loadSounds() {
        this.audioContext = null;

        this.sounds = {
            click: () => this.playSound('click'),
            success: () => this.playSound('success'),
            error: () => this.playSound('error'),
            unlock: () => this.playSound('unlock'),
            doorOpen: () => this.playSound('doorOpen'),
            hover: () => this.playSound('hover'),
            victory: () => this.playSound('victory')
        };
    }

    initBackgroundMusic() {
        this.backgroundMusic = new Audio('upload/sounds/mars.mp3');
        this.backgroundMusic.loop = true;
        this.backgroundMusic.volume = 0.20;

        document.addEventListener('click', () => {
            if (this.backgroundMusic && this.backgroundMusic.paused && this.soundEnabled) {
                this.backgroundMusic.play().catch(e => console.log('Audio autoplay prevented'));
            }
        }, { once: true });
    }

    getAudioContext() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        return this.audioContext;
    }

    playSound(type) {
        if (!this.soundEnabled) return;

        try {
            const ctx = this.getAudioContext();

            switch(type) {
                case 'click':
                    this.playClickSound(ctx);
                    break;
                case 'hover':
                    this.playHoverSound(ctx);
                    break;
                case 'success':
                    this.playSuccessSound(ctx);
                    break;
                case 'error':
                    this.playErrorSound(ctx);
                    break;
                case 'unlock':
                    this.playUnlockSound(ctx);
                    break;
                case 'doorOpen':
                    this.playDoorOpenSound(ctx);
                    break;
                case 'victory':
                    this.playVictorySound(ctx);
                    break;
            }
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    playClickSound(ctx) {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.1);
    }

    playHoverSound(ctx) {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.value = 600;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.08);
    }

    playSuccessSound(ctx) {
        const frequencies = [523.25, 659.25, 783.99];

        frequencies.forEach((freq, index) => {
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            oscillator.frequency.value = freq;
            oscillator.type = 'sine';

            const startTime = ctx.currentTime + (index * 0.05);
            gainNode.gain.setValueAtTime(0.15, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);

            oscillator.start(startTime);
            oscillator.stop(startTime + 0.4);
        });
    }

    playErrorSound(ctx) {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.setValueAtTime(200, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
        oscillator.type = 'sawtooth';

        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.3);
    }

    playUnlockSound(ctx) {
        const sequence = [
            { freq: 400, time: 0, duration: 0.1 },
            { freq: 500, time: 0.1, duration: 0.1 },
            { freq: 600, time: 0.2, duration: 0.15 },
            { freq: 800, time: 0.35, duration: 0.2 }
        ];

        sequence.forEach(note => {
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            oscillator.frequency.value = note.freq;
            oscillator.type = 'triangle';

            const startTime = ctx.currentTime + note.time;
            gainNode.gain.setValueAtTime(0.25, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + note.duration);

            oscillator.start(startTime);
            oscillator.stop(startTime + note.duration);
        });
    }

    playDoorOpenSound(ctx) {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.setValueAtTime(150, ctx.currentTime);
        oscillator.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.8);
        oscillator.type = 'sawtooth';

        filter.type = 'lowpass';
        filter.frequency.value = 500;

        gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.4);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.8);
    }

    playVictorySound(ctx) {
        const melody = [
            { freq: 523.25, time: 0, duration: 0.15 },
            { freq: 659.25, time: 0.15, duration: 0.15 },
            { freq: 783.99, time: 0.3, duration: 0.15 },
            { freq: 1046.50, time: 0.45, duration: 0.3 }
        ];

        melody.forEach(note => {
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            oscillator.frequency.value = note.freq;
            oscillator.type = 'sine';

            const startTime = ctx.currentTime + note.time;
            gainNode.gain.setValueAtTime(0.2, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + note.duration);

            oscillator.start(startTime);
            oscillator.stop(startTime + note.duration);
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    showMainMenu() {
        this.showScreen('main-menu');
        this.updateStats();
        this.sounds.click();
    }

    showLevelSelect() {
        this.showScreen('level-select');
        this.renderLevelSelect();
        this.sounds.click();
    }

    startGame() {
        this.currentLevel = 1;
        this.loadLevel(1);
        this.sounds.click();
    }

    continueGame() {
        const lastCompleted = Math.max(...this.completedLevels, 0);
        this.currentLevel = Math.min(lastCompleted + 1, this.maxLevel);
        this.loadLevel(this.currentLevel);
        this.sounds.click();
    }

    loadLevel(level) {
        this.currentLevel = level;
        this.hintShown = false;
        this.currentPuzzle = puzzles.find(p => p.level === level);

        if (!this.currentPuzzle) {
            alert('Рівень не знайдено!');
            return;
        }

        this.showScreen('game-screen');
        this.renderLevel();
    }

    renderLevel() {
        document.getElementById('current-level').textContent = this.currentLevel;
        document.getElementById('door-number').textContent =
            this.currentLevel.toString().padStart(2, '0');

        document.getElementById('hint-panel').classList.remove('active');

        const door = document.getElementById('door');
        door.classList.remove('opening');
        document.getElementById('door-lock').textContent = '🔒';
        document.getElementById('door-lock').classList.remove('unlocked');

        this.renderPuzzle();
    }

    renderPuzzle() {
        const container = document.getElementById('puzzle-container');
        const puzzle = this.currentPuzzle;

        let html = `
            <div class="puzzle-title">${puzzle.title}</div>
            <div class="puzzle-description">${puzzle.description}</div>
        `;

        if (puzzle.type === 'code') {
            html += this.renderCodePuzzle(puzzle);
        } else if (puzzle.type === 'buttons') {
            html += this.renderButtonsPuzzle(puzzle);
        }

        container.innerHTML = html;
    }

    renderCodePuzzle(puzzle) {
        const digits = puzzle.digits || 4;
        let html = '<div class="code-input">';

        for (let i = 0; i < digits; i++) {
            html += `<input type="text" maxlength="1" class="code-digit"
                     id="digit-${i}" data-index="${i}"
                     oninput="game.handleDigitInput(${i})"
                     onkeydown="game.handleDigitKeydown(event, ${i})">`;
        }

        html += '</div>';
        html += '<button class="submit-btn" onclick="game.checkCodeSolution()" onmouseenter="game.sounds.hover()">Відкрити двері</button>';

        return html;
    }

    renderButtonsPuzzle(puzzle) {
        let html = '<div class="buttons-grid">';

        const letters = ['A', 'B', 'C', 'D'];
        puzzle.options.forEach((option, index) => {
            html += `<button class="puzzle-btn"
                     onclick="game.selectButton(${index})"
                     onmouseenter="game.sounds.hover()"
                     data-index="${index}">
                     <span class="option-letter">${letters[index]}:</span> ${option}
                     </button>`;
        });

        html += '</div>';
        html += '<button class="submit-btn" onclick="game.checkButtonSolution()" onmouseenter="game.sounds.hover()">Відкрити двері</button>';

        return html;
    }

    handleDigitInput(index) {
        const input = document.getElementById(`digit-${index}`);
        const value = input.value;

        if (!/^\d*$/.test(value)) {
            input.value = '';
            return;
        }

        if (value.length === 1 && index < this.currentPuzzle.digits - 1) {
            document.getElementById(`digit-${index + 1}`).focus();
        }

        this.sounds.click();
    }

    handleDigitKeydown(event, index) {
        if (event.key === 'Backspace') {
            const input = document.getElementById(`digit-${index}`);
            if (input.value === '' && index > 0) {
                event.preventDefault();
                document.getElementById(`digit-${index - 1}`).focus();
            }
        }
        else if (event.key === 'Enter') {
            this.checkCodeSolution();
        }
    }

    checkCodeSolution() {
        let code = '';
        for (let i = 0; i < this.currentPuzzle.digits; i++) {
            const digit = document.getElementById(`digit-${i}`).value;
            code += digit;
        }

        if (code.length !== this.currentPuzzle.digits) {
            this.showError('Введіть всі цифри!');
            return;
        }

        const submitBtn = document.querySelector('.submit-btn');
        if (submitBtn) submitBtn.disabled = true;

        if (code === this.currentPuzzle.solution) {
            this.sounds.success();
            this.levelComplete();
        } else {
            this.showError('Невірний код!');
            this.shakeInputs();
            setTimeout(() => {
                if (submitBtn) submitBtn.disabled = false;
            }, 500);
        }
    }

    selectButton(index) {
        document.querySelectorAll('.puzzle-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        const button = document.querySelector(`[data-index="${index}"]`);
        button.classList.add('active');

        this.selectedButton = index;
        this.sounds.click();
    }

    checkButtonSolution() {
        if (this.selectedButton === undefined) {
            this.showError('Виберіть відповідь!');
            return;
        }

        const submitBtn = document.querySelector('.submit-btn');
        if (submitBtn) submitBtn.disabled = true;

        if (this.selectedButton === this.currentPuzzle.solution) {
            this.sounds.success();
            this.levelComplete();
        } else {
            this.showError('Невірна відповідь!');
            this.shakeButton(this.selectedButton);
            setTimeout(() => {
                if (submitBtn) submitBtn.disabled = false;
            }, 500);
        }
    }

    levelComplete() {
        this.sounds.unlock();

        const door = document.getElementById('door');
        const lock = document.getElementById('door-lock');

        lock.textContent = '🔓';
        lock.classList.add('unlocked');

        setTimeout(() => {
            door.classList.add('opening');
            this.sounds.doorOpen();
        }, 500);

        if (!this.completedLevels.includes(this.currentLevel)) {
            this.completedLevels.push(this.currentLevel);
            this.saveProgress();
        }

        setTimeout(() => {
            this.sounds.victory();
            this.showVictoryScreen();
        }, 1500);
    }

    showVictoryScreen() {
        document.getElementById('victory-level').textContent = this.currentLevel;

        const messages = [
            'Чудова робота!',
            'Ви розблокували двері!',
            'Вітаємо з перемогою!',
            'Відмінно!',
            'Ви справжній дослідник!',
            'Марсіанська база відкрита!'
        ];

        const message = messages[Math.floor(Math.random() * messages.length)];
        document.getElementById('victory-message').textContent = message;

        this.showScreen('victory-screen');
    }

    nextLevel() {
        if (this.currentLevel < this.maxLevel) {
            this.currentLevel++;
            this.loadLevel(this.currentLevel);
        } else {
            this.showFinalVictory();
        }
        this.sounds.click();
    }

    showFinalVictory() {
        const victoryContent = document.querySelector('.victory-content');
        victoryContent.innerHTML = `
            <h2>ВІТАЄМО! 🎉</h2>
            <p class="victory-message">Ви пройшли всі 50 дверей Марсіанської бази!</p>
            <div class="victory-stats">
                <p>🏆 Місія виконана! 🏆</p>
                <p style="font-size: 1.2rem; margin-top: 20px;">
                    Ви дізналися багато цікавого про Марс:<br>
                    🪐 Червону планету<br>
                    🌑 Її супутники Фобос і Деймос<br>
                    ⛰️ Найвищу гору Олімп Монс<br>
                    🤖 Марсоходи та дослідження<br>
                    🚀 Майбутні місії на Марс<br>
                    🌌 І багато іншого!
                </p>
            </div>
            <button class="btn-primary" onclick="game.restartGame()" onmouseenter="game.sounds.hover()">🔄 Грати знову</button>
            <button class="btn-secondary" onclick="game.showMainMenu()" onmouseenter="game.sounds.hover()">📋 Головне меню</button>
        `;
        this.showScreen('victory-screen');
        this.sounds.victory();
    }

    restartGame() {
        this.currentLevel = 1;
        this.completedLevels = [];
        this.saveProgress();
        this.updateStats();
        this.loadLevel(1);
        this.sounds.click();
    }

    showHint() {
        const hintPanel = document.getElementById('hint-panel');
        const hintText = document.getElementById('hint-text');

        if (hintPanel.classList.contains('active')) {
            hintPanel.classList.remove('active');
        } else {
            hintText.textContent = this.currentPuzzle.hint;
            hintPanel.classList.add('active');
            this.hintShown = true;
        }

        this.sounds.click();
    }

    pauseGame() {
        this.showScreen('pause-menu');
        this.sounds.click();
    }

    resumeGame() {
        this.showScreen('game-screen');
        this.sounds.click();
    }

    restartLevel() {
        this.loadLevel(this.currentLevel);
        this.sounds.click();
    }

    renderLevelSelect() {
        const grid = document.getElementById('levels-grid');
        const maxUnlocked = Math.max(...this.completedLevels, 0) + 1;

        let html = '';
        for (let i = 1; i <= this.maxLevel; i++) {
            const completed = this.completedLevels.includes(i);
            const locked = i > maxUnlocked;

            let className = 'level-btn';
            if (completed) className += ' completed';
            if (locked) className += ' locked';

            const icon = completed ? '✓' : (locked ? '🔒' : i);

            html += `<button class="${className}"
                     onclick="game.selectLevel(${i})"
                     ${locked ? 'disabled' : ''}>
                     ${icon}
                     </button>`;
        }

        grid.innerHTML = html;
    }

    selectLevel(level) {
        const maxUnlocked = Math.max(...this.completedLevels, 0) + 1;
        if (level <= maxUnlocked) {
            this.loadLevel(level);
            this.sounds.click();
        }
    }

    updateStats() {
        document.getElementById('completed-doors').textContent = this.completedLevels.length;
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const btn = document.getElementById('sound-toggle');
        if (btn) {
            btn.textContent = this.soundEnabled ? '🔊' : '🔇';
        }

        if (this.backgroundMusic) {
            if (this.soundEnabled) {
                this.backgroundMusic.play().catch(e => console.log('Audio play failed'));
            } else {
                this.backgroundMusic.pause();
            }
        }
    }

    showError(message) {
        this.sounds.error();

        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 0, 0, 0.9);
            color: white;
            padding: 15px 30px;
            border-radius: 10px;
            z-index: 10000;
            animation: slideDown 0.3s ease;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 2000);
    }

    shakeInputs() {
        const inputs = document.querySelectorAll('.code-digit');
        inputs.forEach(input => {
            input.style.animation = 'shake 0.5s';
            setTimeout(() => {
                input.style.animation = '';
            }, 500);
        });

        if (!document.getElementById('shake-animation')) {
            const style = document.createElement('style');
            style.id = 'shake-animation';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-10px); }
                    75% { transform: translateX(10px); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    shakeButton(index) {
        const button = document.querySelector(`[data-index="${index}"]`);
        button.style.animation = 'shake 0.5s';
        setTimeout(() => {
            button.style.animation = '';
            button.classList.remove('active');
        }, 500);
    }
}

const game = new Game();
