# 🔁 The Design Loop

**Claude Design has taste. It just cannot judge its own work.**

The context that builds a piece is the context that grades it. That is a chef reviewing their own restaurant: five stars, every time. The Design Loop fixes that. It moves the judging into **fresh contexts** that never saw the work being made.

Parallel agents buy you speed. *Fresh context buys you the result.*

## 🙏 Credit: the Gauntlet Loop

This method is an adaptation of the **Gauntlet Loop**, invented by **Matt Shumer**. He named it, defined it, and built the original: a Three.js FPS from a single prompt that did 3.8M views. Everything here is a variation on his idea.

- [His founding post: "I'm officially calling this the Gauntlet Loop"](https://x.com/mattshumer_/status/2081830214384886228)
- [How to run one, and why it works for more than games](https://x.com/mattshumer_/status/2081857631254372509)
- [The original prompt, verbatim (GitHub)](https://github.com/mshumer/Claude-of-Duty/blob/main/prompt.md)
- [The method write-up](https://somethingbig.ai/gauntlet-loop)

## 🚀 Start here

1. **Export your system.** In Claude Design, ask it to write out your design system as one `design-system.md`. Do this once per project.
2. **Install the skill.** Copy [`.claude/skills/design-loop/SKILL.md`](.claude/skills/design-loop/SKILL.md) into `.claude/skills/design-loop/` in your project. Claude Code reads it automatically.
3. **Run it.** Type `/design-loop` and answer three questions. You type twice in the whole run.

Quick install from your project folder:

```bash
mkdir -p .claude/skills/design-loop && curl -fsSL https://raw.githubusercontent.com/ItsssssJack/design-loop/main/.claude/skills/design-loop/SKILL.md -o .claude/skills/design-loop/SKILL.md
```

> ⚠️ **Reserve this for your hero asset.** Every round is a build plus three judgments. It uses a lot of tokens. Use it on the landing page or the flagship carousel, not on the whole site. Your weekly limit is the real hard stop, and **you are the brake**.

## 🧑‍⚖️ The three critics

You never write a critic. The three roles are fixed so they never merge into one opinion. Each one's brief is written per run, because "does it hit the brief" means something different for an animation than for a pricing page.

| Critic | Judges against | Model | Why |
|---|---|---|---|
| **Brief** | The stated goal only, ignoring aesthetics | Sonnet | Simple judgment, no vision needed |
| **System** | `design-system.md` only | Haiku | Mechanical adherence checking |
| **Craft** | `bar.md` and rendered frames, never the code | Strongest available | **Never downgrade this one.** A cheap craft critic approves everything and the loop dies on round one. |

## 📏 What makes a bar work

The teardown turns your reference into **mechanisms a critic can check by looking**. This step does the real work, and it is the step people get wrong. Adjectives cannot be tested. Measurements can.

| ❌ Useless | ✅ Checkable |
|---|---|
| Feels premium | Headline is 5x body size |
| Clean and modern | Three type sizes total, no more |
| Good use of whitespace | One accent colour, max twice per screen |
| Strong visual hierarchy | Nothing animates under 400ms |

A vague bar is the most common reason this fails. The critic invents its own comparison and approves everything on round one.

## 💸 Cost, honestly

A cost line inside a prompt is a wish, not a brake. The model cannot reliably see its own spend. A real, publicly reported run of this method (an F1 game from a single prompt):

- ⏱️ **19 hrs** for one run
- 🔢 **1.7B** tokens
- 🤖 **137** agents
- 💸 **~$1,200** API cost

That is the extreme end: a 19-hour game build, not a landing page. But it is the honest shape of the trade. **This is powerful because it is expensive.** Real controls, in order of what works:

1. Watch it and stop it. You are the brake.
2. Cap the **pieces** to three or four, not the rounds. Every extra piece multiplies the run.
3. Let your weekly limit be the hard stop.

## ➕ What this version adds

| Addition | Why it matters |
|---|---|
| A **teardown pass** into `bar.md` | Turns a reference into checkable mechanisms *before* any building starts |
| **Three critics with distinct briefs** | Each can fail work the other two would pass. One "harsh critic" collapses into a single opinion |
| A **preflight** check | Checks the critic can actually see before you waste a whole run |
| **Model tiering** across critics | Cheap where judgment is mechanical, strongest where it is taste |

## 🧠 The one thing to remember

A critic that shares memory with the builder is grading its own homework. Everything else here is detail.
