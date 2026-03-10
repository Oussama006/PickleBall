'use client';

import React from 'react'
import { Users, Trophy, Brain, AlertCircle, Zap, Target, Skull, Settings, BookOpen, Gamepad2, Play, Check, X } from 'lucide-react';

const PickleballQuest = () => {
  const [screen, setScreen] = React.useState('home'); // home, setup, serveRoll, game, victory, campaign, campaignLevel
  const [numPlayers, setNumPlayers] = React.useState(2);
  const [gameMode, setGameMode] = React.useState('individual'); // individual, parejas, campaign
  const [playerNames, setPlayerNames] = React.useState<string[]>(['', '', '', '']);
  const [players, setPlayers] = React.useState<any[]>([]);
  const [currentPlayer, setCurrentPlayer] = React.useState(0);
  const [currentCard, setCurrentCard] = React.useState<any>(null);
  const [numberDice, setNumberDice] = React.useState<number | null>(null);
  const [letterDice, setLetterDice] = React.useState<any>(null);
  const [isRolling, setIsRolling] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [selectedAnswer, setSelectedAnswer] = React.useState<number | null>(null);
  const [learnedCards, setLearnedCards] = React.useState<string[]>([]);
  const [showRules, setShowRules] = React.useState(false);
  const [showModes, setShowModes] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [cardProcessed, setCardProcessed] = React.useState(false);
  const [masterMessage, setMasterMessage] = React.useState('');
  const [teamNames, setTeamNames] = React.useState<string[]>(['', '']);
  const [screenLeague, setScreenLeague] = React.useState<'leaderboard' | null>(null);
  const [leaderboard, setLeaderboard] = React.useState<Record<string, {
    wins: number;
    games: number;
    points: number;
    knowledge: number;
    correct: { R: number; A: number; S: number; E: number };
  }>>({});
  const [leaderboardTeams, setLeaderboardTeams] = React.useState<Record<string, {
    wins: number;
    games: number;
    points: number;
    knowledge: number;
    correct: { R: number; A: number; S: number; E: number };
    members: string[];
  }>>({});
  const [leaderboardRecorded, setLeaderboardRecorded] = React.useState(false);
  const [leaderboardView, setLeaderboardView] = React.useState<'individual' | 'parejas'>('individual');
  const [teamNameErrors, setTeamNameErrors] = React.useState<string[]>(['', '']);
  const [perPlayerCorrect, setPerPlayerCorrect] = React.useState<Array<{ R: number; A: number; S: number; E: number }>>([]);
  const [perPlayerTotals, setPerPlayerTotals] = React.useState<Array<{ R: number; A: number; S: number; E: number }>>([]);
  const [nameErrors, setNameErrors] = React.useState<string[]>([]);
  const [serveRolls, setServeRolls] = React.useState<{ player: number; name: string; dice: number }[]>([]);
  const [currentRoller, setCurrentRoller] = React.useState(0);
  const [isRollingServe, setIsRollingServe] = React.useState(false);
  const [serveRollDice, setServeRollDice] = React.useState<number | null>(null);
  const [playersForRoll, setPlayersForRoll] = React.useState<number[]>([]);
  
  // Campaign Mode State
  const [campaignLevel, setCampaignLevel] = React.useState(1);
  const [campaignProgress, setCampaignProgress] = React.useState(0);
  const [campaignPlayerName, setCampaignPlayerName] = React.useState('');
  const [unlockedLevels, setUnlockedLevels] = React.useState<number[]>([1]);
  const [levelComplete, setLevelComplete] = React.useState(false);
const [campaignKnowledge, setCampaignKnowledge] = React.useState(0);
  const [showLevelIntro, setShowLevelIntro] = React.useState(true);
  const [campaignSaves, setCampaignSaves] = React.useState<Record<number, number>>({});
  const [campaignKnowledgeByLevel, setCampaignKnowledgeByLevel] = React.useState<Record<number, number>>({});
  
  // Estado para el nivel final (repaso de todas las cartas)
  const [finalLevelCardIndex, setFinalLevelCardIndex] = React.useState(0);
  const [finalLevelAllCards, setFinalLevelAllCards] = React.useState<any[]>([]);
  
  // Final level match state
  const [finalLevelScore, setFinalLevelScore] = React.useState({ player: 0, rival: 0 });
  const [finalLevelServing, setFinalLevelServing] = React.useState<'player' | 'rival'>('player');
const [rivalMessage, setRivalMessage] = React.useState('');
  
  // Estadísticas por categoría (R, A, S, E)
  const [categoryStats, setCategoryStats] = React.useState<{
    R: { total: number; correct: number };
    A: { total: number; correct: number };
    S: { total: number; correct: number };
    E: { total: number; correct: number };
  }>({
    R: { total: 0, correct: 0 },
    A: { total: 0, correct: 0 },
    S: { total: 0, correct: 0 },
    E: { total: 0, correct: 0 }
  });
  
  // Control de quien ha hecho punto en el turno actual (para la lógica de "quien hace punto vuelve a tirar")
  const [lastPlayerScored, setLastPlayerScored] = React.useState<number | null>(null);
  
  // Control para la lógica de parejas: rastrear quién ha tirado en el turno del equipo
  // y si el equipo ya cumplió con el mínimo de 2 tiradas
  const [teamTurnHistory, setTeamTurnHistory] = React.useState<{
    team1PlayersThrown: number[]; // jugadores del equipo 1 que ya tiraron en este turno de servicio
    team2PlayersThrown: number[]; // jugadores del equipo 2 que ya tiraron en este turno de servicio
    isFirstServeOfGame: boolean; // si es el primer saque del partido (el jugador 1 que falla pasa directo al otro equipo)
  }>({
    team1PlayersThrown: [],
    team2PlayersThrown: [],
    isFirstServeOfGame: true
  });
  const playSound = (_type: any) => {};
  const sanitizeText = (s: string) =>
    s ? s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}\u{FE0F}]/gu, '') : '';
  const isReservedTeamName = (nm: string) => {
    const x = sanitizeText((nm || '').trim().toLowerCase());
    return x === 'equip 1' || x === 'equipo 1' || x === 'equip1' || x === 'equipo1' ||
           x === 'equip 2' || x === 'equipo 2' || x === 'equip2' || x === 'equipo2';
  };
  const [usedCards, setUsedCards] = React.useState<{ [key: string]: string[] }>({
    rules: [],
    action: [],
    strategy: [],
    error: []
  });
  
// Función para limpiar todo el estado del juego
  const resetGameState = () => {
    setCurrentCard(null);
    setNumberDice(null);
    setLetterDice(null);
    setMessage('');
    setSelectedAnswer(null);
    setCardProcessed(false);
    setMasterMessage('');
    setIsRolling(false);
    setIsRollingServe(false);
    setServeRolls([]);
    setServeRollDice(null);
    setCurrentRoller(0);
    setPlayersForRoll([]);
    setCategoryStats({
      R: { total: 0, correct: 0 },
      A: { total: 0, correct: 0 },
      S: { total: 0, correct: 0 },
      E: { total: 0, correct: 0 }
    });
    setLastPlayerScored(null);
    setTeamTurnHistory({
      team1PlayersThrown: [],
      team2PlayersThrown: [],
      isFirstServeOfGame: true
    });
    setUsedCards({
      rules: [],
      action: [],
      strategy: [],
      error: []
    });
  };
  
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem('pq_leaderboard');
      if (raw) {
        const data = JSON.parse(raw);
        if (data && typeof data === 'object') {
          setLeaderboard(data);
        }
      } else {
        const defaultLB: typeof leaderboard = {
          'Ronaldo': { wins: 1, games: 1, points: 13, knowledge: 5, correct: { R: 3, A: 6, S: 7, E: 2 } },
          'Oussama': { wins: 1, games: 1, points: 12, knowledge: 5, correct: { R: 4, A: 4, S: 8, E: 1 } },
          'Jugador 2': { wins: 1, games: 1, points: 11, knowledge: 9, correct: { R: 3, A: 3, S: 8, E: 6 } },
          'Diego': { wins: 1, games: 1, points: 11, knowledge: 6, correct: { R: 3, A: 5, S: 6, E: 3 } },
          'Messi': { wins: 0, games: 1, points: 10, knowledge: 6, correct: { R: 5, A: 3, S: 7, E: 1 } },
          'Joan': { wins: 0, games: 1, points: 10, knowledge: 5, correct: { R: 3, A: 2, S: 8, E: 2 } },
          'Lucas': { wins: 0, games: 1, points: 9, knowledge: 5, correct: { R: 3, A: 2, S: 7, E: 2 } },
          'Jugador 1': { wins: 0, games: 1, points: 4, knowledge: 8, correct: { R: 7, A: 0, S: 4, E: 1 } },
        };
        setLeaderboard(defaultLB);
        localStorage.setItem('pq_leaderboard', JSON.stringify(defaultLB));
      }
      const rawTeams = localStorage.getItem('pq_leaderboard_teams');
      if (rawTeams) {
        const dataTeams = JSON.parse(rawTeams);
        if (dataTeams && typeof dataTeams === 'object') {
          setLeaderboardTeams(dataTeams);
        }
      } else {
        const defaultTeams: typeof leaderboardTeams = {
          'Pequeño': { wins: 1, games: 1, points: 13, knowledge: 5, correct: { R: 4, A: 4, S: 9, E: 1 }, members: ['Ramirez', 'Sara'] },
          'Equipo A': { wins: 1, games: 1, points: 12, knowledge: 5, correct: { R: 4, A: 2, S: 10, E: 1 }, members: ['Juan', 'Bernardo'] },
          'Equipo 2': { wins: 1, games: 1, points: 12, knowledge: 5, correct: { R: 3, A: 6, S: 6, E: 2 }, members: ['Carles', 'Pepa'] },
          'Equipo 1': { wins: 0, games: 1, points: 8, knowledge: 4, correct: { R: 2, A: 4, S: 4, E: 2 }, members: ['Josep', 'Soler'] },
          'Equipo B': { wins: 0, games: 1, points: 5, knowledge: 5, correct: { R: 2, A: 2, S: 3, E: 3 }, members: ['Silvia', 'Carmen'] },
          'Grande': { wins: 0, games: 1, points: 2, knowledge: 6, correct: { R: 3, A: 0, S: 2, E: 3 }, members: ['Albaro', 'Carlota'] }
        };
        setLeaderboardTeams(defaultTeams);
        localStorage.setItem('pq_leaderboard_teams', JSON.stringify(defaultTeams));
      }
    } catch {}
  }, []);
  const saveLeaderboard = (data: typeof leaderboard) => {
    setLeaderboard(data);
    try {
      localStorage.setItem('pq_leaderboard', JSON.stringify(data));
    } catch {}
  };
  const saveLeaderboardTeams = (data: typeof leaderboardTeams) => {
    setLeaderboardTeams(data);
    try {
      localStorage.setItem('pq_leaderboard_teams', JSON.stringify(data));
    } catch {}
  };
  const clearLeaderboard = () => {
    const empty: typeof leaderboard = {};
    saveLeaderboard(empty);
    try { localStorage.removeItem('pq_leaderboard'); } catch {}
    const emptyTeams: typeof leaderboardTeams = {};
    saveLeaderboardTeams(emptyTeams);
    try { localStorage.removeItem('pq_leaderboard_teams'); } catch {}
  };
  const fillDefaultNames = () => {
    const current = playerNames.slice(0, numPlayers);
    const trimmed = current.map(n => sanitizeText((n || '').trim()));
    const filled = [...current];
    for (let i = 0; i < numPlayers; i++) {
      if (!trimmed[i]) {
        filled[i] = `Jugador ${i + 1}`;
      }
    }
    setPlayerNames(prev => {
      const copy = [...prev];
      for (let i = 0; i < numPlayers; i++) copy[i] = filled[i];
      return copy;
    });
    const t = filled.map(n => sanitizeText((n || '').trim().toLowerCase()));
    let ex: Set<string>;
    if (gameMode === 'parejas') {
      ex = new Set([
        ...Object.values(leaderboardTeams || {}).flatMap((t: any) => (t.members || [])).map((nm: string) => sanitizeText((nm || '').toLowerCase())),
        ...Object.keys(leaderboard || {}).map(k => sanitizeText((k || '').toLowerCase()))
      ]);
    } else {
      ex = new Set(Object.keys(leaderboard || {}).map(k => sanitizeText((k || '').toLowerCase())));
    }
    const errs = Array(numPlayers).fill('');
    const counts: Record<string, number> = {};
    t.forEach(nm => { if (nm) counts[nm] = (counts[nm] || 0) + 1; });
    for (let i = 0; i < numPlayers; i++) {
      const nm = t[i];
      if (nm && ex.has(nm)) errs[i] = 'Ja existeix el nom';
      else if (nm && counts[nm] > 1) errs[i] = 'Nom repetit';
    }
    setNameErrors(errs);
  };
  
  // Función para volver al home limpiando estado
  const goToHome = () => {
    resetGameState();
    setScreen('home');
  };
  
// Campaign Levels Definition
  const campaignLevels = [
    {
      id: 1,
      name: "El Servei",
      icon: "🎾",
      description: "Aprèn des d'on se serveix i a quina zona ha d'anar la pilota",
      objective: "Completa 3 serveis correctes",
      targetProgress: 3,
      cardTypes: ['rules'],
      relevantRules: ['r3', 'r4', 'r8', 'r12', 'r14'],
      tips: [
        "El servei sempre es fa des de darrere la línia de fons",
        "Ha d'anar en diagonal al camp contrari",
        "El moviment és de baix cap amunt"
      ]
    },
    {
      id: 2,
      name: "Regla del Doble Bot",
      icon: "🔄",
      description: "Entén que la pilota ha de botar una vegada per cada equip abans de volear",
      objective: "Completa 3 rallies respectant el doble bot",
      targetProgress: 3,
      cardTypes: ['rules', 'strategy'],
      relevantRules: ['r2', 'r6'],
      tips: [
        "La pilota ha de botar una vegada per cada equip",
        "No pots volear fins després del doble bot",
        "Aquesta regla és clau per al ritme del joc"
      ]
    },
    {
      id: 3,
      name: "La Cuina",
      icon: "🍳",
      description: "Coneix la zona de no-volea i les seves restriccions",
      objective: "Evita 3 volees il·legals dins la cuina",
      targetProgress: 3,
      cardTypes: ['rules', 'error'],
      relevantRules: ['r1', 'r7', 'r10', 'r13'],
      tips: [
        "La cuina és la zona de no-volea",
        "No pots fer volees dins la cuina",
        "Però sí pots deixar botar la pilota!"
      ]
    },
    {
      id: 4,
      name: "Posicionament",
      icon: "📍",
      description: "Aprèn on col·locar-te després de servir i com avançar",
      objective: "Mantén bona posició durant 4 torns",
      targetProgress: 4,
      cardTypes: ['strategy', 'action'],
      relevantRules: [],
      tips: [
        "Després de servir, avança cap a la cuina",
        "El posicionament és clau per guanyar punts",
        "Controla el centre de la pista"
      ]
    },
    {
      id: 5,
      name: "Estratègia Bàsica",
      icon: "🧠",
      description: "Aprèn a forçar errors i tenir paciència",
      objective: "Guanya 3 punts usant estratègia correcta",
      targetProgress: 3,
      cardTypes: ['strategy', 'action'],
      relevantRules: [],
      tips: [
        "La paciència és fonamental",
        "El joc curt és molt efectiu",
        "Forçar errors del rival és una tàctica clau"
      ]
    },
    {
      id: 6,
      name: "Partit Complet",
      icon: "🏆",
      description: "Aplica tot el que has après en un partit real!",
      objective: "Arriba a 11 punts amb mínim 5 coneixements",
      targetProgress: 11,
      cardTypes: ['rules', 'action', 'strategy', 'error'],
      relevantRules: [],
      tips: [
        "Aplica totes les regles que has après",
        "Recorda: només puntua qui serveix!",
        "Necessites 11 punts amb diferència de 2"
      ],
      isFinalLevel: true
    }
  ];

  const playerColors = [
    { bg: 'bg-yellow-400', border: 'border-yellow-400', text: 'text-yellow-600', name: 'Groc' },
    { bg: 'bg-blue-500', border: 'border-blue-500', text: 'text-blue-600', name: 'Blau' },
    { bg: 'bg-orange-500', border: 'border-orange-500', text: 'text-orange-600', name: 'Taronja' },
    { bg: 'bg-green-500', border: 'border-green-500', text: 'text-green-600', name: 'Verd' }
  ];

  // Dado de letras para modo normal - incluye calavera pero con menos probabilidad
  const letterDiceOptions = [
    { letter: 'R', label: 'Regla', color: '#4CAF50', icon: '📏', bg: 'bg-green-500' },
    { letter: 'A', label: 'Acció', color: '#2196F3', icon: '⚡', bg: 'bg-blue-500' },
    { letter: 'S', label: 'Estratègia', color: '#FBC02D', icon: '🧠', bg: 'bg-yellow-500' },
    { letter: 'E', label: 'Error Comú', color: '#E53935', icon: '❌', bg: 'bg-red-500' },
    { letter: '?', label: 'Tria tu!', color: '#9C27B0', icon: '❓', bg: 'bg-purple-500' },
    { letter: '☠️', label: 'Perd torn', color: '#455A64', icon: '☠️', bg: 'bg-gray-700' }
  ];
  
  // Dado de letras expandido para menos calaveras (12 opciones, solo 1 calavera = 8% probabilidad)
  const letterDiceOptionsExpanded = [
    { letter: 'R', label: 'Regla', color: '#4CAF50', icon: '📏', bg: 'bg-green-500' },
    { letter: 'R', label: 'Regla', color: '#4CAF50', icon: '📏', bg: 'bg-green-500' },
    { letter: 'A', label: 'Acció', color: '#2196F3', icon: '⚡', bg: 'bg-blue-500' },
    { letter: 'A', label: 'Acció', color: '#2196F3', icon: '⚡', bg: 'bg-blue-500' },
    { letter: 'S', label: 'Estratègia', color: '#FBC02D', icon: '🧠', bg: 'bg-yellow-500' },
    { letter: 'S', label: 'Estratègia', color: '#FBC02D', icon: '🧠', bg: 'bg-yellow-500' },
    { letter: 'E', label: 'Error Comú', color: '#E53935', icon: '❌', bg: 'bg-red-500' },
    { letter: 'E', label: 'Error Comú', color: '#E53935', icon: '❌', bg: 'bg-red-500' },
    { letter: '?', label: 'Tria tu!', color: '#9C27B0', icon: '❓', bg: 'bg-purple-500' },
    { letter: '?', label: 'Tria tu!', color: '#9C27B0', icon: '❓', bg: 'bg-purple-500' },
    { letter: '☠️', label: 'Perd torn', color: '#455A64', icon: '☠️', bg: 'bg-gray-700' }
  ];
  const letterDiceOptionsTeamsExpanded = [
    { letter: 'R', label: 'Regla', color: '#4CAF50', icon: '📏', bg: 'bg-green-500' },
    { letter: 'R', label: 'Regla', color: '#4CAF50', icon: '📏', bg: 'bg-green-500' },
    { letter: 'A', label: 'Acció', color: '#2196F3', icon: '⚡', bg: 'bg-blue-500' },
    { letter: 'A', label: 'Acció', color: '#2196F3', icon: '⚡', bg: 'bg-blue-500' },
    { letter: 'S', label: 'Estratègia', color: '#FBC02D', icon: '🧠', bg: 'bg-yellow-500' },
    { letter: 'S', label: 'Estratègia', color: '#FBC02D', icon: '🧠', bg: 'bg-yellow-500' },
    { letter: 'E', label: 'Error Comú', color: '#E53935', icon: '❌', bg: 'bg-red-500' },
    { letter: 'E', label: 'Error Comú', color: '#E53935', icon: '❌', bg: 'bg-red-500' },
    { letter: '?', label: 'Tria tu!', color: '#9C27B0', icon: '❓', bg: 'bg-purple-500' },
    { letter: '?', label: 'Tria tu!', color: '#9C27B0', icon: '❓', bg: 'bg-purple-500' }
  ];

