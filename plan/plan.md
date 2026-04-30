# GenZ UGC Content Studio — Pivot & Feature Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pivot the app from a GenZ fashion photo generator to a full UGC content creation pipeline — generate UGC creator-style images (with optional product-in-hand integration), auto-generate TikTok/Reels scripts per image, convert scripts to voice audio via ElevenLabs v3, and produce talking-photo videos via HeyGen.

**Architecture:** React 19 / Vite 8 SPA. New UGC data arrays go into `src/data/ugcData.js`. Three new API client modules in `src/lib/`. `App.jsx` gains three pipeline stages after image generation: Script → Audio → Video. Script, audio, and video state follow the same `{ [promptId]: jobObject }` pattern already used for `imgJobs`. All API keys live in `nano lifestyle gen/.env`.

**Tech Stack:** React 19, Vite 8, Gemini 2.0 Flash (script generation — key already in .env), KIE.ai API (image generation — key already in .env), ElevenLabs REST API v2/v1 (voices list + TTS, model `eleven_v3`), HeyGen REST API v2 (talking-photo video generation + status polling)

**Existing .env keys:** `VITE_GEMINI_API_KEY`, `VITE_KIE_API_KEY`
**New .env keys needed:** `VITE_ELEVENLABS_API_KEY`, `VITE_HEYGEN_API_KEY`

---

## File Map

| File | Action | Purpose |
|------|--------|---------|
| `nano lifestyle gen/src/data/ugcData.js` | Create | UGC poses, product poses, UGC backgrounds, lighting presets |
| `nano lifestyle gen/src/lib/geminiScripts.js` | Create | Gemini API call to generate UGC TikTok/Reels scripts |
| `nano lifestyle gen/src/lib/elevenlabs.js` | Create | Fetch user voices, generate speech via ElevenLabs |
| `nano lifestyle gen/src/lib/heygen.js` | Create | Upload assets, create talking-photo video, poll status |
| `nano lifestyle gen/src/App.jsx` | Modify | Remove editorial/sensual data, import ugcData, add product input UI, add script/audio/video state + controls |
| `nano lifestyle gen/.env` | Modify | Add VITE_ELEVENLABS_API_KEY and VITE_HEYGEN_API_KEY |

---

## Task 1: Create `src/data/ugcData.js`

**Files:**
- Create: `nano lifestyle gen/src/data/ugcData.js`

This file replaces the editorial `POSES`, `BG_DATA`, and `LIGHT_PRESETS` that live inline in `App.jsx`. All new content is UGC-creator-authentic, not fashion-editorial.

- [ ] **Step 1: Create the file**

