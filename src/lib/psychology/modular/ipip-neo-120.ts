/**
 * AUTHORITATIVE EXPERIMENTAL IPIP-NEO-120 (Johnson, 2014)
 *
 * Source & Licensing Verification:
 * - Instrument: IPIP-NEO-120 (5 domains × 6 facets × 4 items = 120 items; 65+, 55-)
 * - Author: John A. Johnson (2014), Journal of Research in Personality, 51, 78–89.
 * - Primary Public Repository: OSF osf.io/tbmh5 & Oregon Research Institute ipip.ori.org.
 * - Verbatim JSON Verified From: github.com/Alheimsins/b5-johnson-120-ipip-neo-pi-r (MIT wrapper around public-domain items).
 * - Commercial Status: Public domain — free for commercial use with attribution.
 * - Normative Percentiles: NOT INCLUDED (linear 0–100 scale values only; never fabricated population norms).
 * - Production Isolation: Strictly isolated behind isModularExperimentalEnabled(). Production scoring.ts is untouched.
 */

export interface IpipNeo120Item {
  id: string;
  itemNumber: number;
  sourceId: string;
  domain: "NEUROTICISM" | "EXTRAVERSION" | "OPENNESS" | "AGREEABLENESS" | "CONSCIENTIOUSNESS";
  domainCode: "N" | "E" | "O" | "A" | "C";
  facetCode: string;
  facetLabel: string;
  keyed: "+" | "-";
  prompt: string;
}

export const IPIP_NEO_120_METADATA = {
  instrumentId: "ipip-neo-120-v1",
  version: "1.1.0",
  scoringKeyVersion: "johnson-2014-ipip-neo-120-v1",
  citation:
    "Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120. Journal of Research in Personality, 51, 78-89.",
  licenseStatus: "public_domain",
  itemCount: 120,
  domainCount: 5,
  facetCount: 30,
  plusKeyedCount: 65,
  minusKeyedCount: 55,
  scaleMin: 1,
  scaleMax: 5,
  normativePercentilesAvailable: false,
  scaleDisclaimer:
    "Scores are linear 0–100 transformations of raw 1–5 item means and MUST NOT be presented as population normative percentiles.",
  itemReuseFromIpip50Allowed: false,
} as const;

