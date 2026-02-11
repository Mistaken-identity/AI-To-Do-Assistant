// ==================== STATE MANAGEMENT ====================
let tasks = JSON.parse(localStorage.getItem('aiTodoTasks')) || [];
let currentFilter = 'all';
let currentView = 'list';

// ==================== DOM ELEMENTS ====================
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const tasksList = document.getElementById('tasksList');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompleted');
const viewBtns = document.querySelectorAll('.view-btn');
const voiceBtn = document.getElementById('voiceBtn');
const suggestionChips = document.querySelectorAll('.chip');

// Stats elements
const activeTasksEl = document.getElementById('activeTasks');
const completedTasksEl = document.getElementById('completedTasks');
const productivityEl = document.getElementById('productivity');
const allCountEl = document.getElementById('allCount');
const activeCountEl = document.getElementById('activeCount');
const completedCountEl = document.getElementById('completedCount');
const lastUpdateEl = document.getElementById('lastUpdate');

// ==================== PARTICLE BACKGROUND ====================
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const particles = [];
const particleCount = 100;

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
        this.color = Math.random() > 0.5 ? 'rgba(0, 245, 255, 0.5)' : 'rgba(255, 0, 255, 0.5)';
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
        if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
                ctx.strokeStyle = `rgba(0, 245, 255, ${0.2 - distance / 500})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    connectParticles();
    requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// ==================== TASK MANAGEMENT ====================
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function addTask(text, priority = 'medium') {
    if (!text.trim()) return;

    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false,
        priority: priority,
        createdAt: new Date().toISOString(),
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateStats();
    taskInput.value = '';

    // Add subtle animation
    playSuccessSound();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Edit task:', task.text);
    if (newText && newText.trim()) {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
    }
}

function clearCompleted() {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
    updateStats();
}

function saveTasks() {
    localStorage.setItem('aiTodoTasks', JSON.stringify(tasks));
}

// ==================== RENDERING ====================
function renderTasks() {
    let filteredTasks = tasks;

    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }

    tasksList.innerHTML = '';

    if (filteredTasks.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    filteredTasks.forEach((task, index) => {
        const taskItem = createTaskElement(task, index);
        tasksList.appendChild(taskItem);
    });
}

function createTaskElement(task, index) {
    const div = document.createElement('div');
    div.className = `task-item ${task.completed ? 'completed' : ''}`;
    div.style.animationDelay = `${index * 0.05}s`;

    const timeAgo = getTimeAgo(new Date(task.createdAt));

    div.innerHTML = `
        <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask('${task.id}')"></div>
        <div class="task-content">
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="task-meta">
                <span class="task-time">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="12" height="12">
                        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
                        <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    ${timeAgo}
                </span>
                <span class="task-priority ${task.priority}">${task.priority}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="task-btn edit" onclick="editTask('${task.id}')" title="Edit">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <path d="M18.5 2.5C18.8978 2.10217 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10217 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10217 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
            <button class="task-btn delete" onclick="deleteTask('${task.id}')" title="Delete">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 6H21M19 6L18.5 20.5C18.5 21.3284 17.8284 22 17 22H7C6.17157 22 5.5 21.3284 5.5 20.5L5 6M8 6V4C8 3.44772 8.44772 3 9 3H15C15.5523 3 16 3.44772 16 4V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
            </button>
        </div>
    `;

    return div;
}

function updateStats() {
    const activeTasks = tasks.filter(t => !t.completed).length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;
    const productivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    activeTasksEl.textContent = activeTasks;
    completedTasksEl.textContent = completedTasks;
    productivityEl.textContent = `${productivity}%`;

    allCountEl.textContent = totalTasks;
    activeCountEl.textContent = activeTasks;
    completedCountEl.textContent = completedTasks;

    updateLastUpdateTime();
}

function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false });
    lastUpdateEl.textContent = timeString;
}

// ==================== UTILITY FUNCTIONS ====================
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);

    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval + 'y ago';

    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval + 'mo ago';

    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval + 'd ago';

    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval + 'h ago';

    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval + 'm ago';

    return 'Just now';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function playSuccessSound() {
    // Visual feedback instead of sound
    const feedback = document.createElement('div');
    feedback.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, rgba(0, 245, 255, 0.9), rgba(255, 0, 255, 0.9));
        padding: 1rem 2rem;
        border-radius: 10px;
        color: white;
        font-weight: bold;
        z-index: 10000;
        animation: successPop 0.5s ease-out;
        pointer-events: none;
    `;
    feedback.textContent = '✓ Task Added';
    document.body.appendChild(feedback);

    setTimeout(() => {
        feedback.remove();
    }, 500);
}