```js
// nano lifestyle gen/src/data/ugcData.js

export const UGC_POSES = [
  "direct-to-camera talking head, upper body from chest up, relaxed casual posture, eyes directly into lens, natural expression",
  "phone held slightly above eye level angled down at creator, off-center framing, candid selfie-mode creator angle",
  "sitting cross-legged on bed, leaning slightly forward toward camera, talking-to-camera energy, cozy authentic setup",
  "GRWM style: at bathroom mirror, glancing at camera over shoulder mid-routine, authentic candid getting-ready moment",
  "at desk, both forearms resting on table surface, leaning toward camera, close-up face in frame, creator talking-head",
  "lounging on couch, knees up, elbows resting, looking directly at camera with relaxed talking-to-audience expression",
  "standing casually, slight hip shift, one hand relaxed at side, other gesturing naturally, mid-sentence authentic energy",
  "seated on floor, back against bed frame, knees bent up, looking directly into camera, relatable home content",
  "walking naturally toward camera, slight genuine smile, forward momentum, candid lifestyle content energy",
  "unboxing pose: both hands actively opening product package on flat surface, genuine surprised-excited expression",
  "lying on stomach on bed, chin propped on both hands, feet kicked up casually, chill creator content vibe",
  "mirror selfie from slightly above, phone tilted, relaxed expression, showing outfit naturally without posing",
  "seated at kitchen counter, coffee mug held in hand, leaning on one elbow, morning routine content",
  "close-up face fill, one hand resting gently against cheek, direct eye contact, intimate creator-to-audience address",
  "sitting on bathroom counter, legs dangling, phone at chest level, casual get-ready content setup",
  "standing in doorway leaning on frame naturally, talking to camera, real and unposed home content energy",
  "at home desk, one hand on chin thinking then direct look at camera, relatable educational creator content",
  "flat lay from above: creator lying among lifestyle props, phone angle directly overhead, content creation setup",
  "mid-laugh caught candid, looking slightly away then back to camera, natural joy, no-pose energy",
  "ring light reflection visible in eyes, close-up beauty angle, creator talking directly to camera about a routine",
];

export const UGC_PRODUCT_POSES = [
  "palm cradle: product resting in an open flat palm presented toward camera at chest height, genuine excited expression, other hand gesturing",
  "pinch grip: fingertips pinching small product bottle or box at eye level toward camera lens, natural hold, enthusiastic expression",
  "natural usage grip: holding product exactly as you would actually use it, glancing between product and camera with relatable energy",
  "two-handed present: both hands cradling product at chest level, leaning forward slightly as if revealing it to a friend on camera",
  "apply-to-skin demo: actively applying product to inner forearm or neck, holding bottle mid-application, glancing at camera",
  "push-toward-lens reveal: arm extending to hold product close to camera for a beat, then pulling back to reveal face and reaction behind it",
];

export const UGC_LIGHT_PRESETS = {
  home_day: [
    "soft morning window light, warm and diffused through sheer curtains",
    "overcast window light, diffused and even, no hard shadows",
    "golden hour light streaming through window, warm soft shadows",
    "window light from one side, soft chiaroscuro, intimate creator lighting",
  ],
  home_night: [
    "warm lamp glow, intimate and close, amber tones",
    "ring light from front, evenly lit face, beauty-content style",
    "overhead light slightly warm, cozy interior ambiance",
    "LED strip light on shelf behind creator, soft colorful glow, creator-room setup",
  ],
  home_bathroom: [
    "ring light reflection in eyes, evenly lit face, beauty-content style",
    "overhead vanity light, slightly cool, clean and direct",
    "natural window light from side, soft and flattering",
  ],
  home_kitchen: [
    "overhead kitchen pendant light, warm and directional",
    "morning window light flooding in, bright and fresh",
    "warm afternoon light through kitchen window, cozy tones",
  ],
  minimal_studio: [
    "ring light from camera-front, even soft light, classic beauty creator setup",
    "soft natural window light from side, minimal shadows, clean backdrop",
    "warm diffused light, no hard shadows, product-focus aesthetic",
    "slightly overexposed natural window light, authentic phone-camera feel",
  ],
  cafe_interior: [
    "warm Edison bulb overhead, amber cast, soft highlights on face",
    "window light mixed with warm interior, natural and cozy",
  ],
  street_day: [
    "golden hour side lighting, warm tones, soft shadows on face",
    "overcast diffused light, no hard shadows, even skin tone",
    "bright midday light, natural no-filter feel, authentic outdoor",
  ],
  street_golden: [
    "golden hour side lighting, warm tones, soft natural shadows",
    "backlit with rim light catching hair edges, face in warm shadow",
    "sunset glow from behind, warm orange halo on hair and shoulders",
  ],
  rooftop: [
    "golden hour side lighting, warm tones, city glow behind",
    "blue hour twilight, cool ambient with warm string lights",
  ],
  park_outdoor: [
    "dappled sunlight through leaves, organic shadow patterns on skin",
    "golden hour side lighting, warm and soft through open air",
    "overcast diffused outdoor light, gentle and even",
  ],
  shop_interior: [
    "soft diffused natural light through glass storefront",
    "warm interior mixed with daylight from entrance, inviting",
  ],
  colonial_exterior: [
    "golden hour side light, warm tones on painted colonial walls",
    "overcast diffused light, saturated wall colors pop",
  ],
};

export const UGC_BG_DATA = [
  // ━━━ CREATOR HOME SETUP (10) ━━━
  ["neutral white wall in her CDMX apartment bedroom, simple shelf with one plant behind her, ring light casting a warm halo in background, authentic creator content setup", "home_day"],
  ["off-white textured wall, corner of neatly made bed with neutral duvet visible to one side, soft morning window light, bedroom UGC content aesthetic", "home_day"],
  ["sage green painted wall in her Roma Norte apartment room, one minimal art print, warm LED strip on shelf edge, chill creator bedroom setup", "home_night"],
  ["her bedroom desk corner, MacBook open, small succulent plant, organized-but-lived-in space, natural light from side window", "home_day"],
  ["her bed as filming surface: white linen duvet, neutral throw pillow, phone tripod just out of frame, authentic creator flat-lay setup", "home_day"],
  ["apartment wall with morning light flooding in from camera-left, minimal background, face fully lit naturally, ring light as fill from front", "home_day"],
  ["neutral sofa against off-white wall in her Condesa apartment, single throw blanket over arm, one plant behind, warm afternoon light", "home_day"],
  ["her Polanco or Roma Norte living room couch, neutral cushions, magazine on cushion, warm lamp glowing in background corner", "home_night"],
  ["her apartment living room, clean and minimal, natural light from large window, contemporary Mexican middle-class home aesthetic", "home_day"],
  ["her apartment balcony in Condesa, small table with coffee cup, plants on railing, soft morning light, authentic start-of-day content moment", "street_golden"],
  // ━━━ BATHROOM / BEAUTY (5) ━━━
  ["her clean modern bathroom, white subway tiles, skincare products arranged casually on counter, ring light reflection just visible in mirror corner", "home_bathroom"],
  ["bathroom mirror selfie setup: full mirror showing her and phone, neutral tile wall, soft vanity light above, natural counter clutter authentic", "home_bathroom"],
  ["bathroom counter zone: marble or light tile surface, skincare products casually in frame, window light from left, beauty content backdrop", "home_bathroom"],
  ["her bathroom vanity with Hollywood-style lights or ring light framing mirror, products on surface, beauty creator getting-ready moment", "home_night"],
  ["clean minimal bathroom, white tile, faint steam on mirror from hot shower, wellness content environment, natural ambient glow", "home_bathroom"],
  // ━━━ KITCHEN (5) ━━━
  ["her kitchen counter: light stone or marble surface, espresso machine, fresh coffee cup, plant in corner, authentic morning content", "home_kitchen"],
  ["kitchen window corner, natural light streaming in, clean background, green plant visible, wellness and lifestyle content backdrop", "home_kitchen"],
  ["her kitchen island, natural light from overhead window, clean minimal countertop, open shelving with pantry items visible behind her", "home_kitchen"],
  ["kitchen morning setup: matcha or smoothie making, blender on counter, sunlight from window, healthy lifestyle UGC content", "home_kitchen"],
  ["seated at her kitchen table, simple wooden or contemporary table, natural window light, coffee or matcha in frame beside her", "home_kitchen"],
  // ━━━ NEUTRAL BACKDROPS (5) ━━━
  ["clean white wall in her apartment, absolutely minimal background, ring light from camera-front, full focus on face and product", "minimal_studio"],
  ["cream or greige textured wall, no decor, soft natural window light from right, beauty or product UGC content backdrop", "minimal_studio"],
  ["terracotta clay-tone painted wall, warm and earthy, single indirect window light, Mexican lifestyle product content backdrop", "minimal_studio"],
  ["light sage green wall, soft plant shadow cast from one side, warm natural window light, chill UGC product content aesthetic", "minimal_studio"],
  ["floor-to-ceiling window with sheer curtain diffusing bright natural light, minimal apartment behind, golden rim light around creator", "home_day"],
  // ━━━ CDMX LIFESTYLE OUTDOORS (10) ━━━
  ["trendy café in Roma Norte, warm wood tones, trailing plants along wall, natural window light, creator café content session", "cafe_interior"],
  ["café table on Condesa terraza, plant-lined wall, natural midday light, iced coffee on table, authentic CDMX life content", "street_day"],
  ["Chapultepec Park bench, lush green trees behind, dappled natural sunlight, casual outdoor content creation moment", "park_outdoor"],
  ["walking on Ámsterdam Avenue in Condesa, iconic oval tree-lined sidewalk, afternoon light, candid lifestyle content on the move", "street_day"],
  ["sitting on steps at a Roma Norte building entrance, warm terracotta colonial exterior, afternoon content break", "colonial_exterior"],
  ["CDMX street corner in Roma or Condesa, real urban texture, Spanish-language storefronts visible, authentic city content", "street_day"],
  ["outdoor terraza at Juárez café, string lights overhead, afternoon golden hour, aesthetic CDMX creator content stop", "street_golden"],
  ["Polanco sidewalk near Presidente Masaryk, upscale green urban background, golden afternoon light, lifestyle content walk", "street_golden"],
  ["rooftop in Roma Norte or Juárez, city skyline softly blurred behind her, golden hour glow, creator city life moment", "rooftop"],
  ["bookstore in Condesa or Coyoacán, warm wood shelving, cozy reading nook, warm overhead light, intellectual lifestyle content", "shop_interior"],
];

export const UGC_BG_LIGHT = UGC_BG_DATA.map(([bg, preset]) => ({
  bg,
  light: (UGC_LIGHT_PRESETS[preset] || UGC_LIGHT_PRESETS.home_day),
}));
```

