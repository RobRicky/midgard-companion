import { NextResponse } from 'next/server';

interface RuleItem {
  keywords: string[];
  source: string;
  ruling: string;
  reasoning: string;
}

const RULES_DB: RuleItem[] = [
  {
    keywords: ['zero dice', '0 dice', 'no dice', 'empty combat', 'bluff'],
    source: '[Official BGG Designer Ruling - Ole Steiness]',
    ruling: 'Yes, you may legally place a worker on any combat space and assign zero Viking Warrior dice to it in Phase 3.',
    reasoning: 'Combat immediately fails in Phase 4 with no dice rolled, no damage dealt, and no rewards granted. Permitted because worker placements cannot be undone.'
  },
  {
    keywords: ['beg', 'begging', 'illegal', 'cannot pay', 'no money'],
    source: '[Official Rulebook - Page 11]',
    ruling: 'If you place a worker on an action space you cannot afford or cannot execute, your worker must Beg.',
    reasoning: 'Place your worker on your player board instead; you immediately gain 1 Food and take 1 Blame token.'
  },
  {
    keywords: ['dice limit', 'warrior limit', 'maximum dice', '8 dice'],
    source: '[Official Rulebook - Page 7]',
    ruling: 'You may never possess more than 8 Viking Warrior dice in your personal reserve at any time.',
    reasoning: 'If an action grants dice that would exceed 8, you choose which to keep and discard the excess immediately.'
  },
  {
    keywords: ['destiny', 'destiny cards', 'solo destiny'],
    source: '[Solo Automa Community Consensus - BGG]',
    ruling: 'Destiny cards use threshold scoring in solo mode rather than comparative majority against an opponent.',
    reasoning: 'Possessing 3 or more of the required item awards full printed Glory; possessing 1 or 2 awards partial Glory; 0 yields 0 Glory.'
  },
  {
    keywords: ['starve', 'food', 'starvation', 'feed', 'distant shores'],
    source: '[Official Rulebook - Page 14]',
    ruling: 'Warriors who are not fed prior to combat on Distant Shores starve immediately and are returned to the supply before battle.',
    reasoning: 'Ports 1 & 2 require 1 Food per 2 Warriors; Ports 3 & 4 require 1 Food per 1 Warrior. Starved warriors cannot fight.'
  },
  {
    keywords: ['troll', 'blame', 'pass blame', 'undefeated'],
    source: '[Official Rulebook - Page 13]',
    ruling: 'Slaying the Troll discards 1 Blame from yourself and gives 1 Blame to an opponent (or gives 1 Blame to the player if killed by the Automa).',
    reasoning: 'If the Troll is undefeated at clean-up, EVERY player receives 1 Blame token.'
  }
];

export async function POST(req: Request) {
  const { question } = await req.json();
  const lower = (question || '').toLowerCase();

  let match = RULES_DB[0];
  let maxScore = -1;

  for (const item of RULES_DB) {
    let score = 0;
    for (const kw of item.keywords) {
      if (lower.includes(kw)) score += 2;
    }
    if (score > maxScore) {
      maxScore = score;
      match = item;
    }
  }

  if (maxScore <= 0) {
    return NextResponse.json({
      source: '[General Flow - Champions of Midgard]',
      ruling: 'Action resolves clockwise during Phase 2; combat resolves strictly in order: Hunting, Troll, Draugr, then Distant Shores.',
      reasoning: 'For edge cases, search terms like "zero dice", "begging", "destiny", "dice limit", or "starve".'
    });
  }

  return NextResponse.json({
    source: match.source,
    ruling: match.ruling,
    reasoning: match.reasoning
  });
}
