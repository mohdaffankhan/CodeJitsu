import { Link } from "react-router-dom";
import { ArrowRight, Bot, Braces, Gauge, Lock, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { BeltGlyph, Logo } from "../components/ui";
import type { Belt } from "../lib/types";

const BELTS: Belt["name"][] = ["White", "Yellow", "Orange", "Green", "Blue", "Brown", "Black"];

const FEATURES = [
  {
    icon: Braces,
    title: "100 classic problems, 4 languages",
    body: "Arrays to dynamic programming, each with starter code for Python, JavaScript, Java and C++. You write the function; we handle the I/O.",
  },
  {
    icon: Bot,
    title: "An AI sensei, not an answer key",
    body: "Hints climb a ladder from a nudge to a full approach, one rung at a time. The solution unlocks only after you solve it or struggle for real.",
  },
  {
    icon: ShieldCheck,
    title: "Guardrails that are tested",
    body: "Prompt-injection filters, a streaming leak guard, quotas and a hard daily budget. An adversarial eval suite runs in CI.",
  },
  {
    icon: Terminal,
    title: "A real sandboxed judge",
    body: "Every run executes in an isolated sandbox against hidden tests, with runtime and memory reported per case.",
  },
];

const LADDER = [
  { level: "Nudge", text: "A guiding question. No technique named." },
  { level: "Concept", text: "Which idea or data structure fits, and why." },
  { level: "Approach", text: "The steps in words, no code." },
  { level: "Pseudocode", text: "Only after you've really tried." },
];

function EditorPreview() {
  return (
    <div className="card relative overflow-hidden shadow-2xl shadow-black/60">
      <div className="flex items-center gap-2 border-b border-ink-700/70 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
        <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
        <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
        <span className="ml-3 font-mono text-xs text-ink-400">two_sum.py</span>
        <span className="ml-auto rounded-full bg-easy/10 px-2 py-0.5 text-[11px] font-medium text-easy ring-1 ring-easy/25">Easy</span>
      </div>
      <div className="grid md:grid-cols-[1.25fr_1fr]">
        <pre className="overflow-hidden border-b border-ink-700/70 p-5 font-mono text-[12.5px] leading-6 md:border-r md:border-b-0">
          <span className="text-ember-400">class</span> <span className="text-ink-100">Solution</span>:{"\n"}
          {"    "}<span className="text-ember-400">def</span> <span className="text-info">twoSum</span>(self, nums, target):{"\n"}
          {"        "}seen = {"{}"}{"\n"}
          {"        "}<span className="text-ember-400">for</span> i, x <span className="text-ember-400">in</span> enumerate(nums):{"\n"}
          {"            "}<span className="text-ink-500"># what do I need here?</span>{"\n"}
          {"            "}<span className="inline-block h-4 w-[7px] translate-y-0.5 animate-blink bg-ember-500" />
        </pre>
        <div className="space-y-3 p-5 text-[13px]">
          <div className="flex items-center gap-2 text-xs text-ink-400">
            <Bot className="h-3.5 w-3.5 text-ember-500" /> AI Sensei · hint 1 of 4
          </div>
          <p className="rounded-xl rounded-tl-sm border border-ink-700 bg-ink-800 p-3 leading-relaxed text-ink-200">
            For each number you pass, which <em>other</em> value would complete the pair? Is there a way to check whether you've already
            seen it without looking back through the array?
          </p>
          <div className="flex flex-wrap gap-1.5">
            <span className="chip">Next hint</span>
            <span className="chip">Why is my code failing?</span>
            <span className="chip"><Lock className="h-3 w-3" /> Solution</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-grid [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="glow-ember pointer-events-none absolute inset-x-0 top-0 h-[600px]" />

      <header className="relative mx-auto flex h-16 max-w-6xl items-center px-6">
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          <Link to="/login" className="btn btn-ghost">Sign in</Link>
          <Link to="/register" className="btn btn-primary">Start training</Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-6xl px-6 pt-16 pb-20 text-center sm:pt-24">
        <span className="chip mx-auto mb-6 animate-rise border-ember-500/30 bg-ember-500/10 text-ember-300">
          <Sparkles className="h-3.5 w-3.5" /> An AI tutor that won't spoil the answer
        </span>
        <h1 className="mx-auto max-w-3xl animate-rise text-4xl leading-[1.08] font-semibold tracking-tight sm:text-6xl">
          Train for coding interviews <span className="text-ember-500">like it's the dojo.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl animate-rise text-base text-ink-300 sm:text-lg">
          100 classic problems, a real sandboxed judge, and a sensei that asks the right question at the right time, so the pattern
          actually sticks.
        </p>
        <div className="mt-9 flex animate-rise flex-wrap items-center justify-center gap-3">
          <Link to="/register" className="btn btn-primary btn-lg">
            Start training free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/login" className="btn btn-secondary btn-lg">I already have an account</Link>
        </div>
        <div className="mx-auto mt-16 max-w-4xl animate-rise text-left">
          <EditorPreview />
        </div>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card p-5">
              <div className="mb-4 grid h-9 w-9 place-items-center rounded-lg bg-ember-500/10 text-ember-400 ring-1 ring-ember-500/20">
                <Icon className="h-4.5 w-4.5" />
              </div>
              <h3 className="text-[15px] font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-400">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="eyebrow mb-3">The hint ladder</p>
          <h2 className="text-3xl font-semibold tracking-tight">Help that scales with how hard you've tried.</h2>
          <p className="mt-4 text-ink-300">
            The server, not the model, decides how much the tutor may reveal. Each hint climbs one rung, and the full walkthrough stays locked
            until you've solved the problem or made five honest attempts.
          </p>
        </div>
        <ol className="space-y-3">
          {LADDER.map((step, i) => (
            <li key={step.level} className="card flex items-center gap-4 p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-750 font-mono text-sm text-ember-400 ring-1 ring-ink-600">
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-semibold">{step.level}</p>
                <p className="text-sm text-ink-400">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 py-16">
        <div className="card flex flex-col items-center gap-6 px-6 py-12 text-center">
          <Gauge className="h-6 w-6 text-ember-500" />
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight">Earn your belts.</h2>
          <p className="max-w-lg text-ink-300">Every problem you solve moves you up the ranks, from white belt to black.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {BELTS.map((b) => (
              <div key={b} className="flex flex-col items-center gap-1.5">
                <BeltGlyph name={b} className="h-7" />
                <span className="text-[11px] text-ink-400">{b}</span>
              </div>
            ))}
          </div>
          <Link to="/register" className="btn btn-primary btn-lg mt-2">Claim your white belt <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <footer className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-10 text-sm text-ink-500">
        <Logo />
        <span>Built with a self-hosted Codebox judge.</span>
      </footer>
    </div>
  );
}
