import { useState, useCallback, useRef } from "react";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const KIE_API_KEY = import.meta.env.VITE_KIE_API_KEY;

const KIE_MODELS = [
  { id: "nano-banana-2", label: "🍌 Nano Banana 2" },
  { id: "nano-banana-pro", label: "🍌 NB Pro" },
  { id: "gpt-image-2-text-to-image", label: "GPT Image 2" },
  { id: "gpt-image-2-image-to-image", label: "GPT Image 2 I2I" },
];

const ASPECT_RATIOS = [
  { id: "auto", label: "Auto" },
  { id: "4:5", label: "4:5" },
  { id: "9:16", label: "9:16" },
  { id: "16:9", label: "16:9" },
  { id: "1:1", label: "1:1" },
];

const RESOLUTIONS = [
  { id: "1K", label: "1K" },
  { id: "2K", label: "2K" },
  { id: "4K", label: "4K" },
];

const DEFAULT_CHARACTER =
  "Young Latina woman, early-to-mid 20s, warm olive skin, straight dark brown hair with subtle caramel highlights, center-parted and falling past shoulders, defined dark eyebrows, dark brown almond-shaped eyes, natural soft glam makeup with nude lip, heart-shaped face, delicate features, silver heart-shaped stud earrings";

const POSES = [
  "chin resting on hand, slight head tilt, soft gaze into camera",
  "phone held slightly above eye level, one hand touching hair, relaxed expression",
  "looking away from camera mid-laugh, candid catch",
  "over-the-shoulder glance back at camera, mysterious and soft",
  "hand partially covering lower face, eyes doing all the talking",
  "fingers lightly touching jawline, slight pout, direct eye contact",
  "lying on bed looking up at camera, dreamy catch-light in eyes",
  "one hand running through hair, wind-blown effect, natural smile",
  "sunglasses half-lifted, slight smirk, confident and cool",
  "profile shot with eyes closed, peaceful and serene expression",
  "mirror selfie, relaxed posture, phone at chest level, natural stance",
  "crouching in front of full-length mirror, elbow on knee, nonchalant",
  "standing mirror shot, one hand in pocket, slight lean, effortless",
  "seated on floor cross-legged in front of mirror, minimal and clean",
  "mirror selfie from behind showing outfit and hair, glancing at reflection",
  "walking on street mid-stride, slight motion, looking at camera",
  "sitting at café table, coffee in hand, gazing out window",
  "leaning on railing, city behind, arms crossed casually",
  "sitting on stairs, one leg extended, scrolling phone, candid",
  "lying flat surrounded by scattered props, shot from directly above",
  "holding iced coffee walking, caught mid-sip, street background",
  "sitting in car backseat, golden window light on face, pensive",
  "reading book on couch, legs tucked, cozy and unbothered",
  "adjusting earring or necklace, close-up, soft focus background",
  "looking through window, natural light contouring face, contemplative",
];

const VIBES = [
  { tag: "clean girl evolved", full: "clean girl evolved — minimal makeup, lit-from-within skin, slicked hair" },
  { tag: "glitchy glam", full: "glitchy glam — asymmetric details, bold eye, perfectly imperfect" },
  { tag: "quiet luxury", full: "quiet luxury — expensive-looking neutrals, no logos, refined" },
  { tag: "raw aesthetic", full: "raw aesthetic — unfiltered, slightly unflattering, proof of realness" },
  { tag: "soft glam", full: "soft glam — warm taupe eyes, nude lip liner blended, dewy skin" },
  { tag: "indie sleaze", full: "indie sleaze revival — messy energy, flash photography, chaotic cool" },
  { tag: "dark romantic", full: "dark romantic — moody tones, velvet textures, intense gaze" },
  { tag: "coquette", full: "coquette — bows, soft pink, feminine and playful" },
  { tag: "old money", full: "old money casual — cashmere, loafers, understated wealth" },
  { tag: "cottagecore city", full: "cottagecore city — floral meets urban, nature textures in concrete" },
  { tag: "mob wife", full: "mob wife energy — gold jewelry, structured shoulders, power" },
  { tag: "tomboy chic", full: "tomboy chic — relaxed fit, sneakers, confident and easy" },
  { tag: "art school", full: "art school kid — layered, unexpected combos, intellectual cool" },
  { tag: "latte makeup", full: "latte makeup — warm monochrome browns, cozy and polished" },
  { tag: "ethereal grunge", full: "ethereal grunge — soft light meets dark wardrobe, dreamy contradiction" },
];

// ═══════════════════════════════════════════════════════════
// OUTFITS PAIRED TO VIBES — outfit MUST match the aesthetic
// Each vibe has 5-8 coherent outfits, clase media alta MX
// ═══════════════════════════════════════════════════════════
const VIBE_OUTFITS = {
  "clean girl evolved": [
    "slicked-back low bun, matching knit set in oatmeal, small gold hoops, Veja sneakers",
    "perfectly fitted white tee, straight-leg cream trousers, dainty gold necklace, clean sneakers",
    "ribbed tank top tucked into high-waisted linen pants, minimal gold rings, hair slicked back",
    "silk cami in nude tone, tailored wide-leg pants, small gold studs, dewy bare skin",
    "cashmere crewneck in beige, straight-leg jeans, loafers, slicked ponytail, no visible logos",
    "fitted mock-neck in white, midi skirt in tan, kitten heels, pearl earrings, lip gloss only",
  ],
  "glitchy glam": [
    "asymmetric cut-out top in metallic, leather pants, mismatched earrings, bold eye makeup",
    "one-shoulder bodysuit, wide-leg trousers, chunky silver rings, graphic eyeliner",
    "mesh top over contrasting bralette, vinyl skirt, platform boots, glitter eyeshadow",
    "oversized deconstructed blazer, one shoulder exposed, mini skirt, bold lip color",
    "cropped jacket with unexpected zipper detail, high-waisted shorts, combat boots, neon accent",
    "color-block outfit — half neon half neutral, asymmetric hem, statement chain",
  ],
  "quiet luxury": [
    "cashmere turtleneck in camel, tailored wool trousers, leather loafers, no visible logos",
    "cream silk blouse, high-waisted pleated pants, pointed flats, gold watch, Hermès-style scarf",
    "fitted navy blazer, white cotton shirt, straight-leg cream pants, ballet flats, pearl studs",
    "camel overcoat draped on shoulders, all-white underneath, leather bag, suede boots",
    "knit polo in muted sage, tailored shorts, leather sandals, minimal gold bracelet",
    "wrap dress in solid neutral tone, delicate chain necklace, heeled mules, structured bag",
    "cashmere cardigan over silk cami, wide-leg trousers, pointed toe flats, old money polish",
  ],
  "raw aesthetic": [
    "oversized vintage band tee, baggy jeans slightly too long, beat-up Converse, no accessories",
    "plain white tank top, low-rise cargo pants, messy hair, zero makeup visible",
    "oversized hoodie half-zipped, biker shorts, dirty sneakers, AirPods dangling, real life",
    "wrinkled linen button-down untucked, cutoff denim shorts, flip flops, undone energy",
    "faded graphic tee from Mercado, straight-leg jeans with knee wear, dad sneakers",
    "basic black leggings, oversized university crewneck, slides, coffee-stained aesthetic",
  ],
  "soft glam": [
    "satin midi skirt in champagne, fitted knit top, kitten heels, gold layered necklaces, dewy skin",
    "silk blouse slightly unbuttoned in blush tone, tailored pants, heeled mules, soft curls",
    "matching set in dusty rose, small gold hoops, nude lip, softly curled hair",
    "off-shoulder cashmere sweater, fitted jeans, suede ankle boots, warm taupe eye makeup",
    "wrap top in warm nude, pleated midi skirt, strappy sandals, pearl drop earrings",
    "fitted ribbed dress in caramel, gold cuff bracelet, heeled sandals, bronzed glow",
  ],
  "indie sleaze": [
    "vintage band tee cut into crop, low-rise skinny jeans, chunky belt, smudged eyeliner",
    "mesh top over black bralette, ripped jeans, leather boots, messy hair, cigarette-adjacent energy",
    "slip dress over baby tee, platform boots, layered necklaces, undone makeup",
    "leather jacket thrown over mini dress, fishnet details, silver jewelry everywhere",
    "denim mini skirt, oversized vintage jacket, graphic tee underneath, scuffed boots",
    "sheer blouse barely buttoned, high-waisted jeans, belt hanging loose, chaotic cool",
  ],
  "dark romantic": [
    "black velvet slip dress, silver pendant necklace, pointed boots, dark berry lip",
    "all-black — turtleneck, slim pants, stacked silver rings, intense dark eye",
    "lace-trimmed cami in black, wide-leg trousers, long coat, dramatic earrings",
    "fitted black dress with sheer sleeves, choker, heeled boots, moody polish",
    "oversized dark blazer, silk cami underneath, slim pants, dark red nail polish",
    "black midi skirt, burgundy knit top, ankle boots, antique-style ring, brooding elegance",
  ],
  "coquette": [
    "ribbon-tied blouse in soft pink, pleated mini skirt, mary janes, hair bow",
    "white babydoll top with lace trim, light-wash jeans, ballet flats, pearl headband",
    "fitted cardigan with pearl buttons, satin mini skirt, kitten heels, dainty chain",
    "pastel floral dress, puff sleeves, white ankle socks, vintage-style shoes, bow in hair",
    "cream corset-style top, high-waisted trousers, slingback heels, soft pink lip, ribbons",
    "lace-trimmed cami in baby blue, pleated skirt, ballet flats, heart pendant necklace",
  ],
  "old money": [
    "cashmere V-neck sweater draped over shoulders, white cotton shirt, pressed chinos, leather loafers, gold watch",
    "navy blazer, white linen pants, boat shoes or espadrilles, pearl studs, no logos anywhere",
    "polo shirt in muted color, tailored bermuda shorts, leather belt, clean white sneakers, hair pulled back neatly",
    "cream cable-knit sweater, high-waisted tailored trousers, ballet flats, silk scarf tied on bag",
    "crisp white button-down tucked into high-waisted navy skirt, leather flats, single strand pearls",
    "camel coat over all-white outfit, leather gloves, structured bag, understated diamond studs",
    "linen blazer in beige, matching wide-leg pants, white tee underneath, leather sandals, old money ease",
  ],
  "cottagecore city": [
    "floral midi dress, woven belt, leather sandals, straw bag, wildflower energy",
    "linen button-down in sage green, wide-leg cotton pants, Birkenstocks, woven tote",
    "linen blouse with subtle embroidery detail, straight-leg jeans, leather sandals, woven bag",
    "gingham print top, high-waisted linen shorts, espadrilles, basket bag",
    "prairie-style dress with puff sleeves, ankle boots, layered pendant necklaces",
    "oversized cardigan over floral cami, flowing skirt, leather sandals, nature textures",
  ],
  "mob wife": [
    "structured blazer with gold buttons, fitted black pants, statement gold earrings, red lip, heels",
    "fur-trimmed coat (or faux fur), all-black underneath, oversized sunglasses, gold chain, power stance",
    "fitted turtleneck dress, gold belt, pointed boots, large gold hoops, dark lip",
    "power suit — double-breasted blazer, matching pants, no shirt under, gold cuff bracelet",
    "leopard print blouse, black leather pants, stiletto boots, chunky gold rings",
    "black pencil skirt, silk shirt, fur stole, red nails, oversized dark sunglasses",
  ],
  "tomboy chic": [
    "oversized denim jacket, white crop top, baggy cargo pants, clean AF1s, minimal jewelry",
    "graphic tee, straight-leg chinos, New Balance 550s, baseball cap backwards",
    "oversized flannel shirt open, tank underneath, baggy jeans, Converse, messy ponytail",
    "bomber jacket, fitted joggers, retro sneakers, small gold studs, effortless",
    "plain hoodie, wide-leg jeans, Vans slip-ons, tote bag, no-makeup look",
    "button-down oxford rolled at sleeves, relaxed-fit pants, loafers, watch, clean boyish charm",
  ],
  "art school": [
    "layered look — turtleneck under oversized shirt under blazer, wide-leg pants, Docs, tote full of books",
    "paint-stained jeans (real or aesthetic), fitted black tee, chunky glasses, Converse, intellectual",
    "vintage corduroy jacket, striped shirt, high-waisted trousers, leather bag, mismatched earrings",
    "all-black with one unexpected color pop — red scarf or yellow bag, architectural jewelry",
    "oversized knit vest over button-down, pleated pants, platform loafers, artsy rings",
    "Japanese-inspired layering — linen coat, draped top, wide pants, leather sandals, gallery-ready",
  ],
  "latte makeup": [
    "monochrome brown outfit — chocolate knit top, tan tailored pants, caramel leather bag",
    "warm beige matching set, gold jewelry, nude-tone mules, iced latte in hand",
    "espresso-colored slip skirt, cream ribbed top, brown suede boots, gold hoops",
    "camel turtleneck, brown leather jacket, straight-leg jeans in warm wash, tan boots",
    "oatmeal oversized sweater, brown wide-leg pants, Birkenstock Boston clogs, tonal warmth",
    "mocha-colored wrap dress, gold chain, nude heels, warm bronzed skin, cozy-polished",
  ],
  "ethereal grunge": [
    "dark oversized band tee, sheer tights, combat boots, silver chain, smudged soft eye",
    "black slip dress, chunky cardigan thrown over, Dr. Martens, messy hair, dreamy but dark",
    "vintage leather jacket, floral dress underneath, platform boots, contradiction energy",
    "ripped black jeans, soft cream mohair sweater, silver rings, ethereal vs hard contrast",
    "dark maxi skirt, fitted graphic tee, layered silver necklaces, worn-in boots, soft grunge",
    "all-black with one soft element — cream scarf or pearl earring — grunge meets angel",
  ],
};