// ==================== EVENT LISTENERS ====================
addBtn.addEventListener('click', () => {
    addTask(taskInput.value);
});

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask(taskInput.value);
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Clear all completed tasks?')) {
        clearCompleted();
    }
});

viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        viewBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentView = btn.dataset.view;

        if (currentView === 'grid') {
            tasksList.classList.add('grid-view');
        } else {
            tasksList.classList.remove('grid-view');
        }
    });
});

// Voice input simulation
voiceBtn.addEventListener('click', () => {
    voiceBtn.style.transform = 'scale(0.95)';
    voiceBtn.style.background = 'rgba(0, 245, 255, 0.3)';

    setTimeout(() => {
        voiceBtn.style.transform = 'scale(1)';
        voiceBtn.style.background = 'rgba(0, 245, 255, 0.1)';

        const voicePrompt = prompt('Speak your task (simulated):');
        if (voicePrompt) {
            taskInput.value = voicePrompt;
            taskInput.focus();
        }
    }, 200);
});

// Suggestion chips
suggestionChips.forEach(chip => {
    chip.addEventListener('click', () => {
        taskInput.value = chip.textContent;
        taskInput.focus();
    });
});

// ==================== AI FEATURES ====================
// Detect priority based on keywords
function detectPriority(text) {
    const highPriorityKeywords = ['urgent', 'important', 'critical', 'asap', 'emergency'];
    const lowPriorityKeywords = ['maybe', 'someday', 'later', 'eventually'];

    const lowerText = text.toLowerCase();

    if (highPriorityKeywords.some(keyword => lowerText.includes(keyword))) {
        return 'high';
    } else if (lowPriorityKeywords.some(keyword => lowerText.includes(keyword))) {
        return 'low';
    }

    return 'medium';
}

// Enhanced add task with AI priority detection
const originalAddTask = addTask;
addTask = function(text) {
    if (!text.trim()) return;
    const priority = detectPriority(text);
    originalAddTask(text, priority);
};

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        taskInput.focus();
    }

    // Escape to clear input
    if (e.key === 'Escape') {
        taskInput.value = '';
        taskInput.blur();
    }
});

// ==================== SUCCESS ANIMATION KEYFRAMES ====================
const style = document.createElement('style');
style.textContent = `
    @keyframes successPop {
        0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.5);
        }
        50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.1);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
    }
`;
document.head.appendChild(style);

// ==================== INITIALIZATION ====================
function init() {
    initParticles();
    animateParticles();
    renderTasks();
    updateStats();

    // Update time every second
    setInterval(updateLastUpdateTime, 1000);

    // Auto-save reminder
    setInterval(() => {
        saveTasks();
    }, 30000); // Save every 30 seconds
}

// Make functions globally accessible
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.editTask = editTask;

// Start the app
init();

// ==================== WELCOME MESSAGE ====================
setTimeout(() => {
    if (tasks.length === 0) {
        console.log('%c🤖 AI TODO ASSISTANT v2.1', 'color: #00f5ff; font-size: 20px; font-weight: bold;');
        console.log('%cNeural Task Management System Online', 'color: #ff00ff; font-size: 14px;');
        console.log('%cKeyboard Shortcuts:', 'color: #00ff88; font-size: 12px; font-weight: bold;');
        console.log('%c  Ctrl/Cmd + K - Focus input', 'color: #a0aec0; font-size: 11px;');
        console.log('%c  Escape - Clear input', 'color: #a0aec0; font-size: 11px;');
        console.log('%c  Enter - Add task', 'color: #a0aec0; font-size: 11px;');
    }
}, 1000);
