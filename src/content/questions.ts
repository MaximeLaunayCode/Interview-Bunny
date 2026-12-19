import type { CategoryId, Localized, Question, Role, Structure } from './types';

type Pair = [string, string];
const l = ([en, fr]: Pair): Localized => ({ en, fr });

function q(
  id: string,
  category: CategoryId,
  level: 1 | 2 | 3,
  structure: Structure,
  text: Pair,
  why: Pair,
  tips: Pair[],
  keys: { en: string[]; fr: string[] },
  extra: { roles?: Role[]; sample?: Pair } = {},
): Question {
  return {
    id,
    category,
    level,
    structure,
    text: l(text),
    why: l(why),
    tips: tips.map(l),
    keys,
    roles: extra.roles,
    sample: extra.sample ? l(extra.sample) : undefined,
  };
}

export const CATEGORIES: { id: CategoryId; emoji: string; title: Localized; blurb: Localized; color: string }[] = [
  { id: 'intro', emoji: '👋', title: { en: 'About you', fr: 'Ton profil' }, blurb: { en: 'The opener that sets the tone', fr: 'L’ouverture qui donne le ton' }, color: '#FF7A1A' },
  { id: 'motivation', emoji: '💡', title: { en: 'Motivation', fr: 'Motivation' }, blurb: { en: 'Why them, why now', fr: 'Pourquoi eux, pourquoi maintenant' }, color: '#FFB800' },
  { id: 'behavioral', emoji: '📖', title: { en: 'Your stories', fr: 'Vos histoires' }, blurb: { en: '“Tell me about a time…”', fr: '« Racontez-moi une fois où… »' }, color: '#5B5FEF' },
  { id: 'strengths', emoji: '💪', title: { en: 'Strengths & weaknesses', fr: 'Forces et faiblesses' }, blurb: { en: 'Own it without bragging', fr: 'S’affirmer sans se vanter' }, color: '#2FBF71' },
  { id: 'situational', emoji: '🧩', title: { en: 'What would you do?', fr: 'Que feriez-vous ?' }, blurb: { en: 'Think out loud, calmly', fr: 'Réfléchir à voix haute, calmement' }, color: '#3DA9FC' },
  { id: 'role', emoji: '🎯', title: { en: 'For your role', fr: 'Pour ton métier' }, blurb: { en: 'Show you know the craft', fr: 'Montrez que vous maîtrisez le métier' }, color: '#FF5C8A' },
  { id: 'salary', emoji: '💸', title: { en: 'Money talk', fr: 'Parler salaire' }, blurb: { en: 'Negotiate without the sweat', fr: 'Négocier sans transpirer' }, color: '#14B8A6' },
  { id: 'closing', emoji: '🙋', title: { en: 'The final stretch', fr: 'La dernière ligne droite' }, blurb: { en: 'End on a high note', fr: 'Finir en beauté' }, color: '#A855F7' },
];

