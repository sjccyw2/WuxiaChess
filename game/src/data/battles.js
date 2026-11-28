// What each board is: how it is won, who stands on it beyond its fixed four pieces, who comes
// later, and the pool its secondary objective is drawn from. One entry per map index: the ten
// boards of the first edition, then the five built round one villain each.
//
//   kind     'slay': every master must fall; 'rout': every enemy, reinforcements included;
//            'keep' (守): the board's objects must stand until the end of round `hold`, or every
//            master fall first, and it is lost if one breaks; 'break' (破): every object must break;
//            'yield' (問劍): every master must be brought to 1 氣血 (he is 不敗 and never falls)
//   last     the last board, which follows the ten boards of a run in 無劍境界. It has no fixed
//            four, and its `commander` is named here
//   guest    in place of a piece's `id` on the last board: the master of the run's n-th board
//            (0 the first met). game.js `boardOf` turns it into that master's id, so the last
//            board is always fought against the ten masters of the run it closes
//   masters  piece refs of the board's 局主, 'master' first
//   objects  the board objects (board-objects.js), { id, at }; an id is the object's key, or the
//            key numbered on its board ('starPost#1') when there are two
//   hold     on a 'keep' board, the last round the objects must stand through
//   rounds   the round the board is lost at the end of, when not the usual twelve (game.js LIMIT)
//   legacyKind  the kind a save from before the board had objects finishes under
//   pieces   starting pieces beyond the fixed four, in the order they act
//   waves    reinforcements: { id, when: { round } | { halved: [refs] } | { stage }, place,
//            pieces }; a wave's first piece leads it, and each piece's `at` is its entry tile
//            (`stage`: the last board's, when its master comes to that stage of his 五劍)
//   sides    the secondary pool (journey.js SIDE_KINDS), one drawn per run
//
// A piece ref is a slot of the fixed four ('master', 'lieutenant', 'bow', 'scout') or an extra
// piece's id. An extra id is a named villain's DETAILS key ('xianYu') or a copy of a troop type
// numbered on its board ('fiveTiger#1', 'bow-2#1'). `mods` on a piece apply after its type's own.
// Ids are kept in saves, so a piece keeps its id once a board ships.

// The board every run ends on (無刻漏臺), by map index.
const FINAL_MAP = 9;
// The reward kinds a secondary may pay (journey.js settle).
const SIDE_REWARDS = ['coins', 'points', 'manual'];
// Each pool entry's `odds` (賠率, 1 to 3; the producer, 2026-11-28, Q-N171) is set from how often
// the simulated player met it in 重劍境界 (`node tools/sim-battles.mjs --runs 200 --seed 1
// --realm 3`, 2026-11-28): 80% or more 一賠一, 40% to 80% 一賠二, under 40% 一賠三. A met bet
// pays its reward times the odds and as many 籌碼 (journey.js paySide). 留活口 (spareLife) on
// 空山琴臺 and 襄陽殘垣 took the place of 親手了斷 there; measured the same way after the change it
// was met 5% on 空山琴臺 (費彬 stands in the heroes' way) and 80% on 襄陽殘垣. The four kinds of
// 0.69, measured the same way: 一擊斃命 54% on 紅楓驛, 6% on 絕情花徑; 後發制人 0% on both (the
// simulated player never plays for a counter; kept at 一賠三, Q-N176); 絕技收官 84% on 寒玉石室, 71%
// on 黑木繡閣. 借刀殺人 (0 of 6) was too hard: 隔山打牛 took its place (Q-N176), met 42% on 蘆花汀
// and 32% on 桃花石陣. 毒發身亡 was tried with it and dropped (0 of 22).
// 0.70: 奪寶 met about 40% on 襄陽殘垣 (38% and 43% at seeds 1 and 2: 一賠二) and 6–10% on 倒影天街, where
// the chest stands beside the master's post (一賠三); 以寡敵眾 is 一賠三 by design (the simulated
// player never benches a hero, so it was never met).
// The four boards merged from main the same day (maps 16 to 19), measured the same way at seeds 1
// and 2 together: 石樑溫家 親手了斷 47%, the rest 96–100%; 萬安寺 45–62%, 親手了斷 23%; 光明頂 領隊無傷
// 89%, 全員生還 and 不假丹藥 47–53%, 親手了斷 32%; 俠客島 一回合連下兩人 59%, the rest 33–38%.

