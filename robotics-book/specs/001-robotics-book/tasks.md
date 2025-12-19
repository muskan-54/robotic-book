# Tasks: Physical AI & Humanoid Robotics Educational Book

**Input**: Design documents from `/specs/001-robotics-book/`
**Prerequisites**: spec.md (user stories), plan.md (tech stack, structure), research.md (technical decisions)

**Tests**: No automated tests specified (educational book with manual QA focus)

**Organization**: Tasks organized by user story (US1-US6) to enable independent implementation and parallel development.

**Path Conventions**:
- Frontend: `docs/` (Docusaurus MDX chapters)
- Backend: `chatbot-backend/` (FastAPI)
- Shared: `shared/` (schemas, constants)
- CI/CD: `.github/workflows/` (GitHub Actions)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, repository structure, build tooling

- [x] T001 Create Docusaurus project structure in `docs/` with sidebar, module navigation, and MDX setup
- [x] T002 Initialize FastAPI backend project in `chatbot-backend/` with dependencies (FastAPI, SQLAlchemy, LangChain, pydantic)
- [ ] T003 [P] Set up PostgreSQL schema migrations in `chatbot-backend/db/migrations/` using Alembic
- [ ] T004 [P] Configure GitHub Actions workflows in `.github/workflows/` for build, test, and deploy
- [x] T005 Create `.env.example` and environment configuration loader in `chatbot-backend/config.py`
- [x] T006 Set up Docker and Docker Compose in `infrastructure/docker-compose.yml` for local dev (Postgres, Qdrant, FastAPI)
- [ ] T007 [P] Initialize shared schemas in `shared/schemas/` (chapter.schema.json, user.schema.json, interaction.schema.json)
- [ ] T008 Create robotics terminology glossary in `shared/constants/robotics-terminology.json` (Urdu-English technical terms)

**Checkpoint**: ✅ Project structure ready - can proceed to foundational phase

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before any user story implementation

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T009 Create Neon Postgres connection pool in `chatbot-backend/db/connection.py` with retry logic
- [ ] T010 [P] Implement SQLAlchemy base models in `chatbot-backend/app/models/base.py` (timestamps, UUID primary keys)
- [ ] T011 [P] Set up FastAPI app scaffold with middleware in `chatbot-backend/app/main.py` (CORS, auth, logging, error handling)
- [ ] T012 Implement better-auth integration service in `chatbot-backend/app/services/auth_service.py` with user session management
- [ ] T013 Create User, Chapter, ChatBotInteraction, CodeExample database models in `chatbot-backend/app/models/`
- [ ] T014 Set up Qdrant Cloud connection and collection initialization in `chatbot-backend/app/services/vector_store.py`
- [ ] T015 Implement LangChain RAG pipeline service in `chatbot-backend/app/services/rag_service.py` with document loader and retriever
- [ ] T016 Create OpenAI API wrapper service in `chatbot-backend/app/services/llm_service.py` for GPT-4o-mini calls
- [ ] T017 [P] Implement API route scaffolds in `chatbot-backend/app/api/chatbot.py`, `auth.py`, `chapters.py` (placeholder endpoints)
- [ ] T018 Seed database with chapter metadata (13 chapters, 4 modules, week numbers) from `docs/` into Postgres
- [ ] T019 Create chapter content embeddings pipeline in `chatbot-backend/scripts/embed_chapters.py` (extract → split → embed → upload to Qdrant)

**Checkpoint**: ✅ All foundational infrastructure in place - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Student Learns ROS 2 Fundamentals (Priority: P1)

**Goal**: Students can read Module 1 (ROS 2 Fundamentals) and run working ROS 2 code examples

**Independent Test**: Student reads Module 1 chapters (Weeks 1-5), runs ROS 2 node code example, node publishes to a topic successfully

### 3.1: Write ROS 2 Content

- [ ] T020 [P] [US1] Write Chapter: Week 1 Introduction to Physical AI in `docs/modules/module-1-ros2/week-1-foundations.md`
- [ ] T021 [P] [US1] Write Chapter: Week 2 Humanoid Robotics Overview in `docs/modules/module-1-ros2/week-2-overview.md`
- [ ] T022 [P] [US1] Write Chapter: Week 3 ROS 2 Architecture in `docs/modules/module-1-ros2/week-3-architecture.md` with Node/Topic/Service diagrams
- [ ] T023 [P] [US1] Write Chapter: Week 4 ROS 2 Nodes and Topics in `docs/modules/module-1-ros2/week-4-nodes-topics.md`
- [ ] T024 [P] [US1] Write Chapter: Week 5 Building ROS 2 Packages with Python in `docs/modules/module-1-ros2/week-5-python.md`

