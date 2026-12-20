# IPIP-NEO-120 Primary-Source Traceability Matrix

- **Verification Date:** 2026-12-20T09:46:55.106Z
- **Primary Source Inspected:** `https://ipip.ori.org/30FacetNEO-PI-RItems.htm` (Oregon Research Institute — *Johnson IPIP-NEO-120*)
- **Academic Citation:** Johnson, J. A. (2014). *Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120.* Journal of Research in Personality, 51, 78–89.
- **OSF Scoring Key Node:** `https://osf.io/tbmh5/` (child node `ycvdk`: *Scoring Key for the IPIP-NEO-300 and IPIP-NEO-120*)
- **Commercial & Translation Rights:** Public domain (International Personality Item Pool). May be administered, scored, translated, and used commercially without license fees provided Johnson (2014) and `ipip.ori.org` are attributed.
- **Production Isolation:** Strictly experimental behind `isModularExperimentalEnabled()` — production `src/lib/psychology/scoring.ts` is untouched.

## 1. Cross-Check Summary

| Check | Result |
|---|---|
| Total implemented items | **120** (5 domains × 24, 30 facets × 4) |
| Key distribution | **65** `+` keyed / **55** `-` keyed |
| Item texts verified present in primary ORI HTML | **120/120** |
| Exact structured (text + facet + key) matches | **120/120** |
| Text mismatches / missing | **0** |
| Key mismatches | **0** |

## 2. Published Methodology vs. Psypher-Specific Engineering Decisions

| Aspect | Published Johnson (2014) / IPIP Methodology | Psypher-Specific Engineering Decision |
|---|---|---|
| Response scale | 5-point Likert (1 = Very Inaccurate … 5 = Very Accurate) | Same (strict integer validation `1–5`) |
| Reverse scoring | Negatively keyed items inverted via `6 − x` | Same (`item.keyed === '+' ? v : 6 - v`) |
| Facet & domain structure | 4 items/facet (30 facets), 24 items/domain (5 domains) | Same |
| Score reporting | Raw sum / mean (4–20 facet, 24–120 domain); norms require matched sample | Linear `0–100` percentage transformation (`((mean - 1) / 4) × 100`) explicitly labeled **non-normative**; zero fabricated population percentiles |
| Missing responses | Study-specific handling | Strict no-imputation rule: `<3/4` facet items or `<80%` domain items returns `null` (`insufficient_information`) |
| Instrument reuse | Distinct from Goldberg IPIP-50 lexical markers | Blocked via policy (`canReuseFrom: []`) |

## 3. Complete 120-Item Traceability Matrix

