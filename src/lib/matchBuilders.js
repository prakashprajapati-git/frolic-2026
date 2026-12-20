import { SQUAD_META } from './frolicDb';

function getSquadName(code) {
  return SQUAD_META[code]?.name || code;
}

export function formatOvers(legalBalls) {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

function calcSR(runs, balls) {
  return balls > 0 ? ((runs / balls) * 100).toFixed(1) : '0.0';
}

function calcEcon(runs, balls) {
  return balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00';
}

function getVolleyballTargetPoints(match) {
  if (typeof match?.volleyball?.pointsPerSet === 'number' && match.volleyball.pointsPerSet > 0) {
    return match.volleyball.pointsPerSet;
  }
  return match?.division === 'Girls' ? 15 : 25;
}

function createInningsState(battingCode, bowlingCode, openingNames = {}) {
  const strikerName = openingNames.striker?.trim() || `${battingCode} Batter 1`;
  const nonStrikerName = openingNames.nonStriker?.trim() || `${battingCode} Batter 2`;
  const bowlerName = openingNames.bowler?.trim() || `${bowlingCode} Bowler 1`;

  return {
    battingCode,
    bowlingCode,
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    freeHit: false,
    extras: { wd: 0, nb: 0, b: 0, lb: 0 },
    batters: [
      { name: strikerName, r: 0, b: 0, fours: 0, sixes: 0, out: false, status: 'not out' },
      { name: nonStrikerName, r: 0, b: 0, fours: 0, sixes: 0, out: false, status: 'not out' },
    ],
    strikerIdx: 0,
    nonStrikerIdx: 1,
    bowlers: [
      { name: bowlerName, balls: 0, m: 0, r: 0, w: 0, nb: 0 },
    ],
    currentBowlerIdx: 0,
    lastOverBowlerIdx: -1,
    needsNewBowler: false,
    partnershipRuns: 0,
    partnershipBalls: 0,
    fallOfWickets: [],
    recentBalls: [],
    commentary: [],
  };
}

function formatExtrasText(extras) {
  const wd = extras?.wd || 0;
  const nb = extras?.nb || 0;
  const b = extras?.b || 0;
  const lb = extras?.lb || 0;
  const total = wd + nb + b + lb;
  if (total === 0) return '0';
  const parts = [];
  if (b) parts.push(`b ${b}`);
  if (lb) parts.push(`lb ${lb}`);
  if (wd) parts.push(`w ${wd}`);
  if (nb) parts.push(`nb ${nb}`);
  return `${total} (${parts.join(', ')})`;
}

export function syncCricketView(match) {
  const engine = match._cricket;
  if (!engine) return match;

  const { maxOvers, currentInningsIdx, inningsState } = engine;
  const inn1 = inningsState[0];
  const inn2 = inningsState[1] || null;
  const activeInn = inningsState[currentInningsIdx] || inn1;
  const target = inn1 ? inn1.runs + 1 : null;

  const teamAScore = `${inn1.runs}/${inn1.wickets}`;
  const teamAMeta = `${formatOvers(inn1.legalBalls)} ov`;

  const teamBScore = inn2 ? `${inn2.runs}/${inn2.wickets}` : 'Yet to bat';
  const teamBMeta = inn2 ? `${formatOvers(inn2.legalBalls)} ov` : '';

  const crr =
    activeInn.legalBalls > 0
      ? (activeInn.runs / (activeInn.legalBalls / 6)).toFixed(2)
      : '0.00';

  let rrr = '';
  let isMatchOrInningsDone = match.status === 'FT';
  let autoStatusNote = `${activeInn.battingCode} ${activeInn.runs}/${activeInn.wickets} (${formatOvers(activeInn.legalBalls)} / ${maxOvers} ov)`;

  if (currentInningsIdx === 1 && inn2) {
    const runsNeeded = Math.max(0, target - inn2.runs);
    const ballsLeft = Math.max(0, maxOvers * 6 - inn2.legalBalls);
    if (inn2.runs >= target) {
      const wktsLeft = Math.max(1, 10 - inn2.wickets);
      autoStatusNote = `${inn2.battingCode} won by ${wktsLeft} ${wktsLeft === 1 ? 'wicket' : 'wickets'}`;
      rrr = '0.00';
      isMatchOrInningsDone = true;
    } else if (ballsLeft === 0 || inn2.wickets >= 10) {
      if (inn2.runs === inn1.runs) {
        autoStatusNote = 'Match Tied';
      } else {
        const margin = inn1.runs - inn2.runs;
        autoStatusNote = `${inn1.battingCode} won by ${margin} ${margin === 1 ? 'run' : 'runs'}`;
      }
      rrr = '-';
      isMatchOrInningsDone = true;
    } else {
      rrr = ((runsNeeded / ballsLeft) * 6).toFixed(2);
      autoStatusNote = `${inn2.battingCode} need ${runsNeeded} ${runsNeeded === 1 ? 'run' : 'runs'} in ${ballsLeft} ${ballsLeft === 1 ? 'ball' : 'balls'}`;
    }
  } else if (inn1.legalBalls >= maxOvers * 6 || inn1.wickets >= 10) {
    autoStatusNote = `Innings Break · Target ${target} (${maxOvers} ov)`;
    isMatchOrInningsDone = true;
  }

  const isFreeHitActive = Boolean(activeInn.freeHit) && !isMatchOrInningsDone;
  if (isFreeHitActive) {
    autoStatusNote = `${autoStatusNote} · FREE HIT`;
  }

  const striker = activeInn.batters[activeInn.strikerIdx];
  const nonStriker = activeInn.batters[activeInn.nonStrikerIdx];
  const liveBatters = [striker, nonStriker]
    .filter(Boolean)
    .map((b, idx) => ({
      name: idx === 0 ? `${b.name}*` : b.name,
      r: b.r,
      b: b.b,
      fours: b.fours,
      sixes: b.sixes,
      sr: calcSR(b.r, b.b),
      onStrike: idx === 0,
    }));

  const activeBowler = activeInn.bowlers[activeInn.currentBowlerIdx] || activeInn.bowlers[0];
  const liveBowler = activeBowler
    ? {
        name: activeBowler.name,
        o: formatOvers(activeBowler.balls),
        m: activeBowler.m || 0,
        r: activeBowler.r,
        w: activeBowler.w,
        nb: activeBowler.nb || 0,
        econ: calcEcon(activeBowler.r, activeBowler.balls),
      }
    : null;

  const formattedInnings = inningsState
    .map((inn, i) => ({
      label:
        i === 0
          ? `${inn.battingCode} Innings (1st Innings)`
          : `${inn.battingCode} Innings (Target: ${target})`,
      total: `${inn.runs}/${inn.wickets}`,
      overs: `${formatOvers(inn.legalBalls)} ov`,
      extras: formatExtrasText(inn.extras),
      didNotBat: '',
      fallOfWickets: inn.fallOfWickets,
      batting: inn.batters.map((b) => ({
        name: !b.out ? `${b.name}*` : b.name,
        status: b.status,
        r: b.r,
        b: b.b,
        fours: b.fours,
        sixes: b.sixes,
        sr: calcSR(b.r, b.b),
      })),
      bowling: inn.bowlers.map((bw) => ({
        name: bw.name,
        o: formatOvers(bw.balls),
        m: bw.m || 0,
        r: bw.r,
        w: bw.w,
        nb: bw.nb || 0,
        econ: calcEcon(bw.r, bw.balls),
      })),
    }))
    .reverse();

  return {
    ...match,
    statusNote: match._manualNote ? match.statusNote : autoStatusNote,
    teamA: {
      ...match.teamA,
      score: teamAScore,
      meta: teamAMeta,
    },
    teamB: {
      ...match.teamB,
      score: teamBScore,
      meta: teamBMeta,
    },
    liveStrip: {
      crr,
      rrr,
      freeHit: isFreeHitActive,
      partnership: `${activeInn.partnershipRuns} (${activeInn.partnershipBalls})`,
      recentBalls: activeInn.recentBalls,
      batters: liveBatters,
      bowler: liveBowler,
    },
    commentary: activeInn.commentary,
    innings: formattedInnings,
  };
}

export function createMatch({
  sport,
  division = '',
  round = 'Knockout',
  venue = 'Main Ground, RVSCET',
  teamACode,
  teamBCode,
  maxOvers = 10,
  toss = '',
  striker = '',
  nonStriker = '',
  bowler = '',
}) {
  const now = Date.now();
  const id = `${sport.toLowerCase()}-${now}`;
  const base = {
    id,
    createdAt: now,
    sport,
    division,
    round,
    venue,
    status: 'LIVE',
    statusNote: 'Match Underway',
    teamA: { code: teamACode, name: getSquadName(teamACode), score: '0', meta: '' },
    teamB: { code: teamBCode, name: getSquadName(teamBCode), score: '0', meta: '' },
  };

  if (sport === 'Cricket') {
    const overs = Number(maxOvers) || 10;
    const cricketMatch = {
      ...base,
      round: `${round} · ${overs} Overs`,
      toss: toss || `${teamACode} batting first`,
      _manualNote: false,
      _cricket: {
        maxOvers: overs,
        currentInningsIdx: 0,
        inningsState: [
          createInningsState(teamACode, teamBCode, { striker, nonStriker, bowler }),
        ],
        history: [],
      },
    };
    return syncCricketView(cricketMatch);
  }

  if (sport === 'Football') {
    return {
      ...base,
      statusNote: '1st Half · 0′',
      football: {
        clock: '0′',
        events: [],
      },
    };
  }

  if (sport === 'Basketball') {
    return {
      ...base,
      statusNote: 'Q1 · Live',
      basketball: {
        quarterClock: 'Q1 · Live',
        quarters: [
          { q: 'Q1', a: 0, b: 0 },
          { q: 'Q2', a: 0, b: 0 },
          { q: 'Q3', a: 0, b: 0 },
          { q: 'Q4', a: 0, b: 0 },
        ],
        scorers: [],
      },
    };
  }

  // Volleyball: Best of 3 — Girls = 15 Points/Set, Boys = 25 Points/Set
  const pointsPerSet = division === 'Girls' ? 15 : 25;
  return {
    ...base,
    round: `${round} · Best of 3 (${pointsPerSet} pts)`,
    statusNote: 'Set 1 In Progress (0–0)',
    teamA: { ...base.teamA, score: '0', meta: 'Sets Won' },
    teamB: { ...base.teamB, score: '0', meta: 'Sets Won' },
    volleyball: {
      pointsPerSet,
      sets: [
        { label: 'Set 1', a: 0, b: 0 },
        { label: 'Set 2', a: 0, b: 0 },
        { label: 'Set 3 (Decider)', a: 0, b: 0 },
      ],
    },
  };
}

export function applyCricketBall(
  match,
  {
    type,
    runs = 0,
    nbRunType = 'bat', // 'bat' | 'bye' | 'legbye'
    runOutRunType = 'bat', // 'bat' | 'bye' | 'legbye' (for completed runs on a Run Out)
    extraType = 'NONE', // For WICKET off extra: 'NONE' | 'WIDE' | 'NOBALL'
    nextBatterName = '',
    dismissedSide = 'striker',
    dismissalType = 'Bowled',
    nextOnStrike = 'auto', // 'auto' | 'new' | 'surviving' (explicit next striker on Run Out)
  },
) {
  const prevEngine = match._cricket;
  if (!prevEngine) return match;

  // Save snapshot for Undo (last 20 balls)
  const snapshot = JSON.parse(
    JSON.stringify({
      currentInningsIdx: prevEngine.currentInningsIdx,
      inningsState: prevEngine.inningsState,
    }),
  );
  const nextHistory = [...(prevEngine.history || []), snapshot].slice(-20);

  const inningsState = JSON.parse(JSON.stringify(prevEngine.inningsState));
  const inn = inningsState[prevEngine.currentInningsIdx];

  // Backward-compatible defaults for older matches saved in Firestore
  inn.extras = {
    wd: inn.extras?.wd || 0,
    nb: inn.extras?.nb || 0,
    b: inn.extras?.b || 0,
    lb: inn.extras?.lb || 0,
  };
  const wasFreeHit = Boolean(inn.freeHit);

  const striker = inn.batters[inn.strikerIdx];
  const bowler = inn.bowlers[inn.currentBowlerIdx];
  bowler.nb = bowler.nb || 0;

  inn.needsNewBowler = false;

  const extraRuns = Math.max(0, Number(runs) || 0);
  let ballBadge = String(extraRuns);
  let commentaryDetail =
    extraRuns === 0
      ? 'Dot ball (0)'
      : `${extraRuns} ${extraRuns === 1 ? 'run' : 'runs'} (+${extraRuns})`;
  let isLegal = true;
  let explicitStrikeApplied = false;

  if (type === 'WIDE') {
    // Wide (+ optional bye/overthrow runs): NOT legal, NOT batter runs, Free Hit stays active
    isLegal = false;
    const totalWide = 1 + extraRuns;
    inn.runs += totalWide;
    inn.extras.wd += totalWide;
    bowler.r += totalWide;
    inn.partnershipRuns += totalWide;
    inn.freeHit = wasFreeHit;

    ballBadge = extraRuns > 0 ? `WD+${extraRuns}` : 'WD';
    commentaryDetail =
      extraRuns > 0
        ? `WIDE + ${extraRuns} extra ${extraRuns === 1 ? 'run' : 'runs'} (+${totalWide})`
        : 'WIDE (+1)';
    if (wasFreeHit) {
      commentaryDetail += ' · FREE HIT CONTINUES';
    }
  } else if (type === 'NOBALL') {
    // No-Ball (+ optional bat runs or byes): NOT legal, sets/continues Free Hit
    isLegal = false;
    const totalNb = 1 + extraRuns;
    inn.runs += totalNb;
    inn.extras.nb += 1;
    bowler.nb += 1;
    striker.b += 1; // Official law: no-ball counts as a ball faced by striker
    inn.partnershipRuns += totalNb;
    inn.freeHit = true;

    if (nbRunType === 'bye' || nbRunType === 'legbye') {
      bowler.r += 1;
      if (nbRunType === 'bye') {
        inn.extras.b += extraRuns;
      } else {
        inn.extras.lb += extraRuns;
      }
      const suffix = nbRunType === 'bye' ? 'b' : 'lb';
      const label = nbRunType === 'bye' ? 'bye' : 'leg bye';
      ballBadge = extraRuns > 0 ? `NB+${extraRuns}${suffix}` : 'NB';
      commentaryDetail =
        extraRuns > 0
          ? `NO BALL + ${extraRuns} ${label}${extraRuns === 1 ? '' : 's'} (+${totalNb}) · FREE HIT NEXT`
          : 'NO BALL (+1) · FREE HIT NEXT';
    } else {
      striker.r += extraRuns;
      if (extraRuns === 4) striker.fours += 1;
      if (extraRuns === 6) striker.sixes += 1;
      bowler.r += totalNb;

      ballBadge = extraRuns > 0 ? `NB+${extraRuns}` : 'NB';
      commentaryDetail =
        extraRuns > 0
          ? `NO BALL + ${extraRuns} ${extraRuns === 1 ? 'run' : 'runs'} (+${totalNb}) · FREE HIT NEXT`
          : 'NO BALL (+1) · FREE HIT NEXT';
    }
  } else if (type === 'BYE' || type === 'LEGBYE') {
    // Byes / Leg-Byes: LEGAL delivery, clears Free Hit, NOT batter runs, NOT bowler runs conceded
    isLegal = true;
    inn.runs += extraRuns;
    inn.legalBalls += 1;
    striker.b += 1;
    bowler.balls += 1;
    inn.partnershipRuns += extraRuns;
    inn.partnershipBalls += 1;
    inn.freeHit = false;

    if (type === 'BYE') {
      inn.extras.b += extraRuns;
      ballBadge = `${extraRuns}B`;
      commentaryDetail = `${extraRuns} ${extraRuns === 1 ? 'Bye' : 'Byes'} (+${extraRuns})`;
    } else {
      inn.extras.lb += extraRuns;
      ballBadge = `${extraRuns}LB`;
      commentaryDetail = `${extraRuns} ${extraRuns === 1 ? 'Leg Bye' : 'Leg Byes'} (+${extraRuns})`;
    }
    if (wasFreeHit) {
      commentaryDetail += ' · Free Hit';
    }
  } else if (type === 'WICKET') {
    const outIdx =
      dismissedSide === 'nonStriker' ? inn.nonStrikerIdx : inn.strikerIdx;
    const survivingIdx =
      dismissedSide === 'nonStriker' ? inn.strikerIdx : inn.nonStrikerIdx;
    const outBatter = inn.batters[outIdx];
    const isRunOut = dismissalType === 'Run Out';

    const runTypeSuffix =
      runOutRunType === 'bye' ? 'b' : runOutRunType === 'legbye' ? 'lb' : '';
    const runTypeLabel =
      runOutRunType === 'bye'
        ? extraRuns === 1 ? 'bye' : 'byes'
        : runOutRunType === 'legbye'
          ? extraRuns === 1 ? 'leg bye' : 'leg byes'
          : extraRuns === 1 ? 'run' : 'runs';

    if (extraType === 'WIDE') {
      // Stumped or Run Out off a Wide (not a legal ball; Free Hit continues)
      isLegal = false;
      const totalWide = 1 + extraRuns;
      inn.runs += totalWide;
      inn.extras.wd += totalWide;
      bowler.r += totalWide;
      inn.freeHit = wasFreeHit;
      if (!isRunOut) {
        bowler.w += 1;
      }
      ballBadge = extraRuns > 0 ? `WD+${extraRuns}+W` : 'WD+W';
    } else if (extraType === 'NOBALL') {
      // Run Out off a No-Ball (not a legal ball; Free Hit next)
      isLegal = false;
      const totalNb = 1 + extraRuns;
      inn.runs += totalNb;
      inn.extras.nb += 1;
      bowler.nb += 1;
      striker.b += 1;
      inn.freeHit = true;

      if (runOutRunType === 'bye' || runOutRunType === 'legbye') {
        bowler.r += 1;
        if (runOutRunType === 'bye') inn.extras.b += extraRuns;
        else inn.extras.lb += extraRuns;
      } else {
        striker.r += extraRuns;
        bowler.r += totalNb;
      }
      ballBadge = extraRuns > 0 ? `NB+${extraRuns}${runTypeSuffix}+W` : 'NB+W';
    } else {
      // Legal delivery Wicket (clears Free Hit)
      isLegal = true;
      inn.legalBalls += 1;
      striker.b += 1;
      bowler.balls += 1;
      inn.freeHit = false;

      if (extraRuns > 0) {
        inn.runs += extraRuns;
        if (runOutRunType === 'bye') {
          inn.extras.b += extraRuns;
        } else if (runOutRunType === 'legbye') {
          inn.extras.lb += extraRuns;
        } else {
          striker.r += extraRuns;
          bowler.r += extraRuns;
        }
      }
      if (!isRunOut) {
        bowler.w += 1;
      }
      ballBadge = extraRuns > 0 ? `${extraRuns}${runTypeSuffix}+W` : 'W';
    }

    inn.wickets += 1;

    const statusMap = {
      Bowled: `b ${bowler.name}`,
      Caught: `c · b ${bowler.name}`,
      LBW: `lbw b ${bowler.name}`,
      Stumped: `st · b ${bowler.name}`,
      'Run Out': 'run out',
    };

    outBatter.out = true;
    outBatter.status = statusMap[dismissalType] || `b ${bowler.name}`;

    const runsNote =
      extraRuns > 0
        ? ` (+${extraRuns} ${extraType === 'WIDE' ? 'wide extra' : runTypeLabel} completed)`
        : '';
    commentaryDetail = `WICKET (${dismissalType})${runsNote}! ${outBatter.name} departs`;
    if (extraType === 'NOBALL') commentaryDetail += ' · FREE HIT NEXT';
    else if (extraType === 'WIDE' && wasFreeHit) commentaryDetail += ' · FREE HIT CONTINUES';

    inn.fallOfWickets.push(
      `${inn.wickets}-${inn.runs} (${outBatter.name}, ${formatOvers(inn.legalBalls)})`,
    );
    inn.partnershipRuns = 0;
    inn.partnershipBalls = 0;

    if (inn.wickets < 10) {
      const newBatterLabel =
        nextBatterName.trim() || `${inn.battingCode} Batter ${inn.batters.length + 1}`;
      inn.batters.push({
        name: newBatterLabel,
        r: 0,
        b: 0,
        fours: 0,
        sixes: 0,
        out: false,
        status: 'not out',
      });
      const newIdx = inn.batters.length - 1;

      if (isRunOut && (nextOnStrike === 'new' || nextOnStrike === 'surviving')) {
        explicitStrikeApplied = true;
        if (nextOnStrike === 'new') {
          inn.strikerIdx = newIdx;
          inn.nonStrikerIdx = survivingIdx;
        } else {
          inn.strikerIdx = survivingIdx;
          inn.nonStrikerIdx = newIdx;
        }
      } else if (dismissedSide === 'nonStriker') {
        inn.nonStrikerIdx = newIdx;
      } else {
        inn.strikerIdx = newIdx;
      }
    }
  } else {
    // Standard legal run delivery (0, 1, 2, 3, 4, 6) — clears Free Hit
    isLegal = true;
    inn.runs += extraRuns;
    inn.legalBalls += 1;
    striker.r += extraRuns;
    striker.b += 1;
    if (extraRuns === 4) {
      striker.fours += 1;
      commentaryDetail = 'FOUR! (+4)';
    } else if (extraRuns === 6) {
      striker.sixes += 1;
      commentaryDetail = 'SIX! (+6)';
    }
    if (wasFreeHit) {
      commentaryDetail += ' · Free Hit';
    }
    bowler.balls += 1;
    bowler.r += extraRuns;
    inn.partnershipRuns += extraRuns;
    inn.partnershipBalls += 1;
    inn.freeHit = false;
  }

  // Auto strike swap on odd runs (unless scorer explicitly chose next striker on Run Out)
  if (!explicitStrikeApplied && extraRuns % 2 === 1) {
    const tmp = inn.strikerIdx;
    inn.strikerIdx = inn.nonStrikerIdx;
    inn.nonStrikerIdx = tmp;
  }

  // Check if innings or chase just ended
  const inn1 = inningsState[0];
  const target = prevEngine.currentInningsIdx === 1 && inn1 ? inn1.runs + 1 : null;
  const isChased = target !== null && inn.runs >= target;
  const isInningsOver =
    inn.wickets >= 10 || inn.legalBalls >= prevEngine.maxOvers * 6 || isChased;

  if (isInningsOver) {
    inn.freeHit = false;
  }

  // Auto strike swap + prompt for next bowler at end of every 6-legal-ball over
  if (isLegal && inn.legalBalls > 0 && inn.legalBalls % 6 === 0) {
    if (!explicitStrikeApplied) {
      const tmp = inn.strikerIdx;
      inn.strikerIdx = inn.nonStrikerIdx;
      inn.nonStrikerIdx = tmp;
    }

    if (!isInningsOver) {
      inn.lastOverBowlerIdx = inn.currentBowlerIdx;
      inn.needsNewBowler = true;
    }
  }

  const overTag = formatOvers(inn.legalBalls);
  inn.recentBalls = [...inn.recentBalls, ballBadge].slice(-12);
  inn.commentary = [
    {
      over: overTag,
      ball: ballBadge,
      text: `${bowler.name} to ${striker.name} — ${commentaryDetail}`,
    },
    ...inn.commentary,
  ].slice(0, 25);

  return syncCricketView({
    ...match,
    _manualNote: false,
    _cricket: {
      ...prevEngine,
      inningsState,
      history: nextHistory,
    },
  });
}

export function selectCricketBowler(match, { bowlerIdx = null, newBowlerName = '' }) {
  const engine = match._cricket;
  if (!engine) return match;

  const inningsState = JSON.parse(JSON.stringify(engine.inningsState));
  const inn = inningsState[engine.currentInningsIdx];

  // Switching bowler mid-over preserves inn.legalBalls (remaining balls in current over) and inn.freeHit
  if (typeof bowlerIdx === 'number' && inn.bowlers[bowlerIdx]) {
    inn.currentBowlerIdx = bowlerIdx;
    inn.needsNewBowler = false;
  } else if (newBowlerName.trim()) {
    const clean = newBowlerName.trim();
    const existingIdx = inn.bowlers.findIndex(
      (b) => b.name.toLowerCase() === clean.toLowerCase(),
    );
    if (existingIdx >= 0) {
      inn.currentBowlerIdx = existingIdx;
    } else {
      inn.bowlers.push({ name: clean, balls: 0, m: 0, r: 0, w: 0, nb: 0 });
      inn.currentBowlerIdx = inn.bowlers.length - 1;
    }
    inn.needsNewBowler = false;
  }

  return syncCricketView({
    ...match,
    _cricket: {
      ...engine,
      inningsState,
    },
  });
}

export function undoCricketBall(match) {
  const engine = match._cricket;
  if (!engine || !engine.history || engine.history.length === 0) return match;

  const history = [...engine.history];
  const last = history.pop();

  return syncCricketView({
    ...match,
    _manualNote: false,
    _cricket: {
      ...engine,
      currentInningsIdx: last.currentInningsIdx,
      inningsState: last.inningsState,
      history,
    },
  });
}

export function swapCricketStrike(match) {
  const engine = match._cricket;
  if (!engine) return match;
  const inningsState = JSON.parse(JSON.stringify(engine.inningsState));
  const inn = inningsState[engine.currentInningsIdx];
  const tmp = inn.strikerIdx;
  inn.strikerIdx = inn.nonStrikerIdx;
  inn.nonStrikerIdx = tmp;
  return syncCricketView({
    ...match,
    _cricket: { ...engine, inningsState },
  });
}

export function updateCricketNames(match, { strikerName, nonStrikerName, bowlerName }) {
  const engine = match._cricket;
  if (!engine) return match;
  const inningsState = JSON.parse(JSON.stringify(engine.inningsState));
  const inn = inningsState[engine.currentInningsIdx];

  if (strikerName?.trim() && inn.batters[inn.strikerIdx]) {
    inn.batters[inn.strikerIdx].name = strikerName.trim();
  }
  if (nonStrikerName?.trim() && inn.batters[inn.nonStrikerIdx]) {
    inn.batters[inn.nonStrikerIdx].name = nonStrikerName.trim();
  }
  if (bowlerName?.trim() && inn.bowlers[inn.currentBowlerIdx]) {
    inn.bowlers[inn.currentBowlerIdx].name = bowlerName.trim();
  }

  return syncCricketView({
    ...match,
    _cricket: { ...engine, inningsState },
  });
}

export function startSecondInnings(match, openingNames = {}) {
  const engine = match._cricket;
  if (!engine) return match;
  const inningsState = JSON.parse(JSON.stringify(engine.inningsState));
  if (!inningsState[1]) {
    inningsState.push(
      createInningsState(match.teamB.code, match.teamA.code, openingNames),
    );
  }
  return syncCricketView({
    ...match,
    _manualNote: false,
    _cricket: {
      ...engine,
      currentInningsIdx: 1,
      inningsState,
    },
  });
}

export function addFootballGoal(match, { side, player, min }) {
  const teamCode = side === 'A' ? match.teamA.code : match.teamB.code;
  const events = [
    ...(match.football?.events || []),
    {
      min: min?.trim() || match.football?.clock || 'Live',
      team: teamCode,
      player: player?.trim() || `${teamCode} Goal`,
    },
  ];
  const scoreA = events.filter((e) => e.team === match.teamA.code).length;
  const scoreB = events.filter((e) => e.team === match.teamB.code).length;

  return {
    ...match,
    teamA: { ...match.teamA, score: String(scoreA) },
    teamB: { ...match.teamB, score: String(scoreB) },
    football: {
      ...(match.football || { clock: 'Live' }),
      events,
    },
  };
}

export function removeFootballGoal(match, index) {
  const events = (match.football?.events || []).filter((_, i) => i !== index);
  const scoreA = events.filter((e) => e.team === match.teamA.code).length;
  const scoreB = events.filter((e) => e.team === match.teamB.code).length;
  return {
    ...match,
    teamA: { ...match.teamA, score: String(scoreA) },
    teamB: { ...match.teamB, score: String(scoreB) },
    football: {
      ...(match.football || { clock: 'Live' }),
      events,
    },
  };
}

function buildResultSummary(teamACode, scoreA, teamBCode, scoreB, drawWord = 'Tied') {
  if (scoreA > scoreB) return `Full Time · ${teamACode} won ${scoreA}–${scoreB}`;
  if (scoreB > scoreA) return `Full Time · ${teamBCode} won ${scoreB}–${scoreA}`;
  return `Full Time · Match ${drawWord} ${scoreA}–${scoreB}`;
}

export function updateBasketballQuarter(match, { quarterIndex, side, delta }) {
  const quarters = (match.basketball?.quarters || []).map((q, idx) => {
    if (idx !== quarterIndex) return q;
    return {
      ...q,
      a: side === 'A' ? Math.max(0, q.a + delta) : q.a,
      b: side === 'B' ? Math.max(0, q.b + delta) : q.b,
    };
  });
  const totalA = quarters.reduce((sum, q) => sum + q.a, 0);
  const totalB = quarters.reduce((sum, q) => sum + q.b, 0);
  const activeQuarterLabel = quarters[quarterIndex]?.q || 'Q1';
  const isFT = match.status === 'FT';
  const nextClock = isFT ? 'Full Time' : `${activeQuarterLabel} · Live`;
  const nextStatusNote = isFT
    ? buildResultSummary(match.teamA.code, totalA, match.teamB.code, totalB, 'Tied')
    : nextClock;

  return {
    ...match,
    statusNote: nextStatusNote,
    teamA: { ...match.teamA, score: String(totalA) },
    teamB: { ...match.teamB, score: String(totalB) },
    basketball: {
      ...match.basketball,
      quarterClock: nextClock,
      quarters,
    },
  };
}

export function setBasketballQuarterClock(match, quarterClock) {
  if (!match.basketball) return match;
  return {
    ...match,
    statusNote: quarterClock,
    basketball: {
      ...match.basketball,
      quarterClock,
    },
  };
}

export function upsertBasketballScorer(match, { name, squad, pts }) {
  if (!match.basketball) return match;
  const cleanName = name.trim();
  const numericPts = Math.max(0, Number(pts) || 0);
  if (!cleanName) return match;

  const existing = [...(match.basketball.scorers || [])];
  const foundIdx = existing.findIndex(
    (s) => s.name.toLowerCase() === cleanName.toLowerCase() && s.squad === squad,
  );

  if (foundIdx >= 0) {
    existing[foundIdx] = { ...existing[foundIdx], name: cleanName, pts: numericPts };
  } else {
    existing.push({ name: cleanName, squad, pts: numericPts });
  }

  existing.sort((a, b) => b.pts - a.pts);

  return {
    ...match,
    basketball: {
      ...match.basketball,
      scorers: existing,
    },
  };
}

export function adjustBasketballScorer(match, { index, delta }) {
  if (!match.basketball) return match;
  const next = (match.basketball.scorers || [])
    .map((s, idx) =>
      idx === index ? { ...s, pts: Math.max(0, (Number(s.pts) || 0) + delta) } : s,
    )
    .sort((a, b) => b.pts - a.pts);

  return {
    ...match,
    basketball: {
      ...match.basketball,
      scorers: next,
    },
  };
}

export function removeBasketballScorer(match, index) {
  if (!match.basketball) return match;
  const next = (match.basketball.scorers || []).filter((_, idx) => idx !== index);
  return {
    ...match,
    basketball: {
      ...match.basketball,
      scorers: next,
    },
  };
}

export function updateVolleyballSet(match, { setIndex, side, delta }) {
  const pointsPerSet = getVolleyballTargetPoints(match);
  const sets = (match.volleyball?.sets || []).map((s, idx) => {
    if (idx !== setIndex) return s;
    return {
      ...s,
      a: side === 'A' ? Math.max(0, s.a + delta) : s.a,
      b: side === 'B' ? Math.max(0, s.b + delta) : s.b,
    };
  });

  // Girls: 15 pts/set (win by 2) · Boys: 25 pts/set (win by 2) · Best of 3 (2–0 finishes immediately)
  let setsA = 0;
  let setsB = 0;
  sets.forEach((s) => {
    if (s.a >= pointsPerSet && s.a - s.b >= 2) setsA += 1;
    else if (s.b >= pointsPerSet && s.b - s.a >= 2) setsB += 1;
  });

  const summary = sets
    .filter((s) => s.a > 0 || s.b > 0)
    .map((s) => `${s.a}–${s.b}`)
    .join(', ');

  const isMatchWon = setsA >= 2 || setsB >= 2;
  let statusNote = summary ? `Sets: ${summary}` : 'Set 1 In Progress (0–0)';
  if (setsA >= 2) statusNote = `${match.teamA.code} won ${setsA}–${setsB} (${summary})`;
  else if (setsB >= 2) statusNote = `${match.teamB.code} won ${setsB}–${setsA} (${summary})`;

  const nextMatch = {
    ...match,
    status: isMatchWon ? 'FT' : match.status,
    statusNote,
    teamA: { ...match.teamA, score: String(setsA) },
    teamB: { ...match.teamB, score: String(setsB) },
    volleyball: {
      ...match.volleyball,
      pointsPerSet,
      sets,
    },
  };

  if (isMatchWon) {
    nextMatch.completedAt = match.completedAt || Date.now();
  }

  return nextMatch;
}

export function finalizeMatch(match) {
  const now = Date.now();

  if (match.sport === 'Cricket' && match._cricket) {
    const inningsState = JSON.parse(JSON.stringify(match._cricket.inningsState));
    const activeInn = inningsState[match._cricket.currentInningsIdx];
    if (activeInn) {
      activeInn.freeHit = false;
      activeInn.needsNewBowler = false;
    }
    return syncCricketView({
      ...match,
      status: 'FT',
      completedAt: match.completedAt || now,
      _cricket: {
        ...match._cricket,
        inningsState,
      },
    });
  }

  if (match.sport === 'Basketball' && match.basketball) {
    const scoreA = Number(match.teamA?.score) || 0;
    const scoreB = Number(match.teamB?.score) || 0;
    return {
      ...match,
      status: 'FT',
      completedAt: match.completedAt || now,
      statusNote: buildResultSummary(
        match.teamA.code,
        scoreA,
        match.teamB.code,
        scoreB,
        'Tied',
      ),
      basketball: {
        ...match.basketball,
        quarterClock: 'Full Time',
      },
    };
  }

  if (match.sport === 'Football' && match.football) {
    const scoreA = Number(match.teamA?.score) || 0;
    const scoreB = Number(match.teamB?.score) || 0;
    return {
      ...match,
      status: 'FT',
      completedAt: match.completedAt || now,
      statusNote: buildResultSummary(
        match.teamA.code,
        scoreA,
        match.teamB.code,
        scoreB,
        'Drawn',
      ),
      football: {
        ...match.football,
        clock: 'FT',
      },
    };
  }

  if (match.sport === 'Volleyball' && match.volleyball) {
    const pointsPerSet = getVolleyballTargetPoints(match);
    const sets = match.volleyball.sets || [];

    // First count officially won sets (win by 2)
    let setsA = 0;
    let setsB = 0;
    sets.forEach((s) => {
      if (s.a >= pointsPerSet && s.a - s.b >= 2) setsA += 1;
      else if (s.b >= pointsPerSet && s.b - s.a >= 2) setsB += 1;
    });

    // If manually ended early (e.g., 15–14 sudden death or retirement), award played sets by lead
    if (setsA < 2 && setsB < 2) {
      let manualA = 0;
      let manualB = 0;
      sets.forEach((s) => {
        if (s.a > s.b) manualA += 1;
        else if (s.b > s.a) manualB += 1;
      });
      setsA = manualA;
      setsB = manualB;
    }

    const summary = sets
      .filter((s) => s.a > 0 || s.b > 0)
      .map((s) => `${s.a}–${s.b}`)
      .join(', ');

    let statusNote = summary ? `Full Time (${summary})` : 'Full Time';
    if (setsA > setsB) {
      statusNote = `${match.teamA.code} won ${setsA}–${setsB}${summary ? ` (${summary})` : ''}`;
    } else if (setsB > setsA) {
      statusNote = `${match.teamB.code} won ${setsB}–${setsA}${summary ? ` (${summary})` : ''}`;
    }

    return {
      ...match,
      status: 'FT',
      completedAt: match.completedAt || now,
      statusNote,
      teamA: { ...match.teamA, score: String(setsA) },
      teamB: { ...match.teamB, score: String(setsB) },
      volleyball: {
        ...match.volleyball,
        pointsPerSet,
      },
    };
  }

  return {
    ...match,
    status: 'FT',
    completedAt: match.completedAt || now,
  };
}