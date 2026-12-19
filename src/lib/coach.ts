import type { Lang, Localized, Question, Structure } from '@/content/types';

/**
 * Bunny's coaching engine. It runs fully on-device: no network, no account, instant feedback.
 * It looks for the things recruiters actually listen for (structure, evidence, ownership,
 * key points, delivery) and turns them into kind, specific advice.
 */

export type FeedbackItem = { kind: 'good' | 'improve'; title: string; detail: string; emoji: string };
export type StructureBeat = { key: string; label: string; hit: boolean };

export type Feedback = {
  score: number;
  carrots: 1 | 2 | 3 | 4 | 5;
  headline: string;
  summary: string;
  items: FeedbackItem[];
  beats: StructureBeat[];
  stats: { words: number; speakingSec: number; fillers: number; numbers: number; keyHits: string[] };
  template: string[];
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'");

const has = (text: string, cues: string[]) => cues.filter((c) => text.includes(c));
const countMatches = (text: string, re: RegExp) => (text.match(re) ?? []).length;

const CUES: Record<Lang, Record<string, string[]>> = {
  en: {
    S: ['when i was', 'at my', 'last year', 'in my previous', 'in my last', 'in my role', 'we had', 'there was', 'our team', 'the situation', 'back in', 'while working', 'during my', 'at the time'],
    T: ['my goal', 'i was responsible', 'i needed to', 'i had to', 'the challenge', 'my job was', 'i was asked', 'the task', 'my role was', 'we needed', 'the goal', 'objective'],
    A: ['i decided', 'i built', 'i led', 'i organized', 'i organised', 'i created', 'i proposed', 'i set up', 'i reached out', 'i talked', 'i spoke', 'i started', 'i worked', 'i designed', 'i analyzed', 'i analysed', 'i launched', 'i asked', 'i suggested', 'i made', 'i took', 'i wrote', 'i scheduled', 'i focused', 'i listened', 'i brought'],
    R: ['as a result', 'result', 'which led', 'that led', 'increased', 'reduced', 'saved', 'improved', 'grew', 'we delivered', 'we launched', 'outcome', 'in the end', 'ultimately', 'learned', 'since then', 'now we', 'achieved', 'won', 'cut'],
    present: ['currently', 'right now', 'today i', "i'm a", 'i am a', 'i work', 'at the moment', 'these days', 'i lead', 'i manage'],
    past: ['before that', 'previously', 'i started', 'prior to', 'years', 'began my', 'my background', 'studied', 'graduated', 'my first'],
    future: ['looking for', 'next step', 'excited', 'i want', "i'd love", 'i would love', "that's why", 'which is why', 'this role', 'join', 'ready to'],
    list: ['first', 'second', 'third', 'also', 'finally', 'another', 'lastly', 'three', 'two things', 'on top of'],
    example: ['for example', 'for instance', 'such as', 'like when', 'one time', 'recently'],
    fillers: [' um ', ' uh ', ' like, ', ' basically', ' actually', ' you know', ' kind of', ' sort of', ' literally', ' stuff', ' things like that'],
    hedges: ['i think', 'maybe', 'i guess', 'probably', 'i hope', 'i feel like', 'kind of', 'a bit', 'i try'],
    negative: ['hate', 'terrible', 'stupid', 'incompetent', 'lazy', 'toxic', 'awful', 'useless', 'worst', 'idiot'],
    positive: ['excited', 'love', 'passion', 'enjoy', 'proud', 'thrilled', 'eager', 'curious', 'fascinated'],
    i: [' i ', " i'm ", " i've ", " i'd ", ' my ', ' me '],
    we: [' we ', " we're ", " we've ", ' our ', ' us '],
  },
  fr: {
    S: ['quand j', 'lorsque j', 'chez ', "l'an dernier", "l'annee derniere", 'dans mon ancien', 'dans mon precedent', 'dans mon poste', 'nous avions', 'il y avait', 'mon equipe', 'la situation', 'a l\'epoque', 'pendant mon', 'lors de'],
    T: ['mon objectif', "j'etais responsable", 'je devais', "j'avais pour", 'le defi', 'ma mission', 'on m\'a demande', 'la tache', 'mon role etait', 'il fallait', "l'objectif", 'notre objectif'],
    A: ["j'ai decide", "j'ai construit", "j'ai pilote", "j'ai organise", "j'ai cree", "j'ai propose", "j'ai mis en place", "j'ai contacte", "j'ai parle", "j'ai commence", "j'ai travaille", "j'ai concu", "j'ai analyse", "j'ai lance", "j'ai demande", "j'ai suggere", "j'ai pris", "j'ai ecrit", "j'ai planifie", "je me suis concentre", "j'ai ecoute", "j'ai fait", "j'ai mene", 'je suis alle'],
    R: ['resultat', 'au final', 'finalement', 'ce qui a permis', 'cela a permis', 'augmente', 'reduit', 'economise', 'ameliore', 'progresse', 'nous avons livre', 'on a livre', 'nous avons lance', 'on a lance', "j'ai appris", 'depuis', 'obtenu', 'gagne', 'atteint'],
    present: ['actuellement', 'aujourd\'hui', 'en ce moment', 'je suis ', 'je travaille', 'je pilote', 'je gere', 'je dirige'],
    past: ['avant cela', 'avant ca', 'auparavant', "j'ai commence", 'ans', 'mon parcours', "j'ai etudie", 'diplome', 'mon premier', 'precedemment'],
    future: ['je cherche', 'prochaine etape', 'envie', 'je souhaite', "j'aimerais", 'c\'est pour ca', "c'est pourquoi", 'ce poste', 'rejoindre', 'pret a'],
    list: ['premierement', 'deuxiemement', "d'abord", 'ensuite', 'aussi', 'enfin', 'egalement', 'trois', 'deux choses', 'de plus', 'par ailleurs'],
    example: ['par exemple', 'notamment', 'comme quand', 'une fois', 'recemment'],
    fillers: [' euh', ' genre ', ' en fait', ' du coup', ' voila', ' bah ', ' ben ', ' quoi.', ' tu vois', ' trucs', ' un peu comme'],
    hedges: ['je pense', 'peut-etre', 'je crois', 'probablement', "j'espere", "j'ai l'impression", 'un peu', "j'essaie", 'plus ou moins'],
    negative: ['deteste', 'nul', 'horrible', 'incompetent', 'paresseux', 'toxique', 'catastrophique', 'inutile', 'le pire', 'idiot'],
    positive: ['enthousias', 'adore', 'passion', 'plaisir', 'fier', 'fiere', 'ravi', 'motive', 'curieu', 'fascine'],
    i: [' je ', " j'", ' mon ', ' ma ', ' mes ', ' moi '],
    we: [' nous ', ' on ', ' notre ', ' nos '],
  },
};

const ACTION_VERBS: Record<Lang, RegExp> = {
  en: /\bi (?:\w+ed|ran|led|built|made|took|wrote|set|met|got|gave|split|cut|spoke|brought|sent|chose|drove|found|kept|held|put|sat|went|did|taught|sought|thought|told|won)\b/g,
  fr: /\bj'ai (?:\w+e|\w+i|\w+is|\w+it|fait|pris|mis|dit|ecrit)\b/g,
};

const IDEAL: Record<Structure, [number, number]> = {
  star: [110, 300],
  ppf: [80, 230],
  list: [60, 220],
  free: [45, 190],
};

const T = {
  beats: {
    star: { en: ['Situation', 'Task', 'Action', 'Result'], fr: ['Situation', 'Tâche', 'Action', 'Résultat'] },
    ppf: { en: ['Present', 'Past', 'Future'], fr: ['Présent', 'Passé', 'Futur'] },
  },
  headlines: {
    1: { en: 'Let’s build this one together', fr: 'Construisons celle-ci ensemble' },
    2: { en: 'Good start, now add some structure', fr: 'Bon début, ajoutons de la structure' },
    3: { en: 'Solid base! Let’s make it memorable', fr: 'Bonne base ! Rendons-la mémorable' },
    4: { en: 'Really strong answer', fr: 'Vraiment très bonne réponse' },
    5: { en: 'You’re hired! Outstanding answer', fr: 'Embauché ! Réponse remarquable' },
  } as Record<number, Localized>,
  summaries: {
    1: { en: 'Every great answer starts as a rough draft. Use the tips below and try once more.', fr: 'Toute grande réponse commence par un brouillon. Suivez les conseils ci-dessous et réessayez.' },
    2: { en: 'The ingredients are there. A clearer structure and a concrete result will lift it a lot.', fr: 'Les ingrédients sont là. Une structure plus claire et un résultat concret vont beaucoup l’améliorer.' },
    3: { en: 'A recruiter would nod along. Add proof and punch to make them lean in.', fr: 'Un recruteur hocherait la tête. Ajoutez des preuves et du relief pour le captiver.' },
    4: { en: 'Clear, concrete and convincing. One small tweak and it’s top 10%.', fr: 'Claire, concrète et convaincante. Un petit ajustement et vous êtes dans le top 10 %.' },
    5: { en: 'Structured, specific and confident. Save this one for the big day.', fr: 'Structurée, précise et assurée. Gardez celle-ci pour le jour J.' },
  } as Record<number, Localized>,
};

function msg(lang: Lang, en: string, fr: string) {
  return lang === 'fr' ? fr : en;
}

export function carrotsFor(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score >= 85) return 5;
  if (score >= 70) return 4;
  if (score >= 55) return 3;
  if (score >= 35) return 2;
  return 1;
}