| # | Psypher ID | Domain | Facet | Key | Item Prompt | Source Status |
|---:|---|---|---|---|---|---|
| 1 | `neo_n1_1` | N | `N1` (Anxiety) | `+` | Worry about things | `EXACT_MATCH_TEXT_FACET_KEY` |
| 2 | `neo_e1_1` | E | `E1` (Friendliness) | `+` | Make friends easily | `EXACT_MATCH_TEXT_FACET_KEY` |
| 3 | `neo_o1_1` | O | `O1` (Imagination) | `+` | Have a vivid imagination | `EXACT_MATCH_TEXT_FACET_KEY` |
| 4 | `neo_a1_1` | A | `A1` (Trust) | `+` | Trust others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 5 | `neo_c1_1` | C | `C1` (Self-Efficacy) | `+` | Complete tasks successfully | `EXACT_MATCH_TEXT_FACET_KEY` |
| 6 | `neo_n2_1` | N | `N2` (Anger) | `+` | Get angry easily | `EXACT_MATCH_TEXT_FACET_KEY` |
| 7 | `neo_e2_1` | E | `E2` (Gregariousness) | `+` | Love large parties | `EXACT_MATCH_TEXT_FACET_KEY` |
| 8 | `neo_o2_1` | O | `O2` (Artistic Interests) | `+` | Believe in the importance of art | `EXACT_MATCH_TEXT_FACET_KEY` |
| 9 | `neo_a2_1` | A | `A2` (Morality) | `-` | Use others for my own ends | `EXACT_MATCH_TEXT_FACET_KEY` |
| 10 | `neo_c2_1` | C | `C2` (Orderliness) | `+` | Like to tidy up | `EXACT_MATCH_TEXT_FACET_KEY` |
| 11 | `neo_n3_1` | N | `N3` (Depression) | `+` | Often feel blue | `EXACT_MATCH_TEXT_FACET_KEY` |
| 12 | `neo_e3_1` | E | `E3` (Assertiveness) | `+` | Take charge | `EXACT_MATCH_TEXT_FACET_KEY` |
| 13 | `neo_o3_1` | O | `O3` (Emotionality) | `+` | Experience my emotions intensely | `EXACT_MATCH_TEXT_FACET_KEY` |
| 14 | `neo_a3_1` | A | `A3` (Altruism) | `+` | Love to help others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 15 | `neo_c3_1` | C | `C3` (Dutifulness) | `+` | Keep my promises | `EXACT_MATCH_TEXT_FACET_KEY` |
| 16 | `neo_n4_1` | N | `N4` (Self-Consciousness) | `+` | Find it difficult to approach others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 17 | `neo_e4_1` | E | `E4` (Activity Level) | `+` | Am always busy | `EXACT_MATCH_TEXT_FACET_KEY` |
| 18 | `neo_o4_1` | O | `O4` (Adventurousness) | `+` | Prefer variety to routine | `EXACT_MATCH_TEXT_FACET_KEY` |
| 19 | `neo_a4_1` | A | `A4` (Cooperation) | `-` | Love a good fight | `EXACT_MATCH_TEXT_FACET_KEY` |
| 20 | `neo_c4_1` | C | `C4` (Achievement-Striving) | `+` | Work hard | `EXACT_MATCH_TEXT_FACET_KEY` |
| 21 | `neo_n5_1` | N | `N5` (Immoderation) | `+` | Go on binges | `EXACT_MATCH_TEXT_FACET_KEY` |
| 22 | `neo_e5_1` | E | `E5` (Excitement-Seeking) | `+` | Love excitement | `EXACT_MATCH_TEXT_FACET_KEY` |
| 23 | `neo_o5_1` | O | `O5` (Intellect) | `+` | Love to read challenging material | `EXACT_MATCH_TEXT_FACET_KEY` |
| 24 | `neo_a5_1` | A | `A5` (Modesty) | `-` | Believe that I am better than others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 25 | `neo_c5_1` | C | `C5` (Self-Discipline) | `+` | Am always prepared | `EXACT_MATCH_TEXT_FACET_KEY` |
| 26 | `neo_n6_1` | N | `N6` (Vulnerability) | `+` | Panic easily | `EXACT_MATCH_TEXT_FACET_KEY` |
| 27 | `neo_e6_1` | E | `E6` (Cheerfulness) | `+` | Radiate joy | `EXACT_MATCH_TEXT_FACET_KEY` |
| 28 | `neo_o6_1` | O | `O6` (Liberalism) | `+` | Tend to vote for liberal political candidates | `EXACT_MATCH_TEXT_FACET_KEY` |
| 29 | `neo_a6_1` | A | `A6` (Sympathy) | `+` | Sympathize with the homeless | `EXACT_MATCH_TEXT_FACET_KEY` |
| 30 | `neo_c6_1` | C | `C6` (Cautiousness) | `-` | Jump into things without thinking | `EXACT_MATCH_TEXT_FACET_KEY` |
| 31 | `neo_n1_2` | N | `N1` (Anxiety) | `+` | Fear for the worst | `EXACT_MATCH_TEXT_FACET_KEY` |
| 32 | `neo_e1_2` | E | `E1` (Friendliness) | `+` | Feel comfortable around people | `EXACT_MATCH_TEXT_FACET_KEY` |
| 33 | `neo_o1_2` | O | `O1` (Imagination) | `+` | Enjoy wild flights of fantasy | `EXACT_MATCH_TEXT_FACET_KEY` |
| 34 | `neo_a1_2` | A | `A1` (Trust) | `+` | Believe that others have good intentions | `EXACT_MATCH_TEXT_FACET_KEY` |
| 35 | `neo_c1_2` | C | `C1` (Self-Efficacy) | `+` | Excel in what I do | `EXACT_MATCH_TEXT_FACET_KEY` |
| 36 | `neo_n2_2` | N | `N2` (Anger) | `+` | Get irritated easily | `EXACT_MATCH_TEXT_FACET_KEY` |
| 37 | `neo_e2_2` | E | `E2` (Gregariousness) | `+` | Talk to a lot of different people at parties | `EXACT_MATCH_TEXT_FACET_KEY` |
| 38 | `neo_o2_2` | O | `O2` (Artistic Interests) | `+` | See beauty in things that others might not notice | `EXACT_MATCH_TEXT_FACET_KEY` |
| 39 | `neo_a2_2` | A | `A2` (Morality) | `-` | Cheat to get ahead | `EXACT_MATCH_TEXT_FACET_KEY` |
| 40 | `neo_c2_2` | C | `C2` (Orderliness) | `-` | Often forget to put things back in their proper place | `EXACT_MATCH_TEXT_FACET_KEY` |
| 41 | `neo_n3_2` | N | `N3` (Depression) | `+` | Dislike myself | `EXACT_MATCH_TEXT_FACET_KEY` |
| 42 | `neo_e3_2` | E | `E3` (Assertiveness) | `+` | Try to lead others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 43 | `neo_o3_2` | O | `O3` (Emotionality) | `+` | Feel others' emotions | `EXACT_MATCH_TEXT_FACET_KEY` |
| 44 | `neo_a3_2` | A | `A3` (Altruism) | `+` | Am concerned about others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 45 | `neo_c3_2` | C | `C3` (Dutifulness) | `+` | Tell the truth | `EXACT_MATCH_TEXT_FACET_KEY` |
| 46 | `neo_n4_2` | N | `N4` (Self-Consciousness) | `+` | Am afraid to draw attention to myself | `EXACT_MATCH_TEXT_FACET_KEY` |
| 47 | `neo_e4_2` | E | `E4` (Activity Level) | `+` | Am always on the go | `EXACT_MATCH_TEXT_FACET_KEY` |
| 48 | `neo_o4_2` | O | `O4` (Adventurousness) | `-` | Prefer to stick with things that I know | `EXACT_MATCH_TEXT_FACET_KEY` |
| 49 | `neo_a4_2` | A | `A4` (Cooperation) | `-` | Yell at people | `EXACT_MATCH_TEXT_FACET_KEY` |
| 50 | `neo_c4_2` | C | `C4` (Achievement-Striving) | `+` | Do more than what's expected of me | `EXACT_MATCH_TEXT_FACET_KEY` |
| 51 | `neo_n5_2` | N | `N5` (Immoderation) | `-` | Rarely overindulge | `EXACT_MATCH_TEXT_FACET_KEY` |
| 52 | `neo_e5_2` | E | `E5` (Excitement-Seeking) | `+` | Seek adventure | `EXACT_MATCH_TEXT_FACET_KEY` |
| 53 | `neo_o5_2` | O | `O5` (Intellect) | `-` | Avoid philosophical discussions | `EXACT_MATCH_TEXT_FACET_KEY` |
| 54 | `neo_a5_2` | A | `A5` (Modesty) | `-` | Think highly of myself | `EXACT_MATCH_TEXT_FACET_KEY` |
| 55 | `neo_c5_2` | C | `C5` (Self-Discipline) | `+` | Carry out my plans | `EXACT_MATCH_TEXT_FACET_KEY` |
| 56 | `neo_n6_2` | N | `N6` (Vulnerability) | `+` | Become overwhelmed by events | `EXACT_MATCH_TEXT_FACET_KEY` |
| 57 | `neo_e6_2` | E | `E6` (Cheerfulness) | `+` | Have a lot of fun | `EXACT_MATCH_TEXT_FACET_KEY` |
| 58 | `neo_o6_2` | O | `O6` (Liberalism) | `+` | Believe that there is no absolute right or wrong | `EXACT_MATCH_TEXT_FACET_KEY` |
| 59 | `neo_a6_2` | A | `A6` (Sympathy) | `+` | Feel sympathy for those who are worse off than myself | `EXACT_MATCH_TEXT_FACET_KEY` |
| 60 | `neo_c6_2` | C | `C6` (Cautiousness) | `-` | Make rash decisions | `EXACT_MATCH_TEXT_FACET_KEY` |
| 61 | `neo_n1_3` | N | `N1` (Anxiety) | `+` | Am afraid of many things | `EXACT_MATCH_TEXT_FACET_KEY` |
| 62 | `neo_e1_3` | E | `E1` (Friendliness) | `-` | Avoid contacts with others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 63 | `neo_o1_3` | O | `O1` (Imagination) | `+` | Love to daydream | `EXACT_MATCH_TEXT_FACET_KEY` |
| 64 | `neo_a1_3` | A | `A1` (Trust) | `+` | Trust what people say | `EXACT_MATCH_TEXT_FACET_KEY` |
| 65 | `neo_c1_3` | C | `C1` (Self-Efficacy) | `+` | Handle tasks smoothly | `EXACT_MATCH_TEXT_FACET_KEY` |
| 66 | `neo_n2_3` | N | `N2` (Anger) | `+` | Lose my temper | `EXACT_MATCH_TEXT_FACET_KEY` |
| 67 | `neo_e2_3` | E | `E2` (Gregariousness) | `-` | Prefer to be alone | `EXACT_MATCH_TEXT_FACET_KEY` |
| 68 | `neo_o2_3` | O | `O2` (Artistic Interests) | `-` | Do not like poetry | `EXACT_MATCH_TEXT_FACET_KEY` |
| 69 | `neo_a2_3` | A | `A2` (Morality) | `-` | Take advantage of others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 70 | `neo_c2_3` | C | `C2` (Orderliness) | `-` | Leave a mess in my room | `EXACT_MATCH_TEXT_FACET_KEY` |
| 71 | `neo_n3_3` | N | `N3` (Depression) | `+` | Am often down in the dumps | `EXACT_MATCH_TEXT_FACET_KEY` |
| 72 | `neo_e3_3` | E | `E3` (Assertiveness) | `+` | Take control of things | `EXACT_MATCH_TEXT_FACET_KEY` |
| 73 | `neo_o3_3` | O | `O3` (Emotionality) | `-` | Rarely notice my emotional reactions | `EXACT_MATCH_TEXT_FACET_KEY` |
| 74 | `neo_a3_3` | A | `A3` (Altruism) | `-` | Am indifferent to the feelings of others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 75 | `neo_c3_3` | C | `C3` (Dutifulness) | `-` | Break rules | `EXACT_MATCH_TEXT_FACET_KEY` |
| 76 | `neo_n4_3` | N | `N4` (Self-Consciousness) | `+` | Only feel comfortable with friends | `EXACT_MATCH_TEXT_FACET_KEY` |
| 77 | `neo_e4_3` | E | `E4` (Activity Level) | `+` | Do a lot in my spare time | `EXACT_MATCH_TEXT_FACET_KEY` |
| 78 | `neo_o4_3` | O | `O4` (Adventurousness) | `-` | Dislike changes | `EXACT_MATCH_TEXT_FACET_KEY` |
| 79 | `neo_a4_3` | A | `A4` (Cooperation) | `-` | Insult people | `EXACT_MATCH_TEXT_FACET_KEY` |
| 80 | `neo_c4_3` | C | `C4` (Achievement-Striving) | `-` | Do just enough work to get by | `EXACT_MATCH_TEXT_FACET_KEY` |
| 81 | `neo_n5_3` | N | `N5` (Immoderation) | `-` | Easily resist temptations | `EXACT_MATCH_TEXT_FACET_KEY` |
| 82 | `neo_e5_3` | E | `E5` (Excitement-Seeking) | `+` | Enjoy being reckless | `EXACT_MATCH_TEXT_FACET_KEY` |
| 83 | `neo_o5_3` | O | `O5` (Intellect) | `-` | Have difficulty understanding abstract ideas | `EXACT_MATCH_TEXT_FACET_KEY` |
| 84 | `neo_a5_3` | A | `A5` (Modesty) | `-` | Have a high opinion of myself | `EXACT_MATCH_TEXT_FACET_KEY` |
| 85 | `neo_c5_3` | C | `C5` (Self-Discipline) | `-` | Waste my time | `EXACT_MATCH_TEXT_FACET_KEY` |
| 86 | `neo_n6_3` | N | `N6` (Vulnerability) | `+` | Feel that I'm unable to deal with things | `EXACT_MATCH_TEXT_FACET_KEY` |
| 87 | `neo_e6_3` | E | `E6` (Cheerfulness) | `+` | Love life | `EXACT_MATCH_TEXT_FACET_KEY` |
| 88 | `neo_o6_3` | O | `O6` (Liberalism) | `-` | Tend to vote for conservative political candidates | `EXACT_MATCH_TEXT_FACET_KEY` |
| 89 | `neo_a6_3` | A | `A6` (Sympathy) | `-` | Am not interested in other people's problems | `EXACT_MATCH_TEXT_FACET_KEY` |
| 90 | `neo_c6_3` | C | `C6` (Cautiousness) | `-` | Rush into things | `EXACT_MATCH_TEXT_FACET_KEY` |
| 91 | `neo_n1_4` | N | `N1` (Anxiety) | `+` | Get stressed out easily | `EXACT_MATCH_TEXT_FACET_KEY` |
| 92 | `neo_e1_4` | E | `E1` (Friendliness) | `-` | Keep others at a distance | `EXACT_MATCH_TEXT_FACET_KEY` |
| 93 | `neo_o1_4` | O | `O1` (Imagination) | `+` | Like to get lost in thought | `EXACT_MATCH_TEXT_FACET_KEY` |
| 94 | `neo_a1_4` | A | `A1` (Trust) | `-` | Distrust people | `EXACT_MATCH_TEXT_FACET_KEY` |
| 95 | `neo_c1_4` | C | `C1` (Self-Efficacy) | `+` | Know how to get things done | `EXACT_MATCH_TEXT_FACET_KEY` |
| 96 | `neo_n2_4` | N | `N2` (Anger) | `-` | Am not easily annoyed | `EXACT_MATCH_TEXT_FACET_KEY` |
| 97 | `neo_e2_4` | E | `E2` (Gregariousness) | `-` | Avoid crowds | `EXACT_MATCH_TEXT_FACET_KEY` |
| 98 | `neo_o2_4` | O | `O2` (Artistic Interests) | `-` | Do not enjoy going to art museums | `EXACT_MATCH_TEXT_FACET_KEY` |
| 99 | `neo_a2_4` | A | `A2` (Morality) | `-` | Obstruct others' plans | `EXACT_MATCH_TEXT_FACET_KEY` |
| 100 | `neo_c2_4` | C | `C2` (Orderliness) | `-` | Leave my belongings around | `EXACT_MATCH_TEXT_FACET_KEY` |
| 101 | `neo_n3_4` | N | `N3` (Depression) | `-` | Feel comfortable with myself | `EXACT_MATCH_TEXT_FACET_KEY` |
| 102 | `neo_e3_4` | E | `E3` (Assertiveness) | `-` | Wait for others to lead the way | `EXACT_MATCH_TEXT_FACET_KEY` |
| 103 | `neo_o3_4` | O | `O3` (Emotionality) | `-` | Don't understand people who get emotional | `EXACT_MATCH_TEXT_FACET_KEY` |
| 104 | `neo_a3_4` | A | `A3` (Altruism) | `-` | Take no time for others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 105 | `neo_c3_4` | C | `C3` (Dutifulness) | `-` | Break my promises | `EXACT_MATCH_TEXT_FACET_KEY` |
| 106 | `neo_n4_4` | N | `N4` (Self-Consciousness) | `-` | Am not bothered by difficult social situations | `EXACT_MATCH_TEXT_FACET_KEY` |
| 107 | `neo_e4_4` | E | `E4` (Activity Level) | `-` | Like to take it easy | `EXACT_MATCH_TEXT_FACET_KEY` |
| 108 | `neo_o4_4` | O | `O4` (Adventurousness) | `-` | Am attached to conventional ways | `EXACT_MATCH_TEXT_FACET_KEY` |
| 109 | `neo_a4_4` | A | `A4` (Cooperation) | `-` | Get back at others | `EXACT_MATCH_TEXT_FACET_KEY` |
| 110 | `neo_c4_4` | C | `C4` (Achievement-Striving) | `-` | Put little time and effort into my work | `EXACT_MATCH_TEXT_FACET_KEY` |
| 111 | `neo_n5_4` | N | `N5` (Immoderation) | `-` | Am able to control my cravings | `EXACT_MATCH_TEXT_FACET_KEY` |
| 112 | `neo_e5_4` | E | `E5` (Excitement-Seeking) | `+` | Act wild and crazy | `EXACT_MATCH_TEXT_FACET_KEY` |
| 113 | `neo_o5_4` | O | `O5` (Intellect) | `-` | Am not interested in theoretical discussions | `EXACT_MATCH_TEXT_FACET_KEY` |
| 114 | `neo_a5_4` | A | `A5` (Modesty) | `-` | Boast about my virtues | `EXACT_MATCH_TEXT_FACET_KEY` |
| 115 | `neo_c5_4` | C | `C5` (Self-Discipline) | `-` | Have difficulty starting tasks | `EXACT_MATCH_TEXT_FACET_KEY` |
| 116 | `neo_n6_4` | N | `N6` (Vulnerability) | `-` | Remain calm under pressure | `EXACT_MATCH_TEXT_FACET_KEY` |
| 117 | `neo_e6_4` | E | `E6` (Cheerfulness) | `+` | Look at the bright side of life | `EXACT_MATCH_TEXT_FACET_KEY` |
| 118 | `neo_o6_4` | O | `O6` (Liberalism) | `-` | Believe that we should be tough on crime | `EXACT_MATCH_TEXT_FACET_KEY` |
| 119 | `neo_a6_4` | A | `A6` (Sympathy) | `-` | Try not to think about the needy | `EXACT_MATCH_TEXT_FACET_KEY` |
| 120 | `neo_c6_4` | C | `C6` (Cautiousness) | `-` | Act without thinking | `EXACT_MATCH_TEXT_FACET_KEY` |