### 3.2: Add ROS 2 Code Examples

- [ ] T025 [P] [US1] Create ROS 2 example: Simple node publisher in `docs/modules/module-1-ros2/examples/simple_publisher.py` with test verification
- [ ] T026 [P] [US1] Create ROS 2 example: Node subscriber in `docs/modules/module-1-ros2/examples/simple_subscriber.py`
- [ ] T027 [P] [US1] Create ROS 2 example: Topic communication pattern in `docs/modules/module-1-ros2/examples/topic_communication.py`
- [ ] T028 [P] [US1] Create ROS 2 example: Service client/server in `docs/modules/module-1-ros2/examples/service_example.py`
- [ ] T029 [US1] Add Gazebo setup overview chapter in `docs/modules/module-1-ros2/week-6-simulation-intro.md` (bridge to Module 2)

### 3.3: Build Docusaurus Frontend for Module 1

- [ ] T030 [US1] Configure sidebar navigation in `docs/sidebars.ts` for Module 1 chapters (Weeks 1-5)
- [ ] T031 [US1] Set up Docusaurus module landing page in `docs/modules/module-1-ros2/index.md` with learning outcomes
- [ ] T032 [P] [US1] Create Docusaurus MDX components for code examples in `docs/src/components/CodeExample.tsx`
- [ ] T033 [US1] Deploy Module 1 to GitHub Pages via GitHub Actions workflow `deploy-docs.yml`

### 3.4: Verify Module 1 Works

- [ ] T034 [US1] Test all ROS 2 code examples in CI/CD pipeline (GitHub Actions) on Ubuntu 22.04 with ROS 2 installed
- [ ] T035 [US1] Verify Module 1 page load time <2 seconds and accessibility score >85% (Lighthouse)

**Checkpoint**: ✅ US1 Complete - Students can learn ROS 2 fundamentals with working code examples

---

## Phase 4: User Story 2 - Student Simulates a Robot in Gazebo (Priority: P1)

**Goal**: Students can read Module 2 (Gazebo Simulation) and set up a humanoid robot in Gazebo

**Independent Test**: Student reads Module 2, downloads URDF example, imports into Gazebo, applies forces, robot moves realistically

### 4.1: Write Gazebo Content

- [x] T036 [P] [US2] Create Module 2 directory structure in `docs/module2/` with all week chapters
- [x] T036a [US2] Write Chapter: Week 6 Gazebo Setup and Installation in `docs/module2/gazebo-setup.md`
- [x] T037 [P] [US2] Write Chapter: Week 7 URDF and Robot Description in `docs/module2/urdf-robots.md` with format examples
- [x] T038 [P] [US2] Write Chapter: Week 8 Physics Simulation and Sensor Simulation in `docs/module2/physics-sensors.md`

### 4.2: Add Gazebo Code Examples & Assets

- [ ] T039 [P] [US2] Create URDF example: Simple 2-DOF robot in `docs/modules/module-2-gazebo/examples/simple_robot.urdf`
- [ ] T040 [P] [US2] Create URDF example: Humanoid skeleton in `docs/modules/module-2-gazebo/examples/humanoid_base.urdf` (from course materials)
- [ ] T041 [P] [US2] Create Gazebo world file example in `docs/modules/module-2-gazebo/examples/robot_world.world` (ground plane, lighting)
- [ ] T042 [US2] Create Python script to launch Gazebo with humanoid URDF in `docs/modules/module-2-gazebo/examples/launch_simulation.py`
- [ ] T043 [US2] Create interactive Gazebo demo guide in `docs/modules/module-2-gazebo/week-8-interactive-demo.md` with cloud simulation link

### 4.3: Build Docusaurus Frontend for Module 2

- [ ] T044 [US2] Update sidebar in `docs/sidebars.ts` to include Module 2 chapters (Weeks 6-8)
- [ ] T045 [US2] Create Module 2 landing page in `docs/modules/module-2-gazebo/index.md` with learning outcomes
- [ ] T046 [US2] Create URDF syntax highlighter component in `docs/src/components/URDFViewer.tsx` for XML examples
- [ ] T047 [US2] Deploy Module 2 to GitHub Pages