const BATTLES = [
  // 0 青竹渡: the gentle first board; a wave lands behind the south bridge in round 3.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [],
    waves: [
      {
        id: 'ferry',
        when: { round: 3 },
        place: '南渡口',
        pieces: [
          { id: 'fengTiannan', at: [8, 9] },
          { id: 'fiveTiger#1', at: [7, 9] },
          { id: 'fiveTiger#2', at: [8, 10] }
        ]
      }
    ],
    sides: [
      { kind: 'lamp', reward: 'coins', odds: 1 },
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 1 },
      { kind: 'intact', reward: 'coins', odds: 1 },
      { kind: 'holdLine', zone: { x: [0, 6] }, place: '西岸與兩座木橋', reward: 'manual', odds: 2 }
    ]
  },
  // 1 紅楓驛: a second lieutenant and a shield pair before the east courtyard.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [
      { id: 'zhaoZhong', at: [11, 6] },
      { id: 'qingShield#1', at: [10, 5] },
      { id: 'qingShield#2', at: [10, 6] }
    ],
    waves: [],
    sides: [
      { kind: 'spare', behaviour: 'mend', piece: 'lieutenant', reward: 'points', odds: 1 },
      { kind: 'order', first: 'zhaoZhong', reward: 'coins', odds: 3 },
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'manual', odds: 2 },
      { kind: 'noMedicine', reward: 'coins', odds: 1 },
      { kind: 'oneBlow', reward: 'coins', odds: 2 }
    ]
  },
  // 2 蘆花汀: defeat everyone; six disciples crowd round their master.
  {
    kind: 'rout',
    masters: ['master'],
    pieces: [
      { id: 'bow-2#1', at: [9, 0] },
      { id: 'scout-2#1', at: [10, 1] },
      { id: 'bow-2#2', at: [10, 2] },
      { id: 'scout-2#2', at: [11, 1] }
    ],
    waves: [],
    sides: [
      { kind: 'double', reward: 'coins', odds: 1 },
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'combo', reward: 'manual', odds: 3 },
      { kind: 'unhurt', reward: 'coins', odds: 1 },
      { kind: 'splashFell', reward: 'points', odds: 2 }
    ]
  },
  // 3 聽雪棧: two monks come up behind the heroes in round 4.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [],
    waves: [
      {
        id: 'behind',
        when: { round: 4 },
        place: '南棧口',
        pieces: [
          { id: 'scout-3#1', at: [8, 13] },
          { id: 'scout-3#2', at: [7, 14] }
        ]
      }
    ],
    sides: [
      { kind: 'spare', behaviour: 'herbs', piece: 'master', reward: 'manual', odds: 1 },
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'noMedicine', reward: 'coins', odds: 1 },
      { kind: 'swift', by: 5, reward: 'coins', odds: 1 },
      { kind: 'counterFell', reward: 'points', odds: 3 }
    ]
  },
  // 4 空山琴臺: keep the qin on its stone seat at the foot of the heroes' steps, through round 8
  // (the producer, 2026-11-23: east of the steps it closed the road across the terrace and was
  // a long way from the heroes). 嵩山弟子 come at it from three sides, three at a time: the east
  // wing in round 2, the west in round 3, the south (南席) in round 4, and two more from the
  // east in round 5 (the producer asked for 80–95% won by 境界; simulated, 99% at 利劍, 93% at
  // 重劍, 82% at 無劍). 左冷禪 and 費彬 hold their posts, 費彬 three tiles south of the qin.
  {
    kind: 'keep',
    legacyKind: 'slay',
    masters: ['master'],
    objects: [{ id: 'guqin', at: [5, 5] }],
    hold: 8,
    pieces: [],
    waves: [
      {
        id: 'east',
        when: { round: 2 },
        place: '東翼花圃',
        pieces: [
          { id: 'scout-4#1', at: [12, 6] },
          { id: 'bow-4#1', at: [11, 6] },
          { id: 'scout-4#4', at: [10, 6] }
        ]
      },
      {
        id: 'west',
        when: { round: 3 },
        place: '西翼',
        pieces: [
          { id: 'scout-4#2', at: [0, 6] },
          { id: 'bow-4#2', at: [1, 6] },
          { id: 'scout-4#5', at: [0, 5] }
        ]
      },
      {
        id: 'south',
        when: { round: 4 },
        place: '南席',
        pieces: [
          { id: 'scout-4#3', at: [4, 12] },
          { id: 'bow-4#3', at: [8, 12] },
          { id: 'scout-4#6', at: [2, 12] }
        ]
      },
      {
        id: 'east2',
        when: { round: 5 },
        place: '東翼花圃',
        pieces: [
          { id: 'scout-4#7', at: [12, 6] },
          { id: 'bow-4#7', at: [11, 6] }
        ]
      }
    ],
    sides: [
      { kind: 'order', first: 'lieutenant', reward: 'coins', odds: 1 },
      { kind: 'spareLife', target: 'lieutenant', reward: 'points', odds: 3 },
      { kind: 'holdLine', zone: { y: [0, 4] }, place: '琴臺北階', reward: 'manual', odds: 1 },
      { kind: 'lamp', reward: 'coins', odds: 2 },
      { kind: 'fewer', reward: 'manual', odds: 3 }
    ]
  },
  // 5 桃花石陣: lighter snake slaves come up from the east stream every two rounds.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [],
    waves: [
      {
        id: 'tide1',
        when: { round: 3 },
        place: '東側桃溪',
        pieces: [
          { id: 'bow-5#1', at: [13, 8], mods: { hp: 0.7 } },
          { id: 'scout-5#1', at: [13, 9], mods: { hp: 0.7 } }
        ]
      },
      {
        id: 'tide2',
        when: { round: 5 },
        place: '東側桃溪',
        pieces: [
          { id: 'bow-5#2', at: [13, 8], mods: { hp: 0.7 } },
          { id: 'scout-5#2', at: [13, 9], mods: { hp: 0.7 } }
        ]
      },
      {
        id: 'tide3',
        when: { round: 7 },
        place: '東側桃溪',
        pieces: [
          { id: 'bow-5#3', at: [13, 8], mods: { hp: 0.7 } },
          { id: 'scout-5#3', at: [13, 9], mods: { hp: 0.7 } }
        ]
      }
    ],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'unhurt', reward: 'coins', odds: 1 },
      { kind: 'holdLine', zone: { x: [0, 8] }, place: '陣井以西', reward: 'manual', odds: 1 },
      { kind: 'lamp', reward: 'coins', odds: 1 },
      { kind: 'splashFell', reward: 'manual', odds: 3 }
    ]
  },
  // 6 襄陽殘垣: keep the city's war drum through round 9 in the passage below the wall, where the
  // heroes stand (the producer, 2026-11-23). They come at it three ways: through the two gaps in
  // the wall to the north, the riders twice from 金輪國師's east, and from the south, where
  // 完顏洪烈 and his archers come into the camp from its east end. 完顏洪烈 is its second master (Q-N28): a
  // master still to come has not fallen, so felling 金輪國師 alone does not end it.
  {
    kind: 'keep',
    legacyKind: 'slay',
    masters: ['master', 'wanYan'],
    objects: [{ id: 'warDrum', at: [3, 8] }],
    hold: 9,
    pieces: [],
    waves: [
      {
        id: 'riders1',
        when: { round: 3 },
        place: '東面缺口',
        pieces: [
          { id: 'scout-6#1', at: [13, 5], mods: { hp: 0.75 } },
          { id: 'scout-6#2', at: [12, 5], mods: { hp: 0.75 } }
        ]
      },
      {
        id: 'zhao',
        when: { round: 4 },
        place: '東南營地',
        pieces: [
          { id: 'wanYan', at: [15, 10] },
          { id: 'jinBow#1', at: [13, 9] },
          { id: 'jinBow#2', at: [13, 11] }
        ]
      },
      {
        id: 'riders2',
        when: { round: 6 },
        place: '東面缺口',
        pieces: [
          { id: 'scout-6#3', at: [13, 5], mods: { hp: 0.75 } },
          { id: 'scout-6#4', at: [12, 5], mods: { hp: 0.75 } }
        ]
      }
    ],
    sides: [
      { kind: 'spareLife', target: 'lieutenant', reward: 'points', odds: 1 },
      { kind: 'intact', reward: 'coins', odds: 2 },
      { kind: 'double', reward: 'coins', odds: 1 },
      // 南面甬道 (holdLine, y 9–12) stood here: with the drum at the passage's mouth it was the
      // primary over again, met every time the board was won.
      { kind: 'unhurt', reward: 'manual', odds: 2 },
      { kind: 'chest', reward: 'coins', odds: 2 }
    ]
  },
  // 7 寒玉石室: the lean board, its four pieces only.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [],
    waves: [],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'noMedicine', reward: 'coins', odds: 1 },
      { kind: 'unhurt', reward: 'coins', odds: 1 },
      { kind: 'double', reward: 'manual', odds: 3 },
      { kind: 'summitFinish', reward: 'manual', odds: 1 }
    ]
  },
  // 8 倒影天街: two masters, both must fall; a second blade pair when either is first at half.
  {
    kind: 'slay',
    masters: ['master', 'xianYu'],
    pieces: [
      { id: 'xianYu', at: [9, 2] },
      { id: 'huaBlade#1', at: [8, 3] },
      { id: 'huaBlade#2', at: [9, 3] }
    ],
    waves: [
      {
        id: 'pair',
        when: { halved: ['master', 'xianYu'] },
        place: '中街',
        pieces: [
          { id: 'huaBlade#3', at: [5, 7] },
          { id: 'huaBlade#4', at: [6, 7] }
        ]
      }
    ],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'xianYu', reward: 'points', odds: 3 },
      { kind: 'order', first: 'lieutenant', reward: 'coins', odds: 3 },
      { kind: 'double', reward: 'manual', odds: 2 },
      { kind: 'answer', hero: 'hero', reward: 'points', odds: 2 },
      { kind: 'chest', reward: 'coins', odds: 3 }
    ]
  },
  // 9 無刻漏臺: the final board; break the two posts the star ropes are tied to, each guarded by a
  // rope-keeper, while each standing post takes 35% off 慕容博's blows. A second lieutenant beside
  // the ropes, his disciples at the west gate.
  {
    kind: 'break',
    legacyKind: 'slay',
    // Fifteen rounds, not twelve (the producer, 2026-11-25): most losses here were the clock.
    rounds: 15,
    masters: ['master'],
    objects: [
      { id: 'starPost#1', at: [11, 4] },
      { id: 'starPost#2', at: [2, 11] }
    ],
    pieces: [
      { id: 'wanZhen', at: [10, 3] },
      { id: 'wanDisciple#1', at: [9, 3] }
    ],
    waves: [
      {
        id: 'west',
        when: { round: 4 },
        place: '西門',
        pieces: [
          { id: 'wanDisciple#2', at: [0, 7] },
          { id: 'wanDisciple#3', at: [1, 7] }
        ]
      }
    ],
    sides: [
      // 不觸斗轉星移 (spare, behaviour 'mirror') stood here; the simulator never met it, since the
      // mirror stays charged until it turns a blow. It can return once 吸勁 can hold the mirror off
      // (ROADMAP 0.8).
      { kind: 'intact', reward: 'manual', odds: 2 },
      // The last blow on 慕容博 stood here: the board ends when the second post falls, so it could
      // be met only by felling him first through his ward, and almost never was.
      { kind: 'lastBlow', hero: '*', target: 'lieutenant', reward: 'coins', odds: 3 },
      { kind: 'order', first: 'wanZhen', reward: 'coins', odds: 2 },
      { kind: 'unhurt', reward: 'coins', odds: 2 }
    ]
  },
  // Boards 10 to 14 are each built round one villain: he is the 局主, there is no lieutenant, and
  // the other three of the fixed four are his troop type (encounters.js GARRISONS). A run meets
  // each in place of an earlier board of the same stage (journey.js routeFor).
  // 10 神龍竹堂: 洪安通 on the dais before his bamboo hall; two more 門眾 come up the west beach in
  // round 3.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [],
    waves: [
      {
        id: 'shore',
        when: { round: 3 },
        place: '西灘',
        pieces: [
          { id: 'shenLong#1', at: [0, 6] },
          { id: 'shenLong#2', at: [1, 7] }
        ]
      }
    ],
    sides: [
      { kind: 'lamp', reward: 'coins', odds: 2 },
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'intact', reward: 'coins', odds: 1 },
      { kind: 'holdLine', zone: { y: [9, 11] }, place: '南灘', reward: 'manual', odds: 1 },
      { kind: 'fewer', reward: 'manual', odds: 3 }
    ]
  },
  // 11 絕情花徑: defeat everyone; 公孫止 before his stone house, six 網手 along both paths round
  // the pool.
  {
    kind: 'rout',
    masters: ['master'],
    pieces: [
      { id: 'netHand#1', at: [10, 5] },
      { id: 'netHand#2', at: [6, 9] },
      { id: 'netHand#3', at: [5, 1] }
    ],
    waves: [],
    sides: [
      { kind: 'double', reward: 'coins', odds: 1 },
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'unhurt', reward: 'coins', odds: 1 },
      { kind: 'noMedicine', reward: 'manual', odds: 1 },
      { kind: 'oneBlow', reward: 'coins', odds: 3 }
    ]
  },
  // 12 鐵掌溪灘: 裘千仞 crosses the stream as if it were dry ground; his men stand on the stepping
  // stones, and two more come down the mountain path in round 3.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [{ id: 'ironPalm#1', at: [10, 5] }],
    waves: [
      {
        id: 'trail',
        when: { round: 3 },
        place: '北岸山道',
        pieces: [
          { id: 'ironPalm#2', at: [1, 2] },
          { id: 'ironPalm#3', at: [10, 2] }
        ]
      }
    ],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'intact', reward: 'coins', odds: 1 },
      { kind: 'lamp', reward: 'coins', odds: 2 },
      { kind: 'unhurt', reward: 'manual', odds: 1 },
      { kind: 'counterFell', reward: 'points', odds: 3 }
    ]
  },
  // 13 西夏夜苑: 李秋水 before the hall steps, a guard pair before her and one on the bridge; two
  // more from the east and west galleries in round 4.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [],
    waves: [
      {
        id: 'galleries',
        when: { round: 4 },
        place: '東西迴廊',
        pieces: [
          { id: 'xiaGuard#1', at: [0, 3] },
          { id: 'xiaGuard#2', at: [12, 3] }
        ]
      }
    ],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'double', reward: 'manual', odds: 3 },
      { kind: 'noMedicine', reward: 'coins', odds: 1 },
      { kind: 'lamp', reward: 'coins', odds: 2 }
    ]
  },
  // 14 黑木繡閣: 東方不敗 before the small house, the guards each alone about the garden; two more
  // along the east gallery in round 4.
  {
    kind: 'slay',
    masters: ['master'],
    pieces: [{ id: 'heiMuGuard#1', at: [7, 8] }],
    waves: [
      {
        id: 'east',
        when: { round: 4 },
        place: '東廊',
        pieces: [
          { id: 'heiMuGuard#2', at: [11, 7] },
          { id: 'heiMuGuard#3', at: [11, 4] }
        ]
      }
    ],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 3 },
      { kind: 'intact', reward: 'manual', odds: 2 },
      { kind: 'unhurt', reward: 'coins', odds: 2 },
      { kind: 'lamp', reward: 'coins', odds: 2 },
      { kind: 'summitFinish', reward: 'manual', odds: 2 }
    ]
  },
  // 15 谷底棋臺: the last board (world view §8.4). 求敗 stands at 天元 and is never felled: bring
  // him to 1 氣血. The ten masters of the run stand with him of their own accord, no 戰意 on them:
  // the first five met from the start; two more step to his side the moment he takes up 木劍, the
  // fourth of his five swords, and the last three when he comes to 無劍 (`when.stage`, game.js
  // rally; the producer, 2026-11-25). From 木劍 on a master beside him takes the heroes' blows for
  // him (encounters.js `guarded`). 無名 is the 眼. There is no secondary here (2026-11-22).
  {
    last: true,
    kind: 'yield',
    commander: 'qiubai',
    masters: ['qiubai'],
    pieces: [
      { id: 'qiubai', at: [6, 6] },
      { guest: 0, at: [4, 5] },
      { guest: 1, at: [8, 5] },
      { guest: 2, at: [5, 3] },
      { guest: 3, at: [7, 3] },
      { guest: 4, at: [6, 4] }
    ],
    // The tiles here are where they would stand if 求敗 had not moved: they enter beside him,
    // wherever he is.
    waves: [
      {
        id: 'guard',
        when: { stage: 3 },
        place: '求敗身旁',
        pieces: [
          { guest: 5, at: [5, 6] },
          { guest: 6, at: [7, 6] }
        ]
      },
      {
        id: 'ring',
        when: { stage: 4 },
        place: '求敗身旁',
        pieces: [
          { guest: 7, at: [6, 7] },
          { guest: 8, at: [5, 5] },
          { guest: 9, at: [7, 5] }
        ]
      }
    ],
    sides: []
  },
  // Boards 16 to 19, added on 2026-11-28, are built as 10 to 14 are: the villain is the 局主, and
  // the other three of the fixed four are his troop type. Each has a second named piece or more.
  // 16 石樑溫家: the five brothers of the 溫 house, each on a point of the 五行陣 round the screen
  // wall; all five must fall. While all five stand, each takes less from every blow
  // (encounters.js `array`). Their men hold the hall and the bridgehead.
  {
    kind: 'slay',
    masters: ['master', 'wenYi', 'wenShan', 'wenShi', 'wenWu'],
    pieces: [
      { id: 'wenYi', at: [9, 4] },
      { id: 'wenShan', at: [8, 7] },
      { id: 'wenShi', at: [4, 7] },
      { id: 'wenWu', at: [3, 4] }
    ],
    waves: [],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'master', reward: 'points', odds: 2 },
      { kind: 'intact', reward: 'coins', odds: 1 },
      { kind: 'double', reward: 'coins', odds: 1 },
      { kind: 'noMedicine', reward: 'manual', odds: 1 }
    ]
  },
  // 17 萬安寺: break the two cages by the east and west walls (破). The 玄冥二老 keep the pagoda
  // steps and strike hardest together; a lama holds each cage, and two more come out of the
  // pagoda in round 4.
  {
    kind: 'break',
    masters: ['master', 'heBi'],
    objects: [
      { id: 'cage#1', at: [1, 6] },
      { id: 'cage#2', at: [11, 6] }
    ],
    pieces: [{ id: 'heBi', at: [7, 3] }],
    waves: [
      {
        id: 'pagoda',
        when: { round: 4 },
        place: '塔門',
        pieces: [
          { id: 'fanSeng#1', at: [4, 2] },
          { id: 'fanSeng#2', at: [8, 2] }
        ]
      }
    ],
    sides: [
      { kind: 'intact', reward: 'manual', odds: 2 },
      { kind: 'lastBlow', hero: '*', target: 'heBi', reward: 'points', odds: 3 },
      { kind: 'unhurt', reward: 'coins', odds: 2 },
      { kind: 'lamp', reward: 'coins', odds: 2 }
    ]
  },
  // 18 光明頂: keep the sacred fire on its altar through round 8 (守), or fell both masters. 滅絕
  // comes up the mountain road with her disciples; 成昆 comes out of the secret way behind the
  // hall in round 3, and two more disciples come up the road in round 5.
  {
    kind: 'keep',
    masters: ['master', 'chengKun'],
    objects: [{ id: 'holyFire', at: [6, 2] }],
    hold: 8,
    pieces: [],
    waves: [
      {
        id: 'tunnel',
        when: { round: 3 },
        place: '秘道口',
        pieces: [{ id: 'chengKun', at: [1, 2] }]
      },
      {
        id: 'road',
        when: { round: 5 },
        place: '南面山道',
        pieces: [
          { id: 'emei#1', at: [5, 12] },
          { id: 'emei#2', at: [7, 12] }
        ]
      }
    ],
    sides: [
      { kind: 'lastBlow', hero: '*', target: 'chengKun', reward: 'points', odds: 3 },
      { kind: 'intact', reward: 'coins', odds: 2 },
      { kind: 'noMedicine', reward: 'manual', odds: 2 },
      { kind: 'unhurt', reward: 'coins', odds: 1 }
    ]
  },
  // 19 俠客島: the two envoys, both must fall. 張三 mends his side; 李四 goes after whoever struck
  // hardest that round (encounters.js prefers 'striker'). Two disciples come in with the tide at
  // both ends of the hall in round 4.
  {
    kind: 'slay',
    masters: ['master', 'liSi'],
    pieces: [{ id: 'liSi', at: [7, 1] }],
    waves: [
      {
        id: 'tide',
        when: { round: 4 },
        place: '東西潮口',
        pieces: [
          { id: 'islander#1', at: [0, 6] },
          { id: 'islander#2', at: [12, 6] }
        ]
      }
    ],
    sides: [
      { kind: 'unhurt', reward: 'coins', odds: 3 },
      { kind: 'lastBlow', hero: '*', target: 'liSi', reward: 'points', odds: 3 },
      { kind: 'double', reward: 'manual', odds: 2 },
      { kind: 'noMedicine', reward: 'coins', odds: 3 }
    ]
  }
];
// The last board's index.
const LAST_MAP = BATTLES.findIndex((board) => board.last);

export { BATTLES, SIDE_REWARDS, FINAL_MAP, LAST_MAP };