export const QUESTIONS: Question[] = [
  // ───────────── About you
  q(
    'intro-tell',
    'intro',
    1,
    'ppf',
    ['Tell me about yourself.', 'Parlez-moi de vous.'],
    [
      'They want a 60–90 second trailer of your career that explains why you’re in this room. Not your life story.',
      'Ils veulent une bande-annonce de 60 à 90 secondes de votre parcours, qui explique pourquoi vous êtes là. Pas votre biographie.',
    ],
    [
      ['Use Present → Past → Future: what you do now, how you got here, why this job is next.', 'Utilisez Présent → Passé → Futur : ce que vous faites, comment vous y êtes arrivé, pourquoi ce poste est la suite logique.'],
      ['Drop one number that proves you’re good. Then land on why you’re excited about this role.', 'Glissez un chiffre qui prouve que vous êtes bon. Puis terminez sur ce qui vous enthousiasme dans ce poste.'],
    ],
    { en: ['currently', 'experience', 'years', 'before', 'now', 'excited', 'looking'], fr: ['actuellement', 'experience', 'ans', 'avant', 'aujourd', 'envie', 'cherche'] },
    {
      sample: [
        'I’m a product designer at a fintech startup, where I lead the redesign of our onboarding. It lifted activation by 18% last quarter. Before that I spent three years at an agency working with 20+ brands, which taught me to move fast and talk to very different people. Now I want to go deep on one product with a strong design culture, which is exactly why this role caught my eye.',
        'Je suis product designer dans une startup fintech, où je pilote la refonte de notre onboarding : +18 % d’activation le trimestre dernier. Avant ça, j’ai passé trois ans en agence avec plus de 20 marques, ce qui m’a appris à aller vite et à parler à des profils très différents. Aujourd’hui, je veux m’investir à fond sur un seul produit, avec une vraie culture design. C’est exactement pour ça que ce poste m’a attiré.',
      ],
    },
  ),
  q(
    'intro-walk',
    'intro',
    1,
    'ppf',
    ['Walk me through your resume.', 'Présentez-moi votre parcours.'],
    [
      'They’re checking that your path makes sense, and that you can tell it as a story with a direction.',
      'Ils vérifient que votre parcours est cohérent et que vous savez le raconter comme une histoire qui avance.',
    ],
    [
      ['Pick 3 chapters max. For each: what you did, one result, what you learned.', 'Trois chapitres maximum. Pour chacun : ce que vous avez fait, un résultat, ce que vous en avez retiré.'],
      ['Connect the dots out loud: “That’s what pushed me to…”', 'Reliez les points à voix haute : « C’est ce qui m’a poussé à… »'],
    ],
    { en: ['started', 'then', 'learned', 'moved', 'role', 'now'], fr: ['commence', 'ensuite', 'appris', 'puis', 'poste', 'aujourd'] },
  ),
  q(
    'intro-three-words',
    'intro',
    1,
    'list',
    ['How would your colleagues describe you in three words?', 'Comment vos collègues vous décriraient-ils en trois mots ?'],
    [
      'A quick read on your self-awareness, and on whether your “brand” fits the team.',
      'Un test rapide de votre lucidité sur vous-même, et de l’adéquation de votre « marque » avec l’équipe.',
    ],
    [
      ['Choose words that matter for this job, not generic ones like “hard-working”.', 'Choisissez des mots utiles pour ce poste, pas des génériques comme « travailleur ».'],
      ['Back each word with a 1-line proof: “Reliable: I’ve never missed a release date.”', 'Appuyez chaque mot par une preuve en une ligne : « Fiable : je n’ai jamais raté une date de livraison. »'],
    ],
    { en: ['because', 'example', 'always', 'team'], fr: ['parce', 'exemple', 'toujours', 'equipe'] },
  ),
  q(
    'intro-proud',
    'intro',
    2,
    'star',
    ['What’s the accomplishment you’re most proud of?', 'De quelle réalisation êtes-vous le plus fier ?'],
    [
      'Your answer shows what you value, and the size of the problems you can handle.',
      'Votre réponse montre ce qui compte pour vous, et la taille des problèmes que vous savez résoudre.',
    ],
    [
      ['Pick something relevant to this job, with a clear result you can measure.', 'Choisissez une réussite liée à ce poste, avec un résultat mesurable.'],
      ['Say why it matters to you. That’s the part they remember.', 'Dites pourquoi elle compte pour vous. C’est ce dont ils se souviendront.'],
    ],
    { en: ['proud', 'result', 'team', 'because', 'learned'], fr: ['fier', 'resultat', 'equipe', 'parce', 'appris'] },
  ),
  q(
    'intro-different',
    'intro',
    2,
    'list',
    ['What makes you different from other candidates?', 'Qu’est-ce qui vous distingue des autres candidats ?'],
    [
      'They want your unique combination of skills, the thing that makes you the obvious pick.',
      'Ils cherchent votre combinaison unique de compétences, ce qui fait de vous le choix évident.',
    ],
    [
      ['Combine two things rarely found together: “a developer who loves talking to clients”.', 'Associez deux choses rarement réunies : « un développeur qui adore parler aux clients ».'],
      ['Don’t criticise other candidates. Just make your edge obvious.', 'Ne critiquez pas les autres candidats. Rendez simplement votre atout évident.'],
    ],
    { en: ['combination', 'unique', 'both', 'example', 'result'], fr: ['combinaison', 'unique', 'a la fois', 'exemple', 'resultat'] },
  ),

  // ───────────── Motivation
  q(
    'mot-why-company',
    'motivation',
    1,
    'list',
    ['Why do you want to work here?', 'Pourquoi voulez-vous travailler chez nous ?'],
    [
      'They’re testing whether you did your homework, and whether you’ll stay.',
      'Ils vérifient que vous vous êtes renseigné… et que vous allez rester.',
    ],
    [
      ['Name something specific: a product, a value, a recent launch, a person you met.', 'Citez du concret : un produit, une valeur, un lancement récent, une personne rencontrée.'],
      ['Link it to you: “…and that’s exactly the kind of problem I love solving.”', 'Reliez-le à vous : « … et c’est exactement le type de problème que j’aime résoudre. »'],
    ],
    { en: ['product', 'mission', 'values', 'team', 'because', 'recently'], fr: ['produit', 'mission', 'valeurs', 'equipe', 'parce', 'recemment'] },
    {
      sample: [
        'Three reasons. First, I use your app every week, and I love how simple you made something that’s usually painful. Second, your move into Europe last spring means real growth problems to solve, which is where I do my best work. And third, when I spoke with Léa from your team, she described a culture of shipping fast and learning from users. That’s exactly how I like to work.',
        'Trois raisons. D’abord, j’utilise votre application chaque semaine et j’adore la simplicité que vous avez apportée à un sujet souvent pénible. Ensuite, votre expansion en Europe au printemps dernier signifie de vrais défis de croissance, et c’est là que je donne le meilleur de moi-même. Enfin, en échangeant avec Léa de votre équipe, elle m’a décrit une culture où l’on livre vite et où l’on apprend des utilisateurs. C’est exactement ma façon de travailler.',
      ],
    },
  ),
  q(
    'mot-why-role',
    'motivation',
    1,
    'list',
    ['Why are you interested in this role?', 'Pourquoi ce poste vous intéresse-t-il ?'],
    [
      'They want to see that this job is a deliberate next step, not just another application.',
      'Ils veulent voir que ce poste est une étape choisie, pas une candidature de plus.',
    ],
    [
      ['Match 2–3 lines of the job description to things you’ve already done.', 'Associez 2 ou 3 lignes de l’offre à des choses que vous avez déjà faites.'],
      ['Add what you want to learn here. Ambition is attractive.', 'Ajoutez ce que vous voulez apprendre ici. L’ambition séduit.'],
    ],
    { en: ['experience', 'learn', 'grow', 'skills', 'because'], fr: ['experience', 'apprendre', 'evoluer', 'competences', 'parce'] },
  ),
  q(
    'mot-why-leave',
    'motivation',
    2,
    'free',
    ['Why are you leaving your current job?', 'Pourquoi voulez-vous quitter votre poste actuel ?'],
    [
      'A trap question: they’re checking you won’t bad-mouth anyone, and that you’re moving towards something.',
      'Question piège : ils vérifient que vous ne dénigrez personne, et que vous allez vers quelque chose.',
    ],
    [
      ['Talk about what you’re going towards, not what you’re running from.', 'Parlez de ce vers quoi vous allez, pas de ce que vous fuyez.'],
      ['Stay positive about your current employer, even if it’s been rough.', 'Restez positif sur votre employeur actuel, même si c’était difficile.'],
    ],
    { en: ['grateful', 'learned', 'opportunity', 'grow', 'next'], fr: ['reconnaissant', 'appris', 'opportunite', 'evoluer', 'prochaine'] },
  ),
  q(
    'mot-five-years',
    'motivation',
    1,
    'free',
    ['Where do you see yourself in five years?', 'Où vous voyez-vous dans cinq ans ?'],
    [
      'They’re checking your ambitions fit what this role can offer, and that you plan to stick around.',
      'Ils vérifient que vos ambitions collent avec ce que le poste peut offrir, et que vous comptez rester.',
    ],
    [
      ['Talk about skills and impact rather than job titles.', 'Parlez de compétences et d’impact plutôt que d’intitulés de poste.'],
      ['Make this company part of the picture.', 'Intégrez cette entreprise dans le tableau.'],
    ],
    { en: ['grow', 'skills', 'impact', 'lead', 'expert', 'here'], fr: ['evoluer', 'competences', 'impact', 'manager', 'expert', 'ici'] },
  ),
  q(
    'mot-gap',
    'motivation',
    2,
    'free',
    ['Can you explain this gap in your resume?', 'Pouvez-vous expliquer ce trou dans votre CV ?'],
    [
      'They don’t mind the gap. They want to know you’re ready and committed now.',
      'Le trou ne les gêne pas vraiment. Ils veulent savoir que vous êtes prêt et engagé aujourd’hui.',
    ],
    [
      ['Be honest and brief: one sentence on why, then move on.', 'Soyez honnête et bref : une phrase sur le pourquoi, puis passez à la suite.'],
      ['Mention what you learned or did during that time, then why you’re ready now.', 'Mentionnez ce que vous avez appris ou fait pendant cette période, puis pourquoi vous êtes prêt aujourd’hui.'],
    ],
    { en: ['learned', 'ready', 'time', 'now', 'took'], fr: ['appris', 'pret', 'temps', 'aujourd', 'pris'] },
  ),
  q(
    'mot-motivates',
    'motivation',
    1,
    'free',
    ['What motivates you at work?', 'Qu’est-ce qui vous motive au travail ?'],
    [
      'They’re checking whether the job will actually keep you energised.',
      'Ils vérifient que ce poste vous donnera vraiment de l’énergie.',
    ],
    [
      ['Pick a motivator that this job offers every day.', 'Choisissez une motivation que ce poste nourrit au quotidien.'],
      ['Prove it with a short example of when you felt it.', 'Prouvez-le avec un court exemple où vous l’avez ressenti.'],
    ],
    { en: ['example', 'love', 'when', 'impact', 'team'], fr: ['exemple', 'adore', 'quand', 'impact', 'equipe'] },
  ),

  // ───────────── Behavioral
  q(
    'beh-conflict',
    'behavioral',
    2,
    'star',
    ['Tell me about a time you disagreed with a coworker.', 'Parlez-moi d’un désaccord avec un collègue.'],
    [
      'They want proof you can handle tension like an adult: listen, find common ground, move forward.',
      'Ils veulent la preuve que vous gérez les tensions en adulte : écouter, trouver un terrain d’entente, avancer.',
    ],
    [
      ['Show you listened first. Name what the other person cared about.', 'Montrez que vous avez d’abord écouté. Dites ce qui comptait pour l’autre personne.'],
      ['End with the outcome and the relationship today.', 'Terminez par le résultat et l’état de la relation aujourd’hui.'],
    ],
    { en: ['listened', 'understand', 'agreed', 'compromise', 'relationship', 'result'], fr: ['ecoute', 'comprendre', 'accord', 'compromis', 'relation', 'resultat'] },
    {
      sample: [
        'On my last project, a backend engineer and I disagreed on whether to delay a launch to refactor the API. I booked 20 minutes with him to really understand his concern: he was worried about on-call incidents. We agreed to ship on time behind a feature flag and plan the refactor for the following sprint. We launched on schedule, had zero incidents, and he’s now one of the people I enjoy working with most.',
        'Sur mon dernier projet, un développeur backend et moi n’étions pas d’accord : fallait-il retarder un lancement pour refondre l’API ? J’ai pris 20 minutes avec lui pour vraiment comprendre son inquiétude : il craignait les incidents d’astreinte. On s’est mis d’accord pour livrer à temps derrière un feature flag et planifier la refonte au sprint suivant. On a lancé dans les temps, zéro incident, et c’est aujourd’hui l’un des collègues avec qui j’aime le plus travailler.',
      ],
    },
  ),
  q(
    'beh-failure',
    'behavioral',
    2,
    'star',
    ['Tell me about a time you failed.', 'Parlez-moi d’un échec.'],
    [
      'Everyone fails. They want to see ownership, honesty and what you changed afterwards.',
      'Tout le monde échoue. Ils veulent voir de la responsabilité, de l’honnêteté et ce que vous avez changé ensuite.',
    ],
    [
      ['Pick a real failure, not a disguised success. Own your part with “I”.', 'Choisissez un vrai échec, pas une réussite déguisée. Assumez votre part avec « je ».'],
      ['Spend most of the time on what you learned and how you apply it today.', 'Passez l’essentiel du temps sur ce que vous avez appris et comment vous l’appliquez aujourd’hui.'],
    ],
    { en: ['failed', 'responsibility', 'learned', 'now', 'changed', 'since'], fr: ['echec', 'responsabilite', 'appris', 'depuis', 'change', 'aujourd'] },
  ),
  q(
    'beh-deadline',
    'behavioral',
    1,
    'star',
    ['Describe a time you worked under a tight deadline.', 'Racontez une fois où vous avez dû tenir un délai très serré.'],
    [
      'They’re looking at how you prioritise and communicate when the pressure rises.',
      'Ils regardent comment vous priorisez et communiquez quand la pression monte.',
    ],
    [
      ['Explain how you decided what to cut or delegate.', 'Expliquez comment vous avez décidé quoi couper ou déléguer.'],
      ['Mention how you kept people informed along the way.', 'Mentionnez comment vous avez tenu les gens informés.'],
    ],
    { en: ['prioritized', 'deadline', 'plan', 'delivered', 'communicated', 'on time'], fr: ['priorise', 'delai', 'plan', 'livre', 'communique', 'a temps'] },
  ),
  q(
    'beh-leadership',
    'behavioral',
    2,
    'star',
    ['Tell me about a time you showed leadership.', 'Donnez un exemple où vous avez fait preuve de leadership.'],
    [
      'Leadership isn’t a title. They want to see you rally people around a goal.',
      'Le leadership n’est pas un titre. Ils veulent vous voir fédérer des gens autour d’un objectif.',
    ],
    [
      ['No title needed: taking ownership of a messy situation counts.', 'Pas besoin de titre : prendre en main une situation floue, ça compte.'],
      ['Show how you got others to follow, not just what you did alone.', 'Montrez comment vous avez embarqué les autres, pas seulement ce que vous avez fait seul.'],
    ],
    { en: ['led', 'team', 'organized', 'motivated', 'goal', 'result'], fr: ['pilote', 'equipe', 'organise', 'motive', 'objectif', 'resultat'] },
  ),
  q(
    'beh-persuade',
    'behavioral',
    2,
    'star',
    ['Tell me about a time you convinced someone to change their mind.', 'Racontez une fois où vous avez convaincu quelqu’un de changer d’avis.'],
    [
      'They want to see influence based on data and empathy, not on pushing harder.',
      'Ils veulent voir une influence fondée sur les faits et l’empathie, pas sur l’insistance.',
    ],
    [
      ['Show the evidence you brought: data, a prototype, a customer quote.', 'Montrez les preuves apportées : des données, un prototype, un témoignage client.'],
      ['Explain how you adapted your argument to what they cared about.', 'Expliquez comment vous avez adapté votre argument à ce qui comptait pour eux.'],
    ],
    { en: ['data', 'showed', 'understood', 'convinced', 'agreed', 'result'], fr: ['donnees', 'montre', 'compris', 'convaincu', 'accord', 'resultat'] },
  ),
  q(
    'beh-mistake',
    'behavioral',
    2,
    'star',
    ['Tell me about a mistake you made and how you handled it.', 'Parlez-moi d’une erreur et de la façon dont vous l’avez gérée.'],
    [
      'They want to know you’ll raise your hand early instead of hiding problems.',
      'Ils veulent savoir que vous lèverez la main tôt au lieu de cacher les problèmes.',
    ],
    [
      ['Speed matters: say how quickly you flagged it.', 'La rapidité compte : dites à quelle vitesse vous l’avez signalée.'],
      ['Finish with the safeguard you put in place so it never happens again.', 'Terminez par le garde-fou mis en place pour que ça ne se reproduise plus.'],
    ],
    { en: ['mistake', 'immediately', 'fixed', 'learned', 'process', 'since'], fr: ['erreur', 'immediatement', 'corrige', 'appris', 'process', 'depuis'] },
  ),
  q(
    'beh-feedback',
    'behavioral',
    2,
    'star',
    ['Tell me about a time you received difficult feedback.', 'Racontez une fois où vous avez reçu un retour difficile.'],
    [
      'Coachability is gold. They want to see you take feedback and act on it.',
      'Être coachable vaut de l’or. Ils veulent vous voir accueillir un retour et agir.',
    ],
    [
      ['Quote the feedback briefly, without getting defensive.', 'Citez le retour brièvement, sans vous justifier.'],
      ['Show a concrete change, and the result it had.', 'Montrez un changement concret et le résultat obtenu.'],
    ],
    { en: ['feedback', 'manager', 'changed', 'improved', 'since', 'grateful'], fr: ['retour', 'manager', 'change', 'ameliore', 'depuis', 'reconnaissant'] },
  ),
  q(
    'beh-difficult-person',
    'behavioral',
    2,
    'star',
    ['Describe a time you dealt with a difficult customer or stakeholder.', 'Décrivez une situation avec un client ou un interlocuteur difficile.'],
    [
      'They’re checking your patience, empathy and ability to protect the relationship.',
      'Ils évaluent votre patience, votre empathie et votre capacité à préserver la relation.',
    ],
    [
      ['Describe their frustration with empathy, never with sarcasm.', 'Décrivez sa frustration avec empathie, jamais avec ironie.'],
      ['Show how you turned it around, ideally into a happy client.', 'Montrez comment vous avez retourné la situation, idéalement en client satisfait.'],
    ],
    { en: ['listened', 'understood', 'solution', 'calm', 'satisfied', 'relationship'], fr: ['ecoute', 'compris', 'solution', 'calme', 'satisfait', 'relation'] },
  ),
  q(
    'beh-above-beyond',
    'behavioral',
    1,
    'star',
    ['Tell me about a time you went above and beyond.', 'Racontez une fois où vous êtes allé au-delà de ce qu’on attendait.'],
    [
      'They want to spot initiative, the people who fix things nobody asked them to fix.',
      'Ils cherchent l’initiative : ceux qui règlent des problèmes que personne ne leur a demandé de régler.',
    ],
    [
      ['Make clear it wasn’t your job, and why you did it anyway.', 'Montrez que ce n’était pas votre rôle, et pourquoi vous l’avez fait quand même.'],
      ['Quantify the impact: time saved, money earned, users helped.', 'Chiffrez l’impact : temps gagné, argent rapporté, utilisateurs aidés.'],
    ],
    { en: ['initiative', 'noticed', 'decided', 'saved', 'impact', 'result'], fr: ['initiative', 'remarque', 'decide', 'economise', 'impact', 'resultat'] },
  ),
  q(
    'beh-ambiguity',
    'behavioral',
    3,
    'star',
    ['Tell me about a time you made a decision without all the information.', 'Parlez-moi d’une décision prise sans avoir toutes les informations.'],
    [
      'Real work is messy. They want to see good judgment and how you manage risk.',
      'Le vrai travail est flou. Ils veulent voir votre jugement et votre gestion du risque.',
    ],
    [
      ['Explain how you weighed the risks and what you bet on.', 'Expliquez comment vous avez pesé les risques et sur quoi vous avez parié.'],
      ['Show how you made the decision reversible or tested it fast.', 'Montrez comment vous avez rendu la décision réversible ou testée rapidement.'],
    ],
    { en: ['risk', 'decided', 'data', 'tested', 'adjusted', 'result'], fr: ['risque', 'decide', 'donnees', 'teste', 'ajuste', 'resultat'] },
  ),
  q(
    'beh-priorities',
    'behavioral',
    2,
    'star',
    ['How do you handle competing priorities? Give an example.', 'Comment gérez-vous des priorités concurrentes ? Donnez un exemple.'],
    [
      'They want a method, not “I just work harder”.',
      'Ils veulent une méthode, pas « je travaille plus ».',
    ],
    [
      ['Name your method: impact vs effort, deadlines, asking your manager.', 'Nommez votre méthode : impact contre effort, échéances, arbitrage avec votre manager.'],
      ['Show you said “no” or “not now” to something, and how.', 'Montrez que vous avez su dire « non » ou « pas maintenant », et comment.'],
    ],
    { en: ['prioritize', 'impact', 'urgent', 'manager', 'deadline', 'result'], fr: ['priorise', 'impact', 'urgent', 'manager', 'echeance', 'resultat'] },
  ),
  q(
    'beh-team',
    'behavioral',
    1,
    'star',
    ['Tell me about your favorite team project.', 'Parlez-moi de votre projet d’équipe préféré.'],
    [
      'They’re listening for how you collaborate, and what role you naturally take.',
      'Ils écoutent comment vous collaborez, et quel rôle vous prenez naturellement.',
    ],
    [
      ['Balance “we” for the team and “I” for your specific part.', 'Équilibrez le « nous » pour l’équipe et le « je » pour votre contribution.'],
      ['Explain why it was your favorite. It reveals what you need to thrive.', 'Dites pourquoi c’était votre préféré : ça révèle ce dont vous avez besoin pour vous épanouir.'],
    ],
    { en: ['team', 'my role', 'together', 'result', 'learned'], fr: ['equipe', 'mon role', 'ensemble', 'resultat', 'appris'] },
  ),

  // ───────────── Strengths
  q(
    'str-strength',
    'strengths',
    1,
    'star',
    ['What’s your greatest strength?', 'Quelle est votre plus grande qualité ?'],
    [
      'They want one strength that matters for this role, with proof.',
      'Ils veulent une qualité utile pour ce poste, avec une preuve.',
    ],
    [
      ['One strength, not five. Pick the one that matters most for this job.', 'Une qualité, pas cinq. Choisissez celle qui compte le plus pour ce poste.'],
      ['Prove it with a quick story and a number.', 'Prouvez-la avec une courte histoire et un chiffre.'],
    ],
    { en: ['strength', 'example', 'for instance', 'result', 'helped'], fr: ['qualite', 'exemple', 'par exemple', 'resultat', 'aide'] },
  ),
  q(
    'str-weakness',
    'strengths',
    2,
    'free',
    ['What’s your biggest weakness?', 'Quel est votre plus grand défaut ?'],
    [
      'They’re testing self-awareness and honesty. “I’m a perfectionist” makes recruiters sigh.',
      'Ils testent votre lucidité et votre honnêteté. « Je suis perfectionniste » fait soupirer les recruteurs.',
    ],
    [
      ['Pick a real but non-critical weakness for this role.', 'Choisissez un vrai défaut, mais pas critique pour ce poste.'],
      ['Spend 70% of the answer on what you’re doing about it, and your progress.', 'Consacrez 70 % de la réponse à ce que vous faites pour progresser, et vos progrès.'],
    ],
    { en: ['working on', 'improve', 'learned', 'now', 'progress', 'feedback'], fr: ['travaille', 'ameliorer', 'appris', 'aujourd', 'progres', 'retour'] },
    {
      sample: [
        'Public speaking used to be a real weakness of mine. In meetings with senior leaders I’d over-prepare slides and then rush through them. Last year I joined a Toastmasters group and volunteered to present our team’s quarterly results. I’m not a natural yet, but my manager told me my last presentation was the clearest one of the quarter, and I now actually enjoy it.',
        'La prise de parole en public était un vrai point faible. En réunion avec la direction, je sur-préparais mes slides puis je les déroulais trop vite. L’an dernier, j’ai rejoint un club Toastmasters et je me suis porté volontaire pour présenter les résultats trimestriels de l’équipe. Je ne suis pas encore un orateur né, mais ma manager m’a dit que ma dernière présentation était la plus claire du trimestre, et aujourd’hui j’y prends même plaisir.',
      ],
    },
  ),
  q(
    'str-why-hire',
    'strengths',
    2,
    'list',
    ['Why should we hire you?', 'Pourquoi devrions-nous vous recruter ?'],
    [
      'Your closing pitch. Connect their needs to your proof, in under a minute.',
      'Votre pitch de conclusion. Reliez leurs besoins à vos preuves, en moins d’une minute.',
    ],
    [
      ['Restate their top 2–3 needs from the job post, then match each with proof.', 'Reprenez leurs 2 ou 3 besoins clés de l’offre, puis associez à chacun une preuve.'],
      ['End with enthusiasm. People hire people who want the job.', 'Terminez avec enthousiasme. On recrute ceux qui veulent vraiment le poste.'],
    ],
    { en: ['you need', 'experience', 'proven', 'result', 'excited'], fr: ['besoin', 'experience', 'prouve', 'resultat', 'envie'] },
  ),
  q(
    'str-learn-fast',
    'strengths',
    1,
    'star',
    ['How do you learn something new quickly?', 'Comment apprenez-vous rapidement quelque chose de nouveau ?'],
    [
      'Every job changes. They want to know you can ramp up without hand-holding.',
      'Tout poste évolue. Ils veulent savoir que vous montez en compétence sans qu’on vous tienne la main.',
    ],
    [
      ['Describe your method: docs, experts, practice, teaching it back.', 'Décrivez votre méthode : documentation, experts, pratique, le réexpliquer à d’autres.'],
      ['Use a real example with a time frame: “within two weeks I…”', 'Donnez un vrai exemple avec une durée : « en deux semaines, j’ai… »'],
    ],
    { en: ['learned', 'weeks', 'practice', 'asked', 'method'], fr: ['appris', 'semaines', 'pratique', 'demande', 'methode'] },
  ),
  q(
    'str-manager-improve',
    'strengths',
    2,
    'free',
    ['What would your last manager say you could improve?', 'Que dirait votre dernier manager sur ce que vous pourriez améliorer ?'],
    [
      'A sneaky version of the weakness question. They can call your manager, so be honest.',
      'Une version déguisée de la question du défaut. Ils peuvent appeler votre manager : soyez honnête.',
    ],
    [
      ['Quote real feedback you got, and show what you did about it.', 'Citez un vrai retour reçu, et montrez ce que vous en avez fait.'],
      ['Close with what that same manager would praise you for.', 'Terminez par ce que ce même manager saluerait chez vous.'],
    ],
    { en: ['feedback', 'improve', 'working on', 'progress', 'would say'], fr: ['retour', 'ameliorer', 'travaille', 'progres', 'dirait'] },
  ),

  // ───────────── Situational
  q(
    'sit-first-90',
    'situational',
    3,
    'list',
    ['What would you do in your first 90 days?', 'Que feriez-vous pendant vos 90 premiers jours ?'],
    [
      'They’re testing whether you understand the role and can plan without being told.',
      'Ils vérifient que vous comprenez le poste et savez planifier sans qu’on vous le dise.',
    ],
    [
      ['Use 30/60/90: listen and learn, then quick wins, then bigger bets.', 'Utilisez 30/60/90 : écouter et apprendre, puis des victoires rapides, puis des projets plus ambitieux.'],
      ['Name who you’d meet first and what you’d ask them.', 'Dites qui vous rencontreriez en premier et ce que vous leur demanderiez.'],
    ],
    { en: ['first', 'listen', 'learn', 'quick win', 'team', 'goals'], fr: ['premier', 'ecouter', 'apprendre', 'rapide', 'equipe', 'objectifs'] },
  ),
  q(
    'sit-disagree-manager',
    'situational',
    2,
    'free',
    ['What would you do if you disagreed with your manager’s decision?', 'Que feriez-vous si vous n’étiez pas d’accord avec une décision de votre manager ?'],
    [
      'They want “disagree and commit”: speak up respectfully, then support the decision.',
      'Ils attendent « exprimer son désaccord puis s’engager » : le dire avec respect, puis soutenir la décision.',
    ],
    [
      ['Say you’d raise it privately, with facts, and ask questions first.', 'Dites que vous en parleriez en privé, avec des faits, en posant d’abord des questions.'],
      ['Then commit fully once the decision is made.', 'Puis engagez-vous pleinement une fois la décision prise.'],
    ],
    { en: ['privately', 'understand', 'data', 'respect', 'commit', 'support'], fr: ['prive', 'comprendre', 'donnees', 'respect', 'engage', 'soutenir'] },
  ),
  q(
    'sit-overload',
    'situational',
    2,
    'free',
    ['What would you do if you had more work than you could handle?', 'Que feriez-vous si vous aviez plus de travail que vous ne pouvez en gérer ?'],
    [
      'They want to see you’ll prioritise and communicate early, not burn out silently.',
      'Ils veulent voir que vous priorisez et prévenez tôt, au lieu de vous épuiser en silence.',
    ],
    [
      ['List, prioritise by impact, then talk to your manager with a proposal.', 'Lister, prioriser par impact, puis aller voir votre manager avec une proposition.'],
      ['Add a real example if you have one.', 'Ajoutez un exemple réel si vous en avez un.'],
    ],
    { en: ['prioritize', 'manager', 'communicate', 'impact', 'early'], fr: ['prioriser', 'manager', 'communiquer', 'impact', 'tot'] },
  ),
  q(
    'sit-unethical',
    'situational',
    3,
    'free',
    ['What would you do if you saw a colleague doing something unethical?', 'Que feriez-vous si vous voyiez un collègue faire quelque chose de contraire à l’éthique ?'],
    [
      'They’re testing your integrity, and your judgment about how to escalate.',
      'Ils testent votre intégrité, et votre discernement sur la façon d’escalader.',
    ],
    [
      ['Show proportion: talk to them first if it’s minor, escalate if it’s serious.', 'Montrez de la mesure : en parler d’abord à la personne si c’est mineur, escalader si c’est grave.'],
      ['Mention company policy and the right channels.', 'Mentionnez la politique de l’entreprise et les bons canaux.'],
    ],
    { en: ['talk', 'policy', 'manager', 'report', 'integrity'], fr: ['parler', 'politique', 'manager', 'signaler', 'integrite'] },
  ),

  // ───────────── Salary
  q(
    'sal-expect',
    'salary',
    2,
    'free',
    ['What are your salary expectations?', 'Quelles sont vos prétentions salariales ?'],
    [
      'They want to know if you’re in budget. You want to avoid anchoring too low.',
      'Ils veulent savoir si vous êtes dans le budget. Vous voulez éviter de vous ancrer trop bas.',
    ],
    [
      ['Give a researched range, with your target at the bottom of it.', 'Donnez une fourchette documentée, avec votre objectif en bas de fourchette.'],
      ['Mention you’re looking at the full package, not just the base.', 'Précisez que vous regardez le package global, pas seulement le fixe.'],
    ],
    { en: ['range', 'research', 'market', 'package', 'flexible'], fr: ['fourchette', 'marche', 'package', 'flexible', 'remuneration'] },
    {
      sample: [
        'Based on my research for similar roles in Paris and my five years of experience, I’m looking at a range of 55 to 62k base. That said, I’m looking at the whole package (equity, remote days, learning budget) and I’m confident we’ll find something that works for both of us.',
        'D’après mes recherches sur des postes similaires à Paris et mes cinq ans d’expérience, je vise une fourchette de 55 à 62 k€ brut annuel. Cela dit, je regarde le package dans son ensemble (variable, télétravail, budget formation) et je suis confiant sur le fait qu’on trouvera un accord qui convient à tous les deux.',
      ],
    },
  ),
  q(
    'sal-current',
    'salary',
    3,
    'free',
    ['What’s your current salary?', 'Quel est votre salaire actuel ?'],
    [
      'Your current pay shouldn’t define your next one. Redirect politely.',
      'Votre salaire actuel ne doit pas définir le prochain. Réorientez poliment.',
    ],
    [
      ['Redirect to the value of this role: “I’d rather focus on what this position is worth.”', 'Ramenez à la valeur du poste : « Je préfère parler de ce que vaut ce poste. »'],
      ['Then share your expected range instead.', 'Puis partagez plutôt votre fourchette attendue.'],
    ],
    { en: ['range', 'role', 'value', 'market', 'expect'], fr: ['fourchette', 'poste', 'valeur', 'marche', 'attentes'] },
  ),
  q(
    'sal-low-offer',
    'salary',
    3,
    'free',
    ['Our budget is lower than your range. Does that work for you?', 'Notre budget est inférieur à votre fourchette. Est-ce que ça vous convient ?'],
    [
      'A classic pressure test. Stay warm, pause, and negotiate the package.',
      'Un test de pression classique. Restez chaleureux, marquez une pause, et négociez le package.',
    ],
    [
      ['Don’t answer instantly. Thank them, and restate your enthusiasm.', 'Ne répondez pas tout de suite. Remerciez, et redites votre enthousiasme.'],
      ['Explore other levers: sign-on bonus, review in 6 months, extra days off.', 'Explorez d’autres leviers : prime d’arrivée, revue à 6 mois, jours de congé.'],
    ],
    { en: ['excited', 'flexible', 'bonus', 'review', 'package'], fr: ['enthousiaste', 'flexible', 'prime', 'revue', 'package'] },
  ),

  // ───────────── Closing
  q(
    'clo-questions',
    'closing',
    1,
    'list',
    ['Do you have any questions for us?', 'Avez-vous des questions ?'],
    [
      '“No” is the wrong answer. Good questions show curiosity and seriousness.',
      '« Non » est la mauvaise réponse. De bonnes questions montrent votre curiosité et votre sérieux.',
    ],
    [
      ['Ask about success: “What would make someone great in this role after 6 months?”', 'Questionnez la réussite : « À quoi reconnaît-on quelqu’un d’excellent à ce poste après 6 mois ? »'],
      ['Ask the interviewer something personal: “What do you enjoy most about working here?”', 'Posez une question personnelle : « Qu’est-ce que vous préférez dans votre travail ici ? »'],
    ],
    { en: ['what', 'how', 'team', 'success', 'challenge'], fr: ['quel', 'comment', 'equipe', 'reussite', 'defi'] },
  ),
  q(
    'clo-anything-else',
    'closing',
    1,
    'free',
    ['Is there anything else you’d like us to know?', 'Y a-t-il autre chose que vous aimeriez ajouter ?'],
    [
      'A gift: your chance to land one last strength or fix a shaky answer.',
      'Un cadeau : votre chance de placer un dernier atout ou de rattraper une réponse bancale.',
    ],
    [
      ['Recap your top reason they should pick you in two sentences.', 'Résumez en deux phrases la raison principale de vous choisir.'],
      ['Or briefly fix an earlier answer you didn’t nail.', 'Ou complétez brièvement une réponse précédente ratée.'],
    ],
    { en: ['excited', 'strength', 'add', 'experience'], fr: ['enthousiaste', 'atout', 'ajouter', 'experience'] },
  ),
  q(
    'clo-other-interviews',
    'closing',
    2,
    'free',
    ['Are you interviewing anywhere else?', 'Êtes-vous en process ailleurs ?'],
    [
      'They’re gauging urgency and how in-demand you are. Be honest but keep the focus on them.',
      'Ils mesurent l’urgence et votre attractivité. Soyez honnête, mais gardez le focus sur eux.',
    ],
    [
      ['Say yes if true, without naming companies.', 'Dites oui si c’est vrai, sans citer d’entreprises.'],
      ['Add that this role is your top choice, and why.', 'Ajoutez que ce poste est votre premier choix, et pourquoi.'],
    ],
    { en: ['yes', 'priority', 'top choice', 'because'], fr: ['oui', 'priorite', 'premier choix', 'parce'] },
  ),

  // ───────────── Role-specific
  q(
    'role-tech-project',
    'role',
    2,
    'star',
    ['Tell me about a technically complex project you’re proud of.', 'Parlez-moi d’un projet techniquement complexe dont vous êtes fier.'],
    ['They want depth, trade-offs and clear communication of complex ideas.', 'Ils veulent de la profondeur, des arbitrages et une explication claire de sujets complexes.'],
    [
      ['Explain the hardest trade-off you made and why.', 'Expliquez l’arbitrage le plus difficile et pourquoi vous l’avez fait.'],
      ['Adapt the jargon level to who’s listening.', 'Adaptez le niveau de jargon à votre interlocuteur.'],
    ],
    { en: ['architecture', 'trade-off', 'performance', 'scale', 'result'], fr: ['architecture', 'compromis', 'performance', 'echelle', 'resultat'] },
    { roles: ['tech'] },
  ),
  q(
    'role-tech-quality',
    'role',
    2,
    'list',
    ['How do you make sure your code is high quality?', 'Comment garantissez-vous la qualité de votre code ?'],
    ['They’re checking your habits: tests, reviews, monitoring, ownership.', 'Ils vérifient vos habitudes : tests, revues, monitoring, responsabilité.'],
    [
      ['Mention tests, code review and how you learn from incidents.', 'Mentionnez les tests, la code review et ce que vous tirez des incidents.'],
      ['Show you balance quality with shipping speed.', 'Montrez que vous équilibrez qualité et vitesse de livraison.'],
    ],
    { en: ['tests', 'review', 'monitoring', 'refactor', 'incident'], fr: ['tests', 'revue', 'monitoring', 'refactor', 'incident'] },
    { roles: ['tech'] },
  ),
  q(
    'role-product-prioritize',
    'role',
    2,
    'list',
    ['How do you decide what to build next?', 'Comment décidez-vous de ce qu’il faut construire ensuite ?'],
    ['They want a framework anchored in users, data and business goals.', 'Ils veulent un cadre ancré dans les utilisateurs, les données et les objectifs business.'],
    [
      ['Name a framework (RICE, impact/effort) but show judgment beyond it.', 'Citez un cadre (RICE, impact/effort) mais montrez du jugement au-delà.'],
      ['Use a real example of something you said no to.', 'Donnez un exemple réel de quelque chose auquel vous avez dit non.'],
    ],
    { en: ['users', 'data', 'impact', 'goals', 'effort'], fr: ['utilisateurs', 'donnees', 'impact', 'objectifs', 'effort'] },
    { roles: ['product'] },
  ),
  q(
    'role-product-improve',
    'role',
    2,
    'list',
    ['Pick a product you love. How would you improve it?', 'Choisissez un produit que vous aimez. Comment l’amélioreriez-vous ?'],
    ['A product sense test: users, problems, solutions, and how you’d measure success.', 'Un test de sens produit : utilisateurs, problèmes, solutions, et mesure du succès.'],
    [
      ['Start with who the user is and their pain, before any feature.', 'Commencez par l’utilisateur et son problème, avant toute fonctionnalité.'],
      ['End with the metric you’d watch.', 'Terminez par l’indicateur que vous suivriez.'],
    ],
    { en: ['users', 'problem', 'metric', 'solution', 'measure'], fr: ['utilisateurs', 'probleme', 'indicateur', 'solution', 'mesurer'] },
    { roles: ['product'] },
  ),
  q(
    'role-design-process',
    'role',
    1,
    'list',
    ['Walk me through your design process.', 'Décrivez-moi votre processus de design.'],
    ['They want to see you design for real users and real constraints, not just pixels.', 'Ils veulent voir que vous concevez pour de vrais utilisateurs et de vraies contraintes, pas juste des pixels.'],
    [
      ['Tell it through one project rather than an abstract process.', 'Racontez-le à travers un projet plutôt qu’un processus abstrait.'],
      ['Show where research changed your mind.', 'Montrez où la recherche vous a fait changer d’avis.'],
    ],
    { en: ['research', 'users', 'prototype', 'test', 'iterate'], fr: ['recherche', 'utilisateurs', 'prototype', 'test', 'iterer'] },
    { roles: ['design'] },
  ),
  q(
    'role-design-research',
    'role',
    2,
    'star',
    ['Tell me about a time user research changed your design.', 'Racontez une fois où la recherche utilisateur a changé votre design.'],
    ['They’re checking you have ego-free design habits.', 'Ils vérifient que vous concevez sans ego.'],
    [
      ['Describe your first idea honestly, then what the users revealed.', 'Décrivez honnêtement votre première idée, puis ce que les utilisateurs ont révélé.'],
      ['Quantify the improvement after the change.', 'Chiffrez l’amélioration après le changement.'],
    ],
    { en: ['users', 'interviews', 'test', 'changed', 'result'], fr: ['utilisateurs', 'entretiens', 'test', 'change', 'resultat'] },
    { roles: ['design'] },
  ),
  q(
    'role-marketing-campaign',
    'role',
    2,
    'star',
    ['Tell me about a campaign you ran and how you measured it.', 'Parlez-moi d’une campagne que vous avez menée et de sa mesure.'],
    ['They want creativity backed by numbers.', 'Ils veulent de la créativité appuyée par des chiffres.'],
    [
      ['State the goal and the KPI before the creative idea.', 'Donnez l’objectif et le KPI avant l’idée créative.'],
      ['Share what you’d do differently next time.', 'Dites ce que vous feriez différemment la prochaine fois.'],
    ],
    { en: ['goal', 'kpi', 'conversion', 'budget', 'result'], fr: ['objectif', 'kpi', 'conversion', 'budget', 'resultat'] },
    { roles: ['marketing'] },
  ),
  q(
    'role-marketing-budget',
    'role',
    3,
    'list',
    ['How would you grow our product with a small budget?', 'Comment feriez-vous grandir notre produit avec un petit budget ?'],
    ['They want scrappy, testable ideas tailored to their product.', 'Ils veulent des idées malines, testables et adaptées à leur produit.'],
    [
      ['Show you studied their audience and current channels.', 'Montrez que vous avez étudié leur audience et leurs canaux actuels.'],
      ['Propose 2–3 cheap experiments and how you’d measure them.', 'Proposez 2 ou 3 expériences peu coûteuses et leur mesure.'],
    ],
    { en: ['audience', 'test', 'channel', 'community', 'measure'], fr: ['audience', 'tester', 'canal', 'communaute', 'mesurer'] },
    { roles: ['marketing'] },
  ),
  q(
    'role-sales-pen',
    'role',
    2,
    'free',
    ['Sell me this pen.', 'Vendez-moi ce stylo.'],
    ['The trick: don’t pitch features. Ask questions and uncover a need first.', 'L’astuce : ne vantez pas les caractéristiques. Posez des questions pour découvrir un besoin d’abord.'],
    [
      ['Open with questions: “When did you last sign something important?”', 'Commencez par des questions : « Quand avez-vous signé quelque chose d’important pour la dernière fois ? »'],
      ['Tie the pen to their need, then ask for the close.', 'Reliez le stylo à leur besoin, puis demandez la vente.'],
    ],
    { en: ['need', 'when', 'how', 'imagine', 'deal'], fr: ['besoin', 'quand', 'comment', 'imaginez', 'affaire'] },
    { roles: ['sales'] },
  ),
  q(
    'role-sales-lost',
    'role',
    2,
    'star',
    ['Tell me about a deal you lost. What did you learn?', 'Parlez-moi d’une vente perdue. Qu’en avez-vous appris ?'],
    ['They want resilience and a learning loop, not excuses.', 'Ils veulent de la résilience et une capacité d’apprentissage, pas des excuses.'],
    [
      ['Own your part, even if the client was tough.', 'Assumez votre part, même si le client était difficile.'],
      ['Show the change you made, and a later win because of it.', 'Montrez ce que vous avez changé, et une victoire ensuite grâce à ça.'],
    ],
    { en: ['lost', 'learned', 'changed', 'pipeline', 'won'], fr: ['perdu', 'appris', 'change', 'pipeline', 'gagne'] },
    { roles: ['sales'] },
  ),
  q(
    'role-finance-analysis',
    'role',
    2,
    'star',
    ['Walk me through an analysis you’re proud of.', 'Présentez-moi une analyse dont vous êtes fier.'],
    ['They want rigor, and the ability to turn numbers into a decision.', 'Ils veulent de la rigueur, et la capacité à transformer des chiffres en décision.'],
    [
      ['Lead with the decision your analysis drove.', 'Commencez par la décision que votre analyse a permise.'],
      ['Mention one assumption you stress-tested.', 'Mentionnez une hypothèse que vous avez mise à l’épreuve.'],
    ],
    { en: ['model', 'assumption', 'decision', 'data', 'impact'], fr: ['modele', 'hypothese', 'decision', 'donnees', 'impact'] },
    { roles: ['finance'] },
  ),
  q(
    'role-finance-estimate',
    'role',
    3,
    'list',
    ['How many coffee shops are there in Paris?', 'Combien y a-t-il de cafés à Paris ?'],
    ['A market-sizing case: they grade structure and clear assumptions, not the exact number.', 'Un cas d’estimation : ils notent la structure et la clarté des hypothèses, pas le chiffre exact.'],
    [
      ['Say your structure out loud before calculating.', 'Annoncez votre structure à voix haute avant de calculer.'],
      ['Round numbers freely and sanity-check the final answer.', 'Arrondissez sans crainte et vérifiez la cohérence du résultat.'],
    ],
    { en: ['population', 'assume', 'per day', 'estimate', 'check'], fr: ['population', 'hypothese', 'par jour', 'estimation', 'verifier'] },
    { roles: ['finance'] },
  ),
  q(
    'role-ops-process',
    'role',
    2,
    'star',
    ['Tell me about a process you improved.', 'Parlez-moi d’un processus que vous avez amélioré.'],
    ['They want measurable efficiency and how you brought people along.', 'Ils veulent une efficacité mesurable et la façon dont vous avez embarqué les gens.'],
    [
      ['Give the before/after numbers: hours, errors, costs.', 'Donnez les chiffres avant/après : heures, erreurs, coûts.'],
      ['Explain how you got people to adopt the change.', 'Expliquez comment vous avez fait adopter le changement.'],
    ],
    { en: ['process', 'reduced', 'hours', 'adopted', 'result'], fr: ['processus', 'reduit', 'heures', 'adopte', 'resultat'] },
    { roles: ['ops'] },
  ),
  q(
    'role-ops-underperform',
    'role',
    3,
    'star',
    ['How do you handle a team member who’s underperforming?', 'Comment gérez-vous un membre de l’équipe en difficulté ?'],
    ['They want empathy first, then clarity and follow-through.', 'Ils veulent de l’empathie d’abord, puis de la clarté et du suivi.'],
    [
      ['Start by understanding the cause before judging.', 'Commencez par comprendre la cause avant de juger.'],
      ['Set clear expectations and a follow-up date.', 'Fixez des attentes claires et une date de suivi.'],
    ],
    { en: ['listened', 'expectations', 'support', 'follow-up', 'improved'], fr: ['ecoute', 'attentes', 'soutien', 'suivi', 'ameliore'] },
    { roles: ['ops'] },
  ),
  q(
    'role-health-pressure',
    'role',
    2,
    'star',
    ['Tell me about a time you stayed calm under pressure with a patient.', 'Racontez une fois où vous êtes resté calme sous pression avec un patient.'],
    ['They’re looking for composure, empathy and safe practice.', 'Ils cherchent du sang-froid, de l’empathie et une pratique sûre.'],
    [
      ['Describe the steps you followed to keep everyone safe.', 'Décrivez les étapes suivies pour garantir la sécurité de tous.'],
      ['Show how you reassured the patient or family.', 'Montrez comment vous avez rassuré le patient ou la famille.'],
    ],
    { en: ['calm', 'patient', 'safety', 'team', 'reassured'], fr: ['calme', 'patient', 'securite', 'equipe', 'rassure'] },
    { roles: ['health'] },
  ),
  q(
    'role-health-disagree',
    'role',
    3,
    'star',
    ['How do you handle a disagreement about a care plan?', 'Comment gérez-vous un désaccord sur un plan de soins ?'],
    ['They want patient-first thinking and respectful collaboration.', 'Ils veulent une approche centrée sur le patient et une collaboration respectueuse.'],
    [
      ['Anchor on the patient’s wellbeing and the evidence.', 'Appuyez-vous sur le bien-être du patient et les preuves.'],
      ['Show how you escalated through the right channel.', 'Montrez comment vous êtes passé par le bon canal.'],
    ],
    { en: ['patient', 'evidence', 'team', 'discussed', 'outcome'], fr: ['patient', 'preuves', 'equipe', 'discute', 'resultat'] },
    { roles: ['health'] },
  ),
  q(
    'role-edu-motivation',
    'role',
    2,
    'star',
    ['How do you engage a student who has lost motivation?', 'Comment remotivez-vous un élève qui a décroché ?'],
    ['They want empathy, creativity and high expectations.', 'Ils veulent de l’empathie, de la créativité et de l’exigence.'],
    [
      ['Start with a real student story (anonymised).', 'Partez d’une histoire réelle (anonymisée).'],
      ['Explain what you changed, and how the student responded.', 'Expliquez ce que vous avez changé, et la réaction de l’élève.'],
    ],
    { en: ['student', 'listened', 'interest', 'progress', 'result'], fr: ['eleve', 'ecoute', 'interet', 'progres', 'resultat'] },
    { roles: ['education'] },
  ),
  q(
    'role-edu-lesson',
    'role',
    2,
    'star',
    ['Tell me about a lesson that didn’t go as planned.', 'Racontez un cours qui ne s’est pas passé comme prévu.'],
    ['They want reflection and adaptability in the moment.', 'Ils veulent de la réflexion et de l’adaptabilité sur le moment.'],
    [
      ['Show how you adapted on the spot.', 'Montrez comment vous vous êtes adapté sur le moment.'],
      ['Share what you changed in the next lesson.', 'Dites ce que vous avez changé au cours suivant.'],
    ],
    { en: ['adapted', 'students', 'learned', 'next', 'changed'], fr: ['adapte', 'eleves', 'appris', 'suivant', 'change'] },
    { roles: ['education'] },
  ),
];

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map((x) => [x.id, x]));

export function questionsFor(role: Role | null | undefined): Question[] {
  return QUESTIONS.filter((x) => !x.roles || (role && x.roles.includes(role)));
}
