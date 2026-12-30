'use client';

import React, { useState } from 'react';

type Difficulty = 'THRALL' | 'WARRIOR' | 'JARL';

interface AutomaCard {
  id: string;
  tier: 1 | 2 | 3;
  zoneCode: string;
  primaryTarget: string;
  fallbackZone: string;
  fallbackTarget: string;
  combatAction: 'SLAY_TROLL' | 'SLAY_DRAUGR' | 'VOYAGE' | 'RECRUIT' | 'PURCHASE';
  baseGlory: number;
  blameImpact: number;
}

const MASTER_DECK: AutomaCard[] = [
  { id: 'C01', tier: 1, zoneCode: 'C1', primaryTarget: 'The Troll', fallbackZone: 'C2', fallbackTarget: 'Draugr (Left)', combatAction: 'SLAY_TROLL', baseGlory: 3, blameImpact: 1 },
  { id: 'C02', tier: 1, zoneCode: 'C2', primaryTarget: 'Draugr (Left)', fallbackZone: 'C3', fallbackTarget: 'Draugr (Right)', combatAction: 'SLAY_DRAUGR', baseGlory: 4, blameImpact: 0 },
  { id: 'C03', tier: 1, zoneCode: 'C3', primaryTarget: 'Draugr (Right)', fallbackZone: 'C1', fallbackTarget: 'The Troll', combatAction: 'SLAY_DRAUGR', baseGlory: 5, blameImpact: 0 },
  { id: 'C04', tier: 1, zoneCode: 'A1', primaryTarget: 'Blacksmith', fallbackZone: 'A2', fallbackTarget: 'Swordsmith', combatAction: 'RECRUIT', baseGlory: 1, blameImpact: 0 },
  { id: 'C05', tier: 1, zoneCode: 'A3', primaryTarget: 'Hafter (Axemen)', fallbackZone: 'A4', fallbackTarget: 'Smokehouse', combatAction: 'RECRUIT', baseGlory: 1, blameImpact: 0 },
  { id: 'C06', tier: 1, zoneCode: 'A5', primaryTarget: 'Merchant Ship', fallbackZone: 'A6', fallbackTarget: 'Market Stall', combatAction: 'PURCHASE', baseGlory: 2, blameImpact: 0 },
  { id: 'C07', tier: 1, zoneCode: 'A4', primaryTarget: 'Smokehouse', fallbackZone: 'B4', fallbackTarget: 'Hunting Grounds', combatAction: 'PURCHASE', baseGlory: 1, blameImpact: 0 },
  { id: 'C08', tier: 1, zoneCode: 'B1', primaryTarget: 'Sages House', fallbackZone: 'A1', fallbackTarget: 'Blacksmith', combatAction: 'PURCHASE', baseGlory: 2, blameImpact: 0 },
  { id: 'C09', tier: 2, zoneCode: 'D1', primaryTarget: 'Port 1 (Public Ship)', fallbackZone: 'C1', fallbackTarget: 'The Troll', combatAction: 'VOYAGE', baseGlory: 6, blameImpact: 0 },
  { id: 'C10', tier: 2, zoneCode: 'D2', primaryTarget: 'Port 2 (Public Ship)', fallbackZone: 'C2', fallbackTarget: 'Draugr (Left)', combatAction: 'VOYAGE', baseGlory: 7, blameImpact: 0 },
  { id: 'C11', tier: 2, zoneCode: 'B2', primaryTarget: 'Shipwright', fallbackZone: 'B3', fallbackTarget: 'Worker Hut', combatAction: 'PURCHASE', baseGlory: 3, blameImpact: 0 },
  { id: 'C12', tier: 2, zoneCode: 'B3', primaryTarget: 'Worker Hut', fallbackZone: 'A6', fallbackTarget: 'Market Stall', combatAction: 'PURCHASE', baseGlory: 0, blameImpact: 0 },
  { id: 'C13', tier: 3, zoneCode: 'D3', primaryTarget: 'Port 3 (Distant Shore)', fallbackZone: 'D1', fallbackTarget: 'Port 1', combatAction: 'VOYAGE', baseGlory: 9, blameImpact: 0 },
  { id: 'C14', tier: 3, zoneCode: 'D4', primaryTarget: 'Port 4 (Distant Shore)', fallbackZone: 'D2', fallbackTarget: 'Port 2', combatAction: 'VOYAGE', baseGlory: 10, blameImpact: 0 },
  { id: 'C15', tier: 3, zoneCode: 'C1', primaryTarget: 'The Troll', fallbackZone: 'D3', fallbackTarget: 'Port 3', combatAction: 'SLAY_TROLL', baseGlory: 4, blameImpact: 1 },
  { id: 'C16', tier: 3, zoneCode: 'C2', primaryTarget: 'Draugr (High Glory)', fallbackZone: 'B1', fallbackTarget: 'Sages House', combatAction: 'SLAY_DRAUGR', baseGlory: 6, blameImpact: 0 }
];

