# Skill-Metrics Search Engine

A hybrid semantic search engine built specifically for the Skill-Metrics learning platform. It combines a **custom-trained text encoder** (PyTorch, trained on this platform's own data and skill graph) with keyword and typo matching, runs with **no separate backend** (browser + Supabase only), and indexes new content automatically.

> **Honest summary:** the custom encoder alone is weaker than keyword search at exact-word matching. Its value is in concept matching, abbreviations and platform-specific relationships. The final system is a *hybrid* of the encoder, full-text search and trigram matching, and that hybrid is what is evaluated and deployed.

---

## 1. Goals

- Google/Instagram-style search for the whole site: resources, skills, topics, domains, posts and public users.
- A model built and trained by us on Skill-Metrics data, not an off-the-shelf API.
- No heavy backend: runs in the browser and Supabase (free-tier friendly).
- New data added later becomes searchable automatically.

---

## 2. Architecture

```
 Supabase tables (resources, skill_nodes, posts, profiles, ...)
        │  export (Python, service key, local only)
        ▼
 corpus + graph edges ──► training pairs ──► Text encoder (PyTorch)
                                                  │
                      graph fusion (item vec = text vec + β · neighbour vec)
                                                  │
        ┌─────────────────────────────────────────┴───────────────┐
        ▼                                                         ▼
 weights.f32 + meta.json  (public/model/, ~7.7 MB)       item vectors → Supabase pgvector
        │                                                         │
        ▼                                                         ▼
 Browser: encode(query) ──────────────► RPC search_items(q_vec, q_text)
                                          dense (pgvector) + trigram + full-text
                                          fused with Reciprocal Rank Fusion
```

| Layer | Technology |
|---|---|
| Training | Python, PyTorch, pandas, scikit-learn (Jupyter in VS Code) |
| Model serving | Pure JavaScript encoder in the browser (no server) |
| Vector + keyword search | Supabase Postgres: `pgvector` (HNSW), `pg_trgm`, `tsvector` |
| Frontend | React + TypeScript + Supabase client |

---

## 3. Workspace layout

The ML workspace is kept **separate from the React repo** so the service-role key and raw data never end up in a deployed repo.

```
skill-metrics-search/
├── .env                      # SUPABASE_URL, SUPABASE_SERVICE_KEY (never commit)
├── config.py                 # Supabase client, pull(), clean(), helpers
├── utils.py                  # tokenizer, BM25, typo generator, evaluate()
├── 00_check_key.py           # verifies the key role is service_role
├── 05_discover.py            # lists all tables, row counts, finds skill table
├── 02_build_corpus.py        # unified corpus of searchable items
├── 03_build_edges.py         # graph edges
├── 03b_patch.py              # adds resource_skills links, skill popularity
├── 06_pairs.py               # weak-supervision training pairs + held-out split
├── 07_eval_set.py            # evaluation queries
├── 08_baselines.py           # popularity / TF-IDF / BM25 baselines
├── phase3_model.ipynb        # model training, fusion, ablation, export
├── 11_backfill.py            # pushes vectors + edges to Supabase
├── model/weights.f32, meta.json   # exported encoder (copied to React public/model/)
└── data/                     # raw pickles, parquet files (git-ignored)
```

---

## 4. Dataset

### 4.1 Source data (Supabase audit)

| Table | Rows | Use |
|---|---:|---|
| `resources` | 905 (872 active) | main searchable items |
| `skill_nodes` | 322 | real skills with domain, description |
| `skill_dependencies` | 268 | prerequisite edges (prerequisite → skill) |
| `resource_skills` | 3,113 | resource ↔ skill links |
| `posts` | 91 | searchable posts |
| `profiles` | 16 | users (15 public after privacy filter) |
| `interactions_ml` | 2,155 | view 1,039 · like 453 · skip 377 · complete 286 |

Early runs returned empty tables because the key was the **anon** key; `00_check_key.py` confirmed the switch to `service_role`.

### 4.2 Unified corpus

Every searchable thing becomes one row: `entity_type, entity_id, display_title, title, subtitle, body, popularity`.

| Entity type | Count (raw corpus) | Source |
|---|---:|---|
| skill | 1,904 | 322 skill nodes + free-text tags from `related_skills` / `resource_skills` |
| resource | 872 | active resources |
| topic | 101 | `resources.category` |
| post | 91 | posts |
| user | 15 | public profiles only (private excluded) |
| domain | 8 | `resources.domain` |
| **Total** | **2,991** | |

Cleaning: HTML/URL/markdown stripped, lowercased, titles kept un-expanded (`display_title` preserves original casing for the UI). Popularity comes from normalized ratings (resources), likes (posts) and, for skills, how many resources teach them.

**Pruning before export:** free-text tag skills taught by fewer than 2 resources, plus generic tags (roadmap, interview, basics, ...), were removed. Final indexed set: **1,912 items, 13,480 edges**.

### 4.3 Graph edges

| Edge type | Count | Meaning |
|---|---:|---|
| co_completed | 8,602 | resources liked/completed/saved by the same user |
| teaches | ~3,740 | resource → skill |
| belongs_to | 1,858 | resource/skill/topic → topic/domain |
| prerequisite | 268 | skill prerequisite → skill |
| mentions | 139 | post → skill |

---

## 5. Training data (weak supervision)

With only ~16 users there is almost no click data, so training pairs are generated from structure that already exists. **58,871 pairs**:

| Pair type | Count | Idea |
|---|---:|---|
| walk | 29,550 | random-walk co-occurrence on the graph (capped to 15k in training) |
| query | 10,789 | 1–3 title words (30% with typos) → full item text |
| edge_co_completed | 6,480 | behaviourally related resources |
| edge_teaches / skill_to_resource | 3,161 each | skill ↔ resource |
| title_body | 2,846 | title ↔ description |
| edge_belongs_to | 1,596 | item ↔ topic/domain |
| edge_prerequisite | 804 | prerequisite pairs, weighted 3× |
| alias | 345 | ML↔machine learning, JS↔javascript, etc. |
| edge_mentions | 139 | post ↔ skill |

**Augmentation:** query-style samples, typo injection, word dropout (15%), alias swaps. External Kaggle course data was planned but skipped; the internal data was sufficient for v1.

---

## 6. The model

### 6.1 Text encoder (Model A)

A **character n-gram "hashing" encoder**: each token is hashed (FNV-1a) into features (the whole word plus 3/4/5-grams of `<token>`) over **30,000 buckets**, looked up in a **64-dimensional** embedding table, mean-pooled and L2-normalized (`EmbeddingBag`, ~1.92M parameters).

- **Why n-grams:** unseen words, typos and new resources still get sensible vectors, which supports the "new data just works" requirement.
- **Loss:** InfoNCE contrastive loss, temperature 0.05, in-batch negatives, collision masking for identical texts.
- **Training:** Adam, lr 5e-3, batch 256, word dropout 0.15. Early stopping at epoch 15; validation loss plateaued near 2.71 (about 4 s/epoch on CPU).

### 6.2 Graph fusion (Models B/C)

Each item's final vector = `normalize(text_vector + β · mean(neighbour title vectors))`, where neighbours are its skills, topics and domains. This is **inductive**: a new resource gets a vector from its own text and its neighbours, with no retraining. β was selected on the fair evaluation sets and stored in `model/meta.json`.

### 6.3 Final retrain

The first training run hid 15% of resources (131) as a "new data" exam. For production the pairs were regenerated with `held = set()` and the model was retrained on all data, then re-exported and re-pushed to Supabase.

---

## 7. Evaluation

### 7.1 Protocol

- Search pool: **all 872 resources**; targets are the **131 held-out resources** the model never trained on (a real "new item" test).
- Query sets: **A** two title words (103) · **B** skill name (150) · **C** topic name (31) · **D** typo'd title words (98) · **E** abbreviation (5).
- Metrics: Recall@10, MRR, NDCG@10.
- **Caveat:** B and C are defined by graph edges, so graph-fused rows are inflated there. The fair sets are **A, D, E**. Set E has only 5 queries, so treat it as a rough signal.

### 7.2 Results (NDCG@10)

| Method | A | B | C | D | E | Fair avg (A,D,E) |
|---|---:|---:|---:|---:|---:|---:|
| popularity | 0.012 | 0.004 | 0.018 | 0.012 | 0.000 | – |
| BM25 | 0.887 | 0.688 | 0.399 | 0.577 | 0.123 | – |
| TF-IDF (char n-gram) | 0.753 | 0.636 | 0.371 | 0.747 | 0.324 | – |
| **Our encoder alone** | 0.567 | 0.395 | **0.450** | 0.470 | 0.164 | 0.400 |
| BM25 + char TF-IDF | 0.855 | 0.685 | 0.396 | 0.788 | 0.324 | 0.655 |
| **Hybrid (BM25 + char + ours, 1:1:1)** | **0.858** | 0.676 | 0.408 | 0.787 | **0.402** | **0.683** |

### 7.3 What the results say

- The encoder alone **loses** to lexical baselines on exact-word (A) and typo (D) queries, because held-out items contain n-grams it never trained on. It **wins on topic/concept queries (C)**.
- Blending helps, but the gain over BM25 + char is small (+0.028 fair avg), almost entirely from abbreviation queries (set E, only 5 queries). The defensible claim is *"slightly improves abbreviation and concept queries"*, not *"beats keyword search"*.
- Qualitative tests on 30 handwritten queries showed strong results for typos (`pythn`), abbreviations (`ml`), topics (`ui ux design`, `docker`, `digital marketing`) and compound queries (`python for finance`).

### 7.4 Known weaknesses found

| Issue | Status |
|---|---|
| Intent queries (`become data analyst`) drift when filler words are encoded | Mitigated by filler-word stripping; hybrid keyword signal also helps |
| Junk/generic tag skills clutter results | Pruned at export |
| Duplicate resource rows (e.g. "A Cloud Guru" ×3) | De-duplicated in UI; should be cleaned in the admin panel |
| `resume and interview` surfaces weak matches | Likely a catalog gap (little resume/career material) |
| `next_steps` empty for free-text tag skills (no prerequisite edges) | Open; needs fallback to parent skill/domain |
| Dense similarity is compressed (good and bad matches both ~0.80–0.90) | Keyword signal compensates; no-match rule uses both |

---

## 8. Supabase backend

Created via one SQL script (extensions `vector` and `pg_trgm` in the `extensions` schema).

**Tables:** `search_index` (items, 64-d `vector`, generated `tsvector`; HNSW, GIN and trigram indexes) · `search_edges` · `search_events` (query/click log).

**Functions (RPC):**

| Function | Purpose |
|---|---|
| `search_items(q_vec, q_text, p_k, types)` | hybrid search: dense top-60 + trigram top-40 + full-text top-60, fused with **Reciprocal Rank Fusion** (`Σ 1/(60+rank)`), plus a small popularity term. Returns `score`, `dense`, `lexical` |
| `suggest(q_text, per_type)` | fast autocomplete (prefix, word-start, typo), grouped by type |
| `related_items(p_key, p_k)` | graph + vector neighbours |
| `next_steps(p_key, p_k)` | follows `prerequisite` edges ("what to learn next") |
| `sidx_upsert(...)` + triggers | queue new/changed rows from `resources`, `posts`, `skill_nodes` |

**Security:** RLS enabled; everyone can read the index and edges; `search_events` is insert-only (user id must be null or the caller's). Only public profiles enter the corpus; there is deliberately **no auto-index trigger for users**, to avoid leaking a private profile.

**Production note:** Postgres cannot run BM25 or scikit-learn char TF-IDF, so production uses `tsvector` ranking and `pg_trgm` as the lexical signals. This approximates, but is not identical to, the evaluated blend.

---

## 9. Frontend integration

1. Copy `model/weights.f32` (~7.7 MB) and `model/meta.json` to the React project's `public/model/`. Nothing else crosses over; the service key never does.
2. `src/lib/skillEncoder.ts` reimplements the encoder in JS. It must match Python exactly: lowercase, `/[a-z0-9+#]+/g` tokens, FNV-1a with `Math.imul` and `>>> 0`, mean of rows over all ids, L2 normalize. A dev self-test compares the first 5 dimensions against reference values from Python (tolerance 1e-3).
3. Query cleaning removes filler words (become, learn, what, after, how, to, ...) before encoding.
4. Search bar: 150 ms debounce, grouped suggestions, keyboard navigation, recent searches (localStorage), click logging to `search_events`, de-duplication, `/search` results page with type tabs.
5. **No-match rule:** if no result has `lexical > 0.2` **and** the top `dense < 0.85`, show "No strong match" with topic suggestions, and log the query (gibberish tested: lexical 0, dense 0.43).

---

## 10. Verification before launch

| Check | Result |
|---|---|
| Exported weights shape and timestamps from the same run | Passed |
| Exported weights equal the trained model | Passed |
| Supabase vectors equal local vectors (10 sampled items, max diff 0.00000; 1,912 items in export = 1,912 rows in DB) | Passed |
| End-to-end queries through the real RPC | 8/8 sensible (one flagged "fail" was a test-string mismatch, results were correct) |
| Gibberish query | lexical 0, dense 0.43, correctly separable |

**Rule:** after any retrain, redo export → `11_backfill.py` → copy new `weights.f32` and `meta.json` together. Query vectors (browser) and item vectors (database) must come from the same training run or results degrade silently.

---

## 11. Keeping new data searchable

- **Immediately:** triggers queue new/updated resources, posts and skill nodes into `search_index` with a null embedding, so keyword and typo search work right away.
- **Planned:** an admin "Reindex" step that embeds pending rows with the same JS encoder, so they join the dense search. Not yet built.
- **Periodic:** once enough content or real click data accumulates, retrain, then repeat the sync rule above.

---

## 12. Status and roadmap

**Done:** data audit, corpus and graph, training pairs, eval set and baselines, encoder training, graph fusion, hybrid evaluation, Supabase schema/functions/backfill, pre-launch verification.

**In progress:** React integration (search bar, `/search` page, encoder self-test).

**Next:**
- Admin Reindex for newly added items; embed public users with an explicit privacy rule.
- Fallback for `next_steps` on tag skills.
- Deduplicate resources in the admin panel.
- Use `search_events` to find zero-result queries (catalog gaps) and later train a LightGBM re-ranker on real clicks.
- Add a Sequential Learning Engine link ("Start from Python") using user progress.

---

## 13. Resume line

*Built a hybrid semantic search engine for a learning platform: a custom PyTorch character n-gram encoder trained with contrastive loss on pairs generated from the platform's skill graph, fused with full-text and trigram search via Reciprocal Rank Fusion on Supabase pgvector. Runs fully in-browser with automatic incremental indexing and no dedicated backend. Evaluated against BM25 and TF-IDF baselines on held-out items.*
