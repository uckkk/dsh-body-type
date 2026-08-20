import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "中医体质辨识";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "body_type",
    description: "中医体质辨识：按参数返回中医养生方案。",
    parameters: {"signs":{"type":"array","items":{"type":"string"},"description":"体质症状数组（怕冷/手脚冰凉/易疲乏/口干咽燥/手足心热/体型偏胖/舌苔厚腻/易长痘/口苦/情绪低落/胸闷叹气/皮肤易瘀青/过敏打喷嚏），默认怕冷+手脚冰凉"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const signs = a.signs || ["怕冷", "手脚冰凉"];
  const map = {
    "怕冷": "阳虚质", "手脚冰凉": "阳虚质", "易疲乏": "气虚质", "气短懒言": "气虚质", "口干咽燥": "阴虚质",
    "手足心热": "阴虚质", "体型偏胖": "痰湿质", "舌苔厚腻": "痰湿质", "易长痘": "湿热质", "口苦": "湿热质",
    "情绪低落": "气郁质", "胸闷叹气": "气郁质", "皮肤易瘀青": "血瘀质", "经血色暗": "血瘀质", "过敏打喷嚏": "特禀质", "平常体质": "平和质",
  };
  const counts = {};
  for (const s of signs) { const t = map[s] || "平和质"; counts[t] = (counts[t] || 0) + 1; }
  const type = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  const advices = {
    "阳虚质": { diet: "温补：羊肉/韭菜/生姜/桂圆", avoid: "生冷寒凉（冰饮/西瓜）", note: "宜温补，忌生冷" },
    "气虚质": { diet: "补气：黄芪/山药/红枣/鸡肉", avoid: "耗气（剧烈运动/熬夜）", note: "气短乏力者多休息" },
    "阴虚质": { diet: "滋阴：银耳/百合/梨/鸭肉", avoid: "辛辣燥热（火锅/烧烤）", note: "手足心热者忌熬夜" },
    "痰湿质": { diet: "健脾化湿：薏米/冬瓜/陈皮", avoid: "油腻甜腻（炸物/奶茶）", note: "体型偏胖者多运动" },
    "湿热质": { diet: "清热祛湿：绿豆/苦瓜/赤小豆", avoid: "辛辣油腻/酒", note: "易长痘者少熬夜少甜食" },
    "气郁质": { diet: "疏肝理气：玫瑰花/茉莉花/佛手", avoid: "过度思虑/久坐", note: "情绪调理为主，多社交运动" },
    "血瘀质": { diet: "活血化瘀：山楂/黑木耳/玫瑰花", avoid: "久坐不动/受寒", note: "常活动促进气血运行" },
    "特禀质": { diet: "固表：黄芪/白术/防风", avoid: "已知过敏源", note: "过敏体质注意避风避敏源" },
    "平和质": { diet: "均衡饮食，五谷为养", avoid: "偏嗜单一口味", note: "平和质保持规律作息即可" },
  };
  const a2 = advices[type];
  return { output: { signs, bodyType: type, diet: a2.diet, avoid: a2.avoid, note: a2.note + "；体质辨识仅供参考，调理前咨询中医师。" } };
})(args),
  }));
}

export { apply, inject, name };
