import { useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  OFFICIAL_EVENTS,
  ROSTER_SPORTS,
  SQUAD_CODES,
  SQUAD_META,
  saveAnnouncements,
  saveLeaderboardResults,
  saveLiveMatches,
  saveScheduleFixtures,
  saveTeamsSquads,
  subscribeLeaderboard,
  subscribeLive,
  subscribeSchedule,
  subscribeTeams,
} from '../lib/frolicDb';
import {
  addFootballGoal,
  adjustBasketballScorer,
  applyCricketBall,
  createMatch,
  finalizeMatch,
  formatOvers,
  removeBasketballScorer,
  removeFootballGoal,
  selectCricketBowler,
  setBasketballQuarterClock,
  startSecondInnings,
  swapCricketStrike,
  undoCricketBall,
  updateBasketballQuarter,
  updateCricketNames,
  updateVolleyballSet,
  upsertBasketballScorer,
} from '../lib/matchBuilders';

const ADMIN_TABS = [
  { id: 'live', label: 'Live Scorer' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'feed', label: 'Campus Feed' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'teams', label: 'Teams' },
];

const SCHEDULE_DAYS = [
  { id: 'day-1', label: 'Day 01 · 21 Dec' },
  { id: 'day-2', label: 'Day 02 · 22 Dec' },
  { id: 'day-3', label: 'Day 03 · 23 Dec' },
];

const DISMISSAL_TYPES = ['Bowled', 'Caught', 'LBW', 'Run Out', 'Stumped'];

const RUN_OUT_RUN_OPTIONS = [
  { runs: 0, label: '0', hint: 'Out on 1st' },
  { runs: 1, label: '1', hint: 'Out on 2nd' },
  { runs: 2, label: '2', hint: 'Out on 3rd' },
  { runs: 3, label: '3', hint: 'Out on 4th' },
];

const BASKETBALL_CLOCK_OPTIONS = [
  'Q1 · Live',
  'Q2 · Live',
  'Half Time',
  'Q3 · Live',
  'Q4 · Live',
];

const ALL_SPORTS = [
  'Cricket',
  'Football',
  'Tug of War',
  'Basketball',
  'Volleyball',
  'Badminton (Doubles)',
  'Athletics · 100m',
  'Athletics · 400m',
  'Athletics · 4×100m Relay',
  'Shot Put',
  'Chess',
  'Carrom (Doubles)',
  'Table Tennis',
  'Face Painting',
];

function formatFeedTimestamp(item) {
  const rawTime = String(item?.time || '').trim();
  if (rawTime.includes('·')) return rawTime;

  let ts = typeof item?.createdAt === 'number' ? item.createdAt : 0;
  if (!ts && typeof item?.id === 'string') {
    const match = item.id.match(/(\d{10,})$/);
    if (match) ts = Number(match[1]);
  }
  if (!ts) return rawTime;

  const dateStr = new Date(ts).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
  return rawTime ? `${dateStr} · ${rawTime}` : dateStr;
}

function getCricketRoster(squadsData, squadCode) {
  const rosters = squadsData?.[squadCode]?.rosters;
  if (!rosters || typeof rosters !== 'object') return [];

  let list = [];
  if (Array.isArray(rosters.Cricket) && rosters.Cricket.length > 0) {
    list = rosters.Cricket;
  } else {
    const cricketKey = Object.keys(rosters).find((k) =>
      k.toLowerCase().includes('cricket'),
    );
    if (cricketKey && Array.isArray(rosters[cricketKey])) {
      list = rosters[cricketKey];
    }
  }

  const seen = new Set();
  const unique = [];
  list.forEach((raw) => {
    const name = String(raw || '').trim();
    if (!name) return;
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(name);
    }
  });
  return unique;
}