- [ ] **Step 2: Commit**

```bash
git add "nano lifestyle gen/src/data/ugcData.js"
git commit -m "feat: add ugcData with UGC creator poses, product poses, backgrounds"
```

---

## Task 2: Refactor `App.jsx` — Swap Editorial Data for UGC, Remove Sensual Mode

**Files:**
- Modify: `nano lifestyle gen/src/App.jsx`

This task removes all the inline `POSES`, `LIGHT_PRESETS`, `BG_DATA`, `BG_LIGHT`, `SENSUAL_POSES`, `SENSUAL_OUTFITS`, `SENSUAL_BG_DATA`, `SENSUAL_BG_LIGHT`, `SENSUAL_CAPTIONS` arrays from App.jsx. It imports from `ugcData.js`, removes the `genSensual()` function and its UI, and updates the `gen()` function's prompt template to use UGC creator framing.

- [ ] **Step 1: Add import at the top of App.jsx (line 1, after existing imports)**

```js
import { UGC_POSES, UGC_PRODUCT_POSES, UGC_BG_LIGHT } from "./data/ugcData.js";
```

- [ ] **Step 2: Delete editorial data arrays from App.jsx**

Delete the following sections from the top of App.jsx:
- Lines 30–56: `const POSES = [...]`
- Lines 205–331: `const LIGHT_PRESETS = {...}` 
- Lines 333–592: `const BG_DATA = [...]`
- Lines 594–598: `const BG_LIGHT = BG_DATA.map(...)`
- Lines 619–719: All `SENSUAL_*` constants (`SENSUAL_POSES`, `SENSUAL_OUTFITS`, `SENSUAL_BG_DATA`, `SENSUAL_BG_LIGHT`, `SENSUAL_CAPTIONS`)

- [ ] **Step 3: Delete `genSensual()` function (lines ~989–1018)**

Delete the entire `genSensual` function from App.jsx.

- [ ] **Step 4: Update `gen()` function — pose selection and prompt template**

In the `gen()` function, find the pose selection at the start (currently `let pose = locks.pose ? lockVals.pose : pick(POSES);`) and replace the function signature and pose selection block:

```js
function gen(charDesc, locks, lockVals, accPrompt, garmentInfo, productInfo) {
  // Pose: product-specific when product provided, otherwise UGC lifestyle
  let pose;
  if (productInfo?.name) {
    pose = locks.pose ? lockVals.pose : pick(UGC_PRODUCT_POSES);
  } else {
    pose = locks.pose ? lockVals.pose : pick(UGC_POSES);
  }
```

In the same `gen()` function, find and replace the bg/light selection block (currently uses `BG_LIGHT`):