const cards = {
    rules: [
      // 🟢 CARTES REGLA (20 Preguntes)
      { id: 'r1', q: "Quants punts es necessiten normalment per guanyar un partit estàndard?", options: ["15 punts", "21 punts", "11 punts", "10 punts"], correct: 2, explanation: "11 punts. És la puntuació estàndard per finalitzar un joc." },
      { id: 'r2', q: "Per guanyar, quina diferència de punts has de tenir?", options: ["1 punt", "2 punts", "3 punts", "Cap, el primer que arriba guanya"], correct: 1, explanation: "2 punts. Cal guanyar amb un marge mínim de 2 punts." },
      { id: 'r3', q: "Qui pot sumar punts al marcador en el pickleball estàndard?", options: ["Qualsevol equip", "Només l'equip que serveix", "Només l'equip que resta", "L'àrbitre decideix"], correct: 1, explanation: "Només l'equip que serveix. El receptor no pot sumar punts, només recuperar el servei." },
      { id: 'r4', q: "Què és la 'cuina' en el pickleball?", options: ["La zona on es guarden les pales", "Una zona de no-volea prop de la xarxa", "La línia de fons", "El punt de servei"], correct: 1, explanation: "Una zona de no-volea prop de la xarxa. És l'espai de 2,13m on no es pot colpejar sense bot." },
      { id: 'r5', q: "Què diu la regla del 'doble bot'?", options: ["La pilota ha de botar dos cops al mateix camp", "Cal fer dos serveis seguits", "La pilota ha de botar un cop a cada camp (servei i restada) abans de volejar", "Si bota dos cops és punt"], correct: 2, explanation: "La pilota ha de botar un cop a cada camp abans de volejar. És essencial per iniciar el punt." },
      { id: 'r6', q: "Com ha de ser el servei?", options: ["Per sobre del cap (com al tennis)", "De costat", "Per sota de la cintura", "Saltant"], correct: 2, explanation: "Per sota de la cintura. El reglament exigeix un moviment ascendent per sota la cintura." },
      { id: 'r7', q: "Cap a on s'ha de dirigir el servei?", options: ["Recte al davant", "Diagonal al camp contrari", "A qualsevol lloc", "A la xarxa"], correct: 1, explanation: "Diagonal al camp contrari. El servei creuat és obligatori." },
      { id: 'r8', q: "Com són les pales de pickleball?", options: ["Amb cordes com les de tennis", "Sòlides i sense cordes", "De fusta pesada", "De metall"], correct: 1, explanation: "Sòlides i sense cordes. És la característica principal del material." },
      { id: 'r9', q: "Què passa si trepitges la línia de la cuina fent una volea?", options: ["Guanyes el punt", "És falta", "No passa res", "Repeteixes el punt"], correct: 1, explanation: "És falta. No es pot tocar la línia de la cuina en fer una volea." },
      { id: 'r10', q: "En la puntuació de dobles '5-3-1', què significa l'últim número?", options: ["Els punts del rival", "El número del servidor (1r o 2n)", "Els minuts de joc", "El número de faltes"], correct: 1, explanation: "El número del servidor (1r o 2n). Indica quin jugador de la parella està servint." },
      { id: 'r11', q: "Quina alçada té la xarxa al centre?", options: ["1 metre", "86,4 cm", "50 cm", "91,4 cm"], correct: 1, explanation: "86,4 cm. És lleugerament més baixa al centre que als laterals (91,4 cm)." },
      { id: 'r12', q: "Es pot entrar a la cuina si la pilota ha botat?", options: ["Sí, sempre", "No, mai", "Només si ets el servidor", "Només si saltes"], correct: 0, explanation: "Sí, sempre. La prohibició és només per volejar (colpejar sense bot)." },
      { id: 'r13', q: "En el pickleball, és legal canviar la pala de mà en qualsevol moment i fer cops amb dues mans?", options: ["No, només es pot utilitzar una mà", "Sí, es pot canviar la pala de mà i els cops amb dues mans són legals", "No, només es pot canviar entre punts", "Sí, però només una mà per cop"], correct: 1, explanation: "Sí, es pot canviar la pala de mà en qualsevol moment i els cops amb dues mans també són legals." },
      { id: 'r14', q: "En pickleball, com s'alterna la posició del sacador durant el servei?", options: ["Individual comença a la dreta i alterna; dobles comença a l'esquerra", "Individual comença a l'esquerra; dobles a la dreta", "Tant individual com dobles comencen a la dreta i alternen", "Sempre comença a la dreta però no canvia"], correct: 2, explanation: "Tant en individual com en dobles, el servei comença sempre des de la part dreta i el sacador alterna entre dreta i esquerra." },
      { id: 'r15', q: "Quina és la mida de la pista?", options: ["13,41 m x 6,10 m", "20 m x 10 m", "23,77 m x 8,23 m", "18,90 m x 6,70 m"], correct: 0, explanation: "13,41 m x 6,10 m, ja que són les dimensions oficials de la pista." },
      { id: 'r16', q: "Com és la pilota del pickleball?", options: ["Plàstic i està buida per dins", "Goma per dins i per fora", "Cautxú i recoberta de feltre", "Plàstic perforada"], correct: 3, explanation: "Plàstic perforada, com bé diu el reglament." },
      { id: 'r17', q: "Quantes persones es pot jugar al pickleball?", options: ["Individual (1 contra 1)", "Dobles (2 contra 2)", "Individual i Dobles són correctes", "1 persona"], correct: 2, explanation: "Es pot jugar tant 1 vs 1 com 2 vs 2." },
      { id: 'r18', q: "Quina és l'amplada de la franja de la 'cuina'?", options: ["1 m", "2,13 m", "3 m", "0,91 m"], correct: 1, explanation: "2,13 metres a cada costat de la xarxa on no es pot fer volea." },
      { id: 'r19', q: "Com s'ha de posicionar el jugador alhora de fer el servei?", options: ["Amb els dos peus dins del camp", "Amb un peu davant de la línia de fons", "Amb un peu darrere la línia de fons", "Amb els dos peus fora del camp"], correct: 2, explanation: "Amb un peu darrere la línia de fons, com bé diu el reglament." },
      { id: 'r20', q: "Quants temps morts té dret a sol·licitar un jugador o equip?", options: ["1 minut per temps mort, màxim 2 per joc", "1 minut per temps mort, màxim 1 per joc", "2 minuts per temps mort, màxim 3 per joc", "No hi ha temps morts"], correct: 0, explanation: "1 minut per temps mort, màxim 2 per joc." }
    ],
    action: [
      // 🔵 CARTES ACCIÓ (20 Preguntes)
      { id: 'a1', q: "Durant un punt, la pilota bota exactament a sobre de la línia lateral. Què has de fer?", options: ["Cantar 'Fora'", "Continuar jugant, la pilota és bona", "Demanar repetició", "Parar el joc i discutir"], correct: 1, explanation: "Continuar jugant, la pilota és bona. En pickleball, les línies formen part del camp." },
      { id: 'a2', q: "Estàs a la xarxa i el rival et xuta fort al cos. La pilota et toca a la samarreta sense tocar la pala. De qui és el punt?", options: ["Teu, perquè t'ha tocat", "Del rival (falta teva)", "Es repeteix", "De ningú"], correct: 1, explanation: "Del rival. Si la pilota et toca a tu o a la roba abans de botar, perds el punt." },
      { id: 'a3', q: "Veus que una pilota va clarament fora (molt alta). L'agafes amb la mà abans que toqui el terra. Què passa?", options: ["Guanyes el punt perquè anava fora", "Perds el punt", "Es repeteix", "Has de demanar perdó"], correct: 1, explanation: "Perds el punt. Has de deixar que la pilota boti fora." },
      { id: 'a4', q: "Fas una volea legal fora de la cuina, però l'impuls et fa caure dins la cuina just després de colpejar. És vàlid?", options: ["Sí, perquè ja havies colpejat", "No, és falta", "Sí, si no toques la xarxa", "Depèn de si la pilota ha passat"], correct: 1, explanation: "No, és falta. No pots trepitjar la cuina ni tan sols després de la volea per inèrcia." },
      { id: 'a5', q: "Durant un intercanvi (no servei), la pilota toca la cinta de la xarxa i cau al camp contrari. Què fas?", options: ["Pares el joc", "Continues jugant", "Cantes falta", "Demanes 'Let'"], correct: 1, explanation: "Continues jugant. Si la pilota passa la xarxa, el joc continua." },
      { id: 'a6', q: "El teu rival serveix i la pilota ve cap a tu. Decideixes volejar-la (colpejar sense bot) per sorprendre. Resultat?", options: ["Puntàs per tu", "Falta teva (perds el punt)", "Repetició", "Joc nul"], correct: 1, explanation: "Falta teva. El receptor està obligat a deixar botar la pilota (regla del doble bot)." },
      { id: 'a7', q: "En un partit de dobles, serveixen en diagonal cap al teu company, però tu la toques perquè et venia bé. És correcte?", options: ["Sí, som un equip", "No, només pot tornar el servei el receptor designat", "Sí, si crides 'Meva!'", "Depèn del marcador"], correct: 1, explanation: "No, només pot tornar el servei el receptor designat." },
      { id: 'a8', q: "Fas un moviment per colpejar la pilota prop de la xarxa i toques la xarxa amb la pala. Què passa?", options: ["Res, el joc segueix", "Falta teva (perds el punt)", "És punt guanyador", "Només és falta si trenques la xarxa"], correct: 1, explanation: "Falta teva. Tocar la xarxa amb la pala o el cos mentre la pilota està en joc és falta." },
      { id: 'a9', q: "Estàs a punt de servir. Quants segons tens normalment per fer-ho des que dius el marcador?", options: ["30 segons", "10 segons", "5 minuts", "El temps que vulguis"], correct: 1, explanation: "10 segons. És el temps estàndard per assegurar la fluïdesa del joc." },
      { id: 'a10', q: "La pilota es trenca o es deforma durant un punt. Quina és l'acció correcta?", options: ["Seguir jugant fins que algú falli", "Parar immediatament i repetir el punt", "Qui la trenca paga", "És punt per qui ha xutat"], correct: 1, explanation: "Parar immediatament i repetir el punt. Si el material falla, el punt es considera nul (Let)." },
      { id: 'a11', q: "Al començament del partit (marcador 0-0-2), des de quin costat comença servint el primer jugador?", options: ["Esquerra", "Dreta", "Des del centre", "On vulgui"], correct: 1, explanation: "Dreta. El primer servei de cada equip (quan la puntuació és parell) sempre comença a la dreta." },
      { id: 'a12', q: "La pilota del rival cau molt ajustada a la línia de fons del teu camp. Qui decideix si ha entrat o ha sortit?", options: ["El jugador que l'ha enviat", "Tu (l'equip receptor)", "Els espectadors", "Sempre es repeteix si hi ha dubte"], correct: 1, explanation: "Tu (l'equip receptor). Cada equip és responsable de cantar les línies del seu propi camp." },
      { id: 'a13', q: "Intentes colpejar la pilota però falles i la toques dues vegades amb la pala en el mateix moviment (doble toc involuntari).", options: ["És falta", "Es permet si és en un sol moviment continu", "Has de demanar perdó", "Es repeteix"], correct: 1, explanation: "Es permet si és en un sol moviment continu. Les regles actuals permeten el doble toc si no és intencionat." },
      { id: 'a14', q: "El teu rival crida fort o fa soroll just quan vas a colpejar la pilota per distreure't. Què és això?", options: ["Estratègia vàlida", "Una distracció (falta)", "Part del joc psicològic", "Una broma"], correct: 1, explanation: "Una distracció (falta). No es permeten sorolls o moviments per destorbar intencionadament." },
      { id: 'a15', q: "On s'ha de col·locar el teu company quan TU estàs servint (en dobles)?", options: ["Fora de la pista", "Just davant teu", "A la línia de la cuina o al fons del seu costat", "Al camp del rival"], correct: 2, explanation: "A la línia de la cuina o al fons del seu costat. Pot estar on vulgui dins el seu costat." },
      { id: 'a16', q: "Fas un servei i falles completament la pilota (fas aire). Tens un segon intent?", options: ["Sí, com al tennis", "No, és falta i canvi de servei", "Sí, fins a 3 vegades", "Depèn del vent"], correct: 1, explanation: "No, és falta. Al pickleball només hi ha un intent de servei." },
      { id: 'a17', q: "Què passa si la pilota colpeja la mà que aguanta la pala (per sota del canell)?", options: ["És falta (mà)", "Es considera part de la pala i el joc continua", "Es repeteix", "És punt nul"], correct: 1, explanation: "Es considera part de la pala i el joc continua. La mà que subjecta la pala es considera una extensió d'aquesta." },
      { id: 'a18', q: "Enmig d'un punt, els dos jugadors de l'equip xoquen i la pilota cau a terra. Què passa?", options: ["Es repeteix per xoc", "Perden el punt", "Es dóna temps mèdic", "Guanyen el punt"], correct: 1, explanation: "Perden el punt. Si la pilota toca terra, s'acaba el punt." },
      { id: 'a19', q: "Quan es fa el canvi de camp en el tercer set (o partit a 15)?", options: ["Mai", "Quan un equip arriba a 8 punts", "Al final del partit", "Quan algú es cansa"], correct: 1, explanation: "Quan un equip arriba a 8 punts. Es canvia de camp a la meitat de la puntuació objectiu." },
      { id: 'a20', q: "El receptor no està preparat, però el servidor serveix igualment. Què ha de fer el receptor?", options: ["Intentar tornar-la com sigui", "No fer cap intent de tornar-la i aixecar la mà/pala", "Cridar punt", "Agafar la pilota"], correct: 1, explanation: "No fer cap intent de tornar-la. Si no fas l'intent de restar, el servei es considera nul i es repeteix." }
    ],
    strategy: [
      // 🟡 CARTES ESTRATÈGIA (20 Preguntes)
      { id: 's1', q: "Quin és l'objectiu principal de la 'restada' (el retorn del servei)?", options: ["Ficar punt directe sempre", "Enviar-la molt alta", "Enviar-la profunda (al fons) per mantenir els rivals enrere", "Enviar-la a la xarxa"], correct: 2, explanation: "Enviar-la profunda per mantenir els rivals enrere. Si mantens el servidor al fons, el teu equip pot guanyar la xarxa primer." },
      { id: 's2', q: "Per què és important arribar a la línia de la zona de no-volea (la cuina) ràpidament?", options: ["Per parlar amb el rival", "Perquè és des d'on es guanyen la majoria de punts", "Perquè és obligatori", "Per descansar"], correct: 1, explanation: "Perquè és des d'on es guanyen la majoria de punts. Qui domina la xarxa sol dominar el punt." },
      { id: 's3', q: "Què és el 'Third Shot Drop' (Deixada al tercer cop)?", options: ["Un cop molt fort per fer mal", "Un cop suau que cau dins la cuina del rival", "Un servei especial", "Un error comú"], correct: 1, explanation: "Un cop suau que cau dins la cuina del rival perquè no pugui atacar." },
      { id: 's4', q: "Si una pilota ve pel centre just entre el teu company i tu, qui l'hauria d'agafar normalment?", options: ["Qui la tingui al seu costat de 'drive' (dreta)", "Qui corri més", "Ningú", "El que estigui més enfadat"], correct: 0, explanation: "Qui la tingui al seu costat de 'drive'. El cop de dreta (forehand) sol ser més fort i segur." },
      { id: 's5', q: "Estàs a la xarxa fent 'dinking' (intercanvi suau). El rival et tira una pilota baixa. Què NO has de fer?", options: ["Tornar-la suau", "Intentar un 'smash' o colpejar fort cap amunt", "Tenir paciència", "Doblegar els genolls"], correct: 1, explanation: "Intentar un 'smash' o colpejar fort cap amunt. Si la pilota està baixa, atacar fort sol enviar la pilota fora." },
      { id: 's6', q: "Com es coneix popularment la zona entre la línia de fons i la línia de la cuina?", options: ["La zona VIP", "Terra de ningú (No Man's Land)", "La zona segura", "El passadís de la victòria"], correct: 1, explanation: "Terra de ningú. És la pitjor zona per quedar-se quiet perquè tens la pilota als peus." },
      { id: 's7', q: "Si veus que el teu rival té un revés fluix, quina és la millor estratègia?", options: ["Tirar-li sempre al drive per entrenar-lo", "Dirigir la majoria de boles al seu revés per forçar l'error", "Jugar només globus", "No mirar el rival"], correct: 1, explanation: "Dirigir la majoria de boles al seu revés. Identificar i explotar la debilitat del rival és estratègia bàsica." },
      { id: 's8', q: "Què fas si el teu rival està molt enganxat a la xarxa i tens espai al fons?", options: ["Una deixada", "Un globus (Lob) per sobre del seu cap", "Un tir al cos", "Abandonar"], correct: 1, explanation: "Un globus (Lob). L'obligues a recular i perdre la posició dominant de la xarxa." },
      { id: 's9', q: "Quan el teu rival està al fons de la pista i tu estàs a la xarxa, on és més efectiu apuntar?", options: ["Al seu pit o a les mans", "Molt alta per sobre del cap", "Sempre al seu costat dret", "Als seus peus (zona baixa)"], correct: 3, explanation: "Als seus peus (zona baixa). És molt difícil tornar bé una pilota que va als peus." },
      { id: 's10', q: "Quan estàs a punt de rebre un cop fort (drive) del rival, què has de fer amb els peus?", options: ["Fer l'Split Step (petita aturada amb cames obertes)", "Córrer cap endavant", "Saltar a l'aire", "Creuar les cames"], correct: 0, explanation: "Fer l'Split Step. Aturar-se just abans que el rival colpegi et permet reaccionar cap a qualsevol costat." },
      { id: 's11', q: "En dobles, si el teu company s'ha de desplaçar molt cap a un lateral, què has de fer tu?", options: ["Quedar-te quiet al teu costat", "Anar a la xarxa sol ràpidament", "Desplaçar-te també cap al centre per tapar el forat (bascular)", "Sortir de la pista"], correct: 2, explanation: "Desplaçar-te també cap al centre (bascular). Els dos jugadors s'han de moure com si estiguessin units per una corda." },
      { id: 's12', q: "Si el rival et tira un 'smash' fort al cos, quina és la millor defensa?", options: ["Tornar-la encara més forta", "Tancar els ulls", "Apartar-se", "Fer un 'reset': posar la pala tova per deixar la pilota morta a la cuina"], correct: 3, explanation: "Fer un 'reset'. Absorbir la velocitat de la pilota per neutralitzar l'atac i recuperar el control." },
      { id: 's13', q: "Què vol dir 'mirar la pala' del contrincant?", options: ["Admirar la marca de la pala", "Observar l'angle de la cara de la pala per anticipar la direcció", "Veure si està trencada", "No serveix de res"], correct: 1, explanation: "Observar l'angle de la cara de la pala. Dona pistes de si ve una deixada o un atac." },
      { id: 's14', q: "Quan és millor jugar pel centre de la pista (between players) en dobles?", options: ["Mai, és perillós", "Només al servei", "Sovint, per crear confusió sobre qui ha de tornar la pilota", "Quan no saps què fer"], correct: 2, explanation: "Sovint, per crear confusió. El centre és una zona de conflicte que pot provocar xocs o dubtes." },
      { id: 's15', q: "Quina és la posició 'Ready Position' (preparada) ideal a la xarxa?", options: ["Pala a l'alçada del pit/barbeta, al davant i colzes separats", "Pala a baix als turmells", "Pala darrere l'esquena", "Pala recolzada a l'espatlla"], correct: 0, explanation: "Pala a l'alçada del pit/barbeta. Et permet reaccionar ràpidament a boles de dreta i de revés." },
      { id: 's16', q: "Què és el 'Poaching' (creuar-se) en dobles?", options: ["Fer estiraments", "Quan el jugador de xarxa es creua per interceptar una pilota que anava al company", "Canviar de pista il·legalment", "Beure aigua durant el punt"], correct: 1, explanation: "Quan el jugador de xarxa es creua. És una tàctica agressiva per acabar el punt ràpidament." },
      { id: 's17', q: "Si fas un cop amb efecte tallat (backspin/slice), com reacciona la pilota en botar?", options: ["Surt disparada cap amunt", "Bota cap enrere", "Es queda baixa i rellisca, dificultant l'atac rival", "No bota"], correct: 2, explanation: "Es queda baixa i rellisca. Ideal per obligar el rival a aixecar la bola." },
      { id: 's18', q: "Estàs jugant amb vent fort de cara. Quina adaptació tàctica fas?", options: ["Colpejar més fluix", "Golpejar sense sentit, només fort", "Jugar només globus", "Colpejar més fort i amb més marge de seguretat sobre la xarxa"], correct: 3, explanation: "Colpejar més fort. El vent frenarà la pilota, així que necessites més potència." },
      { id: 's19', q: "El teu rival està fora de posició en un lateral. On tires la pilota?", options: ["Al mateix lloc on és ell", "Al centre", "A l'espai obert (open court) al costat contrari", "Fora"], correct: 2, explanation: "A l'espai obert. Mou el rival de costat a costat per cansar-lo i forçar l'error." },
      { id: 's20', q: "Després de fer un bon servei, quina és la prioritat immediata?", options: ["Preparar-se per al retorn (quedar-se darrere la línia de fons)", "Córrer a la xarxa", "Celebrar el punt", "Canviar la pala de mà"], correct: 0, explanation: "Preparar-se per al retorn darrere la línia. Recorda la regla del doble bot." }
    ],
    error: [
      // 🔴 CARTES ERROR COMÚ (20 Preguntes)
      { id: 'e1', q: "Creure que NO pots entrar mai a la 'cuina'. Quin és l'error aquí?", options: ["No hi ha error, no s'hi pot entrar mai", "L'error és pensar que està prohibit sempre: hi pots entrar si la pilota ha botat primer", "Només hi pots entrar d'esquena", "Si hi entres, perds el punt automàticament"], correct: 1, explanation: "Hi pots entrar lliurement si la pilota ha botat primer. La cuina no és lava; només està prohibit fer volees allà." },
      { id: 'e2', q: "Intentes fer un 'Drop Serve' (servei deixant caure la pilota), però la llances amb força cap a terra. És legal?", options: ["No, en el Drop Serve la pilota ha de caure per gravetat, sense impuls", "Sí, mentre toqui terra", "Sí, si bota darrere la línia", "Només si ets principiant"], correct: 0, explanation: "No, en el Drop Serve la pilota ha de caure per gravetat, sense impuls." },
      { id: 'e3', q: "Durant un punt, la teva gorra o les ulleres de sol cauen dins la cuina mentre fas una volea. Què passa?", options: ["Res, continues jugant", "Es repeteix el punt", "Has de demanar temps mort", "És falta (perds el punt)"], correct: 3, explanation: "És falta (perds el punt). Qualsevol objecte que porti el jugador forma part d'ell." },
      { id: 'e4', q: "El teu rival torna una pilota molt oberta i tu la colpeges per fora del pal de la xarxa (ATP) sense que passi per sobre. És vàlid?", options: ["No, ha de passar sempre per sobre", "Sí, és un cop totalment legal i espectacular", "Només si toques el pal", "No, és falta d'invasió"], correct: 1, explanation: "Sí, és un cop totalment legal. El reglament només exigeix que la pilota entri al camp rival." },
      { id: 'e5', q: "La pilota ve difícil i la colpeges amb la mà lliure (la que no té la pala). És vàlid?", options: ["Sí, si tens la mà oberta", "No, és falta de 'toc de mà'", "Sí, en situacions d'emergència", "Només si ets porter"], correct: 1, explanation: "No, és falta. Només la mà que subjecta la pala es considera part de l'equipament." },
      { id: 'e6', q: "En dobles, després de fer el servei correcte, els dos jugadors del mateix equip canvien de posició. És permès?", options: ["Sí, mentre el servei hagi estat correcte", "Sí, si ho fan ràpid", "No, fins que es retorna el servei", "Només en partits amistosos"], correct: 0, explanation: "Sí, mentre el servei hagi estat correcte. Els jugadors poden canviar de posició després del servei." },
      { id: 'e7', q: "Fas un servei i colpeges el teu company (que està a la xarxa) a l'esquena amb la pilota. Què passa?", options: ["Es repeteix el servei", "El joc continua si bota al camp rival", "Punt per a tu", "Perds el punt (falta de servei)"], correct: 3, explanation: "Perds el punt. La pilota de servei ha de viatjar directament al camp rival sense tocar res abans." },
      { id: 'e8', q: "Fas una volea i la teva pala passa la xarxa (creua el pla) DESPRÉS de colpejar la pilota. És falta?", options: ["No, si has colpejat la pilota al teu costat primer", "Sí, invasió", "Sí, perds el punt immediatament", "Es repeteix"], correct: 0, explanation: "No, si has colpejat la pilota al teu costat primer. El follow-through és permès si no toques la xarxa." },
      { id: 'e9', q: "I si colpeges la pilota ABANS que aquesta hagi passat la xarxa cap al teu camp (envaeixes l'espai rival)?", options: ["És una jugada valenta", "És permès si no toques la xarxa", "Depèn de l'alçada", "És falta (invasió)"], correct: 3, explanation: "És falta (invasió). No pots 'anar a buscar' la pilota al camp del rival." },
      { id: 'e10', q: "Jugant, t'adones que porteu una estona amb el marcador mal cantat. El punt actual ja ha començat. Què diu el reglament?", options: ["Es corregeix immediatament", "Es continua el punt i el marcador es corregeix després", "El punt es dona per nul", "El marcador incorrecte invalida el joc anterior"], correct: 1, explanation: "Es continua el punt i el marcador es corregeix després. Un cop el punt ha començat, no es pot aturar." },
      { id: 'e11', q: "Durant un punt, una segona pilota d'una altra pista roda dins del vostre camp. Un jugador l'aparta amb el peu i segueix jugant. És correcte?", options: ["Sí, si no molesta", "És un error greu: s'ha de cridar 'Bola!' o 'Let' immediatament", "El punt el guanya qui ha vist la bola", "Es juga fins que algú caigui"], correct: 1, explanation: "S'ha de cridar 'Bola!' o 'Let' immediatament i parar el joc. Continuar jugant és perillós." },
      { id: 'e12', q: "El receptor està a la cuina esperant el servei (per molestar), però retrocedeix per deixar botar la pilota. Ha comès falta?", options: ["Sí, no pot estar a la cuina", "Sí, és conducta antiesportiva", "Només pot si és el company", "No, el receptor pot estar on vulgui abans del servei"], correct: 3, explanation: "No, el receptor pot estar on vulgui. L'única obligació és deixar-la botar (regla del doble bot)." },
      { id: 'e13', q: "El servidor fa el servei abans que el receptor estigui preparat. El receptor no la toca. És punt per al servidor?", options: ["Sí, el receptor ha d'estar atent", "Sí, és un 'Ace'", "No, és un error de procediment: el servei és nul i es repeteix", "Es resta un punt al servidor"], correct: 2, explanation: "No, el servei és nul i es repeteix. El servidor ha d'assegurar-se que el receptor està llest." },
      { id: 'e14', q: "Fas el servei i la pilota es queda a la xarxa (no passa). Tens un segon intent de servei com al tennis?", options: ["Sí, tens dos serveis", "Sí, però només si demanes perdó", "No, al pickleball només tens un únic intent de servei", "Depèn del torneig"], correct: 2, explanation: "No, al pickleball només tens un únic intent de servei. Si falles, perds el torn." },
      { id: 'e15', q: "Servir fent girar la pilota amb els dits abans de colpejar-la per donar-li un efecte extrem.", options: ["És l'estil més modern i permès", "És permès només amb la mà esquerra", "És vàlid si avises", "Està prohibit per les regles actuals"], correct: 3, explanation: "Està prohibit per les regles actuals. Només es pot llançar amb una mà plana." },
      { id: 'e16', q: "Demanar l'opinió als espectadors sobre si una pilota ha entrat o no.", options: ["És recomanable per ser justos", "És obligatori en finals", "És un error: els espectadors no tenen vot en el joc", "Només si són amics"], correct: 2, explanation: "És un error: els espectadors no tenen vot. Els jugadors són els únics àrbitres a la pista." },
      { id: 'e17', q: "Una pilota del rival sembla que va fora, però decideixes colpejar-la. Just després de tocar-la, cries 'FORA!'. És vàlid?", options: ["Sí, perquè anava fora clarament", "No, un cop l'has tocat, la pilota es considera 'bona'", "Es repeteix el punt", "Guanyes el punt automàticament"], correct: 1, explanation: "No, un cop l'has tocat, la pilota es considera 'bona'. Tocar-la anul·la la possibilitat de cantar 'fora'." },
      { id: 'e18', q: "Servir quan el marcador és 4-4-2 però cantar '4-4-1' per error.", options: ["El joc continua sense problemes", "Perds el punt directament", "Si el rival atura el joc per corregir l'error abans del retorn, es repeteix el servei", "Guanyes el punt"], correct: 2, explanation: "Si el rival atura el joc per corregir l'error, es repeteix. L'error de marcador no penalitza amb punt perdut." },
      { id: 'e19', q: "Estàs jugant dobles i el teu company serveix. Tu et quedes parat dret tapant la visió del receptor rival.", options: ["És falta si la pilota et toca, però la posició en si és legal", "És estratègia vàlida sense risc", "És falta de posició", "No pots estar al mateix quadre"], correct: 0, explanation: "És falta si la pilota et toca, però la posició en si és legal. Tapar la visió és arriscada però legal." },
      { id: 'e20', q: "La pilota toca el sostre, una branca d'arbre o una cistella de bàsquet que hi ha sobre la pista.", options: ["Es continua jugant", "És falta (Out)", "Es repeteix sempre", "És punt per qui l'ha tirat alta"], correct: 1, explanation: "És falta (Out). Tocar qualsevol element extern finalitza el punt immediatament." }
    ]
  };

