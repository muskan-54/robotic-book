# Implementation Plan: Physical AI & Humanoid Robotics Educational Book

**Branch**: `001-robotics-book` | **Created**: 2025-12-16 | **Spec**: `specs/001-robotics-book/spec.md`
**Input**: Feature specification from `/specs/001-robotics-book/spec.md`

## Summary

Build a comprehensive Docusaurus-based educational book on Physical AI and Humanoid Robotics (13 chapters across 4 modules: ROS 2, Gazebo, NVIDIA Isaac, Vision-Language-Action) with an integrated RAG ChatBot powered by FastAPI, Neon Postgres, and Qdrant. Support user authentication via better-auth with content personalization and Urdu translation as bonus features. Deploy to GitHub Pages with separate FastAPI backend for ChatBot.

## Technical Context

**Language/Version**: JavaScript/TypeScript (Docusaurus frontend), Python 3.11+ (FastAPI backend)
**Primary Dependencies**:
- Frontend: Docusaurus v3, React, MDX for interactive content
- Backend: FastAPI, LangChain (or LLamaIndex), OpenAI API, better-auth
- Storage: Neon Serverless Postgres, Qdrant Cloud for vector embeddings
- Deployment: GitHub Pages (frontend), Cloud platform (FastAPI backend, e.g., Railway, Render, AWS Lambda)

**Storage**: Neon Serverless Postgres (relational: users, chapters, interactions) + Qdrant Cloud (vector embeddings for semantic search)
**Testing**:
- Frontend: Jest, React Testing Library (component and integration tests)
- Backend: Pytest with FastAPI TestClient (unit and integration tests)
- E2E: Playwright for ChatBot and authentication flows

**Target Platform**: Web (responsive for desktop/tablet; mobile support not required)
**Project Type**: Web application (frontend: static Docusaurus site → GitHub Pages; backend: FastAPI → cloud deployment)

**Performance Goals**:
- ChatBot response latency: <3 seconds (95th percentile)
- Book page load: <2 seconds (cached static content)
- Search/semantic query: <2 seconds for vector embedding + LLM response

**Constraints**:
- ChatBot knowledge limited to book content (no external web search)
- Urdu translation must maintain 95%+ technical accuracy
- Educational clarity prioritized over production optimization (per constitution)
- Code examples must be executable on Ubuntu 22.04 LTS (not Windows-only)
- User data must comply with privacy best practices; no third-party sharing

**Scale/Scope**:
- 13+ chapters, 4 modules
- 50+ code examples (all tested)
- Support for 1000+ concurrent users via serverless architecture
- 3 distinct personalization profiles initially (beginner/intermediate/advanced)
- Urdu translation for 3+ core chapters at launch

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Principles Compliance**:

1. ✅ **I. Spec-Driven Development (SDD)**: Feature fully specified in `/specs/001-robotics-book/spec.md` with user scenarios, requirements, success criteria, and acceptance conditions. Plan aligns with spec; no design contradicts stated requirements.

2. ✅ **II. Educational Clarity**:
   - Code examples required to be clear, well-commented, teaching robotics concepts step-by-step (FR-003)
   - ChatBot responses must maintain educational tone (FR-009)
   - Technical accuracy prioritized for Urdu translation (FR-017)
   - When clarity conflicts with production patterns, clarity wins (e.g., detailed comments over minimal code)

3. ✅ **III. Modular, Self-Contained Components**:
   - Each chapter is independent; students can follow Module 1 without prior modules (FR-002)
   - Code examples do not depend on external chapters (FR-003, FR-004)
   - ChatBot skills do not cascade; each query is stateless (FR-008, FR-009)
   - Deployment idempotent: Docusaurus site static, FastAPI stateless, database handles consistency

**Content Development Standards Compliance**:
- ✅ Each chapter is self-contained with clear learning outcomes and capstone exercises
- ✅ Code examples include full imports, clear naming, and concept explanations (FR-003)
- ✅ ChatBot answers using only book content with chapter references (FR-006, FR-007)

**Development Workflow Alignment**:
- ✅ Phase 0 (Research): Resolve technical unknowns
- ✅ Phase 1 (Design): Data model, API contracts, architecture
- ✅ Phase 2 (Tasks): Break into testable tasks with CI/CD gates
- ✅ Phase 3 (Implementation): Red-Green-Refactor per spec; code + tests together

