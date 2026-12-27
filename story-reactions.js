/* 元素炼金屋 · 被撕去的第七页 —— 新主线专用反应表（不依赖旧 atlas/quest） */
(function () {
  const OPS = {
    '': { n: '常温', short: '常温', icon: '○', tip: '不加热、不点火，直接混合' },
    heat: { n: '加热', short: '加热', icon: '△', tip: '用酒精灯或炉火加热' },
    ignite: { n: '点燃', short: '点燃', icon: '✦', tip: '用火引燃' },
    highT: { n: '高温', short: '高温', icon: '▲', tip: '需要很高的温度' },
    catalyst: { n: '催化剂', short: '催化剂', icon: '◈', tip: '加入能加快反应、自身不变的物质' }
  };

  /* 实验台上会出现的物质（试剂牌 & 待处理物） */
  const MAT = {
    H2:    { f: 'H₂', n: '氢气', col: '#8fd0ff', kind: '气体' },
    O2:    { f: 'O₂', n: '氧气', col: '#6fc3ff', kind: '气体 · 助燃' },
    N2:    { f: 'N₂', n: '氮气', col: '#c7d5ea', kind: '气体 · 稳定' },
    Ar:    { f: 'Ar', n: '氩气', col: '#d8c9f0', kind: '气体 · 惰性' },
    H2O:   { f: 'H₂O', n: '水', col: '#9fd8ff', kind: '液体' },
    HCl:   { f: 'HCl', n: '稀盐酸', col: '#e8f4ff', kind: '酸溶液' },
    H2SO4: { f: 'H₂SO₄', n: '稀硫酸', col: '#f2ecd8', kind: '酸溶液' },
    NaCl:  { f: 'NaCl', n: '食盐水', col: '#d5dee9', kind: '盐溶液' },
    Mg:    { f: 'Mg', n: '镁条', col: '#dfe5ee', kind: '银白色金属' },
    Fe:    { f: 'Fe', n: '细铁丝', col: '#a7afbd', kind: '银白色金属' },
    CuO:   { f: 'CuO', n: '氧化铜', col: '#23232e', kind: '黑色粉末' },
    patina:{ f: 'Cu₂(OH)₂CO₃', n: '铜绿', col: '#4fae86', kind: '绿色固体 · 碱式碳酸铜' },
    paraffin:{ f: '石蜡', n: '蜡烛', col: '#f4e3b5', kind: '固体燃料' },
    CO2:   { f: 'CO₂', n: '二氧化碳', col: '#b9c6d6', kind: '气体 · 不助燃' }
  };

  /* 反应：r = 反应物（第一个是台上的「待处理物」）；c = 需要的条件数组；fx = 现象动画 */
  const REACTIONS = [
    {
      id: 'r_h2_o2', r: ['H2', 'O2'], c: ['ignite'], fx: 'blueflame', title: '氢氧焰',
      eq: '2H₂ + O₂ =点燃= 2H₂O',
      ph: '淡蓝色的火焰腾起，烧杯内壁凝出细密的水珠',
      b: '氢气在氧气里点燃，发出淡蓝色火焰，只生成水。点燃氢气前一定要先验纯。',
      a: '可燃物燃烧需要同时满足：有可燃物、与氧气（空气）接触、温度达到着火点。'
    },
    {
      id: 'r_mg_o2', r: ['Mg', 'O2'], c: ['ignite'], fx: 'whiteglare', title: '镁的白光',
      eq: '2Mg + O₂ =点燃= 2MgO',
      ph: '耀眼的白光炸开，白烟散去，留下一撮白色固体',
      b: '镁条在氧气里燃烧，发出耀眼白光，生成白色粉末氧化镁。别直视白光。',
      a: '镁也能在 CO₂、N₂ 中燃烧，所以镁着火不能用 CO₂ 灭火器扑救。'
    },
    {
      id: 'r_fe_o2', r: ['Fe', 'O2'], c: ['ignite'], fx: 'spark', title: '火星四射',
      eq: '3Fe + 2O₂ =点燃= Fe₃O₄',
      ph: '火星四射，火星落处生成黑色的四氧化三铁',
      b: '细铁丝在氧气里剧烈燃烧，火星四射，生成黑色固体。做实验时瓶底要放少量水或细沙。',
      a: '铁在氧气中燃烧是剧烈氧化；铁在潮湿空气中生锈是缓慢氧化，两者产物不同。'
    },
    {
      id: 'r_patina_hcl', r: ['patina', 'HCl'], c: [''], fx: 'dissolve', title: '酸洗铜绿',
      eq: 'Cu₂(OH)₂CO₃ + 4HCl = 2CuCl₂ + 3H₂O + CO₂↑',
      ph: '绿色硬壳嘶嘶冒泡、溶解，溶液变成蓝绿色',
      b: '铜绿（碱式碳酸铜）能溶于稀盐酸，生成蓝绿色的氯化铜溶液，同时冒出二氧化碳。',
      a: '碱式盐 + 酸 → 盐 + 水 + CO₂↑；铜绿的化学式是 Cu₂(OH)₂CO₃，属于化合物。'
    },
    {
      id: 'r_patina_h2so4', r: ['patina', 'H2SO4'], c: [''], fx: 'dissolve', title: '酸洗铜绿',
      eq: 'Cu₂(OH)₂CO₃ + 2H₂SO₄ = 2CuSO₄ + 3H₂O + CO₂↑',
      ph: '绿色硬壳嘶嘶冒泡、溶解，溶液变成蓝色',
      b: '稀硫酸也能溶解铜绿，生成蓝色的硫酸铜溶液和二氧化碳。',
      a: '稀硫酸与碱式碳酸铜反应同样属于「酸 + 碳酸盐」类反应，生成物中有水、盐和 CO₂。'
    },
    {
      id: 'r_patina_heat', r: ['patina'], c: ['heat'], fx: 'decompose', title: '铜绿受热分解',
      eq: 'Cu₂(OH)₂CO₃ =△= 2CuO + H₂O + CO₂↑',
      ph: '绿色粉末渐渐变黑，管壁凝出水珠，产生的气体使澄清石灰水变浑浊',
      b: '铜绿加热会分解：变成黑色的氧化铜，同时放出水和二氧化碳。',
      a: '受热分解的绿色→黑色是 CuO；检验产物：无水 CuSO₄ 变蓝说明有水，石灰水变浑浊说明有 CO₂。'
    },
    {
      id: 'r_cuo_h2', r: ['CuO', 'H2'], c: ['heat'], fx: 'reduce', title: '氢还原氧化铜',
      eq: 'CuO + H₂ =△= Cu + H₂O',
      ph: '黑色粉末一点点变红，管口挂上水珠。铜回来了',
      b: '氢气把氧化铜里的氧夺走，黑色的氧化铜变回红色的铜，同时生成水。',
      a: 'H₂ 夺取 CuO 中的氧，H₂ 被氧化、CuO 被还原；实验要先通 H₂ 排尽空气再加热。'
    },
    {
      id: 'r_para_o2', r: ['paraffin', 'O2'], c: ['ignite'], fx: 'candle', title: '长明烛',
      eq: '石蜡 + O₂ =点燃= CO₂ + H₂O',
      ph: '暖黄的火焰稳稳立住，不高，却一点也不晃',
      b: '石蜡在氧气里燃烧，生成二氧化碳和水，发出明亮的火焰。',
      a: '蜡烛燃烧发光放热；用干冷烧杯罩住能看到水雾，用内壁涂石灰水的烧杯罩住会变浑浊。'
    }
  ];

  function normKey(arr) { return arr.slice().sort().join('+'); }
  const byPair = {};
  REACTIONS.forEach(function (x) { const k = normKey(x.r); (byPair[k] = byPair[k] || []).push(x); });

  function find(rArr, condArr) {
    const list = byPair[normKey(rArr)] || [];
    const c = (condArr || []).join('|');
    for (let i = 0; i < list.length; i++) { if ((list[i].c || []).join('|') === c) return list[i]; }
    return null;
  }
  function pairKnown(rArr) { return (byPair[normKey(rArr)] || []).length > 0; }

  window.STORY = window.STORY || {};
  window.STORY.OPS = OPS;
  window.STORY.MAT = MAT;
  window.STORY.REACTIONS = REACTIONS;
  window.STORY.findRxn = find;
  window.STORY.pairKnown = pairKnown;
})();
