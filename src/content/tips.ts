import type { Localized } from './types';

export type TipSection = {
  heading?: Localized;
  body?: Localized;
  bullets?: Localized[];
  bunny?: Localized;
};

export type Tip = {
  id: string;
  emoji: string;
  color: string;
  phase: 'before' | 'during' | 'after';
  minutes: number;
  title: Localized;
  subtitle: Localized;
  sections: TipSection[];
  template?: Localized;
};

const L = (en: string, fr: string): Localized => ({ en, fr });

export const PHASES = {
  before: L('Before the interview', 'Avant l’entretien'),
  during: L('In the room', 'Pendant l’entretien'),
  after: L('After', 'Après'),
};

export const TIPS: Tip[] = [
  {
    id: 'star',
    emoji: '⭐️',
    color: '#5B5FEF',
    phase: 'before',
    minutes: 3,
    title: L('The STAR method', 'La méthode STAR'),
    subtitle: L('Turn any experience into a story recruiters remember', 'Transformez n’importe quelle expérience en histoire mémorable'),
    sections: [
      {
        body: L(
          'Whenever you hear “Tell me about a time…”, the interviewer wants a story, not an opinion. STAR gives that story a spine so you never ramble.',
          'Dès que vous entendez « Racontez-moi une fois où… », le recruteur veut une histoire, pas une opinion. STAR donne une colonne vertébrale à cette histoire pour ne jamais vous perdre.',
        ),
      },
      {
        heading: L('The four beats', 'Les quatre temps'),
        bullets: [
          L('Situation: set the scene in one or two sentences. Where, when, what was at stake.', 'Situation : posez le décor en une ou deux phrases. Où, quand, quel enjeu.'),
          L('Task: what you specifically had to achieve.', 'Tâche : ce que vous deviez précisément accomplir.'),
          L('Action: what YOU did, step by step. This is 60% of your answer.', 'Action : ce que VOUS avez fait, étape par étape. C’est 60 % de votre réponse.'),
          L('Result: the outcome, ideally with a number, plus what you learned.', 'Résultat : l’issue, idéalement chiffrée, et ce que vous en avez retenu.'),
        ],
      },
      {
        bunny: L(
          'Say “I”, not “we”, when describing actions. Recruiters hire you, not your team!',
          'Dites « je », pas « nous », quand vous décrivez vos actions. C’est vous qu’on recrute, pas votre équipe !',
        ),
      },
      {
        heading: L('Build your story bank', 'Construisez votre banque d’histoires'),
        body: L(
          'Prepare 5 stories that cover most questions: a success, a failure, a conflict, a leadership moment, and a time you learned fast. One good story can answer five different questions.',
          'Préparez 5 histoires qui couvrent la plupart des questions : une réussite, un échec, un conflit, un moment de leadership, et une fois où vous avez appris vite. Une bonne histoire répond à cinq questions différentes.',
        ),
      },
    ],
  },
  {
    id: 'tell-me',
    emoji: '👋',
    color: '#FF7A1A',
    phase: 'before',
    minutes: 2,
    title: L('Nail “Tell me about yourself”', 'Réussir « Parlez-moi de vous »'),
    subtitle: L('The 90-second opener that sets the tone', 'L’ouverture de 90 secondes qui donne le ton'),
    sections: [
      {
        body: L(
          'It’s almost always the first question, and first impressions stick. Treat it like a movie trailer: short, exciting, and pointing at the job.',
          'C’est presque toujours la première question, et la première impression compte. Traitez-la comme une bande-annonce : courte, captivante, et tournée vers le poste.',
        ),
      },
      {
        heading: L('Present → Past → Future', 'Présent → Passé → Futur'),
        bullets: [
          L('Present: your current role and one impressive result.', 'Présent : votre poste actuel et un résultat marquant.'),
          L('Past: the 1–2 experiences that got you here.', 'Passé : les 1 ou 2 expériences qui vous ont mené ici.'),
          L('Future: why this role is the natural next step.', 'Futur : pourquoi ce poste est la suite logique.'),
        ],
      },
      {
        bunny: L('Practice it out loud until it feels like a conversation, not a recitation.', 'Entraînez-vous à voix haute jusqu’à ce que ça sonne comme une conversation, pas une récitation.'),
      },
    ],
  },
  {
    id: 'research',
    emoji: '🔎',
    color: '#3DA9FC',
    phase: 'before',
    minutes: 3,
    title: L('Research a company in 20 minutes', 'Étudier une entreprise en 20 minutes'),
    subtitle: L('Sound like an insider, without the all-nighter', 'Parlez comme un initié, sans nuit blanche'),
    sections: [
      {
        heading: L('Your 20-minute sprint', 'Votre sprint de 20 minutes'),
        bullets: [
          L('5 min: use their product, or read their homepage like a customer.', '5 min : utilisez leur produit, ou lisez leur site comme un client.'),
          L('5 min: scan their last 3 news items or blog posts.', '5 min : parcourez leurs 3 dernières actualités ou articles.'),
          L('5 min: look up your interviewers on LinkedIn.', '5 min : regardez le profil LinkedIn de vos interlocuteurs.'),
          L('5 min: write 3 things you admire and 1 question you’re curious about.', '5 min : notez 3 choses que vous admirez et 1 question qui vous intrigue.'),
        ],
      },
      {
        bunny: L(
          'Mentioning one specific detail (“I loved your spring launch”) beats ten generic compliments.',
          'Citer un détail précis (« j’ai adoré votre lancement du printemps ») vaut mieux que dix compliments génériques.',
        ),
      },
    ],
  },
  {
    id: 'weakness',
    emoji: '🪞',
    color: '#2FBF71',
    phase: 'before',
    minutes: 2,
    title: L('The weakness question, solved', 'La question du défaut, résolue'),
    subtitle: L('Honest, self-aware, and still impressive', 'Honnête, lucide, et quand même convaincant'),
    sections: [
      {
        body: L(
          '“I’m a perfectionist” is the answer recruiters hear most, and believe least. They want proof that you know yourself and keep improving.',
          '« Je suis perfectionniste » est la réponse la plus entendue, et la moins crue. Ils veulent la preuve que vous vous connaissez et que vous progressez.',
        ),
      },
      {
        heading: L('The formula', 'La formule'),
        bullets: [
          L('A real weakness that isn’t critical for this role.', 'Un vrai défaut, non critique pour ce poste.'),
          L('A moment it cost you something.', 'Un moment où il vous a coûté quelque chose.'),
          L('What you’re actively doing about it.', 'Ce que vous faites activement pour y remédier.'),
          L('Evidence of progress.', 'La preuve de vos progrès.'),
        ],
      },
    ],
  },
  {
    id: 'nerves',
    emoji: '🫁',
    color: '#14B8A6',
    phase: 'during',
    minutes: 2,
    title: L('Calm your nerves in 60 seconds', 'Calmer son stress en 60 secondes'),
    subtitle: L('A breathing trick used by pilots and athletes', 'Une technique de respiration utilisée par les pilotes et les athlètes'),
    sections: [
      {
        heading: L('Box breathing', 'La respiration carrée'),
        bullets: [
          L('Breathe in for 4 seconds.', 'Inspirez pendant 4 secondes.'),
          L('Hold for 4 seconds.', 'Bloquez 4 secondes.'),
          L('Breathe out for 4 seconds.', 'Expirez pendant 4 secondes.'),
          L('Hold for 4 seconds. Repeat 4 times.', 'Bloquez 4 secondes. Répétez 4 fois.'),
        ],
      },
      {
        bunny: L(
          'Nervous energy and excitement feel the same in your body. Tell yourself “I’m excited”. It actually works!',
          'Le trac et l’excitation se ressentent pareil dans le corps. Dites-vous « je suis enthousiaste ». Ça marche vraiment !',
        ),
      },
      {
        heading: L('If you blank', 'En cas de trou noir'),
        body: L(
          'It’s fine to say: “Great question. Let me take a second to think.” Silence feels long to you, but it looks thoughtful to them.',
          'Vous pouvez dire : « Bonne question, laissez-moi une seconde pour réfléchir. » Le silence vous semble long, mais il paraît réfléchi pour eux.',
        ),
      },
    ],
  },
  {
    id: 'body-language',
    emoji: '🧍',
    color: '#FF5C8A',
    phase: 'during',
    minutes: 2,
    title: L('Body language & video calls', 'Langage corporel et visio'),
    subtitle: L('Look confident even if you don’t feel it', 'Avoir l’air confiant, même sans l’être'),
    sections: [
      {
        heading: L('In person', 'En personne'),
        bullets: [
          L('Firm handshake, eye contact, then smile.', 'Poignée de main franche, regard, puis sourire.'),
          L('Sit tall, leaning slightly forward.', 'Asseyez-vous droit, légèrement penché en avant.'),
          L('Keep your hands visible; use them when you talk.', 'Gardez les mains visibles et utilisez-les en parlant.'),
        ],
      },
      {
        heading: L('On video', 'En visio'),
        bullets: [
          L('Camera at eye level, light in front of you.', 'Caméra à hauteur des yeux, lumière face à vous.'),
          L('Look at the lens when you make a key point.', 'Regardez l’objectif quand vous faites passer un point clé.'),
          L('Put a sticky note with your 3 key stories next to the camera.', 'Collez un post-it avec vos 3 histoires clés à côté de la caméra.'),
        ],
      },
    ],
  },
  {
    id: 'questions-to-ask',
    emoji: '🙋',
    color: '#A855F7',
    phase: 'during',
    minutes: 2,
    title: L('Smart questions to ask them', 'Les bonnes questions à poser'),
    subtitle: L('Turn the last 5 minutes into your best moment', 'Transformez les 5 dernières minutes en votre meilleur moment'),
    sections: [
      {
        heading: L('Our favorites', 'Nos préférées'),
        bullets: [
          L('“What would make someone exceptional in this role after six months?”', '« Qu’est-ce qui rendrait quelqu’un excellent à ce poste après six mois ? »'),
          L('“What’s the biggest challenge the team is facing right now?”', '« Quel est le plus grand défi de l’équipe en ce moment ? »'),
          L('“What do you enjoy most about working here?”', '« Qu’est-ce que vous préférez dans votre travail ici ? »'),
          L('“Is there anything in my background that makes you hesitate?”', '« Y a-t-il quelque chose dans mon parcours qui vous fait hésiter ? »'),
        ],
      },
      {
        bunny: L(
          'That last one is bold, but it lets you clear up a doubt while you’re still in the room.',
          'La dernière est audacieuse, mais elle vous permet de lever un doute tant que vous êtes encore là.',
        ),
      },
    ],
  },
  {
    id: 'salary',
    emoji: '💸',
    color: '#FFB800',
    phase: 'during',
    minutes: 3,
    title: L('Negotiate your salary', 'Négocier son salaire'),
    subtitle: L('Calm, prepared, and never the first to blink', 'Calme, préparé, et jamais le premier à céder'),
    sections: [
      {
        heading: L('Before the call', 'Avant l’appel'),
        bullets: [
          L('Research the market range for this role, level and city.', 'Renseignez-vous sur la fourchette du marché pour ce poste, ce niveau et cette ville.'),
          L('Decide your walk-away number, and keep it private.', 'Fixez votre seuil minimum, et gardez-le pour vous.'),
        ],
      },
      {
        heading: L('During', 'Pendant'),
        bullets: [
          L('Give a range, with your real target at the bottom.', 'Donnez une fourchette, avec votre vrai objectif en bas.'),
          L('After you say a number, stop talking. Silence is your friend.', 'Après avoir donné un chiffre, taisez-vous. Le silence est votre allié.'),
          L('Negotiate the package: bonus, remote days, title, start date.', 'Négociez le package : variable, télétravail, intitulé, date de début.'),
        ],
      },
    ],
  },
  {
    id: 'day-before',
    emoji: '✅',
    color: '#2FBF71',
    phase: 'before',
    minutes: 1,
    title: L('The day-before checklist', 'La checklist de la veille'),
    subtitle: L('Sleep well, knowing nothing is left to chance', 'Dormez bien, rien n’est laissé au hasard'),
    sections: [
      {
        bullets: [
          L('Re-read the job description and highlight 3 key needs.', 'Relisez l’offre et surlignez 3 besoins clés.'),
          L('Rehearse your 5 stories out loud, once each.', 'Répétez vos 5 histoires à voix haute, une fois chacune.'),
          L('Prepare 3 questions to ask them.', 'Préparez 3 questions à leur poser.'),
          L('Plan your route or test your video setup.', 'Prévoyez votre trajet ou testez votre installation visio.'),
          L('Lay out your outfit, and charge your phone.', 'Préparez votre tenue et chargez votre téléphone.'),
          L('Stop preparing by 9 pm. Rest is preparation too.', 'Arrêtez de réviser à 21 h. Le repos fait partie de la préparation.'),
        ],
      },
    ],
  },
  {
    id: 'thank-you',
    emoji: '💌',
    color: '#FF7A1A',
    phase: 'after',
    minutes: 2,
    title: L('The perfect thank-you email', 'L’e-mail de remerciement parfait'),
    subtitle: L('Send it within 24 hours. Few candidates do.', 'À envoyer sous 24 h. Peu de candidats le font.'),
    sections: [
      {
        body: L(
          'A short, specific thank-you note keeps you top of mind and shows professionalism. Keep it to five sentences, and mention one moment from the conversation.',
          'Un mot de remerciement court et précis vous garde en tête et montre votre professionnalisme. Cinq phrases maximum, avec un moment précis de l’échange.',
        ),
      },
      {
        bunny: L('Tap “Copy template” below and fill in the blanks!', 'Touchez « Copier le modèle » ci-dessous et complétez les blancs !'),
      },
    ],
    template: L(
      'Subject: Thank you, [Role] interview\n\nHi [Name],\n\nThank you for taking the time to talk with me today about the [Role] position. I really enjoyed our conversation about [specific topic], and it made me even more excited about the chance to [what you would do].\n\nIf there’s anything else I can share, I’d be happy to.\n\nBest,\n[Your name]',
      'Objet : Merci pour notre échange, poste de [Poste]\n\nBonjour [Prénom],\n\nMerci d’avoir pris le temps d’échanger avec moi aujourd’hui au sujet du poste de [Poste]. J’ai beaucoup apprécié notre discussion sur [sujet précis], qui a renforcé mon envie de [ce que vous feriez].\n\nJe reste à votre disposition pour toute information complémentaire.\n\nBien cordialement,\n[Votre nom]',
    ),
  },
  {
    id: 'rejection',
    emoji: '🌱',
    color: '#14B8A6',
    phase: 'after',
    minutes: 2,
    title: L('Bounce back from a “no”', 'Rebondir après un « non »'),
    subtitle: L('Every rejection is free coaching', 'Chaque refus est un coaching gratuit'),
    sections: [
      {
        bullets: [
          L('Reply graciously. People remember, and roles reopen.', 'Répondez avec élégance. Les gens s’en souviennent, et les postes se rouvrent.'),
          L('Ask for one piece of feedback.', 'Demandez un retour, un seul.'),
          L('Write down the question that felt hardest, and practice it here.', 'Notez la question la plus difficile, et entraînez-vous dessus ici.'),
        ],
      },
      {
        bunny: L('You only need one yes. Every interview makes you sharper for the next. 🥕', 'Il suffit d’un seul oui. Chaque entretien vous affûte pour le suivant. 🥕'),
      },
    ],
  },
];

export const TIP_BY_ID: Record<string, Tip> = Object.fromEntries(TIPS.map((t) => [t.id, t]));