**GATE RESULT**: ✅ PASS — All three core principles and content standards satisfied. Design can proceed.

## Project Structure

### Documentation (this feature)

```text
specs/001-robotics-book/
├── spec.md              # Feature specification (complete)
├── plan.md              # This file (implementation plan)
├── research.md          # Phase 0: Technical research and decisions
├── data-model.md        # Phase 1: Entity definitions and relationships
├── quickstart.md        # Phase 1: Setup and developer guide
├── contracts/           # Phase 1: OpenAPI and data contracts
│   ├── chatbot-api.openapi.yml
│   ├── auth-api.openapi.yml
│   └── user-schema.json
└── checklists/
    └── requirements.md  # Quality checklist (complete)
```

### Source Code (repository root)

```text
# Frontend: Docusaurus Static Site
docs/
├── intro.md
├── modules/
│   ├── module-1-ros2/
│   │   ├── week-1-foundations.md
│   │   ├── week-2-overview.md
│   │   ├── week-3-architecture.md
│   │   ├── week-4-nodes-topics.md
│   │   └── week-5-python.md
│   ├── module-2-gazebo/
│   │   ├── week-6-setup.md
│   │   ├── week-7-urdf.md
│   │   └── week-8-unity.md
│   ├── module-3-isaac/
│   │   ├── week-9-isaac-sdk.md
│   │   ├── week-10-perception.md
│   │   └── week-11-reinforcement.md
│   └── module-4-vla/
│       ├── week-12-humanoids.md
│       └── week-13-conversational.md
├── sidebars.ts
├── docusaurus.config.ts
└── static/
    └── diagrams/

# Backend: FastAPI ChatBot + Auth
chatbot-backend/
├── app/
│   ├── main.py              # FastAPI app entry point
│   ├── api/
│   │   ├── __init__.py
│   │   ├── chatbot.py       # POST /chat endpoint
│   │   ├── auth.py          # Auth endpoints (signup/signin via better-auth)
│   │   └── chapters.py      # GET /chapters (retrieve chapter content for RAG)
│   ├── models/
│   │   ├── user.py
│   │   ├── chapter.py
│   │   ├── chatbot_interaction.py
│   │   └── code_example.py
│   ├── services/
│   │   ├── rag_service.py   # LangChain/LLamaIndex RAG pipeline
│   │   ├── vector_store.py  # Qdrant integration
│   │   ├── llm_service.py   # OpenAI API wrapper
│   │   └── auth_service.py  # better-auth integration
│   ├── db/
│   │   ├── connection.py    # Neon Postgres connection pool
│   │   └── migrations/      # Alembic database migrations
│   └── config.py            # Environment configuration
├── tests/
│   ├── unit/
│   │   ├── test_rag_service.py
│   │   ├── test_auth_service.py
│   │   └── test_vector_store.py
│   ├── integration/
│   │   ├── test_chatbot_api.py
│   │   ├── test_auth_flow.py
│   │   └── test_personalization.py
│   └── conftest.py
├── requirements.txt
├── .env.example
└── Dockerfile

# Shared schemas
shared/
├── schemas/
│   ├── chapter.schema.json
│   ├── user.schema.json
│   └── chatbot-interaction.schema.json
└── constants/
    └── robotics-terminology.json  # Urdu-English technical terms mapping

# CI/CD and infrastructure
.github/workflows/
├── deploy-docs.yml          # Build and deploy Docusaurus to GitHub Pages
├── deploy-backend.yml       # Deploy FastAPI to cloud platform
├── test-frontend.yml        # Jest + E2E tests
└── test-backend.yml         # Pytest + coverage

infrastructure/
├── docker-compose.yml       # Local dev: PostgreSQL, Qdrant, FastAPI
└── deployment.md            # Cloud deployment guide (Railway, Render, etc.)
```

**Structure Decision**: Web application with separated frontend (static Docusaurus → GitHub Pages) and backend (FastAPI → serverless/containerized cloud). This enables independent scaling, deployment, and allows the book to work offline while ChatBot requires backend connectivity.

