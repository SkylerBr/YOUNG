/* Dados iniciais da guilda Young.
   Inventário: documento "Inventário de Pokémon - Guilda".
   Bosses: https://wiki.pokexgames.com/Boss_Fight (páginas individuais). */

window.SEED = {
  members: ["Jorge", "Strauch", "Kirito", "Fuleco", "Saulo", "Ricardo", "Léo", "Hakari", "RX"],
  // value em kk; null = valor ainda não definido ("???" no documento)
  // parts: lista de participantes. fixed (kk) = valor fixo pago por aquela pessoa; sem fixed = divide o restante igualmente.
  pokes: [
    { name: "Noivern", role: "DPS", boost: 70, attdef: 8, value: null, parts: ["Jorge"] },
    { name: "Shiny Skarmory", role: "DPS", boost: 70, attdef: 8, value: null, parts: ["Jorge"] },
    { name: "Shiny Tangela", role: "DPS", boost: 70, attdef: 7, value: null, parts: ["Jorge"] },
    { name: "Shiny Jolteon", role: "DPS", boost: 70, attdef: 7, value: 30, parts: ["Strauch"] },
    { name: "Alolan Golem 1", role: "DPS", boost: 70, attdef: 7, value: 70, parts: ["Strauch", "Kirito", "Fuleco", "Saulo", "Jorge", "Ricardo"] },
    { name: "Alolan Golem 2", role: "DPS", boost: 70, attdef: 8, value: 110, parts: ["Strauch", "Kirito", "Fuleco", "Saulo", "Jorge", "Ricardo"] },
    { name: "Shiny Sandslash", role: "DPS", boost: 70, attdef: 7, value: 25, parts: ["Jorge"] },
    { name: "Mienshao", role: "DPS", boost: 70, attdef: 7, value: 30, parts: ["Jorge"] },
    { name: "Shiny Muk", role: "DPS", boost: 70, attdef: 8, value: null, parts: ["Hakari"] },
    { name: "Hydreigon", role: "DPS", boost: 70, attdef: 8, value: 33, parts: ["Strauch", "Kirito", "Fuleco", "Saulo", "Jorge", "Ricardo", "Léo"] },
    { name: "Shiny Togekiss", role: "DPS", boost: 50, attdef: 8, value: 120, parts: ["Kirito", "Fuleco", "Hakari", "RX", "Strauch", "Ricardo", "Jorge"] },

    { name: "Clefable", role: "TANK", boost: 70, attdef: 8, value: 40, parts: ["Hakari"] },
    { name: "Ampharos", role: "TANK", boost: 70, attdef: 7, value: 17, parts: ["Saulo"] },
    { name: "Pyroar Female", role: "TANK", boost: 70, attdef: 8, value: 40, parts: ["RX"] },
    { name: "Goodra", role: "TANK", boost: 70, attdef: 8, value: 45, parts: ["Strauch", "Kirito", "Fuleco", "Saulo", "Jorge", "Ricardo", "Léo"] },
    { name: "Mudsdale", role: "TANK", boost: 70, attdef: 8, value: 36, parts: ["RX"] },
    // 20kk dividido entre Kirito, Fuleco, RX, Strauch, Ricardo e Jorge + 20kk só do Hakari
    { name: "Shiny Klinklang", role: "TANK", boost: 70, attdef: 8, value: 40,
      parts: ["Hakari:20", "Kirito", "Fuleco", "RX", "Strauch", "Ricardo", "Jorge"] },

    // Suportes do inventário (participantes: Fuleco e Kirito; valor dividido entre os dois)
    { name: "Alomomola", role: "SUP", boost: 70, attdef: 8, value: 60, parts: ["Fuleco", "Kirito"] },
    { name: "Palossand", role: "SUP", boost: 70, attdef: 7, value: 30, parts: ["Fuleco", "Kirito"] },
    { name: "Shiny Togedemaru", role: "SUP", boost: 70, attdef: 8, value: 55, parts: ["Fuleco", "Kirito"] },
    { name: "Aromatisse", role: "SUP", boost: 70, attdef: 8, value: 40, parts: ["Fuleco", "Kirito"] },
    { name: "Shiny Lilligant", role: "SUP", boost: 70, attdef: 7, value: 32, parts: ["Fuleco", "Kirito"] },
    { name: "Shiny Swalot", role: "SUP", boost: 70, attdef: 8, value: 55, parts: ["Fuleco", "Kirito"] },
    { name: "Spiritomb", role: "SUP", boost: 70, attdef: 8, value: 35, parts: ["Fuleco", "Kirito"] }
  ],
  images: {
    "Noivern": "assets/poke/noivern.png", "Shiny Skarmory": "assets/poke/shiny-skarmory.png",
    "Shiny Tangela": "assets/poke/shiny-tangela.png", "Shiny Jolteon": "assets/poke/shiny-jolteon.png",
    "Alolan Golem 1": "assets/poke/alolan-golem-1.png", "Alolan Golem 2": "assets/poke/aloaln-golem-2.png",
    "Shiny Sandslash": "assets/poke/shiny-sandslash.png", "Mienshao": "assets/poke/mienshao.png",
    "Shiny Muk": "assets/poke/shiny-muk.png", "Hydreigon": "assets/poke/hydreigon.png",
    "Shiny Togekiss": "assets/poke/shiny-togekiss.png", "Clefable": "assets/poke/clefable.png",
    "Ampharos": "assets/poke/ampharos.png", "Pyroar Female": "assets/poke/pyroar-female.png",
    "Goodra": "assets/poke/goodra.png", "Mudsdale": "assets/poke/mudsdale.png",
    "Shiny Klinklang": "assets/poke/shiny-klinklang.png",
    "Alomomola": "assets/poke/alomomola.png", "Palossand": "assets/poke/palossand.png",
    "Shiny Togedemaru": "assets/poke/shiny-togedemaru.png", "Aromatisse": "assets/poke/aromatisse.png",
    "Shiny Lilligant": "assets/poke/shiny-lilligant.png", "Shiny Swalot": "assets/poke/shiny-swalot.png",
    "Spiritomb": "assets/poke/spiritomb.png"
  }
};

