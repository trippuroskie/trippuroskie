// Rewrites the Featured projects block in README.md with every public,
// non-fork repo, most recently pushed first. Run by .github/workflows/readme.yml.
import fs from 'node:fs/promises';

const USER = 'trippuroskie';
const README = new URL('../README.md', import.meta.url);
const SKIP = new Set([USER]); // the profile repo itself

// Optional per-repo emoji and description overrides. Repos not listed here
// get a default emoji and their GitHub description.
const EXTRA = {
  mixlab: { description: 'Split songs into stems on your Mac and mix them on two decks, by hand or by an AI agent over MCP', emoji: '🎛️' },
  'sketchy-etch': { description: 'One-line drawing toy for AI agents over MCP, plus a 7-model drawing benchmark', emoji: '✏️' },
  snowcast: { description: 'Calibrated weekly snowfall forecasts for five Utah ski resorts, scored against SNOTEL', emoji: '❄️' },
  ReceiptBench: { description: 'Benchmark pipeline for LLM receipt OCR and extraction', emoji: '🧾' },
  docbased: { description: 'Self-hosted docs search and RAG chat with per-user access (web, MCP, CLI)', emoji: '📚' },
  'repo-recall': { description: 'Open-source DeepWiki alternative: chat with your codebase', emoji: '🔎' },
  'youtube-mp3-converter': { description: 'YouTube to MP3 CLI with iPod Shuffle 4G sync', emoji: '🎧' },
  'learnos-cs': { emoji: '🎓', description: 'Self-paced computer science curriculum: 67 cited lessons across 9 modules' },
  AgentBench: { description: 'Browser-based benchmark for local models on tool calling and goal completion', emoji: '🤖' },
  'agent-operability-metrics': { description: 'Config-driven toolkit for measuring how agent-friendly a codebase is, no LLM needed', emoji: '📏' },
  ParkingBot: { description: 'Automates Utah ski resort parking reservations (Selenium + Streamlit)', emoji: '🎿' },
  'youtube-to-mp3-app': { description: 'Simple web app that converts YouTube URLs to MP3', emoji: '🎵' },
};

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'profile-readme' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const res = await fetch(`https://api.github.com/users/${USER}/repos?type=owner&per_page=100`, { headers });
if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
const repos = (await res.json())
  .filter((r) => !r.fork && !r.archived && !r.private && !SKIP.has(r.name))
  .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

const line = (r) => {
  const extra = EXTRA[r.name] ?? {};
  const description = (extra.description ?? r.description ?? '').trim().replace(/\.$/, '');
  const live = r.homepage && !r.homepage.includes('github.com') ? ` · [live ↗](${r.homepage})` : '';
  return `- ${extra.emoji ?? '🛠️'} [${r.name}](${r.html_url})${description ? ` — ${description}` : ''}${live}`;
};

const block = ['<!-- PROJECTS:START -->', ...repos.map(line), '<!-- PROJECTS:END -->'].join('\n');
const before = await fs.readFile(README, 'utf8');
const after = before.replace(/<!-- PROJECTS:START -->[\s\S]*?<!-- PROJECTS:END -->/, block);
if (after === before) console.log('README already up to date.');
else { await fs.writeFile(README, after); console.log(`Updated ${repos.length} projects.`); }