## Design Phases

### Phase 0: Research & Technical Resolution

**Objectives**: Resolve technical unknowns, document technology choices, establish development environment.

**Research Tasks**:

1. **RAG Architecture Evaluation**
   - Task: Evaluate LangChain vs. LLamaIndex vs. custom RAG for book-only knowledge
   - Decision factors: Book-specific context handling, snippet-based query support, LLM cost/latency, maintenance burden
   - Output: `research.md` section "RAG Library Choice"

2. **Vector Store Integration (Qdrant)**
   - Task: Research Qdrant Cloud setup, pricing, performance characteristics for 50+ code examples + 13 chapters
   - Decision: Embedding model (OpenAI ada-002, open-source alternative)
   - Output: `research.md` section "Vector Store & Embedding Strategy"

3. **Urdu Translation & Personalization Strategy**
   - Task: Research AI-assisted translation workflow, accuracy benchmarks, human review process
   - Task: Research content personalization patterns (CSS classes, conditional rendering, data-driven variants)
   - Output: `research.md` sections "Urdu Translation Pipeline" and "Personalization Implementation Patterns"

4. **Docusaurus Customization for Authentication & Personalization**
   - Task: Research Docusaurus plugins/swizzling for auth context, theme switching, content variants
   - Task: Evaluate: built-in auth vs. external better-auth integration
   - Output: `research.md` section "Docusaurus Architecture & Auth Integration"

5. **Cloud Deployment Options for FastAPI**
   - Task: Compare Railway, Render, AWS Lambda, Vercel for serverless Python backend
   - Decision factors: Cost, cold start latency (<3s), Neon Postgres integration, ease of deployment
   - Output: `research.md` section "Cloud Deployment Platform Selection"

6. **CI/CD Pipeline for Code Example Testing**
   - Task: Research GitHub Actions workflows to test 50+ code examples on Ubuntu 22.04
   - Task: Define test coverage requirements (syntax validation, execution verification)
   - Output: `research.md` section "Code Example CI/CD Strategy"

**Output Artifact**: `research.md` (comprehensive document resolving all technical unknowns)

### Phase 1: Design & Contracts

**Objectives**: Define data model, API contracts, architecture diagrams, developer quickstart.

**Deliverables**:

1. **Data Model** (`data-model.md`)
   - Entity definitions: User, Chapter, ChatBot Interaction, CodeExample
   - Relationships: User → personalization preferences, Chapter → code examples, interactions → citations
   - Validation rules: Email format, background enum values, Urdu text constraints
   - State management: User auth state, chat conversation history (5-turn context)

2. **API Contracts** (`contracts/`)

   **ChatBot API** (`contracts/chatbot-api.openapi.yml`):
   ```
   POST /api/v1/chat
   - Request: { query: string, user_id?: uuid, language: "en" | "ur", selected_text?: string }
   - Response: { response: string, cited_chapters: [{ id, title, section }], follow_up_suggested: boolean }
   - Error: { code: 400|401|503, message: string }
   ```

   **Auth API** (`contracts/auth-api.openapi.yml`):
   ```
   POST /api/v1/auth/signup
   - Request: { email, password, software_level, robotics_experience, learning_style }
   - Response: { user_id, email, token, preferences }

   POST /api/v1/auth/signin
   - Request: { email, password }
   - Response: { user_id, token, preferences }

   GET /api/v1/auth/user
   - Response: { user_id, email, background, preferences, personalization_enabled }
   ```

   **Chapters API** (`contracts/chapters-api.openapi.yml`):
   ```
   GET /api/v1/chapters
   - Response: [{ id, module_id, week, title, content_en, content_urdu, variants }]

   GET /api/v1/chapters/{id}
   - Response: { id, module_id, week, title, content, code_examples: [{ code, description }] }
   ```

3. **Architecture Diagram** (included in quickstart.md)
   - Frontend: Docusaurus + React + MDX for interactive content
   - Backend: FastAPI + middleware for auth, CORS, logging
   - Database: Neon Postgres (relational) + Qdrant (vector store)
   - Services: LangChain RAG pipeline, OpenAI LLM, better-auth, markdown parser

