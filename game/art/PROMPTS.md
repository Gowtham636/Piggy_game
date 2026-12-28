# Art prompts

For each block: open a new ChatGPT image chat, attach `art/source/sheet1.png` (and `sheet2.png` for full bodies), paste **STYLE** followed by the block, download the PNG, rename it to the filename shown, and put it in `art/raw/`. Then run:

```
python tools/cut_sprites.py
```

Do them in the order listed. The first four matter most.

## STYLE (paste at the top of every character prompt)

> Use the attached sheet as the exact character reference. Cute soft anime style, clean dark outlines. PIGGY: fair skin, chubby round body, full round cheeks, long wavy dark-brown hair, pink bow, oversized pink cardigan, white top, long loose light-grey pants, pink pig slippers. No skirts or dresses. HIM: 6'4", tall and lean, dusky skin, messy black hair, black hoodie with a small crown, black cargo pants, white sneakers.
> Draw a game sprite sheet on a perfectly flat, solid bright green (#00FF00) background. No text, no labels, no borders, no shadows, no floating decorations. Leave wide empty green space between items so nothing touches or overlaps.

## 1. `piggy_moves.png`

> 8 full-body chibi poses of PIGGY only, 4 columns by 2 rows, all the same scale, feet level in each row. In order: (1) standing facing front, (2) walk cycle frame 1 side view facing right, (3) walk frame 2, (4) walk frame 3, (5) walk frame 4, (6) jumping with both arms up, (7) happy celebration dance, (8) sad with head down.

## 2. `him_moves.png`

> 8 full-body chibi poses of HIM only, 4 columns by 2 rows, all the same scale, feet level in each row. In order: (1) standing facing front, hands in pockets, (2) walk frame 1 side view facing right, (3) walk frame 2, (4) waving, (5) teasing grin with tongue out, (6) throwing something underhand, (7) celebrating with a fist up, (8) arms wide open for a hug.

## 3. `piggy_faces.png`

> 8 head-and-shoulders portraits of PIGGY, 4 columns by 2 rows, same size. In order: happy, shy (hands over mouth), pouty, excited, confused, crying, angry, sleepy.

## 4. `him_faces.png`

> 8 head-and-shoulders portraits of HIM, 4 columns by 2 rows, same size. In order: soft smile, serious, shy, surprised, blowing a kiss, embarrassed (hand on face), teasing smirk, laughing.

## 5. Couple pictures (used in the jigsaw and ending)

These are full illustrations, so **do not** use the green background. Same character descriptions, portrait 3:4, detailed background, no text.

| Filename | Prompt ending |
|---|---|
| `couple_hug.png` | them hugging tightly under cherry blossoms, her eyes closed, smiling |
| `couple_kiss.png` | him bending down to kiss her forehead at sunset |
| `couple_selfie.png` | her taking a selfie of both of them in a cosy café |
| `couple_cuddle.png` | them cuddling on a sofa with a pink pig plush, warm evening light |

## 6. Backgrounds

Portrait 9:16, soft anime painting, pink and purple palette, **no people, no text**.

| Filename | Scene |
|---|---|
| `bg_title.png` | dreamy sky with cherry blossom branches, open space in the middle |
| `bg_1.png` | a soft garden lawn seen from above, calm and uncluttered |
| `bg_2.png` | a chocolate shop interior with shelves of sweets, empty floor at the bottom |
| `bg_3.png` | a wooden desk seen from above with a pastel cloth and a few petals near the edges |
| `bg_4.png` | a cosy bedroom-study at night, fairy lights, empty shelves and table |
| `bg_5.png` | a city skyline at sunset seen from a park path |

## 7. `props.png`

> 8 separate game items, 4 columns by 2 rows, cute anime style, on a perfectly flat solid bright blue (#0000FF) background, no text, wide space between items. In order: pink flower, chubby cartoon bee, chocolate square, heart-shaped chocolate, red chilli, broccoli, love letter envelope with a heart seal, golden key.

Hidden-object items for level 4 will be added here when that level is built.

## If something looks wrong

- "Too few or too many items found": regenerate and ask for **wider gaps**.
- Faces drift between images: add "keep the face identical to the attached reference".
- Leftover background colour: ask for "a perfectly flat #00FF00 background with no gradient".