// ═══════════════════════════════════════════════════════════
// LIGHTING PRESETS by environment type
// Each bg references a type → gets coherent lighting options
// ═══════════════════════════════════════════════════════════
const LIGHT_PRESETS = {
  home_day: [
    "soft morning window light, warm and diffused through sheer curtains",
    "overcast window light, diffused and even, no hard shadows",
    "golden hour light streaming through window, long warm shadows",
    "window light from one side, soft chiaroscuro, moody and intimate",
  ],
  home_night: [
    "warm lamp glow, intimate and close, amber tones",
    "ring light reflection in eyes, evenly lit face, beauty-content style",
    "overhead light slightly warm, cozy interior ambiance",
    "candlelight or string lights, soft warm bokeh",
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
  office_modern: [
    "soft overhead office light, clean and even, professional",
    "large window light from one side, corporate but flattering",
    "overcast daylight through floor-to-ceiling windows, editorial",
    "golden hour streaming through office windows, warm contrast",
  ],
  street_day: [
    "golden hour side lighting, warm tones, soft shadows on face",
    "overcast diffused light, no hard shadows, even skin tone, editorial",
    "harsh midday sun, sharp defined shadows, confident and unflinching",
  ],
  street_golden: [
    "golden hour side lighting, warm tones, soft shadows on face",
    "backlit with rim light catching hair edges, face in warm shadow",
    "sunset glow from behind, warm orange halo on hair and shoulders",
  ],
  street_night: [
    "neon sign glow, colored light on skin, nightlife atmosphere",
    "blue hour twilight, cool ambient tones, warm skin contrast",
    "street lamp overhead, warm tungsten pool of light, dark surroundings",
    "mixed neon and ambient city light, cinematic urban glow",
  ],
  street_trees: [
    "dappled sunlight through tree canopy, organic shadow patterns on skin",
    "golden hour light breaking through branches, warm rim highlights",
    "overcast diffused light filtering through leaves, soft and even",
  ],
  cafe_interior: [
    "warm Edison bulb overhead, amber cast, soft highlights on face",
    "window light mixed with warm interior, natural and cozy",
    "candlelight on table, warm intimate glow, soft shadows",
  ],
  restaurant_upscale: [
    "warm ambient restaurant lighting, soft overhead spots, intimate",
    "candlelit table, golden glow on face, dark background",
    "mixed warm interior light with blue hour window light, moody and chic",
  ],
  rooftop: [
    "golden hour side lighting, warm tones, city glow behind",
    "backlit with rim light catching hair edges, skyline silhouette",
    "sunset glow, warm orange halo, panoramic backdrop",
    "blue hour twilight, cool ambient with warm string lights",
  ],
  museum_gallery: [
    "soft diffused gallery overhead light, clean and even on face",
    "cool white museum lighting, minimal shadows, editorial feel",
    "directional spot light from above, subtle face shadows, dramatic",
  ],
  shop_interior: [
    "soft diffused natural light through glass storefront",
    "warm interior mixed with daylight from entrance, inviting",
    "overcast light filtering in, gentle and even, colors saturated",
  ],
  market_outdoor: [
    "golden hour warm light filtering between stalls",
    "dappled light through market canopies, patchy sun and shade",
    "overcast afternoon, soft diffused, colors pop without harsh shadow",
  ],
  pool_beach: [
    "harsh midday sun, sharp defined shadows, confident and unflinching",
    "reflected pool light bouncing up onto face, aqua tint",
    "golden hour poolside, warm light with cool water reflections",
  ],
  beach_tropical: [
    "harsh tropical sun filtered through palapa, striped shadow patterns",
    "golden hour beach light, warm and soft, ocean reflecting fill light",
    "overcast beach light, bright and even, dreamy soft glow",
  ],
  colonial_exterior: [
    "golden hour side light, warm tones on painted colonial walls",
    "overcast diffused light, saturated wall colors pop, editorial",
    "harsh midday sun, deep shadows from arches and doorways, high contrast",
  ],
  car_interior: [
    "window light from side, filtered through car glass, soft and directional",
    "golden hour light streaming through rear window, warm lens flare",
    "passing street lights and neon, moving colored light on face",
  ],
  gym_studio: [
    "overhead fluorescent gym light, slightly cool, raw aesthetic",
    "natural light from large studio windows, bright and clean",
    "directional overhead spot, dramatic shadows, intense",
  ],
  park_outdoor: [
    "dappled sunlight through leaves, organic shadow patterns on skin",
    "golden hour side lighting, warm and soft through open air",
    "overcast diffused outdoor light, gentle and even",
  ],
  flash_raw: [
    "direct flash, slightly overexposed, party-raw aesthetic",
    "harsh on-camera flash, flat light, 2am energy, authentic",
    "bounce flash off ceiling, softer but still raw, nightlife feel",
  ],
  minimal_studio: [
    "ring light reflection in eyes, evenly lit face, beauty-content style",
    "soft natural window light from side, minimal shadows, clean",
    "overcast diffused light, no hard shadows, even skin tone, editorial",
    "direct flash, slightly overexposed, raw aesthetic",
  ],
};

// ═══════════════════════════════════════════════════════════
// 150 BACKGROUNDS — All Mexico, clase media alta
// Format: [description, lighting_preset_key]
// ═══════════════════════════════════════════════════════════
const BG_DATA = [
  // ━━━ SU DEPA (25) ━━━
  ["her living room in Polanco apartment, warm wood floors, monstera plant, curated bookshelf, beige sofa, neutral tones", "home_day"],
  ["her bedroom, unmade white linen sheets, morning light through sheer curtains, nightstand with candle and book", "home_day"],
  ["her bedroom at night, warm string lights, soft lamp glow, cozy and intimate", "home_night"],
  ["sitting on her bed cross-legged, white bedding, throw pillows, laptop open, cozy morning", "home_day"],
  ["her bathroom vanity mirror, white marble countertop, skincare products arranged neatly, clean minimal", "home_bathroom"],
  ["her kitchen counter, marble island, espresso machine, fresh flowers in vase, morning light", "home_kitchen"],
  ["her living room couch, neutral throw blanket, coffee table with candle and art book, warm tones", "home_day"],
  ["her apartment balcony overlooking CDMX, plants on railing, city view, morning coffee moment", "street_golden"],
  ["her closet or dressing area, clothes hung neatly, full-length mirror, getting-ready moment", "home_day"],
  ["her home office desk, MacBook, small plant, organized workspace, natural light from window", "office_modern"],
  ["her living room floor, yoga mat rolled out, morning stretch moment, soft light", "home_day"],
  ["her apartment hallway, clean white walls, single art piece, leading lines, minimal", "home_day"],
  ["her dining table, ceramic plates, fresh fruit, morning breakfast setup, warm tones", "home_kitchen"],
  ["her bathtub, bubble bath moment, candles lit around, soft warm glow, intimate", "home_night"],
  ["leaning on her kitchen counter, coffee mug in hand, casual morning, relaxed", "home_kitchen"],
  ["her apartment entrance, decorative mirror by door, keys in hand, about to leave", "home_day"],
  ["sitting on floor of her living room, back against couch, scrolling phone, cozy carpet", "home_day"],
  ["her bedroom window seat or ledge, looking out at CDMX skyline, contemplative", "home_day"],
  ["her apartment rooftop or terrace, string lights and potted plants, CDMX evening skyline", "rooftop"],
  ["standing by her apartment floor-to-ceiling window, city view, silhouette moment", "home_day"],
  ["her vanity table, doing makeup, mirror reflection, beauty tools arranged, getting ready", "home_night"],
  ["her living room with TV off, book in hand, wine glass on table, evening wind-down", "home_night"],
  ["her apartment stairwell, clean modern building, neutral walls, architectural lines", "office_modern"],
  ["lying on her living room rug, overhead shot, surrounded by magazines and snacks", "home_day"],
  ["her kitchen making something, hands in motion, ingredients on counter, lifestyle candid", "home_kitchen"],

  // ━━━ OFICINA / COWORKING (12) ━━━
  ["modern coworking space in CDMX (WeWork or similar), open plan, clean desks, green plants", "office_modern"],
  ["her office desk, dual monitor setup, coffee cup, organized with personal touches", "office_modern"],
  ["corporate elevator lobby, marble floors, clean lines, professional but aesthetic", "office_modern"],
  ["meeting room with glass walls, CDMX skyline visible, modern chairs, presentation on screen", "office_modern"],
  ["office break room or kitchen, making coffee, casual work moment", "office_modern"],
  ["coworking lounge area, velvet sofa, coffee table, laptop balanced on lap, relaxed work", "cafe_interior"],
  ["standing in office hallway, phone in hand, between meetings, power stance", "office_modern"],
  ["office rooftop terrace, city view, lunch break moment, fresh air", "rooftop"],
  ["walking through Santa Fe corporate district, glass buildings, modern CDMX", "street_day"],
  ["Reforma office tower lobby, modern architecture, glass and steel, professional energy", "office_modern"],
  ["creative studio or agency office, colorful walls, design references pinned up", "office_modern"],
  ["outdoor terrace of a coworking in Condesa, laptop on table, trees around, work-life balance", "street_trees"],

  // ━━━ IBERO CAMPUS SANTA FE — ella estudia Psicología (15) ━━━
  ["Ibero campus main walkway between buildings, modern architecture, students walking, backpack on", "office_modern"],
  ["Biblioteca Francisco Xavier Clavigero at Ibero, massive university library interior, studying with laptop", "office_modern"],
  ["Ibero campus outdoor seating area, concrete benches, green areas, between-classes moment", "park_outdoor"],
  ["Ibero cafetería or food court, tray with coffee, textbooks on table, student life", "cafe_interior"],
  ["Ibero campus green area, sitting on grass with friends blurred, sunny afternoon, college vibes", "park_outdoor"],
  ["walking out of Ibero building, stairs, modern campus architecture, heading to next class", "street_day"],
  ["Ibero gym or sports area, post-workout, athletic wear, campus fitness moment", "gym_studio"],
  ["Ibero campus parking lot, getting into or out of car, backpack and coffee, daily commute", "street_day"],
  ["study group table at Ibero library, notebooks and laptops, collaborative learning moment", "office_modern"],
  ["Ibero hallway between lecture halls, phone in hand, walking, natural light from large windows", "office_modern"],
  ["sitting in Ibero outdoor amphitheater or forum area, campus event vibes, socializing", "park_outdoor"],
  ["Ibero campus with Santa Fe skyline visible behind, modern university meets corporate district", "office_modern"],
  ["coffee run near Ibero campus, Santa Fe area café, student budget-friendly spot, quick cortado", "cafe_interior"],
  ["Ibero campus at golden hour, warm light on modern buildings, end of afternoon classes", "street_golden"],
  ["Centro Comercial Santa Fe food court or terrace, post-class shopping or lunch with friends", "office_modern"],

  // ━━━ UNI LIFE / STUDENT LIFESTYLE (10) ━━━
  ["studying at home desk, psych textbooks and notes spread out, laptop open, late night grind", "home_night"],
  ["Uber ride to Ibero from Condesa or Roma, morning commute, Santa Fe traffic, coffee in hand", "car_interior"],
  ["carrying textbooks and iced coffee, walking into campus, Monday morning energy", "street_day"],
  ["FaceTime or study Zoom call on laptop, cozy at home, psych class remote day", "home_day"],
  ["post-exam celebration brunch with friends, restaurant, relief and happiness", "cafe_interior"],
  ["presentation prep at home, laptop and notes, professional outfit ready on hanger behind", "home_day"],
  ["weekend study session at a café in Roma or Condesa, textbooks and matcha, productive vibes", "cafe_interior"],
  ["graduation prep or end-of-semester moment, dress shopping or celebration planning", "shop_interior"],
  ["driving to campus on Prolongación Reforma, Santa Fe buildings visible, morning routine", "car_interior"],
  ["after-class shopping at Centro Santa Fe mall, bags in hand, rewarding herself", "office_modern"],

  // ━━━ CDMX CALLES Y COLONIAS (30) ━━━
  ["colorful building facade on a street in Roma Norte, CDMX, pastel pink or terracotta walls, iron balconies", "street_day"],
  ["tree-lined street in La Condesa, CDMX, art deco building facades, jacaranda trees", "street_trees"],
  ["Avenida Amsterdam roundabout in Condesa, green park strip, joggers blurred behind", "street_trees"],
  ["Coyoacán side street, tree-lined sidewalk, quiet residential area, weekend walk vibes", "street_trees"],
  ["Polanco sidewalk near Presidente Masaryk, luxury storefronts blurred behind, clean urban feel", "street_day"],
  ["Centro Histórico alley, weathered colonial walls, murals and street art, raw texture", "street_day"],
  ["Paseo de la Reforma sidewalk, Ángel de la Independencia blurred in background, wide avenue", "street_day"],
  ["crossing street at a Roma Norte intersection, motion-blurred cars, sharp subject", "street_day"],
  ["Parque México in Condesa, art deco fountain, lush green trees, dog walkers blurred", "park_outdoor"],
  ["Chapultepec Castle area, stone pathways, Bosque de Chapultepec trees, historic vibe", "park_outdoor"],
  ["sitting on a bench in Jardín Centenario Coyoacán, ice cream in hand, casual weekend", "park_outdoor"],
  ["San Ángel residential street, stone walls, mature trees, quiet upscale neighborhood", "street_trees"],
  ["Juárez neighborhood, mix of modern and old buildings, trendy restaurants visible", "street_day"],
  ["Roma Sur quiet residential street, vintage Volkswagen parked, tree shadows on sidewalk", "street_trees"],
  ["Uber pulling up on a Condesa corner, evening light, about to go out, anticipation", "street_golden"],
  ["Colonia Nápoles residential street, mid-century buildings, calm urban feel", "street_day"],
  ["Santa Fe pedestrian bridge or walkway, modern glass buildings on both sides", "office_modern"],
  ["Avenida Insurgentes sidewalk, busy CDMX energy, storefronts, urban pulse", "street_day"],
  ["Del Valle neighborhood park, families in background, weekend morning vibe", "park_outdoor"],
  ["CDMX street at blue hour, city lights beginning to glow, twilight magic", "street_night"],
  ["Roma Norte corner with iconic round balcony building, golden hour, classic CDMX", "street_golden"],
  ["walking under jacaranda trees in full bloom, purple petals on ground, CDMX spring", "street_trees"],
  ["WeWork terrace in Insurgentes, laptop closed, coffee in hand, taking a break from work", "office_modern"],
  ["Reforma skyline from a high floor window, CDMX urban sprawl, Torre Mayor visible", "office_modern"],
  ["Tlalpan residential area, quiet tree-lined street, stone walls, southern CDMX calm", "street_trees"],
  ["Pedregal residential area, volcanic rock walls, lush gardens, upscale quiet neighborhood", "street_trees"],
  ["Desierto de los Leones forest path, pine trees, misty morning, nature escape near CDMX", "park_outdoor"],
  ["Viveros de Coyoacán park, runners blurred, tree-lined paths, morning exercise vibe", "park_outdoor"],
  ["CDMX metro station entrance, tiled walls, urban texture, city life", "street_day"],
  ["Mercado Roma exterior, trendy food hall entrance, Roma Norte foodie culture", "street_day"],

  // ━━━ CAFÉS Y RESTAURANTES — con nombres reales (30) ━━━
  ["Café de Nadie in Roma Norte, specialty coffee, minimalist interior, natural light, cool crowd", "cafe_interior"],
  ["Cafebrería El Péndulo Condesa, books and coffee, warm amber tones, intellectual cozy", "cafe_interior"],
  ["Matcha Mío Condesa, minimalist white and sage green decor, ceramic matcha latte, aesthetic", "cafe_interior"],
  ["Forte Bread & Coffee Roma Norte, exposed brick, stone oven visible, artisan bread display", "cafe_interior"],
  ["Qūentin Café Condesa, white marble bar, minimalist sophisticated, natural light, laptop open", "cafe_interior"],
  ["Niddo Juárez, open spaces with plants, textured walls, vibrant aesthetic, brunch plate on table", "cafe_interior"],
  ["Sede Café Condesa or Polanco, blue and white branding, quick matcha or cortado, modern minimal", "cafe_interior"],
  ["Monarch Haus Polanco, premium coffee, Korean-Mexican fusion aesthetic, sleek interior", "cafe_interior"],
  ["Brutho Café Condesa, brunch vibes, pan francés on plate, warm casual interior", "cafe_interior"],
  ["Hasta el Cuerno Condesa, croissant café, cute pastry on marble table, Instagram-ready", "cafe_interior"],
  ["Tiffany & Co. Blue Box Café Polanco on Masaryk, luxury brunch, iconic blue aesthetic", "restaurant_upscale"],
  ["Cardinal café Condesa, small cozy spot, excellent cortado, laptop-friendly, banana bread", "cafe_interior"],
  ["Café Avellaneda Roma, turquoise interior, specialty Mexican beans, intimate atmosphere", "cafe_interior"],
  ["Dalloway Casa de Té Roma, English tea house aesthetic, scones and pastries, literary vibes", "cafe_interior"],
  ["Isabella Café Roma Norte, pink aesthetic interior, brunch spot, dreamy pastel decor", "cafe_interior"],
  ["Derba Matcha Café inside Andaz Condesa hotel, matcha-forward menu, design-hotel lobby vibes", "cafe_interior"],
  ["La Romana Roma Norte, day café night wine bar, romantic atmosphere, cool concept spot", "restaurant_upscale"],
  ["Rosetta café-bakery Roma, stunning architecture, famous rol de guayaba, line-worthy", "cafe_interior"],
  ["outdoor brunch terrace in Condesa, marble table, wicker chairs, mimosas, Saturday morning", "street_trees"],
  ["rooftop restaurant terrace in CDMX, city skyline with Torre Reforma visible, sunset cocktail", "rooftop"],
  ["upscale Mexican restaurant, candlelit table, exposed stone walls, mezcal glass, date night", "restaurant_upscale"],
  ["sushi restaurant in Polanco (Kura or Nobu style), dark wood interior, omakase bar, sophisticated", "restaurant_upscale"],
  ["Italian restaurant terrace in Roma, string lights, evening dinner, natural wine, romantic", "restaurant_upscale"],
  ["mezcalería in Roma or Juárez, dim amber lighting, smoky intimate atmosphere, craft cocktails", "restaurant_upscale"],
  ["brunch restaurant with floor-to-ceiling windows, natural light flooding, avocado toast moment", "cafe_interior"],
  ["late-night taquería counter, tiled walls, casual but aesthetic, post-bar taco run", "flash_raw"],
  ["wine bar in Roma Norte, exposed brick, dim warm lighting, natural wine, elegant casual", "restaurant_upscale"],
  ["Pujol or Quintonil-style fine dining, tasting menu moment, elegant plating, special occasion", "restaurant_upscale"],
  ["outdoor café on Álvaro Obregón street in Roma, people-watching, iced latte, tree-lined", "street_trees"],
  ["Lardo or Blanco Colima style restaurant, marble tables, open kitchen, modern Mexican cuisine", "restaurant_upscale"],

  // ━━━ SHOPPING Y LIFESTYLE (15) ━━━
  ["inside Antara Fashion Hall mall, modern architecture, luxury storefronts blurred", "office_modern"],
  ["Artz Pedregal interior, contemporary design, skylights, upscale shopping", "office_modern"],
  ["walking through Mercado Roma, gourmet food stalls, trendy market vibes", "market_outdoor"],
  ["flower shop in Condesa, surrounded by blooms, soft natural colors, romantic", "shop_interior"],
  ["vintage clothing store in Roma, racks of curated pieces, retro decor", "shop_interior"],
  ["bookstore aisle, shelves towering, holding a book, intellectual moment", "shop_interior"],
  ["Palacio de Hierro beauty section, glossy counters, makeup displays, luxury retail", "office_modern"],
  ["plant shop or vivero, surrounded by greenery, terracotta pots, earthy vibes", "shop_interior"],
  ["record store or vinyl shop, crates of records, retro posters on wall", "shop_interior"],
  ["art supply store, colorful paints and materials, creative energy", "shop_interior"],
  ["trying on sunglasses at an optical shop, mirror selfie, playful shopping moment", "shop_interior"],
  ["Zara or & Other Stories fitting room, trying on clothes, mirror selfie, shopping day", "shop_interior"],
  ["Antara or Artz Pedregal outdoor area, modern landscaping, shopping bags, afternoon stroll", "street_day"],
  ["high-end gym reception or lobby (Sports World or similar), clean modern, post-workout", "gym_studio"],
  ["salon or beauty studio, getting hair done, mirror reflection, pampering moment", "shop_interior"],

  // ━━━ CULTURA Y MUSEOS (12) ━━━
  ["Museo Soumaya interior, curved white walls, modern art collection, striking architecture", "museum_gallery"],
  ["Museo Tamayo gallery, contemporary art blurred behind, clean white space", "museum_gallery"],
  ["MUAC (Museo Universitario) interior, brutalist concrete, avant-garde art", "museum_gallery"],
  ["Museo Jumex interior, contemporary white space, modern art installation behind", "museum_gallery"],
  ["Kurimanzutto or OMR gallery opening, wine glass in hand, art crowd blurred behind", "museum_gallery"],
  ["Biblioteca Vasconcelos interior, massive hanging bookshelves, architectural wonder", "museum_gallery"],
  ["art gallery opening in Roma Norte, white walls, wine in hand, cultural social event", "museum_gallery"],
  ["Cineteca Nacional exterior or lobby, film culture, modern architecture, evening screening", "street_night"],
  ["Foro Lindbergh or outdoor theater, cultural event vibes, audience blurred", "street_golden"],
  ["walking past a mural in Juárez or Roma, urban art as background, editorial street moment", "street_day"],
  ["photography exhibition, framed prints on walls, contemplative viewing", "museum_gallery"],
  ["Kurimanzutto gallery or similar contemporary space, cutting-edge art, minimal interior", "museum_gallery"],

  // ━━━ ESCAPADAS FANCY CERCA DE CDMX (18) ━━━
  ["boutique hotel pool in Valle de Bravo, turquoise water, pine forest backdrop, weekend luxury", "pool_beach"],
  ["San Miguel de Allende boutique hotel rooftop, sunset over town, cocktail, weekend getaway", "rooftop"],
  ["walking through San Miguel de Allende centro, warm-toned walls, shopping bags, evening light", "street_golden"],
  ["rooftop terrace in San Miguel de Allende, panoramic view of rooftops, wine glass, golden hour", "rooftop"],
  ["Tepoztlán weekend house terrace, mountain view, morning coffee, escape-from-CDMX energy", "rooftop"],
  ["boutique hotel garden in Valle de Bravo, lounge chairs, pine trees, mountain air, relaxed luxury", "park_outdoor"],
  ["Avándaro lakeside dock, Valle de Bravo, pine forest reflection on water, peaceful", "park_outdoor"],
  ["vineyard terrace in Querétaro wine region, wine glass, cheese board, golden hour, girls trip", "street_golden"],
  ["private pool at Airbnb in Valle de Bravo, mountain backdrop, floatie, weekend escape", "pool_beach"],
  ["Las Grutas Tolantongo infinity pool overlooking canyon, steam rising, adventure day", "pool_beach"],
  ["boutique Airbnb interior in San Miguel, design-forward decor, warm tones, vacation mode", "home_day"],
  ["outdoor restaurant terrace in Valle de Bravo, lake view, pine trees, long lunch with wine", "street_trees"],
  ["wellness retreat spa in Tepoztlán, yoga deck, lush plants, morning meditation, self-care", "park_outdoor"],
  ["Ixtapan de la Sal hot springs resort, thermal pool, eucalyptus steam, luxury spa", "pool_beach"],
  ["Malinalco weekend house pool, tropical garden, lounging with a book, escape vibes", "pool_beach"],
  ["glamping tent interior near Valle de Bravo, fairy lights, cozy bed, mountain nature outside", "home_night"],
  ["Querétaro downtown rooftop wine bar, sunset, historic skyline but modern crowd", "rooftop"],
  ["brunch at a San Miguel de Allende rooftop restaurant, mimosas, friends, travel content", "rooftop"],

  // ━━━ PLAYA Y DESTINOS FANCY (25) ━━━
  // TULUM
  ["Tulum beach club daybed, white sand, palapa shade, turquoise Caribbean, cocktail on side", "beach_tropical"],
  ["Tulum beach road on bicycle, palm trees, boho-chic restaurants blurred behind", "beach_tropical"],
  ["Tulum jungle hotel pool, cenote-style, surrounded by tropical vegetation, secluded luxury", "pool_beach"],
  ["Tulum beach at golden hour, walking barefoot on sand, boho dress flowing, carefree", "beach_tropical"],
  ["Tulum rooftop lounge at night, jungle canopy below, string lights, cocktail bar vibes", "street_night"],
  // CANCÚN
  ["Cancún hotel zone balcony, panoramic Caribbean Sea view, high-rise luxury resort", "rooftop"],
  ["Cancún beach club, white loungers, DJ set in background, turquoise water, party vibes", "beach_tropical"],
  ["Isla Mujeres beach, golf cart parked nearby, crystal water, laid-back Caribbean island day", "beach_tropical"],
  ["Cancún zona hotelera pool, infinity edge, ocean behind, resort luxury afternoon", "pool_beach"],
  // LOS CABOS
  ["Los Cabos resort infinity pool, desert landscape meets Sea of Cortez, dramatic luxury", "pool_beach"],
  ["Cabo San Lucas marina, yachts in background, sunset drinks, upscale vacation energy", "street_golden"],
  ["Los Cabos beach, dramatic rock formations, Pacific waves, editorial beach shot", "beach_tropical"],
  ["rooftop dinner in Los Cabos, desert sunset, tasting menu, special occasion vibes", "rooftop"],
  ["Todos Santos boutique hotel, artistic desert town near Cabo, gallery-meets-beach vibe", "street_golden"],
  // PUERTO VALLARTA / NAYARIT
  ["Puerto Vallarta Malecón at sunset, ocean boardwalk, Pacific golden hour, evening walk", "street_golden"],
  ["Punta Mita beach club, exclusive Riviera Nayarit, palm trees, luxury Pacific coast", "beach_tropical"],
  ["Sayulita beach, surfboard in sand, Pacific sunset, salt-hair energy, boho vibe", "beach_tropical"],
  // OAXACA COAST
  ["Puerto Escondido beach, raw Pacific surf, golden sand, bohemian energy, surfer girl moment", "beach_tropical"],
  ["Mazunte or Zipolite beach, dramatic Pacific cliffs, sunset, wild and free energy", "beach_tropical"],
  ["Huatulco bay, calm turquoise water, boat trip day, hidden beach discovery", "beach_tropical"],
  // OTHER FANCY SPOTS
  ["Holbox island, hammock over shallow crystal water, ultimate Caribbean relaxation", "beach_tropical"],
  ["Bacalar lagoon, seven colors of blue water, dock or kayak, Yucatán hidden gem", "beach_tropical"],
  ["cenote swim, crystal clear water, natural light from above, ethereal and refreshing", "pool_beach"],
  ["Valle de Guadalupe wine country in Baja, vineyard terrace, wine tasting, foodie destination", "street_golden"],
  ["Riviera Nayarit luxury resort, adult-only pool, Pacific ocean view, cocktail hour", "pool_beach"],

  // ━━━ FITNESS Y WELLNESS (8) ━━━
  ["boutique gym or studio (SoulCycle, Barry's type), dark interior, neon accents, post-workout glow", "gym_studio"],
  ["yoga studio, wooden floors, large mirrors, morning class light, zen", "gym_studio"],
  ["Chapultepec running path, morning jog, trees lining path, active lifestyle", "park_outdoor"],
  ["pilates studio, reformer machines, clean minimal space, wellness aesthetic", "gym_studio"],
  ["spa reception or relaxation area, candles, soft music vibes, robes, self-care", "home_night"],
  ["smoothie bar post-workout, colorful drinks on counter, athleisure outfit", "shop_interior"],
  ["outdoor yoga in park or rooftop, mat laid out, CDMX skyline, sunrise session", "street_golden"],
  ["boxing gym or crossfit box, raw industrial space, heavy bag, intense energy", "gym_studio"],

  // ━━━ SOCIAL Y NIGHTLIFE (10) ━━━
  ["rooftop bar in Condesa or Juárez at night, city lights panorama, cocktail in hand", "street_night"],
  ["nightclub entrance or velvet rope area, neon signage, dressed-up night-out energy", "street_night"],
  ["house party living room, friends blurred behind, direct flash, chaotic fun", "flash_raw"],
  ["concert or live music venue, stage lights in background, crowd energy", "flash_raw"],
  ["Uber backseat at night, CDMX lights through window, heading somewhere", "car_interior"],
  ["karaoke room, colorful LED lights, microphone, party vibes", "flash_raw"],
  ["upscale lounge, leather seating, dim moody lighting, cocktail culture", "restaurant_upscale"],
  ["terraza party, string lights overhead, friends socializing, warm night air", "rooftop"],
  ["after-party scene, messy apartment, shoes off, 3am energy, authentic chaos", "flash_raw"],
  ["festival or outdoor event, food trucks blurred, colorful decorations, social energy", "street_night"],

  // ━━━ TRANSPORTE (6) ━━━
  ["backseat of Uber in CDMX, urban blur through car window, Reforma lights", "car_interior"],
  ["CDMX Metrobús or metro, urban commute, headphones in, city life", "office_modern"],
  ["parked car driver seat, steering wheel visible, about to drive, golden hour through windshield", "car_interior"],
  ["airport terminal (AIFA or CDMX), departure lounge, travel moment, suitcase nearby", "office_modern"],
  ["walking through CDMX airport, rolling suitcase, travel outfit, jet-setter energy", "office_modern"],
  ["bicycle on Condesa bike lane, ecobici or fixie, urban mobility, active lifestyle", "street_day"],

  // ━━━ MINIMAL / STUDIO (5) ━━━
  ["plain white wall in her apartment, clean and minimal, full focus on subject", "minimal_studio"],
  ["cream textured wall, single plant shadow, warm minimal, portrait-focused", "minimal_studio"],
  ["concrete or gray minimalist wall, urban brutalist texture, editorial backdrop", "minimal_studio"],
  ["terracotta or clay-colored wall, warm earthy Mexican tone, simple and beautiful", "minimal_studio"],
  ["floor-to-ceiling window with sheer curtain, silhouette or rim-light setup, dreamy", "home_day"],
];

// Build BG_LIGHT from BG_DATA + LIGHT_PRESETS
const BG_LIGHT = BG_DATA.map(([bg, preset]) => ({
  bg,
  light: LIGHT_PRESETS[preset] || LIGHT_PRESETS.street_day,
}));

const CAMERA = [
  "iPhone front camera selfie, slightly wide-angle, casual and authentic",
  "35mm film photograph, natural grain, warm color shift, analog feel",
  "disposable camera flash, slight vignette, overexposed highlights, nostalgic",
  "shot on Fujifilm, muted greens and warm skin, editorial color science",
  "DSLR portrait, shallow depth of field, creamy bokeh, sharp eyes",
  "Polaroid style, soft white border, faded warm colors, instant-photo feel",
  "phone timer selfie, tripod angle, full body or mid-body, intentional",
  "paparazzi candid long lens, compressed background, caught-in-the-moment",
  "front-facing phone camera, natural perspective, unedited raw feel",
  "medium format portrait, ultra-sharp detail, smooth tonal gradients",
];

const THREADS_SPECS = [
  "4:5 portrait ratio (1080x1350), optimized for Threads feed",
  "square 1:1 format (1080x1080), clean grid aesthetic",
  "4:5 portrait close-up, face fills upper third, Threads-optimized",
];

// ═══════════════════════════════════════════════════════════
// SENSUAL MODE — Sophie Rain / editorial lingerie aesthetic
// Tasteful, confident, never explicit. Sensual ≠ sexual.
// ═══════════════════════════════════════════════════════════
const SENSUAL_POSES = [
  "lying on bed on stomach, chin propped on hands, looking directly at camera, relaxed and confident",
  "sitting on edge of bed, one knee drawn up, looking over shoulder, soft expression",
  "standing in doorway leaning on frame, one hand above head, silhouette and body outline",
  "mirror selfie, phone at hip level, slight arch, confident stance",
  "lying on back on white sheets, arms above head, eyes closed, peaceful and sensual",
  "sitting cross-legged on floor, leaning forward slightly, hands on ankles, intimate eye contact",
  "standing by window, side profile, natural light contouring body, contemplative",
  "sitting on vanity chair, one leg crossed over the other, adjusting strap, getting-ready moment",
  "lying on side on couch, head propped on arm, relaxed lounge, slight smile",
  "crouching low, arms resting on knees, looking up at camera, powerful and feminine",
  "back to camera, glancing over shoulder, hair swept to one side, revealing back",
  "standing with hands running through hair, chin slightly lifted, eyes half-closed, wind effect",
  "sitting on kitchen counter, legs crossed, coffee mug in hand, casual but alluring",
  "lying on bed scrolling phone, shot from side, natural candid, sheets draped loosely",
  "standing in front of mirror, adjusting outfit, caught mid-moment, authentic getting-ready",
  "leaning back on balcony railing, golden hour, body in warm light, city behind",
  "sitting on bathroom floor tiles, back against tub, knees up, intimate and raw",
  "walking toward camera, direct eye contact, slow-motion energy, confident stride",
  "shot from below looking up, standing near window, powerful angle, body confidence",
  "lying on rug, one arm stretched out, overhead shot, surrounded by soft textures",
];

const SENSUAL_OUTFITS = [
  "silk slip dress in champagne or black, thin straps, minimal jewelry, barefoot",
  "oversized white button-down shirt barely buttoned, legs bare, messy hair, morning-after energy",
  "matching lace bralette and high-waisted underwear set in neutral tones, tasteful and feminine",
  "satin pajama set, cami and shorts, unbuttoned slightly, cozy-sensual",
  "bodycon mini dress, off-shoulder, simple gold chain, heels or barefoot",
  "cropped tank top and high-waisted cotton underwear, natural cotton textures, at-home comfort",
  "silk robe loosely tied, one shoulder exposed, hair wet from shower, intimate moment",
  "fitted ribbed bodysuit, high-cut, minimal, body-confident, paired with gold earrings",
  "mesh or sheer top over bralette, high-waisted jeans unbuttoned at top, going-out-prep",
  "bandeau top and flowing wide-leg pants, midriff showing, relaxed but sensual",
  "backless top or dress, hair up in messy bun, exposing back and shoulder blades",
  "lace camisole tucked into nothing, worn as a top, delicate and feminine",
  "sports bra and biker shorts, post-workout glow, athletic sensuality, natural",
  "oversized boyfriend tee barely covering, legs out, no pants visible, morning casual",
  "satin midi skirt with lace cami, no bra visible, elegant evening sensual",
  "one-piece swimsuit, simple and flattering, pool or beach context, confident",
  "white tank top slightly sheer, no visible bra, natural and unbothered, confidence",
  "wrap dress slightly undone, revealing collarbone and décolletage, effortlessly alluring",
  "matching lounge set in ribbed cotton, form-fitting but comfortable, stay-at-home sensual",
  "off-shoulder sweater falling on one side, bare shoulder, cozy-intimate, soft textures",
];

const SENSUAL_BG_DATA = [
  ["her bedroom, white linen sheets slightly messy, morning light through sheer curtains, intimate", "home_day"],
  ["her bedroom at night, warm string lights and single candle, soft amber glow, intimate", "home_night"],
  ["her bathroom, steam on mirror, white tiles, post-shower moment, soft and private", "home_bathroom"],
  ["her bathtub with water, candles around edge, rose petals optional, self-care sensual", "home_night"],
  ["her bed from above, white sheets tangled, lying among pillows, overhead shot", "home_day"],
  ["her apartment window, sheer curtain blowing, city view behind, silhouette moment", "home_day"],
  ["her living room floor, soft rug, candles, wine glass nearby, evening wind-down", "home_night"],
  ["her vanity mirror, getting ready, soft focused background, beauty tools scattered", "home_night"],
  ["boutique hotel room in San Miguel de Allende, design-forward decor, white sheets, warm light", "home_day"],
  ["resort hotel room in Tulum, bohemian decor, ocean view through open window", "beach_tropical"],
  ["poolside daybed at Mexican boutique hotel, turquoise water nearby, white cushions", "pool_beach"],
  ["Tulum beach at golden hour, warm sand, palapa structure, soft Caribbean light", "beach_tropical"],
  ["her apartment balcony at sunset, CDMX skyline, silk robe catching warm light", "rooftop"],
  ["her kitchen counter, morning light, casual intimate, coffee steam visible", "home_kitchen"],
  ["hotel suite in Los Cabos, desert-meets-ocean view, luxury minimal interior", "home_day"],
  ["her closet or dressing area, full-length mirror, changing moment, private-candid", "home_day"],
  ["outdoor shower at beach house, wooden slats, tropical plants, tasteful and natural", "beach_tropical"],
  ["private plunge pool at boutique hotel, jungle surroundings, steamy intimate setting", "pool_beach"],
  ["rooftop jacuzzi in CDMX, night skyline, steam rising, city lights bokeh", "street_night"],
  ["her living room couch, draped in throw blanket, evening lamp glow, intimate reading moment", "home_night"],
];

const SENSUAL_BG_LIGHT = SENSUAL_BG_DATA.map(([bg, preset]) => ({
  bg,
  light: LIGHT_PRESETS[preset] || LIGHT_PRESETS.home_day,
}));

const SENSUAL_CAPTIONS = [
  "suave al tacto, fuerte por dentro",
  "no es lo que muestro, es lo que sugiero",
  "entre sábanas y silencios",
  "mi piel también cuenta historias",
  "soft pero no inocente",
  "el poder está en lo que no se dice",
  "golden hour y piel descubierta",
  "cómoda en mi piel, sin pedir permiso",
  "esto no es provocar, es existir bonito",
  "mi cuerpo, mis reglas, mi feed",
  "sensual no es una pose, es una actitud",
  "la vulnerabilidad también es poder",
  "sin prisa, sin filtro, sin ropa extra",
  "la confianza empieza donde termina la tela",
  "morning light y nada que esconder",
  "entre lo que muestro y lo que imaginas",
  "mi mejor outfit: mi piel",
  "delicada pero no frágil, suave pero no sumisa",
  "hay más poder en una mirada que en mil palabras",
  "esta soy yo, sin disclaimers",
];

// ═══════════════════════════════════════════════════════════
// CAPTIONS — Español mexicano Gen Z
// Threads premia: autenticidad, conversación, preguntas,
// humor relatable, tono casual-íntimo. Raw > polished.
// ═══════════════════════════════════════════════════════════
const CAPTIONS = {
  confident: [
    "no es actitud, es personalidad",
    "bonita y con wifi propio",
    "el espejo ya sabe que voy a tardar",
    "ni modo, nací así",
    "soy el plot twist de mi propia historia",
    "main character energy pero sin guión",
    "no necesito filtro, necesito que me alcancen",
    "la vibra es innegociable",
    "mi mamá dice que soy bonita y mi mamá no miente",
    "lo que no te cuentan es que la confianza se entrena",
    "hoy decidí que sí jalo",
    "no ando buscando aprobación, ando buscando buen café",
    "la actitud no se compra, pero se nota",
    "reminder: eres esa persona que todos stalkean",
    "era de no explicar nada y que se note todo",
  ],
  soft: [
    "días suaves, playlist perfecta",
    "un cafecito y que el mundo espere",
    "suave pero no frágil",
    "entre sábanas y pensamientos bonitos",
    "golden hour y zero preocupaciones",
    "modo avión activado, modo paz también",
    "hoy toca ser gentil conmigo",
    "minimalismo emocional: solo quedo con lo que me hace bien",
    "la calma también es poder",
    "chapter: aprendiendo a disfrutar lo simple",
    "nota mental: repetir más días así",
    "soft life no es un trend, es una decisión",
    "el silencio también es contenido",
    "respirando bonito hoy",
    "romanticé mi rutina y no me arrepiento",
  ],
  moody: [
    "mysterious era, no acepto preguntas",
    "oscura pero luminosa por dentro",
    "mi playlist dice más de mí que cualquier bio",
    "entre lo bonito y lo intenso, me quedo con ambos",
    "dark mode: on. para todo",
    "no es frialdad, es selectividad",
    "ando en mi villain era pero cute",
    "lo que no se ve es lo que más pesa",
    "tengo más capas que una cebolla con estilo",
    "silencio estratégico, no timidez",
    "me gusta lo raro, lo profundo, lo que no todos entienden",
    "entre sombras y highlights",
    "esta versión no pide permiso",
  ],
  playful: [
    "la foto salió a la primera y dije: publicar antes de que se arrepienta",
    "me tomé esta foto 47 veces, esta fue la buena",
    "outfit del día: confianza y un poquito de drama",
    "no sé qué hacer con mis manos pero la foto quedó",
    "mi cara de que no planeé esta foto (sí la planeé)",
    "googlea: cómo ser aesthetic sin esfuerzo",
    "POV: te encontraste esta foto y le diste like",
    "se nota que no desayuné porque traigo un hambre de likes",
    "el algoritmo me debe varias",
    "esta selfie tiene más intentos que mi tesis",
    "la skincare routine está jalando, no se hagan",
    "alguien dijo: pon cara bonita. y pues, aquí estamos",
    "me saqué esta foto antes de que se fuera la luz bonita",
  ],
  lifestyle: [
    "lunes con cara de viernes",
    "entre juntas y cafés, pero siempre arreglada",
    "rutina de: pretender que todo está bajo control",
    "outfit check porque la ocasión lo amerita (ir al Oxxo por un jugo verde)",
    "mi personalidad depende del playlist del día",
    "la Roma es mi estudio, el iPhone mi fotógrafo",
    "pasé por aquí y dije: aquí mero la foto",
    "de camino a ningún lado pero bien vestida",
    "el outfit iba tan bien que tuve que documentarlo",
    "esto es un recordatorio de que salir sí vale la pena",
    "archivo personal de buenos días desde CDMX",
    "mi excuse para salir: necesito contenido (y un cafecito)",
    "crónica visual de un martes random en la Condesa",
    "mi aura hoy: productiva pero bonita",
    "sábado de brunch y no pedir perdón",
    "entre clases y cafés, así se ve mi semestre",
    "tráfico a Santa Fe pero el outfit lo compensa",
    "psicología me enseñó a analizarme y aún así no me entiendo",
    "capítulo actual: estudiar, cafecito, repetir",
    "mi terapeuta interior dice que merezco este brunch",
  ],
  engagement: [
    "¿cuántas selfies se toman antes de la buena? empiezo: 23",
    "honestamente, ¿soy más de café o de matcha? porque yo tampoco sé",
    "pregunta real: ¿el outfit hace la actitud o la actitud hace el outfit?",
    "¿ustedes también planean outfits en su cabeza a las 2am?",
    "hot take: la mejor skincare es dormir bien (y no hacerlo nunca)",
    "dime tu comfort song y te digo quién eres",
    "¿mirror selfie o selfie normal? necesito saber",
    "teoría: las mejores fotos salen cuando no las planeas. ¿confirman?",
    "¿cuál es el emoji que más usan? el mío es este → 🫠",
    "esto no es una selfie, es una encuesta: ¿sí o no al flequillo?",
    "díganme su red flag más bonita y yo les digo la mía",
    "¿qué canción están repitiendo hoy? necesito playlist nueva",
  ],
};

const VIBE_TO_MOOD = {
  "clean girl evolved": ["soft", "confident", "lifestyle"],
  "glitchy glam": ["moody", "playful", "confident"],
  "quiet luxury": ["soft", "confident", "lifestyle"],
  "raw aesthetic": ["moody", "lifestyle", "playful"],
  "soft glam": ["soft", "confident", "lifestyle"],
  "indie sleaze": ["playful", "moody", "confident"],
  "dark romantic": ["moody", "soft", "confident"],
  "coquette": ["soft", "playful", "confident"],
  "old money": ["confident", "soft", "lifestyle"],
  "cottagecore city": ["soft", "lifestyle", "playful"],
  "mob wife": ["confident", "moody", "playful"],
  "tomboy chic": ["confident", "playful", "lifestyle"],
  "art school": ["moody", "playful", "lifestyle"],
  "latte makeup": ["soft", "lifestyle", "confident"],
  "ethereal grunge": ["moody", "soft", "confident"],
};

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

function getCaption(vibeTag) {
  const moods = VIBE_TO_MOOD[vibeTag] || ["confident", "lifestyle"];
  const r = Math.random();
  let mood;
  if (r < 0.15) mood = "engagement";
  else if (r < 0.35) mood = moods[2] || moods[0];
  else if (r < 0.55) mood = moods[1] || moods[0];
  else mood = moods[0];
  return pick(CAPTIONS[mood]);
}

function gen(charDesc, locks, lockVals, accPrompt, garmentInfo) {
  let pose = locks.pose ? lockVals.pose : pick(POSES);
  // VIBE first — outfit depends on it
  const v = locks.vibe ? VIBES.find(x => x.full === lockVals.vibe) || pick(VIBES) : pick(VIBES);

  // ── Complementary garment arrays by vibe ──
  const COMP_BOTTOMS = {
    "clean girl evolved": ["high-waisted straight-leg cream trousers, white sneakers", "tailored beige wide-leg pants, nude mules", "light-wash straight-leg jeans, white leather sneakers", "satin midi skirt in sage green, strappy sandals", "pleated khaki midi skirt, minimal leather sandals"],
    "glitchy glam": ["metallic silver mini skirt, platform boots", "iridescent cargo pants, chunky sneakers", "black vinyl pants, chrome-toe boots", "holographic pleated skirt, clear heeled mules", "black leather mini skirt with chain detail, knee-high boots"],
    "quiet luxury": ["tailored wool trousers in charcoal, Hermès-style leather loafers", "cashmere wide-leg pants in cream, suede ballet flats", "pleated midi skirt in navy, pointed leather pumps", "straight-leg jeans in dark indigo, brown leather Chelsea boots", "high-waisted linen pants in oatmeal, leather slides"],
    "raw aesthetic": ["vintage Levi's straight-leg jeans, worn Converse", "baggy cargo pants in olive, chunky platform sneakers", "distressed denim shorts, Dr. Martens boots", "wide-leg gray sweatpants, New Balance 550s", "black baggy jeans, beat-up Vans"],
    "soft glam": ["satin midi skirt in champagne, nude pointed heels", "high-waisted tailored pants in blush, suede pumps", "flowing wide-leg pants in ivory, delicate sandals", "pleated maxi skirt in soft pink, strappy heels", "slim-fit cream jeans, nude kitten heels"],
    "indie sleaze": ["low-rise skinny jeans, pointed-toe boots", "denim mini skirt, fishnet tights, ankle boots", "leather pants, vintage heels", "ripped black skinny jeans, Converse high-tops", "plaid mini skirt, platform Mary Janes"],
    "dark romantic": ["black velvet wide-leg pants, pointed boots", "flowing black maxi skirt, lace-up boots", "dark burgundy pleated midi skirt, black ankle booties", "black high-waisted trousers, Victorian-style boots", "dark floral midi skirt, combat boots"],
    "coquette": ["pastel pink pleated mini skirt, white ballet flats", "high-waisted white shorts, dainty sandals", "light-wash denim skirt with bow detail, Mary Janes", "soft pink wide-leg pants, kitten heels with ribbon", "cream linen shorts, espadrilles with ankle ribbons"],
    "old money": ["navy tailored trousers, brown leather loafers", "cream pleated tennis skirt, white leather sneakers", "high-waisted linen pants in white, Hermès-style sandals", "dark camel straight-leg pants, suede loafers", "charcoal wool wide-leg trousers, pointed-toe pumps"],
    "cottagecore city": ["flowy linen palazzo pants in sage, leather sandals", "high-waisted denim shorts, woven espadrilles", "floral midi skirt with eyelet trim, Birkenstocks", "wide-leg cotton pants in cream, leather sandals", "linen wrap skirt in dusty rose, flat sandals"],
    "mob wife": ["black cigarette pants, pointed stiletto heels", "leather pencil skirt, gold-buckle belt, heels", "fitted black trousers, red patent pumps", "high-waisted wide-leg pants in black, platform heels", "dark satin midi skirt, ankle-strap heels"],
    "tomboy chic": ["baggy cargo pants in khaki, clean white AF1s", "relaxed-fit chinos in navy, New Balance 550s", "wide-leg jeans, Converse high-tops", "joggers in olive green, retro Nikes", "straight-leg carpenter pants, Vans Old Skool"],
    "art school": ["high-waisted wide-leg trousers in brown, platform loafers", "pleated pants in olive, Dr. Martens 1461s", "vintage-looking corduroy pants, leather ankle boots", "wide-leg linen pants in charcoal, Birkenstocks", "high-waisted jeans with paint stains, platform Converse"],
    "latte makeup": ["espresso-colored wide-leg pants, caramel suede boots", "high-waisted cream trousers, tan leather mules", "chocolate brown satin skirt, nude heels", "oatmeal-colored linen pants, brown Birkenstock Bostons", "warm-toned plaid midi skirt, tan ankle boots"],
    "ethereal grunge": ["ripped black jeans, chunky combat boots", "dark plaid mini skirt, sheer tights, platform boots", "black wide-leg pants, worn Dr. Martens", "dark velvet skirt, fishnet tights, ankle boots", "faded black straight-leg jeans, silver-buckle boots"],
  };
  const COMP_TOPS = {
    "clean girl evolved": ["fitted white ribbed tank top, gold pendant necklace", "cream silk camisole, dainty chain necklace", "beige cashmere crew-neck, small gold hoops", "white linen button-down shirt, sleeves rolled", "sage green fitted knit top, minimal jewelry"],
    "glitchy glam": ["iridescent mesh crop top, layered chains", "metallic halter top, statement earrings", "black sequined tank, chrome accessories", "holographic fitted top, chunky rings", "silver lamé crop top, chain necklace"],
    "quiet luxury": ["cream cashmere turtleneck, gold stud earrings", "beige silk blouse, subtle pearl necklace", "white tailored button-down, thin gold bracelet", "oatmeal merino knit, diamond studs", "navy cashmere crew-neck, leather watch"],
    "raw aesthetic": ["vintage band tee, layered silver chains", "white tank top slightly distressed, no jewelry", "faded graphic tee, worn silver ring", "oversized striped shirt open over tank", "plain black crop top, messy unbothered vibe"],
    "soft glam": ["silk camisole in champagne, delicate gold chains", "off-shoulder satin top in blush, pearl drop earrings", "fitted bodysuit in cream, dainty bracelet stack", "sheer mesh top over nude bralette, soft sparkle", "draped wrap top in rose gold, crystal pendant"],
    "indie sleaze": ["vintage band crop top, messy layered necklaces", "sheer black top over dark bralette, thin chains", "vintage rock band tee knotted at waist, no bra", "lace camisole, unbuttoned flannel over it", "cropped vintage tee, belly chain"],
    "dark romantic": ["black lace cami, choker necklace", "burgundy velvet top with corset detail, cameo brooch", "sheer black blouse, dark lipstick visible", "fitted black turtleneck, vintage pendant", "off-shoulder black top, dark floral lace detail"],
    "coquette": ["pastel pink satin camisole, bow hair ribbon", "white eyelet crop top, pearl stud earrings", "light pink cardigan over lace bralette, ribbon choker", "fitted gingham top in pink and white, heart necklace", "cream bustier top, dainty bow earrings"],
    "old money": ["white Ralph Lauren-style polo, pearl earrings", "cream cable-knit sweater, gold watch", "navy striped Breton shirt, pearl studs", "beige cashmere cardigan worn over shoulders, silk scarf", "crisp white Oxford shirt, cufflinks, classically folded"],
    "cottagecore city": ["linen blouse with subtle embroidery, dried flower pressed under collar", "gingham puff-sleeve top in sage, woven jewelry", "cream knit cardigan over floral cami", "linen button-front top in natural, wooden bead necklace", "oversized natural-fiber sweater, layered pendant necklaces"],
    "mob wife": ["black turtleneck, oversized gold chain, dark lip", "leopard print silk blouse, gold cuff bracelet", "fitted black blazer over nothing, bold gold earrings", "silk button-down in deep red, power jewelry", "structured black bodysuit, statement gold necklace"],
    "tomboy chic": ["white crop top, minimal jewelry", "oversized graphic tee, baseball cap", "plain white button-down rolled at sleeves, watch", "fitted tank in navy, small gold studs", "oversized crewneck sweatshirt in gray"],
    "art school": ["oversized striped shirt, mismatched earrings", "black turtleneck, chunky glasses, artsy brooch", "vintage corduroy blazer over plain tee", "paint-stained denim shirt, rolled sleeves, rings", "knit vest over white button-down, architectural earrings"],
    "latte makeup": ["mocha ribbed knit top, gold pendant", "warm beige fitted turtleneck, caramel toned jewelry", "espresso-colored silk cami, brown suede jacket", "oatmeal oversized sweater, tonal warmth", "cream wrapped knit top, gold hoops"],
    "ethereal grunge": ["dark oversized band tee, silver chain necklace", "black mesh top over dark bralette, silver rings", "cream mohair cropped sweater, dark eyeliner", "deep burgundy velvet crop top, layered chains", "vintage leather jacket over a soft gray tee"],
  };
  const COMP_LAYERS = [
    "add a thin cardigan or jacket draped over shoulders for layering",
    "layer with a fitted blazer or cropped jacket that pairs with the bodysuit",
    "pair with a structured coat or oversized blazer for an editorial layered look",
    "add high-waisted wide-leg pants or a midi skirt over the bodysuit",
    "style with an open oversized shirt or flannel over the bodysuit for a casual layered look",
    "pair with a high-waisted leather or satin skirt to create a complete outfit",
  ];

  // OUTFIT — check if garment is provided
  let outfit;
  if (garmentInfo && garmentInfo.desc) {
    const g = garmentInfo;
    const tag = v.tag;
    
    if (!locks.pose) {
      if (g.type === "full_outfit" || g.type === "dress") {
        pose = "full-body shot, standing or walking casually to showcase the entire outfit, natural posture";
      } else if (g.type === "top" || g.type === "outerwear") {
        pose = "half-body or waist-up shot, hands resting loosely or lightly touching hair to showcase the top, confident stance";
      } else if (g.type === "bottom") {
        pose = "full-body or 3/4 length shot, slightly angled with one leg extended or hand in pocket to showcase the pants/skirt";
      } else if (g.type === "accessory") {
        pose = "close-up or mid-shot, posing in a way that naturally highlights the accessory (e.g., hand near face for jewelry/bag)";
      }
    }

    if (g.type === "full_outfit" || g.type === "dress") {
      // Full outfit still might need complementary layering (e.g., bodysuit needs bottoms/layers)
      const layer = pick(COMP_LAYERS);
      outfit = `${g.desc} — ${layer}`;
    } else if (g.type === "top" || g.type === "outerwear") {
      const bottoms = COMP_BOTTOMS[tag] || COMP_BOTTOMS["clean girl evolved"];
      const bottom = pick(bottoms);
      outfit = `${g.desc}, paired with: ${bottom}`;
    } else if (g.type === "bottom") {
      const tops = COMP_TOPS[tag] || COMP_TOPS["clean girl evolved"];
      const top = pick(tops);
      outfit = `${top}, paired with: ${g.desc}`;
    } else if (g.type === "accessory") {
      const vibeOutfits = VIBE_OUTFITS[tag] || VIBE_OUTFITS["clean girl evolved"];
      outfit = pick(vibeOutfits) + `. Also wearing: ${g.desc}`;
    } else {
      const vibeOutfits = VIBE_OUTFITS[tag] || VIBE_OUTFITS["clean girl evolved"];
      outfit = pick(vibeOutfits);
    }
  } else {
    const vibeOutfits = VIBE_OUTFITS[v.tag] || VIBE_OUTFITS["clean girl evolved"];
    outfit = locks.outfit && lockVals.outfit ? lockVals.outfit : pick(vibeOutfits);
  }
  // BG and LIGHT are paired — light must be valid for the bg
  let bg, light;
  if (locks.bg && lockVals.bg) {
    bg = lockVals.bg;
    const pair = BG_LIGHT.find(x => x.bg === bg);
    if (locks.light && lockVals.light && pair && pair.light.includes(lockVals.light)) {
      light = lockVals.light;
    } else {
      light = pair ? pick(pair.light) : lockVals.light || "natural ambient light";
    }
  } else {
    const pair = pick(BG_LIGHT);
    bg = pair.bg;
    light = locks.light && lockVals.light && pair.light.includes(lockVals.light)
      ? lockVals.light
      : pick(pair.light);
  }
  const cam = locks.cam ? lockVals.cam : pick(CAMERA);
  const spec = pick(THREADS_SPECS);
  const caption = getCaption(v.tag);

  const full = `[Reference image attached — maintain exact identity]

${charDesc}. Keep all facial features, skin tone, hair color, and hair texture identical to reference photo throughout.

CONTEXT: Young Mexican woman, early-to-mid 20s, upper-middle class, psychology student at Universidad Iberoamericana (Ibero) in Santa Fe, CDMX. Her world includes campus life, studying at cafés, commuting from Condesa/Roma to Santa Fe, brunch with friends, weekend getaways to Valle de Bravo or the beach. The setting should reflect her actual lifestyle — modern apartments, trendy restaurants, upscale neighborhoods, boutique hotels. AVOID stereotypical tourist Mexico: no folksy colonial postcards, no traditional crafts, no folkloric elements. This is contemporary urban Mexico as lived by a young professional-in-training.

POSE: ${pose}
GAZE: looking directly into the camera, eye contact with the viewer
OUTFIT: ${outfit}${accPrompt || ""}
SETTING: ${bg}
LIGHTING: ${light}
CAMERA: ${cam}
AESTHETIC: ${v.full}

Photorealistic, high quality. The shot should feel candid and authentic — not AI-generated or overly polished. Slight imperfections welcome: a stray hair, natural skin texture, real fabric wrinkles. Mexican environmental details matter: visible Spanish-language signage, Mexican architecture, local vegetation, correct urban textures. ${spec}.`;

  return { pose, outfit, bg, light, cam, vibe: v.full, vibeTag: v.tag, caption, full, id: Date.now() + Math.random(), hasGarment: !!(garmentInfo && garmentInfo.desc) };
}

function genSensual(charDesc, accPrompt) {
  const pose = pick(SENSUAL_POSES);
  const outfit = pick(SENSUAL_OUTFITS);
  const pair = pick(SENSUAL_BG_LIGHT);
  const bg = pair.bg;
  const light = pick(pair.light);
  const cam = pick(CAMERA);
  const spec = pick(THREADS_SPECS);
  const caption = pick(SENSUAL_CAPTIONS);
  const vibeTag = "sensual";
  const vibe = "sensual confidence — tasteful, intimate, body-positive, warm skin tones, editorial lingerie aesthetic";

  const full = `[Reference image attached — maintain exact identity]

${charDesc}. Keep all facial features, skin tone, hair color, and hair texture identical to reference photo throughout.

CONTEXT: Young Mexican woman, upper-middle class. Sensual editorial aesthetic — confident, tasteful, body-positive. NOT sexual, NOT explicit, NOT pornographic. Think Sophie Rain aesthetic, Instagram-safe, editorial lingerie campaign energy. The mood is intimate and empowered, never objectifying. She is in control of her own image.

POSE: ${pose}
GAZE: looking directly into the camera, eye contact with the viewer
OUTFIT: ${outfit}${accPrompt || ""}
SETTING: ${bg}
LIGHTING: ${light}
CAMERA: ${cam}
AESTHETIC: ${vibe}

Photorealistic, high quality. Warm skin tones, natural body texture, tasteful composition. The shot should feel intimate and authentic — like a private moment she chose to share. Soft focus on background, sharp on subject. NO nudity, NO explicit content. Sensual confidence, not provocation. ${spec}.`;

  return { pose, outfit, bg, light, cam, vibe, vibeTag, caption, full, id: Date.now() + Math.random() };
}

const SLOTS = [
  { key: "pose", icon: "🤳", label: "Pose" },
  { key: "outfit", icon: "👗", label: "Outfit" },
  { key: "bg", icon: "📍", label: "Setting" },
  { key: "light", icon: "💡", label: "Light" },
  { key: "cam", icon: "📷", label: "Camera" },
  { key: "vibe", icon: "✨", label: "Vibe" },
];

export default function App() {
  const [char, setChar] = useState(DEFAULT_CHARACTER);
  const [tab, setTab] = useState("gen");
  const [batch, setBatch] = useState(5);
  const [prompts, setPrompts] = useState([]);
  const [saved, setSaved] = useState([]);
  const [copied, setCopied] = useState(null);
  const [locks, setLocks] = useState({ pose: false, outfit: false, bg: false, light: false, cam: false, vibe: false });
  const [lockVals, setLockVals] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [imgBase64, setImgBase64] = useState(null);
  const [imgMime, setImgMime] = useState("image/jpeg");
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState(null);
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [loadingModels, setLoadingModels] = useState(false);
  const [sensualMode, setSensualMode] = useState(false);
  const [accessories, setAccessories] = useState([]);

  // Garment upload
  const [garmentPreview, setGarmentPreview] = useState(null);
  const [garmentBase64, setGarmentBase64] = useState(null);
  const [garmentMime, setGarmentMime] = useState("image/jpeg");
  const [garmentDesc, setGarmentDesc] = useState("");
  const [garmentType, setGarmentType] = useState(""); // "top", "bottom", "full_outfit", "dress", "outerwear", "accessory"
  const [analyzingGarment, setAnalyzingGarment] = useState(false);
  const [garmentError, setGarmentError] = useState(null);
  const [useGarment, setUseGarment] = useState(true);

  // KIE AI Image Generation
  const [kieModel, setKieModel] = useState("nano-banana-2");
  const [kieAspect, setKieAspect] = useState("4:5");
  const [kieRes, setKieRes] = useState("1K");
  const [kieAttachRef, setKieAttachRef] = useState(true);
  const [refUploadStatus, setRefUploadStatus] = useState(null); // null | "uploading" | { ok: true, url } | { ok: false, msg }
  const [imgJobs, setImgJobs] = useState({}); // { [promptId]: { status, taskId, imageUrl, error, elapsed } }
  const pollRefs = useRef({});

  const updateJob = (pid, update) => setImgJobs(prev => ({ ...prev, [pid]: { ...prev[pid], ...update } }));

  const pollTask = async (taskId, pid) => {
    const start = Date.now();
    const poll = async () => {
      try {
        const res = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`, {
          headers: { "Authorization": `Bearer ${KIE_API_KEY}` }
        });
        const data = await res.json();
        const elapsed = Math.round((Date.now() - start) / 1000);
        if (data.data?.state === "success") {
          let urls = [];
          try { urls = JSON.parse(data.data.resultJson)?.resultUrls || []; } catch(e) {}
          updateJob(pid, { status: "done", imageUrl: urls[0] || null, elapsed });
          delete pollRefs.current[pid];
          return;
        }
        if (data.data?.state === "failed" || data.data?.state === "error") {
          updateJob(pid, { status: "error", error: data.data.failMsg || "Falló la generación", elapsed });
          delete pollRefs.current[pid];
          return;
        }
        // Still processing
        updateJob(pid, { status: "polling", elapsed });
        pollRefs.current[pid] = setTimeout(poll, 5000);
      } catch (err) {
        updateJob(pid, { status: "error", error: err.message });
        delete pollRefs.current[pid];
      }
    };
    poll();
  };

  const generateImage = async (prompt, pid) => {
    if (!KIE_API_KEY) {
      updateJob(pid, { status: "error", error: "Falta VITE_KIE_API_KEY en .env" });
      return;
    }
    // Cancel any existing poll for this prompt
    if (pollRefs.current[pid]) { clearTimeout(pollRefs.current[pid]); delete pollRefs.current[pid]; }
    updateJob(pid, { status: "sending", taskId: null, imageUrl: null, error: null, elapsed: 0 });
    try {
      // Upload ref image to get a public URL for KIE.ai
      let imageInput = [];
      if (kieAttachRef && imgBase64) {
        updateJob(pid, { status: "uploading", elapsed: 0 });
        setRefUploadStatus("uploading");
        try {
          const byteChars = atob(imgBase64);
          const byteArr = new Uint8Array(byteChars.length);
          for (let i = 0; i < byteChars.length; i++) byteArr[i] = byteChars.charCodeAt(i);
          const blob = new Blob([byteArr], { type: imgMime });
          const form = new FormData();
          form.append("reqtype", "fileupload");
          form.append("time", "1h");
          form.append("fileToUpload", blob, `ref_${Date.now()}.jpg`);
          const upRes = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", {
            method: "POST",
            body: form
          });
          const upText = await upRes.text();
          if (upText && upText.trim().startsWith("http")) {
            imageInput = [upText.trim()];
            setRefUploadStatus({ ok: true, url: upText.trim() });
          } else {
            setRefUploadStatus({ ok: false, msg: `Respuesta inesperada: "${upText?.slice(0, 80)}"` });
            updateJob(pid, { status: "error", error: "No se pudo subir la foto de referencia. Revisa la consola." });
            return;
          }
        } catch (upErr) {
          setRefUploadStatus({ ok: false, msg: upErr.message });
          updateJob(pid, { status: "error", error: `Error subiendo foto de referencia: ${upErr.message}` });
          return;
        }
      }

      console.log("[KIE] imageInput being sent:", imageInput);
      const res = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${KIE_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: kieModel,
          input: {
            prompt: prompt.full,
            image_input: imageInput,
            aspect_ratio: kieAspect,
            resolution: kieRes,
            output_format: "png"
          }
        })
      });
      const data = await res.json();
      if (data.code !== 200 || !data.data?.taskId) {
        updateJob(pid, { status: "error", error: data.msg || "Error creando task" });
        return;
      }
      const taskId = data.data.taskId;
      updateJob(pid, { status: "polling", taskId, elapsed: 0 });
      pollTask(taskId, pid);
    } catch (err) {
      updateJob(pid, { status: "error", error: err.message });
    }
  };

  const compressImage = (file, callback) => {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const MAX = 1024;
        let { width, height } = img;
        if (width > MAX || height > MAX) {
          if (width > height) { height = Math.round(height * MAX / width); width = MAX; }
          else { width = Math.round(width * MAX / height); height = MAX; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.85);
        callback(compressed, compressed.split(",")[1], "image/jpeg");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const processFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    compressImage(file, (preview, base64, mime) => {
      setImgPreview(preview);
      setImgBase64(base64);
      setImgMime(mime);
    });
  };

  const processGarmentFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    compressImage(file, (preview, base64, mime) => {
      setGarmentPreview(preview);
      setGarmentBase64(base64);
      setGarmentMime(mime);
      setGarmentDesc("");
      setGarmentType("");
      setGarmentError(null);
    });
  };

  const analyzeGarment = async () => {
    if (!garmentBase64 || !GEMINI_API_KEY || !selectedModel) return;
    setAnalyzingGarment(true);
    setGarmentError(null);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [
                { inline_data: { mime_type: garmentMime, data: garmentBase64 } },
                { text: `Analyze this clothing item/garment for use in AI image generation prompts. Respond in EXACTLY this JSON format, nothing else:
{"type": "<type>", "description": "<description>"}

For "type", use ONE of: "top" (shirts, blouses, jackets, sweaters, tanks, crop tops, hoodies), "bottom" (pants, jeans, skirts, shorts), "full_outfit" (dresses, jumpsuits, matching sets, rompers), "outerwear" (coats, jackets worn over), "accessory" (bags, shoes, hats, jewelry).

For "description", write a detailed comma-separated description in English of: the garment type, color/pattern, material/fabric, fit/cut, notable details (buttons, zippers, embroidery, logos), style category. Be very specific about colors and details. Example: "fitted ribbed knit crop top in warm terracotta orange, round neckline, sleeveless, slightly cropped showing midriff, casual-chic"

Output ONLY the JSON, no markdown, no explanation.` }
              ]
            }]
          })
        }
      );
      const data = await res.json();
      if (data.error) {
        setGarmentError(`Error Gemini: ${data.error.message}`);
        setAnalyzingGarment(false);
        return;
      }
      const finishReason = data.candidates?.[0]?.finishReason;
      if (finishReason === "SAFETY") {
        setGarmentError("Gemini bloqueó la imagen. Intenta con otra foto de la prenda.");
        setAnalyzingGarment(false);
        return;
      }
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        try {
          const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
          const parsed = JSON.parse(cleaned);
          setGarmentType(parsed.type || "top");
          setGarmentDesc(parsed.description || text);
        } catch (e) {
          // If JSON parse fails, treat whole text as description
          setGarmentType("top");
          setGarmentDesc(text.trim());
        }
      } else {
        setGarmentError("Respuesta vacía de Gemini.");
      }
    } catch (err) {
      setGarmentError(`Error: ${err.message}`);
    }
    setAnalyzingGarment(false);
  };

  const ACCESSORIES = [
    { id: "airpods", label: "AirPods", prompt: "wearing AirPods (white wireless earbuds visible in ears)" },
    { id: "gold_hoops", label: "Aretes gold hoops", prompt: "wearing small to medium gold hoop earrings" },
    { id: "pearl_studs", label: "Aretes pearl studs", prompt: "wearing delicate pearl stud earrings" },
    { id: "statement_earrings", label: "Aretes statement", prompt: "wearing bold statement earrings, eye-catching design" },
    { id: "silver_hoops", label: "Aretes silver hoops", prompt: "wearing silver hoop earrings" },
    { id: "heart_studs", label: "Aretes corazón", prompt: "wearing heart-shaped silver stud earrings" },
    { id: "gold_chain", label: "Cadena gold", prompt: "wearing a delicate gold chain necklace" },
    { id: "layered_necklaces", label: "Collares layered", prompt: "wearing multiple layered gold necklaces of different lengths" },
    { id: "pearl_necklace", label: "Collar de perlas", prompt: "wearing a single strand pearl necklace" },
    { id: "choker", label: "Choker", prompt: "wearing a thin black or gold choker necklace" },
    { id: "pendant", label: "Pendant", prompt: "wearing a pendant necklace with a small charm" },
    { id: "gold_rings", label: "Anillos gold", prompt: "wearing minimal gold rings on fingers, stacked" },
    { id: "silver_rings", label: "Anillos silver", prompt: "wearing stacked silver rings on multiple fingers" },
    { id: "gold_watch", label: "Reloj gold", prompt: "wearing a classic gold watch on wrist" },
    { id: "bracelet_stack", label: "Pulseras stack", prompt: "wearing stacked bracelets — mix of gold chains and beaded" },
    { id: "gold_cuff", label: "Cuff bracelet", prompt: "wearing a bold gold cuff bracelet" },
    { id: "sunglasses_on", label: "Lentes de sol (puestos)", prompt: "wearing sunglasses on face" },
    { id: "sunglasses_head", label: "Lentes de sol (cabeza)", prompt: "sunglasses pushed up on top of head as headband" },
    { id: "hair_bow", label: "Moño en pelo", prompt: "hair bow or ribbon tied in hair" },
    { id: "hair_clip", label: "Hair clip", prompt: "decorative hair clip or claw clip holding hair up" },
    { id: "scrunchie", label: "Scrunchie", prompt: "silk scrunchie on wrist or holding hair in ponytail" },
    { id: "baseball_cap", label: "Gorra", prompt: "wearing a baseball cap, casual sporty vibe" },
    { id: "tote_bag", label: "Tote bag", prompt: "carrying a canvas or leather tote bag" },
    { id: "crossbody", label: "Bolsa crossbody", prompt: "wearing a small crossbody bag" },
    { id: "no_jewelry", label: "Sin joyería", prompt: "no jewelry or accessories, completely minimal and bare" },
  ];

  const toggleAccessory = (id) => {
    if (id === "no_jewelry") {
      setAccessories(prev => prev.includes(id) ? [] : ["no_jewelry"]);
      return;
    }
    setAccessories(prev => {
      const filtered = prev.filter(a => a !== "no_jewelry");
      return filtered.includes(id) ? filtered.filter(a => a !== id) : [...filtered, id];
    });
  };

  const getAccessoryPrompt = () => {
    if (accessories.length === 0) return "";
    const selected = ACCESSORIES.filter(a => accessories.includes(a.id));
    return "\nACCESSORIES: " + selected.map(a => a.prompt).join(". ") + ".";
  };

  const generate = useCallback(() => {
    const accPrompt = getAccessoryPrompt();
    const gInfo = (useGarment && garmentDesc) ? { desc: garmentDesc, type: garmentType } : null;
    const targetGarmentIndex = gInfo ? Math.floor(Math.random() * batch) : -1;
    
    const o = [];
    for (let i = 0; i < batch; i++) {
      const currentGInfo = (i === targetGarmentIndex) ? gInfo : null;
      if (sensualMode) {
        o.push(genSensual(char, accPrompt));
      } else {
        o.push(gen(char, locks, lockVals, accPrompt, currentGInfo));
      }
    }
    setPrompts(o);
    setExpanded(null);
  }, [char, batch, locks, lockVals, sensualMode, accessories, useGarment, garmentDesc, garmentType]);

  const [showCopyModal, setShowCopyModal] = useState(null);

  const cp = (text, id) => {
    // Try clipboard API first, fallback to textarea trick, fallback to modal
    const fallback = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) { setCopied(id); setTimeout(() => setCopied(null), 1400); return; }
      } catch (e) { }
      // If all else fails, show modal with selectable text
      setShowCopyModal(text);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => { setCopied(id); setTimeout(() => setCopied(null), 1400); },
        () => fallback()
      );
    } else { fallback(); }
  };

  const toggleLock = (key, val) => {
    setLocks(p => { const n = { ...p, [key]: !p[key] }; if (n[key]) setLockVals(lv => ({ ...lv, [key]: val })); return n; });
  };

  const isLk = (key, val) => locks[key] && lockVals[key] === val;

  const reroll = i => {
    setPrompts(p => {
      const n = [...p];
      if (n[i].vibeTag === "sensual") {
        n[i] = { ...n[i], caption: pick(SENSUAL_CAPTIONS) };
      } else {
        n[i] = { ...n[i], caption: getCaption(n[i].vibeTag) };
      }
      return n;
    });
  };

  return (
    <div style={S.wrap}>
      <div style={S.hdr}>
        <div style={S.brand}><div style={S.dot} /><span style={S.ttl}>NB2</span><span style={S.sub}>× Threads</span></div>
        <p style={S.desc}>Lifestyle influencer — prompts + captions MX 🇲🇽</p>
      </div>

      <div style={S.tabs}>
        {[{ k: "char", l: "Identidad" }, { k: "gen", l: "Generar" }, { k: "saved", l: `Guardados${saved.length ? ` (${saved.length})` : ""}` }].map(t =>
          <button key={t.k} onClick={() => setTab(t.k)} style={{ ...S.tab, ...(tab === t.k ? S.tabOn : {}) }}>{t.l}</button>
        )}
      </div>

      {tab === "char" && (
        <div>
          <div style={S.notice}><span style={{ fontSize: 18 }}>📸</span><p style={S.nText}>Sube una foto de referencia y el AI analizará los rasgos para anclar la identidad en cada prompt.</p></div>

          {/* IMAGE UPLOAD */}
          <div
            style={S.uploadArea}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={e => { e.preventDefault(); setIsDragging(false); }}
            onDrop={e => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              processFile(file);
            }}
          >
            {imgPreview ? (
              <div style={S.previewWrap}>
                <img src={imgPreview} alt="ref" style={S.previewImg} />
                <button onClick={() => { setImgPreview(null); setImgBase64(null); setImgMime("image/jpeg"); }} style={S.removeImg}>✕</button>
              </div>
            ) : (
              <label style={{ ...S.uploadLabel, ...(isDragging ? S.uploadLabelDrag : {}) }}>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: "none" }}
                  onChange={e => processFile(e.target.files?.[0])}
                />
                <span style={S.uploadIcon}>{isDragging ? "🎯" : "📷"}</span>
                <span style={S.uploadText}>{isDragging ? "Suelta aquí la foto" : "Toca o arrastra una foto"}</span>
                <span style={S.uploadHint}>JPG, PNG o WEBP</span>
              </label>
            )}
          </div>

          {/* ANALYZE BUTTON */}
          {imgBase64 && (
            <button
              onClick={async () => {
                setAnalyzing(true);
                setAnalyzeError(null);
                try {
                  if (!GEMINI_API_KEY) throw new Error("API key no configurada en .env");
                  if (!selectedModel) throw new Error("Selecciona un modelo primero. Toca '↻ Cargar modelos'.");
                  const res = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${GEMINI_API_KEY}`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        contents: [{
                          parts: [
                            {
                              inline_data: {
                                mime_type: imgMime,
                                data: imgBase64
                              }
                            },
                            {
                              text: `Analyze this person's physical appearance for use as an AI image generation identity anchor prompt. Describe ONLY observable physical traits in a single paragraph, in English, formatted as a comma-separated description. Include: approximate age range, skin tone, hair color/texture/length/style, eye color/shape, eyebrow shape, face shape, lip shape, any visible jewelry or distinctive accessories, makeup style if visible. Do NOT include: name, ethnicity labels, personality assumptions, clothing (unless it's a signature accessory like glasses). Be extremely specific and precise — this description will be used to maintain character consistency across multiple AI-generated images. Output ONLY the description, no preamble, no quotes, no explanation.`
                            }
                          ]
                        }]
                      })
                    }
                  );
                  const data = await res.json();
                  console.log("Gemini response:", JSON.stringify(data, null, 2));

                  // Handle API-level errors (bad key, quota, etc.)
                  if (data.error) {
                    const code = data.error.code;
                    const msg = data.error.message || "Error desconocido";
                    console.error("Gemini error detail:", data.error);
                    if (code === 403) setAnalyzeError(`API key sin permisos: ${msg}`);
                    else setAnalyzeError(`Error Gemini (${code}): ${msg}`);
                    setAnalyzing(false);
                    return;
                  }

                  // Handle safety blocks (Gemini blocks photos of people sometimes)
                  const finishReason = data.candidates?.[0]?.finishReason;
                  if (finishReason === "SAFETY" || finishReason === "RECITATION") {
                    setAnalyzeError("Gemini bloqueó la imagen por filtros de seguridad. Intenta con una foto más neutra o de busto hacia arriba.");
                    setAnalyzing(false);
                    return;
                  }

                  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                  if (text) {
                    setChar(text.trim());
                  } else {
                    console.error("Unexpected Gemini response structure:", data);
                    setAnalyzeError("Respuesta inesperada de Gemini. Revisa la consola del browser (F12) para ver el detalle.");
                  }
                } catch (err) {
                  console.error("Fetch error:", err);
                  setAnalyzeError(`Error: ${err.message}`);
                }
                setAnalyzing(false);
              }}
              style={{ ...S.genBtn, background: analyzing ? "#888" : "#1a1a1a", marginTop: 10 }}
              disabled={analyzing}
            >
              {analyzing ? "🔍 Analizando rasgos..." : "🔍 Analizar identidad con AI"}
            </button>
          )}

          {/* MODEL SELECTOR */}
          {GEMINI_API_KEY && (
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                <span style={S.bLbl}>Modelo Gemini</span>
                <button
                  onClick={async () => {
                    setLoadingModels(true);
                    setAnalyzeError(null);
                    try {
                      const res = await fetch(
                        `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`
                      );
                      const data = await res.json();
                      if (data.error) { setAnalyzeError(`Error: ${data.error.message}`); return; }
                      const models = (data.models || [])
                        .filter(m => m.supportedGenerationMethods?.includes("generateContent"))
                        .map(m => m.name.replace("models/", ""));
                      setAvailableModels(models);
                      if (models.length > 0 && !selectedModel) setSelectedModel(models[0]);
                    } catch (e) {
                      setAnalyzeError(`Error: ${e.message}`);
                    }
                    setLoadingModels(false);
                  }}
                  style={{ ...S.rstBtn, marginTop: 0, padding: "4px 10px", fontSize: 11 }}
                  disabled={loadingModels}
                >
                  {loadingModels ? "Cargando..." : "↻ Cargar modelos"}
                </button>
              </div>
              {availableModels.length > 0 ? (
                <select
                  value={selectedModel}
                  onChange={e => setSelectedModel(e.target.value)}
                  style={S.modelSelect}
                >
                  {availableModels.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              ) : (
                <p style={{ fontSize: 11, color: "#aaa", margin: 0 }}>
                  Toca "↻ Cargar modelos" para ver los disponibles con tu key.
                </p>
              )}
            </div>
          )}

          {analyzeError && <p style={{ ...S.ftrT, color: "#D63031", marginTop: 8 }}>{analyzeError}</p>}

          {/* EDITABLE DESCRIPTION */}
          <div style={{ marginTop: 14 }}>
            <span style={S.bLbl}>Descripción de identidad</span>
            <textarea value={char} onChange={e => setChar(e.target.value)} style={{ ...S.ta, marginTop: 6 }} rows={5} />
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              <button onClick={() => setChar(DEFAULT_CHARACTER)} style={S.rstBtn}>Restaurar default</button>
              {char !== DEFAULT_CHARACTER && <span style={{ fontSize: 11, color: "#27ae60", alignSelf: "center" }}>✓ Personalizada</span>}
            </div>
          </div>

          {/* ═══ GARMENT UPLOAD ═══ */}
          <div style={{ marginTop: 24, paddingTop: 16, borderTop: "2px solid #e8e4db" }}>
            <div style={S.notice}><span style={{ fontSize: 18 }}>👗</span><p style={S.nText}>Sube una foto de la prenda que quieras usar. El AI la analizará y <b>uno de los prompts sugeridos</b> la incorporará, complementando con prendas que combinen (y adaptando la pose para lucirla).</p></div>

            <div style={S.uploadArea}>
              {garmentPreview ? (
                <div style={S.previewWrap}>
                  <img src={garmentPreview} alt="garment" style={S.previewImg} />
                  <button onClick={() => { setGarmentPreview(null); setGarmentBase64(null); setGarmentDesc(""); setGarmentType(""); setGarmentError(null); }} style={S.removeImg}>✕</button>
                  {garmentType && (
                    <div style={S.garmentBadge}>
                      {garmentType === "top" ? "👕 Top" : garmentType === "bottom" ? "👖 Bottom" : garmentType === "full_outfit" || garmentType === "dress" ? "👗 Outfit completo" : garmentType === "outerwear" ? "🧥 Outerwear" : "💎 Accesorio"}
                    </div>
                  )}
                </div>
              ) : (
                <label style={S.uploadLabel}>
                  <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={e => processGarmentFile(e.target.files?.[0])} />
                  <span style={S.uploadIcon}>👗</span>
                  <span style={S.uploadText}>Sube foto de prenda</span>
                  <span style={S.uploadHint}>Top, bottom, vestido, accesorio...</span>
                </label>
              )}
            </div>

            {garmentBase64 && !garmentDesc && (
              <button
                onClick={analyzeGarment}
                style={{ ...S.genBtn, background: analyzingGarment ? "#888" : "#6B5C00", marginTop: 10 }}
                disabled={analyzingGarment || !selectedModel}
              >
                {analyzingGarment ? "👗 Analizando prenda..." : "👗 Analizar prenda con AI"}
              </button>
            )}

            {garmentError && <p style={{ ...S.ftrT, color: "#D63031", marginTop: 8 }}>{garmentError}</p>}

            {garmentDesc && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={S.bLbl}>Prenda detectada</span>
                  <select value={garmentType} onChange={e => setGarmentType(e.target.value)} style={{ ...S.modelSelect, width: "auto", padding: "4px 8px", fontSize: 11 }}>
                    <option value="top">👕 Top</option>
                    <option value="bottom">👖 Bottom</option>
                    <option value="full_outfit">👗 Outfit completo</option>
                    <option value="outerwear">🧥 Outerwear</option>
                    <option value="accessory">💎 Accesorio</option>
                  </select>
                </div>
                <textarea value={garmentDesc} onChange={e => setGarmentDesc(e.target.value)} style={{ ...S.ta, marginTop: 4 }} rows={3} />
                <div style={{ display: "flex", gap: 6, marginTop: 6, alignItems: "center" }}>
                  <button onClick={() => setUseGarment(u => !u)} style={{ ...S.rstBtn, ...(useGarment ? { background: "#f0faf0", borderColor: "#27ae60", color: "#27ae60" } : {}) }}>
                    {useGarment ? "✓ Activa en un prompt" : "Desactivada"}
                  </button>
                  <button onClick={() => { setGarmentDesc(""); setGarmentType(""); }} style={{ ...S.rstBtn, color: "#c0392b" }}>Borrar análisis</button>
                </div>
                <p style={{ fontSize: 10.5, color: "#888", marginTop: 6, lineHeight: 1.5 }}>
                  {garmentType === "top" || garmentType === "outerwear"
                    ? "Se usará esta prenda como top en uno de los resultados, generando un bottom que combine."
                    : garmentType === "bottom"
                    ? "Se usará esta prenda como bottom en uno de los resultados, generando un top que combine."
                    : garmentType === "full_outfit" || garmentType === "dress"
                    ? "Se usará este outfit completo en uno de los resultados."
                    : "Se agregará este accesorio al outfit en uno de los resultados."}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "gen" && (
        <div>
          <div style={S.bRow}>
            <span style={S.bLbl}>Batch</span>
            <div style={S.bBtns}>{[3, 5, 8, 12].map(n => <button key={n} onClick={() => setBatch(n)} style={{ ...S.bBtn, ...(batch === n ? S.bOn : {}) }}>{n}</button>)}</div>
          </div>
          {Object.values(locks).some(Boolean) && (
            <div style={S.lockBar}>🔒 {SLOTS.filter(s => locks[s.key]).map(s => s.label).join(", ")}
              <button onClick={() => { setLocks({ pose: false, outfit: false, bg: false, light: false, cam: false, vibe: false }); setLockVals({}); }} style={S.clr}>Limpiar</button>
            </div>
          )}

          {/* MODE TOGGLE */}
          <div style={S.modeRow}>
            <button onClick={() => setSensualMode(false)} style={{ ...S.modeBtn, ...(!sensualMode ? S.modeBtnOn : {}) }}>
              ✨ Lifestyle
            </button>
            <button onClick={() => setSensualMode(true)} style={{ ...S.modeBtn, ...(sensualMode ? S.modeSensualOn : {}) }}>
              🔥 Sensual
            </button>
          </div>
          {sensualMode && (
            <p style={{ fontSize: 11, color: "#999", margin: "0 0 8px", lineHeight: 1.4 }}>
              Sophie Rain aesthetic — editorial, íntimo, body-positive. Sin contenido explícito. Los locks no aplican en este modo.
            </p>
          )}

          <button onClick={generate} style={{ ...S.genBtn, ...(sensualMode ? { background: "#2d2d2d" } : {}) }}>
            {sensualMode ? "🔥" : "⚡"} Generar {batch} prompts + captions
          </button>

          {/* KIE AI MODEL, RESOLUTION & ASPECT RATIO SELECTORS */}
          <div style={S.kieSection}>
            <div style={S.kieSectionHeader}>
              <span style={S.bLbl}>🎨 KIE AI — Imagen</span>
              {!KIE_API_KEY && <span style={{ fontSize: 10, color: "#D63031" }}>⚠ Falta API key</span>}
            </div>
            <div style={S.kieRow}>
              <div style={S.kieGroup}>
                <span style={S.kieLbl}>Modelo</span>
                <select value={kieModel} onChange={e => setKieModel(e.target.value)} style={S.modelSelect}>
                  {KIE_MODELS.map(m => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div style={S.kieGroup}>
                <span style={S.kieLbl}>Resolución</span>
                <div style={S.kieToggle}>
                  {RESOLUTIONS.map(r => (
                    <button key={r.id} onClick={() => setKieRes(r.id)} style={{ ...S.kieBtn, ...(kieRes === r.id ? S.kieBtnOn : {}) }}>{r.label}</button>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ ...S.kieRow, marginTop: 8 }}>
              <div style={S.kieGroup}>
                <span style={S.kieLbl}>Aspect Ratio</span>
                <div style={S.kieToggle}>
                  {ASPECT_RATIOS.map(a => (
                    <button key={a.id} onClick={() => setKieAspect(a.id)} style={{ ...S.kieBtn, ...(kieAspect === a.id ? S.kieBtnOn : {}) }}>{a.label}</button>
                  ))}
                </div>
              </div>
              <div style={S.kieGroup}>
                <span style={S.kieLbl}>Imagen de referencia</span>
                <button
                  onClick={() => setKieAttachRef(p => !p)}
                  style={{ ...S.kieRefBtn, ...(kieAttachRef && imgBase64 ? S.kieRefBtnOn : {}), ...(!imgBase64 ? S.kieRefBtnDisabled : {}) }}
                  disabled={!imgBase64}
                >
                  {!imgBase64 ? "📷 Sin foto (ve a Identidad)" : kieAttachRef ? "📌 Foto adjunta ✓" : "📷 No adjuntar foto"}
                </button>
                {imgBase64 && kieAttachRef && (
                  <span style={{ fontSize: 9.5, color: "#27ae60", marginTop: 3, display: "block" }}>Se enviará como referencia para mantener identidad</span>
                )}
                {refUploadStatus === "uploading" && (
                  <span style={{ fontSize: 9.5, color: "#f39c12", marginTop: 3, display: "block" }}>⏳ Subiendo foto...</span>
                )}
                {refUploadStatus?.ok === true && (
                  <span style={{ fontSize: 9.5, color: "#27ae60", marginTop: 3, display: "block" }}>✓ Foto subida — enviada a KIE.ai</span>
                )}
                {refUploadStatus?.ok === false && (
                  <span style={{ fontSize: 9.5, color: "#D63031", marginTop: 3, display: "block" }}>✗ Error: {refUploadStatus.msg}</span>
                )}
              </div>
            </div>
          </div>

          {/* ACCESSORIES */}
          <div style={S.accSection}>
            <div style={S.accHeader}>
              <span style={S.bLbl}>Accesorios</span>
              {accessories.length > 0 && (
                <button onClick={() => setAccessories([])} style={S.clr}>Limpiar</button>
              )}
            </div>
            <p style={{ fontSize: 11, color: "#999", margin: "0 0 6px" }}>
              Selecciona los que quieras. Se agregan a cada prompt. Si no seleccionas nada, el outfit decide.
            </p>
            <div style={S.accGrid}>
              {ACCESSORIES.map(a => (
                <button
                  key={a.id}
                  onClick={() => toggleAccessory(a.id)}
                  style={{
                    ...S.accChip,
                    ...(accessories.includes(a.id) ? S.accChipOn : {}),
                    ...(a.id === "no_jewelry" && accessories.includes(a.id) ? { background: "#2d2d2d", borderColor: "#2d2d2d" } : {}),
                  }}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {prompts.length > 0 && (
            <div style={S.res}>
              {prompts.map((p, i) => {
                const open = expanded === i;
                return (
                  <div key={p.id} style={S.card}>
                    <div style={S.cTop} onClick={() => setExpanded(open ? null : i)}>
                      <span style={S.cIdx}>#{i + 1}</span>
                      <span style={S.pill}>{p.vibeTag}</span>
                      {p.hasGarment && <span style={{...S.pill, background: "#e8f5e9", color: "#2E7D32", borderColor: "#A5D6A7", marginLeft: 6 }}>👗 Prenda añadida</span>}
                      <span style={S.chev}>{open ? "▲" : "▼"}</span>
                    </div>

                    {/* CAPTION */}
                    <div style={S.capBox}>
                      <div style={S.capHdr}>
                        <span style={S.capLbl}>CAPTION THREADS</span>
                        <button onClick={() => reroll(i)} style={S.reBtn} title="Otra">🔄</button>
                      </div>
                      <p style={S.capTxt}>"{p.caption}"</p>
                      <button onClick={() => cp(p.caption, `c${p.id}`)} style={S.cpCapBtn}>
                        {copied === `c${p.id}` ? "✓ Copiada" : "📋 Copiar caption"}
                      </button>
                    </div>

                    {/* SLOTS */}
                    <div style={S.slots}>
                      {SLOTS.map(s => (
                        <div key={s.key} style={S.slot}>
                          <span style={S.sI}>{s.icon}</span>
                          <span style={S.sT}>{p[s.key].length > 55 ? p[s.key].slice(0, 52) + "…" : p[s.key]}</span>
                          <button onClick={e => { e.stopPropagation(); toggleLock(s.key, p[s.key]); }} style={{ ...S.pin, ...(isLk(s.key, p[s.key]) ? S.pinOn : {}) }}>{isLk(s.key, p[s.key]) ? "🔒" : "📌"}</button>
                        </div>
                      ))}
                    </div>

                    {open && <div style={S.fBox}><pre style={S.fTxt}>{p.full}</pre></div>}

                    {/* KIE AI IMAGE GENERATION */}
                    {(() => {
                      const job = imgJobs[p.id];
                      return (
                        <div style={S.kieCard}>
                          {/* Generated image preview */}
                          {job?.status === "done" && job.imageUrl && (
                            <div style={S.kieImgWrap}>
                              <img src={job.imageUrl} alt="Generated" style={S.kieImg} />
                              <div style={S.kieImgActions}>
                                <a href={job.imageUrl} download={`nb2_${Date.now()}.png`} target="_blank" rel="noreferrer" style={S.kieDownBtn}>📥 Descargar</a>
                                <button onClick={() => generateImage(p, p.id)} style={S.kieRegenBtn}>🔄 Regenerar</button>
                              </div>
                              <span style={S.kieTime}>Generada en {job.elapsed}s • {kieModel}</span>
                            </div>
                          )}
                          {/* Error state */}
                          {job?.status === "error" && (
                            <div style={S.kieError}>
                              <span>❌ {job.error}</span>
                              <button onClick={() => generateImage(p, p.id)} style={S.kieRetryBtn}>🔄 Reintentar</button>
                            </div>
                          )}
                          {/* Generate button or loading state */}
                          {(!job || job.status === "done" || job.status === "error") && (
                            <button
                              onClick={() => generateImage(p, p.id)}
                              style={{ ...S.kieGenBtn, ...(job?.status === "done" ? { marginTop: 6 } : {}) }}
                              disabled={!KIE_API_KEY}
                            >
                              🎨 {job?.status === "done" ? "Generar otra" : "Generar imagen"}
                              <span style={S.kieGenSub}>{KIE_MODELS.find(m => m.id === kieModel)?.label ?? kieModel} • {kieRes} • {kieAspect}{kieAttachRef && imgBase64 ? " • 📌 ref" : ""}</span>
                            </button>
                          )}
                          {(job?.status === "uploading" || job?.status === "sending" || job?.status === "polling") && (
                            <div style={S.kieLoading}>
                              <div style={S.kieSpinner} />
                              <span style={S.kieLoadText}>
                                {job.status === "uploading" ? "Subiendo foto de referencia..." : job.status === "sending" ? "Enviando a KIE AI..." : `Generando imagen... ${job.elapsed || 0}s`}
                              </span>
                              <span style={S.kieLoadSub}>{kieModel} • {kieAspect}</span>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div style={S.acts}>
                      <button onClick={() => cp(p.full, p.id)} style={S.aBtn}>{copied === p.id ? "✓ Prompt" : "📋 Prompt NB2"}</button>
                      <button onClick={() => cp(`${p.caption}\n\n---\n\n${p.full}`, `b${p.id}`)} style={{ ...S.aBtn, background: "#f9f5ee" }}>{copied === `b${p.id}` ? "✓" : "📦 Todo"}</button>
                      <button onClick={() => setSaved(pr => [...pr, p])} style={{ ...S.aBtn, flex: "0 0 38px" }}>💾</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "saved" && (
        <div>
          {saved.length === 0 ? <p style={S.empty}>Genera y guarda los que te latan.</p> : (
            <>
              <button onClick={() => {
                const all = saved.map((p, i) => `--- #${i + 1} ---\nCAPTION: ${p.caption}\n\nPROMPT:\n${p.full}`).join("\n\n\n");
                cp(all, "all");
              }} style={{ ...S.genBtn, background: "#111" }}>{copied === "all" ? "✓ Copiado" : `📋 Exportar ${saved.length}`}</button>
              <div style={{ ...S.res, marginTop: 12 }}>
                {saved.map((p, i) => (
                  <div key={i} style={S.card}>
                    <div style={S.cTop}><span style={S.pill}>{p.vibeTag}</span></div>
                    <div style={S.capBox}><p style={S.capTxt}>"{p.caption}"</p></div>
                    <div style={S.fBox}><pre style={S.fTxt}>{p.full}</pre></div>
                    <div style={S.acts}>
                      <button onClick={() => cp(`${p.caption}\n\n${p.full}`, `s${i}`)} style={S.aBtn}>{copied === `s${i}` ? "✓" : "📋 Todo"}</button>
                      <button onClick={() => setSaved(pr => pr.filter((_, j) => j !== i))} style={{ ...S.aBtn, color: "#c0392b", flex: "0 0 38px" }}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div style={S.ftr}>
        <p style={S.ftrT}><strong>Workflow:</strong> Genera → copia prompt → pégalo en NB2 con tu foto ancla → publica con la caption sugerida.</p>
        <p style={S.ftrT}><strong>Pro tip:</strong> Las captions con pregunta generan más replies. Usa 🔄 para rerollear hasta la que te late.</p>
      </div>

      {/* COPY MODAL — fallback when clipboard API fails */}
      {showCopyModal && (
        <div style={S.modalOverlay} onClick={() => setShowCopyModal(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={S.modalHdr}>
              <span style={S.modalTitle}>Selecciona y copia</span>
              <button onClick={() => setShowCopyModal(null)} style={S.modalClose}>✕</button>
            </div>
            <textarea
              readOnly
              value={showCopyModal}
              style={S.modalTa}
              rows={12}
              onFocus={e => e.target.select()}
            />
            <p style={S.modalHint}>Toca el texto → Seleccionar todo → Copiar</p>
          </div>
        </div>
      )}
    </div>
  );
}

const S = {
  wrap: { fontFamily: "'DM Sans','Helvetica Neue',system-ui,sans-serif", maxWidth: 520, margin: "0 auto", padding: "20px 14px 40px", background: "#FAFAF7", minHeight: "100vh", color: "#1a1a1a", WebkitFontSmoothing: "antialiased" },
  hdr: { marginBottom: 20, borderBottom: "2px solid #1a1a1a", paddingBottom: 14 },
  brand: { display: "flex", alignItems: "center", gap: 7 },
  dot: { width: 9, height: 9, borderRadius: "50%", background: "#D63031", flexShrink: 0 },
  ttl: { fontSize: 21, fontWeight: 800, letterSpacing: "-0.5px" },
  sub: { fontSize: 13, color: "#777", fontWeight: 400 },
  desc: { margin: "6px 0 0", fontSize: 12.5, color: "#888", lineHeight: 1.4 },
  tabs: { display: "flex", borderBottom: "1px solid #e2e2e2", marginBottom: 16 },
  tab: { flex: 1, padding: "9px 0", background: "none", border: "none", borderBottom: "2px solid transparent", fontSize: 12.5, fontWeight: 600, color: "#aaa", cursor: "pointer" },
  tabOn: { color: "#1a1a1a", borderBottomColor: "#1a1a1a" },
  notice: { display: "flex", gap: 10, alignItems: "flex-start", background: "#FFF9E6", border: "1px solid #F5E6A3", borderRadius: 8, padding: "10px 12px", marginBottom: 12 },
  nText: { margin: 0, fontSize: 12, color: "#6B5C00", lineHeight: 1.5 },
  // Upload
  uploadArea: { marginBottom: 10 },
  uploadLabel: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "28px 16px", border: "2px dashed #d4d4d4", borderRadius: 10, cursor: "pointer", background: "#fff", transition: "all .2s" },
  uploadLabelDrag: { borderColor: "#D63031", background: "#fff5f5", transform: "scale(1.01)" },
  uploadIcon: { fontSize: 28, marginBottom: 6 },
  uploadText: { fontSize: 13, fontWeight: 600, color: "#555" },
  uploadHint: { fontSize: 11, color: "#aaa", marginTop: 2 },
  previewWrap: { position: "relative", display: "inline-block", width: "100%" },
  previewImg: { width: "100%", maxHeight: 280, objectFit: "cover", borderRadius: 10, display: "block" },
  removeImg: { position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.6)", color: "#fff", border: "none", borderRadius: "50%", width: 28, height: 28, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  ta: { width: "100%", padding: 12, border: "1.5px solid #d4d4d4", borderRadius: 8, fontSize: 13.5, fontFamily: "inherit", resize: "vertical", background: "#fff", boxSizing: "border-box", lineHeight: 1.5 },
  rstBtn: { marginTop: 8, padding: "7px 14px", border: "1px solid #ddd", borderRadius: 6, background: "#fff", fontSize: 12, color: "#888", cursor: "pointer" },
  modelSelect: { width: "100%", padding: "8px 10px", border: "1.5px solid #d4d4d4", borderRadius: 8, fontSize: 12.5, fontFamily: "inherit", background: "#fff", color: "#1a1a1a", cursor: "pointer", appearance: "auto" },
  bRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  bLbl: { fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", color: "#999" },
  bBtns: { display: "flex", gap: 5 },
  bBtn: { padding: "5px 13px", border: "1.5px solid #ddd", borderRadius: 6, background: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  bOn: { background: "#1a1a1a", color: "#fff", borderColor: "#1a1a1a" },
  lockBar: { fontSize: 11.5, color: "#666", background: "#f0f0ec", padding: "6px 10px", borderRadius: 6, marginBottom: 10, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" },
  clr: { marginLeft: "auto", background: "none", border: "none", fontSize: 11, color: "#D63031", cursor: "pointer", textDecoration: "underline" },
  // Mode toggle
  modeRow: { display: "flex", gap: 0, marginBottom: 8, borderRadius: 8, overflow: "hidden", border: "1.5px solid #e0e0e0" },
  modeBtn: { flex: 1, padding: "8px 0", border: "none", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer", color: "#999", transition: "all .15s" },
  modeBtnOn: { background: "#1a1a1a", color: "#fff" },
  modeSensualOn: { background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)", color: "#fff" },
  // Accessories
  accSection: { marginTop: 12, padding: "10px 0", borderTop: "1px solid #eee" },
  accHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  accGrid: { display: "flex", flexWrap: "wrap", gap: 5 },
  accChip: {
    padding: "5px 10px", border: "1.5px solid #ddd", borderRadius: 20,
    background: "#fff", fontSize: 11, fontWeight: 500, cursor: "pointer",
    color: "#777", transition: "all .15s", whiteSpace: "nowrap",
  },
  accChipOn: { background: "#1a1a1a", color: "#fff", borderColor: "#1a1a1a" },
  genBtn: { width: "100%", padding: "13px 0", background: "#D63031", color: "#fff", border: "none", borderRadius: 10, fontSize: 14.5, fontWeight: 700, cursor: "pointer", letterSpacing: ".3px" },
  res: { marginTop: 14, display: "flex", flexDirection: "column", gap: 14 },
  card: { background: "#fff", border: "1px solid #eaeaea", borderRadius: 10, padding: 12 },
  cTop: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8, cursor: "pointer" },
  cIdx: { fontSize: 11.5, fontWeight: 700, color: "#bbb" },
  pill: { fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 20, background: "#f5f0e8", color: "#6B5C00" },
  chev: { marginLeft: "auto", fontSize: 10, color: "#ccc" },
  capBox: { background: "linear-gradient(135deg,#1a1a1a 0%,#2d2d2d 100%)", borderRadius: 8, padding: "10px 12px", marginBottom: 10 },
  capHdr: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  capLbl: { fontSize: 9.5, fontWeight: 700, letterSpacing: "1px", color: "#888", textTransform: "uppercase" },
  reBtn: { background: "none", border: "none", cursor: "pointer", fontSize: 14, padding: 0, lineHeight: 1 },
  capTxt: { fontSize: 15, fontWeight: 500, color: "#fff", margin: "0 0 8px", lineHeight: 1.5, fontStyle: "italic" },
  cpCapBtn: { background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 5, padding: "5px 10px", fontSize: 11, fontWeight: 600, color: "#ccc", cursor: "pointer", width: "100%" },
  slots: { display: "flex", flexDirection: "column", gap: 3, marginBottom: 8 },
  slot: { display: "flex", alignItems: "flex-start", gap: 6, fontSize: 11.5, color: "#555", padding: "4px 7px", background: "#FAFAF7", borderRadius: 5, lineHeight: 1.4 },
  sI: { flexShrink: 0, fontSize: 11 },
  sT: { flex: 1, wordBreak: "break-word" },
  pin: { flexShrink: 0, background: "none", border: "none", cursor: "pointer", fontSize: 11, opacity: 0.4, padding: 0 },
  pinOn: { opacity: 1 },
  fBox: { background: "#F7F6F2", borderRadius: 7, padding: 10, marginBottom: 8 },
  fTxt: { fontSize: 11, lineHeight: 1.65, color: "#333", margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "inherit" },
  acts: { display: "flex", gap: 5 },
  aBtn: { flex: 1, padding: "7px 0", border: "1.5px solid #e4e4e4", borderRadius: 6, background: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer", color: "#1a1a1a" },
  empty: { textAlign: "center", color: "#bbb", fontSize: 13.5, padding: "36px 0" },
  ftr: { marginTop: 28, padding: "14px 0", borderTop: "1px solid #e2e2e2" },
  ftrT: { fontSize: 11.5, color: "#999", lineHeight: 1.55, margin: "0 0 6px" },
  // Copy modal
  modalOverlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 16 },
  modal: { background: "#fff", borderRadius: 12, padding: 16, width: "100%", maxWidth: 480, maxHeight: "80vh", display: "flex", flexDirection: "column" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  modalTitle: { fontSize: 14, fontWeight: 700 },
  modalClose: { background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#999", padding: 0 },
  modalTa: { width: "100%", padding: 12, border: "1.5px solid #ddd", borderRadius: 8, fontSize: 12.5, fontFamily: "monospace", resize: "none", background: "#f9f9f7", boxSizing: "border-box", lineHeight: 1.6, flex: 1, minHeight: 200 },
  modalHint: { fontSize: 11, color: "#999", textAlign: "center", marginTop: 8, marginBottom: 0 },
  // KIE AI styles
  kieSection: { marginTop: 12, padding: "12px 0", borderTop: "1px solid #eee" },
  kieSectionHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  kieRow: { display: "flex", gap: 10, flexWrap: "wrap" },
  kieGroup: { flex: 1, minWidth: 140 },
  kieToggle: { display: "flex", gap: 0, borderRadius: 7, overflow: "hidden", border: "1.5px solid #e0e0e0" },
  kieBtn: { flex: 1, padding: "6px 8px", border: "none", background: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer", color: "#999", transition: "all .15s", whiteSpace: "nowrap" },
  kieBtnOn: { background: "#1a1a1a", color: "#fff" },
  kieLbl: { fontSize: 10, color: "#999", marginBottom: 3, display: "block", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".3px" },
  kieRefBtn: { width: "100%", padding: "8px 10px", border: "1.5px solid #e0e0e0", borderRadius: 7, background: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer", color: "#999", transition: "all .15s", textAlign: "left" },
  kieRefBtnOn: { background: "#f0faf0", borderColor: "#27ae60", color: "#27ae60" },
  kieRefBtnDisabled: { opacity: 0.5, cursor: "not-allowed", background: "#f9f9f7" },
  kieCard: { marginBottom: 8 },
  kieGenBtn: { width: "100%", padding: "10px 0", background: "linear-gradient(135deg, #FF6B35 0%, #D63031 100%)", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, transition: "all .15s" },
  kieGenSub: { fontSize: 9.5, fontWeight: 400, opacity: 0.8 },
  kieLoading: { width: "100%", padding: "16px 0", background: "linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%)", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 },
  kieSpinner: { width: 24, height: 24, border: "3px solid rgba(255,255,255,0.15)", borderTopColor: "#FF6B35", borderRadius: "50%", animation: "spin 1s linear infinite" },
  kieLoadText: { fontSize: 12.5, fontWeight: 600, color: "#fff" },
  kieLoadSub: { fontSize: 10, color: "#888" },
  kieImgWrap: { borderRadius: 8, overflow: "hidden", marginBottom: 4, background: "#f5f5f5" },
  kieImg: { width: "100%", display: "block", borderRadius: 8 },
  kieImgActions: { display: "flex", gap: 6, padding: "8px" },
  kieDownBtn: { flex: 1, padding: "7px 0", background: "#1a1a1a", color: "#fff", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer", textAlign: "center", textDecoration: "none", display: "block" },
  kieRegenBtn: { flex: 1, padding: "7px 0", background: "#fff", color: "#1a1a1a", border: "1.5px solid #e0e0e0", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" },
  kieTime: { display: "block", fontSize: 10, color: "#aaa", textAlign: "center", padding: "0 8px 8px" },
  kieError: { background: "#FFF5F5", border: "1px solid #FFCCCC", borderRadius: 8, padding: "10px 12px", marginBottom: 6, display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: "#C0392B" },
  kieRetryBtn: { alignSelf: "flex-start", padding: "5px 12px", background: "#fff", border: "1px solid #ddd", borderRadius: 5, fontSize: 11, fontWeight: 600, cursor: "pointer", color: "#1a1a1a" },
};