```js
  let bg, light;
  if (locks.bg && lockVals.bg) {
    bg = lockVals.bg;
    const pair = UGC_BG_LIGHT.find(x => x.bg === bg);
    light = pair ? pick(pair.light) : "soft natural window light";
  } else {
    const pair = pick(UGC_BG_LIGHT);
    bg = pair.bg;
    light = pick(pair.light);
  }
```

- [ ] **Step 5: Update `gen()` prompt template**

Find the `const full = \`...\`` string inside `gen()` and replace it with:

```js
  const productPrompt = productInfo?.name
    ? `\nPRODUCT: Creator is showcasing "${productInfo.name}"${productInfo.desc ? ` — ${productInfo.desc}` : ""}. She holds it naturally in one hand toward the camera. The product is seamlessly integrated with the scene and lighting — it belongs there. Product label or packaging clearly visible. Integration must feel natural and real, not a catalog shot.`
    : "";

  const full = `[Reference image attached — maintain exact identity]

${charDesc}. Keep all facial features, skin tone, hair color, and hair texture identical to reference photo throughout.

CONTEXT: Young Mexican UGC content creator, early-to-mid 20s, CDMX. She creates authentic, relatable content for brands on TikTok and Instagram Reels. Her aesthetic is real, lifestyle-driven, and phone-first — her apartment in Roma or Condesa, favorite cafés, streets. NOT a magazine shoot, NOT editorial, NOT fashion photography. This should feel like real creator content captured naturally.

POSE: ${pose}
GAZE: subject looks directly into the camera, full eye contact with the viewer — mandatory
OUTFIT: ${outfit}${accPrompt || ""}${productPrompt}
SETTING: ${bg}
LIGHTING: ${light}
CAMERA: ${cam}
AESTHETIC: ${v.full}

Photorealistic, authentic UGC phone-camera aesthetic. NOT AI-polished. Slight imperfections welcome: stray hair, natural skin texture, real fabric wrinkles. Mexican environmental details where relevant: Spanish-language signage, Mexican architecture, local vegetation. ${spec}.`;

  return { pose, outfit, bg, light, cam, vibe: v.full, vibeTag: v.tag, caption, full, id: Date.now() + Math.random(), hasGarment: !!(garmentInfo?.desc), productInfo };
}
```

- [ ] **Step 6: Remove sensual mode state and UI**

In the App component state section, delete:
```js
const [sensualMode, setSensualMode] = useState(false);
```

Search for all JSX and handler code that references `sensualMode`, `setSensualMode`, or `genSensual` and delete those blocks.

- [ ] **Step 7: Update app title in the JSX**

Find the main `<h1>` or app title element in the JSX return and change it to:
```jsx
<h1>UGC Content Studio</h1>
```

If any subtitle or description refers to "photo generator", update it to "content generator".

- [ ] **Step 8: Verify the app runs and generates prompts**

```bash
cd "nano lifestyle gen" && npm run dev
```

Expected: App loads at `http://localhost:5173`, generates a batch of content, UGC poses and backgrounds appear in the generated prompts, no sensual mode toggle visible.

- [ ] **Step 9: Commit**

```bash
git add "nano lifestyle gen/src/App.jsx"
git commit -m "feat: pivot App.jsx to UGC creator framing, remove editorial and sensual content"
```

---

## Task 3: Add Product Input UI

**Files:**
- Modify: `nano lifestyle gen/src/App.jsx`

- [ ] **Step 1: Add product state variables inside the App component**

After the existing `garment*` state variables, add:
```js
const [productName, setProductName] = useState("");
const [productDesc, setProductDesc] = useState("");
```

- [ ] **Step 2: Add product input section to the JSX**

Find the garment upload section in the JSX and add immediately after it:

```jsx
{/* ── PRODUCT INTEGRATION ── */}
<div style={{ marginTop: 16, borderTop: "1px solid #333", paddingTop: 16 }}>
  <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13, color: "#ccc" }}>
    Product Integration
  </div>
  <input
    type="text"
    placeholder="Product name (e.g. Vitamin C Serum)"
    value={productName}
    onChange={e => setProductName(e.target.value)}
    style={{
      width: "100%", padding: "8px 10px", borderRadius: 6,
      border: "1px solid #444", background: "#1a1a1a", color: "#fff",
      fontSize: 13, marginBottom: 8, boxSizing: "border-box"
    }}
  />
  <textarea
    placeholder="Brief product description (e.g. lightweight brightening serum with niacinamide)"
    value={productDesc}
    onChange={e => setProductDesc(e.target.value)}
    rows={2}
    style={{
      width: "100%", padding: "8px 10px", borderRadius: 6,
      border: "1px solid #444", background: "#1a1a1a", color: "#fff",
      fontSize: 13, resize: "vertical", boxSizing: "border-box"
    }}
  />
  {productName && (
    <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
      Creator will hold "{productName}" toward camera in images
    </div>
  )}
</div>
```

- [ ] **Step 3: Pass `productInfo` to the `gen()` call in the batch handler**

Find the line inside the generate button handler where `gen(...)` is called (currently `gen(char, locks, lockVals, accPrompt, garmentInfo)`). Add the new argument:

```js
const productInfo = productName.trim() ? { name: productName.trim(), desc: productDesc.trim() } : null;
const p = gen(char, locks, lockVals, accPrompt, garmentInfo, productInfo);
```

- [ ] **Step 4: Verify product integration works**

Run app, enter "Caudalie Resveratrol Serum" as product name, generate batch of 3. Confirm generated prompts contain the `PRODUCT:` section and a product-hold pose.