/* ------------------------------------------------------------------ */
/* BOSSES                                                              */
/* cd = tempo de recarga em segundos (null = a wiki não informa; defina in-game) */
/* ------------------------------------------------------------------ */
const W = "https://wiki.pokexgames.com/";
const HELD_BEAST = "Normal: Held Tier 6 = +35% dano causado e −35% dano recebido; Tier 7 = 37%; Tier 8 = 39%. Difícil: Tier 7 = 35%; Tier 8 = 37%. Vale só para o Held do slot X, somado ao X-Attack/X-Defense.";
const HELD_TERROR = "Normal: Held Tier 7 = +35% dano causado e −35% dano recebido; Tier 8 = 40%. Nightmare: Tier 8 = 40%. Vale só para o Held do slot X, somado ao X-Attack/X-Defense.";
const BEAST_RULES = [
  "Grupo de 4 jogadores na mesma Party; cada um com 1 Pokémon fora da Poké Bola (PokéView).",
  "Quem cai sai da luta e não volta. Sem punição de EXP ou Bless.",
  "Proibidos poções, revives, medicine e consumíveis. Attachment Device é permitido.",
  "Berries funcionam (exceto Sitrus e Red Sitrus) e devem ser colocadas antes de iniciar. Salac Berry: +50 de velocidade de movimento (teto 300). Comidas de Cozinheiro têm efeito 2x.",
  "Sem bônus de clã. Recompensa só uma vez por semana (reset segunda, 07h40 BRT)."
];
const TERROR_RULES = [
  "Grupo de 4 jogadores na mesma Party; cada um com 1 Pokémon fora da Poké Bola (PokéView).",
  "Quem cai sai da luta e não volta. Sem punição de EXP ou Bless.",
  "Proibidos poções, revives, medicine e consumíveis. Attachment Device e manopla funcionam.",
  "Berries funcionam (exceto Sitrus e Red Sitrus). Comidas de Cozinheiro têm efeito 2x.",
  "Dificuldade Nightmare só aceita Pokémon T1B, T1A, TM ou Suporte Contínuo.",
  "Primeira vez: é preciso fazer a Dungeon de Acesso (uma única vez). Repetir na mesma semana não custa token, mas não dá nova recompensa.",
  "Tanque: não use tanques que recebam dano neutro (1x) do boss, mesmo com vantagem de tipo.",
  "Passiva Shadow Heal: o Terror cura 10% do HP máximo ao ser atingido por Shadow Move de Pokémon T1H do Nightmare World."
];
const TERROR_REWARD = "Normal: 1.500.000 XP, 90.000 Improved XP, 6.000 NW XP, TM OTDD e TM Tank aleatórios, Cosmic Addons Recipe. Nightmare: 2.000.000 XP, 180.000 Improved XP, 10.000 NW XP, Star Pieces (Yellow/Red/Green) e itens raros. (A wiki não rotula as tabelas; a atribuição Normal/Nightmare vem da ordem da página.)";
const BEAST_REWARD = "Loot Bag por dificuldade (Fácil 1.000.000 EXP, Normal 1.500.000 EXP, Difícil 2.500.000 EXP): Legendary Fur, Rough Gemstone, pedra elemental, Crystal Stone, Ancient Stone, urna, Essence, Sewing Kit, TV Camera, Backpack e Amulet. Difícil também dá Star Pieces. Ranking global semanal: Conqueror Tokens, Premier Balls e Techonological Crystals (T7); o 1º lugar também ganha Troféu da Besta Lendária.";
const BEAST_DIFFS = [
  { n: "Fácil", lvl: "mín. 200 (rec. 250+), cap 350", cost: "1 Charm", hp: "reduzir HP do boss a 65%" },
  { n: "Normal", lvl: "mín. 300 (rec. 350+), cap 450", cost: "3 Charms", hp: "reduzir HP do boss a 50%" },
  { n: "Difícil", lvl: "mín. 400 (rec. 500+), cap 600", cost: "6 Charms", hp: "reduzir HP do boss a 10%" }
];
const TERROR_DIFFS = [
  { n: "Normal", lvl: "mín. 525", cost: "3 Nightmare Tokens", hp: "—" },
  { n: "Nightmare", lvl: "mín. 600", cost: "5 Nightmare Tokens", hp: "—" }
];

