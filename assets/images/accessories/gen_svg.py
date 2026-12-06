#!/usr/bin/env python3
"""Generate ZEBIKE rider-accessory technical SVG illustrations.
Style matches the storefront: dark #05090b ground, #00e676 green accent,
thin technical linework, callout labels. No external assets."""
import os

OUT = os.path.dirname(os.path.abspath(__file__))

BG = "#05090b"
GREEN = "#00e676"
GREEN_DIM = "#0b7a47"
LINE = "#2b3a35"
TEXT = "#c8d6d0"
MUTED = "#6f857c"
METAL = "#1d2a26"
METAL_LT = "#2f403a"

HEAD = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="{title}">
<defs>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="{g0}"/><stop offset="1" stop-color="{g1}"/>
  </linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="{m0}"/><stop offset="1" stop-color="{m1}"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.45" r="0.6">
    <stop offset="0" stop-color="#00e676" stop-opacity="0.12"/>
    <stop offset="1" stop-color="#00e676" stop-opacity="0"/>
  </radialGradient>
  <marker id="dot" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="6" markerHeight="6">
    <circle cx="3" cy="3" r="2.4" fill="#00e676"/>
  </marker>
</defs>
<rect width="800" height="600" fill="{bg}"/>
<rect width="800" height="600" fill="url(#glow)"/>
<!-- grid -->
<g stroke="{line}" stroke-width="0.6" opacity="0.5">'''

# grid lines
grid = ""
for x in range(0, 801, 40):
    grid += f'\n<line x1="{x}" y1="0" x2="{x}" y2="600"/>'
for y in range(0, 601, 40):
    grid += f'\n<line x1="0" y1="{y}" x2="800" y2="{y}"/>'

TAIL_GRID = '</g>'

def callout(x1, y1, x2, y2, label, anchor="start"):
    """A green callout line with a dot and a text label."""
    y = y2
    return (f'\n<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y}" stroke="#00e676" '
            f'stroke-width="1" marker-start="url(#dot)" opacity="0.85"/>'
            f'\n<text x="{x2 + (8 if anchor=="start" else -8)}" y="{y+4}" fill="#c8d6d0" '
            f'font-size="13" font-family="monospace" text-anchor="{anchor}">{label}</text>')

def frame(title, code, body):
    return (HEAD.format(title=title, bg=BG, g0=GREEN_DIM, g1=METAL,
                        m0=METAL_LT, m1=METAL, line=LINE) + grid + TAIL_GRID +
            f'\n<!-- {code} -->' + body +
            f'\n<text x="40" y="565" fill="#6f857c" font-size="12" font-family="monospace" letter-spacing="2">ZEBIKE / RIDER ACCESSORY / {code}</text>'
            '\n</svg>')

# ---------------------------------------------------------------- 1. Delivery Rack Platform
rack = frame("Delivery rack platform", "RA-01", '''<g>
  <ellipse cx="400" cy="470" rx="250" ry="26" fill="#00e676" opacity="0.05"/>
  <!-- deck -->
  <path d="M180 250 L560 250 L600 300 L220 300 Z" fill="url(#metal)" stroke="#00e676" stroke-width="1.6"/>
  <path d="M180 250 L220 300 L220 330 L180 280 Z" fill="#16211d" stroke="#3a5348" stroke-width="1"/>
  <path d="M560 250 L600 300 L600 330 L560 280 Z" fill="#101a16" stroke="#2b3a35" stroke-width="1"/>
  <!-- deck ribs -->
  <g stroke="#00e676" stroke-width="1" opacity="0.55">''' +
    ''.join(f'\n<line x1="{215+i*44}" y1="262" x2="{245+i*44}" y2="290"/>' for i in range(8)) + '''</g>
  <!-- rail legs -->
  <path d="M240 320 L240 420 M520 320 L520 420" stroke="#3a5348" stroke-width="10" stroke-linecap="round"/>
  <path d="M240 320 L240 420 M520 320 L520 420" stroke="#00e676" stroke-width="1.4" opacity="0.7"/>
  <!-- quick release clamp -->
  <rect x="215" y="400" width="50" height="20" rx="5" fill="#1d2a26" stroke="#00e676" stroke-width="1.4"/>
  <rect x="495" y="400" width="50" height="20" rx="5" fill="#1d2a26" stroke="#00e676" stroke-width="1.4"/>
  <circle cx="240" cy="410" r="4" fill="#00e676"/>
  <circle cx="520" cy="410" r="4" fill="#00e676"/>