export function templateFor(structure: Structure, lang: Lang): string[] {
  const en: Record<Structure, string[]> = {
    star: ['Situation: “At [company], we were facing…”', 'Task: “My goal was to…”', 'Action: “So I… then I… and finally I…”', 'Result: “As a result, [number]. What I learned is…”'],
    ppf: ['Present: “Today I’m a [role] at [company], where I…”', 'Past: “Before that, I… which taught me…”', 'Future: “Now I’m looking to… which is why this role…”'],
    list: ['Headline: “Three things come to mind.”', 'Point 1 + a quick proof', 'Point 2 + a quick proof', 'Wrap-up: “…and that’s why I’d be a great fit.”'],
    free: ['Direct answer in one sentence', 'Why: one reason, with an example', 'Bridge back to this role'],
  };
  const fr: Record<Structure, string[]> = {
    star: ['Situation : « Chez [entreprise], nous faisions face à… »', 'Tâche : « Mon objectif était de… »', 'Action : « Alors j’ai… puis j’ai… et enfin j’ai… »', 'Résultat : « Résultat : [chiffre]. Ce que j’en retiens… »'],
    ppf: ['Présent : « Aujourd’hui je suis [poste] chez [entreprise], où je… »', 'Passé : « Avant cela, j’ai… ce qui m’a appris… »', 'Futur : « Je cherche maintenant à… c’est pourquoi ce poste… »'],
    list: ['Annonce : « Trois choses me viennent en tête. »', 'Point 1 + une preuve rapide', 'Point 2 + une preuve rapide', 'Conclusion : « … et c’est pour ça que je serais un vrai atout. »'],
    free: ['Une réponse directe en une phrase', 'Pourquoi : une raison, avec un exemple', 'Un retour vers ce poste'],
  };
  return (lang === 'fr' ? fr : en)[structure];
}