window.BOSSES = [
  /* ----------------------------- BESTAS LENDÁRIAS ----------------------------- */
  {
    id: "entei", group: "Bestas Lendárias", name: "Entei", type: "Fire", weak: "—",
    url: W + "Boss_Fight_-_Entei",
    where: "Outland East. Entei Charm (10K cada) com o NPC Lucca.",
    diffs: BEAST_DIFFS, held: HELD_BEAST, rules: BEAST_RULES, reward: BEAST_REWARD,
    berries: "Salac (velocidade de movimento é essencial).",
    rec: { tank: "Blastoise, Big Onix, Goodra, Shiny Grumpig, Pyroar Female", dps: "OTDD preferidos: Shiny Golduck, Shiny Sandslash, Shiny Tentacruel, Alolan Golem, Shiny Gyarados, Golden Steelix, Shiny Marowak, Shiny Lanturn, Golden Sudowoodo, Shiny Pupitar, Tyranitar, Shiny Torterra, Aerodactyl, Shiny Octillery, Shiny Kingdra, Empoleon, Lycanroc Dusk, Ursaluna", sup: "Unown Legion, Alomomola" },
    notes: "Abaixo de 49% de HP passa a usar Roar e Magma Storm. Desvie de Fire Ball e Eruption e não fique parado durante golpes que imobilizam. Extreme Speed só é usado se o alvo estiver a mais de 4 SQMs.",
    skills: [
      { name: "Ember", cd: 6, note: "Bola de fogo fraca no alvo atual." },
      { name: "Extreme Speed", cd: 5, note: "45% do HP máx. do alvo atual. Só se o alvo estiver a mais de 4 SQMs." },
      { name: "Incinerate", cd: 8, note: "Queima um inimigo próximo (não o alvo): 18% do HP máx." },
      { name: "Fire Ball", cd: 9, note: "Carrega e atinge onde os inimigos próximos estavam. Dá para desviar." },
      { name: "Flame Circle", cd: 15, note: "Dano progressivo ao redor." },
      { name: "Inferno", cd: 26, note: "Carrega 2,2s, depois rajadas em posições aleatórias." },
      { name: "Sacred Fire", cd: 29, note: "Carrega 1,7s. Bola grande, slow de 11s. Entei fica parado." },
      { name: "Flame Wheel", cd: 29, note: "Carrega 1s. 40% do HP máx. em quem estiver ao redor. Entei fica parado." },
      { name: "Eruption", cd: 43, note: "Puxa os inimigos e cria explosão progressiva. Dá para desviar." },
      { name: "Roar", cd: 30, note: "Só abaixo de 49% de HP. Lava cai dos vulcões: 10% do HP máx. por acerto." },
      { name: "Magma Storm", cd: 45, note: "Só abaixo de 49% de HP. Puxa inimigos e cria rajadas. Entei fica parado." }
    ]
  },
  {
    id: "raikou", group: "Bestas Lendárias", name: "Raikou", type: "Electric", weak: "Ground",
    url: W + "Boss_Fight_-_Raikou",
    where: "Outland South. Raikou Charm (10K) com o NPC Theo; só aparece quando o Raikou domina a Outland.",
    diffs: BEAST_DIFFS, held: HELD_BEAST, rules: BEAST_RULES, reward: BEAST_REWARD,
    berries: "Salac.",
    rec: { tank: "Mudsdale, Ampharos, Leafeon, Goodra", dps: "OTDD Terra: Shiny Sandslash, Shiny Torterra, Shiny Marowak, Crystal Onix, Golden Steelix, Shiny Rhydon, Ursaluna", sup: "Unown Legion, Palossand" },
    notes: "A wiki não informa cooldowns de Raikou. Meça in-game e preencha o tempo de cada habilidade abaixo. Electro Field tem dois sentidos de rotação, indicados pela cor inicial.",
    skills: [
      { name: "Thunder Shock", cd: null, note: "Faísca no alvo atual." },
      { name: "Bite", cd: null, note: "Avança e morde um inimigo próximo (não o alvo): 9% do HP máx." },
      { name: "Thunder Fang", cd: null, note: "Carrega 1s e avança mordendo: 15% do HP máx. por alvo." },
      { name: "Thunder Wave", cd: null, note: "Carrega 1,3s. Aplica PARALYSIS por 10s." },
      { name: "Flash", cd: null, note: "Carrega 1s. Cega 1s e causa 40% do HP máx." },
      { name: "Thunder", cd: null, note: "Atinge inimigos próximos (não o alvo). Cura recebida cai pela metade por 6s." },
      { name: "Wild Charge", cd: null, note: "Campo que se fecha. STUN e puxão. 7% do HP máx. por acerto (25% em Tanques). Cura pela metade por 6s." },
      { name: "Discharge", cd: null, note: "Carrega 2,2s. Dano em posições aleatórias." },
      { name: "Electro Field", cd: null, note: "Vai ao centro: rajadas de 50% do HP máx. por acerto. Rotação nos dois sentidos." },
      { name: "Extreme Speed", cd: null, note: "45% do HP máx. no alvo atual. Só se o alvo estiver a mais de 5 SQMs." }
    ]
  },
  {
    id: "suicune", group: "Bestas Lendárias", name: "Suicune", type: "Water", weak: "Grass, Electric",
    url: W + "Boss_Fight_-_Suicune",
    where: "Outland North, fim da Outland de Água. Suicune Charm (10K) com o NPC Gael.",
    diffs: BEAST_DIFFS, held: HELD_BEAST, rules: BEAST_RULES, reward: BEAST_REWARD,
    berries: "Salac.",
    rec: { tank: "Blastoise, Ampharos, Leafeon", dps: "OTDD Grass/Electric: Shiny Vileplume, Shiny Tangela, Shiny Electabuzz, Shiny Jolteon, Shiny Manectric, Shiny Sceptile, Shiny Pachirisu, Shiny Magnezone, Shiny Leafeon, Shiny Rotom (mow), Shiny Gogoat, Shiny Vikavolt, Shiny Magneton, Shiny Ampharos, Shiny Zebstrika, Shiny Eelektross", sup: "Unown Legion, Shiny Lilligant" },
    notes: "A wiki só informa dois tempos: SLOW de 5s (Heavy Rain) e escudo de 4s (Aqua Ring). Cooldowns precisam ser medidos in-game.",
    skills: [
      { name: "Bubbles", cd: null, note: "Bolha no alvo atual." },
      { name: "Bubble Beam", cd: null, note: "Três bolhas em inimigo próximo (não o alvo): 18% do HP máx. (9% em alvos de nível inferior)." },
      { name: "Water Ball", cd: null, note: "Carrega e atinge onde os inimigos estavam." },
      { name: "Water Pulse", cd: null, note: "Carrega. Explosão em área grande. Fica parado durante o uso." },
      { name: "Waterfall", cd: null, note: "Dano progressivo ao redor." },
      { name: "Hyper Beam", cd: null, note: "Carrega. Rajada frontal. Fica parado." },
      { name: "Hydro Pump", cd: null, note: "Carrega. Explosões em posições aleatórias." },
      { name: "Water Sprout", cd: null, note: "Puxa inimigos e cria várias explosões. Fica parado." },
      { name: "Heavy Rain", cd: null, note: "Carrega. Chuva em pontos aleatórios; SLOW de 5s." },
      { name: "Aqua Ring", cd: null, note: "Escudo de 4s. Se levar dano, puxa todos e explode com dano alto: não ataque o escudo." },
      { name: "Extreme Speed", cd: null, note: "45% do HP máx. Só se o alvo estiver a mais de 3 SQMs." }
    ]
  },

  /* ----------------------------- NIGHTMARE TERRORS ----------------------------- */
  {
    id: "kairiki", group: "Nightmare Terrors", name: "Kairiki", type: "Fighting", weak: "Flying, Psychic, Fairy",
    url: W + "Nightmare_Terror_-_Kairiki",
    where: "Trono no respawn do Infernape, Fighting Dojo, em Lavender (Machamp no caminho).",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES, reward: TERROR_REWARD,
    berries: "Lum, Chople, Salac, Ganlon.",
    rec: { tank: "Tanque de tipo que resista a Fighting", dps: "Flying, Psychic ou Fairy", sup: "Aromatisse" },
    notes: "A wiki não traz HP, fases nem cooldowns. Nomes só aparecem em vídeos.",
    skills: [
      { name: "Triple Punch", cd: null, note: "" },
      { name: "Mega Punch", cd: null, note: "" },
      { name: "Dynamic Punch", cd: null, note: "Aplica Confusion." },
      { name: "Counter", cd: null, note: "Reflete dano." },
      { name: "Strength", cd: null, note: "Slow em área." },
      { name: "Arm Thrust", cd: null, note: "Multi-hit; troca de alvo depois." },
      { name: "Vital Throw", cd: null, note: "Slow e dano secundário ao cair." },
      { name: "Submission", cd: null, note: "" },
      { name: "Shadow Punch", cd: null, note: "Onda de choque com dano progressivo." }
    ]
  },
  {
    id: "kame", group: "Nightmare Terrors", name: "Kame", type: "Water", weak: "Electric, Grass",
    url: W + "Nightmare_Terror_-_Kame",
    where: "Dungeon de Acesso na primeira vez (veja a wiki para o local).",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES, reward: TERROR_REWARD,
    berries: "Lum, Passho, Salac, Ganlon.",
    rec: { tank: "Resistente a Water (não use tanque que receba dano neutro)", dps: "Electric ou Grass", sup: "Shiny Lilligant" },
    notes: "A wiki não traz HP, fases nem cooldowns. A concha não recebe dano por ataques nas costas.",
    skills: [
      { name: "Bubble", cd: null, note: "" },
      { name: "Bubble Beam", cd: null, note: "Três bolhas em todos exceto o Tank; dano pelo HP máx. do alvo." },
      { name: "Giant Water Gun", cd: null, note: "Explosão frontal; depois troca de alvo." },
      { name: "Liquidation", cd: null, note: "Dano com Slow nos inimigos próximos (não o alvo)." },
      { name: "Hydro Cannon", cd: null, note: "Dano frontal; pode acertar mais de uma vez." },
      { name: "Skull Bash", cd: null, note: "Se esconde na concha, persegue o alvo e cura se for atingido na concha." },
      { name: "Hydro Pump", cd: null, note: "Carrega e explode em posições aleatórias." },
      { name: "Surf", cd: null, note: "Entra no rio (invulnerável) e cria ondas progressivas." },
      { name: "Rain Dance", cd: null, note: "Entra no rio (invulnerável); chuva de água em posições aleatórias." }
    ]
  },
  {
    id: "ptera", group: "Nightmare Terrors", name: "Ptera", type: "Rock / Flying", weak: "Water, Electric, Ice, Rock, Steel",
    url: W + "Nightmare_Terror_-_Ptera",
    where: "Ilha ao norte do respawn de Snorunt, Frozen Lands (Kabutops e Omastar no caminho).",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES, reward: TERROR_REWARD,
    berries: "Lum, Coba, Chilan, Salac, Ganlon.",
    rec: { tank: "Resistente a Rock/Flying (não use tanque de dano neutro)", dps: "Water, Electric, Ice, Rock, Steel", sup: "Shiny Togedemaru" },
    notes: "Em um limiar de HP não informado, Rock Slide passa a jogar pedras no chão. Se o Ptera cair sobre elas durante o Fly, fica em Stun; senão, ganha um buff. Fly elimina na hora quem estiver na área de impacto.",
    skills: [
      { name: "Rock Throw", cd: null, note: "Pedra em todos exceto o Tank; área pequena." },
      { name: "Pluck", cd: null, note: "Dano de curta distância." },
      { name: "Air Cutter", cd: null, note: "Rajada frontal depois de ir para trás do alvo." },
      { name: "Rock Slide", cd: null, note: "Voa invulnerável e lança pedras." },
      { name: "Ancient Power", cd: null, note: "Rajada em área grande." },
      { name: "Roar", cd: null, note: "Pedras caem do teto; dano pelo HP máx. por hit." },
      { name: "Hyper Beam", cd: null, note: "Carrega, feixe frontal, troca de alvo." },
      { name: "Sky Drop", cd: null, note: "Levanta um oponente e o derruba sobre outro." },
      { name: "Fly", cd: null, note: "Invulnerável; cai e elimina quem estiver na área. Saia da área de impacto." }
    ]
  },
  {
    id: "gama", group: "Nightmare Terrors", name: "Gama", type: "Grass", weak: "Fire, Flying, Poison, Bug, Ice",
    url: W + "Nightmare_Terror_-_Gama",
    where: "Ilha ao sul de Seafoam Island, via respawn de Torterra (precisa de Mecha para voar até o redemoinho).",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES, reward: TERROR_REWARD,
    berries: "Rindo, Salac, Ganlon.",
    rec: { tank: "Resistente a Grass (não use tanque de dano neutro)", dps: "Fire, Flying, Poison, Bug, Ice", sup: "Shiny Swalot (remove Leech Seed)" },
    notes: "Gama fica parado. Aos 65% de HP usa Nature Drain: é preciso causar dano grande para interromper, senão mata todos em campo; nesse estado só dano em área acerta. Repete em intervalos definidos (valor não informado).",
    skills: [
      { name: "Nature Drain", cd: null, note: "Aos 65% de HP: cura e mata todos se não for interrompido. Só dano em área acerta. Repete em intervalos." },
      { name: "Bullet Seed", cd: null, note: "Balas à frente; depois troca de alvo." },
      { name: "Leaf Storm", cd: null, note: "Tempestade de folhas em casas marcadas." },
      { name: "Leech Seed", cd: null, note: "Semente em um jogador; cura o Gama enquanto durar. Shiny Swalot remove." },
      { name: "Petal Blizzard", cd: null, note: "Pisão e chuva de pétalas em casas marcadas." },
      { name: "Razor Leaf", cd: null, note: "Folha no jogador focado." },
      { name: "Seed Bomb", cd: null, note: "Bomba em 2 jogadores; se acertar, cura o Gama bastante." },
      { name: "Solar Beam", cd: null, note: "Raio frontal de dano alto." },
      { name: "Vine Grab", cd: null, note: "Puxa quem se afasta demais." },
      { name: "Vine Whip", cd: null, note: "Chicote em área à frente." }
    ]
  },
  {
    id: "riza", group: "Nightmare Terrors", name: "Riza", type: "Fire / Flying", weak: "Water, Electric, Rock (Rock 1,75x)",
    url: W + "Nightmare_Terror_-_Riza",
    where: "Vulcão no centro do respawn de Torkoal, Fire Island.",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES, reward: TERROR_REWARD,
    berries: "Occa, Salac, Ganlon.",
    rec: { tank: "Water/Electric/Rock que resista aos ataques (nada de dano neutro)", dps: "Water, Electric, Rock", sup: "Alomomola" },
    notes: "Ancient Fury só é usada abaixo de um HP não informado. Quem causar dano enquanto Riza muda de cor leva Burn forte. No Fly, troque de arena antes do golpe: a chuva de fogo negro derrota na hora.",
    skills: [
      { name: "Fire Ball", cd: 25, note: "Bola de fogo em alvo aleatório e campo de fogo com dano periódico." },
      { name: "Fly", cd: 90, note: "Invulnerável; chuva de fogo negro derrota na hora. Troque de arena antes do golpe." },
      { name: "Ember", cd: null, note: "" },
      { name: "Flame Charge", cd: null, note: "Avanço com dano em linha." },
      { name: "Fire Blast", cd: null, note: "Rajada frontal com Burn (10x); troca de alvo." },
      { name: "Incinerate", cd: null, note: "Queima inimigos próximos, exceto o Tank." },
      { name: "Inferno", cd: null, note: "Explosões em posições aleatórias." },
      { name: "Ancient Fury", cd: null, note: "Muda de cor: quem causar dano leva Burn forte." }
    ]
  },
  {
    id: "raito", group: "Nightmare Terrors", name: "Raito", type: "Electric", weak: "Ground",
    url: W + "Nightmare_Terror_-_Raito",
    where: "Ilha ao norte do respawn de Glalie, Frozen Lands (Electabuzz no caminho).",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES, reward: TERROR_REWARD,
    berries: "Lum, Wacan, Salac, Ganlon.",
    rec: { tank: "Ground que resista a Electric (nada de dano neutro)", dps: "Ground", sup: "Palossand" },
    notes: "Em Discharge há 3 para-raios: o verde salva, os outros eliminam na hora.",
    skills: [
      { name: "Thunder Shock", cd: null, note: "" },
      { name: "Thunderbolt", cd: null, note: "Inimigos próximos, exceto o alvo. Não dá para desviar." },
      { name: "Shock Wave", cd: null, note: "Onda em área frontal." },
      { name: "Thunder", cd: null, note: "Descarga ao redor." },
      { name: "Electroweb", cd: null, note: "Teias no chão com dano periódico." },
      { name: "Thunder Wrath", cd: null, note: "Trovão em oponente aleatório; área grande." },
      { name: "Mamaragan", cd: null, note: "Puxa e lança ondas progressivas." },
      { name: "Discharge", cd: null, note: "3 para-raios: vá ao verde, os outros eliminam." }
    ]
  },
  {
    id: "gyakkyo", group: "Nightmare Terrors", name: "Gyakkyo", type: "Water / Dark", weak: "Grass, Electric, Fighting, Bug, Fairy",
    url: W + "Nightmare_Terror_-_Gyakkyo",
    where: "Resistência de Pallet: voar até o barco a oeste, descer no bueiro (Gyarados no caminho).",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES, reward: TERROR_REWARD,
    berries: "Lum, Colbur, Salac, Ganlon.",
    rec: { tank: "Resistente a Water/Dark (nada de dano neutro)", dps: "Grass, Electric, Fighting, Bug, Fairy", sup: "Aromatisse" },
    notes: "Bind imobiliza e esmaga: é preciso causar o maior dano possível para interromper, senão o alvo é derrotado.",
    skills: [
      { name: "Splash", cd: null, note: "Área circular com dano e stun de 6s. Depois escolhe novo alvo aleatório." },
      { name: "Bind", cd: null, note: "Stun e esmaga. Cause o maior dano possível para interromper." },
      { name: "Bite", cd: null, note: "Mergulha sob um oponente e morde a área marcada. Dá para desviar." },
      { name: "Crunch", cd: null, note: "Vários golpes em um oponente." },
      { name: "Dark Pulse", cd: null, note: "Esferas em inimigos próximos (não o alvo)." },
      { name: "Hyper Beam", cd: null, note: "30% da vida máx. de todos na área frontal." },
      { name: "Brutal Swing", cd: null, note: "Puxa e gira; reduz a cura recebida." },
      { name: "Hydro Pump", cd: null, note: "Explosões em posições aleatórias." },
      { name: "Water Sprout", cd: null, note: "Atrai todos ao centro. Imunidades não funcionam." }
    ]
  },
  {
    id: "seishin-yurei", group: "Nightmare Terrors", name: "Seishin & Yurei", type: "Psychic (Seishin) / Ghost-Poison (Yurei)", weak: "Ghost, Dark",
    url: W + "Nightmare_Terror_-_Seishin_%26_Yurei",
    where: "Centro de respawn do Alolan Meowth, Dark Manor, perto da resistência de Pallet (passagem secreta; Gengar e Alakazam no caminho).",
    diffs: [
      { n: "Normal", lvl: "mín. 525", cost: "5 Nightmare Tokens", hp: "—" },
      { n: "Nightmare", lvl: "mín. 600", cost: "8 Nightmare Tokens", hp: "—" }
    ],
    held: HELD_TERROR, rules: TERROR_RULES,
    reward: "Normal: 1.500.000 XP, 180.000 Improved XP, 6.000 NW XP. Nightmare: 2.000.000 XP, 360.000 Improved XP, 10.000 NW XP, Star Pieces. TM OTDD/Tank, Cosmic Addons Recipe e Giant Creepy Remains em ambas.",
    berries: "Lum, Kasib, Payapa, Salac, Ganlon.",
    rec: { tank: "Resistente a Psychic/Ghost (nada de dano neutro)", dps: "Ghost, Dark", sup: "Spiritomb" },
    notes: "Duas lutas em uma: Shadow Punch (Yurei) derruba na hora quem sair da área de Psychokinesis. Shadow Claw divide a arena em duas. Psywave e Shadow Sneak são usadas fora da arena e curam o parceiro se acertarem.",
    skills: [
      { name: "Pulse (Seishin)", cd: null, note: "Puxa e aplica STUN por 8s." },
      { name: "Kinesis (Seishin)", cd: null, note: "Puxa e causa dano progressivo. Interage com o Shadow Punch." },
      { name: "Psychokinesis (Seishin)", cd: null, note: "Chuva psíquica em posições aleatórias. Não saia da área." },
      { name: "Reflect (Seishin)", cd: null, note: "Onda que repele; troca de alvo." },
      { name: "Psywave (Seishin)", cd: null, note: "Dano em inimigo aleatório; cura o Yurei se acertar." },
      { name: "Lick (Yurei)", cd: null, note: "PARALYZE por 10s. Só usa se o alvo estiver longe." },
      { name: "Shadow Punch (Yurei)", cd: null, note: "Derruba na hora quem sair da área de Psychokinesis." },
      { name: "Night Shade (Yurei)", cd: null, note: "Explosão em área grande; troca de alvo." },
      { name: "Shadow Storm (Yurei)", cd: null, note: "Reaparece sob um inimigo aleatório; área grande." },
      { name: "Shadow Claw (Yurei)", cd: null, note: "Divide a arena em duas; uma metade é consumida." },
      { name: "Shadow Sneak (Yurei)", cd: null, note: "Explosão sob inimigo aleatório; cura o Seishin se acertar." },
      { name: "Fear (Yurei)", cd: null, note: "Faz os inimigos fugirem por 5s, sem poder atacar." }
    ]
  },
  {
    id: "kitsune", group: "Nightmare Terrors", name: "Kitsune", type: "Neutro", weak: "Qualquer tipo serve",
    url: W + "Nightmare_Terror_-_Kitsune",
    where: "Entrada perto da Illusion Quest, em Lavender. Requer ter derrotado todos os Nightmare Terrors da semana.",
    diffs: TERROR_DIFFS, held: HELD_TERROR, rules: TERROR_RULES,
    reward: TERROR_REWARD + " Mecha Device dá +10% de dano.",
    berries: "Lum, Kee, Salac, Ganlon.",
    rec: { tank: "Tankers e causadores de dano contínuo (OTDD)", dps: "Pokémon que não precisem se aproximar do alvo", sup: "Unown Legion" },
    notes: "Aos 75% de HP começa a usar Black Hole: puxa e elimina todos na área; use invulnerabilidade/Barrier (Unown Legion ajuda a desviar). A cada 10% de HP usa uma Illusion aleatória (golpe de outro Terror).",
    skills: [
      { name: "Black Hole", cd: null, note: "A partir de 75% de HP. Puxa e elimina todos na área. Tenha Barrier/invulnerabilidade." },
      { name: "Illusion (a cada 10% de HP)", cd: null, note: "Usa um golpe de outro Terror: Ancient Fury, Fly, Mamaragan, Petal Blizzard, Psychokinesis, Shadow Storm, Skull Bash, Water Spout ou Shadow Punch." },
      { name: "Foul Play", cd: null, note: "Bola de energia no alvo atual." },
      { name: "Dark Pulse", cd: null, note: "Em inimigos próximos. Imunidades não protegem." },
      { name: "Night Daze", cd: null, note: "Dano em SQMs aleatórios." },
      { name: "Payback", cd: null, note: "Dano circular ao redor; depois pode focar outro jogador." },
      { name: "Beat Up", cd: null, note: "Bola com dano em área. Imunidades não protegem." },
      { name: "Shadow Claw", cd: null, note: "Garras em área à frente." },
      { name: "Void Sphere", cd: null, note: "Pula no alvo se estiver distante." }
    ]
  },
  {
    id: "desconhecido", group: "Nightmare Terrors", name: "Desconhecido (MissingNo, Ghost, Aerodactyl)", type: "Neutro", weak: "Qualquer tipo serve",
    url: W + "Nightmare_Terror_-_Desconhecido",
    where: "Entrada no respawn do Meowstic, resistência de Cerulean. Use Mecha Fly para achar o buraco e resolva o enigma (outra página da wiki).",
    diffs: [
      { n: "Hard", lvl: "mín. 525", cost: "5 Nightmare Tokens", hp: "—" },
      { n: "Nightmare", lvl: "mín. 600", cost: "10 Nightmare Tokens", hp: "—" }
    ],
    held: HELD_TERROR,
    rules: [
      "Mensal: reseta todo dia 1º, 07h40 BRT.",
      "Grupo de 4 jogadores. Cada um usa até 3 Pokémon fora da Poké Bola. Se um cair, pode trocar; se ninguém enviar outro rápido, os oponentes são removidos (exceto se o jogador perder todos).",
      "Sem consumíveis. Attachment Device e manopla funcionam. Berries: exceto Sitrus e Red Sitrus.",
      "Nightmare só aceita T1B, T1A, TM ou Suporte Contínuo.",
      "Mecha Device dá +10% de dano."
    ],
    reward: "Hard: 1.500.000 XP, 200.000 Improved XP, 6.000 NW XP. Nightmare: 2.000.000 XP, 400.000 Improved XP, 10.000 NW XP. Itens: Echo Shard, Star Dust, Technological Crystal, Nightmare Unusual Ore, Unown Sphere, TM OTDD/Tank, Locker Shiny T1H do Deserto, Star Pieces.",
    berries: "Lum, Kee, Salac, Ganlon.",
    rec: { tank: "Qualquer tipo", dps: "Qualquer tipo (2 DPS vão para a arena do Glitch)", sup: "—" },
    notes: "Aos 69% de HP (Glitch): os dois DPS são puxados para outra arena e precisam derrotar um Glitch (só dá para marcar clicando nele; hotkeys e Battle ignoram). Suporte e tanque ficam na principal e desviam do Eruption. Depois todos vão para a arena do Ghost. A tela às vezes escurece. Os tempos abaixo não constam na wiki.",
    skills: [
      { name: "Eruption (MissingNo)", cd: null, note: "Puxa e gera ondas de espinhos que avançam." },
      { name: "Night Slash (MissingNo)", cd: null, note: "Linha reta pela arena; bloqueia cura." },
      { name: "Spikes (MissingNo)", cd: null, note: "Marca um alvo e atinge a área marcada." },
      { name: "Never Ending Nightmare (Ghost)", cd: null, note: "Fica imune, bloqueia cura e dispara na área marcada." },
      { name: "Hypnosis (Ghost)", cd: null, note: "Salta atrás do oponente; quem ficar na área marcada leva stun. Lum não impede." },
      { name: "Hand of Despair (Ghost)", cd: null, note: "Dano contínuo na área marcada." },
      { name: "Predator Eyes (Aerodactyl)", cd: null, note: "Marca um alvo: se entrar no campo de visão, é erguido e arremessado." },
      { name: "Fossil Mechanic (Aerodactyl)", cd: null, note: "Fósseis caem conforme o número de oponentes, ignorando o tanque." }
    ]
  }
];