### 4.4: Verify Module 2 Works

- [ ] T048 [US2] Test all URDF examples for XML validity and syntax
- [ ] T049 [US2] Test Gazebo launch scripts on Ubuntu 22.04 with Gazebo installed (or cloud simulation)

**Checkpoint**: ✅ US2 Complete - Students can simulate robots in Gazebo with realistic physics

---

## Phase 5: User Story 3 - Student Learns NVIDIA Isaac and AI-Powered Perception (Priority: P2)

**Goal**: Students understand computer vision, perception pipelines, and NVIDIA Isaac tools

**Independent Test**: Student reads Module 3, runs object detection code, detects objects in simulated images

### 5.1: Write NVIDIA Isaac Content

- [ ] T050 [P] [US3] Write Chapter: Week 9 NVIDIA Isaac SDK and Sim in `docs/modules/module-3-isaac/week-9-isaac-sdk.md`
- [ ] T051 [P] [US3] Write Chapter: Week 10 AI Perception and Computer Vision in `docs/modules/module-3-isaac/week-10-perception.md`
- [ ] T052 [P] [US3] Write Chapter: Week 11 Reinforcement Learning for Control in `docs/modules/module-3-isaac/week-11-reinforcement.md`

### 5.2: Add Isaac Code Examples

- [ ] T053 [P] [US3] Create perception example: Object detection with YOLO in `docs/modules/module-3-isaac/examples/object_detection.py`
- [ ] T054 [P] [US3] Create perception example: VSLAM localization in `docs/modules/module-3-isaac/examples/vslam_localization.py`
- [ ] T055 [P] [US3] Create RL example: Simple DQN control policy in `docs/modules/module-3-isaac/examples/dqn_policy.py`
- [ ] T056 [US3] Create Isaac Sim launch script in `docs/modules/module-3-isaac/examples/launch_isaac_sim.py` with reference to cloud options

### 5.3: Build Docusaurus Frontend for Module 3

- [ ] T057 [US3] Update sidebar to include Module 3 chapters
- [ ] T058 [US3] Create Module 3 landing page with Isaac platform overview
- [ ] T059 [US3] Create vision diagram component in `docs/src/components/PerceptionPipeline.tsx`

### 5.4: Verify Module 3

- [ ] T060 [US3] Test perception code examples with sample images

**Checkpoint**: ✅ US3 Complete - Students understand AI perception and Isaac tools

---

## Phase 6: User Story 4 - Student Integrates Voice Commands and LLMs (Priority: P2)

**Goal**: Students learn to integrate voice commands and LLMs into robot control (Vision-Language-Action)

**Independent Test**: Student implements voice-to-action pipeline, speaks command, robot responds

### 6.1: Write VLA Content

- [ ] T061 [P] [US4] Write Chapter: Week 12 Humanoid Robot Kinematics in `docs/modules/module-4-vla/week-12-humanoids.md`
- [ ] T062 [P] [US4] Write Chapter: Week 13 Conversational Robotics and Voice Commands in `docs/modules/module-4-vla/week-13-conversational.md`

### 6.2: Add VLA Code Examples

- [ ] T063 [P] [US4] Create voice example: Whisper speech recognition integration in `docs/modules/module-4-vla/examples/speech_recognition.py`
- [ ] T064 [P] [US4] Create LLM example: Natural language to ROS 2 actions in `docs/modules/module-4-vla/examples/nlp_to_actions.py`
- [ ] T065 [P] [US4] Create VLA example: Full voice-to-action pipeline in `docs/modules/module-4-vla/examples/voice_to_action_pipeline.py`
- [ ] T066 [US4] Create capstone project guide in `docs/modules/module-4-vla/capstone-project.md`

### 6.3: Build Docusaurus Frontend for Module 4

- [ ] T067 [US4] Update sidebar to include Module 4 chapters
- [ ] T068 [US4] Create Module 4 landing page with capstone overview
- [ ] T069 [US4] Deploy all modules to GitHub Pages

### 6.4: Verify Module 4

- [ ] T070 [US4] Test VLA code examples with sample voice input

**Checkpoint**: ✅ US4 Complete - Full educational book content deployed (13 chapters)

---