// Initialize Campaign Mode
  const initializeCampaign = (level: number) => {
    // Limpiar TODOS los estados antes de iniciar campaña
    setCampaignLevel(level);
    const savedProgress = (campaignSaves as any)[level] || 0;
    setCampaignProgress(savedProgress);
    setLevelComplete(false);
    setShowLevelIntro(savedProgress > 0 ? false : true);
    if (savedProgress === 0) {
      setCampaignKnowledgeByLevel(prev => ({ ...prev, [level]: 0 }));
    }
    setCurrentCard(null);
    setNumberDice(null);
    setLetterDice(null);
    setMessage('');
    setSelectedAnswer(null);
    setCardProcessed(false);
    setMasterMessage('');
    setIsRolling(false);
    setIsRollingServe(false);
    setServeRolls([]);
    setServeRollDice(null);
    
    // Reset estado del nivel final - preparar todas las cartas
    setFinalLevelCardIndex(0);
    // Crear lista de TODAS las cartas para el nivel final
    const allCardsForFinal: any[] = [];
    // Agregar todas las reglas
    cards.rules.forEach(card => allCardsForFinal.push({ ...card, type: 'rules' }));
    // Agregar algunas acciones representativas
    cards.action.slice(0, 5).forEach(card => allCardsForFinal.push({ ...card, type: 'action' }));
    // Agregar algunas estrategias
    cards.strategy.slice(0, 5).forEach(card => allCardsForFinal.push({ ...card, type: 'strategy' }));
    // Agregar errores comunes
    cards.error.slice(0, 4).forEach(card => allCardsForFinal.push({ ...card, type: 'error' }));
    // Mezclar aleatoriamente
    const shuffled = allCardsForFinal.sort(() => Math.random() - 0.5);
    setFinalLevelAllCards(shuffled);
    
    // Create single player for campaign
    const playerName = campaignPlayerName || 'Jugador';
    setPlayers([{
      id: 1,
      name: playerName,
      score: 0,
      knowledge: campaignKnowledge,
      position: 'back',
      color: playerColors[0],
      serving: true,
      isAI: false,
      knowledgeIcons: { rules: 0, strategy: 0, position: 0, pairs: 0 }
    }]);
    setCurrentPlayer(0);
    setScreen('campaignLevel');
  };
  
  const exitCampaignLevel = () => {
    setCampaignSaves((prev) => ({ ...prev, [campaignLevel]: campaignProgress }));
    setScreen('campaign');
  };
  
  const restartCurrentLevel = () => {
    setCampaignSaves((prev) => ({ ...prev, [campaignLevel]: 0 }));
    const levelKnowledge = campaignKnowledgeByLevel[campaignLevel] || 0;
    if (levelKnowledge > 0) {
      const newTotalKnowledge = Math.max(0, campaignKnowledge - levelKnowledge);
      setCampaignKnowledge(newTotalKnowledge);
      setPlayers(prev => {
        const arr = [...prev];
        if (arr[0]) arr[0].knowledge = newTotalKnowledge;
        return arr;
      });
      setCampaignKnowledgeByLevel(prev => ({ ...prev, [campaignLevel]: 0 }));
    }
    setCampaignProgress(0);
    setCurrentCard(null);
    setNumberDice(null);
    setLetterDice(null);
    setMessage('');
    setSelectedAnswer(null);
    setCardProcessed(false);
  };
  
// Get cards filtered for current campaign level
  const getCampaignCard = () => {
    const level = campaignLevels[campaignLevel - 1];
    
    const availableTypes = level.cardTypes;
    const weightedTypes: string[] = [];
    availableTypes.forEach((t) => {
      const weight = (t === 'action' || t === 'strategy') ? 3 : 1;
      for (let i = 0; i < weight; i++) weightedTypes.push(t);
    });
    const randomType = weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
    
    let cardList: any[] = (cards as any)[randomType] || [];
    
    // Filter rules cards to relevant ones for this level if specified
    if (randomType === 'rules' && level.relevantRules.length > 0) {
      const relevantCards = cardList.filter((c: { id: string }) => (level.relevantRules as string[]).includes(c.id));
      if (relevantCards.length > 0) {
        cardList = relevantCards;
      }
    }
    const used = usedCards[randomType] || [];
    let available = cardList.filter((c: any) => !used.includes(c.id));
    if (available.length === 0) {
      available = cardList;
      setUsedCards(prev => ({ ...prev, [randomType]: [] }));
    }
    const card = available[Math.floor(Math.random() * available.length)];
    setUsedCards(prev => ({ ...prev, [randomType]: [...(prev[randomType] || []), card.id] }));
    return { ...card, type: randomType };
  };
  
// Handle campaign card action
  const handleCampaignCardAction = (answerIndex: number | null = null) => {
    if (cardProcessed) return;
    setCardProcessed(true);
    
    const level = campaignLevels[campaignLevel - 1];
    let progressGain = 0;
    let knowledgeGain = 0;
    
// NIVELL FINAL: Partit complet fins a 11 punts
    if (level.isFinalLevel) {
      let pointsGained = 0;
      
      if (currentCard.type === 'rules' && currentCard.options) {
        if (answerIndex === currentCard.correct) {
          knowledgeGain = 1;
          setMessage(`Correcte! ${currentCard.explanation || 'Has entes aquesta regla!'} +1 coneixement!`);
          if (currentCard.id && !learnedCards.includes(currentCard.id)) {
            setLearnedCards([...learnedCards, currentCard.id]);
          }
        } else {
          setMessage(`Incorrecte. ${currentCard.explanation}`);
        }
      } else if (currentCard.type === 'action' && currentCard.options) {
        if (answerIndex === currentCard.correct) {
          pointsGained = 1;
          setMessage(`Accio: ${currentCard.text} +1 punt!`);
        } else {
          setMessage(`Incorrecte. ${currentCard.explanation}`);
        }
      } else if (currentCard.type === 'strategy' && currentCard.options) {
        if (answerIndex === currentCard.correct) {
          pointsGained = 1;
          setMessage(`Estrategia: ${currentCard.text} +1 punt!`);
        } else {
          setMessage(`Incorrecte. ${currentCard.explanation}`);
        }
      } else if (currentCard.type === 'error') {
        knowledgeGain = 1;
        if (currentCard.ruleId && !learnedCards.includes(currentCard.ruleId)) {
          setLearnedCards([...learnedCards, currentCard.ruleId]);
        }
        setMessage(`Error comu: ${currentCard.text} +1 coneixement`);
      } else {
        pointsGained = 1;
        setMessage(`${currentCard.text} +1 punt!`);
      }
      
      // Actualitzar progres (punts) i coneixement
      const newProgress = campaignProgress + pointsGained;
      setCampaignProgress(newProgress);
      const newKnowledge = campaignKnowledge + knowledgeGain;
      setCampaignKnowledge(newKnowledge);
      if (knowledgeGain > 0) {
        setCampaignKnowledgeByLevel(prev => ({
          ...prev,
          [campaignLevel]: (prev[campaignLevel] || 0) + knowledgeGain
        }));
      }
      
      // Comprovar si ha arribat a 11 punts
      if (newProgress >= 11) {
        setTimeout(() => {
          setLevelComplete(true);
        }, 2000);
      } else {
        // Continuar amb el partit
        setTimeout(() => {
          setCurrentCard(null);
          setNumberDice(null);
          setLetterDice(null);
        }, 2500);
      }
      
      return;
    }
    
    // NIVELES NORMALES (1-5)
    if (currentCard.type === 'rules' && currentCard.options) {
      if (answerIndex === currentCard.correct) {
        progressGain = 1;
        knowledgeGain = 1;
        setMessage(`✅ Correcte! Has après una regla important! +1 progrés`);
        if (currentCard.id && !learnedCards.includes(currentCard.id)) {
          setLearnedCards([...learnedCards, currentCard.id]);
        }
      } else {
        setMessage(`❌ Incorrecte. ${currentCard.explanation}`);
      }
    } else if (currentCard.effect === 'point' || currentCard.effect === 'serve') {
      progressGain = 1;
      setMessage(`🎯 Excel·lent! ${currentCard.text} +1 progrés`);
    } else if (currentCard.effect === 'knowledge' || currentCard.effect === 'both') {
      knowledgeGain = 1;
      setMessage(`🧠 ${currentCard.text} +1 coneixement`);
    } else if (currentCard.type === 'action' && currentCard.options) {
      if (answerIndex === currentCard.correct) {
        progressGain = 1;
        knowledgeGain = 1;
        setMessage(`✅ Correcte! Acció ben aplicada! +1 progrés`);
      } else {
        setMessage(`❌ Incorrecte. ${currentCard.explanation}`);
      }
    } else if (currentCard.type === 'strategy' && currentCard.options) {
      if (answerIndex === currentCard.correct) {
        progressGain = 1;
        knowledgeGain = 1;
        setMessage(`✅ Correcte! Bona estratègia! +1 progrés`);
      } else {
        setMessage(`❌ Incorrecte. ${currentCard.explanation}`);
      }
    } else if (currentCard.type === 'error' && currentCard.options) {
      if (answerIndex === currentCard.correct) {
        progressGain = 1;
        knowledgeGain = 1;
        setMessage(`✅ Correcte! Ja no cauràs en aquest error. +1 progrés`);
        if (currentCard.ruleId && !learnedCards.includes(currentCard.ruleId)) {
          setLearnedCards([...learnedCards, currentCard.ruleId]);
        }
      } else {
        setMessage(`❌ Incorrecte. ${currentCard.explanation}`);
      }
    } else if (currentCard.effect === 'learnError') {
      knowledgeGain = 1;
      if (currentCard.ruleId && !learnedCards.includes(currentCard.ruleId)) {
        setLearnedCards([...learnedCards, currentCard.ruleId]);
      }
      setMessage(`📖 Has après de l'error! Ara ja saps aquesta regla.`);
    } else if (currentCard.effect === 'move' || currentCard.effect === 'repeat') {
      progressGain = 1;
      setMessage(`🏃 ${currentCard.text} +1 progrés`);
    } else if (currentCard.effect === 'loseServe') {
      setMessage(`⚠️ ${currentCard.text} No et preocupis, continua!`);
    }
    
    // Update progress
    const newProgress = campaignProgress + progressGain;
    setCampaignProgress(newProgress);
    
    // Update knowledge
    const newKnowledge = campaignKnowledge + knowledgeGain;
    setCampaignKnowledge(newKnowledge);
    if (knowledgeGain > 0) {
      setCampaignKnowledgeByLevel(prev => ({
        ...prev,
        [campaignLevel]: (prev[campaignLevel] || 0) + knowledgeGain
      }));
    }
    
    // Update player state
    const newPlayers = [...players];
    newPlayers[0].score = newProgress;
    newPlayers[0].knowledge = newKnowledge;
    setPlayers(newPlayers);
    
    // Check if level complete
    if (newProgress >= level.targetProgress) {
      setTimeout(() => {
        setLevelComplete(true);
        // Unlock next level
        if (!unlockedLevels.includes(campaignLevel + 1) && campaignLevel < campaignLevels.length) {
          setUnlockedLevels([...unlockedLevels, campaignLevel + 1]);
        }
      }, 1500);
    } else {
      setTimeout(() => {
        setCurrentCard(null);
        setNumberDice(null);
        setLetterDice(null);
        setSelectedAnswer(null);
        setCardProcessed(false);
      }, 2000);
    }
  };
  
// Roll dice for campaign mode - el dado SIEMPRE muestra el tipo de la carta
  const rollCampaignDice = () => {
    setIsRolling(true);
    setNumberDice(null);
    setLetterDice(null);
    setMessage('');
    setSelectedAnswer(null);
    
    // Mapear tipos de cartas a opciones de dado
    const typeToLetter: Record<string, typeof letterDiceOptions[0]> = {
      'rules': { letter: 'R', label: 'Regla', color: '#4CAF50', icon: '📏', bg: 'bg-green-500' },
      'action': { letter: 'A', label: 'Acció', color: '#2196F3', icon: '⚡', bg: 'bg-blue-500' },
      'strategy': { letter: 'S', label: 'Estratègia', color: '#FBC02D', icon: '🧠', bg: 'bg-yellow-500' },
      'error': { letter: 'E', label: 'Error Comú', color: '#E53935', icon: '❌', bg: 'bg-red-500' }
    };
    
    // PRIMERO obtener la carta que va a salir
    const card = getCampaignCard();
    const finalNumber = Math.floor(Math.random() * 6) + 1;
    
    // El dado debe mostrar el MISMO tipo que la carta
    const cardLetter = typeToLetter[card.type] || typeToLetter['rules'];
    
    // Obtener los tipos de cartas válidos para este nivel (para la animación)
    const level = campaignLevels[campaignLevel - 1];
    const validCardTypes = level.cardTypes;
    const validDiceOptions = validCardTypes.map(type => typeToLetter[type]).filter(Boolean);
    
    let rolls = 0;
    const interval = setInterval(() => {
      setNumberDice(Math.floor(Math.random() * 6) + 1);
      // Animación con tipos válidos del nivel
      const randomLetter = validDiceOptions[Math.floor(Math.random() * validDiceOptions.length)];
      setLetterDice(randomLetter);
      rolls++;
      
      if (rolls > 15) {
        clearInterval(interval);
        // Al final, el dado muestra el MISMO tipo que la carta
        setNumberDice(finalNumber);
        setLetterDice(cardLetter);
        setIsRolling(false);
        playSound('roll');
        
        // Mostrar la carta
        setCurrentCard({ ...card, moves: finalNumber });
        setCardProcessed(false);
      }
    }, 80);
  };

const initializePlayers = () => {
    // Limpiar TODOS los estados del juego antes de iniciar nueva partida
    setCurrentCard(null);
    setNumberDice(null);
    setLetterDice(null);
    setMessage('');
    setSelectedAnswer(null);
    setCardProcessed(false);
    setMasterMessage('');
    setIsRolling(false);
    setIsRollingServe(false);
    
    const current = playerNames.slice(0, numPlayers);
    const trimmed = current.map(n => sanitizeText((n || '').trim()));
    let hadEmpty = false;
    const filled = [...current];
    for (let i = 0; i < numPlayers; i++) {
      if (!trimmed[i]) {
        filled[i] = `Jugador ${i + 1}`;
        hadEmpty = true;
      }
    }
    if (hadEmpty) {
      setPlayerNames(prev => {
        const copy = [...prev];
        for (let i = 0; i < numPlayers; i++) copy[i] = filled[i];
        return copy;
      });
      const t = filled.map(n => sanitizeText(n.trim().toLowerCase()));
      const ex = new Set([
        ...Object.values(leaderboardTeams || {})
          .flatMap((t: any) => (t.members || []))
          .map((nm: string) => sanitizeText((nm || '').toLowerCase())),
        ...Object.keys(leaderboard || {}).map(k => sanitizeText((k || '').toLowerCase()))
      ]);
      const errsPrefill = Array(numPlayers).fill('');
      const countsPrefill: Record<string, number> = {};
      t.forEach(nm => { if (nm) countsPrefill[nm] = (countsPrefill[nm] || 0) + 1; });
      for (let i = 0; i < numPlayers; i++) {
        const nm = t[i];
        if (nm && ex.has(nm)) errsPrefill[i] = 'Ja existeix el nom';
        else if (nm && countsPrefill[nm] > 1) errsPrefill[i] = 'Nom repetit';
      }
      setNameErrors(errsPrefill);
      return; // No iniciar partida: el usuario debe confirmar/cambiar nombres visibles
    }
    const normalized = trimmed.map(n => n.toLowerCase());
    const existing = gameMode === 'parejas'
      ? new Set([
          ...Object.values(leaderboardTeams || {})
            .flatMap((t: any) => (t.members || []))
            .map((nm: string) => sanitizeText((nm || '').toLowerCase())),
          ...Object.keys(leaderboard || {}).map(k => sanitizeText((k || '').toLowerCase()))
        ])
      : new Set(Object.keys(leaderboard || {}).map(k => sanitizeText(k.toLowerCase())));
    const errs = Array(numPlayers).fill('');
    const counts: Record<string, number> = {};
    normalized.forEach(nm => { if (nm) counts[nm] = (counts[nm] || 0) + 1; });
    for (let i = 0; i < numPlayers; i++) {
      const nm = normalized[i];
      if (nm && existing.has(nm)) errs[i] = 'Ja existeix el nom';
      else if (nm && counts[nm] > 1) errs[i] = 'Nom repetit';
    }
    setNameErrors(errs);
    // Validación de nombres de equipo en modo parejas
    if (gameMode === 'parejas') {
      const normTeams = teamNames.map(n => sanitizeText((n || '').trim().toLowerCase()));
      const existingTeams = new Set(Object.keys(leaderboardTeams || {}).map(k => sanitizeText((k || '').toLowerCase())));
      const teamErrs = ['', ''];
      if (normTeams[0] && existingTeams.has(normTeams[0])) teamErrs[0] = 'Ja existeix l\'equip';
      if (normTeams[1] && existingTeams.has(normTeams[1])) teamErrs[1] = 'Ja existeix l\'equip';
      if (normTeams[0] && normTeams[1] && normTeams[0] === normTeams[1]) {
        teamErrs[0] = 'Nom equip repetit';
        teamErrs[1] = 'Nom equip repetit';
      }
      setTeamNameErrors(teamErrs);
      if (teamErrs.some(e => e)) return;
    }
    if (errs.some(e => e)) return;
    const newPlayers = [];
    
    for (let i = 0; i < numPlayers; i++) {
      let colorIndex = i;
      if (gameMode === 'parejas') {
        colorIndex = i < 2 ? 0 : 2; // Equipo 1 (amarillo) y Equipo 2 (verde)
      }
      const name = trimmed[i];
      
      newPlayers.push({
        id: i + 1,
        name: name,
        score: 0,
        knowledge: 0,
        position: 'back',
        color: playerColors[colorIndex],
        serving: false,
        isAI: false,
        knowledgeIcons: { rules: 0, strategy: 0, position: 0, pairs: 0 }
      });
    }
    setPlayers(newPlayers);
    setPerPlayerCorrect(newPlayers.map(() => ({ R: 0, A: 0, S: 0, E: 0 })));
    setPerPlayerTotals(newPlayers.map(() => ({ R: 0, A: 0, S: 0, E: 0 })));
    setLeaderboardRecorded(false);
    setCurrentPlayer(0);
    setServeRolls([]);
    
    // En parejas, solo tiran los capitanes de cada equipo (0 y 2)
    // En individual, tiran todos
    let playersToRoll: number[] = [];
    if (gameMode === 'parejas') {
      playersToRoll = [0, 2]; // Solo capitanes
    } else {
      playersToRoll = [...Array(numPlayers).keys()];
    }
    
    setPlayersForRoll(playersToRoll);
    setCurrentRoller(0);
    setServeRollDice(null);
    setScreen('serveRoll');
  };