export function analyzeAnswer(raw: string, question: Question, lang: Lang, durationSec = 0): Feedback {
  const c = CUES[lang];
  const text = ` ${norm(raw).replace(/\s+/g, ' ')} `;
  const words = raw.trim().split(/\s+/).filter(Boolean).length;
  const sentences = raw.split(/[.!?…]+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length > 2);
  const wpm = lang === 'fr' ? 150 : 140;
  const speakingSec = Math.round((words / wpm) * 60);
  const items: FeedbackItem[] = [];
  const good = (emoji: string, title: string, detail: string) => items.push({ kind: 'good', emoji, title, detail });
  const improve = (emoji: string, title: string, detail: string) => items.push({ kind: 'improve', emoji, title, detail });

  // 1. Length (20)
  const [lo, hi] = IDEAL[question.structure];
  let lengthScore = 20;
  if (words < lo) lengthScore = Math.round(20 * (words / lo) ** 1.3);
  else if (words > hi * 1.5) lengthScore = 8;
  else if (words > hi) lengthScore = 15;

  // 2. Structure (30)
  let structureScore = 0;
  let beats: StructureBeat[] = [];
  if (question.structure === 'star') {
    const labels = T.beats.star[lang];
    const hits = (['S', 'T', 'A', 'R'] as const).map((k) => has(text, c[k]).length > 0);
    // Actions are open-ended: two or more first-person past-tense verbs count as an Action beat too.
    if (!hits[2]) hits[2] = countMatches(text, ACTION_VERBS[lang]) >= 2;
    // Numbers in the last third of the answer are a strong "Result" signal.
    const tail = text.slice(Math.floor(text.length * 0.6));
    if (!hits[3] && /\d/.test(tail)) hits[3] = true;
    beats = labels.map((label, i) => ({ key: label[0], label, hit: hits[i] }));
    structureScore = hits.filter(Boolean).length * 7.5;
  } else if (question.structure === 'ppf') {
    const labels = T.beats.ppf[lang];
    const hits = [has(text, c.present).length > 0, has(text, c.past).length > 0, has(text, c.future).length > 0];
    beats = labels.map((label, i) => ({ key: label[0], label, hit: hits[i] }));
    structureScore = hits.filter(Boolean).length * 10;
  } else if (question.structure === 'list') {
    const n = has(text, c.list).length;
    structureScore = Math.min(30, 10 + n * 7 + (sentences.length >= 3 ? 6 : 0));
  } else {
    const avg = words / Math.max(1, sentences.length);
    structureScore = sentences.length >= 2 && avg < 30 ? 26 : sentences.length >= 2 ? 20 : 12;
  }

  // 3. Evidence (20)
  const numbers = countMatches(raw, /\d+([.,]\d+)?\s?(%|k|€|\$|£|x)?/gi);
  const examples = has(text, c.example).length;
  const evidenceScore = Math.min(20, numbers * 8 + examples * 5 + (question.structure === 'star' && beats[2]?.hit ? 4 : 0));

  // 4. Ownership (10)
  const iCount = c.i.reduce((n, cue) => n + text.split(cue).length - 1, 0);
  const weCount = c.we.reduce((n, cue) => n + text.split(cue).length - 1, 0);
  const ownershipScore = iCount === 0 ? 2 : weCount > iCount * 1.5 ? 5 : 10;

  // 5. Key points (15)
  const keyHits = question.keys[lang].filter((k) => text.includes(norm(k)));
  const keyScore = Math.min(15, keyHits.length * 5);

  // 6. Delivery
  const fillers = c.fillers.reduce((n, cue) => n + text.split(cue).length - 1, 0);
  const hedges = has(text, c.hedges);
  const negatives = has(text, c.negative);
  const positives = has(text, c.positive);
  let delivery = Math.min(5, positives.length * 3);
  delivery -= Math.min(12, fillers * 3);
  delivery -= Math.min(8, Math.max(0, hedges.length - 1) * 3);
  delivery -= negatives.length ? 12 : 0;

  let score = Math.round(lengthScore + structureScore + evidenceScore + ownershipScore + keyScore + delivery);
  if (words < 12) score = Math.min(score, 22);
  score = Math.max(5, Math.min(100, score));
  const carrots = carrotsFor(score);

  // ── Feedback, written the way a kind coach would say it
  if (question.structure === 'star' || question.structure === 'ppf') {
    const missing = beats.filter((b) => !b.hit).map((b) => b.label);
    if (missing.length === 0)
      good('🧱', msg(lang, 'Crystal-clear structure', 'Structure limpide'), msg(lang, 'Your answer flows from start to finish. Recruiters can follow you effortlessly.', 'Votre réponse se déroule du début à la fin. Le recruteur vous suit sans effort.'));
    else
      improve(
        '🧱',
        msg(lang, `Add the ${missing.join(' & ')}`, `Ajoutez : ${missing.join(' et ')}`),
        question.structure === 'star'
          ? msg(lang, 'A complete STAR story feels finished. Without every beat, recruiters fill the gaps themselves, rarely in your favor.', 'Une histoire STAR complète paraît aboutie. Sans chaque étape, le recruteur comble les trous lui-même, rarement à votre avantage.')
          : msg(lang, 'Present → Past → Future gives your story a direction and ends on why you want this job.', 'Présent → Passé → Futur donne une direction à votre histoire et se termine sur votre envie pour ce poste.'),
      );
  } else if (structureScore >= 24) {
    good('🧭', msg(lang, 'Easy to follow', 'Facile à suivre'), msg(lang, 'Clear points, nicely separated. That’s exactly how to answer this one.', 'Des points clairs et bien séparés. C’est exactement comme ça qu’il faut répondre.'));
  } else {
    improve('🧭', msg(lang, 'Signpost your points', 'Annoncez vos points'), msg(lang, 'Try “Two reasons: first… second…”. It instantly sounds more confident.', 'Essayez « Deux raisons : d’abord… ensuite… ». Ça sonne immédiatement plus assuré.'));
  }

  if (numbers > 0)
    good('📈', msg(lang, 'Proof with numbers', 'Des preuves chiffrées'), msg(lang, 'Numbers make your impact real and memorable. Great instinct!', 'Les chiffres rendent votre impact réel et mémorable. Excellent réflexe !'));
  else
    improve('📈', msg(lang, 'Add one number', 'Ajoutez un chiffre'), msg(lang, 'A %, a deadline, a team size, a budget… One figure makes the story 2× more credible.', 'Un %, un délai, une taille d’équipe, un budget… Un seul chiffre rend l’histoire deux fois plus crédible.'));

  if (question.structure === 'star') {
    if (ownershipScore === 10)
      good('🙋', msg(lang, 'Clear ownership', 'Vous assumez votre rôle'), msg(lang, 'You say what YOU did. Exactly what they need to evaluate you.', 'Vous dites ce que VOUS avez fait. Exactement ce dont ils ont besoin pour vous évaluer.'));
    else
      improve('🙋', msg(lang, 'More “I”, less “we”', 'Plus de « je », moins de « nous »'), msg(lang, 'Credit the team, but make your own actions unmistakable.', 'Créditez l’équipe, mais rendez vos propres actions évidentes.'));
  }

  if (words < lo)
    improve('⏱️', msg(lang, 'Go a little deeper', 'Développez un peu'), msg(lang, `About ${speakingSec}s spoken. Aim for ${Math.round((lo / wpm) * 60)}–${Math.round((hi / wpm) * 60)}s so they get the full picture.`, `Environ ${speakingSec} s à l’oral. Visez ${Math.round((lo / wpm) * 60)} à ${Math.round((hi / wpm) * 60)} s pour donner une vision complète.`));
  else if (words > hi)
    improve('✂️', msg(lang, 'Trim it a little', 'Raccourcissez un peu'), msg(lang, `About ${speakingSec}s spoken. Over 2 minutes, attention drops. Cut the context, keep the action.`, `Environ ${speakingSec} s à l’oral. Au-delà de 2 minutes, l’attention baisse. Coupez le contexte, gardez l’action.`));
  else
    good('⏱️', msg(lang, 'Perfect length', 'Longueur idéale'), msg(lang, `About ${speakingSec}s spoken: right in the sweet spot.`, `Environ ${speakingSec} s à l’oral : pile dans la zone idéale.`));

  if (keyHits.length >= 2)
    good('🎯', msg(lang, 'You hit the key points', 'Vous touchez les points clés'), msg(lang, 'You covered what interviewers listen for on this question.', 'Vous abordez ce que les recruteurs attendent sur cette question.'));
  else
    improve('🎯', msg(lang, 'Hit what they’re listening for', 'Visez ce qu’ils attendent'), question.tips[0][lang]);

  if (negatives.length)
    improve('🌤️', msg(lang, 'Keep it positive', 'Restez positif'), msg(lang, `Words like “${negatives[0]}” can backfire. Describe facts, not people.`, `Des mots comme « ${negatives[0]} » peuvent se retourner contre vous. Décrivez des faits, pas des personnes.`));
  if (fillers >= 2)
    improve('🧹', msg(lang, 'Fewer filler words', 'Moins de mots parasites'), msg(lang, 'Replace “like / basically / actually” with a short pause. Pauses sound confident.', 'Remplacez « en fait / du coup / genre » par une courte pause. Les pauses donnent de l’assurance.'));
  if (hedges.length >= 2)
    improve('💪', msg(lang, 'Sound more certain', 'Soyez plus affirmatif'), msg(lang, `“${hedges[0]}” softens your message. Say what you did, plainly.`, `« ${hedges[0]} » affaiblit votre message. Dites ce que vous avez fait, simplement.`));
  if (positives.length)
    good('✨', msg(lang, 'Genuine enthusiasm', 'Un enthousiasme sincère'), msg(lang, 'Your energy comes through. People hire people who want the job.', 'Votre énergie se ressent. On recrute ceux qui veulent vraiment le poste.'));

  // Keep the list focused: best 2–3 positives, best 2–3 improvements.
  const goods = items.filter((i) => i.kind === 'good').slice(0, 3);
  const improves = items.filter((i) => i.kind === 'improve').slice(0, carrots >= 4 ? 1 : 3);

  return {
    score,
    carrots,
    headline: T.headlines[carrots][lang],
    summary: T.summaries[carrots][lang],
    items: [...goods, ...improves],
    beats,
    stats: { words, speakingSec: durationSec || speakingSec, fillers, numbers, keyHits },
    template: templateFor(question.structure, lang),
  };
}