## Phase 7: User Story 5 - Reader Personalizes Content Based on Background (Priority: P3) [Bonus]

**Goal**: Logged-in students can personalize chapter content based on their background

**Independent Test**: Student logs in, selects background, chapter content adjusts emphasis

### 7.1: Implement Content Personalization Backend

- [ ] T071 [US5] Implement user background preferences in Postgres schema: software_level, robotics_experience, learning_style
- [ ] T072 [US5] Create personalization service in `chatbot-backend/app/services/personalization_service.py` to load variants based on user profile
- [ ] T073 [US5] Add GET `/api/v1/chapters/{id}?personalize=true` endpoint in `chatbot-backend/app/api/chapters.py`

### 7.2: Create Content Variants

- [ ] T074 [P] [US5] Create personalization variants for Chapter: Week 3 ROS 2 Architecture (3 variants: beginner/intermediate/advanced) in `docs/modules/module-1-ros2/week-3-architecture.personalization.json`
- [ ] T075 [P] [US5] Create personalization variants for Chapter: Week 6 Gazebo Setup in `docs/modules/module-2-gazebo/week-6-setup.personalization.json`
- [ ] T076 [P] [US5] Create personalization variants for Chapter: Week 9 Isaac SDK in `docs/modules/module-3-isaac/week-9-isaac-sdk.personalization.json`

### 7.3: Implement Personalization Frontend

- [ ] T077 [US5] Create personalization context in `docs/src/contexts/PersonalizationContext.tsx` to store user background
- [ ] T078 [US5] Add background selection UI component in `docs/src/components/BackgroundSelector.tsx` (appears at chapter start)
- [ ] T079 [US5] Implement conditional rendering component in `docs/src/components/Personalized.tsx` to show/hide content based on variant
- [ ] T080 [US5] Integrate auth context with personalization (fetch user background after login)

### 7.4: Verify Personalization

- [ ] T081 [US5] Test personalization: Login, select background, verify chapter content adjusts

**Checkpoint**: ✅ US5 Complete - Content personalization working for 3+ chapters

---

## Phase 8: User Story 6 - Reader Translates Chapter to Urdu (Priority: P3) [Bonus]

**Goal**: Logged-in students can view chapters in Urdu

**Independent Test**: Student clicks "Translate to Urdu", chapter appears in Urdu with code preserved

### 8.1: Implement Urdu Translation Pipeline

- [ ] T082 [US6] Create AI-assisted translation script in `chatbot-backend/scripts/translate_chapters.py` using OpenAI GPT-4o with robotics glossary
- [ ] T083 [US6] Translate 3 core chapters to Urdu:
   - [ ] T083a: Chapter Week 3 ROS 2 Architecture
   - [ ] T083b: Chapter Week 6 Gazebo Setup
   - [ ] T083c: Chapter Week 9 Isaac SDK
- [ ] T084 [US6] Human review of Urdu translations for technical accuracy and consistency

### 8.2: Implement Translation UI

- [ ] T085 [US6] Add language toggle button in `docs/src/components/LanguageToggle.tsx`
- [ ] T086 [US6] Create translation context in `docs/src/contexts/LanguageContext.tsx` to store user language preference
- [ ] T087 [US6] Update chapter components to render both English and Urdu versions

### 8.3: Store Translations in Database

- [ ] T088 [US6] Add Urdu content field to Chapter model in `chatbot-backend/app/models/chapter.py`
- [ ] T089 [US6] Update GET `/api/v1/chapters/{id}?language=ur` endpoint to return Urdu content
- [ ] T090 [US6] Seed Urdu translations into database

### 8.4: Verify Urdu Translations

- [ ] T091 [US6] Test language toggle: English → Urdu, code blocks preserved, technical terms consistent

**Checkpoint**: ✅ US6 Complete - 3+ chapters available in Urdu

---

## Phase 9: ChatBot Integration & Backend Completion

**Goal**: Fully functional RAG ChatBot answering student questions

**Independent Test**: Student types question about ROS 2, ChatBot responds with definition + chapter reference within 3 seconds

### 9.1: Implement ChatBot Endpoint

- [ ] T092 Implement POST `/api/v1/chat` endpoint in `chatbot-backend/app/api/chatbot.py`:
   - Accept query (string), user_id (optional UUID), language (en/ur), selected_text (optional)
   - Call RAG service to retrieve relevant chapters
   - Call LLM service to generate response
   - Return response + cited chapters + follow-up suggestions