- [ ] **Step 5: Commit**

```bash
git add "nano lifestyle gen/src/App.jsx"
git commit -m "feat: add product name/description input that injects product showcase into image prompts"
```

---

## Task 4: Create Script Generator

**Files:**
- Create: `nano lifestyle gen/src/lib/geminiScripts.js`
- Modify: `nano lifestyle gen/src/App.jsx`

The system prompt already exists at `scripts-ugc/ugc-backend-prompt.md`. It generates exactly **6 scripts** per call: 3 offer/discount scripts (Grupo A, 44-50 words each, CDMX Spanish) and 3 hook scripts (Grupo B, 50-60 words each). Import it via Vite's `?raw` loader so any edits to the .md are automatically reflected — no need to copy the prompt text into JS.

The output format is structured text (not JSON), so we parse the 6 scripts with a regex. Since the batch size may differ from 6, scripts are assigned round-robin: image index `i` gets `scripts[i % 6]`.

- [ ] **Step 1: Create `src/lib/geminiScripts.js`**

```js
// nano lifestyle gen/src/lib/geminiScripts.js
// System prompt is loaded directly from the existing .md file via Vite ?raw import.

import promptRaw from "../../scripts-ugc/ugc-backend-prompt.md?raw";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Extract the text between the first ```...``` block under ## SYSTEM PROMPT
function extractSystemPrompt(md) {
  const match = md.match(/## SYSTEM PROMPT[\s\S]*?```([\s\S]*?)```/);
  return match ? match[1].trim() : md;
}

const SYSTEM_PROMPT = extractSystemPrompt(promptRaw);

// Always returns exactly 6 scripts (3 Grupo A + 3 Grupo B).
// Parses the structured text output from the LLM.
export async function generateUGCScripts(productName, productDesc) {
  const userMessage = `Producto: ${productName}\nDescripción: ${productDesc || productName}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: { temperature: 0.9, maxOutputTokens: 1500 },
      }),
    }
  );
  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return parseScripts(raw);
}

