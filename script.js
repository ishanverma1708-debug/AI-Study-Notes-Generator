/**
 * AI Study Notes Generator - Core JavaScript Logic
 * Powered by Google Gemini 2.5 Flash API
 */

// ==========================================================================
// STATE MANAGEMENT
// ==========================================================================
const state = {
    apiKey: localStorage.getItem('gemini_api_key') || '',
    theme: localStorage.getItem('theme') || 'dark',
    currentTopic: '',
    generatedData: null,
    quizScore: 0,
    answeredQuestions: 0
};

// ==========================================================================
// DOM ELEMENTS
// ==========================================================================
const elements = {
    html: document.documentElement,
    themeToggle: document.getElementById('theme-toggle'),
    settingsToggle: document.getElementById('settings-toggle'),
    apiWarningBanner: document.getElementById('api-warning-banner'),
    setupKeyBtn: document.getElementById('setup-key-btn'),
    settingsModal: document.getElementById('settings-modal'),
    closeModal: document.getElementById('close-modal'),
    cancelSettings: document.getElementById('cancel-settings'),
    saveSettings: document.getElementById('save-settings'),
    apiKeyInput: document.getElementById('api-key-input'),
    toggleKeyVisibility: document.getElementById('toggle-key-visibility'),
    generatorForm: document.getElementById('generator-form'),
    topicInput: document.getElementById('topic-input'),
    suggestionTags: document.querySelectorAll('.tag-btn'),
    loadingState: document.getElementById('loading-state'),
    resultsState: document.getElementById('results-state'),
    currentTopicHeading: document.getElementById('current-topic-heading'),
    btnCopyAll: document.getElementById('btn-copy-all'),
    btnPrint: document.getElementById('btn-print'),
    shortNotesContent: document.getElementById('short-notes-content'),
    keyPointsList: document.getElementById('key-points-list'),
    summaryContent: document.getElementById('summary-content'),
    quizContainer: document.getElementById('quiz-container'),
    quizScoreBadge: document.getElementById('quiz-score-badge'),
    currentScore: document.getElementById('current-score'),
    resetQuizBtn: document.getElementById('reset-quiz-btn'),
    toastContainer: document.getElementById('toast-container')
};

// ==========================================================================
// INITIALIZATION
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    checkApiKeyStatus();
    setupEventListeners();
});

// Initialize Theme based on state
function initTheme() {
    elements.html.setAttribute('data-theme', state.theme);
    updateThemeIcon();
}

// Toggle and save theme
function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    elements.html.setAttribute('data-theme', state.theme);
    localStorage.setItem('theme', state.theme);
    updateThemeIcon();
    showToast(`Switched to ${state.theme} theme`, 'info');
}

