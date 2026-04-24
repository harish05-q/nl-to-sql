# ⚡ QueryMind: Natural Language to SQL

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat&logo=next.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=flat&logo=tailwind-css)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=flat&logo=typescript)
![Groq API](https://img.shields.io/badge/LLM-Groq_llama--3.3-orange?style=flat)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat&logo=sqlite)

QueryMind is a full-stack, AI-powered application that seamlessly converts natural language questions into accurate, production-ready SQL queries. It introspection the database schema to generate perfectly targeted SQL, validates the queries to prevent destructive changes, explicitly executes them against the database, and displays the results in a beautiful, highly-responsive UI.

## 🌟 Key Features

- **🧠 Smart AI Query Generation:** Translates plain English into optimized SQL queries utilizing the blistering fast Groq API (`llama-3.3-70b-versatile`).
- **📖 Dynamic Schema Awareness:** Instantly reads and feeds your exact database schema (Tables, Columns, Relationships) to the language model for absolute query accuracy.
- **🛡️ Multi-layered Security Validation:** Read-only mode rigorously enforced. Destructive statements (`DROP`, `DELETE`, `UPDATE`) and SQL injection patterns are caught. Queries are auto-patched with `LIMIT` clauses to prevent memory exhaustion.
- **🔄 Auto-Correction Retries:** If the AI hallucinates, the internal query validator kicks the query back detailing the error, allowing the AI to silently fix it before executing.
- **💬 Conversational Memory:** Iteratively refine your questions contextually. Ask a question, and follow it up naturally (e.g., *“Show all users.”* → *“Now show only those from Japan.”*).
- **🎨 Premium UI / Dashboard:** A gorgeous three-pane setup mimicking elite developer tools (Stripe/Linear aesthetics). Features dark-mode glassmorphism panels, SQL syntax highlighting, smooth animations, and query execution timing.
- **📂 One-Click CSV Export:** Pull result data out of the system cleanly for external data analysis.

## 🛠️ Technology Stack

- **Frontend:** Next.js 15 (App Router), React, Tailwind CSS 4
- **Backend:** Next.js API Routes (Node.js)
- **Database Layer:** SQLite (`better-sqlite3`) — *easily swappable for PostgreSQL in production*
- **AI Processing:** Groq API SDK (OpenAI compatibility layer)
- **Styling/UI & Icons:** Vanilla CSS / Framer Motion inspirations + Lucide React

## 🚀 Getting Started

### 1. Requirements
Ensure you have **Node.js** (v20+) installed. You will also need a **Groq API Key**. You can grab one for free at the [Groq Console](https://console.groq.com/).

### 2. Clone & Install dependencies
```bash
git clone https://github.com/yourusername/querymind.git
cd querymind
npm install
```

### 3. Environment Variables
Create a `.env.local` file at the root of the project:
```env
# Groq API Configuration
GROQ_API_KEY=gsk_your_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

### 4. Run the Development Server
```bash
npm run dev
```
Navigate to `http://localhost:3000`.

*Note: On your very first run, QueryMind establishes a local `demo.db` SQLite database and automatically seeds it with comprehensive fake data (Users, Products, Orders) spanning several international countries with interconnected foreign keys, allowing you to instantly begin querying without manual database setup.*

## 🔒 Security Posture

1. **Introspection Protection:** Only passes the explicit structure of the database strictly as stringified metadata.
2. **Regex Query Gating:** Pre-execution regex checking scans generated queries for injection attempts and DML/DDL commands.
3. **Execution Guardrails:** Injected automatic row limitations (`LIMIT 100`).
4. **Rate Limiting:** Local short-term temporary blockades built-in against session IDs.

## ☁️ Deployment instructions

For hobby or testing purposes, wait until database modifications are minimal before attempting to launch serverlessly.

> **Warning for Vercel/Serverless Users:** 
> Serverless platforms like Vercel have ephemeral disk systems. SQLite is an on-disk database. Out-of-the-box, the SQLite `demo.db` will reset frequently.
> **For Production:** Swap `better-sqlite3` out for `pg`/`postgres` and utilize a remote Postgres Database (e.g., Supabase, Neon) within `src/lib/db/connection.ts`. Your prompt templates inside `src/lib/ai/prompt-templates.ts` are already extremely compatible with PostgreSQL architecture.

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
