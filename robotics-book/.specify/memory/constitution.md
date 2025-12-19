# Robotics Book Constitution

## Core Principles

### I. Spec-Driven Development (SDD)
Every feature—whether a chapter section, interactive component, or ChatBot capability—must be defined in a specification before implementation begins. Specifications capture user intent, acceptance criteria, and architectural decisions. This ensures clarity, reduces rework, and enables reviewers to approve design before code is written.

### II. Educational Clarity
All code examples, explanations, and interactive features prioritize learner understanding over production optimization. Examples must be clear, well-commented, and teach robotics and AI concepts step-by-step. When educational clarity conflicts with production patterns, clarity wins. This applies to ChatBot responses, code examples in chapters, and API documentation.

### III. Modular, Self-Contained Components
Each feature (chapter module, ChatBot capability, interactive demo) must be independently understandable and testable. Code examples do not depend on external chapters; ChatBot skills do not depend on each other; deployment is idempotent. This modularity enables readers to learn from any chapter and allows the team to develop features in parallel.

## Content Development Standards

**Book Chapters**: Each chapter (or module) is a self-contained learning unit with clear learning outcomes, progressive examples, and a capstone exercise. Chapters reference each other only for cross-linking context, not for required dependencies.

**Code Examples**: All code in the book must be syntactically correct and executable. Examples include:
- Full imports and setup instructions
- Clear variable/function naming (no single-letter variables except loop counters)
- Inline comments explaining robotics/AI concepts, not syntax
- Output or expected behavior clearly marked

**ChatBot Integration**: The embedded ChatBot (RAG-based) must:
- Answer questions using only book content (no external knowledge)
- Reference specific chapters/sections when responding
- Support user-selected text queries (snippet-based)
- Maintain educational tone; avoid jargon without explanation

## Development Workflow

1. **Specification Phase** (`/sp.specify`): Feature author writes user-facing scenarios and acceptance criteria.
2. **Planning Phase** (`/sp.plan`): Architect reviews spec, identifies dependencies, documents technical approach.
3. **Task Breakdown** (`/sp.tasks`): Tasks are generated with clear acceptance criteria and test cases.
4. **Implementation** (Red-Green-Refactor): Developer implements per spec; code and tests ship together.
5. **Review**: All PRs are reviewed against both spec and constitution compliance.

**Documentation**: Each feature produces:
- Spec: `specs/<feature>/spec.md`
- Plan: `specs/<feature>/plan.md`
- Tasks: `specs/<feature>/tasks.md`
- PHRs (Prompt History Records): `history/prompts/<feature>/`

## Non-Functional Requirements

**Performance**: No artificial constraints; optimize when measurement shows need.

**Accessibility**: Code examples must be keyboard-navigable; ChatBot must handle edge cases gracefully.

**Versioning**: Follow semantic versioning (MAJOR.MINOR.PATCH) for the book release; ChatBot API versioning documented in specs.

**Testing**: Code examples are tested via CI/CD; ChatBot responses are validated against expected outputs in test cases.

## Governance

This constitution supersedes all other development practices and is enforced at code review and merge time. All PRs must pass:
- ✅ Spec compliance (does the code match the approved spec?)
- ✅ Principle alignment (does it follow the three core principles?)
- ✅ Educational clarity (are examples clear and well-commented?)
- ✅ Tests passing (do tests validate the feature?)

**Amendments**: Changes to this constitution require explicit user decision. Document the rationale and update dependent templates (spec, plan, tasks) accordingly.

**Compliance Review**: Every merge to `main` is audited against this constitution. Violations are flagged and corrected before publication.

**Version**: 1.0.0 | **Ratified**: 2025-12-16 | **Last Amended**: 2025-12-16
