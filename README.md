# StudySpark - AI Study Notes Generator

StudySpark is a complete, modern, and highly responsive web application that generates structured study materials and interactive self-assessment quizzes using the power of the Google Gemini API. 

Simply enter any learning topic (e.g., *Photosynthesis*, *Mitosis vs Meiosis*, *TCP/IP Protocol*), and StudySpark will immediately deliver organized short notes, essential key highlights, an interactive 5-question MCQ quiz with explanations, and a high-level summary.

---

## 🚀 Features

- **Topic-Based Generation:** Feed the generator any subject, from history to computer networks.
- **Structured Materials:** Generates content broken down into:
  1. **Short Notes:** Easy-to-read explanations using markdown formatting.
  2. **Key Points:** Interactive list items pointing out critical facts.
  3. **Executive Summary:** A 2-3 sentence overview highlighting the takeaways.
  4. **Self-Assessment Quiz:** Exactly 5 multiple-choice questions with real-time scoring, custom state highlights (green for correct, red for incorrect), and instant explanations.
- **Modern Glassmorphic UI:** A visually stunning backdrop blur interface with smooth animations, glow effects, hover interactions, and polished loading states.
- **Light & Dark Theme Toggle:** Fully custom style themes tailored for both daytime studying and night-owl sessions.
- **Copy & Print Support:** Export study notes quickly via direct clipboard copy or native print-friendly CSS.
- **Local API Key Storage:** Safe and direct connection using the client-side browser `localStorage` — no external backend proxy required.

---

## 🛠️ Installation & Setup

StudySpark is designed as a lightweight client-side application. Follow these simple steps to run it locally:

1. **Download / Clone the Repository:**
   Save the project folder containing the files:
   - `index.html`
   - `style.css`
   - `script.js`

2. **Open the Application:**
   Double-click the `index.html` file to open it directly in your web browser, or serve it using any local static web server (such as Live Server in VS Code, Python's HTTP server, or Nginx).

---

## 🔑 How to Add a Gemini API Key

To generate study notes, you will need a Google Gemini API Key. Follow these instructions:

1. **Get an API Key:**
   - Go to [Google AI Studio](https://aistudio.google.com/).
   - Sign in with your Google account.
   - Click the **"Get API Key"** button.
   - Create a new API Key (free tier available).

2. **Configure StudySpark:**
   - Open StudySpark in your browser.
   - Click on the key icon (**API Settings**) in the top right corner of the header, or click the **"Set Key"** button on the configuration banner.
   - Paste your copied Gemini API Key into the input field.
   - Click **"Save Changes"**.
   - The key is saved securely inside your browser's `localStorage` and will persist for future visits.

---

## 📸 Screenshots

*A view of the main workspace inside StudySpark.*

### Dark Mode (Default)
![Dark Mode Dashboard Preview](https://raw.githubusercontent.com/google/generative-ai-js/main/docs/images/default_thumbnail.png)

*(Note: Replace with local screenshots or media once deployed.)*

### Light Mode Theme
![Light Mode Dashboard Preview](https://raw.githubusercontent.com/google/generative-ai-js/main/docs/images/default_thumbnail.png)

---

## 💻 Tech Stack

- **Markup:** Semantic HTML5
- **Styling:** Vanilla CSS3 (CSS Variables, Flexbox, CSS Grid, Glassmorphism, Keyframe animations)
- **Logic:** Vanilla JavaScript (ES6+, Fetch API, LocalStorage API, custom light-weight Markdown Parser)
- **API Engine:** Google Gemini 2.5 Flash API