// Splits the LLM output into 6 individual script strings.
// Looks for "Script N" labels and extracts the text block after each.
function parseScripts(text) {
  const scripts = [];
  // Match "Script 1\n...", "Script 2\n...", etc. — up to the next "Script N" or end
  const blocks = text.split(/Script \d+[^\n]*\n/);
  // blocks[0] is preamble before "Script 1", skip it
  for (let i = 1; i < blocks.length && scripts.length < 6; i++) {
    const clean = blocks[i]
      .split(/===|^Script \d/m)[0] // stop at section dividers
      .trim();
    if (clean) scripts.push(clean);
  }
  return scripts;
}
```

- [ ] **Step 2: Add script state and import in App.jsx**

At the top of App.jsx, add import:
```js
import { generateUGCScripts } from "./lib/geminiScripts.js";
```

Inside the App component, add state (after the `productDesc` state variable):
```js
const [scripts, setScripts] = useState({}); // { [promptId]: scriptText }
const [generatingScripts, setGeneratingScripts] = useState(false);
```

- [ ] **Step 3: Trigger script generation after image batch is created**

In the generate button handler, find the line `setPrompts(newPrompts)` (where the batch is committed to state). Immediately after it, add:

```js
if (productName.trim()) {
  setGeneratingScripts(true);
  generateUGCScripts(productName.trim(), productDesc.trim())
    .then(sixScripts => {
      const scriptMap = {};
      newPrompts.forEach((p, i) => {
        scriptMap[p.id] = sixScripts[i % sixScripts.length] ?? "";
      });
      setScripts(scriptMap);
    })
    .catch(err => console.error("Script generation failed:", err))
    .finally(() => setGeneratingScripts(false));
}
```

- [ ] **Step 4: Show script below each image card in the JSX**

In the map that renders each prompt card, add after the existing prompt text display:

```jsx
{/* Script display */}
{scripts[p.id] && (
  <div style={{
    marginTop: 12, padding: "10px 12px", background: "#111",
    borderRadius: 6, border: "1px solid #2a2a2a"
  }}>
    <div style={{ fontSize: 11, color: "#666", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>
      Script
    </div>
    <div style={{ fontSize: 13, color: "#ddd", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
      {scripts[p.id]}
    </div>
  </div>
)}
{generatingScripts && !scripts[p.id] && (
  <div style={{ marginTop: 8, fontSize: 12, color: "#666", fontStyle: "italic" }}>
    Generating script...
  </div>
)}
```

- [ ] **Step 5: Verify scripts are generated and displayed**

Run app, add product name "Laneige Lip Mask" and a short description, set batch to 3, generate. Confirm:
- 3 scripts appear (one per card), each from the pool of 6 generated
- Scripts are in Mexican Spanish, short enough to be spoken in 30-45 seconds
- No `Script 1` / `===` labels visible — only the spoken text

- [ ] **Step 6: Commit**

```bash
git add "nano lifestyle gen/src/lib/geminiScripts.js" "nano lifestyle gen/src/App.jsx"
git commit -m "feat: UGC script generator using existing ugc-backend-prompt.md via Gemini"
```

---

## Task 5: ElevenLabs Voice Selection and Audio Generation

**Files:**
- Create: `nano lifestyle gen/src/lib/elevenlabs.js`
- Modify: `nano lifestyle gen/src/App.jsx`
- Modify: `nano lifestyle gen/.env`

- [ ] **Step 1: Add ElevenLabs API key to `.env`**

Open `nano lifestyle gen/.env` and append:
```
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
```
(Replace with the real key before running.)

- [ ] **Step 2: Create `src/lib/elevenlabs.js`**

```js
// nano lifestyle gen/src/lib/elevenlabs.js

const ELEVEN_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
const BASE = "https://api.elevenlabs.io";

export async function fetchVoices() {
  const res = await fetch(`${BASE}/v2/voices`, {
    headers: { "xi-api-key": ELEVEN_KEY },
  });
  if (!res.ok) throw new Error(`ElevenLabs voices error: ${res.status}`);
  const data = await res.json();
  return (data.voices || []).map(v => ({
    id: v.voice_id,
    name: v.name,
    category: v.category || "",
  }));
}

export async function generateSpeech(text, voiceId) {
  const res = await fetch(`${BASE}/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": ELEVEN_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_v3",
      voice_settings: { stability: 0.5, similarity_boost: 0.8 },
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ElevenLabs TTS error ${res.status}: ${err.slice(0, 120)}`);
  }
  return await res.blob(); // audio/mpeg blob
}
```

- [ ] **Step 3: Add ElevenLabs state and import to App.jsx**

Add import:
```js
import { fetchVoices, generateSpeech } from "./lib/elevenlabs.js";
```

Add state (after `scripts` state variables):
```js
const [voices, setVoices] = useState([]);
const [selectedVoice, setSelectedVoice] = useState("");
const [loadingVoices, setLoadingVoices] = useState(false);
const [audioJobs, setAudioJobs] = useState({}); // { [promptId]: { status, blob, blobUrl, error } }
```

- [ ] **Step 4: Load voices on mount**

Add `useEffect` inside the App component (after existing useEffects, if any):

```js
useEffect(() => {
  if (!import.meta.env.VITE_ELEVENLABS_API_KEY) return;
  setLoadingVoices(true);
  fetchVoices()
    .then(list => {
      setVoices(list);
      if (list.length > 0) setSelectedVoice(list[0].id);
    })
    .catch(err => console.error("Could not load ElevenLabs voices:", err))
    .finally(() => setLoadingVoices(false));
}, []);
```

- [ ] **Step 5: Add voice selector to the settings/sidebar area of the JSX**

In the sidebar/controls area (near the product section), add:

```jsx
{/* ── VOICE SELECTOR ── */}
{(voices.length > 0 || loadingVoices) && (
  <div style={{ marginTop: 16, borderTop: "1px solid #333", paddingTop: 16 }}>
    <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13, color: "#ccc" }}>
      Voice (ElevenLabs)
    </div>
    {loadingVoices ? (
      <div style={{ fontSize: 12, color: "#666" }}>Loading voices...</div>
    ) : (
      <select
        value={selectedVoice}
        onChange={e => setSelectedVoice(e.target.value)}
        style={{
          width: "100%", padding: "8px 10px", borderRadius: 6,
          border: "1px solid #444", background: "#1a1a1a",
          color: "#fff", fontSize: 13
        }}
      >
        {voices.map(v => (
          <option key={v.id} value={v.id}>
            {v.name}{v.category ? ` (${v.category})` : ""}
          </option>
        ))}
      </select>
    )}
  </div>
)}
```

- [ ] **Step 6: Add audio generation handler inside App component**

```js
const updateAudioJob = (pid, update) =>
  setAudioJobs(prev => ({ ...prev, [pid]: { ...prev[pid], ...update } }));

const generateAudio = async (pid, scriptText) => {
  if (!selectedVoice || !scriptText) return;
  updateAudioJob(pid, { status: "generating", blob: null, blobUrl: null, error: null });
  try {
    const blob = await generateSpeech(scriptText, selectedVoice);
    const blobUrl = URL.createObjectURL(blob);
    updateAudioJob(pid, { status: "done", blob, blobUrl, error: null });
  } catch (err) {
    updateAudioJob(pid, { status: "error", blob: null, blobUrl: null, error: err.message });
  }
};
```

- [ ] **Step 7: Add "Generate Audio" button and player to each image card**

In the prompt card JSX, add after the script display block:

```jsx
{/* Audio generation */}
{scripts[p.id] && selectedVoice && (
  <div style={{ marginTop: 8 }}>
    <button
      onClick={() => generateAudio(p.id, scripts[p.id])}
      disabled={audioJobs[p.id]?.status === "generating"}
      style={{
        padding: "6px 14px", borderRadius: 6, border: "none",
        background: audioJobs[p.id]?.status === "generating" ? "#1e3a5f" : "#2563eb",
        color: "#fff", fontSize: 12, cursor: "pointer"
      }}
    >
      {audioJobs[p.id]?.status === "generating" ? "Generating audio..." : "Generate Audio"}
    </button>
    {audioJobs[p.id]?.blobUrl && (
      <audio
        controls
        src={audioJobs[p.id].blobUrl}
        style={{ width: "100%", marginTop: 8 }}
      />
    )}
    {audioJobs[p.id]?.error && (
      <div style={{ fontSize: 12, color: "#ef4444", marginTop: 4 }}>
        {audioJobs[p.id].error}
      </div>
    )}
  </div>
)}
```

- [ ] **Step 8: Verify voice dropdown and audio generation**

Run app with real `VITE_ELEVENLABS_API_KEY` set. Confirm voice dropdown populates, generate images with a product name, generate scripts, click "Generate Audio" on one card — audio player should appear with the spoken script.

- [ ] **Step 9: Commit**

```bash
git add "nano lifestyle gen/src/lib/elevenlabs.js" "nano lifestyle gen/src/App.jsx"
git commit -m "feat: ElevenLabs voice dropdown and script-to-audio generation with eleven_v3"
```

---

## Task 6: HeyGen Talking-Photo Video Generation

**Files:**
- Create: `nano lifestyle gen/src/lib/heygen.js`
- Modify: `nano lifestyle gen/src/App.jsx`
- Modify: `nano lifestyle gen/.env`

HeyGen flow: upload audio blob to temp host (litterbox, same as existing ref image flow) to get a public URL → upload image to HeyGen as a photo-avatar asset → create talking-photo video using asset + audio URL → poll status every 8s → show video + download link when complete.

- [ ] **Step 1: Add HeyGen API key to `.env`**

Open `nano lifestyle gen/.env` and append:
```
VITE_HEYGEN_API_KEY=your_heygen_api_key_here
```
(Replace with the real key before running.)

- [ ] **Step 2: Create `src/lib/heygen.js`**

```js
// nano lifestyle gen/src/lib/heygen.js

const HEYGEN_KEY = import.meta.env.VITE_HEYGEN_API_KEY;
const BASE = "https://api.heygen.com";

// Upload audio blob to a temp public host so HeyGen can fetch it via URL.
// Uses the same litterbox.catbox.moe approach as the existing ref-image upload.
export async function uploadAudioToTemp(audioBlob) {
  const form = new FormData();
  form.append("reqtype", "fileupload");
  form.append("time", "1h");
  form.append("fileToUpload", audioBlob, `tts_${Date.now()}.mp3`);
  const res = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", {
    method: "POST",
    body: form,
  });
  const url = (await res.text()).trim();
  if (!url.startsWith("http")) throw new Error(`Audio upload failed: ${url.slice(0, 80)}`);
  return url;
}

