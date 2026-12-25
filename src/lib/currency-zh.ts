/**
 * 通货中文名参考译名（社区常用叫法，非官方对照表）。
 * 缺失的 apiId 会回退为只显示英文名。
 */
const ZH_NAMES: Record<string, string> = {
  mirror: '卡兰德的魔镜',
  'hinekoras-lock': '希内科拉之锁',
  'fracturing-orb': '破裂之石',
  'perfect-chaos-orb': '完美混沌石',
  'perfect-exalted-orb': '完美崇高石',
  divine: '神圣石',
  'perfect-jewellers-orb': '完美珠宝匠之石',
  annul: '废除之石',
  'cryptic-key': '神秘钥匙',
  'perfect-orb-of-augmentation': '完美增幅石',
  'greater-chaos-orb': '高阶混沌石',
  'perfect-regal-orb': '完美帝王石',
  'perfect-orb-of-transmutation': '完美点金石',
  chance: '机遇石',
  chaos: '混沌石',
  'greater-exalted-orb': '高阶崇高石',
  vaal: '瓦尔石',
  gcp: '宝石匠的棱镜',
  'transmutation-shard': '点金碎片',
  bauble: '玻璃匠的弹珠',
  'greater-regal-orb': '高阶帝王石',
  scrap: '护甲片',
  whetstone: '磨刀石',
  'greater-jewellers-orb': '高阶珠宝匠之石',
  etcher: '奥术刻石',
  alch: '点化石',
  'chance-shard': '机遇碎片',
  artificers: '工匠之石',
  regal: '帝王石',
  exalted: '崇高石',
  'greater-orb-of-augmentation': '高阶增幅石',
  'lesser-jewellers-orb': '低阶珠宝匠之石',
  'greater-orb-of-transmutation': '高阶点金石',
  transmute: '点金石',
  aug: '增幅石',
  'regal-shard': '帝王碎片',
  'artificers-shard': '工匠碎片',
  wisdom: '智慧卷轴',
};

export function zhName(apiId: string): string | undefined {
  return ZH_NAMES[apiId];
}