4. **Developer Quickstart** (`quickstart.md`)
   - Local setup: Docker Compose (Postgres + Qdrant), environment variables, dependencies
   - Book development: MDX syntax for interactive examples, code block format, front-matter structure
   - ChatBot testing: curl examples for /chat endpoint, vector embedding verification
   - Deployment checklist: GitHub Actions workflow setup, environment secrets, monitoring

5. **Schemas** (`contracts/`)
   - `chapter.schema.json`: Chapter structure, metadata, personalization variants
   - `user.schema.json`: User profile, background, preferences
   - `chatbot-interaction.schema.json`: Query, response, citations, language
   - `robotics-terminology.json`: Urdu-English technical glossary for consistent translation

**Constitution Re-Check** (Post-Phase 1):
- ✅ Data model enforces modular components (chapters independent, ChatBot stateless)
- ✅ API contracts support educational clarity (response includes detailed explanations + references)
- ✅ Architecture supports SDD (spec → plan → contracts → implementation)

**Output Artifacts**: `data-model.md`, `contracts/` directory, `quickstart.md`

### Phase 2: Task Breakdown (via `/sp.tasks`)

**Objectives**: Convert architecture into actionable, testable tasks.

**Task Categories**:

1. **Infrastructure & Setup** (Foundation)
   - Set up Neon Postgres with schema migrations
   - Configure Qdrant Cloud, verify connection, test embeddings
   - Set up GitHub Actions workflows for CI/CD
   - Create Docker Compose for local development

2. **Backend Core** (ChatBot & Auth)
   - Implement FastAPI app scaffold with middleware (auth, CORS, logging)
   - Build RAG service (LangChain integration with book embeddings)
   - Implement /api/v1/chat endpoint with OpenAI LLM
   - Implement /api/v1/auth endpoints (signup/signin/user profile)
   - Write integration tests for ChatBot accuracy and latency

3. **Database & Models**
   - Create Postgres schema (users, chapters, interactions, code_examples)
   - Implement SQLAlchemy models and migrations
   - Seed database with chapter metadata (13 chapters, 4 modules)
   - Create Qdrant collections for vector embeddings

4. **Frontend Content** (Book Chapters)
   - Convert 13 course modules into MDX chapters (Weeks 1-13)
   - Write 50+ code examples with tests (verify executable on Ubuntu 22.04)
   - Create diagrams for ROS 2, Gazebo, Isaac, VLA concepts
   - Add interactive components (ChatBot widget, personalization toggle)

5. **Personalization & Urdu** (Bonus Features)
   - Build content variant system (load chapter variants based on user background)
   - Integrate better-auth for signup/signin UI
   - Implement Urdu translation UI (language toggle)
   - Create Urdu translations for 3+ core chapters
   - Write tests for personalization logic

6. **Deployment & Testing**
   - Deploy Docusaurus to GitHub Pages
   - Deploy FastAPI backend to cloud platform (Railway/Render/Lambda)
   - Run full E2E tests (Playwright): ChatBot queries, auth flow, personalization
   - Verify code examples run on Ubuntu 22.04 in CI/CD
   - Performance testing: latency benchmarks, accessibility score (WAVE/Lighthouse)

**Output Artifact**: `tasks.md` (generated by `/sp.tasks` command; not created by `/sp.plan`)

## Success Gates

✅ **Phase 0 Complete**: All NEEDS CLARIFICATION markers resolved in `research.md`
✅ **Phase 1 Complete**: All API contracts defined, data model finalized, quickstart documented
✅ **Phase 2 Complete**: All tasks generated with clear acceptance criteria and test cases
✅ **Phase 3 Ready**: Implementation ready to begin with spec-driven, test-driven workflow

## Notes

- **No Deadline**: As requested, no deadline constraints added to plan (evaluation by user/stakeholders separately)
- **Modularity**: Each phase produces self-contained artifacts; decisions in Phase 0 inform Phase 1 without rework
- **Educational Focus**: Design prioritizes clarity (detailed comments, references) over production optimization per constitution
- **Incremental Features**: Base functionality (book + ChatBot) takes priority; personalization and Urdu translation as post-launch features
- **Testing Strategy**: CI/CD gates enforce code example executability; ChatBot accuracy tested against 50+ representative queries; accessibility automated