const rollDice = () => {
    setIsRolling(true);
    setNumberDice(null);
    setLetterDice(null);
    setMessage('');
    setSelectedAnswer(null);
    
    let rolls = 0;
    const interval = setInterval(() => {
      setNumberDice(Math.floor(Math.random() * 6) + 1);
    const opts = gameMode === 'parejas' ? letterDiceOptionsTeamsExpanded : letterDiceOptionsExpanded;
    setLetterDice(opts[Math.floor(Math.random() * opts.length)]);
      rolls++;
      
      if (rolls > 15) {
        clearInterval(interval);
        const finalNumber = Math.floor(Math.random() * 6) + 1;
      const opts = gameMode === 'parejas' ? letterDiceOptionsTeamsExpanded : letterDiceOptionsExpanded;
      const finalLetter = opts[Math.floor(Math.random() * opts.length)];
        
        setNumberDice(finalNumber);
        setLetterDice(finalLetter);
        setIsRolling(false);
        playSound('roll');
        
        handleDiceResult(finalNumber, finalLetter);
      }
    }, 80);
  };

  const rollServeoDice = () => {
    setIsRollingServe(true);
    setServeRollDice(null);

    let rolls = 0;
    const interval = setInterval(() => {
      setServeRollDice(Math.floor(Math.random() * 6) + 1);
      rolls++;

      if (rolls > 15) {
        clearInterval(interval);
        const finalNumber = Math.floor(Math.random() * 6) + 1;
        setServeRollDice(finalNumber);
        setIsRollingServe(false);

        // Guardar el resultado
        const playerIdx = playersForRoll[currentRoller];
        const newRolls = [...serveRolls, {
          player: playerIdx,
          name: players[playerIdx].name,
          dice: finalNumber
        }];
        setServeRolls(newRolls);

        // Pasar al siguiente jugador o determinar ganador
        if (currentRoller < playersForRoll.length - 1) {
          setTimeout(() => {
            setCurrentRoller(currentRoller + 1);
            setServeRollDice(null);
          }, 1500);
        } else {
          // Todos han tirado, determinar ganador
          setTimeout(() => {
            determineServer(newRolls);
          }, 1500);
        }
      }
    }, 80);
  };

const determineServer = (rolls: { player: number; name: string; dice: number }[]) => {
  const newPlayers = [...players];
  
  const maxDice = Math.max(...rolls.map(r => r.dice));
  const maxPlayers = rolls.filter(r => r.dice === maxDice);

  if (maxPlayers.length === 1) {
  // Un ganador
  const winner = maxPlayers[0];
  newPlayers.forEach(p => p.serving = false);
  
  if (gameMode === 'parejas') {
    // En parejas: los DOS jugadores del equipo ganador tienen servicio
    const winningTeam = winner.player < 2 ? 'team1' : 'team2';
    if (winningTeam === 'team1') {
      newPlayers[0].serving = true;
      newPlayers[1].serving = true;
    } else {
      newPlayers[2].serving = true;
      newPlayers[3].serving = true;
    }
  } else {
    // Individual: solo el ganador tiene servicio
    newPlayers[winner.player].serving = true;
  }
  
  setPlayers(newPlayers);
  setCurrentPlayer(winner.player);
  setMessage(''); // Limpiar mensaje antes de ir al juego
  setScreen('game');
  } else {
  // Hay empate, los que empataron vuelven a tirar
  const tiedPlayers = maxPlayers.map(p => p.player);
  setPlayersForRoll(tiedPlayers);
  setServeRolls([]);
  setCurrentRoller(0);
  setServeRollDice(null);
  setMessage(`Empat! ${tiedPlayers.map(p => rolls.find(r => r.player === p)?.name).join(' vs ')} tornen a tirar`);
  }
  };

const handleDiceResult = (num: number, letter: any) => {
    const player = players[currentPlayer];
    
    if (letter.letter === '☠️') {
      setMessage(`💀 ${player.name} perd el torn!`);
      playSound('wrong');
      // La calavera cuenta como fallo, pasa al siguiente según la lógica de turnos
      setTimeout(() => nextTurn(false), 2500);
      return;
    }
    
    if (letter.letter === '?') {
      setMessage('❓ Tria el tipus de carta que vols!');
      return;
    }
    
    const cardType = getCardType(letter.letter);
    const cardList = (cards as any)[cardType];
    const used = usedCards[cardType] || [];
    let available = cardList.filter((c: any) => !used.includes(c.id));
    if (available.length === 0) {
      available = cardList;
      setUsedCards(prev => ({ ...prev, [cardType]: [] }));
    }
    let card = available[Math.floor(Math.random() * available.length)];
    setUsedCards(prev => ({ ...prev, [cardType]: [...(prev[cardType] || []), card.id] }));
    
    if (cardType === 'error' && card.ruleId && learnedCards.includes(card.ruleId)) {
      setMessage(`✨ Ja has après aquesta regla! Reps una carta de recompensa`);
      const strategyList = (cards as any).strategy;
      const usedStrategy = usedCards['strategy'] || [];
      let availableStrategy = strategyList.filter((c: any) => !usedStrategy.includes(c.id));
      if (availableStrategy.length === 0) {
        availableStrategy = strategyList;
        setUsedCards(prev => ({ ...prev, strategy: [] }));
      }
      card = availableStrategy[Math.floor(Math.random() * availableStrategy.length)];
      setUsedCards(prev => ({ ...prev, strategy: [...(prev['strategy'] || []), card.id] }));
      card = { ...card, type: 'strategy' };
    }
    
    setCurrentCard({ ...card, type: cardType, moves: num });
    setCardProcessed(false);
  };

  const getCardType = (letter: string) => {
    switch(letter) {
      case 'R': return 'rules';
      case 'A': return 'action';
      case 'S': return 'strategy';
      case 'E': return 'error';
      default: return 'rules';
    }
  };

const handleCardAction = (answerIndex: number | null = null) => {
    if (cardProcessed) return; // Prevenir múltiples clicks
    setCardProcessed(true);
    
    const newPlayers = [...players];
    const player = newPlayers[currentPlayer];
    let scored = false; // Track si el jugador ha hecho punto
    let isCorrectAnswer = false; // Track si ha acertado la pregunta
    
    // Actualizar estadísticas por categoría (solo para cartes amb preguntes)
    const updateCategoryStats = (category: 'R' | 'A' | 'S' | 'E', correct: boolean) => {
      // Només comptem quan la carta té preguntes (options)
      if (!currentCard?.options || !Array.isArray(currentCard.options)) return;
      setCategoryStats(prev => ({
        ...prev,
        [category]: {
          total: prev[category].total + 1,
          correct: prev[category].correct + (correct ? 1 : 0)
        }
      }));
      // Totals per jugador (qui ha respost)
      setPerPlayerTotals(prev => {
        const arr = [...prev];
        const idx = currentPlayer;
        if (!arr[idx]) arr[idx] = { R: 0, A: 0, S: 0, E: 0 };
        arr[idx] = { ...arr[idx], [category]: (arr[idx] as any)[category] + 1 };
        return arr;
      });
      if (correct) {
        setPerPlayerCorrect(prev => {
          const arr = [...prev];
          const idx = currentPlayer;
          if (!arr[idx]) arr[idx] = { R: 0, A: 0, S: 0, E: 0 };
          arr[idx] = { ...arr[idx], [category]: (arr[idx] as any)[category] + 1 };
          return arr;
        });
      }
    };
    
    // Determinar categoría basada en el tipo de carta
    const getCategory = (type: string): 'R' | 'A' | 'S' | 'E' => {
      switch(type) {
        case 'rules': return 'R';
        case 'action': return 'A';
        case 'strategy': return 'S';
        case 'error': return 'E';
        default: return 'R';
      }
    };
    
    if (currentCard.type === 'rules' && currentCard.options) {
      if (answerIndex === currentCard.correct) {
        player.knowledge += 1;
        player.knowledgeIcons.rules += 1;
        setMessage(`✅ Correcte! ${player.name} guanya 1 coneixement! 🧠`);
        playSound('correct');
        isCorrectAnswer = true;
        // scored = false -> Conocimiento NO cuenta como punto para repetir turno
        updateCategoryStats('R', true);
        
        // Comprovar si ha acertat totes les preguntes de regles
        const allRuleIds = (cards as any).rules.map((r: any) => r.id);
        const hasAllRules = allRuleIds.every((id: string) => learnedCards.includes(id) || id === currentCard.id);
        if (hasAllRules && learnedCards.length >= allRuleIds.length - 1) {
          setMasterMessage(`🌟 ¡${player.name}! ¡Ets una MÀQUINA! 🤖 Has après TOTES les regles del pickleball! Continua així, eres un MESTRE! 👑✨`);
        }
      } else {
        setMessage(`❌ Incorrecte. ${currentCard.explanation}`);
        playSound('wrong');
        updateCategoryStats('R', false);
      }
    } 
    else if (currentCard.type === 'action' && currentCard.options) {
      // En modo parejas, el jugador actual SIEMPRE tiene el servicio (quien tira el dado)
      const hasServing = gameMode === 'parejas' ? true : player.serving;
      if (answerIndex === currentCard.correct) {
        isCorrectAnswer = true;
        if (hasServing) {
          player.score += 1;
          scored = true;
          playSound('point');
          if (gameMode === 'parejas') {
            const teamName = currentPlayer < 2 ? (teamNames[0] || 'Equip 1') : (teamNames[1] || 'Equip 2');
            setMessage(`Correcte! ${player.name} guanya 1 punt per ${teamName}!`);
          } else {
            setMessage(`Correcte! ${player.name} guanya 1 punt!`);
          }
        } else {
          setMessage(`Correcte! (Sense servei no puntua)`);
        }
        updateCategoryStats('A', true);
      } else {
        setMessage(`Incorrecte. ${currentCard.explanation}`);
        playSound('wrong');
        updateCategoryStats('A', false);
      }
    }
    else if (currentCard.type === 'strategy' && currentCard.options) {
      // En modo parejas, el jugador actual SIEMPRE tiene el servicio (quien tira el dado)
      const hasServing = gameMode === 'parejas' ? true : player.serving;
      if (answerIndex === currentCard.correct) {
        isCorrectAnswer = true;
        if (hasServing) {
          player.score += 1;
          scored = true;
          playSound('point');
          if (gameMode === 'parejas') {
            const teamName = currentPlayer < 2 ? (teamNames[0] || 'Equip 1') : (teamNames[1] || 'Equip 2');
            setMessage(`Correcte! ${player.name} guanya 1 punt per ${teamName}!`);
          } else {
            setMessage(`Correcte! ${player.name} guanya 1 punt!`);
          }
        } else {
          setMessage(`Correcte! (Sense servei no puntua)`);
        }
        updateCategoryStats('S', true);
      } else {
        setMessage(`Incorrecte. ${currentCard.explanation}`);
        playSound('wrong');
        updateCategoryStats('S', false);
      }
    }
    else if (currentCard.type === 'error' && currentCard.options) {
      // Preguntas de error con opciones
      if (answerIndex === currentCard.correct) {
        player.knowledge += 1;
        player.knowledgeIcons.rules += 1;
        setMessage(`✅ Correcte! ${player.name} aprèn dels errors comuns! ❌➡️✅`);
        playSound('correct');
        isCorrectAnswer = true;
        // scored = false -> Conocimiento NO cuenta como punto para repetir turno
        updateCategoryStats('E', true);
      } else {
        setMessage(`❌ Incorrecte. ${currentCard.explanation}`);
        playSound('wrong');
        updateCategoryStats('E', false);
      }
    }
    else if (currentCard.effect === 'point') {
      // En modo parejas, el jugador actual SIEMPRE tiene el servicio
      const hasServing = gameMode === 'parejas' ? true : player.serving;
      if (hasServing) {
        player.score += 1;
        scored = true;
        playSound('point');
        if (gameMode === 'parejas') {
          const teamName = currentPlayer < 2 ? (teamNames[0] || 'Equip 1') : (teamNames[1] || 'Equip 2');
          setMessage(`${player.name} suma 1 punt per ${teamName}!`);
        } else {
          setMessage(`${player.name} suma 1 punt!`);
        }
        updateCategoryStats(getCategory(currentCard.type), true);
      } else {
        setMessage(`${player.name} no pot puntuar perque no serveix!`);
        playSound('wrong');
        updateCategoryStats(getCategory(currentCard.type), false);
      }
    }
    else if (currentCard.effect === 'knowledge') {
      player.knowledge += 1;
      player.knowledgeIcons.strategy += 1;
      isCorrectAnswer = true; // Gana conocimiento, mantiene el turno
      setMessage(`${player.name} guanya 1 coneixement d'estrategia!`);
      playSound('correct');
      updateCategoryStats(getCategory(currentCard.type), true);
    }
    else if (currentCard.effect === 'both') {
      // En modo parejas, el jugador actual SIEMPRE tiene el servicio
      const hasServing = gameMode === 'parejas' ? true : player.serving;
      player.knowledge += 1;
      player.knowledgeIcons.position += 1;
      if (hasServing) {
        player.score += 1;
        scored = true;
        playSound('point');
      }
      isCorrectAnswer = true; // Siempre gana conocimiento
      setMessage(`${player.name} guanya 1 coneixement i ${hasServing ? '1 punt' : 'experiencia'}!`);
      updateCategoryStats(getCategory(currentCard.type), true);
    }
    else if (currentCard.effect === 'serve') {
      // Quitar servicio a todos primero
      newPlayers.forEach(p => p.serving = false);
      movePlayer(player, 1);
      isCorrectAnswer = true; // Ganar servicio es positivo, mantiene el turno
      
      if (gameMode === 'parejas') {
        // En parejas: los DOS del equipo ganan el servicio
        const currentTeam = currentPlayer < 2 ? 'team1' : 'team2';
        if (currentTeam === 'team1') {
          newPlayers[0].serving = true;
          newPlayers[1].serving = true;
        } else {
          newPlayers[2].serving = true;
          newPlayers[3].serving = true;
        }
        const teamName = currentPlayer < 2 ? (teamNames[0] || 'Equip 1') : (teamNames[1] || 'Equip 2');
        setMessage(`🎾 ${teamName} guanya el servei!`);
      } else {
        // Individual: solo el jugador actual gana el servicio
        player.serving = true;
        setMessage(`🎾 ${player.name} guanya el servei!`);
      }
      playSound('serve');
      updateCategoryStats(getCategory(currentCard.type), true);
    }
    else if (currentCard.effect === 'loseServe') {
      if (gameMode === 'parejas') {
        // En parejas: quitar servicio a los DOS del equipo actual
        // y darlo a los DOS del otro equipo
        const currentTeam = currentPlayer < 2 ? 'team1' : 'team2';
        
        // Quitar servicio a todos
        newPlayers.forEach(p => p.serving = false);
        
        // Dar servicio a los DOS del otro equipo
        if (currentTeam === 'team1') {
          newPlayers[2].serving = true;
          newPlayers[3].serving = true;
        } else {
          newPlayers[0].serving = true;
          newPlayers[1].serving = true;
        }
        
        const otherTeamName = currentTeam === 'team1' 
          ? (teamNames[1] || 'Equip 2') 
          : (teamNames[0] || 'Equip 1');
        setMessage(`🔄 Canvi de servei! Ara serveix ${otherTeamName}`);
      } else {
        // En individual: simplemente pasa al siguiente
        player.serving = false;
        const nextServing = newPlayers[(currentPlayer + 1) % newPlayers.length];
        if (nextServing) nextServing.serving = true;
        setMessage(`🔄 Canvi de servei!`);
      }
      playSound('loseServe');
      updateCategoryStats(getCategory(currentCard.type), false);
    }
    else if (currentCard.effect === 'learnError') {
      player.knowledge += 1;
      player.knowledgeIcons.rules += 1;
      isCorrectAnswer = true; // Gana conocimiento, mantiene el turno
      if (currentCard.ruleId && !learnedCards.includes(currentCard.ruleId)) {
        setLearnedCards([...learnedCards, currentCard.ruleId]);
      }
      setMessage(`${player.name} apren de l'error! +1 coneixement (Ja no et penalitzara)`);
      updateCategoryStats('E', true);
    }
    else if (currentCard.effect === 'repeat') {
      setMessage(`🔁 ${player.name} repeteix torn!`);
      setPlayers(newPlayers);
      setCurrentCard(null);
      setNumberDice(null);
      setLetterDice(null);
      setSelectedAnswer(null);
      return;
    } 
    else if (currentCard.effect === 'move') {
      movePlayer(player, 1);
      isCorrectAnswer = true; // Avanzar es positivo, mantiene el turno
      setMessage(`${player.name} avanca a la pista!`);
      updateCategoryStats(getCategory(currentCard.type), true);
    }
    
    setPlayers(newPlayers);
    setLastPlayerScored(scored ? currentPlayer : null);
  
    setTimeout(() => nextTurn(scored), 2500);
  };

  const movePlayer = (player: any, moves: number) => {
    const positions = ['back', 'mid', 'kitchen'];
    const currentPos = positions.indexOf(player.position);
    const newPos = Math.max(0, Math.min(currentPos + moves, positions.length - 1));
    player.position = positions[newPos];
  };

const nextTurn = (scored: boolean = false) => {
    let nextPlayerIdx: number;
    
    // scored = true solo si gano PUNTO real
    // La logica es: SOLO si ganas PUNTO mantienes el turno
    // Si ganas conocimiento pero no punto, pierdes el servicio
    const keepsTurn = scored;
    
    if (gameMode === 'parejas') {
      // LÓGICA PAREJAS ACTUALIZADA:
      // - Si el jugador hace PUNTO o CONOCIMIENTO: VUELVE A TIRAR él mismo
      // - Si no gana nada: pierde el servicio
      // - Si el primer jugador del equipo falla en el PRIMER SAQUE del partido: pasa DIRECTO al otro equipo
      // - Después del primer saque, el equipo debe completar MÍNIMO 2 tiradas (ambos jugadores deben tirar)
      // - Si ya tiraron los dos del equipo y fallan: pasa al otro equipo
      // - El "serveix" lo tiene quien le toca tirar (el currentPlayer)
      
      const currentTeam = currentPlayer < 2 ? 'team1' : 'team2';
      const teammate = currentPlayer < 2 ? (currentPlayer === 0 ? 1 : 0) : (currentPlayer === 2 ? 3 : 2);
      const otherTeamFirst = currentTeam === 'team1' ? 2 : 0;
      
      // Obtener el historial de tiradas del equipo actual
      const currentTeamThrown = currentTeam === 'team1' 
        ? teamTurnHistory.team1PlayersThrown 
        : teamTurnHistory.team2PlayersThrown;
      
      // Registrar que este jugador ya tiró (si aún no estaba registrado)
      const updatedThrown = currentTeamThrown.includes(currentPlayer) 
        ? currentTeamThrown 
        : [...currentTeamThrown, currentPlayer];
      
      if (keepsTurn) {
        // Quien hace PUNTO o CONOCIMIENTO vuelve a tirar (mantiene el servicio)
        nextPlayerIdx = currentPlayer;
        // Actualizar historial manteniendo al jugador
        setTeamTurnHistory(prev => ({
          ...prev,
          isFirstServeOfGame: false,
          [currentTeam === 'team1' ? 'team1PlayersThrown' : 'team2PlayersThrown']: updatedThrown
        }));
      } else {
        // No gano nada (ni punto ni conocimiento) - pierde el servicio
        
        // Caso especial: PRIMER SAQUE del partido
        if (teamTurnHistory.isFirstServeOfGame) {
          // El primer jugador que falla en el primer saque -> pasa directo al otro equipo
          nextPlayerIdx = otherTeamFirst;
          // Resetear el historial para el nuevo equipo y marcar que ya no es primer saque
          setTeamTurnHistory({
            team1PlayersThrown: [],
            team2PlayersThrown: [],
            isFirstServeOfGame: false
          });
        } else {
          // Verificar si ambos jugadores del equipo ya tiraron
          const bothPlayersThrown = updatedThrown.length >= 2 || 
            (updatedThrown.includes(0) && updatedThrown.includes(1) && currentTeam === 'team1') ||
            (updatedThrown.includes(2) && updatedThrown.includes(3) && currentTeam === 'team2');
          
          if (bothPlayersThrown) {
            // Ambos tiraron y el último falló -> pasa al otro equipo
            nextPlayerIdx = otherTeamFirst;
            // Resetear historial: limpiar el equipo actual Y el equipo que va a recibir el turno
            // para que el nuevo equipo empiece sus 2 tiradas mínimas
            setTeamTurnHistory(prev => ({
              ...prev,
              team1PlayersThrown: [],
              team2PlayersThrown: []
            }));
          } else {
            // Aún no han tirado los dos -> pasa al compañero
            nextPlayerIdx = teammate;
            // Actualizar historial con el nuevo jugador
            setTeamTurnHistory(prev => ({
              ...prev,
              [currentTeam === 'team1' ? 'team1PlayersThrown' : 'team2PlayersThrown']: updatedThrown
            }));
          }
        }
      }
      
      // Actualizar el servicio: lo tiene quien le toca tirar
      const newPlayers = [...players];
      newPlayers.forEach(p => p.serving = false);
      newPlayers[nextPlayerIdx].serving = true;
      // También dar servicio al compañero del equipo que tiene el turno
      const nextTeam = nextPlayerIdx < 2 ? 'team1' : 'team2';
      if (nextTeam === 'team1') {
        newPlayers[0].serving = true;
        newPlayers[1].serving = true;
      } else {
        newPlayers[2].serving = true;
        newPlayers[3].serving = true;
      }
      setPlayers(newPlayers);
      
    } else {
      // LÓGICA INDIVIDUAL:
      // - Si gana punto o conocimiento: vuelve a tirar
      // - Si no gana nada: pasa al siguiente
      if (keepsTurn) {
        nextPlayerIdx = currentPlayer;
      } else {
        nextPlayerIdx = (currentPlayer + 1) % players.length;
      }
      const newPlayersInd = [...players];
      newPlayersInd.forEach(p => p.serving = false);
      newPlayersInd[nextPlayerIdx].serving = true;
      setPlayers(newPlayersInd);
    }
    
    setCurrentPlayer(nextPlayerIdx);
    setCurrentCard(null);
    setNumberDice(null);
    setLetterDice(null);
    setMessage('');
    setSelectedAnswer(null);
    setCardProcessed(false);
  };

const aiTurn = () => {
    // La IA tira los dados automáticamente
    setIsRolling(true);
    setNumberDice(null);
    setLetterDice(null);
    
    let rolls = 0;
    const interval = setInterval(() => {
      setNumberDice(Math.floor(Math.random() * 6) + 1);
    const opts = gameMode === 'parejas' ? letterDiceOptionsTeamsExpanded : letterDiceOptionsExpanded;
    setLetterDice(opts[Math.floor(Math.random() * opts.length)]);
      rolls++;
      
      if (rolls > 15) {
        clearInterval(interval);
        const finalNumber = Math.floor(Math.random() * 6) + 1;
      const opts = gameMode === 'parejas' ? letterDiceOptionsTeamsExpanded : letterDiceOptionsExpanded;
      const finalLetter = opts[Math.floor(Math.random() * opts.length)];
        
        setNumberDice(finalNumber);
        setLetterDice(finalLetter);
        setIsRolling(false);
        
        // Procesar el resultado automáticamente después de ver la tirada
        setTimeout(() => {
          handleDiceResult(finalNumber, finalLetter);
        }, 2000);
      }
    }, 80);
  };

  const aiAnswerQuestion = (cardToAnswer: any) => {
    // La IA elige aleatoriamente (pero podrías hacer esto más inteligente)
    const randomAnswer = Math.floor(Math.random() * cardToAnswer.options.length);
    
    // Simular que la IA "piensa"
    setTimeout(() => {
      handleCardAction(randomAnswer);
    }, 800);
  };

