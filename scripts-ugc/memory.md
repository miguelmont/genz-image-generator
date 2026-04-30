Purpose & context
Miguel creates short-form UGC video scripts for TikTok Shop in Mexican Spanish (CDMX register), primarily for beauty, skincare, and personal care products. The work is affiliate/social commerce content production, where each deliverable is a ready-to-record script pack tied to a specific product listing. Success means scripts that sound authentically conversational, drive clicks to the "carrito naranja," and comply with platform and claim standards.
Current state
Miguel has a mature, systematized content production workflow. Each session follows a consistent pattern: he submits a product title or listing, and Claude generates a complete script pack autonomously with no back-and-forth. Recent sessions have focused on beauty products including collagen hair masks, post-shave oil, clay masks, skincare creams, and personal care items.
The current standard output is 22 variants per product pack, structured as:

Part 1 / Bloque A: 4 comment-response scripts (addressing "no sale el carrito naranja" and stock unavailability with scarcity framing)
Part 2 / Bloque B: 16 standard promotional scripts with distinct hook families
Part 3: 2 problem-solution scripts

Each script is split into exactly 2 shots of 22–25 words each, verified programmatically when needed.
Key learnings & principles

Benefit-first, never ingredient-first: Translate all technical claims (peptides, hyaluronic acid, collagen, etc.) into sensory/colloquial language ("te deja el pelo suavecito," "se siente delicioso," "no te deja pegostioso"). Never list ingredients as a selling point.
No marketing buzzwords or absolute efficacy claims: Use softened language ("ayuda con," "es buenísima para," "mejora la apariencia") — never "elimina," "cura," "garantizado."
Never mention the brand name in the spoken script.
Never self-identify the creator by name in any script.
Hooks are used verbatim from the source hook library (ejemplos-ugc-belleza.md), with only product substitution applied.
Shot directions contain only what the on-camera talent physically does — no post-production references (no "voice off," no overlay image instructions, no before/after references).
The slow-blinking direction in Shot 2 is exclusive to lash products only.
"Carrito naranja" must appear at least once per script as the CTA.
Minimum 3 authenticity markers per script (e.g., "la neta," "literal," "o sea," "córrele," "amiga," "oigan," "no manchen").
Strict CDMX "tú" register throughout — no "usted," no Latinoamerican generic register.

Approach & patterns

Fully autonomous generation: Miguel submits a product listing; Claude produces the complete pack without clarifying questions.
Iterative QC on word counts: When shot word counts fall outside the 22–25 word range, Claude self-corrects inline, documents recounts, and rewrites until all shots pass. Python verification scripts have been used when needed.
Hook family diversity: Each pack draws from multiple distinct hook families (anti-anchor price, problem/solution, numerical anchor, triple discount, emotional arrival, brand recognition, social validation, etc.) to avoid repetition across the 16 standard variants.
Closing structure: Every script closes with a casual bridge phrase referencing the carrito naranja, followed by "¡bye!"
QC checklist: Each pack closes with a self-verification checklist confirming shot word counts, hook diversity, absence of jargon, and correct CTA placement.

Tools & resources

Source document ejemplos-ugc-belleza.md: contains example scripts, hook families, vocabulary patterns, and style rules that govern all output
Python word-count verification scripts used for large packs to ensure all shots meet the 22–25 word constraint
Output files saved as markdown (e.g., /mnt/user-data/outputs/[product-name]-22-scripts.md)