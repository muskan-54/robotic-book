# Technical Research: Physical AI & Humanoid Robotics Book

**Phase**: 0 (Research & Technical Resolution)
**Created**: 2025-12-16
**Purpose**: Resolve technical unknowns identified in the implementation plan

---

## RAG Library Choice

**Decision**: Use **LangChain** with OpenAI GPT-4o-mini for cost/quality balance, leveraging langchain-qdrant integration for vector store queries.

**Rationale**:
- LangChain provides best-in-class support for RAG workflows with document loaders, text splitters, and retrieval chains
- Mature ecosystem with extensive documentation and community examples
- Native Qdrant integration (LangChain supports both Qdrant Cloud and self-hosted)
- Strong support for "stuff" chain pattern (concatenate retrieved docs + query → LLM) suitable for book-sized context windows
- Easier to implement snippet-based queries (extract text selection, embed it, search similar sections)

**Alternatives Considered**:
- **LLamaIndex**: Slightly heavier API surface; good for index building but LangChain retrieval chains are more flexible
- **Custom RAG**: Unnecessary complexity; LangChain abstractions handle 95% of requirements

**Implementation Notes**:
- Use `langchain.document_loaders.JSONLoader` to ingest chapter metadata (title, section, content)
- Use `langchain.text_splitter.RecursiveCharacterTextSplitter` with chunk_size=500, overlap=100 for code-rich content
- Use `langchain.vectorstores.Qdrant` for retrieval
- Use `langchain.chains.RetrievalQA` for "stuff" chain: retriever + LLM → response + source docs

**Cost Estimate**: ~500-1000 embeddings per month (chapters + code examples); Qdrant Cloud free tier supports this easily. OpenAI API: ~$0.10/query at GPT-4o-mini rates.

---

## Vector Store & Embedding Strategy

**Decision**: Use **Qdrant Cloud (free tier)** with **OpenAI ada-002** embeddings for semantic search.

**Rationale**:
- Qdrant Cloud free tier: 1M+ vector capacity, suitable for 13 chapters × 50+ code examples
- ada-002: fast (1536 dimensions), cost-effective ($0.10/1M tokens), proven effective for technical content
- Native support for Qdrant's similarity search and BM25 hybrid search (useful for exact term matches in code)
- No infrastructure maintenance; fully managed

**Embedding Strategy**:
- Create one Qdrant collection: `robotics-book-chapters`
- Split chapters into chunks (500 tokens, 100-token overlap) to capture code examples + explanations
- Embed each chunk with ada-002; store metadata (chapter_id, section, week_number, module)
- Use hybrid BM25 + vector similarity for queries (vector for semantic, BM25 for exact robotics terms)

**Indexing Pipeline**:
1. On book deployment: Extract all chapters as JSON
2. Split into chunks with metadata preservation
3. Batch embed (OpenAI API) in batches of 50
4. Upsert to Qdrant with chunk ID = chapter_id:chunk_offset
5. Re-run monthly after new content added

**Retrieval**:
- Query embedding: 10ms (ada-002)
- Qdrant search: <100ms (k=3-5 top results)
- Reranking: Optional (LangChain can use `cohere.rerank` if needed for sub-3-second latency)

---

## Urdu Translation & Personalization Strategy

**Translation Pipeline Decision**:
1. **AI-Assisted Workflow** (Initial): Use OpenAI `gpt-4o` with technical glossary for draft translation
2. **Human Review**: Native Urdu speaker reviews for accuracy, technical consistency, cultural appropriateness
3. **Iterative Refinement**: Community feedback loop post-launch

**Why Not Professional Translation Service**:
- Cost: Professional translation ~$0.15-0.30/word; 13 chapters ≈ 50k words = $7,500-15,000
- Timeline: Professional agencies take 2-4 weeks; AI draft + human review in 2-3 days
- Technical Consistency: Domain-specific terms (ROS 2, URDF, Gazebo) need repeated review; AI + human hybrid better than single translator

**Technical Terms Glossary** (`shared/constants/robotics-terminology.json`):
```json
{
  "Node": "نوڈ",
  "Topic": "موضوع",
  "Service": "سروس",
  "Message": "پیغام",
  "ROS 2": "آر او ایس دو",
  "Gazebo": "غزالہ",
  "URDF": "یو آر ڈی ایف",
  ...
}
```