const checkWinner = (): { name: string; score: number; knowledge: number; isTeam?: boolean } | null => {
    if (gameMode === 'parejas') {
      // En parejas: sumar puntos y saber de cada equipo
      const team1Score = (players[0]?.score || 0) + (players[1]?.score || 0);
      const team1Knowledge = (players[0]?.knowledge || 0) + (players[1]?.knowledge || 0);
      const team2Score = (players[2]?.score || 0) + (players[3]?.score || 0);
      const team2Knowledge = (players[2]?.knowledge || 0) + (players[3]?.knowledge || 0);
      
      // Equipo 1 gana?
      if (team1Score >= 11 && team1Knowledge >= 5 && team1Score >= team2Score + 2) {
        return { 
          name: teamNames[0] || 'Equip 1', 
          score: team1Score, 
          knowledge: team1Knowledge,
          isTeam: true 
        };
      }
      
      // Equipo 2 gana?
      if (team2Score >= 11 && team2Knowledge >= 5 && team2Score >= team1Score + 2) {
        return { 
          name: teamNames[1] || 'Equip 2', 
          score: team2Score, 
          knowledge: team2Knowledge,
          isTeam: true 
        };
      }
      
      return null;
    } else {
      // Individual: cada jugador por separado
      const winner = players.find((p: any) => {
        const hasEnoughPoints = p.score >= 11;
        const hasEnoughKnowledge = p.knowledge >= 5;
        const hasTwoPointLead = players.every((other: any) => other.id === p.id || p.score >= other.score + 2);
        return hasEnoughPoints && hasEnoughKnowledge && hasTwoPointLead;
      });
      return winner ? { name: winner.name, score: winner.score, knowledge: winner.knowledge } : null;
    }
  };

  // Comprobar si alguien necesita diferencia de 2 puntos para ganar
  const checkNeedsDifference = (): { name: string; score: number; opponentScore: number; needsPoints: number } | null => {
    if (gameMode === 'parejas') {
      const team1Score = (players[0]?.score || 0) + (players[1]?.score || 0);
      const team1Knowledge = (players[0]?.knowledge || 0) + (players[1]?.knowledge || 0);
      const team2Score = (players[2]?.score || 0) + (players[3]?.score || 0);
      const team2Knowledge = (players[2]?.knowledge || 0) + (players[3]?.knowledge || 0);
      
      // Equipo 1 tiene puntos y saber pero no diferencia?
      if (team1Score >= 11 && team1Knowledge >= 5 && team1Score < team2Score + 2) {
        return {
          name: teamNames[0] || 'Equip 1',
          score: team1Score,
          opponentScore: team2Score,
          needsPoints: (team2Score + 2) - team1Score
        };
      }
      
      // Equipo 2 tiene puntos y saber pero no diferencia?
      if (team2Score >= 11 && team2Knowledge >= 5 && team2Score < team1Score + 2) {
        return {
          name: teamNames[1] || 'Equip 2',
          score: team2Score,
          opponentScore: team1Score,
          needsPoints: (team1Score + 2) - team2Score
        };
      }
      
      return null;
    } else {
      // Individual
      for (const p of players) {
        if (p.score >= 11 && p.knowledge >= 5) {
          const maxOpponentScore = Math.max(...players.filter((other: any) => other.id !== p.id).map((other: any) => other.score));
          if (p.score < maxOpponentScore + 2) {
            return {
              name: p.name,
              score: p.score,
              opponentScore: maxOpponentScore,
              needsPoints: (maxOpponentScore + 2) - p.score
            };
          }
        }
      }
      return null;
    }
  };
  
  const checkNeedsKnowledge = (): { name: string; score: number; knowledge: number; required: number } | null => {
    if (gameMode === 'parejas') {
      const team1Score = (players[0]?.score || 0) + (players[1]?.score || 0);
      const team1Knowledge = (players[0]?.knowledge || 0) + (players[1]?.knowledge || 0);
      const team2Score = (players[2]?.score || 0) + (players[3]?.score || 0);
      const team2Knowledge = (players[2]?.knowledge || 0) + (players[3]?.knowledge || 0);
      if (team1Score >= 11 && team1Knowledge < 5) {
        return { name: teamNames[0] || 'Equip 1', score: team1Score, knowledge: team1Knowledge, required: 5 - team1Knowledge };
      }
      if (team2Score >= 11 && team2Knowledge < 5) {
        return { name: teamNames[1] || 'Equip 2', score: team2Score, knowledge: team2Knowledge, required: 5 - team2Knowledge };
      }
      return null;
    } else {
      const candidate = [...players].find((p: any) => p.score >= 11 && p.knowledge < 5);
      return candidate ? { name: candidate.name, score: candidate.score, knowledge: candidate.knowledge, required: 5 - candidate.knowledge } : null;
    }
  };

  const winner = checkWinner();
  const needsDifference = !winner ? checkNeedsDifference() : null;
  const needsKnowledge = !winner ? checkNeedsKnowledge() : null;
  React.useEffect(() => {
    if (winner) {
      playSound('victory');
      if (!leaderboardRecorded) {
        if (gameMode === 'parejas') {
          const lbT = { ...leaderboardTeams };
          const team1Name = teamNames[0] || 'Equip 1';
          const team2Name = teamNames[1] || 'Equip 2';
          const team1Idx = [0, 1];
          const team2Idx = [2, 3];
          const aggTeam = (idxs: number[]) => {
            const pts = (players[idxs[0]]?.score || 0) + (players[idxs[1]]?.score || 0);
            const know = (players[idxs[0]]?.knowledge || 0) + (players[idxs[1]]?.knowledge || 0);
            const corrA = perPlayerCorrect[idxs[0]] || { R: 0, A: 0, S: 0, E: 0 };
            const corrB = perPlayerCorrect[idxs[1]] || { R: 0, A: 0, S: 0, E: 0 };
            return {
              points: pts,
              knowledge: know,
              correct: { R: (corrA.R || 0) + (corrB.R || 0), A: (corrA.A || 0) + (corrB.A || 0), S: (corrA.S || 0) + (corrB.S || 0), E: (corrA.E || 0) + (corrB.E || 0) }
            };
          };
          const ensureTeam = (name: string, members: string[]) => {
            if (!lbT[name]) {
              lbT[name] = { wins: 0, games: 0, points: 0, knowledge: 0, correct: { R: 0, A: 0, S: 0, E: 0 }, members };
            } else {
              lbT[name].members = members;
            }
          };
          ensureTeam(team1Name, [players[0]?.name, players[1]?.name]);
          ensureTeam(team2Name, [players[2]?.name, players[3]?.name]);
          const agg1 = aggTeam(team1Idx);
          const agg2 = aggTeam(team2Idx);
          lbT[team1Name].games += 1;
          lbT[team1Name].points += agg1.points;
          lbT[team1Name].knowledge += agg1.knowledge;
          lbT[team1Name].correct.R += agg1.correct.R;
          lbT[team1Name].correct.A += agg1.correct.A;
          lbT[team1Name].correct.S += agg1.correct.S;
          lbT[team1Name].correct.E += agg1.correct.E;
          lbT[team2Name].games += 1;
          lbT[team2Name].points += agg2.points;
          lbT[team2Name].knowledge += agg2.knowledge;
          lbT[team2Name].correct.R += agg2.correct.R;
          lbT[team2Name].correct.A += agg2.correct.A;
          lbT[team2Name].correct.S += agg2.correct.S;
          lbT[team2Name].correct.E += agg2.correct.E;
          const winnerName = (winner as any).name;
          if (lbT[winnerName]) {
            lbT[winnerName].wins += 1;
          }
          saveLeaderboardTeams(lbT);
        } else {
          const lb = { ...leaderboard };
          const winnersSet = new Set<string>();
          winnersSet.add(winner.name);
          players.forEach((p, idx) => {
            const key = p.name;
            if (!lb[key]) {
              lb[key] = { wins: 0, games: 0, points: 0, knowledge: 0, correct: { R: 0, A: 0, S: 0, E: 0 } };
            }
            lb[key].games += 1;
            lb[key].points += p.score || 0;
            lb[key].knowledge += p.knowledge || 0;
            const corr = perPlayerCorrect[idx] || { R: 0, A: 0, S: 0, E: 0 };
            lb[key].correct.R += corr.R;
            lb[key].correct.A += corr.A;
            lb[key].correct.S += corr.S;
            lb[key].correct.E += corr.E;
            if (winnersSet.has(key)) lb[key].wins += 1;
          });
          saveLeaderboard(lb);
        }
        setLeaderboardRecorded(true);
      }
    }
  }, [winner ? (winner as any).name : '', leaderboardRecorded, gameMode]);

  // PANTALLA HOME
  if (screen === 'home') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-100 via-yellow-50 to-blue-100 relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-64 h-64 bg-gradient-to-br from-yellow-300 via-green-300 to-blue-300 rounded-full blur-3xl opacity-40 pointer-events-none"></div>
        <div className="absolute -bottom-10 -right-10 w-72 h-72 bg-gradient-to-tr from-pink-300 via-purple-300 to-indigo-300 rounded-full blur-3xl opacity-40 pointer-events-none"></div>
        <div className="min-h-screen flex items-stretch justify-center p-0">
          <div className="w-full">
            <div className="bg-white md:rounded-3xl shadow-2xl px-4 md:px-12 py-6 md:py-12 text-center border-0 md:border-4 md:border-yellow-400 min-h-screen flex flex-col">
              <div className="mb-4">
                <div className="hidden md:flex items-center justify-center gap-5">
                  <img src="/althaia.png" alt="Althaia" className="h-16 object-contain" />
                  <h1 className="text-6xl font-bold bg-gradient-to-r from-yellow-500 via-green-600 to-blue-600 bg-clip-text text-transparent leading-tight tracking-tight break-words">
                    PICKLEBALL QUEST
                  </h1>
                  <img src="/shooter-padel.png" alt="Shooter Padel" className="h-14 object-contain" />
                </div>
                <div className="md:hidden flex flex-col items-center gap-2">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-500 via-green-600 to-blue-600 bg-clip-text text-transparent leading-tight tracking-tight break-words">
                    PICKLEBALL QUEST
                  </h1>
                  <div className="flex items-center gap-4">
                    <img src="/althaia.png" alt="Althaia" className="h-12 object-contain" />
                    <img src="/shooter-padel.png" alt="Shooter Padel" className="h-10 object-contain" />
                  </div>
                </div>
              </div>
              <p className="text-lg md:text-2xl text-gray-600 mb-8 md:mb-12 font-semibold">
                Aprèn a jugar tot jugant
              </p>
              
<div className="space-y-4">
                {/* CAMPAIGN MODE - Featured Button */}
                <button
                  onClick={() => setScreen('campaign')}
                  className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 hover:from-purple-600 hover:via-pink-600 hover:to-red-600 text-white font-bold py-6 px-8 rounded-2xl text-2xl shadow-xl transform hover:scale-105 transition-all flex items-center justify-center gap-3 border-4 border-purple-300"
                >
                  <Trophy className="w-8 h-8" />
                  Mode Campanya - Aprèn Sol!
                </button>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t-2 border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500 font-semibold">o juga amb altres</span>
                  </div>
                </div>
                
                <button
                  onClick={() => setScreen('setup')}
                  className="w-full bg-gradient-to-r from-yellow-400 to-green-500 hover:from-yellow-500 hover:to-green-600 text-white font-bold py-5 px-8 rounded-2xl text-xl shadow-xl transform hover:scale-105 transition-all flex items-center justify-center gap-3"
                >
                  <Play className="w-7 h-7" />
                  Mode Multijugador
                </button>
                
                <button
                  onClick={() => setShowRules(true)}
                  className="w-full bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold py-4 px-8 rounded-2xl text-xl border-2 border-blue-400 shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-3"
                >
                  <BookOpen className="w-6 h-6" />
                  Com es juga
                </button>
                
                <button
                  onClick={() => setShowModes(true)}
                  className="w-full bg-green-100 hover:bg-green-200 text-green-700 font-bold py-4 px-8 rounded-2xl text-xl border-2 border-green-400 shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-3"
                >
                  <Gamepad2 className="w-6 h-6" />
                  Modes de joc
                </button>
                
                <button
                  onClick={() => setScreen('leaderboard')}
                  className="w-full bg-gradient-to-r from-slate-600 to-gray-700 hover:from-slate-700 hover:to-gray-800 text-white font-bold py-4 px-8 rounded-2xl text-xl shadow-xl transform hover:scale-105 transition-all flex items-center justify-center gap-3"
                >
                  Classificació (Lliga)
                </button>
                
                
              </div>
            </div>
          </div>
        </div>

        {showRules && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl max-h-[80vh] overflow-y-auto">
              <h2 className="text-3xl font-bold mb-6 text-green-600">📘 Com es juga</h2>
              <div className="space-y-4 text-left">
                <div className="bg-yellow-100 p-6 rounded-xl border-4 border-yellow-600">
                  <h3 className="text-2xl font-bold text-yellow-800 mb-3">REGLA DEL SERVEI</h3>
                  <p className="text-lg font-bold text-yellow-900">NOMES REPETEIXES SI FAS PUNT!</p>
                  <p className="mt-3 text-gray-800">El servei el te qui li toca tirar el dau. Si fas PUNT, tornes a tirar. Si nomes guanyes CONEIXEMENT (sense punt), el torn passa al seguent.</p>
                </div>
                <div className="bg-green-100 p-6 rounded-xl border-4 border-green-600">
                  <h3 className="text-2xl font-bold text-green-800 mb-3">PREGUNTES QUE DONEN PUNT</h3>
                  <ul className="space-y-2 text-gray-800">
                    <li><strong>Estrategia (S):</strong> Si acertes i tens servei = 1 PUNT</li>
                    <li><strong>Accio (A):</strong> Si acertes i tens servei = 1 PUNT</li>
                    <li><strong>Regles (R) i Errors (E):</strong> Nomes donen coneixement</li>
                  </ul>
                </div>
                <div className="bg-purple-100 p-6 rounded-xl border-4 border-purple-600">
                  <h3 className="text-2xl font-bold text-purple-800 mb-3">MODE PARELLES - LOGICA DE TORNS</h3>
                  <ul className="space-y-2 text-gray-800">
                    <li><strong>Primer saque:</strong> Si el jugador 1 falla, passa DIRECTE a l&apos;altre equip</li>
                    <li><strong>Minim 2 tirades:</strong> Despres, cada equip ha de tirar amb AMB DOS jugadors abans de canviar</li>
                    <li><strong>Repetir torn:</strong> NOMES si fas PUNT (coneixement NO compta)</li>
                    <li><strong>Si no fas punt:</strong> Passa al company (si no ha tirat) o a l&apos;altre equip (si ja han tirat els dos)</li>
                  </ul>
                </div>
                <div className="bg-blue-100 p-6 rounded-xl border-3 border-blue-600">
                  <h3 className="text-2xl font-bold text-blue-800 mb-2">Objectiu</h3>
                  <p className="text-gray-800">11 punts + 5 coneixements amb diferència de 2 punts</p>
                </div>
                <div className="bg-green-100 p-6 rounded-xl border-3 border-green-600">
                  <h3 className="text-2xl font-bold text-green-800 mb-4">Tipus de cartes</h3>
                  <div className="space-y-3">
                    <div className="bg-white p-4 rounded border-l-4 border-green-600">
                      <p className="font-bold text-green-700">Regla (R):</p>
                      <p className="text-sm text-gray-800">Pregunta → Acertes: +Coneixement | Falles: Ves explicació</p>
                    </div>
                    <div className="bg-white p-4 rounded border-l-4 border-blue-600">
                      <p className="font-bold text-blue-700">Acció (A):</p>
                      <p className="text-sm text-gray-800">Si acertes i tens servei: +1 punt. Si no tens servei, aprens però no puntues.</p>
                    </div>
                    <div className="bg-white p-4 rounded border-l-4 border-yellow-600">
                      <p className="font-bold text-yellow-700">Estratègia (S):</p>
                      <p className="text-sm text-gray-800">Si acertes i tens servei: +1 punt. Si no tens servei, aprens però no puntues.</p>
                    </div>
                    <div className="bg-white p-4 rounded border-l-4 border-red-600">
                      <p className="font-bold text-red-700">Error (E):</p>
                      <p className="text-sm text-gray-800">Error típic → Aprens! La pròxima NO et penalitzarà</p>
                    </div>
                    <div className="bg-white p-4 rounded border-l-4 border-purple-600">
                      <p className="font-bold text-purple-700">Tria (?):</p>
                      <p className="text-sm text-gray-800">TU DECIDES! Tria Regla/Acció/Estratègia/Error</p>
                    </div>
                    <div className="bg-white p-4 rounded border-l-4 border-gray-700">
                      <p className="font-bold text-gray-700">Mort:</p>
                      <p className="text-sm text-gray-800">En individual: perds el torn. En parelles: no apareix.</p>
                    </div>
                  </div>
                </div>

<div className="bg-orange-100 p-6 rounded-xl border-3 border-orange-600">
  <h3 className="text-2xl font-bold text-orange-800 mb-2">Daus</h3>
  <div className="space-y-3 text-gray-800">
  <div className="bg-white p-4 rounded border-l-4 border-orange-600">
  <p className="font-bold text-orange-700">Dau Numèric (1-6):</p>
  <p className="text-sm">Només serveix per determinar qui comença a servir. Si el número més alt està repetit, repeteixen NOMÉS els empatats; si no, comença qui té el més alt.</p>
  </div>
  <div className="bg-white p-4 rounded border-l-4 border-indigo-600">
  <p className="font-bold text-indigo-700">Dau de Lletres (R/A/S/E/?):</p>
  <p className="text-sm">Determina el tipus de carta que reps: Regla, Acció, Estratègia, Error o Tria tu. En Mode Parelles no hi ha perdua de torn.</p>
  </div>
  <p className="text-sm italic text-gray-700">Nota: Els daus NO multipliquen punts ni coneixement. Sempre +1!</p>
  </div>
  </div>

                <div className="bg-indigo-100 p-6 rounded-xl border-3 border-indigo-600">
                  <h3 className="text-2xl font-bold text-indigo-800 mb-2">Consells</h3>
                  <ul className="text-gray-800 space-y-2">
                    <li>✓ Aprèn els errors: la pròxima vegada no et penalitzen</li>
                    <li>✓ Guanya servei: és el teu superpower!</li>
                    <li>✓ El dau de lletres determina el tipus de carta!</li>
                  </ul>
                </div>
              </div>
              <button
                onClick={() => setShowRules(false)}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl"
              >
                Tancar
              </button>
            </div>
          </div>
        )}