/** Voice answers are graded with a quick self-review checklist (Bunny asks, you tick). */
export const SELF_CHECK: { id: string; en: string; fr: string }[] = [
  { id: 'structure', en: 'My answer had a clear beginning, middle and end', fr: 'Ma réponse avait un début, un milieu et une fin clairs' },
  { id: 'example', en: 'I gave a concrete example', fr: 'J’ai donné un exemple concret' },
  { id: 'result', en: 'I mentioned a result or a number', fr: 'J’ai mentionné un résultat ou un chiffre' },
  { id: 'calm', en: 'I spoke calmly, without rushing', fr: 'J’ai parlé calmement, sans me précipiter' },
  { id: 'fillers', en: 'I avoided “um”, “like” and filler words', fr: 'J’ai évité les « euh » et les mots parasites' },
];

export function analyzeSelfCheck(checked: string[], question: Question, lang: Lang, durationSec: number): Feedback {
  const ideal = IDEAL[question.structure];
  const wpm = lang === 'fr' ? 150 : 140;
  const [loSec, hiSec] = [Math.round((ideal[0] / wpm) * 60), Math.round((ideal[1] / wpm) * 60)];
  const timeOk = durationSec >= loSec * 0.7 && durationSec <= hiSec * 1.25;
  let score = checked.length * 16 + (timeOk ? 20 : 8);
  score = Math.max(5, Math.min(100, score));
  const carrots = carrotsFor(score);
  const items: FeedbackItem[] = [];
  for (const item of SELF_CHECK) {
    const ok = checked.includes(item.id);
    if (ok) items.push({ kind: 'good', emoji: '✅', title: item[lang], detail: msg(lang, 'Nice. Keep doing this.', 'Bien joué, continuez comme ça.') });
  }
  if (!timeOk)
    items.push({
      kind: 'improve',
      emoji: '⏱️',
      title: durationSec < loSec ? msg(lang, 'Go a little deeper', 'Développez un peu') : msg(lang, 'Trim it a little', 'Raccourcissez un peu'),
      detail: msg(lang, `You spoke for ${durationSec}s. Aim for ${loSec}–${hiSec}s.`, `Vous avez parlé ${durationSec} s. Visez ${loSec} à ${hiSec} s.`),
    });
  for (const item of SELF_CHECK.filter((x) => !checked.includes(x.id)).slice(0, 2)) {
    items.push({ kind: 'improve', emoji: '🎯', title: item[lang], detail: question.tips[items.length % question.tips.length][lang] });
  }
  return {
    score,
    carrots,
    headline: T.headlines[carrots][lang],
    summary: T.summaries[carrots][lang],
    items,
    beats: [],
    stats: { words: 0, speakingSec: durationSec, fillers: 0, numbers: 0, keyHits: [] },
    template: templateFor(question.structure, lang),
  };
}
