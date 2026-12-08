# اختبار اللغة العربية – الصف الخامس | design notes

## 1. What am I delivering?
A fully functional single-page quiz app (React + Vite + Tailwind v4) for a 10-year-old girl:
start screen → name entry → 8 mixed questions → navigation → localStorage persistence →
immediate submission → results page → TXT report download → separate Teacher Area (password `somer173`).
All question content derives from the real `src/content/curriculum.json` of
`github.com/jakm92331-debug/Arabic_Curriculum-Full`, Unit 1 "الطموح والأسماء", lessons
"السمكة الذهبية" and "بالرأي والرأي الآخر" only. No writing/essay tasks, no timer, no class field.

## 2. What is this in the real world?
Not "a website". It is a **girl's school workbook / sticker activity book** — the kind of pastel
card-cover workbook with a spiral binding, dashed writing guides, marginal doodles in the corners,
and a strip of stickers on the inside cover. Specifically: an Arabic school exercise book
(كرّاسة تدريبات) printed on soft cream paper, with ruled lines under every answer field and a
handwritten-feeling margin. The results page is the "certificate page" of that workbook —
a printed slip with a stamp.

## 3. Surface & palette (from the material)
Surface = warm pink-white paper, not a browser default.
- bg primary `#FFF8FC` (paper), bg secondary `#F8F1FF` (tinted page block), cards `#FFFFFF`
- anchor hue: rose `#E9A8C7` (the "sticker" colour — it's the girl's own workbook)
- violet `#B9A6E8` (rule/grammar sections), mint `#A8DCCB` (correct / calm),
  soft yellow `#F6D98B` (highlight marker, stars)
- text `#493D55` (never pure black — printed ink on paper), secondary `#887A91`, borders `#F0E5F0`
- all requested by the brief; used balanced, never neon, no heavy shadows, no random gradients.

## 4. Reference (from memory)
**Japanese stationery / Midori–Hobonichi notebook pages** + **Ladybird & Puffin children's
activity books of the 1980s**. The single characteristic borrowed: *the ruled answer line with a
short dashed lead-in and a small coloured marginal tab that labels the task*, plus printed
registration marks in the corners. Second reference: a **certificate/stamp** for the results page.

## 5. Rejected defaults (out loud)
- ✗ purple-blue gradient hero + centered headline + two buttons.
- ✗ a grid of identical rounded cards with emoji icons (I draw real SVG: fish, book, flower, star, quill).
- ✗ Inter / default UI sans as the only typeface.
- ✗ dark "premium" page — this is a child's paper workbook, it must be light.
- ✗ oversized empty padding mistaken for elegance — this page is *dense but calm*, like a real worksheet.

## 6. Type
Google Fonts (Arabic): **Baloo Bhaijaan 2** (display, rounded, friendly — headings + question
numbers), **Tajawal** (body/UI, very legible), and **Amiri** for the quiz sentences themselves so
the tashkeel and i'raab diacritics render beautifully. Scale ratio 1.25 from 16px.
Personality detail: **oversized outlined question numerals** in the margin tab, and full
tashkeel on every displayed sentence set in Amiri.

## 7. Layout decision that is not the default
A **worksheet with a sticky right-hand margin rail** (RTL: the rail sits on the right, like the
margin of an Arabic notebook): it holds the vertical progress ladder of 8 numbered tabs —
answered ones get a filled sticker dot, unanswered a dashed circle — plus the sound toggle.
The question itself sits on a paper card with a red-rose dashed rule under every input line.
This makes progress *spatial* instead of a generic bar.

## 8. Motion intent
"Pages turning and stickers being placed." Small, soft, spring-less easing: question cards fade
+ shift 8px on change; the progress dot pops with a scale keyframe; results certificate
"unfolds" once. Pure CSS/Tailwind + a couple of keyframes — no motion library needed, keeps the
bundle self-contained. `prefers-reduced-motion` disables all of it.

## 9. The memorable moment
**The i'raab (إعراب) question rendered as three hand-ruled slots under each word of the sentence** —
the sentence floats above its own dashed baseline with a small coloured tab per word, and when the
results come back each slot stamps in a mint/rose tick or a gentle correction with the model i'raab
word-by-word. Second moment: the results "certificate" with a rose wax-stamp SVG and the TXT report.

## Images
Budget: ≤3 generated images, all in one art direction (soft gouache children's-book illustration,
pastel rose/violet/mint, white paper background, no text): (1) a golden fish reading a book — hero
art for the start screen, (2) a small stack of books/flower sticker for the results certificate.
Everything else is hand-written SVG.