function CricketPlayerPicker({
  players = [],
  hasRoster = false,
  value = '',
  onChange,
  placeholder = 'Select player...',
  fallbackPlaceholder = 'Type player name...',
  squadLabel = '',
  disabled = false,
  className = '',
  allowClear = true,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter((name) => name.toLowerCase().includes(q));
  }, [players, search]);

  // If squad is NOT updated in Teams tab, allow manual typing
  if (!hasRoster) {
    return (
      <input
        type="text"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={fallbackPlaceholder}
        className={`adm-input ${className}`}
      />
    );
  }

  // Edge-case safeguard: squad exists in Teams tab, but every listed player was already used
  if (players.length === 0) {
    return (
      <div className={className}>
        <input
          type="text"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={fallbackPlaceholder}
          className="adm-input"
        />
        <p className="mt-1 text-[10px] text-[#fde68a]/75">
          All listed {squadLabel || 'squad'} roster players are already used — type name manually.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="flex items-center">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setSearch('');
            setOpen((prev) => !prev);
          }}
          className="adm-input flex items-center justify-between gap-2 text-left"
          style={{
            borderColor: open ? '#f5b942' : undefined,
            cursor: disabled ? 'not-allowed' : 'pointer',
          }}
        >
          <span className={value ? 'truncate font-semibold text-[#fde68a]' : 'truncate text-[#fbeee0]/50'}>
            {value || placeholder}
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <span className="rounded bg-[#f5b942]/15 px-1.5 py-0.5 font-helvetica text-[9px] font-bold uppercase tracking-wider text-[#fde68a]">
              {players.length} {squadLabel ? `${squadLabel}` : 'left'}
            </span>
            <span className="text-[11px] text-[#fbeee0]/60">{open ? '▲' : '▼'}</span>
          </span>
        </button>

        {allowClear && value && !disabled && (
          <button
            type="button"
            title="Clear selection"
            onClick={() => onChange('')}
            className="ml-1.5 rounded border border-[#fbeee0]/20 bg-[#17110e] px-2 py-2.5 text-[11px] font-bold text-[#fbeee0]/70 hover:border-[#e0341f] hover:text-[#fca5a5]"
          >
            ✕
          </button>
        )}
      </div>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-md border border-[#f5b942]/70 bg-[#140d0a] shadow-2xl">
          <div className="border-b border-[#fbeee0]/12 bg-[#1c120d] px-2.5 py-2">
            <p className="font-helvetica text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#fde68a]">
              {squadLabel ? `${squadLabel} Cricket Squad` : 'Cricket Squad'} · Select Player ({players.length})
            </p>
            {players.length > 5 && (
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter squad list..."
                className="adm-input mt-1.5"
                style={{ padding: '6px 10px', fontSize: '12px' }}
              />
            )}
          </div>

          <div className="max-h-52 overflow-y-auto py-1">
            {filteredPlayers.length === 0 ? (
              <p className="px-3 py-2.5 text-[12px] text-[#fbeee0]/55">
                No matching player in squad roster.
              </p>
            ) : (
              filteredPlayers.map((player) => {
                const isSelected = value.toLowerCase() === player.toLowerCase();
                return (
                  <button
                    key={player}
                    type="button"
                    onClick={() => {
                      onChange(player);
                      setOpen(false);
                      setSearch('');
                    }}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left font-helvetica text-[13px] transition-colors ${
                      isSelected
                        ? 'bg-[#e0341f] font-bold text-[#fbeee0]'
                        : 'text-[#fbeee0]/90 hover:bg-[#f5b942]/18 hover:text-[#fde68a]'
                    }`}
                  >
                    <span>{player}</span>
                    {isSelected && <span className="text-[11px]">✓</span>}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState('live');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  // Real-time Firestore state
  const [matches, setMatches] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [results, setResults] = useState([]);
  const [fixtures, setFixtures] = useState([]);
  const [squadsData, setSquadsData] = useState({});

  // Live Scorer state
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [newMatch, setNewMatch] = useState({
    sport: 'Cricket',
    division: 'Boys',
    round: 'Quarterfinal 1',
    venue: 'Main Ground Pitch',
    teamACode: 'CSE',
    teamBCode: 'ME',
    maxOvers: 10,
    toss: '',
    striker: '',
    nonStriker: '',
    bowler: '',
  });

  // Cricket interactive controls
  const [editNamesOpen, setEditNamesOpen] = useState(false);
  const [strikerInput, setStrikerInput] = useState('');
  const [nonStrikerInput, setNonStrikerInput] = useState('');
  const [bowlerInput, setBowlerInput] = useState('');

  const [activeExtraDrawer, setActiveExtraDrawer] = useState(null); // null | 'NOBALL' | 'WIDE' | 'BYE'
  const [nbRunType, setNbRunType] = useState('bat'); // 'bat' | 'bye' | 'legbye'
  const [byeType, setByeType] = useState('BYE'); // 'BYE' | 'LEGBYE'

  const [newBowlerName, setNewBowlerName] = useState('');
  const [wicketModalOpen, setWicketModalOpen] = useState(false);
  const [wicketSide, setWicketSide] = useState('striker');
  const [wicketType, setWicketType] = useState('Bowled');
  const [wicketExtraType, setWicketExtraType] = useState('NONE'); // 'NONE' | 'WIDE' | 'NOBALL'
  const [wicketRuns, setWicketRuns] = useState(0);
  const [wicketRunType, setWicketRunType] = useState('bat'); // 'bat' | 'bye' | 'legbye'
  const [wicketNextOnStrike, setWicketNextOnStrike] = useState('new'); // 'new' | 'surviving'
  const [newBatterName, setNewBatterName] = useState('');

  const [secondInnOpen, setSecondInnOpen] = useState(false);
  const [inn2Striker, setInn2Striker] = useState('');
  const [inn2NonStriker, setInn2NonStriker] = useState('');
  const [inn2Bowler, setInn2Bowler] = useState('');

  // Football / Basketball / Volleyball controls
  const [goalPlayer, setGoalPlayer] = useState('');
  const [goalMin, setGoalMin] = useState('');
  const [bballQuarterIdx, setBballQuarterIdx] = useState(0);
  const [bballScorerName, setBballScorerName] = useState('');
  const [bballScorerSquad, setBballScorerSquad] = useState('CSE');
  const [bballScorerPts, setBballScorerPts] = useState('');
  const [vballSetIdx, setVballSetIdx] = useState(0);

  // Leaderboard state
  const [selectedEventId, setSelectedEventId] = useState(OFFICIAL_EVENTS[0].id);
  const [firstSquad, setFirstSquad] = useState('');
  const [secondSquad, setSecondSquad] = useState('');
  const [thirdSquad, setThirdSquad] = useState('');

  // Campus Feed state
  const [feedTitle, setFeedTitle] = useState('');
  const [feedBody, setFeedBody] = useState('');
  const [feedVenue, setFeedVenue] = useState('Main Ground, RVSCET');
  const [feedPinned, setFeedPinned] = useState(false);

  // Schedule state
  const [schedDay, setSchedDay] = useState('day-1');
  const [newFixture, setNewFixture] = useState({
    time: '10:30 AM',
    sport: 'Cricket',
    division: '',
    round: 'Quarterfinal 1',
    venue: 'Main Ground Pitch',
    teamA: 'CSE',
    teamB: 'ME',
    status: 'UPCOMING',
    score: '',
  });

  // Teams state
  const [editSquadCode, setEditSquadCode] = useState('CSE');
  const [boysOverall, setBoysOverall] = useState('');
  const [girlsOverall, setGirlsOverall] = useState('');
  const [hodName, setHodName] = useState('');
  const [rosterSport, setRosterSport] = useState(ROSTER_SPORTS[0]);
  const [rosterText, setRosterText] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__frolicToastTimer);
    window.__frolicToastTimer = window.setTimeout(() => setToast(''), 2600);
  };

  // Auth listener
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return undefined;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Firestore real-time subscriptions once signed in
  useEffect(() => {
    if (!user) return undefined;
    const unsubLive = subscribeLive((data) => {
      setMatches(data.matches || []);
      setAnnouncements(data.announcements || []);
    });
    const unsubLb = subscribeLeaderboard((data) => {
      setResults(data.results || []);
    });
    const unsubSched = subscribeSchedule((data) => {
      setFixtures(data.fixtures || []);
    });
    const unsubTeams = subscribeTeams((data) => {
      setSquadsData(data.squads || {});
    });
    return () => {
      unsubLive();
      unsubLb();
      unsubSched();
      unsubTeams();
    };
  }, [user]);

  const activeMatch = useMemo(() => {
    if (matches.length === 0) return null;
    return matches.find((m) => m.id === selectedMatchId) || matches[0];
  }, [matches, selectedMatchId]);

  const isMatchFT = activeMatch?.status === 'FT';

  const activeCricketInn = useMemo(() => {
    if (activeMatch?.sport !== 'Cricket' || !activeMatch._cricket) return null;
    return activeMatch._cricket.inningsState[activeMatch._cricket.currentInningsIdx] || null;
  }, [activeMatch]);

  const activeStriker = activeCricketInn?.batters?.[activeCricketInn.strikerIdx] || null;
  const activeNonStriker = activeCricketInn?.batters?.[activeCricketInn.nonStrikerIdx] || null;
  const activeBowler = activeCricketInn?.bowlers?.[activeCricketInn.currentBowlerIdx] || null;

  const survivingBatterName =
    wicketSide === 'striker'
      ? activeNonStriker?.name || 'Non-Striker'
      : activeStriker?.name || 'Striker';

  // ---- CRICKET SQUAD ROSTERS (FROM TEAMS TAB) ----
  // 1) For New Live Match Form (1st Innings)
  const newMatchBattingRoster = useMemo(
    () => getCricketRoster(squadsData, newMatch.teamACode),
    [squadsData, newMatch.teamACode],
  );
  const newMatchBowlingRoster = useMemo(
    () => getCricketRoster(squadsData, newMatch.teamBCode),
    [squadsData, newMatch.teamBCode],
  );
  const newMatchStrikerOptions = useMemo(
    () =>
      newMatchBattingRoster.filter(
        (p) => p.toLowerCase() !== newMatch.nonStriker.trim().toLowerCase(),
      ),
    [newMatchBattingRoster, newMatch.nonStriker],
  );
  const newMatchNonStrikerOptions = useMemo(
    () =>
      newMatchBattingRoster.filter(
        (p) => p.toLowerCase() !== newMatch.striker.trim().toLowerCase(),
      ),
    [newMatchBattingRoster, newMatch.striker],
  );

  // 2) For Active Cricket Innings (Wickets, Bowler Changes, Edit Names)
  const activeBattingRoster = useMemo(
    () => getCricketRoster(squadsData, activeCricketInn?.battingCode),
    [squadsData, activeCricketInn?.battingCode],
  );
  const activeBowlingRoster = useMemo(
    () => getCricketRoster(squadsData, activeCricketInn?.bowlingCode),
    [squadsData, activeCricketInn?.bowlingCode],
  );

  const remainingBattingRoster = useMemo(() => {
    if (!activeCricketInn || activeBattingRoster.length === 0) return [];
    const used = new Set(
      (activeCricketInn.batters || []).map((b) => String(b.name || '').trim().toLowerCase()),
    );
    return activeBattingRoster.filter((p) => !used.has(p.toLowerCase()));
  }, [activeCricketInn, activeBattingRoster]);

  const remainingBowlingRoster = useMemo(() => {
    if (!activeCricketInn || activeBowlingRoster.length === 0) return [];
    const bowled = new Set(
      (activeCricketInn.bowlers || []).map((bw) => String(bw.name || '').trim().toLowerCase()),
    );
    return activeBowlingRoster.filter((p) => !bowled.has(p.toLowerCase()));
  }, [activeCricketInn, activeBowlingRoster]);

  // Edit-names options (allow keeping current player or switching to any unused squad member)
  const editStrikerOptions = useMemo(() => {
    if (!activeCricketInn || activeBattingRoster.length === 0) return [];
    const otherBatters = new Set(
      (activeCricketInn.batters || [])
        .filter((_, idx) => idx !== activeCricketInn.strikerIdx)
        .map((b) => String(b.name || '').trim().toLowerCase()),
    );
    if (nonStrikerInput.trim()) otherBatters.add(nonStrikerInput.trim().toLowerCase());
    return activeBattingRoster.filter((p) => !otherBatters.has(p.toLowerCase()));
  }, [activeCricketInn, activeBattingRoster, nonStrikerInput]);

  const editNonStrikerOptions = useMemo(() => {
    if (!activeCricketInn || activeBattingRoster.length === 0) return [];
    const otherBatters = new Set(
      (activeCricketInn.batters || [])
        .filter((_, idx) => idx !== activeCricketInn.nonStrikerIdx)
        .map((b) => String(b.name || '').trim().toLowerCase()),
    );
    if (strikerInput.trim()) otherBatters.add(strikerInput.trim().toLowerCase());
    return activeBattingRoster.filter((p) => !otherBatters.has(p.toLowerCase()));
  }, [activeCricketInn, activeBattingRoster, strikerInput]);

  const editBowlerOptions = useMemo(() => {
    if (!activeCricketInn || activeBowlingRoster.length === 0) return [];
    const otherBowlers = new Set(
      (activeCricketInn.bowlers || [])
        .filter((_, idx) => idx !== activeCricketInn.currentBowlerIdx)
        .map((bw) => String(bw.name || '').trim().toLowerCase()),
    );
    return activeBowlingRoster.filter((p) => !otherBowlers.has(p.toLowerCase()));
  }, [activeCricketInn, activeBowlingRoster]);

  // 3) For 2nd Innings Opening Players Form
  const inn2BattingRoster = useMemo(
    () => getCricketRoster(squadsData, activeMatch?.teamB?.code),
    [squadsData, activeMatch?.teamB?.code],
  );
  const inn2BowlingRoster = useMemo(
    () => getCricketRoster(squadsData, activeMatch?.teamA?.code),
    [squadsData, activeMatch?.teamA?.code],
  );
  const inn2StrikerOptions = useMemo(
    () =>
      inn2BattingRoster.filter(
        (p) => p.toLowerCase() !== inn2NonStriker.trim().toLowerCase(),
      ),
    [inn2BattingRoster, inn2NonStriker],
  );
  const inn2NonStrikerOptions = useMemo(
    () =>
      inn2BattingRoster.filter(
        (p) => p.toLowerCase() !== inn2Striker.trim().toLowerCase(),
      ),
    [inn2BattingRoster, inn2Striker],
  );

  const isCricketInningsComplete = useMemo(() => {
    if (!activeCricketInn || !activeMatch?._cricket) return false;
    const { maxOvers, currentInningsIdx, inningsState } = activeMatch._cricket;
    const target = currentInningsIdx === 1 && inningsState[0] ? inningsState[0].runs + 1 : null;
    const chased = target !== null && activeCricketInn.runs >= target;
    return (
      activeCricketInn.wickets >= 10 ||
      activeCricketInn.legalBalls >= maxOvers * 6 ||
      chased
    );
  }, [activeCricketInn, activeMatch]);

  const isFreeHitActive =
    Boolean(activeCricketInn?.freeHit) && !isCricketInningsComplete && !isMatchFT;
  const ballsInCurrentOver = activeCricketInn ? activeCricketInn.legalBalls % 6 : 0;
  const ballsLeftInOver = ballsInCurrentOver === 0 ? 6 : 6 - ballsInCurrentOver;
  const isMidOver = ballsInCurrentOver > 0 && !isCricketInningsComplete && !isMatchFT;
  const activeBowlerNbCount = activeBowler?.nb || 0;

  // Non-striker can ONLY be Run Out; No-Ball & Free Hit only allow Run Out; Wide allows Stumped/Run Out
  const allowedDismissalTypes = useMemo(() => {
    if (wicketSide === 'nonStriker') return ['Run Out'];
    if (wicketExtraType === 'NOBALL') return ['Run Out'];
    if (wicketExtraType === 'WIDE') return ['Stumped', 'Run Out'];
    if (isFreeHitActive) return ['Run Out'];
    return DISMISSAL_TYPES;
  }, [wicketSide, wicketExtraType, isFreeHitActive]);

  // Keep rename inputs 100% synced whenever striker, non-striker, bowler, or match changes
  useEffect(() => {
    setStrikerInput(activeStriker?.name || '');
    setNonStrikerInput(activeNonStriker?.name || '');
    setBowlerInput(activeBowler?.name || '');
  }, [
    activeMatch?.id,
    activeMatch?._cricket?.currentInningsIdx,
    activeCricketInn?.strikerIdx,
    activeCricketInn?.nonStrikerIdx,
    activeCricketInn?.currentBowlerIdx,
    activeStriker?.name,
    activeNonStriker?.name,
    activeBowler?.name,
  ]);

  // Close transient modals & drawers when switching match
  useEffect(() => {
    setWicketModalOpen(false);
    setActiveExtraDrawer(null);
    setSecondInnOpen(false);
    setEditNamesOpen(false);
    setNewBowlerName('');
    setNbRunType('bat');
    setByeType('BYE');
    setWicketExtraType('NONE');
    setWicketRuns(0);
    setWicketRunType('bat');
    setWicketNextOnStrike('new');
    if (activeMatch?.teamA?.code) {
      setBballScorerSquad(activeMatch.teamA.code);
    }
  }, [activeMatch?.id, activeMatch?.teamA?.code]);

  // Sync Leaderboard form when event changes
  const selectedEvent = useMemo(
    () => OFFICIAL_EVENTS.find((e) => e.id === selectedEventId) || OFFICIAL_EVENTS[0],
    [selectedEventId],
  );

  useEffect(() => {
    const existing = results.find((r) => r.eventId === selectedEventId);
    setFirstSquad(existing?.first || '');
    setSecondSquad(existing?.second || '');
    setThirdSquad(existing?.third || '');
  }, [selectedEventId, results]);

  // Sync Teams form when squad or sport changes
  useEffect(() => {
    const sq = squadsData[editSquadCode] || {};
    setBoysOverall(sq.boysOverall || '');
    setGirlsOverall(sq.girlsOverall || '');
    setHodName(sq.hod || '');
    const list = sq.rosters?.[rosterSport] || [];
    setRosterText(list.join('\n'));
  }, [editSquadCode, rosterSport, squadsData]);

  // Standings preview calculation (exact 4 / 2 / 1 per player)
  const standingsPreview = useMemo(() => {
    const tally = {};
    SQUAD_CODES.forEach((c) => {
      tally[c] = { code: c, pts: 0, gold: 0, silver: 0, bronze: 0 };
    });
    results.forEach((res) => {
      const ev = OFFICIAL_EVENTS.find((e) => e.id === res.eventId);
      if (!ev) return;
      if (res.first && tally[res.first]) {
        tally[res.first].pts += 4 * ev.players;
        tally[res.first].gold += 1;
      }
      if (res.second && tally[res.second]) {
        tally[res.second].pts += 2 * ev.players;
        tally[res.second].silver += 1;
      }
      if (ev.hasThird && res.third && tally[res.third]) {
        tally[res.third].pts += 1 * ev.players;
        tally[res.third].bronze += 1;
      }
    });
    return Object.values(tally).sort((a, b) => b.pts - a.pts || b.gold - a.gold);
  }, [results]);

  const commitMatches = async (updated, message = 'Score synced live ✓') => {
    setBusy(true);
    try {
      await saveLiveMatches(updated);
      showToast(message);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const updateActiveMatch = (transformFn, message) => {
    if (!activeMatch) return;
    const updated = matches.map((m) =>
      m.id === activeMatch.id ? transformFn(m) : m,
    );
    commitMatches(updated, message);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!auth) return;
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setShowPassword(false);
    } catch (err) {
      setAuthError(err.message.replace('Firebase: ', ''));
    } finally {
      setSigningIn(false);
    }
  };

  const handleCreateMatch = async (e) => {
    e.preventDefault();
    if (newMatch.teamACode === newMatch.teamBCode) {
      showToast('Pick two different squads');
      return;
    }
    const boysOnly = newMatch.sport === 'Cricket' || newMatch.sport === 'Football';
    const created = createMatch({
      ...newMatch,
      division: boysOnly ? 'Boys' : newMatch.division || 'Boys',
    });
    setSelectedMatchId(created.id);
    setNewMatch((prev) => ({
      ...prev,
      striker: '',
      nonStriker: '',
      bowler: '',
      toss: '',
    }));
    await commitMatches([created, ...matches], `${created.sport} match is LIVE ✓`);
  };

  const handleFinalizeMatch = () => {
    if (!activeMatch) return;
    if (
      activeMatch.status === 'LIVE' &&
      !window.confirm(
        `Mark ${activeMatch.teamA.code} vs ${activeMatch.teamB.code} as Full Time (FT)? Scoring will be locked.`,
      )
    ) {
      return;
    }
    setActiveExtraDrawer(null);
    setWicketModalOpen(false);
    updateActiveMatch((m) => finalizeMatch(m), 'Match marked Full Time (FT) ✓');
  };

  const handleDeleteMatch = async (id) => {
    if (!window.confirm('Delete this match from Live Center?')) return;
    const updated = matches.filter((m) => m.id !== id);
    await commitMatches(updated, 'Match removed');
  };

  const handleOpenWicketModal = () => {
    setActiveExtraDrawer(null);
    setWicketExtraType('NONE');
    setWicketRuns(0);
    setWicketRunType('bat');
    setWicketSide('striker');
    setWicketType(isFreeHitActive ? 'Run Out' : 'Bowled');
    setWicketNextOnStrike('new');
    setNewBatterName('');
    setWicketModalOpen(true);
  };

  const handleSelectWicketSide = (side) => {
    setWicketSide(side);
    if (side === 'nonStriker') {
      // A non-striker can only get out via Run Out
      setWicketType('Run Out');
      setWicketNextOnStrike('surviving');
    } else {
      setWicketNextOnStrike('new');
    }
  };

  const handleSelectWicketExtraType = (nextExtra) => {
    setWicketExtraType(nextExtra);
    if (wicketSide === 'nonStriker') {
      setWicketType('Run Out');
      return;
    }
    if (nextExtra === 'NOBALL') {
      setWicketType('Run Out');
    } else if (nextExtra === 'WIDE') {
      setWicketRunType('bat');
      if (wicketType !== 'Stumped' && wicketType !== 'Run Out') {
        setWicketType('Stumped');
      }
    } else if (isFreeHitActive) {
      setWicketType('Run Out');
    }
  };

  const handleConfirmWicket = (e) => {
    e.preventDefault();
    if (
      activeCricketInn &&
      activeCricketInn.wickets < 9 &&
      activeBattingRoster.length > 0 &&
      remainingBattingRoster.length > 0 &&
      !newBatterName.trim()
    ) {
      showToast('Select the incoming batter from the squad list');
      return;
    }

    const safeDismissal = allowedDismissalTypes.includes(wicketType)
      ? wicketType
      : allowedDismissalTypes[0];
    const isRunOut = safeDismissal === 'Run Out';
    const runsToApply = isRunOut || wicketExtraType !== 'NONE' ? wicketRuns : 0;

    updateActiveMatch(
      (m) =>
        applyCricketBall(m, {
          type: 'WICKET',
          runs: runsToApply,
          runOutRunType: wicketExtraType === 'WIDE' ? 'bat' : wicketRunType,
          extraType: wicketExtraType,
          dismissedSide: wicketSide,
          dismissalType: safeDismissal,
          nextOnStrike: isRunOut ? wicketNextOnStrike : 'auto',
          nextBatterName: newBatterName,
        }),
      wicketExtraType === 'NOBALL'
        ? 'Wicket on No-Ball recorded · FREE HIT next ✓'
        : isRunOut && runsToApply > 0
          ? `Run Out (+${runsToApply} completed) recorded ✓`
          : 'Wicket recorded live ✓',
    );
    setWicketModalOpen(false);
    setNewBatterName('');
    setWicketSide('striker');
    setWicketType('Bowled');
    setWicketExtraType('NONE');
    setWicketRuns(0);
    setWicketRunType('bat');
    setWicketNextOnStrike('new');
  };

  const handleRecordExtra = (payload, toastMsg) => {
    updateActiveMatch((m) => applyCricketBall(m, payload), toastMsg);
    setActiveExtraDrawer(null);
    setNbRunType('bat');
  };

  const handleAddNewBowler = (e) => {
    e.preventDefault();
    if (!newBowlerName.trim()) {
      showToast('Select or enter a bowler name');
      return;
    }
    updateActiveMatch(
      (m) => selectCricketBowler(m, { newBowlerName }),
      `${newBowlerName.trim()} bowling now ✓`,
    );
    setNewBowlerName('');
  };

  const handleStartSecondInnings = (e) => {
    e.preventDefault();
    updateActiveMatch(
      (m) =>
        startSecondInnings(m, {
          striker: inn2Striker,
          nonStriker: inn2NonStriker,
          bowler: inn2Bowler,
        }),
      '2nd Innings started ✓',
    );
    setSecondInnOpen(false);
    setInn2Striker('');
    setInn2NonStriker('');
    setInn2Bowler('');
  };

  const handleSaveResult = async (e) => {
    e.preventDefault();
    if (!firstSquad) {
      showToast('Select 1st Place / Winner');
      return;
    }
    setBusy(true);
    try {
      const nextEntry = {
        eventId: selectedEvent.id,
        first: firstSquad,
        second: secondSquad || '',
        third: selectedEvent.hasThird ? thirdSquad || '' : '',
      };
      const filtered = results.filter((r) => r.eventId !== selectedEvent.id);
      await saveLeaderboardResults([nextEntry, ...filtered]);
      showToast(`${selectedEvent.name} result locked ✓`);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleClearResult = async (eventId) => {
    setBusy(true);
    try {
      const filtered = results.filter((r) => r.eventId !== eventId);
      await saveLeaderboardResults(filtered);
      showToast('Result cleared');
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!feedTitle.trim() || !feedBody.trim()) return;
    setBusy(true);
    try {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      });
      const clockStr = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const item = {
        id: `ann-${now.getTime()}`,
        createdAt: now.getTime(),
        pinned: feedPinned,
        time: `${dateStr} · ${clockStr}`,
        venue: feedVenue.trim() || 'RVSCET Campus',
        title: feedTitle.trim(),
        body: feedBody.trim(),
      };
      if (feedPinned) {
        await saveAnnouncements([item, ...announcements]);
      } else {
        const pinnedItems = announcements.filter((a) => a.pinned);
        const unpinnedItems = announcements.filter((a) => !a.pinned);
        await saveAnnouncements([...pinnedItems, item, ...unpinnedItems]);
      }
      setFeedTitle('');
      setFeedBody('');
      setFeedPinned(false);
      showToast('Campus Feed updated ✓');
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePin = async (id) => {
    const toggled = announcements.map((a) =>
      a.id === id ? { ...a, pinned: !a.pinned } : a,
    );
    const sorted = [
      ...toggled.filter((a) => a.pinned),
      ...toggled.filter((a) => !a.pinned),
    ];
    setBusy(true);
    try {
      await saveAnnouncements(sorted);
      showToast('Pin updated ✓');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    setBusy(true);
    try {
      await saveAnnouncements(announcements.filter((a) => a.id !== id));
      showToast('Announcement deleted');
    } finally {
      setBusy(false);
    }
  };

  const handleAddFixture = async (e) => {
    e.preventDefault();
    if (newFixture.teamA === newFixture.teamB) {
      showToast('Pick two different squads');
      return;
    }
    setBusy(true);
    try {
      const item = {
        id: `fix-${Date.now()}`,
        day: schedDay,
        ...newFixture,
      };
      await saveScheduleFixtures([...fixtures, item]);
      showToast('Fixture added to Schedule ✓');
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleCycleFixtureStatus = async (id) => {
    const order = ['UPCOMING', 'LIVE', 'FT'];
    const updated = fixtures.map((f) => {
      if (f.id !== id) return f;
      const nextStatus = order[(order.indexOf(f.status) + 1) % order.length];
      return { ...f, status: nextStatus };
    });
    setBusy(true);
    try {
      await saveScheduleFixtures(updated);
      showToast('Fixture status updated ✓');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteFixture = async (id) => {
    setBusy(true);
    try {
      await saveScheduleFixtures(fixtures.filter((f) => f.id !== id));
      showToast('Fixture deleted');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTeam = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const existing = squadsData[editSquadCode] || {};
      const cleanedPlayers = rosterText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const updatedSquads = {
        ...squadsData,
        [editSquadCode]: {
          ...existing,
          boysOverall: boysOverall.trim(),
          girlsOverall: girlsOverall.trim(),
          hod: hodName.trim(),
          rosters: {
            ...(existing.rosters || {}),
            [rosterSport]: cleanedPlayers,
          },
        },
      };
      await saveTeamsSquads(updatedSquads);
      showToast(`${editSquadCode} (${rosterSport}) saved ✓`);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const dayFixtures = useMemo(
    () => fixtures.filter((f) => f.day === schedDay),
    [fixtures, schedDay],
  );

  const isLiveSportBoysOnly =
    newMatch.sport === 'Cricket' || newMatch.sport === 'Football';

  const liveTeamBOptions = useMemo(
    () => SQUAD_CODES.filter((c) => c !== newMatch.teamACode),
    [newMatch.teamACode],
  );

  const scheduleTeamBOptions = useMemo(
    () => SQUAD_CODES.filter((c) => c !== newFixture.teamA),
    [newFixture.teamA],
  );

  const leaderboardSecondOptions = useMemo(
    () => SQUAD_CODES.filter((c) => c !== firstSquad),
    [firstSquad],
  );

  const leaderboardThirdOptions = useMemo(
    () => SQUAD_CODES.filter((c) => c !== firstSquad && c !== secondSquad),
    [firstSquad, secondSquad],
  );

  const padDisabled =
    busy ||
    isMatchFT ||
    Boolean(activeCricketInn?.needsNewBowler) ||
    isCricketInningsComplete;

  const needsBasketballFtRepair =
    isMatchFT &&
    activeMatch?.sport === 'Basketball' &&
    activeMatch?.basketball?.quarterClock !== 'Full Time';

  return (
    <div className="frolic-admin min-h-screen bg-[#0c0908] pb-20 pt-24 text-[#fbeee0]">
      {/* Scoped overrides so public/spirit.css never breaks admin buttons/inputs */}
      <style>{`
        .frolic-admin .adm-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 14px;
          border-radius: 4px;
          border: 1px solid rgba(251, 238, 224, 0.22);
          background: #17110e;
          color: #fbeee0;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 150ms ease, border-color 150ms ease, transform 80ms ease;
        }
        .frolic-admin .adm-btn:active { transform: scale(0.97); }
        .frolic-admin .adm-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .frolic-admin .adm-btn-primary {
          background: #e0341f;
          border-color: #e0341f;
          color: #fbeee0;
        }
        .frolic-admin .adm-btn-gold {
          background: #f5b942;
          border-color: #f5b942;
          color: #0c0908;
        }
        .frolic-admin .adm-btn-danger {
          background: rgba(224, 52, 31, 0.16);
          border-color: rgba(224, 52, 31, 0.55);
          color: #fca5a5;
        }
        .frolic-admin .adm-tab {
          padding: 10px 14px;
          border-radius: 4px;
          border: 1px solid rgba(251, 238, 224, 0.16);
          background: #140e0c;
          color: rgba(251, 238, 224, 0.72);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          white-space: nowrap;
          cursor: pointer;
        }
        .frolic-admin .adm-tab:disabled { opacity: 0.32; cursor: not-allowed; }
        .frolic-admin .adm-tab-active {
          background: #e0341f;
          border-color: #e0341f;
          color: #fbeee0;
        }
        .frolic-admin .adm-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 4px;
          border: 1px solid rgba(251, 238, 224, 0.2);
          background: #0c0806;
          color: #fbeee0;
          font-size: 14px;
          outline: none;
        }
        .frolic-admin .adm-input:focus {
          border-color: #e0341f;
        }
        .frolic-admin .adm-input:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .frolic-admin .adm-input-pw {
          padding-right: 42px;
        }
        .frolic-admin .adm-pw-toggle {
          position: absolute;
          top: 50%;
          right: 8px;
          transform: translateY(-50%);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 30px;
          height: 30px;
          padding: 0;
          border: none;
          border-radius: 4px;
          background: transparent;
          color: rgba(251, 238, 224, 0.6);
          cursor: pointer;
          transition: color 150ms ease, background 150ms ease;
        }
        .frolic-admin .adm-pw-toggle:hover {
          color: #fbeee0;
          background: rgba(251, 238, 224, 0.08);
        }
        .frolic-admin .adm-card {
          border-radius: 6px;
          border: 1px solid rgba(251, 238, 224, 0.15);
          background: #130d0b;
          padding: 18px;
        }
        .frolic-admin .adm-ball-btn {
          height: 52px;
          border-radius: 6px;
          border: 1px solid rgba(251, 238, 224, 0.22);
          background: #1a120f;
          color: #fbeee0;
          font-size: 18px;
          font-weight: 800;
          cursor: pointer;
          transition: background 120ms ease, border-color 120ms ease, transform 80ms ease;
        }
        .frolic-admin .adm-ball-btn:active { transform: scale(0.95); }
        .frolic-admin .adm-ball-btn:disabled { opacity: 0.35; cursor: not-allowed; }
      `}</style>

      {/* Live Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded border border-[#e0341f] bg-[#170c0a] px-4 py-3 font-helvetica text-[13px] font-semibold text-[#fbeee0] shadow-2xl">
          {toast}
        </div>
      )}

      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
        {!isFirebaseConfigured ? (
          <div className="adm-card mx-auto mt-10 max-w-lg text-center">
            <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
              // CONFIGURATION REQUIRED
            </p>
            <h1 className="mt-3 font-display font-black text-[#fbeee0]" style={{ fontSize: '28px' }}>
              Firebase Keys Missing
            </h1>
            <p className="mt-3 font-helvetica text-[14px] text-[#fbeee0]/75">
              Add your 6 <code>VITE_FIREBASE_*</code> variables to <code>frolic-app/.env.local</code> and restart <code>npm run dev</code>.
            </p>
          </div>
        ) : authLoading ? (
          <div className="py-24 text-center font-helvetica text-[14px] text-[#fbeee0]/65">
            Connecting to FROLIC 2026 Arena Desk...
          </div>
        ) : !user ? (
          /* ================================================================
             ADMIN LOGIN GATE
             ================================================================ */
          <div className="adm-card mx-auto mt-8 max-w-md">
            <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.16em] text-[#e0341f]">
              // FROLIC 2026 · SCORER AUTH
            </p>
            <h1
              className="mt-2 font-display font-black text-[#fbeee0]"
              style={{ fontSize: '32px', lineHeight: 1.05 }}
            >
              Admin Scorer Panel
            </h1>
            <p className="mt-2 font-helvetica text-[13px] text-[#fbeee0]/70">
              Sign in with your authorized RVSCET Sports Committee account to update live scores, leaderboard results, fixtures, and rosters.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block font-helvetica text-[11px] font-bold uppercase tracking-[0.12em] text-[#fbeee0]/75">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="scorer@frolic26.in"
                  className="adm-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-helvetica text-[11px] font-bold uppercase tracking-[0.12em] text-[#fbeee0]/75">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="adm-input adm-input-pw"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="adm-pw-toggle"
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <p className="rounded border border-[#e0341f]/50 bg-[#e0341f]/15 px-3 py-2 font-helvetica text-[12px] text-[#fca5a5]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="adm-btn adm-btn-primary w-full"
              >
                {signingIn ? 'Signing In...' : 'Enter Scorer Desk →'}
              </button>
            </form>
          </div>
        ) : (
          /* ================================================================
             AUTHENTICATED ADMIN WORKSPACE
             ================================================================ */
          <div>
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#fbeee0]/15 pb-5">
              <div>
                <p className="font-helvetica text-[10px] font-bold uppercase tracking-[0.16em] text-[#e0341f]">
                  // RVSCET JAMSHEDPUR · REAL-TIME CONTROL DESK
                </p>
                <h1
                  className="mt-1 font-display font-black text-[#fbeee0]"
                  style={{ fontSize: 'clamp(26px, 3vw, 38px)', lineHeight: 1.05 }}
                >
                  FROLIC ’26 Admin
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded border border-[#10b981]/40 bg-[#10b981]/15 px-3 py-1.5 font-helvetica text-[11px] font-semibold text-[#6ee7b7]">
                  <span className="h-2 w-2 rounded-full bg-[#10b981]" />
                  {busy ? 'Syncing...' : user.email}
                </span>
                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="adm-btn adm-btn-danger"
                >
                  Sign Out
                </button>
              </div>
            </div>

            {/* 5-Tab Navigation */}
            <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
              {ADMIN_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`adm-tab ${activeTab === t.id ? 'adm-tab-active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* ==============================================================
                TAB 1: LIVE MATCH SCORER
               ============================================================== */}
            {activeTab === 'live' && (
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Active Match Selector & Scorer */}
                <div className="space-y-5 lg:col-span-8">
                  {matches.length === 0 ? (
                    <div className="adm-card text-center">
                      <p className="font-helvetica text-[14px] text-[#fbeee0]/75">
                        No live matches created yet. Use the <strong>Start New Match</strong> form to go live on <code>/live</code>.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Match Switcher Pills */}
                      <div className="flex flex-wrap gap-2">
                        {matches.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedMatchId(m.id)}
                            className={`adm-tab ${activeMatch?.id === m.id ? 'adm-tab-active' : ''}`}
                          >
                            {m.status === 'LIVE' ? '● ' : '✓ '}
                            {m.sport}: {m.teamA.code} vs {m.teamB.code}
                          </button>
                        ))}
                      </div>

                      {activeMatch && (
                        <div className="adm-card space-y-5">
                          {/* Active Match Summary Banner */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#fbeee0]/12 pb-4">
                            <div>
                              <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                                {activeMatch.sport} {activeMatch.division ? `· ${activeMatch.division}` : ''} · {activeMatch.round}
                              </p>
                              <p className="mt-1 font-display text-[22px] font-black text-[#fbeee0]">
                                {activeMatch.teamA.code} {activeMatch.teamA.score}{' '}
                                <span className="text-[13px] font-normal text-[#fbeee0]/55">
                                  {activeMatch.teamA.meta}
                                </span>{' '}
                                <span className="text-[#e0341f]">vs</span>{' '}
                                {activeMatch.teamB.code} {activeMatch.teamB.score}{' '}
                                <span className="text-[13px] font-normal text-[#fbeee0]/55">
                                  {activeMatch.teamB.meta}
                                </span>
                              </p>
                              <p className="mt-1 font-helvetica text-[13px] font-semibold text-[#fde68a]">
                                {activeMatch.statusNote}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {activeMatch.status === 'LIVE' ? (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={handleFinalizeMatch}
                                  className="adm-btn adm-btn-gold"
                                >
                                  Mark Full Time (FT)
                                </button>
                              ) : (
                                <>
                                  <span className="inline-flex items-center gap-1.5 rounded border border-[#10b981]/45 bg-[#10b981]/15 px-3 py-2 font-helvetica text-[11px] font-bold uppercase tracking-[0.1em] text-[#6ee7b7]">
                                    ✓ Full Time (FT)
                                  </span>
                                  {needsBasketballFtRepair && (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={handleFinalizeMatch}
                                      className="adm-btn adm-btn-gold"
                                      style={{ padding: '7px 10px', fontSize: '10px' }}
                                    >
                                      Fix FT Label
                                    </button>
                                  )}
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteMatch(activeMatch.id)}
                                className="adm-btn adm-btn-danger"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {/* ---- CRICKET PRO SCORER ---- */}
                          {activeMatch.sport === 'Cricket' && activeCricketInn && (
                            <div className="space-y-5">
                              {/* Live Crease & Active Bowler Status Bar */}
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded border border-[#fbeee0]/14 bg-[#0c0806] p-3.5">
                                  <div className="mb-2 flex items-center justify-between">
                                    <span className="font-helvetica text-[10px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                                      At The Crease ({activeCricketInn.battingCode})
                                    </span>
                                    <button
                                      type="button"
                                      disabled={busy || isMatchFT}
                                      onClick={() =>
                                        updateActiveMatch(
                                          (m) => swapCricketStrike(m),
                                          'Strike swapped ✓',
                                        )
                                      }
                                      className="adm-btn"
                                      style={{ padding: '4px 8px', fontSize: '10px' }}
                                    >
                                      ⇄ Swap
                                    </button>
                                  </div>
                                  <div className="space-y-1.5 text-[14px]">
                                    <div className="flex items-center justify-between rounded bg-[#e0341f]/15 px-2.5 py-1.5">
                                      <span className="font-bold text-[#fde68a]">
                                        ★ {activeStriker?.name}
                                        <span className="ml-2 rounded bg-[#e0341f] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-white">
                                          Strike
                                        </span>
                                      </span>
                                      <span className="font-mono text-[13px] text-[#fbeee0]">
                                        {activeStriker?.r ?? 0} ({activeStriker?.b ?? 0})
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between px-2.5 py-1">
                                      <span className="text-[#fbeee0]/80">
                                        {activeNonStriker?.name}
                                      </span>
                                      <span className="font-mono text-[13px] text-[#fbeee0]/65">
                                        {activeNonStriker?.r ?? 0} ({activeNonStriker?.b ?? 0})
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="rounded border border-[#fbeee0]/14 bg-[#0c0806] p-3.5">
                                  <div className="mb-2 flex items-center justify-between">
                                    <span className="font-helvetica text-[10px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                                      Current Bowler ({activeCricketInn.bowlingCode})
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setEditNamesOpen((v) => !v)}
                                      className="adm-btn"
                                      style={{ padding: '4px 8px', fontSize: '10px' }}
                                    >
                                      {editNamesOpen ? 'Close Edit' : '✎ Edit Names'}
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-between rounded bg-[#18110e] px-3 py-2.5">
                                    <span className="font-bold text-[#fbeee0]">
                                      ⚾ {activeBowler?.name}
                                    </span>
                                    <span className="font-mono text-[13px] text-[#fde68a]">
                                      {formatOvers(activeBowler?.balls || 0)} ov · {activeBowler?.w || 0}/{activeBowler?.r || 0}
                                      {activeBowlerNbCount > 0 ? ` · ${activeBowlerNbCount} NB` : ''}
                                    </span>
                                  </div>
                                  <p className="mt-2 text-[11px] text-[#fbeee0]/60">
                                    {isMatchFT
                                      ? 'Match finalized (FT). Scoring controls are locked.'
                                      : isMidOver
                                        ? `${ballsLeftInOver} legal ${ballsLeftInOver === 1 ? 'ball' : 'balls'} left in this over · Switch bowler below anytime to finish over.`
                                        : 'Auto-rotates strike on odd runs & end of over.'}
                                  </p>
                                </div>
                              </div>

                              {/* Bowler No-Ball Warning (Mid-over replacement reminder) */}
                              {activeBowlerNbCount >= 2 && !isCricketInningsComplete && !isMatchFT && (
                                <div className="rounded border border-[#e0341f]/60 bg-[#24100d] px-3.5 py-2.5 text-[12px] text-[#fca5a5]">
                                  <strong>⚠ {activeBowler?.name} has bowled {activeBowlerNbCount} No-Balls.</strong>{' '}
                                  If removed from the attack by the umpire, select a replacement bowler in{' '}
                                  <strong>Bowler History</strong> below — the remaining{' '}
                                  <strong>{ballsLeftInOver} {ballsLeftInOver === 1 ? 'ball' : 'balls'}</strong> of this over will continue cleanly.
                                </div>
                              )}

                              {/* Inline Rename / Squad Reassign Panel */}
                              {editNamesOpen && (
                                <div className="grid grid-cols-1 gap-3 rounded border border-[#f5b942]/40 bg-[#1a130b] p-4 sm:grid-cols-3">
                                  <div>
                                    <label className="mb-1 block text-[10px] font-bold uppercase text-[#fde68a]">
                                      Striker ({activeCricketInn.battingCode}) *
                                    </label>
                                    <CricketPlayerPicker
                                      hasRoster={activeBattingRoster.length > 0}
                                      players={editStrikerOptions}
                                      value={strikerInput}
                                      onChange={setStrikerInput}
                                      placeholder={`Select ${activeCricketInn.battingCode} Striker`}
                                      fallbackPlaceholder="Striker name"
                                      squadLabel={activeCricketInn.battingCode}
                                      allowClear={false}
                                    />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[10px] font-bold uppercase text-[#fbeee0]/70">
                                      Non-Striker ({activeCricketInn.battingCode})
                                    </label>
                                    <CricketPlayerPicker
                                      hasRoster={activeBattingRoster.length > 0}
                                      players={editNonStrikerOptions}
                                      value={nonStrikerInput}
                                      onChange={setNonStrikerInput}
                                      placeholder={`Select ${activeCricketInn.battingCode} Non-Striker`}
                                      fallbackPlaceholder="Non-striker name"
                                      squadLabel={activeCricketInn.battingCode}
                                      allowClear={false}
                                    />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[10px] font-bold uppercase text-[#fbeee0]/70">
                                      Current Bowler ({activeCricketInn.bowlingCode})
                                    </label>
                                    <CricketPlayerPicker
                                      hasRoster={activeBowlingRoster.length > 0}
                                      players={editBowlerOptions}
                                      value={bowlerInput}
                                      onChange={setBowlerInput}
                                      placeholder={`Select ${activeCricketInn.bowlingCode} Bowler`}
                                      fallbackPlaceholder="Current bowler name"
                                      squadLabel={activeCricketInn.bowlingCode}
                                      allowClear={false}
                                    />
                                  </div>
                                  <div className="flex gap-2 sm:col-span-3">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateActiveMatch(
                                          (m) =>
                                            updateCricketNames(m, {
                                              strikerName: strikerInput,
                                              nonStrikerName: nonStrikerInput,
                                              bowlerName: bowlerInput,
                                            }),
                                          'Player names synced live ✓',
                                        );
                                        setEditNamesOpen(false);
                                      }}
                                      className="adm-btn adm-btn-gold"
                                    >
                                      Save Names to Live Broadcast
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditNamesOpen(false)}
                                      className="adm-btn"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* FREE HIT ACTIVE BANNER */}
                              {isFreeHitActive && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border-2 border-[#f5b942] bg-[#261a08] px-4 py-3">
                                  <div className="flex items-center gap-2.5">
                                    <span className="rounded bg-[#f5b942] px-2 py-0.5 font-helvetica text-[11px] font-black uppercase tracking-[0.12em] text-[#0c0908]">
                                      ⚡ FREE HIT
                                    </span>
                                    <span className="text-[13px] font-bold text-[#fde68a]">
                                      Next legal ball is a Free Hit
                                    </span>
                                  </div>
                                  <span className="text-[11px] text-[#fbeee0]/75">
                                    Wide / No-Ball keeps Free Hit active · Only Run Out applies
                                  </span>
                                </div>
                              )}

                              {/* END OF OVER — SELECT NEXT BOWLER PROMPT */}
                              {activeCricketInn.needsNewBowler && !isCricketInningsComplete && !isMatchFT && (
                                <div className="space-y-3 rounded-md border-2 border-[#f5b942] bg-[#1f160a] p-4">
                                  <div>
                                    <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#fde68a]">
                                      ● OVER {Math.floor(activeCricketInn.legalBalls / 6)} COMPLETE — STRIKE SWAPPED
                                    </p>
                                    <p className="mt-1 text-[13px] text-[#fbeee0]/85">
                                      Select a bowler from history or pick a new bowler from {activeCricketInn.bowlingCode} to start the next over:
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap gap-2">
                                    {activeCricketInn.bowlers.map((bw, idx) => {
                                      const bowledLast = idx === activeCricketInn.lastOverBowlerIdx;
                                      return (
                                        <button
                                          key={`${bw.name}-${idx}`}
                                          type="button"
                                          onClick={() =>
                                            updateActiveMatch(
                                              (m) => selectCricketBowler(m, { bowlerIdx: idx }),
                                              `${bw.name} bowling next over ✓`,
                                            )
                                          }
                                          className="adm-btn"
                                          style={{
                                            borderColor: bowledLast
                                              ? 'rgba(251,238,224,0.18)'
                                              : '#f5b942',
                                            opacity: bowledLast ? 0.65 : 1,
                                          }}
                                        >
                                          {bw.name} · {formatOvers(bw.balls)} ov
                                          {bowledLast ? ' (Last Over)' : ''}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  <form onSubmit={handleAddNewBowler} className="flex flex-wrap items-start gap-2">
                                    <CricketPlayerPicker
                                      hasRoster={activeBowlingRoster.length > 0}
                                      players={remainingBowlingRoster}
                                      value={newBowlerName}
                                      onChange={setNewBowlerName}
                                      placeholder={`Select new ${activeCricketInn.bowlingCode} bowler...`}
                                      fallbackPlaceholder="Or type new bowler name..."
                                      squadLabel={activeCricketInn.bowlingCode}
                                      className="w-full max-w-[290px]"
                                    />
                                    <button type="submit" disabled={busy} className="adm-btn adm-btn-gold">
                                      + Start Over With Bowler
                                    </button>
                                  </form>
                                </div>
                              )}

                              {/* NO-BALL (+ RUNS) DRAWER */}
                              {activeExtraDrawer === 'NOBALL' && !padDisabled && (
                                <div className="space-y-3 rounded-md border-2 border-[#f5b942] bg-[#1e150a] p-4">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#fde68a]">
                                      ● NO-BALL (+1 PENALTY) — TAP RUNS ON THIS DELIVERY
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => setActiveExtraDrawer(null)}
                                      className="adm-btn"
                                      style={{ padding: '4px 10px', fontSize: '10px' }}
                                    >
                                      Close
                                    </button>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[11px] uppercase text-[#fbeee0]/65">
                                      Runs Source:
                                    </span>
                                    {[
                                      { id: 'bat', label: 'Off Bat' },
                                      { id: 'bye', label: 'Byes' },
                                      { id: 'legbye', label: 'Leg-Byes' },
                                    ].map((opt) => (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setNbRunType(opt.id)}
                                        className={`adm-tab ${nbRunType === opt.id ? 'adm-tab-active' : ''}`}
                                        style={{ padding: '6px 12px' }}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>

                                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                                    {(nbRunType === 'bat' ? [0, 1, 2, 3, 4, 6] : [0, 1, 2, 3, 4]).map((r) => (
                                      <button
                                        key={r}
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                          handleRecordExtra(
                                            { type: 'NOBALL', runs: r, nbRunType },
                                            r > 0
                                              ? `No-Ball + ${r} (+${1 + r}) · FREE HIT next ✓`
                                              : 'No-Ball (+1) · FREE HIT next ✓',
                                          )
                                        }
                                        className="adm-btn adm-btn-gold flex-col"
                                        style={{ padding: '10px 6px', lineHeight: 1.15 }}
                                      >
                                        <span className="text-[14px] font-black">
                                          {r === 0 ? 'NB + 0' : `NB + ${r}`}
                                        </span>
                                        <span className="text-[10px] font-semibold opacity-75">
                                          +{1 + r} {1 + r === 1 ? 'run' : 'runs'}
                                        </span>
                                      </button>
                                    ))}
                                  </div>

                                  <p className="text-[11px] text-[#fbeee0]/70">
                                    Does <strong>not</strong> count as a legal ball in the over · Automatically activates <strong>FREE HIT</strong> for the next ball.
                                  </p>
                                </div>
                              )}

                              {/* WIDE (+ EXTRA RUNS) DRAWER */}
                              {activeExtraDrawer === 'WIDE' && !padDisabled && (
                                <div className="space-y-3 rounded-md border-2 border-[#38bdf8]/70 bg-[#0b1821] p-4">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#7dd3fc]">
                                      ● WIDE (+1 PENALTY) — TAP EXTRA RUNS TAKEN
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => setActiveExtraDrawer(null)}
                                      className="adm-btn"
                                      style={{ padding: '4px 10px', fontSize: '10px' }}
                                    >
                                      Close
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                                    {[0, 1, 2, 3, 4].map((r) => (
                                      <button
                                        key={r}
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                          handleRecordExtra(
                                            { type: 'WIDE', runs: r },
                                            r > 0
                                              ? `Wide + ${r} (+${1 + r})${isFreeHitActive ? ' · FREE HIT continues' : ''} ✓`
                                              : `Wide (+1)${isFreeHitActive ? ' · FREE HIT continues' : ''} ✓`,
                                          )
                                        }
                                        className="adm-btn flex-col"
                                        style={{
                                          borderColor: '#38bdf8',
                                          background: 'rgba(56, 189, 248, 0.14)',
                                          padding: '10px 6px',
                                          lineHeight: 1.15,
                                        }}
                                      >
                                        <span className="text-[14px] font-black text-[#e0f2fe]">
                                          {r === 0 ? 'WD' : `WD + ${r}`}
                                        </span>
                                        <span className="text-[10px] text-[#7dd3fc]">
                                          +{1 + r} {1 + r === 1 ? 'run' : 'runs'}
                                        </span>
                                      </button>
                                    ))}
                                  </div>

                                  <p className="text-[11px] text-[#fbeee0]/70">
                                    Not counted as a legal ball or batter runs · Swaps strike on +1 / +3
                                    {isFreeHitActive ? ' · Keeps FREE HIT active.' : '.'}
                                  </p>
                                </div>
                              )}

                              {/* BYES / LEG-BYES DRAWER */}
                              {activeExtraDrawer === 'BYE' && !padDisabled && (
                                <div className="space-y-3 rounded-md border-2 border-[#a78bfa]/70 bg-[#171124] p-4">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd]">
                                      ● BYES / LEG-BYES — LEGAL DELIVERY (NOT BATTER RUNS)
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => setActiveExtraDrawer(null)}
                                      className="adm-btn"
                                      style={{ padding: '4px 10px', fontSize: '10px' }}
                                    >
                                      Close
                                    </button>
                                  </div>

                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setByeType('BYE')}
                                      className={`adm-tab ${byeType === 'BYE' ? 'adm-tab-active' : ''}`}
                                      style={{ padding: '6px 12px' }}
                                    >
                                      Byes (B)
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setByeType('LEGBYE')}
                                      className={`adm-tab ${byeType === 'LEGBYE' ? 'adm-tab-active' : ''}`}
                                      style={{ padding: '6px 12px' }}
                                    >
                                      Leg-Byes (LB)
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-4 gap-2">
                                    {[1, 2, 3, 4].map((r) => (
                                      <button
                                        key={r}
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                          handleRecordExtra(
                                            { type: byeType, runs: r },
                                            `${r} ${byeType === 'BYE' ? (r === 1 ? 'Bye' : 'Byes') : (r === 1 ? 'Leg-Bye' : 'Leg-Byes')} recorded ✓`,
                                          )
                                        }
                                        className="adm-btn"
                                        style={{
                                          borderColor: '#a78bfa',
                                          background: 'rgba(167, 139, 250, 0.14)',
                                          fontSize: '14px',
                                        }}
                                      >
                                        {r}{byeType === 'BYE' ? 'B' : 'LB'}
                                      </button>
                                    ))}
                                  </div>

                                  <p className="text-[11px] text-[#fbeee0]/70">
                                    Counts as <strong>1 legal ball</strong> in the over · Not added to batter runs or bowler runs conceded.
                                  </p>
                                </div>
                              )}

                              {/* WICKET MODAL / INLINE PANEL (NON-STRIKER LOCKED TO RUN OUT + 2-OPTION NEXT STRIKER + ROSTER PICKER) */}
                              {wicketModalOpen && !padDisabled && (
                                <form
                                  onSubmit={handleConfirmWicket}
                                  className="space-y-3.5 rounded-md border-2 border-[#e0341f] bg-[#1e0c0a] p-4"
                                >
                                  <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#fca5a5]">
                                    ● RECORD WICKET #{activeCricketInn.wickets + 1}
                                  </p>

                                  {isFreeHitActive && (
                                    <p className="rounded border border-[#f5b942]/60 bg-[#291d08] px-3 py-2 text-[12px] font-semibold text-[#fde68a]">
                                      ⚡ Free Hit is active — Bowled / Caught / LBW are not out. Select Run Out (or Stumped if off a Wide).
                                    </p>
                                  )}

                                  <div>
                                    <label className="mb-1.5 block text-[11px] uppercase text-[#fbeee0]/70">
                                      Delivery Type
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                      {[
                                        { id: 'NONE', label: 'Legal Ball' },
                                        { id: 'WIDE', label: 'Off Wide (+1)' },
                                        { id: 'NOBALL', label: 'Off No-Ball (+1)' },
                                      ].map((opt) => (
                                        <button
                                          key={opt.id}
                                          type="button"
                                          onClick={() => handleSelectWicketExtraType(opt.id)}
                                          className={`adm-tab ${wicketExtraType === opt.id ? 'adm-tab-active' : ''}`}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <label className="mb-1.5 block text-[11px] uppercase text-[#fbeee0]/70">
                                      Who Got Out?
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleSelectWicketSide('striker')}
                                        className={`adm-tab ${wicketSide === 'striker' ? 'adm-tab-active' : ''}`}
                                      >
                                        Striker: {activeStriker?.name}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSelectWicketSide('nonStriker')}
                                        className={`adm-tab ${wicketSide === 'nonStriker' ? 'adm-tab-active' : ''}`}
                                      >
                                        Non-Striker: {activeNonStriker?.name}
                                      </button>
                                    </div>
                                  </div>

                                  <div>
                                    <label className="mb-1.5 block text-[11px] uppercase text-[#fbeee0]/70">
                                      Dismissal Type
                                      {wicketSide === 'nonStriker' ? ' (Non-Striker: Run Out Only)' : ''}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                      {DISMISSAL_TYPES.map((dt) => {
                                        const isAllowed = allowedDismissalTypes.includes(dt);
                                        return (
                                          <button
                                            key={dt}
                                            type="button"
                                            disabled={!isAllowed}
                                            onClick={() => {
                                              setWicketType(dt);
                                              if (dt !== 'Run Out' && wicketExtraType === 'NONE') {
                                                setWicketRuns(0);
                                              }
                                            }}
                                            className={`adm-tab ${wicketType === dt ? 'adm-tab-active' : ''}`}
                                          >
                                            {dt}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {(wicketType === 'Run Out' || wicketExtraType !== 'NONE') && (
                                    <div className="space-y-3 rounded border border-[#f5b942]/40 bg-[#170f08] p-3">
                                      <div>
                                        <label className="mb-1.5 block text-[11px] font-bold uppercase text-[#fde68a]">
                                          Completed Runs Before Wicket
                                        </label>
                                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                          {RUN_OUT_RUN_OPTIONS.map((opt) => (
                                            <button
                                              key={opt.runs}
                                              type="button"
                                              onClick={() => setWicketRuns(opt.runs)}
                                              className={`adm-tab flex flex-col items-center leading-tight ${
                                                wicketRuns === opt.runs ? 'adm-tab-active' : ''
                                              }`}
                                              style={{ padding: '8px 6px' }}
                                            >
                                              <span className="text-[13px] font-black">
                                                +{opt.label} {opt.runs === 1 ? 'Run' : 'Runs'}
                                              </span>
                                              <span className="mt-0.5 text-[9px] font-normal opacity-80">
                                                {opt.hint}
                                              </span>
                                            </button>
                                          ))}
                                        </div>
                                      </div>

                                      {wicketRuns > 0 && wicketExtraType !== 'WIDE' && (
                                        <div>
                                          <label className="mb-1.5 block text-[10px] uppercase text-[#fbeee0]/70">
                                            Completed Runs Credit
                                          </label>
                                          <div className="flex flex-wrap gap-2">
                                            {[
                                              { id: 'bat', label: 'Off Bat' },
                                              { id: 'bye', label: 'Byes' },
                                              { id: 'legbye', label: 'Leg-Byes' },
                                            ].map((opt) => (
                                              <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setWicketRunType(opt.id)}
                                                className={`adm-tab ${wicketRunType === opt.id ? 'adm-tab-active' : ''}`}
                                                style={{ padding: '6px 10px' }}
                                              >
                                                {opt.label}
                                              </button>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {wicketType === 'Run Out' && activeCricketInn.wickets < 9 && (
                                        <div>
                                          <label className="mb-1.5 block text-[10px] uppercase text-[#fbeee0]/70">
                                            Who Faces Next Ball?
                                          </label>
                                          <div className="flex flex-wrap gap-2">
                                            <button
                                              type="button"
                                              onClick={() => setWicketNextOnStrike('new')}
                                              className={`adm-tab ${wicketNextOnStrike === 'new' ? 'adm-tab-active' : ''}`}
                                              style={{ padding: '6px 12px' }}
                                            >
                                              New Batter
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setWicketNextOnStrike('surviving')}
                                              className={`adm-tab ${wicketNextOnStrike === 'surviving' ? 'adm-tab-active' : ''}`}
                                              style={{ padding: '6px 12px' }}
                                            >
                                              {survivingBatterName}
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {activeCricketInn.wickets < 9 && (
                                    <div>
                                      <label className="mb-1.5 block text-[11px] font-bold uppercase text-[#fde68a]">
                                        Incoming Batter ({activeCricketInn.battingCode})
                                      </label>
                                      <CricketPlayerPicker
                                        hasRoster={activeBattingRoster.length > 0}
                                        players={remainingBattingRoster}
                                        value={newBatterName}
                                        onChange={setNewBatterName}
                                        placeholder={`Select next ${activeCricketInn.battingCode} batter from squad...`}
                                        fallbackPlaceholder="Type incoming batter's name"
                                        squadLabel={activeCricketInn.battingCode}
                                      />
                                    </div>
                                  )}

                                  <div className="flex flex-wrap gap-2 pt-1">
                                    <button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
                                      Confirm Wicket &amp; Continue
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setWicketModalOpen(false)}
                                      className="adm-btn"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              )}

                              {/* INNINGS COMPLETE BANNER */}
                              {isCricketInningsComplete && (
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#10b981]/50 bg-[#0d1f18] p-4">
                                  <p className="text-[13px] font-bold text-[#6ee7b7]">
                                    {activeMatch._cricket.currentInningsIdx === 0
                                      ? `1st Innings Complete! Target for ${activeMatch.teamB.code}: ${activeCricketInn.runs + 1}`
                                      : `Match Finished! ${activeMatch.statusNote}`}
                                  </p>
                                  {activeMatch._cricket.currentInningsIdx === 0 && !isMatchFT ? (
                                    <button
                                      type="button"
                                      onClick={() => setSecondInnOpen(true)}
                                      className="adm-btn adm-btn-gold"
                                    >
                                      Start 2nd Innings ({activeMatch.teamB.code}) →
                                    </button>
                                  ) : activeMatch.status === 'LIVE' ? (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={handleFinalizeMatch}
                                      className="adm-btn adm-btn-gold"
                                    >
                                      Mark Full Time (FT)
                                    </button>
                                  ) : (
                                    <span className="font-helvetica text-[11px] font-bold uppercase tracking-[0.12em] text-[#6ee7b7]">
                                      ✓ Finalized (FT)
                                    </span>
                                  )}
                                </div>
                              )}

                              {/* 2ND INNINGS OPENING PLAYERS FORM */}
                              {secondInnOpen && !isMatchFT && (
                                <form
                                  onSubmit={handleStartSecondInnings}
                                  className="space-y-3 rounded-md border border-[#f5b942] bg-[#1a130b] p-4"
                                >
                                  <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#fde68a]">
                                    // 2ND INNINGS OPENING PLAYERS ({activeMatch.teamB.code} BATTING)
                                  </p>
                                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <CricketPlayerPicker
                                      hasRoster={inn2BattingRoster.length > 0}
                                      players={inn2StrikerOptions}
                                      value={inn2Striker}
                                      onChange={setInn2Striker}
                                      placeholder={`Select ${activeMatch.teamB.code} Striker`}
                                      fallbackPlaceholder={`${activeMatch.teamB.code} Striker`}
                                      squadLabel={activeMatch.teamB.code}
                                    />
                                    <CricketPlayerPicker
                                      hasRoster={inn2BattingRoster.length > 0}
                                      players={inn2NonStrikerOptions}
                                      value={inn2NonStriker}
                                      onChange={setInn2NonStriker}
                                      placeholder={`Select ${activeMatch.teamB.code} Non-Striker`}
                                      fallbackPlaceholder={`${activeMatch.teamB.code} Non-Striker`}
                                      squadLabel={activeMatch.teamB.code}
                                    />
                                    <CricketPlayerPicker
                                      hasRoster={inn2BowlingRoster.length > 0}
                                      players={inn2BowlingRoster}
                                      value={inn2Bowler}
                                      onChange={setInn2Bowler}
                                      placeholder={`Select ${activeMatch.teamA.code} Bowler`}
                                      fallbackPlaceholder={`${activeMatch.teamA.code} Opening Bowler`}
                                      squadLabel={activeMatch.teamA.code}
                                    />
                                  </div>
                                  <div className="flex gap-2">
                                    <button type="submit" className="adm-btn adm-btn-gold">
                                      Begin 2nd Innings
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setSecondInnOpen(false)}
                                      className="adm-btn"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              )}

                              {/* Recent Balls */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-helvetica text-[11px] font-bold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                  Recent:
                                </span>
                                {(activeMatch.liveStrip?.recentBalls || []).map((b, i) => (
                                  <span
                                    key={`${b}-${i}`}
                                    className="rounded-full border border-[#fbeee0]/25 bg-[#0c0806] px-2.5 py-1 font-helvetica text-[12px] font-bold text-[#fde68a]"
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>

                              {/* 1-Tap Ball Pad (2 clean rows + dedicated Undo bar) */}
                              <div className="space-y-2.5">
                                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                                  {[0, 1, 2, 3].map((r) => (
                                    <button
                                      key={r}
                                      type="button"
                                      disabled={padDisabled}
                                      onClick={() => {
                                        setActiveExtraDrawer(null);
                                        setWicketModalOpen(false);
                                        updateActiveMatch((m) =>
                                          applyCricketBall(m, { type: 'RUN', runs: r }),
                                        );
                                      }}
                                      className="adm-ball-btn"
                                    >
                                      {r}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    disabled={padDisabled}
                                    onClick={() => {
                                      setActiveExtraDrawer(null);
                                      setWicketModalOpen(false);
                                      updateActiveMatch((m) =>
                                        applyCricketBall(m, { type: 'RUN', runs: 4 }),
                                      );
                                    }}
                                    className="adm-ball-btn"
                                    style={{ borderColor: '#fbeee0', background: 'rgba(251,238,224,0.16)' }}
                                  >
                                    4
                                  </button>
                                  <button
                                    type="button"
                                    disabled={padDisabled}
                                    onClick={() => {
                                      setActiveExtraDrawer(null);
                                      setWicketModalOpen(false);
                                      updateActiveMatch((m) =>
                                        applyCricketBall(m, { type: 'RUN', runs: 6 }),
                                      );
                                    }}
                                    className="adm-ball-btn"
                                    style={{ background: '#f5b942', color: '#0c0908', borderColor: '#f5b942' }}
                                  >
                                    6
                                  </button>
                                  <button
                                    type="button"
                                    disabled={padDisabled}
                                    onClick={handleOpenWicketModal}
                                    className="adm-ball-btn"
                                    style={{ background: '#e0341f', borderColor: '#e0341f' }}
                                  >
                                    W
                                  </button>
                                  <button
                                    type="button"
                                    disabled={padDisabled}
                                    onClick={() => {
                                      setWicketModalOpen(false);
                                      setActiveExtraDrawer((prev) => (prev === 'WIDE' ? null : 'WIDE'));
                                    }}
                                    className="adm-ball-btn"
                                    style={{
                                      fontSize: '14px',
                                      borderColor: activeExtraDrawer === 'WIDE' ? '#38bdf8' : undefined,
                                      background:
                                        activeExtraDrawer === 'WIDE'
                                          ? 'rgba(56, 189, 248, 0.22)'
                                          : undefined,
                                    }}
                                  >
                                    WD +
                                  </button>
                                  <button
                                    type="button"
                                    disabled={padDisabled}
                                    onClick={() => {
                                      setWicketModalOpen(false);
                                      setNbRunType('bat');
                                      setActiveExtraDrawer((prev) => (prev === 'NOBALL' ? null : 'NOBALL'));
                                    }}
                                    className="adm-ball-btn"
                                    style={{
                                      fontSize: '14px',
                                      borderColor: activeExtraDrawer === 'NOBALL' ? '#f5b942' : undefined,
                                      background:
                                        activeExtraDrawer === 'NOBALL'
                                          ? 'rgba(245, 185, 66, 0.22)'
                                          : undefined,
                                    }}
                                  >
                                    NB +
                                  </button>
                                  <button
                                    type="button"
                                    disabled={padDisabled}
                                    onClick={() => {
                                      setWicketModalOpen(false);
                                      setActiveExtraDrawer((prev) => (prev === 'BYE' ? null : 'BYE'));
                                    }}
                                    className="adm-ball-btn"
                                    style={{
                                      fontSize: '13px',
                                      borderColor: activeExtraDrawer === 'BYE' ? '#a78bfa' : undefined,
                                      background:
                                        activeExtraDrawer === 'BYE'
                                          ? 'rgba(167, 139, 250, 0.22)'
                                          : undefined,
                                    }}
                                  >
                                    B / LB
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  disabled={busy || isMatchFT || !activeMatch._cricket.history?.length}
                                  onClick={() => {
                                    setActiveExtraDrawer(null);
                                    setWicketModalOpen(false);
                                    updateActiveMatch(
                                      (m) => undoCricketBall(m),
                                      'Last ball undone ✓',
                                    );
                                  }}
                                  className="adm-btn adm-btn-danger w-full"
                                >
                                  ↶ Undo Last Ball ({activeMatch._cricket.history?.length || 0} saved)
                                </button>
                              </div>

                              {/* Bowler History & Mid-Over / Manual Bowler Switcher */}
                              <div className="space-y-3 rounded border border-[#fbeee0]/12 bg-[#0c0806]/90 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-helvetica text-[11px] font-bold uppercase tracking-[0.12em] text-[#fbeee0]/70">
                                    Bowler History ({activeCricketInn.bowlers.length})
                                    {!isMatchFT ? ' — Tap to Switch' : ''}
                                    {isMidOver ? ` (${ballsLeftInOver} left in over)` : ''}
                                  </span>
                                  {activeMatch._cricket.currentInningsIdx === 0 &&
                                    !isCricketInningsComplete &&
                                    !isMatchFT && (
                                      <button
                                        type="button"
                                        onClick={() => setSecondInnOpen((v) => !v)}
                                        className="adm-btn"
                                        style={{ padding: '5px 10px', fontSize: '10px' }}
                                      >
                                        Switch to 2nd Innings →
                                      </button>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  {activeCricketInn.bowlers.map((bw, idx) => {
                                    const isCurrent = idx === activeCricketInn.currentBowlerIdx;
                                    const bwNb = bw.nb || 0;
                                    return (
                                      <button
                                        key={`${bw.name}-${idx}`}
                                        type="button"
                                        disabled={busy || isMatchFT}
                                        onClick={() =>
                                          updateActiveMatch(
                                            (m) => selectCricketBowler(m, { bowlerIdx: idx }),
                                            `${bw.name} selected as bowler ✓`,
                                          )
                                        }
                                        className={`adm-tab ${isCurrent ? 'adm-tab-active' : ''}`}
                                      >
                                        {bw.name} ({formatOvers(bw.balls)} ov · {bw.w}/{bw.r}
                                        {bwNb > 0 ? ` · ${bwNb} NB` : ''})
                                      </button>
                                    );
                                  })}
                                </div>

                                {!activeCricketInn.needsNewBowler && !isMatchFT && (
                                  <form onSubmit={handleAddNewBowler} className="flex flex-wrap items-start gap-2 pt-1">
                                    <CricketPlayerPicker
                                      hasRoster={activeBowlingRoster.length > 0}
                                      players={remainingBowlingRoster}
                                      value={newBowlerName}
                                      onChange={setNewBowlerName}
                                      placeholder={`Select ${activeCricketInn.bowlingCode} replacement bowler...`}
                                      fallbackPlaceholder="Add or replace bowler mid-over..."
                                      squadLabel={activeCricketInn.bowlingCode}
                                      className="w-full max-w-[290px]"
                                    />
                                    <button type="submit" disabled={busy} className="adm-btn">
                                      + Add &amp; Switch Bowler
                                    </button>
                                  </form>
                                )}
                              </div>
                            </div>
                          )}

                          {/* ---- FOOTBALL SCORER ---- */}
                          {activeMatch.sport === 'Football' && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <input
                                  type="text"
                                  disabled={isMatchFT}
                                  value={goalPlayer}
                                  onChange={(e) => setGoalPlayer(e.target.value)}
                                  placeholder="Goal scorer name"
                                  className="adm-input"
                                />
                                <input
                                  type="text"
                                  disabled={isMatchFT}
                                  value={goalMin}
                                  onChange={(e) => setGoalMin(e.target.value)}
                                  placeholder="Minute (e.g. 24′)"
                                  className="adm-input"
                                />
                                <input
                                  type="text"
                                  disabled={isMatchFT}
                                  value={activeMatch.statusNote}
                                  onChange={(e) =>
                                    updateActiveMatch((m) => ({
                                      ...m,
                                      statusNote: e.target.value,
                                      football: { ...m.football, clock: e.target.value },
                                    }))
                                  }
                                  placeholder="Clock / Half note"
                                  className="adm-input"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <button
                                  type="button"
                                  disabled={busy || isMatchFT}
                                  onClick={() => {
                                    updateActiveMatch((m) =>
                                      addFootballGoal(m, {
                                        side: 'A',
                                        player: goalPlayer,
                                        min: goalMin,
                                      }),
                                    );
                                    setGoalPlayer('');
                                    setGoalMin('');
                                  }}
                                  className="adm-btn adm-btn-primary"
                                >
                                  ⚽ +1 Goal {activeMatch.teamA.code}
                                </button>
                                <button
                                  type="button"
                                  disabled={busy || isMatchFT}
                                  onClick={() => {
                                    updateActiveMatch((m) =>
                                      addFootballGoal(m, {
                                        side: 'B',
                                        player: goalPlayer,
                                        min: goalMin,
                                      }),
                                    );
                                    setGoalPlayer('');
                                    setGoalMin('');
                                  }}
                                  className="adm-btn adm-btn-primary"
                                >
                                  ⚽ +1 Goal {activeMatch.teamB.code}
                                </button>
                              </div>

                              {(activeMatch.football?.events || []).length > 0 && (
                                <div className="space-y-2 border-t border-[#fbeee0]/10 pt-3">
                                  {activeMatch.football.events.map((ev, idx) => (
                                    <div
                                      key={`${ev.min}-${ev.player}-${idx}`}
                                      className="flex items-center justify-between rounded border border-[#fbeee0]/10 bg-[#0c0806] px-3 py-2 text-[13px]"
                                    >
                                      <span>
                                        <strong className="text-[#e0341f]">{ev.min}</strong> ·{' '}
                                        <strong>{ev.team}</strong> — ⚽ {ev.player}
                                      </span>
                                      <button
                                        type="button"
                                        disabled={busy || isMatchFT}
                                        onClick={() =>
                                          updateActiveMatch((m) => removeFootballGoal(m, idx))
                                        }
                                        className="adm-btn adm-btn-danger"
                                        style={{ padding: '4px 10px', fontSize: '10px' }}
                                      >
                                        Remove
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {/* ---- BASKETBALL SCORER ---- */}
                          {activeMatch.sport === 'Basketball' && activeMatch.basketball && (
                            <div className="space-y-4">
                              <div className="flex flex-wrap gap-2">
                                {activeMatch.basketball.quarters.map((q, idx) => (
                                  <button
                                    key={q.q}
                                    type="button"
                                    onClick={() => setBballQuarterIdx(idx)}
                                    className={`adm-tab ${bballQuarterIdx === idx ? 'adm-tab-active' : ''}`}
                                  >
                                    {q.q} ({q.a}–{q.b})
                                  </button>
                                ))}
                              </div>

                              {!isMatchFT && (
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-helvetica text-[10px] font-bold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                    Match Clock:
                                  </span>
                                  {BASKETBALL_CLOCK_OPTIONS.map((clk) => (
                                    <button
                                      key={clk}
                                      type="button"
                                      disabled={busy}
                                      onClick={() =>
                                        updateActiveMatch(
                                          (m) => setBasketballQuarterClock(m, clk),
                                          `Clock set to ${clk} ✓`,
                                        )
                                      }
                                      className={`adm-tab ${
                                        activeMatch.basketball.quarterClock === clk
                                          ? 'adm-tab-active'
                                          : ''
                                      }`}
                                      style={{ padding: '5px 10px', fontSize: '10px' }}
                                    >
                                      {clk}
                                    </button>
                                  ))}
                                </div>
                              )}

                              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {['A', 'B'].map((side) => {
                                  const code =
                                    side === 'A' ? activeMatch.teamA.code : activeMatch.teamB.code;
                                  return (
                                    <div key={side} className="rounded border border-[#fbeee0]/12 bg-[#0c0806] p-3.5">
                                      <p className="mb-2.5 font-display text-[16px] font-black text-[#fbeee0]">
                                        {code} ({activeMatch.basketball.quarters[bballQuarterIdx]?.q})
                                      </p>
                                      <div className="grid grid-cols-4 gap-2">
                                        {[-1, 1, 2, 3].map((delta) => (
                                          <button
                                            key={delta}
                                            type="button"
                                            disabled={busy || isMatchFT}
                                            onClick={() =>
                                              updateActiveMatch((m) =>
                                                updateBasketballQuarter(m, {
                                                  quarterIndex: bballQuarterIdx,
                                                  side,
                                                  delta,
                                                }),
                                              )
                                            }
                                            className={`adm-btn ${delta > 0 ? 'adm-btn-primary' : ''}`}
                                          >
                                            {delta > 0 ? `+${delta}` : delta}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Top Scorers Add / Update + Edit / Remove List */}
                              <div className="space-y-3 border-t border-[#fbeee0]/12 pt-4">
                                <p className="font-helvetica text-[10px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                                  // TOP SCORERS — ADD, ADJUST OR REMOVE
                                </p>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                                  <input
                                    type="text"
                                    value={bballScorerName}
                                    onChange={(e) => setBballScorerName(e.target.value)}
                                    placeholder="Top scorer name"
                                    className="adm-input"
                                  />
                                  <select
                                    value={bballScorerSquad}
                                    onChange={(e) => setBballScorerSquad(e.target.value)}
                                    className="adm-input"
                                  >
                                    <option value={activeMatch.teamA.code}>{activeMatch.teamA.code}</option>
                                    <option value={activeMatch.teamB.code}>{activeMatch.teamB.code}</option>
                                  </select>
                                  <input
                                    type="number"
                                    min={0}
                                    value={bballScorerPts}
                                    onChange={(e) => setBballScorerPts(e.target.value)}
                                    placeholder="Pts"
                                    className="adm-input"
                                  />
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => {
                                      if (!bballScorerName.trim() || bballScorerPts === '') return;
                                      updateActiveMatch(
                                        (m) =>
                                          upsertBasketballScorer(m, {
                                            name: bballScorerName,
                                            squad: bballScorerSquad,
                                            pts: Number(bballScorerPts),
                                          }),
                                        'Top scorer saved ✓',
                                      );
                                      setBballScorerName('');
                                      setBballScorerPts('');
                                    }}
                                    className="adm-btn"
                                  >
                                    + Add / Update
                                  </button>
                                </div>

                                {(activeMatch.basketball.scorers || []).length > 0 && (
                                  <div className="space-y-2 pt-1">
                                    {activeMatch.basketball.scorers.map((sc, idx) => (
                                      <div
                                        key={`${sc.squad}-${sc.name}-${idx}`}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#fbeee0]/12 bg-[#0c0806] px-3 py-2 text-[13px]"
                                      >
                                        <span>
                                          <strong className="text-[#fbeee0]">{sc.name}</strong>{' '}
                                          <span className="text-[11px] uppercase text-[#fbeee0]/55">
                                            ({sc.squad})
                                          </span>{' '}
                                          — <strong className="text-[#fde68a]">{sc.pts} pts</strong>
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                              updateActiveMatch(
                                                (m) => adjustBasketballScorer(m, { index: idx, delta: -1 }),
                                                'Scorer points updated ✓',
                                              )
                                            }
                                            className="adm-btn"
                                            style={{ padding: '4px 9px', fontSize: '11px' }}
                                          >
                                            -1
                                          </button>
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                              updateActiveMatch(
                                                (m) => adjustBasketballScorer(m, { index: idx, delta: 1 }),
                                                'Scorer points updated ✓',
                                              )
                                            }
                                            className="adm-btn"
                                            style={{ padding: '4px 9px', fontSize: '11px' }}
                                          >
                                            +1
                                          </button>
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                              updateActiveMatch(
                                                (m) => removeBasketballScorer(m, idx),
                                                `${sc.name} removed ✓`,
                                              )
                                            }
                                            className="adm-btn adm-btn-danger"
                                            style={{ padding: '4px 10px', fontSize: '10px' }}
                                          >
                                            Remove
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* ---- VOLLEYBALL SCORER (25 PTS / SET) ---- */}
                          {activeMatch.sport === 'Volleyball' && activeMatch.volleyball && (
                            <div className="space-y-4">
                              <div className="flex flex-wrap gap-2">
                                {activeMatch.volleyball.sets.map((s, idx) => (
                                  <button
                                    key={s.label}
                                    type="button"
                                    onClick={() => setVballSetIdx(idx)}
                                    className={`adm-tab ${vballSetIdx === idx ? 'adm-tab-active' : ''}`}
                                  >
                                    {s.label}: {s.a}–{s.b}
                                  </button>
                                ))}
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                {['A', 'B'].map((side) => {
                                  const code =
                                    side === 'A' ? activeMatch.teamA.code : activeMatch.teamB.code;
                                  const pts =
                                    side === 'A'
                                      ? activeMatch.volleyball.sets[vballSetIdx]?.a
                                      : activeMatch.volleyball.sets[vballSetIdx]?.b;
                                  return (
                                    <div key={side} className="rounded border border-[#fbeee0]/12 bg-[#0c0806] p-4 text-center">
                                      <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.12em] text-[#e0341f]">
                                        {code}
                                      </p>
                                      <p className="my-2 font-display text-[36px] font-black text-[#fde68a]">
                                        {pts}
                                      </p>
                                      <div className="flex justify-center gap-2">
                                        <button
                                          type="button"
                                          disabled={busy || isMatchFT}
                                          onClick={() =>
                                            updateActiveMatch((m) =>
                                              updateVolleyballSet(m, {
                                                setIndex: vballSetIdx,
                                                side,
                                                delta: -1,
                                              }),
                                            )
                                          }
                                          className="adm-btn"
                                        >
                                          -1
                                        </button>
                                        <button
                                          type="button"
                                          disabled={busy || isMatchFT}
                                          onClick={() =>
                                            updateActiveMatch((m) =>
                                              updateVolleyballSet(m, {
                                                setIndex: vballSetIdx,
                                                side,
                                                delta: 1,
                                              }),
                                            )
                                          }
                                          className="adm-btn adm-btn-primary"
                                        >
                                          +1 Point
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Right: Start New Match Form */}
                <form onSubmit={handleCreateMatch} className="adm-card h-fit space-y-3.5 lg:col-span-4">
                  <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                    // START NEW LIVE MATCH
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">Sport</label>
                      <select
                        value={newMatch.sport}
                        onChange={(e) => {
                          const sport = e.target.value;
                          const boysOnly = sport === 'Cricket' || sport === 'Football';
                          setNewMatch({
                            ...newMatch,
                            sport,
                            division: boysOnly ? 'Boys' : newMatch.division || 'Boys',
                          });
                        }}
                        className="adm-input"
                      >
                        {['Cricket', 'Football', 'Basketball', 'Volleyball'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">Division</label>
                      {isLiveSportBoysOnly ? (
                        <input
                          type="text"
                          value="Boys"
                          readOnly
                          className="adm-input cursor-not-allowed opacity-70"
                        />
                      ) : (
                        <select
                          value={newMatch.division}
                          onChange={(e) => setNewMatch({ ...newMatch, division: e.target.value })}
                          className="adm-input"
                        >
                          <option value="Boys">Boys</option>
                          <option value="Girls">Girls</option>
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">
                        {newMatch.sport === 'Cricket' ? 'Batting 1st' : 'Squad A'}
                      </label>
                      <select
                        value={newMatch.teamACode}
                        onChange={(e) => {
                          const nextA = e.target.value;
                          setNewMatch((prev) => {
                            const nextB =
                              prev.teamBCode === nextA
                                ? prev.teamACode !== nextA
                                  ? prev.teamACode
                                  : SQUAD_CODES.find((c) => c !== nextA) || ''
                                : prev.teamBCode;
                            return {
                              ...prev,
                              teamACode: nextA,
                              teamBCode: nextB,
                              striker: '',
                              nonStriker: '',
                              bowler: nextB !== prev.teamBCode ? '' : prev.bowler,
                            };
                          });
                        }}
                        className="adm-input"
                      >
                        {SQUAD_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">
                        {newMatch.sport === 'Cricket' ? 'Batting 2nd' : 'Squad B'}
                      </label>
                      <select
                        value={newMatch.teamBCode}
                        onChange={(e) =>
                          setNewMatch((prev) => ({
                            ...prev,
                            teamBCode: e.target.value,
                            bowler: '',
                          }))
                        }
                        className="adm-input"
                      >
                        {liveTeamBOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">Round</label>
                    <input
                      type="text"
                      value={newMatch.round}
                      onChange={(e) => setNewMatch({ ...newMatch, round: e.target.value })}
                      className="adm-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">Venue</label>
                    <input
                      type="text"
                      value={newMatch.venue}
                      onChange={(e) => setNewMatch({ ...newMatch, venue: e.target.value })}
                      className="adm-input"
                    />
                  </div>

                  {newMatch.sport === 'Cricket' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">Overs</label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={newMatch.maxOvers}
                            onChange={(e) => setNewMatch({ ...newMatch, maxOvers: Number(e.target.value) })}
                            className="adm-input"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">Toss (opt)</label>
                          <input
                            type="text"
                            value={newMatch.toss}
                            onChange={(e) => setNewMatch({ ...newMatch, toss: e.target.value })}
                            placeholder="CSE opted to bat"
                            className="adm-input"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 border-t border-[#fbeee0]/10 pt-2">
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#fde68a]">
                          Opening Players{' '}
                          {newMatchBattingRoster.length > 0 || newMatchBowlingRoster.length > 0
                            ? '(From Squad Roster)'
                            : '(Optional)'}
                        </p>
                        <CricketPlayerPicker
                          hasRoster={newMatchBattingRoster.length > 0}
                          players={newMatchStrikerOptions}
                          value={newMatch.striker}
                          onChange={(val) => setNewMatch((prev) => ({ ...prev, striker: val }))}
                          placeholder={`Select ${newMatch.teamACode} Striker`}
                          fallbackPlaceholder={`${newMatch.teamACode} Striker Name`}
                          squadLabel={newMatch.teamACode}
                        />
                        <CricketPlayerPicker
                          hasRoster={newMatchBattingRoster.length > 0}
                          players={newMatchNonStrikerOptions}
                          value={newMatch.nonStriker}
                          onChange={(val) => setNewMatch((prev) => ({ ...prev, nonStriker: val }))}
                          placeholder={`Select ${newMatch.teamACode} Non-Striker`}
                          fallbackPlaceholder={`${newMatch.teamACode} Non-Striker Name`}
                          squadLabel={newMatch.teamACode}
                        />
                        <CricketPlayerPicker
                          hasRoster={newMatchBowlingRoster.length > 0}
                          players={newMatchBowlingRoster}
                          value={newMatch.bowler}
                          onChange={(val) => setNewMatch((prev) => ({ ...prev, bowler: val }))}
                          placeholder={`Select ${newMatch.teamBCode} Opening Bowler`}
                          fallbackPlaceholder={`${newMatch.teamBCode} Opening Bowler Name`}
                          squadLabel={newMatch.teamBCode}
                        />
                      </div>
                    </>
                  )}

                  <button type="submit" disabled={busy} className="adm-btn adm-btn-primary w-full">
                    + Launch Live Match
                  </button>
                </form>
              </div>
            )}

            {/* ==============================================================
                TAB 2: LEADERBOARD & RESULTS MANAGER
               ============================================================== */}
            {activeTab === 'leaderboard' && (
              <div className="mt-6 space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {standingsPreview.map((s, idx) => (
                    <div key={s.code} className="adm-card text-center">
                      <p className="font-helvetica text-[10px] font-bold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                        #{idx + 1} · {SQUAD_META[s.code]?.tagline}
                      </p>
                      <p className="mt-1 font-display text-[22px] font-black text-[#fbeee0]">
                        {s.code}
                      </p>
                      <p className="mt-1 font-display text-[26px] font-black text-[#fde68a]">
                        {s.pts} <span className="font-helvetica text-[11px] font-normal text-[#fbeee0]/60">pts</span>
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form onSubmit={handleSaveResult} className="adm-card h-fit space-y-4 lg:col-span-5">
                    <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                      // LOG OFFICIAL EVENT RESULT (4 / 2 / 1 PER PLAYER)
                    </p>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">
                        Select Event ({OFFICIAL_EVENTS.length} Total)
                      </label>
                      <select
                        value={selectedEventId}
                        onChange={(e) => setSelectedEventId(e.target.value)}
                        className="adm-input"
                      >
                        {OFFICIAL_EVENTS.map((ev) => {
                          const done = results.some((r) => r.eventId === ev.id);
                          return (
                            <option key={ev.id} value={ev.id}>
                              {done ? '✓ ' : ''}
                              {ev.name} ({ev.division}) — {ev.players}p
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="rounded border border-[#fbeee0]/10 bg-[#0c0806] px-3 py-2.5 text-[12px] text-[#fbeee0]/75">
                      Points scale: <strong className="text-[#fde68a]">1st = +{4 * selectedEvent.players}</strong> ·{' '}
                      <strong>2nd = +{2 * selectedEvent.players}</strong>
                      {selectedEvent.hasThird ? (
                        <> · <strong className="text-[#e0341f]">3rd = +{1 * selectedEvent.players}</strong></>
                      ) : (
                        <> · <span className="text-[#fbeee0]/50">No 3rd place (Knockout)</span></>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fde68a]">
                        1st Place / Winner (+{4 * selectedEvent.players} pts)
                      </label>
                      <select
                        value={firstSquad}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFirstSquad(val);
                          if (val && secondSquad === val) setSecondSquad('');
                          if (val && thirdSquad === val) setThirdSquad('');
                        }}
                        className="adm-input"
                      >
                        <option value="">-- Select Squad --</option>
                        {SQUAD_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/75">
                        2nd Place / Runner-Up (+{2 * selectedEvent.players} pts)
                      </label>
                      <select
                        value={secondSquad}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSecondSquad(val);
                          if (val && thirdSquad === val) setThirdSquad('');
                        }}
                        className="adm-input"
                      >
                        <option value="">-- Select Squad --</option>
                        {leaderboardSecondOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    {selectedEvent.hasThird && (
                      <div>
                        <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/75">
                          3rd Place / Bronze (+{1 * selectedEvent.players} pts)
                        </label>
                        <select
                          value={thirdSquad}
                          onChange={(e) => setThirdSquad(e.target.value)}
                          className="adm-input"
                        >
                          <option value="">-- Select Squad --</option>
                          {leaderboardThirdOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    )}

                    <button type="submit" disabled={busy} className="adm-btn adm-btn-primary w-full">
                      Save Result to Leaderboard
                    </button>
                  </form>

                  <div className="adm-card lg:col-span-7">
                    <p className="mb-4 font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                      // LOCKED RESULTS ({results.length} / {OFFICIAL_EVENTS.length})
                    </p>
                    {results.length === 0 ? (
                      <p className="text-[13px] text-[#fbeee0]/60">
                        No official results locked yet. Select an event on the left to post the first medal result.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {results.map((r) => {
                          const ev = OFFICIAL_EVENTS.find((e) => e.id === r.eventId);
                          if (!ev) return null;
                          return (
                            <div
                              key={r.eventId}
                              className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#fbeee0]/12 bg-[#0c0806] px-3.5 py-3 text-[13px]"
                            >
                              <div>
                                <p className="font-bold text-[#fbeee0]">
                                  {ev.name} <span className="text-[11px] text-[#e0341f]">({ev.division})</span>
                                </p>
                                <p className="mt-0.5 text-[12px] text-[#fbeee0]/75">
                                  🥇 <strong className="text-[#fde68a]">{r.first}</strong> (+{4 * ev.players})
                                  {r.second && <> · 🥈 <strong>{r.second}</strong> (+{2 * ev.players})</>}
                                  {ev.hasThird && r.third && <> · 🥉 <strong>{r.third}</strong> (+{ev.players})</>}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleClearResult(r.eventId)}
                                className="adm-btn adm-btn-danger"
                                style={{ padding: '6px 10px', fontSize: '10px' }}
                              >
                                Clear
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 3: CAMPUS FEED MANAGER
               ============================================================== */}
            {activeTab === 'feed' && (
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form onSubmit={handlePostAnnouncement} className="adm-card h-fit space-y-4 lg:col-span-5">
                  <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                    // POST TO CAMPUS FEED
                  </p>
                  <input
                    type="text"
                    required
                    value={feedTitle}
                    onChange={(e) => setFeedTitle(e.target.value)}
                    placeholder="Headline (e.g. Cricket Semifinal starts in 10 mins)"
                    className="adm-input"
                  />
                  <textarea
                    required
                    rows={3}
                    value={feedBody}
                    onChange={(e) => setFeedBody(e.target.value)}
                    placeholder="Short announcement details..."
                    className="adm-input"
                  />
                  <input
                    type="text"
                    value={feedVenue}
                    onChange={(e) => setFeedVenue(e.target.value)}
                    placeholder="Venue (e.g. Main Ground, RVSCET)"
                    className="adm-input"
                  />
                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#fbeee0]/85">
                    <input
                      type="checkbox"
                      checked={feedPinned}
                      onChange={(e) => setFeedPinned(e.target.checked)}
                    />
                    Pin to top of Campus Feed (★ PINNED)
                  </label>
                  <button type="submit" disabled={busy} className="adm-btn adm-btn-primary w-full">
                    Publish Notice
                  </button>
                </form>

                <div className="adm-card space-y-3 lg:col-span-7">
                  <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                    // LIVE CAMPUS FEED ({announcements.length})
                  </p>
                  {announcements.map((a) => (
                    <div
                      key={a.id}
                      className="rounded border border-[#fbeee0]/12 bg-[#0c0806] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e0341f]">
                          {a.pinned ? '★ PINNED · ' : ''}
                          {formatFeedTimestamp(a)} · {a.venue}
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePin(a.id)}
                            className="adm-btn"
                            style={{ padding: '5px 10px', fontSize: '10px' }}
                          >
                            {a.pinned ? 'Unpin' : 'Pin'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(a.id)}
                            className="adm-btn adm-btn-danger"
                            style={{ padding: '5px 10px', fontSize: '10px' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 font-bold text-[#fbeee0]">{a.title}</p>
                      <p className="mt-1 text-[13px] text-[#fbeee0]/70">{a.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 4: SCHEDULE & FIXTURES MANAGER
               ============================================================== */}
            {activeTab === 'schedule' && (
              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap gap-2">
                  {SCHEDULE_DAYS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSchedDay(d.id)}
                      className={`adm-tab ${schedDay === d.id ? 'adm-tab-active' : ''}`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form onSubmit={handleAddFixture} className="adm-card h-fit space-y-3.5 lg:col-span-5">
                    <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                      // ADD FIXTURE ({schedDay.toUpperCase()})
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={newFixture.time}
                        onChange={(e) => setNewFixture({ ...newFixture, time: e.target.value })}
                        placeholder="10:30 AM"
                        className="adm-input"
                      />
                      <select
                        value={newFixture.sport}
                        onChange={(e) => setNewFixture({ ...newFixture, sport: e.target.value })}
                        className="adm-input"
                      >
                        {ALL_SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={newFixture.division}
                        onChange={(e) => setNewFixture({ ...newFixture, division: e.target.value })}
                        className="adm-input"
                      >
                        <option value="">Open / All</option>
                        <option value="Boys">Boys</option>
                        <option value="Girls">Girls</option>
                      </select>
                      <input
                        type="text"
                        value={newFixture.round}
                        onChange={(e) => setNewFixture({ ...newFixture, round: e.target.value })}
                        placeholder="Round (e.g. Semifinal 1)"
                        className="adm-input"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={newFixture.teamA}
                        onChange={(e) => {
                          const nextA = e.target.value;
                          setNewFixture((prev) => ({
                            ...prev,
                            teamA: nextA,
                            teamB:
                              prev.teamB === nextA
                                ? prev.teamA !== nextA
                                  ? prev.teamA
                                  : SQUAD_CODES.find((c) => c !== nextA) || ''
                                : prev.teamB,
                          }));
                        }}
                        className="adm-input"
                      >
                        {SQUAD_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <select
                        value={newFixture.teamB}
                        onChange={(e) => setNewFixture({ ...newFixture, teamB: e.target.value })}
                        className="adm-input"
                      >
                        {scheduleTeamBOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <input
                      type="text"
                      value={newFixture.venue}
                      onChange={(e) => setNewFixture({ ...newFixture, venue: e.target.value })}
                      placeholder="Venue"
                      className="adm-input"
                    />
                    <input
                      type="text"
                      value={newFixture.score}
                      onChange={(e) => setNewFixture({ ...newFixture, score: e.target.value })}
                      placeholder="Score summary (optional)"
                      className="adm-input"
                    />

                    <button type="submit" disabled={busy} className="adm-btn adm-btn-primary w-full">
                      + Add to Schedule
                    </button>
                  </form>

                  <div className="adm-card space-y-3 lg:col-span-7">
                    <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                      // SCHEDULED FIXTURES ({dayFixtures.length})
                    </p>
                    {dayFixtures.length === 0 ? (
                      <p className="text-[13px] text-[#fbeee0]/60">
                        No fixtures scheduled for this day yet.
                      </p>
                    ) : (
                      dayFixtures.map((f) => (
                        <div
                          key={f.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#fbeee0]/12 bg-[#0c0806] px-4 py-3 text-[13px]"
                        >
                          <div>
                            <p className="font-bold text-[#fbeee0]">
                              {f.time} · {f.sport} {f.division ? `(${f.division})` : ''} —{' '}
                              <span className="text-[#fde68a]">{f.teamA} vs {f.teamB}</span>
                            </p>
                            <p className="text-[12px] text-[#fbeee0]/65">
                              {f.round} · {f.venue} {f.score ? `· ${f.score}` : ''}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleCycleFixtureStatus(f.id)}
                              className="adm-btn adm-btn-gold"
                              style={{ padding: '6px 10px', fontSize: '10px' }}
                            >
                              {f.status} ↻
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteFixture(f.id)}
                              className="adm-btn adm-btn-danger"
                              style={{ padding: '6px 10px', fontSize: '10px' }}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 5: TEAMS & ROSTERS MANAGER
               ============================================================== */}
            {activeTab === 'teams' && (
              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap gap-2">
                  {SQUAD_CODES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setEditSquadCode(code)}
                      className={`adm-tab ${editSquadCode === code ? 'adm-tab-active' : ''}`}
                    >
                      {code} · {SQUAD_META[code].tagline}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSaveTeam} className="adm-card space-y-4">
                  <p className="font-helvetica text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                    // {editSquadCode} ({SQUAD_META[editSquadCode].name})
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">
                        Boys Overall
                      </label>
                      <input
                        type="text"
                        value={boysOverall}
                        onChange={(e) => setBoysOverall(e.target.value)}
                        placeholder="e.g. Rahul Kumar"
                        className="adm-input"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">
                        Girls Overall
                      </label>
                      <input
                        type="text"
                        value={girlsOverall}
                        onChange={(e) => setGirlsOverall(e.target.value)}
                        placeholder="e.g. Priya Kumari"
                        className="adm-input"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-[#fbeee0]/65">
                        HOD
                      </label>
                      <input
                        type="text"
                        value={hodName}
                        onChange={(e) => setHodName(e.target.value)}
                        placeholder="e.g. Prof. S. K. Singh"
                        className="adm-input"
                      />
                    </div>
                  </div>

                  <div className="border-t border-[#fbeee0]/12 pt-4">
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#fbeee0]/75">
                      Sport Roster to Edit
                    </label>
                    <select
                      value={rosterSport}
                      onChange={(e) => setRosterSport(e.target.value)}
                      className="adm-input max-w-sm"
                    >
                      {ROSTER_SPORTS.map((sp) => (
                        <option key={sp} value={sp}>{sp}</option>
                      ))}
                    </select>

                    <label className="mb-1.5 mt-4 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#fbeee0]/75">
                      Players for {editSquadCode} — {rosterSport} (One name per line)
                    </label>
                    <textarea
                      rows={8}
                      value={rosterText}
                      onChange={(e) => setRosterText(e.target.value)}
                      placeholder={'Aryan Singh (C)\nRohan Verma\nAnkit Raj'}
                      className="adm-input font-mono text-[13px]"
                    />
                  </div>

                  <button type="submit" disabled={busy} className="adm-btn adm-btn-primary">
                    Save {editSquadCode} Leadership &amp; {rosterSport} Roster
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}