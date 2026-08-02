# ASL Sign Emoji Reference — Learn Mode
### For `SIGN_REFERENCES` in `web/src/utils/constants.ts`

---

## Quick Reference Table

| Letter | Emoji | Emoji Name | ASL Handshape | Match Quality |
|---|---|---|---|---|
| **A** | ✊ | Raised Fist | Closed fist, thumb resting on the side | ✅ Good |
| **B** | ✋ | Raised Hand | Four fingers up together, thumb bent across palm | ✅ Good |
| **C** | 🤏 | Pinching Hand | Hand curved like holding a small ball | ⚠️ Rough approximation |
| **D** | ☝️ | Index Pointing Up | Index up, other fingers curled touching thumb | ✅ Good |
| **I** | — | *no accurate emoji exists* | Pinky finger up only, others closed | ❌ No good match |
| **L** | — | *no accurate emoji exists* | Thumb + index at right angle, others curled | ❌ No good match |
| **O** | 👌 | OK Hand | All fingertips touch thumb, forming a circle | ✅ Good (iconic) |
| **V** | ✌️ | Victory Hand | Index + middle finger spread (peace sign) | ✅ Good |
| **W** | 🖖 | Vulcan Salute | Index, middle, ring fingers spread; pinky+thumb closed | ⚠️ Weak approximation |
| **Y** | 🤙 | Call Me Hand | Thumb + pinky extended, middle fingers curled | ✅ Good |

---

## Important Honesty Note

Standard emoji were designed for everyday gestures, not ASL fingerspelling — so **four of your
ten letters don't have a truly accurate emoji equivalent**:

- **C** (🤏) — the pinch gesture has a curved gap, but doesn't fully capture the "holding a ball"
  shape of ASL C.
- **W** (🖖) — the Vulcan salute splits fingers 2-and-2, not the 3-fingers-spread shape of ASL W.
- **I** and **L** — there is genuinely no standard emoji that shows "pinky only" (I) or
  "thumb + index at a right angle" (L). Using an unrelated emoji here (like a pointing finger)
  would actively teach visitors the wrong handshape, so I've left these blank rather than guess.

**Recommendation**: for I, L, and ideally C and W too, consider swapping in a **simple custom
hand-pose icon or a real reference photo** instead of an emoji — this matches the line-art visual
style you already built for the AR kiosk project, and it means Learn Mode teaches the *correct*
handshape rather than an approximate one. This was actually flagged as a "quick win" improvement
in the Sign Language UI/UX plan (Section 4, item 2).

---

## Ready-to-Use Code (drop into `constants.ts`)

```ts
export const SIGN_REFERENCES: SignReference[] = [
  { label: "A", emoji: "✊", description: "Closed fist, thumb resting on the side" },
  { label: "B", emoji: "✋", description: "Four fingers up together, thumb bent across palm" },
  { label: "C", emoji: "🤏", description: "Curved hand, like holding a small ball" },
  { label: "D", emoji: "☝️", description: "Index finger up, others curled touching thumb" },
  { label: "I", emoji: "🤙", description: "Pinky finger up, others closed (note: closest available emoji shows thumb too — real shape has thumb tucked in)" },
  { label: "L", emoji: "👆", description: "Thumb and index form an L shape, other fingers curled (note: emoji is an approximation)" },
  { label: "O", emoji: "👌", description: "All fingertips touch thumb tip, forming a circle" },
  { label: "V", emoji: "✌️", description: "Index and middle finger spread apart (peace sign)" },
  { label: "W", emoji: "🖖", description: "Three fingers spread (index, middle, ring), thumb holds pinky (note: emoji is an approximation)" },
  { label: "Y", emoji: "🤙", description: "Thumb and pinky extended, middle fingers curled" },
];
```

> Note: I and L above use placeholder emoji (🤙 and 👆) so the array stays complete and the app
> doesn't break — but both are flagged in their description as approximations. Swap these two out
> first if you build custom icons, since they're the least accurate as-is.

---

## Suggested Priority If Building Custom Icons

If your team only has time to replace a few, prioritize in this order:
1. **I** — currently has zero good emoji option (placeholder is actively misleading).
2. **L** — same issue, no real match.
3. **W** — noticeably wrong finger grouping.
4. **C** — usable in a pinch (pun intended), lower priority than the above three.
