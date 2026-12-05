"use strict";
function fieldGuide(zone="forest"){
 const forest=zone==="forest",records=forest?[
  ["fox","九尾","镜阵大妖","蓄势时脚下出现招式轮廓。半血后分出尾影，白泽识域、镇兽符或北坛古镜可辨真身。击倒后搜取幻神经晶。"],
  ["grazer","讹兽","采食者","沿西枫药丛采食，听见枪声或察觉狌影就奔逃。留下的蜕膜可以在符台拓印四张雾符。"],
  ["stalker","狌影","伏击猎手","追逐讹兽。枪声、暴露的灵压或近身活动会让它转攻修士；幻机的假身可转移其注意。"]
 ]:[
  ["bull","夔牛","雷泽大妖","读出踏雷圆盘和冲角直线；狂暴后雷鼓环内侧有安全区。挑空破势或正面招架能争取反击窗口。遗骸产出妖丹及雷骨。"],
  ["hound","巡矿雷兽","机造守卫","循声搜索，背负高灵压藏品时更容易被察觉。可挑空追斩，也会与夺宝散修争斗。"],
  ["rival","夺宝散修","猎宝者","使用远程雷铳，闻声接近猎物或与异兽交火。搜查行囊有机会取得库钥、护符与背囊。"]
 ];
 const hero=forest?"青丘数据林":"雷泽废墟";
 openPanel("codex","山海志 / 禁区生态调查",'<div class="scroll-head"><div><small>异兽考录</small><h2>山海图鉴</h2></div></div><div class="scroll-tabs"><button data-act="guidebook:forest" aria-pressed="'+forest+'">青丘</button><button data-act="guidebook:court" aria-pressed="'+!forest+'">雷泽</button></div><div class="biome-plate '+(forest?"grove-plate":"ruin-plate")+'"><div><small>生境观察</small><h2>'+hero+'</h2><p>'+(forest?"西枫取残页，镜树照真形，东岸带宝撤离。":"西栈道采药，东机坊夺器，北矿台猎取夔牛。")+'</p></div></div><div class="bestiary">'+records.map(([art,name,role,txt])=>'<article><canvas data-art="'+art+'"></canvas><small>'+role+'</small><h3>'+name+'</h3><p>'+txt+'</p></article>').join("")+'</div><p>南关与东堤步行通往普通野外，可搜索补给、接悬赏、回城整备。站台只办理封境专列：天鼓禁炉验炉票，九尾镜宫验镜票。禁炉夔牛有 22% 概率掉《太古鸣雷真解》，镜宫九尾有 18% 概率掉《九尾折光天书》。整卷撤回后，在修行阵盘的藏经台花一点感悟研习。</p><p>出战 '+saved.runs+' 次　撤离 '+saved.wins+' 次　降伏大妖 '+saved.bosses+' 次</p>')
}