export const IPIP_NEO_120_ITEMS: IpipNeo120Item[] = [
  {
    "id": "neo_n1_1",
    "itemNumber": 1,
    "sourceId": "43c98ce8-a07a-4dc2-80f6-c1b2a2485f06",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N1",
    "facetLabel": "Anxiety",
    "keyed": "+",
    "prompt": "Worry about things"
  },
  {
    "id": "neo_e1_1",
    "itemNumber": 2,
    "sourceId": "d50a597f-632b-4f7b-89e6-6d85b50fd1c9",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E1",
    "facetLabel": "Friendliness",
    "keyed": "+",
    "prompt": "Make friends easily"
  },
  {
    "id": "neo_o1_1",
    "itemNumber": 3,
    "sourceId": "888dd864-7449-4e96-8d5c-7a439603ea91",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O1",
    "facetLabel": "Imagination",
    "keyed": "+",
    "prompt": "Have a vivid imagination"
  },
  {
    "id": "neo_a1_1",
    "itemNumber": 4,
    "sourceId": "ce2fbbf8-7a97-4199-bda5-117e4ecdf3b6",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A1",
    "facetLabel": "Trust",
    "keyed": "+",
    "prompt": "Trust others"
  },
  {
    "id": "neo_c1_1",
    "itemNumber": 5,
    "sourceId": "c7f53c3c-2e77-432f-bb71-7470b67d3aa9",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C1",
    "facetLabel": "Self-Efficacy",
    "keyed": "+",
    "prompt": "Complete tasks successfully"
  },
  {
    "id": "neo_n2_1",
    "itemNumber": 6,
    "sourceId": "48ad12ce-470e-4339-90ac-ea8c43a0103e",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N2",
    "facetLabel": "Anger",
    "keyed": "+",
    "prompt": "Get angry easily"
  },
  {
    "id": "neo_e2_1",
    "itemNumber": 7,
    "sourceId": "458f3957-2359-4077-ade1-34525d633063",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E2",
    "facetLabel": "Gregariousness",
    "keyed": "+",
    "prompt": "Love large parties"
  },
  {
    "id": "neo_o2_1",
    "itemNumber": 8,
    "sourceId": "58d571e5-d725-4cf8-a438-32c16ee28eb6",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O2",
    "facetLabel": "Artistic Interests",
    "keyed": "+",
    "prompt": "Believe in the importance of art"
  },
  {
    "id": "neo_a2_1",
    "itemNumber": 9,
    "sourceId": "0cf79e27-e702-45c2-9471-04ac96b58e0e",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A2",
    "facetLabel": "Morality",
    "keyed": "-",
    "prompt": "Use others for my own ends"
  },
  {
    "id": "neo_c2_1",
    "itemNumber": 10,
    "sourceId": "cda1ca17-b599-4561-a6cd-ff9d36062d27",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C2",
    "facetLabel": "Orderliness",
    "keyed": "+",
    "prompt": "Like to tidy up"
  },
  {
    "id": "neo_n3_1",
    "itemNumber": 11,
    "sourceId": "5e8550d7-b8ef-4905-950a-f81d735d39e2",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N3",
    "facetLabel": "Depression",
    "keyed": "+",
    "prompt": "Often feel blue"
  },
  {
    "id": "neo_e3_1",
    "itemNumber": 12,
    "sourceId": "8af754f2-68e9-48f3-8c5d-2e6633d4472c",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E3",
    "facetLabel": "Assertiveness",
    "keyed": "+",
    "prompt": "Take charge"
  },
  {
    "id": "neo_o3_1",
    "itemNumber": 13,
    "sourceId": "0727def6-3d18-4221-bf38-86b58f9f3eed",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O3",
    "facetLabel": "Emotionality",
    "keyed": "+",
    "prompt": "Experience my emotions intensely"
  },
  {
    "id": "neo_a3_1",
    "itemNumber": 14,
    "sourceId": "ccf3a5c8-fb50-4bd4-8e7a-22af3d657279",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A3",
    "facetLabel": "Altruism",
    "keyed": "+",
    "prompt": "Love to help others"
  },
  {
    "id": "neo_c3_1",
    "itemNumber": 15,
    "sourceId": "73d84e5d-cbf5-47f0-b8cb-4d2159a52e32",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C3",
    "facetLabel": "Dutifulness",
    "keyed": "+",
    "prompt": "Keep my promises"
  },
  {
    "id": "neo_n4_1",
    "itemNumber": 16,
    "sourceId": "b2d9ef74-73f5-4ea8-b00c-7aaca15937df",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N4",
    "facetLabel": "Self-Consciousness",
    "keyed": "+",
    "prompt": "Find it difficult to approach others"
  },
  {
    "id": "neo_e4_1",
    "itemNumber": 17,
    "sourceId": "48a761ef-438e-409b-ae59-ea2ce8f84414",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E4",
    "facetLabel": "Activity Level",
    "keyed": "+",
    "prompt": "Am always busy"
  },
  {
    "id": "neo_o4_1",
    "itemNumber": 18,
    "sourceId": "cae55842-8957-4e3b-83b3-ceff98fb9dcf",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O4",
    "facetLabel": "Adventurousness",
    "keyed": "+",
    "prompt": "Prefer variety to routine"
  },
  {
    "id": "neo_a4_1",
    "itemNumber": 19,
    "sourceId": "e2028ad3-b128-4f76-be57-398bfe2aff22",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A4",
    "facetLabel": "Cooperation",
    "keyed": "-",
    "prompt": "Love a good fight"
  },
  {
    "id": "neo_c4_1",
    "itemNumber": 20,
    "sourceId": "b7fc949b-02b6-4cb9-a3e2-dbb3d824b55f",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C4",
    "facetLabel": "Achievement-Striving",
    "keyed": "+",
    "prompt": "Work hard"
  },
  {
    "id": "neo_n5_1",
    "itemNumber": 21,
    "sourceId": "481efd08-c810-43b1-a952-f8ac9052f96b",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N5",
    "facetLabel": "Immoderation",
    "keyed": "+",
    "prompt": "Go on binges"
  },
  {
    "id": "neo_e5_1",
    "itemNumber": 22,
    "sourceId": "987efee2-899f-4a65-b9b5-1589ef0460d7",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E5",
    "facetLabel": "Excitement-Seeking",
    "keyed": "+",
    "prompt": "Love excitement"
  },
  {
    "id": "neo_o5_1",
    "itemNumber": 23,
    "sourceId": "e1e804c7-4a1d-498f-8610-f95147af9d1d",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O5",
    "facetLabel": "Intellect",
    "keyed": "+",
    "prompt": "Love to read challenging material"
  },
  {
    "id": "neo_a5_1",
    "itemNumber": 24,
    "sourceId": "71029381-3908-4c68-91e1-e41fb45542a2",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A5",
    "facetLabel": "Modesty",
    "keyed": "-",
    "prompt": "Believe that I am better than others"
  },
  {
    "id": "neo_c5_1",
    "itemNumber": 25,
    "sourceId": "f6076eea-56ae-4b46-97f1-5f94a7676c96",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C5",
    "facetLabel": "Self-Discipline",
    "keyed": "+",
    "prompt": "Am always prepared"
  },
  {
    "id": "neo_n6_1",
    "itemNumber": 26,
    "sourceId": "2f519935-92e8-48ad-9746-4a0f8b38466a",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N6",
    "facetLabel": "Vulnerability",
    "keyed": "+",
    "prompt": "Panic easily"
  },
  {
    "id": "neo_e6_1",
    "itemNumber": 27,
    "sourceId": "899c3f66-51d0-46ea-963a-6fc36d3b3cb9",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E6",
    "facetLabel": "Cheerfulness",
    "keyed": "+",
    "prompt": "Radiate joy"
  },
  {
    "id": "neo_o6_1",
    "itemNumber": 28,
    "sourceId": "79186f48-e7fa-4df4-b74b-b0627ee244e1",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O6",
    "facetLabel": "Liberalism",
    "keyed": "+",
    "prompt": "Tend to vote for liberal political candidates"
  },
  {
    "id": "neo_a6_1",
    "itemNumber": 29,
    "sourceId": "fd50e1ca-d9e0-4037-a7a1-a191d4db2d96",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A6",
    "facetLabel": "Sympathy",
    "keyed": "+",
    "prompt": "Sympathize with the homeless"
  },
  {
    "id": "neo_c6_1",
    "itemNumber": 30,
    "sourceId": "bd9eec0a-b68b-472c-8803-7db29c308cdb",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C6",
    "facetLabel": "Cautiousness",
    "keyed": "-",
    "prompt": "Jump into things without thinking"
  },
  {
    "id": "neo_n1_2",
    "itemNumber": 31,
    "sourceId": "7f92ab2c-265c-4b84-8c74-09f9bb9d41a7",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N1",
    "facetLabel": "Anxiety",
    "keyed": "+",
    "prompt": "Fear for the worst"
  },
  {
    "id": "neo_e1_2",
    "itemNumber": 32,
    "sourceId": "af55f014-788c-4b6e-92c4-b2b59dc8a28d",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E1",
    "facetLabel": "Friendliness",
    "keyed": "+",
    "prompt": "Feel comfortable around people"
  },
  {
    "id": "neo_o1_2",
    "itemNumber": 33,
    "sourceId": "08ff6dca-02a5-4aeb-aaa4-2ecf2526f143",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O1",
    "facetLabel": "Imagination",
    "keyed": "+",
    "prompt": "Enjoy wild flights of fantasy"
  },
  {
    "id": "neo_a1_2",
    "itemNumber": 34,
    "sourceId": "6f66cdc0-9044-457b-b40d-501ecae15ee7",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A1",
    "facetLabel": "Trust",
    "keyed": "+",
    "prompt": "Believe that others have good intentions"
  },
  {
    "id": "neo_c1_2",
    "itemNumber": 35,
    "sourceId": "f110fc66-2e9e-413c-920b-19f05e63d7ac",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C1",
    "facetLabel": "Self-Efficacy",
    "keyed": "+",
    "prompt": "Excel in what I do"
  },
  {
    "id": "neo_n2_2",
    "itemNumber": 36,
    "sourceId": "7dab2a37-8635-4fc7-86b7-0abf13c183c9",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N2",
    "facetLabel": "Anger",
    "keyed": "+",
    "prompt": "Get irritated easily"
  },
  {
    "id": "neo_e2_2",
    "itemNumber": 37,
    "sourceId": "28ab59a0-e7cd-4fce-94e3-bba2ecc023b6",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E2",
    "facetLabel": "Gregariousness",
    "keyed": "+",
    "prompt": "Talk to a lot of different people at parties"
  },
  {
    "id": "neo_o2_2",
    "itemNumber": 38,
    "sourceId": "b5919f2f-cded-4745-a9ce-c02703cee807",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O2",
    "facetLabel": "Artistic Interests",
    "keyed": "+",
    "prompt": "See beauty in things that others might not notice"
  },
  {
    "id": "neo_a2_2",
    "itemNumber": 39,
    "sourceId": "5a5fa975-d024-4ac8-8845-2823f957c21b",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A2",
    "facetLabel": "Morality",
    "keyed": "-",
    "prompt": "Cheat to get ahead"
  },
  {
    "id": "neo_c2_2",
    "itemNumber": 40,
    "sourceId": "adf33f9f-45bd-43e3-af25-4c491176d97f",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C2",
    "facetLabel": "Orderliness",
    "keyed": "-",
    "prompt": "Often forget to put things back in their proper place"
  },
  {
    "id": "neo_n3_2",
    "itemNumber": 41,
    "sourceId": "f0a14e16-d726-47e9-a2c1-647fd3d7d52e",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N3",
    "facetLabel": "Depression",
    "keyed": "+",
    "prompt": "Dislike myself"
  },
  {
    "id": "neo_e3_2",
    "itemNumber": 42,
    "sourceId": "0b38e3d3-c15c-454c-b034-f4eb7ae1580a",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E3",
    "facetLabel": "Assertiveness",
    "keyed": "+",
    "prompt": "Try to lead others"
  },
  {
    "id": "neo_o3_2",
    "itemNumber": 43,
    "sourceId": "5631b856-ff34-4f76-a0cd-edc7104c3bfa",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O3",
    "facetLabel": "Emotionality",
    "keyed": "+",
    "prompt": "Feel others' emotions"
  },
  {
    "id": "neo_a3_2",
    "itemNumber": 44,
    "sourceId": "ada867af-4db1-4e3d-a604-2b695c1806e5",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A3",
    "facetLabel": "Altruism",
    "keyed": "+",
    "prompt": "Am concerned about others"
  },
  {
    "id": "neo_c3_2",
    "itemNumber": 45,
    "sourceId": "c55e3958-00c4-4fc3-9118-47d8f31bfde1",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C3",
    "facetLabel": "Dutifulness",
    "keyed": "+",
    "prompt": "Tell the truth"
  },
  {
    "id": "neo_n4_2",
    "itemNumber": 46,
    "sourceId": "acd8fadc-5399-4a67-b5ff-9d1ada049c01",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N4",
    "facetLabel": "Self-Consciousness",
    "keyed": "+",
    "prompt": "Am afraid to draw attention to myself"
  },
  {
    "id": "neo_e4_2",
    "itemNumber": 47,
    "sourceId": "d07b6c67-0d02-4948-a997-bb84ac234cd8",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E4",
    "facetLabel": "Activity Level",
    "keyed": "+",
    "prompt": "Am always on the go"
  },
  {
    "id": "neo_o4_2",
    "itemNumber": 48,
    "sourceId": "33b81fd0-7e32-4cd8-a13a-d5f5f754f998",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O4",
    "facetLabel": "Adventurousness",
    "keyed": "-",
    "prompt": "Prefer to stick with things that I know"
  },
  {
    "id": "neo_a4_2",
    "itemNumber": 49,
    "sourceId": "d9a9a180-29c9-4ec5-8621-2256d411def7",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A4",
    "facetLabel": "Cooperation",
    "keyed": "-",
    "prompt": "Yell at people"
  },
  {
    "id": "neo_c4_2",
    "itemNumber": 50,
    "sourceId": "f12c3d9d-1d12-4aa6-ad2e-009cd0651cbb",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C4",
    "facetLabel": "Achievement-Striving",
    "keyed": "+",
    "prompt": "Do more than what's expected of me"
  },
  {
    "id": "neo_n5_2",
    "itemNumber": 51,
    "sourceId": "9891b7ba-a494-4307-aafe-301d8db506c6",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N5",
    "facetLabel": "Immoderation",
    "keyed": "-",
    "prompt": "Rarely overindulge"
  },
  {
    "id": "neo_e5_2",
    "itemNumber": 52,
    "sourceId": "f1675af6-88bf-4376-a946-0281e762b39c",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E5",
    "facetLabel": "Excitement-Seeking",
    "keyed": "+",
    "prompt": "Seek adventure"
  },
  {
    "id": "neo_o5_2",
    "itemNumber": 53,
    "sourceId": "95a3f20c-f933-4d19-a2c1-a7dbdf63c562",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O5",
    "facetLabel": "Intellect",
    "keyed": "-",
    "prompt": "Avoid philosophical discussions"
  },
  {
    "id": "neo_a5_2",
    "itemNumber": 54,
    "sourceId": "7df44711-4cd4-4b05-8830-73fcc3ebdab5",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A5",
    "facetLabel": "Modesty",
    "keyed": "-",
    "prompt": "Think highly of myself"
  },
  {
    "id": "neo_c5_2",
    "itemNumber": 55,
    "sourceId": "9d3cb5c7-955c-43a4-b6c7-b07ed01dcbd9",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C5",
    "facetLabel": "Self-Discipline",
    "keyed": "+",
    "prompt": "Carry out my plans"
  },
  {
    "id": "neo_n6_2",
    "itemNumber": 56,
    "sourceId": "13c58810-3864-42ba-aa87-d4166f858756",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N6",
    "facetLabel": "Vulnerability",
    "keyed": "+",
    "prompt": "Become overwhelmed by events"
  },
  {
    "id": "neo_e6_2",
    "itemNumber": 57,
    "sourceId": "961376e0-16a1-4c14-b059-789e63d11b63",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E6",
    "facetLabel": "Cheerfulness",
    "keyed": "+",
    "prompt": "Have a lot of fun"
  },
  {
    "id": "neo_o6_2",
    "itemNumber": 58,
    "sourceId": "f08e1b27-3673-4898-9cae-896482d0d9f9",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O6",
    "facetLabel": "Liberalism",
    "keyed": "+",
    "prompt": "Believe that there is no absolute right and wrong"
  },
  {
    "id": "neo_a6_2",
    "itemNumber": 59,
    "sourceId": "c2038c12-7a37-47a8-9983-831bd6692aab",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A6",
    "facetLabel": "Sympathy",
    "keyed": "+",
    "prompt": "Feel sympathy for those who are worse off than myself"
  },
  {
    "id": "neo_c6_2",
    "itemNumber": 60,
    "sourceId": "956f3e17-ff17-4af5-a52f-9222b8968106",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C6",
    "facetLabel": "Cautiousness",
    "keyed": "-",
    "prompt": "Make rash decisions"
  },
  {
    "id": "neo_n1_3",
    "itemNumber": 61,
    "sourceId": "4d81238b-5407-47d4-88e5-dc0e38aa14f5",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N1",
    "facetLabel": "Anxiety",
    "keyed": "+",
    "prompt": "Am afraid of many things"
  },
  {
    "id": "neo_e1_3",
    "itemNumber": 62,
    "sourceId": "9f9166f0-fa94-4c14-a91d-3eecd8395794",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E1",
    "facetLabel": "Friendliness",
    "keyed": "-",
    "prompt": "Avoid contacts with others"
  },
  {
    "id": "neo_o1_3",
    "itemNumber": 63,
    "sourceId": "23a1034f-fab7-4887-a66e-5ef4eaafb25e",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O1",
    "facetLabel": "Imagination",
    "keyed": "+",
    "prompt": "Love to daydream"
  },
  {
    "id": "neo_a1_3",
    "itemNumber": 64,
    "sourceId": "c63e6121-c3ed-40cc-abc2-c1e6ea1e0858",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A1",
    "facetLabel": "Trust",
    "keyed": "+",
    "prompt": "Trust what people say"
  },
  {
    "id": "neo_c1_3",
    "itemNumber": 65,
    "sourceId": "02ee1930-36a7-4caa-b10c-c93efb682a44",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C1",
    "facetLabel": "Self-Efficacy",
    "keyed": "+",
    "prompt": "Handle tasks smoothly"
  },
  {
    "id": "neo_n2_3",
    "itemNumber": 66,
    "sourceId": "da8e6ed1-2296-4c58-8fdb-66f2f591989b",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N2",
    "facetLabel": "Anger",
    "keyed": "+",
    "prompt": "Lose my temper"
  },
  {
    "id": "neo_e2_3",
    "itemNumber": 67,
    "sourceId": "03c10b30-b88f-4c63-8acc-71251ca24615",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E2",
    "facetLabel": "Gregariousness",
    "keyed": "-",
    "prompt": "Prefer to be alone"
  },
  {
    "id": "neo_o2_3",
    "itemNumber": 68,
    "sourceId": "751a04bc-5adf-485a-8ea4-4308406ae85b",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O2",
    "facetLabel": "Artistic Interests",
    "keyed": "-",
    "prompt": "Do not like poetry"
  },
  {
    "id": "neo_a2_3",
    "itemNumber": 69,
    "sourceId": "982e83c2-d34e-48da-9c71-78494ab05c85",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A2",
    "facetLabel": "Morality",
    "keyed": "-",
    "prompt": "Take advantage of others"
  },
  {
    "id": "neo_c2_3",
    "itemNumber": 70,
    "sourceId": "f4891687-0ff0-47af-a4f6-d1202c8f6676",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C2",
    "facetLabel": "Orderliness",
    "keyed": "-",
    "prompt": "Leave a mess in my room"
  },
  {
    "id": "neo_n3_3",
    "itemNumber": 71,
    "sourceId": "743d8973-1de1-4485-91b4-8a5cf63e7d44",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N3",
    "facetLabel": "Depression",
    "keyed": "+",
    "prompt": "Am often down in the dumps"
  },
  {
    "id": "neo_e3_3",
    "itemNumber": 72,
    "sourceId": "2452f034-8273-4f71-9122-a40f5ead31ba",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E3",
    "facetLabel": "Assertiveness",
    "keyed": "+",
    "prompt": "Take control of things"
  },
  {
    "id": "neo_o3_3",
    "itemNumber": 73,
    "sourceId": "2a300001-6e05-4c79-b8b5-2ccae4c3d463",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O3",
    "facetLabel": "Emotionality",
    "keyed": "-",
    "prompt": "Rarely notice my emotional reactions"
  },
  {
    "id": "neo_a3_3",
    "itemNumber": 74,
    "sourceId": "cd54bd76-ca9c-4030-b325-bb8d896bcb3f",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A3",
    "facetLabel": "Altruism",
    "keyed": "-",
    "prompt": "Am indifferent to the feelings of others"
  },
  {
    "id": "neo_c3_3",
    "itemNumber": 75,
    "sourceId": "4e6e3a34-176f-4e6e-8730-1341611f972b",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C3",
    "facetLabel": "Dutifulness",
    "keyed": "-",
    "prompt": "Break rules"
  },
  {
    "id": "neo_n4_3",
    "itemNumber": 76,
    "sourceId": "20062533-a33d-4c1e-9cd9-bff868015b3f",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N4",
    "facetLabel": "Self-Consciousness",
    "keyed": "+",
    "prompt": "Only feel comfortable with friends"
  },
  {
    "id": "neo_e4_3",
    "itemNumber": 77,
    "sourceId": "b2a077d5-1fe0-4b06-ab63-35455e001e54",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E4",
    "facetLabel": "Activity Level",
    "keyed": "+",
    "prompt": "Do a lot in my spare time"
  },
  {
    "id": "neo_o4_3",
    "itemNumber": 78,
    "sourceId": "0d2e65ab-95d9-482f-beb4-3239a3a4944a",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O4",
    "facetLabel": "Adventurousness",
    "keyed": "-",
    "prompt": "Dislike changes"
  },
  {
    "id": "neo_a4_3",
    "itemNumber": 79,
    "sourceId": "0de0f900-cede-4538-9c00-5da4f830b028",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A4",
    "facetLabel": "Cooperation",
    "keyed": "-",
    "prompt": "Insult people"
  },
  {
    "id": "neo_c4_3",
    "itemNumber": 80,
    "sourceId": "a9c97d6b-6721-4150-8d84-64ef3082f164",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C4",
    "facetLabel": "Achievement-Striving",
    "keyed": "-",
    "prompt": "Do just enough work to get by"
  },
  {
    "id": "neo_n5_3",
    "itemNumber": 81,
    "sourceId": "9f2e7f90-0ca5-4ed0-9fe5-e060238a9b5e",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N5",
    "facetLabel": "Immoderation",
    "keyed": "-",
    "prompt": "Easily resist temptations"
  },
  {
    "id": "neo_e5_3",
    "itemNumber": 82,
    "sourceId": "7dd6cf2d-5c14-48c2-8ae5-633a7a596c71",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E5",
    "facetLabel": "Excitement-Seeking",
    "keyed": "+",
    "prompt": "Enjoy being reckless"
  },
  {
    "id": "neo_o5_3",
    "itemNumber": 83,
    "sourceId": "fecc35f7-681e-4889-a404-4a973a3dfef0",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O5",
    "facetLabel": "Intellect",
    "keyed": "-",
    "prompt": "Have difficulty understanding abstract ideas"
  },
  {
    "id": "neo_a5_3",
    "itemNumber": 84,
    "sourceId": "1d686958-6fe7-432f-85e6-186b99e4e232",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A5",
    "facetLabel": "Modesty",
    "keyed": "-",
    "prompt": "Have a high opinion of myself"
  },
  {
    "id": "neo_c5_3",
    "itemNumber": 85,
    "sourceId": "c7db0ed8-df7d-49bf-942f-59e46ef743c4",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C5",
    "facetLabel": "Self-Discipline",
    "keyed": "-",
    "prompt": "Waste my time"
  },
  {
    "id": "neo_n6_3",
    "itemNumber": 86,
    "sourceId": "b7e0e393-9b21-4e0d-adf3-8f28fb5b9d87",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N6",
    "facetLabel": "Vulnerability",
    "keyed": "+",
    "prompt": "Feel that I'm unable to deal with things"
  },
  {
    "id": "neo_e6_3",
    "itemNumber": 87,
    "sourceId": "79d956e8-1118-402a-a0e2-9380af18243e",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E6",
    "facetLabel": "Cheerfulness",
    "keyed": "+",
    "prompt": "Love life"
  },
  {
    "id": "neo_o6_3",
    "itemNumber": 88,
    "sourceId": "96ba77b2-1a44-4dfd-95f9-ae4d1f714460",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O6",
    "facetLabel": "Liberalism",
    "keyed": "-",
    "prompt": "Tend to vote for conservative political candidates"
  },
  {
    "id": "neo_a6_3",
    "itemNumber": 89,
    "sourceId": "77f54ab4-0fba-4efb-8700-066c7490eb87",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A6",
    "facetLabel": "Sympathy",
    "keyed": "-",
    "prompt": "Am not interested in other people's problems"
  },
  {
    "id": "neo_c6_3",
    "itemNumber": 90,
    "sourceId": "a354cf7c-8d11-46ac-acc5-da90d2048637",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C6",
    "facetLabel": "Cautiousness",
    "keyed": "-",
    "prompt": "Rush into things"
  },
  {
    "id": "neo_n1_4",
    "itemNumber": 91,
    "sourceId": "43b03992-3f32-4ed1-a6f8-5d6d3e7ed246",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N1",
    "facetLabel": "Anxiety",
    "keyed": "+",
    "prompt": "Get stressed out easily"
  },
  {
    "id": "neo_e1_4",
    "itemNumber": 92,
    "sourceId": "41702602-08e4-4e2b-9a19-291d9efc581a",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E1",
    "facetLabel": "Friendliness",
    "keyed": "-",
    "prompt": "Keep others at a distance"
  },
  {
    "id": "neo_o1_4",
    "itemNumber": 93,
    "sourceId": "935a7413-abac-4f54-9169-d1fbd39da752",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O1",
    "facetLabel": "Imagination",
    "keyed": "+",
    "prompt": "Like to get lost in thought"
  },
  {
    "id": "neo_a1_4",
    "itemNumber": 94,
    "sourceId": "432dbde8-8756-4ff0-80d5-f47018235139",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A1",
    "facetLabel": "Trust",
    "keyed": "-",
    "prompt": "Distrust people"
  },
  {
    "id": "neo_c1_4",
    "itemNumber": 95,
    "sourceId": "5727c93f-317b-4af1-a686-77fc9fbc5033",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C1",
    "facetLabel": "Self-Efficacy",
    "keyed": "+",
    "prompt": "Know how to get things done"
  },
  {
    "id": "neo_n2_4",
    "itemNumber": 96,
    "sourceId": "d32bd062-4eb2-401b-99b2-e7afea39ca9b",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N2",
    "facetLabel": "Anger",
    "keyed": "-",
    "prompt": "Am not easily annoyed"
  },
  {
    "id": "neo_e2_4",
    "itemNumber": 97,
    "sourceId": "9a47184f-6046-4e68-a61b-3d9b357b86ea",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E2",
    "facetLabel": "Gregariousness",
    "keyed": "-",
    "prompt": "Avoid crowds"
  },
  {
    "id": "neo_o2_4",
    "itemNumber": 98,
    "sourceId": "87c5b27e-59a8-4c48-8ba8-f5413d735693",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O2",
    "facetLabel": "Artistic Interests",
    "keyed": "-",
    "prompt": "Do not enjoy going to art museums"
  },
  {
    "id": "neo_a2_4",
    "itemNumber": 99,
    "sourceId": "11b20adb-abed-4363-894c-3dd823ae0540",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A2",
    "facetLabel": "Morality",
    "keyed": "-",
    "prompt": "Obstruct others' plans"
  },
  {
    "id": "neo_c2_4",
    "itemNumber": 100,
    "sourceId": "50418d86-712c-45d9-adc4-ea0231c93cf5",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C2",
    "facetLabel": "Orderliness",
    "keyed": "-",
    "prompt": "Leave my belongings around"
  },
  {
    "id": "neo_n3_4",
    "itemNumber": 101,
    "sourceId": "f40e421f-6c24-4be2-bd9f-28d33358d8c6",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N3",
    "facetLabel": "Depression",
    "keyed": "-",
    "prompt": "Feel comfortable with myself"
  },
  {
    "id": "neo_e3_4",
    "itemNumber": 102,
    "sourceId": "8791f37b-686f-47c3-9db7-74c009951321",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E3",
    "facetLabel": "Assertiveness",
    "keyed": "-",
    "prompt": "Wait for others to lead the way"
  },
  {
    "id": "neo_o3_4",
    "itemNumber": 103,
    "sourceId": "4fd25155-9cc2-4cd6-8852-3e0ca2d5e95d",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O3",
    "facetLabel": "Emotionality",
    "keyed": "-",
    "prompt": "Don't understand people who get emotional"
  },
  {
    "id": "neo_a3_4",
    "itemNumber": 104,
    "sourceId": "b68af20d-24f9-4c27-85cc-fe0858994888",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A3",
    "facetLabel": "Altruism",
    "keyed": "-",
    "prompt": "Take no time for others"
  },
  {
    "id": "neo_c3_4",
    "itemNumber": 105,
    "sourceId": "54423933-0ebb-44a7-bdd9-2a9b100c70f2",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C3",
    "facetLabel": "Dutifulness",
    "keyed": "-",
    "prompt": "Break my promises"
  },
  {
    "id": "neo_n4_4",
    "itemNumber": 106,
    "sourceId": "7317848c-3e1b-422f-bb16-02efc504f677",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N4",
    "facetLabel": "Self-Consciousness",
    "keyed": "-",
    "prompt": "Am not bothered by difficult social situations"
  },
  {
    "id": "neo_e4_4",
    "itemNumber": 107,
    "sourceId": "7d93e1ca-46e8-4a30-9623-42a80c9b420c",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E4",
    "facetLabel": "Activity Level",
    "keyed": "-",
    "prompt": "Like to take it easy"
  },
  {
    "id": "neo_o4_4",
    "itemNumber": 108,
    "sourceId": "a7f43928-8982-4ed5-8656-7a80346fe979",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O4",
    "facetLabel": "Adventurousness",
    "keyed": "-",
    "prompt": "Am attached to conventional ways"
  },
  {
    "id": "neo_a4_4",
    "itemNumber": 109,
    "sourceId": "17910a55-a64a-4ed0-8b46-293e2fa2fe03",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A4",
    "facetLabel": "Cooperation",
    "keyed": "-",
    "prompt": "Get back at others"
  },
  {
    "id": "neo_c4_4",
    "itemNumber": 110,
    "sourceId": "3890bb43-2695-4b8d-b289-ee10d11cc884",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C4",
    "facetLabel": "Achievement-Striving",
    "keyed": "-",
    "prompt": "Put little time and effort into my work"
  },
  {
    "id": "neo_n5_4",
    "itemNumber": 111,
    "sourceId": "49a85680-53aa-4208-86b5-dccc7a6f8e37",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N5",
    "facetLabel": "Immoderation",
    "keyed": "-",
    "prompt": "Am able to control my cravings"
  },
  {
    "id": "neo_e5_4",
    "itemNumber": 112,
    "sourceId": "10f90fa9-649c-4631-ac4c-3dd3f751597d",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E5",
    "facetLabel": "Excitement-Seeking",
    "keyed": "+",
    "prompt": "Act wild and crazy"
  },
  {
    "id": "neo_o5_4",
    "itemNumber": 113,
    "sourceId": "b86de003-c3c4-4cc8-9385-5ac8a0142c34",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O5",
    "facetLabel": "Intellect",
    "keyed": "-",
    "prompt": "Am not interested in theoretical discussions"
  },
  {
    "id": "neo_a5_4",
    "itemNumber": 114,
    "sourceId": "80c1d149-7050-481a-9953-aefb441642e7",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A5",
    "facetLabel": "Modesty",
    "keyed": "-",
    "prompt": "Boast about my virtues"
  },
  {
    "id": "neo_c5_4",
    "itemNumber": 115,
    "sourceId": "51403620-968c-42fa-a772-65ba5ad8396f",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C5",
    "facetLabel": "Self-Discipline",
    "keyed": "-",
    "prompt": "Have difficulty starting tasks"
  },
  {
    "id": "neo_n6_4",
    "itemNumber": 116,
    "sourceId": "88a3c2fe-3aa4-4f46-9322-da656332268a",
    "domain": "NEUROTICISM",
    "domainCode": "N",
    "facetCode": "N6",
    "facetLabel": "Vulnerability",
    "keyed": "-",
    "prompt": "Remain calm under pressure"
  },
  {
    "id": "neo_e6_4",
    "itemNumber": 117,
    "sourceId": "e7b31bdc-5f6b-40ec-ba91-f5919b0f170e",
    "domain": "EXTRAVERSION",
    "domainCode": "E",
    "facetCode": "E6",
    "facetLabel": "Cheerfulness",
    "keyed": "+",
    "prompt": "Look at the bright side of life"
  },
  {
    "id": "neo_o6_4",
    "itemNumber": 118,
    "sourceId": "580b08d1-3c94-46e9-9d07-d6d80c698127",
    "domain": "OPENNESS",
    "domainCode": "O",
    "facetCode": "O6",
    "facetLabel": "Liberalism",
    "keyed": "-",
    "prompt": "Believe that we should be tough on crime"
  },
  {
    "id": "neo_a6_4",
    "itemNumber": 119,
    "sourceId": "48bee420-60c0-45cd-be43-3893dbc1969a",
    "domain": "AGREEABLENESS",
    "domainCode": "A",
    "facetCode": "A6",
    "facetLabel": "Sympathy",
    "keyed": "-",
    "prompt": "Try not to think about the needy"
  },
  {
    "id": "neo_c6_4",
    "itemNumber": 120,
    "sourceId": "ea3327ea-3529-4be4-8e2d-2174731ae4d7",
    "domain": "CONSCIENTIOUSNESS",
    "domainCode": "C",
    "facetCode": "C6",
    "facetLabel": "Cautiousness",
    "keyed": "-",
    "prompt": "Act without thinking"
  }
];