// Update icon based on theme state
function updateThemeIcon() {
    const icon = elements.themeToggle.querySelector('i');
    if (state.theme === 'dark') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

// ==========================================================================
// API KEY SETTINGS LOGIC
// ==========================================================================

// Check if API Key is configured and update banner
function checkApiKeyStatus() {
    if (state.apiKey) {
        elements.apiWarningBanner.classList.add('hidden');
    } else {
        elements.apiWarningBanner.classList.remove('hidden');
    }
}

// Save settings from modal
function saveApiSettings() {
    const newKey = elements.apiKeyInput.value.trim();
    if (!newKey) {
        showToast('API Key cannot be empty', 'error');
        return;
    }
    
    state.apiKey = newKey;
    localStorage.setItem('gemini_api_key', newKey);
    checkApiKeyStatus();
    toggleModal(false);
    showToast('API Key saved successfully!', 'success');
}

// Open/Close settings modal
function toggleModal(show) {
    if (show) {
        elements.apiKeyInput.value = state.apiKey;
        elements.settingsModal.classList.remove('hidden');
    } else {
        elements.settingsModal.classList.add('hidden');
    }
}

// Toggle password input visibility
function toggleKeyVisibility() {
    const type = elements.apiKeyInput.type === 'password' ? 'text' : 'password';
    elements.apiKeyInput.type = type;
    const icon = elements.toggleKeyVisibility.querySelector('i');
    icon.className = type === 'password' ? 'fa-solid fa-eye' : 'fa-solid fa-eye-slash';
}

// ==========================================================================
// EVENT LISTENERS SETUP
// ==========================================================================
function setupEventListeners() {
    // Theme Toggle
    elements.themeToggle.addEventListener('click', toggleTheme);

    // Modal Events
    elements.settingsToggle.addEventListener('click', () => toggleModal(true));
    elements.setupKeyBtn.addEventListener('click', () => toggleModal(true));
    elements.closeModal.addEventListener('click', () => toggleModal(false));
    elements.cancelSettings.addEventListener('click', () => toggleModal(false));
    elements.saveSettings.addEventListener('click', saveApiSettings);
    elements.toggleKeyVisibility.addEventListener('click', toggleKeyVisibility);
    
    // Close modal when clicking outside
    elements.settingsModal.addEventListener('click', (e) => {
        if (e.target === elements.settingsModal) {
            toggleModal(false);
        }
    });

    // Suggestion Tag Clicks
    elements.suggestionTags.forEach(tag => {
        tag.addEventListener('click', () => {
            elements.topicInput.value = tag.textContent;
            generateNotes(tag.textContent);
        });
    });

    // Form Submission
    elements.generatorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const topic = elements.topicInput.value.trim();
        if (topic) {
            generateNotes(topic);
        }
    });

    // Actions (Copy / Print)
    elements.btnCopyAll.addEventListener('click', copyNotesToClipboard);
    elements.btnPrint.addEventListener('click', () => window.print());

    // Reset Quiz
    elements.resetQuizBtn.addEventListener('click', resetQuiz);
}

// ==========================================================================
// GENERATION & API LOGIC
// ==========================================================================

// Main function to trigger notes generation
async function generateNotes(topic) {
    if (!state.apiKey) {
        showToast('Please configure your Gemini API Key first!', 'error');
        toggleModal(true);
        return;
    }

    state.currentTopic = topic;
    
    // UI state: Show loader, hide results
    elements.loadingState.classList.remove('hidden');
    elements.resultsState.classList.add('hidden');
    
    // Scroll smoothly to loading state
    elements.loadingState.scrollIntoView({ behavior: 'smooth' });

    try {
        const responseData = await fetchFromGemini(topic);
        state.generatedData = responseData;
        
        // Render generated data to UI
        renderResults();
        
        // UI state: Show results, hide loader
        elements.loadingState.classList.add('hidden');
        elements.resultsState.classList.remove('hidden');
        
        // Scroll to results
        elements.resultsState.scrollIntoView({ behavior: 'smooth' });
        showToast('Study notes generated successfully!', 'success');
    } catch (error) {
        console.error('Error generating notes:', error);
        elements.loadingState.classList.add('hidden');
        showToast(error.message || 'An error occurred while generating notes.', 'error');
    }
}

// Send request to Gemini 2.5 Flash API with JSON constraint and Schema
async function fetchFromGemini(topic) {
    const apiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.apiKey}`;
    
    const prompt = `Generate comprehensive, clear study notes and an interactive quiz on the topic: "${topic}".
