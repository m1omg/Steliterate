// How long a message waits for an answer. A neighbour's waits eight turns after the one it arrives
// on, and `answerBy` (what the Signals screen says) is exactly the last turn it can be answered on.
// The Unlit's and the Slow Ones' wait for good, as each carries their whole conversation: until
// 29 Dec the Slow Ones' first message lapsed like any other, and nothing could ever move their
// story on again. One that lapsed so in an older save opens again as the save loads.
import { newGame } from '../../../src/game/newGame';
import { readSave, saveFile } from '../../../src/game/save';
import { answerSignal } from '../../../src/game/sim/actions';
import { updateMinds } from '../../../src/game/sim/minds';
import { computeMods } from '../../../src/game/sim/mods';
import { ANSWER_TURNS, answerBy, deliverSignals, sendSignal, unanswered, voiceClock } from '../../../src/game/sim/signals';
import { endTurn } from '../../../src/game/sim/turn';
import type { GameState, Signal } from '../../../src/game/types';
import { check, done } from '../lib';

const fresh = () => newGame({ seed: 1000, length: 'standard', survivors: 3, difficulty: 'standard' });
/** End a turn with nothing waiting on us but messages. */
const turn = (s: GameState) => {
  s.civ.pending.length = 0;
  endTurn(s);
};

// ---------------------------------------------------------------- a neighbour's
{
  const s = fresh();
  const sv = Object.values(s.survivors).find((v) => v.alive)!;
  const sent = sendSignal(s, { from: sv.id, kind: 'joint', distanceLy: 0, title: 'A shared work', text: '', choices: [{ id: 'join', label: 'Join' }, { id: 'decline', label: 'Decline' }] });
  check(answerBy(sent) === null, 'on its way, it has no last turn yet');
  turn(s);
  const sig = () => s.civ.signals.find((x) => x.uid === sent.uid)!;
  const by = answerBy(sig())!;
  check(sig().arrivedTurn === s.turn && by === s.turn + ANSWER_TURNS, `it reaches us on turn ${s.turn}, and waits until turn ${by} ends`);
  while (s.turn < by) turn(s);
  check(sig().resolved === null && unanswered(s).some((x) => x.uid === sent.uid), `on turn ${s.turn} it can still be answered`);
  turn(s);
  check(sig().resolved === 'lapsed' && !unanswered(s).some((x) => x.uid === sent.uid), `turn ${by} over, it has lapsed`);
  check(answerSignal(s, sent.uid, 'join') !== null, 'and takes no answer');
}

// ---------------------------------------------------------------- the Slow Ones'
{
  const s = fresh();
  const mods = computeMods(s);
  // our clock beside theirs, the pattern at the Heart seen: they answer
  const logL = (() => {
    for (let l = -2; l < 12; l += 0.25) if (Math.abs(voiceClock(s, l) - 6.5) < 1) return l;
    return 6;
  })();
  s.minds.slow.stage = 1;
  updateMinds(s, logL, mods);
  const first = s.civ.signals.find((x) => x.kind === 'slow_first');
  check(s.minds.slow.stage === 2 && !!first, 'the Slow Ones answer');
  if (first) {
    first.arriveYears = s.years;
    deliverSignals(s);
    check(first.arrivedTurn !== null && answerBy(first) === null, 'their message waits for good');
    for (let i = 0; i < 30; i++) {
      s.turn++;
      deliverSignals(s);
    }
    check(first.resolved === null, 'still open thirty turns on (it lapsed after eight)');
    // an older save, in which it had lapsed
    first.resolved = 'lapsed';
    const old = readSave(saveFile(s).text)!;
    const again: Signal = old.civ.signals.find((x) => x.uid === first.uid)!;
    check(again.resolved === null && old.minds.slow.stage === 2, 'lapsed in an older save, it opens again as the save loads');
    check(answerSignal(old, again.uid, 'math') === null && old.minds.slow.stage === 3 && old.minds.slow.understanding > 0, 'and our answer moves their story on');
  }
}
done('ANSWERS WAIT');