**Personalization Strategy**:
- Store per-user preferences: `software_level` (beginner/intermediate/advanced), `learning_style` (theory/hands-on/project)
- Create 3 content variants per chapter (manually initially):
  - **Beginner**: Emphasize foundational concepts, simplify code, add more explanations
  - **Intermediate**: Balance theory and practice, standard pacing
  - **Advanced**: Focus on edge cases, optimization, deeper dives
- Variant storage: JSON in database or Docusaurus front-matter with conditional rendering
- Rendering: React component checks user context, loads appropriate variant

**Cost**: 3 chapters × 3 variants = 9 translations/adaptations = ~40 hours of work (8 hours content + 1 hour review per chapter/variant)

---

## Docusaurus Architecture & Authentication Integration

**Decision**: Use **Docusaurus v3** with **React Context + better-auth** for authentication and personalization.

**Architecture**:
```
Docusaurus (Static) + Client-Side Auth
├── Swizzled Components (using better-auth provider)
│   ├── NavBar: Auth button (login/logout/user dropdown)
│   ├── Chapter Layout: Personalization toggle + Urdu button
│   └── ChatBot Widget: Embedded iframe or modal
├── Better-Auth Integration
│   ├── Client-side session management
│   ├── Redirect to signup/signin pages (self-hosted on Docusaurus)
│   └── Token storage (localStorage with secure flags)
└── Static Content (MDX files)
    ├── 13 chapters with front-matter (module, week, personalization_variants)
    └── Code examples in fenced blocks with metadata
```

**Why better-auth**:
- TypeScript-first, designed for modern web (not legacy Passport.js)
- Supports multiple providers (email/password, OAuth) with flexible backend
- Integrates with any backend (FastAPI in our case)
- No vendor lock-in; runs on your infrastructure

**Implementation Details**:
1. **Signup/Signin Pages**: Custom Docusaurus pages at `/docs/auth/signup` and `/docs/auth/signin`
2. **React Context**: Store user profile (email, background, preferences) in context after login
3. **Session Management**: better-auth handles JWT refresh + localStorage
4. **API Communication**: Docusaurus client calls FastAPI `/auth/*` endpoints via fetch (CORS-enabled)

**Personalization Rendering**:
```jsx
// MDX file with conditional content
<Personalization minLevel="advanced">
  This section is for advanced learners.
</Personalization>
```

**ChatBot Widget**:
- Embedded as React component in Docusaurus layout
- Calls `/api/v1/chat` endpoint with authenticated user_id
- Displays response + cited chapters with links
- Maintains 5-turn conversation history in localStorage

---

## Cloud Deployment Platform Selection

**Decision**: **Railway.app** for FastAPI backend (Docker-based, integrated PostgreSQL, straightforward deployment).

**Comparison**:

| Platform | Cold Start | Pricing | PostgreSQL | Notes |
|----------|-----------|---------|------------|-------|
| **Railway** | <500ms | $5/mo + usage | Built-in | Simple, good DX |
| **Render** | <1s | Free (limited) | Via Neon | Limited concurrency |
| **AWS Lambda** | 2-5s | Pay-per-invocation | Via RDS Proxy | Overkill, complex |
| **Vercel** | <500ms | Free (limited) | Not suitable | JS/TS only, not Python |

**Why Railway**:
- Cold start: 200-500ms (well under 3s requirement)
- Cost: ~$5-10/month for typical usage (free tier available for testing)
- PostgreSQL: Built-in support via Railway Postgres; zero configuration
- Docker support: Push `Dockerfile` from repo, auto-deploy on push
- Observability: Built-in logs, CPU/memory monitoring

**Deployment Flow**:
1. Connect Railway to GitHub repo
2. Link Neon Postgres (or Railway Postgres) via environment variable
3. Configure secrets (OpenAI API key, Qdrant URL, etc.)
4. Push to branch → Railway auto-builds Docker image → deploy

**Alternative**: If Railway becomes unreliable, fallback to **Render** (similar pricing, slower but stable).

---

## Code Example CI/CD Strategy