Include detailed Short Notes using markdown headings and highlights, a list of critical Key Points, exactly 5 multiple choice quiz questions with explanations, and a short overall summary.`;

    const requestPayload = {
        contents: [
            {
                role: "user",
                parts: [
                    { text: prompt }
                ]
            }
        ],
        generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
                type: "OBJECT",
                properties: {
                    shortNotes: {
                        type: "STRING",
                        description: "Short study notes about the topic using markdown syntax (headings, bold, lists, inline code)."
                    },
                    keyPoints: {
                        type: "ARRAY",
                        items: { type: "STRING" },
                        description: "5 to 10 essential bullet-point facts/takeaways about the topic."
                    },
                    quiz: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                question: { type: "STRING" },
                                options: {
                                    type: "ARRAY",
                                    items: { type: "STRING" }
                                },
                                answerIndex: { type: "INTEGER", description: "0-based index of the correct option" },
                                explanation: { type: "STRING", description: "Brief explanation of why this answer is correct." }
                            },
                            required: ["question", "options", "answerIndex", "explanation"]
                        },
                        description: "Exactly 5 MCQ questions for self-assessment."
                    },
                    summary: {
                        type: "STRING",
                        description: "A 2-3 sentence executive summary of the topic."
                    }
                },
                required: ["shortNotes", "keyPoints", "quiz", "summary"]
            }
        }
    };

    const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const errMsg = errJson?.error?.message || `HTTP error! status: ${response.status}`;
        
        if (response.status === 400) {
            throw new Error(`API Request Error: ${errMsg}`);
        } else if (response.status === 403) {
            throw new Error('Invalid API Key. Please verify your Gemini API key in Settings.');
        } else if (response.status === 429) {
            throw new Error('Rate limit exceeded. Please wait a moment before trying again.');
        } else {
            throw new Error(`Failed to generate notes: ${errMsg}`);
        }
    }

    const data = await response.json();
    
    // Extract text block from candidate response
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) {
        throw new Error('Empty response received from AI model. Please try again.');
    }

    try {
        return JSON.parse(candidateText);
    } catch (e) {
        console.error('Failed to parse model output as JSON:', candidateText);
        throw new Error('AI output format error. Please try generating again.');
    }
}

// ==========================================================================
// RENDER DATA LOGIC
// ==========================================================================

function renderResults() {
    const { shortNotes, keyPoints, quiz, summary } = state.generatedData;

    // 1. Title Heading
    elements.currentTopicHeading.textContent = state.currentTopic;

    // 2. Short Notes
    elements.shortNotesContent.innerHTML = parseMarkdown(shortNotes);

    // 3. Key Points
    elements.keyPointsList.innerHTML = '';
    keyPoints.forEach(point => {
        const li = document.createElement('li');
        li.textContent = point;
        elements.keyPointsList.appendChild(li);
    });

    // 4. Summary
    elements.summaryContent.textContent = summary;

    // 5. Quiz Setup
    renderQuiz(quiz);
}

// Custom simple markdown parser to format Gemini text
function parseMarkdown(text) {
    if (!text) return '';
    const lines = text.split('\n');
    let html = '';
    let inList = false;

    for (let line of lines) {
        line = line.trim();
        if (!line) {
            if (inList) {
                html += '</ul>';
                inList = false;
            }
            continue;
        }

        // Handle headings
        if (line.startsWith('### ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h4>${escapeHTML(line.substring(4))}</h4>`;
        } else if (line.startsWith('#### ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h5>${escapeHTML(line.substring(5))}</h5>`;
        } else if (line.startsWith('- ')) {
            if (!inList) {
                html += '<ul>';
                inList = true;
            }
            html += `<li>${parseInlineMarkdown(line.substring(2))}</li>`;
        } else {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<p>${parseInlineMarkdown(line)}</p>`;
        }
    }

    if (inList) {
        html += '</ul>';
    }

    return html;
}

function parseInlineMarkdown(text) {
    let escaped = escapeHTML(text);
    // bold (**text**)
    escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // italic (*text*)
    escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // inline code (`code`)
    escaped = escaped.replace(/`(.*?)`/g, '<code>$1</code>');
    return escaped;
}

function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ==========================================================================
// QUIZ ENGINE
// ==========================================================================

function renderQuiz(quizQuestions) {
    elements.quizContainer.innerHTML = '';
    state.quizScore = 0;
    state.answeredQuestions = 0;
    elements.quizScoreBadge.classList.add('hidden');
    elements.resetQuizBtn.classList.add('hidden');

    quizQuestions.forEach((q, qIndex) => {
        const quizItem = document.createElement('div');
        quizItem.className = 'quiz-item';
        quizItem.dataset.questionIndex = qIndex;

        // Question HTML
        const questionEl = document.createElement('div');
        questionEl.className = 'quiz-question';
        questionEl.innerHTML = `<span class="question-num">Q${qIndex + 1}.</span> <span>${escapeHTML(q.question)}</span>`;
        quizItem.appendChild(questionEl);

        // Options Grid HTML
        const optionsEl = document.createElement('div');
        optionsEl.className = 'quiz-options';

        q.options.forEach((opt, oIndex) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.type = 'button';
            
            const letter = String.fromCharCode(65 + oIndex); // A, B, C, D
            btn.innerHTML = `<span class="option-letter">${letter}</span> <span>${escapeHTML(opt)}</span>`;
            
            btn.addEventListener('click', () => handleQuizOptionClick(qIndex, oIndex, q.answerIndex, q.explanation, quizItem));
            optionsEl.appendChild(btn);
        });

        quizItem.appendChild(optionsEl);

        // Explanation Placeholder (hidden by default)
        const explanationEl = document.createElement('div');
        explanationEl.className = 'quiz-explanation hidden';
        quizItem.appendChild(explanationEl);

        elements.quizContainer.appendChild(quizItem);
    });
}

function handleQuizOptionClick(qIndex, oIndex, correctIndex, explanation, quizItem) {
    const options = quizItem.querySelectorAll('.option-btn');
    const explanationEl = quizItem.querySelector('.quiz-explanation');

    // 1. Highlight clicked answer and correctness
    const isCorrect = oIndex === correctIndex;
    
    options.forEach((btn, index) => {
        // Disable all buttons for this question
        btn.disabled = true;

        if (index === oIndex) {
            if (isCorrect) {
                btn.classList.add('selected-correct');
            } else {
                btn.classList.add('selected-incorrect');
            }
        }
        
        // Show correct option if user got it wrong
        if (index === correctIndex && !isCorrect) {
            btn.classList.add('correct-answer-reveal');
        }
    });

    if (isCorrect) {
        state.quizScore++;
    }

    state.answeredQuestions++;

    // 2. Show Explanation
    explanationEl.innerHTML = `<strong>${isCorrect ? '<i class="fa-solid fa-circle-check text-success"></i> Correct!' : '<i class="fa-solid fa-circle-xmark text-error"></i> Incorrect.'}</strong> ${escapeHTML(explanation)}`;
    explanationEl.classList.remove('hidden');

    // 3. Update Score Display
    elements.currentScore.textContent = state.quizScore;
    elements.quizScoreBadge.classList.remove('hidden');

    // 4. Show Reset button if all answered
    if (state.answeredQuestions === 5) {
        elements.resetQuizBtn.classList.remove('hidden');
        elements.resetQuizBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        if (state.quizScore === 5) {
            showToast('Perfect score! Keep up the brilliant work! 🎉', 'success');
        } else {
            showToast(`Quiz completed! You scored ${state.quizScore}/5`, 'info');
        }
    }
}

// Reset quiz state to re-try
function resetQuiz() {
    if (!state.generatedData || !state.generatedData.quiz) return;
    renderQuiz(state.generatedData.quiz);
    showToast('Quiz reset. Try again!', 'info');
}

// ==========================================================================
// ACTIONS (COPY TO CLIPBOARD / TOASTS)
// ==========================================================================

// Copy all structured text content to clipboard
function copyNotesToClipboard() {
    if (!state.generatedData) return;

    const { shortNotes, keyPoints, summary } = state.generatedData;
    
    // Build raw text string
    let text = `STUDY NOTES: ${state.currentTopic.toUpperCase()}\n\n`;
    
    text += `--- SHORT NOTES ---\n${shortNotes}\n\n`;
    
    text += `--- KEY POINTS ---\n`;
    keyPoints.forEach(p => {
        text += `• ${p}\n`;
    });
    text += `\n`;
    
    text += `--- EXECUTIVE SUMMARY ---\n${summary}\n`;

    navigator.clipboard.writeText(text).then(() => {
        showToast('Notes copied to clipboard!', 'success');
    }).catch(err => {
        console.error('Copy failed:', err);
        showToast('Failed to copy to clipboard.', 'error');
    });
}

// Custom Toast notification system
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-exclamation';
    if (type === 'info') iconClass = 'fa-circle-info';
    
    toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
    
    elements.toastContainer.appendChild(toast);
    
    // Auto-remove toast after 4s
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 4000);
}