- [ ] T093 [P] Implement snippet-based query support: Accept user-selected text, embed it, find similar sections

### 9.2: Implement Auth Endpoints

- [ ] T094 POST `/api/v1/auth/signup` in `chatbot-backend/app/api/auth.py`:
   - Accept email, password, background (software_level, robotics_experience, learning_style)
   - Use better-auth to hash password and create user
   - Store background in database
   - Return JWT token

- [ ] T095 [P] POST `/api/v1/auth/signin` endpoint (email, password → token)
- [ ] T096 [P] GET `/api/v1/auth/user` endpoint (return authenticated user profile + preferences)

### 9.3: Implement Chapters API

- [ ] T097 GET `/api/v1/chapters` endpoint: Return list of all chapters with metadata
- [ ] T098 [P] GET `/api/v1/chapters/{id}` endpoint: Return chapter content (with optional personalization and language params)

### 9.4: Test ChatBot Accuracy

- [ ] T099 Create golden test set: 50 representative questions about book content (5 per major topic)
   - File: `chatbot-backend/tests/golden_queries.json`
   - Each query includes: question, expected_keywords, expected_chapters
- [ ] T100 Implement ChatBot accuracy test in `chatbot-backend/tests/integration/test_chatbot_accuracy.py`
   - Run all 50 queries against ChatBot
   - Verify response contains expected keywords
   - Verify cited chapters are relevant
   - Target: 90%+ pass rate

### 9.5: Implement Conversation History

- [ ] T101 Store chat interactions in Postgres: query, response, cited_chapters, timestamp
- [ ] T102 Implement conversation context (last 5 queries) in ChatBot response for follow-up questions

### 9.6: Performance Testing

- [ ] T103 Benchmark ChatBot latency:
   - Embedding query: <100ms (OpenAI ada-002)
   - Qdrant search: <100ms
   - LLM inference: <2 seconds (GPT-4o-mini)
   - Total: <3 seconds (95th percentile)

**Checkpoint**: ✅ ChatBot fully functional, 90%+ accuracy on test queries

---

## Phase 10: Documentation & Deployment

**Goal**: Complete documentation, CI/CD pipelines, production deployment

### 10.1: Create Documentation

- [ ] T104 Write quickstart guide in `specs/001-robotics-book/quickstart.md`:
   - Local development setup (Docker Compose)
   - How to add new chapters
   - How to test code examples
   - How to deploy
   - Authentication setup

- [ ] T105 [P] Write API documentation in `chatbot-backend/API.md` (OpenAPI spec / Swagger)
- [ ] T106 [P] Write data model documentation in `specs/001-robotics-book/data-model.md` (entities, relationships, validation)

### 10.2: Set Up CI/CD

- [ ] T107 Configure GitHub Actions workflow in `.github/workflows/deploy-docs.yml`:
   - Build Docusaurus
   - Run accessibility check (Lighthouse)
   - Deploy to GitHub Pages

- [ ] T108 [P] Configure GitHub Actions workflow in `.github/workflows/test-backend.yml`:
   - Run Pytest unit tests
   - Run integration tests
   - Check code coverage (target >80%)
   - Deploy to Railway on main branch

- [ ] T109 [P] Configure GitHub Actions workflow in `.github/workflows/test-code-examples.yml`:
   - Extract Python/Bash examples from .md files
   - Execute on Ubuntu 22.04 with ROS 2 + Gazebo
   - Verify output against expected values
   - Fail if <85% examples pass

### 10.3: Deploy to Production

- [ ] T110 Deploy Docusaurus to GitHub Pages (static hosting)
- [ ] T111 Deploy FastAPI backend to Railway.app (container-based):
   - Connect to Neon Postgres
   - Set environment variables (OpenAI key, Qdrant URL, etc.)
   - Configure custom domain (if desired)
   - Set up uptime monitoring

- [ ] T112 [P] Configure Qdrant Cloud instance and populate with chapter embeddings

### 10.4: Monitoring & Observability

- [ ] T113 Add structured logging to FastAPI (JSON format with request_id, user_id, latency)
- [ ] T114 [P] Set up basic monitoring: Response time, error rate, resource usage
- [ ] T115 Create runbook for common issues in `infrastructure/RUNBOOK.md`