**Decision**: Use **GitHub Actions** with multi-stage testing for 50+ code examples.

**Pipeline**:
```yaml
name: Test Code Examples

on: [push, pull_request]

jobs:
  test-examples:
    runs-on: ubuntu-22.04
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python 3.11
        uses: actions/setup-python@v4
        with:
          python-version: 3.11
      - name: Install ROS 2 dependencies
        run: |
          # Install ROS 2 Humble via Docker or system packages
          curl https://repo.ros2.org/ros.key | apt-key add -
          apt-get update && apt-get install -y ros-humble-ros-core
      - name: Extract and test code examples
        run: python scripts/test-code-examples.py
        # Script:
        # 1. Parse all .md files for code blocks (```python, ```bash, etc.)
        # 2. Extract language-specific blocks
        # 3. Execute each block, capture output
        # 4. Compare with expected output in front-matter (```python expected:...)
        # 5. Report pass/fail per example
      - name: Report coverage
        run: |
          # Example coverage: "45/50 examples passed (90%)"
          # Fail if <85% pass rate
```

**Code Example Annotation**:
```markdown
### Example: Create a ROS 2 Node

\`\`\`python
expected: "[INFO]: Node started"
executable: true
\`\`\`

import rclpy
from rclpy.node import Node

class MyNode(Node):
    def __init__(self):
        super().__init__('my_node')
        self.get_logger().info('Node started')

if __name__ == '__main__':
    rclpy.init()
    node = MyNode()
    rclpy.spin_once(node)
\`\`\`
```

**Test Script** (`scripts/test-code-examples.py`):
- Regex parse each markdown file for code blocks with front-matter
- For Python blocks: Execute in Docker container with Ubuntu 22.04 + ROS 2 installed
- Capture stdout, compare with `expected:` field
- Report: pass/fail, execution time, error messages

**Coverage Goals**:
- ✅ 85% of examples executable (50+ examples, target 85%+)
- ✅ Latency: <5 seconds per example (parallel execution possible)
- ✅ Fail build if any example fails or takes >10s (indicate bad practices)

---

## Open Questions Resolved

**Q1: How to handle students without local GPU for Gazebo/Isaac simulation?**
- **Answer**: Provide alternative: AWS RoboMaker Cloud simulation (link in chapter), or simplified CPU-only examples
- Document in Chapter 2 (Gazebo): "Option A: Local Gazebo (requires GPU), Option B: Cloud RoboMaker (free tier available)"

**Q2: How to verify ChatBot accuracy (90% success rate)?**
- **Answer**: Create golden test set: 50 representative queries (5 per chapter topic) + expected response structure
- Automated test: LangChain chain → response; check if cited_chapters non-empty and response mentions query keyword
- Manual validation: QA tester reviews 10 random responses for correctness and tone

**Q3: How to ensure Urdu translation consistency across chapters?**
- **Answer**: Maintain `robotics-terminology.json` glossary; all translators reference it
- Use diffing tools (e.g., `diff` chapter_en.json chapter_ur.json) to catch inconsistencies
- Post-launch: Version control glossary, track updates across translations

**Q4: Should personalization be at render time or build time?**
- **Answer**: Render time (React context + conditional components)
  - Pros: Fast, no rebuilds, easy to add new variants post-launch
  - Cons: Slightly larger bundle (~10KB gzipped for variants)

**Q5: Can we use open-source LLM instead of OpenAI?**
- **Answer**: Not recommended for MVP (time constraint, quality tradeoff)
- Alternative for future: Mistral 7B on Replicate ($0.2/min inference), but requires more setup

---

## Summary: All NEEDS CLARIFICATION Resolved ✅

✅ RAG library: LangChain + OpenAI GPT-4o-mini
✅ Vector store: Qdrant Cloud + ada-002 embeddings
✅ Urdu translation: AI-assisted (GPT-4o) + human review
✅ Personalization: React Context + content variants (3 levels initially)
✅ Docusaurus auth: better-auth with client-side session
✅ Cloud deployment: Railway.app (FastAPI + PostgreSQL)
✅ Code testing: GitHub Actions with per-example validation

**Ready for Phase 1: Design & Contracts**