// Download the KIE-generated image and upload it to HeyGen as a photo_avatar asset.
// Returns asset_id used in video generation.
export async function uploadImageAsset(imageUrl) {
  const imgRes = await fetch(imageUrl);
  const blob = await imgRes.blob();
  const form = new FormData();
  form.append("file", blob, `avatar_${Date.now()}.jpg`);
  form.append("type", "photo_avatar");
  const res = await fetch(`${BASE}/v1/asset`, {
    method: "POST",
    headers: { "X-Api-Key": HEYGEN_KEY },
    body: form,
  });
  const data = await res.json();
  if (!data.data?.asset_id) throw new Error(data.message || "HeyGen asset upload failed");
  return data.data.asset_id;
}

// Create a talking-photo video: the uploaded photo asset speaks using the audio URL.
// Returns video_id for polling.
export async function createTalkingPhotoVideo(assetId, audioUrl) {
  const res = await fetch(`${BASE}/v2/video/generate`, {
    method: "POST",
    headers: {
      "X-Api-Key": HEYGEN_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify({
      video_inputs: [{
        character: { type: "talking_photo", talking_photo_id: assetId },
        voice: { type: "audio", audio_url: audioUrl },
      }],
      dimension: { width: 720, height: 1280 },
      test: false,
    }),
  });
  const data = await res.json();
  if (!data.data?.video_id) throw new Error(data.message || "HeyGen video creation failed");
  return data.data.video_id;
}

// Poll video status. Resolves with { status, videoUrl }.
// status values: "pending" | "processing" | "completed" | "failed"
export async function getVideoStatus(videoId) {
  const res = await fetch(`${BASE}/v1/video_status.get?video_id=${videoId}`, {
    headers: { "X-Api-Key": HEYGEN_KEY },
  });
  const data = await res.json();
  return {
    status: data.data?.status,
    videoUrl: data.data?.video_url || null,
  };
}
```

- [ ] **Step 3: Add HeyGen state and import to App.jsx**

Add import:
```js
import { uploadAudioToTemp, uploadImageAsset, createTalkingPhotoVideo, getVideoStatus } from "./lib/heygen.js";
```

Add state (after `audioJobs` state):
```js
const [videoJobs, setVideoJobs] = useState({}); // { [promptId]: { status, videoId, videoUrl, error } }
const videoPollRefs = useRef({});
```

- [ ] **Step 4: Add video generation handler inside App component**

```js
const updateVideoJob = (pid, update) =>
  setVideoJobs(prev => ({ ...prev, [pid]: { ...prev[pid], ...update } }));

const pollVideo = (videoId, pid) => {
  const poll = async () => {
    try {
      const { status, videoUrl } = await getVideoStatus(videoId);
      if (status === "completed") {
        updateVideoJob(pid, { status: "done", videoUrl });
        delete videoPollRefs.current[pid];
        return;
      }
      if (status === "failed") {
        updateVideoJob(pid, { status: "error", error: "HeyGen video generation failed" });
        delete videoPollRefs.current[pid];
        return;
      }
      videoPollRefs.current[pid] = setTimeout(poll, 8000);
    } catch (err) {
      updateVideoJob(pid, { status: "error", error: err.message });
      delete videoPollRefs.current[pid];
    }
  };
  poll();
};

const generateVideo = async (pid, imageUrl, audioBlob) => {
  if (!imageUrl || !audioBlob) return;
  if (videoPollRefs.current[pid]) { clearTimeout(videoPollRefs.current[pid]); delete videoPollRefs.current[pid]; }
  updateVideoJob(pid, { status: "uploading_audio", videoId: null, videoUrl: null, error: null });
  try {
    const audioUrl = await uploadAudioToTemp(audioBlob);
    updateVideoJob(pid, { status: "uploading_image" });
    const assetId = await uploadImageAsset(imageUrl);
    updateVideoJob(pid, { status: "creating" });
    const videoId = await createTalkingPhotoVideo(assetId, audioUrl);
    updateVideoJob(pid, { status: "processing", videoId });
    pollVideo(videoId, pid);
  } catch (err) {
    updateVideoJob(pid, { status: "error", error: err.message });
  }
};
```

- [ ] **Step 5: Add "Generate Video" button, status, and download to each image card**

In the prompt card JSX, add after the audio controls block:

```jsx
{/* Video generation — enabled only when image is ready and audio blob exists */}
{audioJobs[p.id]?.blob && imgJobs[p.id]?.imageUrl && (
  <div style={{ marginTop: 8 }}>
    <button
      onClick={() => generateVideo(p.id, imgJobs[p.id].imageUrl, audioJobs[p.id].blob)}
      disabled={["uploading_audio", "uploading_image", "creating", "processing"].includes(videoJobs[p.id]?.status)}
      style={{
        padding: "6px 14px", borderRadius: 6, border: "none",
        background: ["uploading_audio","uploading_image","creating","processing"].includes(videoJobs[p.id]?.status) ? "#3b1f6b" : "#7c3aed",
        color: "#fff", fontSize: 12, cursor: "pointer"
      }}
    >
      {videoJobs[p.id]?.status === "uploading_audio" && "Uploading audio..."}
      {videoJobs[p.id]?.status === "uploading_image" && "Uploading image..."}
      {videoJobs[p.id]?.status === "creating" && "Creating video..."}
      {videoJobs[p.id]?.status === "processing" && "Processing (1-3 min)..."}
      {(!videoJobs[p.id] || videoJobs[p.id]?.status === "error" || videoJobs[p.id]?.status === "done") && "Generate Video"}
    </button>

    {videoJobs[p.id]?.status === "processing" && (
      <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
        HeyGen is rendering your talking video...
      </div>
    )}
    {videoJobs[p.id]?.error && (
      <div style={{ fontSize: 12, color: "#ef4444", marginTop: 4 }}>
        {videoJobs[p.id].error}
      </div>
    )}
    {videoJobs[p.id]?.videoUrl && (
      <div style={{ marginTop: 8 }}>
        <video
          controls
          src={videoJobs[p.id].videoUrl}
          style={{ width: "100%", borderRadius: 6 }}
        />
        <a
          href={videoJobs[p.id].videoUrl}
          download={`ugc_video_${p.id}.mp4`}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "block", marginTop: 6, textAlign: "center",
            padding: "6px 12px", borderRadius: 6, background: "#059669",
            color: "#fff", fontSize: 12, textDecoration: "none"
          }}
        >
          Download Video
        </a>
      </div>
    )}
  </div>
)}
```

- [ ] **Step 6: Verify full pipeline end-to-end**

Run app with real `VITE_HEYGEN_API_KEY` set:
1. Enter product name and description
2. Generate images (batch 1 for testing)
3. Wait for image to render on KIE.ai
4. Click "Generate Audio" → confirm audio player appears
5. Click "Generate Video" → confirm status updates through "Uploading audio..." → "Uploading image..." → "Creating video..." → "Processing (1-3 min)..."
6. After 1-3 minutes, confirm video player and Download button appear

- [ ] **Step 7: Commit**

```bash
git add "nano lifestyle gen/src/lib/heygen.js" "nano lifestyle gen/src/App.jsx"
git commit -m "feat: HeyGen talking-photo video generation with upload and download"
```

---

## Spec Coverage Check

| Requirement | Covered by Task |
|---|---|
| Pivot from photo gen to content gen | Task 2 |
| UGC creator poses (no editorial/magazine) | Task 1 |
| UGC creator backgrounds (no editorial) | Task 1 |
| Keep outfits + vibes | Task 2 (unchanged) |
| Product integration in one hand toward camera | Task 3 + Task 2 gen() |
| Seamless product/scene/lighting integration in prompt | Task 2 gen() productPrompt |
| Script generator based on product description | Task 4 |
| Random script-per-image association | Task 4 Step 3 |
| ElevenLabs voices dropdown (all user voices) | Task 5 |
| Default model eleven_v3 | Task 5 Step 2 |
| Script → audio via ElevenLabs | Task 5 |
| Image + audio → HeyGen talking photo video | Task 6 |
| Download video from web app | Task 6 Step 5 |

---

## API Keys Reference

| Variable | Where | What |
|---|---|---|
| `VITE_GEMINI_API_KEY` | `nano lifestyle gen/.env` | Already present |
| `VITE_KIE_API_KEY` | `nano lifestyle gen/.env` | Already present |
| `VITE_ELEVENLABS_API_KEY` | `nano lifestyle gen/.env` | **Add before Task 5** |
| `VITE_HEYGEN_API_KEY` | `nano lifestyle gen/.env` | **Add before Task 6** |

ElevenLabs key: https://elevenlabs.io/app/settings/api-keys
HeyGen key: https://app.heygen.com/settings/api-integration
