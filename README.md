# DataQuery Co-Pilot: Intelligent SQL & DAX Assistant

## 🚀 Overview
DataQuery Co-Pilot is a sophisticated, AI-driven assistant designed to bridge the gap between complex database schemas and actionable insights. Built with a focus on data professionals, business analysts, and developers, this application provides a seamless, terminal-like interface for generating, optimizing, and understanding SQL and DAX (Data Analysis Expressions) queries.

In the modern data landscape, the ability to quickly translate business questions into technical queries is a critical skill. DataQuery Co-Pilot leverages the power of advanced Large Language Models (LLMs) to provide real-time assistance, ensuring that users can focus on the "what" and "why" of their data, while the AI handles the "how."

## 🧠 Why This Topic?
The choice to build a Data Query Assistant stems from the increasing complexity of data environments. As organizations move towards data-driven decision-making, the demand for SQL and DAX expertise has skyrocketed. However, several challenges persist:

1.  **Schema Complexity:** Modern databases often contain hundreds of tables with intricate relationships. Remembering every join condition and column name is nearly impossible.
2.  **Syntax Nuances:** SQL dialects (PostgreSQL, T-SQL, MySQL) and DAX have subtle differences that can lead to errors or inefficient queries.
3.  **Contextual Memory:** Traditional query editors lack the ability to "remember" previous interactions or specific user preferences, leading to repetitive explanations.
4.  **Accessibility:** Many business stakeholders have valuable questions but lack the technical syntax to extract the answers themselves.

DataQuery Co-Pilot addresses these pain points by providing an intelligent layer that understands the schema context, remembers user preferences through a custom memory system, and offers a specialized focus on the two most prominent query languages in the industry.

## ✨ Key Features
-   **Terminal-Inspired Interface:** A clean, focused chat environment that minimizes distractions and emphasizes the code.
-   **Schema-Aware Intelligence:** The AI is injected with the full database schema context, allowing it to suggest accurate table joins and column references.
-   **Contextual Memory System:** A custom-built hook-based memory system that allows the AI to "learn" and "persist" facts about the user's environment across sessions.
-   **SQL & DAX Specialization:** Optimized system prompts ensure the AI provides high-quality, performant code snippets for both relational databases and Power BI/Analysis Services environments.
-   **Real-time Schema Viewer:** An integrated sidebar that allows users to browse their database structure and manage learned memories simultaneously.
-   **Multilingual Support:** Choose from English, Mandarin Chinese, Hindi, Spanish, or French. The bot will respond in your selected language regardless of the input language.
-   **Voice-to-Query with AI Refinement:** Natural language input via microphone with manual start/stop control and automatic AI-driven transcript cleaning.
-   **Query Execution Engine:** Run generated SQL queries directly in the browser against a mock dataset using `alasql`.
-   **Syntax Highlighting:** Beautifully rendered code blocks for SQL and DAX using `react-syntax-highlighter`.
-   **Markdown Support:** Rich text rendering for explanations and documentation using `react-markdown`.

## 🏗️ Project Architecture
The application is built using a modern, performant stack designed for scalability and developer experience:

