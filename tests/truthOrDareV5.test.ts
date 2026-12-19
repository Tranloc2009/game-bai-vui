import { describe, expect, it } from 'vitest';
import { ALL_DECKS, LEGACY_ALL_DECKS } from '../src/data/decks';
import type { GameConfig } from '../src/types/game';
import { buildDeck } from '../src/engine/deckBuilder';
import { createGameSession, getAvailableChoiceTypes, reduceGameSession } from '../src/engine/sessionReducer';
import { isRomanticPairCard } from '../src/engine/playerBag';
import { deserializeGameSession, serializeGameSession } from '../src/storage/sessionStorage';

const config: GameConfig = { catalogVersion: 5, selectedDeckIds: ALL_DECKS.map(d=>d.id), heatLevels: [1,2,3], includeWildcards: false, progressiveDeepTalk: false, soundEnabled: false, vibrationEnabled: false, gameLength: 'all', truthOrDareMode: true, pairingMode: 'off' };
function rng() { let seed = 825; return () => {seed = seed * 16807 % 2147483647; return seed / 2147483647;}; }

describe('V5 pure Truth or Dare', () => {
  it('full catalog has exact balances and no event metadata', () => {
    const {queue} = buildDeck(config, ALL_DECKS, [], rng());
    expect(queue).toHaveLength(5000);
    expect(queue.filter(c=>c.type==='truth')).toHaveLength(2500);
    expect(queue.filter(c=>c.type==='dare')).toHaveLength(2500);
    expect(queue.filter(c=>c.deckId==='nyc_vn')).toHaveLength(900);
    expect(queue.every(c=>!c.timerSec && !c.durationTurns && !c.actionEffect)).toBe(true);
  });
  it('stale wildcard preferences cannot add an event to V5', () => {
    const {queue} = buildDeck({...config, selectedDeckIds: LEGACY_ALL_DECKS.map(d=>d.id), includeWildcards:true}, LEGACY_ALL_DECKS, [], rng());
    expect(queue.length).toBeGreaterThan(0);
    expect(queue.every(c=>c.type==='truth'||c.type==='dare')).toBe(true);
  });
  it('never includes romantic pair cards without consent and keeps every turn a choice', () => {
    let session = createGameSession({config: {...config, gameLength: 30}, allDecks: ALL_DECKS, playerNames:['An','Binh'], now: 100, rng:rng()});
    expect(session.deckQueue.some(isRomanticPairCard)).toBe(false);
    for (let turn = 0; turn < 10; turn++) {
      expect(session.choicePending).toBe(true);
      const choice = getAvailableChoiceTypes(session)[0]!;
      expect(choice).toBeDefined();
      session = reduceGameSession(session,{type:'CHOOSE_CARD',expectedCardId:session.currentDraw!.cardId,expectedIndex:session.currentIndex,choice,now:200+turn},rng()).session;
      session = reduceGameSession(session,{type:'ADVANCE_CARD',expectedCardId:session.currentDraw!.cardId,expectedIndex:session.currentIndex,outcome:'done',now:300+turn},rng()).session;
    }
    expect(session.history).toHaveLength(10);
    expect(deserializeGameSession(serializeGameSession(session)).data?.config.catalogVersion).toBe(5);
  });
});