{showModes && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl max-h-[80vh] overflow-y-auto">
              <h2 className="text-3xl font-bold mb-6 text-green-600">🎮 Modes de Joc</h2>
              <div className="space-y-4 text-left">
                {/* CAMPAIGN MODE - Featured */}
                <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-xl border-4 border-purple-400">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-purple-600" />
                    <span className="text-purple-700">Mode Campanya</span>
                  </h3>
                  <p className="text-gray-700 mb-3">Aprèn pickleball pas a pas amb nivells progressius. Perfecte per a principiants!</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>📚 <span className="font-semibold">6 nivells:</span> Des del servei fins a partit complet</li>
                    <li>🎯 <span className="font-semibold">Objectius clars:</span> Cada nivell té una meta específica</li>
                    <li>💡 <span className="font-semibold">Sense frustració:</span> Aprens dels errors sense penalitzacions</li>
                    <li>🏆 <span className="font-semibold">Progressió:</span> Desbloqueja nivells mentre aprens</li>
                    <li>🧠 <span className="font-semibold">Coneixement:</span> Responent bé sumes progrés i coneixement</li>
                  </ul>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-xl border-2 border-blue-200">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Mode Individual / Multijugador
                  </h3>
                  <p className="text-gray-700 mb-3">Cada jugador juga per si sol amb servei propi i punts segons servei.</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>👥 <span className="font-semibold">2-4 jugadors:</span> Competeix amb amics!</li>
                    <li>🎾 <span className="font-semibold">Servei:</span> Només puntua qui serveix</li>
                    <li>🔄 <span className="font-semibold">Torn:</span> Repeteixes només si fas punt</li>
                    <li>🏆 <span className="font-semibold">Victoria:</span> 11 punts + 5 coneixement + diferència de 2</li>
                  </ul>
                </div>
                <div className="bg-green-50 p-4 rounded-xl border-2 border-green-200">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Mode Parelles
                  </h3>
                  <p className="text-gray-700 mb-3">4 jugadors es divideixen en 2 parelles. Servei i torns amb lògica d&apos;equip.</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>👥 <span className="font-semibold">Exactament 4 jugadors (2 vs 2):</span> Tu + un company vs els altres dos</li>
                    <li>🎾 <span className="font-semibold">Servei:</span> Comença el capità; el servei queda en l&apos;equip</li>
                    <li>⚠️ <span className="font-semibold">Primer saque:</span> Si falla el primer jugador, passa DIRECTE a l&apos;altre equip</li>
                    <li>2️⃣ <span className="font-semibold">Mínim 2 tirades:</span> Cada equip ha de tirar amb AMB DOS jugadors abans de canviar</li>
                    <li>🔄 <span className="font-semibold">Torn:</span> Repeteixes només si fas punt</li>
                    <li>☠️ <span className="font-semibold">Calavera:</span> No apareix en mode parelles</li>
                    <li>🏆 <span className="font-semibold">Victoria:</span> 11 punts + 5 coneixement + diferència de 2</li>
                  </ul>
                </div>
              </div>
              <button
                onClick={() => setShowModes(false)}
                className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl"
              >
                Tancar
              </button>
            </div>
          </div>
        )}

        {showSettings && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl max-h-[80vh] overflow-y-auto">
              <h2 className="text-3xl font-bold mb-6 text-blue-600">⚙️ Ajustos</h2>
              <div className="space-y-6 text-left">
                <div className="bg-blue-50 p-6 rounded-xl border-2 border-blue-200">
                  <h3 className="font-bold text-lg mb-3">🎮 Preferències</h3>
                  <p className="text-gray-700">
                    Ajusta l&apos;experiència de joc segons les teves preferències.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl"
              >
                Tancar
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PANTALLA CAMPAIGN - Level Selection
  if (screen === 'campaign') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-orange-100 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-12 border-4 border-purple-400">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🏆</div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent mb-4">
                MODE CAMPANYA
              </h1>
              <p className="text-xl text-gray-600 font-semibold">
                Aprèn pickleball pas a pas amb nivells progressius
              </p>
            </div>
            
            {/* Player Name Input */}
            <div className="mb-8 bg-purple-50 rounded-2xl p-6 border-2 border-purple-200">
              <label className="block text-purple-700 font-bold mb-3 text-lg">El teu nom:</label>
              <input
                type="text"
                maxLength={15}
                placeholder="Introdueix el teu nom"
                value={campaignPlayerName}
                onChange={(e) => setCampaignPlayerName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:outline-none focus:border-purple-600 font-semibold text-center text-lg"
              />
            </div>
            
            {/* Knowledge Progress */}
            <div className="mb-8 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-6 border-2 border-yellow-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🧠</span>
                  <div>
                    <p className="font-bold text-yellow-800">Coneixement Total</p>
                    <p className="text-sm text-gray-600">Acumulat de tots els nivells</p>
                  </div>
                </div>
                <div className="text-4xl font-black text-yellow-600">{campaignKnowledge}</div>
              </div>
            </div>
            
            {/* Level Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {campaignLevels.map((level) => {
                const isUnlocked = unlockedLevels.includes(level.id);
                const saved = (campaignSaves as any)[level.id] || 0;
                const isCompleted = level.isFinalLevel
                  ? saved >= 11
                  : (saved >= level.targetProgress || unlockedLevels.includes(level.id + 1));
                
                return (
                  <button
                    key={level.id}
                    onClick={() => isUnlocked && initializeCampaign(level.id)}
                    disabled={!isUnlocked}
                    className={`p-6 rounded-2xl border-4 text-left transition-all transform ${
                      isUnlocked
                        ? isCompleted
                          ? 'bg-gradient-to-br from-green-100 to-green-200 border-green-400 hover:scale-105'
                          : 'bg-gradient-to-br from-purple-100 to-pink-100 border-purple-400 hover:scale-105 hover:shadow-xl'
                        : 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`text-4xl ${!isUnlocked ? 'grayscale' : ''}`}>
                        {isCompleted ? '✅' : isUnlocked ? level.icon : '🔒'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-gray-500 text-sm">Nivell {level.id}</span>
                          {level.isFinalLevel && <span className="bg-yellow-400 text-yellow-800 text-xs font-bold px-2 py-0.5 rounded-full">FINAL</span>}
                        </div>
                        <h3 className={`font-bold text-xl mb-2 ${isUnlocked ? 'text-gray-800' : 'text-gray-500'}`}>
                          {level.name}
                        </h3>
                        <p className={`text-sm mb-2 ${isUnlocked ? 'text-gray-600' : 'text-gray-400'}`}>
                          {level.description}
                        </p>
                        <div className={`text-xs font-semibold px-3 py-1 rounded-full inline-block ${
                          isCompleted 
                            ? 'bg-green-200 text-green-700' 
                            : isUnlocked 
                              ? 'bg-purple-200 text-purple-700'
                              : 'bg-gray-200 text-gray-500'
                        }`}>
                          {isCompleted ? '✓ Completat!' : level.objective}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={goToHome}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-4 px-6 rounded-xl text-lg"
            >
              ← Tornar al menú
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PANTALLA CAMPAIGN LEVEL - Playing a level
  if (screen === 'campaignLevel') {
    const level = campaignLevels[campaignLevel - 1];
    const progressPercent = Math.min((campaignProgress / level.targetProgress) * 100, 100);
    
    // Level Intro Screen
    if (showLevelIntro) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-orange-100 p-4 md:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border-4 border-purple-400">
              <div className="text-center">
                <div className="text-8xl mb-6">{level.icon}</div>
                <div className="text-sm font-bold text-purple-600 mb-2">NIVELL {level.id}</div>
                <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                  {level.name}
                </h1>
                <p className="text-xl text-gray-600 mb-8">
                  {level.description}
                </p>
                
                <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-2xl p-6 mb-8 border-2 border-yellow-300">
                  <h3 className="font-bold text-xl text-yellow-800 mb-4">🎯 Objectiu</h3>
                  <p className="text-2xl font-bold text-yellow-700">{level.objective}</p>
                </div>
                
                <div className="bg-blue-50 rounded-2xl p-6 mb-8 border-2 border-blue-200">
                  <h3 className="font-bold text-lg text-blue-800 mb-4">💡 Consells per aquest nivell:</h3>
                  <ul className="space-y-2 text-left">
                    {level.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-blue-700">
                        <span className="text-blue-500 font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <button
                  onClick={() => setShowLevelIntro(false)}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-5 px-8 rounded-2xl text-2xl shadow-xl transform hover:scale-105 transition-all"
                >
                  Començar Nivell! 🚀
                </button>
                
                <button
                  onClick={() => setScreen('campaign')}
                  className="w-full mt-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-6 rounded-xl"
                >
                  ← Tornar a nivells
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    // Level Complete Screen
    if (levelComplete) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-100 via-yellow-50 to-blue-100 p-4 md:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border-4 border-green-400">
              <div className="text-center">
                <div className="text-8xl mb-6 animate-bounce">🎉</div>
                <h1 className="text-4xl md:text-5xl font-bold text-green-600 mb-4">
                  NIVELL COMPLETAT!
                </h1>
                <p className="text-2xl text-gray-600 mb-8">
                  Has superat el nivell <strong>{level.name}</strong>!
                </p>
                
                <div className="bg-gradient-to-r from-yellow-100 to-green-100 rounded-2xl p-6 mb-8 border-2 border-green-300">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center">
                      <div className="text-4xl font-black text-green-600">{campaignProgress}</div>
                      <p className="text-sm font-bold text-gray-600">Progrés aconseguit</p>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-black text-purple-600">{campaignKnowledge}</div>
                      <p className="text-sm font-bold text-gray-600">Coneixement total</p>
                    </div>
                  </div>
                </div>
                
                {level.isFinalLevel ? (
                  <div className="bg-gradient-to-r from-yellow-200 to-orange-200 rounded-2xl p-6 mb-8 border-4 border-yellow-400">
                    <div className="text-6xl mb-4">👑</div>
                    <h2 className="text-3xl font-bold text-yellow-800 mb-2">ENHORABONA!</h2>
                    <p className="text-lg text-yellow-700">
                      Has completat tota la campanya! Ara ets un expert en pickleball!
                    </p>
                  </div>
                ) : (
                  <div className="bg-purple-100 rounded-2xl p-6 mb-8 border-2 border-purple-300">
                    <p className="text-lg font-bold text-purple-700">
                      🔓 Has desbloquejat el <strong>Nivell {campaignLevel + 1}: {campaignLevels[campaignLevel]?.name}</strong>!
                    </p>
                  </div>
                )}
                
                <div className="space-y-4">
                  {!level.isFinalLevel && (
                    <button
                      onClick={() => initializeCampaign(campaignLevel + 1)}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-5 px-8 rounded-2xl text-xl shadow-xl transform hover:scale-105 transition-all"
                    >
                      Següent Nivell →
                    </button>
                  )}
                  
                  <button
                    onClick={exitCampaignLevel}
                    className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-4 px-6 rounded-xl text-lg"
                  >
                    Tornar a nivells
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    // Main Level Gameplay Screen
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 p-3 md:p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-4 md:p-6 border-4 border-purple-300">
            
            {/* Header */}
              <div className="text-center mb-6 pb-4 border-b-4 border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex flex-col items-start gap-2">
                  <button
                    onClick={exitCampaignLevel}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold py-1.5 px-3 rounded-lg text-xs md:text-sm"
                  >
                    ← Sortir
                  </button>
                  <button
                    onClick={restartCurrentLevel}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-1.5 px-3 rounded-lg text-xs md:text-sm"
                  >
                    Reiniciar nivell
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-xs font-bold text-purple-600">NIVELL {level.id}</p>
                    <h2 className="text-xl font-bold text-gray-800">{level.name}</h2>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-purple-100 rounded-lg px-2 py-1">
                    <p className="text-[10px] text-purple-600 font-bold">Cone.</p>
                    <p className="text-lg font-black text-purple-700">{campaignKnowledge} 🧠</p>
                  </div>
                </div>
              </div>
              
{/* Progress Bar - Normal levels */}
              {!level.isFinalLevel && (
                <>
                  <div className="bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                      style={{ width: `${Math.max(progressPercent, 10)}%` }}
                    >
                      {progressPercent >= 20 && (
                        <span className="text-white text-xs font-bold">{campaignProgress}/{level.targetProgress}</span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 font-semibold">{level.objective}</p>
                </>
              )}
              
{/* Partit complet - Final level */}
              {level.isFinalLevel && (
                <div className="bg-gradient-to-r from-purple-100 via-pink-50 to-blue-100 rounded-2xl p-4 border-4 border-purple-300">
                  <div className="text-center mb-3">
                    <p className="text-lg font-bold text-purple-700">Partit Complet fins a 11 punts!</p>
                    <p className="text-sm text-gray-600">Aplica tot el que has apres</p>
                  </div>
                  <div className="bg-white/80 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-600">Puntuacio:</span>
                      <span className="text-lg font-bold text-purple-600">
                        {campaignProgress} / 11 punts
                      </span>
                    </div>
                    <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min((campaignProgress / 11) * 100, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-center mt-3 gap-2">
                      <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded font-bold">Objectiu: 11 punts</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Game Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              
              {/* Dice Section */}
              <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 border-4 border-purple-300">
                <h3 className="text-xl font-bold mb-4 text-center text-purple-700">
                  🎲 El teu torn, {players[0]?.name || 'Jugador'}!
                </h3>
                
                {!numberDice && !isRolling && !currentCard && (
                  <button
                    onClick={rollCampaignDice}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-8 px-8 rounded-2xl text-2xl shadow-xl transform hover:scale-105 transition-all"
                  >
                    🎲 Llança els daus!
                  </button>
                )}
                
{(numberDice || isRolling) && (
                  <div className="space-y-4">
                    {/* Dau de Tipus */}
                    <div className="bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl p-4 border-4 border-indigo-300 shadow-lg">
                      <p className="text-center text-xs font-bold text-indigo-700 mb-2 uppercase tracking-wide">Dau de Tipus</p>
                      <div 
                        className={`bg-white w-20 h-20 mx-auto rounded-2xl shadow-xl flex flex-col items-center justify-center border-4 ${isRolling ? 'animate-bounce' : ''}`}
                        style={{ borderColor: letterDice?.color || '#9ca3af' }}
                      >
                        <span className="text-3xl mb-1">{letterDice?.icon || '?'}</span>
                        <span className="text-2xl font-bold" style={{ color: letterDice?.color || '#000' }}>
                          {letterDice?.letter || '?'}
                        </span>
                      </div>
                      {letterDice && !isRolling && (
                        <p className="text-center mt-2 font-bold text-sm" style={{ color: letterDice.color }}>
                          {letterDice.label}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Card Section */}
              <div className="bg-white rounded-2xl p-6 border-4 border-yellow-200 min-h-[300px] flex flex-col">
                {message && (
                  <div className="mb-4 rounded-2xl p-4 text-center font-bold border-4 text-sm bg-blue-100 border-blue-400 text-blue-700">
                    {message}
                  </div>
                )}
                
                {currentCard ? (
                  <div className={`flex-1 flex flex-col rounded-2xl p-6 border-4 ${
                    currentCard.type === 'rules' ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-400' :
                    currentCard.type === 'action' ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-400' :
                    currentCard.type === 'strategy' ? 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-400' :
                    'bg-gradient-to-br from-red-50 to-red-100 border-red-400'
                  }`}>
                    <div className="flex items-center gap-3 mb-4">
                      {currentCard.type === 'rules' && <Brain className="w-6 h-6 text-green-600" />}
                      {currentCard.type === 'action' && <Zap className="w-6 h-6 text-blue-600" />}
                      {currentCard.type === 'strategy' && <Target className="w-6 h-6 text-yellow-600" />}
                      {currentCard.type === 'error' && <AlertCircle className="w-6 h-6 text-red-600" />}
                      <h3 className="font-bold text-lg uppercase">
                        {currentCard.type === 'rules' ? '📏 REGLA' :
                         currentCard.type === 'action' ? '⚡ ACCIÓ' :
                         currentCard.type === 'strategy' ? '🧠 ESTRATÈGIA' :
                         '❌ ERROR COMÚ'}
                      </h3>
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-center">
                      {currentCard.q ? (
                        <>
                          <p className="text-lg mb-4 font-bold text-gray-800">{currentCard.q}</p>
                          <div className="space-y-2">
                            {currentCard.options.map((option: string, idx: number) => (
                              <button
                                key={idx}
                                onClick={() => {
                                  setSelectedAnswer(idx);
                                  handleCampaignCardAction(idx);
                                }}
                                disabled={selectedAnswer !== null}
                                className={`w-full p-3 rounded-xl font-semibold text-left transition-all text-sm ${
                                  selectedAnswer === null
                                    ? 'bg-white hover:bg-gray-100 border-2 border-gray-300 hover:border-gray-400' 
                                    : selectedAnswer === idx
                                      ? idx === currentCard.correct
                                        ? 'bg-green-200 border-4 border-green-500'
                                        : 'bg-red-200 border-4 border-red-500'
                                      : idx === currentCard.correct
                                        ? 'bg-green-100 border-2 border-green-400'
                                        : 'bg-gray-100 border-2 border-gray-300 opacity-50'
                                }`}
                              >
                                <span className="font-bold">{String.fromCharCode(65 + idx)})</span> {option}
                              </button>
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <p className="text-lg mb-4 font-semibold text-gray-800">{currentCard.text}</p>
                          <button
                            onClick={() => handleCampaignCardAction()}
                            disabled={cardProcessed}
                            className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transform hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all"
                          >
                            {cardProcessed ? '✓ Processant...' : '✓ Continua'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                    <div className="text-6xl mb-4">🎴</div>
                    <p className="text-lg text-center">Llança el dau per obtenir una carta</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Tips Reminder */}
            <div className="mt-6 bg-blue-50 rounded-2xl p-4 border-2 border-blue-200">
              <p className="font-bold text-blue-700 mb-2">💡 Recorda:</p>
              <p className="text-sm text-blue-600">{level.tips[Math.floor(Math.random() * level.tips.length)]}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PANTALLA SERVE ROLL
  if (screen === 'serveRoll') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-100 via-yellow-50 to-blue-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-12 border-4 border-yellow-400">
<h2 className="text-4xl font-bold text-center mb-4 text-yellow-600">
                Qui comenca a servir?
              </h2>
              <p className="text-lg text-center text-gray-600 mb-12">
                {gameMode === 'parejas'
                  ? 'Els capitans de cada equip tiren! El número més alt comença'
                  : 'Cada jugador tira els daus. El número més alt comença!'}
            </p>

            {/* RESULTADOS ANTERIORES */}
            {serveRolls.length > 0 && (
              <div className="mb-6 bg-white rounded-xl p-3 border border-gray-200">
                <div className="space-y-2">
                  {serveRolls.map((roll, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg"
                    >
                      <span className="font-bold text-sm md:text-base">{roll.name}</span>
                      <div className="bg-yellow-500 text-white w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center text-2xl md:text-3xl font-bold shadow-lg">
                        {roll.dice}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

{/* MENSAJE DE EMPATE - solo mostrar si es realmente un mensaje de empate */}
            {message && message.includes('Empat') && (
              <div className="mb-8 bg-orange-100 border-4 border-orange-500 rounded-2xl p-6">
                <p className="text-center text-xl font-bold text-orange-800">{message}</p>
              </div>
            )}

            {/* TURNO ACTUAL */}
            {playersForRoll.length > currentRoller && (
              <div className="text-center">
<h3 className="text-3xl font-bold mb-8 text-yellow-600">
                        Torn de {players[playersForRoll[currentRoller]]?.name}
                      </h3>

                {!isRollingServe && serveRollDice === null ? (
                  <button
                    onClick={rollServeoDice}
                    className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-8 px-8 rounded-2xl text-3xl shadow-xl transform hover:scale-105 transition-all"
                  >
                    Tira els daus!
                  </button>
                ) : (
                  <div className="flex justify-center mb-8">
                    <div className={`bg-white w-20 h-20 md:w-28 md:h-28 rounded-2xl shadow-xl flex items-center justify-center border-4 border-yellow-400 ${isRollingServe ? 'animate-bounce' : ''}`}>
                      <span className="text-4xl md:text-6xl font-bold text-yellow-600">{serveRollDice || '?'}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* INFORMACIÓN DE JUGADORES QUE FALTA */}
            {currentRoller < playersForRoll.length - 1 && (
              <div className="mt-8 pt-8 border-t-2 border-gray-200">
                <p className="text-center text-gray-600 font-semibold mb-4">
                  Encara falta per tirar:
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  {playersForRoll.slice(currentRoller + 1).map((playerIdx) => (
                    <div
                      key={playerIdx}
                      className={`px-6 py-3 rounded-xl border-3 font-bold text-white ${players[playerIdx].color.bg}`}
                    >
                      {players[playerIdx].name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // PANTALLA SETUP
  if (screen === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-green-50 to-yellow-50 p-4 md:p-8">
        <div className="max-w-3xl md:max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-10 border-4 border-blue-300">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-6 md:mb-8 text-blue-600">
              ⚙️ Configuració de la partida
            </h2>
            
<div className="mb-6 md:mb-8">
              <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-center">Quants jugadors?</h3>
              <div className="grid grid-cols-3 gap-3 md:gap-4">
                {[2, 3, 4].map(num => {
                  const isDisabled = gameMode === 'parejas' && num !== 4;
                  return (
                    <button
                      key={num}
                      onClick={() => {
                        if (!isDisabled) setNumPlayers(num);
                      }}
                      disabled={isDisabled}
                      className={`py-3 md:py-6 px-4 rounded-2xl font-bold text-lg md:text-2xl border-2 md:border-4 transition-all ${
                        isDisabled
                          ? 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed'
                          : numPlayers === num
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-6 md:mb-8">
              <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-center">Mode de joc</h3>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <button
                  onClick={() => setGameMode('individual')}
                  className={`py-3 md:py-5 px-4 rounded-2xl font-bold text-base md:text-xl border-2 md:border-4 transition-all flex items-center justify-center gap-3 ${
                    gameMode === 'individual'
                      ? 'bg-green-600 text-white border-green-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-green-400'
                  }`}
                >
                  <Users className="w-6 h-6" />
                  Individual
                </button>
                <button
                  onClick={() => setGameMode('parejas')}
                  disabled={numPlayers !== 4}
                  className={`py-3 md:py-5 px-4 rounded-2xl font-bold text-base md:text-xl border-2 md:border-4 transition-all flex items-center justify-center gap-3 ${
                    gameMode === 'parejas' && numPlayers === 4
                      ? 'bg-purple-600 text-white border-purple-600'
                      : numPlayers !== 4
                      ? 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                  }`}
                >
                  <Users className="w-6 h-6" />
                  Parelles (4 jugadors)
                </button>
              </div>
            </div>

            <div className="mb-8">
              {gameMode === 'parejas' && (
                <>
                  <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-center">Noms dels Equips</h3>
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div>
                      <label className="block text-yellow-600 font-bold mb-2 text-sm md:text-base">Equip 1 (Groc)</label>
                      <input
                        type="text"
                        maxLength={20}
                        placeholder="Nom equip 1"
                        value={teamNames[0]}
                        onChange={(e) => {
                          const newTeamNames = [...teamNames];
                          newTeamNames[0] = e.target.value;
                          setTeamNames(newTeamNames);
                          const norm = newTeamNames.map(n => sanitizeText((n || '').trim().toLowerCase()));
                          const existingTeams = new Set(Object.keys(leaderboardTeams || {}).map(k => sanitizeText(k.toLowerCase())));
                          const errs = ['', ''];
                          if (norm[0] && existingTeams.has(norm[0])) errs[0] = 'Ja existeix l\'equip';
                          if (norm[1] && existingTeams.has(norm[1])) errs[1] = 'Ja existeix l\'equip';
                          if (norm[0] && norm[1] && norm[0] === norm[1]) { errs[0] = 'Nom equip repetit'; errs[1] = 'Nom equip repetit'; }
                          setTeamNameErrors(errs);
                        }}
                        className="w-full px-3 py-2 border-2 border-yellow-300 rounded-lg focus:outline-none focus:border-yellow-600 font-semibold text-center bg-yellow-50 text-sm"
                      />
                      {teamNameErrors[0] && <p className="text-xs text-red-600 mt-1 text-center">{teamNameErrors[0]}</p>}
                    </div>
                    <div>
                      <label className="block text-green-600 font-bold mb-2 text-sm md:text-base">Equip 2 (Verd)</label>
                      <input
                        type="text"
                        maxLength={20}
                        placeholder="Nom equip 2"
                        value={teamNames[1]}
                        onChange={(e) => {
                          const newTeamNames = [...teamNames];
                          newTeamNames[1] = e.target.value;
                          setTeamNames(newTeamNames);
                          const norm = newTeamNames.map(n => sanitizeText((n || '').trim().toLowerCase()));
                          const existingTeams = new Set(Object.keys(leaderboardTeams || {}).map(k => sanitizeText(k.toLowerCase())));
                          const errs = ['', ''];
                          if (norm[0] && existingTeams.has(norm[0])) errs[0] = 'Ja existeix l\'equip';
                          if (norm[1] && existingTeams.has(norm[1])) errs[1] = 'Ja existeix l\'equip';
                          if (norm[0] && norm[1] && norm[0] === norm[1]) { errs[0] = 'Nom equip repetit'; errs[1] = 'Nom equip repetit'; }
                          setTeamNameErrors(errs);
                        }}
                        className="w-full px-3 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:border-green-600 font-semibold text-center bg-green-50 text-sm"
                      />
                      {teamNameErrors[1] && <p className="text-xs text-red-600 mt-1 text-center">{teamNameErrors[1]}</p>}
                    </div>
                  </div>
                </>
              )}
              <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-center">Noms dels jugadors</h3>
              
{numPlayers === 1 && (
  <div className="mb-6 bg-blue-100 border-4 border-blue-400 rounded-2xl p-6 text-center">
    <p className="text-xl font-bold text-blue-800 mb-2">🤖 Mode vs IA</p>
    <p className="text-gray-700 mb-3">Jugaràs contra una IA. Perfecte per a practicar!</p>
    <p className="text-sm text-purple-600 font-semibold">💡 Per aprendre des de zero, prova el <strong>Mode Campanya</strong> des del menú principal!</p>
  </div>
  )}

              <div className={`${gameMode === 'parejas' ? 'grid grid-cols-2 gap-8' : 'grid grid-cols-2 md:grid-cols-4 gap-4'}`}>
                {gameMode === 'parejas' ? (
                  <>
                    {/* EQUIPO 1 */}
                    <div>
                      <h4 className="text-yellow-600 font-bold mb-3 text-center truncate" title={teamNames[0]}>{teamNames[0]}</h4>
                      {[0, 1].map((idx) => (
                        <div key={idx} className="space-y-2 mb-4">
                          <div className={`w-full h-12 md:h-16 bg-yellow-400 rounded-2xl flex items-center justify-center text-white text-2xl md:text-3xl font-bold shadow-lg`}>
                            {idx + 1}
                          </div>
                          <input
                            type="text"
                            maxLength={15}
                            placeholder="Introdueix nom"
                            value={playerNames[idx]}
                            onChange={(e) => {
                              const newNames = [...playerNames];
                              newNames[idx] = e.target.value;
                              setPlayerNames(newNames);
                              const t = newNames.map(n => sanitizeText((n || '').trim().toLowerCase()));
                          const ex = new Set([
                            ...Object.values(leaderboardTeams || {})
                              .flatMap((t: any) => (t.members || []))
                              .map((nm: string) => sanitizeText((nm || '').toLowerCase())),
                            ...Object.keys(leaderboard || {}).map(k => sanitizeText((k || '').toLowerCase()))
                          ]);
                              const errs = Array(numPlayers).fill('');
                              const counts: Record<string, number> = {};
                              t.slice(0, numPlayers).forEach(nm => { if (nm) counts[nm] = (counts[nm] || 0) + 1; });
                              for (let i = 0; i < numPlayers; i++) {
                                const nm = t[i];
                                if (nm && ex.has(nm)) errs[i] = 'Ja existeix el nom';
                                else if (nm && counts[nm] > 1) errs[i] = 'Nom repetit';
                              }
                              setNameErrors(errs);
                            }}
                            className={`w-full px-3 py-2 border-2 rounded-lg focus:outline-none font-semibold text-sm text-center ${nameErrors[idx] ? 'border-red-400 focus:border-red-600' : 'border-gray-300 focus:border-yellow-500'}`}
                          />
                          {nameErrors[idx] && <p className="text-xs text-red-600 mt-1 text-center">{nameErrors[idx]}</p>}
                        </div>
                      ))}
                    </div>
                    {/* EQUIPO 2 */}
                    <div>
                      <h4 className="text-green-600 font-bold mb-3 text-center truncate" title={teamNames[1]}>{teamNames[1]}</h4>
                      {[2, 3].map((idx) => (
                        <div key={idx} className="space-y-2 mb-4">
                          <div className={`w-full h-12 md:h-16 bg-green-500 rounded-2xl flex items-center justify-center text-white text-2xl md:text-3xl font-bold shadow-lg`}>
                            {idx + 1}
                          </div>
                          <input
                            type="text"
                            maxLength={15}
                            placeholder="Introdueix nom"
                            value={playerNames[idx]}
                            onChange={(e) => {
                              const newNames = [...playerNames];
                              newNames[idx] = e.target.value;
                              setPlayerNames(newNames);
                              const t = newNames.map(n => sanitizeText((n || '').trim().toLowerCase()));
                          const ex = new Set([
                            ...Object.values(leaderboardTeams || {})
                              .flatMap((t: any) => (t.members || []))
                              .map((nm: string) => sanitizeText((nm || '').toLowerCase())),
                            ...Object.keys(leaderboard || {}).map(k => sanitizeText((k || '').toLowerCase()))
                          ]);
                              const errs = Array(numPlayers).fill('');
                              const counts: Record<string, number> = {};
                              t.slice(0, numPlayers).forEach(nm => { if (nm) counts[nm] = (counts[nm] || 0) + 1; });
                              for (let i = 0; i < numPlayers; i++) {
                                const nm = t[i];
                                if (nm && ex.has(nm)) errs[i] = 'Ja existeix el nom';
                                else if (nm && counts[nm] > 1) errs[i] = 'Nom repetit';
                              }
                              setNameErrors(errs);
                            }}
                            className={`w-full px-3 py-2 border-2 rounded-lg focus:outline-none font-semibold text-sm text-center ${nameErrors[idx] ? 'border-red-400 focus:border-red-600' : 'border-gray-300 focus:border-green-500'}`}
                          />
                          {nameErrors[idx] && <p className="text-xs text-red-600 mt-1 text-center">{nameErrors[idx]}</p>}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    {[...Array(numPlayers)].map((_, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className={`w-full h-12 md:h-16 ${playerColors[idx].bg} rounded-2xl flex items-center justify-center text-white text-2xl md:text-3xl font-bold shadow-lg`}>
                          {idx + 1}
                        </div>
                        <input
                          type="text"
                          maxLength={15}
                          placeholder="Introdueix nom"
                          value={playerNames[idx]}
                          onChange={(e) => {
                            const newNames = [...playerNames];
                            newNames[idx] = e.target.value;
                            setPlayerNames(newNames);
                            const t = newNames.map(n => sanitizeText((n || '').trim().toLowerCase()));
                            const ex = new Set([
                              ...Object.values(leaderboardTeams || {})
                                .flatMap((t: any) => (t.members || []))
                                .map((nm: string) => sanitizeText((nm || '').toLowerCase())),
                              ...Object.keys(leaderboard || {}).map(k => sanitizeText((k || '').toLowerCase()))
                            ]);
                            const errs = Array(numPlayers).fill('');
                            const counts: Record<string, number> = {};
                            t.slice(0, numPlayers).forEach(nm => { if (nm) counts[nm] = (counts[nm] || 0) + 1; });
                            for (let i = 0; i < numPlayers; i++) {
                              const nm = t[i];
                              if (nm && ex.has(nm)) errs[i] = 'Ja existeix el nom';
                              else if (nm && counts[nm] > 1) errs[i] = 'Nom repetit';
                            }
                            setNameErrors(errs);
                          }}
                          className={`w-full px-3 py-2 border-2 rounded-lg focus:outline-none font-semibold text-sm text-center ${nameErrors[idx] ? 'border-red-400 focus:border-red-600' : 'border-gray-300 focus:border-blue-500'}`}
                        />
                        {nameErrors[idx] && <p className="text-xs text-red-600 mt-1 text-center">{nameErrors[idx]}</p>}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

                <div className="flex gap-3 md:gap-4">
              <button
                onClick={goToHome}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 md:py-3 px-4 rounded-xl text-sm md:text-base"
              >
                ← Enrere
              </button>
              <button
                onClick={initializePlayers}
                disabled={
                  (gameMode === 'parejas'
                    ? (teamNameErrors.some(e => !!e) ||
                       teamNames.some(n => !sanitizeText((n || '').trim())) ||
                       nameErrors.some(e => !!e) ||
                       playerNames.slice(0, numPlayers).some(n => !sanitizeText((n || '').trim())))
                    : (nameErrors.some(e => !!e) ||
                       playerNames.slice(0, numPlayers).some(n => !sanitizeText((n || '').trim())))
                  )
                }
                className={`flex-1 font-bold py-2 md:py-3 px-4 rounded-xl text-sm md:text-base shadow-xl ${
                  (gameMode === 'parejas'
                    ? (teamNameErrors.some(e => !!e) ||
                       teamNames.some(n => !sanitizeText((n || '').trim())) ||
                       nameErrors.some(e => !!e) ||
                       playerNames.slice(0, numPlayers).some(n => !sanitizeText((n || '').trim())))
                    : (nameErrors.some(e => !!e) ||
                       playerNames.slice(0, numPlayers).some(n => !sanitizeText((n || '').trim())))
                  )
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white'
                }`}
              >
                Començar partida! 🚀
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'leaderboard') {
    const rowsIndividual = Object.entries(leaderboard).map(([name, data]) => ({
      name,
      ...data
    })).sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.points !== a.points) return b.points - a.points;
      return b.knowledge - a.knowledge;
    });
    const rowsTeams = Object.entries(leaderboardTeams).map(([name, data]) => ({
      name,
      ...data
    })).sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.points !== a.points) return b.points - a.points;
      return b.knowledge - a.knowledge;
    });
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-50 to-slate-200 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 pl-8 md:pl-16 border-4 border-slate-300">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setScreen('home')} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-0.5 px-2 rounded-md text-[10px]">← Enrere</button>
              <h2 className="text-2xl md:text-3xl font-bold text-center flex-1 text-slate-700 ml-6 md:ml-10">   Classificació (Lliga)</h2>
              <div className="w-24"></div>
            </div>
            <div className="flex justify-center gap-2 mb-4">
              <button
                onClick={() => setLeaderboardView('individual')}
                className={`px-3 py-1 rounded-lg text-xs font-bold border ${leaderboardView === 'individual' ? 'bg-slate-800 text-white border-slate-800' : 'bg-gray-100 text-gray-700 border-gray-300'}`}
              >
                Individual
              </button>
              <button
                onClick={() => setLeaderboardView('parejas')}
                className={`px-3 py-1 rounded-lg text-xs font-bold border ${leaderboardView === 'parejas' ? 'bg-slate-800 text-white border-slate-800' : 'bg-gray-100 text-gray-700 border-gray-300'}`}
              >
                Parelles
              </button>
            </div>
            {leaderboardView === 'individual' ? (
              rowsIndividual.length === 0 ? (
                <p className="text-center text-gray-600">Encara no hi ha jugadors registrats. Comença una partida!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm md:text-base">
                    <thead>
                      <tr className="text-left bg-slate-50">
                        <th className="p-2 md:p-3">#</th>
                        <th className="p-2 md:p-3">Jugador</th>
                        <th className="p-2 md:p-3">PJ</th>
                        <th className="p-2 md:p-3">PG</th>
                        <th className="p-2 md:p-3">R</th>
                        <th className="p-2 md:p-3">A</th>
                        <th className="p-2 md:p-3">S</th>
                        <th className="p-2 md:p-3">E</th>
                        <th className="p-2 md:p-3">Punts</th>
                        <th className="p-2 md:p-3">Saber</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rowsIndividual.map((r, idx) => (
                        <tr
                          key={r.name}
                          className={
                            idx === 0
                              ? 'bg-yellow-100'
                              : idx === 1
                              ? 'bg-gray-100'
                              : idx === 2
                              ? 'bg-orange-100'
                              : idx % 2 === 0
                              ? 'bg-white'
                              : 'bg-slate-50'
                          }
                        >
                          <td className="p-2 md:p-3 font-bold">{idx + 1}</td>
                          <td className="p-2 md:p-3 font-semibold">{r.name}</td>
                          <td className="p-2 md:p-3">{r.games}</td>
                          <td className="p-2 md:p-3">{r.wins}</td>
                          <td className="p-2 md:p-3">{r.correct.R}</td>
                          <td className="p-2 md:p-3">{r.correct.A}</td>
                          <td className="p-2 md:p-3">{r.correct.S}</td>
                          <td className="p-2 md:p-3">{r.correct.E}</td>
                          <td className="p-2 md:p-3">{r.points}</td>
                          <td className="p-2 md:p-3">{r.knowledge}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              rowsTeams.length === 0 ? (
                <p className="text-center text-gray-600">Encara no hi ha equips registrats. Comença una partida en parelles!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm md:text-base">
                    <thead>
                      <tr className="text-left bg-slate-50">
                        <th className="p-2 md:p-3">#</th>
                        <th className="p-2 md:p-3">Equip</th>
                        <th className="p-2 md:p-3">Jugadors</th>
                        <th className="p-2 md:p-3">PJ</th>
                        <th className="p-2 md:p-3">PG</th>
                        <th className="p-2 md:p-3">R</th>
                        <th className="p-2 md:p-3">A</th>
                        <th className="p-2 md:p-3">S</th>
                        <th className="p-2 md:p-3">E</th>
                        <th className="p-2 md:p-3">Punts</th>
                        <th className="p-2 md:p-3">Saber</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rowsTeams.map((r, idx) => (
                        <tr
                          key={r.name}
                          className={
                            idx === 0
                              ? 'bg-yellow-100'
                              : idx === 1
                              ? 'bg-gray-100'
                              : idx === 2
                              ? 'bg-orange-100'
                              : idx % 2 === 0
                              ? 'bg-white'
                              : 'bg-slate-50'
                          }
                        >
                          <td className="p-2 md:p-3 font-bold">{idx + 1}</td>
                          <td className="p-2 md:p-3 font-semibold">{r.name}</td>
                          <td className="p-2 md:p-3 text-gray-600">{(r as any).members?.join(' + ')}</td>
                          <td className="p-2 md:p-3">{r.games}</td>
                          <td className="p-2 md:p-3">{r.wins}</td>
                          <td className="p-2 md:p-3">{(r as any).correct?.R ?? 0}</td>
                          <td className="p-2 md:p-3">{(r as any).correct?.A ?? 0}</td>
                          <td className="p-2 md:p-3">{(r as any).correct?.S ?? 0}</td>
                          <td className="p-2 md:p-3">{(r as any).correct?.E ?? 0}</td>
                          <td className="p-2 md:p-3">{r.points}</td>
                          <td className="p-2 md:p-3">{r.knowledge}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  // PANTALLA DE JUEGO
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-blue-50 p-3 md:p-4">
      <div className="max-w-6xl mx-auto">
        
        <div className="bg-white rounded-3xl shadow-2xl p-4 md:p-6 border-4 border-blue-300">
          {/* CABECERA */}
              <div className="mb-4 pb-4 border-b-4 border-gray-200">
                <div className="grid grid-cols-3 items-center">
                  <div className="justify-self-start">
                    <button
                      onClick={goToHome}
                      className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-2.5 rounded-lg text-[10px] md:text-xs"
                    >
                      ← Abandonar
                    </button>
                  </div>
                  <div className="justify-self-center text-center">
                    <h1 className="text-xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                      🎾 PICKLEBALL QUEST
                    </h1>
                  </div>
                  <div className="justify-self-end"></div>
                </div>
                <div className="mt-2 flex justify-center">
                  <div className="inline-block bg-yellow-100 border-2 border-yellow-400 rounded-full px-2.5 md:px-3 py-0.5 md:py-1 text-[10px] md:text-xs whitespace-nowrap">
                    <span className="text-yellow-700 font-bold">⚠️ Només puntua qui serveix</span>
                  </div>
                </div>
              </div>

          {needsKnowledge && (
            <div className="mb-4 bg-gradient-to-r from-purple-100 to-indigo-100 border-4 border-purple-400 rounded-2xl p-4">
              <p className="text-center text-lg font-bold text-purple-800">
                {needsKnowledge.name} té {needsKnowledge.score} punts però encara falta coneixement mínim: 5
              </p>
              <p className="text-center text-sm text-purple-600 mt-1">
                Actual: {needsKnowledge.knowledge} • Necessites {needsKnowledge.required} més
              </p>
            </div>
          )}

          {/* MENSAJE: Necesita diferencia de 2 puntos */}
          {needsDifference && (
            <div className="mb-4 bg-gradient-to-r from-orange-100 to-amber-100 border-4 border-orange-400 rounded-2xl p-4 animate-pulse">
              <p className="text-center text-lg font-bold text-orange-800">
                {needsDifference.name} te {needsDifference.score} punts, pero necessita 2 de diferencia per guanyar!
              </p>
              <p className="text-center text-sm text-orange-600 mt-1">
                Marcador rival: {needsDifference.opponentScore} | Necessita {needsDifference.needsPoints} punt{needsDifference.needsPoints > 1 ? 's' : ''} mes
              </p>
            </div>
          )}

          {/* PLACAR UNIFICADO */}
          <div className={`${gameMode === 'parejas' ? 'grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6' : 'space-y-3 md:space-y-4'} mb-6`}>
            {gameMode === 'parejas' ? (
              <>
                {/* EQUIPO 1 */}
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl p-6 border-4 border-yellow-400">
                  <h3 className="text-xl font-bold text-yellow-700 mb-4 text-center">🟡 {teamNames[0] || 'EQUIPO 1'}</h3>
                  <div className="space-y-3">
                    {[0, 1].map(idx => {
                      const player = players[idx];
                      return (
                        <div key={player.id} className={`p-4 rounded-xl transition-all ${idx === currentPlayer ? 'bg-white shadow-lg scale-105' : 'bg-white bg-opacity-70'}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 flex-1">
                              <div className={`w-10 h-10 ${player.color.bg} rounded-lg flex items-center justify-center text-white font-bold shadow-lg`}>
                                {idx + 1}
                              </div>
                              <div>
                                <p className="font-bold text-gray-800">{player.name}</p>
                                {player.serving && <p className="text-xs text-green-600 font-bold">🎾 Serveix</p>}
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <div className="text-center">
                                <p className="text-2xl font-black text-blue-600">{player.score}</p>
                                <p className="text-xs font-bold text-gray-600">pts</p>
                              </div>
                              <div className="text-center">
                                <p className="text-2xl font-black text-purple-600">{player.knowledge}</p>
                                <p className="text-xs font-bold text-gray-600">saber</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* EQUIPO 2 */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border-4 border-green-500">
                  <h3 className="text-xl font-bold text-green-700 mb-4 text-center">🟢 {teamNames[1] || 'EQUIPO 2'}</h3>
                  <div className="space-y-3">
                    {[2, 3].map(idx => {
                      const player = players[idx];
                      return (
                        <div key={player.id} className={`p-4 rounded-xl transition-all ${idx === currentPlayer ? 'bg-white shadow-lg scale-105' : 'bg-white bg-opacity-70'}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 flex-1">
                              <div className={`w-10 h-10 ${player.color.bg} rounded-lg flex items-center justify-center text-white font-bold shadow-lg`}>
                                {idx + 1}
                              </div>
                              <div>
                                <p className="font-bold text-gray-800">{player.name}</p>
                                {player.serving && <p className="text-xs text-green-600 font-bold">🎾 Serveix</p>}
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <div className="text-center">
                                <p className="text-2xl font-black text-blue-600">{player.score}</p>
                                <p className="text-xs font-bold text-gray-600">pts</p>
                              </div>
                              <div className="text-center">
                                <p className="text-2xl font-black text-purple-600">{player.knowledge}</p>
                                <p className="text-xs font-bold text-gray-600">saber</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              players.map((player, idx) => (
                <div 
                  key={player.id}
                  className={`relative overflow-hidden rounded-2xl p-4 md:p-5 transition-all duration-300 transform ${
                    idx === currentPlayer 
                      ? 'scale-105 shadow-2xl' 
                      : 'shadow-lg hover:shadow-xl'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${player.color.bg === 'bg-orange-500' ? '#ff9500' : player.color.bg === 'bg-purple-500' ? '#9333ea' : player.color.bg === 'bg-cyan-500' ? '#06b6d4' : '#374151'}22 0%, ${player.color.bg === 'bg-orange-500' ? '#ff9500' : player.color.bg === 'bg-purple-500' ? '#9333ea' : player.color.bg === 'bg-cyan-500' ? '#06b6d4' : '#374151'}08 100%)`,
                    border: `2px solid ${player.color.bg === 'bg-orange-500' ? '#ff9500' : player.color.bg === 'bg-purple-500' ? '#9333ea' : player.color.bg === 'bg-cyan-500' ? '#06b6d4' : '#374151'}`
                  }}
                >
                  <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 md:gap-4 flex-1">
                      <div className={`w-12 h-12 md:w-14 md:h-14 ${player.color.bg} rounded-lg flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-lg transform ${idx === currentPlayer ? 'scale-110' : ''} transition-all`}>
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg md:text-xl text-gray-800">{player.name}</h4>
                        {player.serving && (
                          <span className="inline-block bg-green-500 text-white text-xs md:text-sm font-bold px-3 py-1 rounded-full mt-1">
                            Serveix
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-4 md:gap-6">
                      <div className="text-center">
                        <div className="text-3xl md:text-4xl font-black text-blue-600">{player.score}</div>
                        <div className="text-xs md:text-sm font-bold text-gray-600">Punts</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl md:text-4xl font-black text-purple-600">{player.knowledge}</div>
                        <div className="text-xs md:text-sm font-bold text-gray-600">Saber</div>
                      </div>
                    </div>
                  </div>
                  
                  {idx === currentPlayer && (
                    <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-yellow-400 to-transparent animate-pulse"></div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* PANEL DE RANKING */}
          <div className="bg-white rounded-3xl shadow-xl p-4 md:p-6 border-4 border-yellow-300">
            <h3 className="text-lg md:text-2xl font-bold mb-4 text-center text-yellow-600">
              Classificació
            </h3>
            <div className="space-y-3">
              {gameMode === 'parejas' ? (
                // RANKING DE EQUIPOS
                (() => {
                  const team1Score = players[0].score + players[1].score;
                  const team1Knowledge = players[0].knowledge + players[1].knowledge;
                  const team2Score = players[2].score + players[3].score;
                  const team2Knowledge = players[2].knowledge + players[3].knowledge;

                  const teams = [
                    { name: teamNames[0] || 'Equipo 1', score: team1Score, knowledge: team1Knowledge, players: [players[0].name, players[1].name], color: 'yellow' },
                    { name: teamNames[1] || 'Equipo 2', score: team2Score, knowledge: team2Knowledge, players: [players[2].name, players[3].name], color: 'green' }
                  ];

                  return teams
                    .sort((a, b) => {
                      if (a.score !== b.score) return b.score - a.score;
                      return b.knowledge - a.knowledge;
                    })
                    .map((team, idx) => (
                      <div
                        key={team.name}
                        className={`p-4 rounded-xl border-3 transition-all ${
                          team.color === 'yellow'
                            ? 'bg-yellow-50 border-yellow-400'
                            : 'bg-green-50 border-green-400'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full font-bold text-white text-lg"
                            style={{
                              background: idx === 0 ? '#FFD700' : '#C0C0C0'
                            }}
                          >
                            {idx + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-800 text-base md:text-lg">{team.name}</p>
                            <p className="text-xs text-gray-600">Punts: {team.score} • Saber: {team.knowledge}</p>
                          </div>
                        </div>
                        <div className="ml-12 space-y-1">
                          {team.players.map((playerName, pIdx) => (
                            <p key={pIdx} className="text-xs text-gray-700">
                              {playerName}
                            </p>
                          ))}
                        </div>
                      </div>
                    ));
                })()
              ) : (
                // RANKING INDIVIDUAL
                [...players]
                  .sort((a: any, b: any) => {
                    const scoreA = a.score;
                    const scoreB = b.score;
                    const knowA = a.knowledge;
                    const knowB = b.knowledge;
                    if (scoreA !== scoreB) return scoreB - scoreA;
                    return knowB - knowA;
                  })
                  .map((player: any, idx: number) => (
                    <div
                      key={player.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center justify-center w-8 h-8 rounded-full font-bold text-white text-sm"
                        style={{
                          background: idx === 0 ? '#FFD700' : idx === 1 ? '#C0C0C0' : idx === 2 ? '#CD7F32' : '#999999'
                        }}
                      >
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-800 text-sm md:text-base">{player.name}</p>
                        <p className="text-xs text-gray-600">Punts: {player.score} • Saber: {player.knowledge}</p>
                      </div>
                    </div>
                  ))
              )}
</div>
          </div>

{/* PISTA DE PICKLEBALL - Colors oficials segons instruccions */}
          <div className="rounded-3xl shadow-2xl p-4 md:p-6 border-4 border-gray-300 mb-6 lg:col-span-2" style={{ backgroundColor: '#F7F7F7' }}>
            <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-4 text-center">PISTA DE PICKLEBALL</h3>
            <div className="rounded-2xl p-3 md:p-4 relative border-4 border-white" style={{ minHeight: '300px', backgroundColor: '#2E86AB' }}>
              {/* Marc exterior blanc */}
              <div className="absolute inset-3 md:inset-4 border-4 border-white rounded-lg"></div>
              
              {/* Xarxa central */}
              <div className="absolute left-3 md:left-4 right-3 md:right-4 h-2 bg-gray-800" style={{ top: '50%', transform: 'translateY(-50%)' }}></div>
              
              {/* === CAMP SUPERIOR (Jugador/Equip 1) === */}
              <div className="absolute left-3 md:left-4 right-3 md:right-4 top-3 md:top-4" style={{ height: 'calc(50% - 16px)' }}>
{/* Zona de fons (blau) */}
                <div className="absolute inset-0 rounded-t-lg" style={{ backgroundColor: '#2E86AB', height: '60%' }}>
                  {/* Línia central vertical */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 top-0 bottom-0 w-1 bg-white"></div>
{/* Etiquetes zones servei */}
                  <div className="absolute left-2 top-2">
                    <span className="text-white text-xs font-bold">Servei A</span>
                  </div>
                  <div className="absolute right-2 top-2">
                    <span className="text-white text-xs font-bold">Servei B</span>
                  </div>
                </div>
                
{/* CUINA superior (gris fosc) */}
                <div className="absolute left-0 right-0 bottom-0 border-2 border-white flex items-center justify-center" style={{ height: '40%', backgroundColor: '#4A5568' }}>
                  <span className="text-white font-bold text-xs md:text-sm">CUINA (No-volea)</span>
                </div>
                
                {/* Línia de servei */}
                <div className="absolute left-0 right-0 h-1 bg-white" style={{ top: '60%' }}></div>
                
                {/* Jugadors camp superior */}
                <div className="absolute left-1/2 transform -translate-x-1/2 top-4 md:top-6">
                  {gameMode !== 'parejas' ? (
                    <div className="flex flex-col items-center gap-1 md:gap-2">
                      <div className={`w-10 h-10 md:w-12 md:h-12 ${players[currentPlayer]?.color.bg || 'bg-yellow-400'} rounded-full flex items-center justify-center text-white font-bold text-base md:text-lg shadow-lg border-2 border-white ${players[currentPlayer]?.serving ? 'ring-4 ring-yellow-300 animate-pulse' : ''}`}>
                        {players[currentPlayer]?.name.charAt(0)}
                      </div>
                      <div className="bg-white rounded-lg px-2 py-0.5 shadow-lg">
                        <p className="font-bold text-xs md:text-sm text-gray-800">{players[currentPlayer]?.score || 0} pts</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex gap-2">
                        {[0, 1].map(i => (
                          <div key={i} className={`w-8 h-8 md:w-10 md:h-10 ${players[i]?.color.bg || 'bg-yellow-400'} rounded-full flex items-center justify-center text-white font-bold text-xs md:text-sm shadow-lg border-2 border-white ${players[i]?.serving ? 'ring-2 ring-yellow-300 animate-pulse' : ''}`}>
                            {players[i]?.name.charAt(0)}
                          </div>
                        ))}
                      </div>
                      <div className="bg-white rounded-lg px-2 py-0.5 shadow-lg">
                        <p className="font-bold text-xs text-gray-800">{(players[0]?.score || 0) + (players[1]?.score || 0)} pts</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* === CAMP INFERIOR (Jugador/Equip 2) === */}
              <div className="absolute left-3 md:left-4 right-3 md:right-4 bottom-3 md:bottom-4" style={{ height: 'calc(50% - 16px)' }}>
{/* CUINA inferior (gris fosc) */}
                <div className="absolute left-0 right-0 top-0 border-2 border-white flex items-center justify-center" style={{ height: '40%', backgroundColor: '#4A5568' }}>
                  <span className="text-white font-bold text-xs md:text-sm">CUINA (No-volea)</span>
                </div>
                
{/* Zona de fons (blau) */}
                <div className="absolute inset-0 rounded-b-lg" style={{ backgroundColor: '#2E86AB', top: '40%' }}>
                  {/* Línia central vertical */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 top-0 bottom-0 w-1 bg-white"></div>
{/* Etiquetes zones servei */}
                  <div className="absolute left-2 bottom-2">
                    <span className="text-white text-xs font-bold">Servei C</span>
                  </div>
                  <div className="absolute right-2 bottom-2">
                    <span className="text-white text-xs font-bold">Servei D</span>
                  </div>
                </div>
                
                {/* Línia de servei */}
                <div className="absolute left-0 right-0 h-1 bg-white" style={{ top: '40%' }}></div>
                
                {/* Jugadors camp inferior */}
                <div className="absolute left-1/2 transform -translate-x-1/2 bottom-4 md:bottom-6">
                  {gameMode !== 'parejas' ? (
                    <div className="flex flex-col items-center gap-1 md:gap-2">
                      <div className="bg-white rounded-lg px-2 py-0.5 shadow-lg">
                        <p className="font-bold text-xs md:text-sm text-gray-800">{players[(currentPlayer + 1) % players.length]?.score || 0} pts</p>
                      </div>
                      <div className={`w-10 h-10 md:w-12 md:h-12 ${players[(currentPlayer + 1) % players.length]?.color.bg || 'bg-blue-500'} rounded-full flex items-center justify-center text-white font-bold text-base md:text-lg shadow-lg border-2 border-white ${players[(currentPlayer + 1) % players.length]?.serving ? 'ring-4 ring-yellow-300 animate-pulse' : ''}`}>
                        {players[(currentPlayer + 1) % players.length]?.name.charAt(0)}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <div className="bg-white rounded-lg px-2 py-0.5 shadow-lg">
                        <p className="font-bold text-xs text-gray-800">{(players[2]?.score || 0) + (players[3]?.score || 0)} pts</p>
                      </div>
                      <div className="flex gap-2">
                        {[2, 3].map(i => (
                          <div key={i} className={`w-8 h-8 md:w-10 md:h-10 ${players[i]?.color.bg || 'bg-green-500'} rounded-full flex items-center justify-center text-white font-bold text-xs md:text-sm shadow-lg border-2 border-white ${players[i]?.serving ? 'ring-2 ring-yellow-300 animate-pulse' : ''}`}>
                            {players[i]?.name.charAt(0)}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Pilota animada al centre */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-yellow-400 rounded-full shadow-xl animate-bounce border-2 border-yellow-600" style={{ top: 'calc(50% - 8px)' }}></div>
              
              {gameMode !== 'parejas' && players.length > 2 && (
                <div className="absolute right-3 md:right-4 top-1/2 transform -translate-y-1/2 flex flex-col gap-2">
                  {players
                    .filter((_, idx) => idx !== currentPlayer && idx !== ((currentPlayer + 1) % players.length))
                    .map((p: any) => (
                      <div key={p.id} className={`w-8 h-8 ${p.color.bg} rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white`}>
                        {p.name.charAt(0)}
                      </div>
                    ))}
                </div>
              )}
              
{/* Indicador de qui serveix - En parejas lo tiene quien le toca tirar */}
  <div className="absolute top-1 left-1/2 transform -translate-x-1/2 bg-white/95 rounded-full px-3 py-0.5 shadow-lg">
  <p className="text-xs font-bold text-gray-700">
  {gameMode === 'parejas' 
    ? `🎾 Serveix: ${players[currentPlayer]?.name} (${currentPlayer < 2 ? (teamNames[0] || 'Equip 1') : (teamNames[1] || 'Equip 2')})`
    : `🎾 Serveix: ${players[currentPlayer]?.name || '-'}`
  }
  </p>
  </div>
            </div>
          </div>

          {/* JUEGO PRINCIPAL */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4 lg:col-span-2">
          
<div className="bg-white rounded-3xl shadow-xl p-4 md:p-6 border-4 border-purple-200">
            <h3 className="text-lg md:text-2xl font-bold mb-2 md:mb-3 text-center text-purple-600">
              🎲 Torn de {players[currentPlayer]?.name}
              {players[currentPlayer]?.isAI && <span className="ml-2 text-lg">🤖 (Jugant automàticament...)</span>}
            </h3>
            {lastPlayerScored === currentPlayer && (
              <div className="text-center mb-2">
                <span className="inline-block mt-1 text-sm bg-green-100 text-green-700 px-2 py-1 rounded-full">🔄 Torna a tirar!</span>
              </div>
            )}
            {gameMode === 'parejas' && (
              <div className="mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-xl text-center">
                <p className="text-sm font-bold text-yellow-800">
                  {players[currentPlayer]?.name} té el servei
                  {teamTurnHistory.isFirstServeOfGame && (
                    <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                      Primer saque - si falla passa al altre equip
                    </span>
                  )}
                </p>
                {!teamTurnHistory.isFirstServeOfGame && (
                  <p className="text-xs text-yellow-700 mt-1">
                    {(() => {
                      const currentTeam = currentPlayer < 2 ? 'team1' : 'team2';
                      const teamThrown = currentTeam === 'team1' 
                        ? teamTurnHistory.team1PlayersThrown 
                        : teamTurnHistory.team2PlayersThrown;
                      const teammate = currentPlayer < 2 ? (currentPlayer === 0 ? 1 : 0) : (currentPlayer === 2 ? 3 : 2);
                      const teammateHasThrown = teamThrown.includes(teammate);
                      
                      if (teammateHasThrown) {
                        return `Ambdós jugadors de l'equip ja han tirat`;
                      } else {
                        return `Si no fa punt, passa a ${players[teammate]?.name} (minim 2 tirades per equip)`;
                      }
                    })()}
                  </p>
                )}
              </div>
            )}
            
            {players[currentPlayer]?.isAI && !currentCard && (
              <div className="bg-blue-100 border-4 border-blue-400 rounded-2xl p-6 text-center">
                <p className="text-lg font-bold text-blue-800">Esperant que la IA acabi el seu torn...</p>
                <div className="mt-4 flex justify-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            
            {!numberDice && !isRolling && !players[currentPlayer]?.isAI && (
              <button
                onClick={rollDice}
                disabled={currentCard !== null}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-5 md:py-8 px-6 md:px-8 rounded-2xl text-xl md:text-3xl shadow-xl transform hover:scale-105 transition-all duration-300 disabled:cursor-not-allowed disabled:transform-none"
              >
                🎲 Llança els daus!
              </button>
            )}

{(numberDice || isRolling) && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl p-6 border-4 border-indigo-300 shadow-lg">
                  <p className="text-center text-xs font-bold text-indigo-700 mb-3 uppercase tracking-wide">Dau de Tipus</p>
                  <style>{`
                    @keyframes letterRoll {
                      0% { transform: rotateX(0deg) rotateY(0deg); }
                      100% { transform: rotateX(720deg) rotateY(720deg); }
                    }
                    .letter-rolling {
                      animation: letterRoll 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
                      perspective: 1000px;
                    }
                  `}</style>
                  <div 
                    className={`bg-white w-20 h-20 md:w-28 md:h-28 mx-auto rounded-2xl shadow-xl flex flex-col items-center justify-center border-4 ${isRolling ? 'letter-rolling' : ''}`}
                    style={{ borderColor: letterDice?.color || '#9ca3af', perspective: '1000px' }}
                  >
                    <span className="text-4xl md:text-5xl mb-1">{letterDice?.icon || '?'}</span>
                    <span className="text-2xl md:text-3xl font-bold" style={{ color: letterDice?.color || '#000' }}>
                      {letterDice?.letter || '?'}
                    </span>
                  </div>
                  {letterDice && !isRolling && (
                    <p className="text-center mt-3 font-bold text-sm md:text-base" style={{ color: letterDice.color }}>
                      {letterDice.label}
                    </p>
                  )}
                </div>
              </div>
            )}

          </div>

          <div className="bg-white rounded-3xl shadow-xl p-4 md:p-6 border-4 border-yellow-200 flex flex-col min-h-0">
            {message && (
              <div className={`mb-4 rounded-2xl p-4 text-center font-bold border-4 text-sm md:text-base flex-shrink-0 ${
                message.includes('✅') ? 'bg-green-100 border-green-400 text-green-700' :
                message.includes('❌') && !message.includes('aprèn') ? 'bg-red-100 border-red-400 text-red-700' :
                message.includes('❌') && message.includes('aprèn') ? 'bg-blue-100 border-blue-400 text-blue-700' :
                message.includes('💀') ? 'bg-gray-100 border-gray-400 text-gray-700' :
                message.includes('❓') ? 'bg-purple-100 border-purple-400 text-purple-700' :
                message.includes('⚠️') ? 'bg-yellow-100 border-yellow-400 text-yellow-700' :
                'bg-blue-100 border-blue-400 text-blue-700'
              }`}>
                {message}
              </div>
            )}
            {currentCard ? (
              <div className={`flex-1 flex flex-col rounded-2xl p-6 border-4 shadow-inner overflow-y-auto ${
                currentCard.type === 'rules' ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-400' :
                currentCard.type === 'action' ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-400' :
                currentCard.type === 'strategy' ? 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-400' :
                'bg-gradient-to-br from-red-50 to-red-100 border-red-400'
              }`}>
                <div className="flex items-center gap-3 mb-4">
                  {currentCard.type === 'rules' && <Brain className="w-8 h-8 text-green-600" />}
                  {currentCard.type === 'action' && <Zap className="w-8 h-8 text-blue-600" />}
                  {currentCard.type === 'strategy' && <Target className="w-8 h-8 text-yellow-600" />}
                  {currentCard.type === 'error' && <AlertCircle className="w-8 h-8 text-red-600" />}
                  <h3 className="font-bold text-xl uppercase">
                    {currentCard.type === 'rules' ? '🟢 REGLA' :
                     currentCard.type === 'action' ? '🔵 ACCIÓ' :
                     currentCard.type === 'strategy' ? '🟡 ESTRATÈGIA' :
                     '🔴 ERROR COMÚ'}
                  </h3>
                </div>
                
                <div className="flex-1 flex flex-col justify-center">
                  {currentCard.q ? (
                    <>
                    <p className="text-lg md:text-xl mb-6 font-bold text-gray-800">{currentCard.q}</p>
                      <div className="space-y-3">
                        {currentCard.options.map((option: string, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setSelectedAnswer(idx);
                              handleCardAction(idx);
                            }}
                            disabled={selectedAnswer !== null || players[currentPlayer]?.isAI}
                            className={`w-full p-3 md:p-4 rounded-xl font-semibold text-left transition-all text-sm md:text-base ${
                              selectedAnswer === null && !players[currentPlayer]?.isAI
                                ? 'bg-white hover:bg-gray-100 border-2 border-gray-300 hover:border-gray-400 hover:scale-102' 
                                : selectedAnswer === idx
                                  ? idx === currentCard.correct
                                    ? 'bg-green-200 border-4 border-green-500 scale-105'
                                    : 'bg-red-200 border-4 border-red-500'
                                  : idx === currentCard.correct
                                    ? 'bg-green-100 border-2 border-green-400'
                                    : 'bg-gray-100 border-2 border-gray-300 opacity-50'
                            }`}
                          >
                            <span className="font-bold">{String.fromCharCode(65 + idx)})</span> {option}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-lg md:text-xl mb-6 font-semibold text-gray-800">{currentCard.text}</p>
                      <button
                        onClick={() => handleCardAction()}
                        disabled={cardProcessed}
                        className={`w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 md:py-5 px-6 rounded-2xl shadow-lg transform hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all text-lg`}
                      >
                        {cardProcessed ? '✓ Processant...' : '✓ Continua'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : letterDice?.letter === '?' && !isRolling ? (
              <div className="h-full flex flex-col justify-center gap-3">
                <p className="text-xl font-bold text-center mb-4">Tria el tipus de carta:</p>
                <button onClick={() => handleDiceResult(numberDice || 0, letterDiceOptions[0])} className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-6 rounded-xl transition-all hover:scale-105 flex items-center justify-center gap-2">
                  <Brain className="w-5 h-5" /> 🟢 REGLA
                </button>
                <button onClick={() => handleDiceResult(numberDice || 0, letterDiceOptions[1])} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-6 rounded-xl transition-all hover:scale-105 flex items-center justify-center gap-2">
                  <Zap className="w-5 h-5" /> 🔵 ACCIÓ
                </button>
                <button onClick={() => handleDiceResult(numberDice || 0, letterDiceOptions[2])} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 px-6 rounded-xl transition-all hover:scale-105 flex items-center justify-center gap-2">
                  <Target className="w-5 h-5" /> 🟡 ESTRATÈGIA
                </button>
                <button onClick={() => handleDiceResult(numberDice || 0, letterDiceOptions[3])} className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 px-6 rounded-xl transition-all hover:scale-105 flex items-center justify-center gap-2">
                  <AlertCircle className="w-5 h-5" /> 🔴 ERROR
                </button>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <div className="text-6xl mb-4">🎴</div>
                <p className="text-lg text-center">Llança els daus per obtenir una carta</p>
              </div>
            )}
          </div>
        </div>
          </div>

        {masterMessage && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-gradient-to-br from-yellow-100 via-orange-100 to-red-100 rounded-3xl shadow-2xl p-8 md:p-12 text-center max-w-md border-4 border-yellow-400">
              
<h2 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
                ETS INCREIBLE!
              </h2>
              <p className="text-lg md:text-2xl font-bold text-gray-800 mb-6">
                {masterMessage}
              </p>
              
              <button
                onClick={() => setMasterMessage('')}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold py-3 px-6 rounded-xl text-lg shadow-lg"
              >
                Continua jugant! 💪
              </button>
            </div>
          </div>
        )}

{winner && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-start md:items-center justify-center p-4 pt-6 z-50 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 text-center max-w-4xl w-full my-4 md:my-8 border-4 border-yellow-400 max-h-[90vh] overflow-y-auto">
              {/* Header con trofeo y mensaje */}
              <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-6">
                <Trophy className="w-16 h-16 md:w-20 md:h-20 text-yellow-500 animate-bounce" />
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 bg-clip-text text-transparent mb-2">
                    ENHORABONA CAMPIONS!
                  </h2>
                  <p className="text-2xl font-bold text-gray-800">{winner.name}</p>
                  <p className="text-lg text-gray-600">
                    {(winner as any).isTeam ? 'ha guanyat el partit!' : 'ha guanyat el partit!'}
                  </p>
                </div>
                <Trophy className="w-16 h-16 md:w-20 md:h-20 text-yellow-500 animate-bounce" />
              </div>
              
              {/* Contenido en grid horizontal */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* Columna izquierda: Jugadores y puntos */}
                <div className="space-y-4">
                  {/* Si es equipo, mostrar los jugadores */}
                  {(winner as any).isTeam && (
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-4 border-2 border-yellow-300">
                      <p className="text-sm font-bold text-yellow-700 mb-3 uppercase">Jugadors de l equip campió</p>
                      <div className="flex flex-col gap-2">
                        {(() => {
                          const isTeam1Winner = winner.name === (teamNames[0] || 'Equip 1');
                          const teamPlayers = isTeam1Winner ? [players[0], players[1]] : [players[2], players[3]];
                          return teamPlayers.map((player, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white rounded-xl p-3 border-2 border-yellow-200">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 ${player?.color.bg || 'bg-yellow-400'} rounded-full flex items-center justify-center text-white font-bold shadow-lg`}>
                                  {player?.name.charAt(0)}
                                </div>
                                <span className="font-bold text-gray-800">{player?.name}</span>
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="text-center">
                                  <p className="text-xs text-gray-500">Punts</p>
                                  <p className="font-bold text-blue-600">{player?.score || 0}</p>
                                </div>
                                <div className="text-center">
                                  <p className="text-xs text-gray-500">Saber</p>
                                  <p className="font-bold text-green-600">{player?.knowledge || 0}</p>
                                </div>
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Puntos totales */}
                  <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-4 border-2 border-blue-200">
                    <div className="grid grid-cols-2 gap-4 text-left">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          {(winner as any).isTeam ? 'Punts totals equip' : 'Punts finals'}
                        </p>
                        <p className="font-bold text-3xl text-blue-600">{winner.score}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          {(winner as any).isTeam ? 'Saber total equip' : 'Coneixements'}
                        </p>
                        <p className="font-bold text-3xl text-green-600">{winner.knowledge}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Columna derecha: Estadisticas por categoria */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-4 border-2 border-indigo-200">
                  <p className="text-sm font-bold text-indigo-700 mb-3 uppercase">Estadistiques per Categoria</p>
                  {(() => {
                    let stats = { R: { c: 0, t: 0 }, A: { c: 0, t: 0 }, S: { c: 0, t: 0 }, E: { c: 0, t: 0 } };
                    if ((winner as any).isTeam) {
                      const isTeam1 = winner.name === (teamNames[0] || 'Equip 1');
                      const idxs = isTeam1 ? [0, 1] : [2, 3];
                      const sum = (k: 'R'|'A'|'S'|'E') => (perPlayerCorrect[idxs[0]]?.[k] || 0) + (perPlayerCorrect[idxs[1]]?.[k] || 0);
                      const sumT = (k: 'R'|'A'|'S'|'E') => (perPlayerTotals[idxs[0]]?.[k] || 0) + (perPlayerTotals[idxs[1]]?.[k] || 0);
                      stats = { R: { c: sum('R'), t: sumT('R') }, A: { c: sum('A'), t: sumT('A') }, S: { c: sum('S'), t: sumT('S') }, E: { c: sum('E'), t: sumT('E') } };
                    } else {
                      const idx = players.findIndex(p => p.name === winner.name);
                      stats = {
                        R: { c: perPlayerCorrect[idx]?.R || 0, t: perPlayerTotals[idx]?.R || 0 },
                        A: { c: perPlayerCorrect[idx]?.A || 0, t: perPlayerTotals[idx]?.A || 0 },
                        S: { c: perPlayerCorrect[idx]?.S || 0, t: perPlayerTotals[idx]?.S || 0 },
                        E: { c: perPlayerCorrect[idx]?.E || 0, t: perPlayerTotals[idx]?.E || 0 },
                      };
                    }
                    const totalC = stats.R.c + stats.A.c + stats.S.c + stats.E.c;
                    const totalT = stats.R.t + stats.A.t + stats.S.t + stats.E.t;
                    return (
                      <>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-green-100 rounded-xl p-3 border-2 border-green-300">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-green-700">Regla (R)</span>
                            </div>
                            <p className="text-2xl font-black text-green-600">
                              {stats.R.c}/{stats.R.t}
                            </p>
                          </div>
                          <div className="bg-blue-100 rounded-xl p-3 border-2 border-blue-300">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-blue-700">Accio (A)</span>
                            </div>
                            <p className="text-2xl font-black text-blue-600">
                              {stats.A.c}/{stats.A.t}
                            </p>
                          </div>
                          <div className="bg-yellow-100 rounded-xl p-3 border-2 border-yellow-300">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-yellow-700">Estrategia (S)</span>
                            </div>
                            <p className="text-2xl font-black text-yellow-600">
                              {stats.S.c}/{stats.S.t}
                            </p>
                          </div>
                          <div className="bg-red-100 rounded-xl p-3 border-2 border-red-300">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-red-700">Error (E)</span>
                            </div>
                            <p className="text-2xl font-black text-red-600">
                              {stats.E.c}/{stats.E.t}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-indigo-600 mt-2 italic">
                          Total: {totalC}/{totalT} encerts
                        </p>
                      </>
                    );
                  })()}
                </div>
              </div>
              
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setScreen('leaderboard')}
                  className="w-full bg-slate-700 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-xl"
                >
                  Veure Classificació (Lliga)
                </button>
              </div>

              {/* Mensaje de celebracion */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-300 rounded-xl p-4 mb-6">
                <p className="font-bold text-purple-700 text-lg">
                  {(winner as any).isTeam 
                    ? `Felicitats ${winner.name}! Sou uns campions!` 
                    : `Felicitats ${winner.name}! Ets un campio!`}
                </p>
                <p className="text-purple-600 text-sm mt-1">
                  I el millor: ja sabeu jugar a pickleball!
                </p>
              </div>
              
              {/* Botones */}
              <div className="flex gap-3 justify-center">
                <button
                  onClick={goToHome}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-8 rounded-xl transition-all"
                >
                  Inici
                </button>
                <button
                  onClick={() => {
                    setScreen('setup');
                  }}
                  className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-bold py-3 px-8 rounded-xl shadow-xl transform hover:scale-105 transition-all"
                >
                  Nova partida
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PickleballQuest;

