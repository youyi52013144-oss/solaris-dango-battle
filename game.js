(() => {
  "use strict";

  const ARENA_SIZE = 720;
  const MAP_PADDING = 45;
  const BOUNDARY = MAP_PADDING;
  let MAP_SIZE = 20;
  let ARENA_THEME = "solaris";
  let CELL_SIZE = (ARENA_SIZE - MAP_PADDING * 2) / MAP_SIZE;
  const DEFAULT_ROUND_SECONDS = 300;
  const WINNING_SCORE = 2;
  const PARALYSIS_DURATION = 10;
  const CANTARELLA_POISON_DECAY_INTERVAL = 4;
  // 同一目标脱离时间乱流后的免疫时长。
  const VORTEX_IMMUNITY_SECONDS = 14;
  const DAMAGE_CATEGORIES = Object.freeze({
    NORMAL: "normal",
    MELEE: "melee",
    RANGED: "ranged",
    SPECIAL: "special"
  });
  const LOW_POWER_DEVICE = (navigator.hardwareConcurrency || 8) <= 4
    || (navigator.deviceMemory || 8) <= 4
    || window.matchMedia("(max-width: 760px)").matches;
  const PARTICLE_LIMIT = LOW_POWER_DEVICE ? 300 : 620;
  const EFFECT_LIMIT = LOW_POWER_DEVICE ? 90 : 160;
  const FLOATING_TEXT_LIMIT = LOW_POWER_DEVICE ? 36 : 72;
  const HUD_REFRESH_INTERVAL = 33;

  const FIGHTERS = [
    {
      id: "kakarot-test",
      voiceOrder: 1,
      name: "卡卡罗团子",
      element: "雷 · 共鸣型",
      tagline: "银发雷光，越战越凶。",
      color: "#a88dff",
      dark: "#494078",
      symbol: "雷",
      image: "assets/web/kakarot.webp?v=28cd4bead3d2",
      weaponImage: "assets/web/kakarot-weapon.webp",
      hp: 1000,
      power: 1,
      speed: 8,
      radius: 27,
      stats: { power: 100, speed: 100, hp: 100 },
      display: { attack: "30", speed: "8.0格/s", hp: "1000" },
      attackType: "melee",
      attackDamage: 30,
      attackCooldown: 2,
      attackRange: 2.5,
      ultimateType: "autoThreshold",
      ultimateThreshold: 600,
      ultimateDuration: 6,
      ultimateCooldown: 18,
      deathSentenceDamage: 150,
      deathSentenceDelay: 2,
      overclockDamage: 30,
      overclockRange: 4,
      ability: "杀戮武装",
      abilityIcon: "ϟ",
      abilityDesc: "生命低于 600 且冷却就绪时自动开启 6 秒；移速与死告能量获取翻倍，横扫范围扩大至直径 8 格。",
      cooldown: 18
    },
    {
      id: "anko-test",
      voiceOrder: 2,
      name: "安可团子",
      element: "火 · 召唤型",
      tagline: "白咩常伴，低血生角。",
      color: "#ff9fc8",
      dark: "#9b4567",
      symbol: "羊",
      image: "assets/web/anko.webp?v=efd2c1cf9dc7",
      altImage: "assets/web/anko-horned.webp?v=7fbd75b7d0ca",
      hp: 1000,
      power: 1,
      speed: 6,
      radius: 27,
      stats: { power: 38, speed: 75, hp: 100 },
      display: { attack: "召唤", speed: "6.0格/s", hp: "1000" },
      attackType: "summoner",
      attackDamage: 0,
      attackCooldown: 5,
      summonType: "whiteSheep",
      summonInterval: 3,
      fireballBlastRadius: 5,
      fireCraterRadius: 5,
      ability: "黑咩大暴走",
      abilityIcon: "♈",
      abilityDesc: "生命低于 400 时自动长出羊角；敌人进入半径 2 格后召唤黑咩，前摇 0.3 秒，对半径 4 格内所有敌人造成 260 点伤害，冷却 1 秒。",
      transformThreshold: 400,
      hornedDamage: 260,
      hornedSeekRange: 2,
      hornedHitRange: 4,
      hornedCooldown: 1,
      blackSlamWindup: 0.3,
      blackSlamClock: 0,
      cooldown: 0
    },
    {
      id: "01",
      voiceOrder: 3,
      name: "漂泊者·衍射团子",
      element: "衍射 · 时序型",
      tagline: "一刃刺穿时间。",
      color: "#ffd66b",
      dark: "#7e632d",
      symbol: "析",
      image: "assets/web/wanderer.webp?v=c81ad1bfcc7c",
      femaleImage: "assets/web/wanderer-female.webp?v=625a99688b4f",
      weaponImage: "assets/web/wanderer-weapon.webp",
      knifeImage: "assets/web/wanderer-knife.webp",
      hp: 1000,
      power: 1,
      speed: 8,
      radius: 27,
      stats: { power: 84, speed: 100, hp: 100 },
      display: { attack: "20", speed: "8.0格/s", hp: "1000" },
      attackType: "thrust",
      attackDamage: 20,
      attackCooldown: 1,
      attackRange: 2,
      wandererDamageGrowth: 5,
      knifeOrbitRadius: 3,
      knifeDamage: 25,
      ultimateType: "timeStop",
      ultimateDuration: 5,
      ultimateCooldown: 20,
      ability: "时序停界",
      abilityIcon: "◷",
      abilityDesc: "共鸣能量满后冻结全图时间至少 5 秒；吸收场上全部时间乱流，每个额外延长 3 秒。冻结期间普攻不积累时序能量，自身每 1 秒随机瞬移并朝随机方向移动，穿越其他单位时不会碰撞；冷却 20 秒。",
      cooldown: 20
    },
    {
      id: "02",
      voiceOrder: 4,
      name: "漂泊者·湮灭团子",
      element: "暗 · 双形态",
      tagline: "暗涌苏醒，万律俱灭。",
      color: "#a868ff",
      dark: "#3d2258",
      symbol: "湮",
      image: "assets/web/wanderer.webp?v=c81ad1bfcc7c",
      altImage: "assets/web/wanderer-abyss-form.webp?v=408e883b65d3",
      femaleImage: "assets/web/wanderer-female.webp?v=625a99688b4f",
      femaleAltImage: "assets/web/wanderer-abyss-female.webp?v=a5a9e417e4e2",
      weaponImage: "assets/web/wanderer-weapon.webp",
      hp: 1000,
      power: 1,
      speed: 8,
      radius: 27,
      stats: { power: 88, speed: 100, hp: 100 },
      display: { attack: "30", speed: "8.0格/s", hp: "1000" },
      attackType: "thrust",
      attackDamage: 30,
      attackCooldown: 1,
      attackRange: 2,
      ultimateType: "abyssBurst",
      ultimateDamage: 300,
      ultimateHitsTaken: 5,
      ultimateBlastRadius: 5,
      ability: "湮灭万律",
      abilityIcon: "☾",
      abilityDesc: "在同一次暗涌形态下受击 5 次后解锁。共鸣能量满且冷却就绪时，自动引爆最近敌人周围 5 格，对范围内敌人各造成固定 300 点特殊伤害，冷却 16 秒。",
      cooldown: 16,
      abyssThreshold: 100,
      abyssScytheDamage: 70,
      abyssScytheRange: 3,
      abyssScytheCooldown: 1,
      abyssScytheEnergyGain: 10,
      abyssFormSpeed: 10,
      abyssDrainPerSecond: 10,
      abyssHitEnergyGain: 20,
      abyssHomingCooldownTime: 0.3
    },
    {
      id: "08",
      voiceOrder: 10,
      name: "漂泊者·气动团子",
      element: "气动 · 风息型",
      tagline: "双刃破风，无相而行。",
      color: "#72efb5",
      dark: "#245c4b",
      symbol: "气",
      image: "assets/web/wanderer.webp?v=c81ad1bfcc7c",
      femaleImage: "assets/web/wanderer-female.webp?v=625a99688b4f",
      weaponImage: "assets/web/wanderer-aero-weapon.webp",
      hp: 1000,
      power: 1,
      speed: 8,
      radius: 27,
      stats: { power: 92, speed: 100, hp: 100 },
      display: { attack: "30", speed: "8.0格/s", hp: "1000" },
      attackType: "aeroBlade",
      attackDamage: 30,
      attackCooldown: 1.2,
      attackRange: 2,
      aeroWindMax: 100,
      aeroWindAttackCost: 50,
      aeroWindUnlockDelay: 2,
      aeroWindOnHit: 50,
      aeroAirDuration: 1.42,
      aeroDashCooldown: 3,
      aeroDashSpeed: 30,
      aeroDashDistance: 5,
      aeroSlashDamage: 140,
      aeroSlashHeal: 40,
      aeroOrbitDistance: 7,
      aeroStrikeInterval: 1,
      aeroStrikeSpeed: 55,
      aeroStrikeDistance: 14,
      aeroStrikeDamage: 50,
      ultimateType: "aeroUnbound",
      ultimateDuration: 15,
      ultimateCooldown: 33,
      ability: "飘渺无相",
      abilityIcon: "风",
      abilityDesc: "共鸣能量满时开启，持续 15 秒，冷却 33 秒。期间锁定普攻、技能与风息获取。每 1 秒以 55 格/秒向最近敌人突进 14 格，对路径上每个敌人各造成 50 点伤害，并留下先完整显示 1 秒、再渐隐 1 秒的绿色轨迹。距最近敌人约 7 格环绕，触边换向。",
      cooldown: 33
    },
    {
      id: "03",
      voiceOrder: 5,
      name: "鉴心团子",
      element: "风 · 守御型",
      tagline: "风障护心，引敌入渊。",
      color: "#9bdc82",
      dark: "#315b3a",
      symbol: "风",
      image: "assets/web/jianxin.webp?v=10beba4146ef",
      hp: 1200,
      power: 1,
      speed: 5,
      radius: 27,
      stats: { power: 42, speed: 63, hp: 100 },
      display: { attack: "无普攻", speed: "5.0格/s", hp: "1200" },
      attackType: "none",
      attackDamage: 0,
      attackCooldown: 0,
      attackRange: 0,
      startingShield: 0,
      alternateShield: 400,
      skillCooldown: 8,
      windFieldRadius: 8,
      windFieldDuration: 5,
      windFieldPullSpeed: 6,
      windFieldDamage: 50,
      windFieldShield: 60,
      ultimateType: "windCharge",
      ultimateCooldown: 30,
      chargeDuration: 3,
      ultimateShieldCost: 150,
      ultimateShieldGain: 300,
      windWaveRadius: 12,
      windWaveSpeed: 15,
      windWaveStun: 1,
      ability: "天地归心",
      abilityIcon: "风",
      abilityDesc: "蓄力 3 秒后释放以 15 格/秒移动、半径 12 格的穿透风波（特殊伤害）；生命高于 300 且拥有护盾时，消耗 150 生命并增加 300 护盾，随后清空全部护盾并按其当前盾量转化为伤害，否则获得 400 点护盾。冷却 30 秒。",
      cooldown: 30
    },
    {
      id: "06",
      voiceOrder: 6,
      name: "维里奈团子",
      element: "光 · 生长型",
      tagline: "嫩芽生光，藤蔓护场。",
      color: "#d7e76d",
      dark: "#4e6b38",
      symbol: "芽",
      image: "assets/web/verina-centered.webp?v=f9839814457e",
      hp: 500,
      power: 1,
      speed: 5,
      radius: 27,
      stats: { power: 30, speed: 63, hp: 42 },
      display: { attack: "无普攻", speed: "5.0格/s", hp: "500" },
      attackType: "none",
      attackDamage: 0,
      attackCooldown: 0,
      attackRange: 0,
      skillCooldown: 10,
      verinaFieldRadius: 2.5,
      verinaTickInterval: 0.05,
      verinaSproutsForVine: 5,
      vineTickInterval: 0.05,
      ultimateType: "verinaBloom",
      ultimateCooldown: 15,
      verinaUltimateHealthCost: 100,
      ability: "生命庭院",
      abilityIcon: "❧",
      abilityDesc: "倒计时结束后自动释放一次；此后场上存在藤、生命不低于 160 且冷却就绪时可用。自身失去 100 生命，芽的回复等级提高 1。冷却 15 秒。",
      cooldown: 15
    },
    {
      id: "04",
      voiceOrder: 7,
      name: "布兰特团子",
      element: "火 · 航海型",
      tagline: "宝箱、船锚与火药。",
      color: "#c481ad",
      dark: "#40233f",
      symbol: "锚",
      image: "assets/web/brant.webp?v=926ff3be3c7d",
      weaponImage: "assets/web/brant-sword.webp",
      rangedWeaponImage: "assets/web/brant-gun.webp",
      hp: 880,
      power: 1,
      speed: 10,
      radius: 27,
      stats: { power: 86, speed: 100, hp: 100 },
      display: { attack: "剑50 / 枪25", speed: "10.0格/s", hp: "880" },
      attackType: "hybrid",
      meleeAttackDamage: 50,
      rangedAttackDamage: 25,
      meleeAttackCooldown: 1.5,
      rangedAttackCooldown: 2,
      attackRange: 3,
      projectileSpeed: 12,
      ultimateType: "brantOverdrive",
      ultimateDuration: 6,
      ultimateCooldown: 15,
      brantChestInterval: 10,
      brantChestDuration: 30,
      brantChestLimit: 3,
      brantTreasureSpeedMultiplier: 4,
      brantPickupShield: 45,
      brantSpecialMax: 100,
      brantHitEnergy: 5,
      brantPickupEnergy: 25,
      brantAnchorEnergy: 50,
      brantAirborneDuration: 8,
      brantAirborneDodgeChance: 0.2,
      brantAnchorDamage: 180,
      brantAnchorWindup: 0.4,
      brantSmallRadiusX: 5.5,
      brantSmallRadiusY: 3.5,
      brantBigRadiusX: 7.15,
      brantBigRadiusY: 4.45,
      ability: "船长狂想",
      abilityIcon: "⚓",
      abilityDesc: "共鸣能量满后获得 6 秒双倍移速，宝箱生成速度提升至 400%；冷却 15 秒。",
      cooldown: 15
    },
    {
      id: "05",
      voiceOrder: 8,
      name: "坎特蕾拉团子",
      element: "暗 · 蜃境型",
      tagline: "伞落成梦，水母织境。",
      color: "#b18cff",
      dark: "#3b2868",
      symbol: "蜃",
      image: "assets/web/cantarella.webp?v=f7947a14635c",
      weaponImage: "assets/web/cantarella-umbrella.webp",
      hp: 660,
      power: 1,
      speed: 3,
      radius: 27,
      stats: { power: 56, speed: 38, hp: 66 },
      display: { attack: "伞击 6×10", speed: "3.0格/s", hp: "660" },
      attackType: "cantarellaUmbrella",
      attackDamage: 10,
      attackCooldown: 4,
      attackRange: 4,
      umbrellaHits: 6,
      umbrellaSpeed: 2,
      umbrellaDistance: 15,
      umbrellaAttackRadius: 2,
      jellyHp: 25,
      jellySpeed: 5,
      jellyRadius: 11,
      jellyAttackDamage: 20,
      jellyAttackRange: 2,
      jellyAttackCooldown: 2,
      jellyHealOnDeath: 10,
      cauldronCooldown: 8,
      cauldronHp: 200,
      cauldronRadius: 1,
      cauldronBoilTime: 10,
      cauldronReleaseInterval: 3,
      cauldronReleaseRange: 4,
      jellyDeathsToUnlock: 5,
      mirageJellyCount: 3,
      poisonThreshold: 15,
      fearDuration: 10,
      fearSelfHitChance: 0.25,
      ultimateType: "cantarellaMirage",
      ultimateDuration: 8,
      ultimateCooldown: 18,
      mirageSlowMultiplier: 0.2,
      mirageBonusDamage: 170,
      ability: "蜃境迷梦",
      abilityIcon: "梦",
      abilityDesc: "累计死亡 5 只己方水母后解锁。共鸣能量满时，在身边立即召唤 3 只水母并开启 8 秒蜃境。所有单位移速降至 20%，敌方获得迷梦。迷梦单位首次受击追加 170 点伤害，并解除自身的迷梦与减速。冷却 18 秒。",
      cooldown: 18
    },
    {
      id: "07",
      voiceOrder: 9,
      name: "今汐团子",
      element: "衍射 · 光龙型",
      tagline: "龙吟破晓，天光垂落。",
      color: "#f4c95d",
      dark: "#72511f",
      symbol: "汐",
      image: "assets/web/jinhsi.webp?v=979dc83c7e33",
      weaponImage: "assets/web/jinhsi-weapon.webp",
      hp: 900,
      power: 1,
      speed: 6,
      radius: 27,
      stats: { power: 90, speed: 75, hp: 90 },
      display: { attack: "5 / 强化65", speed: "6.0格/s", hp: "900" },
      attackType: "jinhsiSlash",
      attackDamage: 5,
      attackCooldown: 2,
      attackRange: 2.5,
      jinhsiEmpoweredRange: 6,
      jinhsiEmpoweredDamage: 65,
      jinhsiEmpoweredWindup: 0.8,
      jinhsiHitsToEmpower: 4,
      jinhsiHitsToUltimate: 4,
      jinhsiArcAngle: Math.PI,
      jinhsiSkillCooldown: 0,
      jinhsiSkillStopTime: 1,
      jinhsiSkillImpactDelay: 1.5,
      jinhsiSkillRadius: 6,
      jinhsiSkillDamage: 100,
      jinhsiSkillStun: 2,
      jinhsiUltimateCharge: 2,
      jinhsiUltimateAirTime: 3,
      jinhsiUltimateRadius: 10,
      jinhsiUltimateFollowSpeed: 2,
      jinhsiUltimateDamage: 600,
      ultimateType: "jinhsiDragon",
      ultimateCooldown: 0,
      ability: "天光龙吟",
      abilityIcon: "龙",
      abilityDesc: "强化普攻命中 4 次后解锁，无需共鸣能量。停滞 2 秒后伴随金龙飞升腾空 3 秒；追踪敌人的半径 10 格光圈以 2 格/秒跟随，随后金龙俯冲砸地并造成 600 点范围伤害。释放后大招重新锁定，强化普攻恢复为初始形态。",
      cooldown: 0
    },
    {
      id: "09",
      voiceOrder: 11,
      name: "心团子",
      element: "心 · 织阵型",
      tagline: "心轮巡游，万象分界。",
      color: "#ff697d",
      dark: "#5d2639",
      symbol: "心",
      image: "assets/web/xin.webp?v=424e4848d862",
      hp: 1050,
      power: 1,
      speed: 6,
      radius: 27,
      stats: { power: 72, speed: 75, hp: 100 },
      display: { attack: "5×6", speed: "6.0格/s", hp: "1050" },
      attackType: "heartWheel",
      attackDamage: 5,
      attackCooldown: 2,
      attackRange: 20,
      heartWheelCount: 6,
      heartWheelSpeed: 20,
      heartWheelHoming: 2.4,
      heartWheelDelay: 0.2,
      heartWheelLife: 2,
      skillCooldown: 7,
      heartUltimateSkillCooldown: 4,
      heartBambooCount: 5,
      heartBambooRadius: 3.4,
      heartBambooHitRadius: 0.56,
      heartBambooDamage: 15,
      heartBlueRadius: 2,
      heartBlueSpeed: 12,
      heartBlueDuration: 5,
      heartBlueDamage: 10,
      heartLanternRadius: 8,
      heartLanternSpeed: 6,
      heartLanternLaps: 1,
      heartLanternSlow: 0.25,
      heartLanternDamage: 15,
      heartLanternTick: 1,
      ultimateType: "heartBarrier",
      ultimateDuration: 25,
      ultimateCooldown: 60,
      ability: "心界分界",
      abilityIcon: "界",
      abilityDesc: "保留已有场地技能并立刻重置随机技能冷却；1 秒后在地图中央生成纵向屏障，将所有场上实体单位随机传送至屏障左侧。屏障持续 25 秒，阻挡弹丸，任何单位撞击时都会反弹，右侧区域无法移动；屏障期间随机技能间隔缩短至 4 秒，结束后恢复 7 秒。冷却 60 秒。",
      cooldown: 60
    },
    {
      id: "10",
      voiceOrder: 12,
      name: "漂泊者·导电团子",
      element: "导电 · 钩锁型",
      tagline: "盾弓交错，千声引雷。",
      color: "#bc83ff",
      dark: "#4b2871",
      symbol: "电",
      image: "assets/web/wanderer.webp?v=c81ad1bfcc7c",
      femaleImage: "assets/web/wanderer-female.webp?v=625a99688b4f",
      weaponImage: "assets/web/wanderer-conductive-shield.webp",
      rangedWeaponImage: "assets/web/wanderer-conductive-bow.webp",
      hp: 1000,
      power: 1,
      speed: 8,
      radius: 27,
      stats: { power: 88, speed: 100, hp: 100 },
      display: { attack: "盾击 50 / 箭矢 30×3", speed: "8.0格/s", hp: "1000" },
      attackType: "conductive",
      attackDamage: 50,
      attackCooldown: 1,
      attackRange: 2.5,
      abyssScytheDamage: 50,
      abyssScytheRange: 3,
      abyssScytheCooldown: 1,
      conductive: {
        pushDistance: 10,
        pushSpeed: 5,
        arrowDamage: 30,
        arrowSpeed: 15,
        arrowCooldown: 1.5,
        hookSpeed: 10,
        hookCooldown: 4,
        hookWallDelay: 0.5,
        hookEnemyDelay: 5,
        hookTickDamage: 25,
        pullSpeed: 12,
        wallArrowSpeed: 20,
        hookLandingDamage: 80,
        hookLandingRange: 4,
        ultimateLoad: 1.5,
        ultimateArrowDamage: 280,
        ultimateArrowSpeed: 50,
        ultimateHookSpeed: 20,
        ultimateHookDelay: 0.35,
        ultimatePullSpeed: 20,
        ultimateLandingDamage: 120,
        ultimateLandingRange: 8,
        ultimateParalysis: 0.8,
        surgeDamage: 10,
        chaseInterval: 2,
        freezeInterval: 9,
        freezeDuration: 1,
        rewindAgo: 0.5,
        rewindCooldown: 4.5,
        dashInterval: 1.5,
        dashRange: 2,
        dashSpeed: 30,
        finishWindup: 0.5,
        finishSlashInterval: 1,
        finishSlashDamage: 140
      },
      ultimateType: "conductiveSurge",
      ultimateThreshold: 190,
      ultimateDuration: 18,
      ultimateCooldown: 60,
      ability: "千声翻涌",
      abilityIcon: "雷",
      abilityDesc: "生命低于 190 时解锁，冷却 60 秒。装填雷箭、沿钩锁突袭并震击落点后，进入 18 秒千声翻涌。期间以附雷镰刀追击，并可短暂停时和受击回溯。结束时释放两段全场斩击。",
      cooldown: 60
    },
    {
      id: "sigrika",
      voiceOrder: 13,
      name: "西格莉卡团子",
      element: "日 · 符文型",
      tagline: "七枚符文，日灵同辉。",
      color: "#ffc267",
      dark: "#7c4a1c",
      symbol: "符",
      image: "assets/web/sigrika.webp?v=de107df5d9ec",
      hp: 900,
      power: 1,
      speed: 7,
      radius: 27,
      stats: { power: 84, speed: 88, hp: 90 },
      display: { attack: "50", speed: "7.0格/s", hp: "900" },
      attackType: "sigrikaFist",
      attackDamage: 50,
      attackCooldown: 2,
      attackRange: 2,
      sigrikaRuneTotal: 7,
      sigrikaRuneRadius: 1.5,
      sigrikaPunchLength: 4,
      sigrikaPunchWidth: 1.7,
      sigrikaKickWindup: 0.2,
      sigrikaKickRadius: 3,
      sigrikaKickDamage: 60,
      sigrikaKickStun: 2,
      sigrikaEnhancedKickRadius: 8,
      sigrikaEnhancedKickMultiplier: 2,
      sigrikaAssistTimeout: 10,
      skillCooldown: 7,
      sigrikaSkillRange: 4,
      sigrikaFieldRadius: 6,
      sigrikaFieldDuration: 6,
      sigrikaBladeInterval: 0.25,
      sigrikaBladeWindup: 0.3,
      sigrikaBladeRadius: 1,
      sigrikaBladeDamage: 15,
      sigrikaGiantRuneRadius: 8,
      sigrikaAnalyzeTime: 5,
      sigrikaRuneBurstDamage: 150,
      sigrikaRuneBurstInterval: 1,
      sigrikaSunInterval: 3,
      sigrikaSunRadius: 8,
      sigrikaSunRise: 0.5,
      sigrikaSunFall: 0.5,
      sigrikaSunRest: 2,
      sigrikaSunDamage: 150,
      sigrikaSunFalls: 2,
      ultimateType: "sigrikaSun",
      ultimateDuration: 0,
      ultimateCooldown: 19,
      ability: "日灵庇佑",
      abilityIcon: "☀",
      abilityDesc: "符文达到 4 枚且共鸣能量满时可开启。下一次踢击范围扩大至半径 8 格、伤害提升 100%，并获得日灵辅助：滞空无法被索敌与伤害、移速提升 100%、改为追击最近敌人。强化踢击命中后额外同步引爆范围内未解析完成的巨型符文；释放踢击后日灵辅助结束，恢复常规直线移动。冷却 19 秒。",
      cooldown: 19
    },
    {
      id: "aemeath",
      voiceOrder: 14,
      name: "爱弥斯团子",
      element: "过载 · 双形态",
      tagline: "积蓄过载，唤醒机兵。",
      color: "#ec9dc6",
      dark: "#673e63",
      symbol: "翼",
      image: "assets/web/aemeath.webp?v=50d0b3c4d1b6",
      altImage: "assets/web/aemeath-mech-portrait.webp?v=d8cd60620600",
      weaponImage: "assets/web/aemeath-polestar.webp",
      hp: 350,
      power: 1,
      speed: 8,
      radius: 27,
      stats: { power: 85, speed: 100, hp: 35 },
      display: { attack: "直刺 30 · 落剑 30", speed: "8～16 格/s", hp: "350 → 850" },
      attackType: "aemeath",
      attackDamage: 30,
      attackCooldown: 1,
      attackRange: 4,
      skillCooldown: 9,
      aemeath: {
        lightSwordRadius: 2.5,
        lightSwordDelay: 0.6,
        lightSwordDamage: 30,
        mechHp: 850,
        mechSpeed: [8, 9, 10.5, 12.5, 16],
        wallsToBrake: 10,
        brakeDuration: 2.5,
        mechAttackCooldown: 2,
        slashRange: 5,
        slashDamage: [30, 35, 45, 60, 90],
        arcWallDelay: 2,
        arcWallDamage: [5, 10, 20, 35, 60],
        wingCooldown: 13,
        wingDamage: [45, 60, 80, 105, 140],
        finishRange: 10,
        finishDamage: [0, 150, 350, 600, 9999],
        finishFallDelay: 0.7,
        reviveDelay: 5
      },
      ultimateType: "aemeath",
      ultimateCooldown: 0,
      ability: "拉海洛大剑",
      abilityIcon: "翼",
      abilityDesc: "人形阵亡 5 秒后原地复活为机兵，继承过载格数。机兵同步率满 100 时锁定获取。蓄力 2 秒后召唤拉海洛，在场地中央生成光圈，0.7 秒后大剑落地。每回合各限一次。",
      cooldown: 0
    }
  ];

  const TRAINING_DUMMY_TEMPLATE = Object.freeze({
    id: "training-dummy",
    name: "共鸣木桩",
    element: "训练目标 · 无限生命",
    tagline: "承受伤害，不会倒下。",
    color: "#d9a55e",
    dark: "#5e3a20",
    symbol: "桩",
    hp: Number.POSITIVE_INFINITY,
    power: 0,
    speed: 0,
    radius: 34,
    stats: { power: 0, speed: 0, hp: 100 },
    display: { attack: "无", speed: "0.0格/s", hp: "∞" },
    attackType: "none",
    attackDamage: 0,
    attackCooldown: 0,
    attackRange: 0,
    ultimateType: "none",
    ultimateCooldown: 0,
    ability: "无限承伤",
    abilityIcon: "∞",
    abilityDesc: "固定在场中央，不移动、不攻击，记录演示期间受到的总伤害。",
    cooldown: 0
  });

  const VOICE_LIBRARY = {
    "kakarot-test": {
      intro: ["assets/voices/kakarot/intro.mp3"],
      attack: ["assets/voices/kakarot/attack-1.mp3", "assets/voices/kakarot/attack-2.mp3"],
      ultimate: ["assets/voices/kakarot/ultimate.mp3"],
      deathSentence: ["assets/voices/kakarot/death-sentence.mp3"],
      death: ["assets/voices/kakarot/death.mp3"],
      victory: ["assets/voices/kakarot/victory.mp3"]
    },
    "anko-test": {
      intro: [
        "assets/voices/anko/intro-1.mp3",
        "assets/voices/anko/intro-2.mp3",
        "assets/voices/anko/intro-3.mp3"
      ],
      ultimate: [
        "assets/voices/anko/ultimate-1.mp3",
        "assets/voices/anko/ultimate-2.mp3"
      ],
      whiteSheepAttack: [
        "assets/voices/anko/white-attack-1.mp3",
        "assets/voices/anko/white-attack-2.mp3"
      ],
      blackSheepAttack: [
        "assets/voices/anko/black-attack-1.mp3",
        "assets/voices/anko/black-attack-2.mp3"
      ],
      death: ["assets/voices/anko/death.mp3"],
      victory: ["assets/voices/anko/victory.mp3"]
    },
    "07": {
      intro: ["assets/voices/jinhsi/intro-1.mp3"],
      attack: [
        "assets/voices/jinhsi/attack-1.mp3",
        "assets/voices/jinhsi/attack-2.mp3",
        "assets/voices/jinhsi/attack-3.mp3"
      ],
      jinhsiSkill: [
        "assets/voices/jinhsi/skill-1.mp3",
        "assets/voices/jinhsi/skill-2.mp3",
        "assets/voices/jinhsi/skill-3.mp3"
      ],
      ultimate: [
        "assets/voices/jinhsi/ultimate-1.mp3",
        "assets/voices/jinhsi/ultimate-2.mp3"
      ],
      death: [
        "assets/voices/jinhsi/death-1.mp3",
        "assets/voices/jinhsi/death-2.mp3"
      ],
      victory: ["assets/voices/jinhsi/victory-1.mp3"]
    },
    "05": {
      intro: [
        "assets/voices/cantarella/intro-1.mp3",
        "assets/voices/cantarella/intro-2.mp3",
        "assets/voices/cantarella/intro-3.mp3"
      ],
      attack: [
        "assets/voices/cantarella/attack-1.mp3",
        "assets/voices/cantarella/attack-2.mp3",
        "assets/voices/cantarella/attack-3.mp3"
      ],
      cantarellaSummon: ["assets/voices/cantarella/summon-1.mp3"],
      ultimate: [
        "assets/voices/cantarella/ultimate-1.mp3",
        "assets/voices/cantarella/ultimate-2.mp3",
        "assets/voices/cantarella/ultimate-3.mp3",
        "assets/voices/cantarella/ultimate-4.mp3"
      ],
      death: [
        "assets/voices/cantarella/death-1.mp3",
        "assets/voices/cantarella/death-2.mp3"
      ],
      victory: ["assets/voices/cantarella/victory-1.mp3"]
    },
    "04": {
      intro: [
        "assets/voices/brant/intro-1.mp3",
        "assets/voices/brant/intro-2.mp3",
        "assets/voices/brant/intro-3.mp3",
        "assets/voices/brant/intro-4.mp3",
        "assets/voices/brant/intro-5.mp3"
      ],
      brantMelee: [
        "assets/voices/brant/melee-1.mp3",
        "assets/voices/brant/melee-2.mp3"
      ],
      brantChest: [
        "assets/voices/brant/chest-1.mp3",
        "assets/voices/brant/chest-2.mp3"
      ],
      brantAirborne: ["assets/voices/brant/airborne-1.mp3"],
      brantAnchor: ["assets/voices/brant/anchor-1.mp3"],
      ultimate: [
        "assets/voices/brant/ultimate-1.mp3",
        "assets/voices/brant/ultimate-2.mp3",
        "assets/voices/brant/ultimate-3.mp3"
      ],
      death: [
        "assets/voices/brant/death-1.mp3",
        "assets/voices/brant/death-2.mp3",
        "assets/voices/brant/death-3.mp3"
      ],
      victory: ["assets/voices/brant/victory-1.mp3"]
    },
    "06": {
      intro: [
        "assets/voices/verina/intro-1.mp3",
        "assets/voices/verina/intro-2.mp3",
        "assets/voices/verina/intro-3.mp3"
      ],
      verinaPlant: [
        "assets/voices/verina/plant-1.mp3",
        "assets/voices/verina/plant-2.mp3",
        "assets/voices/verina/plant-3.mp3",
        "assets/voices/verina/plant-4.mp3"
      ],
      verinaVine: [
        "assets/voices/verina/vine-1.mp3",
        "assets/voices/verina/vine-2.mp3"
      ],
      ultimate: [
        "assets/voices/verina/ultimate-1.mp3",
        "assets/voices/verina/ultimate-2.mp3"
      ],
      death: [
        "assets/voices/verina/death-1.mp3",
        "assets/voices/verina/death-2.mp3"
      ],
      victory: ["assets/voices/verina/victory-1.mp3"]
    },
    "03": {
      intro: [
        "assets/voices/jianxin/intro-1.mp3",
        "assets/voices/jianxin/intro-2.mp3",
        "assets/voices/jianxin/intro-3.mp3"
      ],
      jianxinWindBurst: ["assets/voices/jianxin/shield-1.mp3"],
      jianxinWind: ["assets/voices/jianxin/wind-1.mp3"],
      ultimate: [
        "assets/voices/jianxin/ultimate-1.mp3",
        "assets/voices/jianxin/ultimate-2.mp3",
        "assets/voices/jianxin/ultimate-3.mp3"
      ],
      death: [
        "assets/voices/jianxin/death-1.mp3",
        "assets/voices/jianxin/death-2.mp3"
      ],
      victory: ["assets/voices/jianxin/victory-1.mp3"]
    }
  };

  const FIGHTER_DETAILS = {
    aemeath: {
      role: "过载积累 / 阵亡复活 / 机兵爆发",
      range: "人形直刺前方 4 格，机兵弧斩半径 5 格，大剑落点半径 10 格",
      interval: "人形普攻 1 秒 / 机兵普攻 2 秒",
      mechanics: [
        "人形生命 350，移速 8 格/秒。向前方 4 格刺击造成 30 点伤害，随后在刺击末端生成半径 2.5 格的光圈。0.6 秒后光剑落下，对圈内敌人造成 30 点伤害。",
        "人形技能每 9 秒获得 1 格过载，上限 4 格。人形阵亡 5 秒后在原地复活为机兵，恢复至 850 生命并继承过载，每回合限一次。",
        "过载为 0 至 4 格时，机兵移速依次为 8、9、10.5、12.5、16 格/秒。每累计撞墙 10 次，靠墙停滞 2.5 秒，获得 5 点同步率。",
        "机兵在移动时每 2 秒可发动半径 5 格的弧斩，五档过载伤害为 30、35、45、60、90。命中获得 5 点同步率，满过载时获得 10 点。",
        "弧斩外缘留下印迹。2 秒后沿印迹升起光墙，五档过载伤害为 5、10、20、35、60。",
        "机兵可在场内任意位置施展光翼，贴墙停滞期间也可施放，冷却 13 秒。原地每隔 0.2 秒生成一枚光翼，共六枚，分别瞄准随机方向。全部生成 1 秒后，每隔 0.2 秒发射一束激光。若期间蓄满同步率，机兵立即开始限定技蓄力，剩余光束照常发射。",
        "每束激光的五档过载伤害为 45、60、80、105、140。命中获得 15 点同步率，满过载时获得 25 点。",
        "同步率达到 100 点时锁定获取。机兵原地蓄力 2 秒后召唤拉海洛，在场地中央生成半径 10 格的光圈。0.7 秒后大剑落地，五档过载伤害为 0、150、350、600、9999。每回合限一次。"
      ]
    },
    "kakarot-test": {
      role: "近战爆发 / 低血强化",
      range: "直径 5 格，杀戮武装期间直径 8 格",
      interval: "2 秒",
      mechanics: [
        "普攻为 360° 弧形横扫，使用专属乐器武器，造成 30 点伤害。",
        "普攻命中积累 1 格死告能量；杀戮武装期间积累 2 格。",
        "死告能量满 3 格后倒计时 2 秒，瞬身至敌人附近并造成 150 点特殊伤害。",
        "生命低于 600 且冷却就绪时自动开启杀戮武装，持续 6 秒。",
        "杀戮武装期间移速从 8 格/秒提升至 16 格/秒，能量获取效率翻倍，期间横扫伤害属于特殊伤害。",
        "杀戮武装冷却为 18 秒；结束后生命仍低于 600 会再次自动开启。"
      ]
    },
    "anko-test": {
      role: "火属性召唤 / 低血近战",
      range: "白咩爆炸半径 5 格；黑咩索敌半径 2 格 / 命中半径 4 格",
      interval: "白咩 5 秒 / 黑咩 2 秒",
      mechanics: [
        "安可自身不进行普通攻击。",
        "白咩是独立单位，不可被索敌，拥有自己的位置、移动和攻击计时。",
        "白咩每 3 秒发射火球，命中或触边后造成 30 点伤害，并在半径 5 格的圆形范围爆炸。",
        "爆炸留下半径 5 格的圆形爆炎弹坑，持续 4 秒，每 0.5 秒造成 10 点伤害。",
        "安可生命低于 400 时自动开启黑咩大暴走，永久切换为羊角形态。",
        "羊角形态下，敌人进入半径 2 格索敌范围后召唤黑咩；前摇 0.3 秒，可移动躲避。",
        "黑咩砸地会对半径 4 格内的所有敌人造成 260 点伤害，冷却 1 秒。",
        "白咩火球、爆炎弹坑与黑咩砸击均属于特殊伤害。"
      ]
    },
    "01": {
      role: "近战成长 / 时序回溯 / 全图时停",
      range: "突刺初始半径 2 格；每轮第一格时序能量使半径 +0.5 格",
      interval: "1 秒",
      mechanics: [
        "前刺造成 20 点基础伤害，近战命中恢复 20% 共鸣能量。",
        "普攻命中积累 1 格时序能量；只有达到第 1 格时永久增加 0.5 格普攻半径与 5 点普攻伤害，第 2、3 格不再增加属性。",
        "达到 2 格时回到 1 秒前的位置，并将生命值恢复为 1 秒前的数值。",
        "达到 3 格时清空能量，并在随机位置生成一个直径 7 格、持续 15 秒的时间乱流。",
        "其他团子与坎特蕾拉的水母进入时间乱流后停止行动，直到乱流结束或受到一次漂泊者攻击；离开乱流后 14 秒内不会再次受到任何乱流影响。白咩、芽/藤等其他召唤物不受时间乱流影响。",
        "场上最多同时存在 3 个时间乱流。",
        "共鸣能量满后可释放时序停界，基础冻结 5 秒。若场上存在时间乱流则全部吸收，每个额外延长 3 秒。",
        "冻结期间只有漂泊者可以移动与攻击，普攻不会增加时序能量；自身每 1 秒随机瞬移并以随机方向移动，穿越其他单位时不会发生碰撞。",
        "时序停界冷却 20 秒。"
      ]
    },
    "02": {
      role: "近战突刺 / 双形态爆发",
      range: "突刺半径 2 格；镰刀横扫半径 3 格；湮灭万律半径 5 格",
      interval: "常态 1 秒 / 暗涌形态 1 秒 / 共鸣解放 16 秒",
      mechanics: [
        "生命 1000、移动速度 8 格/秒；普通前刺造成 30 点伤害，冷却 1 秒，判定半径 2 格。",
        "普通形态下受击额外获得 20 点暗涌；暗涌上限 100，满时自动进入暗涌形态。",
        "只有暗涌形态会在碰墙后持续追击最近的敌方单位。攻击命中后恢复碰墙反弹时的方向，追击进入 0.3 秒冷却。退出形态也会结束追击。",
        "暗涌形态每秒消耗 10 点暗涌，暗涌归零时退出形态。",
        "镰刃使移速提升至 10 格/秒。普攻替换为半径 3 格的镰刀横扫，命中造成 70 点伤害并恢复 10 点暗涌，冷却 1 秒。",
        "在同一次暗涌形态下受击 5 次后解锁湮灭万律，共鸣能量满且冷却就绪时立即自动释放。退出形态时清空受击次数。",
        "以最近敌人为中心引爆半径 5 格的暗能量，对范围内每个敌人造成固定 300 点特殊伤害。",
        "湮灭万律冷却 16 秒。"
      ]
    },
    "08": {
      role: "近战积攒 / 全场双斩 / 无相突进",
      range: "普攻半径 2 格；定期突进 5 格；大招突进 14 格、环绕距离 7 格",
      interval: "普攻 1.2 秒 / 突进 3 秒 / 双斩间隔 1 秒 / 共鸣解放 33 秒",
      mechanics: [
        "生命 1000、移动速度 8 格/秒。",
        "普攻为半径 2 格的圆形斩击，对范围内敌人造成 30 点普通近战伤害。每次斩击实际命中时恢复 50 风息。",
        "每 3 秒朝最近敌人以 30 格/秒突进 5 格。",
        "风息上限 100，初始为 0。风息达到上限时锁定普攻，2 秒后解锁技能。",
        "技能默认锁定；解锁后依次释放地图左上至右下、右上至左下的全场直线斩击，两刀间隔 1 秒。",
        "每刀消耗 50 风息，恢复自身 40 点生命，命中造成 140 点伤害。落空也会回血。两刀完成后恢复普攻。",
        "共鸣能量满时可开启飘渺无相，持续 15 秒，冷却 33 秒。期间锁定普攻、技能及风息获取。",
        "每 1 秒以 55 格/秒朝最近敌人突进 14 格，对路径上每个敌人各造成一次 50 点特殊伤害，并留下先完整显示 1 秒、再渐隐 1 秒的绿色轨迹。",
        "围绕最近敌人移动，过远时靠近，过近时远离，目标距离 7 格。触碰边界时切换顺逆时针。",
        "无相结束后恢复常规的普攻、技能和风息规则。"
      ]
    },
    "03": {
      role: "风属性肉盾 / 牵引控场",
      range: "风场半径 8 格；风波半径 12 格",
      interval: "风场 8 秒 / 天地归心 30 秒",
      mechanics: [
        "生命 1200，开局没有护盾；后续获得的护盾优先吸收伤害，破碎后淡绿色风屏障消失。",
        "自身不进行普通攻击。",
        "每 8 秒在脚下生成半径 8 格的圆形风场，持续 5 秒。",
        "风场以 6 格/秒牵引敌人向中心移动，敌人可用自身移速向外对抗。",
        "风场结束时爆炸，对仍处于范围内的敌人造成 50 点特殊伤害。",
        "爆炸时若鉴心仍站在自己的风场内，获得 60 点护盾。",
        "天地归心需要原地蓄力 3 秒，期间不能移动，但仍会正常受到伤害。",
        "生命高于 300 且拥有护盾时：消耗 150 生命并增加 300 护盾，随后清空全部护盾。",
        "清空护盾后向最近敌人发出可穿透、半径 12 格、速度 15 格/秒的弧形风波。",
        "风波造成等同于实际清空护盾值的特殊伤害，并将命中敌人沿风波方向击退到墙边，眩晕 1 秒。",
        "不满足护盾与生命条件时：不消耗生命，蓄力结束后获得 400 点护盾。",
        "天地归心冷却固定为 30 秒。"
      ]
    },
    "06": {
      role: "光属性场地养成 / 生命控制",
      range: "芽半径 2.5 格；藤作用于全场",
      interval: "种芽 10 秒 / 共鸣解放 15 秒",
      mechanics: [
        "生命 500、移动速度 5 格/秒，自身没有普通攻击。",
        "登场时在场地正中央种下第一颗芽；倒计时结束进入战斗时自动释放一次生命庭院：失去 100 生命，芽愈等级提升至 1。",
        "此后每 10 秒在自身脚下种下一颗芽；芽只治疗维里奈，不再对敌人造成伤害。",
        "芽没有实体、不可被索敌，也不会移动。",
        "每颗芽以自身为中心形成半径 2.5 格领域，维里奈处于范围内时每 0.05 秒恢复等同于芽愈等级的数值。",
        "芽愈等级初始为 0，每次释放生命庭院增加 1。",
        "场上芽的数量达到 5 颗时，正中央的芽生长为藤。",
        "藤本身不提供治疗；藤存续期间，维里奈每次受到治疗时，所有敌人承受等同于该次治疗量的特殊伤害，维里奈满血时同样响应治疗事件。",
        "生命庭院在倒计时结束后自动释放一次；其后场上有藤、生命不低于 160 且冷却结束时自动释放。每次失去 100 生命并使芽愈等级 +1，冷却 15 秒。"
      ]
    },
    "04": {
      role: "近战远程双武器 / 宝箱船锚",
      range: "剑半径 3 格；枪全图锁定",
      interval: "近战 1.5 秒 / 远程 2 秒 / 共鸣解放 15 秒",
      mechanics: [
        "生命 880、移动速度 10 格/秒；敌人进入半径 3 格内使用剑前刺，否则使用全图锁定手枪。",
        "近战伤害 50、冷却 1.5 秒；远程伤害 25、冷却 2 秒，弹速 12 格/秒。",
        "近战时隐藏手枪，远程时隐藏剑。",
        "每 10 秒在场地随机位置生成宝箱，存在 30 秒，场上最多同时存在 3 个；宝箱拾取范围为半径 1 格。",
        "拾取宝箱获得 45 护盾和 25 点船锚能量，并在宝箱位置召唤船锚，前摇 0.4 秒后造成 180 点椭圆范围特殊伤害，覆盖面积约 60 格。",
        "普通攻击命中获得 5 点船锚能量；小宝箱船锚命中获得 50 点，大船锚不会增加能量。",
        "船锚能量达到 100 后消耗并登上绳索，持续 8 秒；期间受到任何伤害时有 20% 概率完全闪避，仍可攻击。",
        "空中状态结束时瞬移到地图中心并保持定身，大船锚落地后恢复移动。",
        "大船锚造成 180 点椭圆范围特殊伤害，不增加船锚能量，覆盖面积约 100 格。",
        "共鸣解放持续 6 秒，移速翻倍，宝箱生成速度提升至 400%；冷却 15 秒。"
      ]
    },
    "05": {
      role: "召唤控场 / 蜃境减速",
      range: "雨伞索敌 4 格 / 炉身直径 2 格 / 水母生成半径 4 格",
      interval: "雨伞 4 秒 / 炼药炉 8 秒 / 水母普攻 2 秒 / 共鸣解放 18 秒",
      mechanics: [
        "生命 660、移动速度 3 格/秒。",
        "敌人或可索敌召唤物进入半径 4 格后，坎特蕾拉沿攻击方向丢出雨伞。",
        "雨伞保持 4 格索敌，以 2 格/秒直线飞行约 15 格，命中判定半径为 2 格；对每个接触目标最多造成 6 段、每段 10 点伤害并沿飞行方向击退。",
        "雨伞可以拦截敌方远程子弹，雨伞攻击冷却 4 秒。",
        "每 8 秒在场上随机放置一座炼药炉。炉身直径 2 格，拥有 200 点生命，可以阻挡移动，也可以被攻击。",
        "每座炉独立加热 10 秒。沸腾后每 3 秒在炉心半径 4 格内的随机位置召唤 1 只水母，持续到炉被击破。",
        "心界分界会将炉移到左半场。左侧放不下的炉会暂时封锁，屏障解除后继续工作。",
        "水母生命 25、移速 5 格/秒，具有碰撞体积且可被索敌，会自动追踪最近敌人。",
        "水母以半径 2 格进行半圆近战攻击，每次造成 20 点伤害，冷却 2 秒。",
        "雨伞每段命中、水母普攻每次命中，各施加 1 层恐惧。层数每 4 秒自然减少 1 层，叠满 15 层时清空并触发恐惧。",
        "恐惧持续 10 秒。期间目标会不规则移动，无法使用技能和共鸣解放，每次普攻有 25% 的概率打中自己。",
        "每只水母死亡时为坎特蕾拉恢复 10 点生命，并累计蜃境解锁进度。",
        "累计死亡 5 只己方水母后解锁蜃境迷梦。共鸣能量满时可以释放，开启时立即在身边召唤 3 只水母。",
        "蜃境持续 8 秒，使场上所有单位与期间后续召唤的水母移速降至 20%，敌方单位获得迷梦。",
        "迷梦单位首次受击追加 170 点伤害，并解除该单位自身的迷梦与减速。蜃境及其他单位的减速继续生效。"
      ]
    },
    "07": {
      role: "近战强化 / 腾空爆发",
      range: "初始普攻全圆 2.5 格 / 强化普攻前方半圆 6 格 / 技能半径 6 格 / 大招初始半径 10 格",
      interval: "初始普攻 2 秒 / 强化普攻 1.45 秒 / 技能切换形态时解锁 / 大招解锁后可用",
      mechanics: [
        "生命 900、移动速度 6 格/秒。",
        "初始普攻冷却 2 秒，以自身为中心对半径 2.5 格内所有敌人进行 360° 圆形横扫，造成 5 点伤害。",
        "普攻每次成功命中获得 1 格龙刃层数，最多显示 4 格；逐光定界释放时清空层数。",
        "成功命中 4 次后切换为强化普攻，身边出现三条错速环绕金龙。前摇 0.8 秒后，朝目标挥出半径 6 格的 180° 半圆斩击，对范围内每个敌人造成 65 点伤害。",
        "强化普攻成功命中 4 次后解锁大招，并直接进入可使用状态。",
        "每次切换普攻形态时解锁技能；自身停滞 1 秒，在最近敌人脚下生成半径 6 格光圈，恢复移动。",
        "1.5 秒后光柱覆盖光圈，造成 100 点特殊伤害并眩晕 2 秒，随后技能重新锁定。",
        "技能命中会使大招半径永久增加 1 格，增程效果仅在当前整场战斗中保留。",
        "大招释放时自身停滞 2 秒，随后腾空 3 秒；腾空期间不可被索敌且免疫全部伤害。",
        "腾空期间在敌人脚下生成半径 10 格以上的光圈，光圈以 2 格/秒追踪敌人。",
        "光圈锁定结束后金龙俯冲砸地，自身落在光圈中心，对范围内敌人造成 600 点特殊伤害。",
        "释放大招后重新进入锁定状态，并将强化普攻恢复为初始普攻，需要再次完成两轮四段攻击。"
      ]
    },
    "09": {
      role: "追踪普攻 / 随机场地 / 地图分界",
      range: "飞轮全图追踪；固定细竹环半径 3.4 格；蓝色障碍半径 2 格；天灯影响半径 8 格",
      interval: "普攻 2 秒 / 随机技能 7 秒 / 共鸣解放 60 秒",
      mechanics: [
        "生命 1050、移动速度 6 格/秒。",
        "每 2 秒召唤 6 枚红色环形飞轮，原地悬停 0.2 秒后以 20 格/秒追踪最近敌人；每枚命中造成 5 点伤害，且最多在场 2 秒。",
        "每 7 秒从绿、蓝、红三种场地效果中随机释放一种。",
        "绿色·翠竹环心：5 柄细竹作为固定障碍生成在施放位置，不跟随心团子移动；敌方单位撞到后改变移动方向并受到 15 点特殊伤害，该细竹随后损毁。",
        "蓝色·机枢天降：记录自身施放时的纵向轴线，持续 5 秒；每秒在上边界生成一个半径 2 格的蓝色障碍，以 12 格/秒向下移动。",
        "敌方单位撞击蓝色障碍时改变移动方向并受到 10 点特殊伤害，障碍不会因碰撞消失；心团子自身无视蓝色障碍。",
        "红色·踏月归心：在边界随机生成无实体天灯，以 6 格/秒绕当前有效地图边缘移动，绕完一整圈后消失。",
        "天灯的半径 8 格领域内，敌方单位移速降低 25%，并每 1 秒受到 15 点特殊伤害。",
        "共鸣解放「心界分界」会保留已有场地技能，立即重置随机技能冷却，并在 1 秒后生成贯穿上下边界的纵向屏障。",
        "屏障生成时，所有团子、坎特蕾拉水母与白咩等场上实体单位会被随机传送至屏障左侧；右侧区域显示禁止进入的虚线封锁特效。",
        "屏障期间所有子弹无法穿过屏障，屏障右侧的实体无法移动；所有单位撞击屏障都会反弹，包括心团子自身。",
        "屏障开启期间，心团子的随机技能间隔从 7 秒缩短为 4 秒；屏障结束后恢复 7 秒。"
      ]
    },
    "10": {
      role: "盾弓切换 / 钩锁牵引 / 雷电追击",
      range: "盾击半径 2.5 格；钩锁落击半径 4 格；千声震击半径 8 格",
      interval: "盾击 1 秒 / 弓箭 1.5 秒 / 钩锁完成后 4 秒 / 共鸣解放 60 秒",
      mechanics: [
        "1000 生命，8 格/秒移速，可独立切换男、女外观。",
        "最近敌人进入 2.5 格时造成 50 点盾击伤害，以 5 格/秒击退 10 格。否则朝目标及两侧各偏 30°发射三箭，弹速 15 格/秒，每箭 30 点伤害。",
        "钩锁以 10 格/秒飞向最近敌人，出钩时可继续移动。完成后进入 4 秒冷却。",
        "钩爪触边后等待 0.5 秒，以 12 格/秒牵引自身，到位时发射五枚 20 格/秒、各 30 点伤害的箭。钩中敌人后跟随目标 5 秒，每秒造成 25 点伤害，然后以 12 格/秒牵引，到位时对半径 4 格造成 80 点伤害。",
        "生命低于 190 时开启千声翻涌，无需共鸣能量。装填 1.5 秒后发射 50 格/秒、280 点伤害的雷箭，随后朝同一方向以 20 格/秒出钩。",
        "大招钩爪附着 0.35 秒后以 20 格/秒牵引自身，着地时对半径 8 格造成 120 点伤害，并令命中敌人停止行动 0.8 秒。",
        "着地后进入 18 秒千声翻涌，镰刀沿用湮灭团子的半径 3 格、50 点伤害与 1 秒冷却。每次攻击命中附加 10 点落雷伤害。",
        "每 2 秒重新朝最近敌人追击，成功命中后恢复之前的方向。每 1.5 秒朝最近敌人突进 2 格。",
        "每 9 秒冻结时间 1 秒并随机瞬移一次。受击时回到 0.5 秒前的位置和生命值，冷却 4.5 秒。",
        "千声翻涌结束 0.5 秒后停止移动，间隔 1 秒释放两道相反方向的全场斜斩，每道 140 点伤害。第二斩结束后恢复常规普攻、钩锁和移动。"
      ]
    },
    "sigrika": {
      role: "符文收集 / 日灵召唤 / 范围爆发",
      range: "日轮拳前方 4 格直线；裂地踢半径 3 格；强化踢半径 8 格；链刃领域半径 6 格；镰刃判定半径 1 格；巨型符文与日灵光圈半径 8 格",
      interval: "普攻 2 秒 / 技能 7 秒 / 强化技能 7 秒 / 大招 19 秒 / 日灵光圈 3 秒一枚",
      mechanics: [
        "900 生命、7 格/秒移速。登场时普攻、技能与大招全部锁定。",
        "场上始终只存在 1 枚符文；角色移动进入符文半径 1.5 格内即可收集，符文消失后立即在场地随机位置刷新一枚，累计收集 7 枚后停止刷新。",
        "符文增益：1 枚解锁普攻；2 枚解锁技能；3 枚解锁衍生普攻（与普攻同时触发）；4 枚解锁大招；5 枚技能替换为强化技能；6 枚获得日灵光圈；7 枚光圈消失时留下未解析的巨型符文。",
        "普攻：敌人进入自身半径 2 格后挥拳，对前方 4 格直线范围造成 50 点伤害，冷却 2 秒。",
        "衍生普攻：普攻命中后在被命中敌人脚下追加一次前摇 0.2 秒、半径 3 格的踢击，造成 60 点伤害并眩晕 2 秒。",
        "技能：敌人进入半径 4 格后，在其脚下展开半径 6 格、持续 6 秒的链刃领域；每 0.25 秒在领域内随机位置生成一柄镰刃，前摇 0.3 秒并高亮显示落点，落地对半径 1 格内敌人造成 15 点伤害。冷却 7 秒。",
        "强化技能：在自身脚下生成半径 8 格的巨型符文，自身站在范围内累计解析 5 秒即解析完成，随后间隔 1 秒连续爆炸两次，每次对范围内敌人造成 150 点伤害。冷却 7 秒。",
        "大招：符文达到 4 枚且共鸣能量满时可开启。下一次踢击范围扩大至半径 8 格、伤害提升 100%（120 点）；同时获得日灵辅助：滞空无法被索敌与伤害，移速提升 100%，移动改为追击最近敌人。",
        "日灵辅助期间若强化踢击范围内存在未解析完成的巨型符文（中心位于范围内），踢击会同步引爆该符文两次；强化踢击释放后日灵辅助结束，恢复开启大招前的直线移动逻辑。",
        "终极增益：符文达到 6 枚后，每 3 秒在场地随机位置展开半径 8 格的日灵光圈；圈心的日灵腾空 0.5 秒后坠落 0.5 秒，落地对范围内敌人造成 150 点伤害，休整 2 秒后重复一次，两次坠落后光圈消失。",
        "符文达到 7 枚后，日灵光圈消失时会在原地留下未解析的巨型符文。"
      ]
    }
  };

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const arenaLayer = document.createElement("canvas");
  const arenaLayerCtx = arenaLayer.getContext("2d");
  const solarisArenaFloor = new Image();
  const replayCompositionCanvas = document.createElement("canvas");
  const replayCompositionCtx = replayCompositionCanvas.getContext("2d");
  const dom = {
    rosterGrid: document.getElementById("rosterGrid"),
    rosterCount: document.getElementById("rosterCount"),
    mapSelect: document.getElementById("mapSelect"),
    multiHint: document.getElementById("multiHint"),
    rosterHint: document.getElementById("rosterHint"),
    multiCount: document.getElementById("multiCount"),
    multiBoard: document.getElementById("multiBoard"),
    matchHead: document.querySelector(".match-head"),
    configSidePanel: document.querySelector(".config-side"),
    playerName: document.getElementById("playerName"),
    enemyName: document.getElementById("enemyName"),
    playerHpBar: document.getElementById("playerHpBar"),
    enemyHpBar: document.getElementById("enemyHpBar"),
    playerHpText: document.getElementById("playerHpText"),
    enemyHpText: document.getElementById("enemyHpText"),
    playerShield: document.getElementById("playerShield"),
    enemyShield: document.getElementById("enemyShield"),
    playerShieldBar: document.getElementById("playerShieldBar"),
    enemyShieldBar: document.getElementById("enemyShieldBar"),
    playerShieldText: document.getElementById("playerShieldText"),
    enemyShieldText: document.getElementById("enemyShieldText"),
    playerScore: document.getElementById("playerScore"),
    enemyScore: document.getElementById("enemyScore"),
    roundLabel: document.getElementById("roundLabel"),
    matchState: document.getElementById("matchState"),
    timerText: document.getElementById("timerText"),
    timerOrb: document.querySelector(".timer-orb"),
    itemToggle: document.getElementById("itemToggle"),
    itemSwitchText: document.getElementById("itemSwitchText"),
    mobileItemToggle: document.getElementById("mobileItemToggle"),
    mobileItemToggleText: document.getElementById("mobileItemToggleText"),
    poolItems: document.getElementById("poolItems"),
    slowButton: document.getElementById("slowButton"),
    fastButton: document.getElementById("fastButton"),
    pauseButton: document.getElementById("pauseButton"),
    pauseOverlay: document.getElementById("pauseOverlay"),
    pauseResumeButton: document.getElementById("pauseResumeButton"),
    gameSpeedText: document.getElementById("gameSpeedText"),
    gameOverlay: document.getElementById("gameOverlay"),
    posterLineup: document.getElementById("posterLineup"),
    overlayEyebrow: document.getElementById("overlayEyebrow"),
    overlayTitle: document.getElementById("overlayTitle"),
    overlayCopy: document.getElementById("overlayCopy"),
    overlayButton: document.getElementById("overlayButton"),
    videoExportActions: document.getElementById("videoExportActions"),
    videoExportStatus: document.getElementById("videoExportStatus"),
    overlayHint: document.getElementById("overlayHint"),
    fightButton: document.getElementById("fightButton"),
    restartButton: document.getElementById("restartButton"),
    countdown: document.getElementById("countdown"),
    announcement: document.getElementById("announcement"),
    comboBadge: document.getElementById("comboBadge"),
    comboValue: document.getElementById("comboValue"),
    battleStatus: document.getElementById("battleStatus"),
    statusDot: document.getElementById("statusDot"),
    playerEnergyBar: document.getElementById("playerEnergyBar"),
    enemyEnergyBar: document.getElementById("enemyEnergyBar"),
    playerEnergyText: document.getElementById("playerEnergyText"),
    enemyEnergyText: document.getElementById("enemyEnergyText"),
    playerSpecialGauge: document.getElementById("playerSpecialGauge"),
    enemySpecialGauge: document.getElementById("enemySpecialGauge"),
    playerSpecialLabel: document.getElementById("playerSpecialLabel"),
    enemySpecialLabel: document.getElementById("enemySpecialLabel"),
    playerSpecialText: document.getElementById("playerSpecialText"),
    enemySpecialText: document.getElementById("enemySpecialText"),
    playerAbyssGauge: document.getElementById("playerAbyssGauge"),
    enemyAbyssGauge: document.getElementById("enemyAbyssGauge"),
    playerAbyssText: document.getElementById("playerAbyssText"),
    enemyAbyssText: document.getElementById("enemyAbyssText"),
    playerBrantGauge: document.getElementById("playerBrantGauge"),
    enemyBrantGauge: document.getElementById("enemyBrantGauge"),
    playerBrantText: document.getElementById("playerBrantText"),
    enemyBrantText: document.getElementById("enemyBrantText"),
    abilityButton: document.getElementById("abilityButton"),
    abilityKey: document.getElementById("abilityKey"),
    abilityLabel: document.getElementById("abilityLabel"),
    durationInput: document.getElementById("durationInput"),
    footerSettings: document.getElementById("footerSettings"),
    replayButton: document.getElementById("replayButton"),
    replayCount: document.getElementById("replayCount"),
    replayDialog: document.getElementById("replayDialog"),
    autoReplayToggle: document.getElementById("autoReplayToggle"),
    autoReplayText: document.getElementById("autoReplayText"),
    replayClose: document.getElementById("replayClose"),
    replayList: document.getElementById("replayList"),
    replayVideo: document.getElementById("replayVideo"),
    replayEmpty: document.getElementById("replayEmpty"),
    replayInfo: document.getElementById("replayInfo"),
    replayInfoTitle: document.getElementById("replayInfoTitle"),
    replayInfoDetail: document.getElementById("replayInfoDetail"),
    replayDownload: document.getElementById("replayDownload"),
    soundButton: document.getElementById("soundButton"),
    shuffleButton: document.getElementById("shuffleButton"),
    archiveButton: document.getElementById("archiveButton"),
    fighterArchive: document.getElementById("fighterArchive"),
    archiveClose: document.getElementById("archiveClose"),
    archiveList: document.getElementById("archiveList"),
    archiveDetail: document.getElementById("archiveDetail"),
    showcaseButton: document.getElementById("showcaseButton"),
    fighterShowcase: document.getElementById("fighterShowcase"),
    showcaseClose: document.getElementById("showcaseClose"),
    showcasePrev: document.getElementById("showcasePrev"),
    showcaseNext: document.getElementById("showcaseNext"),
    showcaseIndex: document.getElementById("showcaseIndex"),
    showcaseStage: document.getElementById("showcaseStage"),
    showcaseProfile: document.getElementById("showcaseProfile"),
    showcaseRoster: document.getElementById("showcaseRoster"),
    showcaseTrainingConsole: document.getElementById("showcaseTrainingConsole"),
    showcaseTrainingName: document.getElementById("showcaseTrainingName"),
    showcaseTrainingReadout: document.getElementById("showcaseTrainingReadout"),
    trainingAttack: document.querySelector("[data-training-action='attack']"),
    trainingSkill: document.querySelector("[data-training-action='skill']"),
    trainingUltimate: document.querySelector("[data-training-action='ultimate']"),
    showcaseTrainingHint: document.getElementById("showcaseTrainingHint"),
    showcaseTrainingSpeed: document.getElementById("showcaseTrainingSpeed"),
    chosenFighter: document.getElementById("chosenFighter"),
    chosenOrb: document.getElementById("chosenOrb"),
    chosenElement: document.getElementById("chosenElement"),
    chosenName: document.getElementById("chosenName"),
    chosenTagline: document.getElementById("chosenTagline"),
    powerStat: document.getElementById("powerStat"),
    speedStat: document.getElementById("speedStat"),
    hpStat: document.getElementById("hpStat"),
    powerValue: document.getElementById("powerValue"),
    speedValue: document.getElementById("speedValue"),
    hpValue: document.getElementById("hpValue"),
    skillGlyph: document.getElementById("skillGlyph"),
    skillName: document.getElementById("skillName"),
    skillDesc: document.getElementById("skillDesc"),
    enemyDot: document.getElementById("enemyDot"),
    enemyPreviewName: document.getElementById("enemyPreviewName"),
    enemyPreviewTag: document.getElementById("enemyPreviewTag"),
    battleLog: document.getElementById("battleLog"),
    liveBadge: document.getElementById("liveBadge"),
    playerMini: document.getElementById("playerMini"),
    enemyMini: document.getElementById("enemyMini"),
    controlCopy: document.getElementById("controlCopy"),
    keyGuide: document.getElementById("keyGuide"),
    touchPad: document.getElementById("touchPad"),
    screenReaderStatus: document.getElementById("screenReaderStatus")
  };

  let selectedId = "kakarot-test";
  let enemyId = "anko-test";
  let configSide = "left";
  let archiveSelectedId = "kakarot-test";
  let showcaseSelectedId = "kakarot-test";
  const WANDERER_FORM_IDS = new Set(["01", "02", "08", "10"]);
  const wandererForms = Object.fromEntries([...WANDERER_FORM_IDS].map((id) => [id, "male"]));
  try {
    const savedForms = JSON.parse(localStorage.getItem("solaris-wanderer-forms") || "null");
    WANDERER_FORM_IDS.forEach((id) => {
      if (savedForms?.[id] === "female" || savedForms?.[id] === "male") wandererForms[id] = savedForms[id];
    });
  } catch {
    // Local file privacy modes can disable storage; defaults still apply.
  }
  let mode = "watch";
  let state = "idle";
  let player = null;
  let enemy = null;
  let multiFighters = [];
  const multiIds = FIGHTERS.map((fighter) => fighter.id);
  let score = [0, 0];
  let round = 1;
  let roundSeconds = DEFAULT_ROUND_SECONDS;
  let battleTimer = DEFAULT_ROUND_SECONDS;
  let countdownClock = 0;
  let countdownBeat = 4;
  let replayCountdownText = "";
  let replayCountdownUntil = 0;
  let showcaseTrainingActive = false;
  let showcaseTrainingAuto = true;
  let showcaseTrainingClock = 0;
  let showcaseTrainingAutoStep = 0;
  let showcaseTrainingReadoutClock = 0;
  let showcaseTrainingDamage = 0;
  let showcaseTrainingFighterId = "kakarot-test";
  let showcaseTrainingSavedSpeed = 1;
  let showcaseTrainingSavedMode = "watch";
  let showcaseTrainingManualInput = false;
  let roundEndTimer = 0;
  let pickupTimer = 3;
  let ambientTimer = 0;
  let lastFrame = performance.now();
  let arenaLoopActive = false;
  let visualTime = 0;
  const videoCamera = {
    x: ARENA_SIZE / 2,
    y: ARENA_SIZE / 2,
    zoom: 1,
    targetX: ARENA_SIZE / 2,
    targetY: ARENA_SIZE / 2,
    targetZoom: 1
  };
  let videoWideShotTimer = 0;
  let videoExportArmed = false;
  let videoExportFps = 60;
  let openingRoundFighter = null;
  let soundEnabled = true;
  let arenaItemsEnabled = false;
  let gameSpeedIndex = 3;
  let gameSpeed = 1;
  let manualPaused = false;
  let audioContext = null;
  let audioMixNode = null;
  let bladeNoiseBuffer = null;
  let screenShake = 0;
  let collisionLock = 0;
  let timeStopOwner = null;
  let timeStopTimer = 0;
  let announcementTimer = 0;
  let combo = { side: -1, count: 0, timer: 0 };
  let particles = [];
  let effects = [];
  let projectiles = [];
  let craters = [];
  let blackSlams = [];
  let aemeathGroundAttacks = [];
  let summonUnits = [];
  let timeVortices = [];
  let vortexSequence = 0;
  let windFields = [];
  let windWaves = [];
  const windPushVisuals = new Map();
  let windSequence = 0;
  let verinaPlants = [];
  let verinaPlantSequence = 0;
  let brantChests = [];
  let brantAnchors = [];
  let brantSequence = 0;
  let cantarellaJellies = [];
  let cantarellaCauldrons = [];
  let cantarellaUmbrellas = [];
  let cantarellaSequence = 0;
  let jinhsiSkills = [];
  let jinhsiUltimates = [];
  let jinhsiSequence = 0;
  let heartBamboos = [];
  let heartBlueLines = [];
  let heartBlueObstacles = [];
  let heartLanterns = [];
  let heartBarriers = [];
  let heartSequence = 0;
  let sigrikaRunes = [];
  let sigrikaFields = [];
  let sigrikaGiantRunes = [];
  let sigrikaSuns = [];
  let sigrikaKicks = [];
  let sigrikaSequence = 0;
  const sigrikaSpiritPortraits = new Map();
  const jinhsiMatchRangeBonuses = new Map();
  let pickups = [];
  let floatingTexts = [];
  const voiceJobs = [];
  let activeVoiceJob = null;
  let activeVoiceEntry = null;
  const activeAttackVoices = new Map();
  const attackVoiceBuffers = new Map();
  const voiceSequenceLabels = {
    intro: "出场", ultimate: "共鸣解放", deathSentence: "死告",
    brantAnchor: "大船锚", death: "战败", victory: "胜利"
  };
  function liberationLabel(template) {
    return ["kakarot-test", "anko-test", "03"].includes(template.id) ? template.ability : voiceSequenceLabels.ultimate;
  }
  const voiceTriggerTimes = new Map();
  const VOICE_REPEAT_COOLDOWN_MS = 3000;
  const REPLAY_LIMIT = 3;
  const REPLAY_DB_NAME = "solaris-dango-replays";
  const REPLAY_DB_STORE = "replays";
  const REPLAY_RENDER_FPS = 45;
  const VIDEO_EXPORT_WIDTH = 1920;
  const VIDEO_EXPORT_HEIGHT = 1080;
  const replayRecords = [];
  let activeReplaySession = null;
  let selectedReplayId = null;
  let replayStatusMessage = "";
  let replayStartGeneration = 0;
  let autoReplayEnabled = false;
  try {
    autoReplayEnabled = localStorage.getItem("solaris-auto-replay") === "on";
  } catch {
    // Playback recording remains enabled when storage is unavailable.
  }
  let voicePauseActive = false;
  let voiceFocusFighter = null;
  let voiceCameraMix = 0;
  let voiceEntryStartedAt = 0;
  let roundResultVoicePending = false;
  let multiResultVoicePending = false;
  let lastRoundFinishReason = "KO";
  let lastHudRefreshAt = -Infinity;
  let multiBoardRows = [];
  const hudPortraits = new WeakMap();
  const aemeathResourceDisplays = new WeakMap();
  const GAME_SPEEDS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
  const keys = Object.create(null);
  const touchDirection = { up: false, down: false, left: false, right: false };
  const fighterPortraits = new Map();
  const summonPortraits = new Map();
  const weaponPortraits = new Map();
  const knifePortraits = new Map();
  const aeroEffectPortraits = new Map();

  const random = (min, max) => min + Math.random() * (max - min);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const targetHitRadius = (target, normalRadius = 0) => target.isCauldron ? target.r : normalRadius;
  function canvasImageSource(path) {
    if (location.protocol !== "file:") return path;
    return window.SOLARIS_CANVAS_IMAGE_DATA?.[path.split("?", 1)[0]] || path;
  }
  function templateById(id) {
    const fighter = FIGHTERS.find((item) => item.id === id) || FIGHTERS[0];
    if (!WANDERER_FORM_IDS.has(fighter.id)) return fighter;
    const gender = wandererForms[fighter.id] || "male";
    const female = gender === "female";
    return {
      ...fighter,
      image: female ? fighter.femaleImage : fighter.image,
      altImage: female ? (fighter.femaleAltImage || fighter.femaleImage) : fighter.altImage,
      portraitKey: `${fighter.id}:${gender}`,
      altPortraitKey: `${fighter.id}:${gender}:alt`,
      formGender: gender
    };
  }
  const voiceOrderOf = (fighter) => Number(fighter?.template?.voiceOrder ?? fighter?.voiceOrder ?? Number.MAX_SAFE_INTEGER);
  const sortFightersByVoiceOrder = (fighters) => [...fighters].sort((a, b) => voiceOrderOf(a) - voiceOrderOf(b));
  const formatNumber = (value) => Math.max(0, Math.round(value)).toLocaleString("zh-CN");
  const getConfigId = () => mode === "multi" || configSide === "left" ? selectedId : enemyId;
  const getActiveFighters = () => mode === "multi" ? multiFighters : [player, enemy].filter(Boolean);
  const getDamageableUnits = () => [
    ...getActiveFighters().filter((fighter) => fighter && fighter.hp > 0 && !fighter.jinhsiAirborne && !fighter.sigrikaAirborne),
    ...cantarellaJellies.filter((unit) => unit.hp > 0),
    ...cantarellaCauldrons.filter((unit) => unit.hp > 0 && !unit.sealed)
  ];

  function nearestOpponent(fighter) {
    let nearest = null;
    let bestDistance = Infinity;
    for (const candidate of getDamageableUnits()) {
      if (candidate === fighter || candidate.hp <= 0 || candidate.side === fighter.side) continue;
      const separation = distance(fighter, candidate) - targetHitRadius(candidate);
      if (separation < bestDistance) {
        nearest = candidate;
        bestDistance = separation;
      }
    }
    return nearest;
  }

  function seededEnemyOptions() {
    return FIGHTERS.filter((fighter) => fighter.id !== selectedId);
  }

  function makeFighter(template, side, overrides = {}) {
    loadFighterPortrait(template);
    const spawnLeft = side === 0;
    const angle = random(0, Math.PI * 2);
    const moveSpeed = template.speed * CELL_SIZE;
    const spawnInset = Math.min(5.5, MAP_SIZE * 0.22);
    return {
      template,
      side,
      x: BOUNDARY + CELL_SIZE * (spawnLeft ? spawnInset : MAP_SIZE - spawnInset),
      y: BOUNDARY + CELL_SIZE * (spawnLeft ? MAP_SIZE - spawnInset : spawnInset),
      vx: Math.cos(angle) * moveSpeed,
      vy: Math.sin(angle) * moveSpeed,
      moveSpeed,
      r: template.radius,
      hp: template.hp,
      maxHp: template.hp,
      aemeath: template.id === "aemeath" ? {
        form: "human", tier: 0, sync: 0, skillClock: template.skillCooldown,
        brake: 0, wallHits: 0, wallContacts: 0, hold: null, cast: null, wingVolley: null, finisherUsed: false, reviveRemaining: 0
      } : null,
      energy: 0,
      specialEnergy: 0,
      deathSentenceClock: 0,
      fullEnergyTime: 0,
      abilityCooldown: template.id === "08" || template.conductive ? 0 : 1.6,
      ultimateCooldown: 0,
      attackClock: random(0.55, 1.35),
      blackSlamClock: template.blackSlamClock || 0,
      flash: 0,
      freeze: 0,
      burn: 0,
      burnTick: 0,
      shield: template.startingShield || 0,
      maxShield: Math.max(template.startingShield || 0, template.alternateShield || 0, 1),
      skillClock: template.skillCooldown || 0,
      verinaSlowTimer: 0,
      verinaHealLevel: 0,
      verinaInitialUltimateUsed: false,
      brantSpecialEnergy: 0,
      brantUltimateTimer: 0,
      brantAirborneTimer: 0,
      brantBigAnchorLock: false,
      brantBigAnchorResumeX: 0,
      brantBigAnchorResumeY: 0,
      brantChestClock: template.brantChestInterval || 0,
      brantMeleeMode: false,
      brantAimAngle: 0,
      cantarellaCauldronCooldown: template.cauldronCooldown || 0,
      cantarellaJellyDeaths: 0,
      cantarellaMirageTimer: 0,
      cantarellaMirageOwner: null,
      cantarellaSlowTimer: 0,
      cantarellaDreamed: false,
      cantarellaPoisonStacks: 0,
      cantarellaFear: null,
      jinhsiAttackCount: 0,
      jinhsiEmpowered: false,
      jinhsiUltimateUnlocked: false,
      jinhsiRangeBonus: 0,
      jinhsiSkillUnlocked: false,
      jinhsiUltimatePhase: "idle",
      jinhsiAirborne: false,
      jinhsiAttackAngle: 0,
      jinhsiAttackWindup: 0,
      jinhsiWindupTarget: null,
      jinhsiSwingTime: 0,
      jinhsiSwingEmpowered: false,
      jinhsiSwingMode: "idle",
      heartBarrierWindup: 0,
      heartBarrierPending: false,
      heartLanternSlow: 0,
      heartLanternSlowTimer: 0,
      voiceUltimatePending: false,
      voiceDeathSentencePending: false,
      deathVoicePlayed: false,
      charge: null,
      knockback: null,
      frenzy: 0,
      overclock: 0,
      paralyzed: 0,
      paralyzeTick: 0,
      stunned: 0,
      tilt: 0,
      blink: 0,
      weaponSwing: 0,
      weaponSwingMax: 0.42,
      thrustTime: 0,
      thrustAngle: 0,
      knifeCount: 0,
      knifeAngle: 0,
      knifeHitLocks: [],
      wandererDamageBonus: 0,
      wandererRangeBonus: 0,
      wandererFirstPipBuffAwarded: false,
      wandererHistoryClock: 0,
      wandererHistory: [],
      timeForceTimer: 0,
      timeSlowTimer: 0,
      abyssForm: false,
      abyssEnergy: 0,
      abyssHitsTaken: 0,
      abyssHoming: false,
      abyssHomingCooldown: 0,
      abyssSavedVx: 0,
      abyssSavedVy: 0,
      abyssScytheSwing: 0,
      sigrikaRunes: 0,
      sigrikaSunClock: 0,
      sigrikaSunAssist: false,
      sigrikaAirborne: false,
      sigrikaAssistTimer: 0,
      sigrikaSavedVx: 0,
      sigrikaSavedVy: 0,
      sigrikaPunchSwing: 0,
      aeroWind: 0,
      aeroWindUnlockTimer: 0,
      aeroUltimateTimer: 0,
      aeroStrikeClock: 0,
      aeroOrbitDirection: 1,
      aeroOrbitWallContact: false,
      aeroWaitingForTarget: false,
      aeroAirTimer: 0,
      aeroAirSecondClock: 0,
      aeroAirResumeX: 1,
      aeroAirResumeY: 0,
      aeroDashClock: template.aeroDashCooldown || 0,
      aeroDashTimer: 0,
      aeroDashAngle: 0,
      aeroDashSpeed: template.aeroDashSpeed || 0,
      aeroDashDamage: 0,
      aeroDashHitIds: null,
      aeroDashTrail: null,
      conductive: template.conductive ? {
        phase: "normal",
        timer: 0,
        hook: null,
        hookCooldown: 0,
        aim: angle,
        weapon: "bow",
        rewindCooldown: 0,
        chaseClock: 0,
        chaseHeading: null,
        freezeClock: 0,
        dashClock: 0,
        dash: null
      } : null,
      vortexLockTimer: 0,
      vortexLockId: null,
      vortexImmunity: new Map(),
      vortexImmunityTimer: 0,
      timeStopTeleportClock: 0,
      trail: [],
      trailClock: 0,
      aiClock: 0,
      aiOffset: random(-1.6, 1.6),
      lastImpact: 0,
      frozenFlash: 0,
      dash: 0,
      inContact: false,
      contactTime: 0,
      contactFxClock: 0,
      horned: false,
      ...overrides
    };
  }

  function preparePreview() {
    const chosen = templateById(selectedId);
    const rival = templateById(enemyId);
    if (state === "idle") renderReadyLineup();
    player = makeFighter(chosen, 0, {
      x: 228,
      y: 430,
      vx: 0,
      vy: 0
    });
    enemy = makeFighter(rival, 1, {
      x: ARENA_SIZE - 228,
      y: 290,
      vx: 0,
      vy: 0
    });
    updateHud();
  }

  function renderPosterLineup(fighters, layout) {
    const lineup = dom.posterLineup;
    lineup.dataset.layout = layout;
    const portraits = fighters.map((fighter) => {
      const slot = document.createElement("span");
      slot.className = "poster-fighter";
      if (fighter.image) {
        const portrait = document.createElement("img");
        portrait.fetchPriority = "high";
        portrait.src = fighter.image;
        portrait.alt = "";
        slot.append(portrait);
      } else {
        slot.textContent = fighter.symbol;
      }
      return slot;
    });
    if (layout === "duel") {
      const versus = document.createElement("b");
      versus.className = "poster-versus";
      versus.textContent = "VS";
      portraits.splice(1, 0, versus);
    }
    lineup.replaceChildren(...portraits);
  }

  function renderReadyLineup() {
    const group = mode === "multi";
    const ids = group ? multiIds : [selectedId, enemyId];
    renderPosterLineup(ids.map(templateById), group ? "group" : "duel");
  }

  function createRoster() {
    FIGHTERS.forEach((fighter) => {
      const visual = templateById(fighter.id);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `fighter-card${fighter.placeholder ? " is-placeholder" : ""}${visual.image ? " has-portrait" : ""}`;
      button.dataset.fighterId = fighter.id;
      button.dataset.voiceOrder = String(fighter.voiceOrder);
      button.setAttribute("role", "option");
      button.setAttribute("aria-label", fighter.name);
      button.title = fighter.name;
      button.setAttribute("aria-selected", String(fighter.id === getConfigId()));
      button.style.setProperty("--ball-color", fighter.color);
      button.innerHTML = `
        <span class="card-orb${visual.image ? " has-image" : ""}" aria-hidden="true">
          ${visual.image
            ? `<img class="card-portrait" src="${visual.image}" alt="" loading="lazy" decoding="async">`
            : `<span>${fighter.symbol}</span>`}
        </span>
        <strong>${fighter.name.startsWith("漂泊者·") ? fighter.name.replace(/团子$/, "") : fighter.name}</strong>
        <small>${fighter.element.split(" · ")[1] || fighter.element}</small>
      `;
      button.addEventListener("click", () => selectFighter(fighter.id));
      dom.rosterGrid.appendChild(button);
    });
    dom.rosterCount.textContent = String(FIGHTERS.length).padStart(2, "0");
  }

  function syncWandererFormState() {
    document.querySelectorAll("[data-wanderer-form]").forEach((button) => {
      const fighterId = button.dataset.wandererForm;
      const active = wandererForms[fighterId] === button.dataset.gender;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      button.disabled = false;
    });
    WANDERER_FORM_IDS.forEach((fighterId) => {
      const fighter = templateById(fighterId);
      const card = dom.rosterGrid.querySelector(`[data-fighter-id="${fighterId}"]`);
      if (!card) return;
      const portrait = card.querySelector(".card-portrait");
      if (portrait && portrait.getAttribute("src") !== fighter.image) portrait.src = fighter.image;
      const archiveButton = dom.archiveList.querySelector(`[data-fighter-id="${fighterId}"]`);
      const archivePortrait = archiveButton?.querySelector("img");
      if (archivePortrait && archivePortrait.getAttribute("src") !== fighter.image) archivePortrait.src = fighter.image;
      const showcaseCard = dom.showcaseRoster?.querySelector(`[data-showcase-id="${fighterId}"]`);
      const showcasePortrait = showcaseCard?.querySelector("img");
      if (showcasePortrait && showcasePortrait.getAttribute("src") !== fighter.image) showcasePortrait.src = fighter.image;
    });
    if (dom.fighterShowcase?.open) renderShowcase(false);
  }

  function setWandererForm(fighterId, gender) {
    if (!WANDERER_FORM_IDS.has(fighterId)) return;
    if (gender !== "male" && gender !== "female") return;
    wandererForms[fighterId] = gender;
    try {
      localStorage.setItem("solaris-wanderer-forms", JSON.stringify(wandererForms));
    } catch {
      // Persistence is optional.
    }
    [player, enemy, ...multiFighters].forEach((fighter) => {
      if (!fighter || !WANDERER_FORM_IDS.has(fighter.template?.id)) return;
      const visual = templateById(fighter.template.id);
      loadFighterPortrait(visual);
      if (state !== "idle") loadBattleArtwork(visual);
      fighter.template = {
        ...fighter.template,
        image: visual.image,
        altImage: visual.altImage,
        portraitKey: visual.portraitKey,
        altPortraitKey: visual.altPortraitKey,
        formGender: visual.formGender
      };
    });
    syncWandererFormState();
    syncRosterSelection();
    updateChosenPanel();
    if (state === "idle" || state === "matchEnd") preparePreview();
    else updateHud(true);
    if (mode === "multi") renderMultiSetupBoard();
    if (dom.fighterArchive.open) renderArchive();
    playSound("select");
  }

  function selectFighter(id) {
    if (mode === "multi") {
      const index = multiIds.indexOf(id);
      if (index >= 0) {
        if (multiIds.length <= 2) return;
        multiIds.splice(index, 1);
        if (selectedId === id) selectedId = multiIds[0];
      } else {
        multiIds.push(id);
        selectedId = id;
      }
    } else if (configSide === "left") {
      selectedId = id;
    } else {
      enemyId = id;
    }
    syncRosterSelection();
    updateChosenPanel();
    if (state === "idle" || state === "matchEnd") {
      preparePreview();
      if (state === "matchEnd" || mode === "multi") showSelectOverlay();
    }
    playSound("select");
  }

  function syncRosterSelection() {
    const activeId = getConfigId();
    const otherId = configSide === "left" ? enemyId : selectedId;
    document.querySelectorAll(".fighter-card").forEach((card) => {
      const fighterId = card.dataset.fighterId;
      const multiSelected = mode === "multi" && multiIds.includes(fighterId);
      card.classList.toggle("is-selected", mode === "multi" ? multiSelected : fighterId === activeId);
      card.classList.toggle("is-opponent", mode !== "multi" && fighterId === otherId && fighterId !== activeId);
      card.dataset.otherSide = configSide === "left" ? "右侧" : "左侧";
      card.setAttribute("aria-selected", String(mode === "multi" ? multiSelected : fighterId === activeId));
    });
    dom.multiHint.hidden = mode !== "multi";
    dom.multiCount.textContent = String(multiIds.length);
    document.querySelectorAll("[data-config-side]").forEach((button) => {
      const active = button.dataset.configSide === configSide;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      button.disabled = mode === "multi" || (mode === "play" && button.dataset.configSide === "right");
    });
  }

  function setConfigSide(side) {
    if (mode === "multi" || (mode === "play" && side === "right")) return;
    configSide = side;
    syncRosterSelection();
    updateChosenPanel();
    playSound("select");
  }

  function updateChosenPanel() {
    const fighter = templateById(getConfigId());
    const rivalId = mode === "multi"
      ? multiIds.find((id) => id !== getConfigId()) || selectedId
      : configSide === "left" ? enemyId : selectedId;
    const rival = templateById(rivalId);
    dom.chosenFighter.style.setProperty("--chosen-color", fighter.color);
    dom.chosenOrb.style.setProperty("--chosen-color", fighter.color);
    dom.chosenOrb.classList.toggle("has-image", Boolean(fighter.image));
    if (fighter.image) dom.chosenOrb.style.setProperty("--portrait", `url("${fighter.image}")`);
    dom.chosenOrb.querySelector("span").textContent = fighter.symbol;
    dom.chosenElement.textContent = fighter.element;
    dom.chosenName.textContent = fighter.name;
    dom.chosenTagline.textContent = fighter.tagline;
    dom.powerStat.style.width = `${fighter.stats.power}%`;
    dom.speedStat.style.width = `${fighter.stats.speed}%`;
    dom.hpStat.style.width = `${fighter.stats.hp}%`;
    dom.powerValue.textContent = fighter.display.attack;
    dom.speedValue.textContent = fighter.display.speed;
    dom.hpValue.textContent = fighter.display.hp;
    dom.skillGlyph.textContent = fighter.abilityIcon;
    dom.skillName.textContent = fighter.ability;
    dom.skillDesc.textContent = fighter.abilityDesc;
    dom.enemyDot.style.setProperty("--enemy-color", rival.color);
    dom.enemyPreviewName.textContent = rival.name;
    dom.enemyPreviewTag.textContent = rival.tagline;
    const leftFighter = templateById(selectedId);
    const rightFighter = templateById(enemyId);
    updateHudPortrait(dom.playerMini, leftFighter, leftFighter.image);
    updateHudPortrait(dom.enemyMini, rightFighter, rightFighter.image);
    updateAbilityControlLabel();
  }

  function updateAbilityControlLabel() {
    const fighter = templateById(getConfigId());
    if (mode === "multi") {
      dom.abilityKey.textContent = "AUTO";
      dom.abilityLabel.textContent = "混战";
      dom.abilityButton.title = "多团混战中自动释放";
      return;
    }
    if (fighter.transformThreshold) {
      dom.abilityKey.textContent = "被动";
      dom.abilityLabel.textContent = fighter.ability;
      dom.abilityButton.title = `生命低于 400 时自动开启${fighter.ability}，进入羊角形态`;
      return;
    }
    if (fighter.id === "aemeath") {
      dom.abilityKey.textContent = "AUTO";
      dom.abilityLabel.textContent = fighter.ability;
      dom.abilityButton.title = "人形阵亡后自动复活。机兵同步率满 100 后蓄力，召唤拉海洛挥剑砸向场地中央。";
      return;
    }
    if (fighter.id === "03") {
      dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
      dom.abilityLabel.textContent = fighter.ability;
      dom.abilityButton.title = `共鸣能量满后蓄力 3 秒并释放${fighter.ability}`;
      return;
    }
    if (fighter.id === "06") {
      dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
      dom.abilityLabel.textContent = "生命庭院";
      dom.abilityButton.title = "场上存在藤且共鸣能量满后释放";
      return;
    }
    if (fighter.id === "04") {
      dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
      dom.abilityLabel.textContent = "船长狂想";
      dom.abilityButton.title = "共鸣能量满后获得双倍移速和宝箱加速";
      return;
    }
    if (fighter.id === "05") {
      dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
      dom.abilityLabel.textContent = "蜃境迷梦";
      dom.abilityButton.title = `累计死亡 ${fighter.jellyDeathsToUnlock} 只己方水母后，共鸣能量满时可开启蜃境并召唤 ${fighter.mirageJellyCount} 只水母`;
      return;
    }
    if (fighter.id === "07") {
      dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
      dom.abilityLabel.textContent = "天光龙吟";
      dom.abilityButton.title = "强化普攻命中 4 次后解锁，释放后重新锁定";
      return;
    }
    if (fighter.id === "08") {
      dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
      dom.abilityLabel.textContent = "飘渺无相";
      dom.abilityButton.title = "共鸣能量满且冷却就绪时开启，持续 15 秒";
      return;
    }
    if (fighter.conductive) {
      dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
      dom.abilityLabel.textContent = fighter.ability;
      dom.abilityButton.title = "生命低于 190 且冷却就绪时开启";
      return;
    }
    if (fighter.ultimateType === "autoThreshold") {
      dom.abilityKey.textContent = "AUTO";
      dom.abilityLabel.textContent = fighter.ability;
      dom.abilityButton.title = `生命低于 600 且冷却就绪时自动开启${fighter.ability}`;
      return;
    }
    // 这里可能收到战斗实例，也可能收到角色模板（角色面板），两者都要能安全取值。
    const labelTemplate = fighter.template || fighter;
    if (labelTemplate.ultimateType === "abyssBurst") {
      dom.abilityKey.textContent = "AUTO";
      dom.abilityLabel.textContent = labelTemplate.ability;
      dom.abilityButton.title = labelTemplate.abilityDesc;
      return;
    }
    if (
      labelTemplate.ultimateType === "sigrikaSun"
      && Number.isFinite(fighter.sigrikaRunes)
      && fighter.sigrikaRunes < 4
    ) {
      dom.abilityKey.textContent = "E";
      dom.abilityLabel.textContent = "需 4 枚符文";
      dom.abilityButton.title = "收集 4 枚符文并蓄满共鸣能量后才能释放";
      return;
    }
    dom.abilityKey.textContent = mode === "play" ? "E" : "AUTO";
    dom.abilityLabel.textContent = mode === "play" ? "共鸣解放" : "自动解放";
    dom.abilityButton.title = "共鸣能量满后释放共鸣解放";
  }

  function shuffleEnemy() {
    if (mode === "multi") return;
    const options = seededEnemyOptions();
    const currentIndex = options.findIndex((fighter) => fighter.id === enemyId);
    let nextIndex = Math.floor(Math.random() * options.length);
    if (options.length > 1 && nextIndex === currentIndex) {
      nextIndex = (nextIndex + 1) % options.length;
    }
    enemyId = options[nextIndex].id;
    syncRosterSelection();
    updateChosenPanel();
    if (state === "idle" || state === "matchEnd") {
      preparePreview();
    }
    playSound("select");
  }

  function setMode(nextMode) {
    if (showcaseTrainingActive) finishShowcaseTraining(false);
    cancelVoicePlayback();
    if (nextMode !== "video") attackVoiceBuffers.clear();
    discardReplayRecording("切换模式，当前录制已取消。");
    mode = nextMode;
    if (mode === "play" || mode === "multi") configSide = "left";
    if (mode !== "video") resetVideoCamera();
    if (mode !== "video") {
      videoExportArmed = false;
      dom.videoExportActions.hidden = true;
    }
    document.querySelectorAll(".mode-button").forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const touchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    dom.keyGuide.hidden = mode !== "play";
    dom.touchPad.hidden = !(mode === "play" && touchDevice);
    dom.matchHead.hidden = mode === "multi";
    dom.multiBoard.hidden = mode !== "multi";
    dom.configSidePanel.hidden = mode === "multi";
    dom.rosterHint.hidden = mode === "multi";
    dom.rosterHint.textContent = mode === "play" ? "点选你要操控的左侧团子。" : "选择一侧，再点选该侧的出战团子。";
    dom.shuffleButton.disabled = mode === "multi";
    document.querySelectorAll("[data-config-side]").forEach((button) => {
      button.disabled = mode === "multi" || (mode === "play" && button.dataset.configSide === "right");
    });
    if (mode === "multi") {
      dom.controlCopy.innerHTML = `
        <span class="control-kicker">多团混战</span>
        <p>点击角色牌调整参战阵容，至少保留两只团子。混战为全自动运行。</p>
      `;
      dom.abilityKey.textContent = "AUTO";
      dom.abilityLabel.textContent = "自动混战";
    } else if (mode === "watch") {
      dom.controlCopy.innerHTML = `
        <span class="control-kicker">观战模式</span>
        <p>开局随机确定方向，全程直线移动，只在相互碰撞或触边后改变方向。</p>
      `;
      dom.abilityKey.textContent = "AUTO";
      dom.abilityLabel.textContent = "自动解放";
    } else if (mode === "video") {
      dom.controlCopy.innerHTML = `
        <span class="control-kicker">录视频模式</span>
        <p>自动对战与动态镜头跟随。普通移动时靠近双方，碰撞和爆炸时自动拉远到双团同框。</p>
      `;
      dom.abilityKey.textContent = "AUTO";
      dom.abilityLabel.textContent = "自动解放";
      resetVideoCamera();
      dom.videoExportActions.hidden = false;
      dom.videoExportStatus.textContent = replayRecordingSupported()
        ? "每局结束后自动下载 MP4（不兼容时回退 WebM）"
        : "当前浏览器不支持视频录制";
      document.querySelectorAll("[data-video-export-fps]").forEach((button) => {
        button.disabled = !replayRecordingSupported();
      });
    } else {
      dom.controlCopy.innerHTML = `
        <span class="control-kicker">亲自挑战</span>
        <p>你控制左边的团子。撞击对手和地图边缘可积累共鸣能量，满后释放共鸣解放。</p>
      `;
      dom.abilityKey.textContent = "E";
      dom.abilityLabel.textContent = "共鸣解放";
    }
    if (state !== "idle") {
      state = "idle";
    }
    preparePreview();
    syncRosterSelection();
    updateChosenPanel();
    updateAbilityControlLabel();
    if (mode === "multi") renderMultiSetupBoard();
    if (state === "idle" || state === "matchEnd") showSelectOverlay();
  }

  function syncPauseControl() {
    wakeArenaLoop();
    const canPause = (state === "playing" || state === "countdown") && !voicePauseActive && openingRoundFighter !== player;
    dom.pauseButton.disabled = !canPause;
    dom.pauseButton.textContent = manualPaused ? "继续" : "暂停";
    dom.pauseButton.setAttribute("aria-pressed", String(manualPaused));
    dom.pauseButton.setAttribute("aria-label", manualPaused ? "继续对局" : "暂停对局");
    dom.pauseOverlay.hidden = !manualPaused;
  }

  function setManualPaused(paused) {
    if (paused && (voicePauseActive || openingRoundFighter === player)) return;
    if (paused && state !== "playing" && state !== "countdown") return;
    manualPaused = Boolean(paused);
    if (manualPaused) {
      stopAttackVoice();
      Object.keys(keys).forEach((key) => {
        keys[key] = false;
      });
      Object.keys(touchDirection).forEach((direction) => {
        touchDirection[direction] = false;
      });
      dom.battleStatus.textContent = "对局已暂停";
      dom.abilityButton.disabled = true;
      dom.abilityButton.classList.remove("is-ready");
    } else if (state === "countdown") {
      dom.battleStatus.textContent = "倒计时";
    }
    syncPauseControl();
    if (!manualPaused && player && enemy) updateHud();
  }

  function togglePause() {
    setManualPaused(!manualPaused);
  }

  function voiceClipsFor(fighter, type) {
    const id = fighter?.template?.id || fighter?.id;
    const clips = VOICE_LIBRARY[id]?.[type];
    return Array.isArray(clips) ? clips.filter(Boolean) : [];
  }

  function voiceEntriesFor(fighters, type) {
    if (showcaseTrainingActive) return [];
    return sortFightersByVoiceOrder(fighters)
      .filter((fighter) => fighter && voiceClipsFor(fighter, type).length > 0)
      .map((fighter) => ({ fighter, type }));
  }

  function stopAttackVoice(fighter = null) {
    if (fighter) {
      const stop = activeAttackVoices.get(fighter);
      if (!stop) return;
      stop();
      activeAttackVoices.delete(fighter);
      return;
    }
    activeAttackVoices.forEach((stop) => stop());
    activeAttackVoices.clear();
  }

  function voiceAudioSource(path) {
    if (location.protocol !== "file:") return path;
    return window.SOLARIS_VOICE_AUDIO_DATA?.[path] || path;
  }

  function warmVideoAttackVoices(fighters) {
    const context = ensureAudio();
    if (!context) return;
    const paths = new Set();
    for (const fighter of fighters) {
      const groups = VOICE_LIBRARY[fighter.template.id] || {};
      for (const [type, clips] of Object.entries(groups)) {
        if (!(type in voiceSequenceLabels)) clips.forEach((path) => paths.add(path));
      }
    }
    for (const path of attackVoiceBuffers.keys()) {
      if (!paths.has(path)) attackVoiceBuffers.delete(path);
    }
    for (const path of paths) {
      if (attackVoiceBuffers.has(path)) continue;
      const entry = { buffer: null };
      attackVoiceBuffers.set(path, entry);
      fetch(voiceAudioSource(path), { priority: "low" })
        .then(async (response) => {
          if (!response.ok) throw new Error(`Voice request failed (${response.status})`);
          return context.decodeAudioData(await response.arrayBuffer());
        })
        .then((buffer) => { entry.buffer = buffer; })
        .catch(() => {
          // HTMLAudio remains available if decoding fails, including unbundled file:// clips.
          if (attackVoiceBuffers.get(path) === entry) attackVoiceBuffers.delete(path);
        });
    }
  }

  function createVoiceAudio(path, volume) {
    const audio = new Audio(voiceAudioSource(path));
    audio.volume = volume;
    const context = ensureAudio();
    if (!context || !audioMixNode) return audio;
    try {
      const source = context.createMediaElementSource(audio);
      source.connect(audioMixNode);
      audio.replaySourceNode = source;
    } catch {
      // The element can still play directly if Web Audio routing is unavailable.
    }
    return audio;
  }

  function playAttackVoice(fighter, type = "attack") {
    if (!soundEnabled || voicePauseActive) return;
    const clips = voiceClipsFor(fighter, type);
    if (!clips.length) return;
    const now = performance.now();
    const fighterVoiceTimes = voiceTriggerTimes.get(fighter) || new Map();
    const lastTriggeredAt = fighterVoiceTimes.get(type);
    if (lastTriggeredAt !== undefined && now - lastTriggeredAt < VOICE_REPEAT_COOLDOWN_MS) return;
    fighterVoiceTimes.set(type, now);
    voiceTriggerTimes.set(fighter, fighterVoiceTimes);
    stopAttackVoice(fighter);
    const path = clips[Math.floor(Math.random() * clips.length)];
    const buffer = attackVoiceBuffers.get(path)?.buffer;
    if (buffer) {
      const source = audioContext.createBufferSource();
      const gain = audioContext.createGain();
      source.buffer = buffer;
      gain.gain.value = 0.72;
      source.connect(gain).connect(audioMixNode);
      const stop = () => source.stop();
      activeAttackVoices.set(fighter, stop);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (activeAttackVoices.get(fighter) === stop) activeAttackVoices.delete(fighter);
      };
      source.start();
      return;
    }
    const audio = createVoiceAudio(path, 0.72);
    const stop = () => {
      audio.pause();
      audio.replaySourceNode?.disconnect();
    };
    const finish = () => {
      stop();
      if (activeAttackVoices.get(fighter) === stop) activeAttackVoices.delete(fighter);
    };
    activeAttackVoices.set(fighter, stop);
    audio.addEventListener("ended", finish, { once: true });
    audio.play().catch(finish);
  }

  function enqueueVoiceSequence(entries, options = {}) {
    const validEntries = entries.filter((entry) => (
      entry?.fighter && voiceClipsFor(entry.fighter, entry.type).length > 0
    ));
    voiceJobs.push({
      entries: validEntries,
      index: 0,
      pauseGame: options.pauseGame !== false,
      onComplete: typeof options.onComplete === "function" ? options.onComplete : null
    });
    processVoiceQueue();
  }

  function processVoiceQueue() {
    if (activeVoiceJob) return;
    if (!soundEnabled) {
      while (voiceJobs.length) {
        const job = voiceJobs.shift();
        if (job.onComplete) job.onComplete();
      }
      voicePauseActive = false;
      voiceFocusFighter = null;
      syncPauseControl();
      return;
    }
    const job = voiceJobs.shift();
    if (!job) {
      voicePauseActive = false;
      voiceFocusFighter = null;
      syncPauseControl();
      return;
    }
    activeVoiceJob = job;
    voicePauseActive = job.pauseGame;
    syncPauseControl();
    playNextVoiceInJob();
  }

  function playNextVoiceInJob() {
    if (!activeVoiceJob) return;
    const job = activeVoiceJob;
    while (job.index < job.entries.length && !soundEnabled) job.index += 1;
    if (job.index >= job.entries.length || !soundEnabled) {
      finishVoiceJob();
      return;
    }
    const entry = job.entries[job.index];
    const clips = voiceClipsFor(entry.fighter, entry.type);
    if (!clips.length) {
      job.index += 1;
      playNextVoiceInJob();
      return;
    }

    stopAttackVoice(entry.fighter);
    const audio = createVoiceAudio(clips[Math.floor(Math.random() * clips.length)], 0.9);
    // The first play may need to download and decode the clip. Focus when playback starts.
    function showVoiceEntry() {
      if (activeVoiceJob !== job || job.stopClip !== stopClip) return;
      activeVoiceEntry = entry;
      voiceEntryStartedAt = visualTime;
      voiceFocusFighter = entry.focus === false ? null : entry.fighter;
      const label = entry.type === "ultimate" ? liberationLabel(entry.fighter.template) : (voiceSequenceLabels[entry.type] || "语音");
      dom.battleStatus.textContent = `${label} · ${entry.fighter.template.name}`;
      announce(`${entry.fighter.template.name} · ${label}`, entry.fighter.template.color, 1);
      // Let the game draw the voice cut-in before requesting the battle clips.
      if (mode === "video" && entry.type === "intro") {
        requestAnimationFrame(() => {
          if (activeVoiceJob === job && soundEnabled) warmVideoAttackVoices(getActiveFighters());
        });
      }
    }
    function stopClip() {
      job.stopClip = null;
      clearTimeout(fallbackTimer);
      audio.removeEventListener("playing", showVoiceEntry);
      audio.removeEventListener("ended", finish);
      audio.removeEventListener("error", finish);
      audio.pause();
      audio.replaySourceNode?.disconnect();
    }
    function finish() {
      if (activeVoiceJob !== job || job.stopClip !== stopClip) return;
      stopClip();
      activeVoiceEntry = null;
      voiceFocusFighter = null;
      voiceEntryStartedAt = 0;
      job.index += 1;
      playNextVoiceInJob();
    }
    job.stopClip = stopClip;
    audio.addEventListener("playing", showVoiceEntry, { once: true });
    audio.addEventListener("ended", finish, { once: true });
    audio.addEventListener("error", finish, { once: true });
    const fallbackTimer = setTimeout(finish, 15000);
    audio.play().catch(finish);
  }

  function finishVoiceJob() {
    const job = activeVoiceJob;
    activeVoiceJob = null;
    activeVoiceEntry = null;
    voiceEntryStartedAt = 0;
    voicePauseActive = false;
    voiceFocusFighter = null;
    syncPauseControl();
    if (job?.onComplete) job.onComplete();
    processVoiceQueue();
  }

  function cancelVoicePlayback(completePending = false) {
    const pendingJobs = activeVoiceJob ? [activeVoiceJob, ...voiceJobs] : [...voiceJobs];
    activeVoiceJob?.stopClip?.();
    stopAttackVoice();
    activeVoiceJob = null;
    activeVoiceEntry = null;
    voiceEntryStartedAt = 0;
    voiceJobs.length = 0;
    voicePauseActive = false;
    voiceFocusFighter = null;
    syncPauseControl();
    if (completePending) {
      pendingJobs.forEach((job) => {
        if (job.onComplete) job.onComplete();
      });
    }
  }

  function playIntroVoices() {
    const fighters = getActiveFighters();
    const entries = voiceEntriesFor(fighters, "intro");
    if (!entries.length) {
      if (mode === "video" && soundEnabled) warmVideoAttackVoices(fighters);
      return;
    }
    enqueueVoiceSequence(entries, {
      pauseGame: true,
      onComplete: () => {
        if (state !== "countdown") return;
        countdownClock = 3.05;
        countdownBeat = 3;
        showCountdown("3");
        dom.battleStatus.textContent = "倒计时";
      }
    });
  }

  function updateVoiceCamera(dt) {
    const target = voicePauseActive && voiceFocusFighter ? 1 : 0;
    voiceCameraMix += (target - voiceCameraMix) * Math.min(1, dt * 6);
    if (target === 0 && voiceCameraMix < 0.002) voiceCameraMix = 0;
  }

  function resetVideoCamera() {
    videoCamera.x = ARENA_SIZE / 2;
    videoCamera.y = ARENA_SIZE / 2;
    videoCamera.zoom = 1;
    videoCamera.targetX = ARENA_SIZE / 2;
    videoCamera.targetY = ARENA_SIZE / 2;
    videoCamera.targetZoom = 1;
    videoWideShotTimer = 0;
  }

  function updateVideoCamera(dt, snap = false) {
    if (mode !== "video" || !player || !enemy || state === "idle" || state === "matchEnd") return;
    const dramaticEffect = effects.some((effect) => (
      effect.life / effect.maxLife > 0.08
      && [
        "impact",
        "fire",
        "fireBlast",
        "ankoFireExplosion",
        "blackFlameShockwave",
        "windBurst",
        "brantAnchorImpact",
        "jinhsiDragonImpact",
        "aeroUltimateBurst",
        "abyssBurst",
        "deathSentenceLightning"
      ].includes(effect.type)
    ));
    if (dramaticEffect || screenShake > 2.2) videoWideShotTimer = Math.max(videoWideShotTimer, 0.95);
    else videoWideShotTimer = Math.max(0, videoWideShotTimer - dt);

    const wideShot = videoWideShotTimer > 0;
    const midpointX = (player.x + enemy.x) * 0.5;
    const midpointY = (player.y + enemy.y) * 0.5;
    const separation = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    const maxRadius = Math.max(player.r, enemy.r);
    const sidePadding = wideShot ? 105 : 58;
    const requiredWidth = Math.abs(player.x - enemy.x) + maxRadius * 2 + sidePadding * 2;
    const requiredHeight = Math.abs(player.y - enemy.y) + maxRadius * 2 + sidePadding * 2;
    const fitZoom = Math.min(
      (ARENA_SIZE - 32) / Math.max(1, requiredWidth),
      (ARENA_SIZE - 32) / Math.max(1, requiredHeight)
    );
    const desiredZoom = wideShot
      ? clamp(Math.min(fitZoom, 1.08), 0.72, 1.08)
      : clamp(Math.min(fitZoom, 1.48 - separation / (ARENA_SIZE * 2.2)), 0.92, 1.48);

    const lookAhead = wideShot ? 0 : 0.16;
    const desiredX = midpointX + (player.vx + enemy.vx) * 0.5 * lookAhead;
    const desiredY = midpointY + (player.vy + enemy.vy) * 0.5 * lookAhead;
    const constrainCamera = (value) => {
      const halfView = ARENA_SIZE / (2 * desiredZoom);
      return halfView >= ARENA_SIZE / 2 ? ARENA_SIZE / 2 : clamp(value, halfView, ARENA_SIZE - halfView);
    };
    videoCamera.targetX = constrainCamera(desiredX);
    videoCamera.targetY = constrainCamera(desiredY);
    videoCamera.targetZoom = desiredZoom;

    const follow = snap ? 1 : 1 - Math.exp(-dt * (wideShot ? 10 : 5.5));
    videoCamera.x += (videoCamera.targetX - videoCamera.x) * follow;
    videoCamera.y += (videoCamera.targetY - videoCamera.y) * follow;
    videoCamera.zoom += (videoCamera.targetZoom - videoCamera.zoom) * follow;
  }

  function resetScores() {
    score = [0, 0];
    round = 1;
    dom.playerScore.textContent = "0";
    dom.enemyScore.textContent = "0";
    dom.roundLabel.textContent = "第 1 局";
  }

  function startVideoExport(fps) {
    if (mode !== "video" || (state !== "idle" && state !== "matchEnd")) return;
    const requestedFps = fps === 120 ? 120 : 60;
    if (!replayRecordingSupported()) {
      dom.videoExportStatus.textContent = "当前浏览器不支持视频录制";
      return;
    }
    videoExportArmed = true;
    videoExportFps = requestedFps;
    dom.videoExportStatus.textContent = `正在启动 1920×1080 · ${requestedFps}帧录制…`;
    startMatch();
  }

  function startMatch() {
    if (showcaseTrainingActive) finishShowcaseTraining(false);
    manualPaused = false;
    roundResultVoicePending = false;
    multiResultVoicePending = false;
    lastRoundFinishReason = "KO";
    jinhsiMatchRangeBonuses.clear();
    if (mode === "multi") {
      startMultiMatch();
      return;
    }
    resetScores();
    startRound();
  }

  function resetBattleTransient() {
    cancelVoicePlayback();
    voiceTriggerTimes.clear();
    replayCountdownText = "";
    replayCountdownUntil = 0;
    particles = [];
    effects = [];
    projectiles = [];
    craters = [];
    blackSlams = [];
    aemeathGroundAttacks = [];
    summonUnits = [];
    timeVortices = [];
    vortexSequence = 0;
    windFields = [];
    windWaves = [];
    windPushVisuals.clear();
    windSequence = 0;
    verinaPlants = [];
    verinaPlantSequence = 0;
    verinaVfx.reset();
    brantChests = [];
    brantAnchors = [];
    brantSequence = 0;
    cantarellaJellies = [];
    cantarellaCauldrons = [];
    cantarellaUmbrellas = [];
    cantarellaSequence = 0;
    jinhsiSkills = [];
    jinhsiUltimates = [];
    jinhsiSequence = 0;
    heartBamboos = [];
    heartBlueLines = [];
    heartBlueObstacles = [];
    heartLanterns = [];
    heartBarriers = [];
    heartSequence = 0;
    sigrikaRunes = [];
    sigrikaFields = [];
    sigrikaGiantRunes = [];
    sigrikaSuns = [];
    sigrikaKicks = [];
    sigrikaSequence = 0;
    pickups = [];
    floatingTexts = [];
    timeStopOwner = null;
    timeStopTimer = 0;
    combo = { side: -1, count: 0, timer: 0 };
    dom.comboBadge.classList.remove("show");
  }

  function startMultiMatch() {
    const templates = multiIds.map(templateById);
    if (templates.length < 2) return;
    templates.forEach(loadBattleArtwork);
    resetBattleTransient();
    multiFighters = templates.map((template, index) => {
      const fighter = makeFighter(template, index);
      const angle = -Math.PI / 2 + (index / templates.length) * Math.PI * 2;
      const orbit = (ARENA_SIZE - BOUNDARY * 2) * 0.33;
      fighter.x = ARENA_SIZE / 2 + Math.cos(angle) * orbit;
      fighter.y = ARENA_SIZE / 2 + Math.sin(angle) * orbit;
      fighter.vx = Math.cos(angle + Math.PI * 0.52) * fighter.moveSpeed;
      fighter.vy = Math.sin(angle + Math.PI * 0.52) * fighter.moveSpeed;
      return fighter;
    });
    player = multiFighters[0];
    enemy = multiFighters[1];
    [player, enemy].forEach(spawnWhiteSheep);
    multiFighters.slice(2).forEach(spawnWhiteSheep);
    setupVerinaPlants();
    multiFighters.forEach((fighter) => {
      if (fighter.template.id === "sigrika") spawnSigrikaRune(fighter);
    });
    battleTimer = roundSeconds;
    pickupTimer = random(3.4, 5.4);
    countdownClock = 3.05;
    countdownBeat = 4;
    round = 1;
    state = "countdown";
    syncPauseControl();
    syncWandererFormState();
    dom.gameOverlay.classList.add("is-hidden");
    dom.abilityButton.disabled = true;
    dom.abilityButton.classList.remove("is-ready");
    dom.liveBadge.classList.add("is-live");
    dom.roundLabel.textContent = "混战";
    dom.matchState.textContent = `${multiFighters.length} 团同场`;
    dom.battleStatus.textContent = "混战倒计时";
    dom.statusDot.classList.remove("live");
    updateHud();
    addLog(`${multiFighters.length} 只团子进入多团混战。`, "system");
    announce("多团混战", "#ffd84d");
    void startRecordedIntro({
      mode: "multi", round: 1, mapSize: MAP_SIZE,
      leftName: player.template.name, rightName: enemy.template.name,
      fighters: templates.map((template) => template.name), fighterCount: templates.length
    });
  }

  function startRound() {
    const chosen = templateById(selectedId);
    const rival = templateById(enemyId);
    [chosen, rival].forEach(loadBattleArtwork);
    player = makeFighter(chosen, 0);
    enemy = makeFighter(rival, 1);
    player.jinhsiRangeBonus = jinhsiMatchRangeBonuses.get(0) || 0;
    enemy.jinhsiRangeBonus = jinhsiMatchRangeBonuses.get(1) || 0;
    resetBattleTransient();
    [player, enemy].forEach(spawnWhiteSheep);
    setupVerinaPlants();
    [player, enemy].forEach((fighter) => {
      if (fighter.template.id === "sigrika") spawnSigrikaRune(fighter);
    });
    battleTimer = roundSeconds;
    pickupTimer = random(3.4, 5.4);
    countdownClock = 3.05;
    countdownBeat = 4;
    state = "countdown";
    if (mode === "video") updateVideoCamera(1, true);
    syncPauseControl();
    syncWandererFormState();
    const exportOptions = mode === "video" && videoExportArmed
      ? {
          force: true,
          autoDownload: true,
          exportSettings: {
            fps: videoExportFps,
            width: VIDEO_EXPORT_WIDTH,
            height: VIDEO_EXPORT_HEIGHT
          }
        }
      : null;
    dom.gameOverlay.classList.add("is-hidden");
    dom.abilityButton.disabled = true;
    dom.abilityButton.classList.remove("is-ready");
    dom.liveBadge.classList.add("is-live");
    dom.matchState.textContent = "三局两胜";
    dom.battleStatus.textContent = "倒计时";
    dom.statusDot.classList.remove("live");
    dom.roundLabel.textContent = `第 ${round} 局`;
    updateHud();
    addLog(`${chosen.name} 对上 ${rival.name}，第 ${round} 局蓄势待发。`, "system");
    announce("准备碰撞", "#ffd84d");
    void startRecordedIntro({
      mode, round, mapSize: MAP_SIZE, fighterCount: 2,
      leftName: chosen.name, rightName: rival.name
    }, exportOptions);
  }

  async function startRecordedIntro(meta, options) {
    const starter = player;
    openingRoundFighter = starter;
    syncPauseControl();
    try {
      await startReplayRecording(meta, options);
    } finally {
      if (openingRoundFighter === starter) {
        openingRoundFighter = null;
        syncPauseControl();
      }
    }
    if (state !== "countdown" || player !== starter) return;
    playSound("round");
    playIntroVoices();
  }

  function showCountdown(value) {
    replayCountdownText = value;
    replayCountdownUntil = visualTime + 0.85;
    dom.countdown.textContent = value;
    dom.countdown.classList.remove("show");
    void dom.countdown.offsetWidth;
    dom.countdown.classList.add("show");
  }

  function updateCountdown(dt) {
    countdownClock -= dt;
    const beat = Math.ceil(countdownClock);
    if (beat < countdownBeat && beat > 0) {
      countdownBeat = beat;
      showCountdown(String(beat));
      playSound("tick");
    }
    if (countdownClock <= 0) {
      state = "playing";
      countdownBeat = 0;
      showCountdown("开撞！");
      dom.battleStatus.textContent = "激战中";
      dom.statusDot.classList.add("live");
      playSound("fight");
      announce("开撞！", "#ffd84d");
      getActiveFighters().forEach((fighter) => {
        if (fighter.template.id === "06" && !fighter.verinaInitialUltimateUsed) {
          fighter.verinaInitialUltimateUsed = true;
          executeVerinaBloom(fighter, true);
        }
      });
    }
  }

  function updateBattle(dt) {
    if (timeStopOwner && timeStopTimer > 0 && state === "playing") {
      updateTimeStoppedBattle(dt);
      return;
    }
    if (mode === "multi") {
      updateMultiBattle(dt);
      return;
    }
    const playerReviving = player.aemeath?.form === "down";
    const enemyReviving = enemy.aemeath?.form === "down";
    if (!showcaseTrainingActive) battleTimer = Math.max(0, battleTimer - dt);
    collisionLock = Math.max(0, collisionLock - dt);
    if (arenaItemsEnabled && !showcaseTrainingActive) pickupTimer -= dt;
    ambientTimer -= dt;
    if (player.hp > 0) addResonanceEnergy(player, 3 * dt);
    if (enemy.hp > 0 && !enemy.trainingDummy) addResonanceEnergy(enemy, 3 * dt);

    if (arenaItemsEnabled && !showcaseTrainingActive && pickupTimer <= 0) {
      spawnPickup();
      pickupTimer = random(4.8, 7.2);
    }

    if (ambientTimer <= 0) {
      ambientTimer = random(0.18, 0.38);
      const side = Math.random() < 0.5 ? 0 : 1;
      const fighter = side === 0 ? player : enemy;
      particles.push({
        x: fighter.x + random(-fighter.r, fighter.r),
        y: fighter.y + random(-fighter.r, fighter.r),
        vx: random(-13, 13),
        vy: random(-13, 13),
        life: random(0.35, 0.7),
        maxLife: 0.7,
        size: random(1, 2.4),
        color: fighter.template.color
      });
    }

    if (player.hp > 0) updateFighter(player, enemy.hp > 0 ? enemy : nearestOpponent(player), dt, true);
    if (state === "playing" && enemy.hp > 0) updateFighter(enemy, player.hp > 0 ? player : nearestOpponent(enemy), dt, false);
    updateAemeathGroundAttacks(dt);
    if (player.hp > 0 && player.vortexLockTimer <= 0) updateStatuses(player, dt);
    if (enemy.hp > 0 && enemy.vortexLockTimer <= 0) updateStatuses(enemy, dt);
    if (voicePauseActive) {
      updateHud();
      return;
    }
    updateTimeVortices(dt);
    updateWindFields(dt);
    updateWindWaves(dt);
    if (player.hp > 0 && enemy.hp > 0) {
      if (player.vortexLockTimer > 0 || enemy.vortexLockTimer > 0) resolveLockedCollision();
      else resolveCollision();
    }
    pinBrantBigAnchorFighters();
    if (voicePauseActive) {
      updateHud();
      return;
    }
    player.contactFxClock -= dt;
    enemy.contactFxClock -= dt;
    if (player.inContact && enemy.inContact && player.contactFxClock <= 0) {
      player.contactFxClock = 0.085;
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const length = Math.hypot(dx, dy) || 1;
      const contactX = player.x + (dx / length) * player.r;
      const contactY = player.y + (dy / length) * player.r;
      particles.push({
        x: contactX + random(-7, 7),
        y: contactY + random(-7, 7),
        vx: random(-38, 38),
        vy: random(-38, 38),
        life: random(0.18, 0.35),
        maxLife: 0.35,
        size: random(1.2, 2.8),
        color: Math.random() < 0.5 ? player.template.color : enemy.template.color
      });
    }
    updateSummons(dt);
    updateCantarellaSystem(dt);
    updateHeartSystem(dt);
    updateSigrikaSystem(dt);
    updateJinhsiSystem(dt);
    updateVerinaPlants(dt);
    updateBrantSystem(dt);
    updateBlackSlams(dt);
    resolveCauldronCollisions();
    updateCombat(dt);
    if (voicePauseActive) {
      updateHud();
      return;
    }
    updateProjectiles(dt);
    updatePickups();
    updateTrails(dt);

    if (playerReviving) updateAemeathRebirth(player, dt);
    if (enemyReviving) updateAemeathRebirth(enemy, dt);
    const awaitingRebirth = player.aemeath?.form === "down" || enemy.aemeath?.form === "down";
    if (!awaitingRebirth && state === "playing" && !showcaseTrainingActive && (player.hp <= 0 || enemy.hp <= 0)) {
      finishRound(player.hp > 0 ? 0 : 1, "KO");
    } else if (battleTimer <= 0 && state === "playing" && !showcaseTrainingActive && !awaitingRebirth) {
      const winner = player.hp === enemy.hp
        ? (player.energy >= enemy.energy ? 0 : 1)
        : (player.hp > enemy.hp ? 0 : 1);
      finishRound(winner, "时间到");
    }
    updateHud();
  }

  function updateMultiBattle(dt) {
    const reviving = multiFighters.filter((fighter) => fighter.aemeath?.form === "down");
    battleTimer = Math.max(0, battleTimer - dt);
    collisionLock = Math.max(0, collisionLock - dt);
    if (arenaItemsEnabled) pickupTimer -= dt;
    ambientTimer -= dt;
    const combatants = getActiveFighters().filter((fighter) => fighter.hp > 0);
    combatants.forEach((fighter) => addResonanceEnergy(fighter, 3 * dt));

    if (arenaItemsEnabled && pickupTimer <= 0) {
      spawnPickup();
      pickupTimer = random(4.8, 7.2);
    }

    if (ambientTimer <= 0 && combatants.length) {
      ambientTimer = random(0.12, 0.3);
      const fighter = combatants[Math.floor(Math.random() * combatants.length)];
      particles.push({
        x: fighter.x + random(-fighter.r, fighter.r),
        y: fighter.y + random(-fighter.r, fighter.r),
        vx: random(-13, 13),
        vy: random(-13, 13),
        life: random(0.35, 0.7),
        maxLife: 0.7,
        size: random(1, 2.4),
        color: fighter.template.color
      });
    }

    getActiveFighters().forEach((fighter) => {
      if (fighter.hp <= 0 || fighter.jinhsiAirborne) return;
      const opponent = nearestOpponent(fighter);
      if (opponent || reviving.length || fighter.template.id === "08" || isCantarellaFeared(fighter)) updateFighter(fighter, opponent, dt, false);
    });
    updateAemeathGroundAttacks(dt);
    getActiveFighters().forEach((fighter) => {
      if (fighter.hp > 0 && fighter.vortexLockTimer <= 0) updateStatuses(fighter, dt);
    });
    if (voicePauseActive) {
      updateHud();
      return;
    }
    updateTimeVortices(dt);
    updateWindFields(dt);
    updateWindWaves(dt);
    resolveMultiCollisions();
    pinBrantBigAnchorFighters();
    if (voicePauseActive) {
      updateHud();
      return;
    }
    updateSummons(dt);
    updateCantarellaSystem(dt);
    updateHeartSystem(dt);
    updateSigrikaSystem(dt);
    updateJinhsiSystem(dt);
    updateVerinaPlants(dt);
    updateBrantSystem(dt);
    updateBlackSlams(dt);
    resolveCauldronCollisions();
    updateMultiCombat(dt);
    if (voicePauseActive) {
      updateHud();
      return;
    }
    updateProjectiles(dt);
    updatePickups();
    updateTrails(dt);

    for (const fighter of reviving) updateAemeathRebirth(fighter, dt);
    const alive = getActiveFighters().filter((fighter) => fighter.hp > 0);
    const awaitingRebirth = getActiveFighters().some((fighter) => fighter.aemeath?.form === "down");
    if (alive.length <= 1 && !awaitingRebirth) {
      finishMultiMatch(alive[0] || null, "KO");
    } else if (battleTimer <= 0 && !awaitingRebirth) {
      const winner = [...alive].sort((a, b) => b.hp - a.hp)[0];
      finishMultiMatch(winner, "时间到");
    }
    updateHud();
  }

  function updateMultiCombat(dt) {
    const turnOrder = getActiveFighters().filter((fighter) => fighter.hp > 0);
    for (const fighter of turnOrder) {
      if (state !== "playing") break;
      if (fighter.hp <= 0 || fighter.vortexLockTimer > 0) continue;
      const opponent = nearestOpponent(fighter);
      if (!opponent) {
        if (fighter.aemeath) handleAbility(fighter, null, dt);
        continue;
      }
      updateWandererCombatState(fighter, opponent, dt);
      if (state !== "playing") break;
      handleAbility(fighter, opponent, dt);
      if (state !== "playing" || voicePauseActive) break;
      tryBasicAttack(fighter, opponent);
    }
  }

  function updateTimeStoppedBattle(dt) {
    const caster = timeStopOwner;
    if (!caster || caster.hp <= 0) {
      timeStopOwner = null;
      timeStopTimer = 0;
      return;
    }
    const target = nearestOpponent(caster);
    timeStopTimer = Math.max(0, timeStopTimer - dt);
    addResonanceEnergy(caster, 3 * dt);
    updateFighter(caster, target, dt, false);
    // 冻结期间只有施法者在行动，这里再按心界屏障硬钳制一次，避免任何位移（瞬移、击退、穿墙）
    // 把它带进屏障右侧的不可移动区域。
    const movable = timeStopTeleportBounds(caster.r);
    caster.x = clamp(caster.x, movable.minX, movable.maxX);
    caster.y = clamp(caster.y, movable.minY, movable.maxY);
    updateStatuses(caster, dt);
    if (!caster.conductive) {
      caster.timeStopTeleportClock = Math.max(0, caster.timeStopTeleportClock - dt);
      if (caster.timeStopTeleportClock === 0 && timeStopTimer > 0) teleportTimeStopCaster(caster);
    }
    keepOutsideCauldrons(caster);
    if (voicePauseActive) return;
    if (target) {
      updateWandererCombatState(caster, target, dt);
      updateCombatSingle(caster, target, dt);
    }
    updateTrails(dt);
    if (mode === "multi" && state === "playing") {
      const alive = getActiveFighters().filter((fighter) => fighter.hp > 0);
      if (alive.length <= 1 && !getActiveFighters().some((fighter) => fighter.aemeath?.form === "down")) {
        finishMultiMatch(alive[0] || null, "KO");
      }
    }
    if (timeStopTimer === 0) {
      addLog(caster.conductive ? "千声冻结结束，全图时间恢复流动。" : "时序停界结束，全图时间恢复流动。", "ability");
      announce("时间恢复流动", "#9ddfe5", 1);
      timeStopOwner = null;
      caster.timeStopTeleportClock = 0;
      playSound("timeEnd");
    }
    updateHud();
  }

  function timeStopTeleportBounds(unitRadius) {
    const minX = BOUNDARY + unitRadius;
    const minY = BOUNDARY + unitRadius;
    const maxY = ARENA_SIZE - BOUNDARY - unitRadius;
    let maxX = ARENA_SIZE - BOUNDARY - unitRadius;
    heartBarriers.forEach((barrier) => {
      maxX = Math.min(maxX, barrier.x - barrier.halfWidth - unitRadius - 2);
    });
    return { minX, maxX: Math.max(minX + 1, maxX), minY, maxY };
  }

  function teleportTimeStopCaster(caster, color = "#ffe58f") {
    const previousX = caster.x;
    const previousY = caster.y;
    // 心界屏障会把右半场变成不可移动区域，瞬移必须落在屏障左侧的可行动区域内。
    const bounds = timeStopTeleportBounds(caster.r);
    const x = random(bounds.minX, bounds.maxX);
    const y = random(bounds.minY, bounds.maxY);
    const point = caster.conductive ? getConductivePosition(caster, x, y) : { x, y };
    caster.heartBarrierLock = null;
    caster.x = clamp(point.x, bounds.minX, bounds.maxX);
    caster.y = clamp(point.y, bounds.minY, bounds.maxY);
    const angle = random(0, Math.PI * 2);
    const speed = getEffectiveMoveSpeed(caster);
    caster.vx = Math.cos(angle) * speed;
    caster.vy = Math.sin(angle) * speed;
    caster.timeStopTeleportClock = 1;
    effects.push({ type: "ring", x: previousX, y: previousY, radius: 8, growth: 520, ...(caster.conductive ? { voltFx: "echo", voltIn: false, voltR: caster.r, voltPortrait: caster.template.portraitKey || "10" } : {}), ...(caster.template.id === "01" ? { spectroFx: "out", portrait: caster.template.portraitKey || "01", r: caster.r } : {}), life: 0.45, maxLife: 0.45, color, width: 6 });
    effects.push({ type: "ring", x: caster.x, y: caster.y, radius: 8, growth: 520, ...(caster.conductive ? { voltFx: "echo", voltIn: true, voltR: caster.r, voltPortrait: caster.template.portraitKey || "10" } : {}), ...(caster.template.id === "01" ? { spectroFx: "in" } : {}), life: 0.45, maxLife: 0.45, color: caster.conductive ? color : "#fff5c0", width: 6 });
    spawnBurst(caster.x, caster.y, color, 22, 220, caster.template.id === "01" ? "spectro" : caster.conductive ? "volt" : undefined);
  }

  function keepCasterOutsideFrozenTarget(caster, frozen) {
    const dx = caster.x - frozen.x;
    const dy = caster.y - frozen.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    const minDistance = caster.r + frozen.r;
    if (dist < minDistance) {
      const nx = dx / dist;
      const ny = dy / dist;
      caster.x = clamp(frozen.x + nx * minDistance, BOUNDARY + caster.r, ARENA_SIZE - BOUNDARY - caster.r);
      caster.y = clamp(frozen.y + ny * minDistance, BOUNDARY + caster.r, ARENA_SIZE - BOUNDARY - caster.r);
    }
  }

  function resolveLockedCollision() {
    if (player.vortexLockTimer > 0 && enemy.vortexLockTimer <= 0) {
      keepCasterOutsideFrozenTarget(enemy, player);
    } else if (enemy.vortexLockTimer > 0 && player.vortexLockTimer <= 0) {
      keepCasterOutsideFrozenTarget(player, enemy);
    }
    const touching = distance(player, enemy) <= player.r + enemy.r + 2;
    player.inContact = touching;
    enemy.inContact = touching;
  }

  function updateFighter(fighter, opponent, dt, isPlayer) {
    if (fighter.aemeath?.wallContacts) fighter.aemeath.wallContacts &= aemeathWallContacts(fighter);
    if (fighter.aemeath && (fighter.aemeath.cast || fighter.aemeath.hold)
      && (fighter.knockback || (isCantarellaFeared(fighter)
        && (fighter.aemeath.hold || fighter.aemeath.cast?.type === "wings" || fighter.aemeath.cast?.type === "finish")))) {
      const unit = fighter.aemeath;
      if (unit.cast) unit.cast.cancelled = true;
      if (unit.wingVolley) unit.wingVolley.cancelled = true;
      unit.wingVolley = null;
      unit.cast = null;
      unit.brake = 0;
      if (unit.hold && fighter.cantarellaFear) {
        fighter.cantarellaFear.resumeVx = unit.hold.vx;
        fighter.cantarellaFear.resumeVy = unit.hold.vy;
      }
      unit.hold = null;
    }
    if (isCantarellaFeared(fighter) && fighter.knockback && fighter.vortexLockTimer <= 0) {
      updateCantarellaFear(fighter, dt);
    } else if (isCantarellaFeared(fighter)) {
      if (fighter.vortexLockTimer <= 0) {
        updateCantarellaFear(fighter, dt, getEffectiveMoveSpeed(fighter));
        fighter.attackClock = Math.max(0, fighter.attackClock - dt * getActionSpeed(fighter));
        fighter.abilityCooldown = Math.max(0, fighter.abilityCooldown - dt);
        fighter.weaponSwing = Math.max(0, fighter.weaponSwing - dt);
        fighter.thrustTime = Math.max(0, fighter.thrustTime - dt);
        fighter.abyssScytheSwing = Math.max(0, fighter.abyssScytheSwing - dt);
        fighter.sigrikaPunchSwing = Math.max(0, fighter.sigrikaPunchSwing - dt);
        fighter.flash = Math.max(0, fighter.flash - dt * 5.5);
      }
      return;
    }
    if (fighter.template.id === "07" && fighter.jinhsiUltimatePhase !== "idle") {
      fighter.vx = 0;
      fighter.vy = 0;
      fighter.attackClock = Math.max(0, fighter.attackClock - dt * getActionSpeed(fighter));
      return;
    }
    if (fighter.template.id === "09" && fighter.heartBarrierWindup > 0) {
      fighter.vx = 0;
      fighter.vy = 0;
      fighter.attackClock = Math.max(0, fighter.attackClock - dt * getActionSpeed(fighter));
      return;
    }
    if (fighter.template.id === "04" && fighter.brantBigAnchorLock) {
      fighter.x = ARENA_SIZE / 2;
      fighter.y = ARENA_SIZE / 2;
      fighter.vx = 0;
      fighter.vy = 0;
      fighter.knockback = null;
      fighter.attackClock = Math.max(0, fighter.attackClock - dt * getActionSpeed(fighter));
      return;
    }
    if (fighter.vortexLockTimer > 0) return;
    fighter.abilityCooldown = Math.max(0, fighter.abilityCooldown - dt);
    fighter.flash = Math.max(0, fighter.flash - dt * 5.5);
    fighter.frozenFlash = Math.max(0, fighter.frozenFlash - dt * 3);
    fighter.dash = Math.max(0, fighter.dash - dt);
    fighter.weaponSwing = Math.max(0, fighter.weaponSwing - dt);
    fighter.thrustTime = Math.max(0, fighter.thrustTime - dt);
    fighter.abyssScytheSwing = Math.max(0, fighter.abyssScytheSwing - dt);
    fighter.sigrikaPunchSwing = Math.max(0, fighter.sigrikaPunchSwing - dt);

    if (fighter.aeroAirTimer > 0) {
      fighter.vx = 0;
      fighter.vy = 0;
      fighter.attackClock = Math.max(0, fighter.attackClock - dt * getActionSpeed(fighter));
      return;
    }

    if (fighter.knockback) {
      const travelTime = Math.min(dt, fighter.knockback.timer);
      fighter.x += fighter.knockback.vx * travelTime;
      fighter.y += fighter.knockback.vy * travelTime;
      fighter.knockback.timer -= dt;
      fighter.vx = 0;
      fighter.vy = 0;
      if (fighter.knockback.timer <= 0) {
        fighter.x = clamp(fighter.x, BOUNDARY + fighter.r, ARENA_SIZE - BOUNDARY - fighter.r);
        fighter.y = clamp(fighter.y, BOUNDARY + fighter.r, ARENA_SIZE - BOUNDARY - fighter.r);
        const { stun, resumeX, resumeY } = fighter.knockback;
        const resumeSpeed = getEffectiveMoveSpeed(fighter);
        fighter.stunned = Math.max(fighter.stunned, stun);
        fighter.vx = resumeX * resumeSpeed;
        fighter.vy = resumeY * resumeSpeed;
        fighter.knockback = null;
        if (fighter.template.id === "02") {
          const edge = BOUNDARY + fighter.r;
          if (Math.min(fighter.x, fighter.y, ARENA_SIZE - fighter.x, ARENA_SIZE - fighter.y) <= edge + 1e-6) {
            activateAbyssHoming(fighter);
          }
        }
        if (fighter.aemeath?.form === "mech") brakeAemeathAtWall(fighter);
      }
      return;
    }

    if (fighter.charge) {
      fighter.vx = 0;
      fighter.vy = 0;
      return;
    }

    if (fighter.aemeath?.hold) {
      fighter.vx = 0;
      fighter.vy = 0;
      fighter.aemeath.brake = Math.max(0, fighter.aemeath.brake - dt);
      if (fighter.aemeath.brake < 1e-8) fighter.aemeath.brake = 0;
      resumeAemeathMovement(fighter);
      fighter.attackClock = Math.max(0, fighter.attackClock - dt * getActionSpeed(fighter));
      return;
    }
    if (fighter.freeze > 0 || fighter.stunned > 0) return;
    if (fighter.conductive && moveConductiveOverride(fighter, dt)) {
      fighter.attackClock -= dt * getActionSpeed(fighter);
      return;
    }

    if (fighter.template.id === "04") {
      const facingTarget = nearestOpponent(fighter) || opponent;
      if (facingTarget) {
        fighter.brantMeleeMode = distance(fighter, facingTarget) <= fighter.template.attackRange * CELL_SIZE;
        fighter.brantAimAngle = Math.atan2(facingTarget.y - fighter.y, facingTarget.x - fighter.x);
      }
    }

    const orbiting = fighter.aeroUltimateTimer > 0;
    if (fighter.template.id === "08") {
      const target = mode === "multi" ? opponent : nearestOpponent(fighter);
      steerAeroMovement(fighter, target, dt);
    }
    if (fighter.template.id === "sigrika") steerSigrikaMovement(fighter, dt);
    const dashing = fighter.aeroDashTimer > 0;
    if (fighter.abyssHoming) {
      steerAbyssHoming(fighter);
    } else if (!orbiting && !dashing && !fighter.sigrikaAirborne && !fighter.conductive?.chaseHeading && isPlayer && (mode === "play" || showcaseTrainingActive)) {
      const inputX = (keys.ArrowRight || keys.KeyD || touchDirection.right ? 1 : 0)
        - (keys.ArrowLeft || keys.KeyA || touchDirection.left ? 1 : 0);
      const inputY = (keys.ArrowDown || keys.KeyS || touchDirection.down ? 1 : 0)
        - (keys.ArrowUp || keys.KeyW || touchDirection.up ? 1 : 0);
      const magnitude = Math.hypot(inputX, inputY);
      if (magnitude > 0) {
        const targetSpeed = getEffectiveMoveSpeed(fighter);
        fighter.vx = (inputX / magnitude) * targetSpeed;
        fighter.vy = (inputY / magnitude) * targetSpeed;
      } else if (showcaseTrainingActive && showcaseTrainingManualInput) {
        fighter.vx = 0;
        fighter.vy = 0;
      }
    }

    const speedLimit = getEffectiveMoveSpeed(fighter);
    const speed = Math.hypot(fighter.vx, fighter.vy);
    if (speed > 0 && !orbiting && !dashing && !fighter.sigrikaAirborne) {
      fighter.vx = (fighter.vx / speed) * speedLimit;
      fighter.vy = (fighter.vy / speed) * speedLimit;
    }

    const barrier = orbiting || dashing || timeStopOwner === fighter
      ? heartBarriers.find((item) => fighter.x <= item.x)
      : null;
    const moveTime = dashing ? Math.min(dt, fighter.aeroDashTimer) : dt;
    const travelOriginX = fighter.x;
    const travelOriginY = fighter.y;
    fighter.x += fighter.vx * moveTime;
    fighter.y += fighter.vy * moveTime;
    fighter.tilt += ((fighter.vx / 1800) - fighter.tilt) * Math.min(1, dt * 5);
    fighter.blink -= dt;

    const minX = BOUNDARY + fighter.r;
    const maxX = barrier ? barrier.x - barrier.halfWidth - fighter.r - 0.5 : ARENA_SIZE - BOUNDARY - fighter.r;
    const minY = BOUNDARY + fighter.r;
    const maxY = ARENA_SIZE - BOUNDARY - fighter.r;

    let hitWall = false;
    if (fighter.x < minX) {
      fighter.x = minX;
      fighter.vx = Math.abs(fighter.vx);
      wallSpark(fighter, minX, fighter.y, 1, 0);
      hitWall = true;
    } else if (fighter.x > maxX) {
      fighter.x = maxX;
      fighter.vx = -Math.abs(fighter.vx);
      wallSpark(fighter, maxX, fighter.y, -1, 0);
      hitWall = true;
    }
    if (fighter.y < minY) {
      fighter.y = minY;
      fighter.vy = Math.abs(fighter.vy);
      wallSpark(fighter, fighter.x, minY, 0, 1);
      hitWall = true;
    } else if (fighter.y > maxY) {
      fighter.y = maxY;
      fighter.vy = -Math.abs(fighter.vy);
      wallSpark(fighter, fighter.x, maxY, 0, -1);
      hitWall = true;
    }
    if (hitWall && fighter.template.id === "02") activateAbyssHoming(fighter);
    if (hitWall && fighter.aemeath?.form === "mech") brakeAemeathAtWall(fighter);
    if (orbiting) {
      if (hitWall && !fighter.aeroOrbitWallContact) fighter.aeroOrbitDirection *= -1;
      fighter.aeroOrbitWallContact = hitWall;
    }
    if (dashing) {
      fighter.aeroDashTimer = hitWall ? 0 : Math.max(0, fighter.aeroDashTimer - moveTime);
      if (fighter.aeroDashDamage > 0) applyAeroStrikeDamage(fighter, travelOriginX, travelOriginY);
      if (fighter.aeroDashTrail) fighter.aeroDashTrail.points.push({ x: fighter.x, y: fighter.y });
      if (fighter.aeroDashTimer <= 0) endAeroStrike(fighter);
    }

    fighter.attackClock -= dt * getActionSpeed(fighter);
  }

  function wallSpark(fighter, x, y, nx, ny) {
    if (Math.hypot(fighter.vx, fighter.vy) < 100) return;
    const sparkX = x - nx * fighter.r * 0.82;
    const sparkY = y - ny * fighter.r * 0.82;
    spawnBurst(sparkX, sparkY, fighter.template.color, 7, 105);
    effects.push({
      type: "impact",
      x: sparkX,
      y: sparkY,
      life: 0.16,
      maxLife: 0.16,
      radius: 15,
      color: fighter.template.color
    });
  }

  function updateStatuses(fighter, dt) {
    if (fighter.aemeath && fighter.hp > 0) updateAemeathState(fighter, dt);
    updateCantarellaPoisonDecay(fighter, dt);
    const canUseSkills = !isCantarellaFeared(fighter);
    fighter.freeze = Math.max(0, fighter.freeze - dt);
    fighter.stunned = Math.max(0, fighter.stunned - dt);
    fighter.frenzy = Math.max(0, fighter.frenzy - dt);
    fighter.timeForceTimer = Math.max(0, fighter.timeForceTimer - dt);
    fighter.timeSlowTimer = Math.max(0, fighter.timeSlowTimer - dt);
    fighter.verinaSlowTimer = Math.max(0, fighter.verinaSlowTimer - dt);
    fighter.blackSlamClock = Math.max(0, fighter.blackSlamClock - dt);
    updateWandererHistory(fighter, dt);
    if (fighter.cantarellaMirageTimer > 0) {
      fighter.cantarellaMirageTimer = Math.max(0, fighter.cantarellaMirageTimer - dt);
      if (fighter.cantarellaMirageTimer === 0) clearCantarellaMirageStatuses(fighter);
    }
    if (fighter.cantarellaSlowTimer > 0) {
      fighter.cantarellaSlowTimer = Math.max(0, fighter.cantarellaSlowTimer - dt);
      if (fighter.cantarellaSlowTimer === 0) fighter.cantarellaDreamed = false;
    }
    if (fighter.template.id === "07" && fighter.jinhsiAttackWindup > 0) {
      fighter.jinhsiAttackWindup = Math.max(0, fighter.jinhsiAttackWindup - dt);
      if (fighter.jinhsiAttackWindup === 0) {
        const pendingTarget = fighter.jinhsiWindupTarget;
        fighter.jinhsiWindupTarget = null;
        if (
          state === "playing"
          && pendingTarget?.hp > 0
          && fighter.hp > 0
          && fighter.stunned <= 0
          && fighter.freeze <= 0
          && fighter.vortexLockTimer <= 0
        ) {
          const attackTarget = nearestOpponent(fighter) || pendingTarget;
          performJinhsiSlash(fighter, attackTarget);
        }
      }
    }
    fighter.jinhsiSwingTime = Math.max(0, fighter.jinhsiSwingTime - dt);
    if (
      fighter.template.id === "07"
      && fighter.hp > 0
      && fighter.jinhsiSkillUnlocked
      && canUseSkills
      && fighter.jinhsiUltimatePhase === "idle"
      && fighter.stunned <= 0
      && fighter.freeze <= 0
      && fighter.vortexLockTimer <= 0
    ) {
      beginJinhsiSkill(fighter);
    }
    if (fighter.template.id === "08") updateWandererAeroState(fighter, dt);
    if (fighter.conductive && canUseSkills) updateConductiveState(fighter, dt);
    fighter.ultimateCooldown = Math.max(0, fighter.ultimateCooldown - dt);
    if (fighter.template.id === "03" && fighter.hp > 0) {
      if (fighter.skillClock > 0) fighter.skillClock = Math.max(0, fighter.skillClock - dt);
      if (fighter.skillClock === 0 && canUseSkills) {
        spawnWindField(fighter);
        fighter.skillClock = fighter.template.skillCooldown;
      }
      if (fighter.charge && canUseSkills) {
        fighter.charge.timer = Math.max(0, fighter.charge.timer - dt);
        if (fighter.charge.timer === 0) resolveJianxinCharge(fighter);
      }
    }
    if (fighter.template.id === "06" && fighter.hp > 0) {
      if (fighter.skillClock > 0) fighter.skillClock = Math.max(0, fighter.skillClock - dt);
      if (fighter.skillClock === 0 && canUseSkills) {
        spawnVerinaPlant(fighter, fighter.x, fighter.y, false);
        fighter.skillClock = fighter.template.skillCooldown;
      }
    }
    if (fighter.template.id === "09" && fighter.hp > 0) {
      if (fighter.skillClock > 0) fighter.skillClock = Math.max(0, fighter.skillClock - dt);
      if (
        fighter.skillClock === 0
        && canUseSkills
        && fighter.heartBarrierWindup <= 0
        && fighter.stunned <= 0
        && fighter.freeze <= 0
        && fighter.vortexLockTimer <= 0
      ) {
        triggerHeartSkill(fighter);
      }
    }
    if (fighter.template.id === "02") {
      fighter.abyssHomingCooldown = Math.max(0, fighter.abyssHomingCooldown - dt);
      if (fighter.abyssForm) {
        fighter.abyssEnergy = Math.max(0, fighter.abyssEnergy - fighter.template.abyssDrainPerSecond * dt);
        if (fighter.abyssEnergy <= 0) exitAbyssForm(fighter);
      } else if (canUseSkills && fighter.abyssEnergy >= fighter.template.abyssThreshold) {
        enterAbyssForm(fighter);
      }
    }
    if (fighter.template.id === "sigrika" && fighter.hp > 0) {
      if (fighter.skillClock > 0) fighter.skillClock = Math.max(0, fighter.skillClock - dt);
      if (
        fighter.skillClock === 0
        && canUseSkills
        && !fighter.sigrikaAirborne
        && fighter.stunned <= 0
        && fighter.freeze <= 0
        && fighter.vortexLockTimer <= 0
      ) {
        if (sigrikaUnlocked(fighter, 5)) {
          spawnSigrikaGiantRune(fighter, fighter.x, fighter.y);
          fighter.skillClock = fighter.template.skillCooldown;
        } else if (sigrikaUnlocked(fighter, 2)) {
          const skillTarget = nearestOpponent(fighter);
          if (skillTarget && distance(fighter, skillTarget) <= fighter.template.sigrikaSkillRange * CELL_SIZE) {
            spawnSigrikaField(fighter, skillTarget);
            fighter.skillClock = fighter.template.skillCooldown;
          }
        }
      }
    }
    if (canUseSkills && fighter.template.id === "kakarot-test" && fighter.specialEnergy >= 3 && fighter.deathSentenceClock > 0) {
      fighter.deathSentenceClock = Math.max(0, fighter.deathSentenceClock - dt);
      if (fighter.deathSentenceClock === 0 && fighter.hp > 0 && state === "playing") {
        triggerDeathSentence(fighter, nearestOpponent(fighter));
      }
    }
    if (
      fighter.template.ultimateType === "autoThreshold"
      && canUseSkills
      && fighter.overclock <= 0
      && fighter.hp > 0
      && fighter.hp < fighter.template.ultimateThreshold
      && fighter.ultimateCooldown <= 0
      && !fighter.voiceUltimatePending
    ) {
      fighter.ultimateCooldown = fighter.template.ultimateCooldown;
      const voiceEntries = voiceEntriesFor([fighter], "ultimate")
        .map((entry) => ({ ...entry, focus: false }));
      if (voiceEntries.length) {
        fighter.voiceUltimatePending = true;
        enqueueVoiceSequence(voiceEntries, {
          pauseGame: true,
          onComplete: () => {
            fighter.voiceUltimatePending = false;
            activateKakarotOverclock(fighter);
          }
        });
      } else {
        activateKakarotOverclock(fighter);
      }
    }

    function activateKakarotOverclock(fighter) {
      if (fighter.hp <= 0) return;
      fighter.overclock = fighter.template.ultimateDuration;
      fighter.flash = 1;
      effects.push({ type: "ring", x: fighter.x, y: fighter.y, radius: 14, growth: 760, life: 0.7, maxLife: 0.7, color: "#6df0e8", width: 10, kakarotFx: "awaken" });
      spawnBurst(fighter.x, fighter.y, "#9ffff3", 40, 310);
      announce(`${fighter.template.name} · ${fighter.template.ability}`, "#93fff4", 1.35);
      addLog(`${fighter.template.name} 生命低于 600，自动开启${fighter.template.ability}。`, "ability");
      playSound("lightning");
    }
    if (
      fighter.template.transformThreshold
      && canUseSkills
      && !fighter.horned
      && fighter.hp < fighter.template.transformThreshold
      && !fighter.voiceUltimatePending
    ) {
      const voiceEntries = voiceEntriesFor([fighter], "ultimate")
        .map((entry) => ({ ...entry, focus: false }));
      if (voiceEntries.length) {
        fighter.voiceUltimatePending = true;
        enqueueVoiceSequence(voiceEntries, {
          pauseGame: true,
          onComplete: () => {
            fighter.voiceUltimatePending = false;
            activateAnkoHornedForm(fighter);
          }
        });
        return;
      }
      activateAnkoHornedForm(fighter);
    }
    if (fighter.horned) tryStartBlackSheepSlam(fighter);

    function activateAnkoHornedForm(fighter) {
      if (fighter.hp <= 0 || fighter.horned) return;
      fighter.horned = true;
      fighter.attackClock = Math.min(fighter.attackClock, 0.35);
      fighter.flash = 1;
      effects.push({
        type: "ring",
        x: fighter.x,
        y: fighter.y,
        ankoFx: "awaken",
        radius: 12,
        growth: 520,
        life: 0.7,
        maxLife: 0.7,
        color: "#ffb1d3",
        width: 8
      });
      spawnBurst(fighter.x, fighter.y, "#ff9fc8", 36, 250);
      announce(`${fighter.template.name} · ${fighter.template.ability}`, "#ff9fc8", 1.4);
      addLog(`${fighter.template.name} 开启${fighter.template.ability}，长出羊角并解锁黑咩砸击。`, "ability");
      playSound("lightning");
    }
    if (fighter.overclock > 0) {
      fighter.overclock = Math.max(0, fighter.overclock - dt);
      if (fighter.overclock === 0) {
        announce(`${fighter.template.name} · ${fighter.template.ability}结束`, fighter.template.color, 1.2);
        addLog(`${fighter.template.name} 的${fighter.template.ability}状态结束。`, "system");
      }
    }
    if (fighter.paralyzed > 0) {
      fighter.paralyzed = Math.max(0, fighter.paralyzed - dt);
      fighter.paralyzeTick -= dt;
      if (fighter.paralyzeTick <= 0 && state === "playing") {
        fighter.paralyzeTick = 3;
        fighter.stunned = 0.8;
        const source = fighter === player ? enemy : player;
        announce(`${fighter.template.name} 受到电击 · 麻痹`, "#bda7ff", 0.9);
        addLog(`${fighter.template.name} 触发麻痹电击，停止行动 0.8 秒。`, "ability");
        applyDamage(fighter, 20, source, "麻痹电击", {
          color: "#bda7ff",
          ignoreVulnerability: true,
          noEnergy: true,
          quiet: true
        });
        spawnBurst(fighter.x, fighter.y, "#d2c3ff", 24, 220);
      }
    }
    if (fighter.burn > 0) {
      fighter.burn = Math.max(0, fighter.burn - dt);
      fighter.burnTick -= dt;
      if (fighter.burnTick <= 0 && state === "playing") {
        fighter.burnTick = 0.75;
        applyDamage(fighter, 13 + fighter.template.hp * 0.004, fighter === player ? enemy : player, "灼烧", {
          quiet: true,
          color: "#ff815c"
        });
      }
    }
  }

  function resolveCollision() {
    if (!player || !enemy || state !== "playing") return;
    if (
      player.jinhsiAirborne
      || enemy.jinhsiAirborne
      || player.aeroAirTimer > 0
      || enemy.aeroAirTimer > 0
      || player.aeroDashTimer > 0
      || enemy.aeroDashTimer > 0
      || isConductiveTraveling(player)
      || isConductiveTraveling(enemy)
    ) {
      player.inContact = false;
      enemy.inContact = false;
      return;
    }
    if (player.knockback || enemy.knockback) {
      player.inContact = false;
      enemy.inContact = false;
      return;
    }
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const minDistance = player.r + enemy.r;
    const dist = Math.hypot(dx, dy) || 0.001;
    if (dist >= minDistance + 2) {
      player.inContact = false;
      enemy.inContact = false;
      player.contactTime = 0;
      enemy.contactTime = 0;
      return;
    }

    const nx = dx / dist;
    const ny = dy / dist;
    if (dist < minDistance) {
      const overlap = minDistance - dist;
      const playerShare = player.aemeath?.hold ? 0 : enemy.aemeath?.hold ? 1 : 0.5;
      const enemyShare = enemy.aemeath?.hold ? 0 : 1 - playerShare;
      player.x -= nx * overlap * playerShare;
      player.y -= ny * overlap * playerShare;
      enemy.x += nx * overlap * enemyShare;
      enemy.y += ny * overlap * enemyShare;
    }

    const relativeX = player.vx - enemy.vx;
    const relativeY = player.vy - enemy.vy;
    const impactSpeed = Math.max(0, relativeX * nx + relativeY * ny);

    const playerNormal = player.vx * nx + player.vy * ny;
    const enemyNormal = enemy.vx * nx + enemy.vy * ny;
    if (impactSpeed > 0 && (playerNormal > 0 || enemyNormal < 0)) {
      if (playerNormal > 0) {
        player.vx -= 2 * playerNormal * nx;
        player.vy -= 2 * playerNormal * ny;
      }
      if (enemyNormal < 0) {
        enemy.vx -= 2 * enemyNormal * nx;
        enemy.vy -= 2 * enemyNormal * ny;
      }
      normalizeFighterVelocity(player);
      normalizeFighterVelocity(enemy);

      player.inContact = true;
      enemy.inContact = true;
      player.contactTime = 0.08;
      enemy.contactTime = 0.08;
      dom.battleStatus.textContent = "弹射共鸣中";

      addResonanceEnergy(player, 20);
      addResonanceEnergy(enemy, 20);
      spawnEnergyGain(player, 20);
      spawnEnergyGain(enemy, 20);

      const contactX = player.x + nx * player.r;
      const contactY = player.y + ny * player.r;
      const impactColor = Math.random() < 0.5 ? player.template.color : enemy.template.color;
      collisionLock = 0;
      spawnBurst(contactX, contactY, impactColor, 10, 130 + impactSpeed * 0.08);
      announce("碰撞共鸣", impactColor, 0.7);
      effects.push({
        type: "impact",
        x: contactX,
        y: contactY,
        life: 0.24,
        maxLife: 0.24,
        radius: 17 + impactSpeed * 0.035,
        color: impactColor
      });
      screenShake = Math.min(6, 1.5 + impactSpeed * 0.006);
      playSound("hit");
    }
  }

  function pinBrantBigAnchorFighters() {
    getActiveFighters().forEach((fighter) => {
      if (!fighter || fighter.template.id !== "04" || !fighter.brantBigAnchorLock || isCantarellaFeared(fighter)) return;
      fighter.x = ARENA_SIZE / 2;
      fighter.y = ARENA_SIZE / 2;
      fighter.vx = 0;
      fighter.vy = 0;
    });
  }

  function resolveMultiCollisions() {
    const fighters = getActiveFighters().filter((fighter) => (
      fighter.hp > 0
      && !fighter.jinhsiAirborne
      && fighter.aeroAirTimer <= 0
      && fighter.aeroDashTimer <= 0
      && !isConductiveTraveling(fighter)
    ));
    fighters.forEach((fighter) => {
      fighter.inContact = false;
    });
    for (let i = 0; i < fighters.length; i += 1) {
      for (let j = i + 1; j < fighters.length; j += 1) {
        const first = fighters[i];
        const second = fighters[j];
        if (first.knockback || second.knockback) continue;
        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const minDistance = first.r + second.r;
        if (dist > minDistance + 2) continue;
        const nx = dx / dist;
        const ny = dy / dist;
        if (first.vortexLockTimer > 0 || second.vortexLockTimer > 0) {
          const moving = first.vortexLockTimer > 0 ? second : first;
          const locked = first.vortexLockTimer > 0 ? first : second;
          if (moving.vortexLockTimer <= 0 && dist < minDistance) {
            moving.x = locked.x + nx * minDistance * (moving === first ? -1 : 1);
            moving.y = locked.y + ny * minDistance * (moving === first ? -1 : 1);
          }
          first.inContact = true;
          second.inContact = true;
          continue;
        }
        const invDist = 1 / dist;
        const penetration = minDistance - dist;
        if (penetration > 0) {
          const firstShare = first.aemeath?.hold ? 0 : second.aemeath?.hold ? 1 : 0.5;
          const secondShare = second.aemeath?.hold ? 0 : 1 - firstShare;
          first.x -= nx * penetration * firstShare;
          first.y -= ny * penetration * firstShare;
          second.x += nx * penetration * secondShare;
          second.y += ny * penetration * secondShare;
        }
        const relativeX = first.vx - second.vx;
        const relativeY = first.vy - second.vy;
        const impactSpeed = Math.max(0, relativeX * nx + relativeY * ny);
        if (impactSpeed > 0) {
          const firstNormal = first.vx * nx + first.vy * ny;
          const secondNormal = second.vx * nx + second.vy * ny;
          if (firstNormal > 0) {
            first.vx -= 2 * firstNormal * nx;
            first.vy -= 2 * firstNormal * ny;
          }
          if (secondNormal < 0) {
            second.vx -= 2 * secondNormal * nx;
            second.vy -= 2 * secondNormal * ny;
          }
          normalizeFighterVelocity(first);
          normalizeFighterVelocity(second);
          first.inContact = true;
          second.inContact = true;
          if (collisionLock <= 0) {
            collisionLock = 0.12;
            addResonanceEnergy(first, 20);
            addResonanceEnergy(second, 20);
            spawnEnergyGain(first, 20);
            spawnEnergyGain(second, 20);
            const contactX = first.x + nx * first.r;
            const contactY = first.y + ny * first.r;
            spawnBurst(contactX, contactY, "#fff3bd", 8, 120);
            effects.push({ type: "impact", x: contactX, y: contactY, life: 0.2, maxLife: 0.2, radius: 15 + impactSpeed * 0.03, color: "#ffd86a" });
            screenShake = Math.min(6, 1.5 + impactSpeed * 0.005);
            playSound("hit");
          }
        }
      }
    }
  }

  function normalizeFighterVelocity(fighter) {
    const speed = Math.hypot(fighter.vx, fighter.vy) || 1;
    const targetSpeed = getEffectiveMoveSpeed(fighter);
    fighter.vx = (fighter.vx / speed) * targetSpeed;
    fighter.vy = (fighter.vy / speed) * targetSpeed;
  }

  function getEffectiveMoveSpeed(fighter) {
    if (fighter.template.id === "04" && fighter.brantBigAnchorLock && !isCantarellaFeared(fighter)) return 0;
    let baseSpeed = fighter.moveSpeed;
    if (fighter.template.id === "02" && fighter.abyssForm) baseSpeed = fighter.template.abyssFormSpeed * CELL_SIZE;
    let multiplier = fighter.frenzy > 0 ? 1.24 : 1;
    if (fighter.template.ultimateType === "autoThreshold" && fighter.overclock > 0) multiplier *= 2;
    if (fighter.timeForceTimer > 0) multiplier *= 1.3;
    if (fighter.timeSlowTimer > 0) multiplier *= 0.7;
    if (fighter.verinaSlowTimer > 0) multiplier *= 0.5;
    if (fighter.cantarellaSlowTimer > 0) multiplier *= fighter.template.mirageSlowMultiplier || 0.2;
    if (fighter.heartLanternSlowTimer > 0) multiplier *= 1 - fighter.heartLanternSlow;
    if (fighter.template.id === "04" && fighter.brantUltimateTimer > 0) multiplier *= 2;
    return baseSpeed * multiplier;
  }

  function getActionSpeed(fighter) {
    let multiplier = 1;
    if (fighter.timeForceTimer > 0) multiplier *= 1.3;
    if (fighter.timeSlowTimer > 0) multiplier *= 0.7;
    return multiplier;
  }

  function getEnergyEfficiency(fighter) {
    return fighter.template.ultimateType === "autoThreshold" && fighter.overclock > 0 ? 2 : 1;
  }

  function addResonanceEnergy(fighter, amount) {
    fighter.energy = Math.min(100, fighter.energy + amount * getEnergyEfficiency(fighter));
  }

  function updateCombat(dt) {
    const playerTarget = nearestOpponent(player) || (enemy.hp > 0 ? enemy : null);
    const enemyTarget = nearestOpponent(enemy) || (player.hp > 0 ? player : null);
    if (player.hp > 0 && playerTarget && player.vortexLockTimer <= 0) updateWandererCombatState(player, playerTarget, dt);
    if (state !== "playing") return;
    if (enemy.hp > 0 && enemyTarget && enemy.vortexLockTimer <= 0) updateWandererCombatState(enemy, enemyTarget, dt);
    if (state !== "playing") return;
    if (player.hp > 0 && (playerTarget?.hp > 0 || player.aemeath)) handleAbility(player, playerTarget, dt);
    if (state !== "playing" || voicePauseActive) return;
    if (enemy.hp > 0 && (enemyTarget?.hp > 0 || enemy.aemeath)) handleAbility(enemy, enemyTarget, dt);
    if (state !== "playing" || voicePauseActive) return;
    if (player.hp > 0 && playerTarget?.hp > 0) tryBasicAttack(player, playerTarget);
    if (state === "playing" && !voicePauseActive && enemy.hp > 0 && enemyTarget?.hp > 0) tryBasicAttack(enemy, enemyTarget);
  }

  function updateCombatSingle(fighter, opponent, dt) {
    handleAbility(fighter, opponent, dt);
    if (state === "playing" && !voicePauseActive) tryBasicAttack(fighter, opponent);
  }

  function enterAemeathMech(fighter) {
    const kit = fighter.template.aemeath;
    const unit = fighter.aemeath;
    unit.form = "mech";
    unit.sync = 0;
    unit.brake = 0;
    unit.hold = null;
    unit.cast = null;
    unit.finisherUsed = false;
    unit.skillClock = kit.wingCooldown;
    fighter.hp = fighter.maxHp = kit.mechHp;
    fighter.moveSpeed = kit.mechSpeed[unit.tier] * CELL_SIZE;
    fighter.attackClock = 0;
    normalizeFighterVelocity(fighter);
  }

  function holdAemeathMovement(fighter) {
    const unit = fighter.aemeath;
    if (!unit.hold) unit.hold = { vx: fighter.vx, vy: fighter.vy };
    fighter.vx = 0;
    fighter.vy = 0;
  }

  function aemeathWallContacts(fighter) {
    // Each bit identifies an arena edge. Sustained contact with one edge counts only once.
    const edge = BOUNDARY + fighter.r + 1e-6;
    return (fighter.x <= edge ? 1 : fighter.x >= ARENA_SIZE - edge ? 2 : 0)
      | (fighter.y <= edge ? 4 : fighter.y >= ARENA_SIZE - edge ? 8 : 0);
  }

  function brakeAemeathAtWall(fighter) {
    const contacts = aemeathWallContacts(fighter);
    const unit = fighter.aemeath;
    if (!contacts) return;
    const nx = (contacts & 1) ? -1 : (contacts & 2) ? 1 : 0;
    const ny = (contacts & 4) ? -1 : (contacts & 8) ? 1 : 0;
    if (nx) fighter.vx = -nx * Math.abs(fighter.vx);
    if (ny) fighter.vy = -ny * Math.abs(fighter.vy);
    const newContact = contacts & ~unit.wallContacts;
    unit.wallContacts = contacts;
    if (!newContact || ++unit.wallHits < fighter.template.aemeath.wallsToBrake) return;
    unit.wallHits = 0;
    unit.brake = fighter.template.aemeath.brakeDuration;
    holdAemeathMovement(fighter);
    addAemeathFx(fighter, "brake", { angle: Math.atan2(ny, nx) });
    gainAemeathSync(fighter, 5);
  }

  function resumeAemeathMovement(fighter) {
    const unit = fighter.aemeath;
    if (!unit.hold || unit.brake > 0 || unit.cast?.type === "wings" || unit.cast?.type === "finish") return;
    fighter.vx = unit.hold.vx;
    fighter.vy = unit.hold.vy;
    unit.hold = null;
    normalizeFighterVelocity(fighter);
  }

  function canBeginAemeathAction(fighter, replacingCast = null) {
    return fighter.hp > 0 && fighter.aemeath.form !== "down" && fighter.aemeath.cast === replacingCast
      && state === "playing" && !voicePauseActive && (!timeStopOwner || timeStopOwner === fighter)
      && fighter.stunned <= 0 && fighter.freeze <= 0 && fighter.vortexLockTimer <= 0 && !fighter.knockback;
  }

  function beginAemeathAttack(fighter, target) {
    if (!target || target.hp <= 0 || fighter.attackClock > 0 || !canBeginAemeathAction(fighter)) return false;
    const mech = fighter.aemeath.form === "mech";
    if (mech && (fighter.aemeath.hold || Math.hypot(fighter.vx, fighter.vy) < 0.01)) return false;
    const range = getAttackRangeCells(fighter) * CELL_SIZE;
    if (distance(fighter, target) > range + target.r) return false;
    fighter.attackClock = mech ? fighter.template.aemeath.mechAttackCooldown : fighter.template.attackCooldown;
    if (takeFearSelfHit(fighter, mech ? fighter.template.aemeath.slashDamage[fighter.aemeath.tier] : fighter.template.attackDamage)) return true;
    const cast = {
      type: mech ? "slash" : "thrust", x: fighter.x, y: fighter.y, age: 0,
      angle: Math.atan2(target.y - fighter.y, target.x - fighter.x), tier: fighter.aemeath.tier
    };
    fighter.aemeath.cast = cast;
    addAemeathFx(fighter, cast.type, { ...cast, cast });
    return true;
  }

  function beginAemeathSkill(fighter) {
    const unit = fighter.aemeath;
    if (unit.skillClock > 0 || isCantarellaFeared(fighter) || !canBeginAemeathAction(fighter)) return false;
    if (unit.form === "human") {
      if (unit.tier >= 4) return false;
      unit.tier += 1;
      unit.skillClock = fighter.template.skillCooldown;
      addAemeathFx(fighter, "attune", { tier: unit.tier });
      spawnDamageText(fighter.x, fighter.y - fighter.r, `过载 ${unit.tier}/4`, "#91f8ee", true);
      return true;
    }
    const angles = Array.from({ length: 6 }, () => random(0, Math.PI * 2));
    const cast = {
      type: "wings", age: 0, fired: 0, x: fighter.x, y: fighter.y, tier: unit.tier,
      ports: buildAemeathPorts(fighter, angles)
    };
    unit.skillClock = fighter.template.aemeath.wingCooldown;
    unit.cast = cast;
    holdAemeathMovement(fighter);
    addAemeathFx(fighter, "wings", { ...cast, cast });
    return true;
  }

  function beginAemeathUltimate(fighter, replacingCast = null) {
    const unit = fighter.aemeath;
    if (unit.form !== "mech" || unit.finisherUsed || unit.sync < 100 || isCantarellaFeared(fighter) || !canBeginAemeathAction(fighter, replacingCast)) return false;
    if (replacingCast?.type === "wings" && replacingCast.fired < replacingCast.ports.length) {
      unit.wingVolley = replacingCast;
    } else if (replacingCast?.type === "slash" && replacingCast.age < 0.24) {
      replacingCast.cancelled = true;
    }
    const cast = { type: "finish", age: 0, x: fighter.x, y: fighter.y, tier: unit.tier };
    unit.finisherUsed = true;
    unit.cast = cast;
    holdAemeathMovement(fighter);
    addAemeathFx(fighter, "finish", { ...cast, cast });
    announce("爱弥斯 · 拉海洛降临", "#a6fff4", 1.2);
    addLog("爱弥斯同步率已满，开始召唤拉海洛。", "ability");
    return true;
  }

  function resolveAemeathHit(fighter, cast, port) {
    const kit = fighter.template.aemeath;
    if (cast.type === "finish") {
      aemeathGroundAttacks.push({
        kind: "centralSword", owner: fighter, x: ARENA_SIZE / 2, y: ARENA_SIZE / 2,
        radius: kit.finishRange * CELL_SIZE, tier: cast.tier, damage: kit.finishDamage[cast.tier],
        age: 0, delay: kit.finishFallDelay, tail: 2.34, landed: false
      });
      return;
    }
    playSound(`aemeath-${cast.type}`);
    let targets, damage, label;
    if (cast.type === "thrust" || port) {
      const scale = CELL_SIZE / 64;
      const x = cast.x + (port ? port.x * scale : 0);
      const y = cast.y + (port ? port.y * scale : 0);
      const angle = port ? port.angle : cast.angle;
      const length = port ? port.length * scale : fighter.template.attackRange * CELL_SIZE;
      const endX = x + Math.cos(angle) * length, endY = y + Math.sin(angle) * length;
      targets = traceHostileUnits(fighter, CELL_SIZE * 0.1, x, y, endX, endY).map(hit => hit.unit);
      if (!port) {
        aemeathGroundAttacks.push({
          kind: "lightSword", owner: fighter, x: endX, y: endY, angle, tier: cast.tier,
          radius: kit.lightSwordRadius * CELL_SIZE, damage: kit.lightSwordDamage,
          age: 0, delay: kit.lightSwordDelay, tail: 0.46, landed: false
        });
      }
      damage = port ? kit.wingDamage[cast.tier] : fighter.template.attackDamage;
      label = port ? "光翼激光" : "直线刺击";
    } else {
      const radius = kit.slashRange * CELL_SIZE;
      aemeathGroundAttacks.push({
        kind: "arcWall", owner: fighter, x: cast.x, y: cast.y, angle: cast.angle, tier: cast.tier,
        radius, damage: kit.arcWallDamage[cast.tier], age: 0, delay: kit.arcWallDelay, tail: 0.55, landed: false
      });
      targets = getDamageableUnits().filter(target => {
        if (target.side === fighter.side || target.hp <= 0 || distance(cast, target) > radius + target.r) return false;
        const dx = target.x - cast.x, dy = target.y - cast.y;
        const forward = dx * Math.cos(cast.angle) + dy * Math.sin(cast.angle);
        if (forward >= 0) return true;
        const lateral = Math.abs(dy * Math.cos(cast.angle) - dx * Math.sin(cast.angle));
        return Math.hypot(forward, Math.max(0, lateral - radius)) <= target.r;
      });
      damage = kit.slashDamage[cast.tier];
      label = "移动弧斩";
    }
    const melee = cast.type === "thrust" || cast.type === "slash";
    const deal = melee ? applyDamage : applySpecialDamage;
    let landed = false;
    for (const target of targets) {
      if (state !== "playing" || fighter.hp <= 0) break;
      const hit = { x: target.x, y: target.y };
      if (deal(target, damage, fighter, label, { color: "#adfff2", melee, noEnergy: true }) > 0) {
        landed = true;
        addAemeathFx(fighter, "hit", hit);
      }
    }
    const unit = fighter.aemeath;
    if (landed && unit.form === "mech") {
      const gain = port ? (cast.tier === 4 ? 25 : 15) : (cast.tier === 4 ? 10 : 5);
      gainAemeathSync(fighter, gain);
    }
  }

  function gainAemeathSync(fighter, amount) {
    const unit = fighter.aemeath;
    if (unit.finisherUsed || unit.sync >= 100) return;
    unit.sync = Math.min(100, unit.sync + amount);
    if (unit.sync === 100) beginAemeathUltimate(fighter, unit.cast);
  }

  function touchesAemeathArc(arc, target) {
    const dx = target.x - arc.x, dy = target.y - arc.y;
    const cos = Math.cos(arc.angle), sin = Math.sin(arc.angle);
    const forward = dx * cos + dy * sin;
    const lateral = dy * cos - dx * sin;
    // Behind the sweep plane, only the two endpoints of the semicircle can intersect.
    const gap = forward >= 0 ? Math.abs(Math.hypot(dx, dy) - arc.radius)
      : Math.hypot(forward, Math.abs(lateral) - arc.radius);
    return gap <= target.r + 1e-8;
  }

  function updateAemeathGroundAttacks(dt) {
    if (state !== "playing" || voicePauseActive || timeStopTimer > 0) return;
    for (let i = aemeathGroundAttacks.length - 1; i >= 0; i--) {
      const field = aemeathGroundAttacks[i];
      field.age += dt;
      if (!field.landed && field.age + 1e-8 >= field.delay) {
        field.landed = true;
        field.age = Math.max(field.age, field.delay);
        if (field.kind === "centralSword") playSound("aemeath-finish");
        if (field.damage > 0) {
          const lightSword = field.kind === "lightSword";
          const wall = field.kind === "arcWall";
          const deal = lightSword ? applyDamage : applySpecialDamage;
          const label = lightSword ? "光剑落击" : wall ? "弧线光墙" : "拉海洛降临";
          for (const target of getDamageableUnits()) {
            if (target.side === field.owner.side || target.hp <= 0) continue;
            const inRange = wall ? touchesAemeathArc(field, target)
              : distance(field, target) <= field.radius + (lightSword ? 0 : target.r) + 1e-8;
            if (inRange) deal(target, field.damage, field.owner, label, { color: lightSword ? "#ffdb98" : "#adfff2", noEnergy: true });
          }
        }
      }
      if (field.age >= field.delay + field.tail) aemeathGroundAttacks.splice(i, 1);
    }
  }

  function fireReadyAemeathWings(fighter, cast) {
    while (cast.fired < cast.ports.length && cast.age + 1e-8 >= 2 + 0.2 * cast.fired) {
      resolveAemeathHit(fighter, cast, cast.ports[cast.fired++]);
      if (fighter.hp <= 0 || state !== "playing" || cast.cancelled) break;
    }
  }

  function updateAemeathState(fighter, dt) {
    const unit = fighter.aemeath;
    if (fighter.hp <= 0 || unit.form === "down") return;
    unit.skillClock = Math.max(0, unit.skillClock - dt);
    if (unit.skillClock < 1e-8) unit.skillClock = 0;
    if (fighter.freeze > 0 || fighter.stunned > 0 || fighter.vortexLockTimer > 0 || fighter.knockback) return;
    if (isCantarellaFeared(fighter) && unit.cast?.type !== "thrust" && unit.cast?.type !== "slash") return;
    if (unit.wingVolley && !isCantarellaFeared(fighter)) {
      unit.wingVolley.age += dt;
      fireReadyAemeathWings(fighter, unit.wingVolley);
      if (unit.wingVolley && unit.wingVolley.fired === unit.wingVolley.ports.length) unit.wingVolley = null;
      if (fighter.hp <= 0 || state !== "playing") return;
    }
    const cast = unit.cast;
    if (!cast) return;
    cast.age += dt;
    if (cast.type === "wings") {
      fireReadyAemeathWings(fighter, cast);
      if (cast.fired < cast.ports.length) return;
    } else {
      const impactAt = cast.type === "finish" ? 2 : cast.type === "slash" ? 0.24 : 0.18;
      if (cast.age + 1e-8 < impactAt) return;
      resolveAemeathHit(fighter, cast);
    }
    if (unit.cast === cast) {
      unit.cast = null;
      resumeAemeathMovement(fighter);
    }
  }

  function updateWandererCombatState(fighter, opponent, dt) {
    if (fighter.knifeCount <= 0 || isCantarellaFeared(fighter)) return;
    fighter.knifeAngle = (fighter.knifeAngle + (Math.PI * 2 / 3) * dt) % (Math.PI * 2);
    fighter.knifeHitLocks = fighter.knifeHitLocks.map((remaining) => Math.max(0, remaining - dt));
    if (state !== "playing") return;

    const orbitRadius = fighter.template.knifeOrbitRadius * CELL_SIZE;
    const targets = getDamageableUnits().filter((target) => target.side !== fighter.side && target.hp > 0);
    for (const target of targets) {
      const dx = target.x - fighter.x;
      const dy = target.y - fighter.y;
      const targetDistance = Math.hypot(dx, dy);
      if (Math.abs(targetDistance - orbitRadius) > target.r + CELL_SIZE * 0.42) continue;
      const targetAngle = Math.atan2(dy, dx);
      for (let index = 0; index < fighter.knifeCount; index += 1) {
        if ((fighter.knifeHitLocks[index] || 0) > 0) continue;
        const knifeAngle = fighter.knifeAngle + (index / fighter.knifeCount) * Math.PI * 2;
        const difference = Math.abs(Math.atan2(
          Math.sin(targetAngle - knifeAngle),
          Math.cos(targetAngle - knifeAngle)
        ));
        if (difference > 0.38) continue;
        fighter.knifeHitLocks[index] = 1.1;
        effects.push({
          type: "ring",
          x: target.x,
          y: target.y,
          radius: 8,
          growth: 320,
          life: 0.35,
          maxLife: 0.35,
          color: "#ffd76b",
          width: 5
        });
        spawnBurst(target.x, target.y, "#ffd76b", 18, 180);
        applySpecialDamage(target, fighter.template.knifeDamage, fighter, "时序飞刃", {
          color: "#ffd76b",
          noEnergy: true
        });
        if (state !== "playing" || target.hp <= 0) break;
      }
      if (state !== "playing") break;
    }
  }

  function addAeroWind(fighter, amount) {
    if (fighter.aeroUltimateTimer > 0) return;
    const previous = fighter.aeroWind;
    fighter.aeroWind = Math.min(fighter.template.aeroWindMax, previous + amount);
    if (fighter.aeroWind === previous) return;
    if (fighter.aeroWind === fighter.template.aeroWindMax) {
      fighter.aeroWindUnlockTimer = fighter.template.aeroWindUnlockDelay;
    }
    spawnDamageText(fighter.x, fighter.y - fighter.r, "+" + (fighter.aeroWind - previous) + " 风息", "#72efb5", true);
  }

  function updateWandererAeroState(fighter, dt) {
    if (fighter.hp <= 0 || state !== "playing") return;
    if (fighter.aeroUltimateTimer > 0) {
      fighter.aeroUltimateTimer = Math.max(0, fighter.aeroUltimateTimer - dt);
      fighter.aeroStrikeClock = Math.max(0, fighter.aeroStrikeClock - dt);
      if (!isCantarellaFeared(fighter) && fighter.aeroStrikeClock <= 0 && fighter.aeroDashTimer <= 0) {
        startAeroStrike(fighter);
      }
      if (fighter.aeroUltimateTimer <= 1e-8) {
        fighter.aeroUltimateTimer = 0;
        fighter.aeroDashTimer = 0;
        endAeroStrike(fighter);
        announce(fighter.template.name + " · 无相结束", fighter.template.color, 1);
        addLog(fighter.template.name + " 的「飘渺无相」结束，恢复常规战斗。", "system");
      }
      return;
    }

    fighter.aeroDashClock = Math.max(0, fighter.aeroDashClock - dt);
    fighter.aeroWindUnlockTimer = Math.max(0, fighter.aeroWindUnlockTimer - dt);
    if (isCantarellaFeared(fighter)) return;
    if (fighter.aeroAirTimer > 0) {
      fighter.aeroAirTimer = Math.max(0, fighter.aeroAirTimer - dt);
      if (fighter.aeroAirSecondClock > 0) {
        fighter.aeroAirSecondClock = Math.max(0, fighter.aeroAirSecondClock - dt);
        if (fighter.aeroAirSecondClock === 0) performAeroLineSlash(fighter, Math.PI * 0.75, true);
      }
      if (fighter.aeroAirTimer === 0) {
        const speed = getEffectiveMoveSpeed(fighter);
        fighter.vx = fighter.aeroAirResumeX * speed;
        fighter.vy = fighter.aeroAirResumeY * speed;
      }
      return;
    }

    if (
      fighter.aeroDashTimer <= 0
      && fighter.aeroWind >= fighter.template.aeroWindMax
      && fighter.aeroWindUnlockTimer <= 0
      && fighter.stunned <= 0
      && fighter.freeze <= 0
      && !fighter.knockback
    ) {
      beginAeroAerialAttack(fighter);
    }
  }

  function steerAeroMovement(fighter, target, dt) {
    const config = fighter.template;
    const orbiting = fighter.aeroUltimateTimer > 0;
    if (!target) {
      fighter.aeroWaitingForTarget = true;
      fighter.aeroOrbitWallContact = false;
      fighter.vx = 0;
      fighter.vy = 0;
      if (fighter.aeroDashTimer > 0) {
        fighter.aeroDashTimer = 0;
        endAeroStrike(fighter);
      }
      return;
    }

    if (fighter.aeroWaitingForTarget && !orbiting) {
      const heading = Math.atan2(target.y - fighter.y, target.x - fighter.x);
      const speed = getEffectiveMoveSpeed(fighter);
      fighter.vx = Math.cos(heading) * speed;
      fighter.vy = Math.sin(heading) * speed;
    }
    fighter.aeroWaitingForTarget = false;
    if (fighter.aeroDashTimer <= 0 && fighter.aeroDashClock <= 0 && !orbiting) {
      const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
      startAeroDash(fighter, angle, config.aeroDashDistance, "风迹突进");
      fighter.aeroDashClock = config.aeroDashCooldown;
    }

    if (fighter.aeroDashTimer > 0) {
      const speed = (fighter.aeroDashSpeed || config.aeroDashSpeed) * CELL_SIZE;
      fighter.vx = Math.cos(fighter.aeroDashAngle) * speed;
      fighter.vy = Math.sin(fighter.aeroDashAngle) * speed;
    } else if (orbiting) {
      const targetDistance = distance(fighter, target);
      const angle = Math.atan2(fighter.y - target.y, fighter.x - target.x);
      const travel = getEffectiveMoveSpeed(fighter) * dt;
      const radius = config.aeroOrbitDistance * CELL_SIZE;
      // Keep enough sideways movement to pull away from corners and follow the orbit.
      const radialLimit = travel * (fighter.aeroOrbitWallContact ? 0.45 : 0.8);
      const radialStep = clamp(radius - targetDistance, -radialLimit, radialLimit);
      const nextDistance = targetDistance + radialStep;
      const arcLength = Math.sqrt(Math.max(0, travel * travel - radialStep * radialStep));
      const nextAngle = angle + fighter.aeroOrbitDirection * arcLength / Math.max(CELL_SIZE, targetDistance + radialStep / 2);
      fighter.vx = (target.x + Math.cos(nextAngle) * nextDistance - fighter.x) / dt;
      fighter.vy = (target.y + Math.sin(nextAngle) * nextDistance - fighter.y) / dt;
    }
  }

  function startAeroDash(fighter, angle, distanceCells, label, speedCells = fighter.template.aeroDashSpeed) {
    fighter.aeroDashAngle = angle;
    fighter.aeroDashSpeed = speedCells;
    fighter.aeroDashTimer = distanceCells / speedCells;
    effects.push({
      type: "aeroDashBurst", aeroFx: "dash",
      fighter,
      x: fighter.x,
      y: fighter.y,
      angle,
      length: distanceCells * CELL_SIZE,
      life: 0.34,
      maxLife: 0.34,
      color: fighter.template.color
    });
    announce(fighter.template.name + " · " + label, fighter.template.color, 0.75);
    playSound("windup");
  }

  function beginAeroAerialAttack(fighter) {
    if (
      !fighter
      || fighter.aeroUltimateTimer > 0
      || fighter.aeroWind < fighter.template.aeroWindMax
      || fighter.aeroAirTimer > 0
    ) return;
    const currentSpeed = Math.hypot(fighter.vx, fighter.vy);
    const target = nearestOpponent(fighter);
    const fallbackAngle = target ? Math.atan2(target.y - fighter.y, target.x - fighter.x) : fighter.jinhsiAttackAngle;
    fighter.aeroAirResumeX = currentSpeed > 0 ? fighter.vx / currentSpeed : Math.cos(fallbackAngle);
    fighter.aeroAirResumeY = currentSpeed > 0 ? fighter.vy / currentSpeed : Math.sin(fallbackAngle);
    fighter.aeroAirTimer = fighter.template.aeroAirDuration;
    fighter.aeroAirSecondClock = 1;
    fighter.vx = 0;
    fighter.vy = 0;
    performAeroLineSlash(fighter, Math.PI * 0.25, false);
    playAttackVoice(fighter);
    announce(`${fighter.template.name} · 双刃凌空`, fighter.template.color, 0.8);
    addLog(`${fighter.template.name} 升空释放第一段全场斜斩，消耗 50 风息。`, "ability");
  }

  function performAeroLineSlash(fighter, angle, second) {
    if (fighter.aeroWind < fighter.template.aeroWindAttackCost) return false;
    fighter.aeroWind = Math.max(0, fighter.aeroWind - fighter.template.aeroWindAttackCost);
    healFighter(fighter, fighter.template.aeroSlashHeal, { color: fighter.template.color });
    performDiagonalSlash(fighter, angle, second, fighter.template.aeroSlashDamage, "双刃斩风");
    if (second) addLog(`${fighter.template.name} 完成两次风息斩击。`, "ability");
    return true;
  }

  function performDiagonalSlash(fighter, angle, second, damage, label) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const slashX = ARENA_SIZE / 2;
    const slashY = ARENA_SIZE / 2;
    const color = fighter.template.color;
    effects.push({
      type: "aeroSlash",
      ...(fighter.conductive ? { voltFx: "finish" } : {}),
      ...(fighter.template.id === "08" ? { aeroFx: "slash" } : {}),
      fighter,
      x: slashX,
      y: slashY,
      angle,
      mirror: second,
      life: 0.5,
      maxLife: 0.5,
      color
    });
    getDamageableUnits()
      .filter((target) => target.side !== fighter.side && target.hp > 0)
      .forEach((target) => {
        const dx = target.x - slashX;
        const dy = target.y - slashY;
        const lateral = -dx * sin + dy * cos;
        if (Math.abs(lateral) > CELL_SIZE * 1.05 + targetHitRadius(target, target.r * 0.28)) return;
        applyDamage(target, damage, fighter, label, { color, melee: true });
        effects.push({
          type: "aeroHit",
          ...(fighter.conductive ? { voltFx: "impact" } : {}),
          ...(fighter.template.id === "08" ? { aeroFx: "impact" } : {}),
          x: target.x,
          y: target.y,
          angle,
          life: 0.38,
          maxLife: 0.38,
          color
        });
        spawnBurst(target.x, target.y, color, second ? 24 : 18, second ? 280 : 220, fighter.template.id === "08" ? "aero" : fighter.conductive ? "volt" : undefined);
      });
    spawnBurst(fighter.x, fighter.y, color, 18, 180, fighter.template.id === "08" ? "aero" : fighter.conductive ? "volt" : undefined);
    playSound(second ? "blade" : "sword");
  }

  function startAeroStrike(fighter) {
    const config = fighter.template;
    const target = nearestOpponent(fighter);
    if (!target) return;
    const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
    fighter.aeroStrikeClock = config.aeroStrikeInterval;
    const trail = {
      type: "aeroGreenTrail", aeroFx: "path",
      points: [{ x: fighter.x, y: fighter.y }],
      active: true,
      life: 2,
      maxLife: 2,
      color: "#72efb5"
    };
    effects.push(trail);
    fighter.aeroDashAngle = angle;
    fighter.aeroDashSpeed = config.aeroStrikeSpeed;
    fighter.aeroDashTimer = config.aeroStrikeDistance / config.aeroStrikeSpeed;
    fighter.aeroDashDamage = config.aeroStrikeDamage;
    fighter.aeroDashHitIds = new Set();
    fighter.aeroDashTrail = trail;
    effects.push({
      type: "aeroDashBurst", aeroFx: "dash",
      fighter,
      x: fighter.x,
      y: fighter.y,
      angle,
      length: config.aeroStrikeDistance * CELL_SIZE,
      life: 0.34,
      maxLife: 0.34,
      color: config.color
    });
    playAttackVoice(fighter);
    addLog(`${fighter.template.name} 化作绿色残影，以 ${config.aeroStrikeSpeed} 格/秒朝最近敌人突进 ${config.aeroStrikeDistance} 格。`, "ability");
    playSound("windup");
  }

  function applyAeroStrikeDamage(fighter, fromX, fromY) {
    const hits = traceHostileUnits(fighter, fighter.r * 0.82, fromX, fromY, fighter.x, fighter.y);
    if (!hits.length) return;
    if (!fighter.aeroDashHitIds) fighter.aeroDashHitIds = new Set();
    hits.forEach((hit) => {
      if (hit.unit.hp <= 0 || fighter.aeroDashHitIds.has(hit.unit)) return;
      fighter.aeroDashHitIds.add(hit.unit);
      applySpecialDamage(hit.unit, fighter.aeroDashDamage, fighter, "无相突进", {
        color: "#72efb5",
        noEnergy: true
      });
      effects.push({
        type: "aeroHit",
        x: hit.unit.x,
        aeroFx: "impact",
        y: hit.unit.y,
        angle: fighter.aeroDashAngle,
        life: 0.34,
        maxLife: 0.34,
        color: "#72efb5"
      });
      spawnBurst(hit.unit.x, hit.unit.y, "#72efb5", 14, 200, "aero");
    });
  }

  function endAeroStrike(fighter) {
    if (fighter.aeroDashTrail) fighter.aeroDashTrail.active = false;
    fighter.aeroDashTrail = null;
    fighter.aeroDashDamage = 0;
    fighter.aeroDashHitIds = null;
    fighter.aeroDashSpeed = fighter.template.aeroDashSpeed;
  }

  function traceHostileUnits(owner, collisionRadius, startX, startY, endX, endY) {
    const dx = endX - startX;
    const dy = endY - startY;
    const segmentLengthSquared = dx * dx + dy * dy;
    return getDamageableUnits()
      .filter((unit) => unit.side !== owner.side && unit.hp > 0)
      .map((unit) => {
        const hitRadius = collisionRadius + unit.r;
        const offsetX = startX - unit.x;
        const offsetY = startY - unit.y;
        const c = offsetX * offsetX + offsetY * offsetY - hitRadius * hitRadius;
        let progress = 0;
        if (c > 0) {
          if (segmentLengthSquared <= 0.0001) return null;
          const b = 2 * (offsetX * dx + offsetY * dy);
          const discriminant = b * b - 4 * segmentLengthSquared * c;
          if (discriminant < 0) return null;
          progress = (-b - Math.sqrt(discriminant)) / (2 * segmentLengthSquared);
          if (progress < 0 || progress > 1) return null;
        }
        return {
          unit,
          progress,
          x: startX + dx * progress,
          y: startY + dy * progress
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.progress - b.progress);
  }

  function conductiveMotion(x, y, vx, vy, dt, margin = 0) {
    const min = BOUNDARY + margin;
    const max = ARENA_SIZE - BOUNDARY - margin;
    const wallTimeX = vx === 0 ? Infinity : ((vx > 0 ? max : min) - x) / vx;
    const wallTimeY = vy === 0 ? Infinity : ((vy > 0 ? max : min) - y) / vy;
    let limit = Math.max(0, Math.min(wallTimeX, wallTimeY));
    const timeToEdge = Math.min(dt, limit);
    const barrier = heartBarrierBlockingProjectile(x, y, x + vx * timeToEdge, y + vy * timeToEdge, margin);
    if (barrier) {
      const edgeX = barrier.x - Math.sign(vx) * (barrier.halfWidth + margin);
      limit = Math.min(limit, vx === 0 ? 0 : Math.max(0, (edgeX - x) / vx));
    }
    const travel = Math.min(dt, limit);
    return { x: x + vx * travel, y: y + vy * travel, time: travel, blocked: limit <= dt };
  }

  function conductiveTargets(fighter, radius) {
    return getDamageableUnits().filter((target) => (
      target.hp > 0 && target.side !== fighter.side && distance(fighter, target) <= radius + targetHitRadius(target)
    ));
  }

  function conductiveShotAngle(fighter) {
    const target = nearestOpponent(fighter);
    return target ? Math.atan2(target.y - fighter.y, target.x - fighter.x) : fighter.conductive.aim;
  }

  function fireConductiveArrows(fighter, angle, offsets, speed, empowered = false) {
    const config = fighter.template.conductive;
    fighter.conductive.aim = angle;
    speed *= CELL_SIZE;
    for (const offset of offsets) {
      const direction = angle + offset * Math.PI / 180;
      projectiles.push({
        owner: fighter,
        kind: "conductiveArrow",
        independent: true,
        empowered,
        x: fighter.x,
        y: fighter.y,
        previousX: fighter.x,
        previousY: fighter.y,
        vx: Math.cos(direction) * speed,
        vy: Math.sin(direction) * speed,
        r: empowered ? 7 : 3.5,
        damage: empowered ? config.ultimateArrowDamage : config.arrowDamage,
        color: fighter.template.color
      });
    }
    playSound(empowered ? "lightning" : "shot");
  }

  function updateConductiveArrow(arrow, dt) {
    const { x, y, blocked } = conductiveMotion(arrow.x, arrow.y, arrow.vx, arrow.vy, dt);
    const hit = traceHostileUnits(arrow.owner, arrow.r, arrow.x, arrow.y, x, y)[0];
    arrow.previousX = arrow.x;
    arrow.previousY = arrow.y;
    arrow.x = hit ? hit.x : x;
    arrow.y = hit ? hit.y : y;
    if (hit) {
      const strike = arrow.empowered ? applySpecialDamage : applyDamage;
      const dealt = strike(hit.unit, arrow.damage, arrow.owner, arrow.empowered ? "千声雷箭" : "导电箭矢", {
        color: arrow.color,
        conductiveStrike: true
      });
      if (arrow.empowered && dealt > 0) spawnConductiveLightning(hit.unit);
      spawnBurst(arrow.x, arrow.y, arrow.color, arrow.empowered ? 27 : 8, arrow.empowered ? 260 : 125, "volt");
    }
    return Boolean(hit || blocked);
  }

  function beginConductivePush(fighter, target, angle) {
    if (target.isCauldron) return;
    const config = fighter.template.conductive;
    const speed = config.pushSpeed * CELL_SIZE;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    const duration = conductiveMotion(target.x, target.y, vx, vy, config.pushDistance / config.pushSpeed, target.r).time;
    if (duration <= 0) return;
    const previousSpeed = Math.hypot(target.vx, target.vy);
    target.knockback = {
      vx, vy,
      timer: duration,
      stun: 0,
      resumeX: previousSpeed > 0 ? target.vx / previousSpeed : Math.cos(angle),
      resumeY: previousSpeed > 0 ? target.vy / previousSpeed : Math.sin(angle)
    };
  }

  function performConductiveAttack(fighter, target) {
    const combat = fighter.conductive;
    if (combat.phase === "surge") {
      if (inMeleeRange(fighter, target)) {
        performAbyssSweep(fighter, target);
        fighter.attackClock = fighter.template.abyssScytheCooldown;
      }
      return;
    }
    if (combat.phase !== "normal" || combat.hook?.stage === "pull") return;
    const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
    const config = fighter.template.conductive;
    combat.aim = angle;
    if (distance(fighter, target) <= fighter.template.attackRange * CELL_SIZE + targetHitRadius(target)) {
      combat.weapon = "shield";
      fighter.attackClock = fighter.template.attackCooldown;
      if (takeFearSelfHit(fighter, fighter.template.attackDamage)) return;
      const dealt = applyDamage(target, fighter.template.attackDamage, fighter, "导电盾击", {
        color: fighter.template.color,
        melee: true
      });
      if (dealt > 0 && target.hp > 0) beginConductivePush(fighter, target, angle);
      effects.push({
        type: "conductiveImpact", x: target.x, y: target.y, radius: CELL_SIZE * 1.25,
        voltFx: "shield", voltAngle: angle,
        color: fighter.template.color, life: 0.32, maxLife: 0.32
      });
      playSound("shield");
    } else {
      combat.weapon = "bow";
      fighter.attackClock = config.arrowCooldown;
      if (takeFearSelfHit(fighter, config.arrowDamage)) return;
      fireConductiveArrows(fighter, angle, [-30, 0, 30], config.arrowSpeed);
    }
  }

  function launchConductiveHook(fighter, angle, empowered = false) {
    const combat = fighter.conductive;
    const config = fighter.template.conductive;
    const speed = (empowered ? config.ultimateHookSpeed : config.hookSpeed) * CELL_SIZE;
    combat.hook = {
      x: fighter.x,
      y: fighter.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      stage: "flight",
      empowered,
      target: null,
      wait: 0,
      tick: 1
    };
    playSound("windup");
  }

  function updateConductiveHook(fighter, dt) {
    const hook = fighter.conductive.hook;
    const config = fighter.template.conductive;
    if (hook.stage === "flight") {
      const end = conductiveMotion(hook.x, hook.y, hook.vx, hook.vy, dt);
      const hit = traceHostileUnits(fighter, 4, hook.x, hook.y, end.x, end.y)[0];
      hook.x = hit ? hit.unit.x : end.x;
      hook.y = hit ? hit.unit.y : end.y;
      if (hit || end.blocked) {
        hook.target = hit?.unit || null;
        hook.stage = "attached";
        hook.wait = hook.empowered ? config.ultimateHookDelay : hit ? config.hookEnemyDelay : config.hookWallDelay;
        spawnBurst(hook.x, hook.y, fighter.template.color, 16, 185, "volt");
      }
      return;
    }
    if (hook.target?.hp > 0) {
      hook.x = hook.target.x;
      hook.y = hook.target.y;
    }
    if (hook.stage !== "attached") return;
    const elapsed = Math.min(dt, hook.wait);
    hook.wait -= elapsed;
    if (!hook.empowered && hook.target?.hp > 0) {
      hook.tick -= elapsed;
      if (hook.tick <= 1e-8) {
        hook.tick += 1;
        applySpecialDamage(hook.target, config.hookTickDamage, fighter, "钩锁电击", {
          color: fighter.template.color, noEnergy: true
        });
        spawnConductiveLightning(hook.target);
      }
    }
    if (hook.wait <= 1e-8) hook.stage = "pull";
  }

  function getConductivePosition(fighter, x, y) {
    const min = BOUNDARY + fighter.r;
    let maxX = ARENA_SIZE - min;
    const barrier = heartBarriers[0];
    if (barrier && fighter.x <= barrier.x) {
      maxX = Math.min(maxX, barrier.x - barrier.halfWidth - fighter.r - 0.5);
    }
    return { x: clamp(x, min, maxX), y: clamp(y, min, ARENA_SIZE - min) };
  }

  function finishConductiveHook(fighter) {
    const combat = fighter.conductive;
    const hook = combat.hook;
    const config = fighter.template.conductive;
    combat.hook = null;
    const radius = (hook.empowered ? config.ultimateLandingRange : config.hookLandingRange) * CELL_SIZE;
    if (hook.empowered || hook.target) {
      const damage = hook.empowered ? config.ultimateLandingDamage : config.hookLandingDamage;
      effects.push({
        type: "conductiveImpact", x: fighter.x, y: fighter.y, radius,
        voltFx: "landing", voltSurge: hook.empowered,
        color: fighter.template.color, life: 0.65, maxLife: 0.65
      });
      for (const target of conductiveTargets(fighter, radius)) {
        const dealt = applySpecialDamage(target, damage, fighter, hook.empowered ? "千声震击" : "钩锁落击", {
          color: fighter.template.color
        });
        if (hook.empowered && dealt > 0 && target.hp > 0) {
          target.stunned = Math.max(target.stunned, config.ultimateParalysis);
          effects.push({ type: "paralysis", fighter: target, life: 0.8, voltFx: "stun", maxLife: 0.8, color: fighter.template.color });
        }
      }
      playSound("lightning");
    } else {
      const target = nearestOpponent(fighter);
      if (target) {
        const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
        combat.weapon = "bow";
        fireConductiveArrows(fighter, angle, [-60, -30, 0, 30, 60], config.wallArrowSpeed);
      }
    }
    if (hook.empowered) {
      combat.phase = "surge";
      combat.timer = fighter.template.ultimateDuration;
      combat.chaseClock = config.chaseInterval;
      combat.freezeClock = config.freezeInterval;
      combat.dashClock = config.dashInterval;
      combat.rewindCooldown = 0;
      announce(fighter.template.name + " · 千声翻涌", fighter.template.color, 1.15);
      addLog(fighter.template.name + " 进入千声翻涌，持续 18 秒。", "ability");
    } else {
      combat.hookCooldown = config.hookCooldown;
    }
  }

  function isConductiveTraveling(fighter) {
    const combat = fighter.conductive;
    return Boolean(combat && (combat.dash || combat.hook?.stage === "pull" || combat.phase === "finishGap"));
  }

  function moveConductiveOverride(fighter, dt) {
    const combat = fighter.conductive;
    if (combat.phase === "finishGap") return true;
    if (combat.hook?.stage === "pull") {
      const hook = combat.hook;
      const config = fighter.template.conductive;
      const anchor = hook.target?.hp > 0 ? hook.target : hook;
      const point = getConductivePosition(fighter, anchor.x, anchor.y);
      const length = distance(fighter, point);
      const speed = (hook.empowered ? config.ultimatePullSpeed : config.pullSpeed) * CELL_SIZE;
      const arrivalDistance = anchor.isCauldron ? anchor.r + fighter.r : 0;
      const remaining = Math.max(0, length - arrivalDistance);
      const travel = Math.min(remaining, speed * dt);
      if (length > 0) {
        fighter.x += (point.x - fighter.x) * travel / length;
        fighter.y += (point.y - fighter.y) * travel / length;
      }
      if (travel >= remaining - 1e-8) finishConductiveHook(fighter);
      return true;
    }
    if (!combat.dash) return false;
    const dash = combat.dash;
    const end = conductiveMotion(fighter.x, fighter.y, dash.vx, dash.vy, Math.min(dt, dash.time), fighter.r);
    fighter.x = end.x;
    fighter.y = end.y;
    dash.time -= end.time;
    if (end.blocked || dash.time <= 1e-8) combat.dash = null;
    return true;
  }

  function restoreConductiveHeading(fighter) {
    const combat = fighter.conductive;
    const heading = combat.chaseHeading;
    if (!heading) return;
    fighter.vx = heading.vx;
    fighter.vy = heading.vy;
    combat.chaseHeading = null;
  }

  function startConductiveFreeze(fighter) {
    const config = fighter.template.conductive;
    timeStopOwner = fighter;
    timeStopTimer = config.freezeDuration;
    effects.push({ type: "timeFlash", x: fighter.x, voltFx: "freeze", y: fighter.y, life: 0.8, maxLife: 0.8, color: fighter.template.color });
    teleportTimeStopCaster(fighter, fighter.template.color);
    announce("千声翻涌 · 时间冻结", fighter.template.color, 1);
    playSound("timeStop");
  }

  function updateConductiveSurge(fighter, dt) {
    const combat = fighter.conductive;
    const config = fighter.template.conductive;
    const elapsed = Math.min(dt, combat.timer);
    combat.timer -= elapsed;
    combat.freezeClock -= elapsed;
    combat.chaseClock -= elapsed;
    combat.dashClock -= elapsed;
    combat.rewindCooldown = Math.max(0, combat.rewindCooldown - elapsed);

    if (combat.freezeClock <= 1e-8 && !timeStopOwner) {
      combat.freezeClock += config.freezeInterval;
      startConductiveFreeze(fighter);
    }
    if (combat.timer <= 1e-8) {
      restoreConductiveHeading(fighter);
      combat.dash = null;
      combat.phase = "finishWindup";
      combat.timer = config.finishWindup;
      return;
    }

    const canMove = fighter.stunned <= 0 && fighter.freeze <= 0 && !fighter.knockback;
    if (!canMove || (combat.chaseClock > 1e-8 && combat.dashClock > 1e-8)) return;
    const target = nearestOpponent(fighter);
    if (!target) return;
    const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
    if (combat.chaseClock <= 1e-8) {
      if (!combat.chaseHeading) combat.chaseHeading = { vx: fighter.vx, vy: fighter.vy };
      const speed = getEffectiveMoveSpeed(fighter);
      fighter.vx = Math.cos(angle) * speed;
      fighter.vy = Math.sin(angle) * speed;
      combat.chaseClock = config.chaseInterval;
    }
    if (combat.dashClock <= 1e-8) {
      const speed = config.dashSpeed * CELL_SIZE;
      combat.dash = { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, time: config.dashRange / config.dashSpeed };
      combat.dashClock = config.dashInterval;
      effects.push({ type: "ring", x: fighter.x, y: fighter.y, radius: 8, growth: 185, voltFx: "dash", voltAngle: angle,
        life: 0.26, maxLife: 0.26, width: 3, color: fighter.template.color });
    }
  }

  function canConductiveUseUltimate(fighter) {
    return fighter.conductive.phase === "normal" && fighter.hp > 0
      && fighter.hp < fighter.template.ultimateThreshold && fighter.abilityCooldown <= 0
      && fighter.stunned <= 0 && fighter.freeze <= 0 && fighter.vortexLockTimer <= 0 && !fighter.knockback;
  }

  function beginConductiveUltimate(fighter) {
    const combat = fighter.conductive;
    const config = fighter.template.conductive;
    combat.phase = "loading";
    combat.timer = config.ultimateLoad;
    combat.hook = null;
    combat.hookCooldown = config.hookCooldown;
    combat.weapon = "bow";
    announce(fighter.template.name + " · 雷箭装填", fighter.template.color, config.ultimateLoad);
    playSound("windup");
  }

  function updateConductiveState(fighter, dt) {
    if (state !== "playing" || fighter.hp <= 0 || (timeStopOwner && timeStopOwner !== fighter)) return;
    const combat = fighter.conductive;
    const config = fighter.template.conductive;
    combat.hookCooldown = Math.max(0, combat.hookCooldown - dt);
    if (combat.hook) updateConductiveHook(fighter, dt);
    if (state !== "playing") return;

    if (combat.phase === "surge") {
      updateConductiveSurge(fighter, dt);
      return;
    }
    if (combat.phase === "normal") {
      if (!combat.hook && combat.hookCooldown <= 0 && fighter.freeze <= 0 && fighter.stunned <= 0 && !fighter.knockback) {
        const target = nearestOpponent(fighter);
        if (target) launchConductiveHook(fighter, Math.atan2(target.y - fighter.y, target.x - fighter.x));
      }
      return;
    }
    if (combat.phase === "ultimateHook") return;

    combat.timer = Math.max(0, combat.timer - dt);
    if (combat.timer > 1e-8) return;
    if (combat.phase === "loading") {
      const angle = conductiveShotAngle(fighter);
      fireConductiveArrows(fighter, angle, [0], config.ultimateArrowSpeed, true);
      launchConductiveHook(fighter, angle, true);
      combat.phase = "ultimateHook";
      return;
    }
    if (combat.phase === "finishWindup") {
      combat.phase = "finishGap";
      combat.timer = config.finishSlashInterval;
      performDiagonalSlash(fighter, Math.PI / 4, false, config.finishSlashDamage, "千声终斩");
      return;
    }
    performDiagonalSlash(fighter, 3 * Math.PI / 4, true, config.finishSlashDamage, "千声终斩");
    combat.phase = "normal";
  }

  function spawnConductiveLightning(target) {
    const points = [{ x: target.x - 13, y: target.y - CELL_SIZE * 2.2 }];
    for (let part = 1; part < 5; part += 1) {
      const progress = part / 5;
      points.push({ x: target.x + random(-10, 10) * (1 - progress), y: target.y - CELL_SIZE * 2.2 * (1 - progress) });
    }
    points.push({ x: target.x, y: target.y });
    effects.push({ type: "conductiveBolt", voltFx: "bolt", points, color: "#b46bff", life: 0.36, maxLife: 0.36 });
  }

  function rewindConductiveHit(fighter, source) {
    const combat = fighter.conductive;
    if (combat?.phase !== "surge" || combat.rewindCooldown > 0 || !source || source.side === fighter.side) return;
    const config = fighter.template.conductive;
    const clock = fighter.wandererHistoryClock - config.rewindAgo;
    const snapshot = fighter.wandererHistory.findLast((entry) => entry.clock <= clock + 1e-8);
    if (!snapshot) return;
    const point = getConductivePosition(fighter, snapshot.x, snapshot.y);
    const before = { x: fighter.x, y: fighter.y };
    fighter.x = point.x;
    fighter.y = point.y;
    fighter.hp = clamp(snapshot.hp, 1, fighter.maxHp);
    fighter.knockback = null;
    combat.rewindCooldown = config.rewindCooldown;
    for (const position of [before, point]) {
      effects.push({ type: "ring", ...position, radius: 8, growth: 520, life: 0.48, maxLife: 0.48,
        voltFx: "echo", voltIn: position === point, voltRewind: true, voltX: point.x, voltY: point.y,
        voltR: fighter.r, voltPortrait: fighter.template.portraitKey || "10",
        width: 5, color: fighter.template.color });
    }
    spawnDamageText(fighter.x, fighter.y - fighter.r, "千声回溯", "#e5c0ff", true);
    playSound("timeStop");
  }

  function updateTimeVortices(dt) {
    const targets = getTimeVortexTargets();
    targets.forEach((fighter) => {
      fighter.vortexImmunityTimer = Math.max(0, (fighter.vortexImmunityTimer || 0) - dt);
      for (const [vortexId, remaining] of (fighter.vortexImmunity || new Map()).entries()) {
        const next = remaining - dt;
        if (next <= 0) fighter.vortexImmunity.delete(vortexId);
        else fighter.vortexImmunity.set(vortexId, next);
      }
      if (!fighter.vortexLockId) return;
      const source = timeVortices.find((vortex) => vortex.id === fighter.vortexLockId);
      if (!source) {
        fighter.vortexLockId = null;
        fighter.vortexLockTimer = 0;
      } else {
        fighter.vortexLockTimer = source.life;
      }
    });

    for (let i = timeVortices.length - 1; i >= 0; i -= 1) {
      const vortex = timeVortices[i];
      vortex.life -= dt;
      if (vortex.life > 0) continue;
      targets.forEach((fighter) => {
        if (fighter.vortexLockId === vortex.id) {
          fighter.vortexLockId = null;
          fighter.vortexLockTimer = 0;
          fighter.vortexImmunityTimer = VORTEX_IMMUNITY_SECONDS;
          fighter.vortexImmunity.set(vortex.id, VORTEX_IMMUNITY_SECONDS);
        }
      });
      timeVortices.splice(i, 1);
    }

    targets.forEach((fighter) => {
      if (fighter.vortexLockId) return;
      const entered = timeVortices.find((vortex) => (
        vortex.owner !== fighter
        && !(fighter.vortexImmunityTimer > 0)
        && Math.hypot(fighter.x - vortex.x, fighter.y - vortex.y) <= vortex.radius
      ));
      if (entered) {
        fighter.vortexLockId = entered.id;
        fighter.vortexLockTimer = entered.life;
        const unitName = fighter.template?.name || fighter.displayName || "召唤物";
        announce(`${unitName} 被时间乱流定格`, "#ffd76b", 0.8);
        addLog(`${unitName} 进入时间乱流，暂时停止行动。`, "ability");
      }
    });
  }

  function getTimeVortexTargets() {
    // Time vortices affect combatants and Cantarella's independent jellyfish only.
    // White Sheep, sprouts/vines, and other summons continue to act normally.
    return [
      ...getActiveFighters().filter((fighter) => fighter.hp > 0 && !fighter.jinhsiAirborne),
      ...cantarellaJellies.filter((unit) => unit.hp > 0)
    ];
  }

  function addShield(fighter, amount, color = "#9bdc82") {
    if (!fighter || fighter.hp <= 0 || amount <= 0) return;
    fighter.shield = Math.min(9999, fighter.shield + amount);
    fighter.maxShield = Math.max(fighter.maxShield, fighter.shield);
    effects.push({
      type: "shield",
      fighter,
      life: 0.65,
      ...(fighter.template.id === "03" ? { jxFx: "gather" } : {}),
      ...(fighter.template.id === "04" ? { brFx: "guard" } : {}),
      maxLife: 0.65,
      color
    });
    spawnDamageText(fighter.x, fighter.y - fighter.r, `${Math.round(amount)} 护盾`, color, true, fighter.template.id === "03", fighter.template.id === "04");
    spawnBurst(fighter.x, fighter.y, fighter.template.id === "04" ? "#9f508d" : color, 22, 190, fighter.template.id === "03" ? "jxPearl" : fighter.template.id === "04" ? "brSpark" : undefined);
    if (fighter.template.id === "04") spawnBurst(fighter.x, fighter.y, "#e58d9d", 12, 125, "brSpark");
  }

  function healFighter(fighter, amount, options = {}) {
    if (!fighter || fighter.hp <= 0 || amount <= 0) return 0;
    const before = fighter.hp;
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + amount);
    const healed = Math.max(0, fighter.hp - before);
    if (healed > 0 && !options.noText) {
      spawnDamageText(fighter.x, fighter.y - fighter.r, `+${Math.round(healed)}`, options.color || "#d9ef7d", true);
    }
    if (fighter.template.id === "06" && healed > 0) verinaVfx.healed(fighter);
    if (fighter.template.id === "06" && hasVerinaVine(fighter)) {
      triggerVerinaVineReaction(fighter, amount);
    }
    return healed;
  }

  function triggerVerinaVineReaction(owner, healingAmount) {
    if (!owner || owner.template.id !== "06" || healingAmount <= 0 || !hasVerinaVine(owner)) return;
    getDamageableUnits()
      .filter((target) => target.side !== owner.side && target.hp > 0)
      .forEach((target) => {
        const dealt = applySpecialDamage(target, healingAmount, owner, "生命共鸣", {
          color: "#d7e76d",
          noEnergy: true,
          quiet: true,
          noText: true
        });
        if (dealt > 0) verinaVfx.reacted(owner, target);
      });
  }

  function spawnWindField(owner) {
    if (!owner || owner.hp <= 0 || owner.template.id !== "03") return;
    playAttackVoice(owner, "jianxinWind");
    windFields.push({
      id: ++windSequence,
      owner,
      x: owner.x,
      y: owner.y,
      radius: owner.template.windFieldRadius * CELL_SIZE,
      life: owner.template.windFieldDuration,
      maxLife: owner.template.windFieldDuration,
      phase: random(0, Math.PI * 2),
      sparkClock: 0
    });
    effects.push({
      jxFx: "open",
      type: "ring",
      x: owner.x,
      y: owner.y,
      radius: 8,
      growth: 280,
      life: 0.65,
      maxLife: 0.65,
      color: "#b9f3a4",
      width: 5
    });
    announce(`${owner.template.name} · 风场展开`, "#c8f5b5", 0.9);
    addLog(`${owner.template.name} 在脚下展开半径 ${owner.template.windFieldRadius} 格的风场。`, "ability");
    playSound("windup");
  }

  function updateWindFields(dt) {
    for (let i = windFields.length - 1; i >= 0; i -= 1) {
      const field = windFields[i];
      if (!field.owner || field.owner.hp <= 0) {
        windFields.splice(i, 1);
        continue;
      }
      field.life = Math.max(0, field.life - dt);
      field.sparkClock -= dt;
      if (field.sparkClock <= 0) {
        field.sparkClock = 0.09;
        const angle = random(0, Math.PI * 2);
        const radius = random(field.radius * 0.2, field.radius * 0.9);
        particles.push({
          x: field.x + Math.cos(angle) * radius,
          y: field.y + Math.sin(angle) * radius,
          vx: -Math.cos(angle) * 30,
          vy: -Math.sin(angle) * 30,
          life: 0.35,
          maxLife: 0.35,
          size: random(1.2, 2.8),
          color: "#b9f3a4",
          type: "jxLeaf"
        });
      }

      if (field.life > 0) {
        getDamageableUnits().forEach((target) => {
          if (target.side === field.owner.side || target.hp <= 0 || target.knockback || target.isCauldron) return;
          const dx = field.x - target.x;
          const dy = field.y - target.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 0 || dist > field.radius) return;
          const pull = Math.min(dist, field.owner.template.windFieldPullSpeed * CELL_SIZE * dt);
          target.x = clamp(target.x + (dx / dist) * pull, BOUNDARY + target.r, ARENA_SIZE - BOUNDARY - target.r);
          target.y = clamp(target.y + (dy / dist) * pull, BOUNDARY + target.r, ARENA_SIZE - BOUNDARY - target.r);
        });
        continue;
      }

      getDamageableUnits()
        .filter((target) => (
          target !== field.owner
          && target.side !== field.owner.side
          && target.hp > 0
          && Math.hypot(target.x - field.x, target.y - field.y) <= field.radius + targetHitRadius(target)
        ))
        .forEach((target) => {
          applySpecialDamage(target, field.owner.template.windFieldDamage, field.owner, "风场爆裂", {
            color: "#b9f3a4",
            noEnergy: true
          });
        });

      if (Math.hypot(field.owner.x - field.x, field.owner.y - field.y) <= field.radius) {
        addShield(field.owner, field.owner.template.windFieldShield);
      }
      playAttackVoice(field.owner, "jianxinWindBurst");
      effects.push({
        type: "windBurst",
        jxFx: "burst",
        x: field.x,
        y: field.y,
        radius: field.radius,
        life: 0.7,
        maxLife: 0.7,
        color: "#b9f3a4"
      });
      spawnBurst(field.x, field.y, "#d8ffca", 44, 340, "jxLeaf");
      screenShake = Math.max(screenShake, 8);
      announce(`${field.owner.template.name} · 风场爆裂`, "#d8ffca", 1);
      addLog(`${field.owner.template.name} 的风场爆炸，造成 ${field.owner.template.windFieldDamage} 点范围伤害。`, "ability");
      playSound("wind");
      windFields.splice(i, 1);
    }
  }

  function startJianxinCharge(fighter) {
    if (!fighter || fighter.template.id !== "03" || fighter.charge || fighter.hp <= 0) return false;
    const shieldPath = fighter.shield > 0 && fighter.hp > 300;
    const sourceSpeed = Math.hypot(fighter.vx, fighter.vy);
    const fallbackAngle = random(0, Math.PI * 2);
    fighter.charge = {
      timer: fighter.template.chargeDuration,
      maxTimer: fighter.template.chargeDuration,
      shieldPath,
      resumeX: sourceSpeed > 0.01 ? fighter.vx / sourceSpeed : Math.cos(fallbackAngle),
      resumeY: sourceSpeed > 0.01 ? fighter.vy / sourceSpeed : Math.sin(fallbackAngle)
    };
    fighter.vx = 0;
    fighter.vy = 0;
    fighter.attackClock = Math.max(fighter.attackClock, fighter.template.chargeDuration);

    if (shieldPath) {
      fighter.hp = Math.max(1, fighter.hp - fighter.template.ultimateShieldCost);
      fighter.shield += fighter.template.ultimateShieldGain;
      fighter.maxShield = Math.max(fighter.maxShield, fighter.shield);
      spawnDamageText(fighter.x, fighter.y - fighter.r, `${fighter.template.ultimateShieldCost} 生命`, "#ff9b9b", false, true);
      effects.push({
        type: "shield",
        fighter,
        life: 0.7,
        jxFx: "gather",
        maxLife: 0.7,
        color: "#d8ffca"
      });
      announce(`${fighter.template.name} · ${fighter.template.ability} · 化血为盾`, "#e5ffd9", 1);
      addLog(`${fighter.template.name} 施放${fighter.template.ability}，消耗 ${fighter.template.ultimateShieldCost} 生命，将护盾提升至 ${Math.round(fighter.shield)}。`, "ability");
    } else {
      announce(`${fighter.template.name} · ${fighter.template.ability} · 凝盾`, "#d8ffca", 1);
      addLog(`${fighter.template.name} 开始为${fighter.template.ability}蓄力，3 秒后获得 ${fighter.template.alternateShield} 点护盾。`, "ability");
    }
    effects.push({
      type: "windCharge",
      fighter,
      life: fighter.template.chargeDuration,
      maxLife: fighter.template.chargeDuration,
      color: "#b9f3a4"
    });
    playSound("windup");
    return true;
  }

  function restoreChargeMovement(fighter, charge) {
    if (!fighter || !charge) return;
    const speed = getEffectiveMoveSpeed(fighter);
    fighter.vx = charge.resumeX * speed;
    fighter.vy = charge.resumeY * speed;
  }

  function resolveJianxinCharge(fighter) {
    const charge = fighter.charge;
    fighter.charge = null;
    if (!charge || fighter.hp <= 0 || state !== "playing") return;
    restoreChargeMovement(fighter, charge);
    if (!charge.shieldPath) {
      addShield(fighter, fighter.template.alternateShield);
      announce(`${fighter.template.name} · 风障凝成`, "#d8ffca", 1.2);
      addLog(`${fighter.template.name} 蓄力完成，获得 ${fighter.template.alternateShield} 点护盾。`, "ability");
      return;
    }

    const clearedShield = fighter.shield;
    fighter.shield = 0;
    effects.push({
      type: "shieldBreak",
      x: fighter.x,
      jxFx: "convert",
      y: fighter.y,
      radius: fighter.r + 18,
      life: 0.65,
      maxLife: 0.65,
      color: "#b9f3a4"
    });
    spawnBurst(fighter.x, fighter.y, "#d8ffca", 52, 360, "jxLeaf");
    const target = nearestOpponent(fighter);
    const angle = target
      ? Math.atan2(target.y - fighter.y, target.x - fighter.x)
      : Math.atan2(fighter.vy, fighter.vx) || random(0, Math.PI * 2);
    const waveLife = Math.max(2.6, (ARENA_SIZE - BOUNDARY * 2) / (fighter.template.windWaveSpeed * CELL_SIZE) + 0.8);
    windWaves.push({
      id: ++windSequence,
      owner: fighter,
      x: fighter.x + Math.cos(angle) * (fighter.r + 14),
      y: fighter.y + Math.sin(angle) * (fighter.r + 14),
      angle,
      radius: fighter.template.windWaveRadius * CELL_SIZE,
      speed: fighter.template.windWaveSpeed * CELL_SIZE,
      damage: clearedShield,
      clearedShield,
      life: waveLife,
      maxLife: waveLife,
      hitIds: new Set(),
      stun: fighter.template.windWaveStun
    });
    effects.push({
      jxFx: "release", jxAngle: angle,
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: 12,
      growth: 720,
      life: 0.7,
      maxLife: 0.7,
      color: "#d8ffca",
      width: 11
    });
    announce(`${fighter.template.name} · ${fighter.template.ability}`, "#eaffdf", 1.35);
    addLog(`${fighter.template.name} 清空 ${Math.round(clearedShield)} 点护盾，打出等量 ${Math.round(clearedShield)} 点伤害的弧形风波。`, "ability");
    playSound("wind");
  }

  function startWindKnockback(target, angle, stunDuration, travelSpeed) {
    if (!target || target.hp <= 0 || target.isCauldron) return;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const minX = BOUNDARY + target.r;
    const maxX = ARENA_SIZE - BOUNDARY - target.r;
    const minY = BOUNDARY + target.r;
    const maxY = ARENA_SIZE - BOUNDARY - target.r;
    const distanceX = Math.abs(nx) < 0.001
      ? Infinity
      : (nx > 0 ? maxX - target.x : target.x - minX) / Math.abs(nx);
    const distanceY = Math.abs(ny) < 0.001
      ? Infinity
      : (ny > 0 ? maxY - target.y : target.y - minY) / Math.abs(ny);
    const pushDistance = Math.max(0, Math.min(distanceX, distanceY));
    const pushSpeed = Math.max(1, travelSpeed || 0);
    const duration = Math.max(0.12, pushDistance / pushSpeed);
    const interruptedCharge = target.charge;
    const resumeSpeed = Math.hypot(target.vx, target.vy);
    const resumeX = interruptedCharge?.resumeX ?? (resumeSpeed > 0 ? target.vx / resumeSpeed : nx);
    const resumeY = interruptedCharge?.resumeY ?? (resumeSpeed > 0 ? target.vy / resumeSpeed : ny);
    target.charge = null;
    target.knockback = {
      vx: nx * pushSpeed,
      vy: ny * pushSpeed,
      timer: duration,
      stun: stunDuration,
      resumeX,
      resumeY
    };
    target.vx = 0;
    target.vy = 0;
    releaseVortexLock(target, true);
  }

  function getWindWaveArcGeometry(wave) {
    return {
      centerOffset: -wave.radius,
      radius: wave.radius,
      halfAngle: 1.12
    };
  }

  function isWindWaveContact(wave, target, dt) {
    const nx = Math.cos(wave.angle);
    const ny = Math.sin(wave.angle);
    const dx = target.x - wave.x;
    const dy = target.y - wave.y;
    const along = dx * nx + dy * ny;
    const side = Math.abs(-dx * ny + dy * nx);
    const arc = getWindWaveArcGeometry(wave);
    if (side > arc.radius + target.r * 0.2) return false;
    const surfaceAlong = arc.centerOffset + Math.sqrt(Math.max(0, arc.radius * arc.radius - side * side));
    const frameTravel = wave.speed * dt;
    const contactTolerance = target.r + frameTravel + 2;
    return Math.abs(along - surfaceAlong) <= contactTolerance;
  }

  function updateWindWaves(dt) {
    for (let i = windWaves.length - 1; i >= 0; i -= 1) {
      const wave = windWaves[i];
      wave.life -= dt;
      wave.x += Math.cos(wave.angle) * wave.speed * dt;
      wave.y += Math.sin(wave.angle) * wave.speed * dt;
      getDamageableUnits().forEach((target) => {
        if (
          target.side === wave.owner.side
          || target.hp <= 0
          || wave.hitIds.has(target)
          || !isWindWaveContact(wave, target, dt)
        ) return;
        wave.hitIds.add(target);
        if (wave.damage > 0) {
          const dealt = applySpecialDamage(target, wave.damage, wave.owner, "弧形风波", {
            color: "#d8ffca",
            noEnergy: true
          });
          if (!dealt) return;
        }
        if (target.hp > 0) {
          startWindKnockback(target, wave.angle, wave.stun, wave.speed);
          jianxinVfx.contact(wave, target);
          announce(`${target.template.name} 被风波击退并眩晕`, "#d8ffca", 0.9);
          addLog(`${target.template.name} 被${wave.owner.template.ability}击退至墙边，眩晕 1 秒。`, "ability");
        }
      });
      if (wave.life <= 0) windWaves.splice(i, 1);
    }
  }

  function spawnTimeVortex(owner) {
    const radius = CELL_SIZE * 3.5;
    let x = BOUNDARY + radius;
    let y = BOUNDARY + radius;
    for (let attempt = 0; attempt < 24; attempt += 1) {
      x = random(BOUNDARY + radius, ARENA_SIZE - BOUNDARY - radius);
      y = random(BOUNDARY + radius, ARENA_SIZE - BOUNDARY - radius);
      if (getActiveFighters().every((fighter) => Math.hypot(x - fighter.x, y - fighter.y) > radius * 1.7)) break;
    }
    if (timeVortices.length >= 3) {
      const removed = timeVortices.shift();
      getTimeVortexTargets().forEach((fighter) => {
        if (fighter.vortexLockId === removed.id) {
          fighter.vortexLockId = null;
          fighter.vortexLockTimer = 0;
          fighter.vortexImmunityTimer = VORTEX_IMMUNITY_SECONDS;
          fighter.vortexImmunity.set(removed.id, VORTEX_IMMUNITY_SECONDS);
        }
      });
    }
    timeVortices.push({
      id: ++vortexSequence,
      owner,
      x,
      y,
      radius,
      life: 15,
      maxLife: 15,
      phase: random(0, Math.PI * 2)
    });
    effects.push({ type: "ring", x, y, radius: 6, growth: 260, spectroFx: "open", fieldRadius: radius, life: 0.6, maxLife: 0.6, color: "#ffd76b", width: 5 });
    addLog("地图中出现了持续 15 秒的时间乱流。", "ability");
    playSound("timeStop");
  }

  function releaseVortexLock(target, attacked = false) {
    if (!target?.vortexLockId) return;
    const vortexId = target.vortexLockId;
    target.vortexLockId = null;
    target.vortexLockTimer = 0;
    if (attacked) {
      target.vortexImmunityTimer = VORTEX_IMMUNITY_SECONDS;
      target.vortexImmunity.set(vortexId, VORTEX_IMMUNITY_SECONDS);
      announce(`${target.template?.name || "单位"} 脱离时间乱流`, "#ffe49a", 0.7);
    }
  }

  function addWandererKnife(fighter, opponent) {
    if (fighter.knifeCount === 0) {
      fighter.knifeAngle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x) - Math.PI * 0.55;
    }
    fighter.knifeCount += 1;
    fighter.knifeHitLocks.push(0);
    effects.push({
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: 8,
      growth: 360,
      life: 0.45,
      maxLife: 0.45,
      color: "#ffd76b",
      width: 4
    });
    announce(`${fighter.template.name} · 时序飞刃 ×${fighter.knifeCount}`, "#ffd76b", 0.85);
    addLog(
      `${fighter.template.name} ${fighter.knifeCount === 1 ? "永久召唤第一柄" : `增加第 ${fighter.knifeCount} 柄`}时序飞刃。`,
      "ability"
    );
    playSound("blade");
  }

  function updateWandererHistory(fighter, dt) {
    if ((fighter.template.id !== "01" && !fighter.conductive) || fighter.hp <= 0) return;
    fighter.wandererHistoryClock += dt;
    const last = fighter.wandererHistory[fighter.wandererHistory.length - 1];
    if (!last || fighter.wandererHistoryClock - last.clock >= 0.05) {
      fighter.wandererHistory.push({
        clock: fighter.wandererHistoryClock,
        x: fighter.x,
        y: fighter.y,
        hp: fighter.hp
      });
    }
    fighter.wandererHistory = fighter.wandererHistory.filter((snapshot) => (
      fighter.wandererHistoryClock - snapshot.clock <= 1.5
    ));
  }

  function rewindWandererOneSecond(fighter) {
    let snapshot = fighter.wandererHistory[0] || null;
    for (let index = fighter.wandererHistory.length - 1; index >= 0; index -= 1) {
      const candidate = fighter.wandererHistory[index];
      if (fighter.wandererHistoryClock - candidate.clock >= 1) {
        snapshot = candidate;
        break;
      }
    }
    if (!snapshot) return;
    const oldX = fighter.x;
    const oldY = fighter.y;
    fighter.x = clamp(snapshot.x, BOUNDARY + fighter.r, ARENA_SIZE - BOUNDARY - fighter.r);
    fighter.y = clamp(snapshot.y, BOUNDARY + fighter.r, ARENA_SIZE - BOUNDARY - fighter.r);
    fighter.hp = clamp(snapshot.hp, 1, fighter.maxHp);
    fighter.knockback = null;
    fighter.flash = Math.max(fighter.flash, 0.8);
    effects.push({
      type: "ring", x: oldX, y: oldY, radius: 9, growth: 520, life: 0.55, maxLife: 0.55, color: "#ffe5a0", width: 7,
      spectroFx: "rewind", r: fighter.r, portrait: fighter.template.portraitKey || "01",
      trace: [
        { x: oldX, y: oldY },
        ...fighter.wandererHistory.filter(v => v.clock > snapshot.clock).reverse().map(v => ({ x: v.x, y: v.y })),
        { x: fighter.x, y: fighter.y }
      ]
    });
    effects.push({ type: "ring", x: fighter.x, y: fighter.y, radius: 9, growth: 680, spectroFx: "arrival", life: 0.65, maxLife: 0.65, color: "#fff6cc", width: 9 });
    spawnBurst(fighter.x, fighter.y, "#ffe9a8", 34, 260, "spectro");
    announce(`${fighter.template.name} · 时序回溯`, "#ffe5a0", 1.1);
    addLog(`${fighter.template.name} 回到 1 秒前的位置并恢复至当时的生命值。`, "ability");
    playSound("timeStop");
  }

  function gainWandererSpecialEnergy(fighter, opponent) {
    if (timeStopOwner === fighter || isCantarellaFeared(fighter)) return;
    const previous = fighter.specialEnergy;
    fighter.specialEnergy = Math.min(3, fighter.specialEnergy + 1);
    const firstPipReached = previous < 1
      && fighter.specialEnergy >= 1
      && !fighter.wandererFirstPipBuffAwarded;
    if (firstPipReached) {
      fighter.wandererFirstPipBuffAwarded = true;
      fighter.wandererRangeBonus += 0.5;
      fighter.wandererDamageBonus += fighter.template.wandererDamageGrowth;
      effects.push({ type: "ring", x: fighter.x, y: fighter.y, radius: 8, growth: 420, life: 0.48, spectroFx: "empower", maxLife: 0.48, color: "#ffd76b", width: 5 });
      spawnBurst(fighter.x, fighter.y, "#ffe7a0", 20, 190, "spectro");
      spawnDamageText(fighter.x, fighter.y - fighter.r, "普攻强化", "#ffd76b", true);
      announce(`${fighter.template.name} · 时序强化`, "#ffd76b", 0.9);
      addLog(`${fighter.template.name} 永久提升 0.5 格普攻范围与 ${fighter.template.wandererDamageGrowth} 点普攻伤害。`, "ability");
      playSound("blade");
    }
    if (previous < 2 && fighter.specialEnergy >= 2) {
      rewindWandererOneSecond(fighter);
    }
    if (previous < 3 && fighter.specialEnergy >= 3) {
      fighter.specialEnergy = 0;
      fighter.wandererFirstPipBuffAwarded = false;
      spawnTimeVortex(fighter);
    }
  }

  function gainAbyssEnergy(fighter, amount) {
    if (fighter.template.id !== "02" || fighter.hp <= 0) return;
    fighter.abyssEnergy = Math.min(fighter.template.abyssThreshold, fighter.abyssEnergy + amount);
    if (!fighter.abyssForm && !isCantarellaFeared(fighter) && fighter.abyssEnergy >= fighter.template.abyssThreshold) {
      enterAbyssForm(fighter);
    }
  }

  function enterAbyssForm(fighter) {
    if (fighter.abyssForm) return;
    fighter.abyssForm = true;
    fighter.abyssEnergy = fighter.template.abyssThreshold;
    fighter.attackClock = Math.min(fighter.attackClock, 0.25);
    effects.push({ havocFx: "awaken", type: "ring", x: fighter.x, y: fighter.y, radius: 14, growth: 720, life: 0.7, maxLife: 0.7, color: "#b565ff", width: 10 });
    spawnBurst(fighter.x, fighter.y, "#c981ff", 42, 320, "havoc");
    announce(`${fighter.template.name} · 暗涌形态`, "#d7a4ff", 1.35);
    addLog(`${fighter.template.name} 暗涌达到 100，进入暗涌形态。`, "ability");
    playSound("timeStop");
    if (fighter === player) updateAbilityControlLabel();
  }

  function exitAbyssForm(fighter) {
    if (!fighter.abyssForm) return;
    fighter.abyssForm = false;
    restoreAbyssTrajectory(fighter);
    fighter.abyssHitsTaken = 0;
    fighter.abyssEnergy = 0;
    fighter.abyssScytheSwing = 0;
    announce(`${fighter.template.name} · 暗涌耗尽`, "#a88cbc", 1);
    addLog(`${fighter.template.name} 暗涌耗尽，退出暗涌形态。`, "system");
    if (fighter === player) updateAbilityControlLabel();
  }

  function restoreAbyssTrajectory(fighter) {
    if (!fighter.abyssHoming) return;
    fighter.abyssHoming = false;
    if (fighter.abyssForm) fighter.abyssHomingCooldown = fighter.template.abyssHomingCooldownTime;
    const savedSpeed = Math.hypot(fighter.abyssSavedVx, fighter.abyssSavedVy);
    if (savedSpeed > 0.01) {
      const speed = getEffectiveMoveSpeed(fighter);
      const dx = fighter.abyssSavedVx / savedSpeed;
      const dy = fighter.abyssSavedVy / savedSpeed;
      fighter.vx = dx * speed;
      fighter.vy = dy * speed;
      if (fighter.knockback) {
        fighter.knockback.resumeX = dx;
        fighter.knockback.resumeY = dy;
      }
      if (fighter.cantarellaFear) {
        fighter.cantarellaFear.resumeVx = fighter.vx;
        fighter.cantarellaFear.resumeVy = fighter.vy;
      }
    }
  }

  function activateAbyssHoming(fighter) {
    if (!fighter.abyssForm || fighter.abyssHoming || fighter.abyssHomingCooldown > 0) return;
    fighter.abyssHoming = true;
    fighter.abyssSavedVx = fighter.vx;
    fighter.abyssSavedVy = fighter.vy;
    steerAbyssHoming(fighter);
  }

  function steerAbyssHoming(fighter) {
    const target = nearestOpponent(fighter);
    if (!target) return;
    const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
    const speed = getEffectiveMoveSpeed(fighter);
    fighter.vx = Math.cos(angle) * speed;
    fighter.vy = Math.sin(angle) * speed;
  }

  function performAbyssSweep(fighter, opponent) {
    playAttackVoice(fighter);
    fighter.abyssScytheSwing = 0.34;
    fighter.thrustAngle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x);
    const conductive = fighter.conductive?.phase === "surge";
    if (takeFearSelfHit(fighter, fighter.template.abyssScytheDamage + (conductive ? fighter.template.conductive.surgeDamage : 0))) return;
    const havocSweep = fighter.template.id === "02"
      ? { havocFx: "sweep", hitX: opponent.x, hitY: opponent.y }
      : null;
    const dealt = applyDamage(opponent, fighter.template.abyssScytheDamage, fighter, conductive ? "千声镰刀" : "暗涌镰刀", {
      color: conductive ? fighter.template.color : "#c477ff",
      melee: conductive,
      conductiveStrike: conductive
    }) || 0;
    if (dealt > 0) {
      if (fighter.abyssForm) gainAbyssEnergy(fighter, fighter.template.abyssScytheEnergyGain);
      releaseVortexLock(opponent, true);
      restoreAbyssTrajectory(fighter);
    }
    effects.push({
      type: "abyssSlash",
      ...(conductive ? { voltFx: "scythe" } : {}),
      ...havocSweep,
      fighter,
      angle: fighter.thrustAngle,
      radius: fighter.template.abyssScytheRange * CELL_SIZE,
      life: 0.38,
      maxLife: 0.38,
      color: "#b65dff"
    });
    spawnBurst(havocSweep?.hitX ?? opponent.x, havocSweep?.hitY ?? opponent.y, "#c477ff", 20, 220, havocSweep ? "havoc" : conductive ? "volt" : undefined);
    addLog(
      conductive
        ? `${fighter.template.name} 挥出暗紫镰刀，造成 ${Math.round(dealt)} 点伤害。`
        : `${fighter.template.name} 挥出暗紫镰刀，造成 ${Math.round(dealt)} 点伤害${dealt > 0 ? `，回复 ${fighter.template.abyssScytheEnergyGain} 点暗涌` : ""}。`,
      "ability"
    );
    playSound("sword");
    if (dealt > 0 && fighter.abyssForm) tryAbyssUltimate(fighter);
  }

  function updateSummons(dt) {
    summonUnits.forEach((unit) => {
      if (unit.vortexLockTimer > 0) return;
      unit.fireClock -= dt;
      unit.x += unit.vx * dt;
      unit.y += unit.vy * dt;
      const minX = BOUNDARY + 22;
      const maxX = ARENA_SIZE - BOUNDARY - 22;
      const minY = BOUNDARY + 28;
      const maxY = ARENA_SIZE - BOUNDARY - 28;
      if (unit.x < minX || unit.x > maxX) {
        unit.x = clamp(unit.x, minX, maxX);
        unit.vx *= -1;
      }
      if (unit.y < minY || unit.y > maxY) {
        unit.y = clamp(unit.y, minY, maxY);
        unit.vy *= -1;
      }
      if (unit.fireClock <= 0 && unit.owner.hp > 0) {
        unit.fireClock = unit.owner.template.summonInterval;
        const target = nearestOpponent(unit.owner);
        if (target) launchWhiteSheepFireball(unit, target);
      }
    });
    updateCraters(dt);
  }

  function setupVerinaPlants() {
    getActiveFighters().forEach((fighter) => {
      if (fighter.template.id === "06") {
        spawnVerinaPlant(fighter, ARENA_SIZE / 2, ARENA_SIZE / 2, true);
      }
    });
  }

  function executeVerinaBloom(fighter, initial = false) {
    if (!fighter || fighter.template.id !== "06" || fighter.hp < 160) return;
    const cost = fighter.template.verinaUltimateHealthCost;
    fighter.hp = Math.max(1, fighter.hp - cost);
    fighter.verinaHealLevel += 1;
    fighter.abilityCooldown = fighter.template.ultimateCooldown;
    fighter.flash = Math.max(fighter.flash, 0.8);
    effects.push({
      type: "lifeBloom",
      vnFx: "garden", vnLevel: fighter.verinaHealLevel,
      fighter,
      x: fighter.x,
      y: fighter.y,
      radius: ARENA_SIZE * 0.72,
      life: 1.65,
      maxLife: 1.65,
      color: "#e7f58a"
    });
    effects.push({
      vnFx: "wake",
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: 10,
      growth: 920,
      life: 1.05,
      maxLife: 1.05,
      color: "#f3ffad",
      width: 10
    });
    spawnBurst(fighter.x, fighter.y, "#eaff9d", 54, 360, "vnPetal");
    screenShake = Math.max(screenShake, 8);
    announce(`${fighter.template.name} · 生命庭院`, fighter.template.color, 1.25);
    addLog(
      `${fighter.template.name}${initial ? "开局" : ""}释放生命庭院，失去 ${cost} 生命，芽愈等级提升至 ${fighter.verinaHealLevel}。`,
      "ability"
    );
    playSound("shield");
  }

  function spawnVerinaPlant(owner, x, y, atCenter = false) {
    if (!owner || owner.hp <= 0 || owner.template.id !== "06") return;
    const plant = {
      id: ++verinaPlantSequence,
      owner,
      x,
      y,
      radius: owner.template.verinaFieldRadius * CELL_SIZE,
      tickClock: owner.template.verinaTickInterval,
      displayClock: 0,
      atCenter,
      isVine: false,
      phase: random(0, Math.PI * 2),
      displayName: "芽",
      vortexLockTimer: 0,
      vortexLockId: null,
      vortexImmunity: new Map(),
      vortexImmunityTimer: 0
    };
    verinaPlants.push(plant);
    effects.push({
      vnFx: "seed", vnPlant: plant,
      type: "ring",
      x,
      y,
      radius: 5,
      growth: 220,
      life: 0.55,
      maxLife: 0.55,
      color: "#d9ef7d",
      width: 4
    });
    spawnBurst(x, y, "#d9ef7d", 16, 120, "vnPetal");
    addLog(`${owner.template.name} 种下一颗芽（${verinaPlants.filter((item) => item.owner === owner).length}/${owner.template.verinaSproutsForVine}）。`, "ability");
    const ownerPlants = verinaPlants.filter((item) => item.owner === owner);
    if (ownerPlants.length >= owner.template.verinaSproutsForVine) {
      growVerinaVine(owner);
    } else if (state === "playing") {
      playAttackVoice(owner, "verinaPlant");
    }
  }

  function growVerinaVine(owner) {
    const centerPlant = verinaPlants.find((plant) => plant.owner === owner && plant.atCenter && !plant.isVine);
    if (!centerPlant) return;
    centerPlant.isVine = true;
    centerPlant.displayName = "藤";
    centerPlant.tickClock = owner.template.vineTickInterval;
    effects.push({
      type: "vineBloom",
      vnFx: "grow", vnPlant: centerPlant,
      x: centerPlant.x,
      y: centerPlant.y,
      radius: CELL_SIZE * 8,
      life: 1.1,
      maxLife: 1.1,
      color: "#d7e76d"
    });
    spawnBurst(centerPlant.x, centerPlant.y, "#f1ff9f", 64, 390, "vnPetal");
    playAttackVoice(owner, "verinaVine");
    announce(`${owner.template.name} · 藤蔓复苏`, "#eaff9d", 1.4);
    addLog(`${owner.template.name} 的第 ${owner.template.verinaSproutsForVine} 颗芽已出现，中场嫩芽成长为藤。`, "ability");
    screenShake = Math.max(screenShake, 9);
    playSound("lightning");
  }

  function hasVerinaVine(owner) {
    return verinaPlants.some((plant) => plant.owner === owner && plant.isVine);
  }

  function updateVerinaPlants(dt) {
    for (let i = verinaPlants.length - 1; i >= 0; i -= 1) {
      const plant = verinaPlants[i];
      if (!plant.owner || plant.owner.hp <= 0) {
        verinaPlants.splice(i, 1);
        continue;
      }
      if (plant.vortexLockTimer > 0) continue;
      plant.displayClock += dt;
      plant.tickClock -= dt;
      if (plant.tickClock > 0 || state !== "playing") continue;
      plant.tickClock += plant.isVine
        ? plant.owner.template.vineTickInterval
        : plant.owner.template.verinaTickInterval;

      if (plant.isVine) {
        if (plant.displayClock >= 0.5) {
          plant.displayClock = 0;
          effects.push({
            vnFx: "vinePulse", vnNode: plant,
            type: "ring",
            x: plant.x,
            y: plant.y,
            radius: plant.radius * 1.25,
            growth: 24,
            life: 0.3,
            maxLife: 0.3,
            color: "#e9fa96",
            width: 2
          });
        }
        continue;
      }

      const feedbackDue = plant.displayClock >= 0.5;
      if (feedbackDue) plant.displayClock = 0;
      let ownerInside = false;
      let ownerHealed = 0;
      if (Math.hypot(plant.owner.x - plant.x, plant.owner.y - plant.y) <= plant.radius + plant.owner.r) {
        ownerInside = true;
        const healAmount = Math.max(0, plant.owner.verinaHealLevel);
        ownerHealed += healFighter(plant.owner, healAmount, {
          color: "#d9ef7d",
          noText: true
        });
      }
      if (feedbackDue) {
        effects.push({
          vnFx: "pulse", vnNode: plant,
          type: "ring",
          x: plant.x,
          y: plant.y,
          radius: plant.radius,
          growth: 18,
          life: 0.3,
          maxLife: 0.3,
          color: "#d9ef7d",
          width: 2
        });
        if (ownerInside && ownerHealed > 0) {
          spawnDamageText(plant.owner.x, plant.owner.y - plant.owner.r, `+${Math.ceil(ownerHealed)}`, "#d9ef7d", true, false, false, true);
        }
      }
    }
  }

  function getBrantChestInterval(fighter) {
    return fighter.brantUltimateTimer > 0
      ? fighter.template.brantChestInterval / fighter.template.brantTreasureSpeedMultiplier
      : fighter.template.brantChestInterval;
  }

  function spawnBrantChest(owner) {
    if (!owner || owner.hp <= 0 || owner.template.id !== "04") return;
    if (brantChests.filter((chest) => chest.owner === owner).length >= owner.template.brantChestLimit) return;
    let x = random(BOUNDARY + CELL_SIZE * 2, ARENA_SIZE - BOUNDARY - CELL_SIZE * 2);
    let y = random(BOUNDARY + CELL_SIZE * 2, ARENA_SIZE - BOUNDARY - CELL_SIZE * 2);
    for (let attempt = 0; attempt < 16; attempt += 1) {
      if (getActiveFighters().every((fighter) => Math.hypot(fighter.x - x, fighter.y - y) > CELL_SIZE * 2)) break;
      x = random(BOUNDARY + CELL_SIZE * 2, ARENA_SIZE - BOUNDARY - CELL_SIZE * 2);
      y = random(BOUNDARY + CELL_SIZE * 2, ARENA_SIZE - BOUNDARY - CELL_SIZE * 2);
    }
    brantChests.push({
      id: ++brantSequence,
      owner,
      x,
      y,
      r: CELL_SIZE,
      life: owner.template.brantChestDuration,
      maxLife: owner.template.brantChestDuration,
      phase: random(0, Math.PI * 2)
    });
    effects.push({ brFx: "chest", type: "ring", x, y, radius: 6, growth: 190, life: 0.5, maxLife: 0.5, color: "#d7749b", width: 3 });
    addLog("布兰特团子的宝箱在赛场中出现了。", "item");
    playSound("pickup");
  }

  function gainBrantSpecialEnergy(fighter, amount) {
    if (!fighter || fighter.template.id !== "04" || fighter.hp <= 0 || fighter.brantAirborneTimer > 0) return;
    const previous = fighter.brantSpecialEnergy;
    fighter.brantSpecialEnergy = Math.min(fighter.template.brantSpecialMax, fighter.brantSpecialEnergy + amount);
    if (fighter.brantSpecialEnergy > previous) {
      spawnDamageText(fighter.x, fighter.y - fighter.r, `+${amount} 船锚`, "#d7749b", true, false, amount === fighter.template.brantAnchorEnergy ? "anchor" : true);
    }
    if (fighter.brantSpecialEnergy >= fighter.template.brantSpecialMax && !isCantarellaFeared(fighter)) {
      startBrantAirborne(fighter);
    }
  }

  function startBrantAirborne(fighter) {
    playAttackVoice(fighter, "brantAirborne");
    fighter.brantSpecialEnergy = 0;
    fighter.brantAirborneTimer = fighter.template.brantAirborneDuration;
    fighter.flash = 1;
    effects.push({ brFx: "board", type: "brantAirborne", fighter, life: 0.7, maxLife: 0.7, color: "#d3658f" });
    spawnBurst(fighter.x, fighter.y, "#e58ab0", 34, 250, "brSpark");
    announce(`${fighter.template.name} · 绳索巡航`, "#efa0c1", 1.2);
    addLog(
      `${fighter.template.name} 登上绳索，8 秒内获得 ${Math.round(fighter.template.brantAirborneDodgeChance * 100)}% 闪避率。`,
      "ability"
    );
    playSound("blade");
  }

  function finishBrantAirborne(fighter) {
    const voiceEntries = voiceEntriesFor([fighter], "brantAnchor")
      .map((entry) => ({ ...entry, focus: false }));
    if (voiceEntries.length) {
      enqueueVoiceSequence(voiceEntries, {
        pauseGame: true,
        onComplete: () => executeBrantBigAnchorDrop(fighter)
      });
      return;
    }
    executeBrantBigAnchorDrop(fighter);
  }

  function executeBrantBigAnchorDrop(fighter) {
    if (!fighter || fighter.hp <= 0 || state !== "playing") return;
    const previousSpeed = Math.hypot(fighter.vx, fighter.vy);
    const fallbackAngle = random(0, Math.PI * 2);
    fighter.brantBigAnchorResumeX = previousSpeed > 0 ? fighter.vx / previousSpeed : Math.cos(fallbackAngle);
    fighter.brantBigAnchorResumeY = previousSpeed > 0 ? fighter.vy / previousSpeed : Math.sin(fallbackAngle);
    fighter.brantAirborneTimer = 0;
    fighter.brantBigAnchorLock = true;
    fighter.x = ARENA_SIZE / 2;
    fighter.y = ARENA_SIZE / 2;
    fighter.vx = 0;
    fighter.vy = 0;
    spawnBrantAnchor(fighter, ARENA_SIZE / 2, ARENA_SIZE / 2, "big", 0.25);
    announce(`${fighter.template.name} · 大船锚坠落`, "#ef9aba", 1.2);
    addLog(`${fighter.template.name} 瞬移至中场并进入落锚定身，大船锚落地后恢复移动。`, "ability");
  }

  function spawnBrantAnchor(owner, x, y, kind, windup) {
    brantAnchors.push({
      id: ++brantSequence,
      owner,
      x,
      y,
      kind,
      timer: windup,
      maxTimer: Math.max(0.001, windup),
      angle: random(0, Math.PI * 2),
      phase: random(0, Math.PI * 2)
    });
  }

  function resolveBrantAnchor(anchor) {
    const isBig = anchor.kind === "big";
    if (isBig && anchor.owner?.brantBigAnchorLock) {
      const owner = anchor.owner;
      owner.brantBigAnchorLock = false;
      const directionLength = Math.hypot(owner.brantBigAnchorResumeX, owner.brantBigAnchorResumeY) || 1;
      const resumeSpeed = getEffectiveMoveSpeed(owner);
      owner.vx = (owner.brantBigAnchorResumeX / directionLength) * resumeSpeed;
      owner.vy = (owner.brantBigAnchorResumeY / directionLength) * resumeSpeed;
      if (owner.cantarellaFear) {
        owner.cantarellaFear.resumeVx = owner.vx;
        owner.cantarellaFear.resumeVy = owner.vy;
      }
    }
    if (!anchor.owner || anchor.owner.hp <= 0) return;
    const radiusX = (isBig ? anchor.owner.template.brantBigRadiusX : anchor.owner.template.brantSmallRadiusX) * CELL_SIZE;
    const radiusY = (isBig ? anchor.owner.template.brantBigRadiusY : anchor.owner.template.brantSmallRadiusY) * CELL_SIZE;
    const cos = Math.cos(anchor.angle);
    const sin = Math.sin(anchor.angle);
    let hitAny = false;
    getDamageableUnits()
      .filter((target) => target.side !== anchor.owner.side && target.hp > 0)
      .forEach((target) => {
        const dx = target.x - anchor.x;
        const dy = target.y - anchor.y;
        const localX = dx * cos + dy * sin;
        const localY = -dx * sin + dy * cos;
        if ((localX * localX) / (radiusX * radiusX) + (localY * localY) / (radiusY * radiusY) > 1) return;
        const dealt = applySpecialDamage(target, anchor.owner.template.brantAnchorDamage, anchor.owner, isBig ? "大船锚" : "火焰船锚", {
          color: isBig ? "#ef7da5" : "#d95d86",
          noEnergy: true
        });
        if (!dealt) return;
        hitAny = true;
        spawnBurst(target.x, target.y, "#df6f96", isBig ? 34 : 22, isBig ? 300 : 220, "brSpark");
      });
    if (!isBig && hitAny) gainBrantSpecialEnergy(anchor.owner, anchor.owner.template.brantAnchorEnergy);
    effects.push({
      type: "brantAnchorImpact",
      brFx: "impact", brBig: isBig,
      x: anchor.x,
      y: anchor.y,
      radiusX,
      radiusY,
      angle: anchor.angle,
      life: 0.72,
      maxLife: 0.72,
      color: isBig ? "#ef7da5" : "#d95d86"
    });
    screenShake = Math.max(screenShake, isBig ? 12 : 7);
    playSound("abyss");
    addLog(`${anchor.owner.template.name} 的${isBig ? "大船锚" : "火焰船锚"}命中${hitAny ? "敌人" : "空地"}。`, "ability");
  }

  function updateBrantSystem(dt) {
    const brantAirborneDt = dt / Math.max(0.01, gameSpeed);
    const brants = getActiveFighters().filter((fighter) => fighter.template.id === "04" && fighter.hp > 0);
    brants.forEach((fighter) => {
      if (fighter.brantSpecialEnergy >= fighter.template.brantSpecialMax && !isCantarellaFeared(fighter)) {
        startBrantAirborne(fighter);
      }
      if (fighter.brantUltimateTimer > 0) {
        fighter.brantUltimateTimer = Math.max(0, fighter.brantUltimateTimer - dt);
        if (fighter.brantUltimateTimer === 0) {
          announce(`${fighter.template.name} 共鸣解放结束`, "#d7749b", 1);
        }
      }
      fighter.brantChestClock -= dt;
      if (fighter.brantChestClock <= 0 && !isCantarellaFeared(fighter)) {
        spawnBrantChest(fighter);
        fighter.brantChestClock = getBrantChestInterval(fighter);
      }
      if (fighter.brantAirborneTimer > 0 && !isCantarellaFeared(fighter)) {
        fighter.brantAirborneTimer = Math.max(0, fighter.brantAirborneTimer - brantAirborneDt);
        if (fighter.brantAirborneTimer === 0) finishBrantAirborne(fighter);
      }
    });

    for (let i = brantChests.length - 1; i >= 0; i -= 1) {
      const chest = brantChests[i];
      chest.life -= dt;
      const owner = chest.owner;
      const picked = owner
        && owner.hp > 0
        && !isCantarellaFeared(owner)
        && distance(owner, chest) <= chest.r + owner.r * 0.25;
      if (picked && state === "playing") {
        playAttackVoice(owner, "brantChest");
        addShield(owner, owner.template.brantPickupShield, "#d7749b");
        gainBrantSpecialEnergy(owner, owner.template.brantPickupEnergy);
        spawnBrantAnchor(owner, chest.x, chest.y, "small", owner.template.brantAnchorWindup);
        announce(`${owner.template.name} · 宝箱开启`, "#ef9aba", 0.8);
        addLog(`${owner.template.name} 获取宝箱，获得 ${owner.template.brantPickupShield} 护盾并召唤火焰船锚。`, "item");
        spawnBurst(chest.x, chest.y, "#e38cb1", 24, 210, "brSpark");
        playSound("pickup");
      }
      if (picked || chest.life <= 0 || (owner && owner.hp <= 0)) brantChests.splice(i, 1);
    }

    for (let i = brantAnchors.length - 1; i >= 0; i -= 1) {
      const anchor = brantAnchors[i];
      anchor.timer -= dt;
      if (anchor.timer > 0) continue;
      resolveBrantAnchor(anchor);
      brantAnchors.splice(i, 1);
    }
  }

  function findCauldronPosition(radius, ignore = null) {
    const bounds = timeStopTeleportBounds(radius);
    const bodies = [...getDamageableUnits(), ...summonUnits];
    let fallback = null;
    for (let attempt = 0; attempt < 48; attempt++) {
      const position = { x: random(bounds.minX, bounds.maxX), y: random(bounds.minY, bounds.maxY) };
      const overlaps = bodies.filter((body) => body !== ignore && distance(position, body) < radius + heartBarrierUnitRadius(body));
      if (!overlaps.length) return position;
      // Moving units can step aside when the arena is crowded. Two fixed furnaces cannot.
      if (!fallback && overlaps.every((body) => !body.isCauldron)) fallback = position;
    }
    return fallback;
  }

  function overlapsCauldron(x, y, radius, ignore = null) {
    return cantarellaCauldrons.some(other => other !== ignore && other.hp > 0 && !other.sealed
      && Math.hypot(x - other.x, y - other.y) < radius + other.r - 1e-7);
  }

  function keepOutsideCauldrons(body) {
    const bodyRadius = heartBarrierUnitRadius(body);
    for (const cauldron of cantarellaCauldrons) {
      if (cauldron.hp <= 0 || cauldron.sealed) continue;
      const separation = cauldron.r + bodyRadius;
      const dx = body.x - cauldron.x, dy = body.y - cauldron.y;
      if (dx * dx + dy * dy >= separation * separation - 1e-7) continue;
      const outward = dx || dy ? Math.atan2(dy, dx) : Math.atan2(-body.vy, -body.vx);
      const bounds = timeStopTeleportBounds(bodyRadius);
      let separated = false;
      // Against a wall, the nearest point outside the rim may be to either side.
      for (let step = 0; step < 32; step++) {
        const turn = Math.ceil(step / 2) * (step % 2 ? 1 : -1) * Math.PI / 16;
        const nx = Math.cos(outward + turn), ny = Math.sin(outward + turn);
        const x = cauldron.x + nx * separation, y = cauldron.y + ny * separation;
        if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) continue;
        if (overlapsCauldron(x, y, bodyRadius, cauldron)) continue;
        body.x = x;
        body.y = y;
        const inward = body.vx * nx + body.vy * ny;
        if (inward < 0) {
          body.vx -= 2 * inward * nx;
          body.vy -= 2 * inward * ny;
        }
        separated = true;
        break;
      }
      if (separated) continue;
      // A teleport can place a body at the centre of a tightly packed cluster.
      // Search outwards for a free spot if every point along this rim is blocked.
      const step = Math.max(4, bodyRadius * 0.5);
      for (let reach = step; reach < ARENA_SIZE; reach += step) {
        const samples = Math.ceil(2 * Math.PI * reach / step);
        for (let i = 0; i < samples; i++) {
          const angle = outward + 2 * Math.PI * i / samples;
          const x = body.x + reach * Math.cos(angle), y = body.y + reach * Math.sin(angle);
          if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) continue;
          if (overlapsCauldron(x, y, bodyRadius)) continue;
          body.x = x;
          body.y = y;
          return;
        }
      }
    }
  }

  function resolveCauldronCollisions() {
    if (!cantarellaCauldrons.length) return;
    for (const fighter of getActiveFighters()) {
      if (fighter.hp > 0 && !fighter.jinhsiAirborne && !fighter.sigrikaAirborne && fighter.aeroAirTimer <= 0) keepOutsideCauldrons(fighter);
    }
    for (const jelly of cantarellaJellies) if (jelly.hp > 0) keepOutsideCauldrons(jelly);
    for (const sheep of summonUnits) keepOutsideCauldrons(sheep);
  }

  function placeCantarellaCauldron(owner) {
    if (state !== "playing" || owner.hp <= 0 || isCantarellaFeared(owner)) return;
    const config = owner.template;
    const radius = config.cauldronRadius * CELL_SIZE;
    const position = findCauldronPosition(radius);
    if (!position) {
      owner.cantarellaCauldronCooldown = 0.25;
      return;
    }
    owner.cantarellaCauldronCooldown = config.cauldronCooldown;
    const cauldron = {
      id: ++cantarellaSequence, isCauldron: true, owner, side: owner.side,
      template: { id: "cantarella-cauldron", name: "炼药炉", color: "#8fe6f4" },
      ...position, vx: 0, vy: 0, r: radius, hp: config.cauldronHp, maxHp: config.cauldronHp,
      shield: 0, flash: 0, age: 0, sealed: false, nextReleaseAt: config.cauldronBoilTime + config.cauldronReleaseInterval
    };
    cantarellaCauldrons.push(cauldron);
    playAttackVoice(owner, "cantarellaSummon");
    spawnBurst(cauldron.x, cauldron.y, "#9fe1f9", 8, 80);
    return cauldron;
  }

  function releaseCauldronJelly(cauldron) {
    const config = cauldron.owner.template;
    const bounds = timeStopTeleportBounds(config.jellyRadius);
    const inner = cauldron.r + config.jellyRadius;
    const outer = config.cauldronReleaseRange * CELL_SIZE;
    const start = random(0, 2 * Math.PI);
    // Spread attempts around the rim so even a furnace beside a wall can release outward.
    for (let i = 0; i < 24; i++) {
      const angle = start + i * 2.399963;
      const orbit = Math.sqrt(random(inner * inner, outer * outer));
      const x = cauldron.x + Math.cos(angle) * orbit;
      const y = cauldron.y + Math.sin(angle) * orbit;
      if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) continue;
      if (overlapsCauldron(x, y, config.jellyRadius, cauldron)) continue;
      spawnCantarellaJelly(cauldron.owner, cauldron.x, cauldron.y, angle, orbit);
      return true;
    }
    return false;
  }

  function spawnCantarellaJelly(owner, originX = owner.x, originY = owner.y, angle = random(0, Math.PI * 2), orbit = CELL_SIZE * 1.35) {
    const x = clamp(originX + Math.cos(angle) * orbit, BOUNDARY + 12, ARENA_SIZE - BOUNDARY - 12);
    const y = clamp(originY + Math.sin(angle) * orbit, BOUNDARY + 12, ARENA_SIZE - BOUNDARY - 12);
    const activeMirage = getActiveFighters().find((fighter) => (
      fighter.template.id === "05" && fighter.cantarellaMirageTimer > 0
    ));
    const id = ++cantarellaSequence;
    cantarellaJellies.push({
      id,
      isJellyfish: true,
      owner,
      side: owner.side,
      x,
      y,
      vx: 0,
      vy: 0,
      r: owner.template.jellyRadius,
      hp: owner.template.jellyHp,
      maxHp: owner.template.jellyHp,
      shield: 0,
      maxShield: 1,
      energy: 0,
      attackClock: random(0.35, 1.2),
      attackAngle: angle,
      flash: 0,
      stunned: 0,
      freeze: 0,
      paralyzed: 0,
      vortexLockTimer: 0,
      vortexLockId: null,
      vortexImmunity: new Map(),
      vortexImmunityTimer: 0,
      knockback: null,
      cantarellaSlowTimer: activeMirage?.cantarellaMirageTimer || 0,
      cantarellaDreamed: Boolean(activeMirage && activeMirage.side !== owner.side),
      cantarellaMirageOwner: activeMirage || null,
      cantarellaPoisonStacks: 0,
      cantarellaFear: null,
      heartLanternSlow: 0,
      heartLanternSlowTimer: 0,
      defeated: false,
      phase: random(0, Math.PI * 2),
      template: {
        id: `cantarella-jelly-${id}`,
        name: "巡游水母",
        color: "#b88cff",
        dark: "#3d2869",
        attackType: "melee",
        attackRange: owner.template.jellyAttackRange
      }
    });
    effects.push({
      type: "ring",
      x,
      y,
      radius: 4,
      growth: 150,
      life: 0.42,
      maxLife: 0.42,
      color: "#b88cff",
      width: 3
    });
    spawnBurst(x, y, "#c79cff", 12, 110);
  }

  function isCantarellaFeared(unit) {
    return Boolean(unit?.cantarellaFear);
  }

  function fearTurnsAttackInward(unit) {
    return isCantarellaFeared(unit) && Math.random() < unit.cantarellaFear.owner.template.fearSelfHitChance;
  }

  function takeFearSelfHit(unit, damage) {
    if (!fearTurnsAttackInward(unit)) return false;
    spawnDamageText(unit.x, unit.y - unit.r - 16, "恐惧 · 自击", "#ebafff", true);
    applyDamage(unit, damage, unit, "恐惧自击", { color: "#de9df5", noEnergy: true });
    return true;
  }

  function applyCantarellaPoison(target, owner, stacks) {
    if (target.isCauldron || target.hp <= 0 || target.side === owner.side || state !== "playing") return;
    if (!target.cantarellaPoisonStacks) target.cantarellaPoisonDecayIn = CANTARELLA_POISON_DECAY_INTERVAL;
    target.cantarellaPoisonStacks = (target.cantarellaPoisonStacks || 0) + stacks;
    if (target.cantarellaPoisonStacks < owner.template.poisonThreshold) return;
    target.cantarellaPoisonStacks = 0;
    target.cantarellaPoisonDecayIn = 0;
    const previous = target.cantarellaFear;
    target.cantarellaFear = {
      owner, remaining: owner.template.fearDuration,
      turnIn: 0,
      resumeVx: previous?.resumeVx ?? target.vx,
      resumeVy: previous?.resumeVy ?? target.vy
    };
    spawnDamageText(target.x, target.y - target.r, "恐惧", "#ebafff", true);
    spawnBurst(target.x, target.y, "#ce8dff", 16, 150);
  }

  function updateCantarellaPoisonDecay(unit, dt) {
    if (!unit.cantarellaPoisonStacks) return;
    unit.cantarellaPoisonDecayIn -= dt;
    while (unit.cantarellaPoisonDecayIn <= 1e-9 && unit.cantarellaPoisonStacks > 0) {
      unit.cantarellaPoisonStacks -= 1;
      unit.cantarellaPoisonDecayIn += CANTARELLA_POISON_DECAY_INTERVAL;
    }
  }

  function updateCantarellaFear(unit, dt, speed = 0) {
    const fear = unit.cantarellaFear;
    if (!fear) return;
    const elapsed = Math.min(dt, fear.remaining);
    if (speed > 0 && !(unit.freeze > 0 || unit.stunned > 0)) {
      fear.turnIn -= elapsed;
      if (fear.turnIn <= 0) {
        fear.heading = random(0, Math.PI * 2);
        fear.turnIn = random(0.18, 0.7);
      }
      unit.vx = Math.cos(fear.heading) * speed;
      unit.vy = Math.sin(fear.heading) * speed;
      const bounds = timeStopTeleportBounds(unit.r);
      const x = unit.x + unit.vx * elapsed, y = unit.y + unit.vy * elapsed;
      unit.x = clamp(x, bounds.minX, bounds.maxX);
      unit.y = clamp(y, bounds.minY, bounds.maxY);
      if (unit.x !== x || unit.y !== y) {
        fear.heading = Math.atan2(unit.y !== y ? -unit.vy : unit.vy, unit.x !== x ? -unit.vx : unit.vx);
      }
    }
    fear.remaining -= elapsed;
    if (fear.remaining <= 1e-8) {
      unit.vx = fear.resumeVx;
      unit.vy = fear.resumeVy;
      unit.cantarellaFear = null;
    }
  }

  function performCantarellaJellyAttack(unit, target) {
    const owner = unit.owner;
    if (!owner || !target || target.hp <= 0) return;
    unit.attackClock = owner.template.jellyAttackCooldown;
    if (takeFearSelfHit(unit, owner.template.jellyAttackDamage)) return;
    unit.attackAngle = Math.atan2(target.y - unit.y, target.x - unit.x);
    const range = owner.template.jellyAttackRange * CELL_SIZE;
    effects.push({
      type: "jellySlash",
      x: unit.x,
      y: unit.y,
      angle: unit.attackAngle,
      radius: range,
      life: 0.34,
      maxLife: 0.34,
      color: "#c38fff"
    });
    getDamageableUnits()
      .filter((candidate) => {
        if (candidate.hp <= 0 || candidate.side === unit.side) return false;
        const dx = candidate.x - unit.x;
        const dy = candidate.y - unit.y;
        const dist = Math.hypot(dx, dy);
        if (dist > range + targetHitRadius(candidate, candidate.r * 0.15)) return false;
        const relative = Math.atan2(
          Math.sin(Math.atan2(dy, dx) - unit.attackAngle),
          Math.cos(Math.atan2(dy, dx) - unit.attackAngle)
        );
        return Math.abs(relative) <= Math.PI / 2;
      })
      .forEach((candidate) => {
        const contact = { x: candidate.x, y: candidate.y };
        const dealt = applyDamage(candidate, owner.template.jellyAttackDamage, owner, "水母半圆击", {
          hitContact: contact,
          color: "#c38fff",
          melee: true,
          noEnergy: true
        });
        if (dealt > 0 && candidate.hp > 0) {
          applyCantarellaPoison(candidate, owner, 1);
        }
        if (dealt > 0) spawnBurst(contact.x, contact.y, "#c38fff", 8, 120);
        else spawnBurst(unit.x, unit.y, "#b2efff", 8, 120);
      });
    playSound("wind");
  }

  function updateCantarellaSystem(dt) {
    if (state !== "playing") return;
    for (let i = cantarellaCauldrons.length - 1; i >= 0; i--) {
      const cauldron = cantarellaCauldrons[i];
      if (cauldron.hp <= 0) {
        cantarellaCauldrons.splice(i, 1);
        continue;
      }
      if (cauldron.sealed) {
        if (heartBarriers.length) continue;
        if (overlapsCauldron(cauldron.x, cauldron.y, cauldron.r, cauldron)) {
          const landing = findCauldronPosition(cauldron.r, cauldron);
          if (!landing) continue;
          Object.assign(cauldron, landing);
        }
        cauldron.sealed = false;
      }
      cauldron.age += dt;
      cauldron.flash = Math.max(0, cauldron.flash - dt * 5);
      while (cauldron.age + 1e-8 >= cauldron.nextReleaseAt) {
        if (!releaseCauldronJelly(cauldron)) {
          cauldron.nextReleaseAt = cauldron.age + 0.25;
          break;
        }
        cauldron.nextReleaseAt += cauldron.owner.template.cauldronReleaseInterval;
      }
    }
    const owners = getActiveFighters().filter((fighter) => fighter.template.id === "05" && fighter.hp > 0);
    owners.forEach((owner) => {
      owner.cantarellaCauldronCooldown = Math.max(0, owner.cantarellaCauldronCooldown - dt);
      if (owner.cantarellaCauldronCooldown < 1e-8 && owner.vortexLockTimer <= 0 && owner.stunned <= 0 && owner.freeze <= 0) placeCantarellaCauldron(owner);
    });

    for (let i = cantarellaJellies.length - 1; i >= 0; i -= 1) {
      const unit = cantarellaJellies[i];
      if (unit.hp <= 0) {
        cantarellaJellies.splice(i, 1);
        continue;
      }
      if (unit.vortexLockTimer > 0) continue;
      updateCantarellaPoisonDecay(unit, dt);
      unit.flash = Math.max(0, unit.flash - dt * 5);
      unit.stunned = Math.max(0, unit.stunned - dt);
      unit.freeze = Math.max(0, unit.freeze - dt);
      unit.attackClock = Math.max(0, unit.attackClock - dt);
      if (unit.cantarellaSlowTimer > 0) {
        unit.cantarellaSlowTimer = Math.max(0, unit.cantarellaSlowTimer - dt);
        if (unit.cantarellaSlowTimer === 0) unit.cantarellaDreamed = false;
      }
      const speed = unit.owner.template.jellySpeed * CELL_SIZE
        * (unit.cantarellaSlowTimer > 0 ? unit.owner.template.mirageSlowMultiplier : 1)
        * (unit.heartLanternSlowTimer > 0 ? 1 - unit.heartLanternSlow : 1);
      if (isCantarellaFeared(unit) && unit.knockback) {
        updateCantarellaFear(unit, dt);
      } else if (isCantarellaFeared(unit)) {
        updateCantarellaFear(unit, dt, speed);
        const target = nearestOpponent(unit);
        if (target && unit.attackClock <= 0 && unit.freeze <= 0 && unit.stunned <= 0
          && distance(unit, target) <= unit.owner.template.jellyAttackRange * CELL_SIZE) {
          performCantarellaJellyAttack(unit, target);
        }
        continue;
      }
      if (unit.knockback) {
        const travelTime = Math.min(dt, unit.knockback.timer);
        unit.x = clamp(unit.x + unit.knockback.vx * travelTime, BOUNDARY + unit.r, ARENA_SIZE - BOUNDARY - unit.r);
        unit.y = clamp(unit.y + unit.knockback.vy * travelTime, BOUNDARY + unit.r, ARENA_SIZE - BOUNDARY - unit.r);
        unit.knockback.timer -= dt;
        if (unit.knockback.timer <= 0) {
          unit.stunned = Math.max(unit.stunned, unit.knockback.stun || 0);
          unit.knockback = null;
        }
        unit.vx = 0;
        unit.vy = 0;
        continue;
      }
      const target = nearestOpponent(unit);
      if (target && unit.stunned <= 0 && unit.freeze <= 0) {
        const dx = target.x - unit.x;
        const dy = target.y - unit.y;
        const dist = Math.hypot(dx, dy) || 1;
        const attackRange = unit.owner.template.jellyAttackRange * CELL_SIZE;
        if (dist > attackRange * 0.82 + targetHitRadius(target)) {
          unit.vx = (dx / dist) * speed;
          unit.vy = (dy / dist) * speed;
        } else {
          unit.vx = 0;
          unit.vy = 0;
          if (unit.attackClock <= 0) performCantarellaJellyAttack(unit, target);
        }
      } else {
        unit.vx = 0;
        unit.vy = 0;
      }
      unit.x = clamp(unit.x + unit.vx * dt, BOUNDARY + unit.r, ARENA_SIZE - BOUNDARY - unit.r);
      unit.y = clamp(unit.y + unit.vy * dt, BOUNDARY + unit.r, ARENA_SIZE - BOUNDARY - unit.r);
    }
    resolveCantarellaJellyCollisions();
    updateCantarellaUmbrellas(dt);
  }

  function resolveCantarellaJellyCollisions() {
    const fighters = getActiveFighters().filter((fighter) => fighter.hp > 0);
    cantarellaJellies.forEach((unit) => {
      if (unit.hp <= 0 || unit.vortexLockTimer > 0) return;
      fighters.forEach((fighter) => {
        const dx = unit.x - fighter.x;
        const dy = unit.y - fighter.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const minDistance = unit.r + fighter.r;
        if (dist >= minDistance) return;
        unit.x = clamp(fighter.x + (dx / dist) * minDistance, BOUNDARY + unit.r, ARENA_SIZE - BOUNDARY - unit.r);
        unit.y = clamp(fighter.y + (dy / dist) * minDistance, BOUNDARY + unit.r, ARENA_SIZE - BOUNDARY - unit.r);
      });
    });
    for (let i = 0; i < cantarellaJellies.length; i += 1) {
      const first = cantarellaJellies[i];
      if (first.hp <= 0 || first.vortexLockTimer > 0) continue;
      for (let j = i + 1; j < cantarellaJellies.length; j += 1) {
        const second = cantarellaJellies[j];
        if (second.hp <= 0 || second.vortexLockTimer > 0) continue;
        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const minDistance = first.r + second.r;
        if (dist >= minDistance) continue;
        const push = (minDistance - dist) * 0.5;
        const nx = dx / dist;
        const ny = dy / dist;
        first.x = clamp(first.x - nx * push, BOUNDARY + first.r, ARENA_SIZE - BOUNDARY - first.r);
        first.y = clamp(first.y - ny * push, BOUNDARY + first.r, ARENA_SIZE - BOUNDARY - first.r);
        second.x = clamp(second.x + nx * push, BOUNDARY + second.r, ARENA_SIZE - BOUNDARY - second.r);
        second.y = clamp(second.y + ny * push, BOUNDARY + second.r, ARENA_SIZE - BOUNDARY - second.r);
      }
    }
  }

  function launchCantarellaUmbrella(fighter, opponent) {
    fighter.attackClock = fighter.template.attackCooldown;
    if (takeFearSelfHit(fighter, fighter.template.attackDamage)) return;
    playAttackVoice(fighter);
    const angle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x);
    const speed = fighter.template.umbrellaSpeed * CELL_SIZE;
    cantarellaUmbrellas.push({
      id: ++cantarellaSequence,
      owner: fighter,
      x: fighter.x + Math.cos(angle) * (fighter.r + 10),
      y: fighter.y + Math.sin(angle) * (fighter.r + 10),
      angle,
      speed,
      traveled: 0,
      maxDistance: fighter.template.umbrellaDistance * CELL_SIZE,
      r: fighter.template.umbrellaAttackRadius * CELL_SIZE,
      hitCounts: new Map(),
      hitCooldowns: new Map(),
      spin: 0,
      phase: random(0, Math.PI * 2)
    });
    effects.push({
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: 7,
      growth: 260,
      life: 0.3,
      maxLife: 0.3,
      color: "#b88cff",
      width: 4
    });
    addLog(`${fighter.template.name} 丢出雨伞，伞体开始沿直线推进。`, "normal");
    playSound("windup");
  }

  function updateCantarellaUmbrellas(dt) {
    for (let i = cantarellaUmbrellas.length - 1; i >= 0; i -= 1) {
      const umbrella = cantarellaUmbrellas[i];
      const owner = umbrella.owner;
      if (!owner || owner.hp <= 0) {
        cantarellaUmbrellas.splice(i, 1);
        continue;
      }
      const move = Math.min(umbrella.speed * dt, umbrella.maxDistance - umbrella.traveled);
      umbrella.x += Math.cos(umbrella.angle) * move;
      umbrella.y += Math.sin(umbrella.angle) * move;
      umbrella.traveled += move;
      umbrella.spin += dt * 4.5;
      umbrella.hitCooldowns.forEach((remaining, target) => {
        umbrella.hitCooldowns.set(target, Math.max(0, remaining - dt));
      });

      for (let projectileIndex = projectiles.length - 1; projectileIndex >= 0; projectileIndex -= 1) {
        const projectile = projectiles[projectileIndex];
        if (projectile.owner?.side === owner.side) continue;
        if (Math.hypot(projectile.x - umbrella.x, projectile.y - umbrella.y) > umbrella.r + projectile.r) continue;
        spawnBurst(projectile.x, projectile.y, "#bda3ff", 12, 150);
        projectiles.splice(projectileIndex, 1);
      }

      getDamageableUnits().forEach((target) => {
        if (target.hp <= 0 || target.side === owner.side) return;
        const hits = umbrella.hitCounts.get(target) || 0;
        if (hits >= owner.template.umbrellaHits || umbrella.hitCooldowns.get(target) > 0) return;
        if (Math.hypot(target.x - umbrella.x, target.y - umbrella.y) > umbrella.r + target.r) return;
        umbrella.hitCounts.set(target, hits + 1);
        umbrella.hitCooldowns.set(target, 0.16);
        const contact = {
          x: target.x, y: target.y,
          parasolAngle: Math.atan2(target.y - umbrella.y, target.x - umbrella.x)
        };
        const dealt = applyDamage(target, owner.template.attackDamage, owner, "伞击", {
          hitContact: contact,
          color: "#d6c1ff",
          ranged: true
        });
        if (!dealt) return;
        applyCantarellaPoison(target, owner, 1);
        if (target.hp > 0 && !target.isCauldron) {
          target.x = clamp(target.x + Math.cos(umbrella.angle) * 7, BOUNDARY + target.r, ARENA_SIZE - BOUNDARY - target.r);
          target.y = clamp(target.y + Math.sin(umbrella.angle) * 7, BOUNDARY + target.r, ARENA_SIZE - BOUNDARY - target.r);
        }
        spawnBurst(contact.x, contact.y, "#c9a7ff", 8, 130);
      });

      if (
        umbrella.traveled >= umbrella.maxDistance
        || umbrella.x < BOUNDARY
        || umbrella.x > ARENA_SIZE - BOUNDARY
        || umbrella.y < BOUNDARY
        || umbrella.y > ARENA_SIZE - BOUNDARY
      ) {
        cantarellaUmbrellas.splice(i, 1);
      }
    }
  }

  function defeatCantarellaJelly(unit) {
    if (!unit || unit.defeated) return;
    unit.defeated = true;
    unit.hp = 0;
    unit.vx = 0;
    unit.vy = 0;
    const owner = unit.owner;
    spawnBurst(unit.x, unit.y, "#c9a1ff", 24, 200);
    effects.push({
      type: "ring",
      x: unit.x,
      y: unit.y,
      radius: 5,
      growth: 220,
      life: 0.45,
      maxLife: 0.45,
      color: "#c9a1ff",
      width: 4
    });
    if (!owner || owner.hp <= 0) return;
    const healed = healFighter(owner, owner.template.jellyHealOnDeath, { color: "#c9a1ff" });
    addLog(`${owner.template.name} 的水母消散，恢复 ${Math.round(healed)} 点生命。`, "ability");
    const previousDeaths = owner.cantarellaJellyDeaths;
    owner.cantarellaJellyDeaths += 1;
    if (
      previousDeaths < owner.template.jellyDeathsToUnlock
      && owner.cantarellaJellyDeaths >= owner.template.jellyDeathsToUnlock
    ) {
      announce(`${owner.template.name} · 蜃境解锁`, "#d5b8ff", 1.2);
      addLog(`${owner.template.name} 的己方水母累计死亡 ${owner.template.jellyDeathsToUnlock} 只，共鸣解放「蜃境迷梦」解锁。`, "ability");
      playSound("timeStop");
    }
  }

  function startCantarellaMirage(fighter) {
    const duration = fighter.template.ultimateDuration;
    fighter.cantarellaMirageTimer = duration;
    const jellyCount = fighter.template.mirageJellyCount;
    for (let i = 0; i < jellyCount; i += 1) {
      const angle = -Math.PI / 2 + i * 2 * Math.PI / jellyCount;
      spawnCantarellaJelly(fighter, fighter.x, fighter.y, angle);
    }
    getDamageableUnits().forEach((unit) => {
      if (!unit || unit.hp <= 0) return;
      unit.cantarellaSlowTimer = Math.max(unit.cantarellaSlowTimer || 0, duration);
      unit.cantarellaMirageOwner = fighter;
      if (unit.side !== fighter.side) unit.cantarellaDreamed = true;
    });
    effects.push({
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: 12,
      growth: 620,
      life: 0.9,
      maxLife: 0.9,
      color: "#b88cff",
      width: 10
    });
    spawnBurst(fighter.x, fighter.y, "#c9a1ff", 46, 320);
    screenShake = Math.max(screenShake, 7);
    addLog(`${fighter.template.name} 展开蜃境并召唤 ${jellyCount} 只水母。全场减速 80%，敌方进入迷梦。`, "ability");
    playSound("timeStop");
  }

  function clearCantarellaMirageStatuses(fighter) {
    if (!fighter) return;
    getDamageableUnits().forEach((unit) => {
      if (unit.cantarellaMirageOwner !== fighter) return;
      unit.cantarellaMirageOwner = null;
      unit.cantarellaDreamed = false;
      unit.cantarellaSlowTimer = 0;
    });
  }

  function performJinhsiSlash(fighter, opponent) {
    playAttackVoice(fighter);
    const empowered = fighter.jinhsiEmpowered;
    if (takeFearSelfHit(fighter, empowered ? fighter.template.jinhsiEmpoweredDamage : fighter.template.attackDamage)) return;
    const angle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x);
    fighter.jinhsiAttackAngle = angle;
    fighter.jinhsiSwingMode = empowered ? "arc" : "vertical";
    fighter.jinhsiSwingTime = empowered ? 0.52 : 0.58;
    fighter.jinhsiSwingEmpowered = empowered;
    fighter.weaponSwingMax = fighter.jinhsiSwingTime;
    fighter.weaponSwing = fighter.jinhsiSwingTime;

    const circleRadius = fighter.template.attackRange * CELL_SIZE;
    const arcRadius = fighter.template.jinhsiEmpoweredRange * CELL_SIZE;
    const arcHalfAngle = fighter.template.jinhsiArcAngle / 2;
    const arcEdgeCos = Math.cos(arcHalfAngle);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    let dealtAny = false;

    effects.push({
      type: empowered ? "jinhsiArcSlash" : "jinhsiCircleSlash",
      jhFx: empowered ? "blade" : "cut", jhX: fighter.x, jhY: fighter.y,
      fighter,
      angle,
      radius: empowered ? arcRadius : circleRadius,
      width: empowered ? 0 : circleRadius * 2,
      offset: 0,
      arcHalfAngle,
      life: empowered ? 0.55 : 0.62,
      maxLife: empowered ? 0.55 : 0.62,
      color: "#ffe39a"
    });

    getDamageableUnits()
      .filter((target) => target !== fighter && target.side !== fighter.side && target.hp > 0)
      .forEach((target) => {
        const dx = target.x - fighter.x;
        const dy = target.y - fighter.y;
        const targetDistance = Math.hypot(dx, dy);
        const inArea = empowered
          ? targetDistance <= arcRadius + targetHitRadius(target, target.r * 0.2)
            && dx * cos + dy * sin >= targetDistance * arcEdgeCos - 1e-8
          : targetDistance <= circleRadius + targetHitRadius(target, target.r * 0.2);
        if (!inArea) return;
        const { x: hitX, y: hitY } = target;
        const hpBefore = target.hp;
        const shieldBefore = target.shield;
        const dealt = applyDamage(
          target,
          empowered ? fighter.template.jinhsiEmpoweredDamage : fighter.template.attackDamage,
          fighter,
          empowered ? "龙刃回旋" : "横断",
          { color: "#ffe39a", melee: true }
        ) || 0;
        if (dealt > 0 || target.hp < hpBefore || target.shield < shieldBefore) dealtAny = true;
        spawnBurst(hitX, hitY, "#ffe39a", empowered ? 24 : 13, empowered ? 240 : 160, "jhScale");
      });

    if (dealtAny && state === "playing") {
      fighter.specialEnergy = Math.min(4, fighter.specialEnergy + 1);
      fighter.jinhsiAttackCount += 1;
      if (!empowered && fighter.jinhsiAttackCount >= fighter.template.jinhsiHitsToEmpower) {
        fighter.jinhsiEmpowered = true;
        fighter.jinhsiAttackCount = 0;
        fighter.jinhsiSkillUnlocked = true;
        fighter.attackClock = 0.45;
        announce(`${fighter.template.name} · 龙刃强化`, "#ffe8a6", 1.2);
        addLog(`${fighter.template.name} 完成四段初始普攻，切换为强化普攻。`, "ability");
        playSound("lightning");
      } else if (empowered && fighter.jinhsiAttackCount >= fighter.template.jinhsiHitsToUltimate) {
        fighter.jinhsiUltimateUnlocked = true;
        fighter.jinhsiAttackCount = 0;
        fighter.jinhsiSkillUnlocked = false;
        fighter.energy = 100;
        announce(`${fighter.template.name} · 天光龙吟解锁`, "#fff0b0", 1.35);
        addLog(`${fighter.template.name} 完成四段强化普攻，共鸣解放「天光龙吟」解锁。`, "ability");
        playSound("timeStop");
      }
    }
    addLog(
      `${fighter.template.name} ${empowered ? "挥出强化弧形龙刃" : "自上而下劈出长刃"}，造成 ${empowered ? fighter.template.jinhsiEmpoweredDamage : fighter.template.attackDamage} 点伤害。`,
      "ability"
    );
    playSound("sword");
  }

  function beginJinhsiSkill(fighter) {
    if (!fighter || !fighter.jinhsiSkillUnlocked || fighter.jinhsiUltimatePhase !== "idle") return false;
    const opponent = nearestOpponent(fighter);
    if (!opponent) return false;
    playAttackVoice(fighter, "jinhsiSkill");
    const previousVx = fighter.vx;
    const previousVy = fighter.vy;
    const previousSpeed = Math.hypot(previousVx, previousVy);
    const fallbackAngle = random(0, Math.PI * 2);
    fighter.specialEnergy = 0;
    fighter.jinhsiSkillUnlocked = false;
    fighter.jinhsiUltimatePhase = "skillChannel";
    fighter.vx = 0;
    fighter.vy = 0;
    jinhsiSkills.push({
      id: ++jinhsiSequence,
      owner: fighter,
      phase: "channel",
      timer: fighter.template.jinhsiSkillStopTime,
      impactDelay: fighter.template.jinhsiSkillImpactDelay,
      x: opponent.x,
      y: opponent.y,
      radius: fighter.template.jinhsiSkillRadius * CELL_SIZE,
      castX: fighter.x,
      castY: fighter.y,
      resumeX: previousSpeed > 0 ? previousVx / previousSpeed : Math.cos(fallbackAngle),
      resumeY: previousSpeed > 0 ? previousVy / previousSpeed : Math.sin(fallbackAngle)
    });
    effects.push({
      jhFx: "guide", // 预警由实际引导和等待阶段绘制，打断时同步消失。
      type: "ring",
      x: opponent.x,
      y: opponent.y,
      radius: fighter.template.jinhsiSkillRadius * CELL_SIZE,
      growth: 0,
      life: 1.5,
      maxLife: 1.5,
      color: "#ffe99d",
      width: 5
    });
    announce(`${fighter.template.name} · 逐光定界`, "#fff0a6", 1);
    addLog(`${fighter.template.name} 停滞蓄势，在最近敌人脚下展开半径 ${fighter.template.jinhsiSkillRadius} 格的光圈。`, "ability");
    playSound("lightning");
    return true;
  }

  function beginJinhsiUltimate(fighter, opponent) {
    if (!fighter || fighter.jinhsiUltimatePhase !== "idle") return;
    const target = nearestOpponent(fighter) || opponent;
    const angle = target
      ? Math.atan2(target.y - fighter.y, target.x - fighter.x)
      : fighter.jinhsiAttackAngle;
    const markerX = target?.x ?? clamp(fighter.x + Math.cos(angle) * CELL_SIZE * 8, BOUNDARY, ARENA_SIZE - BOUNDARY);
    const markerY = target?.y ?? clamp(fighter.y + Math.sin(angle) * CELL_SIZE * 8, BOUNDARY, ARENA_SIZE - BOUNDARY);
    fighter.jinhsiUltimatePhase = "charge";
    fighter.vx = 0;
    fighter.vy = 0;
    jinhsiUltimates.push({
      id: ++jinhsiSequence,
      owner: fighter,
      phase: "charge",
      timer: fighter.template.jinhsiUltimateCharge,
      maxTimer: fighter.template.jinhsiUltimateCharge,
      markerX,
      markerY,
      castX: fighter.x,
      castY: fighter.y,
      target
    });
    announce(`${fighter.template.name} · 天光蓄势`, "#fff1ad", 1.3);
    addLog(`${fighter.template.name} 停滞蓄力，准备召唤光龙。`, "ability");
    playSound("windup");
  }

  function updateJinhsiSystem(dt) {
    for (let i = jinhsiSkills.length - 1; i >= 0; i -= 1) {
      const skill = jinhsiSkills[i];
      const owner = skill.owner;
      if (!owner || owner.hp <= 0 || (skill.phase === "channel" && isCantarellaFeared(owner))) {
        if (owner?.jinhsiUltimatePhase === "skillChannel") owner.jinhsiUltimatePhase = "idle";
        if (owner?.cantarellaFear) {
          const speed = getEffectiveMoveSpeed(owner);
          owner.cantarellaFear.resumeVx = skill.resumeX * speed;
          owner.cantarellaFear.resumeVy = skill.resumeY * speed;
        }
        jinhsiSkills.splice(i, 1);
        continue;
      }
      skill.timer = Math.max(0, skill.timer - dt);
      if (skill.phase === "channel") {
        owner.x = skill.castX;
        owner.y = skill.castY;
        owner.vx = 0;
        owner.vy = 0;
        if (skill.timer === 0) {
          skill.phase = "pending";
          skill.timer = Math.max(0, owner.template.jinhsiSkillImpactDelay - owner.template.jinhsiSkillStopTime);
          owner.jinhsiUltimatePhase = "idle";
          const speed = getEffectiveMoveSpeed(owner);
          owner.vx = skill.resumeX * speed;
          owner.vy = skill.resumeY * speed;
        }
        continue;
      }
      if (skill.timer > 0) continue;

      const targets = getDamageableUnits().filter((unit) => (
        unit.hp > 0
        && unit.side !== owner.side
        && Math.hypot(unit.x - skill.x, unit.y - skill.y) <= skill.radius + unit.r * 0.18
      ));
      effects.push({
        type: "jinhsiPillarImpact",
        jhFx: "pillar",
        x: skill.x,
        y: skill.y,
        radius: skill.radius,
        life: 0.95,
        maxLife: 0.95,
        color: "#ffe89a"
      });
      let hitAny = false;
      targets.forEach((target) => {
        const { x: hitX, y: hitY } = target;
        const dealt = applySpecialDamage(target, owner.template.jinhsiSkillDamage, owner, "逐光落柱", {
          color: "#ffe89a"
        });
        if (!dealt) return;
        hitAny = true;
        if (target.hp > 0) target.stunned = Math.max(target.stunned || 0, owner.template.jinhsiSkillStun);
        spawnBurst(hitX, hitY, "#fff3b0", 20, 230, "jhScale");
      });
      if (hitAny) {
        owner.jinhsiRangeBonus += 1;
        jinhsiMatchRangeBonuses.set(owner.side, owner.jinhsiRangeBonus);
        announce(`${owner.template.name} · 大招范围提升`, "#fff0a2", 1.1);
        addLog(`${owner.template.name} 的逐光落柱命中，本场战斗的大招范围永久提升 1 格。`, "ability");
      } else {
        announce(`${owner.template.name} · 逐光落空`, "#cfc6a4", 0.8);
      }
      screenShake = Math.max(screenShake, 9);
      playSound("lightning");
      jinhsiSkills.splice(i, 1);
    }

    for (let i = jinhsiUltimates.length - 1; i >= 0; i -= 1) {
      const ultimate = jinhsiUltimates[i];
      const owner = ultimate.owner;
      if (!owner || owner.hp <= 0) {
        if (owner) {
          owner.jinhsiUltimatePhase = "idle";
          owner.jinhsiAirborne = false;
        }
        jinhsiUltimates.splice(i, 1);
        continue;
      }
      if (isCantarellaFeared(owner)) {
        ultimate.castX = owner.x;
        ultimate.castY = owner.y;
        continue;
      }
      ultimate.timer = Math.max(0, ultimate.timer - dt);
      if (ultimate.phase === "charge") {
        owner.x = ultimate.castX;
        owner.y = ultimate.castY;
        owner.vx = 0;
        owner.vy = 0;
        if (ultimate.timer === 0) {
          ultimate.phase = "airborne";
          ultimate.timer = owner.template.jinhsiUltimateAirTime;
          ultimate.maxTimer = owner.template.jinhsiUltimateAirTime;
          owner.jinhsiUltimatePhase = "airborne";
          owner.jinhsiAirborne = true;
          const target = nearestOpponent(owner);
          if (target) {
            ultimate.target = target;
            ultimate.markerX = target.x;
            ultimate.markerY = target.y;
          }
          announce(`${owner.template.name} · 腾空御龙`, "#fff2a8", 1.2);
          effects.push({
            jhFx: "lift",
            type: "ring",
            x: owner.x,
            y: owner.y,
            radius: 18,
            growth: 900,
            life: 0.8,
            maxLife: 0.8,
            color: "#ffe58c",
            width: 10
          });
          spawnBurst(owner.x, owner.y, "#fff1a5", 42, 320, "jhScale");
          effects.push({
            type: "jinhsiDragonAscent",
            jhFx: "ascent",
            x: owner.x,
            y: owner.y,
            radius: owner.r * 7.5,
            life: 1.35,
            maxLife: 1.35,
            color: "#ffe48d"
          });
          playSound("timeStop");
        }
        continue;
      }

      const target = nearestOpponent(owner) || ultimate.target;
      if (target && target.hp > 0) {
        const dx = target.x - ultimate.markerX;
        const dy = target.y - ultimate.markerY;
        const dist = Math.hypot(dx, dy);
        const follow = owner.template.jinhsiUltimateFollowSpeed * CELL_SIZE * dt;
        if (dist > 0.001) {
          ultimate.markerX = clamp(ultimate.markerX + (dx / dist) * Math.min(dist, follow), BOUNDARY, ARENA_SIZE - BOUNDARY);
          ultimate.markerY = clamp(ultimate.markerY + (dy / dist) * Math.min(dist, follow), BOUNDARY, ARENA_SIZE - BOUNDARY);
        }
      }
      if (ultimate.timer > 0) continue;

      owner.x = ultimate.markerX;
      owner.y = ultimate.markerY;
      owner.jinhsiAirborne = false;
      owner.jinhsiUltimatePhase = "idle";
      owner.jinhsiUltimateUnlocked = false;
      owner.jinhsiEmpowered = false;
      owner.jinhsiAttackCount = 0;
      owner.jinhsiSkillUnlocked = true;
      owner.energy = 0;
      const radius = (owner.template.jinhsiUltimateRadius + owner.jinhsiRangeBonus) * CELL_SIZE;
      effects.push({
        type: "jinhsiDragonImpact",
        jhFx: "land", jhFlight: { castX: ultimate.castX, castY: ultimate.castY, markerX: owner.x, markerY: owner.y },
        x: owner.x,
        y: owner.y,
        radius,
        life: 1.35,
        maxLife: 1.35,
        color: "#ffe48d"
      });
      getDamageableUnits()
        .filter((unit) => (
          unit.hp > 0
          && unit.side !== owner.side
          && Math.hypot(unit.x - owner.x, unit.y - owner.y) <= radius + unit.r * 0.2
        ))
        .forEach((unit) => {
          const { x: hitX, y: hitY } = unit;
          applySpecialDamage(unit, owner.template.jinhsiUltimateDamage, owner, "天光龙吟", {
            color: "#ffe48d"
          });
          spawnBurst(hitX, hitY, "#fff4b2", 32, 300, "jhScale");
        });
      screenShake = Math.max(screenShake, 15);
      announce(`${owner.template.name} · 光龙坠落`, "#ffeaa0", 1.35);
      addLog(`${owner.template.name} 的光龙坠入光圈，造成 ${owner.template.jinhsiUltimateDamage} 点范围伤害；大招重新锁定并恢复初始普攻。`, "ability");
      playSound("abyss");
      jinhsiUltimates.splice(i, 1);
    }
  }

  function heartEnemyUnits(owner) {
    return getDamageableUnits().filter((unit) => (
      unit
      && unit !== owner
      && unit.hp > 0
      && unit.side !== owner.side
      && !unit.jinhsiAirborne
    ));
  }

  function reflectHeartUnit(unit, x, y, color) {
    const dx = unit.x - x;
    const dy = unit.y - y;
    const length = Math.hypot(dx, dy) || 1;
    const speed = Math.hypot(unit.vx, unit.vy) || CELL_SIZE * 5;
    unit.vx = (dx / length) * speed;
    unit.vy = (dy / length) * speed;
    if (unit.knockback) unit.knockback = null;
    effects.push({
      type: "ring",
      x: unit.x,
      y: unit.y,
      radius: unit.r + 4,
      growth: 220,
      life: 0.32,
      maxLife: 0.32,
      color,
      width: 4
    });
  }

  function launchHeartWheels(fighter, opponent) {
    if (!fighter || !opponent) return;
    const target = fearTurnsAttackInward(fighter) ? fighter : nearestOpponent(fighter) || opponent;
    if (!target) return;
    const baseAngle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
    const speed = fighter.template.heartWheelSpeed * CELL_SIZE;
    for (let index = 0; index < fighter.template.heartWheelCount; index += 1) {
      const orbitAngle = baseAngle + index * Math.PI * 2 / fighter.template.heartWheelCount;
      const spawnRadius = fighter.r + 13;
      projectiles.push({
        owner: fighter,
        target,
        kind: "heartWheel",
        label: "心环飞轮",
        independent: false,
        x: fighter.x + Math.cos(orbitAngle) * spawnRadius,
        y: fighter.y + Math.sin(orbitAngle) * spawnRadius,
        vx: 0,
        vy: 0,
        r: 8,
        life: fighter.template.heartWheelLife,
        maxSpeed: speed,
        delay: fighter.template.heartWheelDelay,
        activated: false,
        trailClock: random(0, 0.06),
        homing: fighter.template.heartWheelHoming,
        damage: fighter.template.attackDamage,
        color: "#ff5b73",
        spin: orbitAngle,
        phase: index / fighter.template.heartWheelCount * Math.PI * 2
      });
    }
    effects.push({
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: fighter.r + 5,
      growth: 310,
      life: 0.36,
      maxLife: 0.36,
      color: "#ff9cad",
      width: 4
    });
    addLog(`${fighter.template.name} 召唤 ${fighter.template.heartWheelCount} 枚心环飞轮追踪目标。`, "normal");
    playSound("shot");
  }

  function spawnHeartBamboos(owner) {
    const radius = owner.template.heartBambooRadius * CELL_SIZE;
    for (let index = 0; index < owner.template.heartBambooCount; index += 1) {
      const angle = index * Math.PI * 2 / owner.template.heartBambooCount;
      heartBamboos.push({
        id: ++heartSequence,
        owner,
        x: owner.x + Math.cos(angle) * radius,
        y: owner.y + Math.sin(angle) * radius,
        r: owner.template.heartBambooHitRadius * CELL_SIZE,
        angle,
        phase: random(0, Math.PI * 2)
      });
    }
    effects.push({
      type: "ring",
      x: owner.x,
      y: owner.y,
      radius: radius * 0.6,
      growth: 420,
      life: 0.6,
      maxLife: 0.6,
      color: "#88dd79",
      width: 6
    });
  }

  function startHeartBlueLine(owner) {
    const bounds = heartSkillBounds(owner);
    const line = {
      id: ++heartSequence,
      owner,
      x: clamp(owner.x, bounds.minX, bounds.maxX),
      life: owner.template.heartBlueDuration,
      maxLife: owner.template.heartBlueDuration,
      spawnClock: 1,
      phase: random(0, Math.PI * 2)
    };
    heartBlueLines.push(line);
    spawnHeartBlueObstacle(line);
  }

  function spawnHeartBlueObstacle(line) {
    heartBlueObstacles.push({
      id: ++heartSequence,
      owner: line.owner,
      lineId: line.id,
      x: line.x,
      y: BOUNDARY,
      radius: line.owner.template.heartBlueRadius * CELL_SIZE,
      speed: line.owner.template.heartBlueSpeed * CELL_SIZE,
      hitCooldowns: new Map(),
      phase: random(0, Math.PI * 2)
    });
  }

  function heartSkillBounds(owner) {
    const min = BOUNDARY;
    const max = ARENA_SIZE - BOUNDARY;
    const barrier = heartBarriers.find((item) => item.owner === owner);
    return {
      minX: min,
      maxX: barrier ? barrier.x - barrier.halfWidth : max,
      minY: min,
      maxY: max
    };
  }

  function heartBorderPoint(distanceAlongBorder, bounds) {
    const { minX, maxX, minY, maxY } = bounds;
    const width = maxX - minX;
    const height = maxY - minY;
    const perimeter = width * 2 + height * 2;
    let distance = ((distanceAlongBorder % perimeter) + perimeter) % perimeter;
    if (distance <= width) return { x: minX + distance, y: minY };
    distance -= width;
    if (distance <= height) return { x: maxX, y: minY + distance };
    distance -= height;
    if (distance <= width) return { x: maxX - distance, y: maxY };
    distance -= width;
    return { x: minX, y: maxY - distance };
  }

  function spawnHeartLantern(owner) {
    const bounds = heartSkillBounds(owner);
    const perimeter = (bounds.maxX - bounds.minX + bounds.maxY - bounds.minY) * 2;
    const start = heartBorderPoint(random(0, perimeter), bounds);
    heartLanterns.push({
      id: ++heartSequence,
      owner,
      borderDistance: random(0, perimeter),
      direction: Math.random() < 0.5 ? -1 : 1,
      speed: owner.template.heartLanternSpeed * CELL_SIZE,
      distanceTraveled: 0,
      laps: owner.template.heartLanternLaps,
      damageCooldowns: new Map(),
      phase: random(0, Math.PI * 2),
      x: start.x,
      y: start.y
    });
  }

  function getHeartSkillCooldown(owner) {
    const ultimateActive = owner.heartBarrierPending
      || heartBarriers.some((barrier) => barrier.owner === owner);
    return ultimateActive
      ? owner.template.heartUltimateSkillCooldown
      : owner.template.skillCooldown;
  }

  function triggerHeartSkill(owner, forcedType = null) {
    if (!owner || owner.hp <= 0 || owner.template.id !== "09") return;
    const types = ["green", "blue", "red"];
    const type = forcedType && types.includes(forcedType)
      ? forcedType
      : types[Math.floor(random(0, types.length))];
    if (type === "green") {
      spawnHeartBamboos(owner);
      announce(`${owner.template.name} · 翠竹环心`, "#9ee38a", 1);
      addLog(`${owner.template.name} 施展翠竹环心，在施放点周围布下 ${owner.template.heartBambooCount} 柄固定的细竹。`, "ability");
      playSound("windup");
    } else if (type === "blue") {
      startHeartBlueLine(owner);
      announce(`${owner.template.name} · 机枢天降`, "#75bfff", 1);
      addLog(`${owner.template.name} 施展机枢天降，锁定当前纵线，半径 ${owner.template.heartBlueRadius} 格的蓝色机关开始下落。`, "ability");
      playSound("timeStop");
    } else {
      spawnHeartLantern(owner);
      announce(`${owner.template.name} · 踏月归心`, "#ff8e8e", 1);
      addLog(`${owner.template.name} 施展踏月归心，在边界放出一盏绕场移动的天灯。`, "ability");
      playSound("fire");
    }
    owner.skillClock = getHeartSkillCooldown(owner);
  }

  function beginHeartBarrier(owner) {
    if (!owner || owner.hp <= 0) return;
    owner.heartBarrierPending = true;
    owner.heartBarrierWindup = 1;
    owner.skillClock = 0;
    owner.vx = 0;
    owner.vy = 0;
    effects.push({
      type: "ring",
      x: owner.x,
      y: owner.y,
      radius: owner.r + 10,
      growth: 720,
      life: 0.9,
      maxLife: 0.9,
      color: "#ff8191",
      width: 8
    });
    announce(`${owner.template.name} · 心界蓄势`, "#ff8a99", 1.2);
    addLog(`${owner.template.name} 保留现有场地技能并重置随机技能冷却，1 秒后将在地图中央展开分界屏障。`, "ability");
    playSound("timeStop");
  }

  function heartBarrierUnitRadius(unit) {
    return Number.isFinite(unit?.r) ? unit.r : CELL_SIZE * 0.72;
  }

  function spawnHeartBarrier(owner) {
    owner.heartBarrierPending = false;
    owner.heartBarrierWindup = 0;
    const centerX = ARENA_SIZE / 2;
    const halfWidth = 12;
    const barrier = {
      id: ++heartSequence,
      owner,
      x: centerX,
      halfWidth,
      life: owner.template.ultimateDuration,
      maxLife: owner.template.ultimateDuration
    };
    heartBarriers.push(barrier);
    const units = [
      ...getActiveFighters().filter((fighter) => fighter.hp > 0 && !fighter.jinhsiAirborne),
      ...cantarellaJellies.filter((unit) => unit.hp > 0),
      ...summonUnits.filter((unit) => unit.owner?.hp > 0)
    ];
    units.forEach((unit) => {
      const unitRadius = heartBarrierUnitRadius(unit);
      const minX = BOUNDARY + unitRadius;
      const maxX = Math.max(minX + 1, centerX - halfWidth - unitRadius - 8);
      unit.x = random(minX, maxX);
      unit.y = random(BOUNDARY + unitRadius, ARENA_SIZE - BOUNDARY - unitRadius);
      const angle = random(0, Math.PI * 2);
      const speed = unit.isJellyfish
        ? CELL_SIZE * (unit.owner?.template.jellySpeed || 5)
        : unit.side === undefined
          ? Math.hypot(unit.vx, unit.vy) || CELL_SIZE * 3.3
          : getEffectiveMoveSpeed(unit);
      unit.vx = Math.cos(angle) * speed;
      unit.vy = Math.sin(angle) * speed;
      effects.push({
        type: "ring",
        x: unit.x,
        y: unit.y,
        radius: unitRadius + 5,
        growth: 430,
        life: 0.55,
        maxLife: 0.55,
        color: "#ff9aaa",
        width: 5
      });
    });
    relocateHeartBarrierCauldrons();
    resolveCauldronCollisions();
    effects.push({
      type: "ring",
      x: centerX,
      y: ARENA_SIZE / 2,
      radius: 18,
      growth: 1200,
      life: 1,
      maxLife: 1,
      color: "#ff6f84",
      width: 12
    });
    screenShake = Math.max(screenShake, 12);
    announce(`${owner.template.name} · 心界分界`, "#ff94a2", 1.35);
    addLog(`${owner.template.name} 在中央展开持续 25 秒的分界屏障，所有单位被传送至左侧。`, "ability");
    playSound("abyss");
  }

  function relocateHeartBarrierCauldrons() {
    const furnaces = cantarellaCauldrons.filter(unit => unit.hp > 0);
    if (!furnaces.length) return;
    const radius = furnaces[0].r;
    const bounds = timeStopTeleportBounds(radius);
    const diameter = 2 * radius;
    const width = bounds.maxX - bounds.minX + diameter;
    const height = bounds.maxY - bounds.minY + diameter;
    const columns = Math.max(1, Math.floor(width / diameter));
    const rows = Math.max(1, Math.floor(height / diameter));
    const cellWidth = width / columns, cellHeight = height / rows;
    const slots = [];
    for (let col = 0; col < columns; col++) {
      for (let row = 0; row < rows; row++) {
        slots.push({
          x: bounds.minX + col * cellWidth + random(0, cellWidth - diameter),
          y: bounds.minY + row * cellHeight + random(0, cellHeight - diameter)
        });
      }
    }
    // Mirrored parking places keep overflow out of combat until the last barrier expires.
    const sealedSlots = slots.map(p => ({ x: ARENA_SIZE - p.x, y: p.y }));
    for (const cauldron of furnaces) {
      const available = slots.length ? slots : sealedSlots;
      cauldron.sealed = !slots.length;
      if (available.length) {
        const index = Math.floor(random(0, available.length));
        Object.assign(cauldron, available.splice(index, 1)[0]);
      }
    }
  }

  function resolveHeartBarrierCollisions() {
    if (!heartBarriers.length) return;
    const units = [
      ...getActiveFighters().filter((fighter) => fighter.hp > 0 && !fighter.jinhsiAirborne),
      ...cantarellaJellies.filter((unit) => unit.hp > 0 && unit.vortexLockTimer <= 0),
      ...summonUnits.filter((unit) => unit.owner?.hp > 0)
    ];
    heartBarriers.forEach((barrier) => {
      const leftEdge = barrier.x - barrier.halfWidth;
      const rightEdge = barrier.x + barrier.halfWidth;
      units.forEach((unit) => {
        if (unit.vortexLockTimer > 0) return;
        const unitRadius = heartBarrierUnitRadius(unit);
        if (unit.x <= barrier.x) {
          if (unit.heartBarrierLock?.barrierId === barrier.id) unit.heartBarrierLock = null;
          if (unit.x + unitRadius >= leftEdge) {
            unit.x = leftEdge - unitRadius - 0.5;
            if (unit.vx > 0) unit.vx = -Math.abs(unit.vx);
            if (unit.knockback?.vx > 0) unit.knockback.vx = -Math.abs(unit.knockback.vx);
          }
        } else {
          if (unit.heartBarrierLock?.barrierId !== barrier.id) {
            unit.heartBarrierLock = {
              barrierId: barrier.id,
              x: Math.max(unit.x, rightEdge + unitRadius + 0.5),
              y: unit.y
            };
          }
          unit.x = unit.heartBarrierLock.x;
          unit.y = unit.heartBarrierLock.y;
          unit.vx = 0;
          unit.vy = 0;
          unit.knockback = null;
        }
      });
    });
  }

  function heartBarrierBlockingProjectile(fromX, fromY, toX, toY, radius) {
    if (!heartBarriers.length) return null;
    const minY = Math.min(fromY, toY) - radius;
    const maxY = Math.max(fromY, toY) + radius;
    if (maxY < BOUNDARY || minY > ARENA_SIZE - BOUNDARY) return null;
    const minX = Math.min(fromX, toX) - radius;
    const maxX = Math.max(fromX, toX) + radius;
    return heartBarriers.find((barrier) => (
      maxX >= barrier.x - barrier.halfWidth
      && minX <= barrier.x + barrier.halfWidth
    )) || null;
  }

  function updateHeartSystem(dt) {
    const physicalUnits = [
      ...getActiveFighters().filter((fighter) => fighter.hp > 0 && !fighter.jinhsiAirborne),
      ...cantarellaJellies.filter((unit) => unit.hp > 0)
    ];
    physicalUnits.forEach((unit) => {
      unit.heartLanternSlowTimer = Math.max(0, (unit.heartLanternSlowTimer || 0) - dt);
    });

    getActiveFighters().forEach((fighter) => {
      if (fighter.template.id !== "09" || !fighter.heartBarrierPending || isCantarellaFeared(fighter)) return;
      fighter.heartBarrierWindup = Math.max(0, fighter.heartBarrierWindup - dt);
      fighter.vx = 0;
      fighter.vy = 0;
      if (fighter.heartBarrierWindup === 0) spawnHeartBarrier(fighter);
    });

    for (let index = heartBarriers.length - 1; index >= 0; index -= 1) {
      const barrier = heartBarriers[index];
      barrier.life -= dt;
      if (barrier.life <= 0) {
        heartBarriers.splice(index, 1);
        const owner = barrier.owner;
        const anotherBarrier = heartBarriers.some((item) => item.owner === owner);
        if (owner && !owner.heartBarrierPending && !anotherBarrier) {
          owner.skillClock = owner.template.skillCooldown;
        }
      }
    }
    resolveHeartBarrierCollisions();

    for (let index = heartBamboos.length - 1; index >= 0; index -= 1) {
      const bamboo = heartBamboos[index];
      const target = heartEnemyUnits(bamboo.owner).find((unit) => (
        Math.hypot(unit.x - bamboo.x, unit.y - bamboo.y) <= bamboo.r + unit.r
      ));
      if (!target) continue;
      reflectHeartUnit(target, bamboo.x, bamboo.y, "#8ee17e");
      applySpecialDamage(target, bamboo.owner.template.heartBambooDamage, bamboo.owner, "翠竹环心", {
        hitContact: { x: target.x, y: target.y },
        color: "#8ee17e",
        noEnergy: true,
        quiet: true
      });
      spawnBurst(bamboo.x, bamboo.y, "#b8f3a6", 20, 220);
      heartBamboos.splice(index, 1);
      if (state !== "playing") break;
    }

    for (let index = heartBlueLines.length - 1; index >= 0; index -= 1) {
      const line = heartBlueLines[index];
      line.life -= dt;
      line.spawnClock -= dt;
      if (line.life > 0 && line.spawnClock <= 0) {
        spawnHeartBlueObstacle(line);
        line.spawnClock += 1;
      }
      if (line.life <= 0) heartBlueLines.splice(index, 1);
    }

    for (let index = heartBlueObstacles.length - 1; index >= 0; index -= 1) {
      const obstacle = heartBlueObstacles[index];
      obstacle.y += obstacle.speed * dt;
      obstacle.hitCooldowns.forEach((remaining, unit) => {
        obstacle.hitCooldowns.set(unit, Math.max(0, remaining - dt));
      });
      heartEnemyUnits(obstacle.owner).forEach((unit) => {
        if ((obstacle.hitCooldowns.get(unit) || 0) > 0) return;
        if (Math.hypot(unit.x - obstacle.x, unit.y - obstacle.y) > obstacle.radius + unit.r) return;
        obstacle.hitCooldowns.set(unit, 1);
        const contact = { x: unit.x, y: unit.y };
        reflectHeartUnit(unit, obstacle.x, obstacle.y, "#75bfff");
        applySpecialDamage(unit, obstacle.owner.template.heartBlueDamage, obstacle.owner, "机枢天降", {
          hitContact: contact,
          color: "#75bfff",
          noEnergy: true,
          quiet: true
        });
        spawnBurst(contact.x, contact.y, "#9bcfff", 18, 210);
      });
      if (obstacle.y > ARENA_SIZE - BOUNDARY) heartBlueObstacles.splice(index, 1);
      if (state !== "playing") break;
    }

    for (let index = heartLanterns.length - 1; index >= 0; index -= 1) {
      const lantern = heartLanterns[index];
      const bounds = heartSkillBounds(lantern.owner);
      const perimeter = (bounds.maxX - bounds.minX + bounds.maxY - bounds.minY) * 2;
      const travel = lantern.speed * dt;
      lantern.borderDistance = (lantern.borderDistance + lantern.direction * travel + perimeter) % perimeter;
      lantern.distanceTraveled += travel;
      const position = heartBorderPoint(lantern.borderDistance, bounds);
      lantern.x = position.x;
      lantern.y = position.y;
      lantern.damageCooldowns.forEach((remaining, unit) => {
        lantern.damageCooldowns.set(unit, Math.max(0, remaining - dt));
      });
      heartEnemyUnits(lantern.owner).forEach((unit) => {
        if (Math.hypot(unit.x - lantern.x, unit.y - lantern.y) > lantern.owner.template.heartLanternRadius * CELL_SIZE + unit.r) return;
        unit.heartLanternSlow = lantern.owner.template.heartLanternSlow;
        unit.heartLanternSlowTimer = Math.max(unit.heartLanternSlowTimer || 0, 0.16);
        if ((lantern.damageCooldowns.get(unit) || 0) > 0) return;
        lantern.damageCooldowns.set(unit, lantern.owner.template.heartLanternTick);
        const contact = { x: unit.x, y: unit.y };
        applySpecialDamage(unit, lantern.owner.template.heartLanternDamage, lantern.owner, "踏月归心", {
          hitContact: contact,
          color: "#ff8d8d",
          noEnergy: true,
          quiet: true
        });
        spawnBurst(contact.x, contact.y, "#ffb0a8", 12, 170);
      });
      if (lantern.distanceTraveled >= perimeter * lantern.laps) heartLanterns.splice(index, 1);
      if (state !== "playing") break;
    }
  }

  // ------------------------------------------------------- 西格莉卡团子：符文体系

  function sigrikaUnlocked(fighter, threshold) {
    return Boolean(fighter) && fighter.template.id === "sigrika" && fighter.sigrikaRunes >= threshold;
  }

  // 场上始终只存在 1 枚可收集符文，拾取后立即在别处刷新，集齐 7 枚后不再刷新。
  function spawnSigrikaRune(owner) {
    let x = ARENA_SIZE / 2;
    let y = ARENA_SIZE / 2;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      x = random(BOUNDARY + CELL_SIZE * 1.6, ARENA_SIZE - BOUNDARY - CELL_SIZE * 1.6);
      y = random(BOUNDARY + CELL_SIZE * 1.6, ARENA_SIZE - BOUNDARY - CELL_SIZE * 1.6);
      const clearOfFighters = getActiveFighters().every((fighter) => Math.hypot(fighter.x - x, fighter.y - y) > CELL_SIZE * 2.5);
      if (clearOfFighters) break;
    }
    sigrikaRunes.push({
      id: ++sigrikaSequence,
      owner,
      x,
      y,
      phase: random(0, Math.PI * 2),
      style: (owner.sigrikaRunes || 0) % 2
    });
  }

  function collectSigrikaRune(fighter, rune) {
    const index = sigrikaRunes.indexOf(rune);
    if (index >= 0) sigrikaRunes.splice(index, 1);
    fighter.sigrikaRunes = Math.min(fighter.template.sigrikaRuneTotal, fighter.sigrikaRunes + 1);
    const labels = [
      "普攻解锁",
      "技能解锁",
      "衍生普攻解锁",
      "大招解锁",
      "强化技能解锁",
      "终极增益·日灵光圈",
      "终极增益强化·巨型符文"
    ];
    const label = labels[fighter.sigrikaRunes - 1] || "符文共鸣";
    effects.push({ type: "sigrikaRunePickup", x: rune.x, y: rune.y, life: 0.65, maxLife: 0.65, color: "#ffd27a" });
    spawnBurst(rune.x, rune.y, "#ffe6a8", 22, 210);
    announce(`${fighter.template.name} · ${label}`, "#ffd98c", 1.1);
    addLog(`${fighter.template.name} 收集第 ${fighter.sigrikaRunes} 枚符文：${label}。`, "ability");
    playSound("pickup");
    if (fighter.sigrikaRunes < fighter.template.sigrikaRuneTotal && fighter.hp > 0) {
      spawnSigrikaRune(fighter);
    }
  }

  function updateSigrikaRunes(dt) {
    if (!sigrikaRunes.length) return;
    const collectors = getActiveFighters().filter((fighter) => fighter.template.id === "sigrika" && fighter.hp > 0);
    for (let i = sigrikaRunes.length - 1; i >= 0; i -= 1) {
      const rune = sigrikaRunes[i];
      rune.phase += dt * 1.5;
      if (!rune.owner || rune.owner.hp <= 0) {
        sigrikaRunes.splice(i, 1);
        continue;
      }
      const collector = collectors.find((fighter) => fighter === rune.owner
        && Math.hypot(fighter.x - rune.x, fighter.y - rune.y) <= CELL_SIZE * fighter.template.sigrikaRuneRadius + fighter.r * 0.55);
      if (collector) collectSigrikaRune(collector, rune);
    }
  }

  // 技能：链刃领域
  function spawnSigrikaField(owner, target) {
    sigrikaFields.push({
      id: ++sigrikaSequence,
      owner,
      x: target.x,
      y: target.y,
      radius: owner.template.sigrikaFieldRadius * CELL_SIZE,
      life: owner.template.sigrikaFieldDuration,
      maxLife: owner.template.sigrikaFieldDuration,
      bladeClock: 0,
      phase: random(0, Math.PI * 2),
      blades: []
    });
    effects.push({
      type: "ring",
      x: target.x,
      y: target.y,
      radius: 18,
      growth: 620,
      life: 0.6,
      maxLife: 0.6,
      color: "#ffb45e",
      width: 7
    });
    announce(`${owner.template.name} · 链刃领域`, "#ffc06a", 1.1);
    addLog(`${owner.template.name} 在敌人脚下展开半径 ${owner.template.sigrikaFieldRadius} 格的链刃领域。`, "ability");
    playSound("windup");
  }

  function updateSigrikaFields(dt) {
    for (let i = sigrikaFields.length - 1; i >= 0; i -= 1) {
      const field = sigrikaFields[i];
      if (!field.owner || field.owner.hp <= 0) {
        sigrikaFields.splice(i, 1);
        continue;
      }
      field.phase += dt * 1.3;
      field.life = Math.max(0, field.life - dt);
      if (field.life > 0) {
        field.bladeClock -= dt;
        if (field.bladeClock <= 0) {
          field.bladeClock = field.owner.template.sigrikaBladeInterval;
          const angle = random(0, Math.PI * 2);
          const offset = Math.sqrt(Math.random()) * field.radius * 0.9;
          field.blades.push({
            x: field.x + Math.cos(angle) * offset,
            y: field.y + Math.sin(angle) * offset,
            timer: field.owner.template.sigrikaBladeWindup,
            maxTimer: field.owner.template.sigrikaBladeWindup,
            angle: random(0, Math.PI * 2)
          });
          if (field.blades.length > 48) field.blades.shift();
        }
      }
      for (let b = field.blades.length - 1; b >= 0; b -= 1) {
        const blade = field.blades[b];
        blade.timer -= dt;
        if (blade.timer > 0) continue;
        field.blades.splice(b, 1);
        const owner = field.owner;
        const hitRadius = owner.template.sigrikaBladeRadius * CELL_SIZE;
        getDamageableUnits()
          .filter((target) => target.side !== owner.side
            && target.hp > 0
            && Math.hypot(target.x - blade.x, target.y - blade.y) <= hitRadius + target.r * 0.35)
          .forEach((target) => {
            applySpecialDamage(target, owner.template.sigrikaBladeDamage, owner, "链刃坠击", { color: "#ffc06a" });
          });
        effects.push({
          type: "sigrikaBlade",
          x: blade.x,
          y: blade.y,
          radius: hitRadius,
          life: 0.34,
          maxLife: 0.34,
          color: "#ffcf87"
        });
        spawnBurst(blade.x, blade.y, "#ffd79a", 10, 150);
      }
      if (field.life <= 0 && !field.blades.length) sigrikaFields.splice(i, 1);
    }
  }

  // 巨型符文：站入其中解析 5 秒后发生两次爆炸
  function spawnSigrikaGiantRune(owner, x, y) {
    // 日灵光圈每 3 秒就会留下巨型符文，必须限制数量，否则整个战场会被光圈铺满。
    while (sigrikaGiantRunes.length >= 4) sigrikaGiantRunes.shift();
    sigrikaGiantRunes.push({
      id: ++sigrikaSequence,
      owner,
      x,
      y,
      radius: owner.template.sigrikaGiantRuneRadius * CELL_SIZE,
      progress: 0,
      need: owner.template.sigrikaAnalyzeTime,
      state: "idle",
      explosions: 0,
      burstClock: 0,
      phase: random(0, Math.PI * 2)
    });
    effects.push({
      type: "ring",
      x,
      y,
      radius: 20,
      growth: 720,
      life: 0.7,
      maxLife: 0.7,
      color: "#ffe08a",
      width: 6
    });
    addLog(`${owner.template.name} 留下半径 ${owner.template.sigrikaGiantRuneRadius} 格的巨型符文，站入其中可解析。`, "ability");
    playSound("windup");
  }

  function sigrikaRuneBlast(rune) {
    const owner = rune.owner;
    if (!owner) return;
    getDamageableUnits()
      .filter((target) => target.side !== owner.side
        && target.hp > 0
        && Math.hypot(target.x - rune.x, target.y - rune.y) <= rune.radius)
      .forEach((target) => {
        applySpecialDamage(target, owner.template.sigrikaRuneBurstDamage, owner, "符文爆裂", { color: "#ffd36a" });
      });
    effects.push({
      type: "sigrikaRuneBurst",
      x: rune.x,
      y: rune.y,
      radius: rune.radius,
      life: 0.75,
      maxLife: 0.75,
      color: "#ffe08a"
    });
    spawnBurst(rune.x, rune.y, "#ffe9a8", 46, 360);
    screenShake = Math.max(screenShake, 12);
    playSound("abyss");
  }

  function updateSigrikaGiantRunes(dt) {
    for (let i = sigrikaGiantRunes.length - 1; i >= 0; i -= 1) {
      const rune = sigrikaGiantRunes[i];
      if (!rune.owner || rune.owner.hp <= 0) {
        sigrikaGiantRunes.splice(i, 1);
        continue;
      }
      rune.phase += dt * 0.8;
      if (rune.state === "idle") {
        const inside = Math.hypot(rune.owner.x - rune.x, rune.owner.y - rune.y) <= rune.radius;
        if (!inside) continue;
        rune.progress = Math.min(rune.need, rune.progress + dt);
        if (rune.progress >= rune.need) {
          rune.state = "bursting";
          rune.explosions = 0;
          rune.burstClock = 0.25;
          announce(`${rune.owner.template.name} · 符文解析完成`, "#fff0b8", 1.2);
          addLog(`${rune.owner.template.name} 的巨型符文解析完毕，即将连续爆裂两次。`, "ability");
        }
        continue;
      }
      rune.burstClock -= dt;
      if (rune.burstClock > 0) continue;
      sigrikaRuneBlast(rune);
      rune.explosions += 1;
      rune.burstClock = rune.owner.template.sigrikaRuneBurstInterval;
      if (rune.explosions >= 2) sigrikaGiantRunes.splice(i, 1);
    }
  }

  // 终极增益：日灵光圈
  function spawnSigrikaSun(owner) {
    sigrikaSuns.push({
      id: ++sigrikaSequence,
      owner,
      x: random(BOUNDARY + CELL_SIZE * 2, ARENA_SIZE - BOUNDARY - CELL_SIZE * 2),
      y: random(BOUNDARY + CELL_SIZE * 2, ARENA_SIZE - BOUNDARY - CELL_SIZE * 2),
      radius: owner.template.sigrikaSunRadius * CELL_SIZE,
      phase: "rise",
      clock: owner.template.sigrikaSunRise,
      falls: 0,
      seed: random(0, Math.PI * 2)
    });
    announce(`${owner.template.name} · 日灵降临`, "#ffd27a", 1);
    addLog(`${owner.template.name} 展开半径 ${owner.template.sigrikaSunRadius} 格的日灵光圈，日灵将坠落两次。`, "ability");
    playSound("timeStop");
  }

  function updateSigrikaSuns(dt) {
    for (let i = sigrikaSuns.length - 1; i >= 0; i -= 1) {
      const sun = sigrikaSuns[i];
      if (!sun.owner || sun.owner.hp <= 0) {
        sigrikaSuns.splice(i, 1);
        continue;
      }
      sun.clock -= dt;
      if (sun.clock > 0) continue;
      if (sun.phase === "rise") {
        sun.phase = "fall";
        sun.clock = sun.owner.template.sigrikaSunFall;
      } else if (sun.phase === "fall") {
        const owner = sun.owner;
        getDamageableUnits()
          .filter((target) => target.side !== owner.side
            && target.hp > 0
            && Math.hypot(target.x - sun.x, target.y - sun.y) <= sun.radius)
          .forEach((target) => {
            applySpecialDamage(target, owner.template.sigrikaSunDamage, owner, "日灵坠击", { color: "#ffd27a" });
          });
        effects.push({
          type: "sigrikaSunSlam",
          x: sun.x,
          y: sun.y,
          radius: sun.radius,
          life: 0.65,
          maxLife: 0.65,
          color: "#ffe0a0"
        });
        spawnBurst(sun.x, sun.y, "#ffe6ae", 40, 300);
        screenShake = Math.max(screenShake, 10);
        playSound("blade");
        sun.falls += 1;
        if (sun.falls >= owner.template.sigrikaSunFalls) {
          if (owner.sigrikaRunes >= 7) spawnSigrikaGiantRune(owner, sun.x, sun.y);
          sigrikaSuns.splice(i, 1);
        } else {
          sun.phase = "rest";
          sun.clock = owner.template.sigrikaSunRest;
        }
      } else {
        sun.phase = "rise";
        sun.clock = sun.owner.template.sigrikaSunRise;
      }
    }
  }

  // 衍生普攻：踢击
  function startSigrikaKick(owner, x, y, enhanced) {
    const config = owner.template;
    sigrikaKicks.push({
      id: ++sigrikaSequence,
      owner,
      x,
      y,
      timer: config.sigrikaKickWindup,
      maxTimer: config.sigrikaKickWindup,
      radius: (enhanced ? config.sigrikaEnhancedKickRadius : config.sigrikaKickRadius) * CELL_SIZE,
      damage: enhanced ? config.sigrikaKickDamage * config.sigrikaEnhancedKickMultiplier : config.sigrikaKickDamage,
      stun: config.sigrikaKickStun,
      enhanced
    });
  }

  // 结束日灵辅助：恢复开启大招前的直线移动方向与常规移速。
  function endSigrikaSunAssist(fighter, announceText = "") {
    if (!fighter) return;
    const wasActive = fighter.sigrikaSunAssist || fighter.sigrikaAirborne;
    fighter.sigrikaSunAssist = false;
    fighter.sigrikaAirborne = false;
    fighter.sigrikaAssistTimer = 0;
    const speed = getEffectiveMoveSpeed(fighter);
    const savedSpeed = Math.hypot(fighter.sigrikaSavedVx, fighter.sigrikaSavedVy);
    if (savedSpeed > 0.01) {
      fighter.vx = (fighter.sigrikaSavedVx / savedSpeed) * speed;
      fighter.vy = (fighter.sigrikaSavedVy / savedSpeed) * speed;
    } else {
      const angle = Math.hypot(fighter.vx, fighter.vy) > 0.01 ? Math.atan2(fighter.vy, fighter.vx) : 0;
      fighter.vx = Math.cos(angle) * speed;
      fighter.vy = Math.sin(angle) * speed;
    }
    fighter.sigrikaSavedVx = 0;
    fighter.sigrikaSavedVy = 0;
    if (!wasActive) return;
    if (announceText) announce(announceText, "#ffd88f", 1);
  }

  function resolveSigrikaKick(kick) {
    const owner = kick.owner;
    if (!owner || owner.hp <= 0) return;
    getDamageableUnits()
      .filter((target) => target.side !== owner.side
        && target.hp > 0
        && Math.hypot(target.x - kick.x, target.y - kick.y) <= kick.radius)
      .forEach((target) => {
        const dealt = applySpecialDamage(target, kick.damage, owner, kick.enhanced ? "日灵强踢" : "裂地裂踢", { color: "#ffc069" });
        if (dealt > 0 && target.hp > 0) target.stunned = Math.max(target.stunned, kick.stun);
      });
    effects.push({
      type: "sigrikaKick",
      x: kick.x,
      y: kick.y,
      radius: kick.radius,
      life: 0.62,
      maxLife: 0.62,
      color: kick.enhanced ? "#ffefc0" : "#ffcf87",
      enhanced: kick.enhanced
    });
    spawnBurst(kick.x, kick.y, "#ffe6a8", kick.enhanced ? 64 : 34, kick.enhanced ? 430 : 280);
    screenShake = Math.max(screenShake, kick.enhanced ? 16 : 8);
    playSound(kick.enhanced ? "abyss" : "blade");
    addLog(
      kick.enhanced
        ? `${owner.template.name} 打出日灵强踢，半径 ${owner.template.sigrikaEnhancedKickRadius} 格的冲击波引爆全场。`
        : `${owner.template.name} 追加一记裂地踢，眩晕范围内敌人 ${kick.stun} 秒。`,
      "ability"
    );
    if (!kick.enhanced) return;
    // 强化踢击同步引爆范围内未解析完成的巨型符文
    [...sigrikaGiantRunes].forEach((rune) => {
      if (rune.owner !== owner) return;
      if (Math.hypot(rune.x - kick.x, rune.y - kick.y) > kick.radius) return;
      sigrikaRuneBlast(rune);
      sigrikaRuneBlast(rune);
      const index = sigrikaGiantRunes.indexOf(rune);
      if (index >= 0) sigrikaGiantRunes.splice(index, 1);
    });
    // 日灵辅助结束：恢复开启大招前的直线移动方向与常规移速
    endSigrikaSunAssist(owner, `${owner.template.name} · 日灵回归`);
    effects.push({
      type: "ring",
      x: owner.x,
      y: owner.y,
      radius: owner.r + 8,
      growth: 520,
      life: 0.6,
      maxLife: 0.6,
      color: "#ffe6a8",
      width: 6
    });
  }

  // 普攻：直线日轮拳
  function performSigrikaPunch(fighter, opponent) {
    const config = fighter.template;
    if (takeFearSelfHit(fighter, config.attackDamage)) return;
    const angle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x);
    fighter.thrustAngle = angle;
    fighter.sigrikaPunchSwing = 0.34;
    fighter.weaponSwing = 0.3;
    const length = config.sigrikaPunchLength * CELL_SIZE;
    const halfWidth = (config.sigrikaPunchWidth * CELL_SIZE) / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const hits = [];
    getDamageableUnits()
      .filter((target) => target.side !== fighter.side && target.hp > 0)
      .forEach((target) => {
        const dx = target.x - fighter.x;
        const dy = target.y - fighter.y;
        const forward = dx * cos + dy * sin;
        const lateral = -dx * sin + dy * cos;
        if (forward < -targetHitRadius(target, target.r * 0.25) || forward > length + targetHitRadius(target, target.r * 0.6)) return;
        if (Math.abs(lateral) > halfWidth + targetHitRadius(target, target.r * 0.65)) return;
        const dealt = applyDamage(target, config.attackDamage, fighter, "日轮拳", {
          color: "#ffcf7a",
          melee: true
        });
        if (!dealt) return;
        hits.push(target);
        effects.push({
          type: "sigrikaPunchHit",
          x: target.x,
          y: target.y,
          angle,
          life: 0.32,
          maxLife: 0.32,
          color: "#ffe0a0"
        });
        spawnBurst(target.x, target.y, "#ffd88f", 16, 210);
      });
    effects.push({
      type: "sigrikaPunchBeam",
      x: fighter.x,
      y: fighter.y,
      angle,
      length,
      width: config.sigrikaPunchWidth * CELL_SIZE,
      life: 0.28,
      maxLife: 0.28,
      color: "#ffe0a0"
    });
    playSound("sword");
    if (!hits.length) return;
    if (sigrikaUnlocked(fighter, 3)) {
      const enhanced = fighter.sigrikaSunAssist;
      startSigrikaKick(fighter, hits[0].x, hits[0].y, enhanced);
      addLog(`${fighter.template.name} 挥拳命中，接一记${enhanced ? "日灵强踢" : "裂地踢"}。`, "ability");
    }
  }

  function startSigrikaSunAssist(fighter) {
    fighter.sigrikaSunAssist = true;
    fighter.sigrikaAirborne = true;
    fighter.sigrikaAssistTimer = 0;
    fighter.sigrikaSavedVx = fighter.vx;
    fighter.sigrikaSavedVy = fighter.vy;
    fighter.sigrikaPunchSwing = 0;
    fighter.attackClock = Math.min(fighter.attackClock, 0.2);
    effects.push({
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: fighter.r + 10,
      growth: 760,
      life: 0.8,
      maxLife: 0.8,
      color: "#ffe08a",
      width: 10
    });
    spawnBurst(fighter.x, fighter.y, "#ffe9a8", 48, 320);
    announce(`${fighter.template.name} · 日灵庇佑`, "#ffe08a", 1.3);
    addLog(`${fighter.template.name} 借助日灵滞空，下一次踢击范围与伤害大幅强化。`, "ability");
    playSound("timeStop");
  }

  // 移动：常规状态遵循基础行动逻辑（随机直线移动，仅在碰撞或触边后改变方向）；
  // 只有日灵庇佑滞空期间才改为追击最近敌人。
  function steerSigrikaMovement(fighter, dt) {
    if (!fighter.sigrikaAirborne) return;
    const target = nearestOpponent(fighter);
    if (!target) return;
    const speed = getEffectiveMoveSpeed(fighter) * 2;
    const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x);
    fighter.vx = Math.cos(angle) * speed;
    fighter.vy = Math.sin(angle) * speed;
  }

  function updateSigrikaSystem(dt) {
    updateSigrikaRunes(dt);
    updateSigrikaFields(dt);
    updateSigrikaGiantRunes(dt);
    updateSigrikaSuns(dt);
    for (let i = sigrikaKicks.length - 1; i >= 0; i -= 1) {
      const kick = sigrikaKicks[i];
      kick.timer -= dt;
      if (kick.timer > 0) continue;
      sigrikaKicks.splice(i, 1);
      resolveSigrikaKick(kick);
    }
    getActiveFighters()
      .filter((fighter) => fighter.template.id === "sigrika" && fighter.hp > 0)
      .forEach((fighter) => {
        if (fighter.sigrikaSunAssist) {
          fighter.sigrikaAssistTimer += dt;
          if (fighter.sigrikaAssistTimer >= (fighter.template.sigrikaAssistTimeout || 10)) {
            endSigrikaSunAssist(fighter, `${fighter.template.name} · 日灵消散`);
            addLog(`${fighter.template.name} 未能在时限内踢出强化踢击，日灵辅助结束，恢复常规移动。`, "system");
          }
        }
        if (fighter.sigrikaRunes < 6 || isCantarellaFeared(fighter)) return;
        fighter.sigrikaSunClock -= dt;
        if (fighter.sigrikaSunClock > 0) return;
        fighter.sigrikaSunClock = fighter.template.sigrikaSunInterval;
        spawnSigrikaSun(fighter);
      });
  }

  function spawnWhiteSheep(owner) {
    if (!owner || owner.template.summonType !== "whiteSheep") return;
    const angle = random(0, Math.PI * 2);
    const speed = 3.3 * CELL_SIZE;
    summonUnits.push({
      owner,
      x: clamp(owner.x + Math.cos(angle) * CELL_SIZE * 2.4, BOUNDARY + 22, ARENA_SIZE - BOUNDARY - 22),
      y: clamp(owner.y + Math.sin(angle) * CELL_SIZE * 2.4, BOUNDARY + 28, ARENA_SIZE - BOUNDARY - 28),
      vx: Math.cos(angle + Math.PI * 0.48) * speed,
      vy: Math.sin(angle + Math.PI * 0.48) * speed,
      speed,
      fireClock: owner.template.summonInterval,
      phase: random(0, Math.PI * 2),
      vortexLockTimer: 0,
      vortexLockId: null,
      vortexImmunity: new Map(),
      vortexImmunityTimer: 0,
      template: {
        name: "白咩",
        color: "#f3e5ef",
        dark: "#8c617a"
      }
    });
  }

  function launchWhiteSheepFireball(unit, opponent) {
    if (takeFearSelfHit(unit.owner, 30)) return;
    playAttackVoice(unit.owner, "whiteSheepAttack");
    const origin = { x: unit.x, y: unit.y };
    const speed = 4.2 * CELL_SIZE;
    const interceptTime = calculateInterceptTime(
      { x: origin.x, y: origin.y, vx: 0, vy: 0 },
      opponent,
      speed
    );
    const aimX = opponent.x + opponent.vx * interceptTime;
    const aimY = opponent.y + opponent.vy * interceptTime;
    const angle = Math.atan2(aimY - origin.y, aimX - origin.x);
    projectiles.push({
      owner: unit.owner,
      target: opponent,
      kind: "fireball",
      independent: true,
      x: origin.x,
      y: origin.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 10,
      life: 12,
      homing: 0,
      damage: 30,
      color: "#ff8a53"
    });
    effects.push({ type: "ring", ankoFx: "muzzle", x: origin.x, y: origin.y, radius: 5, growth: 180, life: 0.3, maxLife: 0.3, color: "#ffb36b", width: 3 });
    addLog("白咩发射火球，蓄势待爆。", "normal");
    playSound("fire");
  }

  function createFireCrater(x, y, owner) {
    craters.push({
      x: clamp(x, BOUNDARY + 12, ARENA_SIZE - BOUNDARY - 12),
      y: clamp(y, BOUNDARY + 12, ARENA_SIZE - BOUNDARY - 12),
      size: CELL_SIZE * owner.template.fireCraterRadius * 2,
      life: 4,
      maxLife: 4,
      tickClock: 0.5,
      owner,
      phase: random(0, Math.PI * 2)
    });
  }

  function explodeFireball(projectile, directTarget) {
    const blastRadius = projectile.owner.template.fireballBlastRadius * CELL_SIZE;
    createFireCrater(projectile.x, projectile.y, projectile.owner);
    effects.push({
      type: "ankoFireExplosion",
      x: projectile.x,
      y: projectile.y,
      radius: blastRadius,
      life: 0.78,
      maxLife: 0.78,
      color: "#ff7540",
      phase: random(0, Math.PI * 2)
    });
    spawnBurst(projectile.x, projectile.y, "#ffad65", 16, 205);
    getDamageableUnits()
      .filter((target) => target.side !== projectile.owner.side && target.hp > 0)
      .forEach((target) => {
        const inBlast = Math.hypot(target.x - projectile.x, target.y - projectile.y) <= blastRadius + target.r * 0.2;
        if (target === directTarget || inBlast) {
          applySpecialDamage(target, 30, projectile.owner, "白咩火球", { color: "#ff9d5d" });
        }
      });
    addLog(`火球在半径 ${projectile.owner.template.fireballBlastRadius} 格范围内爆炸，并留下持续 4 秒的爆炎弹坑。`, "ability");
    screenShake = Math.max(screenShake, 5);
    playSound("fire");
  }

  function updateCraters(dt) {
    for (let i = craters.length - 1; i >= 0; i -= 1) {
      const crater = craters[i];
      crater.life -= dt;
      crater.tickClock -= dt;
      if (crater.tickClock <= 0 && state === "playing") {
        crater.tickClock += 0.5;
        const radius = crater.size / 2;
        getDamageableUnits()
          .filter((fighter) => fighter.side !== crater.owner.side && fighter.hp > 0)
          .forEach((target) => {
            if (Math.hypot(target.x - crater.x, target.y - crater.y) <= radius + target.r * 0.25) {
              applySpecialDamage(target, 10, crater.owner, "爆炎", {
                color: "#ff8d57",
                noEnergy: true,
                quiet: true
              });
            }
          });
      }
      if (crater.life <= 0) craters.splice(i, 1);
    }
  }

  function inMeleeRange(fighter, opponent) {
    const range = getAttackRangeCells(fighter) * CELL_SIZE;
    const centerDistance = Math.hypot(fighter.x - opponent.x, fighter.y - opponent.y);
    return fighter.inContact || centerDistance <= range + targetHitRadius(opponent, Math.min(fighter.r, opponent.r) * 0.2);
  }

  function getAttackRangeCells(fighter) {
    if (fighter.aemeath?.form === "mech") return fighter.template.aemeath.slashRange;
    if (fighter.conductive?.phase === "surge") return fighter.template.abyssScytheRange;
    if (fighter.template.id === "01") {
      return fighter.template.attackRange + fighter.wandererRangeBonus;
    }
    if (fighter.template.id === "07") {
      return fighter.jinhsiEmpowered ? fighter.template.jinhsiEmpoweredRange : fighter.template.attackRange;
    }
    if (fighter.template.id === "02" && fighter.abyssForm) {
      return fighter.template.abyssScytheRange;
    }
    if (fighter.template.transformThreshold && fighter.horned) {
      return fighter.template.hornedHitRange;
    }
    if (fighter.overclock > 0 && fighter.template.overclockRange) {
      return fighter.template.overclockRange;
    }
    return fighter.template.attackRange;
  }

  function tryBasicAttack(fighter, opponent) {
    if (fighter.freeze > 0 || fighter.stunned > 0 || fighter.vortexLockTimer > 0 || fighter.charge || fighter.knockback) return;
    if (fighter.aeroAirTimer > 0 || fighter.aeroUltimateTimer > 0) return;
    if (fighter.template.id === "07" && fighter.jinhsiUltimatePhase !== "idle") return;
    if (fighter.attackClock > 0 || fighter.template.attackType === "none") return;
    if (fighter.template.id === "sigrika" && !sigrikaUnlocked(fighter, 1)) return;
    if (fighter.aemeath) {
      beginAemeathAttack(fighter, opponent);
    } else if (fighter.conductive) {
      performConductiveAttack(fighter, opponent);
    } else if (fighter.template.id === "09") {
      launchHeartWheels(fighter, opponent);
      fighter.attackClock = fighter.template.attackCooldown;
    } else if (fighter.template.id === "02" && fighter.abyssForm) {
      if (inMeleeRange(fighter, opponent)) {
        performAbyssSweep(fighter, opponent);
        fighter.attackClock = fighter.template.abyssScytheCooldown;
      }
    } else if (fighter.template.id === "04") {
      const melee = distance(fighter, opponent) <= fighter.template.attackRange * CELL_SIZE + targetHitRadius(opponent);
      fighter.brantMeleeMode = melee;
      if (melee) {
        performBrantMelee(fighter, opponent);
        fighter.attackClock = fighter.template.meleeAttackCooldown;
      } else {
        fireBrantShot(fighter, opponent);
        fighter.attackClock = fighter.template.rangedAttackCooldown;
      }
    } else if (fighter.template.id === "05") {
      if (distance(fighter, opponent) <= fighter.template.attackRange * CELL_SIZE + targetHitRadius(opponent, opponent.r * 0.15)) {
        launchCantarellaUmbrella(fighter, opponent);
      }
    } else if (fighter.template.id === "08") {
      if (fighter.aeroWind < fighter.template.aeroWindMax && distance(fighter, opponent) <= fighter.template.attackRange * CELL_SIZE + targetHitRadius(opponent)) {
        performSweep(fighter, opponent, false);
        fighter.attackClock = fighter.template.attackCooldown;
      }
    } else if (fighter.template.id === "07") {
      const searchRange = getAttackRangeCells(fighter) * CELL_SIZE;
      if (distance(fighter, opponent) <= searchRange + targetHitRadius(opponent, opponent.r * 0.15)) {
        if (fighter.jinhsiEmpowered) {
          fighter.jinhsiAttackWindup = fighter.template.jinhsiEmpoweredWindup;
          fighter.jinhsiWindupTarget = opponent;
          fighter.jinhsiAttackAngle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x);
          fighter.attackClock = 1.45;
        } else {
          performJinhsiSlash(fighter, opponent);
          fighter.attackClock = fighter.template.attackCooldown;
        }
      }
    } else if (fighter.template.id === "sigrika") {
      if (distance(fighter, opponent) <= fighter.template.attackRange * CELL_SIZE + targetHitRadius(opponent, opponent.r * 0.15)) {
        performSigrikaPunch(fighter, opponent);
        fighter.attackClock = fighter.template.attackCooldown;
      }
    } else if (fighter.template.attackType === "thrust") {
      if (inMeleeRange(fighter, opponent)) {
        performThrust(fighter, opponent);
        fighter.attackClock = fighter.template.attackCooldown;
      }
    } else if (fighter.template.attackType === "ranged") {
      fireProjectile(fighter, opponent, false);
      fighter.attackClock = fighter.template.attackCooldown;
    } else if (fighter.template.transformThreshold) {
      tryStartBlackSheepSlam(fighter);
    } else if (inMeleeRange(fighter, opponent)) {
      performSweep(fighter, opponent, false);
      fighter.attackClock = fighter.template.attackCooldown;
    }
  }

  function performBrantMelee(fighter, opponent) {
    if (takeFearSelfHit(fighter, fighter.template.meleeAttackDamage)) return;
    playAttackVoice(fighter, "brantMelee");
    const angle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x);
    fighter.thrustAngle = angle;
    fighter.thrustTime = 0.28;
    effects.push({
      brFx: "thrust",
      type: "thrust",
      fighter,
      angle,
      range: fighter.template.attackRange * CELL_SIZE,
      life: 0.28,
      maxLife: 0.28,
      color: "#d26083"
    });
    getDamageableUnits()
      .filter((target) => (
        target !== fighter
        && target.side !== fighter.side
        && target.hp > 0
        && distance(fighter, target) <= fighter.template.attackRange * CELL_SIZE + targetHitRadius(target)
      ))
      .forEach((target) => {
        applyDamage(target, fighter.template.meleeAttackDamage, fighter, "船长剑刺", {
          color: "#d26083",
          melee: true,
          brantAttack: true
        });
        spawnBurst(target.x, target.y, "#d26083", 14, 190, "brSpark");
      });
    addLog(`${fighter.template.name} 挥剑前刺，造成 ${fighter.template.meleeAttackDamage} 点伤害。`, "ability");
    playSound("thrust");
  }

  function fireBrantShot(fighter, opponent) {
    if (takeFearSelfHit(fighter, fighter.template.rangedAttackDamage)) return;
    const speed = fighter.template.projectileSpeed * CELL_SIZE;
    const interceptTime = calculateInterceptTime(fighter, opponent, speed);
    const aimX = opponent.x + opponent.vx * interceptTime;
    const aimY = opponent.y + opponent.vy * interceptTime;
    const angle = Math.atan2(aimY - fighter.y, aimX - fighter.x);
    fighter.brantAimAngle = angle;
    projectiles.push({
      owner: fighter,
      target: opponent,
      kind: "brantShot",
      x: fighter.x + Math.cos(angle) * (fighter.r + 8),
      y: fighter.y + Math.sin(angle) * (fighter.r + 8),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 7,
      life: 10,
      homing: 0,
      damage: fighter.template.rangedAttackDamage,
      color: "#c46cff",
      brantAttack: true
    });
    effects.push({
      brFx: "muzzle", brAngle: angle, brOffset: fighter.r * 1.84,
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: 7,
      growth: 320,
      life: 0.28,
      maxLife: 0.28,
      color: "#c46cff",
      width: 5
    });
    addLog(`${fighter.template.name} 开枪射击，弹速 12 格/秒。`, "normal");
    playSound("shot");
  }

  function performThrust(fighter, opponent) {
    playAttackVoice(fighter);
    const angle = Math.atan2(opponent.y - fighter.y, opponent.x - fighter.x);
    const rangeCells = getAttackRangeCells(fighter);
    const damage = fighter.template.attackDamage
      + (fighter.template.id === "01" ? fighter.wandererDamageBonus : 0);
    if (takeFearSelfHit(fighter, damage)) return;
    fighter.thrustTime = 0.34;
    fighter.thrustAngle = angle;
    effects.push({
      type: "thrust",
      fighter,
      angle,
      range: rangeCells * CELL_SIZE,
      ...(fighter.template.id === "02" ? { havocFx: "thrust", originX: fighter.x, originY: fighter.y } : {}),
      ...(fighter.template.id === "01" ? {
        spectroFx: "thrust", originX: fighter.x, originY: fighter.y, charged: fighter.wandererRangeBonus > 0
      } : {}),
      life: 0.34,
      maxLife: 0.34,
      color: fighter.template.color
    });
    const dealt = applyDamage(opponent, damage, fighter, "前刺", {
      color: fighter.template.color
    }) || 0;
    if (dealt > 0) {
      restoreAbyssTrajectory(fighter);
      releaseVortexLock(opponent, true);
      if (fighter.template.id === "01" && state === "playing") gainWandererSpecialEnergy(fighter, opponent);
    }
    spawnBurst(
      fighter.x + Math.cos(angle) * fighter.r * 1.4,
      fighter.y + Math.sin(angle) * fighter.r * 1.4,
      fighter.template.id === "02" ? "#b56dff" : "#ffd76b",
      16,
      210,
      fighter.template.id === "01" ? "spectro" : fighter.template.id === "02" ? "havoc" : undefined
    );
    addLog(`${fighter.template.name} 使用武器前刺，造成 ${damage} 点伤害。`, "ability");
    playSound("thrust");
  }

  function startBlackSheepSlam(fighter, opponent) {
    if (takeFearSelfHit(fighter, fighter.template.hornedDamage)) return;
    playAttackVoice(fighter, "blackSheepAttack");
    blackSlams.push({
      attacker: fighter,
      target: opponent,
      timer: fighter.template.blackSlamWindup,
      maxTimer: fighter.template.blackSlamWindup,
      phase: random(0, Math.PI * 2)
    });
    announce(`${fighter.template.name} · 黑咩蓄势`, "#d8dee8", 0.6);
    addLog(`${fighter.template.name} 召唤黑咩，0.3 秒后砸向地面。`, "ability");
    playSound("windup");
  }

  function tryStartBlackSheepSlam(fighter) {
    if (
      !fighter
      || fighter.hp <= 0
      || !fighter.horned
      || state !== "playing"
      || fighter.voiceUltimatePending
      || fighter.blackSlamClock > 0
      || fighter.stunned > 0
      || fighter.freeze > 0
      || fighter.vortexLockTimer > 0
      || fighter.knockback
    ) return false;
    const target = nearestOpponent(fighter);
    if (
      !target
      || distance(fighter, target) > fighter.template.hornedSeekRange * CELL_SIZE + targetHitRadius(target, Math.min(fighter.r, target.r) * 0.2)
    ) return false;
    startBlackSheepSlam(fighter, target);
    fighter.blackSlamClock = fighter.template.hornedCooldown;
    fighter.attackClock = Math.max(fighter.attackClock, fighter.template.hornedCooldown);
    return true;
  }

  function updateBlackSlams(dt) {
    for (let i = blackSlams.length - 1; i >= 0; i -= 1) {
      const slam = blackSlams[i];
      slam.timer -= dt;
      if (slam.timer > 0) continue;
      const { attacker } = slam;
      const range = attacker.template.hornedHitRange * CELL_SIZE;
      effects.push({
        type: "blackFlameShockwave",
        x: attacker.x,
        y: attacker.y,
        radius: range,
        life: 0.62,
        maxLife: 0.62,
        phase: random(0, Math.PI * 2)
      });
      const targets = getDamageableUnits().filter((target) => (
        target.hp > 0
        && target.side !== attacker.side
        && distance(attacker, target) <= range + targetHitRadius(target, target.r * 0.15)
      ));
      spawnBurst(attacker.x, attacker.y, "#e55232", targets.length ? 24 : 16, targets.length ? 250 : 190);
      screenShake = Math.max(screenShake, targets.length ? 8 : 5);
      if (targets.length) {
        targets.forEach((target) => {
          applySpecialDamage(target, attacker.template.hornedDamage, attacker, "黑咩砸击", {
            color: "#ff7952"
          });
          spawnBurst(target.x, target.y, "#ff6b48", 24, 250);
        });
        announce(`${attacker.template.name} · 黑咩砸击`, "#ff8b62", 0.9);
        addLog(`${attacker.template.name} 的黑咩命中 ${targets.length} 个敌方单位，各造成 ${attacker.template.hornedDamage} 点范围伤害。`, "ability");
      } else {
        addLog("所有目标都在前摇结束前离开了黑咩预警范围。", "system");
        announce("黑咩落空", "#adb6c5", 0.8);
      }
      playSound("sword");
      blackSlams.splice(i, 1);
    }
  }

  function fireProjectile(fighter, opponent, empowered) {
    if (!empowered && takeFearSelfHit(fighter, fighter.template.attackDamage)) return;
    playAttackVoice(fighter);
    const speed = fighter.template.projectileSpeed * CELL_SIZE;
    const interceptTime = calculateInterceptTime(fighter, opponent, speed);
    const aimX = opponent.x + opponent.vx * interceptTime;
    const aimY = opponent.y + opponent.vy * interceptTime;
    const dx = aimX - fighter.x;
    const dy = aimY - fighter.y;
    const angle = Math.atan2(dy, dx);
    projectiles.push({
      owner: fighter,
      target: opponent,
      x: fighter.x + Math.cos(angle) * (fighter.r + 7),
      y: fighter.y + Math.sin(angle) * (fighter.r + 7),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: empowered ? 10 : 6,
      life: 12,
      homing: 0,
      damage: empowered ? 54 : fighter.template.attackDamage,
      color: fighter.template.color,
      empowered,
      category: empowered ? DAMAGE_CATEGORIES.SPECIAL : DAMAGE_CATEGORIES.NORMAL
    });
    effects.push({
      type: "ring",
      x: fighter.x,
      y: fighter.y,
      radius: 6,
      growth: empowered ? 430 : 240,
      life: 0.28,
      maxLife: 0.28,
      color: fighter.template.color,
      width: empowered ? 6 : 3
    });
    addLog(`${fighter.template.name} 发射${empowered ? "共鸣强化" : ""}弹丸，弹速 5 格/秒。`, "normal");
    playSound("shot");
  }

  function calculateInterceptTime(fighter, opponent, projectileSpeed) {
    const dx = opponent.x - fighter.x;
    const dy = opponent.y - fighter.y;
    const a = opponent.vx * opponent.vx + opponent.vy * opponent.vy - projectileSpeed * projectileSpeed;
    const b = 2 * (dx * opponent.vx + dy * opponent.vy);
    const c = dx * dx + dy * dy;
    if (Math.abs(a) < 0.001) {
      if (Math.abs(b) < 0.001) return 0;
      const linearTime = -c / b;
      return linearTime > 0 ? Math.min(12, linearTime) : 0;
    }
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return 0;
    const root = Math.sqrt(discriminant);
    const t1 = (-b - root) / (2 * a);
    const t2 = (-b + root) / (2 * a);
    const candidates = [t1, t2].filter((value) => value > 0.02);
    return candidates.length ? Math.min(12, Math.min(...candidates)) : 0;
  }

  function performSweep(fighter, opponent, empowered) {
    playAttackVoice(fighter);
    const overclocked = fighter.overclock > 0;
    const rangeCells = getAttackRangeCells(fighter);
    const range = rangeCells * CELL_SIZE;
    const damage = overclocked ? fighter.template.overclockDamage : empowered ? 80 : fighter.template.attackDamage;
    if (!empowered && takeFearSelfHit(fighter, damage)) return;
    const isAero = fighter.template.id === "08";
    const isKakarot = fighter.template.id === "kakarot-test";
    if (isKakarot || isAero) {
      fighter.weaponSwingMax = overclocked ? 0.46 : 0.42;
      fighter.weaponSwing = fighter.weaponSwingMax;
    }
    const duration = isKakarot ? fighter.weaponSwingMax : (empowered ? 0.62 : 0.42);
    const sweep = {
      ...(isAero ? { aeroFx: "sweep" } : {}),
      type: "sweep",
      fighter,
      range,
      life: duration,
      maxLife: duration,
      color: fighter.template.color,
      empowered: empowered || overclocked
    };
    if (isKakarot) {
      if (fighter.kakarotSweep) fighter.kakarotSweep.life = 0;
      fighter.kakarotSweep = sweep;
    }
    effects.push(sweep);
    const strikeDamage = overclocked || empowered ? applySpecialDamage : applyDamage;
    const targets = isAero
      ? getDamageableUnits().filter((target) => target.side !== fighter.side && target.hp > 0 && distance(fighter, target) <= range + targetHitRadius(target))
      : [opponent];
    let totalDamage = 0;
    for (const target of targets) {
      if (state !== "playing") break;
      totalDamage += strikeDamage(target, damage, fighter, overclocked ? `${fighter.template.ability}·横扫` : empowered ? "回旋斩" : "横扫", {
        color: fighter.template.color,
        melee: true
      }) || 0;
      spawnBurst(target.x, target.y, fighter.template.color, empowered ? 30 : 16, empowered ? 280 : 180, isAero ? "aero" : undefined);
    }
    if (isKakarot && totalDamage > 0 && state === "playing") {
      gainKakarotSpecialEnergy(fighter, opponent);
    }
    if (isAero && totalDamage > 0) addAeroWind(fighter, fighter.template.aeroWindOnHit);
    addLog(`${fighter.template.name} ${overclocked ? fighter.template.ability : empowered ? "强化" : ""}横扫半径 ${rangeCells} 格区域！`, "ability");
    playSound("sword");
  }

  function gainKakarotSpecialEnergy(fighter, opponent) {
    const gain = fighter.overclock > 0 ? 2 : 1;
    const previousEnergy = fighter.specialEnergy;
    fighter.specialEnergy = Math.min(3, fighter.specialEnergy + gain);
    if (previousEnergy < 3 && fighter.specialEnergy >= 3) {
      fighter.deathSentenceClock = fighter.template.deathSentenceDelay;
      announce("死告 · 2 秒后释放", "#d9fffb", 1);
      addLog(`${fighter.template.name} 的死告能量已满，将在 2 秒后释放。`, "ability");
    }
  }

  function triggerDeathSentence(fighter, opponent) {
    if (!opponent || opponent.hp <= 0 || state !== "playing") return;
    if (fighter.voiceDeathSentencePending) return;
    fighter.specialEnergy = 0;
    fighter.deathSentenceClock = 0;
    const voiceEntries = voiceEntriesFor([fighter], "deathSentence")
      .map((entry) => ({ ...entry, focus: false }));
    if (voiceEntries.length) {
      fighter.voiceDeathSentencePending = true;
      enqueueVoiceSequence(voiceEntries, {
        pauseGame: true,
        onComplete: () => {
          fighter.voiceDeathSentencePending = false;
          executeDeathSentence(fighter, opponent);
        }
      });
      return;
    }
    executeDeathSentence(fighter, opponent);
  }

  function executeDeathSentence(fighter, opponent) {
    if (!opponent || opponent.hp <= 0 || state !== "playing") return;
    const oldX = fighter.x;
    const oldY = fighter.y;
    let angle = Math.atan2(fighter.y - opponent.y, fighter.x - opponent.x);
    if (!Number.isFinite(angle)) angle = random(0, Math.PI * 2);
    const distanceToTarget = fighter.r + opponent.r + 14;
    fighter.x = clamp(opponent.x + Math.cos(angle) * distanceToTarget, BOUNDARY + fighter.r, ARENA_SIZE - BOUNDARY - fighter.r);
    fighter.y = clamp(opponent.y + Math.sin(angle) * distanceToTarget, BOUNDARY + fighter.r, ARENA_SIZE - BOUNDARY - fighter.r);
    effects.push({ type: "ring", x: oldX, y: oldY, radius: 8, growth: 420, life: 0.45, maxLife: 0.45, color: "#75f2ed", width: 6, kakarotFx: "depart", toX: fighter.x, toY: fighter.y });
    effects.push({ type: "ring", x: opponent.x, y: opponent.y, radius: 8, growth: 650, life: 0.56, maxLife: 0.56, color: "#c692ff", width: 9, kakarotFx: "impact" });
    const lightningPoints = [];
    const lightningStartX = opponent.x + random(-7, 7);
    const lightningStartY = BOUNDARY - 3;
    const lightningEnd = {
      x: opponent.x,
      y: opponent.y - opponent.r * 0.12
    };
    for (let index = 0; index <= 9; index += 1) {
      const t = index / 9;
      lightningPoints.push({
        x: lightningStartX + (lightningEnd.x - lightningStartX) * t + (index > 0 && index < 9 ? random(-11, 11) : 0),
        y: lightningStartY + (lightningEnd.y - lightningStartY) * t + (index > 0 && index < 9 ? random(-3, 3) : 0)
      });
    }
    const lightningBranches = [];
    [2, 4, 6, 8].forEach((originIndex) => {
      const origin = lightningPoints[originIndex];
      const branchPoints = [{ x: origin.x, y: origin.y }];
      let branchX = origin.x;
      let branchY = origin.y;
      for (let step = 0; step < 3; step += 1) {
        branchX += random(-18, 18);
        branchY += random(8, 19);
        branchPoints.push({ x: branchX, y: branchY });
      }
      lightningBranches.push(branchPoints);
    });
    effects.push({
      type: "deathSentenceLightning",
      x: opponent.x,
      y: opponent.y,
      points: lightningPoints,
      branches: lightningBranches,
      life: 0.42,
      maxLife: 0.42,
      color: "#b56cff"
    });
    spawnBurst(opponent.x, opponent.y, "#cda6ff", 38, 330);
    screenShake = Math.max(screenShake, 10);
    applySpecialDamage(opponent, fighter.template.deathSentenceDamage, fighter, "死告", {
      color: "#e2c8ff"
    });
    announce("死告 · 三格共鸣", "#dfc2ff", 1);
    addLog(`${fighter.template.name} 释放「死告」，瞬身重击造成 ${fighter.template.deathSentenceDamage} 点伤害。`, "ability");
    playSound("deathSentence");
  }

  function applyParalysis(target) {
    if (!target || target.hp <= 0 || state !== "playing") return;
    if (target.paralyzed <= 0) target.paralyzeTick = 3;
    target.paralyzed = Math.max(target.paralyzed, PARALYSIS_DURATION);
    spawnBurst(target.x, target.y, "#bda7ff", 16, 150);
    effects.push({ type: "paralysis", fighter: target, life: 0.5, maxLife: 0.5, color: "#bda7ff" });
  }

  function handleAbility(fighter, opponent, dt) {
    if (isCantarellaFeared(fighter)) return;
    if (fighter.trainingDummy) return;
    if (fighter.template.transformThreshold) return;
    if (fighter.template.ultimateType === "autoThreshold") return;
    if (fighter.stunned > 0 || fighter.freeze > 0 || fighter.vortexLockTimer > 0) return;
    const canAutocast = mode !== "play" || fighter.side !== 0;
    if (fighter.aemeath) {
      if (beginAemeathUltimate(fighter, fighter.aemeath.cast)) return;
      if (!showcaseTrainingActive) beginAemeathSkill(fighter);
      return;
    }
    if (fighter.template.ultimateType === "abyssBurst") {
      tryAbyssUltimate(fighter);
      return;
    }
    if (fighter.conductive) {
      if (canAutocast && canConductiveUseUltimate(fighter)) useAbility(fighter, opponent);
      return;
    }
    if (fighter.template.ultimateType === "aeroUnbound") {
      if (canAutocast && canAeroUseUltimate(fighter)) useAbility(fighter, opponent);
      return;
    }
    if (fighter.template.ultimateType === "jinhsiDragon") {
      if (
        fighter.jinhsiUltimateUnlocked
        && fighter.jinhsiUltimatePhase === "idle"
        && (mode !== "play" || fighter.side !== 0)
      ) {
        useAbility(fighter, opponent);
      }
      return;
    }
    if (fighter.template.ultimateType === "verinaBloom") {
      if (
        canAutocast
        && hasVerinaVine(fighter)
        && fighter.hp >= 160
        && fighter.abilityCooldown <= 0
        && !fighter.voiceUltimatePending
      ) {
        useAbility(fighter, opponent);
      }
      return;
    }
    if (fighter.energy >= 100) {
      fighter.fullEnergyTime += dt;
    } else {
      fighter.fullEnergyTime = 0;
    }
    if (canAutocast && fighter.energy >= 100 && fighter.fullEnergyTime >= 1.1 && fighter.abilityCooldown <= 0) {
      useAbility(fighter, opponent);
    }
  }

  function canAbyssUseUltimate(fighter) {
    return fighter.abyssForm && fighter.abyssHitsTaken >= fighter.template.ultimateHitsTaken
      && fighter.energy >= 100 && fighter.abilityCooldown <= 0 && fighter.hp > 0
      && fighter.stunned <= 0 && fighter.freeze <= 0 && fighter.vortexLockTimer <= 0;
  }

  function tryAbyssUltimate(fighter) {
    if (canAbyssUseUltimate(fighter) && !fighter.voiceUltimatePending) useAbility(fighter, nearestOpponent(fighter));
  }

  function canAeroUseUltimate(fighter) {
    return fighter.hp > 0
      && fighter.energy >= 100
      && fighter.abilityCooldown <= 0
      && fighter.aeroUltimateTimer <= 0
      && fighter.aeroAirTimer <= 0
      && fighter.stunned <= 0
      && fighter.freeze <= 0
      && fighter.vortexLockTimer <= 0
      && !fighter.knockback;
  }

  function useAbility(fighter = player, opponent = enemy, options = {}) {
    if (fighter?.hp <= 0) return;
    if (opponent?.aemeath?.form === "down" && fighter) opponent = nearestOpponent(fighter);
    if (!fighter || !opponent || state !== "playing" || isCantarellaFeared(fighter)) return;
    if (fighter.aemeath) return beginAemeathUltimate(fighter);
    if (fighter.conductive) {
      if (!canConductiveUseUltimate(fighter)) return;
      fighter.abilityCooldown = fighter.template.ultimateCooldown;
      beginConductiveUltimate(fighter);
      return;
    }
    if (fighter.voiceUltimatePending) return;
    if (fighter.charge || fighter.knockback) return;
    if (fighter.template.transformThreshold) return;
    if (fighter.template.ultimateType === "autoThreshold") return;
    const isJinhsiUltimate = fighter.template.ultimateType === "jinhsiDragon";
    const isVerinaUltimate = fighter.template.ultimateType === "verinaBloom";
    const isAeroUltimate = fighter.template.ultimateType === "aeroUnbound";
    if (isVerinaUltimate && fighter.hp < 160) return;
    if (isJinhsiUltimate) {
      if (!fighter.jinhsiUltimateUnlocked || fighter.jinhsiUltimatePhase !== "idle") return;
    } else if (!isVerinaUltimate && fighter.energy < 100) {
      return;
    }
    if (fighter.abilityCooldown > 0 || (isAeroUltimate && !canAeroUseUltimate(fighter))) return;
    if (fighter.template.ultimateType === "abyssBurst" && !canAbyssUseUltimate(fighter)) return;
    if (fighter.template.ultimateType === "sigrikaSun" && !sigrikaUnlocked(fighter, 4)) return;
    if (fighter.template.ultimateType === "verinaBloom" && !hasVerinaVine(fighter)) return;
    if (
      fighter.template.ultimateType === "cantarellaMirage"
      && fighter.cantarellaJellyDeaths < fighter.template.jellyDeathsToUnlock
    ) return;
    if (fighter.template.ultimateType === "overclock" && fighter.overclock > 0) return;
    if (fighter.template.attackType === "melee" && fighter.template.ultimateType !== "overclock" && !inMeleeRange(fighter, opponent)) return;
    if (!options.voicePlayed) {
      const voiceEntries = voiceEntriesFor([fighter], "ultimate")
        .map((entry) => ({ ...entry, focus: false }));
      if (voiceEntries.length) {
        fighter.voiceUltimatePending = true;
        enqueueVoiceSequence(voiceEntries, {
          pauseGame: true,
          onComplete: () => {
            fighter.voiceUltimatePending = false;
            useAbility(fighter, opponent, { voicePlayed: true });
          }
        });
        return;
      }
    }
    fighter.energy = 0;
    fighter.fullEnergyTime = 0;
    fighter.abilityCooldown = fighter.template.ultimateCooldown ?? fighter.template.cooldown;
    fighter.flash = 1;
    screenShake = 9;
    announce(`${fighter.template.name} · ${fighter.template.ability}`, fighter.template.color, 1.25);
    addLog(
      isJinhsiUltimate
        ? `${fighter.template.name} 释放已解锁的「${fighter.template.ability}」！`
        : isVerinaUltimate
          ? `${fighter.template.name} 场上有藤，触发「${fighter.template.ability}」！`
        : `${fighter.template.name} 共鸣能量已满，触发「${fighter.template.ability}」！`,
      "ability"
    );
    dom.screenReaderStatus.textContent = isJinhsiUltimate
      ? `${fighter.template.name}释放${fighter.template.ability}`
      : isVerinaUltimate
        ? `${fighter.template.name}场上有藤，触发${fighter.template.ability}`
      : `${fighter.template.name}共鸣能量已满，触发${fighter.template.ability}`;

    if (fighter.template.ultimateType === "windCharge") {
      startJianxinCharge(fighter);
    } else if (fighter.template.ultimateType === "abyssBurst") {
      const blastX = opponent.x;
      const blastY = opponent.y;
      const blastRadius = fighter.template.ultimateBlastRadius * CELL_SIZE;
      getDamageableUnits()
        .filter((target) => target.side !== fighter.side && target.hp > 0 && Math.hypot(target.x - blastX, target.y - blastY) <= blastRadius + targetHitRadius(target))
        .forEach((target) => {
          const dealt = applySpecialDamage(target, fighter.template.ultimateDamage, fighter, "湮灭万律", {
            color: "#c878ff", ignoreVulnerability: true
          });
          if (dealt > 0) restoreAbyssTrajectory(fighter);
        });
      effects.push({ type: "abyssBurst", x: blastX, y: blastY, radius: blastRadius, life: 0.8, maxLife: 0.8, color: "#b65dff" });
      spawnBurst(blastX, blastY, "#c97aff", 60, 420, "havoc");
      screenShake = 13;
      playSound("abyss");
    } else if (fighter.template.ultimateType === "verinaBloom") {
      executeVerinaBloom(fighter);
    } else if (fighter.template.ultimateType === "brantOverdrive") {
      fighter.brantUltimateTimer = fighter.template.ultimateDuration;
      fighter.brantChestClock = Math.min(fighter.brantChestClock, getBrantChestInterval(fighter));
      effects.push({ brFx: "curtain", type: "ring", x: fighter.x, y: fighter.y, radius: 14, growth: 780, life: 0.7, maxLife: 0.7, color: "#d7749b", width: 9 });
      spawnBurst(fighter.x, fighter.y, "#e58ab0", 42, 320, "brSpark");
      addLog(`${fighter.template.name} 开启船长狂想：移速翻倍，宝箱生成速度提升至 400%。`, "ability");
      playSound("timeStop");
    } else if (fighter.template.ultimateType === "cantarellaMirage") {
      startCantarellaMirage(fighter);
    } else if (fighter.template.ultimateType === "sigrikaSun") {
      startSigrikaSunAssist(fighter);
    } else if (isAeroUltimate) {
      fighter.aeroUltimateTimer = fighter.template.ultimateDuration;
      fighter.aeroStrikeClock = fighter.template.aeroStrikeInterval;
      fighter.aeroOrbitDirection = Math.random() < 0.5 ? -1 : 1;
      fighter.aeroOrbitWallContact = false;
      fighter.aeroDashTimer = 0;
      endAeroStrike(fighter);
      effects.push({
        type: "aeroUltimateBurst", aeroFx: "release",
        fighter,
        life: 0.85,
        maxLife: 0.85,
        color: "#72efb5"
      });
      effects.push({
        aeroFx: "wave",
        type: "ring",
        x: fighter.x,
        y: fighter.y,
        radius: fighter.r + 8,
        growth: 760,
        life: 0.72,
        maxLife: 0.72,
        color: "#a8ffdc",
        width: 9
      });
      spawnBurst(fighter.x, fighter.y, "#72efb5", 54, 360, "aero");
      screenShake = 12;
      playSound("windup");
    } else if (isJinhsiUltimate) {
      beginJinhsiUltimate(fighter, opponent);
    } else if (fighter.template.ultimateType === "timeStop") {
      const absorbedVortices = timeVortices.length;
      const vortexTargets = getTimeVortexTargets();
      timeVortices.forEach((vortex) => {
        effects.push({
          type: "ring",
          x: vortex.x,
          y: vortex.y,
          spectroFx: "absorb", fieldRadius: vortex.radius, toX: fighter.x, toY: fighter.y,
          radius: 12,
          growth: 520,
          life: 0.55,
          maxLife: 0.55,
          color: "#ffe48d",
          width: 7
        });
        spawnBurst(vortex.x, vortex.y, "#ffe9a0", 22, 230, "spectro");
      });
      vortexTargets.forEach((target) => {
        if (target.vortexLockId) {
          target.vortexLockId = null;
          target.vortexLockTimer = 0;
          target.vortexImmunityTimer = VORTEX_IMMUNITY_SECONDS;
        }
      });
      timeVortices = [];
      timeStopOwner = fighter;
      timeStopTimer = fighter.template.ultimateDuration + absorbedVortices * 3;
      fighter.timeStopTeleportClock = 1;
      effects.push({ type: "timeFlash", spectroFx: "flash", x: fighter.x, y: fighter.y, life: 0.8, maxLife: 0.8, color: "#ffd76b" });
      spawnBurst(fighter.x, fighter.y, "#ffe89c", 32, 300, "spectro");
      addLog(
        absorbedVortices > 0
          ? `${fighter.template.name} 吸收 ${absorbedVortices} 个时间乱流，时序停界延长至 ${timeStopTimer} 秒。`
          : `${fighter.template.name} 开启时序停界，持续 ${timeStopTimer} 秒。`,
        "ability"
      );
      playSound("timeStop");
    } else if (fighter.template.ultimateType === "heartBarrier") {
      beginHeartBarrier(fighter);
    } else if (fighter.template.ultimateType === "overclock") {
      fighter.overclock = fighter.template.overclockDuration;
      fighter.attackClock = Math.min(fighter.attackClock, 0.35);
      effects.push({ type: "ring", x: fighter.x, y: fighter.y, radius: 15, growth: 760, life: 0.72, maxLife: 0.72, color: fighter.template.color, width: 9 });
      spawnBurst(fighter.x, fighter.y, "#d1c2ff", 42, 320);
      playSound("lightning");
    } else if (fighter.template.attackType === "ranged") {
      fireProjectile(fighter, opponent, true);
      effects.push({ type: "ring", x: fighter.x, y: fighter.y, radius: 20, growth: 520, life: 0.56, maxLife: 0.56, color: fighter.template.color, width: 6 });
    } else {
      performSweep(fighter, opponent, true);
    }
  }

  function applyDamage(target, amount, source, label, options = {}) {
    if (!target || target.hp <= 0 || state !== "playing") return;
    if (target.sealed) return 0;
    if (target.jinhsiAirborne || target.sigrikaAirborne || target.aeroAirTimer > 0) return 0;
    let finalAmount = Math.max(1, amount);
    const specialDamage = options.category === DAMAGE_CATEGORIES.SPECIAL;
    const meleeDamage = !specialDamage && (options.melee === true
      || source?.template.attackType === "melee"
      || source?.template.attackType === "thrust"
      || Boolean(source?.horned || source?.abyssForm));
    if (
      target.template.id === "04"
      && target.brantAirborneTimer > 0
      && random(0, 1) < target.template.brantAirborneDodgeChance
    ) {
      spawnDamageText(target.x, target.y - target.r, "闪避", "#f2bad2", true, false, true);
      effects.push({
        brFx: "evade",
        type: "ring",
        x: target.x,
        y: target.y,
        radius: target.r + 8,
        growth: 150,
        life: 0.32,
        maxLife: 0.32,
        color: "#ef9bb9",
        width: 4
      });
      target.flash = Math.max(target.flash, 0.42);
      return 0;
    }
    const conductiveBonus = options.conductiveStrike && source?.conductive?.phase === "surge";
    if (conductiveBonus) finalAmount += source.template.conductive.surgeDamage;
    if (target.cantarellaDreamed && !options.ignoreDream) {
      const dreamBonus = source?.template.mirageBonusDamage || 170;
      finalAmount += dreamBonus;
      target.cantarellaDreamed = false;
      target.cantarellaSlowTimer = 0;
      spawnDamageText(target.x, target.y - target.r - 16, `+${dreamBonus} 迷梦`, "#e0b9ff", true);
      effects.push({
        type: "dreamBreak",
        x: target.x,
        y: target.y,
        radius: target.r + 12,
        life: 0.5,
        maxLife: 0.5,
        color: "#d8a8ff"
      });
    }
    if (target.paralyzed > 0 && !options.ignoreVulnerability) finalAmount *= 1.1;
    let absorbed = 0;

    if (target.shield > 0 && !options.ignoreShield) {
      absorbed = Math.min(target.shield, finalAmount);
      target.shield = Math.max(0, target.shield - absorbed);
      finalAmount -= absorbed;
      if (!options.noText) {
        spawnBurst(
          target.x,
          target.y,
          target.template.id === "04" ? "#9f508d" : "#b9f3a4",
          target.shield === 0 ? 22 : 9,
          target.shield === 0 ? 230 : 130,
          target.template.id === "03" ? "jxPearl" : target.template.id === "04" ? "brSpark" : undefined
        );
        if (target.template.id === "04") {
          spawnBurst(target.x, target.y, "#e58d9d", target.shield === 0 ? 14 : 6, 115, "brSpark");
        }
      }
      if (target.shield === 0) {
        effects.push({
          type: "shieldBreak",
          x: target.x,
          ...(target.template.id === "03" ? { jxFx: "shatter" } : {}),
          ...(target.template.id === "04" ? { brFx: "break" } : {}),
          y: target.y,
          radius: target.r + 12,
          life: 0.55,
          maxLife: 0.55,
          color: target.template.id === "04" ? "#d77b96" : "#b9f3a4"
        });
        announce(target.template.id === "04" ? "船长护盾破碎" : "风障破碎", target.template.id === "04" ? "#e7a4b4" : "#d8ffca", 0.75);
      }
    }

    if (target.trainingDummy) showcaseTrainingDamage += finalAmount;
    target.hp = target.trainingInvulnerable
      ? Math.max(1, target.hp)
      : Math.max(0, target.hp - finalAmount);
    // Shield absorption still counts as a landed hit for energy and on-hit effects.
    const totalEffectiveDamage = absorbed + finalAmount;
    if (conductiveBonus && totalEffectiveDamage > 0) {
      spawnConductiveLightning(target);
      restoreConductiveHeading(source);
    }
    if (totalEffectiveDamage > 0) rewindConductiveHit(target, source);
    target.flash = options.noText ? Math.max(target.flash, 0.16) : (finalAmount > 0 ? 1 : 0.45);
    if (source?.template.id === "04" && options.brantAttack) {
      gainBrantSpecialEnergy(source, source.template.brantHitEnergy);
    }
    if (source && !options.noEnergy) {
      const recovery = meleeDamage ? 20 : 5;
      addResonanceEnergy(source, recovery);
      spawnEnergyGain(source, recovery);
    }
    // A conductive rewind can move the target before hit feedback is emitted.
    const contact = options.hitContact || target;
    if (finalAmount > 0 && !options.noText) {
      spawnDamageText(contact.x, contact.y - target.r, Math.round(finalAmount), options.color || source?.template.color || "#ffffff", false, source?.template.id === "03", source?.template.id === "04");
    }
    if (absorbed > 0 && !options.noText) {
      floatingTexts.push({
        x: contact.x,
        y: contact.y - target.r - (finalAmount > 0 ? 15 : 0),
        text: `护盾 −${Math.round(absorbed)}`,
        color: target.template.id === "04" ? "#e9a1b2" : "#d8ffca",
        ...(target.template.id === "04" ? { brLabel: true } : {}),
        life: 0.82,
        maxLife: 0.82,
        drift: random(-8, 8)
      });
    }
    if (!options.noText) {
      particles.push({
        x: contact.x,
        y: contact.y,
        vx: random(-30, 30),
        vy: random(-30, 30),
        life: 0.3,
        maxLife: 0.3,
        size: 15,
        color: "#ffffff",
        type: "flash",
        ...(options.hitContact?.parasolAngle != null ? {
          parasolImpact: {
            x: contact.x - target.r * Math.cos(contact.parasolAngle),
            y: contact.y - target.r * Math.sin(contact.parasolAngle),
            angle: contact.parasolAngle
          }
        } : {})
      });
    }

    if (!options.quiet) {
      updateCombo(source ? source.side : -1);
      screenShake = Math.max(screenShake, 3.2);
    }
    if (target.hp <= 0 && state === "playing") {
      if (beginAemeathRebirth(target)) return totalEffectiveDamage;
      if (target.isCauldron) return totalEffectiveDamage;
      if (target.isJellyfish) {
        defeatCantarellaJelly(target);
        return totalEffectiveDamage;
      }
      if (mode === "multi") {
        target.vx = 0;
        target.vy = 0;
        if (!target.deathVoicePlayed) {
          target.deathVoicePlayed = true;
          animateDefeat(target);
          enqueueVoiceSequence([{ fighter: target, type: "death", focus: false }], { pauseGame: true });
        }
      } else {
        finishRound(target.side === 0 ? 1 : 0, "KO");
      }
    }
    if (target.template.id === "02" && target.hp > 0 && totalEffectiveDamage > 0) {
      if (target.abyssForm) {
        target.abyssHitsTaken = Math.min(target.template.ultimateHitsTaken, target.abyssHitsTaken + 1);
        tryAbyssUltimate(target);
      } else {
        gainAbyssEnergy(target, target.template.abyssHitEnergyGain);
      }
    }
    return totalEffectiveDamage;
  }

  function applySpecialDamage(target, amount, source, label, options = {}) {
    return applyDamage(target, amount, source, label, {
      ...options,
      category: DAMAGE_CATEGORIES.SPECIAL
    });
  }

  function dealRawDamage(target, amount, source, label, color) {
    if (!target || target.hp <= 0 || state !== "playing") return;
    if (target.sealed) return 0;
    if (target.jinhsiAirborne || target.sigrikaAirborne || target.aeroAirTimer > 0) return 0;
    if (target.trainingDummy) showcaseTrainingDamage += Math.max(1, amount);
    target.hp = target.trainingInvulnerable
      ? Math.max(1, target.hp)
      : Math.max(0, target.hp - Math.max(1, amount));
    spawnDamageText(target.x, target.y - target.r, Math.round(amount), color);
    if (target.hp <= 0 && state === "playing") {
      if (beginAemeathRebirth(target)) return amount;
      if (target.isCauldron) return amount;
      if (target.isJellyfish) {
        defeatCantarellaJelly(target);
        return amount;
      }
      if (mode === "multi") {
        target.vx = 0;
        target.vy = 0;
      } else {
        finishRound(target.side === 0 ? 1 : 0, "KO");
      }
    }
    return amount;
  }

  function updateCombo(side) {
    if (side < 0) return;
    if (combo.side === side && combo.timer > 0) {
      combo.count += 1;
    } else {
      combo = { side, count: 1, timer: 2.4 };
    }
    combo.timer = 2.4;
    if (combo.count >= 2) {
      dom.comboValue.textContent = combo.count;
      dom.comboBadge.classList.add("show");
    }
  }

  function animateDefeat(loser, winner = null) {
    if (!loser) return;
    const accent = winner?.template.color || loser.template.color;
    spawnBurst(loser.x, loser.y, accent, 55, 430);
    effects.push({
      type: "ring",
      x: loser.x,
      y: loser.y,
      radius: 15,
      growth: 900,
      life: 0.8,
      maxLife: 0.8,
      color: accent,
      width: 10
    });
    screenShake = Math.max(screenShake, 12);
    playSound("hit");
  }

  function markFighterDefeated(fighter) {
    if (!fighter) return;
    fighter.hp = 0;
    fighter.shield = 0;
    fighter.vx = 0;
    fighter.vy = 0;
    fighter.knockback = null;
  }

  function beginAemeathRebirth(fighter) {
    const mech = fighter.aemeath;
    if (mech?.form === "mech" && fighter.hp <= 0) {
      if (mech.wingVolley) mech.wingVolley.cancelled = true;
      if (mech.cast) mech.cast.cancelled = true;
      mech.wingVolley = null;
      mech.cast = null;
    }
    if (mech?.form !== "human" || isCantarellaFeared(fighter)) return false;
    mech.form = "down";
    mech.reviveRemaining = fighter.template.aemeath.reviveDelay;
    mech.restX = fighter.x;
    mech.restY = fighter.y;
    mech.resumeAngle = Math.hypot(fighter.vx, fighter.vy) > 0
      ? Math.atan2(fighter.vy, fighter.vx) : (fighter.side === 0 ? 0 : Math.PI);
    if (mech.cast) mech.cast.cancelled = true;
    if (mech.weaponFx?.cast) mech.weaponFx.cast.cancelled = true;
    mech.weaponFx = null;
    mech.cast = null;
    mech.brake = 0;
    markFighterDefeated(fighter);
    fighter.inContact = false;
    fighter.flash = 0;
    fighter.trail.length = 0;
    addAemeathFx(fighter, "rebirth");
    addLog("爱弥斯阵亡，5 秒后将在原地以机兵形态复活。", "ability");
    return true;
  }

  function updateAemeathRebirth(fighter, dt) {
    const mech = fighter.aemeath;
    mech.reviveRemaining = Math.max(0, mech.reviveRemaining - dt);
    if (mech.reviveRemaining > 1e-8) return;
    mech.reviveRemaining = 0;
    fighter.x = mech.restX;
    fighter.y = mech.restY;
    Object.assign(fighter, {
      knockback: null, charge: null, vortexLockId: null, vortexLockTimer: 0,
      freeze: 0, stunned: 0, paralyzed: 0, burn: 0, frenzy: 0, flash: 0,
      cantarellaFear: null, cantarellaPoisonStacks: 0, cantarellaPoisonDecayIn: 0,
      cantarellaDreamed: false, cantarellaMirageOwner: null, cantarellaSlowTimer: 0, verinaSlowTimer: 0,
      heartLanternSlowTimer: 0, timeForceTimer: 0, timeSlowTimer: 0
    });
    fighter.vx = Math.cos(mech.resumeAngle);
    fighter.vy = Math.sin(mech.resumeAngle);
    enterAemeathMech(fighter);
    addLog(`爱弥斯以机兵形态复活，保留 ${mech.tier} 格过载。`, "ability");
    announce("爱弥斯 · 机兵启动", fighter.template.color, 1.2);
  }

  function finishRound(winnerSide, reason) {
    if (showcaseTrainingActive) return;
    if (state !== "playing") return;
    if (player.aemeath?.form === "down" || enemy.aemeath?.form === "down") return;
    if (roundResultVoicePending) return;
    roundResultVoicePending = true;
    const winner = winnerSide === 0 ? player : enemy;
    const loser = winnerSide === 0 ? enemy : player;
    if (reason === "KO") markFighterDefeated(loser);
    if (loser.hp <= 0) animateDefeat(loser, winner);
    const voiceEntries = loser.hp <= 0
      ? [
        { fighter: loser, type: "death", focus: false },
        { fighter: winner, type: "victory", focus: false }
      ]
      : [];
    enqueueVoiceSequence(voiceEntries, {
      pauseGame: true,
      onComplete: () => {
        roundResultVoicePending = false;
        commitRoundFinish(winnerSide, reason);
      }
    });
  }

  function commitRoundFinish(winnerSide, reason) {
    if (state !== "playing") return;
    state = "roundEnd";
    lastRoundFinishReason = reason;
    syncPauseControl();
    roundEndTimer = 2.6;
    score[winnerSide] += 1;
    const winner = winnerSide === 0 ? player : enemy;
    const loser = winnerSide === 0 ? enemy : player;
    dom.playerScore.textContent = String(score[0]);
    dom.enemyScore.textContent = String(score[1]);
    dom.battleStatus.textContent = "本局结束";
    dom.statusDot.classList.remove("live");
    dom.liveBadge.classList.remove("is-live");
    dom.abilityButton.disabled = true;
    dom.abilityButton.classList.remove("is-ready");
    dom.matchState.textContent = score[0] === WINNING_SCORE || score[1] === WINNING_SCORE ? "胜负已定" : "继续战斗";
    announce(`${reason} · ${winner.template.name} 拿下本局`, winner.template.color, 2.2);
    addLog(`${reason}！${winner.template.name} 赢下第 ${round} 局。`, "round");
    playSound("roundWin");
    dom.screenReaderStatus.textContent = `${winner.template.name}赢下本局，比分${score[0]}比${score[1]}`;
    finishReplayRecording({
      winner: winner.template.name,
      loser: loser.template.name,
      reason,
      score: [...score]
    });
  }

  function updateRoundEnd(dt) {
    roundEndTimer -= dt;
    updateTrails(dt);
    if (roundEndTimer > 0) return;
    if (score[0] >= WINNING_SCORE || score[1] >= WINNING_SCORE) {
      finishMatch(score[0] > score[1] ? 0 : 1, lastRoundFinishReason);
    } else {
      round += 1;
      startRound();
    }
  }

  function finishMatch(winnerSide, reason = lastRoundFinishReason) {
    state = "matchEnd";
    manualPaused = false;
    syncPauseControl();
    syncWandererFormState();
    const loser = winnerSide === 0 ? enemy : player;
    if (reason === "KO") markFighterDefeated(loser);
    const timeUp = reason === "时间到";
    dom.battleStatus.textContent = timeUp ? "时间到 · 比赛结束" : "比赛结束";
    dom.liveBadge.classList.remove("is-live");
    if (mode === "video") {
      videoExportArmed = false;
      dom.videoExportActions.hidden = false;
      dom.videoExportStatus.textContent = "选择 60 或 120 帧可开始新的 1080P 导出";
    }
    const playerWon = winnerSide === 0;
    const champion = playerWon ? player.template : enemy.template;
    renderPosterLineup([champion], "winner");
    dom.overlayEyebrow.textContent = timeUp
      ? "TIME UP · WINNER"
      : playerWon ? "MATCH COMPLETE · WINNER" : "MATCH COMPLETE";
    dom.overlayTitle.textContent = `${champion.name}夺冠`;
    const reasonCopy = timeUp ? "时间到，按双方剩余生命判定胜负。" : "";
    dom.overlayCopy.textContent = `${reasonCopy}最终比分 ${score[0]} : ${score[1]}，${playerWon ? "左" : "右"}侧团子胜出。`;
    dom.overlayButton.querySelector("span").textContent = "再来一局";
    dom.overlayHint.textContent = "比赛结束";
    dom.gameOverlay.classList.remove("is-hidden");
    dom.matchState.textContent = timeUp ? "时间到" : "比赛结束";
    playSound(playerWon ? "win" : "lose");
    addLog(playerWon ? "整场比赛拿下，冠军诞生！" : "对手拿下整场比赛，等待下一次挑战。", "round");
    dom.screenReaderStatus.textContent = playerWon ? "你赢下了比赛" : "你输掉了比赛";
    updateHud();
  }

  function finishMultiMatch(winner, reason = "KO") {
    if (state !== "playing") return;
    if (multiResultVoicePending) return;
    multiResultVoicePending = true;
    const voiceEntries = winner && reason === "KO"
      ? [{ fighter: winner, type: "victory", focus: false }]
      : [];
    enqueueVoiceSequence(voiceEntries, {
      pauseGame: true,
      onComplete: () => {
        multiResultVoicePending = false;
        commitMultiMatch(winner, reason);
      }
    });
  }

  function commitMultiMatch(winner, reason = "KO") {
    if (state !== "playing") return;
    state = "matchEnd";
    manualPaused = false;
    syncPauseControl();
    syncWandererFormState();
    dom.battleStatus.textContent = "混战结束";
    dom.liveBadge.classList.remove("is-live");
    dom.overlayEyebrow.textContent = "FREE-FOR-ALL COMPLETE";
    renderPosterLineup(winner ? [winner.template] : [], "winner");
    dom.overlayTitle.textContent = winner ? `${winner.template.name} 赢得混战` : "全员出局";
    dom.overlayCopy.textContent = winner
      ? `${multiFighters.length} 只团子同场竞技，最终由 ${winner.template.name} 站到最后。`
      : "本次混战没有幸存者，再开一场试试。";
    dom.overlayButton.querySelector("span").textContent = "再来一场";
    dom.overlayHint.textContent = "混战结束";
    dom.gameOverlay.classList.remove("is-hidden");
    playSound(winner === player ? "win" : "lose");
    addLog(winner ? `${winner.template.name} 赢下多团混战。` : "全员出局，混战结束。", "round");
    dom.screenReaderStatus.textContent = winner ? `${winner.template.name}赢下混战` : "混战全员出局";
    updateHud();
    finishReplayRecording({
      winner: winner?.template.name || null,
      reason,
      fighterCount: multiFighters.length
    });
  }

  function showSelectOverlay() {
    syncArenaPoster();
    const region = regionArenas.get(ARENA_THEME);
    const gridHint = `${MAP_SIZE} × ${MAP_SIZE} 格`;
    const mapHint = region && (mode === "multi" || mode === "video") ? `${region.title} · ${gridHint}` : gridHint;
    if (state !== "idle") renderReadyLineup();
    state = "idle";
    manualPaused = false;
    syncPauseControl();
    syncWandererFormState();
    dom.videoExportActions.hidden = mode !== "video";
    if (mode === "video" && videoExportArmed) {
      dom.videoExportStatus.textContent = `上一局已结束；可继续选择 1080P · ${videoExportFps}帧导出`;
    }
    if (mode === "multi") {
      dom.overlayEyebrow.textContent = "FREE-FOR-ALL";
      dom.overlayTitle.textContent = "多团混战";
      dom.overlayCopy.textContent = `${multiIds.length} 只团子同时出战，最后留在场上的团子获胜。`;
      dom.overlayButton.querySelector("span").textContent = "开始混战";
      dom.overlayHint.textContent = mapHint;
      dom.gameOverlay.classList.remove("is-hidden");
      dom.battleStatus.textContent = "等待混战";
      dom.statusDot.classList.remove("live");
      dom.liveBadge.classList.remove("is-live");
      dom.abilityButton.disabled = true;
      renderMultiSetupBoard();
      return;
    }
    const solarisTheme = ARENA_THEME === "solaris";
    const videoMode = mode === "video";
    dom.overlayEyebrow.textContent = videoMode ? "CINEMATIC ARENA" : region ? region.en : solarisTheme ? "SOLARIS ARENA" : "GRID ARENA";
    dom.overlayTitle.textContent = videoMode ? "录制对战" : region ? region.title : solarisTheme ? "星穹竞技场" : MAP_SIZE === 30 ? "标准网格" : "星环网格";
    if (videoMode) {
      dom.overlayCopy.textContent = "使用跟随镜头观战，或选择帧率导出本场对决。";
    } else if (mode === "play") {
      dom.overlayCopy.textContent = dom.touchPad.hidden
        ? "用 WASD 或方向键移动左侧团子，按 E 释放共鸣解放。"
        : "通过方向键移动左侧团子，点击共鸣解放释放大招。";
    } else {
      dom.overlayCopy.textContent = "双方团子自动出战，率先赢下两局的一方获胜。";
    }
    dom.overlayButton.querySelector("span").textContent = videoMode ? "开始录制视角" : "开始对战";
    dom.overlayHint.textContent = mapHint;
    dom.gameOverlay.classList.remove("is-hidden");
    dom.battleStatus.textContent = "等待开局";
    dom.statusDot.classList.remove("live");
    dom.liveBadge.classList.remove("is-live");
    dom.matchState.textContent = "三局两胜";
    dom.abilityButton.disabled = true;
  }

  function spawnPickup() {
    if (!arenaItemsEnabled) return;
    if (pickups.length >= 2) return;
    const types = [
      { type: "heal", color: "#8ce985", glyph: "+" },
      { type: "rage", color: "#ffd84d", glyph: "ϟ" },
      { type: "speed", color: "#5ce8e5", glyph: "»" }
    ];
    const chosen = types[Math.floor(Math.random() * types.length)];
    let x = random(BOUNDARY + 85, ARENA_SIZE - BOUNDARY - 85);
    let y = random(BOUNDARY + 85, ARENA_SIZE - BOUNDARY - 85);
    let attempts = 0;
    while (attempts < 18) {
      const clearOfFighters = Math.hypot(player.x - x, player.y - y) > 100
        && Math.hypot(enemy.x - x, enemy.y - y) > 100;
      if (clearOfFighters) break;
      x = random(BOUNDARY + 85, ARENA_SIZE - BOUNDARY - 85);
      y = random(BOUNDARY + 85, ARENA_SIZE - BOUNDARY - 85);
      attempts += 1;
    }
    pickups.push({
      ...chosen,
      x,
      y,
      r: 14,
      life: 9,
      born: visualTime,
      phase: random(0, Math.PI * 2)
    });
    effects.push({ type: "ring", x, y, radius: 5, growth: 170, life: 0.6, maxLife: 0.6, color: chosen.color, width: 2 });
    addLog(`赛场中央出现了一个「${chosen.type === "heal" ? "修复果" : chosen.type === "rage" ? "超能芯" : "疾风羽"}」。`, "item");
  }

  function updatePickups() {
    for (let i = pickups.length - 1; i >= 0; i -= 1) {
      const pickup = pickups[i];
      pickup.life -= 1 / 60;
      let consumed = false;
      getActiveFighters().forEach((fighter) => {
        if (consumed || state !== "playing" || fighter.hp <= 0 || fighter.jinhsiAirborne) return;
        if (Math.hypot(fighter.x - pickup.x, fighter.y - pickup.y) < fighter.r + pickup.r + 4) {
          consumed = true;
          if (pickup.type === "heal") {
            healFighter(fighter, 170, { color: "#8ce985" });
          } else if (pickup.type === "rage") {
            addResonanceEnergy(fighter, 42);
            spawnDamageText(fighter.x, fighter.y - fighter.r, `+${42 * getEnergyEfficiency(fighter)} 能量`, "#ffd84d", true);
          } else {
            fighter.frenzy = 5;
            fighter.vx *= 1.24;
            fighter.vy *= 1.24;
            spawnDamageText(fighter.x, fighter.y - fighter.r, "疾风！", "#5ce8e5", true);
          }
          spawnBurst(pickup.x, pickup.y, pickup.color, 22, 190);
          addLog(`${fighter.template.name} 抢到了${pickup.type === "heal" ? "修复果" : pickup.type === "rage" ? "超能芯" : "疾风羽"}。`, "item");
          playSound("pickup");
        }
      });
      if (consumed || pickup.life <= 0) pickups.splice(i, 1);
    }
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i -= 1) {
      const projectile = projectiles[i];
      if (!projectile.independent && projectile.owner?.vortexLockTimer > 0) continue;
      if (projectile.kind === "conductiveArrow") {
        if (updateConductiveArrow(projectile, dt)) projectiles.splice(i, 1);
        continue;
      }
      const previousX = projectile.x;
      const previousY = projectile.y;
      if (projectile.kind === "heartWheel") {
        projectile.delay = Math.max(0, projectile.delay - dt);
        projectile.life -= dt;
        if (!projectile.target || projectile.target.hp <= 0) {
          if (projectile.target === projectile.owner) {
            projectiles.splice(i, 1);
            continue;
          }
          projectile.target = nearestOpponent(projectile.owner);
        }
        if (projectile.life <= 0) {
          projectiles.splice(i, 1);
          continue;
        }
        if (projectile.delay > 0) continue;
        if (!projectile.activated) {
          projectile.activated = true;
          const targetAngle = projectile.target
            ? Math.atan2(projectile.target.y - projectile.y, projectile.target.x - projectile.x)
            : Math.atan2(projectile.vy, projectile.vx);
          projectile.vx = Math.cos(targetAngle) * projectile.maxSpeed;
          projectile.vy = Math.sin(targetAngle) * projectile.maxSpeed;
        }
      } else {
        projectile.life -= dt;
      }
      const target = projectile.target;
      if (target && target.hp > 0) {
        const dx = target.x - projectile.x;
        const dy = target.y - projectile.y;
        const dist = Math.hypot(dx, dy) || 1;
        projectile.vx += (dx / dist) * projectile.homing * 250 * dt;
        projectile.vy += (dy / dist) * projectile.homing * 250 * dt;
        const speed = Math.hypot(projectile.vx, projectile.vy);
        const maxSpeed = projectile.maxSpeed || 410;
        if (speed > maxSpeed) {
          projectile.vx = (projectile.vx / speed) * maxSpeed;
          projectile.vy = (projectile.vy / speed) * maxSpeed;
        }
      }
      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;
      const blockingBarrier = heartBarrierBlockingProjectile(
        previousX,
        previousY,
        projectile.x,
        projectile.y,
        projectile.r
      );
      if (blockingBarrier) {
        if (projectile.kind === "fireball") {
          projectile.x = projectile.x < blockingBarrier.x
            ? blockingBarrier.x - blockingBarrier.halfWidth
            : blockingBarrier.x + blockingBarrier.halfWidth;
          explodeFireball(projectile, false);
        } else {
          const side = previousX < blockingBarrier.x ? -1 : 1;
          const hitX = blockingBarrier.x + side * blockingBarrier.halfWidth;
          const dx = projectile.x - previousX;
          const fraction = dx ? clamp((hitX + side * projectile.r - previousX) / dx, 0, 1) : 0;
          const hitY = previousY + (projectile.y - previousY) * fraction;
          effects.push({
            type: "impact",
            x: hitX,
            y: hitY,
            radius: projectile.r + 7,
            life: 0.24,
            maxLife: 0.24,
            color: "#ff8fa2"
          });
          spawnBurst(hitX, hitY, "#ff9eaf", 12, 175);
        }
        projectiles.splice(i, 1);
        continue;
      }
      if (projectile.kind === "heartWheel") {
        projectile.trailClock -= dt;
        if (projectile.trailClock <= 0) {
          projectile.trailClock = 0.075;
          particles.push({
            x: projectile.x,
            y: projectile.y,
            vx: random(-5, 5),
            vy: random(-5, 5),
            life: 0.16,
            maxLife: 0.16,
            size: 2.1,
            color: "#ff6b83"
          });
        }
      } else {
        particles.push({
          x: projectile.x,
          y: projectile.y,
          vx: random(-10, 10),
          vy: random(-10, 10),
          life: 0.24,
          maxLife: 0.24,
          size: 4,
          color: projectile.color,
          ...(projectile.kind === "brantShot" ? { type: "brTrail" } : {})
        });
      }
      const hitTarget = target && Math.hypot(projectile.x - target.x, projectile.y - target.y) < target.r + projectile.r;
      if (hitTarget) {
        if (projectile.kind === "fireball") {
          explodeFireball(projectile, true);
        } else {
          const damageHandler = projectile.category === DAMAGE_CATEGORIES.SPECIAL ? applySpecialDamage : applyDamage;
          damageHandler(target, projectile.damage, projectile.owner, projectile.label || (projectile.kind === "brantShot" ? "船长手枪" : "弹丸"), {
            ...(projectile.kind === "heartWheel" ? { hitContact: { x: target.x, y: target.y } } : {}),
            color: projectile.color,
            brantAttack: Boolean(projectile.brantAttack),
            noEnergy: target === projectile.owner
          });
          spawnBurst(projectile.x, projectile.y, projectile.color, 10, 150, projectile.kind === "brantShot" ? "brSpark" : undefined);
        }
        projectiles.splice(i, 1);
      } else if (
        projectile.life <= 0
        || projectile.x < BOUNDARY
        || projectile.x > ARENA_SIZE - BOUNDARY
        || projectile.y < BOUNDARY
        || projectile.y > ARENA_SIZE - BOUNDARY
      ) {
        if (projectile.kind === "fireball") {
          explodeFireball(projectile, false);
        }
        projectiles.splice(i, 1);
      }
    }
  }

  function updateTrails(dt) {
    getActiveFighters().forEach((fighter) => {
      if (!fighter || fighter.jinhsiAirborne) return;
      if (fighter.aemeath?.form === "down") {
        fighter.x = fighter.aemeath.restX;
        fighter.y = fighter.aemeath.restY;
        return;
      }
      fighter.trailClock -= dt;
      fighter.trail = fighter.trail.filter((point) => {
        point.life -= dt;
        return point.life > 0;
      });
      if (fighter.trailClock <= 0 && (state === "playing" || state === "roundEnd")) {
        fighter.trailClock = 0.045;
        fighter.trail.push({
          x: fighter.x,
          y: fighter.y,
          r: fighter.r * random(0.72, 0.94),
          life: 0.34,
          maxLife: 0.34
        });
      }
    });
  }

  // The kit uses 64 drawing units per cell. Combat and rendering share these clipped rays.
  function buildAemeathPorts(fighter, angles) {
    const scale = CELL_SIZE / 64;
    const far = ARENA_SIZE - BOUNDARY;
    const circle = Math.PI * 2;
    const order = angles.map((angle, index) => ({ angle: (angle % circle + circle) % circle, index }))
      .sort((a, b) => a.angle - b.angle);
    const socket = (index) => (index - 0.33) * circle / 6;
    let bestOffset = 0;
    let bestCost = Infinity;
    for (let offset = 0; offset < 6; offset++) {
      const cost = order.reduce((sum, { angle }, i) => sum + 1 - Math.cos(angle - socket(i + offset)), 0);
      if (cost < bestCost) {
        bestCost = cost;
        bestOffset = offset;
      }
    }
    const ports = [];
    order.forEach(({ index }, i) => {
      const position = socket(i + bestOffset);
      const x = clamp(fighter.x + 151 * scale * Math.cos(position), BOUNDARY, far);
      const y = clamp(fighter.y + 151 * scale * Math.sin(position), BOUNDARY, far);
      const angle = angles[index];
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const untilEdge = (v, direction) => Math.abs(direction) < 1e-9 ? Infinity
        : ((direction > 0 ? far : BOUNDARY) - v) / direction;
      ports[index] = { x: (x - fighter.x) / scale, y: (y - fighter.y) / scale, angle,
        length: Math.max(0, Math.min(untilEdge(x, dx), untilEdge(y, dy))) / scale };
    });
    return ports;
  }

  const aemeathFxDurations = { thrust: 0.84, attune: 1.4, rebirth: 6.25, brake: 2.88, slash: 0.97, wings: 3.55, finish: 2, hit: 0.68 };
  const aemeathArt = {
    get mech() {
      const image = fighterPortraits.get("aemeath:mech");
      return image?.naturalWidth ? image : null;
    },
    create(width, height) {
      const buffer = document.createElement("canvas");
      buffer.width = width;
      buffer.height = height;
      return buffer;
    }
  };

  function addAemeathFx(fighter, kind, options = {}) {
    const duration = aemeathFxDurations[kind];
    const effect = { x: fighter.x, y: fighter.y, angle: 0, tier: fighter.aemeath.tier,
      ...options, type: "aemeath", fighter, kind, life: duration, maxLife: duration };
    effects.push(effect);
    if (kind !== "hit" && kind !== "attune") fighter.aemeath.weaponFx = effect;
  }

  function updateAemeathEffect(effect, dt) {
    const model = effect.fighter.aemeath;
    if (effect.cast?.cancelled) return 0;
    let age;
    if (state === "playing" && effect.cast && (model.cast === effect.cast || model.wingVolley === effect.cast)) {
      age = effect.cast.age;
    } else if (effect.kind === "rebirth" && model.form === "down") age = 5 - model.reviveRemaining;
    else if (effect.kind === "brake" && model.brake > 0) age = effect.fighter.template.aemeath.brakeDuration - model.brake;
    else if (voicePauseActive || (timeStopTimer > 0 && timeStopOwner !== effect.fighter)) return effect.life;
    else {
      // A completed cast releases its simulation clock; the remaining sparks can fade independently.
      age = Math.max(effect.maxLife - effect.life + dt, effect.cast?.age || 0);
      if (effect.kind === "rebirth" && model.form === "mech") age = Math.max(5, age);
    }
    return Math.max(0, effect.maxLife - age);
  }

  function drawAemeathMech(fighter, mechImage, idleTime) {
    const pilot = fighter.aemeath;
    const cast = state === "playing" ? pilot.cast : null;
    const weaponFx = pilot.weaponFx;
    // Keep the recovery pose after combat resolves. A busy arena can evict decorative effects mid-cast.
    const effect = weaponFx?.life > 0 && !weaponFx.cast?.cancelled && effects.includes(weaponFx) ? weaponFx : null;
    const kind = cast?.type || effect?.kind || (pilot.brake > 0 ? "brake" : "idle");
    const pose = cast || effect;
    let t = cast?.age ?? (effect ? effect.maxLife - effect.life : idleTime);
    if (kind === "rebirth") t = Math.max(fighter.template.aemeath.reviveDelay, t);
    if (kind === "brake" && pilot.brake > 0) t = fighter.template.aemeath.brakeDuration - pilot.brake;
    const vx = fighter.vx || pilot.hold?.vx || Math.cos(pilot.resumeAngle);
    window.AemeathVFX.glintActor(ctx, { mech: mechImage }, {
      kind, t, bodyScale: fighter.r / 54, unit: CELL_SIZE,
      angle: pose?.angle ?? 0, facing: vx < 0 ? -1 : 1,
      originX: pose ? pose.x - fighter.x : 0,
      originY: pose ? pose.y - fighter.y : 0
    });
  }

  function drawAemeathGroundAttacks(layer) {
    if (!aemeathGroundAttacks.length) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(BOUNDARY, BOUNDARY, ARENA_SIZE - 2 * BOUNDARY, ARENA_SIZE - 2 * BOUNDARY);
    ctx.clip();
    const fx = window.AemeathVFX;
    for (const attack of aemeathGroundAttacks) {
      if (state !== "playing" && !attack.landed) continue;
      if (fx) {
        if (attack.kind === "centralSword") fx.centralSword(ctx, aemeathArt, attack, layer);
        else if (attack.kind === "arcWall") fx.arcWall(ctx, attack, layer);
        else fx.lightSword(ctx, attack, layer);
      } else if (layer === "back" && !attack.landed) {
        // Display the same hit boundary even while the character's artwork is loading.
        const halfCircle = attack.kind === "arcWall";
        ctx.beginPath();
        ctx.arc(attack.x, attack.y, attack.radius,
          halfCircle ? attack.angle - Math.PI / 2 : 0, halfCircle ? attack.angle + Math.PI / 2 : Math.PI * 2);
        ctx.strokeStyle = halfCircle ? "#a5fffa" : "#ffe4b0";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // The cut-in reads the cast and ground clocks directly. Pausing or interrupting a cast
  // needs no extra timer and a voice or time-stop shot always gets the battlefield.
  function drawAemeathCinematic() {
    const fx = window.AemeathVFX;
    if (!fx?.cinematic || voicePauseActive || timeStopTimer > 0
      || (state !== "playing" && state !== "roundEnd")) return;
    const fighters = getActiveFighters();
    let seconds = -1;
    let warning = null;
    for (const field of aemeathGroundAttacks) {
      if (field.kind !== "centralSword" || field.age >= field.delay + 0.75) continue;
      if (field.landed) seconds = Math.max(seconds, 2.7 + field.age - field.delay);
      else if (state === "playing" && (!warning || field.age > warning.age)) warning = field;
    }
    if (warning) seconds = 2 + 0.7 * warning.age / warning.delay;
    if (seconds < 0 && state === "playing") {
      for (const fighter of fighters) {
        const cast = fighter.aemeath?.cast;
        if (fighter.hp > 0 && cast?.type === "finish" && !cast.cancelled) {
          seconds = Math.max(seconds, cast.age);
        }
      }
    }
    if (seconds < 0) return;

    // Render in screen space independently of the video camera and screen shake.
    ctx.save();
    const scale = canvas.width / ARENA_SIZE;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    fx.cinematic(ctx, aemeathArt, seconds, ARENA_SIZE, ARENA_SIZE);
    ctx.restore();

    // These marks stay in world space, exactly on the live fighters and hit boundary.
    if (!warning) return;
    ctx.save();
    const { x, y, radius, age, delay, owner } = warning;
    const top = -Math.PI / 2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(5, 12, 29, 0.68)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "#9afff8";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, radius - 5, top, top + Math.PI * 2 * age / delay);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#ffdf96";
    ctx.stroke();
    for (const fighter of fighters) {
      if (fighter.hp <= 0) continue;
      const r = Math.min(17, fighter.r * 0.72);
      ctx.beginPath();
      ctx.arc(fighter.x, fighter.y, r + 3, 0, Math.PI * 2);
      ctx.fillStyle = "#081528";
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = fighter.side === owner.side ? "#90fff4" : "#ff809b";
      ctx.stroke();
      drawReplayPortrait(ctx, fighter, fighter.x, fighter.y, r);
    }
    ctx.restore();
  }

  function drawAemeathEffect(effect, background) {
    const fx = window.AemeathVFX;
    if (!fx || effect.life <= 0 || effect.cast?.cancelled) return;
    const { kind, fighter } = effect;
    const follow = kind === "brake" || kind === "attune";
    const x = follow ? fighter.x : effect.x;
    const y = follow ? fighter.y : effect.y;
    const age = effect.maxLife - effect.life;
    // Combat can fire another wing after this frame's cosmetic timers have advanced.
    const t = kind === "wings" ? Math.max(age, effect.cast.age) : age;
    ctx.save();
    ctx.beginPath();
    ctx.rect(BOUNDARY, BOUNDARY, ARENA_SIZE - BOUNDARY * 2, ARENA_SIZE - BOUNDARY * 2);
    ctx.clip();
    if (kind === "hit") {
      if (!background) fx.hit(ctx, { x, y, t, unit: CELL_SIZE });
    } else {
      fx.draw(ctx, aemeathArt, { kind, x, y, t, angle: effect.angle, tier: effect.tier, ports: effect.ports,
        unit: CELL_SIZE, layer: background ? "back" : "front" });
      if (!background && kind === "thrust" && fighter.hp > 0 && fighter.aemeath.weaponFx === effect) {
        const sword = weaponPortraits.get("aemeath");
        if (sword?.naturalWidth) {
          // The thrust marks its original hit line while the held blade travels with the pilot.
          ctx.translate(fighter.x, fighter.y);
          ctx.rotate(effect.angle);
          ctx.scale(CELL_SIZE / 64, CELL_SIZE / 64);
          fx.weapon(ctx, { sword }, kind, t);
        }
      }
    }
    ctx.restore();
  }

  function updateVisualEffects(dt) {
    visualTime += dt;
    if (state === "roundEnd" || state === "matchEnd") {
      for (const attack of aemeathGroundAttacks) {
        if (attack.landed) attack.age += dt;
      }
    }
    screenShake *= Math.pow(0.035, dt);
    if (screenShake < 0.05) screenShake = 0;
    if (announcementTimer > 0) {
      announcementTimer -= dt;
      if (announcementTimer <= 0) dom.announcement.classList.remove("show");
    }
    if (combo.timer > 0) {
      combo.timer -= dt;
      if (combo.timer <= 0) {
        combo.count = 0;
        combo.side = -1;
        dom.comboBadge.classList.remove("show");
      }
    }
    const particleDrag = Math.pow(0.08, dt);
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= particleDrag;
      particle.vy *= particleDrag;
      if (particle.life <= 0) particles.splice(i, 1);
    }
    for (let i = effects.length - 1; i >= 0; i -= 1) {
      const effect = effects[i];
      if (effect.type === "aemeath") {
        effect.life = updateAemeathEffect(effect, dt);
        if (effect.life <= 0) {
          if (effect.fighter.aemeath.weaponFx === effect) effect.fighter.aemeath.weaponFx = null;
          effects.splice(i, 1);
        }
        continue;
      }
      if (effect.type === "aeroGreenTrail" && effect.active) continue;
      const weaponArc = effect.brFx === "thrust" || effect.jhFx === "cut" || effect.jhFx === "blade";
      if (weaponArc && (voicePauseActive || (timeStopTimer > 0 && timeStopOwner !== effect.fighter))) continue;
      if (voicePauseActive && (
        effect.aeroFx === "sweep" || effect.havocFx === "sweep"
        || effect.voltFx === "scythe" || effect.fighter?.kakarotSweep === effect
      )) continue;
      effect.life -= dt;
      if (effect.type === "ring") effect.radius += effect.growth * dt;
      if (effect.type === "fire") effect.radius += 36 * dt;
      if (effect.life <= 0) effects.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i -= 1) {
      const text = floatingTexts[i];
      text.life -= dt;
      text.y -= 34 * dt;
      if (text.life <= 0) floatingTexts.splice(i, 1);
    }
    if (particles.length > PARTICLE_LIMIT) particles.splice(0, particles.length - PARTICLE_LIMIT);
    if (effects.length > EFFECT_LIMIT) effects.splice(0, effects.length - EFFECT_LIMIT);
    if (floatingTexts.length > FLOATING_TEXT_LIMIT) {
      floatingTexts.splice(0, floatingTexts.length - FLOATING_TEXT_LIMIT);
    }
  }

  function updateIdlePreview(dt) {
    if (!player || !enemy) return;
    const t = visualTime;
    player.x = 235 + Math.sin(t * 0.72) * 27;
    player.y = 430 + Math.cos(t * 0.9) * 16;
    enemy.x = ARENA_SIZE - 235 + Math.cos(t * 0.78) * 27;
    enemy.y = 290 + Math.sin(t * 0.88) * 16;
    player.tilt = Math.sin(t * 0.6) * 0.05;
    enemy.tilt = Math.cos(t * 0.7) * 0.05;
  }

  function renderMultiSetupBoard() {
    renderMultiBoard(multiIds.map((id) => {
      const template = templateById(id);
      return {
        id,
        template,
        hp: template.hp,
        maxHp: template.hp,
        shield: template.startingShield || 0,
        maxShield: Math.max(template.startingShield || 0, template.alternateShield || 0, 1),
        energy: 0,
        status: ""
      };
    }));
  }

  function setHudText(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }

  function setHudHidden(element, hidden) {
    if (element.hidden !== hidden) element.hidden = hidden;
  }

  function usesAlternatePortrait(fighter) {
    return Boolean((fighter.horned || fighter.abyssForm || fighter.aemeath?.form === "mech") && fighter.template.altImage);
  }

  function battlePortrait(fighter) {
    const template = fighter.template;
    const key = usesAlternatePortrait(fighter)
      ? (template.altPortraitKey || `${template.id}:alt`)
      : (template.portraitKey || template.id);
    return fighterPortraits.get(key);
  }

  function updateHudResourceTrack(fill, fighter) {
    const hasPilot = fighter.template.id === "aemeath";
    const track = fill.parentElement;
    let display = aemeathResourceDisplays.get(track);
    setHudHidden(track, hasPilot);
    if (!hasPilot) {
      if (display) setHudHidden(display, true);
      fill.style.width = `${fighterGaugePercent(fighter)}%`;
      return;
    }
    if (!display) {
      display = document.createElement("div");
      display.className = "aemeath-resources";
      display.innerHTML = '<span>过载</span><span class="overload-cells"><i></i><i></i><i></i><i></i></span><b></b>'
        + '<span>同步率</span><span class="sync-track"><i></i></span><b></b>';
      track.after(display);
      aemeathResourceDisplays.set(track, display);
    }
    setHudHidden(display, false);
    const tier = fighter.aemeath?.tier || 0;
    const sync = Math.round(fighter.aemeath?.sync || 0);
    if (display.dataset.tier !== String(tier)) {
      display.dataset.tier = String(tier);
      display.querySelectorAll(".overload-cells i").forEach((cell, index) => cell.classList.toggle("filled", index < tier));
      display.children[2].textContent = `${tier}/4`;
    }
    if (display.dataset.sync !== String(sync)) {
      display.dataset.sync = String(sync);
      display.querySelector(".sync-track i").style.width = `${sync}%`;
      display.children[5].textContent = `${sync}%`;
    }
  }

  function fighterGaugePercent(fighter) {
    const pilot = fighter.aemeath;
    if (pilot) return pilot.form === "mech" ? pilot.sync : pilot.tier * 25;
    return clamp(fighter.energy, 0, 100);
  }

  function fighterGaugeText(fighter) {
    const pilot = fighter.aemeath;
    if (pilot) {
      if (pilot.form === "down") return `复活 ${pilot.reviveRemaining.toFixed(1)}s`;
      return pilot.form === "mech" ? `机兵 · 撞墙 ${pilot.wallHits || 0}/10` : "人形";
    }
    return `共鸣 ${Math.round(fighterGaugePercent(fighter))}%${fighter.template.id === "06" ? ` · 芽愈 Lv.${fighter.verinaHealLevel}` : ""}`;
  }

  function aemeathActionText(fighter) {
    const pilot = fighter.aemeath;
    if (pilot.form === "down") return `复活倒计时 ${pilot.reviveRemaining.toFixed(1)}s`;
    if (pilot.form === "human") return "人形";
    if (pilot.cast?.type === "finish") return "拉海洛大剑 · 蓄力";
    if (aemeathGroundAttacks.some(zone => zone.owner === fighter && zone.kind === "centralSword" && !zone.landed)) return "拉海洛大剑 · 即将落地";
    if (pilot.cast?.type === "wings") return "机兵 · 施展光翼";
    if (pilot.brake > 0) return `机兵 · 靠墙停滞 ${pilot.brake.toFixed(1)}s`;
    if (pilot.finisherUsed) return "机兵 · 限定技已用";
    return pilot.sync >= 100 ? "拉海洛大剑就绪" : "机兵";
  }

  function updateHudPortrait(element, template, image, down = false) {
    const previous = hudPortraits.get(element);
    if (previous && previous.image === image && previous.color === template.color && previous.symbol === template.symbol && previous.down === down) return;
    hudPortraits.set(element, { image, color: template.color, symbol: template.symbol, down });
    element.style.filter = down ? "grayscale(1)" : "";
    element.style.setProperty("--avatar-color", template.color);
    element.classList.toggle("has-image", Boolean(image));
    setHudText(element.querySelector("span"), image ? "" : template.symbol);
    if (image) element.style.setProperty("--portrait", `url("${image}")`);
    else element.style.removeProperty("--portrait");
  }

  function renderMultiBoard(entries, inBattle = false) {
    const rebuild = entries.length !== multiBoardRows.length || entries.some((entry, index) => {
      const row = multiBoardRows[index];
      return row.id !== entry.template.id || row.image !== entry.template.image;
    });
    if (rebuild) {
      const lineupKey = entries.map(entry => entry.template.id).join("|");
      dom.multiBoard.dataset.lineup = lineupKey;
      dom.multiBoard.innerHTML = entries.map((entry) => {
        const template = entry.template;
        const id = entry.id || template.id;
        return `
          <article class="multi-fighter" data-multi-id="${id}" style="--fighter-color:${template.color}">
            <div class="multi-avatar" aria-hidden="true">${template.image ? `<img src="${template.image}" alt="">` : template.symbol}</div>
            <div class="multi-info">
              <strong>${template.name}</strong>
              <div class="multi-bar hp"><i></i></div>
              ${template.startingShield || template.alternateShield || template.brantPickupShield
                ? `<div class="multi-bar shield${template.id === "04" ? " brant-shield" : ""}"><i></i></div>`
                : ""}
              <div class="multi-bar energy"><i></i></div>
            </div>
            <small class="multi-state"></small>
          </article>
        `;
      }).join("");
      multiBoardRows = Array.from(dom.multiBoard.children, (card, index) => ({
        card,
        id: entries[index].template.id,
        image: entries[index].template.image,
        portrait: card.querySelector(".multi-avatar img"),
        hp: card.querySelector(".multi-bar.hp i"),
        shield: card.querySelector(".multi-bar.shield i"),
        energy: card.querySelector(".multi-bar.energy i"),
        stateLabel: card.querySelector(".multi-state")
      }));
    }
    entries.forEach((entry, index) => {
      const { card, hp, shield, energy, stateLabel, portrait } = multiBoardRows[index];
      hp.style.width = `${clamp(entry.hp / Math.max(1, entry.maxHp), 0, 1) * 100}%`;
      if (shield) {
        shield.style.width = `${clamp(entry.shield / Math.max(1, entry.maxShield), 0, 1) * 100}%`;
        setHudHidden(shield.parentElement, entry.shield <= 0);
      }
      updateHudResourceTrack(energy, entry);
      const status = inBattle ? multiFighterStatus(entry) : entry.status || "";
      const down = entry.aemeath?.form === "down";
      const defeated = entry.hp <= 0 && !down;
      if (portrait && entry.template.altImage) {
        const image = usesAlternatePortrait(entry) ? entry.template.altImage : entry.template.image;
        if (portrait.getAttribute("src") !== image) portrait.src = image;
        portrait.style.filter = down ? "grayscale(1)" : "";
      }
      card.classList.toggle("is-defeated", defeated);
      card.classList.toggle("is-frozen", Boolean(status));
      const label = defeated ? "出局" : status;
      setHudText(stateLabel, label);
      setHudHidden(stateLabel, !label);
    });
  }

  function multiFighterStatus(fighter) {
    if (fighter.aemeath?.form === "down") return aemeathActionText(fighter);
    if (fighter.vortexLockTimer > 0) return "乱流";
    if (isCantarellaFeared(fighter)) return "恐惧";
    if (timeStopOwner === fighter && timeStopTimer > 0) return "时停";
    if (fighter.knockback) return "击飞";
    if (fighter.charge) return `${fighter.template.ability}蓄力`;
    if (fighter.stunned > 0) return "眩晕";
    if (fighter.aemeath) return aemeathActionText(fighter);
    if (fighter.abyssForm) return "暗涌形态";
    if (fighter.template.id === "06" && hasVerinaVine(fighter)) return `藤 · Lv.${fighter.verinaHealLevel}`;
    if (fighter.template.id === "04" && fighter.brantBigAnchorLock) return "落锚定身";
    if (fighter.template.id === "04" && fighter.brantAirborneTimer > 0) return "空中";
    if (fighter.template.id === "04" && fighter.brantUltimateTimer > 0) return "加速";
    if (fighter.template.id === "05" && fighter.cantarellaMirageTimer > 0) return "蜃境";
    if (fighter.template.id === "07" && fighter.jinhsiUltimatePhase === "skillChannel") return "定界";
    if (fighter.template.id === "07" && fighter.jinhsiUltimatePhase !== "idle") return "腾空";
    if (fighter.template.id === "07" && fighter.jinhsiUltimateUnlocked) return "龙吟";
    if (fighter.template.id === "07" && fighter.jinhsiEmpowered) return "强化";
    if (fighter.template.id === "08") return getAeroStatus(fighter) || `风息 ${Math.round(fighter.aeroWind)}/100`;
    if (fighter.template.id === "sigrika") return getSigrikaStatus(fighter);
    if (fighter.conductive) return getConductiveStatus(fighter);
    if (fighter.template.id === "09" && fighter.heartBarrierPending) return `分界 ${fighter.heartBarrierWindup.toFixed(1)}s`;
    if (fighter.template.id === "09" && heartBarriers.some((item) => item.owner === fighter)) return "心界屏障";
    if (fighter.template.id === "09") return `随机技能 ${fighter.skillClock.toFixed(1)}s`;
    if (fighter.overclock > 0) return fighter.template.ability;
    if (fighter.horned) return fighter.template.ability;
    return "";
  }

  function updateHud(force = false) {
    const now = performance.now();
    if (
      !force
      && state === "playing"
      && !voicePauseActive
      && now - lastHudRefreshAt < HUD_REFRESH_INTERVAL
    ) return;
    lastHudRefreshAt = now;
    if (mode === "multi") {
      if (state !== "idle" && multiFighters.length) renderMultiBoard(multiFighters, true);
      else renderMultiSetupBoard();
      setHudText(dom.timerText, String(Math.ceil(battleTimer)).padStart(2, "0"));
      dom.timerOrb.classList.toggle("is-low", battleTimer <= 10 && state === "playing");
      if (!dom.abilityButton.disabled) dom.abilityButton.disabled = true;
      if (state === "playing" && !voicePauseActive) {
        if (timeStopOwner && timeStopTimer > 0) {
          setHudText(dom.battleStatus, `${timeStopOwner.template.name}时停 ${timeStopTimer.toFixed(1)}s`);
        } else {
          const alive = multiFighters.filter((fighter) => fighter.hp > 0 || fighter.aemeath?.form === "down").length;
          setHudText(dom.battleStatus, `混战中 · 剩余 ${alive} 团`);
        }
      }
      return;
    }
    if (!player || !enemy) return;
    const playerPercent = clamp(player.hp / player.maxHp, 0, 1) * 100;
    const enemyPercent = enemy.infiniteHealth ? 100 : clamp(enemy.hp / enemy.maxHp, 0, 1) * 100;
    dom.playerHpBar.style.width = `${playerPercent}%`;
    dom.enemyHpBar.style.width = `${enemyPercent}%`;
    setHudText(dom.playerHpText, formatNumber(player.hp));
    setHudText(dom.enemyHpText, enemy.infiniteHealth ? "∞" : formatNumber(enemy.hp));
    const playerHasShield = player.shield > 0;
    const enemyHasShield = enemy.shield > 0;
    setHudHidden(dom.playerShield, !playerHasShield);
    setHudHidden(dom.enemyShield, !enemyHasShield);
    dom.playerShield.classList.toggle("is-brant", player.template.id === "04");
    dom.enemyShield.classList.toggle("is-brant", enemy.template.id === "04");
    if (playerHasShield) {
      dom.playerShieldBar.style.width = `${clamp(player.shield / Math.max(1, player.maxShield), 0, 1) * 100}%`;
      setHudText(dom.playerShieldText, `护盾 ${formatNumber(player.shield)}`);
    }
    if (enemyHasShield) {
      dom.enemyShieldBar.style.width = `${clamp(enemy.shield / Math.max(1, enemy.maxShield), 0, 1) * 100}%`;
      setHudText(dom.enemyShieldText, `护盾 ${formatNumber(enemy.shield)}`);
    }
    setHudText(dom.playerName, player.template.name);
    setHudText(dom.enemyName, enemy.template.name);
    const playerPortraitImage = usesAlternatePortrait(player) ? player.template.altImage : player.template.image;
    const enemyPortraitImage = usesAlternatePortrait(enemy) ? enemy.template.altImage : enemy.template.image;
    updateHudPortrait(dom.playerMini, player.template, playerPortraitImage, player.aemeath?.form === "down");
    updateHudPortrait(dom.enemyMini, enemy.template, enemyPortraitImage, enemy.aemeath?.form === "down");
    setHudText(dom.timerText, showcaseTrainingActive ? "∞" : String(Math.ceil(battleTimer)).padStart(2, "0"));
    dom.timerOrb.classList.toggle("is-low", !showcaseTrainingActive && battleTimer <= 10 && state === "playing");
    const energy = fighterGaugePercent(player);
    updateHudResourceTrack(dom.playerEnergyBar, player);
    updateHudResourceTrack(dom.enemyEnergyBar, enemy);
    setHudText(dom.playerEnergyText, fighterGaugeText(player));
    setHudText(dom.enemyEnergyText, enemy.infiniteHealth ? "无限承伤" : fighterGaugeText(enemy));
    const playerHasSpecial = ["kakarot-test", "01", "07", "08"].includes(player.template.id);
    const enemyHasSpecial = ["kakarot-test", "01", "07", "08"].includes(enemy.template.id);
    const playerHasAbyss = player.template.id === "02";
    const enemyHasAbyss = enemy.template.id === "02";
    const playerHasSigrika = player.template.id === "sigrika";
    const enemyHasSigrika = enemy.template.id === "sigrika";
    const playerHasBrant = player.template.id === "04";
    const enemyHasBrant = enemy.template.id === "04";
    setHudHidden(dom.playerSpecialGauge, !playerHasSpecial);
    setHudHidden(dom.enemySpecialGauge, !enemyHasSpecial);
    dom.playerSpecialGauge.classList.toggle("is-jinhsi", player.template.id === "07");
    dom.enemySpecialGauge.classList.toggle("is-jinhsi", enemy.template.id === "07");
    dom.playerSpecialGauge.classList.toggle("is-aero", player.template.id === "08");
    dom.enemySpecialGauge.classList.toggle("is-aero", enemy.template.id === "08");
    setHudHidden(dom.playerAbyssGauge, !(playerHasAbyss || playerHasSigrika));
    setHudHidden(dom.enemyAbyssGauge, !(enemyHasAbyss || enemyHasSigrika));
    setHudHidden(dom.playerBrantGauge, !playerHasBrant);
    setHudHidden(dom.enemyBrantGauge, !enemyHasBrant);
    if (playerHasSpecial) {
      const isTime = player.template.id === "01";
      const isJinhsi = player.template.id === "07";
      const isAero = player.template.id === "08";
      setHudText(dom.playerSpecialLabel, isJinhsi ? "龙刃" : isTime ? "时序" : isAero ? "风息" : "死告");
      if (isAero) {
        updateAeroGauge(player, dom.playerSpecialGauge, dom.playerSpecialText);
      } else {
        updateSpecialGauge(
          dom.playerSpecialGauge,
          dom.playerSpecialText,
          player.specialEnergy,
          player.deathSentenceClock,
          player.knifeCount,
          isJinhsi ? 4 : 3
        );
      }
    }
    if (enemyHasSpecial) {
      const isTime = enemy.template.id === "01";
      const isJinhsi = enemy.template.id === "07";
      const isAero = enemy.template.id === "08";
      setHudText(dom.enemySpecialLabel, isJinhsi ? "龙刃" : isTime ? "时序" : isAero ? "风息" : "死告");
      if (isAero) {
        updateAeroGauge(enemy, dom.enemySpecialGauge, dom.enemySpecialText);
      } else {
        updateSpecialGauge(
          dom.enemySpecialGauge,
          dom.enemySpecialText,
          enemy.specialEnergy,
          enemy.deathSentenceClock,
          enemy.knifeCount,
          isJinhsi ? 4 : 3
        );
      }
    }
    if (playerHasAbyss) {
      dom.playerAbyssGauge.querySelector("i").style.width = `${clamp(player.abyssEnergy, 0, 100)}%`;
      setHudText(dom.playerAbyssText, `${Math.round(player.abyssEnergy)}`);
    }
    if (enemyHasAbyss) {
      dom.enemyAbyssGauge.querySelector("i").style.width = `${clamp(enemy.abyssEnergy, 0, 100)}%`;
      setHudText(dom.enemyAbyssText, `${Math.round(enemy.abyssEnergy)}`);
    }
    if (playerHasSigrika) {
      const total = player.template.sigrikaRuneTotal;
      setHudText(dom.playerAbyssGauge.querySelector("span"), "符文");
      dom.playerAbyssGauge.querySelector("i").style.width = `${clamp((player.sigrikaRunes / total) * 100, 0, 100)}%`;
      setHudText(dom.playerAbyssText, `${player.sigrikaRunes}/${total}`);
    }
    if (enemyHasSigrika) {
      const total = enemy.template.sigrikaRuneTotal;
      setHudText(dom.enemyAbyssGauge.querySelector("span"), "符文");
      dom.enemyAbyssGauge.querySelector("i").style.width = `${clamp((enemy.sigrikaRunes / total) * 100, 0, 100)}%`;
      setHudText(dom.enemyAbyssText, `${enemy.sigrikaRunes}/${total}`);
    }
    if (playerHasBrant) {
      dom.playerBrantGauge.querySelector("i").style.width = `${clamp(player.brantSpecialEnergy, 0, 100)}%`;
      setHudText(dom.playerBrantText, `${Math.round(player.brantSpecialEnergy)}`);
    }
    if (enemyHasBrant) {
      dom.enemyBrantGauge.querySelector("i").style.width = `${clamp(enemy.brantSpecialEnergy, 0, 100)}%`;
      setHudText(dom.enemyBrantText, `${Math.round(enemy.brantSpecialEnergy)}`);
    }
    const verinaUnlocked = player.template.ultimateType !== "verinaBloom" || hasVerinaVine(player);
    const cantarellaUnlocked = player.template.ultimateType !== "cantarellaMirage"
      || player.cantarellaJellyDeaths >= player.template.jellyDeathsToUnlock;
    const jinhsiUnlocked = player.template.ultimateType !== "jinhsiDragon"
      || (player.jinhsiUltimateUnlocked && player.jinhsiUltimatePhase === "idle");
    const aeroUnlocked = player.template.ultimateType !== "aeroUnbound" || canAeroUseUltimate(player);
    const conductiveUnlocked = !player.conductive || canConductiveUseUltimate(player);
    const verinaHealthReady = player.template.ultimateType !== "verinaBloom" || player.hp >= 160;
    const ultimateAvailable = !player.template.transformThreshold
      && !isCantarellaFeared(player)
      && player.template.ultimateType !== "autoThreshold"
      && !player.charge
      && player.template.ultimateType !== "abyssBurst"
      && !(player.template.ultimateType === "sigrikaSun" && player.sigrikaRunes < 4)
      && verinaUnlocked
      && verinaHealthReady
      && cantarellaUnlocked
      && jinhsiUnlocked
      && aeroUnlocked
      && conductiveUnlocked
      && !(player.template.ultimateType === "overclock" && player.overclock > 0);
    const energyReady = player.aemeath
      ? false
      : player.conductive
      ? conductiveUnlocked
      : player.template.ultimateType === "jinhsiDragon"
      ? jinhsiUnlocked
      : player.template.ultimateType === "verinaBloom"
        ? verinaUnlocked
        : energy >= 100;
    const playerCooldownReady = player.abilityCooldown <= 0;
    const ready = mode === "play" && energyReady && playerCooldownReady && ultimateAvailable && state === "playing" && !manualPaused;
    if (dom.abilityButton.disabled === ready) dom.abilityButton.disabled = !ready;
    dom.abilityButton.classList.toggle("is-ready", ready);
    if (state === "playing" && !voicePauseActive) {
      let status;
      if (player.aemeath?.form === "down") {
        status = aemeathActionText(player);
      } else if (player.vortexLockTimer > 0) {
        status = `时间乱流锁定 ${player.vortexLockTimer.toFixed(1)}s`;
      } else if (isCantarellaFeared(player)) {
        status = `恐惧 · ${player.cantarellaFear.remaining.toFixed(1)}s`;
      } else if (player.charge) {
        status = `${player.template.ability}蓄力 ${player.charge.timer.toFixed(1)}s`;
      } else if (player.knockback) {
        status = "被风波击退";
      } else if (player.stunned > 0) {
        status = `眩晕 ${player.stunned.toFixed(1)}s`;
      } else if (enemy.vortexLockTimer > 0) {
        status = `对手时间锁定 ${enemy.vortexLockTimer.toFixed(1)}s`;
      } else if (timeStopOwner === player && timeStopTimer > 0) {
        status = `时序停界 ${timeStopTimer.toFixed(1)}s`;
      } else if (timeStopOwner === enemy && timeStopTimer > 0) {
        status = `对手时停 ${timeStopTimer.toFixed(1)}s`;
      } else if (player.overclock > 0) {
        status = `${player.template.ability} ${player.overclock.toFixed(1)}s`;
      } else if (player.aemeath) {
        status = aemeathActionText(player);
      } else if (player.abyssForm) {
        status = `暗涌形态 · 暗涌 ${Math.ceil(player.abyssEnergy)} · 受击 ${player.abyssHitsTaken}/${player.template.ultimateHitsTaken}`;
      } else if (player.template.id === "06" && player.hp < 160) {
        status = "生命低于 160 · 生命庭院锁定";
      } else if (player.template.id === "06" && hasVerinaVine(player)) {
        status = `生命共鸣 · 芽愈 Lv.${player.verinaHealLevel}`;
      } else if (player.template.id === "06" && player.verinaSlowTimer > 0) {
        status = "藤蔓束缚 · 移速 -50%";
      } else if (player.template.id === "04" && player.brantBigAnchorLock) {
        status = "中场落锚 · 定身";
      } else if (player.template.id === "04" && player.brantAirborneTimer > 0) {
        status = `绳索巡航 ${player.brantAirborneTimer.toFixed(1)}s · ${Math.round(player.template.brantAirborneDodgeChance * 100)}% 闪避`;
      } else if (player.template.id === "04" && player.brantUltimateTimer > 0) {
        status = `船长狂想 ${player.brantUltimateTimer.toFixed(1)}s`;
      } else if (player.template.id === "05" && player.cantarellaMirageTimer > 0) {
        status = `蜃境迷梦 ${player.cantarellaMirageTimer.toFixed(1)}s`;
      } else if (player.template.id === "05" && player.cantarellaJellyDeaths < player.template.jellyDeathsToUnlock) {
        status = `水母死亡 ${player.cantarellaJellyDeaths}/${player.template.jellyDeathsToUnlock}`;
      } else if (player.template.id === "07" && player.jinhsiUltimatePhase === "charge") {
        status = "天光蓄势 · 停滞";
      } else if (player.template.id === "07" && player.jinhsiUltimatePhase === "airborne") {
        status = "腾空御龙 · 无法被索敌";
      } else if (player.template.id === "07" && player.jinhsiUltimatePhase === "skillChannel") {
        status = "逐光定界 · 停滞";
      } else if (player.template.id === "07" && player.jinhsiUltimateUnlocked) {
        status = "天光龙吟 · 已解锁";
      } else if (player.template.id === "07" && player.jinhsiEmpowered) {
        status = `强化普攻 · ${player.jinhsiAttackCount}/4`;
      } else if (player.template.id === "07") {
        status = `初始普攻 · ${player.jinhsiAttackCount}/4`;
      } else if (player.template.id === "08") {
        status = getAeroStatus(player) || `风息 ${Math.round(player.aeroWind)}/100`;
      } else if (player.template.id === "sigrika") {
        status = getSigrikaStatus(player);
      } else if (player.conductive) {
        status = getConductiveStatus(player);
      } else if (player.template.id === "09" && player.heartBarrierPending) {
        status = `心界分界蓄势 ${player.heartBarrierWindup.toFixed(1)}s`;
      } else if (player.template.id === "09" && heartBarriers.some((item) => item.owner === player)) {
        const barrier = heartBarriers.find((item) => item.owner === player);
        status = `心界屏障 ${barrier.life.toFixed(1)}s`;
      } else if (player.template.id === "09") {
        const bambooCount = heartBamboos.filter((item) => item.owner === player).length;
        const blueCount = heartBlueLines.filter((item) => item.owner === player).length;
        const lanternCount = heartLanterns.filter((item) => item.owner === player).length;
        status = `细竹${bambooCount} · 纵线${blueCount} · 天灯${lanternCount} · 技能 ${player.skillClock.toFixed(1)}s`;
      } else if (player.template.id === "01") {
        status = `时序 ${Math.round(player.specialEnergy)}/3 · 普攻范围 +${player.wandererRangeBonus.toFixed(1)} · 伤害 +${player.wandererDamageBonus}`;
      } else if (player.timeForceTimer > 0) {
        status = `时序加速 ${player.timeForceTimer.toFixed(1)}s`;
      } else if (player.horned) {
        status = `${player.template.ability} · 黑咩待命`;
      } else if (player.paralyzed > 0) {
        status = `麻痹 ${player.paralyzed.toFixed(1)}s`;
      } else if (enemy.overclock > 0) {
        status = `对手${enemy.template.ability} ${enemy.overclock.toFixed(1)}s`;
      } else if (enemy.paralyzed > 0) {
        status = `对手麻痹 ${enemy.paralyzed.toFixed(1)}s`;
      } else if (!player.inContact) {
        status = "激战中";
      }
      if (status !== undefined) setHudText(dom.battleStatus, status);
    }
    if (showcaseTrainingActive) {
      setHudText(dom.roundLabel, "实机演示");
      setHudText(dom.matchState, "无限木桩");
      setHudText(dom.enemyHpText, "∞");
      setHudText(dom.enemyEnergyText, "无限承伤");
    }
  }

  function updateSpecialGauge(gauge, label, value, countdown = 0, knifeCount = 0, maxValue = 3) {
    const filled = Math.round(clamp(value, 0, maxValue));
    gauge.querySelectorAll("i").forEach((pip, index) => {
      pip.classList.toggle("is-unused", index >= maxValue);
      pip.classList.toggle("is-filled", index < filled);
    });
    if (knifeCount > 0) setHudText(label, `飞刃 ×${knifeCount}`);
    else setHudText(label, filled >= maxValue && countdown > 0 ? `${countdown.toFixed(1)}s` : `${filled}/${maxValue}`);
    const description = knifeCount > 0 ? `永久时序飞刃 ${knifeCount} 柄` : `特殊能量 ${filled}/${maxValue}`;
    if (gauge.getAttribute("aria-label") !== description) gauge.setAttribute("aria-label", description);
  }

  function getConductiveStatus(fighter) {
    const combat = fighter.conductive;
    if (combat.phase === "surge") return `千声翻涌 ${combat.timer.toFixed(1)}s`;
    if (combat.phase === "loading") return `雷箭装填 ${combat.timer.toFixed(1)}s`;
    if (combat.phase === "finishWindup" || combat.phase === "finishGap") return "千声终斩";
    if (combat.hook?.stage === "pull") return "钩锁牵引";
    if (combat.hook?.stage === "attached") return combat.hook.target ? "钩锁附着" : "钩锁锚定";
    if (combat.hook) return "钩爪飞行";
    if (canConductiveUseUltimate(fighter)) return "千声翻涌就绪";
    if (combat.hookCooldown > 0) return `钩锁冷却 ${combat.hookCooldown.toFixed(1)}s`;
    return "激战中";
  }

  function getSigrikaStatus(fighter) {
    const total = fighter.template.sigrikaRuneTotal;
    if (fighter.sigrikaAirborne) return `日灵庇佑 · 追击中`;
    if (fighter.sigrikaRunes < total) return `符文 ${fighter.sigrikaRunes}/${total}`;
    return `符文 ${fighter.sigrikaRunes}/${total}`;
  }

  function getAeroStatus(fighter) {
    if (fighter.aeroUltimateTimer > 0) {
      const movement = fighter.aeroWaitingForTarget ? "等待目标" : fighter.aeroDashTimer > 0 ? "突进" : "环绕";
      return `无相 ${fighter.aeroUltimateTimer.toFixed(1)}s · ${movement}`;
    }
    if (fighter.aeroAirTimer > 0) return "双刃凌空";
    if (fighter.aeroWaitingForTarget) return "等待目标";
    if (fighter.aeroDashTimer > 0) return "风迹突进";
    if (fighter.aeroWindUnlockTimer > 0) return `技能解锁 ${fighter.aeroWindUnlockTimer.toFixed(1)}s`;
    if (fighter.abilityCooldown > 0) return `解放冷却 ${fighter.abilityCooldown.toFixed(1)}s`;
    return canAeroUseUltimate(fighter) ? "共鸣解放就绪" : "";
  }

  function updateAeroGauge(fighter, gauge, text) {
    const wind = Math.round(clamp(fighter.aeroWind, 0, fighter.template.aeroWindMax));
    const filled = Math.ceil(wind / 50);
    gauge.querySelectorAll("i").forEach((pip, index) => {
      pip.classList.toggle("is-unused", index >= 2);
      pip.classList.toggle("is-filled", index < filled);
    });
    if (fighter.aeroUltimateTimer > 0) {
      setHudText(text, `无相 ${fighter.aeroUltimateTimer.toFixed(1)}s`);
    } else if (fighter.aeroWindUnlockTimer > 0) {
      setHudText(text, `${wind}/100 · ${fighter.aeroWindUnlockTimer.toFixed(1)}s`);
    } else {
      setHudText(text, `${wind}/100`);
    }
    const description = `风息 ${wind}/100`;
    if (gauge.getAttribute("aria-label") !== description) gauge.setAttribute("aria-label", description);
  }

  function spawnBurst(x, y, color, count, speed, style) {
    const availableSlots = Math.max(0, PARTICLE_LIMIT - particles.length);
    const spawnCount = Math.min(count, availableSlots);
    for (let i = 0; i < spawnCount; i += 1) {
      const angle = random(0, Math.PI * 2);
      const velocity = random(speed * 0.25, speed);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: random(0.24, 0.72),
        maxLife: 0.72,
        size: random(1.4, 4.4),
        ...(style === "jhScale" || style === "spectro" || style === "havoc" || style === "aero" || style === "volt" || style === "jxLeaf" || style === "jxPearl" || style === "brSpark" || style === "vnPetal" ? { type: style } : {}),
        color
      });
    }
  }

  function spawnDamageText(x, y, value, color, positive = false, jxLabel = false, brLabel = false, vnLabel = false) {
    floatingTexts.push({
      x,
      y,
      text: `${positive ? "" : "−"}${value}`,
      ...(jxLabel ? { jxLabel } : {}),
      ...(brLabel ? { brLabel } : {}),
      ...(vnLabel ? { vnLabel } : {}),
      color,
      life: 0.82,
      maxLife: 0.82,
      drift: random(-10, 10)
    });
  }

  function spawnEnergyGain(fighter, amount) {
    const shownAmount = Math.round(amount * getEnergyEfficiency(fighter));
    floatingTexts.push({
      x: fighter.x + random(-8, 8),
      y: fighter.y - fighter.r - 12,
      text: `+${shownAmount}% 共鸣`,
      color: "#ffe77d",
      life: 0.72,
      maxLife: 0.72,
      drift: random(-5, 5)
    });
  }

  function announce(text, color = "#ffffff", duration = 1.3) {
    wakeArenaLoop();
    dom.announcement.textContent = text;
    dom.announcement.style.color = color;
    dom.announcement.classList.add("show");
    announcementTimer = duration;
  }

  function addLog(text, type = "normal") {
    const li = document.createElement("li");
    const time = document.createElement("time");
    const span = document.createElement("span");
    const elapsed = Math.max(0, Math.min(999, Math.floor(roundSeconds - battleTimer)));
    time.textContent = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
    span.textContent = text;
    if (type === "ability") span.style.color = "#f4e7b7";
    if (type === "item") span.style.color = "#9ee6c0";
    if (type === "round") span.style.color = "#ffd88a";
    li.append(time, span);
    dom.battleLog.prepend(li);
    while (dom.battleLog.children.length > 7) {
      dom.battleLog.lastElementChild.remove();
    }
  }

  function draw(forceRecordingFrame = false) {
    const shakeX = screenShake > 0 ? random(-screenShake, screenShake) : 0;
    const shakeY = screenShake > 0 ? random(-screenShake, screenShake) : 0;
    ctx.save();
    ctx.fillStyle = "#0d111b";
    ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
    if (mode === "video" && player && enemy && state !== "idle" && state !== "matchEnd") {
      ctx.translate(ARENA_SIZE / 2, ARENA_SIZE / 2);
      ctx.scale(videoCamera.zoom, videoCamera.zoom);
      ctx.translate(-videoCamera.x, -videoCamera.y);
    } else if (voiceCameraMix > 0 && voiceFocusFighter) {
      const zoom = 1 + voiceCameraMix * 0.48;
      ctx.translate(ARENA_SIZE / 2, ARENA_SIZE / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-voiceFocusFighter.x, -voiceFocusFighter.y);
    }
    ctx.translate(shakeX, shakeY);
    ctx.drawImage(arenaLayer, 0, 0, ARENA_SIZE, ARENA_SIZE);
    drawRegionAmbience(ctx, ARENA_THEME, visualTime);
    spectroVfx.world();
    drawHeartSystem();
    jinhsiVfx.world();
    drawCantarellaMirage();
    brantVfx.world();
    verinaVfx.world();
    drawWindFields();
    drawCraters();
    blackSlams.forEach(ankoVfx.warning);
    drawAemeathGroundAttacks("back");
    drawTimeVortices();
    drawPickups();
    drawSigrikaGround();
    voltVfx.stopped();
    drawTrails();
    drawSummons();
    drawCantarellaCauldrons();
    drawCantarellaJellies();
    if (mode !== "multi") drawContactLink();
    drawConductiveHooks();
    drawProjectiles();
    drawCantarellaUmbrellas();
    drawWindWaves();
    drawEffects(true);
    verinaVfx.contacts();
    getActiveFighters().forEach((fighter, index) => {
      if (!fighter.jinhsiAirborne && (fighter.hp > 0 || fighter.aemeath?.form === "down" || (voicePauseActive && voiceFocusFighter === fighter))) {
        drawFighter(fighter, visualTime + index * 0.7);
      }
    });
    spectroVfx.locks();
    drawWandererKnives();
    drawPendingBlackSlams();
    drawAemeathGroundAttacks("front");
    drawParticles();
    jianxinVfx.follow();
    drawEffects(false);
    drawSigrikaImpact();
    jinhsiVfx.countdowns();
    heartVfx.foreground();
    drawFloatingTexts();
    drawAemeathCinematic();
    drawVoicePauseEffect();
    ctx.restore();
    if (activeReplaySession) updateReplayCompositionFrame(activeReplaySession, forceRecordingFrame);
  }

  function replayRoundedRect(paint, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    paint.beginPath();
    paint.moveTo(x + r, y);
    paint.lineTo(x + width - r, y);
    paint.quadraticCurveTo(x + width, y, x + width, y + r);
    paint.lineTo(x + width, y + height - r);
    paint.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    paint.lineTo(x + r, y + height);
    paint.quadraticCurveTo(x, y + height, x, y + height - r);
    paint.lineTo(x, y + r);
    paint.quadraticCurveTo(x, y, x + r, y);
    paint.closePath();
  }

  function replayBar(paint, x, y, width, height, ratio, color, background = "rgba(255,255,255,0.12)") {
    replayRoundedRect(paint, x, y, width, height, height / 2);
    paint.fillStyle = background;
    paint.fill();
    const fillWidth = Math.max(0, Math.min(1, ratio)) * width;
    if (fillWidth <= 0) return;
    replayRoundedRect(paint, x, y, fillWidth, height, height / 2);
    paint.fillStyle = color;
    paint.fill();
  }

  function drawReplayAemeathMeters(paint, pilot, x, y, width, height) {
    const pipsWidth = width * 0.38;
    const gap = Math.min(3, pipsWidth / 12);
    const pip = (pipsWidth - 3 * gap) / 4;
    for (let i = 0; i < 4; i++) {
      replayBar(paint, x + i * (pip + gap), y, pip, height, i < pilot.tier ? 1 : 0, "#f3a5ce", "#535062");
    }
    const syncStart = pipsWidth + 2 * gap;
    replayBar(paint, x + syncStart, y, width - syncStart, height, pilot.sync / 100, "#81e7e0", "#354554");
  }

  function replaySpecialReadout(fighter) {
    const id = fighter.template.id;
    if (fighter.aemeath) {
      const pilot = fighter.aemeath;
      return `过载 ${pilot.tier}/4 · 同步率 ${Math.round(pilot.sync)}%`;
    }
    if (id === "kakarot-test") {
      return `死告 ${Math.round(fighter.specialEnergy)}/3${fighter.overclock > 0 ? ` · ${fighter.template.ability} ${fighter.overclock.toFixed(1)}s` : ""}`;
    }
    if (id === "anko-test") return `形态 ${fighter.horned ? "羊角" : "常态"} · 黑咩${fighter.horned ? "就绪" : "待命"}`;
    if (id === "01") {
      return `时序 ${Math.round(fighter.specialEnergy)}/3 · 范围 +${fighter.wandererRangeBonus.toFixed(1)} · 伤害 +${fighter.wandererDamageBonus}`;
    }
    if (id === "02") return `暗涌 ${Math.round(fighter.abyssEnergy)}/100${fighter.abyssForm ? " · 暗涌形态" : ""}`;
    if (id === "03") {
      const field = windFields.find((item) => item.owner === fighter);
      const windText = fighter.charge ? `${fighter.template.ability}蓄力 ${fighter.charge.timer.toFixed(1)}s` : field ? `风场 ${field.life.toFixed(1)}s` : "风场待机";
      return `${windText} · 护盾 ${Math.round(fighter.shield)}`;
    }
    if (id === "04") {
      const state = fighter.brantAirborneTimer > 0 ? "空中" : fighter.brantBigAnchorLock ? "落锚" : "巡航";
      return `船锚 ${Math.round(fighter.brantSpecialEnergy)}/100 · ${state}`;
    }
    if (id === "05") {
      const mirage = fighter.cantarellaMirageTimer > 0 ? ` · 蜃境 ${fighter.cantarellaMirageTimer.toFixed(1)}s` : "";
      const required = fighter.template.jellyDeathsToUnlock;
      return fighter.cantarellaJellyDeaths >= required
        ? `蜃境已解锁${mirage}`
        : `水母死亡 ${fighter.cantarellaJellyDeaths}/${required}`;
    }
    if (id === "06") {
      const plants = verinaPlants.filter((item) => item.owner === fighter).length;
      return `芽 ${plants}/${fighter.template.verinaSproutsForVine} · 芽愈 Lv.${fighter.verinaHealLevel}${hasVerinaVine(fighter) ? " · 藤蔓复苏" : ""}`;
    }
    if (id === "07") {
      const modeText = fighter.jinhsiEmpowered ? "强化" : "初始";
      const ultimate = fighter.jinhsiUltimateUnlocked ? " · 解放就绪" : "";
      return `龙刃层数 ${Math.round(fighter.specialEnergy)}/4 · ${modeText} ${fighter.jinhsiAttackCount}/4${ultimate}`;
    }
    if (id === "08") {
      const status = getAeroStatus(fighter);
      return `风息 ${Math.round(fighter.aeroWind)}/100${status ? ` · ${status}` : ""}`;
    }
    if (id === "09") {
      const barrier = heartBarriers.find((item) => item.owner === fighter);
      const bambooCount = heartBamboos.filter((item) => item.owner === fighter).length;
      const blueCount = heartBlueLines.filter((item) => item.owner === fighter).length;
      const lanternCount = heartLanterns.filter((item) => item.owner === fighter).length;
      const modeText = fighter.heartBarrierPending
        ? `分界蓄势 ${fighter.heartBarrierWindup.toFixed(1)}s`
        : barrier
          ? `屏障 ${barrier.life.toFixed(1)}s`
          : `技能 ${fighter.skillClock.toFixed(1)}s`;
      return `心阵 竹${bambooCount} 线${blueCount} 灯${lanternCount} · ${modeText}`;
    }
    if (id === "sigrika") {
      const total = fighter.template.sigrikaRuneTotal;
      return `符文 ${fighter.sigrikaRunes}/${total}${fighter.sigrikaAirborne ? " · 日灵庇佑" : ""}`;
    }
    return `特殊能量 ${Math.round(fighter.specialEnergy || 0)}`;
  }

  function replayFighterStatus(fighter) {
    const states = [];
    if (fighter.aemeath) states.push(aemeathActionText(fighter));
    if (fighter.shield > 0) states.push("护盾");
    if (fighter.overclock > 0) states.push(fighter.template.ability);
    if (fighter.horned) states.push(fighter.template.ability);
    if (fighter.abyssForm) states.push("暗涌形态");
    if (fighter.brantAirborneTimer > 0) states.push("空中");
    if (fighter.brantBigAnchorLock) states.push("落锚定身");
    if (fighter.cantarellaMirageTimer > 0) states.push("蜃境");
    if (fighter.jinhsiUltimatePhase === "airborne") states.push("腾空");
    if (fighter.vortexLockTimer > 0) states.push("时停");
    if (fighter.stunned > 0) states.push("眩晕");
    if (fighter.freeze > 0) states.push("冻结");
    if (fighter.cantarellaSlowTimer > 0) states.push("减速");
    if (fighter.cantarellaPoisonStacks > 0) states.push(`恐惧积累 ${fighter.cantarellaPoisonStacks} 层`);
    if (isCantarellaFeared(fighter)) states.push("恐惧");
    if (fighter.conductive && fighter.conductive.phase !== "normal") states.push(getConductiveStatus(fighter));
    if (fighter.aeroUltimateTimer > 0) states.push("飘渺无相");
    if (fighter.aeroAirTimer > 0) states.push("升空免疫");
    if (fighter.aeroDashTimer > 0) states.push(fighter.aeroUltimateTimer > 0 ? "无相突进" : "风迹突进");
    if (fighter.heartBarrierPending) states.push("分界蓄势");
    if (heartBarriers.some((item) => item.owner === fighter)) states.push("心界屏障");
    if (fighter.heartLanternSlowTimer > 0) states.push("踏月归心减速");
    return states.join(" · ") || "战斗中";
  }

  function drawReplayPortrait(paint, fighter, x, y, radius) {
    const portrait = battlePortrait(fighter);
    paint.save();
    if (fighter.aemeath?.form === "down") paint.filter = "grayscale(1)";
    paint.beginPath();
    paint.arc(x, y, radius, 0, Math.PI * 2);
    paint.clip();
    paint.fillStyle = "#dce6ee";
    paint.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    if (portrait?.complete && portrait.naturalWidth > 0) {
      drawCenteredPortrait(paint, portrait, x, y, radius);
    }
    paint.restore();
    paint.strokeStyle = colorWithAlpha(fighter.template.color, 0.9);
    paint.lineWidth = 2;
    paint.beginPath();
    paint.arc(x, y, radius, 0, Math.PI * 2);
    paint.stroke();
  }

  function drawReplaySideHud(paint, fighter, side) {
    const left = side === 0;
    const portraitX = left ? 32 : ARENA_SIZE - 32;
    const contentX = left ? 64 : 426;
    const contentRight = left ? 298 : 656;
    const hpRatio = fighter.hp / Math.max(1, fighter.maxHp);
    const hpColor = left ? "#ff9d38" : "#57aaca";
    paint.textBaseline = "middle";
    drawReplayPortrait(paint, fighter, portraitX, 57, 25);

    paint.font = "700 8px 'Microsoft YaHei'";
    paint.fillStyle = "#717b8e";
    paint.textAlign = "left";
    paint.fillText(left ? "左侧团子" : "右侧团子", contentX, 12);
    paint.font = "800 13px 'Microsoft YaHei'";
    paint.fillStyle = "#f3f1eb";
    paint.fillText(fighter.template.name, contentX, 29);
    paint.font = "800 11px 'Trebuchet MS'";
    paint.textAlign = "right";
    paint.fillStyle = "#d8dbe2";
    paint.fillText(`HP ${Math.ceil(fighter.hp)} / ${Math.ceil(fighter.maxHp)}`, contentRight, 29);

    replayBar(paint, contentX, 39, contentRight - contentX, 9, hpRatio, hpColor, "rgba(255,255,255,0.1)");
    if (fighter.aemeath) {
      drawReplayAemeathMeters(paint, fighter.aemeath, contentX, 52, contentRight - contentX, 5);
    } else {
      replayBar(paint, contentX, 52, contentRight - contentX, 4, fighterGaugePercent(fighter) / 100, "#ffd84d", "rgba(255,255,255,0.1)");
    }
    const hasSpecialBar = fighter.template.id === "07" || fighter.template.id === "08";
    if (fighter.template.id === "07") {
      replayBar(paint, contentX, 59, contentRight - contentX, 3, fighter.specialEnergy / 4, "#ffe39a", "rgba(255,255,255,0.08)");
    } else if (fighter.template.id === "08") {
      replayBar(paint, contentX, 59, contentRight - contentX, 3, fighter.aeroWind / 100, "#72efb5", "rgba(255,255,255,0.08)");
    }
    paint.textAlign = "left";
    paint.font = "700 8px 'Microsoft YaHei'";
    paint.fillStyle = "#aeb6c6";
    const resources = fighter.aemeath ? replaySpecialReadout(fighter) : `共鸣 ${Math.round(fighter.energy)}% · ${replaySpecialReadout(fighter)}`;
    paint.fillText(resources, contentX, hasSpecialBar ? 72 : 65);
    paint.fillStyle = colorWithAlpha(fighter.template.color, 0.94);
    paint.fillText(replayFighterStatus(fighter), contentX, hasSpecialBar ? 84 : 80);
  }

  function drawReplayFighterCard(paint, fighter, x, y, width, height, compact = false) {
    const padding = compact ? 9 : 12;
    const nameY = y + (compact ? 15 : 19);
    const hpRatio = fighter.hp / Math.max(1, fighter.maxHp);
    const energyRatio = fighterGaugePercent(fighter) / 100;
    paint.save();
    replayRoundedRect(paint, x, y, width, height, compact ? 9 : 11);
    paint.fillStyle = "rgba(5, 8, 15, 0.82)";
    paint.fill();
    paint.strokeStyle = colorWithAlpha(fighter.template.color, 0.74);
    paint.lineWidth = 1.3;
    paint.stroke();

    paint.fillStyle = "#f5f2e9";
    paint.font = `800 ${compact ? 10 : 14}px 'Microsoft YaHei'`;
    paint.textAlign = "left";
    paint.textBaseline = "middle";
    paint.fillText(fighter.template.name, x + padding, nameY);
    paint.textAlign = "right";
    paint.fillStyle = hpRatio <= 0.3 ? "#ff7b86" : "#ffffff";
    paint.fillText(`HP ${Math.ceil(fighter.hp)}/${Math.ceil(fighter.maxHp)}`, x + width - padding, nameY);

    const hpY = y + (compact ? 24 : 32);
    const barWidth = width - padding * 2;
    replayBar(paint, x + padding, hpY, barWidth, compact ? 5 : 8, hpRatio, hpRatio <= 0.3 ? "#ff6478" : "#78df94");
    const energyY = hpY + (compact ? 9 : 13);
    if (fighter.aemeath) {
      drawReplayAemeathMeters(paint, fighter.aemeath, x + padding, energyY, barWidth, compact ? 4 : 5);
    } else {
      replayBar(paint, x + padding, energyY, barWidth, compact ? 3 : 5, energyRatio, "#ffd84d");
    }

    paint.font = `700 ${compact ? 8 : 10}px 'Microsoft YaHei'`;
    paint.fillStyle = "#b9bfd0";
    paint.textAlign = "left";
    if (fighter.aemeath) {
      const prefix = compact ? `${aemeathActionText(fighter)} · ` : "";
      paint.fillText(prefix + replaySpecialReadout(fighter), x + padding, energyY + (compact ? 11 : 16), barWidth);
    } else {
      paint.fillText(`共鸣 ${Math.round(fighter.energy)}% · ${replaySpecialReadout(fighter)}`, x + padding, energyY + (compact ? 11 : 16));
    }
    if (!compact) {
      paint.fillStyle = colorWithAlpha(fighter.template.color, 0.92);
      paint.font = "700 9px 'Microsoft YaHei'";
      paint.fillText(replayFighterStatus(fighter), x + padding, y + height - 13);
    }
    paint.restore();
  }

  function drawVideoExportComposition(exportSettings) {
    const paint = replayCompositionCtx;
    const outputWidth = exportSettings?.width || VIDEO_EXPORT_WIDTH;
    const outputHeight = exportSettings?.height || VIDEO_EXPORT_HEIGHT;
    const fps = exportSettings?.fps || 60;
    if (replayCompositionCanvas.width !== outputWidth || replayCompositionCanvas.height !== outputHeight) {
      replayCompositionCanvas.width = outputWidth;
      replayCompositionCanvas.height = outputHeight;
    }
    paint.setTransform(1, 0, 0, 1, 0, 0);
    paint.clearRect(0, 0, outputWidth, outputHeight);
    const background = paint.createLinearGradient(0, 0, outputWidth, outputHeight);
    background.addColorStop(0, "#08111a");
    background.addColorStop(0.5, "#142330");
    background.addColorStop(1, "#080d14");
    paint.fillStyle = background;
    paint.fillRect(0, 0, outputWidth, outputHeight);

    const coverScale = Math.max(outputWidth / canvas.width, outputHeight / canvas.height);
    const coverWidth = canvas.width * coverScale;
    const coverHeight = canvas.height * coverScale;
    paint.save();
    paint.globalAlpha = 0.22;
    paint.drawImage(canvas, (outputWidth - coverWidth) / 2, (outputHeight - coverHeight) / 2, coverWidth, coverHeight);
    paint.restore();
    paint.fillStyle = "rgba(4, 9, 14, 0.52)";
    paint.fillRect(0, 0, outputWidth, outputHeight);

    const gameSize = outputHeight;
    const gameX = (outputWidth - gameSize) / 2;
    paint.save();
    paint.shadowColor = "rgba(0,0,0,0.62)";
    paint.shadowBlur = 38;
    paint.drawImage(canvas, gameX, 0, gameSize, gameSize);
    paint.restore();
    paint.strokeStyle = "rgba(117, 238, 232, 0.72)";
    paint.lineWidth = 3;
    paint.strokeRect(gameX + 2, 1, gameSize - 4, gameSize - 2);

    const drawExportFighter = (fighter, side) => {
      if (!fighter) return;
      const left = side === 0;
      const cardX = left ? 28 : outputWidth - 348;
      const cardWidth = 320;
      const centerX = cardX + cardWidth / 2;
      replayRoundedRect(paint, cardX, 96, cardWidth, 820, 28);
      paint.fillStyle = "rgba(7, 14, 22, 0.78)";
      paint.fill();
      paint.strokeStyle = colorWithAlpha(fighter.template.color, 0.62);
      paint.lineWidth = 2;
      paint.stroke();

      drawReplayPortrait(paint, fighter, centerX, 230, 82);
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillStyle = "#f5f1e7";
      paint.font = "900 28px 'Microsoft YaHei'";
      paint.fillText(fighter.template.name, centerX, 356);
      paint.fillStyle = colorWithAlpha(fighter.template.color, 0.95);
      paint.font = "800 14px 'Microsoft YaHei'";
      paint.fillText(left ? "PLAYER 01" : "PLAYER 02", centerX, 390);

      const barX = cardX + 28;
      const barWidth = cardWidth - 56;
      paint.textAlign = "left";
      paint.fillStyle = "#aebaca";
      paint.font = "700 13px 'Microsoft YaHei'";
      paint.fillText("生命", barX, 444);
      paint.textAlign = "right";
      paint.fillStyle = "#f2f5f8";
      paint.font = "800 12px 'Trebuchet MS'";
      paint.fillText(`${Math.ceil(fighter.hp)} / ${Math.ceil(fighter.maxHp)}`, cardX + cardWidth - 28, 444);
      replayBar(paint, barX, 462, barWidth, 12, fighter.hp / Math.max(1, fighter.maxHp), fighter.hp / Math.max(1, fighter.maxHp) <= 0.3 ? "#f06a72" : "#78dd95");
      paint.textAlign = "left";
      paint.fillStyle = "#aebaca";
      paint.font = "700 12px 'Microsoft YaHei'";
      if (fighter.aemeath) {
        paint.fillText(`过载 ${fighter.aemeath.tier}/4`, barX, 500);
        paint.fillText(`同步率 ${Math.round(fighter.aemeath.sync)}%`, barX + barWidth * 0.38 + 6, 500);
        drawReplayAemeathMeters(paint, fighter.aemeath, barX, 516, barWidth, 7);
      } else {
        paint.fillText("共鸣", barX, 500);
        replayBar(paint, barX, 516, barWidth, 7, fighterGaugePercent(fighter) / 100, "#ffd84d");
      }

      paint.fillStyle = colorWithAlpha(fighter.template.color, 0.96);
      paint.font = "800 14px 'Microsoft YaHei'";
      paint.fillText(fighter.template.ability, barX, 565);
      paint.fillStyle = "#bdc8d5";
      paint.font = "600 12px 'Microsoft YaHei'";
      const readout = replaySpecialReadout(fighter);
      const lines = [];
      let currentLine = "";
      readout.split(" ").forEach((part) => {
        const candidate = currentLine ? `${currentLine} ${part}` : part;
        if (paint.measureText(candidate).width > barWidth && currentLine) {
          lines.push(currentLine);
          currentLine = part;
        } else {
          currentLine = candidate;
        }
      });
      if (currentLine) lines.push(currentLine);
      lines.slice(0, 4).forEach((line, index) => paint.fillText(line, barX, 598 + index * 21));
      paint.fillStyle = "#7f8d9c";
      paint.font = "700 11px 'Microsoft YaHei'";
      paint.fillText(replayFighterStatus(fighter), barX, 710);
    };

    drawExportFighter(player, 0);
    drawExportFighter(enemy, 1);

    if (replayCountdownText && visualTime < replayCountdownUntil) {
      const remaining = clamp((replayCountdownUntil - visualTime) / 0.85, 0, 1);
      const scaleIn = 0.82 + Math.min(0.18, (1 - remaining) * 0.9);
      const isStart = replayCountdownText.includes("开撞");
      paint.save();
      paint.globalAlpha = Math.min(1, remaining * 2.4);
      paint.translate(gameX + gameSize / 2, gameSize / 2);
      paint.scale(scaleIn, scaleIn);
      paint.fillStyle = "rgba(5, 9, 14, 0.66)";
      paint.beginPath();
      paint.arc(0, 0, isStart ? 128 : 110, 0, Math.PI * 2);
      paint.fill();
      paint.strokeStyle = isStart ? "rgba(255, 216, 77, 0.92)" : "rgba(198, 246, 242, 0.76)";
      paint.lineWidth = 4;
      paint.shadowColor = isStart ? "#ffd84d" : "#78efeb";
      paint.shadowBlur = 24;
      paint.beginPath();
      paint.arc(0, 0, isStart ? 128 : 110, 0, Math.PI * 2);
      paint.stroke();
      paint.shadowBlur = 0;
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillStyle = isStart ? "#fff0a1" : "#f7fffe";
      paint.font = isStart ? "900 78px 'Microsoft YaHei'" : "900 132px 'Trebuchet MS'";
      paint.fillText(replayCountdownText, 0, 4);
      paint.restore();
    }

    paint.save();
    replayRoundedRect(paint, outputWidth / 2 - 86, 24, 172, 50, 25);
    paint.fillStyle = "rgba(4, 8, 13, 0.82)";
    paint.fill();
    paint.strokeStyle = "rgba(255, 216, 77, 0.42)";
    paint.lineWidth = 1.5;
    paint.stroke();
    paint.textAlign = "center";
    paint.textBaseline = "middle";
    paint.fillStyle = "#ffd84d";
    paint.font = "900 19px 'Trebuchet MS'";
    paint.fillText(`${score[0]} : ${score[1]}`, outputWidth / 2, 49);
    paint.fillStyle = "#a4afbd";
    paint.font = "700 11px 'Microsoft YaHei'";
    paint.fillText(`第 ${round} 局 · 录视频模式`, outputWidth / 2, 91);
    paint.fillStyle = "rgba(221, 231, 238, 0.72)";
    paint.font = "700 11px 'Trebuchet MS'";
    paint.fillText(`SOLARIS CLASH · 1920 × 1080 · ${fps} FPS`, outputWidth / 2, 1030);
    paint.restore();
  }

  function drawReplayComposition(exportSettings) {
    if (exportSettings) {
      drawVideoExportComposition(exportSettings);
      return;
    }
    const paint = replayCompositionCtx;
    const scale = canvas.height / ARENA_SIZE;
    const fighters = getActiveFighters();
    const multiColumns = Math.min(3, Math.max(1, fighters.length));
    const multiRows = Math.ceil(fighters.length / multiColumns);
    const cardGap = 7;
    const multiCardWidth = (ARENA_SIZE - 24 - cardGap * (multiColumns - 1)) / multiColumns;
    const multiCardHeight = 70;
    const statusHeight = mode === "multi"
      ? 48 + multiRows * multiCardHeight + Math.max(0, multiRows - 1) * cardGap + 10
      : 118;
    const outputWidth = canvas.width;
    const outputHeight = Math.round((ARENA_SIZE + statusHeight) * scale);
    if (replayCompositionCanvas.width !== outputWidth || replayCompositionCanvas.height !== outputHeight) {
      replayCompositionCanvas.width = outputWidth;
      replayCompositionCanvas.height = outputHeight;
    }
    paint.setTransform(scale, 0, 0, scale, 0, 0);
    paint.clearRect(0, 0, ARENA_SIZE, ARENA_SIZE + statusHeight);
    const backdrop = paint.createLinearGradient(0, 0, 0, statusHeight);
    backdrop.addColorStop(0, "#141a28");
    backdrop.addColorStop(1, "#080b12");
    paint.fillStyle = backdrop;
    paint.fillRect(0, 0, ARENA_SIZE, statusHeight);
    paint.save();

    if (mode === "multi") {
      paint.fillStyle = "#ffd84d";
      paint.font = "900 16px 'Microsoft YaHei'";
      paint.textAlign = "left";
      paint.textBaseline = "middle";
      paint.fillText("对局实时状态", 12, 20);
      paint.fillStyle = "#aeb5c5";
      paint.font = "700 9px 'Microsoft YaHei'";
      paint.fillText(`${fighters.length} 团混战`, 12, 36);
      paint.textAlign = "right";
      paint.fillStyle = "#f7f1dc";
      paint.font = "900 18px 'Trebuchet MS'";
      paint.fillText(`TIME ${Math.ceil(battleTimer)}`, ARENA_SIZE - 12, 22);
      fighters.forEach((fighter, index) => {
        const column = index % multiColumns;
        const row = Math.floor(index / multiColumns);
        const x = 12 + column * (multiCardWidth + cardGap);
        const y = 48 + row * (multiCardHeight + cardGap);
        drawReplayFighterCard(paint, fighter, x, y, multiCardWidth, multiCardHeight, true);
      });
    } else if (player && enemy) {
      drawReplaySideHud(paint, player, 0);
      drawReplaySideHud(paint, enemy, 1);
      paint.fillStyle = "#ffd84d";
      paint.font = "800 10px 'Microsoft YaHei'";
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillText(`第 ${round} 局`, 360, 13);
      paint.fillStyle = "#fff4c7";
      paint.font = "900 20px 'Trebuchet MS'";
      paint.fillText(`${score[0]} : ${score[1]}`, 360, 34);
      paint.fillStyle = "#9fa7b8";
      paint.font = "700 8px 'Microsoft YaHei'";
      paint.fillText(score[0] === WINNING_SCORE || score[1] === WINNING_SCORE ? "胜负已定" : "三局两胜", 360, 51);
    }
    paint.restore();
    paint.drawImage(canvas, 0, statusHeight, ARENA_SIZE, ARENA_SIZE);
    paint.strokeStyle = "rgba(255, 216, 77, 0.34)";
    paint.lineWidth = 1.5;
    paint.beginPath();
    paint.moveTo(0, statusHeight);
    paint.lineTo(ARENA_SIZE, statusHeight);
    paint.stroke();
    if (mode !== "multi" && player && enemy) {
      paint.save();
      replayRoundedRect(paint, 335, 66, 50, 43, 22);
      paint.fillStyle = "rgba(5, 7, 12, 0.94)";
      paint.fill();
      paint.strokeStyle = "rgba(255, 255, 255, 0.15)";
      paint.lineWidth = 1.2;
      paint.stroke();
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillStyle = "#ffd84d";
      paint.font = "700 7px 'Trebuchet MS'";
      paint.fillText("TIME", 360, 75);
      paint.fillStyle = "#ece8de";
      paint.font = "900 16px 'Trebuchet MS'";
      paint.fillText(String(Math.ceil(battleTimer)), 360, 94);
      paint.restore();
    }
    const announcement = dom.announcement.textContent?.trim();
    if (announcement && (announcementTimer > 0 || voicePauseActive)) {
      paint.save();
      paint.font = "800 9px 'Microsoft YaHei'";
      const textWidth = paint.measureText(announcement).width;
      const width = Math.min(300, textWidth + 34);
      const x = (ARENA_SIZE - width) / 2;
      const y = statusHeight + 38;
      replayRoundedRect(paint, x, y, width, 28, 14);
      paint.fillStyle = "rgba(5, 7, 12, 0.9)";
      paint.fill();
      paint.strokeStyle = "rgba(255, 255, 255, 0.14)";
      paint.stroke();
      paint.fillStyle = "#ece8de";
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillText(announcement, ARENA_SIZE / 2, y + 14);
      paint.restore();
    }
    if (visualTime < replayCountdownUntil && replayCountdownText) {
      const remaining = (replayCountdownUntil - visualTime) / 0.85;
      const scaleIn = 0.82 + Math.min(0.18, (1 - remaining) * 0.9);
      paint.save();
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.globalAlpha = Math.min(1, remaining * 2.4);
      paint.translate(ARENA_SIZE / 2, statusHeight + ARENA_SIZE / 2);
      paint.scale(scaleIn, scaleIn);
      paint.fillStyle = "rgba(7, 10, 17, 0.56)";
      paint.beginPath();
      paint.arc(0, 0, 78, 0, Math.PI * 2);
      paint.fill();
      paint.strokeStyle = "rgba(255, 216, 77, 0.72)";
      paint.lineWidth = 3;
      paint.shadowColor = "#ffd84d";
      paint.shadowBlur = 22;
      paint.stroke();
      paint.shadowBlur = 18;
      paint.fillStyle = "#fff8df";
      paint.font = replayCountdownText.length > 1 ? "900 38px 'Microsoft YaHei'" : "900 72px 'Trebuchet MS'";
      paint.fillText(replayCountdownText, 0, 2);
      paint.restore();
    }
  }

  function updateReplayCompositionFrame(session, force = false) {
    if (session.recorder.state !== "recording") return;
    const now = performance.now();
    if (!force && now + 1 < session.nextFrameAt) return;
    const interval = 1000 / (session.exportSettings?.fps || REPLAY_RENDER_FPS);
    // Keep the target cadence after a late paint, without queuing stale frames.
    const elapsed = Math.max(0, now - session.nextFrameAt);
    session.nextFrameAt += (1 + Math.floor((elapsed + 1) / interval)) * interval;
    drawReplayComposition(session.exportSettings);
    session.videoTrack.requestFrame?.();
  }

  function drawVoicePauseEffect() {
    if (!voicePauseActive || !activeVoiceEntry?.fighter) return;
    const fighter = activeVoiceEntry.fighter;
    const age = Math.max(0, visualTime - voiceEntryStartedAt);
    const entrance = Math.min(1, age / 0.22);
    const pulse = 1 + Math.sin(visualTime * 6.2) * 0.055;
    const radius = fighter.r + 24;
    ctx.save();
    ctx.fillStyle = `rgba(8, 7, 16, ${0.14 * entrance})`;
    ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);

    ctx.globalCompositeOperation = "lighter";
    const halo = ctx.createRadialGradient(fighter.x, fighter.y, 2, fighter.x, fighter.y, radius * 2.35);
    halo.addColorStop(0, colorWithAlpha("#fff4cf", entrance * 0.2));
    halo.addColorStop(0.34, colorWithAlpha(fighter.template.color, entrance * 0.16));
    halo.addColorStop(1, colorWithAlpha(fighter.template.color, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(fighter.x, fighter.y, radius * 2.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(fighter.x, fighter.y);
    ctx.strokeStyle = colorWithAlpha("#fff6d7", entrance * 0.82);
    ctx.lineWidth = 2.2;
    ctx.shadowColor = fighter.template.color;
    ctx.shadowBlur = 22;
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = -visualTime * 34;
    ctx.beginPath();
    ctx.arc(0, 0, radius * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 10; i += 1) {
      const angle = visualTime * 0.9 + (i / 10) * Math.PI * 2;
      const distance = radius + 8 + Math.sin(visualTime * 4.5 + i) * 5;
      const dotRadius = i % 2 ? 2.2 : 1.5;
      ctx.fillStyle = colorWithAlpha(i % 2 ? "#ffe9b0" : fighter.template.color, entrance * 0.86);
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * distance, Math.sin(angle) * distance, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = colorWithAlpha(fighter.template.color, entrance * 0.32);
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i += 1) {
      const start = -visualTime * (0.55 + i * 0.18) + i * 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * (0.88 + i * 0.2), start, start + Math.PI * 1.25);
      ctx.stroke();
    }

    ctx.fillStyle = colorWithAlpha("#fff8df", entrance * 0.72);
    ctx.font = "800 7px 'Trebuchet MS'";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VOICE LOCK", 0, -radius - 14);
    ctx.restore();
  }

  function createArenaGradients(paint = ctx) {
    const background = paint.createLinearGradient(0, 0, ARENA_SIZE, ARENA_SIZE);
    background.addColorStop(0, "#101724");
    background.addColorStop(0.52, "#0b1019");
    background.addColorStop(1, "#12121c");
    const glow = paint.createRadialGradient(360, 345, 20, 360, 345, 390);
    glow.addColorStop(0, "rgba(87, 105, 160, 0.15)");
    glow.addColorStop(0.55, "rgba(44, 54, 86, 0.035)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    const border = paint.createLinearGradient(BOUNDARY, BOUNDARY, ARENA_SIZE - BOUNDARY, ARENA_SIZE - BOUNDARY);
    border.addColorStop(0, "rgba(255, 216, 77, 0.24)");
    border.addColorStop(0.35, "rgba(255, 255, 255, 0.08)");
    border.addColorStop(0.7, "rgba(92, 232, 229, 0.14)");
    border.addColorStop(1, "rgba(255, 255, 255, 0.055)");
    return { background, glow, border };
  }

  // 四境战场。插画仅用作底层，格线与实际边界共用尺寸。旧地图仍走原有绘制函数。
  const regionArenas = new Map([
    ["mt20", { title: "乘霄山·龙庭", en: "MT. FIRMAMENT", image: "assets/arenas/firmament.webp", field: [30, 30, 369, 365], rim: "#ffde92", tint: "#0d2429", shade: 0.19 }],
    ["shore20", { title: "黑海岸·星蝶", en: "BLACK SHORES", image: "assets/arenas/shores.webp", field: [25, 25, 375, 375], rim: "#96ecff", tint: "#061329", shade: 0.12 }],
    ["ragunna20", { title: "拉古那·假面", en: "RAGUNNA", image: "assets/arenas/ragunna.webp", field: [30, 35, 371, 366], rim: "#ffd095", tint: "#1c1028", shade: 0.22 }],
    ["inferno20", { title: "焚焰海·余烬", en: "SEA OF FLAMES", image: "assets/arenas/embers.webp", field: [25, 25, 375, 375], rim: "#ff965f", tint: "#151221", shade: 0.12 }]
  ]);
  const regionFloors = new Map();

  function regionFloor(theme) {
    const cached = regionFloors.get(theme);
    if (cached) {
      regionFloors.delete(theme);
      regionFloors.set(theme, cached);
      return cached;
    }
    const image = new Image();
    // Retain the current artwork and one quick switch on larger devices.
    if (regionFloors.size >= (LOW_POWER_DEVICE ? 1 : 2)) {
      regionFloors.delete(regionFloors.keys().next().value);
    }
    regionFloors.set(theme, image);
    image.onload = () => {
      if (ARENA_THEME === theme && regionFloors.get(theme) === image) redrawArenaFloor();
    };
    image.onerror = () => {
      if (regionFloors.get(theme) === image) regionFloors.delete(theme);
    };
    image.src = canvasImageSource(regionArenas.get(theme).image);
    return image;
  }

  function syncArenaPoster() {
    const set = regionArenas.get(ARENA_THEME);
    dom.gameOverlay.dataset.arena = ARENA_THEME;
    if (set) {
      const src = regionFloor(ARENA_THEME).src;
      dom.gameOverlay.style.background = 'linear-gradient(0deg,#080e1bf7 0%,#080e1bbf 20%,#0c122443 52%,#0c12240a 85%),#131d31 url("' + src + '") center / cover';
      dom.overlayEyebrow.style.color = set.rim;
    } else {
      dom.gameOverlay.style.removeProperty("background");
      dom.overlayEyebrow.style.removeProperty("color");
    }
  }

  function drawRegionArena(paint, map) {
    const image = regionFloor(ARENA_THEME);
    const lo = BOUNDARY, hi = ARENA_SIZE - lo, size = hi - lo;
    paint.save();
    paint.fillStyle = map.tint;
    paint.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
    if (image.complete && image.naturalWidth) {
      // Match the illustrated floor edges to the actual bounds, in 400-unit art coordinates.
      const [x0, y0, x1, y1] = map.field;
      const sx = size / (x1 - x0), sy = size / (y1 - y0);
      paint.drawImage(image, lo - x0 * sx, lo - y0 * sy, 400 * sx, 400 * sy);
    }
    paint.fillStyle = colorWithAlpha(map.tint, map.shade);
    paint.fillRect(lo, lo, size, size);
    // Visual rhythm every five cells. No distance is inferred from painted tiles.
    for (let i = 1; i < MAP_SIZE; i++) {
      const major = i % 5 === 0, p = lo + i * CELL_SIZE;
      paint.beginPath();
      paint.moveTo(p, lo); paint.lineTo(p, hi);
      paint.moveTo(lo, p); paint.lineTo(hi, p);
      paint.lineWidth = major ? 1.05 : 0.68;
      paint.strokeStyle = major ? "rgba(242,248,255,0.22)" : "rgba(232,243,255,0.135)";
      paint.stroke();
    }
    paint.lineJoin = "miter";
    paint.strokeStyle = "#050b16ad"; paint.lineWidth = 3.5;
    paint.strokeRect(lo, lo, size, size);
    paint.strokeStyle = colorWithAlpha(map.rim, 0.8); paint.lineWidth = 1.25;
    paint.strokeRect(lo, lo, size, size);
    // Keep all ornamental corner and graduation marks on the non-playable side.
    paint.translate(ARENA_SIZE / 2, ARENA_SIZE / 2);
    const d = size / 2;
    for (let edge = 0; edge < 4; edge++) {
      paint.save(); paint.translate(-d, -d);
      paint.fillStyle = map.rim;
      for (let i = 1; i < MAP_SIZE; i++) {
        const p = i * CELL_SIZE;
        if (i % 5) paint.fillRect(p - 0.5, -4.5, 1, 3);
        else {
          paint.beginPath(); paint.moveTo(p, -1); paint.lineTo(p - 3, -5);
          paint.lineTo(p, -10); paint.lineTo(p + 3, -5); paint.closePath(); paint.fill();
        }
      }
      paint.beginPath(); paint.moveTo(-5, 27); paint.lineTo(-5, 0); paint.lineTo(0, -5); paint.lineTo(27, -5);
      paint.strokeStyle = map.rim; paint.lineWidth = 1.7; paint.stroke();
      paint.translate(-5, -5); paint.rotate(Math.PI / 4); paint.fillRect(-2.45, -2.45, 4.9, 4.9);
      paint.restore(); paint.rotate(Math.PI / 2);
    }
    paint.restore();
  }

  // Ambient animation stays near the edges, behind all combat indicators.
  // Motion depends on visualTime only. It consumes no battle RNG or particle slots.
  function drawRegionAmbience(paint, theme, t) {
    const scene = regionArenas.get(theme);
    if (!scene) return;
    const n = LOW_POWER_DEVICE ? 9 : 19, turn = Math.PI * 2;
    const {sin, cos} = Math;
    paint.save();
    for (let i = 0; i < n; i++) {
      const seed = (i + 1) * 2.39996, a = (t * (0.078 + 0.009 * (i % 5)) + i * 0.61803) % 1;
      const drift = 12 * sin(a * turn + seed), x = 35 + 650 * ((0.9327 + i * 0.381966) % 1);
      const left = i % 2 === 0, inset = 13 + 87 * (0.5 + 0.5 * sin(seed * 4.2)) + drift;
      const fade = sin(a * Math.PI);
      paint.save(); paint.globalAlpha = fade * 0.79;
      paint.fillStyle = scene.rim;
      if (theme === "mt20") {
        const offset = 23 + 102 * a + 19 * sin(seed + 4 * a);
        paint.translate(left ? offset : ARENA_SIZE - offset, x + 132 * (a - 0.5));
        paint.rotate(2.2 * sin(seed + a * turn) + 1.9 * a);
        const r = 4.3 + 2.5 * cos(seed);
        paint.scale(r * (0.75 + 0.25 * sin(9 * a)), r);
        paint.fillStyle = i % 2 ? "#ffca52" : "#ffe697";
        paint.beginPath(); paint.moveTo(0, 0.35);
        paint.quadraticCurveTo(-1.2, -0.36, -0.8, -0.77);
        paint.quadraticCurveTo(-0.28, -1.14, 0, -0.53);
        paint.quadraticCurveTo(0.45, -1.15, 0.86, -0.62);
        paint.quadraticCurveTo(1.1, -0.38, 0, 0.35);
        paint.fill(); paint.fillRect(-0.046, 0.25, 0.092, 0.55);
      } else if (theme === "shore20") {
        paint.translate(left ? inset : ARENA_SIZE - inset, x + 27 * sin(5 * a + seed));
        if (i % 3 === 0) {
          paint.rotate(seed * 0.3 + cos(5 * a)); paint.scale(0.25 + 0.75 * Math.abs(sin(5.7*t+seed)), 1);
          for (const s of [-1, 1]) {
            paint.beginPath(); paint.moveTo(0, 0);
            paint.quadraticCurveTo(2*s, -5, 7*s, -5.5);
            paint.quadraticCurveTo(7*s, -1.6, 3*s, 0.7);
            paint.quadraticCurveTo(5*s, 4.5, 1.5*s, 4);
            paint.closePath(); paint.fillStyle = s === 1 ? "#73c7ff" : "#b3eeff"; paint.fill();
          }
        } else {
          const r = 1 + 1.75 * (1 + sin(t * 2.2 + seed));
          paint.fillRect(-0.5, -r, 1, 2*r); paint.fillRect(-0.7*r, -0.5, 1.4*r, 1);
        }
      } else if (theme === "ragunna20") {
        paint.translate(x + 18 * sin(4*a + seed), left ? inset + 58*a : ARENA_SIZE - inset + 46*a);
        paint.rotate(t*1.6 + seed);
        paint.fillStyle = ["#ffe8ac", "#ec6681", "#97dbf4"][i%3];
        paint.scale(0.3 + 0.7*Math.abs(sin(t * 2 + seed)), 1);
        paint.fillRect(-1.7, -3, 3.4, 6);
      } else {
        const y = x - 130 * (a - 0.5);
        paint.translate(left ? inset : ARENA_SIZE - inset, y);
        paint.rotate(0.35 + 0.34 * sin(t + seed));
        paint.fillStyle = "#f0482566"; paint.fillRect(-1.85, -3, 3.7, 7.5);
        paint.fillStyle = i%3 ? "#ff9744" : "#ffe396";
        paint.fillRect(-0.75, -2, 1.5, 3.7 + 2.5*sin(seed));
      }
      paint.restore();
    }
    paint.restore();
  }

  function drawArena(paint = ctx) {
    const region = regionArenas.get(ARENA_THEME);
    if (region) {
      drawRegionArena(paint, region);
      return;
    }
    if (ARENA_THEME === "solaris") {
      drawSolarisArena(paint);
      return;
    }
    if (ARENA_THEME === "duel") {
      drawDuelArena(paint);
      return;
    }
    const { background, glow, border: borderGradient } = createArenaGradients(paint);
    paint.fillStyle = background;
    paint.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
    paint.fillStyle = glow;
    paint.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);

    paint.save();
    paint.lineWidth = 1;
    for (let cell = 0; cell <= MAP_SIZE; cell += 1) {
      const p = BOUNDARY + cell * CELL_SIZE;
      const major = cell % 5 === 0;
      paint.strokeStyle = major ? "rgba(143, 164, 218, 0.12)" : "rgba(132, 151, 198, 0.045)";
      paint.beginPath();
      paint.moveTo(p, BOUNDARY);
      paint.lineTo(p, ARENA_SIZE - BOUNDARY);
      paint.stroke();
      paint.beginPath();
      paint.moveTo(BOUNDARY, p);
      paint.lineTo(ARENA_SIZE - BOUNDARY, p);
      paint.stroke();
    }

    paint.fillStyle = "rgba(178, 193, 231, 0.2)";
    paint.font = "700 7px 'Trebuchet MS'";
    paint.textAlign = "left";
    paint.textBaseline = "bottom";
    for (let cell = 5; cell < MAP_SIZE; cell += 5) {
      paint.fillText(String(cell), BOUNDARY + cell * CELL_SIZE + 3, BOUNDARY - 4);
    }

    paint.fillStyle = "rgba(160, 177, 221, 0.05)";
    paint.font = "800 11px 'Trebuchet MS'";
    paint.textAlign = "center";
    paint.textBaseline = "middle";
    paint.fillText(`${MAP_SIZE} × ${MAP_SIZE} TACTICAL GRID`, ARENA_SIZE / 2, ARENA_SIZE / 2);
    paint.restore();

    paint.strokeStyle = borderGradient;
    paint.lineWidth = 2;
    paint.strokeRect(BOUNDARY, BOUNDARY, ARENA_SIZE - BOUNDARY * 2, ARENA_SIZE - BOUNDARY * 2);
    paint.strokeStyle = "rgba(255, 255, 255, 0.035)";
    paint.lineWidth = 1;
    paint.strokeRect(BOUNDARY + 7, BOUNDARY + 7, ARENA_SIZE - BOUNDARY * 2 - 14, ARENA_SIZE - BOUNDARY * 2 - 14);

    drawCornerMark(BOUNDARY + 16, BOUNDARY + 16, 1, 1, "#ffd84d", paint);
    drawCornerMark(ARENA_SIZE - BOUNDARY - 16, BOUNDARY + 16, -1, 1, "#5ce8e5", paint);
    drawCornerMark(BOUNDARY + 16, ARENA_SIZE - BOUNDARY - 16, 1, -1, "#5ce8e5", paint);
    drawCornerMark(ARENA_SIZE - BOUNDARY - 16, ARENA_SIZE - BOUNDARY - 16, -1, -1, "#ffd84d", paint);
  }

  function drawSolarisArena(paint) {
    const min = BOUNDARY;
    const max = ARENA_SIZE - BOUNDARY;
    paint.save();
    if (solarisArenaFloor.complete && solarisArenaFloor.naturalWidth) {
      paint.drawImage(solarisArenaFloor, 0, 0, ARENA_SIZE, ARENA_SIZE);
    } else {
      paint.fillStyle = "#192331";
      paint.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
      paint.fillStyle = "#283743";
      paint.fillRect(min, min, max - min, max - min);
    }

    // Keep cell distances readable underneath translucent attack effects.
    for (let cell = 1; cell < MAP_SIZE; cell += 1) {
      const pos = min + cell * CELL_SIZE;
      paint.lineWidth = cell % 5 === 0 ? 0.9 : 0.6;
      paint.strokeStyle = cell % 5 === 0 ? "rgba(179,209,222,0.1)" : "rgba(179,209,222,0.055)";
      paint.beginPath();
      paint.moveTo(pos, min);
      paint.lineTo(pos, max);
      paint.moveTo(min, pos);
      paint.lineTo(max, pos);
      paint.stroke();
    }
    // The inlaid line follows the square wall used for bounces and grapples.
    paint.lineWidth = 1.1;
    paint.strokeStyle = "rgba(151,210,213,0.34)";
    paint.strokeRect(min, min, max - min, max - min);
    paint.restore();
  }

  function drawDuelArena(paint) {
    const center = ARENA_SIZE / 2;
    const min = BOUNDARY;
    const max = ARENA_SIZE - BOUNDARY;
    const interior = max - min;
    paint.save();
    const backdrop = paint.createRadialGradient(center, center - 24, 60, center, center, ARENA_SIZE * 0.72);
    backdrop.addColorStop(0, "#201c16");
    backdrop.addColorStop(0.58, "#111116");
    backdrop.addColorStop(1, "#080a10");
    paint.fillStyle = backdrop;
    paint.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);

    paint.save();
    paint.beginPath();
    paint.rect(min, min, interior, interior);
    paint.clip();

    const stoneBase = paint.createRadialGradient(center, center - 30, 30, center, center, interior * 0.66);
    stoneBase.addColorStop(0, "#d5bc83");
    stoneBase.addColorStop(0.54, "#aa8c5d");
    stoneBase.addColorStop(0.78, "#5c4b36");
    stoneBase.addColorStop(1, "#1d2029");
    paint.fillStyle = stoneBase;
    paint.fillRect(min, min, interior, interior);

    for (let ring = 0; ring < 13; ring += 1) {
      const radius = 306 - ring * 12;
      paint.strokeStyle = ring % 2 ? "rgba(228,205,151,0.25)" : "rgba(65,50,38,0.48)";
      paint.lineWidth = ring % 2 ? 2.2 : 5.5;
      paint.beginPath();
      paint.arc(center, center, radius, 0, Math.PI * 2);
      paint.stroke();
    }

    paint.save();
    paint.globalCompositeOperation = "lighter";
    const arenaGlow = paint.createRadialGradient(center, center, 80, center, center, 292);
    arenaGlow.addColorStop(0, "rgba(255,230,160,0.2)");
    arenaGlow.addColorStop(0.58, "rgba(196,139,102,0.07)");
    arenaGlow.addColorStop(1, "rgba(104,82,160,0.03)");
    paint.fillStyle = arenaGlow;
    paint.beginPath();
    paint.arc(center, center, 300, 0, Math.PI * 2);
    paint.fill();
    paint.restore();

    const pathAngles = [Math.PI / 2, Math.PI, Math.PI * 3 / 2, 0];
    pathAngles.forEach((angle, index) => {
      paint.save();
      paint.translate(center, center);
      paint.rotate(angle);
      paint.fillStyle = index % 2
        ? "rgba(216,171,100,0.22)"
        : "rgba(102,222,228,0.13)";
      paint.beginPath();
      paint.moveTo(92, -27);
      paint.lineTo(294, -48);
      paint.lineTo(294, 48);
      paint.lineTo(92, 27);
      paint.closePath();
      paint.fill();
      paint.strokeStyle = index % 2 ? "rgba(255,128,211,0.56)" : "rgba(106,237,239,0.6)";
      paint.lineWidth = 2.2;
      paint.shadowColor = paint.strokeStyle;
      paint.shadowBlur = 13;
      paint.beginPath();
      paint.moveTo(100, -22);
      paint.lineTo(292, -42);
      paint.moveTo(100, 22);
      paint.lineTo(292, 42);
      paint.stroke();
      paint.shadowBlur = 0;
      paint.restore();
    });

    const outerRail = paint.createLinearGradient(center - 284, center, center + 284, center);
    outerRail.addColorStop(0, "rgba(89,229,237,0.78)");
    outerRail.addColorStop(0.48, "rgba(238,219,169,0.3)");
    outerRail.addColorStop(1, "rgba(255,109,203,0.76)");
    paint.strokeStyle = outerRail;
    paint.lineWidth = 4;
    paint.shadowColor = "#d5e8ff";
    paint.shadowBlur = 16;
    paint.beginPath();
    paint.arc(center, center, 272, 0, Math.PI * 2);
    paint.stroke();
    paint.shadowBlur = 0;

    const floor = paint.createRadialGradient(center - 36, center - 44, 12, center, center, 208);
    floor.addColorStop(0, "#ead6a1");
    floor.addColorStop(0.54, "#c9ad75");
    floor.addColorStop(1, "#8e7350");
    paint.fillStyle = floor;
    paint.beginPath();
    paint.arc(center, center, 207, 0, Math.PI * 2);
    paint.fill();
    paint.strokeStyle = "rgba(255,245,207,0.52)";
    paint.lineWidth = 2;
    paint.beginPath();
    paint.arc(center, center, 203, 0, Math.PI * 2);
    paint.stroke();

    paint.save();
    paint.translate(center, center);
    paint.strokeStyle = "rgba(108,76,33,0.55)";
    paint.lineWidth = 2;
    for (let ray = 0; ray < 16; ray += 1) {
      const angle = ray / 16 * Math.PI * 2;
      const inner = ray % 2 ? 54 : 72;
      const outer = 172;
      paint.beginPath();
      paint.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      paint.lineTo(Math.cos(angle + 0.09) * outer, Math.sin(angle + 0.09) * outer);
      paint.lineTo(Math.cos(angle - 0.09) * outer, Math.sin(angle - 0.09) * outer);
      paint.closePath();
      paint.stroke();
    }
    paint.strokeStyle = "rgba(107,78,40,0.72)";
    paint.lineWidth = 3;
    [72, 112, 146, 181].forEach((radius) => {
      paint.beginPath();
      paint.arc(0, 0, radius, 0, Math.PI * 2);
      paint.stroke();
    });
    paint.fillStyle = "rgba(116,84,42,0.72)";
    paint.beginPath();
    paint.arc(0, 0, 52, 0, Math.PI * 2);
    paint.fill();
    paint.strokeStyle = "rgba(255,238,189,0.72)";
    paint.lineWidth = 2;
    paint.beginPath();
    paint.arc(0, 0, 57, 0, Math.PI * 2);
    paint.stroke();
    paint.fillStyle = "rgba(91,50,126,0.9)";
    paint.beginPath();
    paint.arc(0, 0, 10, 0, Math.PI * 2);
    paint.fill();
    paint.restore();

    for (let side = 0; side < 8; side += 1) {
      const angle = side * Math.PI / 4 + Math.PI / 8;
      paint.fillStyle = side % 2 ? "rgba(241,204,128,0.16)" : "rgba(110,209,215,0.1)";
      paint.beginPath();
      paint.ellipse(
        center + Math.cos(angle) * 238,
        center + Math.sin(angle) * 238,
        38,
        13,
        angle + Math.PI / 2,
        0,
        Math.PI * 2
      );
      paint.fill();
    }

    paint.fillStyle = "rgba(9,10,16,0.7)";
    paint.strokeStyle = "rgba(255,219,139,0.58)";
    paint.lineWidth = 2;
    paint.fillRect(center - 94, min + 10, 188, 24);
    paint.strokeRect(center - 94, min + 10, 188, 24);
    paint.fillStyle = "rgba(255,226,161,0.8)";
    paint.font = "800 9px 'Microsoft YaHei'";
    paint.textAlign = "center";
    paint.textBaseline = "middle";
    paint.fillText("20 × 20 星穹决斗场", center, min + 22);

    paint.strokeStyle = "rgba(255,228,170,0.045)";
    paint.lineWidth = 1;
    for (let cell = 0; cell <= MAP_SIZE; cell += 1) {
      const point = BOUNDARY + cell * CELL_SIZE;
      const major = cell % 5 === 0;
      paint.strokeStyle = major ? "rgba(255,235,190,0.09)" : "rgba(255,235,190,0.025)";
      paint.beginPath();
      paint.moveTo(point, min);
      paint.lineTo(point, max);
      paint.moveTo(min, point);
      paint.lineTo(max, point);
      paint.stroke();
    }
    paint.restore();

    const frame = paint.createLinearGradient(min, min, max, max);
    frame.addColorStop(0, "rgba(255,220,139,0.78)");
    frame.addColorStop(0.32, "rgba(92,232,222,0.44)");
    frame.addColorStop(0.68, "rgba(255,122,213,0.44)");
    frame.addColorStop(1, "rgba(255,237,180,0.78)");
    paint.strokeStyle = frame;
    paint.lineWidth = 3;
    paint.strokeRect(min, min, interior, interior);
    paint.strokeStyle = "rgba(255,239,199,0.11)";
    paint.lineWidth = 1;
    paint.strokeRect(min + 7, min + 7, interior - 14, interior - 14);
    drawCornerMark(min + 16, min + 16, 1, 1, "#ffd88a", paint);
    drawCornerMark(max - 16, min + 16, -1, 1, "#6ce5e2", paint);
    drawCornerMark(min + 16, max - 16, 1, -1, "#6ce5e2", paint);
    drawCornerMark(max - 16, max - 16, -1, -1, "#ffd88a", paint);
    paint.restore();
  }

  function drawCornerMark(x, y, sx, sy, color, paint = ctx) {
    paint.save();
    paint.strokeStyle = color;
    paint.globalAlpha = 0.32;
    paint.lineWidth = 2;
    paint.beginPath();
    paint.moveTo(x, y + sy * 17);
    paint.lineTo(x, y);
    paint.lineTo(x + sx * 17, y);
    paint.stroke();
    paint.restore();
  }

  function drawTrails() {
    ctx.save();
    getActiveFighters().forEach((fighter) => {
      if (!fighter) return;
      if (fighter.template.id === "04" && (fighter.brantAirborneTimer > 0 || fighter.brantUltimateTimer > 0)) {
        brantVfx.wake(fighter);
        return;
      }
      if (fighter.conductive) voltVfx.trail(fighter);
      if (fighter.template.id === "02" && fighter.abyssForm && fighter.abyssHoming) {
        havocVfx.trail(fighter);
        return;
      }
      if (
        fighter.template.id === "kakarot-test"
        && fighter.overclock > 0
        && fighter.trail.length > 1
      ) {
        kakarotVfx.trail(fighter);
        const trailPoints = [...fighter.trail, { x: fighter.x, y: fighter.y, life: 1, maxLife: 1 }];
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowColor = "#b995ff";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        trailPoints.forEach((point, index) => {
          if (index === 0) {
            ctx.moveTo(point.x, point.y);
            return;
          }
          const previous = trailPoints[index - 1];
          const dx = point.x - previous.x;
          const dy = point.y - previous.y;
          const segmentLength = Math.hypot(dx, dy);
          if (segmentLength > CELL_SIZE * 5) {
            ctx.moveTo(point.x, point.y);
            return;
          }
          const nx = segmentLength > 0.1 ? -dy / segmentLength : 0;
          const ny = segmentLength > 0.1 ? dx / segmentLength : 0;
          for (let step = 1; step <= 2; step += 1) {
            const amount = step / 3;
            const flicker = Math.sin(visualTime * 22 + index * 1.9 + step * 2.4) * 4.5;
            ctx.lineTo(
              previous.x + dx * amount + nx * flicker,
              previous.y + dy * amount + ny * flicker
            );
          }
          ctx.lineTo(point.x, point.y);
        });
        ctx.strokeStyle = "rgba(148, 102, 255, 0.28)";
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = "rgba(216, 194, 255, 0.42)";
        ctx.lineWidth = 1.4;
        ctx.shadowBlur = 5;
        ctx.stroke();
        ctx.restore();
      }
      if (fighter.template.id === "08" && (fighter.aeroAirTimer > 0 || fighter.aeroDashTimer > 0 || fighter.aeroUltimateTimer > 0)) {
        aeroVfx.wake(fighter);
        return;
      }
      fighter.trail.forEach((point) => {
        const alpha = clamp(point.life / point.maxLife, 0, 1) * 0.15;
        ctx.fillStyle = colorWithAlpha(fighter.template.color, alpha);
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.r * (point.life / point.maxLife), 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.restore();
  }

  // 04 · 布兰特。所有运动取自原有事件、轨迹和倒计时，绘制不消耗对局随机数。
  const brantVfx = (() => {
    const pi = Math.PI, tau = 2 * pi, cos = Math.cos, sin = Math.sin;
    const unit = x => clamp(x, 0, 1), out = x => 1 - (1 - unit(x)) ** 3;
    const ink = "#15152f", purple = "#8f53ff", lilac = "#cca4ff", pink = "#ff66ac";
    const pearl = "#fff9ee", gold = "#ffd585", flame = "#ff864f", ice = "#8deaff";
    const tint = colorWithAlpha;
    function ramp(g, ...colors) {
      colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
      return g;
    }
    const linear = (x, y, u, v, ...colors) => ramp(ctx.createLinearGradient(x, y, u, v), ...colors);
    function line(c, w) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    function fill(c) {
      ctx.fillStyle = c;
      ctx.fill();
    }
    function path(...xy) {
      ctx.beginPath();
      ctx.moveTo(xy[0], xy[1]);
      for (let i = 2; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1]);
    }
    function oval(x, y, a, b, turn = 0, start = 0, end = tau) {
      ctx.beginPath();
      ctx.ellipse(x, y, a, b, turn, start, end);
    }
    function glow(x, y, r, c, a) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tint(c, a));
      g.addColorStop(0.45, tint(c, a * 0.44));
      g.addColorStop(1, tint(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function shard(x, y, a, l, w, c) {
      const u = cos(a), v = sin(a);
      path(x + l*u, y + l*v, x - w*v, y + w*u, x - l*u, y - l*v, x + w*v, y - w*u);
      fill(c);
    }
    // A concave four-point flare, repeated on the compass, the rope and the shot.
    const flare = new Path2D("M0 -1 Q.04 -.08 .72 0 Q.04 .08 0 1 Q-.04 .08 -.72 0 Q-.04 -.08 0 -1Z");
    function star(x, y, r, c = pearl, a = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(r, r);
      ctx.fillStyle = c;
      ctx.fill(flare);
      ctx.restore();
    }
    function crest(r, turn, c, inner) {
      ctx.save();
      ctx.rotate(turn);
      oval(0, 0, r * 0.69, r * 0.69);
      line(c, 1.25);
      for (let i = 0; i < 8; i++) {
        const d = i % 2 ? 0.54 * r : r;
        path(-d * 0.13, -d * 0.14, 0, -d, d * 0.13, -d * 0.14, 0, -d * 0.19);
        fill(c);
        path(0, -d, d * 0.13, -d * 0.14, 0, -d * 0.19);
        fill(inner);
        ctx.rotate(pi / 4);
      }
      ctx.restore();
    }
    // A curve with a thin leading edge and a wide coloured silk lining.
    function sweep(r, start, span, w, c, edge) {
      ctx.save();
      ctx.rotate(start);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, span);
      const segments = LOW_POWER_DEVICE ? 14 : 22;
      for (let i = segments; i >= 0; --i) {
        const v = i / segments, a = span * v, d = r - w * sin(pi * v) * (0.28 + v);
        ctx.lineTo(d * cos(a), d * sin(a));
      }
      fill(c);
      oval(0, 0, r, r, 0, 0.07 * span, span * 0.992);
      line(edge, 1.33);
      ctx.restore();
    }
    function sparks(n, p, distance, seed) {
      const k = 1 - p;
      const count = LOW_POWER_DEVICE ? Math.ceil(n / 2) : n;
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996 + seed, v = 0.57 + 0.42 * sin(i * 4.12 + 1.7);
        const d = distance * (0.18 + (0.5 + v * 0.52) * out(p));
        const x = cos(a) * d, y = sin(a) * d - 13 * p;
        if (i % 5 === 1) star(x, y, (4 + 9 * v) * k, i % 2 ? gold : pearl, a);
        else shard(x, y, a, k * (3 + v * 14), 0.5 + v * 1.3, [gold, lilac, pink, pearl][i % 4]);
      }
    }

    // The flukes, bevels and stock are separate so a lit edge survives at small scale.
    const bow = new Path2D("M-2 -5 Q31 -11 46 -41 L38 -41 L63 -69 L60 -30 L54 -35 Q43 -6 0 4Z");
    const bevel = new Path2D("M1 -1 Q38 -9 50 -39 L45 -42 L62 -67 L60 -30 L54 -35 Q43 -6 0 4Z");
    const fillet = new Path2D("M5 -3 Q38 -12 51 -38 L57 -34 L62 -65");
    const stock = new Path2D("M0 -113 L25 -117 L32 -114 L36 -120 L42 -113 L35 -106 L29 -109 L0 -105Z");
    function iron(scale, tilt, fire) {
      ctx.save();
      ctx.rotate(tilt);
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      const edge = linear(-6, 0, 7, 0, lilac, ink, "#594387", ink, gold);
      const steel = linear(2, -10, 62, -55, "#221647", "#4b397b", "#101730", "#26264d");
      const shine = linear(0, -4, 55, -51, pink, pearl, purple, "#5646a1");
      const tip = linear(0, -35, 45, -62, flame, lilac, gold);
      ctx.shadowColor = fire ? "#ff6598" : "#a171ff";
      ctx.shadowBlur = 13;
      path(0, 9, -10, -12, -5, -25, -6, -114, 0, -130, 6, -114, 5, -25, 10, -12, 0, 9);
      fill(edge); line(lilac, 1.3);
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        ctx.fillStyle = steel;
        ctx.strokeStyle = tip;
        ctx.lineWidth = 1.8;
        ctx.fill(bow); ctx.stroke(bow);
        ctx.shadowBlur = 0;
        ctx.fillStyle = shine; ctx.fill(bevel);
        ctx.strokeStyle = pearl; ctx.lineWidth = 1.07; ctx.stroke(fillet);
        ctx.fillStyle = steel; ctx.fill(stock);
        ctx.strokeStyle = gold; ctx.lineWidth = 1.15; ctx.stroke(stock);
        path(5, -109, 29, -113); line(lilac, 1.3);
        shard(35, -113, pi / 2, 4, 2.1, gold);
        for (let i = 0; i < 3; i++) shard(18+i*7, -8-i*3.65, -0.53, 2.35, 0.95, gold);
        ctx.restore();
      }
      ctx.shadowBlur = 0;
      oval(0, -133, 9.8, 9.8);
      line(ink, 6); line(gold, 1.55);
      path(0, -122, 0, -16); line("#9560f3", 3.7); line(pearl, 1);
      shard(0, -20, pi / 2, 16, 9, gold);
      shard(0, -20, pi / 2, 13.5, 7, ink);
      star(0, -20, 11, pearl);
      star(0, -110, 17, gold);
      ctx.restore();
    }

    function anchorWarning(a) {
      if (!a.owner || a.owner.hp <= 0) return;
      const big = a.kind === "big", t = a.owner.template;
      const rx = (big ? t.brantBigRadiusX : t.brantSmallRadiusX) * CELL_SIZE;
      const ry = (big ? t.brantBigRadiusY : t.brantSmallRadiusY) * CELL_SIZE;
      const p = unit(1 - a.timer / a.maxTimer);
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.save();
      ctx.rotate(a.angle);
      const rim = linear(-rx, 0, rx, 0, gold, pink, "#f8d4ff", pink, gold);
      oval(0, 0, rx, ry);
      fill(tint("#90286c", 0.11 + 0.13 * p)); line(tint(ink, 0.85), 4.6); line(rim, 2.2);
      ctx.setLineDash([3.5, 6]);
      ctx.lineDashOffset = -p * 13;
      oval(0, 0, rx - 5, ry - 5);
      line(tint("#ffe7e3", 0.7), 1);
      ctx.setLineDash([]);
      const k = 0.87 - 0.74 * p;
      oval(0, 0, rx*k, ry*k); line(tint(pink, 0.68), 1.4);
      for (let i = 0; i < 4; i++) {
        const x = cos(i * pi/2) * (rx - 1), y = sin(i * pi/2) * (ry - 1);
        shard(x, y, i*pi/2, 11, 5.5, ink);
        shard(x, y, i*pi/2, 9, 4.2, gold);
        shard(x, y, i*pi/2, 5, 2, pink);
      }
      crest(ry * 0.77, a.phase + p * 0.48, tint(gold, 0.46), tint(purple, 0.25));
      ctx.restore();
      // Tip arrives at the marked centre exactly as the original countdown expires.
      const size = big ? 1.16 : 0.77;
      const h = Math.min(a.y + 4, big ? 212 : 147) * (1 - p ** 1.8);
      const lean = -0.18 + 0.24 * (1 - p) + 0.07 * sin(a.phase) * (1 - p);
      ctx.translate(0, -h);
      ctx.save();
      ctx.rotate(lean);
      ctx.scale(size, size);
      path(0, -133, 0, -520); line(tint(purple, 0.67), 4); line(pearl, 1.4);
      for (let i = -3; i <= 3; i++) {
        const x = i * 17, y = -i * i * 4 - 17;
        const g = linear(x, y, x, y-156, tint(i % 2 ? pink : lilac, 0.65), tint(purple, 0));
        path(x-12, y, x+5, y-183, x+11, y);
        fill(g);
        path(x, y, x, y-109); line(g, 2);
      }
      ctx.restore();
      glow(0, -48 * size, size * 87, purple, 0.48);
      iron(size, lean, !big);
      star(0, 0, 14 + p*9, gold, 0.31);
      ctx.restore();
    }

    // The initial fracture sits on the floor. Fragments rise separately in screen space.
    function impact(e, p) {
      const x = e.radiusX, y = e.radiusY, big = e.brBig;
      const k = 1 - p, d = 0.14 + 0.86 * out(p * 1.83);
      ctx.save();
      ctx.rotate(e.angle);
      ctx.save();
      ctx.scale(1, y / x);
      glow(0, 0, x * 1.11, "#44127c", 0.79 * k);
      glow(0, 0, x * d, "#c077ff", 0.87 * k);
      for (let i = 0; i < 11; i++) {
        const a = (i + 0.11*sin(13*i)) * tau / 11;
        const l = (0.43 + 0.44 * (0.5 + 0.5*cos(i*4.64))) * x;
        ctx.save();
        ctx.rotate(a);
        path(0, 0, 0.42*l, 5, 0.51*l, -2, 0.72*l, 1, l, -9);
        line(tint(ink, k), 6.5);
        line(tint(i % 3 ? gold : pearl, k), 2.7);
        path(0.51*l, -2, 0.63*l, -12, 0.8*l, -15); line(tint(flame, k), 1.7);
        ctx.restore();
      }
      if (p < 0.58) {
        const ring = linear(-x, 0, x, 0, flame, pink, lilac, pearl, purple);
        ctx.globalAlpha *= unit((0.58 - p) * 4);
        oval(0, 0, x*d, x*d);
        line(tint(purple, 0.5), 14*k); line(ring, 5*k); line(pearl, 1.4);
        for (let i = 0; i < 5; i++) {
          sweep(x*d*0.99, tau*i/5 + p*0.46, 1.09, 15*k, ring, pearl);
        }
      }
      ctx.restore();
      ctx.globalAlpha *= k * unit((0.85-p) * 3);
      const flames = big ? 29 : 18;
      const count = LOW_POWER_DEVICE ? Math.ceil(flames / 2) : flames;
      for (let i = 0; i < count; i++) {
        const a = i * 2.4, v = 0.5 + 0.5*sin(i*6.93 + e.angle);
        const l = d * (0.63 + v*0.41);
        const u = x * l * cos(a), h = y * l * sin(a);
        ctx.save();
        ctx.translate(u, h);
        ctx.rotate(-e.angle + 0.43*cos(a+e.angle) + 0.2*sin(i));
        const b = (big ? 20 : 15) * (0.44 + v) * k;
        const height = (big ? 92 : 66) * (0.17 + 0.93*v) * sin(pi * Math.sqrt(p));
        const fire = linear(0, 3, 0, -height - 1, tint(purple, 0), tint(i % 4 ? lilac : flame, 0.86), tint(i%3 ? purple : pink, 0.04));
        path(-b, 0);
        ctx.bezierCurveTo(-b*0.33, -height*0.47, -b*0.49, -height*0.55, b*0.57, -height);
        ctx.quadraticCurveTo(b*0.2, -height*0.58, b*0.28, -height*0.41);
        ctx.lineTo(b*0.86, -height*0.69);
        ctx.quadraticCurveTo(b*0.37, -height*0.28, b, 0);
        fill(fire);
        path(-b*0.38, 0);
        ctx.quadraticCurveTo(0, -height*0.5, b*0.36, -height*0.67);
        line(fire, 3);
        shard(b*0.56, -height*0.73, -1.1, height*0.18, 1.24, i%4 ? lilac : gold);
        ctx.restore();
      }
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha *= k;
      glow(0, 0, x * 0.67 * k, pink, 0.56*k);
      const pulse = k ** 6;
      for (const a of [0.34, 2.15]) {
        shard(0, 0, a, x * pulse, 10 * pulse, "#ff9650");
        shard(0, 0, a, x * pulse, 4 * pulse, pearl);
      }
      sparks(big ? 30 : 17, p, y * 1.24, e.angle);
      ctx.restore();
      if (p < 0.49) {
        ctx.save();
        ctx.globalAlpha *= unit((0.49-p) * 6);
        ctx.translate(0, -out((p-0.24)*2.1)*85);
        iron(big ? 1.16 : 0.77, -0.18, !big);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha *= k * k;
      glow(0, -9, 60, flame, 0.5);
      star(0, -7, x * 0.34 * k ** 5, pearl, 1.08);
      ctx.restore();
    }

    function chest(b) {
      const img = summonPortraits.get("brant-chest");
      const t = visualTime, a = t * 2.8 + b.phase, r = b.r, h = sin(a) * 2.6;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.globalAlpha = b.life < 2 ? 0.59 + 0.3*sin(t * 12) : 1;
      glow(0, 0, r * 1.52, "#ff63b6", 0.32 + 0.11*sin(a));
      oval(0, r*0.42, r, r*0.46);
      fill(tint(ink, 0.66)); line(tint(purple, 0.91), 2.6);
      oval(0, r*0.42, r, r*0.46, 0, a, a + pi);
      line(gold, 1.32);
      const light = linear(0, 0, 0, -r*2.18, tint(gold, 0.56), tint(pink, 0.18), tint(pink, 0));
      path(-r*0.51, 4, -r*0.87, -r*2.22, r*0.87, -r*2.22, r*0.51, 4); fill(light);
      if (img?.complete && img.naturalWidth) {
        const w = r * 1.71, height = w * img.naturalHeight / img.naturalWidth;
        ctx.drawImage(img, -w/2, h-height*0.58, w, height);
      }
      for (let i = 0; i < 4; i++) {
        const age = (t * 0.81 + i/4 + b.phase) % 1;
        star(cos(i*3.7+b.phase) * r * 0.86, -r*(0.31+age*1.46), 5.6*sin(age*pi), i%2 ? pearl : gold, 0.2);
      }
      star(-r*0.42, h-r*0.49, 7+3*sin(a*2), pearl);
      ctx.restore();
    }

    function rope(f) {
      const t = visualTime, r = f.r, top = f.y - r - 5;
      const dx = clamp(-f.vx * 0.08, -40, 40) + 5*sin(t*2.8);
      ctx.save();
      ctx.translate(f.x, top);
      const length = Math.hypot(dx, top);
      ctx.rotate(Math.atan2(dx, top));
      path(0, 0, 0, -length);
      line(tint(ink, 0.84), 4.1); line(pink, 2.2); line("#ffe3f4", 0.86);
      for (let i = 0; i < 3; ++i) {
        const h = -length * ((t * 0.73 + i/3) % 1);
        star(0, h, 8 - i*2, i === 0 ? pearl : gold);
      }
      shard(0, -4, pi/2, 11, 5.5, gold);
      shard(0, -4, pi/2, 8, 3.4, ink);
      star(0, -4, 6, pearl);
      ctx.restore();
    }
    function world() {
      brantChests.forEach(chest);
      for (const f of getActiveFighters()) {
        if (f?.template.id === "04" && f.hp > 0 && f.brantAirborneTimer > 0) rope(f);
      }
      brantAnchors.forEach(anchorWarning);
    }

    function guard(f, r, t) {
      ctx.save();
      const size = r + 11 + 1.2*sin(5*t);
      const coat = linear(-size, -size, size, size, ice, purple, pink, gold);
      oval(0, 0, size, size); line(tint(ink, 0.83), 4); line(coat, 2);
      for (let i = 0; i < 4; ++i) {
        const a = i*pi/2 + 0.35 + sin(t*1.7)*0.19;
        sweep(size + 3, a+0.07, 1.43, 6.3, coat, tint(pearl, 0.89));
        const x = cos(a) * size, y = sin(a) * size;
        shard(x, y, a, 6.3, 4.3, gold); shard(x, y, a, 4.1, 2.5, ink);
      }
      ctx.restore();
    }
    function states(f, r, t) {
      const air = f.brantAirborneTimer, fast = f.brantUltimateTimer;
      if (air <= 0 && fast <= 0) return;
      ctx.save();
      if (air > 0) {
        const y = r + 10, pct = unit(air / f.template.brantAirborneDuration);
        const a = -0.11 + t*4;
        oval(0, y, r * 1.43, r*0.33, -0.09);
        line(tint(ink, 0.9), 4.2);
        oval(0, y, r * 1.43, r*0.33, -0.09, 0, pct*tau);
        line(linear(-r, y, r, y, purple, lilac, pearl, pink), 2.5);
        star(cos(a)*r*1.43, y+sin(a)*r*0.33-cos(a)*r*0.13, 6.5, pearl, 0.2);
        for (const s of [-1, 1]) {
          shard(s*r*1.41, r*0.71+sin(t*4)*4, pi/2 + s*0.24, 12, 1.5, lilac);
        }
      }
      if (fast > 0) {
        const p = unit(fast / f.template.ultimateDuration);
        ctx.rotate(Math.atan2(f.vy, f.vx) - clamp(f.tilt, -0.13, 0.13));
        const d = r + 16;
        for (const s of [-1,1]) {
          ctx.save(); ctx.scale(1, s);
          const c = linear(-r*1.9, 0, r*1.5, 0, tint(purple, 0), lilac, pink, gold);
          path(-r*1.95,d*0.66, r*0.32,d*0.98, r*1.26,d*0.47, r*0.46,d*0.73);
          fill(c);
          shard(r*0.8, d*0.73, -0.68, 9, 1.65, pearl);
          ctx.restore();
        }
        oval(0, 0, d, d, 0, -p*1.15, p*1.15); line(gold, 1.6);
        star(d, 0, 9 + sin(t*9)*2, pearl, 0.48);
      }
      ctx.restore();
    }

    // Stitch the existing movement samples into a wake. Never bridge a teleport.
    function wake(f) {
      const points = f.trail, n = points.length;
      if (!n || f.brantBigAnchorLock) return;
      const fast = f.brantUltimateTimer > 0, width = fast ? f.r * 0.94 : f.r*0.51;
      const limit = Math.max(54, getEffectiveMoveSpeed(f) * 0.118);
      ctx.save();
      ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        let prev = f;
        const rail = [];
        for (let i = n - 1; i >= 0; --i) {
          const q = points[i], dx = prev.x-q.x, dy = prev.y-q.y, len = Math.hypot(dx, dy);
          if (len > limit) break;
          if (len < 0.4) continue;
          const v = q.life/q.maxLife;
          const d = side * width * (0.52 + 0.44*v + 0.1*sin(6*v+visualTime*8));
          if (!rail.length) rail.push({ x: f.x - dy/len*d, y: f.y + dx/len*d, v: 1 });
          rail.push({ x: q.x - dy/len*d, y: q.y + dx/len*d, v });
          prev = q;
        }
        if (rail.length < 2) continue;
        const first = rail[0], last = rail[rail.length-1];
        const hue = side < 0 ? purple : pink;
        const silk = linear(first.x, first.y, last.x, last.y, hue, tint(hue, 0.51), tint(hue, 0));
        path(first.x, first.y);
        for (let i = 1; i < rail.length; ++i) {
          const a = rail[i], b = rail[i+1] || a;
          ctx.quadraticCurveTo(a.x, a.y, (a.x+b.x)/2, (a.y+b.y)/2);
          if (fast && i % 3 === 1) {
            ctx.save();
            ctx.globalAlpha *= a.v;
            star(a.x, a.y, 6*a.v, pearl, a.v);
            ctx.restore();
          }
        }
        line(silk, fast ? 12 : 6);
        line(linear(first.x, first.y, last.x, last.y, pearl, side<0 ? lilac : gold, tint(hue, 0)), fast ? 2.6 : 1.7);
      }
      ctx.restore();
    }

    // 船长狂想只强化自身。罗盘在起手位置亮起，速度流光随团子移动。
    function curtain(p) {
      const q = out(p * 1.63), k = unit((1-p)*2.5), r = 62 + 58*q;
      ctx.save();
      ctx.globalAlpha *= k;
      ctx.rotate(-0.32 + 0.21*p);
      glow(0, 0, r * 1.45, "#502798", 0.65);
      const mono = p > 0.21 && p < 0.284;
      const beam = linear(-r, 0, r, 0, tint(purple, 0.12), purple, pink, flame, tint(gold, 0.18));
      const sail = linear(-r, 0, r, 0, "#553bba", "#35196c", "#871c6a", "#f14778");
      ctx.save();
      ctx.scale(0.55+q*0.45, 0.65+q*0.35);
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        const y = sin(p * 6.7) * 14;
        path(9, 32);
        ctx.bezierCurveTo(45, 36, 95, 6+y, 131, -67+y);
        ctx.lineTo(95, -53+y);
        ctx.quadraticCurveTo(114, -79, 115, -101+y);
        ctx.bezierCurveTo(86, -72, 36, -77+y, 11, -40);
        ctx.closePath(); fill(mono ? ink : sail); line(mono ? pearl : gold, 1.4);
        path(23, 24);
        ctx.quadraticCurveTo(83, 5+y, 109, -92+y);
        ctx.quadraticCurveTo(57, -59+y, 46, -43);
        fill(mono ? pearl : tint(pink, 0.41));
        path(19, 25);
        ctx.quadraticCurveTo(55, 18+y, 99, -48+y); line(gold, 1.2);
        star(80, -41+y, 15, gold, 0.55);
        star(94, -53+y, 6, pearl, -0.12);
        ctx.restore();
      }
      ctx.restore();
      oval(0, 0, r*0.58, r*0.58);
      fill(mono ? pearl : tint(ink, 0.88)); line(mono ? ink : lilac, 2.1);
      crest(r * 1.01, -0.68 + q * 0.87, mono ? ink : gold, mono ? ink : "#c56698");
      for (let i = 0; i < 2; i++) {
        ctx.save();
        ctx.rotate(-0.11+i*0.32);
        ctx.scale(1, 0.35 + i*0.17);
        sweep(r * (1.2 + 0.09*i), p*2.1 + i*pi, 3.8, 32, beam, mono ? ink : pearl);
        ctx.restore();
      }
      if (!mono) {
        ctx.globalCompositeOperation = "lighter";
        for (const side of [-1, 1]) {
          const x = side * (26 + q*55);
          glow(x, 5 - 48*q, 64, side < 0 ? purple : pink, 0.49);
          star(x, 5 - 48*q, 12+sin(12*p)*6, pearl, side*0.3);
        }
      }
      sparks(32, p, r*1.25, -0.75);
      ctx.restore();
    }

    function thrust(e, p) {
      const r = e.range, k = 1 - p, q = out(p*2.7);
      ctx.rotate(e.angle);
      ctx.globalAlpha *= unit(k * 1.64);
      const wash = linear(-r, 0, r, 0, tint(purple, 0.12), "#6a3aa7", pink, gold);
      for (let i = 0; i < 2; ++i) {
        sweep(r * (0.87 + 0.13*q), -2.92 + i*pi + p*2.26, 2.82, r*0.21*k, wash, i ? lilac : pearl);
      }
      ctx.rotate(-0.09*k);
      ctx.save();
      ctx.scale(1, 0.42);
      ctx.rotate(-0.5);
      sweep(r * 1.04, p*3.7-1.2, 3.94, 7.5*k, wash, pearl);
      ctx.restore();
      for (let i = 0; i < 13; i++) {
        const a = pi*i/6.5 + p*1.53;
        const d = r * (0.76 + sin(i*4.68)*0.16);
        shard(d*cos(a), d*sin(a), a+1.79, (6+4*cos(i))*k, 1.3*k, i%3 ? lilac : gold);
      }
      const beam = linear(0, 0, r*1.21, 0, tint(purple, 0), purple, pink, pearl);
      path(-10, 1, r*0.62, -13*k, r*1.27, 0, r*0.53, 10*k); fill(beam);
      shard(r*0.62, 0, 0, 0.62*r, 2.1*k, pearl);
      star(r*(0.55+0.42*q), 0, 27*k, gold, 0.87);
      star(r*0.83, 0, 15*k, pearl, 0.19);
    }
    function muzzle(e, p) {
      ctx.rotate(e.brAngle);
      ctx.translate(e.brOffset, 0);
      ctx.globalAlpha *= (1-p) ** 1.65;
      glow(0, 0, 32, purple, 0.93);
      star(0, 0, 28, pearl, 0.75);
      shard(13, 0, 0, 31, 3, gold);
      for (let i = 0; i < 7; i++) {
        const a = i*0.38-1.14, d = 12 + (26+12*sin(i*3.95))*out(p);
        shard(cos(a)*d, sin(a)*d, a, 9*(1-p), 1.35, i%2 ? lilac : gold);
      }
    }
    function shot(b) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "source-over";
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      const l = Math.max(7, Math.min(67, Math.hypot(b.vx,b.vy) * (10 - b.life)));
      const g = linear(-l, 0, 5, 0, tint(purple, 0), purple, "#ef86ff", pearl);
      path(-l, 0, -8, -4, 7, 0, -8, 4); fill(g);
      glow(0, 0, 19, pink, 0.72);
      for (const s of [-1, 1]) {
        path(-l, -s*6);
        ctx.bezierCurveTo(-l*0.78, s*12, -l*0.29, -s*13, 0, 0);
        line(g, 1.55);
      }
      shard(-5, 0, 0, 13, 3.6, pearl);
      star(0, 0, 14, gold, 0.35);
      shard(-8, 0, 0, 21, 1.5, pearl);
      ctx.restore();
    }
    function mote(m) {
      ctx.save();
      ctx.translate(m.x, m.y);
      const p = m.life / m.maxLife;
      if (m.type === "brTrail") {
        ctx.globalAlpha *= 0.5;
        star(0, 0, 3.8*p, lilac, m.vx);
      } else {
        const n = Math.floor(m.size*10), r = m.size*(0.55 + 0.45*p);
        const c = [gold, lilac, pink, flame, pearl][n%5];
        if (n%4 === 0) star(0, 0, r*2.48, c, m.vx*0.01);
        else shard(0, 0, Math.atan2(m.vy, m.vx), r*2.33, r*0.47, c);
      }
      ctx.restore();
    }
    function other(e, p) {
      const k = 1 - p, q = out(p);
      ctx.globalAlpha *= k;
      if (e.brFx === "evade") {
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.rotate(-0.53);
          ctx.translate(0, s * (18+q*22));
          shard(-s*14, 0, 0, 67*k, 3, lilac);
          shard(-s*14, 0, 0, 45*k, 1.4, pearl);
          star(-s*40, 0, 17, gold);
          ctx.restore();
        }
      } else if (e.brFx === "break") {
        for (let i = 0; i < 12; ++i) {
          const a = i * tau/12, d = e.radius + (20+16*sin(i*4.4))*q;
          shard(cos(a)*d, sin(a)*d + p*p*24, a + 0.9 + p*2.2, 10*k, 3.6*k, i%3 ? lilac : gold);
        }
      } else if (e.brFx === "board") {
        for (let i = 0; i < 2; i++) {
          const r = e.fighter.r + 7 + 37*q;
          ctx.save();
          ctx.translate(0, 27 - q*(i?80:56));
          ctx.scale(1, 0.35);
          sweep(r, i*pi + 5*p, 4.65, 18, i ? purple : pink, pearl);
          ctx.restore();
        }
        sparks(12, p, 83, -0.68);
      } else {
        const gain = e.brFx === "guard", r = gain ? e.fighter.r + 10 : CELL_SIZE;
        crest(r*(gain ? 1.9-0.77*q : 0.64+q*1.04), 0.63*k, gold, purple);
        sparks(12, p, r*1.92, 0.8);
      }
    }
    function draw(e, p) {
      if (e.brFx === "guard" && (e.fighter.hp <= 0 || e.fighter.shield <= 0)) return;
      if (e.brFx === "board" && (e.fighter.hp <= 0 || e.fighter.brantAirborneTimer <= 0)) return;
      ctx.save();
      ctx.translate(e.fighter?.x ?? e.x, e.fighter?.y ?? e.y);
      if (e.brFx === "impact") impact(e, p);
      else if (e.brFx === "curtain") curtain(p);
      else if (e.brFx === "thrust") thrust(e, p);
      else if (e.brFx === "muzzle") muzzle(e, p);
      else other(e, p);
      ctx.restore();
    }
    function label(t, alpha) {
      const meter = t.text.endsWith(" 船锚"), shield = t.text.endsWith(" 护盾");
      const inset = ctx.measureText(t.text).width / 2 + 3;
      const x = clamp(t.x + t.drift * (1 - alpha), inset, ARENA_SIZE - inset);
      let y = Math.max(12, t.y - 6);
      if (shield) y = Math.max(52, t.y - 17);
      if (meter) y = t.brLabel === "anchor" ? Math.max(12, t.y - 77) : Math.max(32, t.y - 41);
      ctx.save();
      ctx.strokeStyle = "#251632";
      ctx.lineJoin = "round";
      ctx.lineWidth = 3;
      ctx.strokeText(t.text, x, y);
      ctx.fillStyle = meter ? gold : shield ? ice : t.text === "闪避" ? pearl : "#ffc6e4";
      ctx.fillText(t.text, x, y);
      ctx.restore();
    }
    return { world, states, guard, wake, shot, mote, draw, label };
  })();

  // 06 · 维里奈。装饰用已有的帧时钟和特效寿命驱动，不取用战斗随机数。
  const verinaVfx = (() => {
    const pi = Math.PI, tau = 2*pi, sin = Math.sin, cos = Math.cos;
    const unit = u => clamp(u, 0, 1), out = u => 1 - (1 - unit(u)) ** 3;
    const green = "#39d59a", mint = "#91ffdb", pearl = "#f8ffec", lime = "#ddfa83";
    const gold = "#ffdc75", pink = "#ffbbd3", jade = "#168c68", deep = "#083c39";
    const tint = colorWithAlpha;
    const lastHeal = new WeakMap(), lastResponse = new WeakMap(), hits = new Map();
    const growing = new Map();
    // A cluster of 0.05 s ticks shares one animation. Full HP can still trigger a hit.
    function touch(records, key) {
      const old = records.get(key);
      if (!old || visualTime - old.end > 0.32) records.set(key, { start: visualTime, end: visualTime });
      else old.end = visualTime;
    }
    function healed(f) { touch(lastHeal, f); }
    function reacted(owner, target) {
      touch(lastResponse, owner);
      touch(hits, target);
    }
    function reset() { hits.clear(); growing.clear(); }
    function light(record) {
      return record ? unit(1 - (visualTime - record.end) / 0.34) : 0;
    }
    function paint(c) { ctx.fillStyle = c; ctx.fill(); }
    function stroke(c, w) {
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.stroke();
    }
    function arc(x, y, rx, ry, angle = 0, a = 0, b = tau) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, a, b);
    }
    function start(x, y) { ctx.beginPath(); ctx.moveTo(x, y); }
    function ramp(x, y, u, v, ...colors) {
      const g = ctx.createLinearGradient(x,y,u,v);
      colors.forEach((c,i) => g.addColorStop(i/(colors.length-1), c));
      return g;
    }
    function glow(x, y, r, c, a) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tint(c, a));
      g.addColorStop(0.38, tint(c, a*0.47));
      g.addColorStop(1, tint(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x-r, y-r, 2*r, 2*r);
    }
    const glint = new Path2D("M0 -1 Q.05 -.06 .79 0 Q.05 .06 0 1 Q-.05 .06 -.79 0 Q-.05 -.06 0 -1Z");
    const blade = new Path2D("M0 0 Q-4 -10 4 -19 Q3 -9 0 0Z");
    const leaflet = new Path2D("M0 0 C-2 -10 4 -16 16 -20 C15 -9 13 -1 0 0Z");
    const facet = new Path2D("M0 0 Q6 -5 16 -20 Q14 -2 0 0Z");
    const petal = new Path2D("M0 1 C-2.9 -.7 -4.5 -5.5 -2.6 -8.4 Q-.5 -10 0 -11 Q1.8 -9 3 -8.3 C4.5 -5.5 3 -.8 0 1Z");
    const floret = new Path2D();
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5;
      floret.addPath(petal, { a:cos(a), b:sin(a), c:-sin(a), d:cos(a), e:0, f:0 });
    }
    function mark(shape, x, y, a, w, h, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(w, h);
      ctx.fillStyle = c;
      ctx.fill(shape);
      ctx.restore();
    }
    function star(x, y, r, c = pearl, a = 0) {
      mark(glint, x, y, a, r, r, c);
    }
    function leaf(x, y, angle, size, base = jade, edge = mint) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(size, size);
      ctx.fillStyle = base;
      ctx.fill(leaflet);
      ctx.fillStyle = edge;
      ctx.fill(facet);
      if (size > 0.58) {
        start(0, 0); ctx.quadraticCurveTo(9, -10, 15, -19);
        stroke(tint(pearl, 0.82), 0.85);
        start(6, -7); ctx.lineTo(6, -13);
        ctx.moveTo(9,-11); ctx.lineTo(13,-12);
        stroke(tint(pearl, 0.55), 0.69);
      }
      ctx.restore();
    }
    function flower(x, y, r, a, c = pearl) {
      mark(floret, x, y, a, r/11, r/11, c);
      arc(x, y, r*0.25, r*0.25);
      paint(gold);
    }
    function motes(n, r, t, phase) {
      for (let i = 0; i < n; i++) {
        const age = (t*0.58 + i*0.618 + phase) % 1;
        const a = phase + i*2.4 + age*0.55;
        const d = r * (0.49 + 0.42*sin(i*7.3 + phase));
        const x = cos(a)*d, y = sin(a)*d - r*0.42*age;
        const v = sin(pi*age);
        if (i%3 === 0) star(x,y, v*5.2, i%2 ? gold : pearl, a);
        else {
          arc(x, y, 1.45*v, 1.45*v);
          paint(i%2 ? mint : lime);
        }
      }
    }
    function seedling(t, amount) {
      ctx.save();
      ctx.translate(0, 5);
      ctx.scale(amount, amount);
      const sway = 1.8*sin(t);
      arc(0, 1, 12, 3); paint(tint(deep, 0.73));
      start(0, 2); ctx.quadraticCurveTo(-2, -9, sway, -21);
      stroke(deep, 4.3); stroke(lime, 2.2);
      leaf(-1,-6,-1.85+0.08*sin(t),0.83,"#269b70","#b8ee65");
      leaf(-1,-10,0.22+0.09*cos(t),0.9,"#5abf69","#e6ff8b");
      leaf(0,0,-0.04,0.44,jade,green);
      leaf(0,0,-2.14,0.47,jade,green);
      glow(sway,-21,12,lime,0.66);
      star(sway,-21,5.3+1.7*sin(t*1.6),pearl,0.16);
      ctx.restore();
    }
    function title(text,y,c) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 9px sans-serif";
      ctx.lineWidth = 2.7;
      ctx.strokeStyle = deep;
      ctx.strokeText(text,0,y);
      ctx.fillStyle = c;
      ctx.fillText(text,0,y);
      ctx.restore();
    }
    function sprout(b, growth, sparse) {
      const r = b.radius, t = visualTime, f = b.owner;
      const inside = state === "playing" && f.verinaHealLevel > 0 && b.vortexLockTimer <= 0
        && Math.hypot(f.x - b.x, f.y - b.y) <= r + f.r;
      const clock = t*1.79 + b.phase;
      ctx.save();
      ctx.translate(b.x, b.y);
      // Keep the radius fixed. The existing contact check also includes the character's radius.
      if (!sparse || inside) glow(0, 0, r, inside ? green : "#80f5ba", inside ? 0.28 : 0.105);
      arc(0,0,r,r);
      paint(tint("#175346", inside ? 0.22 : 0.1));
      stroke(tint(deep, 0.58), 2.6);
      stroke(tint(inside ? mint : "#a6ed9f", inside ? 0.97 : 0.54), inside ? 1.69 : 1.08);
      const spin = b.phase + t * (inside ? 0.54 : 0.15);
      if (!sparse || inside) {
        for (let i = 0; i < 3; i++) {
          const a = spin + i*tau/3;
          arc(0, 0, r-3.6, r-3.6, 0, a+0.11, a+1.67);
          stroke(tint(inside ? pearl : mint, inside ? 0.78 : 0.29), 0.93);
          const x = (r-1.6)*cos(a), y = (r-1.6)*sin(a);
          if (inside) flower(x, y, 4.7, a, i===1? pink:pearl);
          else leaf(x,y,a-0.87,0.35,jade,lime);
        }
        motes(inside ? 9 : 4, r*0.92, t, b.phase);
      }
      seedling(clock, growth * Math.min(1, r/58));
      title("芽", 15, inside ? pearl : "#cdffb3");
      ctx.restore();
    }
    // Grow curved stems from the centre, with leaves following a travelling node.
    function tendril(length, turn, h, q, energy, seed, sparse) {
      ctx.save();
      ctx.rotate(turn);
      const point = u => [length*u, h*(sin(u*5.6) - u*0.38)];
      const count = sparse ? 11 : 21;
      start(0, 0);
      for (let j = 1; j <= count; j++) ctx.lineTo(...point(q*j/count));
      stroke(tint(deep,0.82), 5.3);
      stroke(ramp(0,0,length,0, jade,green,energy>0.12?lime:mint), 2.65);
      stroke(tint(pearl,0.5), 0.74);
      for (let i = 0; i < (sparse ? 2 : 4); i++) {
        const u = 0.28 + i*(sparse ? 0.36 : 0.18);
        if (u > q) break;
        const [x,y] = point(u);
        const a = Math.atan2(h*(5.6*cos(u*5.6)-0.38),length);
        const d = unit((q-u)*9) * (0.43 + 0.18*sin(i*2.4+seed));
        leaf(x,y,a + (i%2 ? 1.72 : 0.03),d, jade, i%2 ? "#91e89b":mint);
      }
      if (q > 0.12) {
        const [x,y] = point(q);
        if (q < 1 || energy > 0.1) star(x,y,6.5 + 4*energy,pearl);
        if (q > 0.85) flower(x,y,5.6*unit((q-0.85)*7),turn,seed%2 ? pearl : pink);
      }
      if (energy > 0 && !sparse) {
        const [x,y] = point(((visualTime*1.48 + seed*0.29)%1)*q);
        star(x,y,energy*9,gold,turn);
      }
      ctx.restore();
    }
    function vine(b, q, sparse) {
      const t = visualTime, energy = light(lastResponse.get(b.owner));
      const scale = Math.min(1, CELL_SIZE/27), n = sparse ? 5 : 7;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      glow(0,0,165*scale,green,0.18+0.17*energy);
      for (let j = 0; j < n; j++) {
        const a = b.phase + tau*j/n + 0.07*sin(1.6*t+j);
        const l = (128 + 43*sin(1.96*j) + 8*sin(t+j))*scale;
        const h = (16 + 6*sin(1.37*t+j*2.4))*scale;
        tendril(l, a, h, out(q*(1.35+0.23*cos(j))), energy,j,sparse);
      }
      const s = (0.37 + 0.63*out(q*1.96))*scale;
      ctx.scale(s,s);
      for (let i = 0; i < 5; ++i) {
        const a = i*tau/5+t*0.092;
        leaf(4*cos(a),4*sin(a),a+0.65,1.48,deep,"#2ab689");
        arc(0,0,36,22,a,0.35,2.92); stroke(tint(mint,0.65),1.4);
      }
      glow(0,0,54,lime,0.42+energy*0.38);
      flower(0,0,29+1.56*sin(t*2.3),t*0.092, "#dfffe4");
      flower(0,0,17,t*0.092 + 0.61,"#98ed9e");
      star(0,0,13+energy*9,pearl,0.25);
      motes(sparse ? 5 : 13,78,t,b.phase);
      title("藤",36,pearl);
      ctx.restore();
    }

    // 星星花：五束交叠的透光叶脉，尖端合为一枚亮叶。
    function starlily(x, y, size, angle, open, main) {
      if (open <= 0) return;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale(size, size);
      const length = 0.34 + 0.66*open;
      glow(0,0,86,main ? green : "#d6bf77",0.43);
      const silk = ramp(0,0,0,-64,"#ecffce", mint, pearl);
      for (let i = 0; i < 5; ++i) {
        ctx.save();
        ctx.scale(0.23+0.77*open,length);
        start(0,0);
        ctx.bezierCurveTo(-20,-18,-13,-41,0,-63);
        ctx.bezierCurveTo(13,-41,20,-18,0,0);
        paint(tint(main ? mint : lime,0.12));
        stroke(main ? silk : pearl,1.45);
        for (const s of [-1,1]) {
          start(s*10,4);
          ctx.bezierCurveTo(-s*18,-12,-s*2,-39,0,-56);
          stroke(tint(pearl,0.89),0.79);
          start(s*2,-2);
          ctx.quadraticCurveTo(s*19,-15,s*6,-47);
          stroke(tint(mint,0.66),0.94);
        }
        start(0,-38);
        ctx.quadraticCurveTo(-8,-49,0,-64);
        ctx.quadraticCurveTo(8,-49,0,-38);
        paint(main ? pearl : "#fff5c6");
        start(0,-42); ctx.lineTo(0,-59); stroke(main ? mint : gold,1);
        if (main) {
          star(0,-65,4.2,pearl);
          star(7,-32,2.7,pearl,0.63);
        }
        ctx.restore();
        ctx.rotate(tau/5);
      }
      ctx.globalCompositeOperation = "lighter";
      glow(0,0,25,mint,0.68);
      star(0,0,20,pearl,0.28);
      star(0,0,16,gold,-0.39);
      ctx.restore();
    }

    // A planted skirt of grasses at the cast position. Blossoms follow, then lift away.
    function meadow(p, radius) {
      const unfold = out(p*3.6), fade = unit((1-p)*3.2);
      const r = radius*(0.4 + 0.6*unfold);
      const n = LOW_POWER_DEVICE ? 38 : 72;
      ctx.save();
      ctx.globalAlpha *= fade*0.92;
      const g = ramp(-r,0,r,0,tint(mint,0.16),green,pearl,mint,tint(mint,0.12));
      arc(0, 13, r, r*0.39);
      paint(tint("#1b8566",0.19)); stroke(g,1.7);
      arc(0, 13, r*1.04,r*0.414,0,p*2.3,p*2.3+4.25);
      stroke(tint(pearl,0.74),1.25);
      for (let i = 0; i < n; ++i) {
        const a = i*2.4, v = 0.5+0.5*sin(3.72*i);
        const d = r*(0.69+0.31*v), x = cos(a)*d, y = 13+sin(a)*d*0.39;
        if (Math.abs(x) < 40 && y < 43) continue;
        const u = out((p-v*0.085)*4.8);
        const h = u*(0.39+1.65*(0.5+0.5*cos(4.3*i)));
        const turn = 0.39*cos(a)+0.12*sin(i+p*9);
        mark(blade,x,y,turn,1.03,h,i%4 ? "#39dc9f":mint);
        mark(blade,x-3,y,turn-0.56,0.63,h*0.76,i%3 ? "#8dfdcc":lime);
        if (i%2 === 0 || (LOW_POWER_DEVICE && i%3 === 0)) {
          const f = unit((p - 0.06 - v*0.08)*7);
          const cx = x+18*h*sin(turn+0.15), cy = y-17*h*cos(turn);
          flower(cx,cy, f*(3.4 + v*3.7),a + p, [pearl, gold, pink, pearl, lime][i%5]);
        }
      }
      ctx.restore();
    }
    function garden(e,p) {
      const turn = e.y < 170 ? 1 : -1;
      const reach = unit((p-0.026)*5.2), open = out((p-0.11)*3.9);
      const base = clamp(e.x,136,ARENA_SIZE-136)-e.x;
      const x = base * out(reach), y = turn*(20 + 93*out(reach) + 13*p);
      const fade = unit((1-p)*3.4), fan = out((p-0.175)*4);
      ctx.save();
      ctx.globalAlpha *= fade;
      glow(0,0,185+41*open,"#37eaa5",0.32);
      meadow(p,154);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ray = ramp(0,0,x,y, tint(green,0.12), mint,pearl);
      start(0,0); ctx.quadraticCurveTo(0,y*0.7,x,y);
      stroke(tint(mint,0.13),11); stroke(tint(mint,0.34),4); stroke(ray,1.55);
      for (let i = 0; i < 4; i++) {
        const v = (p*2.6 + i*0.25)%1;
        star(x*v*v,y*(1.4*v-0.4*v*v),7*sin(pi*v),pearl,p);
      }
      if (reach > 0.1) {
        glow(x,y,45,mint,0.36);
        star(x,y,14 + 8*sin(pi*p),pearl);
      }
      ctx.restore();
      const w = 86*fan, h = -turn*32*fan;
      for (const s of [-1,1]) {
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(s,1);
        start(0,0); ctx.bezierCurveTo(41*fan,h*1.29,62*fan,h*0.32,w,h);
        stroke(tint(mint,0.69*fan),1.1);
        const dust = LOW_POWER_DEVICE ? 26 : 54;
        for (let i=0; i<dust; ++i) {
          const v = (p*0.87 + i*0.618)%1, d = 145*v*fan;
          const py = -turn*(35*v+sin(v*pi)*12)+sin(i*7.9+p*11)*(4+v*12);
          const m = sin(pi*v)*fan;
          arc(d,py,m*(i%3?0.74:1.21),m*(i%3?0.74:1.21));
          paint(i%2?pearl:gold);
        }
        ctx.restore();
        starlily(x+s*w,y+h,0.51*fan, pi + s*(0.51-0.18*p),fan,false);
      }
      starlily(x,y,0.83 + open*0.26,pi + 0.1*sin(p*6),open,true);
      for (let i=0; i<(LOW_POWER_DEVICE?10:19); ++i) {
        const v = unit((p-0.05-0.16*sin(i*8.41))*1.19), k = sin(pi*v);
        const dx = (63+83*cos(i*3.9))*(i%2?1:-1) + 24*sin(v*5+i);
        const dy = 31-(82+77*(1+sin(i*5.9)))*v;
        if (i%3) star(dx,dy,5.6*k,pearl,i+p);
        else flower(dx,dy,6.3*k,i+p*3,i%2?pink:gold);
      }
      ctx.restore();
    }
    function wake(e,p) {
      // Project light across the ground, without drawing a damage boundary.
      const r = 45+215*out(p), intensity = sin(pi*p);
      ctx.save();
      ctx.globalAlpha *= intensity;
      for (let i=0; i<(LOW_POWER_DEVICE ? 8 : 16); ++i) {
        ctx.save();
        ctx.rotate(i*2.4 + 0.09*p);
        const x = r*(0.5 + 0.45*sin(i*17.5));
        start(x,0); ctx.quadraticCurveTo(x*0.46,11,14,0);
        stroke(ramp(14,0,x,0,tint(green,0.06),tint(mint,0.56),tint(pearl,0.06)),1.16);
        star(x,0,3.7+2*sin(i*3.62),i%2?pearl:gold,0.45);
        ctx.restore();
      }
      ctx.restore();
    }
    function bloomLabel(e,p) {
      const a = unit((p-0.025)*11)*unit((0.93-p)*5);
      if (a <= 0) return;
      const y = e.y < 170 || e.y > ARENA_SIZE-101 ? Math.max(18-e.y, -75) : 94;
      const x = clamp(e.x,89,ARENA_SIZE-89)-e.x;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(x,y-5*p);
      const fade = ramp(-89,0,89,0,tint(deep,0),tint("#082c2c",0.92),tint(deep,0));
      ctx.fillStyle = fade;
      ctx.fillRect(-90,-11,180,22);
      ctx.font = "800 12px 'Trebuchet MS', sans-serif";
      ctx.textBaseline = "middle"; ctx.textAlign = "center";
      ctx.lineJoin = "round"; ctx.lineWidth = 3;
      ctx.strokeStyle = "#162e32";
      const cost = "−"+e.fighter.template.verinaUltimateHealthCost+" 生命";
      const level = "芽愈 Lv."+e.vnLevel;
      ctx.strokeText(cost,-36,0); ctx.strokeText(level,38,0);
      ctx.fillStyle = "#ffc5a6"; ctx.fillText(cost,-36,0);
      star(0,0,5,gold);
      ctx.fillStyle = lime; ctx.fillText(level,38,0);
      ctx.restore();
    }
    function awaken(e,p) {
      const q = out(p*1.73), k = unit((1-p)*2.15);
      ctx.save();
      ctx.globalAlpha *= k*0.84;
      const r = e.radius*(0.18+0.66*q);
      glow(0,0,r,mint,0.35);
      const n = LOW_POWER_DEVICE ? 5 : 8;
      for (let i=0; i<n; ++i) {
        ctx.save();
        ctx.rotate(i*tau/n+p*0.13);
        const l = r*(0.84+0.14*sin(i*1.88));
        const s = 0.43*sin(5*i+1.1);
        start(0,0);
        ctx.bezierCurveTo(l*0.54,-s*l,l*0.74,s*l,l,0);
        ctx.bezierCurveTo(l*0.71,s*l+14,l*0.57,-s*l+18,0,0);
        paint(ramp(0,0,l,0,tint(jade,0.16),tint(green,0.8),tint(mint,0.29)));
        stroke(tint(mint,0.76),1.33);
        leaf(l,0,-0.61,0.91*k,green,lime);
        star(l,0,13*k,pearl,0.62);
        ctx.restore();
      }
      motes(LOW_POWER_DEVICE ? 12 : 26,r,visualTime,0.62);
      ctx.restore();
    }

    function healHalo(f,record,a) {
      const r = f.r, t = visualTime - record.start;
      ctx.save();
      ctx.translate(f.x,f.y);
      ctx.globalAlpha *= a;
      glow(0,0,r*2.35,green,0.52);
      for (let i=0; i<2; ++i) {
        const p = (t*1.53+i*0.5)%1;
        const y = r*(1.2-2.35*p), w = r*(1.08+0.55*sin(pi*p));
        arc(0,y,w,0.32*w,-0.19,t*4+i*pi,t*4+i*pi+4.79);
        stroke(tint(mint,0.7*sin(p*pi)),3.9);
        stroke(tint(pearl,sin(p*pi)),1.31);
      }
      for (let i=0; i<9; ++i) {
        const p = (t*0.95+i*0.618)%1, s = i%2?1:-1;
        const x = s*(r+5+i*1.65)+4*cos(i+5*p), y = r*(1.27-2.71*p);
        const k = sin(pi*p);
        if (i%3) mark(blade,x,y,0.19*s,0.48*k,1.05*k,i%2 ? mint : lime);
        else flower(x,y,5.5*k,i+p*2.1,i%2 ? pink : pearl);
        star(x,y-8,4.7*k,pearl,0.11);
      }
      ctx.restore();
    }
    function response(f, record, a) {
      const t = visualTime-record.start, r = (f.r || 21)+9;
      ctx.save();
      ctx.translate(f.x,f.y);
      ctx.globalAlpha *= a;
      glow(0,r*0.42,r*1.64,green,0.4);
      arc(0,r*0.71,r*1.27,r*0.43);
      stroke(tint(mint,0.55),1.3);
      for (const s of [-1,1]) {
        ctx.save();
        ctx.scale(s,1);
        const bend = 1.42+0.18*sin(t*7+s), y = 0.7*r;
        const tip = -r*(0.8+0.17*cos(t*8+s));
        start(-r*0.51,y);
        ctx.bezierCurveTo(r*0.82,y*1.77,r*bend,-r*0.46,r*0.77,tip);
        ctx.bezierCurveTo(r*1.67,-r*0.41, r*0.88,y*2.12,-r*0.51,y);
        paint(ramp(0,y,r,tip, deep, jade, green, lime));
        stroke(mint,1.16);
        leaf(r*1.11,r*0.03,-0.21+0.17*sin(t*4),0.48,jade,lime);
        star(r*0.77,tip,9+4*sin(t*9+s),gold,0.67);
        shardTrail(r,t,s);
        ctx.restore();
      }
      ctx.restore();
    }
    function shardTrail(r,t,s) {
      for (let j=0;j<4;j++) {
        const u = (t*1.65+j*0.25+(s+1)*0.07)%1;
        const x = (0.9+0.52*sin(pi*u))*r, y = (0.91-u*1.95)*r;
        star(x,y,sin(pi*u)*(j%2?4.5:6),j%2 ? pearl : gold,0.36);
      }
    }
    function activePlantEntry(effect) {
      const plant = effect.vnPlant;
      return plant?.owner?.hp > 0 && plant.isVine === (effect.vnFx === "grow");
    }
    function world() {
      if (!verinaPlants.length) return;
      const sparse = LOW_POWER_DEVICE || verinaPlants.length > 12;
      growing.clear();
      for (const e of effects) {
        if (activePlantEntry(e)) growing.set(e.vnPlant,1 - unit(e.life / e.maxLife));
      }
      for (const b of verinaPlants) {
        if (!b.owner || b.owner.hp <= 0) continue;
        const q = growing.get(b) ?? 1;
        if (b.isVine) vine(b,q,sparse);
        else sprout(b,0.17+0.83*out(q*1.5),sparse);
      }
      growing.clear();
    }
    function contacts() {
      if (!verinaPlants.length && !hits.size) return;
      for (const f of getActiveFighters()) {
        if (f?.template.id !== "06" || f.hp<=0) continue;
        const record = lastHeal.get(f), a = light(record);
        if (a>0) healHalo(f,record,a);
      }
      for (const [target,record] of hits) {
        const a = light(record);
        if (a<=0 || target.hp<=0) { hits.delete(target); continue; }
        if (!target.jinhsiAirborne && !target.sigrikaAirborne && !(target.aeroAirTimer>0)) {
          response(target,record,a);
        }
      }
    }
    function seed(e,p) {
      const r = e.vnPlant.radius;
      const q = out(p);
      ctx.globalAlpha *= 1-p;
      glow(0,0,r*q+1,lime,0.42);
      for (let i=0;i<6;i++) {
        const a = e.vnPlant.phase+i*tau/6;
        leaf(0.61*r*q*cos(a),0.61*r*q*sin(a),a+0.83,0.64*(1-p),green,lime);
        star(r*q*cos(a),r*q*sin(a),7*(1-p),pearl);
      }
    }
    function draw(e,p,behind) {
      if (e.vnPlant && !activePlantEntry(e)) return;
      if (e.vnFx === "pulse" || e.vnFx === "vinePulse") {
        if (!behind || e.vnNode.isVine !== (e.vnFx === "vinePulse") || e.vnNode.owner.hp<=0) return;
        const b = e.vnNode, a = b.phase + p*0.7 + visualTime*0.2;
        const r = b.isVine ? 31+p*10 : b.radius;
        ctx.save();
        ctx.globalAlpha *= 0.67*sin(pi*p);
        for (let i=0;i<3;i++) {
          const ang = a+i*tau/3;
          star(b.x+r*cos(ang),b.y+r*sin(ang),5.5,pearl,ang);
        }
        ctx.restore();
        return;
      }
      if (!behind && e.vnFx !== "garden") return;
      ctx.save();
      ctx.translate(e.x,e.y);
      if (e.vnFx === "garden") {
        if (behind) garden(e,p);
        else bloomLabel(e,p);
      } else if (e.vnFx === "wake") wake(e,p);
      else if (e.vnFx === "seed") seed(e,p);
      else if (e.vnFx === "grow") awaken(e,p);
      ctx.restore();
    }
    function mote(m) {
      const t = m.life / m.maxLife, n = Math.floor(m.size*10);
      const a = Math.atan2(m.vy,m.vx)+2*(1-t);
      if (n%5 === 1) flower(m.x,m.y,m.size*1.54,a,n%2?pink:pearl);
      else if (n%3 === 1) mark(leaflet,m.x,m.y,a,0.076*m.size,0.095*m.size,n%2?green:lime);
      else star(m.x,m.y,m.size*(0.97+1.2*t),n%2?gold:pearl,a);
    }
    function label(t,alpha) {
      // Separate simultaneous sprouts without changing their healing values or timing.
      let lane = 0;
      for (const other of floatingTexts) {
        if (other === t) break;
        if (other.vnLabel && Math.abs(other.x-t.x) < 25 && Math.abs(other.y-t.y) < 12) lane++;
      }
      const shift = Math.ceil(lane/2) * (lane%2 ? 28 : -28);
      const x = clamp(t.x + shift + t.drift*(1-alpha)*0.65,18,ARENA_SIZE-18);
      const y = Math.max(15,t.y-15);
      ctx.save();
      ctx.font = "900 17px 'Trebuchet MS', sans-serif";
      ctx.strokeStyle = "#123c34"; ctx.lineWidth = 3;
      ctx.strokeText(t.text,x,y);
      ctx.fillStyle = "#ccff9b";
      ctx.fillText(t.text,x,y);
      ctx.restore();
    }
    return { world, draw, mote, label, healed, reacted, contacts, reset };
  })();

  // 05 · 坎特蕾拉。下面所有动画只读取现有实体、计时器、粒子和特效。
  const cantarellaVfx = (() => {
    const { sin, cos, PI: pi } = Math, tau = 2 * pi;
    const ice = "#a2faff", white = "#f6fcff", lilac = "#c3b5ff", rose = "#ffb1ee";
    const blue = "#448aff", iris = "#8762fa", deep = "#170f3c", ink = "#0c1332";
    const tint = colorWithAlpha, unit = x => clamp(x, 0, 1), out = v => 1 - (1 - unit(v)) ** 3;
    const sides = [-1, 1];
    const motes = new Set(["#9fe1f9","#c79cff","#ce8dff","#c38fff","#bda3ff","#c9a7ff","#c9a1ff"]);
    const labels = new Set(["#ebafff","#c38fff","#d6c1ff","#c9a1ff","#e0b9ff"]);
    let cauldronBody;
    function paint(c) { ctx.fillStyle = c; ctx.fill(); }
    function line(c,w) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    function begin(x,y) { ctx.beginPath(); ctx.moveTo(x,y); }
    function oval(x,y,r,h=r,a=0,start=0,end=tau) {
      ctx.beginPath(); ctx.ellipse(x,y,r,h,a,start,end);
    }
    function ramp(x,y,x1,y1,...colors) {
      const g=ctx.createLinearGradient(x,y,x1,y1);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
      return g;
    }
    function glow(x,y,r,c,opacity) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,tint(c,opacity)); g.addColorStop(0.44,tint(c,opacity*0.47));
      g.addColorStop(1,tint(c,0)); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    function sparkle(x,y,r,c,a=0) {
      ctx.save(); ctx.translate(x,y); ctx.rotate(a);
      begin(0,-r);
      ctx.quadraticCurveTo(r*0.08,-r*0.1,r*0.66,0);
      ctx.quadraticCurveTo(r*0.08,r*0.1,0,r);
      ctx.quadraticCurveTo(-r*0.08,r*0.1,-r*0.66,0);
      ctx.quadraticCurveTo(-r*0.08,-r*0.1,0,-r);
      paint(c); ctx.restore();
    }
    function bubble(x,y,r,violet=false) {
      const rim=violet?rose:ice;
      oval(x,y,r); paint(violet?"#8329c466":"#489dff24"); line(tint(rim,0.74),Math.max(0.55,r*0.087));
      oval(x,y,r*0.79,r*0.79,0,3.42,4.63);line(white,Math.max(0.65,r*0.16));
      oval(x,y,r*0.84,r*0.84,0,0.38,1.53);line(violet?lilac:rose,r*0.11);
    }
    // Four translucent petals echo the flower in her hair and on the parasol.
    function flower(x,y,r,a,bright=false) {
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r,r);
      const g=ramp(0,0,0,-1,bright?white:ice,bright?ice:"#899dff",bright?lilac:"#5037ac");
      for(let i=0;i<4;i++) {
        begin(0,0);ctx.bezierCurveTo(-0.33,-0.22,-0.48,-0.74,-0.13,-0.97);
        ctx.quadraticCurveTo(0,-0.86,0.14,-1.04);
        ctx.bezierCurveTo(0.46,-0.71,0.32,-0.28,0,0);paint(g);line("#ceecffca",0.043);
        ctx.rotate(pi/2);
      }
      sparkle(0,0,0.46,white,0.58);ctx.restore();
    }
    function band(r,start,span,w,c) {
      ctx.save();ctx.rotate(start);
      ctx.beginPath();ctx.arc(0,0,r,0,span);
      for(let j=14;j>=0;--j) {
        const a=j*span/15,d=r-w*sin(pi*j/15);
        ctx.lineTo(d*cos(a),d*sin(a));
      }
      ctx.closePath();paint(c);ctx.restore();
    }
    function held(f,r,t) {
      const img=weaponPortraits.get("05"), d=r*1.42;
      if (!img?.complete || !img.naturalWidth) return;
      ctx.save();ctx.translate(r*0.86,r*0.14);
      ctx.rotate(-0.55+sin(t*1.4)*0.05);
      glow(0,0,d*0.74,f.cantarellaMirageTimer>0?ice:iris,0.55);
      ctx.drawImage(img,-d/2,-d/2,d,d);
      oval(0,0,d*0.47,d*0.47,0,-1.75,0.96);line("#b5f3ffb0",1);
      sparkle(d*0.4,-d*0.25,3.4+1.9*sin(t*3),white);
      if(f.cantarellaMirageTimer>0) flower(0,0,6,0.3*t,true);
      ctx.restore();
    }
    function umbrella(u) {
      const r=u.r,t=u.spin+u.phase,d=r*1.08;
      const wake=Math.min(u.traveled,r*2.35), img=weaponPortraits.get("05");
      ctx.save();ctx.translate(u.x,u.y);ctx.rotate(u.angle);
      ctx.lineCap="round";
      if(wake>0) {
        const silk=ramp(-wake,0,0,0,tint(blue,0),tint(iris,0.38),tint(ice,0.65));
        for(let i=0;i<4;i++) {
          const a=t+i*pi/2, y=sin(a)*r*0.62, h=sin(a-1.75)*r*0.66;
          begin(-wake,h*0.39);
          ctx.bezierCurveTo(-wake*0.61,h*1.2,-wake*0.36,y-h*0.4,3,y);
          ctx.bezierCurveTo(-wake*0.32,y-h*0.46-12,-wake*0.74,h,-wake,h*0.39);
          paint(silk);line(i%2?"#bbefff67":"#baa8ff63",0.8);
        }
        for(let i=0;i<9;i++) {
          const p=(t*0.21+i*0.618)%1;
          const x=-wake*p, y=r*(0.23+0.5*(1-p))*sin(i*4.8-t*0.61+p*4);
          if(i%3) sparkle(x,y,3.7*sin(pi*p),i%2?white:ice,t*0.3);
          else bubble(x,y,1.2+2.2*sin(pi*p));
        }
      }
      glow(0,0,r*1.08,blue,0.49);
      oval(0,0,r);line("#84ccff66",1);
      const sweep=ramp(-r,-r,r,r,"#7c84ff2a",ice,white,"#af9dff53");
      for(let i=0;i<3;i++) {
        const a=t*0.81+tau*i/3;
        band(r,a,1.94,3.7,sweep);
        oval(0,0,r-5,r-5,0,a-0.13,a+1.57);line("#cebcffaf",1.15);
        sparkle(r*cos(a+1.23),r*sin(a+1.23),5.5,white,t*0.28);
      }
      // Ripples curl away from the moving lip in the direction of spin.
      const lip=ramp(0,-1,0,1,"#627dff3b","#88e8ff97","#bbcdff93","#9466ff4a");
      for(let i=0;i<3;i++) {
        ctx.save();ctx.rotate(t*0.73+i*tau/3);ctx.scale(r,r);
        begin(-0.65,-0.12);
        ctx.bezierCurveTo(-0.74,-0.6,-0.22,-0.94,0.46,-0.78);
        ctx.bezierCurveTo(0.66,-0.68,0.72,-0.47,0.91,-0.31);
        ctx.bezierCurveTo(0.52,-0.49,-0.17,-0.92,-0.65,-0.12);
        paint(lip);line("#98deff91",0.014);
        for(let j=0;j<4;j++) {
          const a=t*0.46+j*1.63;
          oval(-0.43+j*0.16,-0.77-0.081*sin(a),0.022+0.009*cos(a));
          paint(j%2?white:ice);
        }
        ctx.restore();
      }
      ctx.save();ctx.rotate(u.spin+pi/2);
      if(img?.complete && img.naturalWidth) ctx.drawImage(img,-d/2,-d/2,d,d);
      else flower(0,0,r*0.54,0);
      ctx.restore();
      // Parasol crest and ribbons stay inside the existing interception disc.
      for(let i=0;i<2;i++) {
        const a=t*0.55+pi*i;
        oval(0,0,r*0.76,r*0.42,a,0,pi);
        line(ramp(-r,0,r,0,"#b37bff44",white,ice),1.5);
      }
      sparkle(0,0,6+2*sin(t*2),white,t*0.35);
      ctx.restore();
    }
    function parasolHit(particle) {
      const k = unit(1 - (particle.maxLife - particle.life) / 0.16);
      if (!k) return;
      const { x, y, angle } = particle.parasolImpact;
      ctx.save();
      ctx.globalAlpha *= k;
      glow(x, y, 29, iris, 0.78);
      sparkle(x, y, 14 + (1 - k) * 14, white, angle + 0.51);
      sparkle(x, y, 16, ice, angle - 0.9);
      ctx.restore();
    }
    function hp(u,w,y) {
      ctx.fillStyle=ink;ctx.fillRect(-w/2-1,y-1,w+2,4.6);
      ctx.fillStyle=u.side===0?"#91e7ff":"#ffbfdf";ctx.fillRect(-w/2,y,w*unit(u.hp/u.maxHp),2.6);
    }
    // The engraved vessel is fixed geometry. All furnaces share one raster at either map scale.
    function createCauldronBody() {
      const sprite = document.createElement("canvas");
      sprite.width = 288;
      sprite.height = 252;
      const brush = sprite.getContext("2d");
      brush.translate(144, 126);
      brush.scale(3, 3);
      brush.lineCap = "round";
      brush.lineJoin = "round";
      const metal = brush.createLinearGradient(-38, -10, 39, 12);
      ["#a48568", "#ffebc8", "#a5a4ca", "#62617e", "#fff4d1", "#a48572"].forEach((color, i) => metal.addColorStop(i / 5, color));
      const porcelain = brush.createRadialGradient(-13, -11, 2, 3, 4, 40);
      porcelain.addColorStop(0, "#716590");
      porcelain.addColorStop(0.33, "#443755");
      porcelain.addColorStop(0.7, "#282037");
      porcelain.addColorStop(1, "#171323");
      const enamel = brush.createLinearGradient(0, -32, 0, 28);
      enamel.addColorStop(0, "#c5faff");
      enamel.addColorStop(0.36, "#6bc3e4");
      enamel.addColorStop(0.64, "#847ec4");
      enamel.addColorStop(1, "#535176");
      function detail(path, fill, stroke, width = 1) {
        const outline = new Path2D(path);
        if (fill) { brush.fillStyle = fill; brush.fill(outline); }
        if (stroke) { brush.strokeStyle = stroke; brush.lineWidth = width; brush.stroke(outline); }
      }
      // The lowest, central foot sits behind two curled front feet.
      detail("M-4 15 Q0 19 5 16 L2 31 L0 35 L-3 30Z", metal, "#3d344a", 1);
      for (const side of sides) {
        brush.save(); brush.scale(side, 1);
        detail("M20 11 C29 12 33 19 30 26 Q28 32 32 34 Q27 37 23 32 Q20 29 22 23 L13 18Z", metal, "#493d53", 1.3);
        detail("M23 19 Q28 22 26 27 Q24 31 28 33", null, "#f4dfc9", 1.1);
        detail("M26 -22 C44 -29 49 -8 37 0 Q30 5 26 -3 L28 -6 Q33 -2 37 -6 C45 -14 38 -22 29 -17Z", metal, "#463b58", 1.35);
        brush.restore();
      }
      detail("M-26 -24 Q-25 -18 -29 -14 C-41 0 -32 18 -19 22 Q0 29 20 22 C35 18 39 0 29 -14 Q25 -18 26 -24Z",
             porcelain, "#d3c1bd", 1.3);
      detail("M-29 -13 Q-34 -4 -30 8 Q-29 -4 -24 -11Z", "#c7ace03e");
      detail("M-29 12 Q-13 28 10 24 Q25 23 31 12 Q21 27 -1 28 Q-19 27 -29 17Z", metal, "#69546a", 0.9);
      detail("M-26 -22 Q0 -15 26 -22 L26 -18 Q0 -9 -26 -18Z", metal, "#675367", 0.9);
      for (const side of sides) {
        brush.save(); brush.scale(side, 1);
        detail("M22 -16 Q19 -9 12 -10 Q7 -10 4 -14 Q2 -15 0 -13", null, "#eed6b8", 1.25);
        detail("M26 -14 C30 -13 37 -12 39 -5 Q33 -4 27 -9 Q23 -10 26 -14Z", enamel, "#b9cfe0", 0.8);
        detail("M27 -10 C36 -7 40 -2 39 4 Q30 3 25 -6 Q24 -9 27 -10Z", enamel, "#bfccde", 0.8);
        detail("M27 -5 Q37 1 36 9 Q29 8 24 1 Q22 -3 27 -5Z", enamel, "#9fb6d7", 0.8);
        detail("M28 1 Q34 7 30 13 Q28 17 21 19 Q27 11 23 7 Q21 4 28 1Z", enamel, "#c2c3d9", 0.8);
        detail("M25 -13 Q22 -16 23 -19 Q26 -22 29 -19 Q31 -17 29 -14Z", metal, "#a19aab", 0.8);
        brush.restore();
      }
      detail("M-4 -13 Q-2 -9 0 -11 Q2 -9 4 -13 M0 -10 L0 -4 M0 -4 Q-6 0 0 5 Q6 0 0 -4Z", null, "#e6cc9e", 1.15);
      detail("M0 -1 L1.6 1 L0 3 L-1.6 1Z", "#80e8fa");
      brush.beginPath(); brush.ellipse(0, -24, 27.5, 6.4, 0, 0, tau);
      brush.fillStyle = metal; brush.fill(); brush.lineWidth = 1.2; brush.strokeStyle = "#554654"; brush.stroke();
      return sprite;
    }

    function cauldron(b) {
      const heat = unit(b.age / b.owner.template.cauldronBoilTime);
      const sealed = b.sealed;
      const boiling = !sealed && heat >= 1;
      const t = visualTime + b.id * 0.73;
      const scale = b.r / 44;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(scale, scale);
      ctx.lineCap = "round";
      oval(0, 27, 39, 11); paint("#0c0c277d");
      oval(0, 0, 43); line("#a0cbde55", 0.8);
      glow(0, 20, 33 + 5 * heat, "#47eddf", sealed ? 0.07 : 0.26 + 0.34 * heat);
      for (let i = 0; !sealed && i < 5; i++) {
        const x = (i - 2) * 7, y = 29 - Math.abs(i - 2) * 0.9;
        const height = (12 + 7 * heat) * (0.84 + 0.16 * sin(t * 6 + i));
        const tip = x + 4 * sin(t * 3.4 + i);
        begin(x - 5, y);
        ctx.bezierCurveTo(x - 10, y - 7, tip + 2, y - height * 0.63, tip, y - height);
        ctx.bezierCurveTo(tip + 6, y - height * 0.43, x + 9, y - 2, x, y + 2);
        paint(ramp(0, y + 2, 0, y - height, "#57f7e6", "#50dbedb5", "#9274ff12"));
      }
      ctx.save();
      if (sealed) ctx.globalAlpha *= 0.62;
      ctx.drawImage(cauldronBody ??= createCauldronBody(), -48, -42, 96, 84);
      ctx.restore();
      if (b.flash > 0.1) {
        oval(-5, 0, 19, 16); paint(tint(white, b.flash * 0.28));
      }
      oval(0, -24.5, 24.8, 4.65); paint("#292045");
      oval(0, -24.2, 23.3, 3.65);
      paint(sealed ? "#55546b" : ramp(-22, -24, 22, -24, "#665294", boiling ? "#9ffff0" : "#77b3ce", "#367387"));
      for (let i = 0; !sealed && i < (boiling ? 8 : 2 + Math.floor(3 * heat)); i++) {
        const phase = (t * (0.44 + heat * 0.73) + i * 0.382) % 1;
        const x = sin(2.41 * i + 0.47) * (20 - 3 * Math.abs(cos(i)));
        const y = -24 + 1.6 * cos(i * 1.77) - phase * phase * (3 + 12 * heat);
        const size = (0.7 + 1.15 * heat) * sin(pi * phase);
        if (size > 0.12) {
          oval(x, y, size); paint("#6ff8f298"); line("#e1ffffce", 0.55);
        }
      }
      if (!sealed && heat > 0.22) {
        for (let i = 0; i < (boiling ? 3 : 2); i++) {
          const phase = (t * 0.43 + i * 0.327) % 1;
          const x = (i - 0.8) * 9 + 1.9 * sin(t + i);
          const y = -26 - phase * 9, height = 5 + heat * 12;
          ctx.globalAlpha = unit((heat - 0.22) * 1.3) * sin(pi * phase) * 0.64;
          begin(x, y); ctx.bezierCurveTo(x - 6, y - height * 0.39, x + 7, y - height * 0.6, x + 2, y - height);
          line("#b3f6f9", 1.35);
        }
        ctx.globalAlpha = 1;
      }
      if (sealed) {
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillStyle = "#271a28";
        ctx.fillRect(-14, 21, 28, 13);
        ctx.fillStyle = "#ffd6ca";
        ctx.fillText("封锁", 0, 33);
      }
      hp(b, 39, 35);
      ctx.fillStyle = ink; ctx.fillRect(-20.5, 39, 41, 3.6);
      ctx.fillStyle = sealed ? "#827b91" : boiling ? "#aefff3" : "#6ec8d8";
      ctx.fillRect(-19.5, 39.8, 39 * heat, 1.9);
      ctx.restore();
      ctx.save(); ctx.translate(b.x, b.y);
      status(b, b.r, t);
      ctx.restore();
    }
    // The jellyfish silhouette is reserved for targetable summons, never the Mirage backdrop.
    function medusa(r,t,giant,flash=0) {
      const pulse=sin(t*3.7), w=r*(1+0.068*pulse);
      ctx.save();ctx.scale(w/100,r*(1-0.068*pulse)/100);ctx.lineCap="round";
      glow(0,-13,giant?166:174,blue,giant?0.46:0.54);
      const shroud=ramp(0,-10,0,giant?279:172,"#e6fafff0","#7ce8ffbd","#9893ff9c","#b970ff00");
      const threads=giant?(LOW_POWER_DEVICE?7:13):5;
      for(let i=0;i<threads;i++) {
        const k=2*i/(threads-1)-1, a=t*2.1+i*1.71;
        const x=66*k, length=(giant?215:133)+35*cos(4.9*i)+14*cos(a);
        const offset=(giant?1.9:1.15)*x+(giant?43:26)*sin(a*0.74);
        const v=(giant?56:31)*sin(a), end=offset+sin(a+2)*17;
        begin(x,0);ctx.bezierCurveTo(x+v,length*0.28,offset-v*1.18,length*0.58,end,length);
        if(i%3===1 || (!giant && i===2)) {
          ctx.bezierCurveTo(offset-v*1.5+12,length*0.62,x+v+18,length*0.33,x+11,3);
          paint(shroud);
        }
        line(shroud,giant?1.02:4.1);
        if(giant && i%3!==1) {
          const m=(t*0.23+i*0.41)%1, z=1-m;
          const ax=z**3*x+3*z*z*m*(x+v)+3*z*m*m*(offset-v*1.18)+m**3*end;
          const ay=length*(3*z*z*m*0.28+3*z*m*m*0.58+m**3);
          sparkle(ax,ay,4.1*(1-m)+1.3,white,a);
        }
      }
      for(const s of sides) {
        ctx.save();ctx.scale(s,1);
        const v=12*sin(t*2.3+s);
        const wave=giant?213:126;
        begin(61,-14);
        ctx.bezierCurveTo(154+v,50,15-v,95,98+v,wave);
        ctx.bezierCurveTo(7-v,97,128+v,58,44,-12);
        paint(ramp(0,0,0,wave,"#c3fbff","#799cffae","#935effa8","#b776ff00"));
        line(shroud,giant?1.2:3.2);ctx.restore();
      }
      oval(0,-2,98,23);paint(ramp(-99,0,99,0,"#538eff","#3e37ae","#251474","#8447be","#5998fa"));
      line("#a996ff",giant?1.4:5);
      glow(0,8,52,rose,0.8);
      for(const s of sides) {
        oval(s*16,6,12,20,s*0.55);paint("#ff98dfbd");
      }
      sparkle(0,8,giant?18:24,white,0.15);
      const shell=ramp(0,-102,0,13,flash>0.5?white:"#eafaff","#5edfffed","#567dffe0","#5e3ccec9","#bc87fae6");
      begin(-100,0);ctx.bezierCurveTo(-99,-56,-66,-96,0,-96);
      ctx.bezierCurveTo(66,-96,99,-56,100,0);
      for(let i=0;i<6;i++) {
        const x=100-i*100/3;
        ctx.quadraticCurveTo(x-50/3,21+6*cos(i),x-100/3,-3);
      }
      ctx.closePath();paint(shell);line(ice,giant?1.55:7.3);
      ctx.save();ctx.clip();
      for(let i=-2;i<=2;i++) {
        const x=33.33*i;
        begin(0,-96);ctx.bezierCurveTo(x*1.5,-78,x*1.17,-32,x,-3);
        ctx.quadraticCurveTo(x*0.8,-41,0,-96);
        paint("#cbfaff39");line("#d7ffff99",giant?0.88:3.3);
      }
      glow(-25,-61,52,ice,0.52);
      if(giant) {
        for(let j=0;j<3;j++) {
          const a=0.89*t+j*1.9;
          begin(-97,-26-j*14);
          ctx.bezierCurveTo(-58,-69+16*cos(a),24,-12-23*j+12*sin(a),98,-38-11*j);
          line("#adf4ff49",1.1);
        }
        for(let i=0;i<36;i++) {
          const x=93*sin(i*49), y=-94+90*((i*0.618+t*0.12)%1);
          oval(x,y,0.36+0.7*(0.5+0.5*cos(i*2.3)));paint("#e7feffe3");
        }
        for(let i=0;i<6;i++) {
          const x=-83.33+33.33*i;
          begin(x-16,-10);ctx.quadraticCurveTo(x,-41+4*sin(t*1.5+i),x+16,-10);
          ctx.quadraticCurveTo(x,2,x-16,-10);paint("#5754d749");line("#e4fcff9b",0.77);
          sparkle(x,-12,3.3,ice);
        }
      }
      ctx.restore();
      begin(-94,-30);ctx.bezierCurveTo(-63,-119,63,-119,94,-30);
      line(ramp(-94,-30,94,-30,ice,rose,white,rose,ice),giant?2.8:6.7);
      oval(-32,-70,26,6,-0.46);paint("#f6ffffbb");
      begin(-99,0);ctx.bezierCurveTo(-65,-31,65,-31,99,0);line("#9bf8ffdb",giant?1.35:4.2);
      if(giant) {
        for(let i=-3;i<=3;i++) {
          const x=i*32.4,h=8+7*cos(i*2.1+t);
          begin(x,-2);ctx.lineTo(x,h+4);line("#e2fbffac",0.81);
          sparkle(x,h+6,3.8,white);
        }
        flower(0,-53,15,0.73+0.12*sin(t),true);
      } else sparkle(-35,-63,16,white);
      ctx.restore();
    }
    function jelly(u) {
      const t=visualTime+u.phase, r=u.r;
      ctx.save();ctx.translate(u.x,u.y);
      oval(0,9,12,3.7);paint("#0713356f");
      ctx.save();ctx.translate(0,1.3*sin(t*3));
      ctx.rotate(clamp(u.vx*0.0018,-0.38,0.38)+0.075*sin(t*3.1));
      medusa(r*1.1,t,false,u.flash);ctx.restore();
      hp(u,20,17);
      status(u,r,t);ctx.restore();
    }
    function mirage(age,remaining) {
      const t=visualTime, side=ARENA_SIZE-2*BOUNDARY, mid=side/2;
      const k=out(age/0.54)*unit(remaining/0.62);
      ctx.translate(BOUNDARY,BOUNDARY);
      ctx.beginPath();ctx.rect(0,0,side,side);ctx.clip();
      ctx.globalAlpha*=k;
      ctx.fillStyle=ramp(0,0,0,side,"#203b87bf","#161956c4","#151144ad","#060f399c","#252568c6");
      ctx.fillRect(0,0,side,side);
      glow(mid,6,side*0.61,"#349fff",0.43);
      const ray=ramp(0,0,0,side*0.73,"#93faff31","#53beff18","#8a80ff00");
      for(let i=0;i<9;i++) {
        const x=mid+side*(i/9-0.43)+9*sin(0.58*t+i), dx=sin(i*2.7)*58-90;
        begin(x,0);ctx.lineTo(x+8+i%3*9,0);ctx.lineTo(x+dx+25+i%3*28,side*0.77);
        ctx.lineTo(x+dx,side*0.77);paint(ray);
      }
      const count=LOW_POWER_DEVICE?20:38;
      for(let i=0;i<count;i++) {
        const p=(i*0.758+t*(0.057+0.012*(i%5)))%1;
        const x=side*(0.02+0.96*((i*0.61803)%1))+11*sin(i*3+5*p),y=side*(1-p);
        ctx.save();ctx.globalAlpha*=sin(pi*p)*0.66;
        if(i%3===0) bubble(x,y,2.1+2.4*(i%4));
        else sparkle(x,y,2+2.3*(i%3),i%2?lilac:ice,i*0.65+t*0.1);
        ctx.restore();
      }
      // Caustic lines on the deep mirror, shaded in perspective.
      for(let i=0;i<9;i++) {
        const y=side-4-i*11-14*sin(t*0.92+i*2.7);
        ctx.beginPath();
        for(let j=0;j<=28;j++) {
          const x=j*side/28, w=y+6*cos(j*0.66+t+i)+4*sin(j*1.3-1.7*t);
          if(j)ctx.lineTo(x,w);else ctx.moveTo(x,w);
        }
        line(tint(i%2?ice:lilac,0.25-0.017*i),1.3);
      }
      ctx.strokeStyle=ramp(0,0,side,side,ice,iris,lilac,blue,ice);ctx.lineWidth=3.7;
      ctx.strokeRect(1,1,side-2,side-2);
      for(let i=0;i<4;i++) {
        ctx.save();ctx.translate(mid,mid);ctx.rotate(i*pi/2);ctx.translate(-mid,-mid);
        begin(4,103);ctx.bezierCurveTo(14,45,21,22,102,5);line("#b5deffb0",1.6);
        flower(22,22,13,0.54+0.26*sin(t),true);
        ctx.restore();
      }
    }
    function status(u,r,t) {
      const n=u.cantarellaPoisonStacks||0, fear=u.cantarellaFear, dream=u.cantarellaDreamed;
      if(!n && !fear && !dream && !u.cantarellaSlowTimer) return;
      ctx.save();
      ctx.lineCap="round"; ctx.lineJoin="round";
      const compact=u.isJellyfish || u.isCauldron;
      if(u.cantarellaSlowTimer>0) {
        const d=r+5;
        oval(0,r*0.66,d,d*0.32,0,0.1,pi-0.1);line("#8df3ffbc",1.5);
        oval(0,r*0.68,d+4,d*0.44,0,0.5,pi-0.5);line("#a292ffaf",1.1);
      }
      if(dream) {
        const d=r+(compact?5:9)+1.05*sin(3.5*t);
        const rim=ramp(-d,-d,d,d,ice,white,lilac,rose,ice);
        oval(0,0,d);line("#473588a8",3.8);line(rim,1.35);
        for(let j=0;j<2;j++) {
          const a=pi*j+t*0.9;
          band(d+3,a,2.3,2.3,rim);sparkle((d+2)*cos(a),(d+2)*sin(a),5,white,a);
        }
        flower(0,d,compact?4.6:7.4,t*0.5,true);
      }
      if(fear) {
        const d=r+6, pulse=unit(fear.remaining/fear.owner.template.fearDuration);
        oval(0,0,d,d,0,-pi/2,-pi/2+pulse*tau);line("#ff98e5ce",2);
        for(let i=0;i<8;i++) {
          const v=(t*0.81+i/8)%1,s=i%2?1:-1;
          const x=s*(d+sin(pi*v)*8+3*cos(7*v+i)),y=r*(1.3-2.65*v);
          ctx.save();ctx.globalAlpha*=sin(v*pi);
          bubble(x,y,(compact?2.5:3.6)+(i%3)*1.6,true);ctx.restore();
        }
      }
      const parts=[];
      if(dream) parts.push("迷梦");
      if(fear) parts.push(compact?"恐惧":"恐惧 "+fear.remaining.toFixed(1)+"s");
      if(n) parts.push("恐惧×"+n);
      if(parts.length) {
        const txt=parts.join(" · "), h=compact?12:15;
        const y=u.y-r-26<BOUNDARY?r+(compact?29:14):-r-(compact?15:20);
        const col=fear?rose:dream?ice:"#e3c4ff";
        ctx.font="800 "+(compact?8:10.5)+"px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
        const w=ctx.measureText(txt).width+13;
        const x=clamp(0,BOUNDARY-u.x+w*0.5,ARENA_SIZE-BOUNDARY-u.x-w*0.5);
        ctx.translate(x,y);
        replayRoundedRect(ctx,-w/2,-h/2,w,h,h/2);paint("#110e32ec");line(tint(col,0.73),0.85);
        ctx.fillStyle=col;ctx.fillText(txt,0,0);
        if(n>0) {
          const k=unit(u.cantarellaPoisonDecayIn/CANTARELLA_POISON_DECAY_INTERVAL);
          begin(-w*0.33,h/2);ctx.lineTo(w*(-0.33+0.66*k),h/2);line(rose,1.35);
        }
      }
      ctx.restore();
    }
    function shards(r,p,count) {
      const v=out(p),k=1-p;
      for(let i=0;i<count;i++) {
        const a=i*2.4+0.29*p, d=r*(0.12+v*0.86)*(0.58+0.4*sin(i*7.7));
        const x=d*cos(a),y=d*sin(a), h=(3+10*(0.5+0.5*sin(i*15.6)))*k;
        if(i%4===0) { sparkle(x,y,h*1.6,white,a);continue; }
        ctx.save();ctx.translate(x,y);ctx.rotate(a+0.57+2*p);
        begin(-h*0.87,0);ctx.lineTo(0,-h*0.4);ctx.lineTo(h,0);ctx.lineTo(-h*0.62,h*0.33);
        ctx.closePath();paint(i%2?"#6fcfff9e":"#b796ffbe");line(i%2?ice:rose,0.83);ctx.restore();
      }
    }
    function slash(e,p) {
      const r=e.radius,a=out(p*1.62),v=1-p;
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.angle);
      const g=ramp(0,-r,0,r,"#9866ff69",ice,white,"#a99cff","#ca88fe6b");
      const d=r*(0.75+0.25*a);
      ctx.beginPath();ctx.arc(0,0,d,-pi/2,pi/2);
      ctx.bezierCurveTo(d*(0.85-0.64*v),d*0.47,d*(0.85-0.64*v),-d*0.47,0,-d);
      paint(ramp(0,0,r,0,"#779cff00","#485fff20","#7966ff61","#86fdff97"));
      band(d,-pi/2,pi,8*v+1.2,g);
      oval(0,0,r,r,0,-pi/2,pi/2);line(g,1.42);
      oval(0,0,d*0.84,d*0.84,0,-pi*0.46,1.08);line("#ffbeffb9",1.04);
      const b=(a-0.5)*pi;
      sparkle(d*cos(b),d*sin(b),8*v,white,b);ctx.restore();
    }
    function shatter(e,p) {
      const d=e.radius, v=out(p);
      ctx.save();ctx.translate(e.x,e.y);
      glow(0,0,d*2.35,iris,0.74*(1-p));
      const rim=ramp(-d,-d,d,d,rose,lilac,ice,white);
      for(let i=0;i<10;i++) {
        ctx.save();ctx.rotate(tau*i/10);
        ctx.translate(d*(0.98+v*(0.6+0.47*sin(i*83))),0);
        ctx.rotate(v*(i%2?2:-1));ctx.scale(d/36,d/36);
        begin(-9,-6);ctx.lineTo(3,-11);ctx.lineTo(10,6);ctx.lineTo(3,12);ctx.lineTo(-4,6);
        ctx.closePath();paint(i%2?"#afa1ff82":"#518cffa9");line(rim,1.36);
        begin(-9,-6);ctx.lineTo(5,0);ctx.lineTo(10,6);line(white,0.92);ctx.restore();
      }
      shards(d*2.85,p,19);
      for(const s of sides) sparkle(s*d*1.05,-s*d*0.6,33*(1-p),s>0?white:rose,0.6);
      ctx.restore();
      ctx.strokeStyle="#acf4ff";ctx.lineWidth=1.65;
    }
    function openMirage(e,p) {
      const k=1-p,r=e.radius;
      ctx.save();ctx.translate(e.x,e.y);
      const sea=ctx.createRadialGradient(0,0,0,0,0,r);
      sea.addColorStop(0,"#5cb7ff05");sea.addColorStop(0.72,"#3c58ff26");
      sea.addColorStop(0.945,"#46ddff7d");sea.addColorStop(1,"#579bff10");
      oval(0,0,r);paint(sea);line(ice,2.3);
      const edge=ramp(-r,0,r,0,rose,"#9daaff9f",white,ice,rose);
      for(let j=0;j<3;j++) {
        const a=pi*j/3+p*0.52;
        oval(0,0,r,r*0.43,a);line(edge,2.46);
        ctx.save();ctx.rotate(a);ctx.scale(1,0.43);
        band(r,0.17+p*2,2.56,11,edge);ctx.restore();
      }
      for(let i=0;i<14;i++) {
        const a=tau*i/14+p*0.17,d=r*(0.72+0.22*sin(i*7));
        if(i%2===0) bubble(d*cos(a),d*sin(a),4+4*k);
        else sparkle(d*cos(a),d*sin(a),7+9*k,white,a);
      }
      ctx.restore();
    }
    function ring(e,p,front) {
      if(e.type!=="ring" || (e.color!=="#b88cff" && e.color!=="#c9a1ff")) return false;
      if(!front) return true;
      ctx.save();ctx.globalAlpha*=1-p;
      if(e.width===10) openMirage(e,p);
      else {
        const gone=e.color==="#c9a1ff", cast=!gone&&e.width===4;
        const r=e.radius*(cast?0.94:gone?0.67:0.48),k=1-p;
        ctx.translate(e.x,e.y);
        glow(0,0,r+16,gone?lilac:blue,0.54*k);
        const g=ramp(-r,0,r,0,lilac,ice,white,rose);
        oval(0,0,r,r*(cast?0.86:0.59));line(g,1.84);
        if(cast) {
          for(let j=0;j<4;j++) band(r*0.83,p*1.5+j*pi/2,1.36,6*k,g);
        } else if(gone) {
          for(let j=0;j<5;j++) bubble(16*sin(2.4*j)*p,-(9+7*j)*p,2.4+1.65*sin(j+1));
          flower(0,-25*p,10*k,0.85+p,true);
        } else {
          for(let j=0;j<4;j++) sparkle(r*cos(j*pi/2),r*0.59*sin(j*pi/2),6*k,white,p);
        }
      }
      ctx.restore();return true;
    }
    function mote(m,k) {
      const n=Math.floor(m.size*17), s=m.size*(0.42+0.58*k);
      if(m.color==="#bda3ff") {
        sparkle(m.x,m.y,s*3.9,ice,Math.atan2(m.vy,m.vx));return;
      }
      if(n%4===0 && (m.color==="#c38fff" || m.color==="#c9a7ff")) sparkle(m.x,m.y,s*1.8,ice);
      else if(n%4===0) bubble(m.x,m.y,s,m.color==="#ce8dff");
      else if(n%4===1) sparkle(m.x,m.y,s*2.55,n%3?white:rose,m.vx*0.02);
      else { oval(m.x,m.y,s*1.55,s*0.47,Math.atan2(m.vy,m.vx));paint(n%3?lilac:ice); }
    }
    function label(txt,k) {
      const heal=txt.color==="#c9a1ff", bonus=txt.color==="#e0b9ff", title=bonus||txt.color==="#ebafff";
      const off=1-k;
      // Split repeated contact numbers into short alternating lanes above the status plate.
      const hit=txt.color==="#d6c1ff" || txt.color==="#c38fff";
      let lane=0;
      if(hit) for(const other of floatingTexts) {
        if(other===txt) break;
        if(other.color===txt.color && Math.abs(other.x-txt.x)<36 && Math.abs(other.y-txt.y)<40) lane++;
      }
      const x=clamp(txt.x+txt.drift*off+(hit?(lane%2?14:-12):0),26,ARENA_SIZE-26);
      const y=Math.max(16,txt.y-(title?50:heal?21:36)-off*16);
      ctx.save();ctx.lineJoin="round";ctx.shadowBlur=0;
      ctx.font="900 "+(title?13:hit?15:18)+"px sans-serif";
      ctx.strokeStyle=ink;ctx.lineWidth=3.45;ctx.strokeText(txt.text,x,y);
      ctx.fillStyle=heal?"#a0fff4":bonus?rose:title?"#ffcefa":hit?"#e4e6ff":"#f7d5ff";
      ctx.fillText(txt.text,x,y);
      if(heal) {
        sparkle(x-20,y,6,ice);
        for(const s of sides) bubble(x+s*16,y+16-18*off,1.6+off);
      }
      ctx.restore();
    }
    return { mirage, umbrella, parasolHit, held, cauldron, jelly, status, slash, shatter, ring, motes, mote, labels, label };
  })();

  function drawCantarellaMirage() {
    const casters = getActiveFighters().filter((fighter) => (
      fighter.template.id === "05"
      && fighter.hp > 0
      && fighter.cantarellaMirageTimer > 0
    ));
    // One shared background even if both sides enter the dream at once.
    casters.forEach((caster, index) => {
      if (index !== 0) return;
      const remaining = Math.max(...casters.map(f => f.cantarellaMirageTimer));
      const age = Math.max(...casters.map(f => f.template.ultimateDuration - f.cantarellaMirageTimer));
      ctx.save();
      cantarellaVfx.mirage(age, remaining);
      ctx.restore();
    });
  }

  // 07 · 今汐。盘龙、逐光和落点只读取当前对局及原有特效的时间，不另设战斗计时。
  const jinhsiVfx = (() => {
    const pi = Math.PI, tau = 2*pi, sin = Math.sin, cos = Math.cos;
    const tint = colorWithAlpha, unit = x => clamp(x,0,1);
    const out = x => 1-(1-unit(x))**3;
    const smooth = x => { const q = unit(x); return q*q*(3-2*q); };
    const ink = "#07192c", tide = "#104666", sea = "#147b93", cyan = "#65e1ea";
    const mist = "#c0fbff", pearl = "#fffcea", gold = "#ffda7c", brass = "#ae6c31";
    const sides = [-1,1];
    function ramp(x,y,u,v,...colors) {
      const g = ctx.createLinearGradient(x,y,u,v);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
      return g;
    }
    function line(c,w) { ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); }
    function fill(c) { ctx.fillStyle=c; ctx.fill(); }
    function trace(...z) {
      ctx.beginPath();
      ctx.moveTo(z[0],z[1]);
      for(let i=2;i<z.length;i+=2) ctx.lineTo(z[i],z[i+1]);
    }
    function oval(x,y,r,b=r,a=0,start=0,end=tau) {
      ctx.beginPath(); ctx.ellipse(x,y,r,b,a,start,end);
    }
    function glow(x,y,r,c,intensity) {
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,tint(c,intensity));
      g.addColorStop(0.32,tint(c,intensity*0.52));
      g.addColorStop(1,tint(c,0));
      ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    function diamond(x,y,a,l,w,c) {
      const u=cos(a),v=sin(a);
      trace(x+l*u,y+l*v,x-v*w,y+u*w,x-l*u,y-l*v,x+v*w,y-u*w);
      fill(c);
    }
    const flare = new Path2D("M0 -1 Q.023 -.04 .72 0 Q.023 .04 0 1 Q-.023 .04 -.72 0 Q-.023 -.04 0 -1Z");
    function star(x,y,r,c=pearl,a=0) {
      ctx.save();
      ctx.translate(x,y); ctx.rotate(a); ctx.scale(r,r);
      ctx.fillStyle=c; ctx.fill(flare);
      ctx.restore();
    }
    function arcBand(r,start,span,w,wash,edge) {
      if (span<=0.001 || r<=0) return;
      ctx.save();
      ctx.rotate(start);
      ctx.beginPath(); ctx.arc(0,0,r,0,span);
      const n = LOW_POWER_DEVICE ? 14 : 26;
      for (let i=n;i>=0;--i) {
        const q=i/n, a=span*q, d=r-w*sin(q*pi)*(0.45+q*0.7);
        ctx.lineTo(d*cos(a),d*sin(a));
      }
      fill(wash);
      oval(0,0,r,r,0,span*0.043,span*0.99); line(edge,1.42);
      ctx.restore();
    }
    function dust(n,p,r,seed) {
      const count=LOW_POWER_DEVICE ? Math.ceil(n*0.56) : n;
      for(let j=0;j<count;++j) {
        const a=j*2.4 + seed, v=0.56+0.44*sin(8.26*j+seed);
        const d=r*(0.16+(0.49+v*0.37)*out(p));
        const x=d*cos(a), y=d*sin(a)-15*p;
        if(j%5===0) star(x,y,(7+v*10)*(1-p),j%2?gold:mist,a);
        else diamond(x,y,a, (6+12*v)*(1-p),0.55+1.25*v,j%3?gold:pearl);
      }
    }

    // 角的侧影。眼、须和下颚独立于鳞片与鬃毛运动。
    const profiles = {
      mane: "M19 -9 C-13 -32 -40 -1 -83 -20 Q-62 -4 -41 -4 L-63 4 Q-34 1 -21 6 Q-32 12 -60 13 Q-33 31 -8 17 L-19 31 Q-1 23 12 8Z",
      crest: "M-6 -7 C-23 -19 -34 -7 -65 -12 Q-49 -2 -28 -2 L-45 4 Q-18 1 -6 7Z",
      horn: "M3 -10 C-20 -35 -39 -28 -55 -26 Q-60 -34 -58 -45 Q-66 -38 -60 -26 C-71 -24 -77 -37 -91 -31 Q-82 -31 -73 -26 Q-61 -15 -47 -19 Q-50 -12 -63 -8 Q-48 -6 -40 -21 C-24 -23 -17 -12 -10 -5Z",
      ridge: "M-5 -12 C-35 -40 -54 -9 -79 -29 C-59 -15 -36 -36 -5 -12Z",
      tine: "M-32 -24 Q-47 -34 -39 -46 Q-51 -36 -41 -24Z",
      face: "M-27 2 L-33 -10 L-13 -5 L-21 -16 L-6 -11 L-7 -20 L7 -13 L15 -16 L19 -11 L33 -7 L47 -12 L42 -5 L42 1 L34 4 L23 2 Q11 1 8 8 L-7 16 L-18 21 L-12 12 L-38 12Z",
      brow: "M-19 -13 Q-8 -8 12 -9 L25 -7 L11 -5 L7 -1 L-6 -4 L-14 -1 L-8 -6Z",
      snout: "M17 -10 L35 -7 L46 -11 L41 -6 L32 -4 L28 -6 L23 -5Z",
      cheek: "M16 -2 L9 4 L-1 4 L-21 13 L-14 5 L-33 1 L-16 1 L-24 -5 L-4 0Z",
      eye: "M3 -5 L16 -5 L12 -2 L8 -2Z",
      mouth: "M5 3 Q21 -1 41 2 L37 7 L14 12 L4 11Z",
      jaw: "M5 5 L17 9 L34 8 L43 5 L39 12 L25 15 L9 14 L-4 20 L0 10Z",
      beard: "M11 12 Q5 29 -19 34 Q-9 31 -9 23 L-32 27 Q-6 17 3 9Z",
      teeth: "M39 2 L37 9 L34 3 L32 6 L30 2 L26 6 L24 2 L20 5 L19 2Z",
      fin: "M0 0 Q-5 -12 -28 -17 L-19 -8 L-36 -11 Q-27 -2 -13 1Z"
    };
    for (const key in profiles) profiles[key]=new Path2D(profiles[key]);
    function shape(name,c,edge,width=0.83) {
      ctx.fillStyle=c; ctx.fill(profiles[name]);
      if (edge) { ctx.strokeStyle=edge; ctx.lineWidth=width; ctx.stroke(profiles[name]); }
    }
    function head(x,y,a,size,flip,open,t) {
      ctx.save();
      ctx.translate(x,y); ctx.rotate(a); ctx.scale(size,size*flip);
      ctx.lineJoin="round";
      const metal=ramp(-11,-17,-73,-29,pearl,gold,"#b77e3f","#fff2b2",gold);
      const hair=ramp(1,0,-71,-5,pearl,mist,"#42c8e6",tide,tint(sea,0.12));
      glow(0,0,66,cyan,0.31);
      ctx.save();
      ctx.translate(15,-4); ctx.rotate(0.26); ctx.scale(0.74,0.92);
      shape("horn",metal,ink,1.4); shape("ridge",pearl);
      ctx.restore();
      shape("mane",ramp(-3,-22,-16,27,cyan,sea,ink,tide,"#3fbbcf"),tint(mist,0.68));
      for (let i=0;i<4;++i) {
        const z=i-1.5, y0=10*z;
        trace(-5,y0);
        ctx.bezierCurveTo(-43,y0-12,-61,y0+sin(6*t+i)*14,-97+7*i,y0-6+sin(t*4+i)*17);
        ctx.quadraticCurveTo(-43,y0,-18,y0-7);
        fill(hair);
      }
      shape("horn",metal,"#fff5ce",1.17);
      shape("ridge",pearl); shape("tine",gold,pearl);
      shape("crest",hair);
      shape("face",ramp(8,-17,10,14,"#3789a3",ink,"#0c3453",cyan),mist,0.88);
      shape("cheek",hair); shape("snout",mist);
      shape("brow",ramp(-9,-11,8,0,gold,ink,"#3e6381"),gold,0.83);
      shape("mouth",ink);
      ctx.save();
      ctx.translate(7,4); ctx.rotate(0.52*open); ctx.translate(-7,-4);
      shape("beard",ramp(2,13,-14,34,mist,sea,tint(tide,0.16)));
      shape("jaw",ramp(14,9,17,16,mist,tide,ink),gold,0.92);
      trace(25,9,27,6,29,9,35,5,35,9); fill(pearl);
      ctx.restore();
      shape("teeth",pearl);
      shape("eye",gold,pearl,0.6);
      diamond(10,-3.4,0,14,0.74,pearl);
      diamond(39,-6,-0.4,3,1,ink);
      diamond(-5,4,-0.19,5.4,2.2,gold);
      glow(11,-4,9,gold,0.44);
      for (let i=0;i<2;++i) {
        const z=sin(t*5+i*2.3)*9;
        trace(35,-2+i*3);
        ctx.bezierCurveTo(16,6+17*i,-12,34+z,-38,27+7*i);
        ctx.bezierCurveTo(-62,20+z,-85,25+i*14,-106-i*11,43+z-i*20);
        line(ramp(34,-2,-105,30,pearl,i?gold:cyan,tint(mist,0)),i?1.56:1.02);
      }
      if (open>0.18) {
        const p=unit(open);
        glow(34,9,21,mist,p*0.76);
        star(39,9,10*p,pearl);
      }
      ctx.restore();
    }

    // The body is a tapered strip around a moving centreline; each plate uses the local tangent.
    function dragon(sample,size,flip,open,t,small=false) {
      const n=small ? 15 : LOW_POWER_DEVICE ? 32 : 53;
      const nodes=[];
      for (let i=0;i<=n;i++) {
        const u=i/n, p=sample(u);
        nodes.push({x:p[0],y:p[1],r:size*(1-u**1.6)*(12.6+3.8*sin(pi*u))});
      }
      for(let i=0;i<=n;i++) {
        const v=nodes[i], a=nodes[Math.max(0,i-1)], b=nodes[Math.min(n,i+1)];
        const angle=Math.atan2(a.y-b.y,a.x-b.x);
        v.angle=angle; v.nx=-sin(angle)*flip; v.ny=cos(angle)*flip;
      }
      const tip=nodes[0];
      function edge(from,to,side) {
        const step=from<to ? 1 : -1;
        for(let i=from; ; i+=step) {
          const v=nodes[i];
          ctx.lineTo(v.x+side*v.r*v.nx,v.y+side*v.r*v.ny);
          if(i===to) break;
        }
      }
      function strip(a,b,c) { ctx.beginPath(); edge(0,n,a); edge(n,0,b); fill(c); }
      ctx.save();
      ctx.lineJoin="round"; ctx.lineCap="round";
      strip(-1.28,1.28,tint(cyan,0.17));
      strip(-1.01,1.01,ink);
      strip(-0.96,0.86,tide);
      strip(-0.97,-0.55,sea);
      strip(-1.01,-0.93,mist);
      strip(0.45,0.9,"#bd823f");
      strip(0.48,0.7,gold);
      strip(0.86,1.01,pearl);
      if(!small) {
        for (let i=n-1;i>=1;i--) {
          const v=nodes[i], w=v.r/14;
          ctx.save();
          ctx.translate(v.x,v.y); ctx.rotate(v.angle); ctx.scale(w,w*flip);
          if (i%2===0) {
            ctx.save(); ctx.translate(0,-9); ctx.rotate(0.08*sin(i+t*5));
            shape("fin",i%4 ? sea : "#1b6e85",i%4 ? cyan : gold,1.04);
            ctx.restore();
          }
          trace(1,-12,-5,-5,0,1,-4,6,2,12);
          line(i%3 ? "#38acc0" : gold,1.04);
          trace(-4,6,2,12); line(ink,0.8);
          if(i%4===1) diamond(-4,-5,0,6,2.3,pearl);
          ctx.restore();
        }
        for (const s of sides) {
          ctx.beginPath();
          for (let i=1;i<=n;++i) {
            const v=nodes[i], d=s*(v.r+size*(7+7*sin(i/n*17-t*6)));
            ctx.lineTo(v.x+v.nx*d,v.y+v.ny*d);
          }
          line(tint(s>0?gold:mist,0.72),1.08*size);
        }
        head(tip.x,tip.y,tip.angle,size,flip,open,t);
      } else {
        ctx.translate(tip.x,tip.y); ctx.rotate(tip.angle);
        trace(12,0,-7,-5,-4,-1,-10,4);
        fill(mist); line(gold,0.83);
        trace(-1,-2,-8,-7,-13,-6);line(gold,1.06);
        star(6,0,4,pearl);
      }
      ctx.restore();
    }

    // Use one continuous flight curve. The tail follows earlier points on the coil,
    // then follows the head through the ascent, high turn and final dive.
    function coil(x,y,s,time) {
      const a=-time*3.63, r=119+Math.min(0,time)*10;
      return [x+s*r*cos(a),y+0.74*r*sin(a)+10*sin(2*a)];
    }
    function course(cx,cy,mx,my,s) {
      const x=clamp(mx,198,ARENA_SIZE-198), y=clamp(my-131,132,ARENA_SIZE-163);
      const knots=[
        [-0.34,...coil(cx,cy,s,-0.34)],
        [0,cx+s*119,cy],
        [0.35,cx+s*124,Math.max(52,cy-149)],
        [0.81,x-s*86,y-45],
        [1.1,x-s*174,y+31],
        [1.45,x-s*112,y+106],
        [1.84,x+s*22,y+3],
        [2.13,x+s*117,y-64],
        [2.42,x+s*159,y-18],
        [2.72,mx+s*97,my-Math.min(my-37,108)],
        [3,mx+s*29,my-32],
        [3.33,mx-s*106,my+95],
        [3.7,mx-s*190,my+190]
      ];
      return h=>{
        if (h<=0) return coil(cx,cy,s,h);
        let i=1;
        while(i<knots.length-3 && h>knots[i+1][0]) i++;
        const a=knots[i-1],b=knots[i],c=knots[i+1],d=knots[i+2];
        const v=unit((h-b[0])/(c[0]-b[0])),w=v*v;
        const at=j=>b[j]+0.5*v*(c[j]-a[j]+v*(2*a[j]-5*b[j]+4*c[j]-d[j])+w*(3*(b[j]-c[j])+d[j]-a[j]));
        return [at(1),at(2)];
      };
    }
    function flight(u,time,fade=1) {
      const s=u.castX<=ARENA_SIZE/2?1:-1;
      const sample=course(u.castX,u.castY,u.markerX,u.markerY,s);
      const dive=smooth((time-2.35)/0.65);
      const size=0.78+0.36*out(time/0.65)+0.13*dive;
      ctx.save();
      ctx.globalAlpha*=fade;
      const [x,y]=sample(time);
      glow(x,y,95*size,cyan,0.32);
      if (time>2.38 && time<3.01) {
        const dx=u.markerX-x,dy=u.markerY-y, a=Math.atan2(dy,dx);
        const l=Math.hypot(dx,dy);
        ctx.save();
        ctx.translate(x,y); ctx.rotate(a);
        const v=unit((time-2.38)*2.6);
        const ray=ramp(27,0,l,0,pearl,gold,tint(gold,0.24));
        ctx.globalAlpha*=v;
        trace(28,0,l,0);
        line(tint(gold,0.3),8); line(ray,2.1);
        star(l,0,16*v,pearl,a);
        ctx.restore();
      }
      const trail=(1.39+0.18*dive)*(0.57+0.43*fade);
      dragon(q=>sample(time-q*trail),size,-s,dive,time+2);
      ctx.restore();
    }

    // Raised gold rim at the exact radius. The inner line counts down independently.
    function dial(r,p,large) {
      ctx.save();
      const spin=p*(large?1.41:0.81),m=large?8:4;
      const band=ramp(-r,0,r,0,cyan,pearl,gold,pearl,cyan);
      const glass=ctx.createRadialGradient(0,0,0,0,0,r);
      glass.addColorStop(0,tint(gold,0.13)); glass.addColorStop(0.24,tint(sea,0.04));
      glass.addColorStop(0.81,tint(sea,0.08)); glass.addColorStop(1,tint(gold,0.19));
      oval(0,0,r); fill(glass); line(tint(ink,0.82),5.2); line(band,large?2.8:2.15);
      oval(0,0,r-6); line(tint(gold,0.55),1.08);
      oval(0,0,r-10,r-10,0,-pi/2,-pi/2+tau*(1-p)); line(large?mist:pearl,2.23);
      const a=-pi/2+tau*(1-p);
      star((r-10)*cos(a),(r-10)*sin(a),10,gold,0.33);
      ctx.rotate(spin);
      for(let j=0;j<m;j++) {
        ctx.rotate(tau/m);
        diamond(r,0,0,17,7,ink); diamond(r,0,0,15,5.3,gold);
        diamond(r-1,0,0,10,2.9,tide); star(r-1,0,4,pearl);
        for(const s of sides) {
          ctx.save(); ctx.scale(1,s);
          trace(r-27,0,r-12,9,r-10,22,r-14,33); line(tint(gold,0.88),1.24);
          trace(r-39,0,r-22,9,r-20,19); line(tint(mist,0.58),0.88);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    function core(r,p,large) {
      ctx.save();
      ctx.rotate(-p*pi*0.55);
      const k=large?1:0.73;
      ctx.scale(k,k);
      for(let i=0;i<4;i++) {
        ctx.rotate(pi/2);
        trace(17,0,39,-5,54,0,39,5,17,0);
        fill(tint(gold,0.23)); line(gold,1.23);
        diamond(45,0,0,27,1.1,pearl);
        oval(0,0,38,38,0,0.18,pi/2-0.18); line(mist,1);
      }
      star(0,0,22,pearl,0.44);
      ctx.restore();
      if (large) {
        const sheen=unit((p-0.72)*3.6);
        if(sheen>0) glow(0,0,Math.min(135,r*0.65),gold,sheen*0.46);
      }
    }
    function timeLabel(x,y,txt,strong) {
      ctx.save();
      ctx.translate(clamp(x,53,ARENA_SIZE-53),clamp(y,21,ARENA_SIZE-21));
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.font="800 12px 'Trebuchet MS',sans-serif";
      const w=ctx.measureText(txt).width/2+10;
      trace(-w-6,0,-w,-10,w,-10,w+6,0,w,10,-w,10,-w-6,0);
      fill(tint(ink,0.91));line(tint(strong?gold:mist,0.8),0.92);
      diamond(-w-3,0,0,4,2,gold); diamond(w+3,0,0,4,2,gold);
      ctx.fillStyle=strong?gold:pearl; ctx.fillText(txt,0,0);
      ctx.restore();
    }
    function remaining(skill) {
      const t=skill.owner.template;
      return skill.phase==="channel" ? t.jinhsiSkillImpactDelay-(t.jinhsiSkillStopTime-skill.timer) : skill.timer;
    }
    function countdowns() {
      for(const skill of jinhsiSkills) {
        const t=remaining(skill), dy=skill.radius-23;
        if(skill.owner?.hp>0) timeLabel(skill.x,skill.y+(skill.y+dy<ARENA_SIZE-45?dy:-dy),"逐光 "+t.toFixed(1)+"s",t<=0.5);
      }
      for(const u of jinhsiUltimates) {
        if(!u.owner || u.owner.hp<=0) continue;
        if(u.phase==="charge") {
          const y=u.owner.y;
          timeLabel(u.owner.x,y+(y<ARENA_SIZE-119?87:-86),"蓄势 "+u.timer.toFixed(1)+"s",true);
        } else {
          const r=(u.owner.template.jinhsiUltimateRadius+u.owner.jinhsiRangeBonus)*CELL_SIZE;
          const dy=Math.min(145,r*0.68);
          timeLabel(u.markerX,u.markerY+(u.markerY+dy<ARENA_SIZE-63?dy:-dy),"天光落点 "+u.timer.toFixed(1)+"s",true);
        }
      }
    }
    function fixedLight(skill) {
      const f=skill.owner;
      if(!f || f.hp<=0) return;
      const left=remaining(skill),p=unit(1-left/f.template.jinhsiSkillImpactDelay);
      ctx.save();
      ctx.translate(skill.x,skill.y);
      ctx.globalAlpha=0.46+0.54*out(p*3.5);
      dial(skill.radius,p,false);
      core(skill.radius,p,false);
      const r=(1-p)*skill.radius*0.64+7;
      ctx.save();
      ctx.rotate(-p*pi);
      for(let i=0;i<4;i++) {
        oval(0,0,r,r,0,0,1.19);
        line(tint(mist,0.48),1.12);
        diamond(r,0,0,5.5,2,gold);
        ctx.rotate(pi/2);
      }
      ctx.restore();
      const k=out((p-0.43)*1.75);
      const g=ramp(0,-360,0,0,tint(gold,0),tint(gold,0.12*k),tint(pearl,0.4*k));
      ctx.fillStyle=g; ctx.fillRect(-8,-360,16,360);
      trace(0,-360,0,0); line(g,2.5);
      for(let j=0;j<7;j++) {
        const v=(p*1.8+0.37*j)%1;
        const x=cos(j*2.4+p*3)*27;
        diamond(x,-(1-v)*186,pi/2,9*sin(pi*v),1.4,tint(gold,k*0.9));
      }
      ctx.restore();
    }
    function charge(u) {
      const f=u.owner, s=u.castX<=ARENA_SIZE/2 ? 1 : -1;
      const p=unit(1-u.timer/u.maxTimer), t=2*p-2;
      ctx.save();
      ctx.translate(f.x,f.y);
      glow(0,0,155,tide,0.68);
      glow(0,0,89,gold,0.23+0.29*p);
      for(let i=0;i<3;i++) {
        ctx.save();
        ctx.rotate(i*pi/3+0.28*p);
        ctx.scale(1,0.5);
        arcBand(82+14*i,1.57*i-5*p,4.25,6,tint(cyan,0.29),tint(mist,0.64));
        ctx.restore();
      }
      for(let i=0;i<(LOW_POWER_DEVICE?12:22);i++) {
        const q=(p*1.5+i*0.618)%1,a=i*2.4+p*1.46,d=37+104*(1-q);
        diamond(d*cos(a),d*sin(a),a,13*sin(pi*q),1.4,i%3?gold:mist);
      }
      ctx.globalAlpha*=out(p*4);
      dragon(q=>coil(0,0,s,t-1.39*q),0.48+0.3*out(p),-s,smooth(p)*0.53,t+2);
      ctx.restore();
    }
    function world() {
      for (const skill of jinhsiSkills) fixedLight(skill);
      for (const u of jinhsiUltimates) {
        const f=u.owner;
        if(!f || f.hp<=0) continue;
        if(u.phase==="charge") { charge(u); continue; }
        const p=unit(1-u.timer/u.maxTimer);
        const r=(f.template.jinhsiUltimateRadius+f.jinhsiRangeBonus)*CELL_SIZE;
        ctx.save();
        ctx.translate(u.markerX,u.markerY);
        dial(r,p,true);
        core(r,p,true);
        for (let i=0;i<3;i++) {
          const d=r*(0.33+0.54*((0.96-p*1.3+i/3+1)%1));
          oval(0,0,d,d*0.95,i*2.1,0.08+p*2,3.71+p*2);
          line(tint(cyan,0.28),1.37);
        }
        ctx.restore();
        flight(u,p*3);
      }
    }

    // The initial cut checks a circle. Dragon Blade checks a directional sector.
    function slash(e,p) {
      const r=e.radius, k=1-p, q=out(p*1.74);
      const arc=e.jhFx==="blade", h=arc?e.arcHalfAngle:pi;
      ctx.save();
      ctx.translate(e.jhX,e.jhY);
      ctx.rotate(e.angle);
      ctx.globalAlpha*=unit(k*1.75);
      const silk=ramp(-0.3*r,-r,r,r,tint(sea,0.18),cyan,pearl,gold,tint(gold,0.16));
      const mistRing=ctx.createRadialGradient(0,0,1,0,0,r);
      mistRing.addColorStop(0,tint(tide,0)); mistRing.addColorStop(0.62,tint(sea,0.15));
      mistRing.addColorStop(0.96,tint(arc?cyan:gold,0.32*k)); mistRing.addColorStop(1,tint(pearl,0.19*k));
      trace(0,0); ctx.arc(0,0,r,-h,h); ctx.closePath(); fill(mistRing);
      oval(0,0,r,r,0,-h,h); line(tint(pearl,0.75*k),1.5);
      if (arc) {
        const a=-h+2*h*q;
        arcBand(r,-h,2*h,0.24*r*k,silk,pearl);
        arcBand(0.94*r,-h,2*h*q,0.11*r*k,tint(gold,0.57),gold);
        arcBand(0.82*r,-h*0.91,1.82*h,0.07*r,silk,mist);
        ctx.save();
        ctx.rotate(a);
        diamond(r*0.6,0,0,r*0.44,4.4*k,pearl);
        star(r*0.91,0,22*k,gold,0.4);
        ctx.restore();
        const span=Math.min(2*h*q,1.85);
        if(span>0.05 && k>0.25) {
          ctx.globalAlpha*=unit((k-0.25)*3);
          dragon(u=>[r*0.88*cos(a-u*span),r*0.88*sin(a-u*span)],0.33,1,0.44,p);
        }
      } else {
        for(let i=0;i<2;i++) {
          arcBand(r*(1-0.06*i),q*2.5+i*pi,2.96,0.21*r*k,silk,i?gold:pearl);
        }
        ctx.save();
        ctx.translate(r*0.53,0); ctx.rotate(-0.22);
        ctx.scale(0.45,1);
        arcBand(r*0.92,-1.64+p*0.52,3.08,0.38*r*k,silk,pearl);
        ctx.restore();
        const x=0.62*r;
        diamond(x,-0.34*r*(1-q),1.32,0.96*r*k,3.25*k,pearl);
        star(x,r*(q-0.52),18*k,gold,-0.21);
      }
      ctx.restore();
    }
    function windup(f, angle) {
      const u=unit(1-f.jinhsiAttackWindup/f.template.jinhsiEmpoweredWindup);
      const r=f.template.jinhsiEmpoweredRange*CELL_SIZE,h=f.template.jinhsiArcAngle/2;
      ctx.save();
      ctx.translate(f.x,f.y); ctx.rotate(angle);
      const cast=ramp(0,0,r,0,tint(sea,0),tint(cyan,0.05),tint(mist,0.14));
      trace(0,0); ctx.arc(0,0,r,-h,h);ctx.closePath();fill(cast);
      for(const s of sides) {
        const x=r*cos(h),y=s*r*sin(h);
        trace(0,0,x,y); line(tint(mist,0.54),1.1);
        star(x,y,6+4*u,gold);
      }
      oval(0,0,r,r,0,-h,h);line(tint(cyan,0.73),1.55);
      for (const s of sides) {
        const start=s===1?h*(1-u):-h;
        oval(0,0,r-4,r-4,0,start,start+h*u);line(pearl,2);
        const a=s*h*(1-u);
        star((r-4)*cos(a),(r-4)*sin(a),8+4*u,gold,0.21);
      }
      ctx.restore();
    }
    function orbit(f,r,t) {
      if (f.jinhsiUltimatePhase==="charge") return;
      ctx.save();
      for (let i=0;i<3;i++) {
        const direction=i===1?-1:1;
        const angle=t*(1.58+0.17*i)*direction+tau*i/3+f.side*0.81;
        const d=r+15+6*i;
        dragon(v=>{
          const a=angle-direction*v*1.18;
          const w=d+sin(5*v+2.7*t)*1.9;
          return [w*cos(a),w*sin(a)];
        },0.22,direction,0,t,true);
      }
      ctx.restore();
    }
    function seals(f,r) {
      if (f.jinhsiUltimatePhase!=="idle" || f.hp<=0) return;
      const n=f.jinhsiUltimateUnlocked?4:f.jinhsiAttackCount;
      if(n===0 && !f.jinhsiEmpowered) return;
      ctx.save();
      for(let i=0;i<4;i++) {
        const a=-pi/2+(i-1.5)*0.36, d=r+10;
        const x=d*cos(a),y=d*sin(a);
        diamond(x,y,a,6.8,4.4,ink);
        diamond(x,y,a,5.4,3.12,i<n?gold:f.jinhsiEmpowered?sea:"#6a665f");
        if(i<n) diamond(x,y,a,3.9,1.15,pearl);
      }
      ctx.restore();
    }
    function pillar(e,p) {
      const k=1-p,r=e.radius,q=out(p*2.18);
      ctx.save();
      ctx.translate(e.x,e.y);
      ctx.globalAlpha*=k;
      glow(0,0,r*1.08,sea,0.44);
      glow(0,0,r*0.71,gold,0.68*k);
      const height=ARENA_SIZE;
      const w=4+Math.min(48,r*0.3)*k*k;
      const g=ramp(-w,0,w,0,tint(gold,0),tint(gold,0.45),pearl,tint(gold,0.45),tint(gold,0));
      ctx.fillStyle=g;
      ctx.fillRect(-w,-height,2*w,height);
      diamond(0,-height/2,pi/2,height*0.75,4+3*k,pearl);
      for(let i=0;i<8;i++) {
        const x=w*(0.87+0.74*sin(i*4.21))*(i%2?1:-1);
        const y=-((i*0.17+p*1.2)%1)*380;
        diamond(x,y,pi/2,34+22*cos(i),1.2,i%2?mist:gold);
      }
      for (let i=0;i<3;++i) {
        const d=r*(0.19+q*(0.8-i*0.19));
        oval(0,0,d,d*(i===0?1:0.42),-0.24*i);
        line(tint(cyan,0.39),7*k); line(i?mist:gold,2.5*k);
      }
      star(0,0,r*0.51*k**3,pearl,1.34);
      dust(24,p,r,0.46);
      ctx.restore();
    }
    function ascend(e,p) {
      ctx.save();
      ctx.translate(e.x,e.y);
      ctx.globalAlpha*=1-p;
      const w=e.radius*0.58;
      for(let i=0;i<5;++i) {
        ctx.save();
        ctx.translate(0,-out(p)*e.radius*i*0.29);
        ctx.scale(1,0.28);
        const a=i*1.8-p*5;
        arcBand(w*(1-i*0.12),a,4.32,11,tint(sea,0.46),i%2?mist:gold);
        ctx.restore();
      }
      for(let i=0;i<17;++i) {
        const v=(i*0.618+p)%1;
        diamond((0.15+0.52*v)*w*cos(i*4),-v*e.radius,pi/2,26*sin(pi*v),1.3,i%2?gold:cyan);
      }
      ctx.restore();
    }
    function impact(e,p) {
      const k=1-p,r=e.radius,q=out(p*1.73),v=0.13+0.87*q;
      ctx.save();
      ctx.translate(e.x,e.y);
      ctx.globalAlpha*=unit(1.5*k);
      glow(0,0,r,sea,0.57*k);
      ctx.save();
      ctx.scale(1,0.73);
      for(let i=0;i<13;i++) {
        const a=i*tau/13+0.11*sin(i*4.5);
        ctx.save();
        ctx.rotate(a);
        const l=r*(0.52+0.37*cos(3.8*i))*out(p*5+0.22);
        trace(12,0,l*0.35,6,l*0.48,-7,l*0.74,1,l,-4);
        line(tint(ink,0.65),6.1*k); line(i%4?gold:mist,2.2*k);
        trace(l*0.48,-7,l*0.58,-16,l*0.69,-18); line(tint(pearl,0.8),1.19*k);
        ctx.restore();
      }
      ctx.restore();
      const silk=ramp(-r,0,r,0,cyan,mist,gold,pearl,cyan);
      for (let j=0;j<3;j++) {
        const d=r*(v-j*q*0.18);
        ctx.save();
        ctx.globalAlpha*=k;
        oval(0,0,d);line(tint(cyan,0.28),12*k);line(silk,2.2);
        for(let i=0;i<3;++i) {
          const a=tau*i/3+j*0.71+0.64*p;
          arcBand(d,a,1.72,(j?9:24)*k,silk,j?mist:pearl);
        }
        ctx.restore();
      }
      const n=LOW_POWER_DEVICE?16:32;
      for(let i=0;i<n;i++) {
        const a=i*2.4,f=0.5+0.49*sin(i*4.1),d=r*v*(0.44+0.54*f);
        const x=d*cos(a),y=d*sin(a)*0.81;
        const h=r*(0.08+0.29*f)*sin(pi*Math.sqrt(p))*k;
        ctx.save();
        ctx.translate(x,y);ctx.rotate(0.4*cos(a));
        const c=ramp(0,0,0,-h-1,tint(sea,0.09),i%4?mist:gold,tint(mist,0.1));
        trace(-9*k,0,1,-h*0.73,5,-h,6*k,0);fill(c);
        diamond(3,-h,1.96,0.28*h,1.47,i%3?mist:gold);
        ctx.restore();
      }
      ctx.restore();
      // Briefly retain the descending silhouette on contact, never a second hit.
      if(p<0.28) flight(e.jhFlight,3,unit(1-p/0.28));
      ctx.save();
      ctx.translate(e.x,e.y);
      ctx.globalAlpha*=k;
      glow(0,0,r*0.57, gold,0.7*k*k);
      for (const a of [0.17,2.12]) {
        diamond(0,0,a,r*k**7,9*k**5,gold);
        diamond(0,0,a,r*k**6,4*k**4,pearl);
      }
      star(0,0,r*0.32*k**6,pearl,1.2);
      dust(39,p,r,1.73);
      ctx.restore();
    }
    function mote(m) {
      const k=m.life/m.maxLife,n=Math.floor(m.size*11);
      if(n%4===0) star(m.x,m.y,2.75*m.size*k,n%3?pearl:mist,m.vx*0.02);
      else diamond(m.x,m.y,Math.atan2(m.vy,m.vx),m.size*(1.2+1.85*k),m.size*0.46,[gold,pearl,cyan][n%3]);
    }
    function draw(e,p) {
      if(e.jhFx==="cut"||e.jhFx==="blade") slash(e,p);
      else if(e.jhFx==="pillar") pillar(e,p);
      else if(e.jhFx==="ascent") ascend(e,p);
      else if(e.jhFx==="land") impact(e,p);
      else if(e.jhFx==="lift") {
        ctx.save();ctx.translate(e.x,e.y);
        ctx.globalAlpha*=1-p;
        glow(0,0,118,cyan,0.55);
        dust(21,p,158,-0.25);
        ctx.restore();
      }
    }
    return { world, orbit, windup, seals, draw, countdowns, mote };
  })();

  function drawCantarellaCauldrons() {
    for (const b of cantarellaCauldrons) if (b.hp > 0) cantarellaVfx.cauldron(b);
  }

  function drawCantarellaJellies() {
    for (const u of cantarellaJellies) if (u.hp > 0) cantarellaVfx.jelly(u);
  }

  function drawCantarellaUmbrellas() {
    for (const u of cantarellaUmbrellas) cantarellaVfx.umbrella(u);
  }

  function drawHeartSystem() {
    heartVfx.world();
  }

  // 09 · 心。整个模块只读对局对象，所有装饰均由现有位置、阶段和时钟驱动。
  const heartVfx = (() => {
    const {sin,cos,PI:pi} = Math, tau=2*pi, mid=ARENA_SIZE/2, far=ARENA_SIZE-BOUNDARY;
    const ink="#241223", red="#ea294a", vermilion="#ff5353", blush="#ff96a5", gold="#ffca79", ivory="#fff3cf";
    const jade="#4fd69b", mint="#c4ffbc", cyan="#9ef6ff", azure="#459dff";
    const tint=colorWithAlpha, unit=v=>clamp(v,0,1), out=v=>1-(1-unit(v))**3, sides=[-1,1];
    const motes=new Set(["#ff5b73","#ff6b83","#b8f3a6","#9bcfff","#ffb0a8","#ff9eaf"]);
    const labels=new Set(["#ff5b73","#8ee17e","#75bfff","#ff8d8d"]);
    const rings=new Set(["#ff9cad","#88dd79","#8ee17e","#75bfff","#ff8191","#ff9aaa","#ff6f84"]);
    function fill(c) { ctx.fillStyle=c;ctx.fill(); }
    function line(c,w) { ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(); }
    function path(...xy) {
      ctx.beginPath();ctx.moveTo(xy[0],xy[1]);
      for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);
    }
    function oval(x,y,r,h=r,a=0,start=0,end=tau) {
      ctx.beginPath();ctx.ellipse(x,y,r,h,a,start,end);
    }
    function ramp(x,y,ex,ey,...colors) {
      const g=ctx.createLinearGradient(x,y,ex,ey);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    }
    function glow(x,y,r,c,k) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,tint(c,k));g.addColorStop(0.42,tint(c,k*0.45));g.addColorStop(1,tint(c,0));
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    function diamond(x,y,rx,ry,c,a=0,edge) {
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      path(0,-ry,rx,0,0,ry,-rx,0);ctx.closePath();fill(c);
      if(edge)line(edge,1);ctx.restore();
    }
    function star(x,y,r,c,a=0) {
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      path(0,-r);ctx.quadraticCurveTo(0.09*r,-0.08*r,0.72*r,0);
      ctx.quadraticCurveTo(0.09*r,0.08*r,0,r);ctx.quadraticCurveTo(-0.09*r,0.08*r,-0.72*r,0);
      ctx.quadraticCurveTo(-0.09*r,-0.08*r,0,-r);fill(c);ctx.restore();
    }
    function band(r,a,span,w,c) {
      ctx.save();ctx.rotate(a);ctx.beginPath();ctx.arc(0,0,r,0,span);
      for(let i=15;i>=0;i--) {
        const v=i/16,d=r-w*sin(v*pi)*(1.36-v*0.7);
        ctx.lineTo(d*cos(v*span),d*sin(v*span));
      }
      ctx.closePath();fill(c);ctx.restore();
    }
    function leaf(x,y,length,w,a,c,vein=false) {
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      path(0,0);ctx.bezierCurveTo(0.28*length,-w,0.62*length,-w*0.91,length,-w*0.41);
      ctx.quadraticCurveTo(length*0.67,-w*0.3,length*0.46,w*0.17);
      ctx.quadraticCurveTo(length*0.16,w*0.51,0,0);fill(c);
      if(vein){path(0,0);ctx.quadraticCurveTo(length*0.46,-w*0.5,length*0.91,-w*0.42);line("#fffbc5a4",0.53);}
      ctx.restore();
    }
    function blossom(x,y,r,a,c) {
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      for(let i=0;i<5;i++) {
        path(0,0);ctx.bezierCurveTo(-0.54*r,-0.55*r,-0.22*r,-0.97*r,0,-r);
        ctx.bezierCurveTo(0.21*r,-0.96*r,0.56*r,-0.57*r,0,0);fill(c);ctx.rotate(tau/5);
      }
      oval(0,0,r*0.26);fill(ink);star(0,0,r*0.4,ivory);ctx.restore();
    }
    // The red wheels are drawn at the projectile, never at its intended target.
    function wheel(u) {
      const r=u.r, t=visualTime, spin=t*8.25+u.phase;
      const delay=u.owner.template.heartWheelDelay, q=unit(1-u.delay/delay);
      const flight=unit((u.owner.template.heartWheelLife-u.life-delay)*11);
      ctx.save();ctx.globalCompositeOperation="source-over";ctx.shadowBlur=0;
      ctx.translate(u.x,u.y);ctx.rotate(Math.atan2(u.vy,u.vx));
      if(u.activated && flight>0) {
        const len=flight*Math.min(62,Math.hypot(u.vx,u.vy)*0.106);
        const sway=sin(11*t+u.phase)*3.2;
        const ribbon=ramp(-len,0,1,0,"#ed133700","#d4214477","#ff5c69dd","#fff0b8");
        path(-len,sway);ctx.bezierCurveTo(-len*0.61,-5,-23,-3,0,-5);
        ctx.lineTo(0,5);ctx.bezierCurveTo(-20,2,-len*0.52,5,-len,sway);
        fill(ribbon);
        for(const s of sides) {
          path(-len,sway+s*4);ctx.bezierCurveTo(-len*0.4,-s*5,-15,s*9,0,s*3);
          line(ramp(-len,0,0,0,"#ffe28d00",s<0?blush:gold,ivory),0.93);
        }
      }
      ctx.rotate(spin);ctx.scale(0.76+0.24*q,0.76+0.24*q);
      glow(0,0,r*2.8,red,0.75);
      oval(0,0,r);fill("#490f29cb");line("#ff3359",2.6);
      oval(0,0,r*0.67);line(ivory,0.97);
      for(let i=0;i<6;i++) {
        path(-1,-r*0.84);ctx.quadraticCurveTo(0.7,-r*1.37,r*0.81,-r*1.4);
        ctx.quadraticCurveTo(r*0.32,-r*1.16,r*0.51,-r*0.78);
        fill(i%2?"#ff6570":"#fc384d");
        path(-1,-r*0.92);ctx.quadraticCurveTo(1,-r*1.37,r*0.8,-r*1.4);line(i%2?ivory:gold,0.93);
        ctx.rotate(pi/3);
      }
      blossom(0,0,r*0.58,-spin*1.5,gold);star(0,0,3.8,ivory,-spin);
      if(!u.activated) {
        oval(0,0,r+5,r+5,0,0,q*tau);line("#ffe0a3",1);
        star(0,-r-5,4,ivory);
      }
      ctx.restore();
    }
    function bamboo(b) {
      const t=visualTime+b.phase,r=b.r, s=clamp(r/16,0.8,1.1);
      ctx.save();ctx.translate(b.x,b.y);
      glow(0,0,r*1.92,jade,0.4);
      oval(0,0,r);fill("#10373587");line("#a1ffbfbb",1.24);
      for(let i=0;i<3;i++)band(r-2,t*0.4+i*tau/3,1.65,2.35,i===1?ivory:jade);
      oval(0,5,r*0.76,r*0.26);fill("#06352caf");line("#9ff49c99",0.92);
      ctx.scale(s,s);ctx.lineCap="round";
      const wind=sin(t*1.85)*0.052+cos(b.angle)*0.15;
      ctx.rotate(wind);
      const shaft=ramp(-4,0,4,0,"#095042","#43ac71","#cdffa6","#3fbc83","#116656");
      for(let j=0;j<3;j++) {
        const y=7-13*j;
        path(-3.9,y,-3.55,y-12,3.55,y-12,3.9,y);ctx.closePath();fill(shaft);line("#123e34",0.72);
        oval(0,y-12.5,4.52,1.32);fill("#153d34");line(mint,0.83);
        path(-3.7,y-10.7,3.6,y-10.7);line("#dce884",0.95);
      }
      for(let i=0;i<3;i++) {
        const sign=i===1?-1:1,y=-5-i*12;
        ctx.save();ctx.translate(0,y);ctx.scale(sign,1);ctx.rotate(0.09*sin(t*2.76+i)-0.07*i);
        path(0,0);ctx.quadraticCurveTo(9,-10,18,-8);line("#aee796",1.05);
        leaf(6,-5,14,4.3,-1+i*0.13,mint,true);
        leaf(10,-7,15,4.9,-0.27,"#69da91",true);
        leaf(13,-8,13,4.5,0.72+0.16*sin(t*2),jade,true);
        ctx.restore();
      }
      path(-4,0,4,-3);line("#ffdd88",1.55);diamond(0,-1,2.1,3.3,"#b03830",0,ivory);
      for(let i=0;i<3;i++) {
        const p=(t*0.32+0.33*i)%1;
        star(14*sin(4*p+i*3),4-38*p,2.8*sin(pi*p),ivory,t*0.53);
      }
      ctx.restore();
    }
    function axis(o) {
      const t=visualTime+o.phase, fade=0.45+0.55*unit(o.life/0.38);
      const h=far-BOUNDARY;
      ctx.save();ctx.translate(o.x,BOUNDARY);ctx.globalAlpha*=fade;
      ctx.fillStyle=ramp(-15,0,15,0,"#2f82ff00","#578cfa22","#b0f5ff8b","#418bfa25","#4196ff00");
      ctx.fillRect(-15,0,30,h);
      ctx.setLineDash([8,9]);ctx.lineDashOffset=-t*48;
      path(0,0,0,h);line("#affaffce",1.32);ctx.setLineDash([]);
      for(let i=0;i<9;i++) {
        const y=((i/9+t*0.21)%1)*h;
        path(-5,y,0,y+6,5,y);line("#8cf1ffc0",1.23);
      }
      const pulse=1-unit(o.spawnClock);
      for(const s of sides) {
        path(s*27,1,s*9,1,0,10);line("#498bdc",4);line(cyan,1.24);
        diamond(s*30,1,3,3,ivory);
      }
      diamond(0,2,6,10,"#224d85",0,cyan);
      if(o.life>o.spawnClock)star(0,2,6+10*pulse,ivory);
      ctx.restore();
    }
    function blue(o) {
      const t=visualTime+o.phase,r=o.radius;
      ctx.save();ctx.translate(o.x,o.y);
      const l=Math.min(o.y-BOUNDARY,1.66*r);
      if(l>2) {
        const flow=ramp(0,-l,0,0,"#4fcbff00","#3d9bff39","#6de6ffab");
        for(let i=-2;i<=2;i++) {
          const x=r*i*0.31;
          path(x,-l,x-0.12*r,0,x+0.12*r,0);fill(flow);
          path(x,-l,x,0);line(flow,1.12);
        }
      }
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,"#9bffff99");g.addColorStop(0.34,"#387be579");
      g.addColorStop(0.77,"#142e6caa");g.addColorStop(0.94,"#459effad");g.addColorStop(1,"#9af9ffbf");
      oval(0,0,r);fill(g);line("#132850",4);line(cyan,2.1);
      const sheen=ramp(-r,0,r,0,azure,cyan,ivory,cyan,azure);
      for(let i=0;i<6;i++) {
        const a=t*1.37+i*pi/3;
        band(r*0.94,a,0.94,r*0.089,sheen);
        const b=i*pi/3-t*0.89;
        diamond(cos(b)*r*0.78,sin(b)*r*0.78,3,5,"#225cb4",b,cyan);
      }
      oval(0,0,r*0.78);line("#92deffcc",1);
      ctx.save();ctx.rotate(t*0.78);
      for(let i=0;i<4;i++) {
        path(0,-r*0.63,r*0.55,-r*0.34,r*0.35,-r*0.31,r*0.27,-r*0.09);
        line("#7ceaffc7",1.05);ctx.rotate(pi/2);
      }
      ctx.restore();
      for(const s of sides) {
        path(0,r*0.52,s*r*0.38,-r*0.26,s*r*0.15,-r*0.15,0,-r*0.54);ctx.closePath();
        fill(s>0?"#327dcd":"#69cfff");line(s>0?cyan:ivory,1.43);
      }
      diamond(0,0,r*0.15,r*0.31,"#14397e",0,ivory);
      star(0,0,r*0.25,cyan);
      for(let i=0;i<3;i++) {
        const v=(t*1.77+i/3)%1;
        path(-r*0.29,r*(0.35+0.3*v),0,r*(0.57+0.3*v),r*0.29,r*(0.35+0.3*v));
        line(tint(ivory,sin(pi*v)*0.87),1.9);
      }
      ctx.restore();
    }
    // The same hollow flame is used on the lantern, the moon and the dividers.
    function flame(x,y,r,c) {
      ctx.save();ctx.translate(x,y);ctx.scale(r,r);
      path(0,-1);ctx.bezierCurveTo(-0.44,-0.32,-0.31,-0.15,0,0.84);
      ctx.bezierCurveTo(0.32,-0.15,0.42,-0.32,0,-1);
      ctx.moveTo(0,-0.61);ctx.bezierCurveTo(0.13,-0.23,0.13,-0.12,0,0.28);
      ctx.bezierCurveTo(-0.13,-0.12,-0.13,-0.23,0,-0.61);
      ctx.fillStyle=c;ctx.fill("evenodd");
      for(const s of sides) {
        path(s*0.51,-0.47);ctx.quadraticCurveTo(s*0.52,0.13,0,1.12);ctx.quadraticCurveTo(s*0.26,0.17,s*0.51,-0.47);fill(c);
      }
      ctx.restore();
    }
    function lantern(l) {
      const t=visualTime+l.phase, r=l.owner.template.heartLanternRadius*CELL_SIZE;
      const bounds=heartSkillBounds(l.owner);
      const tail=Math.min(l.distanceTraveled,96);
      ctx.save();
      // The radius is measured from the lamp's actual position. Only the silk tassel sways.
      ctx.save();ctx.beginPath();ctx.rect(BOUNDARY,BOUNDARY,far-BOUNDARY,far-BOUNDARY);ctx.clip();
      ctx.translate(l.x,l.y);
      const light=ctx.createRadialGradient(0,0,0,0,0,r);
      light.addColorStop(0,"#ff883647");light.addColorStop(0.49,"#ff584024");
      light.addColorStop(0.88,"#f7253e23");light.addColorStop(1,"#ff914159");
      oval(0,0,r);fill(light);line("#813024a3",4);line("#ffbc70",1.85);
      oval(0,0,r-5);line("#ff99908c",1);
      const n=LOW_POWER_DEVICE?16:24;
      for(let i=0;i<n;i++) {
        const a=t*0.18+tau*i/n;
        if(i%3===0) {
          band(r-8,a,0.62,3.4,"#ff926da9");
          diamond(cos(a)*r,sin(a)*r,8,3.5,"#c23a2b",a,ivory);
          star(cos(a)*r,sin(a)*r,3,ivory,a);
        } else {
          const p=(t*0.57+i*0.726)%1;
          const d=r*(0.34+0.62*p);
          diamond(d*cos(a),d*sin(a),4.9*sin(pi*p),1.25,i%2?gold:blush,a);
        }
      }
      ctx.restore();
      if(tail>1) {
        for(let i=0;i<3;i++) {
          ctx.beginPath();
          for(let j=0;j<=16;j++) {
            const q=j/16, pos=heartBorderPoint(l.borderDistance-l.direction*tail*q,bounds);
            const x=pos.x+sin(q*6-t*4+i)*q*9+(i-1)*3, y=pos.y+cos(q*6-t*4+i)*q*9;
            if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);
          }
          line(i===1?"#ff4e4094":"#ffcf858c",i===1?3:0.97);
        }
        for(let i=0;i<8;i++) {
          const p=(t*1.6+i*0.618)%1, pos=heartBorderPoint(l.borderDistance-l.direction*tail*p,bounds);
          star(pos.x+11*sin(i+t),pos.y-9*p+6*cos(i*3),3.41*sin(pi*p),i%2?ivory:gold,t);
        }
      }
      ctx.translate(l.x,l.y);glow(0,0,58,"#ff6333",0.72+0.09*cos(5*t));
      ctx.rotate(0.079*sin(t*3.6));ctx.lineJoin="round";
      const cord=sin(t*4.2)*4;
      path(0,14);ctx.quadraticCurveTo(cord,19,cord,23);line(gold,1.1);
      diamond(cord,23,3,4,red,0,gold);
      for(let i=-2;i<=2;i++) {
        path(cord,26);ctx.quadraticCurveTo(cord+i,29,2*cord+i*1.3,33-Math.abs(i));
        line(i%2?gold:vermilion,1.24);
      }
      oval(0,-17,5,7);line(gold,1.16);
      path(-11,-16,-16,-9,-13,11,-8,16,8,16,13,11,16,-9,11,-16);
      ctx.closePath();fill(ramp(-16,0,16,0,"#940f24","#ef3f28","#ffbe55","#f03c27","#841328"));line("#ffebaa",1.36);
      for(const s of sides) {
        path(s*6,-15,s*9,-9,s*7,11,s*5,15);line("#661325",1.45);
        path(s*6,-15,s*9,-9,s*7,11,s*5,15);line(gold,0.74);
        path(s*13,-7,s*10,9);line("#ffb954",0.9);
      }
      for(let i=0;i<6;i++) {path(-12,-7+3.24*i,12,-7+3.24*i);line("#ffcc7940",0.7);}
      for(const s of sides) {
        const y=s*15;
        ctx.fillStyle=ink;ctx.fillRect(-11,y-1.9,22,3.8);
        path(-12,y,12,y);line(gold,1.24);
      }
      diamond(0,0,8,12,"#a71926",0,gold);flame(0,0,8.9,ivory);
      star(8,-12,4+1.8*sin(t*2),ivory,0.45);ctx.restore();
    }
    function slow(u) {
      const k=unit(u.heartLanternSlowTimer/0.16),tiny=!!u.isJellyfish,t=visualTime;
      const r=u.r+(tiny?5:8);
      ctx.save();ctx.translate(u.x,u.y);ctx.globalAlpha*=k;
      oval(0,0,r);line("#fc786658",1.72);
      for(let j=0;j<3;j++) {
        const a=-t*1.2+j*tau/3;
        band(r,a,1.64,2.7,"#ff765d");diamond(r*cos(a),r*sin(a),3.5,2,gold,a);
      }
      if(!tiny) {
        const otherBadge = u.cantarellaPoisonStacks || u.cantarellaDreamed || u.cantarellaFear;
        let y = -r - 10 - (otherBadge ? 19 : 0);
        if (u.y + y < BOUNDARY + 8) {
          y = r + 12 + (otherBadge && u.y - u.r - 26 < BOUNDARY ? 19 : 0);
        }
        const x = clamp(u.x, BOUNDARY + 43, far - 43) - u.x;
        replayRoundedRect(ctx,x-43,y-7,86,14,7);fill("#39101eee");line("#ff947f",0.85);
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="800 9px sans-serif";
        ctx.fillStyle="#ffe7b3";ctx.fillText("踏月归心 减速"+Math.round(100*u.heartLanternSlow)+"%",x,y);
      }
      ctx.restore();
    }
    // A running fox made of vermilion silk, with a white-hot spine and trailing fur.
    const foxBody=new Path2D("M-100 -1 Q-89 -6 -87 -12 L-76 -19 L-69 -37 Q-62 -32 -62 -24 L-43 -39 L-51 -17 Q-37 -23 -24 -15 Q-2 -25 21 -12 Q38 -3 50 -14 Q41 0 31 5 Q45 9 61 20 Q69 23 80 20 L72 27 Q52 28 26 16 L43 28 L28 24 Q9 9 -3 11 L4 6 Q-16 14 -35 10 Q-54 18 -80 16 L-91 20 L-88 14 Q-74 11 -62 9 L-48 1 L-64 2 L-74 6 L-86 5 Z");
    const foxMane=new Path2D("M-15 -15 Q-30 -10 -42 -15 L-34 -12 L-57 -11 L-48 -8 L-67 -7 Q-50 -3 -38 -2 L-48 5 Q-38 3 -30 1 L-38 8 Q-16 2 0 5 L-13 -1 Q1 0 15 -5 Q3 -14 -15 -15Z");
    function fox(x,y,size,t,a) {
      ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(a);ctx.lineJoin="round";
      glow(-34,-4,66,red,0.67);
      for(let j=0;j<4;j++) {
        const f=sin(4.4*t+j*1.83), y0=-12+j*7, y1=-54+j*27+11*f;
        const x1=114-12*cos(j*3.8+t*2);
        path(12,y0);ctx.bezierCurveTo(53,-49+18*j+14*f,65,y1+24,x1,y1);
        ctx.bezierCurveTo(x1-38,y1+36,51,-30+j*21+17*f,15,y0+11);
        fill(ramp(14,0,x1,0,"#ffbaba","#fb1349","#ae042d","#f944410d"));line("#ffbd7987",0.96);
        path(23,y0+2);ctx.bezierCurveTo(51,-43+18*j+13*f,65,y1+28,x1-5,y1+4);
        line(j===1?ivory:"#ff9a90",1.28);
      }
      ctx.fillStyle=ramp(0,-26,0,24,"#a8002b","#f11b45","#ff5072","#ad052b");ctx.fill(foxBody);
      ctx.strokeStyle="#ffc477";ctx.lineWidth=1.34;ctx.stroke(foxBody);
      ctx.fillStyle=ramp(-65,0,20,0,"#ff507a",ivory,"#fffaf3","#ff89a4");ctx.fill(foxMane);
      path(-62,-21,-48,-33,-55,-18);fill("#581125");
      path(-96,-1,-102,-1,-97,2);fill(ink);
      path(-87,-9,-74,-13,-79,-8);fill("#4e0c26");
      path(-86,-9,-76,-12,-80,-8);fill(ivory);
      star(-81,-10,4.7,"#fff3e1",1.17);
      path(-69,-13,-65,-6,-59,-5);line(gold,1.05);
      path(-69,-33,-64,-23,-70,-25);fill("#ff7390");
      path(-48,-11);ctx.bezierCurveTo(-27,-28,-10,-30,8,-20);
      ctx.bezierCurveTo(-4,-25,-17,-21,-24,-17);fill("#ff4877");line("#ffc281",0.8);
      path(-53,3,-37,7,-17,3,-36,11,-55,7);fill("#ffc9ba");
      path(-4,9);ctx.bezierCurveTo(22,14,40,42,76,31);line("#ffba8e",1.1);
      path(-59,4,-71,6,-82,9,-87,14,-77,12,-66,11,-46,5);fill("#f54455");line("#ffac75",0.87);
      ctx.restore();
    }
    // Architecture on the sealed side. Tower silhouettes are stable in replays.
    function spire(x,y,h,w,c,lit) {
      ctx.save();ctx.translate(x,y);ctx.scale(w/40,h/100);
      ctx.fillStyle=c;ctx.fillRect(-11,24,22,77);
      ctx.fillStyle="#ffc37735";ctx.fillRect(-10,25,4,75);
      path(0,1,0,29);line(lit,0.86);
      diamond(0,10,1.24,4,lit);
      for(let j=0;j<3;j++) {
        const r=15+j*3.5,v=18+j*21;
        ctx.fillStyle=c;ctx.fillRect(-r*0.63,v+5,r*1.26,19);
        path(-r,v+6);ctx.quadraticCurveTo(-r*0.6,v+9,0,v-4);ctx.quadraticCurveTo(r*0.6,v+9,r,v+6);
        ctx.lineTo(r*0.7,v+11);ctx.lineTo(-r*0.7,v+11);ctx.closePath();fill(c);
        path(-r,v+5);ctx.quadraticCurveTo(0,v+12,r,v+5);line(lit,0.72);
        ctx.fillStyle=lit;
        for(let k=-2;k<=2;k++)ctx.fillRect(k*r*0.2,v+12,1.48,4+(k%2===0?1:0));
      }
      ctx.restore();
    }
    function skyline(w,h,reveal) {
      for(const s of sides) {
        ctx.save();ctx.translate(0,s===1?h:0);ctx.scale(1,-s);
        for(let layer=0;layer<2;layer++) {
          const n=layer?7:12;
          for(let j=0;j<n;j++) {
            const x=(j+0.45)*w/n+7*sin(j*3+s),peak=0.5+0.5*sin(j*4.72+s*2.29+layer*3.61);
            const length=(layer?62+114*peak:106+127*peak)*reveal*(s===1?1:0.85);
            if(length<1)continue;
            const color=layer?"#291426":"#682536";
            if(j%3===1 || (layer && j%2===1)) {
              ctx.save();ctx.translate(x,length);ctx.scale(1,-1);
              spire(0,0,length+1,layer?54:31,color,layer?"#ffbe629d":"#ffc5767f");ctx.restore();
            } else {
              const d=layer?23:14;
              ctx.fillStyle=color;ctx.fillRect(x-d,0,d*2,length);
              ctx.fillStyle="#f1914f61";ctx.fillRect(x-d,0,1.7,length);
              ctx.fillStyle="#f3915c37";ctx.fillRect(x+2,0,d*0.34,length);
              for(let i=0;i<3;i++) {
                ctx.fillStyle="#ffbf775e";ctx.fillRect(x-d-2,length*(0.95-0.07*i),d*2+4,1);
              }
              diamond(x,length,3,7,gold);
            }
          }
        }
        ctx.restore();
      }
    }
    function sealed(b) {
      const t=visualTime,age=b.maxLife-b.life,x=b.x+b.halfWidth,w=far-x,h=far-BOUNDARY;
      const rise=out(age/0.86),v=0.5+0.5*sin(t*1.76);
      ctx.save();ctx.translate(x,BOUNDARY);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
      const sunset=ramp(0,0,0,h,"#230f22","#5e152c","#ad392d","#ec9549","#822333","#44142c","#211122");
      ctx.globalAlpha*=0.9;ctx.fillStyle=sunset;ctx.fillRect(0,0,w,h);
      const cx=w*0.5,cy=h*0.47;
      glow(cx,cy,w*0.68,gold,0.33+0.23*v);
      const size=75+18*rise;
      oval(cx,cy,size);fill(ramp(0,cy-size,0,cy+size,"#ffde8c","#f9a345","#ff785a"));line(ivory,1.4);
      oval(cx,cy,size+5);line("#ffd595b0",0.92);
      for(let i=0;i<8;i++) {
        const a=i*pi/4+0.13*t;
        oval(cx,cy,size+11,size+11,0,a,a+0.62);line("#ffe4a6bd",1.25);
        diamond(cx+cos(a)*(size+11),cy+sin(a)*(size+11),4,2,ivory,a);
      }
      for(let j=0;j<12;j++) {
        const y=h*(0.26+0.043*j),k=sin(3.74*j+t*0.2),d=w*(0.26+0.31*(k+1));
        ctx.fillStyle=ramp(d-196,0,d+136,0,"#ffedbf00","#ffefd391","#ffedbf00");
        ctx.fillRect(d-196,y,332,0.9+2.1*(j%3));
      }
      skyline(w,h,rise);
      // The original dashed no-entry hatch remains visible through the artwork.
      ctx.setLineDash([7,11]);ctx.lineDashOffset=-t*16;
      for(let i=-h;i<w;i+=35) {path(i,0,i+h,h);line("#ffebc245",1.17);}
      ctx.setLineDash([]);
      const n=LOW_POWER_DEVICE?13:26;
      for(let i=0;i<n;i++) {
        const p=(t*0.087+i*0.638)%1;
        star(w*(0.5+0.48*sin(i*7.91+0.33*t)),h*(1-p),sin(pi*p)*(2+i%4),i%3===0?ivory:gold,t*0.27);
      }
      const y=cy+7*sin(2.4*t);
      fox(cx-9+28*(1-rise),y,0.9+0.13*rise,t,0.12*sin(1.45*t));
      ctx.restore();
    }
    function sealTitle(b) {
      const x=b.x+b.halfWidth;
      ctx.save();ctx.translate((x+far)*0.5,BOUNDARY+(far-BOUNDARY)*0.47+85);ctx.lineJoin="round";
      path(-69,0,-52,-13,52,-13,69,0,52,13,-52,13);ctx.closePath();fill("#3c101fef");line(gold,1.28);
      for(const s of sides)diamond(s*51,0,3,5,ivory);
      ctx.font="900 14px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillStyle=ivory;ctx.fillText("封 锁 区 域",0,0);
      ctx.restore();
    }
    function wall(b) {
      const w=b.halfWidth,x=b.x,h=far-BOUNDARY,t=visualTime;
      const age=b.maxLife-b.life, pulse=1-out(age/0.8);
      ctx.save();ctx.translate(x,BOUNDARY);
      ctx.fillStyle=ramp(-43,0,43,0,"#ff353700","#ff5a4f62","#ffde95b8","#f839416a","#ff353700");
      ctx.fillRect(-43,0,86,h);
      ctx.fillStyle=ramp(-w,0,w,0,"#ffc573","#861928","#f22e3a","#961026","#ffb36d");
      ctx.fillRect(-w,0,2*w,h);
      for(const s of sides) {
        path(s*w,0,s*w,h);line("#fff1ad",2.75);
        path(s*(w-3),0,s*(w-3),h);line("#58102d",1.4);
      }
      path(0,0,0,h);line("#fff1cb",1.14+1.9*pulse);
      ctx.save();ctx.beginPath();ctx.rect(-w-6,0,2*w+12,h);ctx.clip();
      for(let i=-1;i<=12;i++) {
        const y=i*h/12+((t*27)%(h/12));
        diamond(0,y,w*0.7,24,"#740e26",0,gold);diamond(0,y,3.8,13,vermilion);
        star(0,y,7,ivory);
      }
      ctx.restore();
      for(let j=0;j<5;j++) {
        const y=h*j/4;
        ctx.save();ctx.translate(0,y);ctx.scale(1,j===4?-1:1);
        diamond(0,0,14,20,ink,0,gold);
        if(j%2===0)flame(0,-1,12,ivory);
        else blossom(0,0,10,t*0.84,gold);
        ctx.restore();
      }
      if(pulse>0.001) {
        const d=62*pulse+4;
        ctx.fillStyle=ramp(-d,0,d,0,"#ff764400",tint(ivory,pulse),"#ff764400");
        ctx.fillRect(-d,0,d*2,h);
      }
      // Only draw a small glint when a visible body is actually against the wall.
      for(const u of [...getActiveFighters(),...cantarellaJellies,...summonUnits]) {
        if(u.hp<=0 || u.jinhsiAirborne || u.vortexLockTimer>0)continue;
        const gap=x-w-u.x-heartBarrierUnitRadius(u);
        if(gap<0 || gap>1.1)continue;
        glow(-w,u.y-BOUNDARY,32,gold,0.72);star(-w,u.y-BOUNDARY,21,ivory,0.18);
      }
      ctx.restore();
    }
    function windup(f) {
      const p=unit(1-f.heartBarrierWindup),t=visualTime, r=50+24*p;
      ctx.save();ctx.translate(f.x,f.y);
      glow(0,0,123,red,0.38+p*0.39);
      const g=ramp(-r,0,r,0,vermilion,ivory,red,gold);
      for(let i=0;i<3;i++) {
        const a=p*4.7+tau*i/3;
        band(r,a,1.98,8+p*5,g);band(r+9,-a,1.74,2.2,g);
        star(cos(a)*r,sin(a)*r,10,ivory,a);
        oval(0,0,r+17,(r+17)*0.49,a*0.5,0.2,pi*1.78);line("#fbc87ba8",1.1);
      }
      ctx.restore();
      ctx.save();ctx.translate(mid,mid);
      const half=mid-BOUNDARY,reach=half*out(p);
      ctx.globalAlpha*=0.35+0.65*p;
      ctx.setLineDash([5,9]);path(0,-half,0,half);line("#ffb568",1.7);ctx.setLineDash([]);
      for(const s of sides) {
        const y=s*(half-reach);
        path(0,s*half,0,y);line("#fa4c52a8",6);line(ivory,1.15);
        diamond(0,y,4,12,ivory);star(0,y,14,gold,pi/2);
      }
      ctx.restore();
      // Flight converges on the divider exactly when the original windup completes.
      const travel=1-p, x=mid+travel*233, y=mid-132*sin(p*pi)-72*travel;
      ctx.save();ctx.globalAlpha*=out(p*4);
      fox(x,y,0.63+0.32*sin(p*pi),2*t,-0.83+1.43*travel);ctx.restore();
    }
    function world() {
      const b=heartBarriers[heartBarriers.length-1];
      if(b)sealed(b);
      for(const l of heartLanterns)lantern(l);
      for(const l of heartBlueLines)axis(l);
      for(const o of heartBlueObstacles)blue(o);
      for(const item of heartBamboos) {
        if(b && item.x>b.x) {
          ctx.save();ctx.globalAlpha*=0.52;bamboo(item);ctx.restore();
        } else bamboo(item);
      }
      if(b) {wall(b);sealTitle(b);}
      for(const f of getActiveFighters()) {
        if(f.template.id==="09"&&f.hp>0&&f.heartBarrierPending)windup(f);
      }
    }
    function plaque(x,y,label) {
      ctx.save();ctx.translate(x,y);
      ctx.font="800 12px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
      const r=ctx.measureText(label).width/2+14;
      path(-r,0,-r+7,-10,r-7,-10,r,0,r-7,10,-r+7,10);
      ctx.closePath();fill("#290f20eb");line(gold,1.1);ctx.fillStyle=ivory;ctx.fillText(label,0,0);ctx.restore();
    }
    function foreground() {
      const actors=getActiveFighters();
      for(const u of actors) {
        if(u.hp<=0||u.jinhsiAirborne)continue;
        if(u.heartLanternSlowTimer>0)slow(u);
        if(u.template.id==="09"&&u.heartBarrierPending) {
          const y=u.y<BOUNDARY+94?u.y+76:u.y-76;
          plaque(clamp(u.x,BOUNDARY+57,far-57),y,"分界蓄势 "+u.heartBarrierWindup.toFixed(1)+"s");
        }
      }
      for(const u of cantarellaJellies)if(u.hp>0&&u.heartLanternSlowTimer>0)slow(u);
      if(heartBarriers.length) {
        const remaining=Math.max(...heartBarriers.map(b=>b.life));
        plaque(mid+93,BOUNDARY+25,"心界分界  "+Math.ceil(remaining)+"s");
      }
    }
    function event(e,p,front) {
      const block=e.type==="impact"&&e.color==="#ff8fa2";
      if(!block && (e.type!=="ring"||!rings.has(e.color)))return false;
      if(!front)return true;
      const k=1-p,q=out(p),c=e.color;
      ctx.save();ctx.translate(e.x,e.y);ctx.globalAlpha*=k;
      if(block) {
        const s=e.x<mid?-1:1;
        glow(0,0,33,red,0.63);star(0,0,37*k,ivory);
        for(let i=-3;i<=3;i++) {
          const a=i*0.45,d=13+24*q;
          path(s*4,0,s*d*cos(a),d*sin(a));line(i%2?gold:blush,k*2.6+0.26);
        }
      } else if(c==="#ff9cad") {
        const r=e.radius-e.growth*(e.maxLife-e.life)+8, t=visualTime;
        oval(0,0,r,r,0,0,tau);line("#ffbc72",1.14);
        for(let j=0;j<3;j++) {
          const a=t*5+tau*j/3;
          band(r+q*18,a,1.78,3.6,tint(blush,k));
          star(r*cos(a),r*sin(a),6,ivory,a);
        }
      } else if(c==="#88dd79") {
        const r=(e.radius-e.growth*(e.maxLife-e.life))/0.6;
        oval(0,0,r*q);line("#b3fabe",1.3);
        for(let j=0;j<5;j++) {
          const a=tau*j/5;
          ctx.save();ctx.rotate(a);ctx.translate(r,0);ctx.rotate(-a);
          const h=(0.35+0.65*sin(pi*p))*66;
          ctx.fillStyle=ramp(0,6,0,-h,"#e5ffc8ac","#59f9ad56","#65e79200");
          ctx.fillRect(-10,6-h,20,h);
          for(let i=-1;i<=1;i++)leaf(i*12*q,-q*(35+i*12),15,4,i*1.5+3*p,mint);
          ctx.restore();
        }
      } else if(c==="#8ee17e"||c==="#75bfff") {
        const green=c==="#8ee17e",r=e.radius-e.growth*(e.maxLife-e.life)+19*q;
        for(let i=0;i<4;i++) {
          const a=pi*i/2+p;
          band(r,a,1.23,4.5*k,green?mint:cyan);
          star(cos(a)*r,sin(a)*r,9*k,ivory,a);
        }
      } else if(c==="#ff9aaa") {
        const r=e.radius-e.growth*(e.maxLife-e.life)+20*q;
        glow(0,0,r*1.55,red,0.74);
        for(let i=0;i<6;i++) {
          const a=i*pi/3+p*0.79;
          band(r,a,0.85,4.2,ivory);
          const x=cos(a)*r,y=sin(a)*r;
          path(x,y,x,y-72*sin(pi*p));line(ramp(x,y,x,y-76,gold,"#ff435000"),2.1);
          star(x,y,8,ivory);
        }
      } else if(c==="#ff6f84") {
        const d=(mid-BOUNDARY)*q;
        for(const s of sides) {
          ctx.save();ctx.scale(s,1);
          const g=ramp(d-101,0,d,0,"#ff755100","#ff836331","#ffda8073");
          ctx.fillStyle=g;ctx.fillRect(d-101,-mid+BOUNDARY,102,2*(mid-BOUNDARY));
          for(let i=0;i<12;i++) {
            const y=(i/12-0.5)*(far-BOUNDARY)+17;
            path(d-92+52*cos(i*3.6),y,d,y);line(g,1.35);
            star(d,y,6+7*sin(i)**2,ivory);
          }
          ctx.restore();
        }
      }
      // The windup ring #ff8191 is represented by the live, interruptible cast above.
      ctx.restore();return true;
    }
    function mote(m,k) {
      const n=Math.floor(m.size*19),a=Math.atan2(m.vy,m.vx),s=m.size*(0.4+0.6*k);
      if(m.color==="#b8f3a6") {leaf(m.x,m.y,3.55*s,s,a+k*2,n%2?mint:jade);return;}
      if(m.color==="#ff6b83") {star(m.x,m.y,3*k,gold,0.75);return;}
      const cold=m.color==="#9bcfff",c=cold?(n%2?cyan:azure):(n%3?gold:vermilion);
      if(n%4===1)star(m.x,m.y,2.4*s,ivory,a);
      else diamond(m.x,m.y,s*(cold?1.93:1.46),s*0.44,c,a+0.25*k);
    }
    function label(txt) {
      const k=unit(txt.life/txt.maxLife), isWheel=txt.color==="#ff5b73", d=1-k;
      let lane=0;
      if(isWheel)for(const prev of floatingTexts) {
        if(prev===txt)break;
        if(prev.color===txt.color&&Math.abs(prev.x-txt.x)<44&&Math.abs(prev.y-txt.y)<39)lane++;
      }
      const anchorX = clamp(txt.x + txt.drift*d, BOUNDARY + (isWheel ? 32 : 16), far - (isWheel ? 32 : 16));
      const x = anchorX + (isWheel ? [0,-20,20][lane%3] : 0);
      const baseY = txt.y - (isWheel ? 12 : txt.color==="#ff8d8d" ? 40 : 14) - d*15;
      const y = isWheel ? Math.max(32,baseY) - 17*Math.floor(lane/3) : baseY;
      ctx.save();ctx.globalAlpha=unit(k*1.6);
      ctx.font="900 "+(isWheel?14:18)+"px sans-serif";ctx.lineJoin="round";
      ctx.strokeStyle=ink;ctx.lineWidth=3.4;
      ctx.strokeText(txt.text,x,Math.max(15,y));ctx.fillStyle=txt.color==="#8ee17e"?mint:txt.color==="#75bfff"?cyan:"#ffe3b7";
      ctx.fillText(txt.text,x,Math.max(15,y));ctx.restore();
    }
    return {world,foreground,wheel,event,mote,motes,labels,label};
  })();

  // 安可专属绘制。只读取战斗已有的事件、时钟和半径，不使用对局随机数。
  const ankoVfx = (() => {
    const turn = Math.PI * 2, half = Math.PI;
    const cream = "#fff3c4", gold = "#ffbe57", pink = "#ff7691";
    const coal = "#281627";
    const unit = v => clamp(v, 0, 1);
    const ease = v => 1 - (1 - unit(v)) ** 3;
    const count = (normal, light) => LOW_POWER_DEVICE ? light : normal;

    function fill(color) {
      ctx.fillStyle = color;
      ctx.fill();
    }

    function line(color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    function circle(r, color, width, a = 0, b = turn) {
      ctx.beginPath();
      ctx.arc(0, 0, r, a, b);
      line(color, width);
    }

    function glow(x, y, size, color, strength) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, size);
      g.addColorStop(0, colorWithAlpha(color, strength));
      g.addColorStop(0.43, colorWithAlpha(color, strength * 0.54));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - size, y - size, size * 2, size * 2);
    }

    // 四角星的弧形切边与羊咩玩偶上的十字缝线呼应。
    function star(x, y, r, color, a = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.09, -r * 0.14, r * 0.77, 0);
      ctx.quadraticCurveTo(r * 0.09, r * 0.14, 0, r);
      ctx.quadraticCurveTo(-r * 0.09, r * 0.14, -r * 0.77, 0);
      ctx.quadraticCurveTo(-r * 0.09, -r * 0.14, 0, -r);
      fill(color);
      ctx.restore();
    }

    // 一束带弯钩的火舌，根部沿局部坐标正 X 方向伸出。
    function lick(x, y, a, length, w, bend, outer, inner) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-w * 0.65, 0);
      ctx.bezierCurveTo(0, -w * 1.6, length * 0.48, -w * 0.4, length, bend);
      ctx.quadraticCurveTo(length * 0.57, bend * 0.26, length * 0.29, w * 0.4);
      ctx.quadraticCurveTo(length * 0.38, w * 0.74, length * 0.57, w * 0.81);
      ctx.quadraticCurveTo(length * 0.12, w * 1.24, -w * 0.65, 0);
      fill(outer);
      ctx.beginPath();
      ctx.moveTo(-w * 0.54, 0);
      ctx.quadraticCurveTo(length * 0.17, -w * 0.7, length * 0.69, bend * 0.57);
      ctx.quadraticCurveTo(length * 0.24, 0, length * 0.14, w * 0.45);
      ctx.quadraticCurveTo(0, w * 0.55, -w * 0.54, 0);
      fill(inner);
      ctx.restore();
    }

    // 羊毛旋纹。用于白咩的爆烟、缝线纹章和觉醒时的卷角。
    function curl(x, y, a, r, dark, rim) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(r, r);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-1.14, 0.73);
      ctx.bezierCurveTo(-1.01, -1.31, 1.02, -1.33, 0.92, -0.02);
      ctx.bezierCurveTo(0.83, 0.93, -0.47, 0.68, -0.26, -0.04);
      ctx.quadraticCurveTo(-0.13, -0.43, 0.28, -0.16);
      line(rim, 0.59);
      line(dark, 0.38);
      ctx.restore();
    }

    function sheep(unitData, height) {
      const t = visualTime + unitData.phase;
      const p = unit(1 - unitData.fireClock / 0.54);
      const r = height * 0.41;
      glow(0, 0, r * (1.42 + p * 0.55), "#ff9044", 0.19 + p * 0.4);
      ctx.save();
      ctx.rotate(-0.28 + Math.sin(t * 2.2) * 0.13);
      ctx.beginPath();
      ctx.ellipse(0, r * 0.4, r * 1.07, r * 0.33, 0, 0.12, Math.PI * 1.51);
      line("rgba(255,190,117,0.65)", 1.45);
      for (let i = 0; i < 3; i++) {
        const a = t * 2.1 + i * turn / 3;
        star(Math.cos(a) * r * 1.02, r * (0.38 + Math.sin(a) * 0.33), 3.5 + p * 3, cream, a * 0.4);
      }
      ctx.restore();
      if (p <= 0) return;
      // 只看白咩自己的发射计时，蓄火不指定目标。
      ctx.save();
      ctx.globalAlpha *= unit(p * 5);
      const d = r * (1.47 - p * 0.59);
      for (let i = 0; i < 5; i++) {
        const a = i * turn / 5 + p * 1.9;
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        lick(x, y, a + 0.9, 12 + p * 6, 4, 5, "#ff644c", cream);
        star(x, y, 3.5, cream);
      }
      ctx.restore();
    }

    function shot(ball) {
      const t = visualTime;
      const len = Math.min(54, Math.max(0, 12 - ball.life) * Math.hypot(ball.vx, ball.vy));
      const r = ball.r;
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
      ctx.translate(ball.x, ball.y);
      ctx.rotate(Math.atan2(ball.vy, ball.vx));
      glow(0, 0, r * 3.2, "#ff6129", 0.53);
      // 丝带只沿真实飞行方向回拖，弹心始终保持在原碰撞坐标。
      if (len > 1) {
        for (let i = -1; i <= 1; i++) {
          const a = Math.sin(t * 17 + i * 2.5);
          lick(-3, i * 5.6, half - i * 0.125, len * (i ? 0.67 + a * 0.11 : 1),
            i ? 4.6 : 9.6, a * 5, i ? "#ef4261" : "#ff691f", i ? "#ffac4f" : "#ffe88b");
        }
        for (let i = 0; i < count(8, 4); i++) {
          const u = (t * 2.9 + i * 0.38197) % 1;
          star(-len * u, (i % 2 ? 1 : -1) * (6 + 7 * u + Math.cos(i * 5) * 4),
            3.9 * (1 - u), i % 3 ? cream : pink, u * 2);
        }
      }
      const g = ctx.createRadialGradient(2, -2, 0, 0, 0, r * 1.14);
      g.addColorStop(0, "#fffef0");
      g.addColorStop(0.47, "#ffeb8c");
      g.addColorStop(0.79, "#ff941b");
      g.addColorStop(1, "#ed4251");
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.14, 0, turn);
      fill(g);
      line("#ffc65e", 1.1);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.07, r * 0.48, i * half / 3 + t * 4.2, 0, turn);
        line(i ? "#fff4c4" : "#ffb339", 1.13);
      }
      star(4, -4, 6.4, "#ffffff", 0.24);
      ctx.restore();
    }

    function muzzle(e, p) {
      ctx.translate(e.x, e.y);
      const r = 8 + ease(p) * 26;
      glow(0, 0, r, gold, 0.45);
      for (let i = 0; i < 5; i++) {
        const a = i * turn / 5 + p * 0.45;
        circle(r, cream, (1 - p) * 2.4 + 0.3, a, a + 0.68);
        star(r * Math.cos(a), r * Math.sin(a), 6 * (1 - p), i % 2 ? pink : gold, a);
      }
    }

    // 爆炎区内的羊咩缝线纹章。底纹和真实边界分开绘制。
    function emblem(r) {
      ctx.save();
      ctx.scale(r, r);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        curl(0.73, -0.38, 0.37, 0.36, "#8f3940", "#ffbc73");
        ctx.restore();
      }
      ctx.beginPath();
      ctx.moveTo(-0.73, -0.1);
      ctx.bezierCurveTo(-0.88, -0.45, -0.56, -0.73, -0.36, -0.65);
      ctx.bezierCurveTo(-0.25, -0.96, 0.25, -0.96, 0.36, -0.65);
      ctx.bezierCurveTo(0.66, -0.77, 0.9, -0.33, 0.73, -0.1);
      ctx.bezierCurveTo(0.93, 0.95, -0.93, 0.95, -0.73, -0.1);
      fill("#792b38");
      line("#ffbf78", 0.065);
      ctx.beginPath();
      ctx.arc(-0.29, -0.02, 0.102, 0, turn);
      line("#ffca8c", 0.065);
      ctx.beginPath();
      ctx.moveTo(0.18, -0.13); ctx.lineTo(0.39, 0.09);
      ctx.moveTo(0.39, -0.13); ctx.lineTo(0.18, 0.09);
      ctx.moveTo(-0.13, 0.24); ctx.quadraticCurveTo(0, 0.41, 0.13, 0.24);
      line("#ffca8c", 0.062);
      ctx.restore();
    }

    function crater(c) {
      const r = c.size / 2, t = visualTime;
      const age = c.maxLife - c.life;
      const pulse = age < 0.49 ? 0 : unit(c.tickClock / 0.5) ** 4;
      const alpha = unit(c.life / 0.42);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "rgba(255,110,52,0.22)");
      g.addColorStop(0.58, "rgba(174,42,37,0.20)");
      g.addColorStop(0.89, "rgba(109,30,39,0.40)");
      g.addColorStop(1, "rgba(255,101,34,0.39)");
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, turn);
      fill(g);
      circle(r, "#ff9250", 1.45 + pulse * 0.9);
      ctx.save();
      ctx.setLineDash([4.5, 4.4]);
      ctx.lineDashOffset = -age * 6;
      circle(r - 5, "rgba(255,210,149,0.74)", 1.25);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= (0.44 + 0.25 * pulse) * ease(age / 0.6);
      emblem(r * 0.24);
      ctx.restore();
      if (pulse > 0.02) {
        ctx.save();
        ctx.globalAlpha *= pulse * 0.23;
        circle(r * (0.54 + (1 - pulse) * 0.41), gold, 2.5);
        ctx.restore();
      }
      const n = count(18, 10);
      for (let i = 0; i < n; i++) {
        const a = c.phase + i * turn / n;
        const u = (t * 0.88 + i * 0.618) % 1;
        const d = r * (0.44 + (i * 0.723 % 1) * 0.44);
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        const flicker = Math.sin(t * 7.4 + i * 4.2);
        if (i % 2 === 0) {
          glow(x, y, 13, "#ff661c", 0.26);
          lick(x, y, -1.53 + flicker * 0.17, 10 + flicker * 3 + pulse * 4, 4, flicker * 5, "#f3562f", "#ffd46f");
        }
        star(x + flicker * 4, y - 7 - u * 19, 2.9 * (1 - u), cream, a);
      }
      ctx.restore();
    }

    function explosion(e, p) {
      const r = e.radius, k = ease(p * 1.65), d = r * (0.09 + 0.87 * k);
      ctx.translate(e.x, e.y);
      ctx.lineCap = "round";
      glow(0, 0, r * (0.54 + k * 0.57), "#ff7024", 0.84 * (1 - p));
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      circle(d, "#ff922f", 1 + (1 - p) * 6.8);
      circle(d * 0.93, "#ffe397", 1 + (1 - p) * 2);
      ctx.restore();
      const n = count(13, 9);
      for (let i = 0; i < n; i++) {
        const a = i * turn / n + e.phase + p * 0.16;
        const rad = d * (0.74 + 0.12 * Math.sin(i * 3.72));
        const x = Math.cos(a) * rad, y = Math.sin(a) * rad - 14 * p;
        const size = r * (0.074 + (i % 3) * 0.019) * (0.64 + 0.5 * k);
        lick(x, y, a + 0.16, size * (2.38 - 0.66 * p), size * 0.92, size, "#f23f3b", "#ffcf4d");
        if (i % 2 === 0) curl(x, y, a + 1.3, size * 0.83, "#ff8c38", "#ffe098");
        const s = d * (0.96 + 0.085 * Math.cos(2.6 * i));
        star(Math.cos(a + 0.15) * s, Math.sin(a + 0.15) * s - 17 * p, size * 0.58, cream, a + p);
      }
      ctx.globalCompositeOperation = "lighter";
      glow(0, 0, r * 0.47, "#ffcd68", unit(1 - p * 2.2));
      star(0, 0, r * 0.36 * unit(1 - p * 2.6), "#fff4c2", -0.18);
    }

    function horned(r, t) {
      ctx.save();
      glow(0, -4, r * 1.72, "#ff4a6d", 0.42);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        const wave = Math.sin(t * 6 + side);
        lick(r * 0.81, -r * 0.12, -1.02, r * (1.16 + wave * 0.13), 7.5, 5, "#bc284a", "#ffae87");
        lick(r * 0.77, r * 0.4, -0.65, r * 0.76, 5, -2.3, coal, pink);
        star(r * 1.19, -r * (0.8 + wave * 0.09), 3.2 + wave, cream, 0.41);
        ctx.restore();
      }
      ctx.restore();
    }

    function awaken(e, p) {
      ctx.translate(e.x, e.y);
      const k = ease(p * 1.72), r = 22 + k * 78;
      glow(0, 0, r * 1.22, "#ff4283", 0.66);
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        ctx.save();
        ctx.rotate(-0.58 + p * 0.17);
        const band = ctx.createLinearGradient(-r, 0, r, 0);
        band.addColorStop(0, "rgba(255,64,114,0)");
        band.addColorStop(0.44, "#ff5a84");
        band.addColorStop(0.79, "#ffc3a1");
        band.addColorStop(1, "rgba(255,47,100,0)");
        ctx.beginPath();
        ctx.moveTo(-r, 5);
        ctx.quadraticCurveTo(r * 0.45, 44, r * 1.37, -11);
        ctx.quadraticCurveTo(r * 0.43, 66, -r, 5);
        fill(band);
        ctx.beginPath();
        ctx.moveTo(-r * 0.68, 16);
        ctx.quadraticCurveTo(r * 0.55, 49, r * 1.13, 6);
        line(band, 1.8);
        ctx.restore();
        // 两只卷角从头顶向外舒展，亮边与原有羊角立绘衔接。
        const hornX = s < 0 ? 28 : 22;
        const hornY = s < 0 ? -10 : -8;
        const x = hornX * (1 - k) + 51 * k;
        const y = hornY * (1 - k) - 36 * k - p * 11;
        ctx.shadowColor = "#fa3265";
        ctx.shadowBlur = LOW_POWER_DEVICE ? 4 : 13;
        curl(x, y, -0.22 + p * 0.65, 5 + k * 20, coal, "#ff94af");
        ctx.shadowBlur = 0;
        star(x + 13, y - 17, 9 + k * 3, cream, 0.34);
        for (let i = 0; i < count(7, 4); i++) {
          const a = -1.42 + i * 0.46;
          const d = (0.63 + (i * 0.57 % 1) * 0.59) * r;
          star(Math.cos(a) * d, Math.sin(a) * d - p * 23, 4 + i % 3 * 2, i % 2 ? "#ff8ab8" : cream, a + p);
        }
        ctx.restore();
      }
    }

    function warning(slam) {
      const f = slam.attacker, r = f.template.hornedHitRange * CELL_SIZE;
      const p = unit(1 - slam.timer / slam.maxTimer);
      ctx.save();
      ctx.translate(f.x, f.y);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "rgba(62,7,30,0.02)");
      g.addColorStop(0.71, "rgba(160,18,48,0.10)");
      g.addColorStop(1, colorWithAlpha("#ff3d37", 0.21 + p * 0.25));
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, turn);
      fill(g);
      circle(r, "#471225", 4.7);
      circle(r, "#ff7959", 2.1);
      circle(r - 5, "#ffefbd", 2.65, -half / 2, -half / 2 + p * turn);
      ctx.save();
      ctx.setLineDash([3, 5]);
      circle(r - 10, "rgba(255,181,152,0.66)", 1);
      ctx.restore();
      for (let i = 0; i < 8; i++) {
        ctx.rotate(turn / 8);
        const d = r - 8 - (1 - p) * 11;
        ctx.beginPath();
        ctx.moveTo(d, -5);
        ctx.lineTo(d - 8, 0);
        ctx.lineTo(d, 5);
        ctx.lineTo(d - 2, 0);
        fill("#ffcf91");
      }
      ctx.restore();
    }

    function sheepHeight(y) {
      return Math.min(CELL_SIZE * 4.8, Math.max(CELL_SIZE * 2.45, y - 14));
    }

    function drop(slam, img) {
      const f = slam.attacker, p = unit(1 - slam.timer / slam.maxTimer);
      const r = f.template.hornedHitRange * CELL_SIZE;
      // 与旧版一致的 0.3 秒下落曲线。贴近上边缘时缩短图像的起始高度。
      const h = sheepHeight(f.y);
      const room = Math.max(0, f.y - h - f.r * 0.3 - 4);
      const y = -f.r * 0.3 - h / 2 - Math.min(150, room) * (1 - p) ** 1.8;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.save();
      ctx.translate(0, y);
      const d = h * 0.49;
      glow(0, 0, h * 0.71, "#e22149", 0.5 + p * 0.24);
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        for (let i = 0; i < count(4, 2); i++) {
          const x = h * (0.16 + i * 0.077);
          const len = h * (0.44 + p * 0.21 + 0.14 * Math.sin(i * 5 + p * 8));
          lick(x, h * (0.19 - i * 0.08), -1.43, len, h * 0.068, 12, i % 2 ? "#ff4150" : coal, "#ff8858");
        }
        ctx.restore();
      }
      ctx.save();
      ctx.rotate(-0.19);
      ctx.scale(1, 0.31);
      for (let i = 0; i < 3; i++) {
        const a = i * turn / 3 + p * 3;
        circle(d, "#b82048", 7, a, a + 1.66);
        circle(d, "#ffb289", 2.6, a, a + 1.54);
      }
      ctx.restore();
      if (img?.complete && img.naturalWidth > 0) {
        const w = h * img.naturalWidth / img.naturalHeight;
        ctx.shadowBlur = LOW_POWER_DEVICE ? 5 : 15;
        ctx.shadowColor = "#ff6b5b";
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.shadowBlur = 0;
      }
      ctx.restore();
      // 计时文字避开黑咩本体，贴墙时留在可见画面里。
      const tx = clamp(f.x, BOUNDARY + 42, ARENA_SIZE - BOUNDARY - 42) - f.x;
      const ty = f.y + r + 19 < ARENA_SIZE - BOUNDARY
        ? r + 11 : Math.min(r * 0.62, ARENA_SIZE - f.y - 9);
      ctx.font = "800 9px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const caption = `黑咩落点 ${slam.timer.toFixed(2)}s`;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#361524";
      ctx.lineWidth = 3;
      ctx.strokeText(caption, tx, ty);
      ctx.fillStyle = "#ffebbb";
      ctx.fillText(caption, tx, ty);
      ctx.restore();
    }

    function slam(e, p) {
      const r = e.radius, k = ease(p * 1.78);
      const d = r * (0.12 + 0.88 * k);
      ctx.translate(e.x, e.y);
      ctx.lineJoin = "bevel";
      glow(0, 0, r * 1.17, "#f92736", 0.6 * (1 - p));
      circle(d, "#4a112b", 12 * (1 - p) + 1.5);
      circle(d, "#ff3d37", 6 * (1 - p) + 1);
      circle(d - 2, "#ffcc90", 1.8);
      const n = count(15, 10);
      // 前半段向两侧冲出的焰浪先于碎片消散。
      if (p < 0.54) {
        ctx.save();
        ctx.globalAlpha *= 1 - p / 0.54;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side, 1);
          for (let j = 0; j < 3; j++) {
            const x = 13 + d * (0.32 + 0.18 * j);
            const len = r * (0.49 - j * 0.081) * (0.7 + 0.3 * k);
            const a = -1.16 + j * 0.27;
            lick(x, 8 - j * 5, a, len, r * 0.095, 14, "#ff3c46", "#ffb55a");
            lick(x, 7 - j * 5, a, len * 0.82, r * 0.065, 13, coal, "#b61a37");
          }
          ctx.restore();
        }
        ctx.restore();
      }
      for (let i = 0; i < n; i++) {
        const a = e.phase + i * turn / n + Math.sin(i * 2) * 0.08;
        const length = d * (0.65 + 0.27 * (Math.sin(i * 4.7) + 1) / 2);
        ctx.save();
        ctx.rotate(a);
        // 黑色切面下的发光裂纹在落地帧展开，边缘由同一冲击波控制。
        ctx.beginPath();
        ctx.moveTo(9, 0); ctx.lineTo(length * 0.43, -4);
        ctx.lineTo(length * 0.39, 2); ctx.lineTo(length * 0.72, -7);
        ctx.lineTo(length * 0.68, -2); ctx.lineTo(length, 0);
        line(coal, 6 * (1 - p) + 1);
        line("#ff5961", 2 * (1 - p) + 0.65);
        const w = (0.05 + (i % 3) * 0.017) * r;
        const l = (0.26 + (i * 0.618 % 1) * 0.32) * r;
        lick(d * 0.68, 0, -0.27, l * (1 - p * 0.55), w, -w * 2.42, "#ff4055", "#ffb967");
        lick(d * 0.65, 0, -0.28, l * (0.93 - p * 0.55), w * 0.78, -w * 2.25, "#221020", "#98203e");
        ctx.restore();
        const x = Math.cos(a) * d * 0.98;
        const y = Math.sin(a) * d * 0.95 - Math.sin(p * half) * (14 + i % 5 * 6);
        star(x, y, 6 + i % 4, coal, a + p * 3);
        star(x - 1.4, y - 1.5, 3 + i % 3, "#ff9e69", a + p * 3);
      }
      // 压扁的落地残像只依附于冲击波，不再跟随已经移动的安可。
      const img = summonPortraits.get("black-sheep");
      const after = unit(1 - p / 0.23);
      if (after > 0 && img?.complete && img.naturalWidth) {
        const height = sheepHeight(e.y);
        const squash = Math.sin((1 - after) * half * 0.86);
        const w = height * (img.naturalWidth / img.naturalHeight) * (1 + 0.2 * squash);
        const h = height * (1 - 0.46 * squash);
        ctx.save();
        ctx.globalAlpha *= after;
        ctx.drawImage(img, -w / 2, -h - 8 + 18 * squash, w, h);
        ctx.restore();
      }
      const light = unit(1 - p * 2.6);
      ctx.globalCompositeOperation = "lighter";
      glow(0, 0, r * 0.55, "#ffac5c", light);
      ctx.scale(1, 0.32);
      star(0, 0, r * 1.05 * light, cream, half / 2);
    }

    return { sheep, shot, muzzle, crater, explosion, horned, awaken, warning, drop, slam };
  })();

  function drawSummons() {
    const portrait = summonPortraits.get("white-sheep");
    if (!portrait?.complete) return;
    summonUnits.forEach((unit) => {
      if (!unit.owner || unit.owner.hp <= 0) return;
      const height = CELL_SIZE * 2.65;
      const width = height * (portrait.naturalWidth / portrait.naturalHeight);
      ctx.save();
      ctx.translate(unit.x, unit.y + Math.sin(visualTime * 2.4 + unit.phase) * 3);
      ctx.rotate(Math.sin(visualTime * 1.7 + unit.phase) * 0.055);
      ankoVfx.sheep(unit, height);
      ctx.shadowColor = "#ffd6a3";
      ctx.shadowBlur = 9;
      ctx.drawImage(portrait, -width / 2, -height / 2, width, height);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "800 7px 'Trebuchet MS'";
      ctx.textAlign = "center";
      ctx.fillText("白咩", 0, height / 2 + 9);
      ctx.restore();
    });
  }

  function drawPendingBlackSlams() {
    const portrait = summonPortraits.get("black-sheep");
    blackSlams.forEach(slam => ankoVfx.drop(slam, portrait));
  }

  function drawCraters() {
    craters.forEach(ankoVfx.crater);
  }

  // 03 · 鉴心。绘制只读现有风场、护盾、蓄力与风波，笔触不消耗战斗随机数。
  const jianxinVfx = (() => {
    const pi = Math.PI, tau = pi * 2;
    const ink = "#081921", deep = "#0c3e45", teal = "#289e96", jade = "#84f0d0";
    const pearl = "#eefffa", mist = "#bdffec", gold = "#f1d99a";
    const unit = v => clamp(v, 0, 1);
    const out = v => 1 - (1 - unit(v)) ** 3;
    const detail = (full, low) => LOW_POWER_DEVICE ? low : full;
    const tint = colorWithAlpha;

    function fill(color) {
      ctx.fillStyle = color;
      ctx.fill();
    }

    function stroke(color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    function disc(x, y, r, color) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      fill(color);
    }

    function arc(r, a, span, color, width) {
      ctx.beginPath();
      ctx.arc(0, 0, r, a, a + span);
      stroke(color, width);
    }

    function haze(x, y, r, color, amount) {
      if (r <= 0.1 || amount <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tint(color, unit(amount)));
      g.addColorStop(1, tint(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }

    function beam(x, y, a, length, w, color) {
      const dx = Math.cos(a), dy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x - length * dx, y - length * dy);
      ctx.lineTo(x - w * dy, y + w * dx);
      ctx.lineTo(x + length * dx, y + length * dy);
      ctx.lineTo(x + w * dy, y - w * dx);
      fill(color);
    }

    function gleam(x, y, r, a = -0.19) {
      haze(x, y, r, jade, 0.62);
      beam(x, y, a, r, 0.054 * r, pearl);
      beam(x, y, a + pi / 2, r * 0.57, 0.051 * r, "#fff4cd");
    }

    // A tapered wash with separated bristles following the same circular path.
    function brush(r, a, span, w, color) {
      if (w <= 0 || span < 0.01) return;
      ctx.beginPath();
      ctx.arc(0, 0, r, a, a + span);
      const n = detail(24, 14);
      for (let i = n - 1; i >= 0; i--) {
        const q = i / n, theta = a + span * q;
        const d = r - w * Math.sin(q * pi) * (0.38 + 1.19 * q);
        ctx.lineTo(Math.cos(theta) * d, Math.sin(theta) * d);
      }
      fill(color);
    }

    function wash(r, a, span, w, dark) {
      const base = dark ? ink : pearl;
      brush(r, a, span, w, tint(base, 0.83));
      brush(r - w * 0.14, a - 0.21, span * 1.12, w * 0.48, dark ? deep : mist);
      brush(r + w * 0.04, a + 0.17, span * 0.94, w * 0.13, dark ? "#070f1d" : pearl);
      brush(r - w * 0.73, a + 0.24, span * 0.86, w * 0.38, tint(base, 0.38));
      if (LOW_POWER_DEVICE) return;
      for (let i = 0; i < 4; i++) {
        const d = r + w * (i * 0.061 + 0.12);
        arc(d, a + span * (0.16 * i - 0.14), span * (0.59 - 0.085 * i), tint(base, 0.62 - i * 0.1), 0.9 - 0.12 * i);
      }
    }

    // The two ink tails meet at the centre. Both eyes remain readable at small sizes.
    function taiji(r, turn, opacity) {
      ctx.save();
      ctx.rotate(turn);
      ctx.scale(r / 100, r / 100);
      ctx.globalAlpha *= opacity;
      for (let side = 0; side < 2; ++side) {
        const dark = side === 0, color = dark ? ink : pearl;
        const g = ctx.createLinearGradient(-91, 0, 32, -27);
        g.addColorStop(0, tint(dark ? deep : jade, 0));
        g.addColorStop(0.45, tint(dark ? ink : mist, 0.64));
        g.addColorStop(1, color);
        ctx.beginPath();
        ctx.moveTo(-99, 21);
        ctx.bezierCurveTo(-92, -48, -49, -88, 7, -82);
        ctx.bezierCurveTo(62, -77, 66, -11, 18, -5);
        ctx.bezierCurveTo(-14, 0, -33, -35, -3, -50);
        ctx.bezierCurveTo(-32, -61, -76, -38, -99, 21);
        fill(g);
        ctx.beginPath();
        ctx.moveTo(-101, 12);
        ctx.bezierCurveTo(-80, -101, 54, -120, 51, -34);
        ctx.bezierCurveTo(44, -106, -72, -93, -101, 12);
        fill(color);
        ctx.beginPath();
        ctx.moveTo(-83, 8);
        ctx.bezierCurveTo(-56, -52, -23, -43, -24, -42);
        ctx.quadraticCurveTo(-59, -34, -83, 8);
        fill(tint(color, 0.67));
        ctx.beginPath();
        ctx.moveTo(-87, 23);
        ctx.bezierCurveTo(-61, -49, 0, -32, 7, -6);
        stroke(tint(dark ? jade : pearl, 0.75), 0.73);
        if (dark) haze(13, -35, 21, "#67fff2", 0.6);
        disc(13, -35, 8.1, dark ? pearl : ink);
        disc(11, -37, 3.7, dark ? "#ffffff" : deep);
        for (let i = 0; i < detail(11, 5); i++) {
          const a = 3.03 + i * 0.121;
          const d = 91 + 8 * Math.sin(i * 7.81);
          const x = d * Math.cos(a), y = d * Math.sin(a);
          beam(x, y, a + 1.16, 2.5 + 4 * (i % 3), 0.52 + (i % 4) * 0.19, color);
          disc(x - 3, y + 2, 0.56 + i % 3 * 0.56, color);
        }
        ctx.rotate(pi);
      }
      ctx.restore();
    }

    function leaf(x, y, a, size, dark) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(size, size);
      ctx.beginPath();
      ctx.moveTo(-0.66, 0.22);
      ctx.quadraticCurveTo(-0.25, -0.28, 0.64, -0.14);
      ctx.quadraticCurveTo(0.28, -0.12, 0.08, 0.04);
      ctx.quadraticCurveTo(-0.16, 0.22, -0.66, 0.22);
      fill(dark ? ink : "#a5f8d4");
      ctx.beginPath();
      ctx.moveTo(-0.6, 0.19);
      ctx.quadraticCurveTo(-0.13, -0.05, 0.54, -0.14);
      stroke(dark ? "#469792" : pearl, 0.043);
      ctx.restore();
    }

    function pearlOrb(x, y, r, pale) {
      ctx.save();
      ctx.translate(x, y);
      haze(0, 0, 2.35 * r, "#74ffe3", 0.53);
      const g = ctx.createRadialGradient(-0.34 * r, -0.39 * r, 0, 0, 0, r);
      g.addColorStop(0, pale ? pearl : "#86dacc");
      g.addColorStop(0.42, pale ? "#bbffeb" : "#235d63");
      g.addColorStop(0.81, pale ? "#71ccbb" : "#112f3c");
      g.addColorStop(1, "#c4fff0");
      disc(0, 0, r, g);
      arc(r, 0, tau, mist, 1.12);
      arc(r * 0.77, -2.83, 1.39, pearl, 1.33);
      arc(r * 0.69, 0.31, 0.92, jade, 0.88);
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, r * 0.12);
      ctx.bezierCurveTo(-r * 0.05, -r * 0.55, r * 0.18, r * 0.69, r * 0.68, -r * 0.1);
      stroke(tint(pearl, 0.56), 0.78);
      ctx.restore();
    }

    function field(f) {
      const r = f.radius, age = f.maxLife - f.life;
      const enter = out(age / 0.52), focus = 1 - unit(f.life / 0.78);
      const a = f.phase + 0.74 * age + focus * focus * 1.37;
      ctx.save();
      ctx.translate(f.x, f.y);
      // The boundary is fixed even while ink spirals inward in the last second.
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "rgba(134,250,217,0.2)");
      g.addColorStop(0.38, "rgba(11,78,78,0.18)");
      g.addColorStop(0.84, "rgba(10,54,60,0.31)");
      g.addColorStop(1, "rgba(109,242,199,0.24)");
      disc(0, 0, r, g);
      arc(r, 0, tau, tint(jade, 0.83), 1.64);
      arc(r - 4.3, 0, tau, tint(deep, 0.67), 1);
      const remaining = unit(f.life / f.maxLife);
      arc(r - 4.3, -pi / 2, tau * remaining, gold, 1.35);
      const hand = -pi / 2 + tau * remaining;
      gleam(Math.cos(hand) * (r - 4.3), Math.sin(hand) * (r - 4.3), 10, hand);
      ctx.save();
      ctx.globalAlpha *= enter;
      const whorl = r * (0.76 - focus * 0.29) * (0.67 + 0.33 * enter);
      taiji(whorl, a, 0.64 + focus * 0.29);
      for (let side = 0; side < 2; ++side) {
        const angle = a + side * pi + 0.46;
        wash(r * (0.906 - 0.18 * focus), angle, 2.62, r * 0.072, side === 0);
        brush(r * (0.957 - 0.096 * focus), angle - 0.09, 1.82, 2.8, side ? mist : jade);
        arc(r * 0.965, angle + 0.62, 1.23, tint(pearl, 0.61), 0.82);
      }
      const n = detail(27, 14);
      for (let i = 0; i < n; ++i) {
        const q = (i * 0.618034 + age * (0.32 + 0.05 * (i % 3)) + focus * 0.18) % 1;
        const theta = i * 2.4 + a + 1.53 * q;
        const d = r * (0.97 - 0.84 * q) * (1 - 0.39 * focus);
        const x = Math.cos(theta) * d, y = Math.sin(theta) * d;
        const k = Math.sin(q * pi);
        ctx.globalAlpha = enter * k;
        if (i % 3 === 0) leaf(x, y, theta + 1.91 + 0.32 * Math.sin(age * 3 + i), 8 + (i % 5) * 2.5, i % 2 === 0);
        else {
          arc(d, theta - 0.16, 0.16, tint(mist, 0.56), 0.95);
          disc(x, y, 1.2 + (i % 3) * 0.4, i % 4 ? pearl : gold);
        }
      }
      ctx.restore();
      // Keep the existing countdown clear of the two fighters at the centre.
      const y = f.y + r < ARENA_SIZE - BOUNDARY + 12 ? r - 21 : -r + 21;
      ctx.font = "700 12px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      const label = f.life.toFixed(1) + "s";
      ctx.strokeStyle = "#12383a";
      ctx.lineWidth = 3.2;
      ctx.strokeText(label, 0, y);
      ctx.fillStyle = focus > 0 ? "#fff0ac" : pearl;
      ctx.fillText(label, 0, y);
      ctx.restore();
    }

    function open(e, p) {
      const r = e.radius;
      ctx.translate(e.x, e.y);
      for (let i = 0; i < 2; i++) {
        wash(r, 2.74 * p + i * pi, 2.73, 3 + r * 0.072, i === 0);
        brush(r * 0.88, 3.78 * p + i * pi, 2.42, 1.8, gold);
      }
    }

    function burst(e, p) {
      ctx.translate(e.x, e.y);
      const q = out(p * 1.73), r = e.radius, d = r * (0.14 + 0.86 * q);
      haze(0, 0, r, "#70e3ba", 0.34 * (1 - p));
      arc(r, 0, tau, tint(mist, 0.58), 1.6);
      taiji(r * (0.39 + 0.59 * q), 1.52 * q, 0.63 * (1 - p));
      for (let i = 0; i < 2; i++) {
        wash(d, i * pi + q * 1.84, 2.88, d * (0.21 - 0.14 * p), !i);
        brush(d * 0.94, i * pi + 0.61 + q * 1.86, 2.82, 2.9, gold);
      }
      for (let i = 0; i < detail(30, 16); ++i) {
        const a = i * 2.4 + p * 0.31, length = d * (0.57 + (i % 6) * 0.08);
        const x = length * Math.cos(a), y = length * Math.sin(a);
        beam(x, y, a - 0.32, (1 - p) * r * (0.08 + (i % 4) * 0.043), i % 4 ? 1.13 : 2.18, i % 2 ? ink : pearl);
        if (i % 3 === 0) leaf(x, y, a - p * 3, 13.5, i % 2);
      }
      ctx.scale(1, 0.29);
      haze(0, 0, d + 35, "#c3fff3", 0.65 * (1 - p));
      arc(d * 0.97, 0, tau, pearl, 4 * (1 - p) + 0.3);
    }

    // Charge visuals use the real timer, including pauses and interruptions.
    function charge(f, r) {
      const c = f.charge, offensive = c.shieldPath;
      const p = unit(1 - c.timer / c.maxTimer), close = out((p - 0.73) / 0.27);
      const spin = p * tau * 1.22 + p * p * 1.74;
      const elapsed = c.maxTimer - c.timer;
      const d = r * (3.02 + 0.13 * Math.sin(elapsed * 4) - 1.39 * close);
      ctx.save();
      ctx.globalAlpha *= out(p * 7.4);
      haze(0, 0, d * 1.65, offensive ? "#179c9d" : "#7fefba", 0.35);
      if (offensive) {
        taiji(d * 1.4, spin - 0.35, 0.74);
        wash(d * 1.24, spin, 2.86, 13, true);
        wash(d * 1.24, spin + pi, 2.86, 13, false);
        arc(d * 1.29, spin, tau, tint(gold, 0.47), 0.91);
      } else {
        // Thin, gathering currents leave the full shield silhouette for actual shield gain.
        for (let i = 0; i < 3; i++) {
          const a = i * tau / 3 + spin * 0.74;
          brush(d * 0.97, a, 1.92, 5, jade);
          brush(d * 1.04, a - 0.23, 1.73, 1.69, pearl);
          arc(d * 1.13, a, 1.47, tint(gold, 0.69), 1);
        }
      }
      ctx.save();
      ctx.translate(0, r * 1.05);
      ctx.scale(1, 0.23);
      const ground = r * (1.9 + p * 0.62);
      arc(ground, 0, tau, tint(mist, 0.72), 1.96);
      for (const s of [0, pi]) brush(ground * 0.9, spin + s, 2.78, 8, mist);
      ctx.restore();
      for (let i = 0; i < detail(20, 11); ++i) {
        const u = (p * 1.8 + i * 0.618) % 1;
        const a = i * 2.41 + spin * 0.47 + 0.8 * u;
        const h = (1 - u) * (d * 1.43 - r) + r;
        const x = h * Math.cos(a), y = h * Math.sin(a);
        ctx.save();
        ctx.globalAlpha *= Math.sin(u * pi);
        if (i % 4 === 0) leaf(x, y, a + 2.78, 10, offensive && i % 8 === 0);
        else beam(x, y, a + 2.19, 5.7 + (i % 3), 0.96, i % 3 ? pearl : gold);
        ctx.restore();
      }
      const n = offensive ? 2 : 3;
      for (let i = 0; i < n; ++i) {
        const a = i * tau / n + spin - 0.27;
        const h = d * (offensive ? 1.06 : 0.97);
        const x = h * Math.cos(a), y = h * Math.sin(a);
        brush(h, a - 1.1, 1.11, 2.84, pearl);
        pearlOrb(x, y, r * (0.31 + p * 0.12), offensive && i === 1);
      }
      ctx.restore();
    }

    function progress(f, r) {
      const q = unit(1 - f.charge.timer / f.charge.maxTimer);
      const d = r + (f.shield > 0 ? 21 : 14), a = -pi / 2;
      ctx.save();
      arc(d, a, tau, "rgba(7,40,45,0.44)", 3);
      arc(d, a, tau * q, f.charge.shieldPath ? gold : mist, 2.34);
      gleam(Math.cos(a + tau * q) * d, Math.sin(a + tau * q) * d, 7 + q * 4);
      ctx.restore();
    }

    function guard(f, r, t) {
      const d = r + 12 + 1.4 * Math.sin(t * 3.4);
      const hit = unit(f.flash * 2);
      ctx.save();
      const glass = ctx.createRadialGradient(0, 0, r * 0.94, 0, 0, d);
      glass.addColorStop(0, "rgba(139,255,222,0)");
      glass.addColorStop(0.83, tint(jade, 0.17 + hit * 0.28));
      glass.addColorStop(1, tint(mist, 0.38 + hit * 0.35));
      disc(0, 0, d, glass);
      arc(d, 0, tau, tint(mist, 0.48), 0.88);
      for (let side = 0; side < 2; side++) {
        ctx.save();
        ctx.rotate(side * pi + 0.065 * Math.sin(t * 2.8));
        brush(d + 2, -1.14, 2.04, 7.5 + hit * 4, "#54cdbd");
        brush(d + 1.63, -1.05, 2, 3.22 + hit, pearl);
        brush(d - 4.5, -0.95, 1.79, 1.44, jade);
        arc(d + 3.9, -0.63, 0.91, gold, 0.92);
        const a = Math.sin(t * 2.8) * 0.56;
        gleam(d * Math.cos(a), d * Math.sin(a), 6.4 + hit * 7.5, 0.35);
        ctx.restore();
      }
      ctx.restore();
    }

    function gather(e, p) {
      const f = e.fighter;
      if (!f || f.hp <= 0 || f.shield <= 0) return;
      const r = f.r * (2.72 - 1.31 * out(p * 1.38));
      ctx.translate(f.x, f.y);
      for (const a of [0, pi]) {
        brush(r, a - 1.38 - 0.6 * (1 - p), 2.64, 8.9, jade);
        brush(r + 2.6, a - 1.18 - 0.64 * (1 - p), 2.24, 2.38, pearl);
      }
      arc(r + p * 29, -pi * 0.5, tau, gold, 1.64);
      ctx.save();
      ctx.translate(0, f.r * 0.72);
      ctx.scale(1, 0.32);
      arc(f.r * (1.34 + 1.63 * out(p)), 0, tau, pearl, 2);
      ctx.restore();
      for (let i = 0; i < detail(17, 9); ++i) {
        const a = i * 2.4 + p * 0.5;
        const h = (f.r + 12) * (1.06 + (i % 4) * 0.33 * (1 - p));
        disc(h * Math.cos(a), h * Math.sin(a) - p * 12, 0.97 + (i % 3) * 0.62, pearl);
      }
    }

    function shatter(e, p) {
      ctx.translate(e.x, e.y);
      const k = out(p), d = e.radius;
      for (let i = 0; i < detail(13, 8); ++i) {
        const a = i * 2.4, r = d * (1 + k * (0.47 + 0.21 * (i % 5)));
        const size = (7 + (i % 4) * 2.9) * (1 - p ** 2);
        ctx.save();
        ctx.translate(r * Math.cos(a), r * Math.sin(a) + p * p * 14);
        ctx.rotate(a + 1.36 + p * (i % 3 - 1) * 3.1);
        ctx.beginPath();
        ctx.moveTo(-size, size * 0.18);
        ctx.quadraticCurveTo(-size * 0.19, -size * 0.18, size, 0);
        ctx.lineTo(size * 0.15, size * 0.44);
        ctx.closePath();
        fill(tint(jade, 0.58));
        stroke(mist, 0.91);
        ctx.restore();
      }
      arc(d * (1 + k * 0.47), 0, tau, tint(pearl, (1 - p) * 0.62), 1.32);
    }

    function mote(b) {
      const a = Math.atan2(b.vy, b.vx);
      if (b.type === "jxLeaf" && b.size > 3.18) {
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        leaf(b.x, b.y, a + (b.maxLife - b.life) * 4, b.size * 3.38, b.size > 3.85);
        ctx.restore();
      } else if (b.size > 3.85) {
        gleam(b.x, b.y, b.size * 1.97);
      } else {
        disc(b.x, b.y, b.size * 0.59, b.size < 2 ? gold : mist);
      }
    }

    function release(e, p) {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.jxAngle);
      const k = out(p * 1.32), r = 30 + 95 * k;
      for (let i = 0; i < 2; i++) {
        ctx.save();
        ctx.scale(1, i ? -1 : 1);
        brush(r, -pi + 0.22 + p, pi * 0.86, 8 * (1 - p), i ? ink : pearl);
        arc(r + 3, -pi + 0.67 + p, pi * 0.72, i ? jade : gold, 1.36);
        beam(r * 0.77, r * 0.35, -0.16, r * 0.84, 1.9, mist);
        ctx.restore();
      }
    }

    function convert(e, p) {
      const d = e.radius * (1 - out(p * 1.78)) + 11;
      ctx.translate(e.x, e.y);
      if (p < 0.58) {
        ctx.globalAlpha *= unit(1 - p / 0.58);
        taiji(1.27 * d, p * 4, 1);
        arc(d, 0, tau, gold, 1.6);
        gleam(0, 0, d * 1.96);
      }
    }

    function wave(w) {
      const shape = getWindWaveArcGeometry(w);
      const r = shape.radius, a = shape.halfAngle, age = w.maxLife - w.life;
      const power = unit(w.clearedShield / 420);
      const width = r * (0.072 + 0.089 * power);
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.angle);
      ctx.translate(shape.centerOffset, 0);
      ctx.globalAlpha = unit(w.life / 0.55) * (0.67 + 0.33 * power);
      // The bright leading edge follows the game's collision curve. The ink trails behind it.
      const band = ctx.createRadialGradient(0, 0, r - 1.54 * width, 0, 0, r);
      band.addColorStop(0, "rgba(8,43,52,0)");
      band.addColorStop(0.47, "rgba(7,24,36,0.78)");
      band.addColorStop(0.72, "#11565d");
      band.addColorStop(0.93, "#67ead2");
      band.addColorStop(1, pearl);
      brush(r, -a, 2 * a, width * 1.32, band);
      arc(r, -a, a * 2, tint(jade, 0.27), 12);
      arc(r, -a, a * 2, pearl, 2.9);
      // Faint tips extend to the lateral limits already tested by isWindWaveContact.
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(1, s);
        arc(r, a, pi / 2 - a, tint(jade, 0.46), 1.4);
        brush(r - 3, -0.68, 1.68, width * 0.124, pearl);
        const roll = 0.14 * Math.sin(age * 4 + s);
        wash(r - width * 0.32, -0.36 + roll, 1.41, width * 0.27, s > 0);
        brush(r - width * 0.73, -0.76 + roll, 1.38, 3.5, s > 0 ? gold : mist);
        brush(r - width * 0.91, -0.42 - roll, 1.2, 6.4, s > 0 ? ink : jade);
        for (let i = 0; i < detail(22, 11); ++i) {
          const p = (age * 0.83 + i * 0.618) % 1;
          const theta = (i * 0.382 % 1) * a + 0.13 * p;
          const d = r - (0.31 + p * 1.42) * width;
          const x = d * Math.cos(theta), y = d * Math.sin(theta);
          ctx.save();
          ctx.globalAlpha *= Math.sin(pi * p);
          if (i % 5 === 0) leaf(x, y, theta + 1.89 + age * 1.22, 14.5, i % 2);
          else {
            beam(x, y, -0.14, 4.6 + (i % 6) * 4, 0.82 + i % 3 * 0.24, i % 3 ? mist : ink);
            disc(x + 3, y - 1.6, 1.38, pearl);
          }
          ctx.restore();
        }
        ctx.restore();
      }
      haze(r - 4, 0, width * 1.86, jade, 0.12 + power * 0.51);
      gleam(r, 0, 7 + 26 * power, 0);
      ctx.restore();
    }

    function contact(w, target) {
      if (target.isCauldron || !target.knockback) return;
      windPushVisuals.set(target, {
        motion: target.knockback, angle: w.angle, showImpact: w.damage > 0,
        started: visualTime, x: target.x, y: target.y
      });
    }

    function follow() {
      for (const [f, hit] of windPushVisuals) {
        const pushing = f.knockback === hit.motion;
        const stunned = !f.knockback && hit.motion.timer <= 0 && f.stunned > 0;
        const age = visualTime - hit.started;
        const flash = hit.showImpact && age < 0.32;
        if (f.hp <= 0 || !(pushing || stunned || flash)) {
          windPushVisuals.delete(f);
          continue;
        }
        const r = f.r || 18;
        if (flash) {
          ctx.save();
          ctx.translate(hit.x, hit.y);
          ctx.rotate(hit.angle);
          ctx.globalAlpha = unit(1 - age / 0.32);
          for (let i = 0; i < 9; i++) {
            const a = i * 2.4, d = r * (0.52 + age * 5.25);
            beam(d * Math.cos(a), d * Math.sin(a), a, 11.3, 1.45, i % 3 ? pearl : gold);
          }
          ctx.restore();
        }
        ctx.save();
        ctx.translate(f.x, f.y);
        if (pushing) {
          ctx.rotate(hit.angle);
          for (const s of [-1, 1]) {
            beam(-1.3 * r, s * r * 0.86, -s * 0.14, r, 1.41, mist);
            beam(-1.6 * r, s * r * 1.11, -s * 0.13, r * 0.72, 0.78, gold);
          }
        } else if (stunned) {
          ctx.translate(0, -r - 10);
          ctx.globalAlpha = unit(f.stunned * 4);
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.68, r * 0.17, -0.14, 0, tau);
          stroke(tint(gold, 0.9), 1.25);
          for (let i = 0; i < 3; ++i) {
            const a = visualTime * 6.1 + i * tau / 3;
            gleam(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.18, 5.5);
          }
        }
        ctx.restore();
      }
    }

    const layers = { open, burst, gather, shatter, release, convert };
    function draw(e, p) {
      ctx.save();
      ctx.globalAlpha = 1 - p * p;
      layers[e.jxFx](e, p);
      ctx.restore();
    }
    return { field, wave, contact, follow, draw, charge, progress, guard, mote };
  })();

  function drawWindFields() {
    windFields.forEach(jianxinVfx.field);
  }

  function drawWindWaves() {
    windWaves.forEach(jianxinVfx.wave);
  }

  // 漂泊者·衍射的画面层。只读取既有事件和计时，所有装饰都由几何相位驱动。
  const spectroVfx = (() => {
    const tau = Math.PI * 2, north = -Math.PI / 2;
    const white = "#ffffea", ivory = "#ffeeb0", gold = "#ffd05a";
    const amber = "#f39728", dark = "#282132", cyan = "#98f7ff";
    const unit = value => clamp(value, 0, 1);
    const ease = t => 1 - (1 - unit(t)) ** 3;
    const detail = (normal, low) => LOW_POWER_DEVICE ? low : normal;
    const stopped = () => timeStopOwner?.template.id === "01" && timeStopTimer > 0;

    function stroke(color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    function fill(color) {
      ctx.fillStyle = color;
      ctx.fill();
    }

    function arc(r, color, w, a = 0, b = tau) {
      ctx.beginPath();
      ctx.arc(0, 0, r, a, b);
      stroke(color, w);
    }

    function glow(x, y, r, color, alpha) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorWithAlpha(color, alpha));
      g.addColorStop(0.33, colorWithAlpha(color, alpha * 0.55));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }

    // 细长的双锥形切面，左右两侧可以有不同长度。
    function facet(x, y, angle, tip, tail, w, color) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(x - dx * tail, y - dy * tail);
      ctx.lineTo(x - dy * w, y + dx * w);
      ctx.lineTo(x + dx * tip, y + dy * tip);
      ctx.lineTo(x + dy * w, y - dx * w);
      ctx.closePath();
      fill(color);
    }

    function glint(x, y, size, angle) {
      glow(x, y, size * 1.65, "#ffb225", 0.63);
      facet(x, y, angle, size * 1.5, size * 1.5, size * 0.13, white);
      facet(x, y, angle + north, size, size, size * 0.123, ivory);
    }

    function marks(r, n, size, color, offset = north) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = offset + tau * i / n;
        const len = size * (i % (n / 12) === 0 ? 1 : 0.36);
        const x = Math.cos(a), y = Math.sin(a);
        ctx.moveTo(x * (r - len), y * (r - len));
        ctx.lineTo(x * r, y * r);
      }
      stroke(color, 1.1);
    }

    // 由五根声波尖峰构成的衍射光纹。
    function frequency(x, y, r, angle, phase) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      facet(0, 0, 0, r * 1.7, r * 1.7, r * 0.055, gold);
      for (let i = -2; i <= 2; i++) {
        const len = r * (i ? 0.53 - 0.12 * Math.abs(i) + 0.15 * Math.cos(phase + i * 4.1) : 1);
        facet(i * r * 0.25, 0, north, len, len * 0.9, r * 0.064, i ? gold : white);
      }
      ctx.restore();
    }

    function thrust(e, p) {
      const r = e.range, head = r * (0.74 + 0.26 * ease(p * 4));
      const width = e.charged ? 11 : 8;
      const fade = unit((1 - p) * 1.8);
      // 先结算前刺再发生回溯。保留出手坐标，避免光痕随回溯移到另一处。
      ctx.translate(e.originX, e.originY);
      ctx.rotate(e.angle);
      ctx.globalAlpha = fade;
      const g = ctx.createLinearGradient(0, 0, r, 0);
      g.addColorStop(0, "rgba(255,192,52,0)");
      g.addColorStop(0.48, "#bf7115");
      g.addColorStop(0.74, "#ffd658");
      g.addColorStop(1, white);
      facet(head * 0.63, 0, 0, head * 0.42, head * 0.65, width * (1 - p), g);
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowBlur = detail(13, 5);
      ctx.shadowColor = amber;
      facet(head * 0.48, 0, 0, head * 0.58, head * 0.58, 2.2 * fade, white);
      ctx.shadowBlur = 0;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(1, side);
        const y = 6 + p * 20;
        ctx.beginPath();
        ctx.moveTo(-6, y * 0.88);
        ctx.quadraticCurveTo(head * 0.61, y * 1.57, head, 0);
        ctx.quadraticCurveTo(head * 0.58, y * 1.02, -6, y * 0.88);
        fill(side < 0 ? "#ffe78f" : "#e6a041");
        if (e.charged) {
          facet(head * 0.48, 13 + p * 15, -0.15, head * 0.48, head * 0.33, 1.05, side > 0 ? cyan : ivory);
        }
        ctx.restore();
      }
      glint(head, 0, (e.charged ? 22 : 17) * (1 - p) + 1, -0.95 + 0.5 * p);
      for (let i = 0; i < detail(12, 6); i++) {
        const a = i * 2.4 + 0.23, d = 5 + ease(p) * (11 + i % 4 * 6);
        facet(head + d * Math.cos(a), Math.sin(a) * d, a, 3 + i % 5, 1.5, 0.9, i % 3 ? gold : white);
      }
    }

    function edge(f, height, width, r, t) {
      const attacking = f.thrustTime > 0, boosted = f.wandererRangeBonus > 0;
      if (!attacking && !boosted && !(stopped() && f === timeStopOwner)) return;
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "lighter";
      const y = height - r * 0.3;
      const s = attacking ? Math.sin(unit(f.thrustTime / 0.34) * Math.PI) : 0;
      ctx.globalAlpha *= attacking ? 0.9 : 0.39 + 0.14 * Math.sin(t * 4);
      facet(0, y * 0.5, Math.PI / 2, y * 0.55, y * 0.5, 1.25 + 2.2 * s, "#ffc23c");
      facet(width * 0.065, y * 0.5, Math.PI / 2, y * 0.51, y * 0.4, 0.75, white);
      if (attacking) {
        ctx.beginPath();
        ctx.moveTo(-1, 5);
        ctx.bezierCurveTo(-8 - 7 * s, y * 0.45, -7, y * 0.9, 0, y);
        ctx.quadraticCurveTo(-6 - 3 * s, y * 0.55, -1, 5);
        fill("#f9c44d");
        facet(1, y * 0.9, 0.39, 11 * s, 9 * s, 0.68, white);
      }
      glint(0, y, 3.4 + 6 * s, 0.28);
      ctx.restore();
    }

    function empower(e, p) {
      ctx.translate(e.x, e.y);
      const r = 22 + 38 * ease(p);
      glow(0, 0, r * 1.32, "#ffbe28", 0.59);
      ctx.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * 0.5 * i + p * 0.96;
        arc(r, amber, 3.4, a, a + 0.87);
        arc(r - 2, white, 1.15, a, a + 1.13);
        const x = r * Math.cos(a), y = r * Math.sin(a);
        facet(x, y, a, 11, 5, 3.4, gold);
        facet(x, y, a, 8, 3, 1.3, white);
      }
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 9.1, y = 18 - ease(p) * (i % 3 * 12 + 44);
        facet(x, y, north, 11 + i % 4 * 5, 3, 0.96, i % 3 ? gold : ivory);
      }
    }

    function echo(img, x, y, r, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha *= alpha;
      if (img?.complete && img.naturalWidth) drawFighterPortrait(img, r, "#e2af4e");
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, tau);
      fill("rgba(255,197,68,0.34)");
      stroke(ivory, 1.4);
      ctx.restore();
    }

    function rewind(e, p) {
      const path = e.trace, end = path.length - 1;
      const img = fighterPortraits.get(e.portrait);
      const u = Math.min(1, p * 1.55);
      let travel = 0;
      for (let i = 1; i <= end; i++) {
        travel += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
      }
      if (travel > 14) {
        // 取过去一秒真实采样的折线路径。残像从出手点倒放至回溯位置。
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        const first = Math.floor(end * u * u);
        for (const offset of [-7, 0, 7]) {
          ctx.beginPath();
          for (let j = first; j <= end; j++) {
            const v = path[j];
            const y = v.y + offset * Math.sin(Math.PI * j / end);
            if (j === first) ctx.moveTo(v.x, y);
            else ctx.lineTo(v.x, y);
          }
          if (!offset) stroke("rgba(234,155,44,0.32)", 9);
          stroke(offset ? "rgba(238,215,152,0.69)" : ivory, offset ? 1 : 2);
        }
        let last = null;
        const n = detail(4, 2);
        for (let i = 0; i < n; i++) {
          const v = path[Math.round(end * (u + i / n * (1 - u)))];
          if (last && Math.hypot(last.x - v.x, last.y - v.y) < 21) continue;
          echo(img, v.x, v.y, e.r * (1 - 0.06 * i), 0.58 - i * 0.105);
          last = v;
        }
        const v = path[Math.round(end * u)];
        glint(v.x, v.y, 12 * (1 - p), -0.34);
      }
      ctx.translate(e.x, e.y);
      const r = 12 + 28 * (1 - p);
      arc(r, gold, 1.4, -p * 5, 4.7 - p * 5);
      marks(r + 5, 24, 7, ivory, -p * 5);
    }

    function arrival(e, p) {
      ctx.translate(e.x, e.y);
      const r = 30 + (1 - ease(p)) * 39;
      glow(0, 0, r + 30, "#fdb139", 0.61);
      arc(r + 2, "#d19431", 2.8);
      arc(r, ivory, 1.3);
      marks(r + 9, detail(48, 24), 7, gold, -p * 1.7);
      for (let i = 0; i < 3; i++) {
        const a = i * tau / 3 - p * 4.8;
        arc(r + 12, ivory, 1.2, a, a + 1.2);
        glint(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12), 7, a);
      }
    }

    function spiral(r, a, strength) {
      // 弯曲的金色光带沿真实边界向中心收束。
      ctx.save();
      ctx.rotate(a);
      ctx.globalAlpha *= strength;
      const g = ctx.createLinearGradient(-r, 0, r, 0);
      g.addColorStop(0, "rgba(241,150,34,0.03)");
      g.addColorStop(0.4, "rgba(254,185,32,0.16)");
      g.addColorStop(1, "#ffe9a2");
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.bezierCurveTo(r * 0.83, -r * 0.81, -r * 0.49, -r * 0.91, -r * 0.24, r * 0.04);
      ctx.bezierCurveTo(-r * 0.29, -r * 0.66, r * 0.76, -r * 0.68, r, 0);
      fill(g);
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.bezierCurveTo(r * 0.8, -r * 0.82, -r * 0.44, -r * 0.88, -r * 0.24, r * 0.04);
      stroke(g, 1.3);
      ctx.restore();
    }

    function vortex(v) {
      const r = v.radius, t = v.maxLife - v.life, a = v.phase + t * 0.78;
      ctx.save();
      ctx.translate(v.x, v.y);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "rgba(8,18,35,0.89)");
      g.addColorStop(0.43, "rgba(16,25,47,0.69)");
      g.addColorStop(0.83, "rgba(104,78,29,0.33)");
      g.addColorStop(1, "rgba(255,195,60,0.21)");
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      fill(g);
      arc(r, "#433020", 3.2);
      arc(r, gold, 1.5);
      marks(r - 4, detail(60, 36), r * 0.087, "#e9c777");
      arc(r * 0.83, "rgba(255,220,124,0.43)", 0.8);
      arc(r * 0.83, white, 1.65, north, north + tau * unit(v.life / v.maxLife));
      for (let i = 0; i < 3; i++) {
        const b = a + tau * i / 3;
        spiral(r * 0.81, b, 0.9);
        glint(Math.cos(b) * r * 0.81, Math.sin(b) * r * 0.81, 4.5, b);
      }
      for (let i = 0; i < detail(22, 10); i++) {
        const u = (i * 0.618 + t * 0.3) % 1, b = a + i * 2.4 - u * 1.4;
        const d = r * (0.73 - 0.51 * u);
        facet(Math.cos(b) * d, Math.sin(b) * d, b - 1.2, 2.8 + i % 4, 1.2, 0.78, i % 5 ? gold : cyan);
      }
      glow(0, 0, r * 0.46, "#f2a228", 0.33);
      const hand = north - tau * t / v.maxLife;
      facet(0, 0, hand, r * 0.72, r * 0.18, 2.4, "#e2b04e");
      facet(0, 0, hand, r * 0.7, r * 0.17, 0.86, white);
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, tau);
      fill("#1d2132");
      stroke(gold, 1.3);
      ctx.fillStyle = ivory;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.font = "800 10px 'Trebuchet MS', sans-serif";
      ctx.fillText(`${Math.ceil(v.life)}s`, 0, 0.5);
      ctx.restore();
    }

    function open(e, p) {
      ctx.translate(e.x, e.y);
      const r = e.fieldRadius * (0.06 + ease(1.45 * p) * 0.94);
      ctx.globalCompositeOperation = "lighter";
      arc(r, gold, 3.4 * (1 - p) + 0.25);
      marks(r, 36, 13, ivory, p * 0.65);
      for (let i = 0; i < 6; i++) {
        const a = tau * i / 6 + 0.35 * p;
        facet(Math.cos(a) * r, Math.sin(a) * r, a, 6, 15, 2.6, ivory);
      }
    }

    // 黑金三角折面，在乱流被吸收时合拢，在停界和瞬移时散开。
    function prism(x, y, angle, size, bright) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(size, 0);
      ctx.lineTo(-size * 0.64, -size * 0.57);
      ctx.lineTo(-size * 0.35, size * 0.72);
      ctx.closePath();
      fill(bright ? "rgba(255,208,83,0.54)" : "rgba(10,15,28,0.83)");
      stroke(bright ? ivory : "#c69543", 0.85);
      ctx.beginPath();
      ctx.moveTo(size, 0);
      ctx.lineTo(-size * 0.35, size * 0.72);
      ctx.lineTo(-size * 0.06, size * 0.05);
      fill(bright ? white : "#a5762c");
      ctx.restore();
    }

    function absorb(e, p) {
      const r = e.fieldRadius * (1 - ease(p * 1.07)) + 2;
      ctx.translate(e.x, e.y);
      arc(r, ivory, 1.7);
      marks(r + 6, 24, 6, gold, p * 2);
      const dx = e.toX - e.x, dy = e.toY - e.y;
      const len = Math.hypot(dx, dy);
      ctx.rotate(Math.atan2(dy, dx));
      const off = Math.min(len * 0.21, 50);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -off * 2, len, 0);
      stroke("rgba(246,181,56,0.3)", 5.6);
      stroke(ivory, 1.36);
      for (let i = 0; i < detail(14, 7); i++) {
        const u = unit(p * 1.52 - i * 0.032);
        const y = -4 * off * u * (1 - u) + (1 - u) * Math.sin(i * 4.6) * r * 0.73;
        const x = u * len + (1 - u) * Math.cos(i * 4.6) * r * 0.73;
        prism(x, y, i * 2.31 + p * 4, 4 + i % 4 * 2, i % 3 === 0);
      }
      const s = unit(p * 1.42);
      glint(len * s, -4 * off * s * (1 - s), 13, -0.18);
    }

    function flash(e, p) {
      const k = ease(p * 1.22);
      ctx.translate(e.x, e.y);
      const d = 18 + k * 324;
      for (let i = 0; i < detail(24, 12); i++) {
        const a = i * 2.4 + p * 0.26;
        const r = (0.44 + i % 5 * 0.13) * d;
        prism(Math.cos(a) * r, Math.sin(a) * r, a + 0.52 + p * 2, 9 + i % 5 * 5, i % 4 === 0);
      }
      ctx.globalCompositeOperation = "lighter";
      glow(0, 0, 80 + d * 0.46, "#ffc446", 0.7 * (1 - p));
      arc(d, "#fcba40", 2.7);
      marks(d - 7, detail(60, 36), 12, ivory, p * 0.6);
      ctx.rotate(-0.12);
      const width = 1 + 6 * (1 - p) ** 3;
      facet(0, 0, 0, ARENA_SIZE, ARENA_SIZE, width, ivory);
      facet(0, 0, 0, d * 1.26, d * 1.26, width * 2.7, "#d18418");
      ctx.scale(1, 0.19);
      arc(d * 1.46, gold, 4.5);
      arc(d * 1.4, ivory, 1.65);
    }

    function gate(e, p) {
      const leaving = e.spectroFx === "out";
      ctx.translate(e.x, e.y);
      if (leaving) echo(fighterPortraits.get(e.portrait), 0, 0, e.r, 0.7 * (1 - p));
      const k = leaving ? 1 - ease(p) : ease(p);
      const d = 12 + k * 37;
      ctx.rotate(-0.31);
      for (let i = 0; i < detail(10, 6); i++) {
        const a = i * 2.4 + 0.75 * p, r = d * (0.87 + (i % 3) * 0.3);
        prism(r * Math.cos(a), r * Math.sin(a), a + 2.68 * k, 4 + i % 4 * 2.5, i % 2 === 0);
      }
      ctx.globalCompositeOperation = "lighter";
      glow(0, 0, 72, amber, 0.6 * (1 - p));
      frequency(0, 0, 25 + 17 * k, Math.PI / 2, p * 9);
      ctx.scale(0.48, 1.24);
      arc(d, ivory, 2.1);
      arc(d + 6, gold, 1.2, -p * 4, 4.7 - p * 4);
    }

    function caster(f, r) {
      ctx.save();
      const t = 1 - f.timeStopTeleportClock;
      const a = t * tau;
      glow(0, 0, r * 2.27, "#ffcd3a", 0.54);
      arc(r + 7, dark, 3.6);
      arc(r + 7, gold, 1.7, north, north + a);
      for (let i = 0; i < 3; i++) {
        const b = a + i * tau / 3;
        const d = r + 12 + 2.5 * Math.cos(a * 2);
        arc(d, ivory, 1.3, b - 1.3, b);
        prism(Math.cos(b) * d, Math.sin(b) * d, b + 1.63, 5.8, true);
      }
      ctx.restore();
    }

    function world() {
      if (!stopped()) return;
      ctx.save();
      const m = ARENA_SIZE / 2, r = m - BOUNDARY - 12;
      ctx.translate(m, m);
      // 冻结时只为场地压暗，角色、伤害数字和其他地面技能仍在上层绘制。
      ctx.globalAlpha *= unit(timeStopTimer / 0.24);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.48);
      g.addColorStop(0, "rgba(11,18,36,0.44)");
      g.addColorStop(0.76, "rgba(8,16,31,0.68)");
      g.addColorStop(1, "rgba(6,8,20,0.85)");
      ctx.fillStyle = g;
      ctx.fillRect(-m, -m, ARENA_SIZE, ARENA_SIZE);
      arc(r, "#c6974e", 1.5);
      arc(r - 6, "rgba(226,187,105,0.46)", 0.85);
      marks(r - 10, detail(120, 60), 18, "#edce85");
      arc(r - 35, "rgba(223,175,67,0.39)", 1.2);
      arc(r * 0.55, "rgba(204,182,107,0.27)", 1);
      for (let i = 0; i < 12; i++) {
        const a = i * tau / 12;
        ctx.save();
        ctx.rotate(a);
        facet(r - 34, 0, 0, 12, 13, 4.4, "#deb76a");
        facet(r - 34, 0, 0, 6, 8, 2.1, dark);
        facet(r * 0.7, 0, 0, 54, 60, 0.56, "rgba(255,222,148,0.25)");
        if (i % 3 === 0) glint(r - 34, 0, 9, 0);
        ctx.restore();
      }
      // 停住的指针与远处悬浮的折面。只在衍射施放的时停中出现。
      for (const a of [-0.86, -2.87]) {
        const h = a === -0.86 ? r * 0.78 : r * 0.47;
        facet(0, 0, a, h, 37, 7.5, "#8a6831");
        facet(0, 0, a, h - 7, 30, 4.9, "#1d2130");
        facet(0, 0, a, h - 4, 31, 1.12, "#dcbc6b");
      }
      for (let i = 0; i < detail(30, 15); i++) {
        const a = i * 2.4 + 0.66, d = (0.23 + (i * 0.437 % 1) * 0.59) * r;
        prism(Math.cos(a) * d, Math.sin(a) * d, a * 2, 3 + i % 5 * 2.2, i % 7 === 0);
      }
      glow(0, 0, 67, amber, 0.38);
      frequency(0, 0, 28, 0, 0.5);
      ctx.restore();
    }

    function locks() {
      const global = stopped();
      if (!global && !timeVortices.length) return;
      for (const target of getTimeVortexTargets()) {
        if (target === timeStopOwner || (!global && !target.vortexLockId)) continue;
        const r = (target.r || 16) + 4;
        ctx.save();
        ctx.translate(target.x, target.y);
        const tint = global ? "#e4d4ac" : gold;
        ctx.lineCap = "round";
        for (const a of [0, Math.PI]) {
          arc(r, "rgba(23,20,36,0.83)", 4.2, a - 0.84, a + 0.84);
          arc(r, tint, 1.65, a - 0.84, a + 0.84);
          facet(Math.cos(a) * r, 0, a, 5, 4, 3.15, tint);
        }
        ctx.translate(0, -r - 4);
        facet(0, 0, 0, 12, 12, 10, tint);
        facet(0, 0, 0, 10, 10, 8, "#15192a");
        ctx.fillStyle = ivory;
        ctx.fillRect(-3, -3.3, 1.9, 6.6);
        ctx.fillRect(1.1, -3.3, 1.9, 6.6);
        ctx.restore();
      }
    }

    function mote(v) {
      const r = v.size;
      ctx.globalAlpha *= 0.82;
      facet(v.x, v.y, Math.atan2(v.vy, v.vx), 1.2 * r, 0.85 * r, r * 0.29, v.color);
    }

    const events = { thrust, empower, rewind, arrival, open, absorb, flash, out: gate, in: gate };
    function draw(e, p) {
      events[e.spectroFx](e, p);
    }

    return { draw, mote, edge, vortex, stopped, caster, world, locks };
  })();

  function drawTimeVortices() {
    timeVortices.forEach(spectroVfx.vortex);
  }

  function drawContactLink() {
    if (!player?.inContact || !enemy?.inContact) return;
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const length = Math.hypot(dx, dy) || 1;
    const nx = dx / length;
    const ny = dy / length;
    const startX = player.x + nx * player.r;
    const startY = player.y + ny * player.r;
    const endX = enemy.x - nx * enemy.r;
    const endY = enemy.y - ny * enemy.r;
    const pulse = 0.68 + Math.sin(visualTime * 15) * 0.22;
    const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
    gradient.addColorStop(0, colorWithAlpha(player.template.color, pulse));
    gradient.addColorStop(0.5, "rgba(255,255,240,0.92)");
    gradient.addColorStop(1, colorWithAlpha(enemy.template.color, pulse));

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3.4;
    ctx.shadowColor = player.template.color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.strokeStyle = colorWithAlpha("#fff9cf", pulse * 0.8);
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 5]);
    ctx.lineDashOffset = -visualTime * 26;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    const centerX = (startX + endX) / 2;
    const centerY = (startY + endY) / 2;
    for (let i = 0; i < 3; i += 1) {
      const offset = Math.sin(visualTime * 11 + i * 2.1) * 13;
      ctx.fillStyle = i % 2 ? player.template.color : enemy.template.color;
      ctx.beginPath();
      ctx.arc(centerX - ny * offset, centerY + nx * offset, 1.8 + i * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255, 247, 205, 0.72)";
    ctx.font = "800 7px 'Trebuchet MS'";
    ctx.textAlign = "center";
    ctx.fillText("CHARGE", centerX, centerY - 16);
    ctx.restore();
  }

  // ------------------------------------------------------- 西格莉卡团子：绘制

  function drawSigrikaSigil(x, y, size, spin, color, alpha, style = 0) {
    if (size <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 0.55;
    ctx.lineWidth = Math.max(1.1, size * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = spin + (i / 8) * Math.PI * 2;
      ctx.moveTo(Math.cos(angle) * size * 0.34, Math.sin(angle) * size * 0.34);
      ctx.lineTo(Math.cos(angle) * size * 0.96, Math.sin(angle) * size * 0.96);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    if (style === 1) {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.7, spin * 0.7, spin * 0.7 + Math.PI * 1.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSigrikaGround() {
    // 地上的符文
    sigrikaRunes.forEach((rune) => {
      const color = rune.style === 0 ? "#ffd27a" : "#8fd8ff";
      const pulse = 1 + Math.sin(rune.phase * 2.1) * 0.09;
      const size = CELL_SIZE * 0.62 * pulse;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(rune.x, rune.y, 2, rune.x, rune.y, size * 2.4);
      glow.addColorStop(0, colorWithAlpha(color, 0.42));
      glow.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(rune.x, rune.y, size * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawSigrikaSigil(rune.x, rune.y, size, rune.phase, color, 0.88, rune.style);
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = colorWithAlpha(color, 0.55);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 7]);
      ctx.lineDashOffset = -rune.phase * 8;
      ctx.beginPath();
      ctx.arc(rune.x, rune.y, CELL_SIZE, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 链刃领域
    sigrikaFields.forEach((field) => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(field.x, field.y, 4, field.x, field.y, field.radius);
      glow.addColorStop(0, "rgba(255,184,96,0.16)");
      glow.addColorStop(0.72, "rgba(255,152,64,0.07)");
      glow.addColorStop(1, "rgba(255,152,64,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(field.x, field.y, field.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = "rgba(255,196,116,0.8)";
      ctx.lineWidth = 2;
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = -field.phase * 16;
      ctx.beginPath();
      ctx.arc(field.x, field.y, field.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(field.x, field.y, field.radius * 0.56, field.phase, field.phase + Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
      field.blades.forEach((blade) => {
        const progress = 1 - blade.timer / blade.maxTimer;
        const height = CELL_SIZE * (2.6 * (1 - progress) + 0.7);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.3 + progress * 0.6;
        ctx.strokeStyle = "rgba(255,228,176,0.92)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(blade.x + Math.cos(blade.angle) * 7, blade.y - height);
        ctx.lineTo(blade.x - Math.cos(blade.angle) * 7, blade.y - height * 0.35);
        ctx.stroke();
        ctx.globalAlpha = 0.28 + progress * 0.5;
        ctx.strokeStyle = "rgba(255,196,116,0.85)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(blade.x, blade.y, CELL_SIZE * 0.5 * (0.7 + progress * 0.4), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    });

    // 巨型符文
    sigrikaGiantRunes.forEach((rune) => {
      const ratio = rune.state === "bursting" ? 1 : rune.progress / rune.need;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(rune.x, rune.y, 4, rune.x, rune.y, rune.radius);
      glow.addColorStop(0, "rgba(255,228,152,0.2)");
      glow.addColorStop(0.75, "rgba(255,202,112,0.09)");
      glow.addColorStop(1, "rgba(255,192,92,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(rune.x, rune.y, rune.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = "rgba(255,226,152,0.85)";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([13, 9]);
      ctx.lineDashOffset = rune.phase * 18;
      ctx.beginPath();
      ctx.arc(rune.x, rune.y, rune.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = "#fff2bc";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(rune.x, rune.y, rune.radius - 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.restore();
      drawSigrikaSigil(rune.x, rune.y, rune.radius * 0.34, rune.phase * 0.8, "#ffe08a", 0.82, 1);
      drawSigrikaSigil(rune.x, rune.y, rune.radius * 0.2, -rune.phase, "#fff3c4", 0.7, 0);
      if (rune.state === "idle" && rune.progress > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(255,242,196,0.92)";
        ctx.font = "600 15px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${(rune.need - rune.progress).toFixed(1)}s`, rune.x, rune.y + rune.radius - 16);
        ctx.restore();
      }
    });

    // 日灵光圈
    sigrikaSuns.forEach((sun) => {
      const config = sun.owner.template;
      const lift = sun.phase === "rise"
        ? 46 * (1 - sun.clock / config.sigrikaSunRise)
        : sun.phase === "fall"
          ? 46 * (sun.clock / config.sigrikaSunFall)
          : 0;
      const spiritY = sun.y - lift;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, sun.radius);
      glow.addColorStop(0, "rgba(255,228,154,0.24)");
      glow.addColorStop(0.62, "rgba(255,206,124,0.11)");
      glow.addColorStop(1, "rgba(255,192,92,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, sun.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.62;
      ctx.strokeStyle = "rgba(255,224,154,0.85)";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([15, 11]);
      ctx.lineDashOffset = -visualTime * 22;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, sun.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const beam = ctx.createLinearGradient(sun.x, sun.y - sun.radius, sun.x, sun.y + sun.radius);
      beam.addColorStop(0, "rgba(255,238,178,0)");
      beam.addColorStop(0.5, "rgba(255,238,178,0.14)");
      beam.addColorStop(1, "rgba(255,238,178,0)");
      ctx.fillStyle = beam;
      ctx.fillRect(sun.x - 16, sun.y - sun.radius, 32, sun.radius * 2);
      ctx.restore();
      const spirit = sigrikaSpiritPortraits.get("sun");
      const size = CELL_SIZE * 1.9;
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = "rgba(50,28,8,0.6)";
      ctx.beginPath();
      ctx.ellipse(sun.x, sun.y + 5, size * 0.32, size * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (spirit?.complete && spirit.naturalWidth > 0) {
        const height = size * (spirit.naturalHeight / spirit.naturalWidth);
        ctx.save();
        ctx.globalAlpha = 0.96;
        ctx.drawImage(spirit, sun.x - size / 2, spiritY - height / 2, size, height);
        ctx.restore();
      }
    });
  }

  function drawSigrikaImpact() {
    effects.forEach((effect) => {
      const alpha = effect.maxLife > 0 ? clamp(effect.life / effect.maxLife, 0, 1) : 1;
      if (effect.type === "sigrikaPunchBeam") {
        ctx.save();
        ctx.translate(effect.x, effect.y);
        ctx.rotate(effect.angle);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha * 0.85;
        const beam = ctx.createLinearGradient(0, 0, effect.length, 0);
        beam.addColorStop(0, "rgba(255,234,178,0.9)");
        beam.addColorStop(0.68, "rgba(255,214,140,0.32)");
        beam.addColorStop(1, "rgba(255,198,116,0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(0, -effect.width * 0.14);
        ctx.lineTo(effect.length, -effect.width * 0.52);
        ctx.lineTo(effect.length, effect.width * 0.52);
        ctx.lineTo(0, effect.width * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (effect.type === "sigrikaPunchHit") {
        const fist = sigrikaSpiritPortraits.get("fist");
        const size = CELL_SIZE * 1.5 * (1 + (1 - alpha) * 0.5);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha * 0.85;
        ctx.translate(effect.x, effect.y);
        ctx.rotate(effect.angle);
        if (fist?.complete && fist.naturalWidth > 0) {
          ctx.drawImage(fist, -size / 2, -size / 2, size, size);
        }
        ctx.restore();
      } else if (effect.type === "sigrikaKick") {
        const progress = 1 - alpha;
        const radius = effect.radius;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        // 核心闪光
        const core = ctx.createRadialGradient(effect.x, effect.y, 2, effect.x, effect.y, radius * (0.2 + progress * 0.9));
        core.addColorStop(0, colorWithAlpha("#fffdf2", alpha * 0.9));
        core.addColorStop(0.45, colorWithAlpha(effect.color, alpha * 0.35));
        core.addColorStop(1, colorWithAlpha(effect.color, 0));
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, radius * (0.2 + progress * 0.9), 0, Math.PI * 2);
        ctx.fill();
        // 冲击环
        for (let ring = 0; ring < 3; ring += 1) {
          const ringRadius = radius * (0.25 + progress * 0.8) - ring * 14;
          if (ringRadius <= 0) continue;
          ctx.globalAlpha = alpha * (0.7 - ring * 0.18);
          ctx.strokeStyle = ring === 0 ? "#fff6d8" : effect.color;
          ctx.lineWidth = (effect.enhanced ? 8 : 5) - ring * 1.2;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
        // 放射裂痕
        ctx.globalAlpha = alpha * 0.65;
        ctx.strokeStyle = colorWithAlpha(effect.color, alpha * 0.9);
        ctx.lineWidth = effect.enhanced ? 3.4 : 2.2;
        ctx.beginPath();
        for (let i = 0; i < 10; i += 1) {
          const angle = (i / 10) * Math.PI * 2 + progress * 0.6;
          const inner = radius * 0.18;
          const outer = radius * (0.42 + ((i * 37) % 70) / 210) * (0.7 + progress * 0.6);
          ctx.moveTo(effect.x + Math.cos(angle) * inner, effect.y + Math.sin(angle) * inner);
          ctx.lineTo(effect.x + Math.cos(angle) * outer, effect.y + Math.sin(angle) * outer);
        }
        ctx.stroke();
        ctx.restore();
        // 日灵/裂地踢的打击贴图
        const fist = sigrikaSpiritPortraits.get("fist");
        if (fist?.complete && fist.naturalWidth > 0) {
          const size = (effect.enhanced ? radius * 0.95 : radius * 1.15) * (0.7 + (1 - alpha) * 0.5);
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = alpha * 0.75;
          ctx.drawImage(fist, effect.x - size / 2, effect.y - size / 2, size, size);
          ctx.restore();
        }
      } else if (effect.type === "sigrikaRuneBurst") {
        const progress = 1 - alpha;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const core = ctx.createRadialGradient(effect.x, effect.y, 2, effect.x, effect.y, effect.radius);
        core.addColorStop(0, colorWithAlpha("#fffbe8", alpha * 0.85));
        core.addColorStop(0.5, colorWithAlpha("#ffe08a", alpha * 0.4));
        core.addColorStop(1, colorWithAlpha("#ffca6a", 0));
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.8;
        ctx.strokeStyle = "#fff2bc";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * (0.3 + progress * 0.7), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawSigrikaSigil(effect.x, effect.y, effect.radius * (0.3 + progress * 0.35), progress * 3, "#fff6d0", alpha * 0.9, 1);
      } else if (effect.type === "sigrikaSunSlam") {
        const progress = 1 - alpha;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const glow = ctx.createRadialGradient(effect.x, effect.y, 4, effect.x, effect.y, effect.radius);
        glow.addColorStop(0, colorWithAlpha("#fffbe4", alpha * 0.55));
        glow.addColorStop(0.55, colorWithAlpha(effect.color, alpha * 0.22));
        glow.addColorStop(1, colorWithAlpha(effect.color, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = "#ffe9b4";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * (0.35 + progress * 0.62), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (effect.type === "sigrikaBlade") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = "#ffdca0";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * (0.15 + (1 - alpha) * 0.5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (effect.type === "sigrikaRunePickup") {
        const progress = 1 - alpha;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 10 + progress * 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawSigrikaSigil(effect.x, effect.y, 12 + progress * 26, progress * 4, effect.color, alpha * 0.9, 0);
      }
    });
    // 滞空的日灵光柱
    getActiveFighters().filter((fighter) => fighter.sigrikaAirborne).forEach((fighter) => {
      const pulse = 0.72 + Math.sin(visualTime * 5) * 0.12;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(fighter.x, fighter.y, 2, fighter.x, fighter.y, fighter.r * 2.6);
      glow.addColorStop(0, `rgba(255,236,168,${0.5 * pulse})`);
      glow.addColorStop(1, "rgba(255,220,140,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fighter.x, fighter.y, fighter.r * 2.6, 0, Math.PI * 2);
      ctx.fill();
      const beam = ctx.createLinearGradient(fighter.x, fighter.y - 150, fighter.x, fighter.y + 20);
      beam.addColorStop(0, "rgba(255,240,180,0)");
      beam.addColorStop(0.72, "rgba(255,240,180,0.2)");
      beam.addColorStop(1, "rgba(255,240,180,0)");
      ctx.fillStyle = beam;
      ctx.fillRect(fighter.x - 18, fighter.y - 150, 36, 170);
      ctx.restore();
      const spirit = sigrikaSpiritPortraits.get("sunGold");
      const size = fighter.r * 2.2;
      if (spirit?.complete && spirit.naturalWidth > 0) {
        const height = size * (spirit.naturalHeight / spirit.naturalWidth);
        ctx.save();
        ctx.globalAlpha = 0.82 + Math.sin(visualTime * 4) * 0.1;
        ctx.drawImage(spirit, fighter.x - size / 2, fighter.y - fighter.r - height * 0.95, size, height);
        ctx.restore();
      }
    });
  }

  function drawPickups() {
    pickups.forEach((pickup) => {
      const pulse = 1 + Math.sin(visualTime * 3.2 + pickup.phase) * 0.12;
      const alpha = pickup.life < 2 ? 0.45 + Math.sin(visualTime * 12) * 0.28 : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pickup.x, pickup.y);
      ctx.rotate(visualTime * 0.55);
      ctx.strokeStyle = colorWithAlpha(pickup.color, 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 21 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = colorWithAlpha(pickup.color, 0.15);
      ctx.beginPath();
      ctx.arc(0, 0, pickup.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = pickup.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = pickup.color;
      ctx.font = `900 ${pickup.type === "rage" ? 19 : 17}px 'Trebuchet MS'`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pickup.glyph, 0, 1);
      ctx.restore();
    });
  }

  function drawCantarellaPoison(unit, radius, t) {
    cantarellaVfx.status(unit, radius, t);
  }

  function drawTrainingDummy(fighter, t) {
    const radius = fighter.r;
    const pulse = 1 + Math.sin(t * 2.8) * 0.025;
    ctx.save();
    ctx.translate(fighter.x, fighter.y);

    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = "#020308";
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.94, radius * 1.12, radius * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const floorGlow = ctx.createRadialGradient(0, 0, radius * 0.35, 0, 0, radius * 1.9);
    floorGlow.addColorStop(0, "rgba(255, 208, 120, 0.12)");
    floorGlow.addColorStop(0.55, "rgba(217, 165, 94, 0.08)");
    floorGlow.addColorStop(1, "rgba(217, 165, 94, 0)");
    ctx.fillStyle = floorGlow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 218, 158, 0.24)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 7]);
    ctx.lineDashOffset = -t * 12;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#6d4324";
    ctx.strokeStyle = "#2b1b10";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let index = 0; index < 12; index += 1) {
      const angle = -Math.PI / 2 + index * Math.PI / 6;
      const grain = index % 2 ? 0.94 : 1;
      const x = Math.cos(angle) * radius * grain;
      const y = Math.sin(angle) * radius * grain;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const wood = ctx.createRadialGradient(-radius * 0.3, -radius * 0.36, 2, 0, 0, radius);
    wood.addColorStop(0, "#d5a264");
    wood.addColorStop(0.48, "#a86d38");
    wood.addColorStop(0.82, "#704522");
    wood.addColorStop(1, "#3b2415");
    ctx.fillStyle = wood;
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = "#3e2515";
    ctx.lineWidth = 1.2;
    for (let index = -2; index <= 2; index += 1) {
      const offset = index * 7;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.8, offset);
      ctx.bezierCurveTo(-radius * 0.3, offset - 5, radius * 0.3, offset + 5, radius * 0.8, offset - 1);
      ctx.stroke();
    }
    ctx.restore();

    for (const ring of [0.72, 0.46]) {
      ctx.strokeStyle = "rgba(255, 224, 169, 0.72)";
      ctx.lineWidth = ring === 0.72 ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * ring, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 239, 202, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.76, 0);
    ctx.lineTo(radius * 0.76, 0);
    ctx.moveTo(0, -radius * 0.76);
    ctx.lineTo(0, radius * 0.76);
    ctx.stroke();

    ctx.fillStyle = "#1d130c";
    ctx.font = "900 24px 'Trebuchet MS'";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("∞", 0, 1);

    if (fighter.flash > 0) {
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = `rgba(255, 244, 210, ${fighter.flash * 0.45})`;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = "rgba(255, 236, 197, 0.9)";
    ctx.font = "800 8px 'Microsoft YaHei'";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("无限生命木桩", 0, radius + 20);
    drawCantarellaPoison(fighter, radius, t);
    ctx.restore();
  }

  function drawFighter(fighter, t) {
    if (!fighter) return;
    if (fighter.aemeath?.form === "down") {
      const portrait = fighterPortraits.get("aemeath:fallen");
      ctx.save();
      ctx.translate(fighter.x, fighter.y);
      ctx.fillStyle = "#363b47";
      ctx.beginPath();
      ctx.arc(0, 0, fighter.r, 0, Math.PI * 2);
      ctx.fill();
      if (portrait?.naturalWidth) drawFighterPortrait(portrait, fighter.r, "#777680");
      ctx.restore();
      return;
    }
    if (fighter.trainingDummy) {
      drawTrainingDummy(fighter, t);
      return;
    }
    if (fighter.jinhsiAirborne) return;
    const speed = Math.hypot(fighter.vx, fighter.vy);
    const wobble = state === "idle" ? Math.sin(t * 1.3) * 0.012 : Math.min(0.06, speed / 5000);
    const radius = fighter.r;
    ctx.save();
    const windupTarget = fighter.jinhsiAttackWindup > 0 && fighter.hp > 0 && fighter.jinhsiWindupTarget?.hp > 0
      ? nearestOpponent(fighter) || fighter.jinhsiWindupTarget
      : null;
    const windupAngle = windupTarget ? Math.atan2(windupTarget.y - fighter.y, windupTarget.x - fighter.x) : null;
    if (windupTarget) jinhsiVfx.windup(fighter, windupAngle);
    const aeroHover = fighter.template.id === "08" && fighter.aeroAirTimer > 0 ? 9 : 0;
    ctx.translate(fighter.x, fighter.y - aeroHover);
    ctx.rotate(clamp(fighter.tilt, -0.13, 0.13));
    if (fighter.hp <= 0) ctx.globalAlpha = 0.55;

    if (voicePauseActive && voiceFocusFighter === fighter) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = colorWithAlpha(fighter.template.color, 0.75);
      ctx.lineWidth = 2.5;
      ctx.shadowColor = fighter.template.color;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 18 + Math.sin(visualTime * 4) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (fighter.template.attackType === "melee" || fighter.template.attackType === "thrust" || fighter.horned) {
      const range = getAttackRangeCells(fighter) * CELL_SIZE;
      ctx.save();
      ctx.globalAlpha = 0.055;
      ctx.fillStyle = fighter.template.color;
      ctx.beginPath();
      ctx.arc(0, 0, range, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.13;
      ctx.strokeStyle = fighter.template.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, range, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = "#020308";
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.82, radius * 0.86, radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (fighter.template.id === "03" && fighter.charge) jianxinVfx.charge(fighter, radius);
    if (fighter.conductive) voltVfx.mantle(fighter, radius, t);
    if (fighter.template.id === "08") aeroVfx.mantle(fighter, radius, t);
    if (fighter.template.id === "02" && fighter.abyssForm) havocVfx.mantle(fighter, radius, t);
    if (fighter.template.id === "kakarot-test" && fighter.overclock > 0) {
      kakarotVfx.mantle(fighter, radius, t);
    }
    if (timeStopOwner === fighter && spectroVfx.stopped()) spectroVfx.caster(fighter, radius);
    if (fighter.template.id === "anko-test" && fighter.horned) {
      ankoVfx.horned(radius, t);
    }
    const directionAngle = Math.atan2(fighter.vy, fighter.vx);
    ctx.save();
    ctx.rotate(directionAngle);
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = fighter.template.color;
    ctx.beginPath();
    ctx.moveTo(radius + 11, 0);
    ctx.lineTo(radius + 4, -4);
    ctx.lineTo(radius + 4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.scale(1 + wobble, 1 - wobble);
    const bodyGlow = ctx.createRadialGradient(-radius * 0.34, -radius * 0.42, 2, 0, 0, radius * 1.42);
    bodyGlow.addColorStop(0, "#fff7df");
    bodyGlow.addColorStop(0.13, lightenColor(fighter.template.color));
    bodyGlow.addColorStop(0.52, fighter.template.color);
    bodyGlow.addColorStop(1, fighter.template.dark);
    ctx.shadowColor = colorWithAlpha(fighter.template.color, 0.6);
    ctx.shadowBlur = 23;
    ctx.fillStyle = bodyGlow;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = colorWithAlpha("#ffffff", 0.42);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 1.5, Math.PI * 1.06, Math.PI * 1.88);
    ctx.stroke();

    const eyeY = -2;
    const blink = fighter.blink > 0;
    ctx.fillStyle = "#20212a";
    if (blink) {
      ctx.strokeStyle = "#20212a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, eyeY);
      ctx.lineTo(-4, eyeY);
      ctx.moveTo(4, eyeY);
      ctx.lineTo(10, eyeY);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-7, eyeY, 2.6, 4.2, 0, 0, Math.PI * 2);
      ctx.ellipse(7, eyeY, 2.6, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(-7.7, eyeY - 1.4, 0.8, 0, Math.PI * 2);
      ctx.arc(6.3, eyeY - 1.4, 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = "rgba(40, 32, 28, 0.75)";
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (fighter.side === 0) {
      ctx.arc(0, 7, 5, 0.18, Math.PI - 0.18);
    } else {
      ctx.arc(0, 10, 4.2, Math.PI + 0.25, -0.25);
    }
    ctx.stroke();
    ctx.restore();

    const portrait = battlePortrait(fighter);
    const jinhsiWeaponInFront = fighter.template.id === "07" && fighter.jinhsiSwingTime > 0;
    if (fighter.template.id === "07" && !jinhsiWeaponInFront) {
      drawJinhsiWeapon(fighter, radius, t, windupAngle);
    }
    const mechImage = fighter.aemeath?.form === "mech" && fighterPortraits.get("aemeath:mech");
    if (mechImage?.naturalWidth && window.AemeathVFX) {
      ctx.save();
      if (fighter.hp > 0) {
        ctx.rotate(-clamp(fighter.tilt, -0.13, 0.13));
        drawAemeathMech(fighter, mechImage, t);
      } else {
        ctx.scale(radius / 54, radius / 54);
        window.AemeathVFX.mech(ctx, { mech: mechImage }, t, 0);
      }
      ctx.restore();
    } else if (portrait?.complete && portrait.naturalWidth > 0) {
      drawFighterPortrait(
        portrait,
        radius,
        fighter.template.id === "02" && fighter.abyssForm ? "#24152e" : "#d8e4f0"
      );
    }
    if (fighter.aemeath?.form === "human" && window.AemeathVFX) {
      const weapon = weaponPortraits.get("aemeath");
      const swing = fighter.aemeath.weaponFx;
      if (weapon?.naturalWidth && !(swing?.life > 0 && !swing.cast?.cancelled && effects.includes(swing))) {
        const lookRight = Math.abs(fighter.vx) > 1 ? fighter.vx >= 0 : fighter.side === 0;
        ctx.save();
        if (!lookRight) ctx.scale(-1, 1);
        window.AemeathVFX.blade(ctx, weapon, radius * 0.5, radius * 0.51, -0.79, radius * 2.3);
        ctx.restore();
      }
    } else if (fighter.template.id === "kakarot-test") {
      drawKakarotWeapon(fighter, radius, t);
    } else if (fighter.template.id === "01") {
      drawWandererWeapon(fighter, radius, t);
    } else if (fighter.template.id === "02") {
      if (fighter.abyssForm) drawAbyssScythe(fighter, radius, t);
      else drawWandererWeapon(fighter, radius, t);
    } else if (fighter.template.id === "04") {
      drawBrantWeapons(fighter, radius, t);
    } else if (fighter.template.id === "05") {
      drawCantarellaWeapon(fighter, radius, t);
    } else if (fighter.template.id === "07") {
      if (jinhsiWeaponInFront) drawJinhsiWeapon(fighter, radius, t, windupAngle);
      if (fighter.jinhsiEmpowered) jinhsiVfx.orbit(fighter, radius, t);
      jinhsiVfx.seals(fighter, radius);
    } else if (fighter.template.id === "08") {
      aeroVfx.orbit(fighter, radius, t);
      drawAeroWeapon(fighter, radius, t);
    } else if (fighter.conductive) {
      drawConductiveWeapon(fighter, radius, t);
    }

    if (fighter.template.id === "kakarot-test") {
      kakarotVfx.charge(fighter, radius);
    } else if (fighter.overclock > 0) {
      drawElectricAura(radius, t, "#bba4ff", 1);
      ctx.strokeStyle = colorWithAlpha("#e7ddff", 0.72);
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, radius + 12 + Math.sin(t * 8) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (fighter.abyssForm && fighter.template.id !== "02") {
      drawAbyssAura(radius, t);
    }
    if (fighter.template.id === "04") brantVfx.states(fighter, radius, t);

    drawCantarellaPoison(fighter, radius, t);

    if (fighter.paralyzed > 0) {
      drawElectricAura(radius + 3, t * 1.25, "#d0bcff", 0.8);
      ctx.fillStyle = "#d9caff";
      ctx.font = "800 7px 'Trebuchet MS'";
      ctx.textAlign = "center";
      ctx.fillText("麻痹", 0, -radius - 15);
    }

    if (fighter.energy > 0) {
      ctx.strokeStyle = colorWithAlpha("#fff4c1", 0.7);
      ctx.lineWidth = 2.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, radius + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (fighter.energy / 100));
      ctx.stroke();
    }

    if (fighter.template.id === "03") {
      if (fighter.charge) jianxinVfx.progress(fighter, radius);
      if (fighter.shield > 0) jianxinVfx.guard(fighter, radius, t);
    } else if (fighter.template.id === "04") {
      if (fighter.shield > 0) brantVfx.guard(fighter, radius, t);
    } else if (fighter.shield > 0) {
      const shieldPulse = 1 + Math.sin(t * 7) * 0.045;
      ctx.strokeStyle = colorWithAlpha("#b8ff9f", 0.65);
      ctx.fillStyle = colorWithAlpha("#91e77a", 0.08);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, (radius + 11) * shieldPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2 + t * 0.2;
        const x = Math.cos(angle) * (radius + 13);
        const y = Math.sin(angle) * (radius + 13);
        ctx.fillStyle = "#b8ff9f";
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (fighter.freeze > 0) {
      ctx.strokeStyle = colorWithAlpha("#9ff4f9", 0.66);
      ctx.fillStyle = colorWithAlpha("#68e4ed", 0.11);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * (radius + 4), Math.sin(angle) * (radius + 4));
        ctx.lineTo(Math.cos(angle) * (radius + 12), Math.sin(angle) * (radius + 12));
        ctx.stroke();
      }
    }

    if (fighter.burn > 0) {
      for (let i = 0; i < 4; i += 1) {
        const angle = t * 2.4 + i * 1.7;
        const px = Math.cos(angle) * (radius + 3);
        const py = -radius + Math.sin(angle) * 5 - (t * 18 + i * 10) % 18;
        ctx.fillStyle = colorWithAlpha(i % 2 ? "#ffd26a" : "#ff704f", 0.58);
        ctx.beginPath();
        ctx.arc(px, py, 2 + i * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (fighter.flash > 0) {
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = colorWithAlpha("#ffffff", fighter.flash * 0.33);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    ctx.fillStyle = colorWithAlpha("#ffffff", 0.58);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 7px 'Trebuchet MS'";
    ctx.fillText(fighter.side === 0 && mode === "play" ? "YOU" : fighter.template.name, 0, radius + 17);
    ctx.restore();
  }

  function drawCenteredPortrait(paint, portrait, x, y, radius) {
    const side = Math.min(portrait.naturalWidth, portrait.naturalHeight);
    const left = (portrait.naturalWidth - side) / 2;
    const top = (portrait.naturalHeight - side) / 2;
    paint.drawImage(portrait, left, top, side, side, x - radius, y - radius, radius * 2, radius * 2);
  }

  function drawFighterPortrait(portrait, radius, background = "#d8e4f0") {
    const inset = radius - 1.6;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, inset, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = background;
    ctx.fillRect(-inset, -inset, inset * 2, inset * 2);
    drawCenteredPortrait(ctx, portrait, 0, 0, inset);
    const shade = ctx.createRadialGradient(-inset * 0.35, -inset * 0.4, 1, 0, 0, inset);
    shade.addColorStop(0, "rgba(255,255,255,0.06)");
    shade.addColorStop(0.66, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(4,5,10,0.22)");
    ctx.fillStyle = shade;
    ctx.fillRect(-inset, -inset, inset * 2, inset * 2);
    ctx.restore();
  }

  // 卡卡罗的绘制层。只读现有特效、角色和轨迹，纹理不消耗对局随机数。
  const kakarotVfx = (() => {
    const turn = Math.PI * 2;
    const white = "#fffaff";
    const violet = "#ad70ff";
    const ink = "#1d113d";
    const unit = n => clamp(n, 0, 1);
    const ease = p => 1 - (1 - unit(p)) ** 3;
    const angle = p => -1.18 + turn * (1 - (1 - unit(p)) ** 1.65);

    function stroke(color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    function glow(x, y, r, color, power) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorWithAlpha(color, power));
      g.addColorStop(0.42, colorWithAlpha(color, power * 0.45));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }

    // 两端收尖的碎光与速度线。
    function shard(x, y, a, length, halfWidth, color) {
      const dx = Math.cos(a), dy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x - dx * length * 0.24, y - dy * length * 0.24);
      ctx.lineTo(x - dy * halfWidth, y + dx * halfWidth);
      ctx.lineTo(x + dx * length, y + dy * length);
      ctx.lineTo(x + dy * halfWidth, y - dx * halfWidth);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function flare(x, y, size, a) {
      glow(x, y, size * 1.35, "#aa61ff", 0.76);
      for (let i = 0; i < 4; i++) {
        shard(x, y, a + i * Math.PI / 2, size * (i % 2 ? 0.49 : 1.4), size * 0.085, white);
      }
    }

    // 固定端点，不规则中段。分枝的相位只取自画面时钟。
    function arc(x, y, ex, ey, jitter, seed, width) {
      const dx = ex - x, dy = ey - y;
      const scale = jitter / Math.max(1, Math.hypot(dx, dy));
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i < 8; i++) {
        const u = i / 8 + Math.sin(i * 3.7 + seed) * 0.042;
        const offset = (Math.sin(seed * 2.2 + i * 4.4) + Math.cos(seed + i * 2.4) * 0.55) * scale;
        ctx.lineTo(x + dx * u - dy * offset, y + dy * u + dx * offset);
      }
      ctx.lineTo(ex, ey);
      stroke("rgba(130,54,255,0.65)", width * 3.6);
      stroke("#e6cfff", width);
    }

    // 外缘贴合横扫半径，内缘渐收。
    function ribbon(r, head, length, width, paint) {
      const steps = LOW_POWER_DEVICE ? 16 : 30;
      ctx.beginPath();
      ctx.arc(0, 0, r, head - length, head);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, a = head - length * u;
        const inner = r - width * Math.sin(Math.PI * u) * (1.38 - u);
        ctx.lineTo(inner * Math.cos(a), inner * Math.sin(a));
      }
      ctx.closePath();
      ctx.fillStyle = paint;
      ctx.fill();
    }

    function sweep(e, p) {
      const r = e.range, charged = e.empowered;
      const a = angle(p);
      const span = Math.min(4.7, a - angle(0) + 0.82);
      const w = Math.min(r * 0.21, charged ? 23 : 14);
      const fade = unit((1 - p) * 2.5);
      ctx.translate(e.fighter.x, e.fighter.y);
      ctx.rotate(clamp(e.fighter.tilt, -0.13, 0.13));
      ctx.globalAlpha = fade;
      ctx.lineJoin = "bevel";
      const g = ctx.createRadialGradient(0, 0, r - 1.5 * w, 0, 0, r);
      g.addColorStop(0, "rgba(42,26,96,0)");
      g.addColorStop(0.48, charged ? "#1d0b3c" : "#56519c");
      g.addColorStop(0.79, charged ? "#8634eb" : "#a5abff");
      g.addColorStop(1, charged ? "#f2dfff" : "#edffff");
      ribbon(r, a, span, w * 1.35, g);
      ribbon(r - w * 0.28, a - 0.16, span * 0.7, w * 0.41, charged ? ink : "#353563");
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowColor = charged ? "#9c43ff" : "#8f9fff";
      ctx.shadowBlur = LOW_POWER_DEVICE ? 4 : 10;
      ribbon(r, a, span * 0.93, w * 0.19, white);
      ctx.shadowBlur = 0;
      ribbon(r - w * 0.86, a - 0.32, span * 0.54, 1.65, charged ? "#dd9bff" : "#c4edff");
      ribbon(r - 2, a - span + 0.2, 1.22, 1.6, charged ? violet : "#aecbff");
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      flare(x, y, charged ? 12 : 8, a + 1.2);
      if (charged) {
        // 电弧沿同一刀锋游走，不追加另一圈攻击。
        for (let i = 0; i < (LOW_POWER_DEVICE ? 3 : 6); i++) {
          const b = a - span * (i + 0.1) / 6, end = b - 0.41;
          arc(Math.cos(b) * (r - 2), Math.sin(b) * (r - 2),
            Math.cos(end) * (r - w * 0.7), Math.sin(end) * (r - w * 0.7), 4, i + p * 11, 1.3);
        }
      }
      for (let i = 0; i < (LOW_POWER_DEVICE ? 6 : 14); i++) {
        const b = a - span * ((i * 0.618 + p * 0.31) % 1);
        const d = r - w * (0.35 + (i * 0.72 % 1) * 1.4);
        shard(Math.cos(b) * d, Math.sin(b) * d, b - 1.45, 3 + i % 5 * 2, 0.75, i % 3 ? "#ccacff" : white);
      }
    }

    function mantle(f, r, t) {
      ctx.save();
      const beat = 0.5 + Math.sin(t * 8) * 0.5;
      ctx.globalAlpha *= unit(f.overclock * 5);
      glow(0, 0, r * 2.25, "#8f3aff", 0.66);
      ctx.lineJoin = "bevel";
      // 肩后两束暗紫电芒，给中间的团子立绘留白。
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        const reach = r * (1.6 + 0.16 * Math.sin(t * 9 + side));
        const top = -r * (1.28 + 0.18 * Math.cos(t * 7 + side));
        ctx.beginPath();
        ctx.moveTo(r * 0.45, r * 0.7);
        ctx.lineTo(r * 1.45, r * 0.21);
        ctx.lineTo(r * 1.2, -r * 0.1);
        ctx.lineTo(reach + 5, -r * 0.58);
        ctx.lineTo(r * 1.14, -r * 0.47);
        ctx.lineTo(reach, top);
        ctx.lineTo(r * 0.77, -r * 0.64);
        ctx.lineTo(r * 0.92, top * 0.89);
        ctx.lineTo(0, -r * 0.6);
        ctx.fillStyle = "rgba(24,10,52,0.9)";
        ctx.fill();
        stroke("#9d5aff", 1.4);
        arc(r * 0.57, r * 0.79, reach, top, 4.5, side + t * 5, 1.25);
        shard(reach - 6, top + 7, -0.94, 18 + beat * 9, 1.55, "#d4b8ff");
        if (!LOW_POWER_DEVICE) {
          for (let i = 0; i < 4; i++) {
            const u = (t * 1.4 + i * 0.28 + side * 0.13 + 1) % 1;
            shard(r * (1 + 0.56 * u) + i * 2, r * (0.6 - u * 2.25), -1.17, 4 + i, 0.9, violet);
          }
        }
        ctx.restore();
      }
      ctx.restore();
    }

    function charge(f, r) {
      if (!(f.deathSentenceClock > 0 || f.voiceDeathSentencePending)) return;
      // 在自身蓄电，直到游戏实际选择目标。暂停时也跟随原倒计时。
      const p = unit(1 - f.deathSentenceClock / f.template.deathSentenceDelay);
      ctx.save();
      ctx.lineJoin = "bevel";
      const d = r + 7 + (1 - p) * 14;
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i / 3 + p * p) * turn;
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        ctx.beginPath();
        ctx.arc(0, 0, d, a - 0.22 - p * 1.37, a - 0.09);
        stroke(ink, 3.6);
        stroke("#e5c3ff", 1.45);
        shard(x, y, a, 8 + p * 3, 4, ink);
        shard(x, y, a, 6 + p * 3, 2.1, white);
        if (p > 0.65) arc(x, y, Math.cos(a - 0.75) * d, Math.sin(a - 0.75) * d, 2.8, i + p * 9, 0.95);
      }
      ctx.restore();
    }

    function trail(f) {
      if (LOW_POWER_DEVICE) return;
      const img = fighterPortraits.get(f.template.id);
      if (!img?.naturalWidth) return;
      ctx.save();
      let last = f, count = 0;
      for (let i = f.trail.length - 1; i >= 0 && count < 3; i--) {
        const v = f.trail[i], dist = Math.hypot(v.x - last.x, v.y - last.y);
        if (dist > CELL_SIZE * 5) break;
        if (dist < f.r * 1.08) continue;
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.globalAlpha = 0.28 * v.life / v.maxLife;
        drawFighterPortrait(img, f.r * (0.96 - 0.06 * count), "#562c97");

        ctx.fillStyle = "#6327a5";
        ctx.beginPath();
        ctx.arc(0, 0, f.r * (0.96 - 0.06 * count), 0, turn);
        ctx.fill();
        ctx.restore();
        last = v;
        count++;
      }
      ctx.restore();
    }

    function awaken(p) {
      const burst = ease(p * 1.45);
      const r = 26 + 124 * burst;
      glow(0, 0, r * 1.1, "#7230f7", 0.61 * (1 - p));
      ctx.save();
      ctx.scale(1, 0.6);
      for (let i = 0; i < 3; i++) {
        const a = turn * i / 3 + p * 1.9;
        ribbon(r, a, 1.92, 10 * (1 - p), "#56229c");
        ribbon(r, a, 1.74, 3 * (1 - p), "#efdaff");
      }
      ctx.restore();
      const n = LOW_POWER_DEVICE ? 6 : 10;
      for (let i = 0; i < n; i++) {
        const a = turn * i / n + 0.22 * Math.sin(4 * i);
        const dx = Math.cos(a), dy = Math.sin(a);
        const len = (0.62 + 0.32 * Math.cos(i * 7)) * r;
        const x = dx * len, y = dy * len;
        shard(x * 0.42, y * 0.42, a, len * 0.8, 7 * (1 - p), ink);
        shard(x * 0.42, y * 0.42, a, len * 0.93, 2 * (1 - p), "#e6caff");
        if (i % 2 === 0) arc(x * p, y * p, x, y, 8, i + p * 4, 1.5);
      }
      for (const side of [-1, 1]) {
        const x = side * (19 + burst * 26);
        const y = -50 - burst * (side > 0 ? 80 : 52);
        arc(side * 13, -8, x, y, 9, p * 6 + side, 2);
        shard(x, y + 22, -1.35, 59, 2.4, violet);
        flare(x, y, 9 * (1 - p), 0);
      }
    }

    function depart(e, p) {
      const dx = e.toX - e.x, dy = e.toY - e.y;
      const d = Math.hypot(dx, dy);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.globalAlpha *= 1 - p;
      if (d > 12) {
        const start = d * p * p;
        const g = ctx.createLinearGradient(start, 0, d, 0);
        g.addColorStop(0, "rgba(91,28,183,0)");
        g.addColorStop(0.64, "#7d3ef5");
        g.addColorStop(1, "#e8ddff");
        shard(start + (d - start) * 0.2, 0, 0, (d - start) * 0.8, 11 * (1 - p), g);
        for (const s of [-1, 1]) {
          shard(start, 12 * s, -s * 0.04, d - start, 1.3, g);
        }
        arc(start, 0, d, 0, 8 * (1 - p), p * 4, 1.5);
      }
      flare(0, 0, 21 * (1 - p), 0.12);
    }

    function impact(p) {
      const k = ease(p * 1.65);
      const r = 19 + k * 90;
      ctx.save();
      ctx.scale(1, 0.42);
      for (let i = 0; i < 2; i++) {
        ribbon(r, p + i * Math.PI, 2.9, 13 * (1 - p), "#7731dd");
        ribbon(r, p + i * Math.PI, 2.88, 4.5 * (1 - p), "#f9eaff");
      }
      ctx.restore();
      // 落雷后的扇形裂纹，随原命中特效一起消退。
      for (let i = 0; i < (LOW_POWER_DEVICE ? 6 : 11); i++) {
        const a = i * 2.4 + 0.29;
        const dx = Math.cos(a), dy = Math.sin(a) * 0.74;
        const d = (0.68 + Math.sin(i * 47) * 0.34) * r;
        const x = dx * d, y = dy * d;
        if (i % 2 === 0) arc(dx * 14, dy * 14, x, y, 4, i, 1.3);
        const h = 22 * Math.sin(p * Math.PI) * (1 + i % 3);
        shard(x, y - h, a + p * 3.8, 5 + i % 4 * 2, 2.8, ink);
        shard(x, y - h - 1, a + p * 3.8, 5 + i % 4 * 2, 0.85, "#ddaaff");
      }
    }

    function ring(e, p) {
      ctx.translate(e.x, e.y);
      ctx.lineJoin = "bevel";
      if (e.kakarotFx === "awaken") awaken(p);
      else if (e.kakarotFx === "depart") depart(e, p);
      else impact(p);
    }

    function death(e, p) {
      const s = 1 - p;
      const h = e.y - e.points[0].y;
      ctx.translate(e.x, e.y);
      ctx.lineJoin = "bevel";
      // 复用游戏已有的落雷点列，第一帧即贯通命中位置。
      const beam = ctx.createLinearGradient(0, -h, 0, 0);
      beam.addColorStop(0, "rgba(120,42,255,0)");
      beam.addColorStop(0.65, "rgba(136,55,255,0.38)");
      beam.addColorStop(1, "#e4adff");
      ctx.beginPath();
      ctx.moveTo(-34 * s, -h);
      ctx.lineTo(34 * s, -h);
      ctx.lineTo(9 * s, 0);
      ctx.lineTo(-9 * s, 0);
      ctx.fillStyle = beam;
      ctx.fill();
      const trace = (points, width) => {
        ctx.beginPath();
        points.forEach((v, i) => {
          if (!i) ctx.moveTo(v.x - e.x, v.y - e.y);
          else ctx.lineTo(v.x - e.x, v.y - e.y);
        });
        stroke("#57219a", width * 3.5);
        stroke("#b465ff", width * 2.1);
        stroke(white, width);
      };
      e.branches.forEach(points => trace(points, 1.35 * s + 0.15));
      ctx.shadowBlur = LOW_POWER_DEVICE ? 6 : 14;
      ctx.shadowColor = "#ad44ff";
      trace(e.points, 1.4 + 4 * s);
      ctx.shadowBlur = 0;
      for (const side of [-1, 1]) {
        const a = -Math.PI / 2 + side * (0.52 + p * 0.14);
        const len = Math.min(h + 30, 105 + p * 37);
        shard(0, 0, a, len, 12 * s, ink);
        shard(0, 0, a, len * 1.06, 6.4 * s, "#9f43fc");
        shard(0, 0, a, len, 2.5 * s, white);
        if (!LOW_POWER_DEVICE) {
          const y = Math.min(h, 154);
          arc(0, 0, 33 * side, -y, 10, side + p * 4, 1.45);
          shard(16 * side, -y * 0.46, -1.57, y * 0.68, 1.6 * s, "#f8cdff");
        }
      }
      ctx.globalCompositeOperation = "lighter";
      glow(0, -8, 64, "#ad58ff", 0.88 * s);
      flare(0, -4, 37 * s, -0.08);
    }

    return { angle, sweep, mantle, charge, trail, ring, death };
  })();

  function drawKakarotWeapon(fighter, radius, t) {
    const weapon = weaponPortraits.get(fighter.template.id);
    if (!weapon?.complete || !weapon.naturalWidth) return;
    const swing = fighter.kakarotSweep;
    const swinging = swing?.life > 0 && effects.includes(swing);
    const height = swinging ? Math.min(radius * 3.1, swing.range - radius * 0.64) : radius * 3.1;
    const width = height * (weapon.naturalWidth / weapon.naturalHeight);
    const restAngle = 0.42 + Math.sin(t * 1.8) * 0.025 + (fighter.overclock > 0 ? -0.16 : 0);
    const drawWeapon = (angle, alpha) => {
      ctx.save();
      if (swinging) {
        ctx.rotate(angle);
        ctx.translate(0, -(radius * 0.64 + height * 0.42));
      } else {
        ctx.translate(radius * 0.88, -radius * 0.08);
        ctx.rotate(angle);
      }
      ctx.globalAlpha = alpha;
      ctx.shadowColor = fighter.overclock > 0 ? "#b871ff" : "#a9dfff";
      ctx.shadowBlur = fighter.overclock > 0 ? 22 : 12;
      ctx.drawImage(weapon, -width / 2, -height * 0.58, width, height);
      ctx.restore();
    };
    if (swinging) {
      const progress = clamp(1 - swing.life / swing.maxLife, 0, 1);
      for (let trail = LOW_POWER_DEVICE ? 1 : 3; trail >= 1; trail -= 1) {
        const trailProgress = Math.max(0, progress - trail * 0.052);
        drawWeapon(kakarotVfx.angle(trailProgress) + Math.PI / 2, 0.07 + (3 - trail) * 0.06);
      }
      drawWeapon(kakarotVfx.angle(progress) + Math.PI / 2, 1);
    } else {
      drawWeapon(restAngle, 1);
    }
  }

  function drawWandererWeapon(fighter, radius, t) {
    const weapon = weaponPortraits.get(fighter.template.id);
    if (!weapon?.complete || !weapon.naturalWidth) return;
    const height = radius * 2.9;
    const width = height * (weapon.naturalWidth / weapon.naturalHeight);
    ctx.save();
    if (fighter.thrustTime > 0) {
      const progress = 1 - fighter.thrustTime / 0.34;
      const thrustDistance = Math.sin(progress * Math.PI) * radius * 1.35;
      ctx.translate(
        Math.cos(fighter.thrustAngle) * thrustDistance,
        Math.sin(fighter.thrustAngle) * thrustDistance
      );
      ctx.rotate(fighter.thrustAngle - Math.PI / 2);
    } else {
      ctx.translate(radius * 0.82, 0);
      ctx.rotate(0.5 + Math.sin(t * 1.6) * 0.025);
    }
    ctx.shadowColor = fighter.template.color;
    ctx.shadowBlur = fighter.thrustTime > 0 ? 24 : 10;
    ctx.drawImage(weapon, -width / 2, -radius * 0.3, width, height);
    if (fighter.template.id === "01") spectroVfx.edge(fighter, height, width, radius, t);
    ctx.restore();
  }

  function drawBrantWeapons(fighter, radius, t) {
    if (fighter.brantMeleeMode || fighter.thrustTime > 0) {
      const sword = weaponPortraits.get("04");
      if (!sword?.complete || !sword.naturalWidth) return;
      const height = radius * 3.45;
      const width = height * (sword.naturalWidth / sword.naturalHeight);
      ctx.save();
      if (fighter.thrustTime > 0) {
        const progress = 1 - fighter.thrustTime / 0.28;
        const thrustDistance = Math.sin(progress * Math.PI) * radius * 1.45;
        ctx.rotate(-clamp(fighter.tilt, -0.13, 0.13));
        ctx.translate(
          Math.cos(fighter.thrustAngle) * thrustDistance,
          Math.sin(fighter.thrustAngle) * thrustDistance
        );
        ctx.rotate(fighter.thrustAngle - Math.PI / 2);
      } else {
        ctx.translate(radius * 0.72, 0);
        ctx.rotate(0.4 + Math.sin(t * 1.7) * 0.025);
      }
      ctx.shadowColor = "#cf6f9f";
      ctx.shadowBlur = fighter.thrustTime > 0 ? 26 : 13;
      ctx.drawImage(sword, -width / 2, -radius * 0.32, width, height);
      ctx.restore();
      return;
    }

    const gun = weaponPortraits.get("04:ranged");
    if (!gun?.complete || !gun.naturalWidth) return;
    const width = radius * 2.45;
    const height = width * (gun.naturalHeight / gun.naturalWidth);
    ctx.save();
    ctx.rotate(-clamp(fighter.tilt, -0.13, 0.13));
    ctx.translate(
      Math.cos(fighter.brantAimAngle) * radius * 0.7,
      Math.sin(fighter.brantAimAngle) * radius * 0.7
    );
    ctx.rotate(fighter.brantAimAngle + Math.PI);
    ctx.shadowColor = "#bd62e8";
    ctx.shadowBlur = 18;
    ctx.drawImage(gun, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  function drawCantarellaWeapon(fighter, radius, t) {
    cantarellaVfx.held(fighter, radius, t);
  }

  function drawJinhsiWeapon(fighter, radius, t, windupAngle) {
    const weapon = weaponPortraits.get("07");
    if (!weapon?.complete || !weapon.naturalWidth) return;
    const height = radius * (fighter.jinhsiEmpowered ? 4.85 : 4.35);
    const width = height * (weapon.naturalWidth / weapon.naturalHeight);
    const verticalSwing = fighter.jinhsiSwingMode === "vertical" && fighter.jinhsiSwingTime > 0;
    const swingTotal = verticalSwing ? 0.58 : 0.52;
    const progress = fighter.jinhsiSwingTime > 0
      ? 1 - fighter.jinhsiSwingTime / swingTotal
      : 0;
    const windupProgress = fighter.jinhsiAttackWindup > 0
      ? 1 - fighter.jinhsiAttackWindup / fighter.template.jinhsiEmpoweredWindup
      : 0;
    const swingOffset = fighter.jinhsiSwingTime > 0 ? (progress - 0.5) * 1.9 : 0;
    ctx.save();
    if (fighter.jinhsiSwingTime > 0 || windupAngle != null) ctx.rotate(-clamp(fighter.tilt, -0.13, 0.13));
    if (verticalSwing) {
      const eased = progress * progress * (3 - 2 * progress);
      const orbitAngle = fighter.jinhsiAttackAngle - Math.PI / 2 + (eased - 0.5) * 1.65;
      const orbitRadius = radius * (1.32 + Math.sin(progress * Math.PI) * 0.42);
      ctx.translate(Math.cos(orbitAngle) * orbitRadius, Math.sin(orbitAngle) * orbitRadius);
      ctx.rotate(
        fighter.jinhsiAttackAngle
        - Math.PI / 2
        - 0.18
        + (eased - 0.5) * 0.95
      );
    } else if (fighter.jinhsiSwingTime > 0) {
      ctx.translate(radius * 1.08, -radius * 0.06);
      ctx.rotate(fighter.jinhsiAttackAngle - Math.PI / 2 - 0.12 + swingOffset);
    } else if (windupAngle != null) {
      ctx.translate(radius * 1.42, -radius * 0.2);
      ctx.rotate(windupAngle - Math.PI / 2 - 0.52 + windupProgress * 0.3);
    } else {
      ctx.translate(
        radius * 1.68,
        radius * 0.08 + Math.sin(t * 1.6) * 1.2
      );
      ctx.rotate(fighter.jinhsiAttackAngle - Math.PI / 2 - 0.16);
    }
    ctx.shadowColor = fighter.jinhsiEmpowered ? "#84e8ff" : "#ffe49a";
    ctx.shadowBlur = fighter.jinhsiSwingTime > 0 ? 22 : 10;
    ctx.globalAlpha = 0.98;
    ctx.drawImage(weapon, -width / 2, -height * 0.68, width, height);
    ctx.restore();
  }

  function drawAeroWeapon(fighter, radius, t) {
    const weapon = weaponPortraits.get("08");
    if (!weapon?.complete || !weapon.naturalWidth) return;
    const target = nearestOpponent(fighter);
    const aimAngle = target
      ? Math.atan2(target.y - fighter.y, target.x - fighter.x)
      : Math.atan2(fighter.vy, fighter.vx);
    const height = radius * (fighter.aeroUltimateTimer > 0 ? 3.45 : 3.15);
    const width = height * (weapon.naturalWidth / weapon.naturalHeight);
    const airProgress = fighter.aeroAirTimer > 0
      ? 1 - fighter.aeroAirTimer / fighter.template.aeroAirDuration
      : 0;
    const secondSwing = fighter.aeroAirTimer > 0 && airProgress >= 0.44;
    const localSwing = secondSwing ? (airProgress - 0.44) / 0.56 : airProgress / 0.44;
    let angle = 0.48 + Math.sin(t * 1.7) * 0.025;
    let offsetX = radius * 1.42;
    let offsetY = radius * 0.13;
    if (fighter.aeroAirTimer > 0) {
      angle = aimAngle - Math.PI * 0.9 + localSwing * Math.PI * 1.72;
      offsetX = Math.cos(aimAngle + Math.PI / 2) * radius * 0.34;
      offsetY = Math.sin(aimAngle + Math.PI / 2) * radius * 0.34;
    } else if (fighter.weaponSwing > 0) {
      const swing = aimAngle + (1 - fighter.weaponSwing / fighter.weaponSwingMax) * Math.PI * 2;
      angle = swing + Math.PI / 2;
      offsetX = Math.cos(swing) * radius * 1.3;
      offsetY = Math.sin(swing) * radius * 1.3;
    } else if (fighter.aeroDashTimer > 0) {
      angle = fighter.aeroDashAngle - Math.PI / 2;
      offsetX = Math.cos(fighter.aeroDashAngle) * radius * 0.45;
      offsetY = Math.sin(fighter.aeroDashAngle) * radius * 0.45;
    }
    const drawBlade = (drawAngle, alpha, blur) => {
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.rotate(drawAngle);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = fighter.aeroUltimateTimer > 0 ? "#baffdf" : "#72efb5";
      ctx.shadowBlur = blur;
      ctx.drawImage(weapon, -width / 2, -height * 0.66, width, height);
      ctx.restore();
    };
    if (fighter.aeroAirTimer > 0) {
      for (let ghost = 3; ghost >= 1; ghost -= 1) {
        drawBlade(angle - localSwing * ghost * 0.22, 0.08 + (3 - ghost) * 0.06, 12);
      }
      drawBlade(angle, 1, 26);
    } else {
      drawBlade(angle, 1, fighter.aeroUltimateTimer > 0 ? 20 : 11);
    }
  }

  // 漂泊者·气动 (08)。全部动画采样原有特效寿命、角色计时与实际移动点。
  const aeroVfx = (() => {
    const pi = Math.PI, turn = pi * 2;
    const jade = "#49f5bd", frost = "#dbfff5", white = "#fffffa", gold = "#ffeaa3";
    const portion = x => clamp(x, 0, 1);
    const ease = v => 1 - (1 - portion(v)) ** 3;
    const count = (full, low) => LOW_POWER_DEVICE ? low : full;

    function light(x, y, r, color, strength) {
      if (r < 0.1 || strength <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorWithAlpha(color, strength));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    function ray(x, y, a, len, width, color) {
      const dx = Math.cos(a), dy = Math.sin(a);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - dx * len, y - dy * len);
      ctx.lineTo(x - dy * width, y + dx * width);
      ctx.lineTo(x + dx * len, y + dy * len);
      ctx.lineTo(x + dy * width, y - dx * width);
      ctx.fill();
    }

    function flash(x, y, a, size) {
      light(x, y, size, jade, 0.68);
      ray(x, y, a, size, size * 0.085, white);
      ray(x, y, a + pi / 2, size * 0.64, size * 0.062, gold);
    }

    // A folded leaf catches a different colour on each face.
    function leaf(x, y, a, size, warm) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(size, size);
      ctx.beginPath();
      ctx.moveTo(-0.6, 0.05);
      ctx.quadraticCurveTo(-0.12, -0.36, 0.62, -0.17);
      ctx.quadraticCurveTo(0.04, 0.4, -0.6, 0.05);
      ctx.fillStyle = warm ? gold : "#9affcf";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-0.6, 0.05);
      ctx.lineTo(0.62, -0.17);
      ctx.quadraticCurveTo(0.04, 0.4, -0.6, 0.05);
      ctx.fillStyle = warm ? "#df9d47" : "#13bba3";
      ctx.fill();
      ctx.restore();
    }

    // Two curved edges, tapering to a point at either end.
    function curl(r, a, span, width, color) {
      ctx.beginPath();
      ctx.arc(0, 0, r, a, a + span);
      const n = count(20, 12);
      for (let i = n - 1; i >= 0; i--) {
        const k = i / n, dir = a + span * k;
        const d = r - width * Math.sin(pi * k) * (0.4 + k);
        ctx.lineTo(Math.cos(dir) * d, Math.sin(dir) * d);
      }
      ctx.fillStyle = color;
      ctx.fill();
    }

    // A lengthwise gust. The outer strands curve away while the axis stays on the hit line.
    function ribbon(start, end, y, bend, w, color) {
      const d = end - start;
      ctx.beginPath();
      ctx.moveTo(start, y);
      ctx.bezierCurveTo(start + d * 0.32, y - bend - w, start + d * 0.77, y + bend - w * 0.58, end, y);
      ctx.bezierCurveTo(start + d * 0.75, y + bend + w * 0.55, start + d * 0.32, y - bend + w * 0.58, start, y);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function mote(p) {
      const a = Math.atan2(p.vy, p.vx);
      if (p.size > 3.42) {
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        leaf(p.x, p.y, a + (p.maxLife - p.life) * 5, p.size * 2.64, p.size > 4.16);
        ctx.restore();
      } else {
        ray(p.x, p.y, a, p.size * 2.7, p.size * 0.39, p.size < 2 ? gold : "#8ceede");
      }
    }

    function sweep(e, p) {
      const f = e.fighter, r = e.range;
      const target = nearestOpponent(f);
      const aim = target ? Math.atan2(target.y - f.y, target.x - f.x) : Math.atan2(f.vy, f.vx);
      const phase = f.weaponSwing > 0 ? 1 - f.weaponSwing / f.weaponSwingMax : p;
      const tip = aim + turn * phase, span = 1 + 3.95 * ease(p * 1.7);
      ctx.translate(f.x, f.y);
      ctx.rotate(clamp(f.tilt, -0.13, 0.13));
      const g = ctx.createRadialGradient(0, 0, r * 0.53, 0, 0, r);
      g.addColorStop(0, "rgba(14,95,168,0)");
      g.addColorStop(0.47, "rgba(6,129,201,0.55)");
      g.addColorStop(0.8, "#168fdc");
      g.addColorStop(1, "#9bfcff");
      curl(r, tip - span, span, r * 0.4, g);
      curl(r, tip - span * 0.89, span * 0.96, r * 0.09, white);
      curl(r * 0.87, tip - span * 1.08, span, r * 0.078, "#69efff");
      curl(r * 0.77, tip - span * 0.72, span * 0.79, r * 0.04, frost);
      curl(r * 1.05, tip - span * 0.74, span * 0.58, 1.6, gold);
      for (let i = 1; i <= count(7, 4); ++i) {
        const a = tip - i * 0.7 - p * 1.3, d = r * (0.83 + (i % 3) * 0.13 + p * 0.12);
        leaf(d * Math.cos(a), d * Math.sin(a), a + 1.25, 6 + i * 0.83, i % 4 === 0);
      }
      flash(r * Math.cos(tip), r * Math.sin(tip), tip + 1.35, r * 0.35);
    }

    function slash(e, p) {
      const len = ARENA_SIZE / Math.SQRT2;
      const width = CELL_SIZE * 1.05, peak = Math.sin(pi * ease(p));
      const side = e.mirror ? -1 : 1;
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      ctx.scale(1, side);
      const g = ctx.createLinearGradient(-len, 0, len, 0);
      g.addColorStop(0, "rgba(0,192,165,0)");
      g.addColorStop(0.15, "#0d5ca9");
      g.addColorStop(0.49, "#49c6ff");
      g.addColorStop(0.85, "#1b85ec");
      g.addColorStop(1, "rgba(0,182,182,0)");
      const d = width * (0.31 + 0.48 * peak);
      const haze = ctx.createLinearGradient(0, -width * 2, 0, width * 2);
      haze.addColorStop(0, "rgba(28,108,247,0)");
      haze.addColorStop(0.5, "rgba(16,141,255,0.62)");
      haze.addColorStop(1, "rgba(28,108,247,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(-len, -width * 2, len * 2, width * 4);
      ribbon(-len, len, 0, 0, d * 1.47, g);
      ribbon(-len, len, 0, 0, d * 0.57, "#a7fcff");
      ray(0, 0, 0, len, 6.8 + peak * 4.5, white);
      ray(0, 0, 0, len, (5.2 + peak * 2) * (1 - ease((p - 0.23) * 2.4)), "#052967");
      for (const sign of [-1, 1]) {
        ctx.save();
        ctx.scale(sign, sign);
        const k = 0.58 + p * 0.37;
        ribbon(-len * k, len, d * 0.74, d * 2.6, d * 0.43, "#57c7ff");
        ribbon(-len * k, len, d * 0.9, d * 2.6, 2.4, frost);
        ribbon(-len * 0.88, len * 0.6, d * 0.88, -d * 1.75, 1.55, "#c7fffe");
        ribbon(-len * 0.68, len * 0.39, d * 1.14, -d * 2.35, 1.15, "#a0efff");
        ctx.restore();
      }
      // The white glint travels in the prescribed order: upper left first, upper right second.
      const head = len * (2 * ease(p * 1.37) - 1);
      light(head, 0, width * 2.42, "#48bfff", 0.77);
      ray(head, 0, 0, width * 3.1, 3.35, white);
      ray(head, 0, 1.26, width * 0.86, 1.35, frost);
      for (let i = 0; i < count(31, 17); ++i) {
        const q = (i * 0.618034 + p * 0.15) % 1;
        const x = (q * 2 - 1) * len * 0.94;
        const y = (i % 2 ? 1 : -1) * width * (0.18 + (i % 7) * 0.16 + p * 1.42);
        if (i % 3) ray(x, y, 0, 9 + i % 6 * 6, 0.92, i % 4 ? frost : gold);
        else leaf(x, y, p * 3.3 + i, 9 + i % 5 * 2, i % 4 === 0);
      }
    }

    function impact(e, p) {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      const r = 15 + 37 * ease(p);
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4, d = r * (0.65 + i % 3 * 0.21);
        ray(Math.cos(a) * d, Math.sin(a) * d, a, 12 * (1 - p), 1.32, i % 3 ? frost : gold);
      }
      flash(0, 0, 0.08, 42 * (1 - p) ** 2);
    }

    function dash(e, p) {
      const r = e.fighter.r, spread = ease(p * 1.45);
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      ctx.save();
      ctx.scale(0.38, 1);
      const radius = r * (0.54 + spread * 1.4);
      for (const a of [0, pi]) {
        curl(radius, a + 2.4 * p, 2.85, r * 0.32, "#0a8aca");
        curl(radius, a + 2.4 * p + 0.2, 2.68, r * 0.15, frost);
        curl(radius * 1.16, a + 2.2 * p, 1.89, 2.7, "#5ddfff");
      }
      ctx.restore();
      for (let i = 0; i < count(10, 6); ++i) {
        const side = i % 2 ? 1 : -1;
        const x = -r * (0.25 + spread * (i % 4 + 1) * 0.43);
        const y = r * side * (0.45 + spread * 0.17 * (i % 7));
        ray(x, y, -side * 0.23, r * 0.53, 0.93, i % 4 ? frost : gold);
        if (i % 3 === 0) leaf(x, y, -side * (p * 3 + 0.5), 9, false);
      }
    }

    function wake(f) {
      const points = f.trail;
      if (points.length < 2) return;
      ctx.save();
      const active = f.aeroDashTimer > 0, r = f.r;
      const tail = points[0];
      const g = ctx.createLinearGradient(tail.x, tail.y, f.x, f.y);
      g.addColorStop(0, "rgba(37,214,184,0)");
      g.addColorStop(0.58, active ? "rgba(40,232,198,0.55)" : "rgba(38,213,178,0.22)");
      g.addColorStop(1, "#c6ffec");
      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      for (let i = 1; i < points.length; ++i) ctx.lineTo(points[i].x, points[i].y);
      ctx.lineTo(f.x, f.y);
      ctx.strokeStyle = g;
      ctx.lineJoin = "round";
      ctx.lineWidth = r * (active ? 0.53 : 0.19);
      ctx.stroke();
      if (active) {
        // Short after-images are taken from the recorded path, even when a wall cuts it short.
        const image = fighterPortraits.get(f.template.portraitKey || f.template.id);
        if (image?.complete && image.naturalWidth && !LOW_POWER_DEVICE) {
          let gap = 0;
          for (let i = points.length - 1; i >= 0; --i) {
            const pt = points[i], d = Math.hypot(f.x - pt.x, f.y - pt.y);
            if (d < gap + r * 1.3 || d > r * 6.2) continue;
            gap = d;
            ctx.save();
            ctx.translate(pt.x, pt.y);
            ctx.globalAlpha = 0.32 * (1 - d / (r * 6.3));
            drawFighterPortrait(image, r * 0.91);
            ctx.restore();
          }
        }
        ctx.translate(f.x, f.y);
        ctx.rotate(f.aeroDashAngle);
        const length = Math.min(r * 6.2, Math.hypot(f.x - tail.x, f.y - tail.y));
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(1, side);
          ribbon(-length, r * 0.8, r * 0.72, r * 0.81, 4.7, jade);
          ribbon(-length * 1.15, r, r * 0.75, r * 0.84, 1.8, white);
          ribbon(-length * 0.82, r * 0.28, r * 0.99, -r * 0.49, 1.1, gold);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    function path(e) {
      const pts = e.points;
      if (pts.length < 2) return;
      // One full second, one fading second. Only recorded segments carry the bright core.
      ctx.globalAlpha = portion(e.life);
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; ++i) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = "rgba(5,107,101,0.57)";
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.strokeStyle = "#41ebaa";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = frost;
      ctx.lineWidth = 1.65;
      ctx.stroke();
      const a = pts[0], b = pts[pts.length - 1], dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d < 14) return;
      ctx.translate(a.x, a.y);
      ctx.rotate(Math.atan2(dy, dx));
      if (e.active) {
        ray(d / 2, 0, 0, d / 2, 5.3, "#a4faff");
        ray(d / 2, 0, 0, d / 2, 2.8, "#11448e");
      }
      const wave = Math.sin(visualTime * 5) * 7;
      ribbon(0, d, 0, 26 + wave, 2.7, "#50fac3");
      ribbon(0, d, 0, -21 + wave, 1.25, "#a0fedd");
      for (let i = 0; i < Math.min(7, Math.floor(d / 53)); ++i) {
        const k = (i * 0.382 + visualTime * 0.45) % 1;
        const y = (i % 2 ? 1 : -1) * Math.sin(k * pi) * (5 + (i % 3) * 4);
        leaf(d * k, y, Math.sin(i + k * turn) * 0.51, 7 + (i % 4), i % 4 === 0);
      }
    }

    function mantle(f, r, t) {
      const ultimate = f.aeroUltimateTimer > 0;
      const airborne = f.aeroAirTimer > 0, dashActive = f.aeroDashTimer > 0;
      if (!ultimate && !airborne && !dashActive && !f.aeroWind) return;
      ctx.save();
      if (airborne) {
        const lift = 1 - f.aeroAirTimer / f.template.aeroAirDuration;
        ctx.save();
        ctx.translate(0, r + 9);
        ctx.scale(1, 0.29);
        light(0, 0, r * 2, "#2475ff", 0.71);
        for (let i = 0; i < 3; i++) {
          const a = t * 5.3 + turn * i / 3;
          curl(r * 1.63, a, 1.9, r * 0.34, "#65e5ff");
          curl(r * 1.71, a, 1.52, 3.1, white);
        }
        ctx.restore();
        ctx.save();
        ctx.rotate(-pi / 2);
        for (const s of [-1, 1]) {
          ribbon(-r * 1.3, r * 2.87, r * 0.69 * s, r * 1.42 * s, 5.8, "#1c90e0");
          ribbon(-r * 1.4, r * 2.98, r * 0.72 * s, r * 1.44 * s, 1.7, frost);
        }
        ctx.restore();
        for (let i = 0; i < count(9, 5); i++) {
          const q = (lift * 1.7 + i * 0.382) % 1;
          const x = Math.sin(i * 2.4 + q * 3) * (1.2 + 0.48 * q) * r;
          const y = r * (1.4 - q * 3.25);
          ctx.globalAlpha = Math.sin(pi * q);
          leaf(x, y, q * 3 - 2.5, 10, i % 4 === 0);
          ray(x, y + 10, 1.69, 13, 0.69, frost);
        }
        ctx.globalAlpha = 1;
      }
      if (ultimate || dashActive || airborne) {
        light(0, 0, r * 2.43, "#20fbc1", 0.42);
        const a = ultimate ? t * 3.16 * f.aeroOrbitDirection : t * 4.45;
        for (const offset of [0, pi]) {
          curl(r + 9, a + offset, 2.12, 4.7, jade);
          curl(r + 11, a + offset + 0.23, 2.05, 1.6, frost);
          if (ultimate) curl(r + 16, a + offset + 0.97, 1.2, 1.45, gold);
        }
      } else {
        // Represent each actual 50 wind charge with one leaf. Full wind gets a short gathering current.
        const full = f.aeroWind >= f.template.aeroWindMax;
        const progress = full ? 1 - portion(f.aeroWindUnlockTimer / f.template.aeroWindUnlockDelay) : 0;
        for (let i = 0; i < (full ? 2 : 1); ++i) {
          const a = 2.6 + i * pi + (full ? 0.78 * t + progress * turn : 0.17 * Math.sin(t * 3));
          const d = r + 7 + (full ? (1 - progress) * 6 : 0);
          curl(d, a - (full ? 2.45 : 1.12), full ? 2.45 : 1.12, full ? 3.3 : 2, jade);
          light(d * Math.cos(a), d * Math.sin(a), 13, jade, 0.59);
          leaf(d * Math.cos(a), d * Math.sin(a), a + 1.28, 13.5, false);
        }
      }
      ctx.restore();
    }

    // Keep the character's original paired wind sprites and follow the actual orbit direction.
    function orbit(f, r, t) {
      const ult = f.aeroUltimateTimer > 0, dashActive = f.aeroDashTimer > 0;
      if (!ult && !dashActive) return;
      const img = aeroEffectPortraits.get("dash");
      if (!img?.complete || !img.naturalWidth) return;
      const w = r * (ult ? 1.55 : 1.25), h = w * img.naturalHeight / img.naturalWidth;
      for (let i = 0; i < (ult ? 2 : 1); i++) {
        const a = dashActive ? f.aeroDashAngle + pi / 2 + pi * i : t * 3.16 * f.aeroOrbitDirection + i * pi + 2.1;
        const d = r + 14 + 2.7 * Math.sin(t * 5);
        ctx.save();
        ctx.rotate(a);
        ctx.translate(d, 0);
        ctx.rotate((dashActive ? -pi / 2 - i * pi : pi / 2 * f.aeroOrbitDirection) - 0.8);
        ctx.globalAlpha = ult ? 0.94 : 0.74;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();
      }
    }

    // Activation is visual only. The cutting line belongs to the later, recorded dash.
    function eye(e, p) {
      if (p >= 0.63) return;
      const f = e.fighter, r = f.r;
      const strength = Math.sin(pi * (0.18 + 0.82 * p / 0.63));
      ctx.translate(f.x, f.y);
      ctx.rotate(clamp(f.tilt, -0.13, 0.13));
      // 双眼中心在立绘中部截取的战斗头像内略偏左下。
      const inset = r - 1.6;
      ctx.translate(-inset * 0.229, inset * 0.402);
      ctx.rotate(-0.106);
      ctx.globalAlpha = strength;
      light(0, 0, r * 0.67, "#0076ff", 0.94);
      light(0, 0, r * 0.47, "#45edff", 1);
      const length = r * (1 + 3.72 * ease(p * 3.8));
      for (const side of [-1, 1]) {
        ribbon(0, length, 0, side * (8 + 22 * p), 3.4, "#53cbff");
        ribbon(0, length * 1.06, 0, side * (9 + 22 * p), 1.1, white);
      }
      ray(length * 0.45, 0, 0, length * 0.62, 1.33, frost);
      ray(0, 0, 0, r * 0.58, 2.1, white);
      ray(0, 0, 1.5, r * 0.4, 1, white);
    }

    function release(e, p) {
      const f = e.fighter, r = f.r, k = ease(p * 2.1);
      const flare = Math.sin(pi * portion((p - 0.13) / 0.87));
      const reach = r * (2.3 + 3.2 * k);
      ctx.translate(f.x, f.y);
      light(0, 0, reach * 1.43, "#032366", 0.76);
      light(0, 0, reach, "#0d8aff", 0.68 * flare);
      ctx.save();
      ctx.rotate(-0.19);
      ctx.scale(1, 0.21);
      light(0, 0, reach * 1.23, "#6ee7ff", 0.59 * flare);
      ctx.restore();
      // Interleaved arcs of air gather around the caster, then peel apart.
      ctx.save();
      ctx.rotate(-0.29 + 0.46 * p);
      ctx.scale(1, 0.51 + 0.16 * flare);
      for (let i = 0; i < count(7, 5); i++) {
        const q = i * 0.37, a = q + 3.8 * p + (i % 2) * pi;
        ctx.globalAlpha = (1 - p * p) * (i % 3 === 0 ? 1 : 0.67);
        const d = reach * (0.52 + 0.066 * i + 0.09 * Math.sin(q + p * turn));
        curl(d, a, 2.91, 2 + flare * (i % 3 === 0 ? 15 : 4), i % 2 ? "#168bff" : "#48dfef");
        curl(d + 1.3, a + 0.14, 2.76, i % 3 === 0 ? 3.5 : 1.2, frost);
      }
      ctx.restore();
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, s);
        ctx.rotate(-0.48 + 0.38 * k);
        const start = -reach * 0.12, stop = reach * 1.18;
        for (let i = 0; i < count(6, 4); i++) {
          const bend = reach * (0.44 + 0.16 * i) * (1.32 - k * 0.54);
          ribbon(start, stop - i * 5, -i * 3, bend, i === 0 ? 15 * flare : 1.62, i === 0 ? "#40baff" : "#9aeaff");
        }
        ribbon(start, stop, 0, reach * 0.44 * (1.32 - k * 0.54), 2.35, white);
        ctx.restore();
      }
      for (let i = 0; i < count(18, 10); i++) {
        const a = i * 2.4 + k * 1.5 + p * 0.8;
        const d = reach * (0.45 + (i % 6) * 0.124);
        const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.76;
        if (i % 4 === 0) flash(x, y, -0.27, 5 + 7 * flare);
        else ray(x, y, a + 1.19, 5 + 9 * flare, 1.4, i % 3 ? frost : "#65deff");
      }
    }

    function wave(e, p) {
      const d = 22 + 138 * ease(p * 1.32);
      ctx.translate(e.x, e.y);
      ctx.scale(1, 0.65);
      for (const a of [0, pi]) {
        curl(d, a + p * 3.3, 2.86, 7, "#468eff");
        curl(d, a + p * 3.3, 2.54, 2, frost);
        curl(d * 0.89, a + p * 4.1, 1.64, 2.4, "#57f1d7");
      }
    }

    const layers = { sweep, slash, impact, dash, path, release, wave };
    function draw(e, p, behind) {
      const layer = behind ? (e.aeroFx === "impact" ? null : layers[e.aeroFx])
        : (e.aeroFx === "release" ? eye : e.aeroFx === "impact" ? impact : null);
      if (!layer) return;
      ctx.save();
      ctx.globalAlpha = 1 - p * p;
      layer(e, p);
      ctx.restore();
    }

    return { draw, mantle, orbit, wake, mote };
  })();

  // 02 · 漂泊者（湮灭）。只读取已触发的特效、姿态和轨迹，不推进战斗时钟。
  const havocVfx = (() => {
    const unit = x => clamp(x, 0, 1);
    const out = x => 1 - Math.pow(1 - unit(x), 3);
    const ink = "#0f081e", rose = "#ff67de", lilac = "#b58aff", ice = "#fff4ff";

    function glow(x, y, r, color, power) {
      if (r < 0.1 || power <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorWithAlpha(color, unit(power)));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }

    function kite(x, y, angle, len, w, color) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - dx * len, y - dy * len);
      ctx.lineTo(x - dy * w, y + dx * w);
      ctx.lineTo(x + dx * len, y + dy * len);
      ctx.lineTo(x + dy * w, y - dx * w);
      ctx.fill();
    }

    function glint(x, y, a, size) {
      glow(x, y, size * 0.66, "#df51ff", 0.8);
      kite(x, y, a, size, size * 0.056, ice);
      kite(x, y, a + Math.PI / 2, size * 0.54, size * 0.046, "#ffbdfb");
    }

    // One tapered, open crescent. Its bright edge follows the same curve as the dark body.
    function moon(r, angle, span, width, color, edge) {
      ctx.save();
      ctx.rotate(angle);
      const steps = LOW_POWER_DEVICE ? 14 : 25;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, span);
      for (let i = steps - 1; i >= 0; i--) {
        const p = i / steps, a = span * p;
        const d = r - width * Math.sin(Math.PI * p) * (1.22 - p * 0.56);
        ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      ctx.fillStyle = color;
      ctx.fill();
      if (edge) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0.03 * span, span * 0.95);
        ctx.lineWidth = Math.min(1.4, r / 35);
        ctx.strokeStyle = edge;
        ctx.stroke();
      }
      ctx.restore();
    }

    // A curved shaft, separated barbs and a pale leading edge. The root is at (0, 0).
    function feather(x, y, a, len, width, bright) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(len, width);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(0.24, -0.97, 0.67, -0.2, 1, -1.22);
      ctx.quadraticCurveTo(0.87, -0.37, 0.65, 0.03);
      ctx.lineTo(0.73, -0.04);
      ctx.quadraticCurveTo(0.55, 0.43, 0.32, 0.47);
      ctx.lineTo(0.43, 0.26);
      ctx.quadraticCurveTo(0.17, 0.7, 0, 0);
      ctx.fillStyle = bright ? "#371262" : ink;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.05, 0);
      ctx.quadraticCurveTo(0.52, -0.14, 1, -1.22);
      ctx.quadraticCurveTo(0.78, -0.35, 0.48, -0.04);
      ctx.fillStyle = bright ? "#ed90ff" : "#8952de";
      ctx.fill();
      ctx.restore();
    }

    // Draw one side of the silhouette. Long outer feathers fan out from a single joint.
    function wing(size, spread, bright) {
      ctx.save();
      ctx.scale(size / 100, size / 100);
      ctx.rotate((1 - spread) * 0.65);
      const g = ctx.createLinearGradient(0, 0, 89, -54);
      g.addColorStop(0, bright ? "#ffd3ff" : "#502273");
      g.addColorStop(0.34, bright ? "#bb49ff" : "#140c27");
      g.addColorStop(0.78, bright ? "#42209c" : "#231145");
      g.addColorStop(1, bright ? "#9a59ff" : "#35125a");
      for (let i = 6; i >= 0; --i) {
        const p = i / 6;
        const x = 92 + 9 * Math.sin(p * Math.PI) - p * p * 38 + (i % 2) * 3;
        const y = -88 + p * (49 + 55 * spread) + (i % 2) * 3;
        const knee = -40 + p * 33;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(20, knee + 3, x * 0.78, y * 0.39, x, y);
        ctx.quadraticCurveTo(x - 5, y + 17 - 11 * p, x * 0.64, y * 0.5 + 5);
        ctx.lineTo(x * 0.76, y * 0.59 + 6);
        ctx.quadraticCurveTo(37, knee + 14, 0, 5);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = bright ? "#c58bff" : "#8e50eb";
        ctx.lineWidth = i === 0 ? 1.6 : 0.72;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.bezierCurveTo(32, knee + 3, x * 0.8, y * 0.42, x, y);
        ctx.bezierCurveTo(x * 0.83, y * 0.49, 38, knee + 12, 8, 0);
        ctx.fillStyle = bright ? "#f6acff" : "#5830a2";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(19, -48, 60, -55);
      ctx.lineTo(50, -43);
      ctx.lineTo(69, -49);
      ctx.quadraticCurveTo(35, -9, 0, 6);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(24, -41, 60, -55);
      ctx.quadraticCurveTo(28, -33, 0, 2);
      ctx.fillStyle = bright ? ice : "#df93ff";
      ctx.fill();
      ctx.restore();
    }

    function mantle(f, r, t) {
      ctx.save();
      const fold = out(f.abyssEnergy / 16);
      const beat = Math.sin(4 * t);
      glow(0, 0, r * 2.3, "#7f2dff", 0.48);
      ctx.save();
      ctx.scale(-1, 1);
      ctx.rotate(0.09 * beat - (f.abyssHoming ? 0.28 : 0));
      wing(r * (2.2 + 0.13 * beat) * (0.45 + 0.55 * fold), (0.84 + beat * 0.09) * fold, false);
      ctx.restore();
      const a = -0.65 + 0.12 * beat;
      moon(r + 5, a, 2.36, 4, "#702ab3", "#ed98ff");
      moon(r + 4, a + Math.PI, 1.91, 3, "#381064", lilac);
      glint((r + 4) * Math.cos(a), (r + 4) * Math.sin(a), -0.38, 8 + 2 * beat);
      ctx.restore();
    }

    function trail(f) {
      const points = f.trail;
      if (points.length < 2) return;
      ctx.save();
      const angle = Math.atan2(f.vy, f.vx), nx = -Math.sin(angle), ny = Math.cos(angle);
      const tail = points[0];
      for (const lane of [0, -1, 1]) {
        const d = lane * f.r * 0.77;
        ctx.beginPath();
        ctx.moveTo(tail.x + nx * d * 1.45, tail.y + ny * d * 1.45);
        for (let i = 1; i < points.length; i++) {
          const k = d * (1.45 - i / points.length * 0.6);
          ctx.lineTo(points[i].x + nx * k, points[i].y + ny * k);
        }
        ctx.lineTo(f.x + nx * d * 0.62, f.y + ny * d * 0.62);
        const g = ctx.createLinearGradient(tail.x, tail.y, f.x, f.y);
        g.addColorStop(0, "rgba(102,51,255,0)");
        g.addColorStop(0.65, lane ? "#a455ff" : "#1d063d");
        g.addColorStop(1, lane ? "#ffe1ff" : "#8533ff");
        ctx.lineJoin = "round";
        ctx.strokeStyle = g;
        ctx.lineWidth = lane ? 1.65 : f.r * 0.75;
        ctx.stroke();
        if (!lane) {
          ctx.strokeStyle = "rgba(255,151,250,0.77)";
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
      }
      for (let i = 1; i < points.length; i += 2) {
        const p = points[i], sign = i % 4 === 1 ? -1 : 1;
        ctx.globalAlpha = unit(p.life / p.maxLife);
        feather(p.x + nx * sign * f.r, p.y + ny * sign * f.r, angle + Math.PI - 0.32 * sign, f.r * 0.87, 4, true);
      }
      ctx.restore();
    }

    function thrust(e, p) {
      ctx.translate(e.originX, e.originY);
      ctx.rotate(e.angle);
      const r = e.range, k = out(p * 3.4), w = r * (0.07 + 0.08 * Math.sin(Math.PI * p));
      const end = r * (0.96 + k * 0.48);
      const start = (p - 0.26) * r;
      const mid = (end + start) / 2, len = (end - start) / 2;
      glow(r, 0, r * 0.58, "#a323ff", 0.79);
      kite(mid, 0, 0, len, w, "#a951ff");
      kite(mid, 0, 0, len * 0.98, w * 0.78, ink);
      for (const s of [-1, 1]) {
        kite(mid, s * w * 0.88, -s * 0.04, len * 1.09, 0.92, "#ffc9ff");
        kite(mid - r * 0.21, s * w * 1.85, -s * 0.1, len * 0.56, 0.74, lilac);
      }
      kite(mid, 0, 0, len, 1.28, ice);
      glint(r * 0.98, 0, -1.07, r * 0.6 * (1 - p));
    }

    function flash(e, p) {
      ctx.translate(e.originX, e.originY);
      ctx.rotate(e.angle);
      const r = e.range, t = out(3 * p);
      const x = r * (0.56 + t * 0.39), len = r * (0.45 + 0.25 * t);
      ctx.globalAlpha *= 1 - p * p;
      kite(x, 0, 0, len, 3.3, "#a648ee");
      kite(x, 0, 0, len * 0.97, 2.35, "#280f45");
      kite(x, 0, 0, len * 1.12, 1, ice);
      glint(r * (0.52 + 0.12 * t), 0, -1.14, r * 0.52 * (1 - p));
    }

    function awaken(e, p) {
      ctx.translate(e.x, e.y);
      const k = out(p * 2.8), r = 16 + 92 * k;
      glow(0, 0, r * 1.35, "#7116ff", 0.68);
      ctx.save();
      ctx.scale(-1, 1);
      ctx.rotate(0.18 - 0.32 * k);
      wing(r * (1.15 - 0.58 * p * p), k, false);
      ctx.restore();
      moon(r * 0.79, 0.28 + 1.7 * p, 2.86, 13 * (1 - p), "#351258", "#b279ff");
      moon(r * 0.84, 3.79 + 1.7 * p, 1.97, 4, "#a55fff", ice);
      for (let i = 0; i < (LOW_POWER_DEVICE ? 6 : 11); ++i) {
        const a = i * 2.4 - p * 0.49, s = r * (0.67 + 0.1 * (i % 5) + p * 0.28);
        feather(s * Math.cos(a), s * Math.sin(a), a + 1.5 - p, 14 + i % 4 * 4, 5, i % 3 === 0);
      }
      glint(0, 0, -0.17, 110 * (1 - p));
    }

    function sweep(e, p) {
      const f = e.fighter, r = e.radius;
      const progress = unit(p * e.maxLife / 0.34);
      const a = -0.45 * Math.PI + progress * 1.9 * Math.PI;
      const span = 1.08 + out(progress * 2.4) * 2.9;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(clamp(f.tilt, -0.13, 0.13));
      ctx.translate(f.r * 0.45, 0);
      const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r);
      g.addColorStop(0, "#4f1889");
      g.addColorStop(0.6, ink);
      g.addColorStop(0.85, "#35115d");
      g.addColorStop(1, "#a13aff");
      moon(r, a - span, span, r * 0.31, g, "#eec2ff");
      moon(r * 0.98, a - span * 0.91, span * 0.9, r * 0.044, ice);
      moon(r * 0.92, a - span * 1.1, span * 0.95, r * 0.035, rose);
      moon(r * 0.73, a - span * 0.81, span * 0.72, r * 0.033, lilac);
      moon(r * 1.045, a - span * 0.87, span * 0.67, 1.3, lilac);
      glint(Math.cos(a - 0.32) * r, Math.sin(a - 0.32) * r, a + 1.14, r * 0.26);
      ctx.restore();
    }

    function burst(e, p) {
      ctx.translate(e.x, e.y);
      const r = e.radius, open = out((p - 0.055) * 3.25);
      const pulse = Math.sin(Math.PI * unit(p * 1.35));
      const core = r * (0.35 + 0.63 * out(p * 4));
      glow(0, 0, r * 1.25, "#120221", 0.97);
      glow(0, 0, core, "#6000d9", 0.85);
      moon(r, -0.56 + p, 2.93, 0.034 * r, "#7140cb", lilac);
      moon(r, 2.58 + p, 2.93, 0.034 * r, "#7140cb", lilac);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        const a = -1.37 + 0.5 * p;
        moon(core * 0.84, a, 2.42, r * 0.16, ink, "#d47cff");
        moon(core * 0.86, a + 0.14, 2.1, r * 0.044, "#cd60ff", ice);
        if (open > 0) {
          ctx.save();
          ctx.rotate(0.45 - open * 0.34 + p * 0.13);
          ctx.scale(0.45 + open * 0.55, 0.74 + 0.26 * pulse);
          wing(r * (0.47 + open * 0.59), open, true);
          ctx.restore();
          ctx.save();
          ctx.scale(1, -0.63);
          ctx.rotate(0.05 + 0.34 * p);
          wing(r * open * 0.73, open, false);
          ctx.restore();
        }
        ctx.restore();
      }
      for (let i = 0; i < (LOW_POWER_DEVICE ? 14 : 26); i++) {
        const a = 2.4 * i + p * (0.18 + (i % 3) * 0.25);
        const d = r * (0.24 + (i % 7) * 0.067 + open * 0.39 + p * 0.26);
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        if (i % 3 === 0) feather(x, y, a + 1.4 * p, r * 0.18, r * 0.046, false);
        else kite(x, y, a + 0.18, r * (0.04 + pulse * (i % 4) * 0.055), r * 0.011, i % 2 ? lilac : "#ffceff");
      }
      glow(0, 0, r * 0.66, "#fa3bda", pulse * 0.85);
      for (const s of [-1, 1]) {
        kite(0, 0, s * (0.12 + 0.27 * open), r * open * 1.12, r * 0.043 * pulse, rose);
        kite(0, 0, s * (0.12 + 0.27 * open), r * open * 1.15, r * 0.013 * pulse, ice);
      }
      glint(0, 0, -0.06, r * (0.94 - p * 0.41));
    }

    function mote(b) {
      const a = Math.atan2(b.vy, b.vx);
      ctx.save();
      if (b.size > 3.54) {
        ctx.globalCompositeOperation = "source-over";
        feather(b.x, b.y, a + 1.7 * (1 - b.life / b.maxLife), b.size * 3.1, b.size * 0.93, false);
      } else {
        kite(b.x, b.y, a, b.size * 2.4, b.size * 0.5, b.size > 2.6 ? "#ff91f7" : lilac);
      }
      ctx.restore();
    }

    return { mantle, trail, thrust, flash, awaken, sweep, burst, mote };
  })();

  function drawAbyssAura(radius, t) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(181, 94, 255, 0.58)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#a64dff";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 10 + Math.sin(t * 7) * 2, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const angle = t * 2.3 + i * Math.PI / 2;
      ctx.globalAlpha = 0.35 + Math.sin(t * 11 + i) * 0.16;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * (radius + 6), Math.sin(angle) * (radius + 6));
      ctx.lineTo(Math.cos(angle + 0.1) * (radius + 18), Math.sin(angle + 0.1) * (radius + 18));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAbyssScythe(fighter, radius, t) {
    const progress = fighter.abyssScytheSwing > 0
      ? 1 - fighter.abyssScytheSwing / 0.34
      : null;
    const angle = progress === null
      ? -0.7 + Math.sin(t * 2) * 0.035
      : -Math.PI * 0.95 + progress * Math.PI * 1.9;
    ctx.save();
    ctx.translate(radius * 0.45, 0);
    ctx.rotate(angle);
    ctx.strokeStyle = "#4b345b";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, radius * 3.15);
    ctx.stroke();
    ctx.fillStyle = "#c06cff";
    ctx.shadowColor = "#b04dff";
    ctx.shadowBlur = fighter.abyssScytheSwing > 0 ? 28 : 14;
    ctx.beginPath();
    ctx.moveTo(-1, radius * 2.58);
    ctx.bezierCurveTo(radius * 0.72, radius * 2.36, radius * 1.7, radius * 2.08, radius * 2.08, radius * 1.24);
    ctx.bezierCurveTo(radius * 1.46, radius * 2.08, radius * 0.72, radius * 2.74, radius * 0.08, radius * 2.98);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 211, 255, 0.88)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = "rgba(93, 35, 127, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(radius * 0.2, radius * 2.64);
    ctx.bezierCurveTo(radius * 0.85, radius * 2.44, radius * 1.5, radius * 2.12, radius * 1.82, radius * 1.56);
    ctx.stroke();
    ctx.restore();
  }

  function drawWandererKnives() {
    getActiveFighters().forEach((fighter) => {
      if (!fighter || fighter.knifeCount <= 0) return;
      const knife = knifePortraits.get(fighter.template.id);
      if (!knife?.complete) return;
      const orbitRadius = fighter.template.knifeOrbitRadius * CELL_SIZE;
      const size = CELL_SIZE * 1.42;
      const width = size * (knife.naturalWidth / knife.naturalHeight);
      const height = size;
      ctx.save();
      ctx.strokeStyle = colorWithAlpha("#ffd76b", 0.16);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(fighter.x, fighter.y, orbitRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      for (let index = 0; index < fighter.knifeCount; index += 1) {
        const angle = fighter.knifeAngle + (index / fighter.knifeCount) * Math.PI * 2;
        ctx.save();
        ctx.translate(fighter.x + Math.cos(angle) * orbitRadius, fighter.y + Math.sin(angle) * orbitRadius);
        ctx.rotate(angle + Math.PI / 4);
        ctx.shadowColor = "#ffd76b";
        ctx.shadowBlur = 18;
        ctx.drawImage(knife, -width / 2, -height / 2, width, height);
        ctx.restore();
      }
    });
  }

  function drawElectricAura(radius, t, color, intensity) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    for (let i = 0; i < 5; i += 1) {
      const angle = t * 1.8 + (i / 5) * Math.PI * 2;
      const inner = radius + 3;
      const outer = radius + 10 + Math.sin(t * 13 + i * 2.2) * 4;
      ctx.globalAlpha = (0.36 + Math.sin(t * 15 + i) * 0.18) * intensity;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(
        Math.cos(angle + 0.08) * (inner + (outer - inner) * 0.55) + Math.sin(t * 20 + i) * 3,
        Math.sin(angle + 0.08) * (inner + (outer - inner) * 0.55)
      );
      ctx.lineTo(Math.cos(angle - 0.04) * outer, Math.sin(angle - 0.04) * outer);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    particles.forEach((particle) => {
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      if (!particle.type && heartVfx.motes.has(particle.color)) {
        heartVfx.mote(particle, alpha);
        return;
      }
      if (particle.type === "vnPetal") {
        verinaVfx.mote(particle);
        return;
      }
      if (particle.type === "jhScale") {
        jinhsiVfx.mote(particle);
        return;
      }
      if (particle.type === "brSpark" || particle.type === "brTrail") {
        brantVfx.mote(particle);
        return;
      }
      if (particle.type === "jxLeaf" || particle.type === "jxPearl") {
        jianxinVfx.mote(particle);
        return;
      }
      if (particle.type === "volt") {
        voltVfx.mote(particle);
        return;
      }
      if (particle.type === "aero") {
        aeroVfx.mote(particle);
        return;
      }
      if (particle.type === "havoc") {
        havocVfx.mote(particle);
        return;
      }
      if (particle.type === "spectro") {
        spectroVfx.mote(particle);
        return;
      }
      if (!particle.type && cantarellaVfx.motes.has(particle.color)) {
        cantarellaVfx.mote(particle, alpha);
        return;
      }
      if (particle.type === "flash") {
        if (particle.parasolImpact) cantarellaVfx.parasolHit(particle);
        ctx.fillStyle = colorWithAlpha(particle.color, alpha * 0.16);
      } else {
        ctx.fillStyle = particle.color;
      }
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * (particle.type === "flash" ? 1.5 : 1), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // 10 · 漂泊者（导电）。只采样已有的命中、轨迹、计时与特效寿命。
  const voltVfx = (() => {
    const pi = Math.PI, tau = pi * 2;
    const ink = "#1b1035", violet = "#9047ff", lilac = "#d4a5ff", ice = "#97deff";
    const gold = "#ffcf71", ivory = "#fff3c2", white = "#fffaff";
    const unit = v => clamp(v, 0, 1);
    const ease = v => 1 - (1 - unit(v)) ** 3;
    const count = (normal, low) => LOW_POWER_DEVICE ? low : normal;
    const phase = () => Math.floor(visualTime * 17);
    const pulse = n => Math.sin(n * 17.37 + Math.sin(n * 11.71) * 3.15);

    function glow(x, y, r, color, strength) {
      if (r < 0.1 || strength <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorWithAlpha(color, unit(strength)));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }

    function stroke(color, w) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke();
    }

    function arc(r, start, span, color, w) {
      ctx.beginPath();
      ctx.arc(0, 0, r, start, start + span);
      stroke(color, w);
    }

    function shard(x, y, a, length, w, color) {
      const dx = Math.cos(a), dy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x - dx * length, y - dy * length);
      ctx.lineTo(x - dy * w, y + dx * w);
      ctx.lineTo(x + dx * length, y + dy * length);
      ctx.lineTo(x + dy * w, y - dx * w);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function star(x, y, a, r) {
      glow(x, y, r * 0.82, "#bc63ff", 0.82);
      shard(x, y, a, r, r * 0.063, white);
      shard(x, y, a + pi / 2, r * 0.62, r * 0.055, ivory);
    }

    // The endpoints never jitter. Only the intervening electrical branches flicker.
    function wire(x, y, tx, ty, amplitude, width, seed, color = violet) {
      const dx = tx - x, dy = ty - y, len = Math.hypot(dx, dy);
      if (len < 1) return;
      const n = Math.min(count(52, 26), Math.max(5, Math.ceil(len / 11)));
      const nx = -dy / len, ny = dx / len;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i < n; i++) {
        const q = (i + 0.27 * pulse(i + seed)) / n;
        const off = pulse(i * 1.29 + seed * 0.7) * amplitude * (0.55 + 0.45 * Math.sin(pi * q));
        const px = x + dx * q + nx * off, py = y + dy * q + ny * off;
        ctx.lineTo(px, py);
        if (n > 8 && i % 6 === 3 && !LOW_POWER_DEVICE) {
          ctx.lineTo(px + dx / n - nx * off * 0.6, py + dy / n - ny * off * 0.6);
          ctx.lineTo(px + dx * 1.43 / n + nx * off * 1.46, py + dy * 1.43 / n + ny * off * 1.46);
          ctx.moveTo(px, py);
        }
      }
      ctx.lineTo(tx, ty);
      ctx.lineJoin = "bevel";
      stroke(colorWithAlpha(color, 0.32), width * 5);
      stroke(color, width * 2.4);
      stroke(white, width);
    }

    // Repeated brass segments take their shape from the original round shield.
    function dial(r, a, parts, color, w) {
      const step = tau / parts;
      for (let i = 0; i < parts; i++) {
        const start = a + i * step;
        arc(r, start + 0.13 * step, step * 0.74, ink, w + 1.7);
        arc(r, start + 0.13 * step, step * 0.74, color, w);
        arc(r - w, start + 0.18 * step, step * 0.36, ivory, Math.max(0.65, w * 0.39));
        shard(r * Math.cos(start), r * Math.sin(start), start, w * 1.93, w * 0.83, gold);
      }
    }

    function sparks(r, p, n, seed) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + seed + 0.16 * p;
        const d = r * (0.35 + 0.34 * pulse(i * 1.2 + seed) + 0.57 * ease(p * 1.63));
        const size = (0.05 + 0.093 * (i % 4)) * r * (1 - p) * 0.57;
        shard(d * Math.cos(a), d * Math.sin(a), a, size, i % 4 ? 0.96 : 2, i % 3 === 0 ? gold : lilac);
      }
    }

    function mote(b) {
      const a = Math.atan2(b.vy, b.vx);
      shard(b.x, b.y, a, b.size * 2.75, b.size * 0.38, b.size > 3.65 ? gold : lilac);
      if (b.size > 3.3) shard(b.x, b.y, a + 1.35, b.size, 0.62, white);
    }

    function shield(e, p) {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.voltAngle);
      const r = e.radius * (0.7 + ease(1.65 * p) * 0.75);
      glow(0, 0, r * 1.32, "#914aff", 0.64);
      ctx.save();
      ctx.translate(r * (0.3 * p - 0.2), 0);
      ctx.scale(0.62, 1);
      const face = ctx.createRadialGradient(0, 0, r * 0.16, 0, 0, r);
      face.addColorStop(0, "rgba(196,98,255,0.09)");
      face.addColorStop(0.8, "rgba(152,92,255,0.46)");
      face.addColorStop(1, "rgba(236,220,255,0.72)");
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.fill();
      dial(r, p * 0.88, 6, gold, 2.7);
      arc(r * 0.86, -1.48, 2.96, violet, 6);
      arc(r * 0.88, -1.37, 2.74, white, 1.9);
      ctx.restore();
      for (const side of [-1, 1]) {
        wire(-r * 0.6, 0, r * 0.68, side * r * 0.82, r * 0.13, 1.25, phase() + side);
        shard(r * 0.59, side * r * 0.57, side * 0.38, r * 0.75, 1.35, ivory);
      }
      sparks(r, p, count(15, 8), 0);
    }

    function arrow(b) {
      const ult = b.empowered;
      const len = ult ? Math.max(105, Math.hypot(b.x - b.previousX, b.y - b.previousY) + 48) : 44;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createLinearGradient(-len, 0, 4, 0);
      g.addColorStop(0, "rgba(89,42,254,0)");
      g.addColorStop(0.58, "#8731e6");
      g.addColorStop(1, "#ffdb98");
      shard(3 - len / 2, 0, 0, len / 2, ult ? 10 : 4.3, g);
      shard(3 - len * 0.39, 0, 0, len * 0.42, ult ? 2 : 1, white);
      for (const s of [-1, 1]) {
        if (ult) wire(-len, s * 7, 0, 0, 8, 1.35, phase() + s * 3);
        shard(-len * 0.54, s * (ult ? 10 : 4.3), -s * 0.13, len * 0.3, 0.76, s > 0 ? ice : gold);
      }
      glow(1, 0, ult ? 32 : 12, "#c773ff", 0.78);
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-5, -5);
      ctx.lineTo(-1, 0);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fillStyle = ivory;
      ctx.fill();
      if (ult) {
        glow(-12, 0, 32, "#699dff", 0.73);
        shard(-len * 0.4, 0, 0, len * 0.5, 2.12, "#dcf8ff");
        star(2, 0, 0, 27);
      }
      ctx.restore();
    }

    function cable(f, h) {
      const target = h.target?.hp > 0 ? h.target : h;
      const d = distance(f, target);
      const flying = h.stage === "flight", pulling = h.stage === "pull", ult = h.empowered;
      const strong = ult || pulling, a = Math.atan2(target.y - f.y, target.x - f.x);
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(d, 0);
      stroke(ink, strong ? 7 : 5);
      stroke(ult ? gold : violet, strong ? 4 : 2.7);
      stroke(white, strong ? 1.32 : 0.86);
      const pitch = count(19, 27);
      for (let x = d - 9; x > f.r; x -= pitch) {
        shard(x, 0, 0, 7.5, 3.8, ink);
        shard(x, 0, 0, 6, 2.7, strong ? ivory : gold);
        shard(x, 0, 0, 3.6, 1.45, ink);
      }
      if (d > 12) {
        const q = !flying && !strong && h.target ? unit(1 - h.tick) : (visualTime * (strong ? 3 : 1.9)) % 1;
        const tip = d * q;
        if (!flying || ult) wire(0, 0, d, 0, strong ? 7.5 : 3.7, strong ? 1.15 : 0.75, phase());
        star(tip, 0, 0, strong ? 20 : 12);
      }
      ctx.translate(d, 0);
      if (flying) {
        glow(0, 0, 17, violet, 0.9);
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(3, 7 * s);
          ctx.lineTo(10, 4 * s);
          stroke(gold, 2.55);
        }
        shard(0, 0, 0, 12, 2, white);
      } else {
        const r = (target.r || 9) + 6 + 1.7 * Math.sin(visualTime * 9);
        const wait = ult ? f.template.conductive.ultimateHookDelay
          : h.target ? f.template.conductive.hookEnemyDelay : f.template.conductive.hookWallDelay;
        if (!pulling) arc(r + 4, -pi / 2 - a, tau * unit(h.wait / wait), gold, 2.2);
        for (let i = 0; i < 4; i++) {
          const angle = i * pi / 2 - a + pi / 4;
          arc(r, angle - 0.44, 0.88, violet, 4);
          arc(r, angle - 0.42, 0.84, white, 1.2);
          shard((r + 1) * Math.cos(angle), (r + 1) * Math.sin(angle), angle, 6, 2.8, ivory);
        }
      }
      ctx.restore();
    }

    function charge(f, w, r) {
      const p = unit(1 - f.conductive.timer / f.template.conductive.ultimateLoad);
      ctx.shadowBlur = 0;
      ctx.translate(w * 0.48, 0);
      const d = r * (1.23 - p * 0.49);
      glow(0, 0, r * (1.1 + p), violet, 0.45 + 0.5 * p);
      ctx.save();
      ctx.scale(0.61, 1);
      dial(d * 1.25, p * 3.8, 4, lilac, 1.9);
      arc(d * 1.39, -pi / 2, p * tau, gold, 2);
      ctx.restore();
      for (const s of [-1, 1]) {
        wire(-w * 0.61, s * r, 0, 0, 5 + 3 * p, 0.82 + p * 0.72, phase() + s * 2);
        shard(-r * 0.4, s * 3.3, 0, r * (0.5 + p * 1.44), 0.9, lilac);
      }
      for (let i = 0; i < count(9, 5); i++) {
        const q = (p * 2.48 + 0.618 * i) % 1;
        const angle = 2.4 * i + p;
        const length = r * (1 - q) * 2.12;
        shard(Math.cos(angle) * length, Math.sin(angle) * length, angle, q * 8, 1, i % 3 ? white : gold);
      }
      star(0, 0, 0, 12 + p * 28);
      shard(0, 0, pi * 0.5, 5.4 + p * 6.4, 3 + p * 4, white);
    }

    function bolt(e, p) {
      const pts = e.points, end = pts[pts.length - 1], top = pts[0];
      const k = 1 - p;
      const length = end.y - top.y;
      wire(top.x - 8, top.y - length * 0.7, top.x, top.y, 5, 1.5 * k + 0.4, phase());
      ctx.beginPath();
      pts.forEach((pt, i) => i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y));
      ctx.lineJoin = "bevel";
      stroke("rgba(151,68,255,0.32)", 14 * k + 2);
      stroke("#a35aff", 6 * k + 1);
      stroke(white, 2.45 * k + 0.6);
      for (const side of [-1, 1]) {
        wire(pts[2].x, pts[2].y, end.x + side * length * 0.55, end.y - 9, 7, 0.9, phase() + side);
      }
      star(end.x, end.y - 3, -0.13, 31 * k);
    }

    function landing(e, p) {
      const r = e.radius, k = ease(p * 2.18), ring = r * (0.13 + 0.87 * k);
      const strong = e.voltSurge, n = strong ? count(12, 8) : count(8, 5);
      ctx.translate(e.x, e.y);
      glow(0, 0, r * 1.13, "#33166c", 0.87);
      glow(0, 0, ring, "#5c45ed", 0.59);
      arc(r, 0, tau, "rgba(197,162,255,0.72)", 1.65);
      const halo = ctx.createRadialGradient(0, 0, ring * 0.3, 0, 0, ring);
      halo.addColorStop(0, "rgba(86,55,219,0)");
      halo.addColorStop(0.81, "rgba(88,78,235,0.18)");
      halo.addColorStop(1, "rgba(160,122,255,0.52)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, ring, 0, tau);
      ctx.fill();
      for (let i = 0; i < n; ++i) {
        const a = i * tau / n, b = (i + 1) * tau / n;
        const dx = Math.cos(a), dy = Math.sin(a);
        const d = ring * (0.63 + 0.18 * pulse(i));
        if (i % 2 === 0 || strong) wire(dx * ring, dy * ring, Math.cos(b) * ring, Math.sin(b) * ring, 6, 1, phase() + i, "#897aff");
        ctx.save();
        ctx.rotate(a + 0.19);
        // Fractured dark prisms underneath the spreading current.
        const w = r * 0.047 * (1 - p);
        shard(d, 0, 0.13, r * 0.19, w, ink);
        shard(d, -w * 0.52, 0.13, r * 0.18, w * 0.32, lilac);
        ctx.restore();
        if (i % 2 === 0) wire(dx * 15, dy * 15, dx * ring, dy * ring, r * 0.048, 1.5, i + phase(), "#a266ff");
        arc(ring, a + 0.03, tau / n - 0.105, i % 3 === 0 ? ivory : white, 1.15 + 1.4 * (1 - p));
      }
      if (p < 0.64) {
        const h = Math.min(r * 1.6, 280), w = r * 0.19 * (1 - p / 0.64);
        shard(0, -h * 0.44, pi / 2, h * 0.68, w, "#8053ff");
        shard(0, -h * 0.45, pi / 2, h * 0.65, w * 0.52, white);
        wire(0, -h, 0, 0, 16, 2.2, phase());
        if (strong) wire(14, -h, 0, 0, 25, 1.6, phase() + 2, "#669eff");
      }
      ctx.save();
      ctx.scale(1, 0.36);
      arc(ring * 0.91, 0, tau, ice, 2.7);
      arc(ring * 0.83, -p * 3, pi * 1.6, white, 4);
      ctx.restore();
      const flash = r * (1 - p);
      ctx.save();
      ctx.scale(1, 0.23);
      glow(0, 0, flash, "#b8baff", 0.82);
      ctx.restore();
      shard(0, 0, 0, flash, Math.min(6.2, r * 0.027), white);
      shard(0, 0, pi / 2, flash * 0.69, 3.2, ivory);
      sparks(r, p, count(24, 12), 1.17);
    }

    function stun(e, p) {
      const f = e.fighter;
      if (f.hp <= 0 || f.stunned <= 0) return;
      ctx.translate(f.x, f.y);
      const r = (f.r || 20) + 4;
      for (const s of [-1, 1]) {
        wire(r * 0.6 * s, -r * 0.85, r * s, 2, 4, 1, s + phase());
        wire(r * s, 2, r * 0.52 * s, r * 0.86, 4, 1, s + phase() * 2);
      }
    }

    function mantle(f, r, t) {
      const c = f.conductive;
      if (c.phase === "surge") {
        ctx.save();
        const spin = t * 1.94, charge = unit(c.timer / f.template.ultimateDuration);
        glow(0, 0, r * 2.36, "#692cff", 0.65);
        arc(r + 7, -pi / 2, tau * charge, "#432062", 4);
        arc(r + 7, -pi / 2, tau * charge, ivory, 1.56);
        for (let i = 0; i < 3; ++i) {
          const a = spin + tau * i / 3;
          const d = r + 12 + 2 * Math.sin(t * 5.3);
          arc(d, a, 1.03, "#a980ff", 2.2);
          shard(d * Math.cos(a), d * Math.sin(a), a + pi * 0.44, 8.4, 3.3, lilac);
          if (i !== 2 || !LOW_POWER_DEVICE) {
            wire(d * Math.cos(a), d * Math.sin(a), (d - 3) * Math.cos(a - 0.89), (d - 3) * Math.sin(a - 0.89), 4, 0.83, i + phase());
          }
        }
        if (timeStopOwner === f && timeStopTimer > 0) dial(r + 18, -t * 2.2, 6, gold, 2.1);
        ctx.restore();
      } else if (c.phase === "finishWindup" || c.phase === "finishGap") {
        const gap = c.phase === "finishGap";
        const duration = gap ? f.template.conductive.finishSlashInterval : f.template.conductive.finishWindup;
        const q = unit(1 - c.timer / duration);
        ctx.save();
        ctx.rotate(gap ? pi * 0.75 : pi / 4);
        glow(0, 0, r * 2.6, gap ? violet : "#2577e8", 0.49);
        for (const s of [-1, 1]) {
          const d = r * (2.53 - 1.23 * q);
          shard(s * d, 0, 0, r * 0.97, 3.2, gap ? lilac : ice);
          star(s * d, 0, 0, 8 + q * 11);
          arc(r + 9, s * pi / 2 - q, 1.44, gap ? lilac : ice, 1.6);
        }
        ctx.restore();
      }
    }

    function trail(f) {
      const c = f.conductive, pts = f.trail;
      if (!pts.length || !(c.chaseHeading || c.dash || c.hook?.stage === "pull")) return;
      ctx.save();
      ctx.lineJoin = "round";
      ctx.beginPath();
      let x = f.x, y = f.y;
      ctx.moveTo(x, y);
      for (let i = pts.length - 1; i >= 0; --i) {
        const pt = pts[i];
        if (Math.hypot(pt.x - x, pt.y - y) > CELL_SIZE * 3) break;
        ctx.lineTo(pt.x, pt.y);
        x = pt.x; y = pt.y;
      }
      stroke("rgba(137,62,255,0.33)", 12);
      stroke("rgba(237,219,255,0.81)", 1.45);
      if (Math.hypot(f.x - x, f.y - y) > f.r * 1.28) wire(x, y, f.x, f.y, 5.3, 0.85, phase());
      ctx.restore();
    }

    function dash(e, p) {
      const r = e.radius * 0.75;
      ctx.translate(e.x, e.y);
      ctx.rotate(e.voltAngle);
      ctx.save();
      ctx.scale(0.38, 1);
      for (const a of [0, pi]) {
        arc(r, a + p, 2.5, violet, 4);
        arc(r, a + 0.25 + p, 2.3, white, 1.52);
      }
      ctx.restore();
      for (const s of [-1, 1]) {
        shard(-6, s * r * 0.58, -s * 0.14, r * 1.25, 1.2, ice);
        shard(-12, s * r * 0.84, -s * 0.2, r * 0.82, 0.79, gold);
      }
    }

    function crescent(r, start, span, width, color) {
      ctx.beginPath();
      ctx.arc(0, 0, r, start, start + span);
      const n = count(23, 13);
      for (let i = n - 1; i >= 0; --i) {
        const k = i / n, a = start + k * span;
        const d = r - Math.sin(k * pi) * width * (0.53 + k * 0.92);
        ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      ctx.fillStyle = color;
      ctx.fill();
    }

    function scythe(e, p) {
      const f = e.fighter, r = e.radius;
      const phaseSwing = f.abyssScytheSwing > 0 ? 1 - f.abyssScytheSwing / 0.34 : unit(p * e.maxLife / 0.34);
      const a = -0.45 * pi + phaseSwing * 1.9 * pi, span = 1.56 + 2.92 * ease(phaseSwing * 2.64);
      ctx.translate(f.x, f.y);
      ctx.rotate(clamp(f.tilt, -0.13, 0.13));
      ctx.translate(f.r * 0.45, 0);
      const g = ctx.createRadialGradient(0, 0, r * 0.62, 0, 0, r);
      g.addColorStop(0, "#6936af");
      g.addColorStop(0.54, "#120f28");
      g.addColorStop(0.86, "#321865");
      g.addColorStop(1, "#bb74ff");
      crescent(r, a - span, span, r * 0.33, g);
      crescent(r, a - span * 0.9, span * 0.96, r * 0.057, white);
      crescent(r * 0.85, a - span * 0.78, span * 0.76, r * 0.036, ice);
      crescent(r * 1.05, a - span * 1.1, span * 0.86, 2, gold);
      const arcFrame = Math.floor(p * e.maxLife * 17);
      for (let i = 1; i < count(6, 4); i++) {
        const t = a - span * i / 6, u = t - 0.53;
        wire(Math.cos(t) * r * 0.93, Math.sin(t) * r * 0.93,
          Math.cos(u) * r * 0.9, Math.sin(u) * r * 0.9, 4.7, 0.81, arcFrame + i);
      }
      star(r * Math.cos(a), r * Math.sin(a), a + 1.1, 24);
    }

    function stopped() {
      if (!timeStopOwner?.conductive || timeStopTimer <= 0) return;
      const k = unit(timeStopTimer / timeStopOwner.template.conductive.freezeDuration);
      const mid = ARENA_SIZE / 2, r = mid - BOUNDARY - 14;
      ctx.save();
      ctx.globalAlpha = unit(k * 5);
      ctx.fillStyle = "rgba(20,9,53,0.36)";
      ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
      ctx.save();
      ctx.translate(mid, mid);
      arc(r, 0, tau, "rgba(189,136,255,0.46)", 1.25);
      arc(r - 5, -pi / 2, k * tau, gold, 2.2);
      const marks = count(60, 24);
      for (let i = 0; i < marks; i++) {
        const major = i % (marks / 12) === 0;
        ctx.rotate(tau / marks);
        shard(0, -r + (major ? 12 : 7), pi / 2, major ? 9 : 3, major ? 2.4 : 1, major ? ivory : lilac);
      }
      ctx.restore();
      for (const f of getActiveFighters()) {
        if (f === timeStopOwner || f.hp <= 0) continue;
        ctx.save();
        ctx.translate(f.x, f.y);
        for (let i = 0; i < 4; ++i) {
          ctx.rotate(pi / 2);
          arc(f.r + 8, -0.48, 0.96, lilac, 1.7);
          shard(f.r + 9, 0, 0, 5, 2, gold);
        }
        const bar = f.r + 11;
        ctx.fillStyle = gold;
        ctx.fillRect(-4, -bar - 5, 2.8, 10);
        ctx.fillRect(1.2, -bar - 5, 2.8, 10);
        ctx.restore();
      }
      ctx.restore();
    }

    function freeze(e, p) {
      ctx.translate(e.x, e.y);
      const r = 24 + ease(p) * 178;
      glow(0, 0, r, "#8055ed", (1 - p) * 0.54);
      for (let i = 0; i < count(8, 4); i++) {
        ctx.rotate(2.4);
        shard(r * 0.66, 0, 0, r * 0.27, 1.24, i % 2 ? lilac : gold);
        arc(r, 0.08, 0.44, gold, 1.42);
      }
    }

    function echo(e, p) {
      const here = e.voltIn, rewind = e.voltRewind;
      const q = ease(p), r = e.voltR * (here ? 2.72 - q * 1.79 : 0.92 + q * 0.97);
      ctx.translate(e.x, e.y);
      if (!here) {
        const img = fighterPortraits.get(e.voltPortrait);
        if (img?.complete && img.naturalWidth) {
          ctx.save();
          ctx.globalAlpha *= 0.54 * (1 - p);
          drawFighterPortrait(img, e.voltR);
          ctx.restore();
        }
        if (rewind) {
          const dx = e.voltX - e.x, dy = e.voltY - e.y, d = Math.hypot(dx, dy);
          ctx.save();
          ctx.rotate(Math.atan2(dy, dx));
          for (let i = 0; i < 3; i++) {
            const x = (q * 1.21 - 0.12 * i) * d;
            if (x < 0 || x > d) continue;
            for (const s of [-1, 1]) {
              shard(x - 6, s * 6, -s * 0.71, 10, 2.2, i === 0 ? white : gold);
              shard(x * 0.5, s * 10, 0, x * 0.5, 0.82, lilac);
            }
          }
          ctx.restore();
        }
      }
      ctx.rotate((here ? -1 : 1) * q);
      dial(r, p, 4, rewind ? gold : lilac, 2.2);
      for (const side of [-1, 1]) {
        wire(side * r, 0, side * r * 0.23, side * r * 0.91, 6, 1, phase() + side);
      }
    }

    // Folded violet planes open on the second, already resolved diagonal strike.
    function wing(r, k) {
      ctx.save();
      ctx.scale(r / 100, r / 100);
      ctx.rotate(0.23 * (1 - k) - 0.14);
      const g = ctx.createLinearGradient(0, 0, 100, -12);
      g.addColorStop(0, "#fff5ff");
      g.addColorStop(0.21, "#d494ff");
      g.addColorStop(0.53, "#7629df");
      g.addColorStop(0.81, "#391878");
      g.addColorStop(1, "#b065ff");
      for (let i = 0; i < 4; i++) {
        const x = 102 - i * 8, y = -62 + i * (14 + 14 * k), h = -16 + 8 * i;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(32, h - 9, x * 0.76, y * 0.27, x, y);
        ctx.quadraticCurveTo(x - 7, y + 15 - i * 4, x * 0.7, y * 0.59 + 7);
        ctx.lineTo(x * 0.78, y * 0.69 + 4);
        ctx.quadraticCurveTo(49, h + 16, 0, 4);
        ctx.fillStyle = g;
        ctx.fill();
        stroke(lilac, 0.75);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(23, h, x * 0.79, y * 0.39, x, y);
        ctx.bezierCurveTo(x * 0.8, y * 0.42 + 6, 28, h + 7, 0, 0);
        ctx.fillStyle = i % 2 ? "#d377ff" : "#f0beff";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.bezierCurveTo(16, -17, 58, -17, 73, -50);
      ctx.quadraticCurveTo(71, -31, 47, -11);
      ctx.quadraticCurveTo(31, -4, 0, 1);
      ctx.fillStyle = g;
      ctx.fill();
      stroke("#f6deff", 0.99);
      ctx.restore();
    }

    function finish(e, p) {
      const second = e.mirror, len = ARENA_SIZE / Math.SQRT2;
      const d = CELL_SIZE * 1.05, k = ease(p * 2.68), swell = Math.sin(pi * ease(p));
      ctx.translate(e.x, e.y);
      if (second) {
        const scale = d * (2.2 + 3.23 * k);
        glow(0, 0, scale * 1.42, "#5216a2", 0.84);
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.scale(s, 1);
          wing(scale, k);
          ctx.restore();
        }
        shard(0, 0, pi / 2, scale * 0.85, d * 0.37, ice);
        shard(0, 0, pi / 2, scale, d * 0.13, white);
        sparks(scale * 1.02, p, count(24, 12), 1.18);
      }
      ctx.rotate(e.angle);
      const field = ctx.createLinearGradient(0, -2 * d, 0, 2 * d);
      field.addColorStop(0, "rgba(52,24,171,0)");
      field.addColorStop(0.5, second ? "rgba(158,71,255,0.81)" : "rgba(28,137,255,0.76)");
      field.addColorStop(1, "rgba(52,24,171,0)");
      ctx.fillStyle = field;
      ctx.fillRect(-len, -2 * d, 2 * len, 4 * d);
      const w = d * (0.21 + 0.37 * swell);
      shard(0, 0, 0, len, w * 1.43, second ? "#b354fc" : "#54d5ff");
      shard(0, 0, 0, len, w * 1.07, white);
      shard(0, 0, 0, len, w * 0.67, second ? "#331557" : "#0d3674");
      shard(0, 0, 0, len, w * 0.26, white);
      for (const s of [-1, 1]) {
        const y = s * w;
        wire(-len * 0.92, y, len * 0.92, y, d * 0.49, 1.26, phase() + s, second ? violet : "#5fa3ff");
        shard(0, 0, s * 0.072 * (1 - p), len * 0.93, 1.42, s > 0 ? ice : lilac);
      }
      for (let i = 0; i < count(24, 12); ++i) {
        const x = ((i * 0.618 + p * 0.16) % 1 - 0.5) * len * 1.76;
        const y = (i % 2 ? 1 : -1) * (0.37 + (i % 5) * 0.24 + p) * d;
        shard(x, y, 0.14 * pulse(i), 6 + i % 5 * 6, 0.74 + i % 3 * 0.46, i % 3 ? white : ice);
      }
      star(len * (2 * ease(p * 1.27) - 1), 0, 0, d * 1.94);
    }

    function impact(e, p) {
      ctx.translate(e.x, e.y);
      sparks(54, p, count(11, 6), e.angle);
      star(0, 0, e.angle, 42 * (1 - p) ** 2);
    }

    const layers = { shield, bolt, landing, stun, dash, scythe, freeze, echo, finish, impact };
    function draw(e, p, behind) {
      const foreground = e.voltFx === "impact" || e.voltFx === "stun";
      if (behind === foreground) return;
      ctx.save();
      ctx.globalAlpha = 1 - p * p;
      layers[e.voltFx](e, p);
      ctx.restore();
    }

    return { draw, arrow, cable, charge, mote, mantle, trail, stopped };
  })();

  function drawConductiveHooks() {
    for (const fighter of getActiveFighters()) {
      const hook = fighter.conductive?.hook;
      if (hook && fighter.hp > 0) voltVfx.cable(fighter, hook);
    }
  }

  function drawConductiveWeapon(fighter, radius, t) {
    const combat = fighter.conductive;
    if (combat.phase === "surge") {
      drawAbyssScythe(fighter, radius, t);
      return;
    }

    const shield = combat.weapon === "shield";
    const weapon = weaponPortraits.get(shield ? "10" : "10:ranged");
    if (!weapon?.complete || !weapon.naturalWidth) return;
    const size = shield ? radius * 1.9 : radius * 2.4;
    const width = size * weapon.naturalWidth / weapon.naturalHeight;
    const aim = combat.phase === "loading" ? conductiveShotAngle(fighter) : combat.aim;
    ctx.save();
    ctx.rotate(aim - clamp(fighter.tilt, -0.13, 0.13));
    ctx.translate(radius * (shield ? 1.12 : 1.45), 0);
    ctx.shadowColor = "#b36bff";
    ctx.shadowBlur = combat.phase === "loading" ? 21 : 6;
    ctx.drawImage(weapon, -width / 2, -size / 2, width, size);
    if (combat.phase === "loading") voltVfx.charge(fighter, width, radius);
    ctx.restore();
  }

  function drawProjectiles() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    projectiles.forEach((projectile) => {
      if (projectile.kind === "brantShot") {
        brantVfx.shot(projectile);
        return;
      }
      if (projectile.kind === "conductiveArrow") {
        voltVfx.arrow(projectile);
        return;
      }
      if (projectile.kind === "heartWheel") {
        heartVfx.wheel(projectile);
        return;
      }
      if (projectile.kind === "fireball") {
        ankoVfx.shot(projectile);
        return;
      }
      ctx.shadowColor = projectile.color;
      ctx.shadowBlur = 16;
      const gradient = ctx.createRadialGradient(
        projectile.x - projectile.r * 0.3,
        projectile.y - projectile.r * 0.3,
        1,
        projectile.x,
        projectile.y,
        projectile.r * 1.3
      );
      gradient.addColorStop(0, "#fff7c9");
      gradient.addColorStop(0.55, projectile.color);
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, projectile.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.beginPath();
      ctx.arc(projectile.x - 2, projectile.y - 2, projectile.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawEffects(front) {
    effects.forEach((effect) => {
      if (effect.type === "aemeath") {
        drawAemeathEffect(effect, front);
        return;
      }
      const alpha = clamp(effect.life / effect.maxLife, 0, 1);
      if (heartVfx.event(effect, 1 - alpha, front)) return;
      // The current charge owns its visuals. A cancelled charge must not leave a stray ring.
      if (effect.type === "windCharge") return;
      if (cantarellaVfx.ring(effect, 1 - alpha, front)) return;
      if (effect.vnFx) {
        verinaVfx.draw(effect, 1 - alpha, front);
        return;
      }
      if (effect.jhFx) {
        if (front && effect.jhFx !== "guide") jinhsiVfx.draw(effect, 1 - alpha);
        return;
      }
      if (effect.brFx) {
        if (front) brantVfx.draw(effect, 1 - alpha);
        return;
      }
      if (effect.jxFx) {
        if (front) jianxinVfx.draw(effect, 1 - alpha);
        return;
      }
      if (effect.voltFx) {
        voltVfx.draw(effect, 1 - alpha, front);
        return;
      }
      if (effect.aeroFx) {
        aeroVfx.draw(effect, 1 - alpha, front);
        return;
      }
      // Keep the large silhouettes behind portraits, except for the thin thrust flash.
      if (effect.havocFx || effect.type === "abyssBurst") {
        if (front || effect.havocFx === "thrust") {
          ctx.save();
          ctx.globalAlpha = 1 - Math.pow(1 - alpha, 2);
          if (front) havocVfx[effect.havocFx || "burst"](effect, 1 - alpha);
          else havocVfx.flash(effect, 1 - alpha);
          ctx.restore();
        }
        return;
      }
      const kakarotSweep = effect.type === "sweep" && effect.fighter?.template.id === "kakarot-test";
      const isFront = Boolean(effect.spectroFx) || Boolean(effect.ankoFx) || kakarotSweep || Boolean(effect.kakarotFx) || ["impact", "lightning", "deathSentenceLightning", "shield", "jellySlash", "dreamBreak", "ankoFireExplosion", "blackFlameShockwave"].includes(effect.type);
      if (isFront !== front) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (effect.spectroFx) {
        spectroVfx.draw(effect, 1 - alpha);
      } else if (effect.ankoFx === "awaken") {
        ankoVfx.awaken(effect, 1 - alpha);
      } else if (effect.ankoFx === "muzzle") {
        ankoVfx.muzzle(effect, 1 - alpha);
      } else if (effect.kakarotFx) {
        kakarotVfx.ring(effect, 1 - alpha);
      } else if (effect.type === "ring") {
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = Math.max(0.5, effect.width * alpha);
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (effect.type === "impact") {
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = colorWithAlpha("#ffffff", alpha * 0.28);
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * (1.4 - alpha * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i += 1) {
          const angle = (i / 8) * Math.PI * 2;
          const inner = effect.radius * 0.25;
          const outer = effect.radius * (0.8 + (1 - alpha) * 0.5);
          ctx.beginPath();
          ctx.moveTo(effect.x + Math.cos(angle) * inner, effect.y + Math.sin(angle) * inner);
          ctx.lineTo(effect.x + Math.cos(angle) * outer, effect.y + Math.sin(angle) * outer);
          ctx.stroke();
        }
      } else if (effect.type === "blackFlameShockwave") {
        ankoVfx.slam(effect, 1 - alpha);
      } else if (effect.type === "deathSentenceLightning") {
        kakarotVfx.death(effect, 1 - alpha);
      } else if (effect.type === "lightning") {
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 24;
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = 5 * alpha;
        ctx.beginPath();
        effect.points.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (effect.type === "ankoFireExplosion") {
        ankoVfx.explosion(effect, 1 - alpha);
      } else if (effect.type === "fire") {
        ctx.globalCompositeOperation = "lighter";
        const gradient = ctx.createRadialGradient(effect.x, effect.y, 2, effect.x, effect.y, effect.radius);
        gradient.addColorStop(0, "rgba(255,240,190,0.85)");
        gradient.addColorStop(0.25, colorWithAlpha(effect.color, 0.55));
        gradient.addColorStop(1, colorWithAlpha(effect.color, 0));
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (effect.type === "fireBlast") {
        const progress = 1 - alpha;
        const radius = effect.radius * (0.55 + progress * 0.45);
        ctx.globalCompositeOperation = "lighter";
        const blast = ctx.createRadialGradient(effect.x, effect.y, 2, effect.x, effect.y, radius);
        blast.addColorStop(0, colorWithAlpha("#fff1c7", alpha * 0.62));
        blast.addColorStop(0.48, colorWithAlpha(effect.color, alpha * 0.28));
        blast.addColorStop(1, colorWithAlpha(effect.color, 0));
        ctx.fillStyle = blast;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = colorWithAlpha(effect.color, alpha * 0.72);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (effect.type === "timeFlash") {
        const expansion = (1 - alpha) * ARENA_SIZE * 0.72;
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = colorWithAlpha(effect.color, alpha * 0.26);
        ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
        const flare = ctx.createRadialGradient(effect.x, effect.y, 1, effect.x, effect.y, 170 + expansion);
        flare.addColorStop(0, colorWithAlpha(effect.color === "#ffd76b" ? "#fff7c2" : "#f0dcff", alpha * 0.92));
        flare.addColorStop(0.2, colorWithAlpha(effect.color, alpha * 0.48));
        flare.addColorStop(1, colorWithAlpha(effect.color, 0));
        ctx.fillStyle = flare;
        ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
        ctx.strokeStyle = colorWithAlpha(effect.color, alpha * 0.7);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 20 + expansion, 0, Math.PI * 2);
        ctx.stroke();
      } else if (effect.type === "aeroSlash") {
        if (!effect.fighter) return;
        const progress = 1 - alpha;
        const slashImage = aeroEffectPortraits.get("slash");
        const sweep = Math.sin(progress * Math.PI);
        if (effect.fighter.conductive) ctx.filter = "hue-rotate(120deg)";
        ctx.translate(effect.x ?? ARENA_SIZE / 2, effect.y ?? ARENA_SIZE / 2);
        ctx.rotate(effect.angle);
        ctx.scale(1, effect.mirror ? -1 : 1);
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowColor = "#72efb5";
        ctx.shadowBlur = 28;

        const lineLength = ARENA_SIZE * 0.68;
        const lineGradient = ctx.createLinearGradient(-lineLength, 0, lineLength, 0);
        lineGradient.addColorStop(0, "rgba(114,239,181,0)");
        lineGradient.addColorStop(0.16, `rgba(114,239,181,${alpha * 0.56})`);
        lineGradient.addColorStop(0.5, `rgba(240,255,248,${alpha * 0.92})`);
        lineGradient.addColorStop(0.84, `rgba(114,239,181,${alpha * 0.56})`);
        lineGradient.addColorStop(1, "rgba(114,239,181,0)");
        ctx.strokeStyle = lineGradient;
        ctx.lineWidth = 5 + sweep * 18;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-lineLength, 0);
        ctx.lineTo(lineLength, 0);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.72})`;
        ctx.lineWidth = 1.5 + sweep * 3;
        ctx.stroke();

        if (slashImage?.complete && slashImage.naturalWidth > 0) {
          const imageWidth = ARENA_SIZE * 0.92;
          const imageHeight = imageWidth * (slashImage.naturalHeight / slashImage.naturalWidth);
          ctx.globalAlpha = alpha * 0.82;
          ctx.translate(0, effect.mirror ? -36 : 36);
          ctx.rotate((effect.mirror ? -1 : 1) * progress * 0.13);
          ctx.drawImage(slashImage, -imageWidth / 2, -imageHeight / 2, imageWidth, imageHeight);
        }
      } else if (effect.type === "aeroHit") {
        if (effect.color !== "#72efb5") ctx.filter = "hue-rotate(120deg)";
        const progress = 1 - alpha;
        const slashImage = aeroEffectPortraits.get("slash");
        ctx.translate(effect.x, effect.y);
        ctx.rotate(effect.angle + 0.8 + progress * 0.55);
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 12;
        if (slashImage?.complete && slashImage.naturalWidth > 0) {
          const size = 44 + progress * 28;
          const height = size * (slashImage.naturalHeight / slashImage.naturalWidth);
          ctx.globalAlpha = alpha * 0.76;
          ctx.drawImage(slashImage, -size / 2, -height / 2, size, height);
        }
        ctx.strokeStyle = colorWithAlpha("#eafff5", alpha * 0.72);
        ctx.lineWidth = 2;
        for (let ray = 0; ray < 6; ray += 1) {
          const angle = ray / 6 * Math.PI * 2 + progress * 0.5;
          const inner = 7 + progress * 10;
          const outer = 22 + progress * 28;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
          ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
          ctx.stroke();
        }
      } else if (effect.type === "abyssSlash") {
        const fighter = effect.fighter;
        const progress = 1 - alpha;
        const startAngle = effect.angle - Math.PI * 0.82;
        const sweepAngle = Math.PI * 1.64 * progress;
        ctx.translate(fighter.x, fighter.y);
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = colorWithAlpha("#c36fff", 0.88);
        ctx.lineWidth = 13 * alpha;
        ctx.shadowColor = "#a73fff";
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.arc(0, 0, effect.radius * 0.84, startAngle, startAngle + sweepAngle);
        ctx.stroke();
        ctx.strokeStyle = colorWithAlpha("#efc8ff", 0.72);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, effect.radius * 0.95, startAngle, startAngle + sweepAngle);
        ctx.stroke();
      } else if (effect.type === "shieldBreak") {
        const progress = 1 - alpha;
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = colorWithAlpha(effect.color, alpha);
        ctx.lineWidth = 4;
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 20;
        for (let i = 0; i < 12; i += 1) {
          const angle = (i / 12) * Math.PI * 2;
          const inner = effect.radius * (0.8 + progress * 0.2);
          const outer = effect.radius * (1.2 + progress * 1.55);
          ctx.beginPath();
          ctx.moveTo(effect.x + Math.cos(angle) * inner, effect.y + Math.sin(angle) * inner);
          ctx.lineTo(effect.x + Math.cos(angle) * outer, effect.y + Math.sin(angle) * outer);
          ctx.stroke();
        }
      } else if (effect.type === "jellySlash") {
        cantarellaVfx.slash(effect, 1 - alpha);
      } else if (effect.type === "dreamBreak") {
        cantarellaVfx.shatter(effect, 1 - alpha);
        for (let i = 0; i < 3; i += 1) {
          const angle = (1 - alpha) * 0.8 + i * Math.PI * 2 / 3;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, effect.radius + (1 - alpha) * 35, angle, angle + alpha * 1.25);
          ctx.stroke();
        }
      } else if (effect.type === "shield") {
        if (!effect.fighter) return;
        if (effect.fighter.template.id === "04") {
          const shieldRing = ctx.createLinearGradient(
            effect.fighter.x - effect.fighter.r,
            effect.fighter.y,
            effect.fighter.x + effect.fighter.r,
            effect.fighter.y
          );
          shieldRing.addColorStop(0, "#74366f");
          shieldRing.addColorStop(0.55, "#b25b98");
          shieldRing.addColorStop(1, "#efa0aa");
          ctx.strokeStyle = shieldRing;
          ctx.shadowColor = "#b25b98";
        } else {
          ctx.strokeStyle = effect.color;
          ctx.shadowColor = effect.color;
        }
        ctx.lineWidth = 3;
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(effect.fighter.x, effect.fighter.y, effect.fighter.r + 14 + (1 - alpha) * 40, 0, Math.PI * 2);
        ctx.stroke();
      } else if (effect.type === "magnet") {
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = colorWithAlpha(effect.color, 0.7);
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i += 1) {
          const offset = i * 9;
          ctx.beginPath();
          ctx.moveTo(effect.from.x + offset, effect.from.y);
          ctx.quadraticCurveTo(
            (effect.from.x + effect.to.x) / 2 + Math.sin(visualTime * 9 + i) * 20,
            (effect.from.y + effect.to.y) / 2 + Math.cos(visualTime * 8 + i) * 20,
            effect.to.x + offset,
            effect.to.y
          );
          ctx.stroke();
        }
      } else if (kakarotSweep) {
        kakarotVfx.sweep(effect, 1 - alpha);
      } else if (effect.type === "sweep") {
        if (!effect.fighter) return;
        const progress = 1 - alpha;
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + Math.PI * 2 * progress;
        ctx.translate(effect.fighter.x, effect.fighter.y);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(1, alpha * 1.3);
        ctx.strokeStyle = colorWithAlpha(effect.color, 0.95);
        ctx.lineWidth = effect.empowered ? 16 : 10;
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 34;
        ctx.beginPath();
        ctx.arc(0, 0, effect.range * 0.84, startAngle, endAngle);
        ctx.stroke();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = colorWithAlpha("#ffffff", 0.92);
        ctx.beginPath();
        ctx.moveTo(Math.cos(endAngle) * 8, Math.sin(endAngle) * 8);
        ctx.lineTo(Math.cos(endAngle) * effect.range * 0.9, Math.sin(endAngle) * effect.range * 0.9);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.18;
        ctx.strokeStyle = colorWithAlpha(effect.color, 0.85);
        ctx.lineWidth = effect.empowered ? 22 : 14;
        ctx.beginPath();
        ctx.arc(0, 0, effect.range * 0.72, startAngle, endAngle);
        ctx.stroke();
      } else if (effect.type === "thrust") {
        const fighter = effect.fighter;
        const travel = Math.sin((1 - alpha) * Math.PI) * effect.range;
        const endX = fighter.x + Math.cos(effect.angle) * travel;
        const endY = fighter.y + Math.sin(effect.angle) * travel;
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = colorWithAlpha(effect.color, alpha * 0.9);
        ctx.lineWidth = 8 * alpha;
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.moveTo(fighter.x, fighter.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.strokeStyle = colorWithAlpha("#ffffff", alpha * 0.75);
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (effect.type === "blackSlam") {
        const portrait = summonPortraits.get("black-sheep");
        if (!portrait?.complete) return;
        const progress = 1 - alpha;
        const height = CELL_SIZE * 4.4;
        const width = height * (portrait.naturalWidth / portrait.naturalHeight);
        const dropY = effect.y - 145 * Math.pow(1 - Math.min(1, progress * 1.55), 2);
        ctx.globalAlpha = Math.min(1, alpha * 1.8);
        ctx.shadowColor = "#d5dbe4";
        ctx.shadowBlur = 20;
        ctx.drawImage(portrait, effect.x - width / 2, dropY - height, width, height);
        ctx.shadowBlur = 0;
        if (progress > 0.55) {
          ctx.strokeStyle = "rgba(220,226,236,0.7)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(effect.x, effect.y, CELL_SIZE * 1.7, CELL_SIZE * 0.52, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    });
  }

  function drawFloatingTexts() {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    floatingTexts.forEach((text) => {
      if (heartVfx.labels.has(text.color)) {
        heartVfx.label(text);
        return;
      }
      const alpha = clamp(text.life / text.maxLife, 0, 1);
      ctx.globalAlpha = Math.min(1, alpha * 1.4);
      if (cantarellaVfx.labels.has(text.color)) {
        cantarellaVfx.label(text, alpha);
        return;
      }
      ctx.fillStyle = text.color;
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 7;
      ctx.font = `900 ${text.text.length > 4 ? 13 : 21}px 'Trebuchet MS'`;
      if ((text.color === "#ffe39a" || text.color === "#ffe89a" || text.color === "#ffe48d") && text.text.startsWith("−")) {
        const x = text.x + text.drift * (1 - alpha);
        const y = Math.max(13, text.y - 8);
        ctx.save();
        ctx.strokeStyle = "#0c2639";
        ctx.lineWidth = 3.5;
        ctx.lineJoin = "round";
        ctx.strokeText(text.text, x, y);
        ctx.fillStyle = "#fff2b8";
        ctx.fillText(text.text, x, y);
        ctx.restore();
      } else if (text.vnLabel) {
        verinaVfx.label(text, alpha);
      } else if (text.brLabel) {
        brantVfx.label(text, alpha);
      } else if (text.jxLabel) {
        const x = text.x + text.drift * (1 - alpha);
        const y = Math.max(12, text.y - (text.text.endsWith(" 护盾") ? 21 : 8));
        ctx.strokeStyle = "#092d32";
        ctx.lineWidth = 2.6;
        ctx.strokeText(text.text, x, y);
        ctx.fillStyle = text.color === "#ff9b9b" ? "#ffb2a6" : "#c5ffe4";
        ctx.fillText(text.text, x, y);
      } else if (text.color === "#bc83ff" || text.color === "#e5c0ff") {
        const x = text.x + text.drift * (1 - alpha);
        const y = text.text === "千声回溯" ? Math.max(14, text.y - 28) : text.y;
        ctx.strokeStyle = "#271443";
        ctx.lineWidth = 2.65;
        ctx.strokeText(text.text, x, y);
        ctx.fillStyle = text.text === "千声回溯" ? "#ffe5a2" : "#ebccff";
        ctx.fillText(text.text, x, y);
      } else if (text.color === "#72efb5" || text.color === "#a8ffdc") {
        const wind = text.text.endsWith(" 风息");
        const x = text.x + text.drift * (1 - alpha);
        const y = wind ? Math.max(12, text.y - 31) : text.y;
        ctx.strokeStyle = "#083236";
        ctx.lineWidth = 2.55;
        ctx.strokeText(text.text, x, y);
        ctx.fillStyle = wind ? "#96ffca" : "#bdfff0";
        ctx.fillText(text.text, x, y);
      } else if (text.color === "#c878ff") {
        ctx.strokeStyle = "#2c103e";
        ctx.lineWidth = 2.5;
        ctx.strokeText(text.text, text.x + text.drift * (1 - alpha), text.y);
        ctx.fillStyle = "#edcaff";
        ctx.fillText(text.text, text.x + text.drift * (1 - alpha), text.y);
      } else if (text.color === "#d9a3ff" && text.text.startsWith("+")) {
        ctx.font = "900 17px 'Trebuchet MS', sans-serif";
        ctx.fillText(text.text, text.x + text.drift * (1 - alpha), Math.max(12, text.y - 29));
      } else if (text.text === "普攻强化" && text.color === "#ffd76b") {
        ctx.font = "900 13px 'Trebuchet MS', sans-serif";
        ctx.fillText(text.text, text.x + text.drift * (1 - alpha), Math.max(12, text.y - 30));
      } else {
        ctx.fillText(text.text, text.x + text.drift * (1 - alpha), text.y);
      }
    });
    ctx.restore();
  }

  function colorWithAlpha(hex, alpha) {
    const safeHex = String(hex).replace("#", "");
    if (safeHex.length !== 6) return `rgba(255,255,255,${alpha})`;
    const value = Number.parseInt(safeHex, 16);
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function lightenColor(hex) {
    const safeHex = String(hex).replace("#", "");
    const value = Number.parseInt(safeHex, 16);
    const r = Math.min(255, ((value >> 16) & 255) + 74);
    const g = Math.min(255, ((value >> 8) & 255) + 74);
    const b = Math.min(255, (value & 255) + 74);
    return `rgb(${r},${g},${b})`;
  }

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      audioContext = new AudioCtor();
    }
    if (!audioMixNode) {
      audioMixNode = audioContext.createGain();
      audioMixNode.gain.value = 1;
      audioMixNode.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") void audioContext.resume().catch(() => {});
    return audioContext;
  }

  async function createReplayAudioTimeline() {
    if (!soundEnabled) return null;
    const context = ensureAudio();
    if (!context || !audioMixNode) return null;
    if (context.state !== "running") {
      let timeout;
      try {
        await Promise.race([
          context.resume(),
          new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("Audio clock did not start")), 3000); })
        ]);
      } finally {
        clearTimeout(timeout);
      }
    }
    if (!soundEnabled) return null;
    const destination = context.createMediaStreamDestination();
    // Feed silent samples from the first frame, including gaps between voices and effects.
    const silence = context.createConstantSource();
    silence.offset.value = 0;
    silence.connect(destination);
    silence.start();
    audioMixNode.connect(destination);
    return { destination, silence, stream: destination.stream };
  }

  function releaseReplayAudioTimeline(timeline) {
    if (!timeline || timeline.silence === null) return;
    timeline.silence.stop();
    timeline.silence.disconnect();
    timeline.silence = null;
    audioMixNode.disconnect(timeline.destination);
    timeline.stream.getTracks().forEach((track) => track.stop());
  }

  function playBladeNoise(audio, now, fromHz, toHz, duration, volume) {
    if (!bladeNoiseBuffer) {
      bladeNoiseBuffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.25), audio.sampleRate);
      const samples = bladeNoiseBuffer.getChannelData(0);
      // Keep the audio texture independent of the battle's random sequence.
      let seed = 12345;
      for (let i = 0; i < samples.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        samples[i] = seed / 2147483648 - 1;
      }
    }
    const source = audio.createBufferSource();
    source.buffer = bladeNoiseBuffer;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(fromHz, now);
    filter.frequency.exponentialRampToValueAtTime(toHz, now + duration);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter).connect(gain).connect(audioMixNode);
    source.start(now);
    source.stop(now + duration);
  }

  function playSound(name) {
    if (!soundEnabled) return;
    const audio = ensureAudio();
    if (!audio) return;
    const eventTime = audio.currentTime;
    const tone = (frequency, duration, type = "sine", volume = 0.035, endFrequency = frequency, delay = 0) => {
      const now = eventTime + delay;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(audioMixNode || audio.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    };

    if (name === "hit") {
      tone(random(80, 120), 0.08, "square", 0.026, 55);
      tone(random(220, 290), 0.045, "triangle", 0.018, 120);
    } else if (name === "shot") {
      tone(230, 0.09, "square", 0.018, 760);
    } else if (name === "sword") {
      tone(620, 0.16, "sawtooth", 0.022, 160);
    } else if (name === "windup") {
      tone(145, 0.28, "triangle", 0.024, 290);
    } else if (name === "thrust") {
      tone(420, 0.08, "square", 0.02, 980);
    } else if (name === "blade") {
      tone(680, 0.18, "triangle", 0.025, 1180);
    } else if (name === "aemeath-thrust") {
      playBladeNoise(audio, eventTime, 1700, 4500, 0.085, 0.068);
      tone(1640, 0.075, "triangle", 0.011, 1370, 0.016);
    } else if (name === "aemeath-slash") {
      playBladeNoise(audio, eventTime, 2350, 470, 0.18, 0.085);
      tone(340, 0.145, "triangle", 0.023, 115);
    } else if (name === "aemeath-wings") {
      tone(1350, 0.085, "sine", 0.018, 590);
      tone(760, 0.09, "triangle", 0.009, 390, 0.008);
    } else if (name === "aemeath-finish") {
      playBladeNoise(audio, eventTime, 1850, 260, 0.21, 0.095);
      tone(145, 0.34, "sine", 0.042, 48);
      tone(810, 0.24, "triangle", 0.018, 430, 0.014);
    } else if (name === "timeStop") {
      tone(110, 0.42, "sine", 0.032, 70);
      tone(880, 0.26, "triangle", 0.018, 220);
    } else if (name === "timeEnd") {
      tone(160, 0.18, "triangle", 0.02, 360);
    } else if (name === "abyss") {
      tone(90, 0.42, "sawtooth", 0.03, 42);
      tone(420, 0.24, "triangle", 0.02, 92);
    } else if (name === "tick") {
      tone(440, 0.06, "sine", 0.025, 400);
    } else if (name === "fight" || name === "round") {
      tone(name === "fight" ? 220 : 330, 0.16, "sawtooth", 0.025, name === "fight" ? 660 : 440);
    } else if (name === "lightning") {
      tone(880, 0.22, "sawtooth", 0.025, 110);
    } else if (name === "ice") {
      tone(620, 0.3, "sine", 0.03, 240);
    } else if (name === "fire") {
      tone(120, 0.28, "sawtooth", 0.028, 46);
    } else if (name === "shield") {
      tone(240, 0.1, "triangle", 0.024, 480);
      tone(360, 0.2, "sine", 0.018, 520);
    } else if (name === "shadow") {
      tone(540, 0.17, "triangle", 0.028, 90);
    } else if (name === "magnet") {
      tone(180, 0.28, "sine", 0.022, 420);
    } else if (name === "pickup" || name === "roundWin") {
      const delay = name === "roundWin" ? 0.1 : 0;
      if (name === "roundWin") tone(330, 0.1, "triangle", 0.03, 440);
      tone(520, 0.08, "sine", 0.025, 780, delay);
      tone(780, 0.1, "sine", 0.02, 1040, delay);
    } else if (name === "select") {
      tone(450, 0.045, "sine", 0.018, 580);
    } else if (name === "win") {
      [330, 440, 660].forEach((frequency, index) => tone(frequency, 0.18, "triangle", 0.03, frequency * 1.08, index * 0.11));
    } else if (name === "lose") {
      [330, 260, 190].forEach((frequency, index) => tone(frequency, 0.18, "triangle", 0.025, frequency * 0.87, index * 0.12));
    }
  }

  function setSound(enabled) {
    soundEnabled = enabled;
    if (audioMixNode) audioMixNode.gain.value = enabled ? 1 : 0;
    if (!enabled) cancelVoicePlayback(true);
    dom.soundButton.setAttribute("aria-pressed", String(enabled));
    dom.soundButton.setAttribute("aria-label", enabled ? "关闭音效" : "开启音效");
    if (enabled) {
      ensureAudio();
      playSound("select");
    }
  }

  function setArenaItemsEnabled(enabled) {
    arenaItemsEnabled = enabled;
    dom.itemToggle.setAttribute("aria-pressed", String(enabled));
    dom.itemToggle.setAttribute("aria-label", enabled ? "关闭赛场道具" : "开启赛场道具");
    dom.itemSwitchText.textContent = enabled ? "开启" : "关闭";
    dom.mobileItemToggle.setAttribute("aria-pressed", String(enabled));
    dom.mobileItemToggle.setAttribute("aria-label", enabled ? "关闭赛场道具" : "开启赛场道具");
    dom.mobileItemToggleText.textContent = enabled ? "道具开" : "道具关";
    dom.poolItems.classList.toggle("is-disabled", !enabled);
    if (!enabled) pickups = [];
    if (player && enemy) {
      addLog(enabled ? "赛场道具已开启。" : "赛场道具已关闭，本局不再生成道具。", "system");
      announce(enabled ? "赛场道具开启" : "赛场道具关闭", enabled ? "#8ce985" : "#8d93a3", 0.9);
    }
  }

  function changeGameSpeed(direction) {
    gameSpeedIndex = clamp(gameSpeedIndex + direction, 0, GAME_SPEEDS.length - 1);
    gameSpeed = GAME_SPEEDS[gameSpeedIndex];
    dom.gameSpeedText.textContent = `${gameSpeed}×`;
    dom.slowButton.disabled = gameSpeedIndex === 0;
    dom.fastButton.disabled = gameSpeedIndex === GAME_SPEEDS.length - 1;
    updateShowcaseTrainingSpeedUI();
    if (player && enemy && direction !== 0) announce(`播放速度 ${gameSpeed}×`, "#ffd84d", 0.7);
    if (direction !== 0) playSound("select");
  }

  function setRoundSeconds(value) {
    const parsed = Number.parseInt(value, 10);
    roundSeconds = clamp(Number.isFinite(parsed) ? parsed : DEFAULT_ROUND_SECONDS, 10, 300);
    dom.durationInput.value = String(roundSeconds);
    dom.footerSettings.textContent = `三局两胜 · 每局 ${roundSeconds} 秒`;
    if (state === "idle" || state === "matchEnd") {
      battleTimer = roundSeconds;
      dom.timerText.textContent = String(roundSeconds).padStart(2, "0");
    }
  }

  function setMapSize(value) {
    const selectedValue = String(value);
    const nextSize = selectedValue === "30" ? 30 : 20;
    const nextTheme = regionArenas.has(selectedValue) ? selectedValue : selectedValue === "arena20"
      ? "solaris"
      : selectedValue === "duel20"
        ? "duel"
        : "grid";
    const needsRestart = state === "playing"
      || state === "countdown"
      || state === "roundEnd";
    ARENA_THEME = nextTheme;
    MAP_SIZE = nextSize;
    CELL_SIZE = (ARENA_SIZE - MAP_PADDING * 2) / MAP_SIZE;
    dom.mapSelect.value = selectedValue;
    resizeCanvas(true);
    if (needsRestart && player && enemy) {
      syncArenaPoster();
      startMatch();
      const title = regionArenas.get(nextTheme)?.title;
      addLog(`地图切换为 ${title ? title + " · " : ""}${MAP_SIZE}×${MAP_SIZE} 格。`, "system");
    } else {
      preparePreview();
      showSelectOverlay();
    }
    playSound("select");
  }

  function buildArchiveList() {
    dom.archiveList.innerHTML = "";
    FIGHTERS.forEach((fighter) => {
      const visual = templateById(fighter.id);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "archive-item";
      button.dataset.fighterId = fighter.id;
      button.style.setProperty("--archive-color", fighter.color);
      button.innerHTML = `
        <span class="archive-avatar" aria-hidden="true">${visual.image ? `<img src="${visual.image}" alt="">` : fighter.symbol}</span>
        <span><strong>${fighter.name}</strong><small>${FIGHTER_DETAILS[fighter.id].role}</small></span>
      `;
      button.addEventListener("click", () => {
        archiveSelectedId = fighter.id;
        renderArchive();
      });
      dom.archiveList.appendChild(button);
    });
  }

  function renderArchive() {
    const fighter = templateById(archiveSelectedId);
    const detail = FIGHTER_DETAILS[fighter.id];
    dom.archiveList.querySelectorAll(".archive-item").forEach((button) => {
      const active = button.dataset.fighterId === fighter.id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    dom.archiveDetail.style.setProperty("--archive-color", fighter.color);
    dom.archiveDetail.innerHTML = `
      <div class="archive-hero">
        <div class="archive-hero-image" aria-hidden="true">${fighter.image ? `<img src="${fighter.image}" alt="">` : fighter.symbol}</div>
        <div>
          <span class="element-tag">${fighter.element}</span>
          <h3>${fighter.name}</h3>
          <p>${fighter.tagline}</p>
        </div>
      </div>
      <div class="archive-stats">
        <div class="archive-stat"><span>生命值</span><strong>${fighter.display.hp}</strong></div>
        <div class="archive-stat"><span>普通攻击</span><strong>${fighter.display.attack}</strong></div>
        <div class="archive-stat"><span>移动速度</span><strong>${fighter.display.speed}</strong></div>
        <div class="archive-stat"><span>攻击间隔</span><strong>${detail.interval}</strong></div>
      </div>
      <div class="archive-section">
        <h4>战斗定位</h4>
        <ul>
          <li>定位：${detail.role}</li>
          <li>攻击范围：${detail.range}</li>
          <li>属性：${fighter.element.split(" · ")[0]}</li>
        </ul>
      </div>
      <div class="archive-section">
        <h4>机制说明</h4>
        <ul>${detail.mechanics.map((mechanic) => `<li>${mechanic}</li>`).join("")}</ul>
      </div>
      <div class="archive-section">
        <h4>共鸣解放</h4>
        <ul><li>${fighter.ability}：${fighter.abilityDesc}</li></ul>
      </div>
    `;
  }

  function openArchive() {
    if (!dom.archiveList.childElementCount) buildArchiveList();
    archiveSelectedId = getConfigId();
    renderArchive();
    if (!dom.fighterArchive.open) dom.fighterArchive.showModal();
  }

  function buildShowcaseRoster() {
    dom.showcaseRoster.innerHTML = FIGHTERS.map((fighter, index) => {
      const visual = templateById(fighter.id);
      return `
        <button class="showcase-roster-card" type="button" data-showcase-id="${fighter.id}" style="--showcase-color:${fighter.color}">
          <span class="showcase-roster-number">${String(index + 1).padStart(2, "0")}</span>
          <span class="showcase-roster-avatar" aria-hidden="true">
            ${visual.image ? `<img src="${visual.image}" alt="">` : visual.symbol}
          </span>
          <span class="showcase-roster-copy">
            <strong>${fighter.name}</strong>
            <small>${fighter.element.split(" · ")[0]}</small>
          </span>
        </button>
      `;
    }).join("");
  }

  function setShowcaseSelection(id) {
    if (!FIGHTERS.some((fighter) => fighter.id === id)) return;
    showcaseSelectedId = id;
    renderShowcase();
  }

  function stepShowcase(direction) {
    const currentIndex = Math.max(0, FIGHTERS.findIndex((fighter) => fighter.id === showcaseSelectedId));
    const nextIndex = (currentIndex + direction + FIGHTERS.length) % FIGHTERS.length;
    setShowcaseSelection(FIGHTERS[nextIndex].id);
  }

  function renderShowcase(animate = true) {
    const fighter = templateById(showcaseSelectedId);
    const detail = FIGHTER_DETAILS[fighter.id];
    const index = Math.max(0, FIGHTERS.findIndex((item) => item.id === fighter.id));
    const demoLocked = state !== "idle" && state !== "matchEnd";
    const formButtons = WANDERER_FORM_IDS.has(fighter.id)
      ? `
        <div class="showcase-form-toggle" role="group" aria-label="${fighter.name}外观">
          <span>外观</span>
          <button type="button" data-showcase-gender="male" aria-pressed="${wandererForms[fighter.id] === "male"}">男</button>
          <button type="button" data-showcase-gender="female" aria-pressed="${wandererForms[fighter.id] === "female"}">女</button>
        </div>
      `
      : "";

    dom.showcaseIndex.textContent = `${String(index + 1).padStart(2, "0")} / ${String(FIGHTERS.length).padStart(2, "0")}`;
    dom.showcaseStage.style.setProperty("--showcase-color", fighter.color);
    dom.showcaseProfile.style.setProperty("--showcase-color", fighter.color);
    dom.showcaseStage.classList.remove("is-entering");
    dom.showcaseProfile.classList.remove("is-entering");
    if (animate) {
      void dom.showcaseStage.offsetWidth;
      dom.showcaseStage.classList.add("is-entering");
      dom.showcaseProfile.classList.add("is-entering");
    }
    dom.showcaseStage.innerHTML = `
      <span class="showcase-identity">ID ${fighter.id}</span>
      <div class="showcase-orbit showcase-orbit-a" aria-hidden="true"></div>
      <div class="showcase-orbit showcase-orbit-b" aria-hidden="true"></div>
      <div class="showcase-portrait">
        ${fighter.image ? `<img src="${fighter.image}" alt="${fighter.name}">` : `<span>${fighter.symbol}</span>`}
      </div>
      <div class="showcase-stage-copy">
        <span class="element-tag">${fighter.element}</span>
        <h3>${fighter.name}</h3>
        <p>${fighter.tagline}</p>
        ${formButtons}
        <button class="showcase-demo-launch" type="button" data-showcase-action="demo" ${demoLocked ? "disabled" : ""}>
          <span aria-hidden="true">▶</span>
          <b>实机演示</b>
          <small>${demoLocked ? "请先结束当前对局" : "无限生命木桩 · 动作实战"}</small>
        </button>
      </div>
    `;
    dom.showcaseProfile.innerHTML = `
      <div class="showcase-profile-head">
        <div>
          <span class="showcase-role">${detail.role}</span>
          <h4>${fighter.ability}</h4>
          <p>${fighter.abilityDesc}</p>
        </div>
        <span class="showcase-symbol" aria-hidden="true">${fighter.symbol}</span>
      </div>
      <div class="showcase-stat-grid">
        <div><span>生命</span><strong>${fighter.display.hp}</strong></div>
        <div><span>普通攻击</span><strong>${fighter.display.attack}</strong></div>
        <div><span>移动速度</span><strong>${fighter.display.speed}</strong></div>
        <div><span>攻击间隔</span><strong>${detail.interval}</strong></div>
      </div>
      <div class="showcase-range">
        <span>攻击范围</span>
        <strong>${detail.range}</strong>
      </div>
      <div class="showcase-mechanics">
        <h5>核心机制</h5>
        <ul>${detail.mechanics.map((mechanic) => `<li>${mechanic}</li>`).join("")}</ul>
      </div>
      <button class="showcase-archive-link" type="button" data-showcase-action="archive">
        查看完整角色档案 <span aria-hidden="true">→</span>
      </button>
    `;
    dom.showcaseRoster.querySelectorAll("[data-showcase-id]").forEach((button) => {
      const active = button.dataset.showcaseId === fighter.id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function openShowcase(fighterId = getConfigId()) {
    if (showcaseTrainingActive) finishShowcaseTraining(false);
    showcaseSelectedId = FIGHTERS.some((fighter) => fighter.id === fighterId) ? fighterId : getConfigId();
    buildShowcaseRoster();
    renderShowcase();
    if (dom.fighterArchive.open) dom.fighterArchive.close();
    if (!dom.fighterShowcase.open) dom.fighterShowcase.showModal();
  }

  function updateShowcaseTrainingAutoUI() {
    const button = dom.showcaseTrainingConsole.querySelector("[data-training-action='auto']");
    if (!button) return;
    button.classList.toggle("is-active", showcaseTrainingAuto);
    button.setAttribute("aria-pressed", String(showcaseTrainingAuto));
    button.querySelector("small").textContent = showcaseTrainingAuto ? "开" : "关";
  }

  function updateShowcaseTrainingSpeedUI() {
    if (!dom.showcaseTrainingSpeed) return;
    dom.showcaseTrainingSpeed.textContent = `${gameSpeed}×`;
    const slow = dom.showcaseTrainingConsole.querySelector("[data-training-action='slow']");
    const fast = dom.showcaseTrainingConsole.querySelector("[data-training-action='fast']");
    if (slow) slow.disabled = gameSpeedIndex === 0;
    if (fast) fast.disabled = gameSpeedIndex === GAME_SPEEDS.length - 1;
  }

  function updateShowcaseTrainingReadout(force = false) {
    if (!showcaseTrainingActive || !player) return;
    if (!force && showcaseTrainingReadoutClock < 0.12) return;
    showcaseTrainingReadoutClock = 0;
    const pilot = player.aemeath;
    if (pilot || force) {
      const down = pilot?.form === "down";
      const mech = pilot?.form === "mech";
      const busy = Boolean(pilot?.cast);
      const skillFull = pilot?.form === "human" && pilot.tier >= 4;
      dom.trainingAttack.disabled = down || busy || (mech && pilot.brake > 0);
      dom.trainingSkill.disabled = down || busy || skillFull;
      dom.trainingUltimate.disabled = down || (mech && (busy || pilot.finisherUsed));
      setHudText(dom.trainingAttack.querySelector("span"), pilot ? (mech ? "弧斩" : "刺击") : "普攻");
      setHudText(dom.trainingSkill.querySelector("span"), pilot ? (mech ? "光翼" : "过载") : "技能");
      setHudText(dom.trainingUltimate.querySelector("span"), pilot ? (mech ? "拉海洛大剑" : "阵亡复活") : liberationLabel(player.template));
    }
    const stateText = replayFighterStatus(player);
    dom.showcaseTrainingReadout.textContent = `木桩累计承伤 ${Math.round(showcaseTrainingDamage).toLocaleString("zh-CN")} · ${replaySpecialReadout(player)} · ${stateText}`;
  }

  function prepareShowcaseTrainingFighter() {
    const template = templateById(showcaseTrainingFighterId);
    loadBattleArtwork(template);
    resetBattleTransient();
    player = makeFighter(template, 0, {
      x: ARENA_SIZE / 2 - CELL_SIZE * 5.2,
      y: ARENA_SIZE / 2,
      vx: CELL_SIZE * Math.max(1, template.speed),
      vy: 0,
      attackClock: 0.2,
      abilityCooldown: 0,
      ultimateCooldown: 0,
      trainingInvulnerable: true
    });
    enemy = makeFighter(TRAINING_DUMMY_TEMPLATE, 1, {
      x: ARENA_SIZE / 2,
      y: ARENA_SIZE / 2,
      vx: 0,
      vy: 0,
      hp: Number.POSITIVE_INFINITY,
      maxHp: Number.POSITIVE_INFINITY,
      infiniteHealth: true,
      trainingDummy: true,
      attackClock: Number.POSITIVE_INFINITY
    });
    [player, enemy].forEach(spawnWhiteSheep);
    setupVerinaPlants();
    if (player.template.id === "sigrika") {
      // 演示模式直接给满符文，便于展示完整技能组。
      player.sigrikaRunes = player.template.sigrikaRuneTotal;
      player.sigrikaSunClock = player.template.sigrikaSunInterval;
    }
    showcaseTrainingClock = 0;
    showcaseTrainingAutoStep = 0;
    showcaseTrainingReadoutClock = 0;
    showcaseTrainingManualInput = false;
    Object.keys(touchDirection).forEach((direction) => {
      touchDirection[direction] = false;
    });
    state = "playing";
    manualPaused = false;
    battleTimer = roundSeconds;
    dom.gameOverlay.classList.add("is-hidden");
    dom.pauseOverlay.hidden = true;
    dom.liveBadge.classList.add("is-live");
    dom.statusDot.classList.add("live");
    dom.matchHead.hidden = false;
    dom.multiBoard.hidden = true;
    dom.battleStatus.textContent = "实机演示中";
    dom.showcaseTrainingName.textContent = `${template.name} · 实机演示`;
    dom.showcaseTrainingHint.textContent = window.matchMedia("(pointer: coarse)").matches
      ? "按住方向盘可接管移动，使用按钮演示攻击、技能与共鸣解放。"
      : "按住方向盘或使用方向键 / WASD 接管移动。木桩与演示团子都不会被击败。";
    if (player.aemeath) dom.showcaseTrainingHint.textContent = "使用过载积累格数，点击「阵亡复活」演示机兵形态。";
    dom.battleLog.innerHTML = "";
    addLog(`${template.name} 进入实机演示训练场。`, "system");
    addLog("共鸣木桩拥有无限生命，不会移动或反击。", "system");
    updateShowcaseTrainingReadout(true);
    updateHud(true);
  }

  function startShowcaseTraining() {
    if (showcaseTrainingActive) return;
    if (state !== "idle" && state !== "matchEnd") return;
    showcaseTrainingFighterId = showcaseSelectedId;
    showcaseTrainingActive = true;
    showcaseTrainingAuto = true;
    showcaseTrainingManualInput = false;
    showcaseTrainingDamage = 0;
    showcaseTrainingSavedSpeed = gameSpeed;
    showcaseTrainingSavedMode = mode;
    mode = "watch";
    gameSpeedIndex = 3;
    gameSpeed = 1;
    dom.gameSpeedText.textContent = "1×";
    document.body.classList.add("showcase-training-active");
    dom.showcaseTrainingConsole.hidden = false;
    dom.fighterShowcase.close();
    prepareShowcaseTrainingFighter();
    updateShowcaseTrainingAutoUI();
    updateShowcaseTrainingSpeedUI();
    announce(`${templateById(showcaseTrainingFighterId).name} · 实机演示`, templateById(showcaseTrainingFighterId).color, 1.2);
    playSound("round");
  }

  function finishShowcaseTraining(reopenShowcase = true) {
    if (!showcaseTrainingActive) return;
    const returnId = showcaseTrainingFighterId;
    showcaseTrainingActive = false;
    manualPaused = false;
    timeStopOwner = null;
    timeStopTimer = 0;
    state = "idle";
    Object.keys(keys).forEach((key) => {
      keys[key] = false;
    });
    Object.keys(touchDirection).forEach((direction) => {
      touchDirection[direction] = false;
    });
    showcaseTrainingManualInput = false;
    document.body.classList.remove("showcase-training-active");
    dom.showcaseTrainingConsole.hidden = true;
    dom.pauseOverlay.hidden = true;
    const restoredIndex = GAME_SPEEDS.indexOf(showcaseTrainingSavedSpeed);
    gameSpeedIndex = restoredIndex >= 0 ? restoredIndex : 3;
    gameSpeed = GAME_SPEEDS[gameSpeedIndex];
    mode = showcaseTrainingSavedMode;
    dom.gameSpeedText.textContent = `${gameSpeed}×`;
    dom.slowButton.disabled = gameSpeedIndex === 0;
    dom.fastButton.disabled = gameSpeedIndex === GAME_SPEEDS.length - 1;
    updateShowcaseTrainingSpeedUI();
    resetBattleTransient();
    preparePreview();
    dom.matchHead.hidden = mode === "multi";
    dom.multiBoard.hidden = mode !== "multi";
    showSelectOverlay();
    if (reopenShowcase) openShowcase(returnId);
  }

  function positionShowcaseTrainingTarget(rangeCells = 2.4) {
    if (!player || !enemy) return;
    const desiredDistance = clamp(rangeCells * CELL_SIZE, enemy.r + player.r + 12, CELL_SIZE * 8);
    const side = player.x <= enemy.x ? -1 : 1;
    player.x = clamp(enemy.x + side * desiredDistance, BOUNDARY + player.r, ARENA_SIZE - BOUNDARY - player.r);
    player.y = clamp(enemy.y + Math.sin(visualTime * 1.4) * CELL_SIZE * 0.8, BOUNDARY + player.r, ARENA_SIZE - BOUNDARY - player.r);
    player.vx = -side * getEffectiveMoveSpeed(player);
    player.vy = 0;
    player.knockback = null;
  }

  function triggerShowcaseTrainingBasic() {
    if (!showcaseTrainingActive || state !== "playing" || !player || !enemy) return;
    if (player.aemeath) {
      const pilot = player.aemeath;
      if (pilot.form === "down" || pilot.cast || pilot.brake > 0) return;
      player.attackClock = 0;
      positionShowcaseTrainingTarget(pilot.form === "mech" ? 4.9 : 2.7);
      if (beginAemeathAttack(player, enemy)) {
        dom.showcaseTrainingHint.textContent = pilot.form === "mech" ? "弧斩外缘留下印迹，2 秒后升起光墙。" : "刺击后光剑将在射程末端落下。";
      }
      updateShowcaseTrainingReadout(true);
      return;
    }
    if (player.aeroUltimateTimer > 0) {
      dom.showcaseTrainingHint.textContent = "飘渺无相期间锁定普攻。";
      return;
    }
    if (player.conductive && !["normal", "surge"].includes(player.conductive.phase)) {
      dom.showcaseTrainingHint.textContent = "千声翻涌的起手和终斩期间锁定普攻。";
      return;
    }
    showcaseTrainingAutoStep = Math.max(showcaseTrainingAutoStep, 1);
    showcaseTrainingClock = Math.max(showcaseTrainingClock, 1.2);
    player.attackClock = 0;
    player.stunned = 0;
    player.freeze = 0;
    player.vortexLockTimer = 0;
    if (player.template.attackType === "none") {
      dom.showcaseTrainingHint.textContent = `${player.template.name}没有普通攻击，已改用技能演示。`;
      triggerShowcaseTrainingSkill();
      return;
    }
    if (player.template.attackType === "summoner") {
      const sheep = summonUnits.find((unit) => unit.owner === player);
      if (sheep) launchWhiteSheepFireball(sheep, enemy);
      dom.showcaseTrainingHint.textContent = "白咩正在向木桩发射火球。";
      updateShowcaseTrainingReadout(true);
      return;
    }
    const meleeLike = ["melee", "thrust", "hybrid", "jinhsiSlash", "cantarellaUmbrella", "aeroBlade", "sigrikaFist"].includes(player.template.attackType)
      || player.abyssForm;
    if (meleeLike && distance(player, enemy) > Math.max(CELL_SIZE * 1.8, getAttackRangeCells(player) * CELL_SIZE * 0.82)) {
      positionShowcaseTrainingTarget(Math.max(1.65, getAttackRangeCells(player) * 0.78));
    }
    tryBasicAttack(player, enemy);
    dom.showcaseTrainingHint.textContent = `正在演示${player.template.name}的普通攻击。`;
    updateShowcaseTrainingReadout(true);
  }

  function ensureShowcaseTrainingVine() {
    if (!player || player.template.id !== "06") return;
    while (verinaPlants.filter((plant) => plant.owner === player).length < player.template.verinaSproutsForVine) {
      const index = verinaPlants.filter((plant) => plant.owner === player).length;
      spawnVerinaPlant(
        player,
        ARENA_SIZE / 2 + Math.cos(index * 1.7) * CELL_SIZE * 3.4,
        ARENA_SIZE / 2 + Math.sin(index * 1.7) * CELL_SIZE * 3.4,
        false
      );
    }
  }

  function triggerShowcaseTrainingSkill() {
    if (isCantarellaFeared(player)) return;
    if (!showcaseTrainingActive || state !== "playing" || !player || !enemy) return;
    if (player.aeroUltimateTimer > 0) {
      dom.showcaseTrainingHint.textContent = "飘渺无相期间锁定技能。";
      return;
    }
    if (player.conductive?.phase && player.conductive.phase !== "normal") {
      dom.showcaseTrainingHint.textContent = "千声翻涌期间锁定普通钩锁。";
      return;
    }
    showcaseTrainingAutoStep = Math.max(showcaseTrainingAutoStep, 2);
    showcaseTrainingClock = Math.max(showcaseTrainingClock, 4.6);
    player.stunned = 0;
    player.freeze = 0;
    player.vortexLockTimer = 0;
    let description = `正在演示${player.template.name}的核心技能。`;
    switch (player.template.id) {
      case "aemeath": {
        const pilot = player.aemeath;
        if (pilot.form === "down" || pilot.cast || (pilot.form === "human" && pilot.tier >= 4)) return;
        pilot.skillClock = 0;
        if (!beginAemeathSkill(player)) return;
        description = pilot.form === "mech" ? "六枚光翼依次瞄准并发射激光。" : `过载已积累 ${pilot.tier}/4 格。`;
        break;
      }
      case "kakarot-test":
        player.specialEnergy = 2;
        gainKakarotSpecialEnergy(player, enemy);
        player.deathSentenceClock = 0;
        triggerDeathSentence(player, enemy);
        description = "死告能量充满，锁定木桩并演示瞬身重击。";
        break;
      case "anko-test":
        if (!player.horned) {
          player.horned = true;
          player.flash = 1;
          announce(`${player.template.name} · 羊角形态`, "#ff9fc8", 1);
        }
        positionShowcaseTrainingTarget(1.65);
        tryStartBlackSheepSlam(player);
        description = "白咩持续火球压制，安可召唤黑咩砸击木桩。";
        break;
      case "01":
        gainWandererSpecialEnergy(player, enemy);
        gainWandererSpecialEnergy(player, enemy);
        gainWandererSpecialEnergy(player, enemy);
        description = "时序能量推进：强化普攻、回溯并生成时间乱流。";
        break;
      case "02":
        enterAbyssForm(player);
        player.abyssEnergy = 100;
        description = "暗涌拉满，切换为暗涌形态。";
        break;
      case "03":
        spawnWindField(player);
        description = "在脚下展开半径 8 格的牵引风场。";
        break;
      case "04":
        gainBrantSpecialEnergy(player, player.template.brantSpecialMax);
        description = "船锚能量充满，布兰特进入绳索巡航状态。";
        break;
      case "05":
        placeCantarellaCauldron(player);
        description = "炼药炉升温 10 秒后开始沸腾，每 3 秒在周围生成一只水母。";
        break;
      case "06":
        spawnVerinaPlant(player, player.x, player.y, false);
        description = "在演示团子脚下种下一颗治疗芽。";
        break;
      case "07":
        player.jinhsiSkillUnlocked = true;
        player.jinhsiEmpowered = true;
        beginJinhsiSkill(player);
        description = "逐光定界锁定木桩，光柱正在落下。";
        break;
      case "08":
        player.aeroWind = player.template.aeroWindMax;
        player.aeroWindUnlockTimer = 0;
        player.aeroDashTimer = 0;
        beginAeroAerialAttack(player);
        description = "风息充满，漂泊者升空演示两段全场斩击。";
        break;
      case "09":
        triggerHeartSkill(player);
        description = "随机释放一种心阵场地效果：翠竹环心、机枢天降或踏月归心。";
        break;
      case "10":
        if (!player.conductive.hook) {
          launchConductiveHook(player, Math.atan2(enemy.y - player.y, enemy.x - player.x));
        }
        description = "演示钩爪附着、持续电击与牵引落击。";
        break;
      case "sigrika":
        spawnSigrikaField(player, enemy);
        spawnSigrikaGiantRune(player, player.x, player.y + CELL_SIZE * 2);
        description = "演示链刃领域与巨型符文，站入符文可解析。";
        break;
      default:
        player.specialEnergy = Math.max(3, player.specialEnergy);
        break;
    }
    dom.showcaseTrainingHint.textContent = description;
    updateShowcaseTrainingReadout(true);
  }

  function triggerShowcaseTrainingUltimate() {
    if (isCantarellaFeared(player)) return;
    if (!showcaseTrainingActive || state !== "playing" || !player || !enemy) return;
    if (player.aeroUltimateTimer > 0) {
      dom.showcaseTrainingHint.textContent = "飘渺无相正在持续。";
      return;
    }
    if (player.conductive?.phase && player.conductive.phase !== "normal") {
      dom.showcaseTrainingHint.textContent = "千声翻涌正在演示。";
      return;
    }
    showcaseTrainingAutoStep = Math.max(showcaseTrainingAutoStep, 3);
    showcaseTrainingClock = Math.max(showcaseTrainingClock, 8.2);
    player.stunned = 0;
    player.freeze = 0;
    player.vortexLockTimer = 0;
    player.abilityCooldown = 0;
    player.ultimateCooldown = 0;
    let description = `正在演示${player.template.name}的${liberationLabel(player.template)}。`;
    if (player.aemeath) {
      const pilot = player.aemeath;
      if (pilot.form === "down") return;
      if (pilot.form === "human") {
        beginAemeathRebirth(player);
        description = "已模拟人形阵亡。5 秒后将在原地复活为机兵，并继承当前过载。";
      } else {
        if (pilot.cast || pilot.finisherUsed) return;
        pilot.sync = 100;
        if (!beginAemeathUltimate(player)) return;
        description = "训练场已补满同步率。2 秒后场地中央出现光圈，再过 0.7 秒拉海洛大剑落地。";
      }
    } else if (player.template.id === "kakarot-test") {
      player.overclock = 0;
      player.hp = Math.min(player.hp, player.template.ultimateThreshold - 1);
      description = `生命压低至阈值，${player.template.ability}将在下一帧自动开启。`;
    } else if (player.template.id === "anko-test") {
      player.hp = Math.min(player.hp, player.template.transformThreshold - 1);
      description = `生命压低至阈值，安可正在开启${player.template.ability}。`;
    } else {
      if (player.template.id === "02") {
        positionShowcaseTrainingTarget(3.8);
        if (!player.abyssForm) enterAbyssForm(player);
        player.abyssHitsTaken = player.template.ultimateHitsTaken;
      }
      if (player.template.id === "03") {
        player.hp = Math.max(player.hp, 600);
        player.shield = Math.max(player.shield, 300);
      }
      if (player.template.id === "05") {
        player.cantarellaJellyDeaths = Math.max(
          player.cantarellaJellyDeaths,
          player.template.jellyDeathsToUnlock
        );
      }
      if (player.template.id === "06") {
        player.hp = Math.max(player.hp, player.maxHp * 0.55);
        ensureShowcaseTrainingVine();
      }
      if (player.template.id === "07") {
        player.jinhsiUltimateUnlocked = true;
        player.jinhsiUltimatePhase = "idle";
        player.jinhsiAirborne = false;
      }
      if (player.template.id === "08") {
        player.aeroAirTimer = 0;
      }
      if (player.template.id === "sigrika") {
        player.sigrikaRunes = player.template.sigrikaRuneTotal;
        if (player.sigrikaAirborne) {
          player.sigrikaAirborne = false;
          player.sigrikaSunAssist = false;
        }
        positionShowcaseTrainingTarget(2.4);
        description = "符文已集齐，日灵庇佑开启后追击木桩，下一记踢击将大幅强化。";
      }
      if (player.conductive) player.hp = Math.min(player.hp, player.template.ultimateThreshold - 1);
      player.energy = 100;
      player.fullEnergyTime = 1.1;
      useAbility(player, enemy, { voicePlayed: true });
    }
    dom.showcaseTrainingHint.textContent = description;
    updateShowcaseTrainingReadout(true);
  }

  function updateShowcaseTraining(dt) {
    if (!showcaseTrainingActive || !player || !enemy || state !== "playing") return;
    if (enemy.trainingDummy) {
      const barrier = heartBarriers[0];
      enemy.x = barrier
        ? barrier.x - barrier.halfWidth - enemy.r - 24
        : ARENA_SIZE / 2;
      enemy.y = ARENA_SIZE / 2;
      enemy.vx = 0;
      enemy.vy = 0;
      enemy.knockback = null;
      enemy.hp = Number.POSITIVE_INFINITY;
      enemy.maxHp = Number.POSITIVE_INFINITY;
    }
    if (player.hp <= 0 && player.aemeath?.form !== "down") player.hp = 1;
    battleTimer = roundSeconds;
    showcaseTrainingClock += dt;
    showcaseTrainingReadoutClock += dt;
    if (showcaseTrainingAuto) {
      if (showcaseTrainingAutoStep === 0 && showcaseTrainingClock >= 1.2) {
        showcaseTrainingAutoStep = 1;
        triggerShowcaseTrainingBasic();
      } else if (showcaseTrainingAutoStep === 1 && showcaseTrainingClock >= 4.6) {
        showcaseTrainingAutoStep = 2;
        triggerShowcaseTrainingSkill();
      } else if (showcaseTrainingAutoStep === 2 && showcaseTrainingClock >= 8.2) {
        showcaseTrainingAutoStep = 3;
        triggerShowcaseTrainingUltimate();
      } else if (showcaseTrainingAutoStep === 3 && player.sigrikaSunAssist && showcaseTrainingClock >= 10.5) {
        triggerShowcaseTrainingBasic();
      } else if (showcaseTrainingAutoStep === 3 && showcaseTrainingClock >= 14
        && player.aeroUltimateTimer <= 0 && (!player.conductive || player.conductive.phase === "normal")
        && !player.sigrikaSunAssist) {
        showcaseTrainingClock = 0;
        showcaseTrainingAutoStep = 0;
        if (player.hp < player.maxHp * 0.3) player.hp = player.maxHp;
      }
    }
    updateShowcaseTrainingReadout();
  }

  const REPLAY_MIME_TYPES = [
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];
  const MP4_MIME_TYPES = [
    "video/mp4;codecs=avc1.64002A,mp4a.40.2",
    "video/mp4;codecs=avc1.4D402A,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4;codecs=avc1",
    "video/mp4"
  ];

  function replayRecordingSupported() {
    return typeof MediaRecorder !== "undefined" && typeof canvas.captureStream === "function";
  }

  function preferredReplayMimeType() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return "";
    const candidates = [...MP4_MIME_TYPES, ...REPLAY_MIME_TYPES];
    return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
  }

  function openReplayDatabase() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const request = indexedDB.open(REPLAY_DB_NAME, 1);
      request.addEventListener("upgradeneeded", () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(REPLAY_DB_STORE)) {
          database.createObjectStore(REPLAY_DB_STORE, { keyPath: "key" });
        }
      });
      request.addEventListener("success", () => resolve(request.result), { once: true });
      request.addEventListener("error", () => reject(request.error || new Error("Failed to open replay database")), { once: true });
    });
  }

  async function persistReplayRecord(record) {
    try {
      const database = await openReplayDatabase();
      await new Promise((resolve, reject) => {
        const transaction = database.transaction(REPLAY_DB_STORE, "readwrite");
        const store = transaction.objectStore(REPLAY_DB_STORE);
        store.put({
          key: String(record.id), id: record.id, size: record.size, mimeType: record.mimeType,
          extension: record.extension, createdAt: record.createdAt, meta: record.meta, blob: record.blob
        });
        // Serialized across tabs. Legacy keys are sequence numbers; newer keys start with epoch milliseconds.
        const keys = store.getAllKeys();
        keys.addEventListener("success", () => {
          const ordered = keys.result.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
          for (const key of ordered.slice(0, -REPLAY_LIMIT)) store.delete(key);
        });
        transaction.addEventListener("complete", resolve, { once: true });
        transaction.addEventListener("error", () => reject(transaction.error), { once: true });
        database.close();
      });
    } catch {
      replayStatusMessage = "浏览器禁止持久保存，本次页面关闭前仍可正常播放和下载。";
    }
  }

  function newestReplayFirst(a, b) {
    // Match the database key order when two tabs finish in the same millisecond.
    return b.createdAt - a.createdAt || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);
  }

  async function restoreReplayRecords() {
    if (!replayRecordingSupported()) return;
    try {
      const database = await openReplayDatabase();
      const rows = await new Promise((resolve, reject) => {
        const transaction = database.transaction(REPLAY_DB_STORE, "readonly");
        const request = transaction.objectStore(REPLAY_DB_STORE).getAll();
        request.addEventListener("success", () => resolve(request.result || []), { once: true });
        request.addEventListener("error", () => reject(request.error), { once: true });
        database.close();
      });
      const existingIds = new Set(replayRecords.map((record) => record.id));
      rows
        .sort(newestReplayFirst)
        .slice(0, REPLAY_LIMIT)
        .forEach((row) => {
          if (existingIds.has(row.id) || !(row.blob instanceof Blob)) return;
          replayRecords.push({
            id: row.id,
            blob: row.blob,
            size: row.size,
            mimeType: row.mimeType,
            extension: row.extension,
            createdAt: row.createdAt,
            meta: row.meta
          });
        });
      replayRecords.sort(newestReplayFirst);
      for (const removed of replayRecords.splice(REPLAY_LIMIT)) {
        if (removed.url) URL.revokeObjectURL(removed.url);
      }
      if (!selectedReplayId && replayRecords.length) selectedReplayId = replayRecords[0].id;
      updateReplayButton();
      renderReplayList();
    } catch {
      replayStatusMessage = "浏览器未开放回放存储，本页对局结束后仍会自动收录。";
      renderReplayList();
    }
  }

  function formatReplaySize(bytes) {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function replayRecordTitle(record) {
    if (record.meta.mode === "multi") return "多团混战";
    if (record.meta.mode === "video") return `录视频模式 · 第 ${record.meta.round} 局`;
    return `第 ${record.meta.round} 局`;
  }

  function replayRecordMatchup(record) {
    if (record.meta.mode === "multi") {
      return record.meta.fighters?.join(" · ") || `${record.meta.fighterCount || 2} 团混战`;
    }
    return `${record.meta.leftName} vs ${record.meta.rightName}`;
  }

  function updateReplayButton() {
    const supported = replayRecordingSupported();
    const recording = Boolean(activeReplaySession);
    dom.replayCount.textContent = supported ? (recording ? "●" : String(replayRecords.length)) : "×";
    dom.replayCount.hidden = supported && !recording && replayRecords.length === 0;
    dom.replayButton.classList.toggle("is-unsupported", !supported);
    dom.replayButton.classList.toggle("is-recording", recording);
    dom.replayButton.setAttribute(
      "aria-label",
      recording
        ? `正在录制${activeReplaySession.meta.label}，已保存 ${replayRecords.length} 局回放`
        : !autoReplayEnabled
          ? `对局回放，自动录制已关闭，已保存 ${replayRecords.length} 局`
        : `对局回放，已保存 ${replayRecords.length} 局`
    );
    dom.replayButton.title = !supported
      ? "当前浏览器不支持对局录制"
      : recording
        ? `正在录制 · ${activeReplaySession.meta.label}`
        : autoReplayEnabled
          ? `对局回放 · 最近 ${REPLAY_LIMIT} 局`
          : "对局回放 · 自动录制已关闭";
  }

  function updateAutoReplayControl() {
    dom.autoReplayToggle.setAttribute("aria-pressed", String(autoReplayEnabled));
    dom.autoReplayToggle.setAttribute("aria-label", autoReplayEnabled ? "关闭自动录制" : "开启自动录制");
    dom.autoReplayText.textContent = autoReplayEnabled ? "自动录制开启" : "自动录制关闭";
  }

  function selectReplayRecord(recordId) {
    const record = replayRecords.find((item) => item.id === recordId);
    if (!record) return;
    record.url ||= URL.createObjectURL(record.blob);
    selectedReplayId = record.id;
    dom.replayEmpty.hidden = true;
    dom.replayVideo.hidden = false;
    dom.replayInfo.hidden = false;
    if (dom.replayVideo.src !== record.url) {
      dom.replayVideo.pause();
      dom.replayVideo.src = record.url;
      dom.replayVideo.load();
    }
    const winnerText = record.meta.winner ? ` · 胜者 ${record.meta.winner}` : "";
    const reasonText = record.meta.reason ? ` · ${record.meta.reason}` : "";
    const audioText = record.meta.hasAudio ? "含声音" : "无音轨";
    const qualityText = record.meta.exportFps
      ? ` · ${record.meta.exportWidth}×${record.meta.exportHeight} · ${record.meta.exportFps}帧`
      : "";
    dom.replayInfoTitle.textContent = `${replayRecordTitle(record)}${winnerText}`;
    dom.replayInfoDetail.textContent = `${replayRecordMatchup(record)}${reasonText} · ${formatReplaySize(record.size)} · ${audioText}${qualityText}`;
    dom.replayDownload.href = record.url;
    dom.replayDownload.download = `solaris-replay-${record.meta.mode}-${record.meta.round}-${record.id}.${record.extension}`;
    renderReplayList();
  }

  function downloadReplayRecord(record) {
    if (!record?.blob) return;
    record.url ||= URL.createObjectURL(record.blob);
    const quality = record.meta.exportFps
      ? `-${record.meta.exportWidth || VIDEO_EXPORT_WIDTH}p-${record.meta.exportFps}fps`
      : "";
    const anchor = document.createElement("a");
    anchor.href = record.url;
    anchor.download = `solaris-video-${record.meta.mode}-${record.meta.round}-${record.id}${quality}.${record.extension}`;
    anchor.hidden = true;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function renderReplayList() {
    if (!dom.replayDialog.open) return;
    dom.replayList.innerHTML = "";
    const status = document.createElement("p");
    status.className = "replay-list-status";
    if (activeReplaySession) {
      status.textContent = `正在录制 ${activeReplaySession.meta.label}${activeReplaySession.exportSettings ? ` · ${activeReplaySession.exportSettings.width}×${activeReplaySession.exportSettings.height} · ${activeReplaySession.exportSettings.fps}帧` : ""}，本局结束后自动保存。`;
    } else if (!autoReplayEnabled) {
      status.textContent = "自动录制已关闭。你仍可播放和下载已保存的回放。";
    } else if (!replayRecordingSupported()) {
      status.textContent = "当前浏览器不支持画布录制，无法生成新回放。";
    } else if (replayStatusMessage) {
      status.textContent = replayStatusMessage;
    } else if (!replayRecords.length) {
      status.textContent = "尚未保存回放。开始对战后，本局结算时会自动生成。";
    } else {
      status.textContent = `自动保留最近 ${REPLAY_LIMIT} 局完整战斗画面。`;
    }
    dom.replayList.appendChild(status);

    if (replayRecords.length && !replayRecords.some((record) => record.id === selectedReplayId)) {
      selectedReplayId = replayRecords[0].id;
    }
    replayRecords.forEach((record) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "replay-item";
      button.classList.toggle("is-active", record.id === selectedReplayId);
      button.setAttribute("aria-pressed", String(record.id === selectedReplayId));
      const title = document.createElement("strong");
      title.textContent = replayRecordTitle(record);
      const matchup = document.createElement("span");
      matchup.textContent = replayRecordMatchup(record);
      const detail = document.createElement("small");
      const outcome = record.meta.winner ? `胜者 ${record.meta.winner}` : "对局结束";
      const quality = record.meta.exportFps
        ? ` · ${record.meta.exportWidth}×${record.meta.exportHeight} ${record.meta.exportFps}帧`
        : "";
      detail.textContent = `${outcome} · ${formatReplaySize(record.size)} · ${record.meta.hasAudio ? "含声音" : "无音轨"}${quality}`;
      button.append(title, matchup, detail);
      button.addEventListener("click", () => selectReplayRecord(record.id));
      dom.replayList.appendChild(button);
    });

    if (!replayRecords.length) {
      dom.replayVideo.pause();
      dom.replayVideo.hidden = true;
      dom.replayVideo.removeAttribute("src");
      dom.replayInfo.hidden = true;
      dom.replayEmpty.hidden = false;
    } else if (selectedReplayId) {
      const selected = replayRecords.find((record) => record.id === selectedReplayId);
      if (selected && dom.replayVideo.src !== selected.url) selectReplayRecord(selected.id);
    }
  }

  function discardReplayRecording(reason = "上一局尚未完成，录制已重置。") {
    replayStartGeneration += 1;
    const session = activeReplaySession;
    if (!session) return;
    if (!session.finishing) {
      session.discard = true;
      session.discardReason = reason;
    }
    clearTimeout(session.endTimer);
    activeReplaySession = null;
    if (session.recorder.state !== "inactive") {
      try {
        session.recorder.stop();
      } catch {
        session.stream.getVideoTracks().forEach((track) => track.stop());
        releaseReplayAudioTimeline(session.audioDestination);
      }
    }
    updateReplayButton();
  }

  async function startReplayRecording(meta, options = {}) {
    options = options || {};
    const exportSettings = options.exportSettings || null;
    discardReplayRecording();
    const generation = replayStartGeneration;
    if (!autoReplayEnabled && !options.force) {
      replayStatusMessage = "自动录制已关闭，本局不会生成回放。";
      updateReplayButton();
      return;
    }
    if (!replayRecordingSupported()) {
      replayStatusMessage = "当前浏览器不支持画布录制。";
      updateReplayButton();
      return;
    }
    let stream;
    let recorder;
    let audioDestination = null;
    let selectedMimeType = "";
    try {
      selectedMimeType = preferredReplayMimeType();
      audioDestination = await createReplayAudioTimeline();
      // A newly selected region might still be downloading when the player starts recording.
      const floor = regionFloors.get(ARENA_THEME);
      if (generation === replayStartGeneration && floor && !floor.complete) {
        try { await floor.decode(); } catch { /* Keep the rendered grid if the artwork is unavailable. */ }
      }
      if (generation !== replayStartGeneration) {
        releaseReplayAudioTimeline(audioDestination);
        return;
      }
      resizeCanvas();
      if (floor?.naturalWidth) drawArena(arenaLayerCtx);
      // Size the capture canvas and replace the previous round's image before attaching the track.
      draw();
      drawReplayComposition(exportSettings);
      const captureFps = exportSettings?.fps || REPLAY_RENDER_FPS;
      stream = replayCompositionCanvas.captureStream(captureFps);
      audioDestination?.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      const recorderOptions = {
        videoBitsPerSecond: exportSettings
          ? exportSettings.fps >= 120 ? 32000000 : 18000000
          : LOW_POWER_DEVICE ? 4000000 : 7000000,
        audioBitsPerSecond: 192000
      };
      if (selectedMimeType) recorderOptions.mimeType = selectedMimeType;
      try {
        recorder = new MediaRecorder(stream, recorderOptions);
      } catch {
        recorder = new MediaRecorder(stream);
      }
    } catch {
      stream?.getVideoTracks().forEach((track) => track.stop());
      releaseReplayAudioTimeline(audioDestination);
      if (generation !== replayStartGeneration) return;
      replayStatusMessage = "音轨或视频编码器未就绪，本局录制启动失败。";
      if (exportSettings) dom.videoExportStatus.textContent = replayStatusMessage;
      updateReplayButton();
      renderReplayList();
      return;
    }

    const hasAudio = stream.getAudioTracks().length > 0;
    const session = {
      recorder,
      stream,
      videoTrack: stream.getVideoTracks()[0],
      nextFrameAt: performance.now(),
      chunks: [],
      discard: false,
      hasAudio,
      audioDestination,
      exportSettings,
      autoDownload: Boolean(options.autoDownload),
      startedAt: performance.now(),
      meta: {
        ...meta,
        exportWidth: exportSettings?.width || null,
        exportHeight: exportSettings?.height || null,
        exportFps: exportSettings?.fps || null,
        label: meta.mode === "multi"
          ? "多团混战"
          : meta.mode === "video"
            ? `录视频模式 · 第 ${meta.round} 局`
            : `第 ${meta.round} 局`,
        hasAudio
      }
    };
    activeReplaySession = session;
    if (exportSettings) {
      const trackSettings = stream.getVideoTracks()[0]?.getSettings?.() || {};
      const trackFps = Math.round(trackSettings.frameRate || exportSettings.fps);
      const formatLabel = selectedMimeType.includes("mp4") ? "MP4 · H.264" : "WebM";
      dom.videoExportStatus.textContent = `录制中 · ${exportSettings.width}×${exportSettings.height} · ${formatLabel} · 目标 ${exportSettings.fps} 帧 · 轨道 ${trackFps} 帧`;
    }
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data?.size > 0) session.chunks.push(event.data);
    });
    recorder.addEventListener("error", () => {
      session.discard = true;
      session.discardReason = "浏览器录制器发生错误，本局回放未保存。";
      if (recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          stream.getVideoTracks().forEach((track) => track.stop());
          releaseReplayAudioTimeline(audioDestination);
        }
      }
    }, { once: true });
    recorder.addEventListener("stop", () => {
      clearTimeout(session.endTimer);
      stream.getVideoTracks().forEach((track) => track.stop());
      releaseReplayAudioTimeline(audioDestination);
      if (activeReplaySession === session) {
        activeReplaySession = null;
      }
      if (session.discard) {
        replayStatusMessage = session.discardReason || "本局录制已取消。";
      }
      if (!session.discard && session.chunks.length) {
        const mimeType = recorder.mimeType || session.chunks[0].type || "video/webm";
        const blob = new Blob(session.chunks, { type: mimeType });
        if (blob.size > 0) {
          const createdAt = Date.now();
          const id = `${createdAt}-${crypto.getRandomValues(new Uint32Array(2)).join("-")}`;
          const extension = mimeType.includes("mp4") ? "mp4" : "webm";
          const record = {
            id,
            blob,
            size: blob.size,
            mimeType,
            extension,
            createdAt,
            meta: {
              ...session.meta,
              durationMs: Math.round((session.stoppedAt || performance.now()) - session.startedAt)
            }
          };
          replayRecords.unshift(record);
          selectedReplayId = record.id;
          while (replayRecords.length > REPLAY_LIMIT) {
            const removed = replayRecords.pop();
            if (removed.url) URL.revokeObjectURL(removed.url);
          }
          replayStatusMessage = `${replayRecordTitle(record)}回放已保存${hasAudio ? "（含声音）" : ""}，可播放或下载。`;
          if (session.autoDownload) {
            downloadReplayRecord(record);
            const exportFormat = record.extension.toUpperCase();
            dom.videoExportStatus.textContent = `${exportFormat} · ${record.meta.exportWidth}×${record.meta.exportHeight} · ${record.meta.exportFps}帧视频已生成并开始下载`;
            replayStatusMessage = `${record.meta.exportWidth}×${record.meta.exportHeight} · ${record.meta.exportFps}帧 ${exportFormat} 视频已自动下载。`;
          }
          if (!record.meta.exportFps) persistReplayRecord(record);
        }
      } else if (!session.discard) {
        replayStatusMessage = "本局没有生成有效录像，请确认浏览器允许画布录制。";
      }
      updateReplayButton();
      renderReplayList();
    });
    let signalStarted;
    const ready = new Promise((resolve) => { signalStarted = resolve; });
    recorder.addEventListener("start", signalStarted, { once: true });
    recorder.addEventListener("stop", signalStarted, { once: true });
    try {
      recorder.start();
      draw(true);
    } catch {
      session.discard = true;
      session.discardReason = "对局录制启动失败，本局不会生成回放。";
      if (recorder.state !== "inactive") recorder.stop();
      activeReplaySession = null;
      stream.getVideoTracks().forEach((track) => track.stop());
      releaseReplayAudioTimeline(audioDestination);
      replayStatusMessage = session.discardReason;
      if (exportSettings) dom.videoExportStatus.textContent = replayStatusMessage;
      updateReplayButton();
      renderReplayList();
      return;
    }
    updateReplayButton();
    renderReplayList();
    const startupTimer = setTimeout(() => {
      if (activeReplaySession === session) {
        const message = "录制器未能启动，请重新开始录制。";
        discardReplayRecording(message);
        if (exportSettings) dom.videoExportStatus.textContent = message;
      }
      signalStarted();
    }, 4000);
    await ready;
    clearTimeout(startupTimer);
  }

  function finishReplayRecording(result = {}) {
    const session = activeReplaySession;
    if (!session || session.finishing || session.recorder.state !== "recording") return;
    session.meta = { ...session.meta, ...result };
    session.finishing = true;
    draw(true);
    // Keep the winning hit and the short round-end sound in the same recording.
    session.endTimer = setTimeout(() => {
      if (session.recorder.state !== "recording") return;
      session.stoppedAt = performance.now();
      session.recorder.stop();
    }, session.hasAudio ? 440 : 50);
  }

  function openReplayDialog() {
    if (!dom.replayDialog.open) dom.replayDialog.showModal();
    renderReplayList();
    void restoreReplayRecords();
  }

  function setAutoReplayEnabled(enabled) {
    autoReplayEnabled = Boolean(enabled);
    try {
      localStorage.setItem("solaris-auto-replay", autoReplayEnabled ? "on" : "off");
    } catch {
      // The setting remains active for the current page when storage is unavailable.
    }
    if (!autoReplayEnabled) {
      discardReplayRecording("自动录制已关闭，本局录制已停止。");
    } else {
      replayStatusMessage = "自动录制已开启，将从下一局开始保存回放。";
    }
    updateAutoReplayControl();
    updateReplayButton();
    renderReplayList();
  }

  function normalizeReplayVideoDuration() {
    const video = dom.replayVideo;
    if (Number.isFinite(video.duration)) return;
    const restoreStart = () => {
      if (!Number.isFinite(video.duration)) return;
      video.removeEventListener("durationchange", restoreStart);
      try {
        video.currentTime = 0;
      } catch {
        // Some browsers reject seeking before metadata is fully available.
      }
    };
    video.addEventListener("durationchange", restoreStart);
    try {
      video.currentTime = 1e101;
    } catch {
      video.removeEventListener("durationchange", restoreStart);
    }
  }

  function redrawArenaFloor() {
    drawArena(arenaLayerCtx);
    if (manualPaused) draw();
  }

  function resizeCanvas(redrawFloor = false) {
    const recording = mode === "video" || autoReplayEnabled || activeReplaySession;
    const fullSize = Math.round(ARENA_SIZE * 1.5);
    const size = recording ? fullSize : clamp(Math.ceil(canvas.clientWidth * (window.devicePixelRatio || 1)), ARENA_SIZE, fullSize);
    if (canvas.width !== size || arenaLayer.width !== size) {
      canvas.width = canvas.height = size;
      arenaLayer.width = arenaLayer.height = size;
      const scale = size / ARENA_SIZE;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      arenaLayerCtx.setTransform(scale, 0, 0, scale, 0, 0);
    } else if (!redrawFloor) {
      return;
    }
    redrawArenaFloor();
  }

  function wakeArenaLoop() {
    if (arenaLoopActive) return;
    arenaLoopActive = true;
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  function frame(now) {
    const realDt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    const simulatedDt = realDt * gameSpeed;
    lastFrame = now;
    // The opaque lobby and result posters cover the canvas. Let outstanding notices finish.
    if ((state === "idle" || state === "matchEnd") && !activeReplaySession && !voicePauseActive
        && !dom.gameOverlay.classList.contains("is-hidden")) {
      if (announcementTimer > 0 || combo.timer > 0) {
        updateVisualEffects(simulatedDt);
        requestAnimationFrame(frame);
      } else {
        arenaLoopActive = false;
      }
      return;
    }
    if (manualPaused) {
      if (activeReplaySession) {
        updateReplayCompositionFrame(activeReplaySession);
        requestAnimationFrame(frame);
      } else {
        arenaLoopActive = false;
      }
      return;
    }
    const steps = Math.min(12, Math.max(1, Math.ceil(simulatedDt / 0.025)));
    const dt = simulatedDt / steps;
    updateVoiceCamera(realDt);
    if (state === "countdown" && openingRoundFighter === player) {
      draw();
      requestAnimationFrame(frame);
      return;
    }
    if (voicePauseActive) {
      updateVisualEffects(realDt);
      updateVideoCamera(realDt);
      draw();
      requestAnimationFrame(frame);
      return;
    }
    for (let step = 0; step < steps; step += 1) {
      updateVisualEffects(dt);
      if (state === "idle" || state === "matchEnd") {
        updateIdlePreview(dt);
      } else if (state === "countdown") {
        updateCountdown(dt);
        updateTrails(dt);
      } else if (state === "playing") {
        updateBattle(dt);
        if (showcaseTrainingActive) updateShowcaseTraining(dt);
      } else if (state === "roundEnd") {
        updateRoundEnd(dt);
      }
    }

    updateVideoCamera(realDt);
    draw();
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", () => resizeCanvas());
  if ("ResizeObserver" in window) new ResizeObserver(() => resizeCanvas()).observe(canvas);
  window.addEventListener("keydown", (event) => {
    if (dom.fighterShowcase.open) {
      if (event.code === "ArrowLeft" || event.code === "ArrowRight") {
        event.preventDefault();
        stepShowcase(event.code === "ArrowLeft" ? -1 : 1);
      } else if (event.code === "Escape") {
        event.preventDefault();
        dom.fighterShowcase.close();
      }
      return;
    }
    if (showcaseTrainingActive) {
      if (event.code === "Escape") {
        event.preventDefault();
        finishShowcaseTraining(true);
        return;
      }
      if (event.code === "KeyJ" && !event.repeat) {
        triggerShowcaseTrainingBasic();
        return;
      }
      if (event.code === "KeyK" && !event.repeat) {
        triggerShowcaseTrainingSkill();
        return;
      }
      if (event.code === "KeyL" && !event.repeat) {
        triggerShowcaseTrainingUltimate();
        return;
      }
      if (event.code === "KeyR" && !event.repeat) {
        showcaseTrainingDamage = 0;
        prepareShowcaseTrainingFighter();
        updateShowcaseTrainingAutoUI();
        return;
      }
    }
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    keys[event.code] = true;
    if (
      showcaseTrainingActive
      && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)
    ) {
      showcaseTrainingManualInput = true;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    if (event.code === "Space" && !event.repeat) {
      togglePause();
      return;
    }
    if (event.code === "Escape" && manualPaused) {
      setManualPaused(false);
      return;
    }
    if (event.code === "KeyE" && !event.repeat) {
      if (mode === "play" && state === "playing" && !manualPaused) useAbility(player, enemy);
    }
    if (event.code === "KeyR" && !event.repeat) {
      startMatch();
    }
  });
  window.addEventListener("keyup", (event) => {
    keys[event.code] = false;
  });
  window.addEventListener("blur", () => {
    Object.keys(keys).forEach((key) => {
      keys[key] = false;
    });
    Object.keys(touchDirection).forEach((direction) => {
      touchDirection[direction] = false;
    });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      Object.keys(keys).forEach((key) => {
        keys[key] = false;
      });
      Object.keys(touchDirection).forEach((direction) => {
        touchDirection[direction] = false;
      });
    }
  });

  dom.overlayButton.addEventListener("click", () => {
    startMatch();
  });
  dom.videoExportActions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-video-export-fps]");
    if (!button || button.disabled) return;
    startVideoExport(Number(button.dataset.videoExportFps));
  });
  dom.fightButton.addEventListener("click", () => {
    startMatch();
    if (window.matchMedia("(max-width: 980px)").matches) dom.matchHead.parentElement.scrollIntoView({ block: "start" });
  });
  dom.restartButton.addEventListener("click", () => {
    startMatch();
  });
  dom.abilityButton.addEventListener("click", () => {
    if (mode === "play" && !manualPaused) useAbility(player, enemy);
  });
  dom.replayButton.addEventListener("click", openReplayDialog);
  dom.autoReplayToggle.addEventListener("click", () => setAutoReplayEnabled(!autoReplayEnabled));
  dom.replayClose.addEventListener("click", () => dom.replayDialog.close());
  dom.replayDialog.addEventListener("click", (event) => {
    if (event.target === dom.replayDialog) dom.replayDialog.close();
  });
  dom.replayDialog.addEventListener("close", () => dom.replayVideo.pause());
  dom.replayVideo.addEventListener("loadedmetadata", normalizeReplayVideoDuration);
  dom.soundButton.addEventListener("click", () => {
    setSound(!soundEnabled);
  });
  dom.shuffleButton.addEventListener("click", shuffleEnemy);
  dom.showcaseButton.addEventListener("click", () => {
    openShowcase(showcaseTrainingActive ? showcaseTrainingFighterId : getConfigId());
  });
  dom.showcaseClose.addEventListener("click", () => dom.fighterShowcase.close());
  dom.showcasePrev.addEventListener("click", () => stepShowcase(-1));
  dom.showcaseNext.addEventListener("click", () => stepShowcase(1));
  dom.showcaseRoster.addEventListener("click", (event) => {
    const button = event.target.closest("[data-showcase-id]");
    if (button) setShowcaseSelection(button.dataset.showcaseId);
  });
  dom.showcaseStage.addEventListener("click", (event) => {
    const genderButton = event.target.closest("[data-showcase-gender]");
    if (genderButton) setWandererForm(showcaseSelectedId, genderButton.dataset.showcaseGender);
    const demoButton = event.target.closest("[data-showcase-action='demo']");
    if (demoButton && !demoButton.disabled) startShowcaseTraining();
  });
  dom.showcaseProfile.addEventListener("click", (event) => {
    const archiveLink = event.target.closest("[data-showcase-action='archive']");
    if (archiveLink) {
      archiveSelectedId = showcaseSelectedId;
      dom.fighterShowcase.close();
      renderArchive();
      dom.fighterArchive.showModal();
    }
  });
  dom.fighterShowcase.addEventListener("click", (event) => {
    if (event.target === dom.fighterShowcase) dom.fighterShowcase.close();
  });
  dom.showcaseTrainingConsole.addEventListener("click", (event) => {
    const button = event.target.closest("[data-training-action]");
    if (!button) return;
    const action = button.dataset.trainingAction;
    if (action === "attack") triggerShowcaseTrainingBasic();
    else if (action === "skill") triggerShowcaseTrainingSkill();
    else if (action === "ultimate") triggerShowcaseTrainingUltimate();
    else if (action === "slow") changeGameSpeed(-1);
    else if (action === "fast") changeGameSpeed(1);
    else if (action === "auto") {
      showcaseTrainingAuto = !showcaseTrainingAuto;
      if (showcaseTrainingAuto && player && enemy) {
        showcaseTrainingManualInput = false;
        const angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
        const speed = getEffectiveMoveSpeed(player);
        player.vx = Math.cos(angle) * speed;
        player.vy = Math.sin(angle) * speed;
      }
      updateShowcaseTrainingAutoUI();
      dom.showcaseTrainingHint.textContent = showcaseTrainingAuto
        ? "自动连招已开启：将依次演示普攻、技能与共鸣解放。"
        : "自动连招已关闭，可手动触发动作；团子仍会继续普通战斗行为。";
    } else if (action === "reset") {
      showcaseTrainingDamage = 0;
      prepareShowcaseTrainingFighter();
      updateShowcaseTrainingAutoUI();
    } else if (action === "exit") {
      finishShowcaseTraining(true);
    }
  });
  dom.showcaseTrainingConsole.querySelectorAll("[data-training-move]").forEach((button) => {
    const direction = button.dataset.trainingMove;
    const release = () => {
      touchDirection[direction] = false;
      button.classList.remove("is-held");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      showcaseTrainingManualInput = true;
      touchDirection[direction] = true;
      button.classList.add("is-held");
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointer events may not have an active pointer to capture.
      }
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });
  dom.archiveButton.addEventListener("click", openArchive);
  dom.archiveClose.addEventListener("click", () => dom.fighterArchive.close());
  dom.fighterArchive.addEventListener("click", (event) => {
    if (event.target === dom.fighterArchive) dom.fighterArchive.close();
  });
  dom.mapSelect.addEventListener("change", () => setMapSize(dom.mapSelect.value));
  dom.itemToggle.addEventListener("click", () => setArenaItemsEnabled(!arenaItemsEnabled));
  dom.mobileItemToggle.addEventListener("click", () => setArenaItemsEnabled(!arenaItemsEnabled));
  dom.slowButton.addEventListener("click", () => changeGameSpeed(-1));
  dom.fastButton.addEventListener("click", () => changeGameSpeed(1));
  dom.pauseButton.addEventListener("click", togglePause);
  dom.pauseResumeButton.addEventListener("click", () => setManualPaused(false));
  dom.durationInput.addEventListener("change", () => setRoundSeconds(dom.durationInput.value));
  dom.durationInput.addEventListener("blur", () => setRoundSeconds(dom.durationInput.value));
  document.querySelectorAll("[data-config-side]").forEach((button) => {
    button.addEventListener("click", () => setConfigSide(button.dataset.configSide));
  });
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });
  document.querySelectorAll("[data-wanderer-form]").forEach((button) => {
    button.addEventListener("click", () => {
      setWandererForm(button.dataset.wandererForm, button.dataset.gender);
    });
  });
  document.querySelectorAll(".dpad button").forEach((button) => {
    const direction = button.dataset.dir;
    const release = () => {
      touchDirection[direction] = false;
      button.classList.remove("is-held");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      touchDirection[direction] = true;
      button.classList.add("is-held");
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  solarisArenaFloor.onload = () => {
    if (ARENA_THEME === "solaris") redrawArenaFloor();
  };
  solarisArenaFloor.src = canvasImageSource("assets/solaris-arena-floor.webp");

  function loadCanvasImage(cache, key, path) {
    if (!path || cache.has(key)) return;
    const image = new Image();
    image.onload = () => { if (manualPaused) draw(); };
    image.onerror = () => cache.delete(key);
    cache.set(key, image);
    image.src = canvasImageSource(path);
  }

  function loadFighterPortrait(template) {
    loadCanvasImage(fighterPortraits, template.portraitKey || template.id, template.image);
  }

  let aemeathVisualScript;
  function loadAemeathArtwork() {
    loadCanvasImage(fighterPortraits, "aemeath:mech", "assets/web/aemeath-mech.webp");
    loadCanvasImage(fighterPortraits, "aemeath:fallen", "assets/web/aemeath-fallen.webp?v=c5d6b506115a");
    if (window.AemeathVFX || aemeathVisualScript) return;
    const script = document.createElement("script");
    aemeathVisualScript = script;
    script.src = "assets/aemeath/fx.js?v=595bc89a4d6b";
    script.onload = () => { if (manualPaused) draw(); };
    script.onerror = () => { script.remove(); aemeathVisualScript = null; };
    document.head.append(script);
  }

  function loadBattleArtwork(template) {
    const id = template.id;
    if (id === "aemeath") loadAemeathArtwork();
    loadCanvasImage(fighterPortraits, template.altPortraitKey || `${id}:alt`, template.altImage);
    loadCanvasImage(weaponPortraits, id, template.weaponImage);
    loadCanvasImage(weaponPortraits, `${id}:ranged`, template.rangedWeaponImage);
    loadCanvasImage(knifePortraits, id, template.knifeImage);
    if (id === "anko-test") {
      loadCanvasImage(summonPortraits, "white-sheep", "assets/web/white-sheep.webp");
      loadCanvasImage(summonPortraits, "black-sheep", "assets/web/black-sheep.webp");
    } else if (id === "04") {
      loadCanvasImage(summonPortraits, "brant-chest", "assets/web/brant-chest.webp");
    } else if (id === "08") {
      loadCanvasImage(aeroEffectPortraits, "slash", "assets/web/wanderer-aero-slash.webp");
      loadCanvasImage(aeroEffectPortraits, "dash", "assets/web/wanderer-aero-dash.webp");
    } else if (id === "sigrika") {
      loadCanvasImage(sigrikaSpiritPortraits, "sun", "assets/web/sigrika-spirit.webp");
      loadCanvasImage(sigrikaSpiritPortraits, "sunGold", "assets/web/sigrika-spirit-gold.webp");
      loadCanvasImage(sigrikaSpiritPortraits, "fist", "assets/web/sigrika-fist.webp");
    }
  }

  setArenaItemsEnabled(false);
  changeGameSpeed(0);
  createRoster();
  syncWandererFormState();
  syncPauseControl();
  updateAutoReplayControl();
  updateReplayButton();
  renderReplayList();
  restoreReplayRecords();
  setRoundSeconds(dom.durationInput.value);
  setMode("watch");
  resizeCanvas();
  wakeArenaLoop();
})();