**Checkpoint**: ✅ Book and ChatBot deployed to production, CI/CD automated

---

## Phase 11: Accessibility & Quality Assurance

**Goal**: Meet accessibility standards, verify all features work as designed

### 11.1: Accessibility

- [ ] T116 Run WAVE and Lighthouse accessibility audits on all chapters
- [ ] T117 [P] Fix accessibility issues (keyboard navigation, screen reader support, color contrast)
- [ ] T118 Verify <100KB page size per chapter (gzip compressed) for mobile compatibility
- [ ] T119 Test with screen reader (NVDA, JAWS) on Windows; VoiceOver on macOS

### 11.2: Cross-Browser Testing

- [ ] T120 Test book in Chrome, Firefox, Safari, Edge on desktop
- [ ] T121 [P] Test responsive design on tablet (iPad) and mobile (iPhone)

### 11.3: Performance Optimization

- [ ] T122 Profile Docusaurus build time; optimize if >20 seconds
- [ ] T123 [P] Profile ChatBot latency in production; optimize if >3 seconds
- [ ] T124 Set up CDN for static assets if not already provided by GitHub Pages

### 11.4: Final QA

- [ ] T125 Conduct full manual walkthrough: Read 2-3 chapters, run code examples, ask ChatBot questions
- [ ] T126 [P] Verify all 50+ code examples are executable and produce expected output
- [ ] T127 Verify authentication flow: Signup → Login → Personalization → Logout
- [ ] T128 [P] Verify Urdu translation accuracy (review by native speaker if available)

**Checkpoint**: ✅ Book meets accessibility standards, all features QA-verified

---

## Implementation Strategy

### MVP Scope (Phase 3 + Phase 4 + Phase 9)

**Minimum Viable Product** covers:
- ✅ All 13 chapters (4 modules, Weeks 1-13)
- ✅ 50+ executable code examples
- ✅ RAG ChatBot integrated
- ✅ GitHub Pages deployment
- ✅ Basic authentication

**Delivery**: ~4-6 weeks of effort
**Team Size**: 2-3 engineers (1 frontend/content, 1 backend, 1 devops/QA)

### Stretch Goals (Phase 7 + Phase 8)

**After MVP**:
- Content personalization (3 variants per chapter)
- Urdu translation (3+ chapters)
- Advanced ChatBot features (conversation history, confidence scoring)

### Dependencies & Parallelization

**Can run in parallel**:
- T020-T029: Write all ROS 2 chapters + code examples (US1)
- T036-T043: Write all Gazebo chapters + examples (US2)
- T050-T056: Write all Isaac chapters + examples (US3)
- T061-T066: Write all VLA chapters + examples (US4)

**Must complete before parallel work**:
- Phase 1: Setup (sequential)
- Phase 2: Foundational (some parallelization, but auth + database must come first)
- Phase 9: ChatBot backend (blocking frontend ChatBot integration)

### Success Criteria per Phase

| Phase | Success Criteria | Done |
|-------|------------------|------|
| Phase 1 | Project structure created, all tools configured | - |
| Phase 2 | Database schema in place, auth working, RAG pipeline initialized | - |
| Phase 3 (US1) | Module 1 deployed, 10 ROS 2 examples tested | - |
| Phase 4 (US2) | Module 2 deployed, 8 Gazebo examples tested | - |
| Phase 5 (US3) | Module 3 deployed, 8 Isaac examples tested | - |
| Phase 6 (US4) | Module 4 deployed, 5 VLA examples tested, capstone guide published | - |
| Phase 9 | ChatBot answers 90% of 50 test queries, <3s latency | - |
| Phase 10 | Book live at public URL, backend deployed, CI/CD automated | - |
| Phase 11 | Accessibility score >85%, all code examples verified, QA sign-off | - |

---

## Notes

- **Total Task Count**: 128 tasks across 11 phases
- **Estimated Effort**:
  - Setup & Foundational: ~2 weeks
  - Content Writing (4 modules): ~6 weeks
  - ChatBot & Integration: ~3 weeks
  - Testing & Deployment: ~2 weeks
  - Total: ~13 weeks (with 2-3 person team working in parallel)
- **Critical Path**: Phase 2 → Phase 3/4 (parallel) → Phase 9 → Phase 10 deployment
- **No Hard Deadline**: User requested flexible timeline; prioritize MVP (book + ChatBot) first