-   **Frontend Framework:** [React 19](https://react.dev/) - Utilizing the latest features for efficient rendering and state management.
-   **Build Tool:** [Vite](https://vitejs.dev/) - Providing an ultra-fast development environment and optimized production builds.
-   **Styling:** [Tailwind CSS 4.0](https://tailwindcss.com/) - Leveraging utility-first CSS for a highly customizable and responsive design.
-   **AI Integration:** [@google/genai](https://www.npmjs.com/package/@google/genai) - The official SDK for interacting with Google's Gemini models.
-   **Animations:** [Motion](https://motion.dev/) - For smooth transitions and a polished user interface.
-   **Icons:** [Lucide React](https://lucide.dev/) - A consistent and beautiful icon set.

### 📁 Directory Structure
```text
/src
├── components/          # Reusable UI components
│   ├── chat/            # Chat-specific components (Input, MessageList, etc.)
│   ├── schema/          # Schema viewer and memory management
│   └── ui/              # Base UI elements (Buttons, Cards, etc.)
├── data/                # Static data and system prompts
├── hooks/               # Custom React hooks
│   ├── useChat.ts       # Manages chat history and AI interaction
│   ├── useSchema.ts     # Manages database schema state
│   └── useMemory.ts     # Manages contextual memory facts
├── services/            # (Optional) External service integrations
├── utils/               # Utility functions and API helpers
│   ├── api.ts           # Core Gemini API integration logic
│   └── cn.ts            # Tailwind class merging utility
├── App.tsx              # Main application layout and state
├── main.tsx             # Application entry point
├── types.ts             # Global TypeScript definitions
└── index.css            # Global styles and Tailwind imports
```

## 🧩 Detailed Component Breakdown

### 1. Chat Interface (`/src/components/chat`)
The chat interface is the heart of the application. It features a responsive message list that supports both user and AI messages.
-   **`ChatMessage.tsx`**: Renders individual messages with support for Markdown and syntax-highlighted code blocks.
-   **`ChatInput.tsx`**: A terminal-style input field with a custom `>_` prompt and pulse animation. It handles auto-resizing and keyboard shortcuts (Shift+Enter for new lines).

### 2. Schema Viewer (`/src/components/schema`)
The sidebar provides a structural view of the database.
-   **`SchemaViewer.tsx`**: Displays a list of tables and their columns, including primary and foreign key indicators.
-   **`MemoryManager.tsx`**: Allows users to view and delete "learned" facts that the AI uses for context.

### 3. Voice & Multilingual Features
-   **Voice-to-Query:** Uses the Web Speech API for real-time transcription. It features a manual start/stop mechanism to ensure the user has full control over the recording duration.
-   **AI Refinement:** After a voice recording is stopped, the transcript is sent to a specialized Gemini prompt that cleans up noise, corrects transcription errors, and ensures the query is logical before it's even sent to the main chat.
-   **Language Mapping:** The speech recognition language (`recognition.lang`) is dynamically mapped to the user's selected interface language (e.g., `hi-IN` for Hindi, `es-ES` for Spanish).

### 4. Query Execution Engine
-   **In-Browser Execution:** Uses `alasql` to create a virtual database in the browser.
-   **Mock Dataset:** Pre-populated with sample data for `Customers`, `Transactions`, and `Loan_Accounts` to allow for immediate testing of generated SQL.
-   **Interactive Results:** A "Run" button appears on SQL code blocks, which executes the query and displays results in a formatted table with execution time and row counts.

### 5. UI Components (`/src/components/ui`)
Base components built with Tailwind CSS and Motion for a consistent look and feel.
-   **`Button.tsx`**: A versatile button component with multiple variants (primary, ghost, icon).
-   **`Card.tsx`**: Standard container for grouping related information.

## 🛠️ Custom Hooks & Logic

### `useChat.ts`
This hook manages the state of the conversation. It handles sending messages to the AI, managing the loading state, and updating the message history. It integrates directly with the `sendMessageToAI` utility.

### `useSchema.ts`
Manages the mock database schema. In a production environment, this could be replaced with an API call to a live database metadata service. It provides the AI with the necessary context to understand table relationships.

### `useMemory.ts`
Implements a simple but effective memory system. When the AI identifies a fact that should be remembered (e.g., "The user prefers PostgreSQL syntax"), it can be stored here and injected into future prompts.

## 🤖 AI Models & Prompt Engineering
The core intelligence is powered by **Gemini 3.1 Pro Preview**.

### System Prompt Strategy
The application uses a sophisticated `SYSTEM_PROMPT` that defines the AI's persona as a "Senior Data Architect." Key instructions include:
-   **Dialect Awareness:** Defaulting to standard SQL but adapting to user preferences.
-   **Performance Focus:** Always suggesting optimized queries (e.g., avoiding `SELECT *`).
-   **Schema Adherence:** Only using tables and columns defined in the provided context.
-   **Memory Integration:** Actively using stored memories to personalize responses.

### Context Injection
Every request to the AI includes:
1.  The full conversation history.
2.  The current database schema (tables, columns, keys).
3.  The list of stored user memories.

## 🎨 Styling & UI/UX Philosophy
The design follows a "Technical Professional" aesthetic:
-   **Color Palette:** Deep zincs and emerald accents for a focused, high-contrast environment.
-   **Typography:** Inter for UI elements and JetBrains Mono for code and terminal prompts.
-   **Responsive Design:** A mobile-first approach ensuring the tool is usable on tablets and smaller screens.
-   **Motion:** Subtle entrance animations for messages and sidebar transitions to provide visual feedback without being distracting.

## ⚙️ Setup Instructions

### Prerequisites
-   [Node.js](https://nodejs.org/) (v18 or higher recommended)
-   An API Key from [Google AI Studio](https://aistudio.google.com/)

### Installation
1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/dataquery-copilot.git
    ```
2.  Navigate to the project directory:
    ```bash
    cd dataquery-copilot
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```

### Configuration
1.  Create a `.env` file in the root directory.
2.  Add your Gemini API Key:
    ```env
    API_KEY=your_gemini_api_key_here
    ```

## 🚀 How to Run
To start the development server:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

To build for production:
```bash
npm run build
```

## 📝 Troubleshooting
-   **API Key Errors:** Ensure your `API_KEY` is correctly set in the `.env` file or environment variables.
-   **Build Failures:** Check that you are using a compatible Node.js version and that all dependencies are installed.
-   **Flickering UI:** This can sometimes happen with HMR; a simple page refresh usually resolves it.

## 🗺️ Future Roadmap
-   **Live DB Connectors:** Support for PostgreSQL, MySQL, and SQL Server connections.
-   **Advanced DAX Debugger:** Visualizing the filter context for complex DAX measures.
-   **Collaborative Mode:** Share schemas and memories with a team.

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request or open an issue for any bugs or feature requests.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