</g>''' + callout(560, 275, 600, 175, "DECK 25 kg") +
  callout(520, 410, 555, 470, "QUICK CLAMP") +
  callout(300, 276, 430, 120, "ANTI-SLIP RIBBED SURFACE"))

# ---------------------------------------------------------------- 2. Insulated Box Lock Bracket
lock = frame("Insulated box lock bracket", "LB-02", '''<g>
  <ellipse cx="400" cy="470" rx="220" ry="24" fill="#00e676" opacity="0.05"/>
  <!-- base plate -->
  <rect x="260" y="230" width="280" height="150" rx="14" fill="url(#metal)" stroke="#00e676" stroke-width="1.6"/>
  <rect x="278" y="248" width="244" height="114" rx="8" fill="#0d1612" stroke="#3a5348" stroke-width="1"/>
  <!-- central lock housing -->
  <rect x="360" y="268" width="80" height="74" rx="10" fill="#16211d" stroke="#00e676" stroke-width="1.6"/>
  <circle cx="400" cy="305" r="18" fill="none" stroke="#00e676" stroke-width="2"/>
  <circle cx="400" cy="305" r="7" fill="#00e676"/>
  <path d="M400 293 L400 317 M388 305 L412 305" stroke="#00e676" stroke-width="1.6"/>
  <!-- bolts -->
  <g fill="#2f403a" stroke="#00e676" stroke-width="1">''' +
    ''.join(f'\n<circle cx="{x}" cy="{y}" r="7"/>' for x, y in [(290,260),(510,260),(290,350),(510,350)]) + '''</g>
  <!-- mounting arms -->
  <path d="M260 255 L205 235 L205 275 L260 300 Z" fill="#16211d" stroke="#3a5348" stroke-width="1"/>
  <path d="M540 255 L595 235 L595 275 L540 300 Z" fill="#16211d" stroke="#3a5348" stroke-width="1"/>
</g>''' + callout(440, 305, 590, 175, "KEYED QUICK-RELEASE") +
  callout(290, 260, 175, 165, "4-POINT BOLT-DOWN", "end") +
  callout(400, 368, 400, 460, "UNIVERSAL BOX BASE", "middle"))

# ---------------------------------------------------------------- 3. Multi-Point Hook Rail
hooks = frame("Multi-point hook rail", "HR-03", '''<g>
  <ellipse cx="400" cy="470" rx="250" ry="24" fill="#00e676" opacity="0.05"/>
  <!-- main rail -->
  <rect x="150" y="210" width="500" height="26" rx="13" fill="url(#metal)" stroke="#00e676" stroke-width="1.6"/>
  <line x1="170" y1="223" x2="630" y2="223" stroke="#00e676" stroke-width="0.8" opacity="0.5"/>
  <!-- 6 hooks -->
  <g fill="none" stroke="#00e676" stroke-width="3" stroke-linecap="round">''' +
    ''.join(f'\n<path d="M{x} 236 L{x} 300 Q{x} 326 {x-24} 326 Q{x-44} 326 {x-44} 306"/>' for x in [205,290,375,460,545,630]) + '''</g>
  <!-- hook tips -->
  <g fill="#00e676">''' +
    ''.join(f'\n<circle cx="{x-44}" cy="306" r="3.5"/>' for x in [205,290,375,460,545,630]) + '''</g>
  <!-- end mounts -->
  <rect x="130" y="200" width="30" height="46" rx="6" fill="#16211d" stroke="#00e676" stroke-width="1.4"/>
  <rect x="640" y="200" width="30" height="46" rx="6" fill="#16211d" stroke="#00e676" stroke-width="1.4"/>
</g>''' + callout(640, 223, 690, 170, "RACK CLAMP") +
  callout(375, 326, 470, 440, "6 SWIVEL HOOKS / 15 kg"))

# ---------------------------------------------------------------- 4. Foldaway Basket Hook
basket = frame("Foldaway basket hook", "BH-04", '''<g>
  <ellipse cx="400" cy="470" rx="210" ry="24" fill="#00e676" opacity="0.05"/>
  <!-- mount block -->
  <rect x="350" y="180" width="100" height="46" rx="8" fill="url(#metal)" stroke="#00e676" stroke-width="1.6"/>
  <circle cx="400" cy="203" r="10" fill="none" stroke="#00e676" stroke-width="2"/>
  <!-- fold arm -->
  <path d="M400 226 L400 300" stroke="#00e676" stroke-width="8" stroke-linecap="round"/>
  <path d="M400 300 Q400 345 355 345 Q318 345 318 313" fill="none" stroke="#00e676" stroke-width="8" stroke-linecap="round"/>
  <!-- hook tip -->
  <circle cx="318" cy="313" r="6" fill="#00e676"/>
  <!-- folded ghost position -->
  <path d="M400 300 L430 340" stroke="#3a5348" stroke-width="2" stroke-dasharray="6 6"/>
  <path d="M400 226 L430 250" stroke="#3a5348" stroke-width="2" stroke-dasharray="6 6"/>
  <!-- basket wireframe hint -->
  <path d="M270 380 L470 380 L450 440 L290 440 Z" fill="none" stroke="#2f403a" stroke-width="1.4"/>
  <g stroke="#2f403a" stroke-width="1">''' +
    ''.join(f'\n<line x1="{x}" y1="380" x2="{x+10}" y2="440"/>' for x in range(285, 465, 36)) + '''</g>
