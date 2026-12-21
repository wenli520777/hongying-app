/* 红鹰联盟特别日(节日/节气)开屏+送礼判定,2026-12-21用户令35个一次全做完(冬至2026-12-22生效)。
   定义38个(24节气+传统11+法定3),2027去重36天;同日合并只送一次。图无字,中文全字体排字(照春节样板4)。 */

/* ===== 特别日(节日/节气)判定:客户端与服务端同源(生成器 .scratch/build_festival.py) =====
   24节气=太阳黄经交节时刻(北京时间日期);传统=农历(朔+中气定月/闰,天文算法,不靠Intl——
   Intl农历在2027春节差一天);法定=公历固定日。同日多节合并、只送一次。 */
var HY_FEST_DEFS = [{"id": "yuandan", "name": "元旦", "quote": "新年新岁，平安顺遂。", "rule": "fixed:1,1", "img": "festival/yuandan.webp"}, {"id": "xiaohan", "name": "小寒", "quote": "小寒料峭，暖意在心。", "rule": "solar:285", "img": "festival/xiaohan.webp"}, {"id": "laba", "name": "腊八", "quote": "腊八粥香，年味渐浓。", "rule": "lunar:12,8", "img": "festival/laba.webp"}, {"id": "dahan", "name": "大寒", "quote": "大寒迎年，静待春归。", "rule": "solar:300", "img": "festival/dahan.webp"}, {"id": "xiaonian", "name": "小年", "quote": "小年纳福，扫尘迎新。", "rule": "lunar:12,23", "img": "festival/xiaonian.webp"}, {"id": "lichun", "name": "立春", "quote": "立春启岁，万物向新。", "rule": "solar:315", "img": "festival/lichun.webp"}, {"id": "chuxi", "name": "除夕", "quote": "除夕守岁，阖家团圆。", "rule": "chuxi", "img": "festival/chuxi.webp"}, {"id": "chunjie", "name": "春节", "quote": "一元复始，万象更新。", "rule": "lunar:1,1", "img": "festival/chunjie.webp"}, {"id": "yushui", "name": "雨水", "quote": "雨水润物，春意渐生。", "rule": "solar:330", "img": "festival/yushui.webp"}, {"id": "yuanxiao", "name": "元宵", "quote": "元宵灯明，圆满安康。", "rule": "lunar:1,15", "img": "festival/yuanxiao.webp"}, {"id": "jingzhe", "name": "惊蛰", "quote": "惊蛰春雷，万物复苏。", "rule": "solar:345", "img": "festival/jingzhe.webp"}, {"id": "longtaitou", "name": "龙抬头", "quote": "龙抬头，鸿运当头。", "rule": "lunar:2,2", "img": "festival/longtaitou.webp"}, {"id": "chunfen", "name": "春分", "quote": "春分昼夜平，春色正中分。", "rule": "solar:0", "img": "festival/chunfen.webp"}, {"id": "qingming", "name": "清明", "quote": "清明寄思，珍惜眼前人。", "rule": "solar:15", "img": "festival/qingming.webp"}, {"id": "guyu", "name": "谷雨", "quote": "谷雨生百谷，耕耘正当时。", "rule": "solar:30", "img": "festival/guyu.webp"}, {"id": "laodong", "name": "劳动节", "quote": "劳动最光荣，奋斗正青春。", "rule": "fixed:5,1", "img": "festival/laodong.webp"}, {"id": "lixia", "name": "立夏", "quote": "立夏迎夏，草木繁盛。", "rule": "solar:45", "img": "festival/lixia.webp"}, {"id": "xiaoman", "name": "小满", "quote": "小满未满，恰是圆满。", "rule": "solar:60", "img": "festival/xiaoman.webp"}, {"id": "mangzhong", "name": "芒种", "quote": "芒种忙种，收获可期。", "rule": "solar:75", "img": "festival/mangzhong.webp"}, {"id": "duanwu", "name": "端午", "quote": "端午安康，龙舟竞渡。", "rule": "lunar:5,5", "img": "festival/duanwu.webp"}, {"id": "xiazhi", "name": "夏至", "quote": "夏至昼长，盛夏已至。", "rule": "solar:90", "img": "festival/xiazhi.webp"}, {"id": "xiaoshu", "name": "小暑", "quote": "小暑至，盛夏始。", "rule": "solar:105", "img": "festival/xiaoshu.webp"}, {"id": "dashu", "name": "大暑", "quote": "大暑炎炎，心静自凉。", "rule": "solar:120", "img": "festival/dashu.webp"}, {"id": "liqiu", "name": "立秋", "quote": "立秋凉风至，丰收在望。", "rule": "solar:135", "img": "festival/liqiu.webp"}, {"id": "qixi", "name": "七夕", "quote": "七夕鹊桥，星河有约。", "rule": "lunar:7,7", "img": "festival/qixi.webp"}, {"id": "zhongyuan", "name": "中元", "quote": "中元寄思，灯火慰人心。", "rule": "lunar:7,15", "img": "festival/zhongyuan.webp"}, {"id": "chushu", "name": "处暑", "quote": "处暑出暑，秋意渐凉。", "rule": "solar:150", "img": "festival/chushu.webp"}, {"id": "bailu", "name": "白露", "quote": "白露凝珠，秋凉渐起。", "rule": "solar:165", "img": "festival/bailu.webp"}, {"id": "zhongqiu", "name": "中秋", "quote": "中秋月圆，人月两团圆。", "rule": "lunar:8,15", "img": "festival/zhongqiu.webp"}, {"id": "qiufen", "name": "秋分", "quote": "秋分昼夜平，丰收满仓。", "rule": "solar:180", "img": "festival/qiufen.webp"}, {"id": "hanlu", "name": "寒露", "quote": "寒露凝霜，秋意渐深。", "rule": "solar:195", "img": "festival/hanlu.webp"}, {"id": "chongyang", "name": "重阳", "quote": "重阳登高，敬老安康。", "rule": "lunar:9,9", "img": "festival/chongyang.webp"}, {"id": "shuangjiang", "name": "霜降", "quote": "霜降柿红，秋将尽冬将至。", "rule": "solar:210", "img": "festival/shuangjiang.webp"}, {"id": "lidong", "name": "立冬", "quote": "立冬藏冬，暖意相伴。", "rule": "solar:225", "img": "festival/lidong.webp"}, {"id": "xiaoxue", "name": "小雪", "quote": "小雪初至，岁暮天寒。", "rule": "solar:240", "img": "festival/xiaoxue.webp"}, {"id": "daxue", "name": "大雪", "quote": "大雪纷飞，瑞雪兆丰年。", "rule": "solar:255", "img": "festival/daxue.webp"}, {"id": "dongzhi", "name": "冬至", "quote": "冬至阳生，饺子暖心。", "rule": "solar:270", "img": "festival/dongzhi.webp"}, {"id": "guoqing", "name": "国庆节", "quote": "山河锦绣，国泰民安。", "rule": "fixed:10,1", "img": "festival/guoqing.webp"}];
function hySunLon(ms){
  var T=((ms/86400000+2440587.5)-2451545)/36525;
  var L0=(280.46646+T*(36000.76983+0.0003032*T))%360; if(L0<0)L0+=360;
  var M=357.52911+T*(35999.05029-0.0001537*T), Mr=M*Math.PI/180;
  var C=(1.914602-T*(0.004817+0.000014*T))*Math.sin(Mr)+(0.019993-0.000101*T)*Math.sin(2*Mr)+0.000289*Math.sin(3*Mr);
  var om=(125.04-1934.136*T)*Math.PI/180;
  var lon=(L0+C-0.00569-0.00478*Math.sin(om))%360; return lon<0?lon+360:lon;
}
function hyTermMs(year,lon){ /* 该公历年内黄经=lon的交节时刻(ms) */
  var start=Date.UTC(year,0,1), prev=start, pl=hySunLon(prev);
  function dist(a,b){ var d=(b-a)%360; return d<0?d+360:d; }
  for(var i=1;i<=366;i++){
    var cur=start+i*86400000, cl=hySunLon(cur);
    if(dist(pl,lon)<=dist(pl,cl)&&dist(pl,cl)<2){
      var lo=prev,hi=cur;
      for(var k=0;k<42;k++){ var mid=(lo+hi)/2; if(dist(pl,hySunLon(mid))<dist(pl,lon))lo=mid; else hi=mid; }
      return hi;
    }
    prev=cur; pl=cl;
  }
  return null;
}
function hyNewMoonMs(k){ /* Meeus 朔时刻近似(ms),k=朔望月序(2000-01-06朔 k=0) */
  var T=k/1236.85;
  var JDE=2451550.09766+29.530588861*k+0.00015437*T*T-0.000000150*T*T*T+0.00000000073*T*T*T*T;
  var E=1-0.002516*T-0.0000074*T*T;
  var M=(2.5534+29.10535670*k-0.0000014*T*T-0.00000011*T*T*T)*Math.PI/180;
  var Mp=(201.5643+385.81693528*k+0.0107582*T*T+0.00001238*T*T*T-0.000000058*T*T*T*T)*Math.PI/180;
  var F=(160.7108+390.67050284*k-0.0016118*T*T-0.00000227*T*T*T+0.000000011*T*T*T*T)*Math.PI/180;
  var Om=(124.7746-1.56375588*k+0.0020672*T*T+0.00000215*T*T*T)*Math.PI/180;
  var c=-0.40720*Math.sin(Mp)+0.17241*E*Math.sin(M)+0.01608*Math.sin(2*Mp)+0.01039*Math.sin(2*F)
    +0.00739*E*Math.sin(Mp-M)-0.00514*E*Math.sin(Mp+M)+0.00208*E*E*Math.sin(2*M)
    -0.00111*Math.sin(Mp-2*F)-0.00057*Math.sin(Mp+2*F)+0.00056*E*Math.sin(2*Mp+M)
    -0.00042*Math.sin(3*Mp)+0.00042*E*Math.sin(M+2*F)+0.00038*E*Math.sin(M-2*F)
    -0.00024*E*Math.sin(2*Mp-M)-0.00017*Math.sin(Om)-0.00007*Math.sin(Mp+2*M)
    +0.00004*Math.sin(2*Mp-2*F)+0.00004*Math.sin(3*M)+0.00003*Math.sin(Mp+M-2*F)
    +0.00003*Math.sin(2*Mp+2*F)-0.00003*Math.sin(Mp+M+2*F)+0.00003*Math.sin(Mp-M+2*F)
    -0.00002*Math.sin(Mp-M-2*F)-0.00002*Math.sin(3*Mp+M)+0.00002*Math.sin(4*Mp);
  var A1=(299.77+0.107408*k-0.009173*T*T)*Math.PI/180, A2=(251.88+0.016321*k)*Math.PI/180,
      A3=(251.83+26.651886*k)*Math.PI/180, A4=(349.42+36.412478*k)*Math.PI/180,
      A5=(84.66+18.206239*k)*Math.PI/180, A6=(141.74+53.303771*k)*Math.PI/180,
      A7=(207.14+2.453732*k)*Math.PI/180, A8=(154.84+7.306860*k)*Math.PI/180,
      A9=(34.52+27.261239*k)*Math.PI/180, A10=(207.19+0.121824*k)*Math.PI/180,
      A11=(291.34+1.844379*k)*Math.PI/180, A12=(161.72+24.198154*k)*Math.PI/180,
      A13=(239.56+25.513099*k)*Math.PI/180, A14=(331.55+3.592518*k)*Math.PI/180;
  c+=0.000325*Math.sin(A1)+0.000165*Math.sin(A2)+0.000164*Math.sin(A3)+0.000126*Math.sin(A4)
    +0.000110*Math.sin(A5)+0.000062*Math.sin(A6)+0.000060*Math.sin(A7)+0.000056*Math.sin(A8)
    +0.000047*Math.sin(A9)+0.000042*Math.sin(A10)+0.000040*Math.sin(A11)+0.000037*Math.sin(A12)
    +0.000035*Math.sin(A13)+0.000023*Math.sin(A14);
  return (JDE+c-2440587.5)*86400000;
}
function hyDateStr(ms){ /* 北京时间日期 */
  var d=new Date(ms+8*3600000);
  function p(n){return (n<10?"0":"")+n;}
  return d.getUTCFullYear()+"-"+p(d.getUTCMonth()+1)+"-"+p(d.getUTCDate());
}
function hyDayMs(dateStr){ return Date.parse(dateStr+"T00:00:00+08:00"); }
function hyLunarOf(dateStr){ /* 返回 {month,day,leap} 农历;冬至所在月=十一月,无中气月=闰月 */
  var dayMs=hyDayMs(dateStr), year=+dateStr.slice(0,4);
  /* 找覆盖该日的朔月:朔日(北京日期)<=该日<下朔日 */
  var k=Math.round((dayMs-Date.UTC(2000,0,6))/ (29.530588861*86400000));
  var starts=[];
  for(var i=k-16;i<=k+3;i++){ var ms=hyNewMoonMs(i); starts.push({k:i,ms:ms,date:hyDateStr(ms)}); }
  var idx=-1;
  for(var j=0;j<starts.length-1;j++) if(starts[j].date<=dateStr&&dateStr<starts[j+1].date) idx=j;
  if(idx<0) return null;
  /* 中气时刻表(黄经0,30,...330)覆盖范围 */
  var terms=[];
  for(var y=year-2;y<=year+1;y++) for(var lon=0;lon<360;lon+=30) terms.push(hyTermMs(y,lon));
  terms.sort(function(a,b){return a-b;});
  function zhongqiIn(aMs,bMs){ /* [a,b) 内中气个数(按时刻) */
    var n=0; for(var t=0;t<terms.length;t++) if(terms[t]>=aMs&&terms[t]<bMs)n++; return n;
  }
  /* 从冬至月锚定:找 idx 之前最近的含冬至(黄经270)朔月=十一月 */
  var dongzhi=[];
  for(var y2=year-2;y2<=year+1;y2++) dongzhi.push(hyTermMs(y2,270));
  var anchor=-1;
  for(var a=idx;a>=0;a--){
    var hit=false;
    for(var d2=0;d2<dongzhi.length;d2++) if(dongzhi[d2]>=starts[a].ms&&dongzhi[d2]<starts[a+1].ms) hit=true;
    if(hit){ anchor=a; break; }
  }
  if(anchor<0) return null;
  var month=11, leap=false, curLeap=false;
  for(var m=anchor;m<=idx;m++){
    if(m===anchor){ month=11; curLeap=false; }
    else{
      var noZhong = zhongqiIn(starts[m].ms,starts[m+1].ms)===0;
      if(noZhong&&!leap){ curLeap=true; leap=true; /* 闰月同号 */ }
      else{ month=month%12+1; curLeap=false; }
    }
    if(m===idx){
      var day=Math.round((dayMs-hyDayMs(starts[m].date))/86400000)+1;
      var res={month:month,day:day,leap:curLeap};
      /* 2033年闰十一月难题(官方历法):2033-12-22起闰11月、2034-01-20腊月、02-19正月;
         纯天文无中气规则会误判为闰正月,按官方结果校正这一段 */
      if(dateStr>="2033-12-22"&&dateStr<="2034-01-19") res={month:11,day:day,leap:true};
      else if(dateStr>="2034-01-20"&&dateStr<="2034-02-18") res={month:12,day:day,leap:false};
      else if(dateStr>="2034-02-19"&&dateStr<="2034-03-20"&&res.leap) res={month:1,day:day,leap:false};
      return res;
    }
  }
  return null;
}
function hyFestivalHit(dateStr){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dateStr||"")) return null;
  var year=+dateStr.slice(0,4), hits=[];
  var lunar=null,lunarTried=false;
  for(var i=0;i<HY_FEST_DEFS.length;i++){
    var d=HY_FEST_DEFS[i], parts=d.rule.split(":"), kind=parts[0], arg=parts[1]||"";
    var ok=false;
    if(kind==="fixed"){ var f=arg.split(","); ok=(+dateStr.slice(5,7)===+f[0]&&+dateStr.slice(8,10)===+f[1]); }
    else if(kind==="solar"){ var ms=hyTermMs(year,+arg); ok=ms&&hyDateStr(ms)===dateStr; }
    else if(kind==="lunar"||kind==="chuxi"){
      if(!lunarTried){ lunar=hyLunarOf(dateStr); lunarTried=true; }
      if(lunar&&!lunar.leap){
        if(kind==="lunar"){ var f2=arg.split(","); ok=(lunar.month===+f2[0]&&lunar.day===+f2[1]); }
        else{ /* 除夕=腊月最后一天:明天是正月初一 */
          var tm=hyLunarOf(hyDateStr(hyDayMs(dateStr)+86400000));
          ok=(lunar.month===12&&tm&&tm.month===1&&tm.day===1&&!tm.leap);
        }
      }
    }
    if(ok) hits.push(d);
  }
  if(!hits.length) return null;
  /* 主节优先:传统/法定 > 节气(清明/冬至本身是节气定义,同日另有传统时以传统图/语录为主) */
  var main=hits[0];
  for(var h=0;h<hits.length;h++) if(hits[h].rule.indexOf("solar:")!==0){ main=hits[h]; break; }
  return {date:dateStr,names:hits.map(function(x){return x.name;}),ids:hits.map(function(x){return x.id;}),
          name:hits.map(function(x){return x.name;}).join(" · "),quote:main.quote,img:main.img,mainId:main.id};
}

if(typeof window!=="undefined") window.__HY_FESTIVAL={defs:HY_FEST_DEFS,hitFor:hyFestivalHit,lunarOf:hyLunarOf,termMs:hyTermMs,dateStr:hyDateStr};