const BLAME_TABLE = [0, 1, 3, 6, 10, 15, 21, 28, 36, 45];

export default function MidgardCompanionApp() {
  const [difficulty, setDifficulty] = useState<Difficulty>('WARRIOR');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [activeDeck, setActiveDeck] = useState<AutomaCard[]>(MASTER_DECK.filter(c => c.tier === 1));
  const [discardPile, setDiscardPile] = useState<AutomaCard[]>([]);
  const [activeCard, setActiveCard] = useState<AutomaCard | null>(null);
  const [botGlory, setBotGlory] = useState<number>(0);
  const [playerBlame, setPlayerBlame] = useState<number>(0);

  // Rules Chat State
  const [ruleQuery, setRuleQuery] = useState('');
  const [ruleResult, setRuleResult] = useState<{ ruling: string; source: string; reasoning: string } | null>(null);
  const [loadingRule, setLoadingRule] = useState(false);

  // Scoring State
  const [playerTrackScore, setPlayerTrackScore] = useState<number>(0);
  const [redCards, setRedCards] = useState<number>(0);
  const [yellowCards, setYellowCards] = useState<number>(0);
  const [blueCards, setBlueCards] = useState<number>(0);
  const [destinyGlory, setDestinyGlory] = useState<number>(0);
  const [runeGlory, setRuneGlory] = useState<number>(0);
  const [shipGlory, setShipGlory] = useState<number>(0);
  const [favorTokens, setFavorTokens] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [finalCalculation, setFinalCalculation] = useState<{ playerTotal: number; botTotal: number; winner: string } | null>(null);

  const playSoundCue = (type: 'VOYAGE' | 'TROLL' | 'DEFAULT') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'VOYAGE') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 1.2);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      } else if (type === 'TROLL') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.setValueAtTime(135, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch {}
  };

  const speakAlert = (text: string) => {
    if (!soundEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  const drawCard = () => {
    if (activeDeck.length === 0) {
      const reshuffled = [...discardPile].sort(() => Math.random() - 0.5);
      setActiveDeck(reshuffled);
      setDiscardPile([]);
      return;
    }
    const [card, ...remaining] = activeDeck;
    setActiveCard(card);
    setActiveDeck(remaining);
    setDiscardPile(prev => [card, ...prev]);

    let earnedGlory = card.baseGlory;
    if (difficulty === 'THRALL') earnedGlory = Math.floor(card.baseGlory * 0.85);
    if (difficulty === 'JARL') earnedGlory = Math.ceil(card.baseGlory * 1.25);

    setBotGlory(prev => prev + earnedGlory);

    if (card.combatAction === 'SLAY_TROLL') {
      setPlayerBlame(prev => prev + 1);
      playSoundCue('TROLL');
      speakAlert('Jarl bot slays the Troll! Take one blame token.');
    } else if (card.combatAction === 'VOYAGE') {
      playSoundCue('VOYAGE');
      speakAlert(`Jarl bot launches a voyage at ${card.primaryTarget}.`);
    } else {
      playSoundCue('DEFAULT');
      speakAlert(`Bot places meeple at ${card.primaryTarget}.`);
    }
  };

  const advanceRound = () => {
    if (currentRound >= 8) return;
    const next = currentRound + 1;
    setCurrentRound(next);

    let nextPool = [...activeDeck, ...discardPile];
    if (next === 2) nextPool.push(...MASTER_DECK.filter(c => c.tier === 2));
    if (next === 4) nextPool.push(...MASTER_DECK.filter(c => c.tier === 3));

    setActiveDeck(nextPool.sort(() => Math.random() - 0.5));
    setDiscardPile([]);
    setActiveCard(null);
    speakAlert(`Round ${next} begins.`);
  };

  const queryRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleQuery.trim()) return;
    setLoadingRule(true);
    try {
      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: ruleQuery })
      });
      const data = await res.json();
      setRuleResult(data);
    } catch {
      setRuleResult({
        ruling: 'Could not connect to rules service.',
        source: 'Error',
        reasoning: 'Please verify the api/rules/route.ts file is uploaded.'
      });
    } finally {
      setLoadingRule(false);
    }
  };

  const calculateFinalScores = () => {
    const completeSets = Math.min(redCards, yellowCards, blueCards);
    const setPoints = completeSets * 5;
    const favorPoints = favorTokens * 2;
    const coinPoints = Math.floor(coins / 3);
    const blamePenalty = BLAME_TABLE[Math.min(playerBlame, BLAME_TABLE.length - 1)];

    const playerTotal = playerTrackScore + setPoints + destinyGlory + runeGlory + shipGlory + favorPoints + coinPoints - blamePenalty;
    const winner = playerTotal >= botGlory ? 'Human Player' : 'Jarl Automa';

    setFinalCalculation({ playerTotal, botTotal: botGlory, winner });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b1120', color: '#f1f5f9', padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '14px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#38bdf8' }}>Champions of Midgard: Solo Companion</h1>
          <p style={{ color: '#94a3b8', margin: '4px 0 0 0', fontSize: '13px' }}>In-Box Core Components Automa & Rules Adjudicator</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select
            value={difficulty}
            onChange={e => setDifficulty(e.target.value as Difficulty)}
            style={{ padding: '8px 12px', background: '#1e293b', color: '#f8fafc', border: '1px solid #475569', borderRadius: '6px', fontWeight: 'bold' }}
          >
            <option value="THRALL">Tier: Thrall (0.85x VP)</option>
            <option value="WARRIOR">Tier: Warrior (1.0x VP)</option>
            <option value="JARL">Tier: Jarl (1.25x VP)</option>
          </select>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            style={{ padding: '8px 14px', background: soundEnabled ? '#059669' : '#475569', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {soundEnabled ? 'Audio ON' : 'Audio OFF'}
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px' }}>
        {/* Left Column: Automa Board Controller */}
        <section style={{ background: '#1e293b', padding: '20px', borderRadius: '10px', border: '1px solid #334155' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '18px', margin: 0, color: '#f8fafc' }}>Round {currentRound} of 8 | {difficulty} Mode</h2>
            <span style={{ background: '#0284c7', padding: '4px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold' }}>
              Automa Glory: {botGlory} VP
            </span>
          </div>

          <div style={{ background: '#0f172a', padding: '18px', borderRadius: '8px', border: '1px solid #475569', minHeight: '180px', marginBottom: '16px' }}>
            {activeCard ? (
              <div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                  <span style={{ background: '#22c55e', color: '#000', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>
                    PRIMARY [{activeCard.zoneCode}]
                  </span>
                  <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#f8fafc' }}>{activeCard.primaryTarget}</span>
                </div>

                <div style={{ padding: '12px', background: '#1e293b', borderRadius: '6px', borderLeft: '4px solid #38bdf8', marginBottom: '12px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>PHYSICAL CORE BOX ACTION:</div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#e2e8f0' }}>
                    Place 1 black/unused meeple on <strong>{activeCard.primaryTarget}</strong> ({activeCard.zoneCode}).
                  </div>
                  <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '4px' }}>
                    Fallback spot if occupied: <strong>{activeCard.fallbackTarget}</strong> ({activeCard.fallbackZone}).
                  </div>
                </div>

                <div style={{ fontSize: '13px', color: '#fbbf24' }}>
                  <strong>Phase 4 Combat:</strong> {activeCard.combatAction} (+{activeCard.baseGlory} base Glory{activeCard.blameImpact > 0 ? ' | +1 Blame to Player' : ''})
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#64748b', paddingTop: '50px' }}>Draw an Automa action card to begin the turn.</div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button onClick={drawCard} style={{ flex: 1, padding: '12px', borderRadius: '6px', background: '#2563eb', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
              Draw Next Meeple Action ({activeDeck.length} left)
            </button>
            <button onClick={advanceRound} style={{ padding: '12px 16px', borderRadius: '6px', background: '#475569', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
              Advance Round ({currentRound < 8 ? `R${currentRound + 1}` : 'To Scoring'})
            </button>
          </div>

          {/* Quick Rules Query Box */}
          <div style={{ borderTop: '1px solid #334155', paddingTop: '16px' }}>
            <h3 style={{ fontSize: '15px', color: '#38bdf8', margin: '0 0 10px 0' }}>Rules Clarification Search</h3>
            <form onSubmit={queryRule} style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <input
                type="text"
                placeholder="Ask a rule (e.g. zero dice, begging, starvation)..."
                value={ruleQuery}
                onChange={e => setRuleQuery(e.target.value)}
                style={{ flex: 1, padding: '8px 12px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '6px', fontSize: '13px' }}
              />
              <button type="submit" disabled={loadingRule} style={{ padding: '8px 16px', background: '#059669', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                {loadingRule ? '...' : 'Ask'}
              </button>
            </form>

            {ruleResult && (
              <div style={{ background: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155', fontSize: '12px' }}>
                <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>{ruleResult.source}</span>
                <p style={{ margin: '4px 0', color: '#f8fafc', fontWeight: 'bold' }}>{ruleResult.ruling}</p>
                <p style={{ margin: 0, color: '#94a3b8' }}>{ruleResult.reasoning}</p>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: End-Game Scoring Calculator */}
        <section style={{ background: '#1e293b', padding: '20px', borderRadius: '10px', border: '1px solid #334155' }}>
          <h2 style={{ fontSize: '18px', margin: '0 0 14px 0', color: '#f8fafc' }}>End-Game Scoring vs Jarl</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px' }}>
            <div>
              <label>Glory Track VP:</label>
              <input type="number" value={playerTrackScore} onChange={e => setPlayerTrackScore(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Destiny Cards VP:</label>
              <input type="number" value={destinyGlory} onChange={e => setDestinyGlory(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Red Enemies:</label>
              <input type="number" value={redCards} onChange={e => setRedCards(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Yellow Enemies:</label>
              <input type="number" value={yellowCards} onChange={e => setYellowCards(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Blue Enemies:</label>
              <input type="number" value={blueCards} onChange={e => setBlueCards(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Rune Cards VP:</label>
              <input type="number" value={runeGlory} onChange={e => setRuneGlory(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Longship Tiles VP:</label>
              <input type="number" value={shipGlory} onChange={e => setShipGlory(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Unspent Favor (x2 VP):</label>
              <input type="number" value={favorTokens} onChange={e => setFavorTokens(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Leftover Coins (3=1 VP):</label>
              <input type="number" value={coins} onChange={e => setCoins(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', borderRadius: '4px' }} />
            </div>
            <div>
              <label>Blame Tokens:</label>
              <input type="number" value={playerBlame} onChange={e => setPlayerBlame(+e.target.value)} style={{ width: '100%', padding: '6px', background: '#0f172a', border: '1px solid #475569', color: '#ef4444', borderRadius: '4px' }} />
            </div>
          </div>

          <button onClick={calculateFinalScores} style={{ width: '100%', marginTop: '14px', padding: '10px', borderRadius: '6px', background: '#059669', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
            Tally Final Scores
          </button>

          {finalCalculation && (
            <div style={{ marginTop: '12px', padding: '12px', background: '#0f172a', borderRadius: '6px', border: '1px solid #334155', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>Player: {finalCalculation.playerTotal} VP vs Jarl Bot ({difficulty}): {finalCalculation.botTotal} VP</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: finalCalculation.winner === 'Human Player' ? '#22c55e' : '#ef4444', marginTop: '4px' }}>
                Outcome: {finalCalculation.winner} Wins!
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