</g>''' + callout(400, 203, 560, 145, "FOLD-FLAT PIVOT") +
  callout(318, 313, 200, 430, "RUBBERISED HOOK TIP", "end") +
  callout(470, 410, 620, 470, "FITS SHOPPING BASKET"))

# ---------------------------------------------------------------- 5. Phone & Essentials Tray
tray = frame("Phone and essentials tray", "PT-05", '''<g>
  <ellipse cx="400" cy="470" rx="230" ry="24" fill="#00e676" opacity="0.05"/>
  <!-- tray base -->
  <path d="M240 250 L560 250 L590 340 L210 340 Z" fill="url(#metal)" stroke="#00e676" stroke-width="1.6"/>
  <!-- raised lip -->
  <path d="M240 250 L560 250 L560 262 L240 262 Z" fill="#16211d" stroke="#3a5348" stroke-width="1"/>
  <!-- silicone mat -->
  <path d="M265 268 L535 268 L556 326 L244 326 Z" fill="#0d1612" stroke="#2f403a" stroke-width="1"/>
  <!-- phone -->
  <rect x="360" y="272" width="80" height="48" rx="8" fill="#1d2a26" stroke="#00e676" stroke-width="1.6" transform="rotate(-8 400 296)"/>
  <rect x="368" y="280" width="64" height="32" rx="3" fill="#05090b" stroke="#00e676" stroke-width="0.6" transform="rotate(-8 400 296)"/>
  <!-- keys -->
  <circle cx="300" cy="300" r="9" fill="none" stroke="#00e676" stroke-width="2"/>
  <circle cx="300" cy="300" r="3" fill="#00e676"/>
  <path d="M300 309 L300 322 M308 300 L322 300" stroke="#00e676" stroke-width="2"/>
  <!-- mount -->
  <rect x="380" y="340" width="40" height="60" rx="6" fill="#16211d" stroke="#00e676" stroke-width="1.4"/>
</g>''' + callout(360, 296, 575, 160, "PHONE + KEYS") +
  callout(244, 326, 200, 420, "SILICONE MAT", "end") +
  callout(400, 400, 400, 470, "HANDLEBAR / RACK MOUNT", "middle"))

# ---------------------------------------------------------------- 6. Child-Seat Utility Hook
child = frame("Child-seat utility hook", "CH-06", '''<g>
  <ellipse cx="400" cy="470" rx="210" ry="24" fill="#00e676" opacity="0.05"/>
  <!-- mount plate -->
  <rect x="320" y="190" width="160" height="40" rx="8" fill="url(#metal)" stroke="#00e676" stroke-width="1.6"/>
  <!-- dual hooks -->
  <g fill="none" stroke="#00e676" stroke-width="7" stroke-linecap="round">
    <path d="M360 230 L360 300 Q360 335 320 335 Q286 335 286 305"/>
    <path d="M440 230 L440 300 Q440 335 480 335 Q514 335 514 305"/>
  </g>
  <circle cx="286" cy="305" r="5" fill="#00e676"/>
  <circle cx="514" cy="305" r="5" fill="#00e676"/>
  <!-- reflective strip -->
  <rect x="320" y="200" width="160" height="10" rx="3" fill="#00e676" opacity="0.4"/>
  <!-- hanging bag -->
  <path d="M300 335 L340 335 L350 410 L290 410 Z" fill="#0d1612" stroke="#2f403a" stroke-width="1.2"/>
  <path d="M312 335 Q320 315 328 335" fill="none" stroke="#2f403a" stroke-width="1.4"/>
  <!-- raincoat hint -->
  <path d="M480 335 Q500 360 496 415 L464 415 Q460 360 480 335 Z" fill="#0d1612" stroke="#2f403a" stroke-width="1.2"/>
</g>''' + callout(440, 205, 580, 150, "REFLECTIVE STRIP") +
  callout(286, 305, 210, 420, "CHILD-SAFE TIP", "end") +
  callout(400, 335, 400, 460, "8 kg / SCHOOL RUNS", "middle"))

files = {
    "delivery-platform.svg": rack,
    "box-lock-bracket.svg": lock,
    "hook-rail.svg": hooks,
    "basket-hook.svg": basket,
    "phone-tray.svg": tray,
    "childseat-hook.svg": child,
}
for name, content in files.items():
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(content)
    print("wrote", name, len(content), "bytes")
