// ==UserScript==
// @name        Flex Rig Remote
// @namespace   https://kshc11-art.github.io/investing/
// @description Phone remote for the HeadRush Flex Prime on its own address (reads the rig; edits only on a TST- copy; scene recall and rig loading on any rig)
// @version     0.38.0
// @match       http://headrushflexprime.local/*
// @match       https://headrushflexprime.local/*
// @run-at      document-end
// @noframes
// @updateURL   https://kshc11-art.github.io/investing/web/flexrig.meta.js
// @downloadURL https://kshc11-art.github.io/investing/web/flexrig.user.js
// ==/UserScript==
/* Flex Rig remote (22 doc 3.2, plan v0.20.0). Runs on the device's own address, so it can call the device API
   (no CORS): GET/PUT /api/v1/object-properties<path>, GET /api/v1/object-meta<path>,
   POST /api/v1/object-method<path>/<method> (S166 docs/api.md, Flex Prime 5.2). Values travel as 0~1; the screen
   shows device units through the key's curve (x-options.normalizeAlgo 0/5/6/10), or the position only when the
   curve is unknown. One global name: window.__flexrigRemote. No requests leave the device address. One storage key on
   that address (v0.25.2, flexrig.remote.hold.v1): what was unresolved when the page closed, compared with the device
   on the next open and never sent by itself (holdBack); beside it the two switches kept on the phone (LD_KEY, WT_KEY). */
(function () {
  'use strict';
  var RV = '0.38.0';
  var GL = {"AmpCompGain":"앰프 보정 이득","ArpOn":"아르페지오 켜기","Attack":"동작이 걸리는 시간","Balance":"더블링 좌우 균형","Bass":"저역 EQ","Bottom":"저역 올림","Breakup":"스피커 찌그러짐","Bright":"브라이트 스위치","CabType":"캐비닛 모델","Color":"잔향 음색","Cutoff":"필터 자리","Decay":"사라지는 길이","Delay":"딜레이 시간","Delay_Synced":"박자로 정한 딜레이 시간","Depth":"모듈레이션 깊이","Drive":"찌그러짐 양","DryVol":"기타 원음 음량","Fdbk":"Chord Wham 내장 딜레이 반복","Feedback":"반복 · 되먹임","FilterMode":"필터 기울기·형식","Freq#":"Para EQ 밴드 주파수","Fuzz":"퍼즈 양","Gain":"증폭량","Gain#":"Para EQ 밴드 이득","GainA":"게인","HeadTilt":"테이프 헤드 기울기","HiGain":"Graphic EQ 고역 밴드","HiMidGain":"Graphic EQ 중고역 밴드","Highpass":"저역 컷","Hiss":"테이프 잡음","Intensity":"효과의 세기","Legacy":"음 처리 방식","Level":"블록 출력 음량","Linear":"고르게 커짐","LoGain":"Graphic EQ 저역 밴드","LoMidGain":"Graphic EQ 중저역 밴드","Master":"파워앰프 음량","MicType":"마이크 모델","Mid":"중역 EQ","MidBoost":"중역 올림","MidFreq":"Mid의 중심 주파수","MidGain":"Graphic EQ 중역 밴드","MinVolume":"Volume 블록 최소 음량","Mix":"원음과 효과음의 비율","Mode":"동작 방식","Noise":"신스 노이즈 성분","Octave":"신스 옥타브 이동","OctaveA":"첫째 옥타브 음량","OctaveB":"둘째 옥타브 음량","Offset":"시작점 이동","OnAxis":"마이크를 콘 중심에","OutGain":"캐비닛 출력 이득","PPTMono":"음 추적 방식","Pitch":"와미류 페달 위치","PostGain":"블록 출력 이득","Pre-Delay":"원음과 잔향 시작 사이 간격","PreDelay":"효과 시작 전 지연","PreGain":"블록 입력 이득","Presence":"고역 윤곽","Q#":"Para EQ 밴드 폭","Rate":"모듈레이션 속도","Rate_Synced":"박자로 정한 속도","RecordLevel":"테이프 녹음 레벨","Release":"동작이 풀리는 시간","Reso":"필터 공진","Resonance":"저역 울림","Separation":"두 음의 시간 간격","Setup":"신스 보이스 구성","Shape":"신스 파형","Size":"공간 크기","SltEQOn":"블록 EQ 켜기","SltMix":"Block Mix: 블록 안 원음·처리음 비율","SltPhase":"위상 뒤집기","SltPhaseR":"R쪽 위상 뒤집기","Stereo":"스테레오 출력 또는 위상 차","Sustain":"걸리는 양 · 음 길이","Sync":"Rig 템포에 맞춤","SynthVol":"신스 음량","Tails":"끈 뒤에도 잔향 유지","Threshold":"걸리기 시작하는 크기","Time":"잔향 시간","Tone":"고역 밝기","Treble":"고역 EQ","Trim":"앰프 출력 음량","Type":"형식 선택","Type#":"Para EQ 밴드 형식","VolTrack":"피킹 세기에 따른 음량","Volume":"블록 출력 음량","Width":"스테레오 폭","Wow":"테이프 속도 흔들림"};
  var GU = {"AmpCompGain":"dB","Color":"Hz","Delay":"ms","Freq#":"Hz","Gain#":"dB","HiGain":"dB","HiMidGain":"dB","Highpass":"Hz","LoGain":"dB","LoMidGain":"dB","MidFreq":"Hz","MidGain":"dB","OutGain":"dB","PostGain":"dB","Pre-Delay":"ms","PreGain":"dB","Rate":"Hz","Trim":"dB"};
  var BO = {"o":{"C2 Bass Chorus":"Boss CE-2B Bass Chorus","C2 Chorus":"Boss CE-2 Chorus","Chorus":"Boss CE-1 (Chorus Mode)","Dim Chorus":"Boss Waza Craft Dimension-C Chorus","Multi Chorus":"AIR Multichorus (Plug-in)","Budda Comp":"Budda Chakra Compressor","DynIII Comp":"Avid Dynamic III Comp (Plug-in)","Gray Comp":"Ross Compressor","AIR Delay":"Pro Tools AIR Delay (Plug-in)","BBD Delay":"EHX Deluxe Memory Man","Dyn Delay":"Pro Tools AIR Dynamic Delay (Plug-in)","M104 Analog Delay":"Moog Moogerfooger MF104M Analog Delay","Pitch Delay":"Boss PS-3","Reverse Delay":"Boss DD-5","Tape Echo":"Maestro Echoplex EP-3","Time Warp":"Digitech Space Station (Warp Mode)","8-Bit Crush":"OTO Biscuit","B Dist 7000":"Darkglass Microtubes B7K Ultra V2 Bass Preamp","Black Death":"ProCo Rat","Black Op":"ProCo Rat","D1 Dist":"Boss DS-1","DC Distort":"Avid Custom Distortion (Eleven Rack)","MX Dist":"MXR Distortion","Oct Fuzz":"Dunlop JH-OC1 Octavio","Round Fuzz":"Dunlop Fuzz Face","Tri Fuzz":"EHX Big Muff Pi","Auto Swell":"Digitech Crescendo","Hold":"Electro-Harmonix Freeze","Acoust Sim":"Boss Acoustic Simulator","Bass EQ":"Avid Custom EQ (Eleven Rack)","Graphic EQ":"Avid Custom Graphic EQ (Eleven Rack)","Para EQ":"Avid Custom Parametric EQ (Eleven Rack)","Promise EQ":"Providence DBS-1 Bass EQ","Ten Freq EQ":"MXR M108 Ten Band EQ","Black Wah":"MXR Cry Baby","Bud Wah":"Budda BudWah","Env Filter":"DOD FX25 Envelope Filter","More Wah":"Morley Wah","Shine Wah":"Vox V486","Tron Filter":"Mu-Tron III Envelope Filter","White Bass Wah":"Dunlop Cry Baby 105Q Bass Wah","Auto-Tune":"Antares Auto-Tune","Anxiety OD":"Fulltone OCD","Anxiety OD V2":"Fulltone OCD (HeadRush Mod)","B2 Drive":"Boss BD-2 Blues Driver","D250 Drive":"DOD Overdrive Preamp 250","Glorious Drive":"JHS Morning Glory","Green JRC-OD":"Ibanez TS808","Greener":"Maxon/Ibanez Tube Screamer (ReValver Mod)","Greener Lite":"Maxon/Ibanez Tube Screamer (ReValver Mod)","Jimmy OD":"MXR Timmy","K Drive":"Klon Centaur","Palace OD":"MXR Duke of Tone","S1 Drive":"Boss SD-1 Super Overdrive","Sher'ff":"Marshall Guv'nor","Treble Booster":"Dallas Rangemaster Treble Booster","White Boost":"Xotic RC Booster","Flanger":"Avid Eleven Rack Flanger","Orange Phaser":"MXR Phase 90","Square-Phase":"MXR Phase 90","Stone Phaser":"EHX Small Stone","Tron Phaser":"Mu-Tron Phasor II","Vibe Phaser":"Shin-ei Uni-Vibe","Chord Wham":"Digitech Whammy (Polyphonic)","Drop Tune":"Digitech Drop","Harm":"Digitech Whammy (Harmony)","Octaves":"Boss OC-2 Octave","Wham":"Digitech Whammy (Classic)","AIR Reverb":"Pro Tools AIR Reverb (Plug-in)","Eleven Reverb":"Avid Reverb One (Eleven Rack)","Spring Reverb":"Fender Spring Reverb","Gate":"Rocktron Hush","Panner":"Avid Panner (Eleven Rack)","Rotary":"AIR Rotary Module (Plug-in)","Tremolo":"Boss TR-2 Tremolo","Vibrato":"Boss CE-1 (Vibrato Mode)"},"w":[["marshall","마샬"],["fender","펜더"],["vox","복스"],["boss","보스"],["ibanez","아이바네즈"],["maxon","맥슨"],["boogie","메사 부기"],["orange","오렌지"],["ampeg","암펙"],["soldano","솔다노"],["peavey","피비"],["bogner","보그너"],["engl","엥글"],["diezel","디젤"],["matchless","매치리스"],["roland","롤랜드"],["royer","로이어"],["shure","슈어"],["sennheiser","젠하이저"],["neumann","노이만"],["randall","랜달"],["hartke","하케"],["dunlop","던롭"],["digitech","디지텍"],["moog","무그"],["fulltone","풀톤"],["xotic","엑조틱"],["proco","프로코"],["darkglass","다크글래스"],["electro-harmonix","일렉트로 하모닉스 EHX"],["ehx","일렉트로 하모닉스"],["ross","로스"],["morley","몰리"],["mu-tron","뮤트론"],["budda","부다"],["ts808","튜브 스크리머 Tube Screamer"],["tube screamer","튜브 스크리머"],["klon","클론"],["clone","클론"],["centaur","센타우르 켄타우로스"],["rat","랫"],["big muff","빅 머프"],["blues driver","블루스 드라이버"],["super overdrive","슈퍼 오버드라이브"],["overdrive","오버드라이브"],["distortion","디스토션"],["guv'nor","가버너"],["rangemaster","레인지마스터"],["treble booster","트레블 부스터"],["rc booster","알씨 부스터"],["morning glory","모닝 글로리"],["timmy","티미"],["duke of tone","듀크 오브 톤"],["ocd","오씨디"],["fuzz face","퍼즈 페이스"],["octavio","옥타비오 옥타비아"],["ds-1","디에스원 DS1"],["sd-1","에스디원 SD1"],["bd-2","비디투 BD2"],["biscuit","비스킷"],["memory man","메모리 맨"],["echoplex","에코플렉스"],["freeze","프리즈"],["crescendo","크레센도"],["phase 90","페이즈 90"],["small stone","스몰 스톤"],["uni-vibe","유니바이브"],["dimension-c","디멘션"],["chorus","코러스"],["flanger","플랜저"],["vibrato","비브라토"],["tremolo","트레몰로"],["rotary","로터리"],["cry baby","크라이 베이비"],["wah","와우"],["envelope filter","엔벨로프 필터"],["whammy","와미"],["octave","옥타브"],["spring reverb","스프링 리버브"],["reverb","리버브"],["delay","딜레이"],["hush","허쉬"],["compressor","컴프레서"],["auto-tune","오토튠"],["acoustic simulator","어쿠스틱 시뮬레이터"],["twin reverb","트윈 리버브"],["deluxe reverb","디럭스 리버브"],["princeton","프린스턴"],["bassman","베이스맨"],["plexi","플렉시"],["bluesbreaker","블루스브레이커"],["rectifier","렉티파이어 렉티"],["jazz chorus","재즈 코러스"],["top boost","탑 부스트"],["powerball","파워볼"]]};
  var KD = {"k":["wah|와우·필터","pitch|피치","comp|컴프·게이트","drive|드라이브","eq|EQ","amp|앰프","cab|캐비닛","mod|모듈레이션","vol|볼륨·루프","delay|딜레이","reverb|리버브","voc|보컬·신스"],"b":{"wah":"AIR Filter|Black Wah|Bud Wah|Env Filter|More Wah|Shine Wah|Tron Filter|White Bass Wah","pitch":"12 String|Chord Wham|Drop Tune|Harm|Octaves|Octaves Up|Smart Harm|Up Tune|Wham","comp":"Budda Comp|DynIII Comp|Gate|Gray Comp|Kaften Gate|Noise Filter|Pressor|Side Comp|Slammer","drive":"오버드라이브:Anxiety OD|Anxiety OD V2|B2 Drive|Budda OM OD|Budda ZenMan|D250 Drive|Glorious Drive|Green JRC-OD|Greener|Greener Lite|Grinder Bass OD|Jimmy OD|K Drive|Palace OD|S1 Drive|Sher'ff|Treble Booster|White Boost;디스토션·퍼즈:8-Bit Crush|B Dist 7000|Black Death|Black Op|D1 Dist|DC Distort|MX Dist|Oct Fuzz|Round Fuzz|Slab O Meat|Tri Fuzz","eq":"Acoust Sim|Acoustic Pre|Auto Q 8 Band EQ|Bass EQ|G EQ|Graphic EQ|Para EQ|Promise EQ|Ten Freq EQ","amp":"Amp|ReValver Amp|Amp Clone|SuperClone|Pedal Clone","cab":"Cab|ReValver Cab|IR|IR (1024)","mod":"코러스:Budda Karma Chorus|C2 Bass Chorus|C2 Chorus|Chorus|Detune|Dim Chorus|Multi Chorus;페이저·플랜저:AIR Flanger|Analog Flanger|Digital Flanger|Flanger|Orange Phaser|Ring Mod|Square-Phase|Stone Phaser|Tron Phaser|Vibe Phaser;트레몰로·로터리:AIR Vibrato|Panner|Rotary|Tremolo|Tube Tremolo|Vibrato","vol":"Auto Swell|Feedback|FX-Loop|Hold|Sustain|Volume","delay":"Again Delay|AIR Delay|BBD Delay|Budda Samsara Delay|Dyn Delay|Grain Delay|M104 Analog Delay|Multi Delay|Pitch Delay|Reso Delay|Reverse Delay|Stereo Doubler|Tape Echo|Time Warp","reverb":"AIR Reverb|C-Verb|Eleven Reverb|Party Verb|Shimmer|Spring Guru|Spring Reverb","voc":"보컬:Auto-Tune|De-Esser|Vocal Distortion|Vocal Doubler|Vocal Harmony|Vocal Stutter|Vocoder;신스·리듬:Ambi Verb|DB-33|Electric|Hybrid|Kill Seq|Splicer"}};
  var SV = {"b":{"buddacomp":"comp","dyniiicomp":"comp","graycomp":"comp","pressor":"comp","sidecomp":"comp","slammer":"comp","treblebooster":"boost","whiteboost":"boost","jimmyod":"drive","palaceod":"drive","anxietyod":"drive","anxietyodv2":"drive","b2drive":"drive","buddaomod":"drive","buddazenman":"drive","d250drive":"drive","greenjrcod":"drive","greener":"drive","greenerlite":"drive","grinderbassod":"drive","kdrive":"drive","s1drive":"drive","sherff":"drive","gloriousdrive":"drive","8bitcrush":"dist","bdist7000":"dist","blackdeath":"dist","blackop":"dist","d1dist":"dist","dcdistort":"dist","mxdist":"dist","slabomeat":"dist","octfuzz":"fuzz","roundfuzz":"fuzz","trifuzz":"fuzz","acoustsim":"eq","acousticpre":"eq","autoq8bandeq":"eq","basseq":"eq","geq":"eq","graphiceq":"eq","paraeq":"eq","promiseeq":"eq","tenfreqeq":"eq","airfilter":"wah","blackwah":"wah","budwah":"wah","envfilter":"wah","morewah":"wah","shinewah":"wah","tronfilter":"wah","whitebasswah":"wah","uptune":"pitch","chordwham":"pitch","droptune":"pitch","harm":"pitch","octaves":"pitch","octavesup":"pitch","smartharm":"pitch","wham":"pitch","buddakarmachorus":"chorus","c2basschorus":"chorus","c2chorus":"chorus","chorus":"chorus","detune":"chorus","dimchorus":"chorus","multichorus":"chorus","airflanger":"flanger","analogflanger":"flanger","digitalflanger":"flanger","flanger":"flanger","orangephaser":"phaser","squarephase":"phaser","stonephaser":"phaser","tronphaser":"phaser","vibephaser":"phaser","airvibrato":"trem","panner":"trem","rotary":"trem","tremolo":"trem","tubetremolo":"trem","vibrato":"trem","ringmod":"trem","againdelay":"delay","airdelay":"delay","bbddelay":"delay","buddasamsaradelay":"delay","dyndelay":"delay","m104analogdelay":"delay","pitchdelay":"delay","resodelay":"delay","reversedelay":"delay","stereodoubler":"delay","tapeecho":"delay","timewarp":"delay","multidelay":"delay","graindelay":"delay","airreverb":"reverb","elevenreverb":"reverb","partyverb":"reverb","shimmer":"reverb","springreverb":"reverb","springguru":"reverb","cverb":"reverb","autoswell":"dyn","feedback":"dyn","hold":"dyn","volume":"dyn","sustain":"dyn","gate":"dyn","kaftengate":"dyn","noisefilter":"dyn","amp":"amp","revalveramp":"amp","cab":"cab","ambiverb":"synth","hybrid":"synth","electric":"synth","db33":"synth","killseq":"synth","splicer":"synth"},"u":{"comp":[["고른 아르페지오","graycomp|buddacomp|dyniiicomp|pressor|sidecomp|slammer",[["Sustain",40],["Level",50]]],["커팅","graycomp|buddacomp|dyniiicomp|pressor|sidecomp|slammer",[["Sustain",60],["Level",50]]],["티 안 나게","dyniiicomp|buddacomp|graycomp|pressor|sidecomp",[["Threshold",-24],["Ratio",3],["Attack",5],["Release",120],["Knee",10],["Gain",4]]],["긴 리드","dyniiicomp|buddacomp|graycomp|pressor|sidecomp",[["Threshold",-32],["Ratio",5],["Attack",20],["Release",300],["Knee",10],["Gain",9]]],["어택 살린 병렬","dyniiicomp|buddacomp|graycomp|pressor|sidecomp",[["Threshold",-36],["Ratio",8],["Attack",1],["Release",150],["Knee",5],["Gain",10]]]],"boost":[["크런치를 리드로","whiteboost|treblebooster",[["Gain",20],["Bass",40],["Treble",50],["Volume",65]]],["늘 켜는 밑바탕","whiteboost|treblebooster",[["Gain",10],["Bass",50],["Treble",50],["Volume",55]]],["브리티시 밀기","treblebooster|whiteboost",[["Boost",65]]]],"drive":[["하이게인 조이기","greenjrcod|anxietyod|anxietyodv2|b2drive|buddaomod|buddazenman|d250drive|gloriousdrive|greener|greenerlite|grinderbassod|jimmyod|kdrive|palaceod|s1drive|sherff",[["Drive",0],["Tone",60],["Level",80]]],["늘 켜 두는 두께","kdrive|anxietyod|anxietyodv2|b2drive|buddaomod|buddazenman|d250drive|gloriousdrive|greenjrcod|greener|greenerlite|grinderbassod|jimmyod|palaceod|s1drive|sherff",[["Drive",20],["Tone",50],["Level",70]]],["블루스","b2drive|anxietyod|anxietyodv2|buddaomod|buddazenman|d250drive|greenjrcod|greener|greenerlite|grinderbassod|jimmyod|kdrive|palaceod|s1drive|sherff",[["Gain",35],["Tone",50],["Level",60]]],["코드 크런치","palaceod|anxietyod|anxietyodv2|b2drive|buddaomod|buddazenman|d250drive|gloriousdrive|greenjrcod|greener|greenerlite|grinderbassod|jimmyod|kdrive|s1drive|sherff",[["Type","OD"],["Drive",40],["Tone",55],["Volume",55]]],["노래하는 리드","greenjrcod|anxietyod|anxietyodv2|b2drive|buddaomod|buddazenman|d250drive|gloriousdrive|greener|greenerlite|grinderbassod|jimmyod|kdrive|palaceod|s1drive|sherff",[["Drive",30],["Tone",50],["Level",70]]]],"dist":[["거친 리프","blackdeath|blackop|d1dist|dcdistort|mxdist|slabomeat|d1dist",[["Distortion",50],["Filter",40],["Volume",50]]],["코드 벽","d1dist|blackdeath|blackop|dcdistort|mxdist|slabomeat",[["Dist",40],["Tone",45],["Level",55]]],["크런치 앰프에 얹기","mxdist|blackdeath|blackop|d1dist|dcdistort|slabomeat|d1dist",[["Dist",30],["Output",60]]],["낮은 튜닝 윤곽","bdist7000",[["Drive",40],["Blend",50],["Bass",0],["LoMids",0],["HiMids",2],["HiMidFreq",1500],["Treble",0],["Bite","Flat"],["Growl","Flat"]]]],"fuzz":[["벽 같은 리프","trifuzz|octfuzz|roundfuzz",[["Sustain",65],["Tone",45],["Volume",50]]],["볼륨으로 맑아지는 퍼즈","roundfuzz|octfuzz|trifuzz",[["Fuzz",70],["Volume",50]]],["어둡고 낮은 퍼즈","trifuzz|octfuzz|roundfuzz",[["Sustain",80],["Tone",35],["Volume",50]]],["옥타브 솔로","octfuzz|roundfuzz|trifuzz",[["Drive",70],["Volume",50]]],["코드가 번지는 벽","trifuzz|octfuzz|roundfuzz",[["Sustain",60],["Tone",50],["Volume",50]]]],"eq":[["게인 앞 저역 정리","paraeq",[["Type1","12dB"],["Freq1",75],["Freq2",140],["Gain2",-3],["Q2",1.0]]],["솔로 앞으로","graphiceq",[["MidGain",2.0],["HiMidGain",1.5],["Gain",3.0]]],["따가움 걷어 내기","paraeq",[["Type4","12dB"],["Freq4",6500],["Freq3",3200],["Gain3",-2],["Q3",1.0]]],["전화기 소리","paraeq",[["Type1","24dB"],["Freq1",400],["Type4","24dB"],["Freq4",3000],["Gain2",3],["Freq2",1200],["Q2",1.0]]],["통기타 흉내","acoustsim",[["Mode","Standard"],["Body",50],["Tone",55],["Level",50]]]],"wah":[["펑크 커팅","envfilter",[["Range",50],["Sensitivity",50]]],["반쯤 밟은 리드","budwah",[["Pedal",55]]],["박자에 맞춘 필터","airfilter",[["LFOSync",true],["LFORate_Synced","1/2"],["LFODepth",50],["Freq",800],["Reso",30],["Mode","12dB"],["Mix",100]],2,"LFORate",1],["끈적한 신스 필터","tronfilter",[["Mode","BP"],["Freq",250],["Reso",60],["LFODepth",60],["Mix",80]]]],"pitch":[["반음 내린 튜닝","droptune",[["Mode","Down 1"],["Mix",100],["Level",0],["Legacy",false]]],["아래로 두껍게","octaves",[["OctaveA",65],["OctaveB",0],["Mix",45]]],["위 옥타브 리드","octavesup",[["OctaveA",40],["OctaveB",0],["Mix",30]]],["두 기타 솔로","smartharm",[["Scale","Min"],["Key","E"],["Pitch1","3rd"],["Mix",45]]],["와미 솔로","wham|chordwham",[["Mode","+ 1 Oct"],["Pitch",0],["Offset",0]]]],"chorus":[["맑은 아르페지오","c2chorus|buddakarmachorus|c2basschorus|chorus|multichorus",[["Sync",false],["Rate",0.8],["Depth",30]]],["80년대 넓은 클린","multichorus|buddakarmachorus|c2basschorus|c2chorus|chorus",[["Sync",false],["Rate",0.8],["Depth",40],["Mix",50],["Width",80],["LoCut",200]]],["흔들림 없이 두껍게","detune",[["Detune1",-8],["Detune2",8],["Delay1",12],["Delay2",20],["Mix",40],["Width",100],["Voices","Two"]]],["빠른 회전 느낌","chorus|buddakarmachorus|c2basschorus|c2chorus|multichorus",[["Sync",false],["Rate",5],["Depth",15],["Feedback",0],["Mix",50]]]],"flanger":[["느린 쓸기","flanger|airflanger",[["Sync",false],["Rate",0.3],["Depth",60],["Feedback",40]]],["제트기","airflanger|flanger",[["Sync",false],["Rate",0.1],["Depth",90],["Feedback",80],["Mix",50],["Width",70]]],["한 마디에 한 번","airflanger|flanger",[["Sync",true],["Rate_Synced","Bar"],["Depth",60],["Feedback",45],["Mix",45]],4,"Rate",1],["얇은 코러스처럼","flanger|airflanger",[["Sync",false],["Rate",0.5],["Depth",25],["Feedback",0],["PreDelay",4]]]],"phaser":[["펑크 커팅","orangephaser|squarephase|stonephaser|tronphaser|vibephaser",[["Sync",false],["Rate",0.4]]],["물결치는 클린","stonephaser|orangephaser|squarephase|tronphaser|vibephaser",[["Sync",false],["Rate",0.3],["Depth",70],["Feedback",30],["Mix",50]]],["뜨거운 리드","orangephaser|squarephase|stonephaser|tronphaser|vibephaser",[["Sync",false],["Rate",0.5]]],["출렁이는 전구","vibephaser|orangephaser|squarephase|stonephaser|tronphaser",[["Sync",false],["Rate",2],["Depth",60],["Mode","Chorus"],["Volume",50]]],["두 박에 한 번","tronphaser|orangephaser|squarephase|stonephaser|vibephaser",[["Sync",true],["Rate_Synced","1/2"],["Depth",55],["Feedback",40],["Mix",50]],2,"Rate",1]],"trem":[["앰프 트레몰로","tubetremolo|tremolo",[["Sync",false],["Rate",5],["Depth",45],["Saturation",20]]],["8분으로 자르기","tremolo|tubetremolo",[["Sync",true],["Rate_Synced","1/8"],["Depth",90],["Shape",80]],0.5,"Rate",1],["낡은 테이프","vibrato",[["Sync",false],["Rate",4],["Depth",25],["Width",50]]],["도는 스피커","rotary",[["Cabinet","122"],["Move",true],["Speed",false],["Mix",100],["Balance",0]]],["좌우로 오가기","panner",[["Sync",true],["Rate_Synced","1/2"],["Depth",70],["Shape",20],["Pan",0]],2,"Rate",1]],"delay":[["슬랩백","tapeecho|againdelay|airdelay|bbddelay|buddasamsaradelay|dyndelay|m104analogdelay|multidelay",[["Sync",false],["Delay",95],["Feedback",5],["RecordLevel",60],["Mix",25]]],["점8분 리드","tapeecho|againdelay|airdelay|bbddelay|buddasamsaradelay|dyndelay|m104analogdelay|multidelay",[["Sync",true],["Delay_Synced","3/16"],["Feedback",25],["Mix",18]],0.75,"Delay"],["넓은 배경","airdelay|againdelay|bbddelay|buddasamsaradelay|dyndelay|m104analogdelay|multidelay|tapeecho",[["Sync",true],["Delay_Synced","1/4"],["Feedback",45],["Width",100],["FdbkHighCut",3000],["LoCut",250],["Mix",28]],1,"Delay"],["넓은 배경","bbddelay|againdelay|airdelay|buddasamsaradelay|dyndelay|m104analogdelay|multidelay|tapeecho",[["Sync",true],["Delay_Synced","1/4"],["Feedback",45],["Mix",28]],1,"Delay"],["넓은 배경","tapeecho|againdelay|airdelay|bbddelay|buddasamsaradelay|dyndelay|m104analogdelay|multidelay",[["Sync",true],["Delay_Synced","1/4"],["Feedback",45],["RecordLevel",45],["Mix",28]],1,"Delay"],["두껍게","stereodoubler",[["Intensity",50],["Separation",20],["Width",70]]],["두껍게","bbddelay|againdelay|airdelay|buddasamsaradelay|dyndelay|m104analogdelay|multidelay|tapeecho",[["Sync",false],["Delay",32],["Feedback",0],["Mix",40]]],["두껍게","tapeecho|againdelay|airdelay|bbddelay|buddasamsaradelay|dyndelay|m104analogdelay|multidelay",[["Sync",false],["Delay",28],["Feedback",0],["RecordLevel",50],["Mix",40]]],["두껍게","airdelay|againdelay|bbddelay|dyndelay|m104analogdelay|multidelay|tapeecho",[["Sync",false],["Delay",25],["Feedback",0],["Width",100],["Mix",40]]],["비켜 주는 리드","dyndelay|againdelay|airdelay|bbddelay|buddasamsaradelay|m104analogdelay|multidelay|tapeecho",[["Sync",true],["Delay_Synced","1/4"],["Feedback",35],["EnvMix",-60],["EnvRate",0.3],["HiCut",5000],["LoCut",200],["Mix",30]],1,"Delay"]],"reverb":[["합주 기본","airreverb|elevenreverb|partyverb|springguru|springreverb",[["Mode","Room"],["Mix",12],["Tails",true]]],["단단한 리드","elevenreverb|airreverb|partyverb",[["Mode","Studio"],["Decay",35],["Tone",60],["Pre-Delay",20],["Mix",12],["Tails",true]]],["느린 곡 홀","elevenreverb|airreverb|partyverb",[["Mode","Concert Hall"],["Decay",55],["Tone",45],["Pre-Delay",30],["Mix",25],["Tails",true]]],["서프 · 로커빌리","springreverb|airreverb|partyverb|springguru",[["Decay",3],["Mix",32],["Tails",true]]],["떠 있는 배경","shimmer",[["Interval","+ 1 Oct"],["ReverbTime",70],["Mix",30]]]],"dyn":[["하이게인 잡음 닫기","gate",[["Threshold",-60],["Release",120]]],["뚝 끊는 리프","kaftengate",[["Thresh",-50],["Attack",0.5]]],["활로 켜는 소리","autoswell",[["Threshold",30],["Attack",350],["Mode","Slow"]]],["볼륨 페달","volume",[["Volume",100],["MinVolume",0]]],["화음 붙잡기","hold",[["Mix",60],["Level",-6],["Attack","400 ms"],["Release","1.0 s"]]]],"amp":[["늘 쓰는 클린","64blackluxnorm",[["GainA",35],["Bass",40],["Treble",60]]],["찰랑이는 반주","66achiboost",[["GainA",25],["Bass",40],["Treble",55]]],["코드 크런치","68plexiglas50w",[["GainA",55],["Bass",45],["Mid",60],["Treble",55],["Presence",50]]],["록 리듬","82lead800100w",[["GainA",45],["Mid",60],["Treble",55]]],["조인 하이게인","92treadplatemodern",[["GainA",55],["Mid",45],["Presence",50]]]],"cab":[["맑고 둥근 클린","1x12blackpanellux|cab",[["MicType","Dyn 57"],["OnAxis",false],["Breakup",0],["OutGain",0]]],["합주를 뚫는 드라이브","4x12green25w|cab",[["MicType","Dyn 57"],["OnAxis",true],["Breakup",0],["OutGain",0]]],["부드러운 리드","4x12classic30w|cab",[["MicType","Dyn 57"],["OnAxis",false],["Breakup",15],["OutGain",0]]],["찰랑이는 스트로크","2x12acblue|cab",[["MicType","Dyn 57"],["OnAxis",true],["Breakup",0],["OutGain",0]]]],"synth":[["현악 패드","hybrid",[["Octave","+/-0"],["Setup","Detune 1"],["Shape","Super Saw 1"],["Attack",55],["Release",60],["DryVol",0],["SynthVol",80],["FilterMode","12dB"],["Highpass",150],["Cutoff",45],["Reso",10],["PPTMono",false]]],["톱니 리드","hybrid",[["Setup","Single"],["Shape","Saw"],["Attack",0],["Release",30],["DryVol",20],["SynthVol",80],["Cutoff",50],["Reso",20],["PPTMono",true]]],["오르간 반주","db33",[["Octave","+/-0"],["Attack",0],["Release",10],["DryVol",20],["SynthVol",80],["RotOn",true],["RotMove",true],["PPTMono",false]]],["옥타브 튀는 리프","killseq",[["PattA","Straight"],["SpeedA","x 1"],["ModPattA","1"],["ModPreset","Toggle +12"],["Attack",5],["Decay",60],["Sync","BPM"],["BPMManual",125],["OnPluck","Resync 1/16"]]],["코드 자르기","splicer",[["Category","Simple 1"],["Pattern","1"],["Gate",50],["Attack",5],["Decay",50],["Mix",100],["Speed","x 1"],["Sync","BPM"],["BPMManual",96]]]]},"t":{"comp":{"Sustain":"|음이 길게 남고 셈여림이 줄어듦|25~60|올린 만큼 음 사이 잡음도 커짐: 하이게인 Scene에서는 끄거나 30 아래","Level":"|켰을 때 커지고 앰프를 더 밂|45~60|켜고 끈 크기가 같게 둔 뒤 비교","Compression":"누르는 양|더 눌리고 길어짐|25~55","Sensitivity":"걸리는 민감도|약한 음부터 눌림 [추론]|30~55","Threshold":"|큰 음만 눌림|-32~-18|숫자보다 미터: 가장 세게 칠 때 3~6 dB 줄면 맞음. 기타나 픽업을 바꾸면 다시 맞춤","Ratio":"누르는 비율|문턱 위가 평평해짐|2~6|10 위로는 리미터: 차이가 거의 없음","Attack":"|피크 소리가 지나간 뒤 눌림: 또렷함|5~30|낮은 E는 한 번 떨리는 데 12 ms: 3 ms 아래에서는 저음이 거칠어질 수 있음","Attack@buddacomp":"|한쪽 끝에서 피크 소리가 남음|30~70|어느 쪽이 느린지는 [실기확인]: 커팅을 치며 두 끝을 비교","Attack@slammer":"|피크 소리가 남음|8~30|ms로 보임 [추론]","Release":"|눌린 채 이어져 고르고 차분함|80~300|다음 음이 오기 전에 풀려야 함: 120 BPM 8분이면 250 ms 안쪽","Knee":"꺾이는 부드러움|언제 눌리는지 티가 안 남|6~20","Gain":"|줄어든 만큼 되올림|2~10|줄어든 dB의 절반부터. 잡음도 같은 dB만큼 커짐","Gain@buddacomp":"|따뜻하게 물들고 더 눌림|20~50","Gain@pressor":"|커짐|40~60|켜고 끈 크기가 같게 [추론]","Gain@slammer":"|커짐|40~60|켜고 끈 크기가 같게 [추론]"},"boost":{"Boost":"미는 양|앰프가 더 찌그러지고 고역이 앞으로|45~75|밝은 앰프에 On-Axis까지 켜져 있으면 50 아래에서 시작","Gain":"|부스트 자체가 살짝 찌그러짐|10~35|찌그러짐은 앰프에 맡기고 여기는 낮게","Volume":"|찌그러진 앰프는 더 찌그러지고 맑은 앰프는 커짐|55~75|솔로가 커지길 바라면 앰프 뒤의 EQ로: 앰프 앞에서는 게인만 늘 수 있음","Bass":"|두꺼움. 하이게인 앞에서는 뭉개짐|30~50","Treble":"|피크 소리와 윤곽이 앞으로|45~60"},"drive":{"Drive":"|서스테인이 늘고 셈여림이 줄어듦|15~45|솔로가 안 들릴 때 올리면 더 묻힘: 그때는 Level","Gain":"=Drive","Gain@gloriousdrive":"|게인과 두께가 늘어남 [추론]","Level":"|맑은 앰프에서는 커지고, 이미 찌그러진 앰프에서는 더 찌그러짐|50~75|켜고 끈 크기를 맞춘 뒤 음색을 판단: 큰 쪽이 늘 좋게 들림","Volume":"=Level","Tone":"|피크 소리와 윤곽이 살아남|45~60|집 소리 크기에서 맞춘 밝기는 큰 소리에서 따가움: 합주실에서 5쯤 내림","Bass":"|두꺼움. 게인이 높으면 뭉개짐|35~50","Bass@jimmyod":"|원본은 오른쪽이 저역 컷|20~60|HeadRush도 같은 방향인지 [실기확인]: 돌려 보고 얇아지는 쪽이 컷","Treble":"|피크 소리가 앞으로|40~60","Treble@jimmyod":"|원본은 오른쪽이 고역 컷|20~60|HeadRush도 같은 방향인지 [실기확인]","Middle":"중역|솔로가 밴드 앞으로 나옴|50~70","Clarity":"원음 윤곽|어택이 또렷|40~70|베이스용 페달: 드롭 튜닝 리프에서 저음 윤곽을 남길 때","Boost":"솔로 부스트|솔로가 커짐|30~60|ToggleBoost가 켜져 있을 때만 들림","SoftClip":"클리핑 방식|||셋 가운데 가장 덜 눌리는 번호는 부스트, 가장 눌리는 번호는 리드에. 번호와 방식의 짝은 [실기확인]","Type":"||||Boost=거의 안 찌그러짐: 앰프 밀기;OD=코드 크런치;Dist=더 눌리고 거침: 리드","Hi-Lo":"음색 스위치||||켜짐(High)=밝고 커서 앰프를 더 밂 [추론];꺼짐(Low)=둥글고 원음에 가까움 [추론]","EQ":"음색 스위치||||꺼짐(Phat)=저역이 두꺼움: 싱글 코일;켜짐(Vintage)=가벼움: 험버커와 낮은 튜닝","ToggleBoost":"부스트 켜기|솔로에서 켬||Scene으로 켜면 발 하나로 됨","ToggleDist":"드라이브 켜기|찌그러짐을 씀","Hi-Cut":"고역 줄이기|싱글 코일의 따가움이 줄어듦"},"dist":{"Distortion":"찌그러짐|서스테인이 늘고 어택이 눌림|30~60|70 위로는 찌그러짐보다 잡음이 늘어남","Dist":"=Distortion","Drive":"=Distortion","Gain":"=Distortion","Drive@8bitcrush":"|거칠게 깨짐|0~6|dB로 보임 [추론]","Volume":"출력 크기|앰프를 더 밂|40~60|켜고 끈 크기가 같게","Level":"=Volume","Output":"=Volume","Filter":"고역 깎기|어두워짐: 원본이 고역을 깎는 필터|30~55|톤 노브와 방향이 반대일 수 있음 [실기확인]","Cutoff":"|밝아짐 [추론]|40~65","Tone":"|따갑고 또렷|35~55|디스토션은 배음이 많아 OD보다 10쯤 낮게","Treble":"|윤곽이 앞으로|40~60","Treble@bdist7000":"|줄 긁는 소리가 나옴|-4~4|dB 눈금 [추론]","Bass":"|두꺼움|35~50","Bass@bdist7000":"|몸통이 두꺼움|-4~2|dB 눈금 [추론]. 베이스가 있으면 0 아래","DistLev":"찌그러진 쪽 크기|거친 소리가 커짐|40~60|Blend와 함께 정함 [추론]","Blend":"원음과 섞기|찌그러진 쪽이 많아짐 [추론]|35~65|낮은 튜닝일수록 맑은 쪽을 남김","Master":"|커짐|40~60","LoMids":"중저역|몸통이 나옴|-4~2|LoMidFreq 자리의 dB","HiMids":"중고역|합주에서 앞으로|0~4|HiMidFreq 자리의 dB","LoMidFreq":"중저역 자리|콧소리 쪽|300~600|뭉치면 300~400 Hz를 깎음","HiMidFreq":"중고역 자리|피크 소리 쪽|1000~2000","Bite":"클립 전 고역||||Flat=그대로;Emph=고역을 세게 찌그러뜨림: 슬랩·피크;De-Emph=고역을 덜 찌그러뜨림: 부드러움","Growl":"클립 전 저역||||Flat=그대로;Lo-Emph=저역을 세게: 두껍고 거침;Hi-Emph=저역을 덜: 조여짐","Freq":"필터 자리|밝은 쪽이 깨짐|500~5000","Q":"필터 좁기|한 음역만 튀어나옴|0~40","FXOut":"깨진 소리 크기|커짐|-12~-3|dB. 처음 켤 때 −12부터: 갑자기 커질 수 있음","Mix":"|깨진 소리 위주|25~60","ThresholdExp":"작은 소리 줄이기|음 사이가 조용해짐|-50~-30","ThresholdComp":"큰 소리 누르기|거의 안 눌림|-20~-6","Resampling":"샘플 줄이기|원음에 가까움 [추론]|0.2~0.7|음정과 상관없는 음이 섞임: 인트로·브레이크용","AntiAliasing":"깨짐 다듬기|거친 금속음이 줄어듦|20~80","Mode":"|||A~I는 미리 짠 비트 조합, Cust는 Bit1~8을 직접 정함 [추론]","BitGainScale":"비트 크기 보정|빠진 비트만큼 키움 [추론]|30~70","Bit#":"비트 하나||||Thru=그대로;Mute=없앰: 거칠어짐;Inv=뒤집음: 더 거칠어짐;Posi=한쪽만"},"fuzz":{"Sustain":"|음이 끝까지 안 줄고 음 사이 잡음이 커짐|50~75|올려도 합주에서 더 커지지 않음: 크기는 Volume","Fuzz":"|두껍고 길어짐|60~90|실물은 높게 두고 기타 볼륨으로 줄여 씀","Drive":"|옥타브가 더 또렷|55~85","Tone":"|따갑고 얇아짐|40~60|가운데에서 1 kHz가 가장 패임: 합주에서 묻히면 60 쪽으로","Volume":"|앰프까지 찌그러뜨림|45~65|켰을 때 조금 더 큰 정도로: 중역이 패여 같은 크기면 작게 들림"},"eq":{"Freq1":"|저역이 더 잘림: 얇고 단단|65~110|표준 튜닝 6번 줄의 기음은 82 Hz. 12dB 형식에서 90을 넘기면 얇아짐. C까지 내린 튜닝은 60","Freq2":"|위쪽 음역을 만짐|120~900|150 안팎 웅웅, 250~400 뭉침, 800 콧소리","Freq3":"|피크·지글거림 쪽|1500~4500|따가운 곳을 찾을 때는 +6 dB로 올려 쓸어 보고, 가장 거슬리는 자리에서 −3","Freq4":"|공기까지 남음|5000~10000|기타 캐비닛은 5 kHz 위가 거의 없음: 7000에서 잘라도 음색은 남고 잡음이 줄어듦","Gain1":"|저역이 커짐|-6~0|Type1이 12dB·24dB면 이 값은 쓰이지 않는 것으로 보임 [추론]","Gain2":"|그 자리가 앞으로|-4~3|올리기보다 거슬리는 곳을 내리는 쪽이 합주에서 안전","Gain3":"|또렷해지고 따가워짐|-4~3","Gain4":"|밝아짐|-6~2|Type4가 12dB·24dB면 이 값은 쓰이지 않는 것으로 보임 [추론]","Q#":"|한쪽 끝은 좁고 뾰족|0.7~2|방향은 화면의 그래프로 확인: 매뉴얼은 클수록 넓다고 씀","Type1":"||||12dB=그 아래를 자름: 저역 정리 [실험값];24dB=더 가파르게 자름;Shelf=그 아래 전체를 올리고 내림;Peak=한 자리만;Notch=험·하울링 한 점 없애기","Type4":"||||12dB=그 위를 자름: 지글거림 정리 [실험값];24dB=더 가파르게 자름;Shelf=그 위 전체를 올리고 내림;Peak=한 자리만","LoGain":"|두꺼움, 베이스와 겹침|-4~1","LoMidGain":"|몸통이 커짐|-3~2|리듬이 두꺼운데 안 들리면 여기를 먼저 −2","MidGain":"|솔로가 앞으로|-3~4|혼자 들으면 콧소리, 합주에서는 존재감","HiMidGain":"|피크와 윤곽이 나옴|-3~3|노래의 자음 자리: 노래하는 곡에서는 0 근처","HiGain":"|공기와 잡음이 함께 커짐|-4~2","Gain":"전체 출력|솔로 크기|0~4|+3이 시작. 밴드를 올려 이미 커졌으면 그만큼 뺌","MakeUpGain":"=Gain","Level@geq":"=Gain","Gain60Hz":"60 Hz|쿵 하는 저역|-8~0|기타에는 거의 필요 없음","Gain100Hz":"100 Hz|6번 줄의 무게|-4~2","Gain200Hz":"200 Hz|몸통|-4~2","Gain400Hz":"400 Hz|상자 소리|-4~1|하이게인에서 −3이면 갈라져 들림","Gain800Hz":"800 Hz|솔로가 앞으로|-2~4|기타가 밴드에서 들리는 자리","Gain1_6kHz":"1.6 kHz|윤곽과 콧소리|-2~3","Gain3_2kHz":"3.2 kHz|피크 소리, 과하면 따가움|-3~2","Gain6_4kHz":"6.4 kHz|지글거림|-6~1","Gain31":"31 Hz|기타에는 없는 저역|-12~0|기타에는 내려 두어도 손해 없음","Gain62":"=Gain60Hz","Gain125":"=Gain100Hz","Gain250":"=Gain200Hz","Gain500":"=Gain400Hz","Gain1k":"=Gain800Hz","Gain2k":"=Gain1_6kHz","Gain4k":"=Gain3_2kHz","Gain8k":"=Gain6_4kHz","Gain16k":"16 kHz|잡음만 커짐|-12~0|기타 캐비닛은 5 kHz 위가 거의 없음","Level":"|커짐|-3~3|BASS EQ는 고른 저역의 크기로 보임 [추론]","Level@acoustsim":"|커짐|45~60|드라이브 Scene과 크기를 맞춤","Frequency":"저역 자리|높은 쪽|3~7|1~10 눈금, 실제 Hz는 미확인","Q":"너비||||Shallow=넓고 자연스러움;Deep=한 자리만 깊게","Low":"저역|통이 커짐|-5~1|합주에서는 −3부터","Mid":"|앞으로 나옴|-5~1","High":"고역|줄 소리가 반짝임|-2~4","Phase":"위상||||꺼짐(Norm)=그대로;켜짐(Inv)=뒤집음: 하울링이 나는 자리에서 바꿔 봄","Body":"통 울림|통이 커지고 웅웅거림|30~55","Tone":"|반짝임|45~65","Mode":"||||Standard=무난함;Jumbo=스트로크: 통이 큼;Enhance=솔로가 앞으로;Piezo=픽업 꽂은 통기타: 합주에서 잘 들림","UseAutoQ":"자동 너비|많이 올리거나 내릴수록 좁아짐 [추론]","LowShelfFrequency":"저역 전체의 경계|몸통까지 만짐|80~200","LowShelfGain":"저역 전체 양|두꺼움|-5~1","LowFrequency":"저역 자리|몸통 쪽|70~160","LowGain":"저역 양|무게|-5~2","LowMidFrequency":"중저역 자리|콧소리 쪽|200~800","LowMidGain":"중저역 양|몸통|-4~3","HighMidFrequency":"중고역 자리|지글거림 쪽|1200~3500","HighMidGain":"중고역 양|또렷|-3~3","HighFrequency":"고역 자리|공기 쪽|4500~8000","HighGain":"고역 양|밝고 잡음이 큼|-5~2","HighShelfFrequency":"고역 전체의 경계|공기만|4000~9000","HighShelfGain":"고역 전체 양|밝아짐|-5~2","HighPassFrequency":"저역 컷|얇고 단단|65~120|앰프 앞이면 75, 캐비닛 뒤면 80~100","LowPassFrequency":"고역 컷|밝음|6000~12000","LowQ":"너비|한쪽 끝은 좁음|0.5~1.5|화면 그래프로 확인","LowShelfQ":"=LowQ","LowMidQ":"=LowQ","HighMidQ":"=LowQ","HighQ":"=LowQ","HighShelfQ":"=LowQ","Bass A":"|두꺼움|-4~2|A와 B는 두 벌의 설정, Channel로 고름","Mid A":"|앞으로|-3~4|자리는 Mid Freq","Mid Freq A":"중역 자리|콧소리 쪽|350~900","Treble A":"|밝음|-4~3","Master A":"|커짐|45~65","Bass B":"=Bass A","Mid B":"=Mid A","Mid Freq B":"=Mid Freq A","Treble B":"=Treble A","Master B":"=Master A","Channel":"설정 두 벌||||꺼짐(A)=리듬;켜짐(B)=솔로: Mid와 Master를 올려 둠"},"wah":{"Pedal":"페달 위치|발끝: 밝고 날카로움|25~85|박마다 밟기보다 음의 길이에 맞춰 천천히. EXP의 범위를 15~90으로 줄이면 양 끝의 죽은 자리가 없어짐","Level":"|커짐|45~60|켜면 중역이 솟으므로 재 본 크기가 같아도 크게 들림","MakeUp":"켤 때 크기 보충|켜면 커짐|0~3|dB로 보임 [추론]. 솔로에서만 켜면 +2","MakeUp@morewah":"켤 때 크기 보충|켜면 커짐|30~60","Q":"공진 좁기|'와우' 소리가 진해지고 저음이 사라짐|35~65","Range":"움직이는 폭|높은 데까지 열림|40~65|커팅은 넓게, 단음 리프는 좁게","Sensitivity":"민감도|약하게 쳐도 끝까지 열림|35~60|가장 세게 친 음이 끝까지, 평소 세기는 절반만 열리게. 픽업을 바꾸면 다시","Freq":"필터 자리|밝은 데서 시작|200~1000|닫힌 상태의 밝기를 정함","Reso":"|휘파람처럼 솟음|20~60|70 위로는 특정 음에서 갑자기 커짐","Fat":"두께|저음이 남음 [추론]|30~70|밴드에 베이스가 있으면 낮게","Mode":"||||12dB=부드러운 신스 필터;24dB=더 어둡고 진함;BP=와우처럼 가운데만;HP=저음을 걷어 냄: 브레이크","LFODepth":"움직이는 깊이|활짝 열리고 닫힘|30~65","LFORate":"움직이는 속도|떨림|0.2~2|박자가 있는 곡이면 LFOSync On","LFORate_Synced":"박자 길이||||Bar=한 마디에 한 번;1/2=두 박에 한 번: 긴 코드;1/4=박마다;1/8=8분마다: 리듬","LFOSync":"템포에 맞춤|Rig 템포의 박자로 움직임||템포 없는 인트로면 Off","Mix":"|필터 소리만|60~100|저음이 비면 70","Gain":"|커짐|-12~0|공진을 올렸으면 그만큼 내림"},"pitch":{"Mode":"||||Down 1=E♭ 튜닝 곡;Down 2=D 튜닝 곡;Down 12=베이스 대신: 단음만;Up 2=카포 2프렛처럼;Up 12=12현처럼 얹기: Mix 30;+ 1 Oct=와미 솔로;+ 5th=5도까지 밀기;- 1 Oct=내려앉는 끝음;Dive=암으로 줄을 떨어뜨리듯;+ 2 Oct=비명: 높은 음에서는 얇아짐","Mode@harm":"||||+/- Oct=위아래 옥타브;+ 5th / 6th=5도에서 6도로;+ 4th / 5th=4도에서 5도로: 파워코드;+ 3rd minor / major=단3도에서 장3도로","Mix":"|바뀐 음만|30~100|튜닝을 옮길 때는 100: 섞으면 반음이 부딪힘. 겹칠 때는 30~50","Level":"|커짐|-3~3|dB 눈금 [추론]","Level@12string":"|12현이 또렷|-4~2|코드 스트로크에서만 켬","Tone@12string":"|반짝임|-3~4","Legacy":"||||꺼짐(Refined)=5.0.1의 새 방식: 먼저 씀;켜짐(Legacy)=예전 방식: 예전에 만든 Rig와 소리를 맞출 때","Pitch":"|목표 음정에 다가감|0~100|EXP에 걸어 씀. 멈춰 두면 가운데 어중간한 음정이 됨","Offset":"|시작 음정이 올라감 [추론]|0~20|0에서 시작","Delay":"|늦게 반복|0~500|ms로 보임 [추론]","Fdbk":"|반복이 길어짐|0~30","FdbkHighCut":"반복음 고역 컷|밝은 반복|2500~6000","OctaveA":"|그 옥타브가 커짐|35~70|아래·위 어느 옥타브인지는 한 음을 치며 확인 [실기확인]","OctaveB":"|두 옥타브 떨어진 음이 커짐|0~30|아래로 두 옥타브는 작은 스피커에서 안 들리고 크기만 잡아먹음","Scale":"스케일||||Maj=메이저 키;Min=마이너 키;Dori=6도가 밝은 마이너;Mixo=블루스·록 리프;Pent Mn=펜타토닉 솔로: 화음이 넓어짐;Harm Mn=네오클래시컬","Key":"키|||들리는 키로 맞춤: 앞에 Drop Tune이 있으면 내려간 키","Learn":"키 배우기|치는 음에서 키를 찾음 [추론]||곡 중간에 켜 두면 전조처럼 들릴 수 있음","Pitch1":"첫째 화음||||3rd=두 기타 솔로의 기본;4th=동양적인 울림;5th=굵고 중립적;6th Low=아래에서 받침: 노래를 안 가림;Oct=한 옥타브 위;Oct Down=한 옥타브 아래","Pitch2":"=Pitch1","Detune1":"첫째 음정 어긋남|살짝 높게|-10~10|센트로 보임 [추론]. 5~8이면 사람이 친 듯함","Detune2":"=Detune1","Pitch2Vol":"둘째 화음 크기|커짐|-18~-6|셋이 같은 크기면 키보드처럼 들림: 둘째는 −9부터","Glide":"음정 미끄러짐|화음이 늦게 따라와 미끄러짐|0~120|ms로 보임 [추론]","Delay1":"첫째 화음 늦춤|늦게 들어와 따라 치는 듯|0~40|15~30이면 두 사람처럼 들림","Delay2":"=Delay1","Delay1_Synced":"박자로 늦춤||||0=동시에;1/8=따라 부르는 화음","Delay_Synced2":"=Delay1_Synced"},"chorus":{"Rate":"속도|떨림에 가까움|0.3~1.5|빨라지면 음정 흔들림도 커짐: 속도를 올리면 Depth를 내림","Rate_Synced":"박자 길이||||Bar=한 마디에 한 번: 느린 물결;1/2=두 박에 한 번;1/4=박마다 한 번;1/8=8분마다: 리듬이 됨;1/8T=셋잇단: 셔플·6/8","Speed":"=Rate","Speed_Synced":"=Rate_Synced","Depth":"|음정이 출렁임|15~40|혼자서는 50도 좋지만 합주에서는 음정이 나간 기타로 들림","Mix":"|흔들리는 소리가 커짐|30~50|50에서 가장 두껍고, 100은 원음이 없어 비브라토","Level":"|코러스가 진해짐|35~60|효과음 크기로 보임 [추론]","VibratoMix":"비브라토 섞기|음정이 흔들림|0~25|합주에서는 0","VToggle":"비브라토 켜기|비브라토를 더함 [추론]","Width":"|양쪽으로 벌어짐|30~90|앰프 한 대로 나가면 낮게: 합쳐지며 얇아짐","Feedback":"|플랜저처럼 금속성|0~20","Detune1":"첫째 음정 어긋남|높게|-12~12|둘째와 부호를 반대로: −8과 +8이면 평균 음정이 그대로","Detune2":"=Detune1","Delay1":"첫째 늦춤|갈라져 들림|8~30|두 값을 다르게 둬야 빗살 소리가 덜함","Delay2":"=Delay1","LowCut":"효과음 저역 컷|저음이 단단하게 남음|120~300|베이스와 함께면 200부터","LoCut":"=LowCut","HighCut":"효과음 고역 컷|반짝임|4000~10000","Level@detune":"|커짐|-3~3|dB 눈금 [추론]","Voices":"겹치는 수||||One=한 대 더;Two=두 대 더: 좌우;3=또렷함;4=두꺼움;6=현악처럼 번짐","PreDelay":"|두 대로 갈라짐|10~35|ms로 보임 [추론]","LFOShape":"흔들림 모양||||Sine=부드러움;Tri=고른 속도: 원본 코러스 방식","One":"1번 버튼|가장 얕은 넓이||음정 흔들림이 거의 없음: 리듬 기타에도 씀","Two":"2번 버튼|조금 더 넓음","Three":"3번 버튼|깊음","Four":"4번 버튼|가장 깊고 흔들림이 들림","Mode":"||||꺼짐(Stomp)=페달 쪽 소리;켜짐(Rack)=랙 쪽 소리: 더 맑고 넓음 [추론]"},"flanger":{"Rate":"|떨림|0.1~0.6|0.1이면 한 번에 10초, 0.5면 2초","Rate_Synced":"||||Bar=한 마디에 한 번: 느린 물결;1/2=두 박에 한 번;1/4=박마다 한 번;1/8=8분마다: 리듬이 됨;1/8T=셋잇단: 셔플·6/8","Depth":"|저역부터 고역까지 쓸림|40~75|깊으면 저역이 비는 순간이 생김: 리프보다 코드에","Feedback":"|금속성, 음정이 생김|-50~50|음수는 골과 봉우리가 뒤바뀌어 속이 빈 소리. ±80부터 특정 음이 튐","Feedback@airflanger":"|금속성, 음정이 생김|20~55|80부터 특정 음이 튐","Feedback@analogflanger":"|금속성|-0.3~0.3|−0.5~0.5 눈금: 0.3이면 꽤 진함","Feedback@digitalflanger":"|금속성|-0.3~0.3|−0.5~0.5 눈금: 0.3이면 꽤 진함","Mix":"섞는 양|골이 깊어짐|30~50|50에서 골이 가장 깊음: 100이면 오히려 효과가 줄어듦","Wet":"=Mix","Width":"|양쪽이 다르게 쓸림|30~80","Stereo":"|양쪽이 반대로 쓸림|40~100|0~180인 블록은 위상 각도로 보임 [추론]","PreDelay":"|코러스 쪽으로 두꺼움|0.5~4|ms로 보임 [추론]"},"phaser":{"Rate":"속도|떨림: 회전 스피커 쪽|0.2~1|Vibe는 1.5~3이 본래 자리","Rate@vibephaser":"|떨림|1.2~3.5","Speed":"=Rate","Rate_Synced":"박자 길이||||Bar=한 마디에 한 번: 느린 물결;1/2=두 박에 한 번;1/4=박마다 한 번;1/8=8분마다: 리듬이 됨;1/8T=셋잇단: 셔플·6/8","Speed_Synced":"=Rate_Synced","Depth":"|넓게 쓸림|40~75","Feedback":"|골이 뾰족해지고 말소리처럼 들림|0~45|드라이브 앞이면 20 아래: 솟은 곳이 먼저 찌그러짐","Mix":"|골이 깊어짐|35~50|50에서 골이 가장 깊음","Stereo":"|양쪽이 다르게 움직임","Volume":"|앰프를 밂|45~60","Mode":"||||Chorus=원음과 섞임: 출렁이는 페이저;Vibrato=원음 없이 음정만 흔들림"},"trem":{"Rate":"|떨림이 촘촘|3~7|박자 있는 곡이면 8분 = BPM ÷ 30 Hz: 120이면 4","Rate@panner":"|빠르게 오감: 어지러움|0.3~1.5","Rate@ringmod":"|높은 종소리|200~700|Hz로 보임 [추론]. 곡의 키 음에 맞추면 덜 어긋남: A = 220 · 440","Rate_Synced":"||||1/8=8분으로 자르기;1/16=16분: 빠른 떨림;1/8T=셋잇단: 셔플·6/8;1/4=박마다;1/2=좌우로 오가기","Depth":"|가장 작을 때 거의 사라짐|30~60|깊을수록 평균 크기가 줄어듦: 100이면 약 4 dB","Depth@vibrato":"|음정이 크게 흔들림|10~30|속도를 올리면 깊이는 내림","Depth@airvibrato":"=Depth@Vibrato","Shape":"|켜고 끄는 스위치처럼|0~80|방향은 들어 보고 확인 [추론]","Offset":"|양쪽이 번갈아|0~90|180이면 좌우로 오가는 트레몰로 [추론]. 앰프 한 대면 0","Pan":"가운데 자리|오른쪽|-20~20","Delay":"|한쪽이 늦음|-10000~10000|μs: 10000이면 10 ms. 모노로 합치면 얇아짐","Width":"|양쪽이 다르게 흔들림|20~60","Saturation":"진공관 포화|커질 때 살짝 갈라짐|10~35","Mix":"|효과음만|30~100|로터리는 100, 링 모드는 30부터","Tone":"|금속성|30~55","Cabinet":"회전 스피커 종류||||122=가장 흔한 오르간 스피커;120=작고 가벼움 [추론];21H=저음이 큼 [추론];Watery=물속처럼 과장된 흔들림 [추론]","Move":"돌기|Start: 돎||끝 코드에서 Stop을 밟으면 스르르 멈춤","Speed":"빠르기|Fast: 후렴||풋스위치 Latch로. 바뀌는 데 몇 초 걸리므로 한 박 먼저 밟음","StopMode":"멈추는 방식||||꺼짐(Thru)=멈추면 원음이 지나감 [추론];켜짐(Brake)=멈춘 스피커 소리 [추론]","Balance":"|높은 쪽이 커짐 [추론]|-30~30"},"delay":{"Delay":"시간|반복이 늦게 와서 공간이 넓어짐|80~600|30 ms 아래는 원음과 붙어 한 소리. Sync On이면 이 값 대신 박자를 따름","DelayTime":"=Delay","Time":"=Delay","Delay_Synced":"박자 길이||||3/16=점8분: 8분 연주의 빈 16분을 채움;1/4=한 박 뒤: 느린 리드·코드;1/8=반 박 뒤: 빠른 곡에서 두께;1/4T=셋잇단: 셔플·6/8;1/2=두 박 뒤: 긴 배경","DelayTime_Synced":"=Delay_Synced","Time_Synced":"=Delay_Synced","Feedback":"반복 · 되먹임|반복이 길어짐|15~35|70부터 잘 안 사라지고 쌓임. 리버브가 뒤에 있으면 더 낮게","DelayFdbk":"=Feedback","Fdbk":"=Feedback","Mix":"섞는 양|반복이 커지고 원음이 뒤로 감|12~28|혼자 들을 때 좋은 값은 합주에서 많음: 드럼과 함께 들으며 정함","DelayWet":"=Mix","Level":"|반복이 커짐|15~35|원음과 섞는 비율이 아니라 반복음 음량으로 보임 [추론]","Level@pitchdelay":"|블록 전체가 커짐|-6~3|dB 눈금 [추론]. 켜고 끈 크기가 같게","Tone":"|반복이 또렷해 리듬이 살아남|35~55","FdbkHighCut":"반복음 고역 컷|밝은 반복: 16분 자리까지 또렷|2500~6000|되먹임 안에 있어 반복될수록 더 어두워짐","HiCut":"고역 컷|밝은 반복|3000~7000","HighCut":"=HiCut","LPFreq":"고역 컷|울림이 밝아짐|2000~6000","LoCut":"저역 컷|반복이 얇아지고 베이스 자리가 빔|150~300","LowCut":"=LoCut","FdbkResoFreq":"울리는 음높이|반복의 콧소리가 위로|500~2000|FdbkReso가 0이면 거의 안 들림","FdbkReso":"울림 세기|반복될수록 한 음높이가 튀어나옴|0~25|높으면 그 음높이부터 발진","Ratio":"좌우 시간 비율|한쪽 반복이 더 일찍 옴|-50~50|0은 좌우 같음. ±50은 한쪽이 절반 시간이라 좌우로 주고받음 [추론]. 모노 출력이면 0","Width":"|반복이 양쪽으로 벌어짐|40~100|앰프 한 대로 나가면 효과 없음","Stereo":"|좌우 반복이 나뉨","EnvMix":"칠 때 반복 크기|세게 칠수록 반복이 커짐|-70~-30|빠른 솔로는 음수에서 시작 [추론]","EnvFbk":"칠 때 반복 길이|세게 칠수록 반복이 길어짐|-50~0|양수에 Feedback까지 높으면 세게 친 음에서 쌓임","EnvRate":"따라오는 속도|한 음마다 빠르게 바뀜|0.1~0.5|눈금의 방향은 [실기확인]","InputGain":"들어가는 세기|반복음이 따뜻하게 찌그러짐|40~60|앞의 드라이브를 켜면 더 세게 들어감: 솔로에서 탁하면 먼저 내림","Drive":"|반복음이 눌리고 찌그러짐|10~35","RecordLevel":"|반복음이 포화되어 두꺼움|45~65|화면 이름 Rec Lev","HeadTilt":"|한쪽 끝은 밝게, 다른 끝은 어둡게|40~60|화면 이름 Head. 어느 쪽이 밝은지는 [실기확인]","Wow":"|반복의 음정이 출렁임: 로파이|5~20|30부터 키보드와 음정이 부딪힘","LFODepth":"흔들림 깊이|반복에 코러스가 걸린 듯 넓어짐|10~35|느린 곡의 긴 음에서 음정이 들킴","LFOSpeed":"흔들림 빠르기|비브라토처럼 떨림|0.5~1.5|LFODepth가 0이면 차이 없음","LFORate":"흔들림 빠르기|비브라토처럼 떨림|5~30|LFODepth가 0이면 차이 없음","ChorusDepth":"=LFODepth","ChorusRate":"코러스 빠르기|반복이 빨리 출렁|0.2~0.6","ChorusStereo":"코러스 좌우 폭|흔들림이 좌우로 벌어짐|30~80","DelayDiff":"번짐|반복의 어택이 흐려져 리버브처럼 깔림|0~40|리듬으로 쓰는 점8분에는 낮게","AmbOn":"방 울림 켜기|반복 뒤에 방 울림을 더함||뒤에 리버브 블록이 있으면 끔","AmbLevel":"방 울림 크기|울림이 앞으로 나옴|0~6|dB 눈금 [추론]","AmbRoomSize":"방 크기|큰 방: 반복 사이가 메워짐|50~90","Hiss":"|잡음을 더함: 녹음용 분위기||뒤에 컴프나 게인이 있으면 잡음도 커짐","Warp":"휨|반복의 음정이 크게 휨|10~40|코드보다 단음에서 씀 [추론]","Mode":"||||+12 Semi=한 옥타브 위: 반짝이는 배경;-12 Semi=한 옥타브 아래: 리프를 무겁게;+7 Semi=5도 위: 파워코드처럼;0 Semi=음정 그대로: Detune으로 두께","Detune":"음정 어긋남|위로 살짝 높음|-12~12|센트로 보임 [추론]. 15를 넘으면 음정이 나가 들림","Threshold":"|세게 쳐야 울림|20~50","Attack":"|어택 없이 천천히 번짐|50~600|ms로 보임 [추론]","Range":"울리는 음역||||Mid=기타 가운데 줄: 배경;High=높은 배음만: 반짝임;Low=낮은 줄: 베이스와 겹침 주의;Bass=혼자 연주할 때만","Scale":"울릴 음의 스케일||||Pent Mn=마이너 곡에서 부딪힘이 적음;Pent Mj=메이저 곡;Maj=한 키에 머무는 곡;Chroma=가리지 않음: 전조가 있는 곡","Key":"울릴 음의 키|||곡의 키로 맞춤. 반음 내린 튜닝이면 들리는 키 기준","Intensity":"|둘째 기타가 커짐|40~65","Separation":"|둘로 갈라져 들림|12~28|ms로 보임 [추론]. 35를 넘으면 슬랩백이 됨","Routing":"되먹임 경로||||Tap 4->Input=네 탭 전체가 다시 돎: 긴 무늬;Tap 1->Input=첫 탭만 돎: 일반 딜레이에 가까움","TapMode":"탭 나누는 단위|||나누는 기준은 Delay 길이 [추론]|Ratio 1/8=한 마디를 여덟으로;Ratio 1/16=열여섯으로: 촘촘한 무늬;Ratio 1/12=셋잇단 계열;Percent=박자 없이 %로","Character":"반복음 음색||||Neutral=원음 그대로;High-Cut 4k=노래 뒤에 깔 때;High-Cut 2k=아날로그처럼 어둡게;Low-Cut 250=베이스 자리 비우기;BP Wide=전화기처럼 가운데만","Tap#":"탭 켜기|이 자리의 반복을 냄","Tap#Pan":"탭 좌우 자리|오른쪽|-70~70|모노 출력이면 0","Tap#Delay":"탭 자리|||나누는 단위(TapMode)의 몇 번째에 울릴지","Tap#Delay#List":"=Tap#Delay","Tap#DelayPercent":"탭 자리 %|늦게 울림|25~100|TapMode가 Percent일 때만 씀","PreDelay":"|원음이 먼저 또렷이 들림|0~200","PreDelay_Synced":"=Delay_Synced","Rate":"|촘촘해 이어진 소리|10~40","Length":"알갱이 길이|음이 길게 이어져 패드처럼|80~300","Smooth":"알갱이 가장자리|부드럽게 이어짐|50~90","Spray":"흩어짐|박자에서 벗어나 구름처럼|0~80|리듬이 있는 곡은 0 근처","Spread":"좌우 흩어짐|알갱이가 좌우로 퍼짐|30~90","Direction":"재생 방향||||Forwards=음정과 어택이 남음;Reverse=빨려 드는 소리;Random=섞임: 배경용","Pitch":"|반음씩 높게|-12~12|12·7·0·−12 밖의 값은 화음과 부딪힘","RandomPitch":"음정 흩어짐|음정이 제각각|0~20|PitchQuant를 Oct·Fifths로 두면 높여도 화음이 남음","PitchQuant":"음정 묶기||||Oct=옥타브만: 안전;Fifths=5도까지;Major=메이저 음;Minor=마이너 음;Off=묶지 않음","Freeze":"붙잡기|지금 소리를 붙잡아 계속 울림||코드가 바뀌기 전에 끔"},"reverb":{"Mode":"||||Room=합주의 기본: 붙어 있음;Studio=더 마른 방: 리드;Hall=느린 곡, 솔로;Chamber=노래 뒤에서 두께;Ambient=배경: Mix를 높게;NonLinear=잔향이 뚝 끊김: 80년대 드럼처럼;Church=혼자 연주하는 인트로;Dense=빈틈없이 메워짐","Mode@elevenreverb":"||||Studio=합주 리드;Small Room=리듬;Medium Plate=노래하는 리드: 방 소리 없이 길이만;Rich Hall=느린 솔로;Concert Hall=현악처럼 넓게;Cathedral=혼자 연주하는 곳에서만","Mode@partyverb":"||||Pure Verb=음정 변화 없음: 처음은 여기서;Octave Up=반짝이는 배경;Fifth=파워코드처럼 두꺼움;Octave Down=어두운 바닥;Minor Third=마이너 한 코드에서만","Mix":"|기타가 멀어짐|8~25|합주실은 방 자체가 울림: 집에서 정한 값의 절반부터","Mix@cverb":"|잔향이 커짐|-24~-12|dB로 보임 [추론]","Dry":"원음 크기|원음이 커짐|-6~0|dB로 보임 [추론]. 0 그대로","Decay":"|길게 남음|30~55|다음 스네어가 오기 전에 사라지면 깨끗함: 120 BPM이면 1초","Decay@springreverb":"|길게 출렁임|2~3.5|초로 보임 [추론]","Decay@springguru":"|길게 출렁임|1.5~4|초로 보임 [추론]","Time":"|길게 남음|0.5~3|초로 보임 [추론]. 합주 리듬은 1.2 아래","Time@partyverb":"|길게 남음|30~60","ReverbTime":"잔향 길이|끝없이 이어짐|45~75","Size":"|벽이 멀어짐: 번짐이 늦음|25~65|리듬은 작게, 솔로는 크게","Pre-Delay":"|음 머리가 또렷, 너무 길면 메아리|15~40|60부터 둘로 갈라져 들림. 박자로는 64분음표 = 3750 ÷ BPM","Delay":"|원음과 떨어져 뒤따름|0~120|ms로 보임 [추론]","Delay_Synced":"||||0=붙여서;1/8=반 박 뒤에서 피어남;1/4=한 박 뒤: 코드가 적은 곡","Tone":"|심벌과 섞여 반짝임|35~60|드라이브 걸린 소리에는 어둡게","Tone@springreverb":"|밝고 튕김|6~12|kHz로 보임 [추론]","Tone@springguru":"=Tone@SPRING REVERB","Color":"|심벌과 섞여 반짝임|2500~7000|고역을 자르는 Hz로 보임 [추론]","Damp":"고역이 사라지는 빠르기|잔향이 금세 어두워짐|40~75|노래 있는 곡은 높게","HighCut":"잔향 고역 컷|위 옥타브가 반짝임|900~1600|건반이 있으면 낮게","HighPassFrequency":"잔향 저역 컷|잔향이 가벼워짐|150~350|합주에서는 200부터","LowPassFrequency":"잔향 고역 컷|밝음|3000~7000","Width":"|양쪽으로 퍼짐|50~100|앰프 한 대면 차이 없음","Interval":"따라붙는 음정||||+ 1 Oct=기본: 현악처럼;- 1 Oct=어두운 바닥: 베이스와 겹침;+ 2 Oct=아주 높음: Mix를 낮게;- 2 Oct=효과음","Gain":"|앞으로 나옴|40~60","DiffusionOn":"번짐|튕김이 부드럽게 퍼짐","Clip":"스프링 밀기|튕김이 거칠어짐|0~35|서프 리드는 30쯤","Twang":"튕기는 소리|뮤트에서 '통' 소리가 큼|30~60","Boing":"출렁임|용수철 소리가 큼|20~50","Springs":"스프링 수||||Single: A-Type=거칠고 통통 튐;Double: A-Type=앰프 내장형;Triple: Mixed=고르고 촘촘;Quadruple: Mixed=가장 부드러움","Colour":"|한쪽 끝은 밝음|3~9|방향은 [실기확인]","ReverbFile":"공간 파일|||길이가 길수록 CPU를 더 씀. 기타에는 1~2초 파일로 충분","IRName":"파일 이름|||고른 공간의 이름"},"dyn":{"Threshold":"|잡음이 더 많이 닫히고 긴 음 끝이 잘림|-70~-45|연주를 멈추고 잡음이 사라지는 가장 낮은 값에서 멈춤. 게인을 바꾸면 다시","Threshold@autoswell":"|약하게 쳐도 걸림|20~45|여린 음이 어택째 튀어나오면 올림","Thresh":"닫히는 문턱|쉼표가 완전히 빔|-65~-45","Release":"|음 끝이 자연스러움|60~250|빠른 리프는 짧게: 160 BPM 16분은 94 ms","Release@feedback":"|길게 여운|300~2000|ms로 보임 [추론]","Release@hold":"||||0 ms=끊고 다음 코드로;400 ms=코드가 이어지는 곡;1.0 s=느린 곡;3.2 s=배경","Release@sustain":"|길게 이어짐|60~250|단위는 [실기확인]","FilterThreshhold":"고역을 닫는 문턱|쉬 소리가 더 줄고 음 끝이 어두워짐|-100~-80|쉬 소리에는 듣고 험에는 약함","Attack":"|어택이 둥글어짐|0.5~5|ms로 보임 [추론]. 첫 음이 먹히면 짧게","Attack@autoswell":"|천천히 부풂|150~500|8분음표보다 짧게: 90 BPM이면 333 ms","Attack@feedback":"|한참 뒤에 올라옴|500~2500|ms로 보임 [추론]. 앰프 앞에 선 느낌은 1초쯤","Attack@hold":"||||200 ms=코드가 빨리 바뀜;400 ms=기본;800 ms=느린 배경","Attack@sustain":"|늦게 이어짐|300~600|ms로 보임 [추론]","Attack@noisefilter":"|천천히 닫힘|1~30","Release@noisefilter":"|꼬리가 남음|80~400","Hi_Thresh":"고역 잡음 문턱|쉬 소리가 많이 줄고 반짝임도 사라짐|-50~-30|클린에서 음 끝이 먹먹하면 내림","Lo_Thresh":"저역 잡음 문턱|험이 줄고 낮은 음 끝이 잘림|-50~-30","Mode":"||||Slow=활로 켜듯;Fast=피크 소리만 지움","Mode@feedback":"||||Octave=한 옥타브 위로 넘어감: 가장 흔함;Unity=같은 음이 안 사라짐;5th=배음으로 넘어가는 느낌;4th=긴장감","Volume":"|커짐|0~100|페달에 걸어 씀. 드라이브 앞이면 크기 대신 찌그러짐이 줄어듦","Volume@feedback":"|원음을 덮음|35~65","MinVolume":"|끝까지 내려도 반주 크기|0~60|솔로 페달로 쓰면 60: 내리면 반주, 밟으면 솔로","Linear":"|같은 비율로 커짐: 스웰","Mix":"|붙잡은 소리가 커짐|30~65","Level":"|앞으로|-15~-3|dB. 반주는 솔로보다 6 dB 아래","Range":"피드백 음역|높은 음|250~450|Hz로 보임 [추론]","Filter":"음색|한쪽 끝은 밝음|8~25|방향은 [실기확인]","Sidechain":"다른 신호로 열기|앞쪽 깨끗한 신호를 듣고 여닫음 [추론]||하이게인 뒤에 두면서 정확히 여닫을 때","Link":"좌우 함께|양쪽이 같이 닫힘||스테레오에서는 On"},"amp":{"GainA":"|서스테인과 잡음이 늘고 어택이 눌림|20~60|클린 25~35, 크런치 45~55, 하이게인 55~65. 합주에서 안 들리면 올리지 말고 10 내림","GainB":"둘째 게인|더 찌그러짐|20~60|채널이 둘인 모델에서만 쓰이는 것으로 보임 [추론]","GainC":"=GainB","GainSwitch":"게인 더하기|게인 단이 늘어남 [추론]","Bass":"|무게, 베이스와 겹침|35~50|게인이 높을수록 낮게: 하이게인 40, 클린 50","Mid":"|밴드 앞으로|45~65|혼자서는 40이 멋지고 합주에서는 60이 들림","MidFreq":"|피크·콧소리 쪽|500~1200|Hz로 보임 [추론]. 솔로는 1000","Treble":"|피크 소리와 윤곽|45~60|큰 소리에서는 집보다 5 내림","Presence":"|공기와 따가움|35~55|심벌이 큰 합주실에서는 40","Resonance":"|쿵 하는 반동|30~50|작은 스피커에서 웅웅거리면 30","Master":"|눌리고 두꺼워짐|35~60|크기를 맞추는 노브가 아님: 크기는 Trim·Out Level","Damping":"스피커 붙잡기||||Tight=하이게인 리프;Mid=기본;Loose=빈티지 크런치: 저음이 퍼짐","Level":"|커짐|45~60","Intensity":"|깊음|0~50|앰프에 그 기능이 있을 때만 [추론]","Bright":"|낮은 게인에서 반짝임이 늘어남||게인을 올리면 차이가 줄어듦. 기타 볼륨을 줄여 쓰면 On","Bottom":"|두꺼움: 혼자 연주할 때","MidBoost":"|솔로가 앞으로","TremSpeed":"트레몰로 속도|떨림|3~7|8분 = BPM ÷ 30","TremDepth":"트레몰로 깊이|깊음|25~60","TremSpeed_Synced":"트레몰로 박자||||Bar=한 마디에 한 번: 느린 물결;1/2=두 박에 한 번;1/4=박마다 한 번;1/8=8분마다: 리듬이 됨;1/8T=셋잇단: 셔플·6/8","TremSync":"트레몰로 템포 맞춤|Rig 템포의 박자로","Tremolo":"앰프 트레몰로|켬: 앰프 안에서 걸려 리버브 앞","ChorusMode":"앰프 코러스||||Off=끔;Fixed=정해진 속도: 80년대 클린;Manual=속도를 정함","StereoAmp":"스테레오 앰프|코러스가 좌우로 벌어짐 [추론]","JCDistortion":"내장 디스토션|거칠고 마른 찌그러짐|0~20|클린 앰프로 쓸 때는 0","Doubling":"앰프 두 대||||꺼짐(Single)=한 대;켜짐(Double)=한 칸에 두 대: 위아래를 바꾸거나 좌우로","DoubleMode":"두 대 쓰는 법||||켜짐(Switch)=Scene마다 한 대씩: CPU를 덜 씀;꺼짐(Stereo)=좌우에 동시에: CPU 두 배","Type":"|||모델을 바꾸면 같은 숫자도 다른 소리: 게인부터 다시","Width":"|벌어짐|60~100","Balance":"|B가 커짐 [추론]|-20~20","LoadedClone":"|||앰프만 담은 것인지 캐비닛까지 담은 것인지 CloneType으로 확인","CloneName":"|||고른 캡처","CloneType":"||||AmpCab=캐비닛까지: 뒤의 Cab은 끔;Amp=앰프만: 뒤에 Cab이 있어야 함;Stomp=페달: 앰프 앞에","CabOff":"||||On=캐비닛 끔 [추론]: 뒤에 Cab·IR을 쓸 때;Off=담긴 그대로","Chug":"|팜뮤트가 쿵|20~55|하이게인 리프에서만 들림 [추론]","Sag":"|세게 칠 때 눌렸다 돌아옴|10~45|블루스·크런치는 높게, 빠른 리프는 낮게","Gain":"|캡처가 더 찌그러짐|-6~6|dB. 캡처는 한 지점의 소리라 ±6을 넘으면 어색해짐 [추론]","Gain@superclone":"|더 찌그러진 캡처 쪽으로|20~60|게인별 캡처를 묶은 것이라 넓게 돌려도 됨 [추론]","Master@ampclone":"|커짐|-12~3|dB. 켜고 끈 크기를 여기서 맞춤","Master@pedalclone":"=Master@Amp Clone","Master@superclone":"=Master@Amp Clone","Trim":"|커짐|-6~6|dB. 두 앰프를 바꿔도 크기가 같게"},"cab":{"CabType":"|||앰프와 같은 계열로 시작. 1x12는 가볍고 합주에서 비켜 줌, 4x12는 낮은 줄에 힘","MicType":"||||Dyn 57=중역이 단단함: 기본;Dyn 421=더 두껍고 넓음: 리드;Dyn 7=부드럽고 가까움","OnAxis":"|밝고 가까움: 드라이브 리듬||따가울 때 EQ보다 먼저 바꿀 것","Breakup":"|눌리고 거칠어짐|0~25|크런치에 15쯤이면 오래된 스피커처럼","OutGain":"|커짐|-3~3|dB. 캐비닛을 바꾸면 크기가 달라지니 비교 전에 맞춤","AmpCompGain":"|커짐|-6~6|dB. 앰프와 캐비닛 사이 크기 [추론]","Doubling":"캐비닛 두 개||||꺼짐(Single)=한 개;켜짐(Double)=한 칸에 두 개","DoubleMode":"두 개 쓰는 법||||켜짐(Switch)=앰프 전환과 짝으로;꺼짐(Stereo)=좌우에 다른 캐비닛","Width":"|벌어짐|60~100","Balance":"|B가 커짐 [추론]|-20~20","Gain":"|커짐|-3~3|dB. 파일을 바꾸면 크기가 달라지니 비교 전에 맞춤","IR":"|||앰프와 같은 계열의 파일로 시작. 공간(리버브) 파일을 넣으면 멀리 들림","IRName":"|||고른 캐비닛 파일","HiCut":"|지글거림까지 남음|5500~9000|8000에서 시작, 합주에서 따가우면 6500","LoCut":"|얇고 단단|70~120|80에서 시작, 베이스가 있으면 100","Mix":"|캐비닛 소리만|90~100|100 그대로: 내리면 지글거림이 샘","Proximity":"|멀어짐 [추론]|-1~1|눈금이 3에서 −3: 방향은 [실기확인]","Axis":"||||On=밝고 가까움;Off=둥글음","Low":"|두꺼움|-4~1|합주에서는 −2부터","High":"|밝음|-4~2","Delay":"|골이 낮은 쪽으로|0~2|두 마이크를 섞을 때만 차이가 남","Ambience":"|방 마이크를 더함||리버브 블록이 있으면 끔","Amount":"|멀어짐|-18~-6|dB","Size":"|큰 방|60~130"},"synth":{"ArpOn":"|잡은 화음을 박자에 맞춰 나눔","ArpMode":"도는 순서||||Up=위로;Down=아래로;Up & Down=왔다 갔다;Random=제각각","ArpRate":"나누는 박자||||1/16=댄스·신스 팝;1/8=느린 곡;1/8T=셔플·6/8","ArpGate":"음 길이|이어짐|40~75","ArpSwing":"흔들기|뒤 음이 늦어짐|0~30|드럼이 곧으면 0","ArpOct":"옥타브 펼치기|||0은 잡은 자리만, 1~4는 그만큼 위로. AA'-BB'는 음마다, AB-A'B'는 한 바퀴마다 올라감 [추론]","ArpRestart":"되돌아가는 자리|||몇 음마다 처음부터 돌지 [추론]: 16이면 4/4 한 마디","ArpNoteLatch":"음 붙잡기|손을 떼도 계속 돎","ArpSync":"아르페지오 템포||||BPM=ArpBPM의 숫자;Beat=Rig 템포 [추론];Off=맞추지 않음","ArpBPM":"아르페지오 BPM|빠름|70~150|곡의 BPM과 같게","ArpRetrigger":"새로 칠 때||||Resync 1/16=가까운 16분에 맞춰 다시: 안전;Restart=치는 순간 처음부터;Ignore=계속 돎","Octave":"||||+/-0=기타와 같은 높이;-1=베이스 쪽: 단음만;+1=위에 얹기: 노래를 피함","VolTrack":"|세게 치면 큼|30~70|패드는 낮게, 단음 리드는 높게","MaxNoteVol":"가장 큰 음 크기|세게 친 음이 튐|70~100","Attack":"|피크 없이 부풂: 패드|0~60","Release":"|코드가 이어짐|20~60|길면 코드가 바뀔 때 겹침","DryVol":"|기타가 앞으로|0~50|0이면 추적이 늦는 것이 드러남: 20쯤 섞으면 어택을 메움","SynthVol":"|커짐|50~85","PPTMono":"||||꺼짐(Poly)=화음;켜짐(Mono)=단음: 더 빠르고 정확함","PPTRange":"추적 음역||||Low (Slow)=드롭 튜닝: 느리지만 낮은 음까지;Normal=기본;High (Fast)=5프렛 위 리드: 가장 빠름","PPTInGain":"추적 입력|약한 음도 잡음|-3~9|dB. 싱글 픽업이면 +6","PPTTrigThresh":"시작 문턱|세게 쳐야 시작|20~50|헛소리가 나면 올림","PPTEndThresh":"끝 문턱|빨리 그침|10~40","PPTRetrigger":"다시 치면 새로|같은 음도 새로 시작","Setup":"||||Single=또렷한 단음;Detune 1=현악·패드;Oct 1=한 옥타브 겹침;Sub=아래 옥타브: 베이스와 겹침;Fifth=파워코드처럼","Shape":"||||Saw=밝고 꽉 참: 리드;Super Saw 1=여러 대: 패드;Square=속이 빈 소리: 옛 게임기;Saw Sync=비명 같은 리드","Noise":"|숨소리가 섞임|0~20","Stereo":"|패드가 넓어짐","LFO":"흔들림 속도|떨림|0.2~3","LFO_Synced":"흔들림 박자||||4/4=한 마디에 한 번;8/4=두 마디에 한 번","LFOSync":"흔들림 템포 맞춤|Rig 템포의 박자로","FilterMode":"||||24dB=진한 아날로그;12dB=부드러운 패드;6dB=거의 그대로","Highpass":"|얇고 뒤로|120~300|Hz. 밴드에서는 150부터","Cutoff":"|밝은 리드|35~65|노래가 있으면 45 아래","Reso":"|휘파람처럼 솟음|5~35","Keytrack":"음높이 따라 밝게|높은 음이 밝음|30~70","Amptrack":"세기 따라 밝게|세게 치면 밝음|20~60|손으로 표정을 만드는 노브","FiltLFO":"필터 흔들기|와우처럼 출렁|0~40","FiltAtt":"필터 열리는 시간|천천히 밝아짐|0~2","FiltDec":"필터 닫히는 시간|오래 밝음|0.5~5","FiltSus":"필터 머무는 밝기|계속 밝음|20~75","FiltRel":"필터 놓은 뒤|천천히 닫힘|5~60","FiltDepth":"필터 움직이는 폭|크게 열림|15~60","Tone":"|반짝임|30~60","Mod":"흔들림|출렁임|10~40","Mix":"|효과만|30~100|배경은 40, 리듬 자르기는 100","Drive":"|으르렁|0~35","PUMix":"픽업 섞기|한쪽 끝은 벨 소리|35~65|방향은 [실기확인]","Distance":"픽업 거리|얇고 맑음 [추론]|30~65","Height":"픽업 높이|배음이 달라짐|35~65|가운데에서 조금씩","Output":"출력|커짐|45~65","TremOn":"트레몰로|출렁이는 전자피아노","TremMode":"트레몰로 종류||||Trem=크기가 흔들림;Pan=좌우로 오감","TremDepth":"트레몰로 깊이|깊음|25~60","TremRate":"트레몰로 속도|빠름|2~6","Perc":"칠 때 '톡' 소리||||2nd Soft=재즈·펑크 오르간;3rd Soft=가스펠;Off=패드처럼 깔 때","Drawbar#":"배음 막대|||1~3은 낮은 몸통, 4~6은 밝은 배음, 7~9는 반짝임. 888000000이 록 오르간의 시작","VibOn":"비브라토·코러스|오르간이 일렁임","VibMode":"일렁임 종류||||C3=가장 진한 코러스: 록;V1=얕은 비브라토;C1=은은함","VibRate":"일렁임 속도|빠름|5~8","RotOn":"회전 스피커|오르간다움","RotMove":"돌기|돎","RotDrive":"스피커 찌그러짐|으르렁|10~45","RotSpeed":"도는 속도|후렴|0.7~7|느림 0.8, 빠름 6~7","RotBalance":"나팔과 드럼 비율|높은 쪽 [추론]|35~65","RotMod":"흔들림 세기|크게 출렁|35~70","RotWidth":"좌우 폭|벌어짐|30~80","PedalOn":"페달 쓰기|페달로 무늬를 바꿈 [추론]","Pedal":"페달 위치|끝 쪽 무늬|0~100|EXP에 걸어 씀","PattA":"첫째 무늬||||Straight=16분을 고르게;Quarters=박마다;Offbeat=엇박;Dotted=점8분;Downbeat A=첫 박을 세게","PattB":"=PattA","PattC":"=PattA","PattD":"=PattA","SpeedA":"무늬 빠르기||||x 1=그대로;x 1/2=절반;x 2=두 배;x 3/2=셋잇단처럼 엇갈림","SpeedB":"=SpeedA","SpeedC":"=SpeedA","SpeedD":"=SpeedA","ModSpeed":"=SpeedA","Speed":"무늬 빠르기||||x 1=그대로;x 1/2=절반: 느린 벌스;x 2=두 배: 쌓아 올릴 때","ModPattA":"음정 바꾸는 무늬|||None이면 음정은 그대로, 1~10은 어느 칸에서 바꿀지","ModPattB":"=ModPattA","ModPattC":"=ModPattA","ModPattD":"=ModPattA","ModPreset":"바꾸는 방식||||Toggle +12=옥타브로 튐;Slide +12=미끄러져 올라감;None=자르기만;Bend +2=온음 벤딩;Ring-Mod A=금속성","Decay":"|이어짐|30~70","Attack@splicer":"|부드럽게 시작|0~25","Attack@killseq":"=Attack@Splicer","Attack@ambiverb":"|천천히 피어남|30~80","Sync":"||||BPM=BPMManual의 숫자;Beat=Rig 템포 [추론];Off=맞추지 않음","BPMManual":"BPM|빠름|70~150|곡의 BPM과 같게: 1만 달라도 여덟 마디 뒤에는 들킴","OnPluck":"새로 칠 때||||Resync 1/16=가까운 16분에 맞춤: 안전;Restart=치는 순간 처음부터;Ignore=계속 돎","Retrigger":"=OnPluck","Category":"무늬 묶음||||Simple 1=8분·16분 기본;Tremolo=부드럽게 끊기;Polymetric=박과 엇갈림;Reverse=거꾸로 빨려 듦;EFX=효과음","Pattern":"무늬 번호|||같은 묶음의 1~10: 코드를 눌러 둔 채 차례로 들어 봄","Channels":"나가는 쪽||||Dual=좌우 다른 무늬;Single A=같은 무늬: 앰프 한 대;L/R=좌우로 나눔","SFXOn":"효과음|무늬의 효과음을 켬","BPFOn":"밴드 필터|가운데 음역만: 라디오처럼","Gate":"열린 길이|이어짐|35~65","HPF":"저역 컷|얇아짐|0~40"},"":{"Sync":"|시간·속도를 Rig 템포의 박자로 정함||Rig 템포가 곡과 다르면 박자도 함께 틀림: 탭 템포부터","Tails":"|블록을 꺼도 울리던 소리가 끝까지 남음||FX Loop·USB Audio를 쓰는 Rig에는 적용 안 됨","Send":"|외부 장비에 세게 들어감||외부 페달이 찌그러지면 내림","Return":"|효과가 커짐||켜고 끈 크기가 같게","Out-Bus":"출력 경로|||뜻 확인 전 [실기확인]: Main 그대로 둠","In-Bus":"입력 경로|||뜻 확인 전 [실기확인]: Both 그대로 둠"}}};
  var GW = {"Doubling":"더블링 켜기","DoubleMode":"더블링 방식","IR":"IR 파일","IRName":"IR 이름","HiCut":"고역 컷","LoCut":"저역 컷","In-Bus":"입력 버스","Proximity":"마이크 거리","Axis":"마이크를 콘 중심에","Low":"저역 EQ","High":"고역 EQ","Ambience":"방 울림 켜기","Amount":"방 울림 양","LoadedClone":"불러온 클론","CabOff":"캐비닛 끄기","Chug":"저역 타격감","Sag":"전원 처짐","CloneName":"클론 이름","CloneType":"클론 종류","Send":"보내는 음량","Return":"돌아오는 음량","Speed":"빠르기","Tracking":"음 추적 기준","Key":"곡의 키","Scale":"음을 고를 스케일","AudioType":"목소리 종류","Reference":"기준음","Humanize":"자연스러운 흔들림","FlexTune":"보정 여유","VibTremOn":"비브라토·트레몰로 켜기","VibRate":"비브라토 빠르기","VibDelay":"비브라토 시작 지연","VibDepth":"비브라토 깊이","TremDepth":"트레몰로 깊이","De-Ess":"치찰음 줄이기","InHP":"앞단 저역 컷","InLP":"앞단 고역 컷","InSlope":"앞단 필터 기울기","OutHP":"뒷단 저역 컷","OutLP":"뒷단 고역 컷","OutSlope":"뒷단 필터 기울기","PitchVar":"음정 흔들림 폭","PitchSpeed":"음정 흔들림 빠르기","TimingVar":"박자 어긋남 폭","StereoSpread":"좌우 폭","VoiceNum":"겹칠 목소리 수","LeadVol":"원래 목소리 음량","DoubVol":"겹친 목소리 음량","Out-Bus":"출력 버스","OctSplit":"옥타브 나누는 음","AutoSource":"화음 기준 신호","LeadGain":"원래 목소리 음량","HarmGain":"화음 음량","EQHigh":"고역 EQ","EQMid":"중역 EQ","EQLow":"저역 EQ","EQHighF":"고역 주파수","EQMidF":"중역 주파수","EQLowF":"저역 주파수","On#":"음 켜기","Mode#":"화음 정하는 방식","Pitch#":"더하는 음","Pitch#Auto":"자동 화음 높이","Pitch#Scale":"스케일로 정한 음","Pitch#Chroma":"반음으로 정한 음","Pitch#Fixed":"고정한 음","Gender#":"목소리 굵기","Smooth#":"음별 부드러움","Smooth":"부드러움","Vol#":"음별 음량","Pan#":"음별 좌우 위치","Pan":"좌우 위치","Delay#_Synced":"박자로 정한 지연","Delay#":"음별 지연 시간","Delay_Synced#":"박자로 정한 지연","Learn":"키 알아내기","Interval_Synced":"박자로 정한 간격","Interval":"간격","Steps":"나누는 수","Length":"조각 길이","Sweep":"간격 변화","Freeze":"소리 붙잡기","FreezeVol":"붙잡은 소리 음량","Carrier":"목소리를 입힐 소리","Bands":"나누는 대역 수"};
  var cs = document.currentScript, OPEN = !!(cs && cs.hasAttribute && cs.hasAttribute('data-flexrig-open'));
  if (window.__flexrigRemote) { if (OPEN) window.__flexrigRemote.show(); return; }
  // the extension may run in its own script world: the page's copy then cannot see the global, only the panel
  var ex = document.getElementById('__flexrig_remote'), exb = ex && ex.shadowRoot && ex.shadowRoot.querySelector('#frr-open');
  if (ex) { if (OPEN && exb && !exb.hidden) exb.click(); return; }
  if (window.top !== window) return;

  var BASE = '/api/v1';
  var LIGHT = '/api/v1';
  var HIDE = { On: 1, PresetName: 1, PresetName2: 1, Colour: 1 };
  var COMMON = /^(PreGain|PostGain|Slt.+)$/; // Advanced Block Edit keys; SltPhase/SltPhaseR seen first on the device (H-16)
  // v0.26.0 loadRigConfirm (Rig 불러오기, plan v0.26.0 A): only with the one argument a press prepared (CAN.loadArg, [T6])
  var ALLOW = { saveRigAs: 1, saveRig: 1, loadRigConfirm: 1 };
  // v0.26.0 the play actions of any rig (plan v0.26.0 B.0): CAN.play (Scene 부르기, [T5]) and CAN.load (Rig 불러오기,
  // [T6]) return '' or the reason they are off, read only; CAN.loadArg(v) is true for the argument a load press prepared
  var CAN = {};
  var GATE_MS = 2000;
  // the longest wait for a chain write to show in a chain read, and the quiet time after the last block put in
  var SETTLE_MS = 1500;
  // v0.33.0 빠른 옮기기 ([T3]): POLL between two looks at a chain step, STAB between the two equal reads before a value is
  // written, WATCH between two looks of the quiet time, CAP a run ends after so long of looks without a write of its own, whatever
  // still changes, PAR writes at a time, LATE the look owed after a good end, AGE of the rig read a write stands on
  var MV_POLL_MS = 60, MV_STAB_MS = 150, MV_WATCH_MS = 250, MV_CAP_MS = 6000, MV_PAR = 4, MV_LATE_MS = 3000, MV_AGE_MS = 1000;
  var TIMEOUT_MS = 8000;
  // S166: these module types have no object behind them; putting one in stopped the audio engine on a Core
  var DENY = /^(ReValver Amp 2|C-Verb 2)$/;
  var FS = '/Evil/Engine/FootSwitch';
  // v0.25.0 screen state: sheet '' | 'block' | 'add' | 'scene' (one sheet over the grid), bank 'A' | 'B' (more
  // than three scenes; '' = the bank of the scene now), scope 'one' | 'all' (what a cell tap changes; 'all' once T1 adds
  // ACT.cellAll), log: the last 5 results (newest first), stBase/stSeen: the status line without a result and as last seen,
  // cnBase: the header's short line, dev: the device's name as text, top: the grid's scroll before a sheet opened;
  // job: the words of a write of many keys or steps on the way (a scene batch, a block move: 리모컨 닫기 asks first),
  // off: how many times the remote was closed (such a write stops after the key or step on the way when it moves on);
  // v0.25.1 hd: the scene keys the device took and did not confirm (hdPut), sk: the rig the scope 모든 Scene was chosen on;
  // v0.25.2 left: the note of a page before that was not resolved ({ rig, note, seen }, holdBack)
  var S = { types: null, slots: [], sel: 0, seq: 0, meta: {}, ms: 0, shown: false, gateAt: 0, held: null, cur: null, q: {}, bad: {}, stale: false, chk: null,
    fs: null, scn: null, view: 0, sdirty: null, fly: 0, ld: 0, lp: null, wf: 0, uc: {}, sheet: '', bank: '', scope: 'one', log: [], stBase: '', stSeen: '', cnBase: '', dev: '', top: 0,
    job: '', off: 0, hd: [], sk: null, left: null };
  var host, root, el = {}, vp = null, isBusy = false;
  // S.busy (a chain, scene or method write, or a save, on the way): every button drawn with data-can follows it at once,
  // whoever sets it (disabled = !canDo(a) || S.busy)
  Object.defineProperty(S, 'busy', { enumerable: true, get: function () { return isBusy; }, set: function (v) { v = !!v; if (v !== isBusy) { isBusy = v; sync(); } } });
  // v0.32.0 (plan v0.32.0 item 2) 멈춤: while S.job is set the first button of the bottom bar is 멈춤 (sync). S.halt: it was
  // pressed: the run stops before its next write as if that step had failed (nothing resent, nothing written back).
  // S.jobEnd: the run's last write is out (jobLast): nothing is left to stop, the button is off and S.halt counts no
  // more. Both are cleared when a run starts and when it ends; then 다시 읽기 is off for 400 ms (jobT), so that a late
  // press meant for 멈춤 reads nothing
  var jobW = '', jobT = 0;
  S.halt = S.jobEnd = false;
  Object.defineProperty(S, 'job', { enumerable: true, get: function () { return jobW; }, set: function (v) {
    v = v ? String(v) : '';
    if (v === jobW) return;
    jobW = v;
    S.halt = S.jobEnd = false;
    clearTimeout(jobT);
    jobT = v ? 0 : setTimeout(function () { jobT = 0; sync(); }, 400);
    sync();
  } });
  function jobLast() { S.jobEnd = true; sync(); }

  // ------------------------------------------------------------ device API (same address, /api/v1 only)
  function ckPath(p) {
    if (typeof p !== 'string' || p.indexOf('/Evil/') !== 0 || /(^|\/)\.\.?(\/|$)|\\/.test(p)) throw new Error('path');
    return encodeURI(p).replace(/\?/g, '%3F').replace(/#/g, '%23');
  }
  // a request that does not answer in 8 s ends as 'not connected' (Wi-Fi dropped, the name lookup stalled)
  function req(method, url, body) {
    var t0 = Date.now(), o = { method: method, credentials: 'same-origin', cache: 'no-store' },
      ac = typeof AbortController === 'function' ? new AbortController() : null;
    if (body !== undefined) { o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(body); }
    if (ac) o.signal = ac.signal;
    return new Promise(function (done, failed) {
      var tm = setTimeout(function () { var x = new Error('timeout'); x.status = 0; failed(x); if (ac) ac.abort(); }, TIMEOUT_MS);
      fetch(url, o).then(function (r) {
        S.ms = Date.now() - t0;
        return r.text().then(function (t) {
          var j = null;
          try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
          if (!r.ok) { var x = new Error('HTTP ' + r.status); x.status = r.status; throw x; }
          return j;
        });
      }, function () { var x = new Error('net'); x.status = 0; throw x; }).then(function (j) { clearTimeout(tm); done(j); }, function (e) { clearTimeout(tm); failed(e); });
    });
  }
  function no(why) { var x = new Error(why); x.status = -1; x.lock = why === 'lock'; return Promise.reject(x); }
  function pathOk(p) { try { return ckPath(p); } catch (e) { return null; } }
  var api = {
    get: function (p) { var u = pathOk(p); return u ? req('GET', BASE + '/object-properties' + u) : no('path'); },
    meta: function (p) { var u = pathOk(p); return u ? req('GET', BASE + '/object-meta' + u) : no('path'); },
    // v0.26.0 GET subtree (Core doc [S12]) for the read-only API check of the 기기 tab: names, never a write
    tree: function (p) { var u = pathOk(p); return u ? req('GET', BASE + '/subtree' + u) : no('path'); },
    // writes: block values and the chain under /Evil/Engine/Patch only, never the rig's name, and only on a TST rig
    put: function (p, o) {
      var u = pathOk(p);
      if (!u || !/^\/Evil\/Engine\/Patch\/[^\/]+$/.test(p) || p === '/Evil/Engine/Patch/Rig' || !o || typeof o !== 'object' || 'PresetName' in o || 'PresetName2' in o) return no('path');
      if (p === '/Evil/Engine/Patch/Chain' && !chainOk(o)) return no('path');
      if (!canWrite()) return no('lock');
      return req('PUT', BASE + '/object-properties' + u, o);
    },
    // scenes (22 doc 3.2 Scene 판, S166): one key per request on /Evil/Engine/FootSwitch, a TST rig, a one-state scene
    // switch read last, slot keys the device listed; never the switch mode, texts, presets, two-state keys or methods.
    // v0.26.0 (plan A, 범위 C): SceneActive<n> (Scene 부르기) on any rig too, when canDo('play')
    fs: function (o) {
      if (!fsOk(o)) return no('path');
      if (!canWrite() && !(/^SceneActive[1-6]$/.test(Object.keys(o)[0]) && canDo('play'))) return no('lock');
      return req('PUT', BASE + '/object-properties' + ckPath(FS), o);
    },
    // methods: saveRigAs to a new TST- name, saveRig on a TST rig; nothing else. The same canDo answer as the buttons (R16)
    call: function (p, m, args) {
      args = args || [];
      if (p !== '/Evil/API/Rigs' || !ALLOW.hasOwnProperty(m)) return no('method');
      if (m === 'saveRigAs' && !(args.length === 2 && typeof args[0] === 'string' && /^TST-[\x20-\x7e]{1,20}$/.test(args[0]) && args[1] === -1)) return no('method');
      if (m === 'saveRig' && (args.length || !canDo('save'))) return no('lock');
      if (m === 'saveRigAs' && !canDo('saveas') && !canDo('copy')) return no('lock');
      if (m === 'loadRigConfirm' && !(args.length === 1 && CAN.loadArg && CAN.loadArg(args[0]) === true && canDo('load'))) return no('lock');
      return req('POST', BASE + '/object-method' + ckPath(p) + '/' + m, { arguments: args });
    }
  };

  // ------------------------------------------------------------ write lock (22 doc 3.2: change only a TST- copy)
  // canDo(a): may action a send its request now? The one place that decides it (v0.25.0, GPT review R16): the buttons
  // show or turn on with it, and the request paths ask it again right before sending (api.put and api.fs: 'edit',
  // api.call: saveRig 'save', saveRigAs 'saveas' or 'copy'), so a screen that says 읽기만 sends nothing.
  //   a = 'edit'   values, model, chain and scene writes on the open rig (canWrite() is canDo('edit'))
  //       'save'   saveRig: the open rig saved over itself
  //       'saveas' saveRigAs of the open TST rig to a new TST- name (새 이름으로 저장)
  //       'copy'   saveRigAs of a rig edit does not take (a song rig, a held name) to a new TST- name (복사본 만들기)
  //       'play'   v0.26.0 Scene 부르기 on any rig (SceneActive<n> through api.fs; CAN.play, [T5])
  //       'load'   v0.26.0 Rig 불러오기 (loadRigConfirm through api.call; CAN.load, [T6])
  //       play and load need the last read to have worked and the rig's name read; then their section answers (CAN),
  //       '이 판에 없는 기능' while it is not in
  // Every action needs the last read of the screen to have worked (not stale, the rig's name read) and, once it read the
  // slots, the block list (ModuleTypes): slots without the list are the screen that says 읽기만 (noList), and nothing
  // goes out, not even a copy. edit, save and saveas need a TST- rig that is not the held name; saveas and copy need the
  // device's rig list. Pure (reads S, changes nothing); it does not look at S.busy (a write or a save on the way): a
  // button adds '|| S.busy' itself. whyNot(a) is the same answer as a reason line for the screen ('' when allowed).
  function whyNot(a) {
    var r = S.rigs || {}, n = r.loadedName, mine = typeof n === 'string' && /^TST-/.test(n) && n !== S.held;
    if (a === 'play' || a === 'load') return S.stale ? '기기를 다시 읽기 전까지 멈춤' : typeof n !== 'string' ? 'Rig 이름을 못 읽음' : !CAN[a] ? '이 판에 없는 기능' : CAN[a]();
    if (a !== 'edit' && a !== 'save' && a !== 'saveas' && a !== 'copy') return '모르는 동작';
    if (S.stale) return '기기를 다시 읽기 전까지 쓰기 멈춤';
    if (typeof n !== 'string') return 'Rig 이름을 못 읽음';
    if (noList()) return '블록 목록을 못 읽어 읽기만';
    if (a === 'copy') return mine ? 'TST 복사본은 그대로 고침' : rigList(r) ? '' : 'Rig 목록을 못 읽어 복사 막음';
    if (!mine) return S.held && n === S.held ? '복사본 이름이 다름 · 잠금 유지' : '곡 Rig는 읽기만 · 바꾸려면 복사본에서';
    if (a === 'saveas' && !rigList(r)) return 'Rig 목록을 못 읽어 새 이름 저장 막음';
    return '';
  }
  function canDo(a) { return !whyNot(a); }
  function canWrite() { return canDo('edit'); }
  // the slots are read and the block list is not (the status line and the lock line say 읽기만)
  function noList() { return !S.types && S.slots.length > 0; }
  function rigList(r) {
    var k, l;
    for (k in r) {
      if (r.hasOwnProperty(k) && r[k] && typeof r[k] === 'object' && typeof r[k].length === 'number') {
        l = names(r[k]);
        if (l.indexOf(r.loadedName) >= 0) return l;
      }
    }
    return null;
  }
  // the device has a rig list, but the loaded rig is not in it (a new rig not saved yet)
  function listed(r) {
    for (var k in r) if (r.hasOwnProperty(k) && r[k] && typeof r[k] === 'object' && typeof r[k].length === 'number' && names(r[k]).length) return true;
    return false;
  }
  function tstName(from, list) {
    var b = String(from || '').replace(/[^\x20-\x7e]/g, '').replace(/^\s+|\s+$/g, '').replace(/^TST-/i, '') || 'RIG', taken = {}, i, n, suf, nm;
    for (i = 0; i < list.length; i++) taken[list[i].toLowerCase()] = 1;
    for (n = 1; n < 100; n++) {
      suf = n > 1 ? '-' + n : '';
      nm = 'TST-' + b.slice(0, 20 - suf.length).replace(/\s+$/, '') + suf;
      if (!taken[nm.toLowerCase()]) return nm;
    }
    return null;
  }
  // a name typed for a new TST rig: TST- added, ASCII, 20 after it, not a name in the list (any case)
  function nameOf(t, list) {
    var n = String(t == null ? '' : t).replace(/^\s+|\s+$/g, '').replace(/^TST-\s*/i, ''), i;
    if (!n) return { bad: '이름이 비어 있음' };
    if (/[^\x20-\x7e]/.test(n)) return { bad: '이름은 영문·숫자·기호만 (한글 안 됨)' };
    if (n.length > 20) return { bad: 'TST- 뒤는 20자까지' };
    if (/[\/\\:*?"<>|]/.test(n)) return { bad: '이름에 / \\ : * ? " < > | 기호는 쓸 수 없음' };
    n = 'TST-' + n;
    for (i = 0; i < list.length; i++) if (String(list[i]).toLowerCase() === n.toLowerCase()) return { bad: '이미 있는 이름: ' + list[i] };
    return { name: n };
  }
  // a rig is its name and its id (loadedID, a uuid on the device; v0.24.1): two reads show the same rig when the names
  // match and, when both carry an id, the ids too (an answer without an id is told apart by its name only, as before)
  function rigKey(r) { r = r || {}; return { loadedName: r.loadedName, loadedID: r.loadedID }; }
  function sameRig(a, b) {
    a = a || {};
    b = b || {};
    if (typeof a.loadedName !== 'string' || a.loadedName !== b.loadedName) return false;
    return a.loadedID == null || a.loadedID === '' || b.loadedID == null || b.loadedID === '' || String(a.loadedID) === String(b.loadedID);
  }
  // the line for a rig read that shows another rig than k (the same name with another id says so). v0.30.0: values that
  // went out without a rig read of their own (S.went, below) may have gone into that rig: said first, with what to do
  function rigMsg(k, went) {
    var n = S.rigs && S.rigs.loadedName;
    return (went || wentSay()) + '기기의 Rig가 바뀜: ' + (n || '(이름 없음)') + (n && n === k.loadedName ? ' (이름 같고 ID 다름)' : '') + ' · 다시 읽음';
  }
  // v0.30.0 S.went: the values the device answered that a slider being dragged sent within 2 s of the last rig read
  // ([{ k, at, rig }], pump). A rig read sent after them that shows their rig takes them off (wentOff: rigNow, status);
  // one that shows another rig says them once: '<rig>에 Sustain 값 3개가 …' in front of the line that says the rig
  // changed. That is when the newest was at most WENT_MS old as that read went out (S.askAt: rigNow; S.rdAt: a read
  // of the screen, the first of its tries). After that the turn of the dial is over and the rig was changed since, as far as the remote can
  // tell (a finger that lifts on the value already sent makes no rig read): the line says only that it changed
  // v0.33.0: a run ([T3]) adds each write as it goes out (run; u 's' a Scene key, 'c' a chain write, its words are k).
  // S.wentAt: the sentence of such a run ({ rig: the Rig it may have gone into, w, seen }): first in the line of the stop,
  // and the first 저장 there stops on it (GUARD.stop)
  var WENT_MS = 5000;
  S.went = [];
  S.wentAt = null;
  S.askAt = 0;
  function wentOff(r, t) {
    var l = S.went, i;
    if (!l.length || !sameRig(r, l[0].rig)) return;
    for (S.went = [], i = 0; i < l.length; i++) if (l[i].at >= t) S.went.push(l[i]);
  }
  function wentSay() {
    var l = S.went, n = {}, u = {}, ks = [], i, run = false, w;
    S.went = [];
    // a run waits for each answer (8 s at most) before its next read, so its writes have no such limit
    for (i = 0; i < l.length; i++) run = run || !!l[i].run;
    if (!l.length || (!run && Math.max(S.askAt, S.rdAt || 0) - l[l.length - 1].at > WENT_MS)) return '';
    for (i = 0; i < l.length; i++) {
      if (!n.hasOwnProperty(l[i].k)) { n[l[i].k] = 0; ks.push(l[i].k); }
      n[l[i].k]++;
      u[l[i].k] = l[i].u;
    }
    for (i = 0; i < ks.length; i++) ks[i] += u[ks[i]] === 'c' ? '' : (u[ks[i]] === 's' ? ' ' : ' 값 ') + n[ks[i]] + '개';
    w = ((S.rigs || {}).loadedName || '(이름 없음)') + '에 ' + ks.join(', ') + '가 들어갔을 수 있음 · 저장하지 말고 기기에서 Rig 다시 불러오기 · ';
    if (run) S.wentAt = { rig: rigKey(S.rigs), w: w, seen: false };
    return w;
  }
  // a read of the screen (다시 읽기, the phone awake again) that found the other rig itself: no write waited on it, so no
  // rigMsg said it. Called by status; the line is put in front once that read has drawn the screen
  function wentLate() {
    var k = S.went.length ? S.went[0].rig : null, m;
    if (!k) return;
    if (sameRig(S.rigs, k)) return wentOff(S.rigs, S.gateAt);
    if (!(m = wentSay())) return;
    m = rigMsg(k, m);
    Promise.resolve().then(function () { el.st.textContent = m + ' · ' + el.st.textContent.replace(/^다시 읽음 · /, ''); });
  }
  // a write goes out right after a read that shows this rig still loaded: a tap, a model, a chain or scene write and
  // a save read the rig each time; only the values of a slider being dragged go out within 2 s of the last read sent
  // (a rig read per value, up to 12 a second with the whole rig list in each answer, would crowd the device); if the
  // device loaded another rig, the screen is read again before anything more is sent. The device API (S166) has no
  // write that checks the rig itself, so a rig loaded between the read and the write is not caught. want: the rig the
  // value was entered on (a value waiting to go out, rigKey); a read since that shows another rig keeps it from this one.
  // v0.27.1 (GPT review v0.7.0 C1): 리모컨 닫기 while the rig read is on the way: nothing is sent, and the answer is not
  // read into the screen (offErr). v0.30.0: true = let through on the last rig read (a dragged value: pump counts it)
  function gate(drag, want) {
    var k = want || rigKey(S.rigs), t0 = Date.now(), x, off0 = S.off;
    if (!canWrite()) return no('lock');
    if (!sameRig(S.rigs, k)) { x = lockErr(); x.other = true; return Promise.reject(x); }
    if (drag && t0 - S.gateAt < GATE_MS) return Promise.resolve(true);
    return rigNow(S.ld).then(function (r) {
      var x;
      if (S.off !== off0) throw offErr();
      S.rigs = r || {};
      if (!sameRig(S.rigs, k)) {
        S.stale = true;
        S.cur = null;
        drop();
        load(rigMsg(k));
        x = lockErr();
        x.changed = true;
        throw x;
      }
      // after a failed read the lock line is already drawn: the failure message stays
      if (!canWrite()) { if (!S.stale) relock(); throw lockErr(); }
      S.gateAt = t0;
    });
  }
  // a rig read a write waits on: when it fails, nothing is written until the screen is read again (fail closed). A read
  // of the screen started after it was sent (my: the read number then) is newer: this answer or failure is not used,
  // and the write waits for that read and is not sent
  function rigNow(my) {
    var t0 = S.askAt = Date.now();
    return api.get('/Evil/API/Rigs').then(function (r) {
      if (my !== S.ld) return older();
      wentOff(r, t0);
      return r;
    }, function (e) {
      if (my !== S.ld) return older();
      S.gateAt = 0;
      S.stale = true;
      relock();
      throw e;
    });
  }
  function older() {
    var x = lockErr();
    x.old = true;
    function stop() { throw x; }
    return S.lp.then(stop, stop);
  }
  // a model, a chain or a scene write on the way: 저장 waits for these too
  function track(p) {
    S.fly++;
    return p.then(function (x) { S.fly--; return x; }, function (e) { S.fly--; throw e; });
  }
  // v0.24.1 review: a read of the screen started before now is no longer used (its answer would reopen writing with what
  // it read then): a new read number, and nothing older to wait on
  function cut() { S.ld++; S.lp = Promise.resolve(false); }
  // values still waiting to go out (the 80 ms wait, behind a request, or their rig read on the way) belong to the rig
  // they were entered on and to the block in their slot: drop them all, or those entered on a rig other than keep, or
  // (sl: the slots just read) those whose slot no longer holds their block. Returns how many were not sent
  function drop(keep, sl) {
    var k, o, n = 0, s;
    for (k in S.q) {
      if (!S.q.hasOwnProperty(k)) continue;
      o = S.q[k];
      s = sl && sl[o.n - 1];
      if (keep != null && sameRig(keep, o.rig) && (!sl || (s && s.path === o.path))) continue;
      if (o.next !== null || o.gating) n++;
      o.next = null;
      o.rel = false;
      o.gone = true;
      if (o.timer) { clearTimeout(o.timer); o.timer = 0; }
      delete UN.p[k];
      if (UN.run && UN.run.id === k) UN.run = null;
      delete S.q[k];
    }
    // v0.24.1 review: an unsent value dropped while 저장 waits (닫기, a read that moved its slot) stops that save too;
    // values of another rig do not (the save's own rig check stops it and says the rig changed)
    if (n && (keep == null || sl)) S.wf++;
    return n;
  }
  // a chain write is one slot (1~14) set to a known module type that is not denied
  function chainOk(o) {
    var k = Object.keys(o), v = o[k[0]];
    return k.length === 1 && /^ModuleType([1-9]|1[0-4])$/.test(k[0]) && typeof v === 'number' && v % 1 === 0 && !!S.types && v >= 0 && v < S.types.length && !DENY.test(S.types[v]);
  }
  function fsOk(o) {
    var c = S.scn, k, m, v, x;
    if (!o || typeof o !== 'object' || !c || !c.ok || !S.fs) return false;
    k = Object.keys(o);
    if (k.length !== 1) return false;
    v = o[k[0]];
    if ((m = /^SceneActive([1-6])$/.exec(k[0]))) return v === true && !!(x = sceneBy(+m[1])) && !x.two;
    if (!(v === 0 || v === 1 || v === 2) || !S.fs.hasOwnProperty(k[0])) return false;
    if ((m = /^SceneDoubleSwitch([1-6])$/.exec(k[0]))) return !!(x = sceneBy(+m[1])) && !x.two;
    if ((m = /^Scene([1-6])_(\d{1,2})_Mode$/.exec(k[0]))) return !!(x = sceneBy(+m[1])) && !x.two && +m[2] - c.base >= 0 && +m[2] - c.base < 14;
    return false;
  }
  function lockErr() { var x = new Error('lock'); x.status = -1; x.lock = true; return x; }
  // v0.27.1 (C1) the remote was closed while a write waited on its read: the write is not sent (a lock that says nothing:
  // the screen is read when the remote opens again; message 'closed' as chainSet and sceneBatch name it)
  function offErr() { var x = new Error('closed'); x.status = -1; x.lock = true; x.closed = true; return x; }
  function relock() {
    drawLock();
    status();
    drawGrid();
    if (S.cur) drawBlock(S.cur.s, S.cur.meta, S.cur.v);
    else if (S.view) drawScene();
    else redraw();
  }

  // ------------------------------------------------------------ values: 0~1 <-> device units
  function num(x) { return typeof x === 'number' && isFinite(x) ? x : null; }
  function xo(m) { return (m && (m['x-options'] || m.xOptions)) || {}; }
  function lo(m) { return num(m.minimum != null ? m.minimum : m.min); }
  function hi(m) { return num(m.maximum != null ? m.maximum : m.max); }
  function algo(m) { var a = xo(m).normalizeAlgo; return a == null || a === '' ? 0 : +a; }
  function kind(m) {
    var x = xo(m);
    if (!m) return 'text';
    if (m.type === 'boolean') return 'bool';
    if (x.strings && x.strings.length) return 'enum';
    if (m.type === 'number') return 'num';
    return 'text';
  }
  function toDisp(m, v) {
    var a = algo(m), L = lo(m), H = hi(m);
    if (num(v) === null || L === null || H === null) return null;
    if (a === 0) return L + (H - L) * v;
    if (a === 5) return L + (H - L) * v * v;
    if (a === 6) return L > 0 && H > 0 ? L * Math.pow(H / L, v) : null;
    if (a === 10) return v > 0.99 ? Infinity : (0.45 + v) / (1 - v);
    return null;
  }
  function toNorm(m, d) {
    var a = algo(m), L = lo(m), H = hi(m), v;
    if (typeof d !== 'number' || isNaN(d) || L === null || H === null) return null;
    if (a === 0 || a === 5) {
      v = H === L ? 0 : (d - L) / (H - L);
      if (a === 5) v = Math.sqrt(Math.max(0, v));
    } else if (a === 6) {
      if (!(L > 0 && H > 0 && H !== L && d > 0)) return null;
      v = Math.log(d / L) / Math.log(H / L);
    } else if (a === 10) {
      v = d === Infinity ? 1 : (d - 0.45) / (1 + d);
    } else return null;
    return Math.min(1, Math.max(0, v));
  }
  // (v0.34.2 the unit's grids are 32 bit numbers: 0.1 comes as 0.10000000149011612)
  function decs(g) {
    var s = String(+(+g || 0).toPrecision(5)), i = s.indexOf('.');
    return !g || g >= 1 || i < 0 ? 0 : Math.min(3, s.length - i - 1);
  }
  function unit(m) { var x = xo(m); return x.unit || x.units || m.unit || ''; }
  // v0.34.2 what is shown behind a number: the unit the device names, else the one the manual's glossary is sure of (GU, written by
  // tools/build.py; a key called a frequency or a cut; a gain of an EQ), and only where the range is one of that unit. Shown
  // only: what reads dB or sends keeps asking unit(). Left on the key's description (_u) where its block and name are known
  function unitGuess(s, k, m) {
    var n = k.replace(/\d$/, ''), u = GU[k] || GU[n + '#'] || (/2$/.test(k) && GU[n]) || '', L = lo(m), H = hi(m);
    if (!u && /(Freq(uency)?|Cut)2?( [AB])?$/.test(k)) u = 'Hz';
    if (!u && /Gain/.test(k) && kindOf(s.type) === 'eq') u = 'dB';
    if (L === null || H === null) return '';
    return (u === 'dB' ? L < 0 : u === 'ms' ? L >= 0 && H >= 100 && H <= 5000 : u === 'Hz' && ((L >= 10 && H >= 250) || (L >= 0 && H <= 12))) ? u : '';
  }
  function unitOf(m) { return unit(m) || m._u || ''; }
  function fmt(m, v) {
    var k = kind(m), x = xo(m), d, g, s;
    if (k === 'bool') return v ? '켜짐' : '꺼짐';
    if (k === 'enum') return x.strings[v] != null ? String(x.strings[v]) : String(v);
    if (k !== 'num') return v == null ? '' : String(v);
    d = toDisp(m, v);
    if (d === Infinity) return '무한';
    if (d === null) return num(v) === null ? '' : Math.round(v * 100) + '%';
    g = +x.grid || 0;
    if (g) s = (Math.round(d / g) * g).toFixed(decs(g));
    else s = d.toFixed(Math.abs(d) >= 100 ? 0 : Math.abs(d) >= 10 ? 1 : 2);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    // v0.34.0 a typographic minus, in what is shown only (numEntry offers and takes a plain one)
    return s.replace('-', '−') + (unitOf(m) ? ' ' + unitOf(m) : '');
  }
  // v0.34.2 a number as a player reads it, in a value's cell and at the knob of Scene 음량: one decimal from 10 up, two below, no
  // zeros at the end (a dB keeps one decimal, so that it does not jump about while it turns), a thousand Hz and more as kHz.
  // all: with every decimal of its step and no kHz (after − or +, whose step may be finer). Lines of 기록 and what is sent: fmt
  function rd(m, v, all) {
    var d = kind(m) === 'num' ? toDisp(m, v) : null, g = +xo(m).grid || 0, u = unitOf(m), n, s;
    if (d === null || d === Infinity) return fmt(m, v);
    n = g ? decs(g) : 2;
    // on its grid; an end of the range stands as it is (0.01 with a step of 0.1)
    if (g && d > lo(m) && d < hi(m)) d = Math.round(d / g) * g;
    else n = Math.max(n, d % 1 ? 2 : 0);
    // (an end below 0.005 is not 0)
    if (!all && (Math.abs(d) >= 0.005 || !d)) n = Math.min(n, Math.abs(d) >= 10 ? 1 : 2);
    if (!all && u === 'Hz' && Math.abs(d) > 999.94) { d /= 1000; u = 'kHz'; n = 1; }
    s = d.toFixed(n);
    if (s.indexOf('.') > 0) s = s.replace(/0+$/, '').replace(/\.$/, u === 'dB' ? '.0' : '');
    else if (u === 'dB' && g && g < 1) s += '.0';
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    return s.replace('-', '−') + (u ? ' ' + u : '');
  }

  // ------------------------------------------------------------ rig and chain
  function names(a) {
    var out = [], i;
    if (!a || typeof a.length !== 'number') return out;
    for (i = 0; i < a.length; i++) out.push(a[i] && typeof a[i] === 'object' ? String(a[i].name || a[i].Name || '') : String(a[i] == null ? '' : a[i]));
    return out;
  }
  function isEmpty(n) { return !n || /^(empty( slot)?|none)$/i.test(n); }
  function slotsOf(chain) {
    var out = [], seen = {}, n, v, t, c;
    for (n = 1; n <= 14; n++) {
      v = chain['ModuleType' + n];
      // a number the block list does not have (or no list), or no number at all, is a block the remote cannot name:
      // never an empty slot (an empty slot takes a new block)
      if (typeof v === 'number' ? !S.types || !(v >= 0 && v < S.types.length && v % 1 === 0) : typeof v !== 'string') {
        out.push({ n: n, unknown: true, name: typeof v === 'number' ? '#' + v : '?' });
        continue;
      }
      t = typeof v === 'string' ? v : S.types[v];
      if (isEmpty(t)) { out.push({ n: n, empty: true }); continue; }
      c = seen[t] = (seen[t] || 0) + 1;
      out.push({ n: n, type: t, name: c > 1 ? t + ' ' + c : t, path: '/Evil/Engine/Patch/' + (c > 1 ? t + ' ' + c : t).replace(/ /g, '_') });
    }
    return out;
  }
  // ------------------------------------------------------------ scenes (FootSwitch, S166: ModeNew 2 = Scene, slot states 0/1/2)
  function sceneBy(n, c) {
    c = c || S.scn;
    for (var i = 0; c && i < c.list.length; i++) if (c.list[i].n === n) return c.list[i];
    return null;
  }
  // the slot names under one numbering (0- or 1-based) match every block in the chain
  function fits(fs, slots, n, b) {
    var i, s, e, any = false;
    for (i = 0; i < slots.length; i++) {
      s = slots[i];
      if (!fs.hasOwnProperty('Scene' + n + '_' + (s.n - 1 + b) + '_Mode')) return false;
      if (s.empty) continue;
      if (s.unknown) return false;
      e = fs['Scene' + n + '_' + (s.n - 1 + b) + '_Effect'];
      if (typeof e !== 'string' || (e.toLowerCase() !== s.type.toLowerCase() && e.toLowerCase() !== s.name.toLowerCase())) return false;
      any = true;
    }
    return any;
  }
  function scenesOf(fs, slots) {
    var c = { list: [], cur: null, base: null, ok: false, why: '' }, n, t, i, j, b0, b1, v;
    if (!fs || typeof fs !== 'object') return null;
    for (n = 1; n <= 6; n++) {
      if (!(fs['ModeNew' + n] === 2 || /^scene$/i.test(fs['ModeNew' + n]))) continue;
      t = String(fs['UserFootSwitchText' + n] == null ? '' : fs['UserFootSwitchText' + n]).replace(/^\s+|\s+$/g, '');
      c.list.push({ n: n, label: (n <= 3 ? 'A' : 'B') + ((n - 1) % 3 + 1) + (t ? ' ' + t : ''), short: (n <= 3 ? 'A' : 'B') + ((n - 1) % 3 + 1), two: fs['SceneNumberOfStates' + n] !== 1 });
    }
    if (typeof fs.LastScene === 'number' && sceneBy(fs.LastScene + 1, c)) c.cur = fs.LastScene + 1;
    if (!c.list.length) return c;
    b0 = b1 = true;
    for (i = 0; i < c.list.length; i++) { b0 = b0 && fits(fs, slots, c.list[i].n, 0); b1 = b1 && fits(fs, slots, c.list[i].n, 1); }
    if (b0 === b1) { c.why = 'Scene 칸 대응 확인 못 함 · 읽기만'; return c; }
    c.base = b0 ? 0 : 1;
    for (i = 0; i < c.list.length; i++) {
      v = fs['SceneDoubleSwitch' + c.list[i].n];
      if (v != null && !(v === 0 || v === 1 || v === 2)) c.why = '상태 값 형식이 다름 (숫자 0·1·2 아님) · 읽기만';
      for (j = 0; j < slots.length; j++) {
        if (slots[j].empty) continue;
        v = fs['Scene' + c.list[i].n + '_' + (slots[j].n - 1 + c.base) + '_Mode'];
        if (!(v === 0 || v === 1 || v === 2)) c.why = '상태 값 형식이 다름 (숫자 0·1·2 아님) · 읽기만';
      }
    }
    c.ok = !c.why;
    return c;
  }
  function modeAt(n, slot) { return S.fs['Scene' + n + '_' + (slot - 1 + S.scn.base) + '_Mode']; }
  function modeName(m) { return m === 1 ? '켬' : m === 2 ? '끔' : '그대로'; }
  // the chain answer names all 14 slots (ModuleType1~14, a number or a name; the empty slot is a number too)
  // v0.24.1: a chain answer with no ModuleType slot at all is a failed read; one that misses some slots still reads
  // (those slots stay unknown and cannot be opened), so an answer shape the unit may have does not lock the remote
  function chainRead(c) {
    var n, v;
    if (!c || typeof c !== 'object') return false;
    for (n = 1; n <= 14; n++) { v = c['ModuleType' + n]; if (typeof v === 'number' || typeof v === 'string') return true; }
    return false;
  }
  // a read of the screen: it closes the 2 s window of the read before; an older read answering after a newer one is
  // ignored; a read that fails leaves no write until a read succeeds (fail closed). Every write is checked against the
  // rig's name and the chain's 14 slots: an answer without them (empty, no name, no ModuleType slot) is a failed read;
  // the device name, the block list and the FootSwitch may be missing (the screen then reads only).
  // v0.30.0 again: true for a try rtGo starts (the line says 다시 연결 중); any other read ends the tries before it
  function load(msg, again) {
    var t0 = Date.now(), my = ++S.ld, said = false, was = rigKey(S.rigs);
    // S.rdAt: when this read began, the first of its tries when it is one of them (wentSay)
    if (!again) { rtEnd(); S.rdAt = t0; }
    S.gateAt = 0;
    if (again) status(rtLine());
    else if (!S.slots.length) status('기기 읽는 중');
    else if (msg) { status(msg); said = true; }
    function stop() { S.stale = true; S.gateAt = 0; relock(); return false; }
    S.lp = Promise.all([api.get('/Evil/Gui'), api.get('/Evil/API/Rigs'), S.types ? null : api.get('/Evil/API/Blocks').then(null, function () { return null; }), api.get('/Evil/Engine/Patch/Chain'),
      api.get(FS).then(null, function () { return null; })]).then(function (r) {
      var t, lost, moved, m = msg, why, back, uc, gone, line;
      if (my !== S.ld) return S.lp;
      S.lost = false;
      // an empty name (a rig not saved yet on the unit, maybe) reads as a read-only screen; no name at all is a failed read
      why = !r[1] || typeof r[1] !== 'object' || typeof r[1].loadedName !== 'string' ? 'Rig 이름' : !chainRead(r[3]) ? '블록 칸(ModuleType)' : '';
      if (why) { RT.bad = '읽기 실패: 기기 응답에 ' + why + '이 없음 · 다시 읽기'; stop(); status(RT.bad); return false; }
      t = r[2] && names(r[2].ModuleTypes);
      S.gui = r[0] || {};
      S.rigs = r[1];
      // values entered on another rig (name and id) do not go to this one; the same rig keeps them (they go out after
      // this read) unless the slot they were entered on now holds another block (4.7)
      lost = drop(S.rigs);
      if (t && t.length) S.types = t;
      // v0.36.0 another Rig or another chain than the one on the screen: what was kept for a block by its name is not this one's
      if (!sameRig(S.rigs, was) || !sameSl(slotsOf(r[3]), S.slots)) stOff();
      S.slots = slotsOf(r[3]);
      S.rt0 = r[3].Routing;
      moved = drop(S.rigs, S.slots);
      S.fs = r[4] || null;
      S.scn = scenesOf(S.fs, S.slots);
      // a model changed on the device or in the official editor can change a block's keys and curves
      S.meta = {};
      S.ms = Date.now() - t0;
      S.gateAt = t0;
      S.stale = false;
      // a good read of the screen is the fresh read a value not confirmed before it waited for (R10~R15)
      uc = ucGone(my);
      back = rtBack();
      m = holdBack(m);
      line = el.last && el.last.textContent;
      modeEnd('read');
      // v0.34.2: another Rig than the one on the screen before, or under the open sheet another block than it was opened on:
      // the sheet closes (its next tap would write into what came after it), and the line says so unless a mode just did
      gone = sheetGone();
      if (typeof was.loadedName === 'string' && !sameRig(S.rigs, was)) {
        S.bank = '';
        S.pick = null;
        if (!S.busy && (!msg || /^다시 읽음/.test(msg)) && line === (el.last && el.last.textContent)) m = rigMsg(was) + (m && m !== '다시 읽음' ? ' · ' + m.replace(/( · |^)다시 읽음(?= · |$)/, '') : '');
      } else if (gone === 'slot' && !S.busy) m = S.sel ? S.sel + '번 칸이 기기에서 바뀜' + (m ? ' · ' + m : ' · 다시 읽음') : '칸이 기기에서 바뀜' + (m ? ' · ' + m : ' · 다시 읽음');
      drawChain();
      drawScenes();
      drawLock();
      status();
      if (moved) m = '칸의 블록이 바뀌어 기다리던 값 안 보냄' + (m ? ' · ' + m : '');
      if (lost) m = '다른 Rig라 안 보냄' + (m ? ' · ' + m : '');
      if (back) m = back + (m && m !== '다시 읽음' ? ' · ' + m : '');
      // v0.30.0 final review: what waited was dropped before the tries (rtGo): said by the good read that ends them, whoever
      // started it
      if (RT.d) m = '기다리던 값 안 보냄' + (m ? ' · ' + m : '');
      RT.d = 0;
      // v0.32.0: the line this read started with is in the log already (heard); the one it ends with takes its place
      if (said && m && m.slice(-msg.length) === msg && S.log && S.log[0] && S.log[0].m === msg) S.log.shift();
      if (m) el.st.textContent = m + ' · ' + el.st.textContent;
      if (gone && S.sheet !== 'gate') { S.sel = S.view = 0; shut(); }
      else if (S.sel) openSlot(S.sel, true);
      else if (S.view && sceneBy(S.view)) drawScene();
      else if (S.view) shut();
      else redraw();
      ucAsk(uc);
      return true;
    }, function (e) {
      if (my !== S.ld) return S.lp;
      S.lost = !!e && e.status === 0;
      RT.bad = failWord(e);
      stop();
      if (!rtNext(e)) fail(e);
      return false;
    });
    return S.lp;
  }
  // v0.30.0 (plan v0.30.0 P2 4) a read of the screen that got no answer (status 0: the phone woke before its Wi-Fi was
  // back) is tried again 1, 2 and 4 s after each failure while the remote is shown, the page visible and the screen
  // stale: reads only, and what waited to go out is dropped before each try (nothing is sent by itself). Never after an
  // answer (401, 403, any other). A press, 리모컨 닫기, a hidden page or any other read ends the tries. The first failure
  // says why (fail), a try keeps '다시 연결 중 · 2/3' (no result: heard does not log it), the last one says why again; the
  // good read after it says 다시 연결됨 unless another result came since (that one stays). The read before a value from an
  // old screen that got no answer (preNo) starts the same tries. RT: n the try on the way or
  // done (0 none), t the timer, lost (a read failed since the last good one), bad (v0.34.2: the line of the last failure, '' after a good
  // read: that read says 다시 연결됨 in its place, whatever it was). window.__flexrigRemote.retry = false: off
  var RT = { n: 0, t: 0, lost: false, bad: '', d: 0 }, RT_MS = [1000, 2000, 4000];
  function rtLine() { return '다시 연결 중 · ' + RT.n + '/' + RT_MS.length; }
  function rtEnd() { if (RT.t) clearTimeout(RT.t); RT.t = 0; RT.n = 0; }
  // after a failed read: true when the line of the tries is on the screen (fail says nothing then)
  function rtNext(e) {
    var R = window.__flexrigRemote;
    if (!e || e.status !== 0) { rtEnd(); return false; }
    RT.lost = true;
    if (!R || R.retry === false || RT.n >= RT_MS.length || !S.shown || document.visibilityState !== 'visible') { rtEnd(); return false; }
    RT.t = setTimeout(rtGo, RT_MS[RT.n]);
    if (!RT.n) return false;
    status(rtLine());
    return true;
  }
  function rtGo() {
    RT.t = 0;
    if (!S.shown || document.visibilityState !== 'visible' || !S.stale || S.busy || S.job) return rtQuit();
    RT.n++;
    RT.d += drop();
    load('', true);
  }
  // the tries end here: a line that still says 다시 연결 중 says why there is no connection
  function rtQuit() {
    var n = RT.n;
    rtEnd();
    if (n && S.stale) fail({ status: 0 });
  }
  // a press on the remote: no try after it (one on the way is the last)
  function rtPress() { if (RT.t) rtQuit(); else if (RT.n) RT.n = RT_MS.length; }
  // the words of a good read after a failed one ('' none)
  function rtBack() {
    var l = S.log[0], w = (RT.lost && (!l || /연결 안 됨/.test(l.m))) || (RT.bad && l && l.m.indexOf(RT.bad) === 0) ? (HOLD.rd ? '다시 연결됨' : '연결됨') : '';
    rtEnd();
    RT.lost = false;
    RT.bad = '';
    return w;
  }
  // v0.30.0 (plan v0.30.0 P2 2) the page shown again: the screen is read. While a write of many keys or steps runs (S.job)
  // that read would stop it half way (a swap after 3 of 10 keys, a block taken out and not put in), and each of its steps
  // reads the rig itself: the read waits for its end, its result line stays (방금), and a read started since (the one a
  // stop or a move makes) is enough. Not while S.busy or a write alone (S.fly) is on the way: read at once, as before
  function wake() {
    var ld = S.ld;
    if (!S.shown || document.visibilityState !== 'visible') return;
    if (!S.job) { load(); return; }
    if (S.woke) return;
    S.woke = true;
    (function chk() {
      if (S.job) { setTimeout(chk, 100); return; }
      S.woke = false;
      if (S.shown && document.visibilityState === 'visible' && S.ld === ld) load();
    })();
  }

  // ------------------------------------------------------------ screen (shadow DOM: the editor's styles stay out)
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  // the status line (#frr-st, a result put in front of it; v0.25.0 a live region the header and the bottom bar show in
  // parts, see heard) and the header: the rig's name as the title, the chip in three words, the device's name as plain
  // text (the device answers markup in it). v0.25.2 (U1): '연결됨 <n>ms' only once a read of this page worked and the
  // screen shows it (linked); before that, while stale or with no rig name, '연결 확인 안 됨'
  function status(msg) {
    // the device does not mark scene edits as unsaved (S166): the remote remembers them until a save or another rig
    if (S.sdirty && (S.rigs || {}).loadedName !== S.sdirty) S.sdirty = null;
    ldKeep();
    wentLate();
    based();
    el.st.textContent = msg || S.stBase;
    // GPT's audit harness (ce4) stubs only el.st: the header's nodes are skipped when they are not there
    if (el.cn) cnPut(msg || S.cnBase);
    head();
    // v0.30.0: and a value no longer on its way (dropped, refused) leaves the result line
    goneBy();
    // v0.25.2 (R3): every action ends here, so what is unresolved is kept for the next page from here
    holdPut();
  }
  // the status line without a result (S.stBase) and the header's line (S.cnBase). v0.30.0 (plan v0.30.0 P1 2): 저장 안 한
  // 변경 when the unit says dirty or this page wrote to the rig on screen and no save of it was confirmed (S.sdirty, a
  // Scene key; LD.wrote, any value, block or Scene key: a unit may not flag those writes); 이전 접속: from a page before
  function based() {
    var r = S.rigs || {}, i, num = false, dn = String((S.gui || {}).DeviceName || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''), cn = linked() ? '연결됨 ' + S.ms + 'ms' : '연결 확인 안 됨',
      un = r.dirty || ldMine() ? ' · 저장 안 한 변경' + (LD.prev && ldMine() ? ' · 이전 접속' : '') : '';
    for (i = 0; i < S.slots.length; i++) num = num || !!S.slots[i].unknown;
    S.stBase = [r.loadedName || '(이름 없음)', dn || 'Flex Prime', cn].join(' · ') + un +
      (S.sdirty ? ' · Scene 바꿈 · 기기에 남기려면 저장' : '') + (S.types ? '' : ' · 블록 목록을 못 읽어 ' + (num ? '칸은 번호로만, ' : '') + '읽기만');
    // 저장 is lit while there is something to save
    if (el.save) el.save.className = 'pri' + (un ? '' : ' idle');
    // the header's line, short enough for one line beside the chip at 390 px (the device's name is on 기기)
    S.cnBase = cn + un + (S.types ? '' : ' · 블록 목록을 못 읽어 읽기만');
    S.dev = dn || 'Flex Prime';
  }
  // v0.30.0 the first write the device answered on this rig (ldMark): the lines without a result say 저장 안 한 변경 from
  // now on; a result in front of the status line stays and is not said again (S.stSeen), a line of its own is left alone
  function rebase() {
    var b = S.stBase, t;
    if (!el.st || !el.cn) return based();
    heard();
    t = el.st.textContent;
    based();
    if (t !== b && t.slice(-(b.length + 3)) !== ' · ' + b) return;
    el.st.textContent = S.stSeen = t.slice(0, t.length - b.length) + S.stBase;
    cnPut(S.cnBase);
  }
  // v0.34.0 the bar has room for a point: the line stays in #frr-cn (S.cnBase, or a line of its own), and its class says what
  // shows: '' the green point; wt a grey one (nothing read yet, a stopped screen); bad '연결 끊김' (S.lost: the last read of
  // the screen, or the last press, got no answer);
  // say: with the line itself, while something is on its way ('기기 읽는 중') or a press asks for something (S.tip)
  function cnPut(t) {
    var go = t !== S.cnBase && (t === S.tip || /중$/.test(String(t).split(' · ')[0]));
    el.cn.textContent = t;
    el.cn.className = (S.lost ? 'bad' : linked() ? '' : 'wt') + (go ? ' say' : '');
  }
  // title and chip: TST · 고칠 수 있음 (canDo('edit')) / 멈춤 · 다시 읽기 (a failed read, no rig name, no block list, a held
  // name: writing stopped until something is read again or checked) / 곡 Rig · 읽기만 (any other rig)
  function head() {
    var r = S.rigs || {}, n = r.loadedName, c;
    if (!el.rn || !el.chip) return;
    el.rn.textContent = typeof n === 'string' ? n || '(이름 없음)' : 'Flex Rig 리모컨';
    c = canDo('edit') ? ['w', 'TST · 고칠 수 있음'] : S.stale || typeof n !== 'string' || noList() || (S.held && n === S.held) ? ['stop', '멈춤 · 다시 읽기'] : ['ro', '곡 Rig · 읽기만'];
    el.chip.className = 'chip ' + c[0];
    el.chip.textContent = c[1];
    el.chip.hidden = !S.rigs && !S.stale;
  }
  // a result: '방금 …' in the bottom bar (it stays when the screen is read again) and the log of 5 (v0.27.0 on the 기기
  // tab, [T7]: drawn again when a result comes while it shows). v0.30.0 k: the key of a value read back (path|key, valDone):
  // of the values said one after another each key keeps one line, its last value; any other result ends such a run
  // v0.38.0 un: 되돌리기 stands beside it (a value, [UN])
  function logLine(m, k, un) {
    var d = new Date(), t = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), i;
    for (i = 0; k && i < S.log.length && S.log[i].k; i++) if (S.log[i].k === k) { S.log.splice(i, 1); break; }
    S.log.unshift({ m: String(m), t: t, k: k || '', un: !!un || (!!m && m === UN.say) });
    if (S.log.length > 5) S.log.length = 5;
    said(true);
    lastLine();
    dockDraw();
    if (S.tab === 'dev' && el.tDev && PANE.dev) PANE.dev(el.tDev);
  }
  // v0.38.0 over an open sheet the line takes no room until something was sent or said since it opened (data-said). Where it would come under a
  // finger that is pressing (the − of a knob at the very bottom, pressed again and again) it waits until the finger has rested: the next press
  // would meet the line, or 되돌리기 in it. Then the cell that was pressed is brought clear of it. TP: the last press { y, at, down, c its cell, t }
  var TP = { y: 0, at: 0, down: false, c: null, t: 0 }, TP_MS = 700, TP_H = 64;
  function tpOn(ev) {
    TP.down = ev.type === 'pointerdown';
    TP.at = Date.now();
    if (!TP.down) return;
    TP.y = ev.clientY || 0;
    TP.c = ev.target && ev.target.closest ? ev.target.closest('.kc') : null;
  }
  function said(on) {
    var b;
    if (!el.frr || !el.frr.setAttribute) return;
    if (!on && TP.t) { clearTimeout(TP.t); TP.t = 0; }
    if (!!on === el.frr.hasAttribute('data-said') || (on && !S.sheet)) return;
    b = on && el.sh.getBoundingClientRect ? el.sh.getBoundingClientRect() : null;
    if (b && b.height && TP.y > b.bottom - TP_H && (TP.down || Date.now() - TP.at < TP_MS)) {
      if (!TP.t) TP.t = setTimeout(function () { TP.t = 0; said(true); }, 120);
      return;
    }
    if (on) el.frr.setAttribute('data-said', '1');
    else el.frr.removeAttribute('data-said');
    dockDraw();
    if (!b || !TP.c || !TP.c.isConnected) return;
    b = TP.c.getBoundingClientRect().bottom - el.sh.getBoundingClientRect().bottom;
    if (b > 0 && b < 200) el.sh.scrollTop += b + 4;
  }
  // the bottom bar's line: the newest result
  function lastLine() {
    var l = S.log[0];
    if (el.last) el.last.className = 'last';
    if (el.last) el.last.innerHTML = '<b>방금</b> ' + (l ? esc(l.m) + ' · ' + l.t : '보낸 것 없음');
  }
  // v0.30.0 (plan v0.30.0 P1 2) S.go: the value entered last and not answered yet ({ k, m }, send), '보내는 중 9 BBD Delay
  // Delay 375 ms' in the bottom bar. valDone: a key read back as sent is its line ('9 BBD Delay Delay 375 ms', '9 BBD
  // Delay 켜짐'); while another value is still on its way that one shows again. goneBy: nothing on its way any more
  // without a line of its own (dropped, refused, closed): the newest result again
  S.go = null;
  // v0.38.0 from: the value before it ('GainA 50 → 86', 'Delay 221 → 375 ms'; an on/off has only two: its new word alone)
  function valWord(s, k, v, from) {
    var m = metaOf(s, k), a = shown(m, v), b = from == null || kind(m || {}) === 'bool' ? '' : shown(m, from), u = / \D+$/.exec(a);
    if (u && b.slice(-u[0].length) === u[0]) b = b.slice(0, -u[0].length);
    return s.n + ' ' + s.name + ' ' + (k === 'On' ? (v ? '켜짐' : '꺼짐') : ((VIEW.keyWord && VIEW.keyWord(s, k)) || k) + ' ' + (b && b !== a ? b + ' → ' : '') + a);
  }
  function valDone(s, k, v) {
    var id = s.path + '|' + k, g = S.go && S.go.k !== id && ldQueued() ? S.go : null, u = unDone(s, k, v), rd = G.rd[s.path];
    S.go = g;
    logLine(valWord(s, k, v, u && u.from) + (u && u.back ? ' · 되돌림' : ''), id, u);
    // the knob of Scene 음량 on that key
    if (rd && rd.ld === S.ld && rd.r[k] !== v) { rd.r[k] = v; gainPaint(); }
    // the result before it is over: the same one again is news (heard)
    el.st.textContent = S.stSeen = S.stBase;
    if (g) going('보내는 중', g.m);
  }
  function goneBy() {
    if (!S.go || ldQueued()) return;
    S.go = null;
    lastLine();
  }
  // ---- [UN] 되돌리기 for values (v0.38.0): the last UN_MAX steps, each a key as it was before (from) and as it was read back after (to):
  // { id path|key, rk, n the slot, path, name, k, m its meta, from, to, at when }. A drag is one step, so is a run of presses on one key with
  // less than UN_MS between two results. 되돌리기 stands beside the line of a value (S.log[0].un) and takes the newest step back: the block is
  // read, and only where the key still reads 'to' the old value goes out, as any value does (pump, gate, read back). Another value there:
  // nothing is sent and the step goes. A chain write, another chain or Rig (stOff), another model of the block or a row of starting points
  // (unGone) and 리모컨 닫기 end the steps. p: the value a key had when it was first turned, until the result is read back; run: the step on its way back
  var UN = { l: [], p: {}, run: null, say: '', ask: false }, UN_MAX = 10, UN_MS = 1500;
  function unFrom(s, k, v, tap) {
    var id = s.path + '|' + k, p = UN.p[id], o = S.q[id], r = UN.run;
    // turned again while it was on its way back: that step is over, what it was turned to is the value before this one
    if (r && r.id === id) { UN.run = null; unOut(r); p = UN.p[id] = { v: r.to, ld: S.ld, tap: true }; }
    if (v === undefined || v === null) return;
    if (!p || (p.ld !== S.ld && !(o && (o.busy || o.timer || o.gating || o.next !== null)))) p = UN.p[id] = { v: v, ld: S.ld, tap: true };
    if (!tap) p.tap = false;
  }
  function unOut(x) { UN.l = UN.l.filter(function (y) { return y !== x; }); }
  // one: a run that names its own start (Scene 음량): its results while it goes on are one step; tap: a press, it joins the press before it
  function unPut(s, k, m, from, to, one, tap) {
    var id = s.path + '|' + k, x = UN.l[UN.l.length - 1], now = Date.now();
    if (x && x.id === id && (one ? x.from === from : tap && x.tap && now - x.at < UN_MS)) { x.to = to; x.at = now; } else UN.l.push(x = { tap: !!tap, id: id, rk: rigKey(S.rigs), n: s.n, path: s.path, name: s.name, k: k, m: m, from: from, to: to, at: now });
    if (near(m, x.from, x.to)) { unOut(x); return null; }
    if (UN.l.length > UN_MAX) UN.l.shift();
    return x;
  }
  // a value read back as sent: { from, back } for its line, null where there is nothing to take back
  function unDone(s, k, v) {
    var id = s.path + '|' + k, p = UN.p[id], r = UN.run, x;
    delete UN.p[id];
    if (r && r.id === id) { UN.run = null; unOut(r); return { from: r.to, back: true }; }
    x = p && !unMod(k) ? unPut(s, k, metaOf(s, k), p.v, v, false, p.tap) : null;
    return x ? { from: x.from } : p && unMod(k) ? { from: p.v } : null;
  }
  // a model of a block: with another one the values are another sound's
  function unMod(k) { return /^(Cab|Mic)?Type2?$/.test(k); }
  function unGone(path) {
    var id, n = UN.l.length;
    UN.l = UN.l.filter(function (x) { return !!path && x.path !== path; });
    for (id in UN.p) if (UN.p.hasOwnProperty(id) && (!path || id.indexOf(path + '|') === 0)) delete UN.p[id];
    if (UN.run && (!path || UN.run.path === path)) UN.run = null;
    if (n !== UN.l.length) dockDraw();
  }
  // the write failed, or its value was not read back: what the key holds is not known (the step stays: the read before it goes back decides)
  function unStop(s, k) { var id = s.path + '|' + k; delete UN.p[id]; if (UN.run && UN.run.id === id) { UN.run = null; dockDraw(); } }
  // a block read again: what was turned and never read back is not the value before the next turn
  function unOpen(path) {
    var id, o;
    for (id in UN.p) if (UN.p.hasOwnProperty(id) && id.indexOf(path + '|') === 0) { o = S.q[id]; if (!(o && (o.busy || o.timer || o.gating || o.next !== null))) delete UN.p[id]; }
  }
  function unOk(x) { var s = x && S.slots[x.n - 1]; return !!s && s.path === x.path && sameRig(S.rigs, x.rk) && canDo('edit'); }
  function unShows() { var l = S.log[0], x = UN.l[UN.l.length - 1]; return !!(l && l.un && x && !S.job && unOk(x) && !(S.sheet && !el.frr.hasAttribute('data-said'))); }
  function unLine(m) { UN.say = m; say(m); }
  // one press, the newest step: a value still on its way is waited for (it is the newest)
  function unBack() {
    var off0 = S.off, t0 = Date.now();
    if (UN.ask || UN.run) return;
    UN.ask = true;
    dockDraw();
    (function go() {
      if (S.off === off0 && ldQueued() && Date.now() - t0 < 5000) { setTimeout(go, 50); return; }
      UN.ask = false;
      if (S.off === off0 && !ldQueued()) unGo();
      dockDraw();
    })();
  }
  function unGo() {
    var x = UN.l[UN.l.length - 1], off0 = S.off, s = x && S.slots[x.n - 1], w;
    if (!x || S.busy || S.job) return;
    if (!canDo('edit')) return;
    if (!unOk(x)) { unGone(); return; }
    UN.run = x;
    w = valWord(s, x.k, x.from, x.to);
    going('되돌리는 중', w);
    track(api.get(x.path)).then(function (r) {
      if (UN.run !== x) return;
      if (S.off !== off0 || !unOk(x) || S.busy) { UN.run = null; lastLine(); dockDraw(); return; }
      if (r && typeof r === 'object' && near(x.m, x.to, r[x.k])) { unSend(s, x); return; }
      UN.run = null;
      unOut(x);
      if (r && typeof r === 'object' && x.k in r && S.cur && S.cur.s.path === x.path) showVal(x.k, r[x.k]);
      unLine(valWord(s, x.k, x.to) + ' · 그 사이 바뀜 (기기 ' + (r && typeof r === 'object' && x.k in r ? shown(x.m, r[x.k]) : '값 없음') + ') · 안 되돌림');
    }, function (e) {
      if (UN.run === x) UN.run = null;
      if (S.off !== off0) return;
      unLine('되돌리기 전에 못 읽음 · 안 보냄 · ' + failWord(e));
    });
  }
  function unSend(s, x) {
    var o = S.q[x.id] || (S.q[x.id] = { busy: false, next: null, sent: null, at: 0, rel: false, seq: 0, timer: 0, drag: false, rig: null, ld: 0, gating: false, gone: false, n: 0, path: s.path });
    o.seq++;
    o.rel = true;
    o.say = true;
    o.next = x.from;
    o.drag = false;
    o.rig = rigKey(S.rigs);
    o.ld = S.ld;
    o.n = s.n;
    if (S.cur && S.cur.s.path === x.path) showVal(x.k, x.from);
    S.go = { k: x.id, m: valWord(s, x.k, x.from) };
    going('되돌리는 중', valWord(s, x.k, x.from, x.to));
    pump(s, x.k, o);
  }
  // ---- [UN] end
  // v0.25.0 review: a write of many keys or steps says how far it is in the bottom bar too ('보내는 중 3/14 · …'), which
  // stays above any sheet; the result that ends it takes the line
  function going(h, m) { said(true); if (el.last) el.last.className = 'last'; if (el.last) el.last.innerHTML = '<b>' + esc(h) + '</b> ' + esc(m); runStep(m); }
  // the status line (#frr-st, a live region for screen readers and the hook the tests read) changed: what was put in
  // front of it is a result for the bottom bar, and the header keeps the line without it (the grid does not move when a
  // result comes); a line of its own (a read or a write on the way, a failure, a result said alone) shows in the header
  // too. A result is not '… 중' (on the way), not a plain '다시 읽음' and not what a press asks for (S.tip, ACT.rignav)
  function heard() {
    var t = el.st.textContent, p = S.stSeen, b = S.stBase, m = t, end = function (x) { return x && t.length > x.length + 3 && t.slice(-(x.length + 3)) === ' · ' + x; };
    S.stSeen = t;
    if (t === b) cnPut(S.cnBase);
    if (t === b || t === p) return;
    if (end(p)) m = t.slice(0, t.length - p.length - 3);
    else if (end(b)) { m = t.slice(0, t.length - b.length - 3); cnPut(S.cnBase); }
    else cnPut(t);
    if (!m || m === '다시 읽음' || m === S.tip || /중$/.test(m.split(' · ')[0])) return;
    logLine(m);
  }
  // a result put in front of the line on screen
  function say(m) { el.st.textContent = m + ' · ' + el.st.textContent; }
  // the line after a save the device answered: pre in front; when pre already says the rig is not saved, the line does
  // not say it twice (R13; v0.30.0: S.stBase follows, so that the bottom bar gets pre alone)
  function saidSaved(pre) {
    status();
    if (/저장 안 한 변경/.test(pre)) S.stBase = S.stBase.replace(/ · 저장 안 한 변경( · 이전 접속)?/, '');
    el.st.textContent = pre + ' · ' + S.stBase;
  }
  function failWord(e) {
    var s = e && e.status;
    return s === 403 ? '기기의 HeadRush Remote가 꺼져 있음 · 기기 설정에서 켜고 다시 열기'
      : s === 401 ? '기기에서 PIN 인증(Authorize with PIN)이 켜져 있음 · 리모컨은 PIN 미지원 · PIN 끄기는 믿을 수 있는 집 Wi-Fi에서만'
      : s === 0 ? '기기에 연결 안 됨 · 폰과 기기가 같은 Wi-Fi인지 확인'
      : '기기 응답 오류 ' + (s || (e && e.message) || '');
  }
  function fail(e) {
    RT.bad = failWord(e);
    // v0.34.2 the rig read a write waited on got no answer: the screen is stale, so it is read again by itself as after a
    // read of it that got none
    if (e && e.status === 0 && S.stale && !S.lost) { S.lost = true; rtNext(e); }
    status(RT.bad);
  }
  // v0.34.2 a press that got no answer, or an error of the unit's own (5xx): it may have gone in all the same, so the screen
  // is read once. It shows what the unit holds (the Scene now, the chain), or that the connection is gone (the tries follow)
  function reread(e) {
    var w = RT.bad;
    if (!e || S.stale || !(e.status === 0 || e.status >= 500)) return;
    if (e.status === 0) { S.lost = true; cnPut(el.cn.textContent); }
    RT.bad = '';
    load().then(function (ok) {
      if (!ok) return;
      if (e.status) RT.bad = w;
      else say('기기 답 없음 · 다시 읽음');
    });
  }
  // v0.34.0 (plan v0.33.0 part 1, 3.2): 편집 is one view. drawGrid draws the Scene now, the head row (모든 Scene, Bank A / B, the
  // Scenes) and, whatever tab shows, the rows ([T8] cvHtml: down the cable, a plate per block with its cells). #frr-ch and
  // #frr-cv are nested: one set of rows. Extra classes of #frr come from VIEW.frrCls (frrCls writes them, nothing else does)
  // v0.25.0 the main screen is one scene x block grid (plan v0.25.0 B): the scene now ('지금' and Scene 음량 from T2), the
  // tap scope (once T1 adds 모든 Scene), a header row of scenes (#frr-sc, sticky), the amp A/B row, one row per slot in
  // chain order (#frr-ch; consecutive empty slots three to a row as +n). drawChain and drawScenes draw it all.
  function drawChain() { drawGrid(); }
  function drawScenes() { drawGrid(); }
  // the scenes the grid shows: all of them up to three, else the bank chosen (A: switches 1~3, B: 4~6; the bank of the
  // scene now first)
  function cols() {
    var c = S.scn, l = c ? c.list : [], b, out = [], i;
    if (l.length <= 3) return l.slice();
    b = bankOf();
    for (i = 0; i < l.length; i++) if ((l[i].n <= 3 ? 'A' : 'B') === b) out.push(l[i]);
    return out;
  }
  function bankOf() {
    var c = S.scn, l = c ? c.list : [], has = { A: 0, B: 0 }, i;
    for (i = 0; i < l.length; i++) has[l[i].n <= 3 ? 'A' : 'B']++;
    if (S.bank && has[S.bank]) return S.bank;
    return c && c.cur ? (c.cur <= 3 ? 'A' : 'B') : has.A ? 'A' : 'B';
  }
  // a cell's state, its next value on a tap (켬 <-> 끔, 그대로 -> 켬; amp A -> B -> 그대로 -> A) and its words
  function cellOf(t) {
    var p = String(t.getAttribute('data-cell') || '').split(':'), n = +p[0], x = sceneBy(n), ab = p[1] === 'ab', slot = ab ? 0 : +p[1], s = slot ? S.slots[slot - 1] : null, m, v;
    if (!x || !S.fs || !S.scn || !S.scn.ok || (!ab && !(s && !s.empty && !s.unknown))) return null;
    m = ab ? S.fs['SceneDoubleSwitch' + n] : modeAt(n, slot);
    v = ab ? (m === 1 ? 2 : m === 2 ? 0 : 1) : (m === 1 ? 2 : 1);
    return { n: n, x: x, slot: slot, s: s, m: m, v: v, what: ab ? '앰프 ' + stateName(0, v) : slot + ' ' + s.name + ' ' + modeName(v) };
  }
  function drawGrid() {
    var sc = scopeOf(), c = S.scn, k = cols(), ok = !!(c && c.ok), w = canDo('edit'), h = '', i, x, now, tap;
    if (!el.ch) return;
    frrCls();
    // the scene now (T2 adds Scene 음량 in VIEW.now)
    now = c && c.list.length ? sceneBy(c.cur) : null;
    el.now.hidden = !(c && c.list.length);
    if (!el.now.hidden) el.now.innerHTML = '<div class="nn"><em>지금</em><b>' + (now ? esc(now.label) : 'Scene 확인 못 함') + '</b>' + ndHtml() + '</div>' + (VIEW.now ? VIEW.now(now) : '');
    // the tap scope: shown once T1 registers ACT.cellAll, on a rig the remote may write. v0.30.0 (plan v0.30.0 P3 3) one
    // toggle in the corner of the sticky header, so it stays above the cells it changes (it was a row above the header)
    tap = !!(ACT.cellAll && w && ok && k.length);
    // header row
    el.grid.className = 'grid k' + (ok ? k.length : 0) + (VIEW.rowTail ? ' tl' : '');
    if (!c) { el.sc.hidden = true; el.sc.innerHTML = ''; }
    else if (!c.list.length) { el.sc.hidden = false; el.sc.className = 'hrow none'; el.sc.innerHTML = '<p class="mu">Scene 스위치 없음 · 기기 Hardware Assign에서</p>'; }
    else {
      el.sc.hidden = false;
      el.sc.className = 'hrow h' + k.length;
      h = (tap ? scopeBtn(sc) : '') + (c.list.length > 3 ? bankBtn('A') + bankBtn('B') : '');
      h = '<span class="corner tools">' + h + LEGEND + '</span>';
      for (i = 0; i < k.length; i++) {
        x = k[i];
        h += '<button type="button" class="sh' + (c.cur === x.n ? ' now' : '') + (S.view === x.n ? ' view' : '') + (VIEW.headCls ? VIEW.headCls(x) : '') + '" data-scene="' + x.n + '"' + (c.cur === x.n ? ' aria-current="true"' : '') +
          ' aria-label="Scene ' + esc(x.label) + (c.cur === x.n ? ' (지금 Scene)' : '') + (x.two ? ' (두 상태)' : '') + '"><b>' + x.short + '</b>' +
          (x.label.length > x.short.length ? '<span>' + esc(x.label.slice(x.short.length + 1)) + '</span>' : '') + (c.cur === x.n ? '<em>지금</em>' : '') + '</button>';
      }
      if (!ok) h += '<p class="why">' + esc(c.why) + ' · 기기 화면에서</p>';
      el.sc.innerHTML = h;
    }
    cvPut('cv', el.cv, cvHtml());
    bsDraw();
    tabDraw();
  }
  // the classes of #frr: ro a rig that can only be read, busy a long run on the way, old a screen to be read again (stale), and
  // what VIEW.frrCls() adds
  function frrCls() {
    var c = [canDo('edit') ? '' : 'ro', S.job ? 'busy' : '', S.stale ? 'old' : '', VIEW.frrCls ? VIEW.frrCls() : ''].join(' ').replace(/ +/g, ' ').replace(/^ | $/g, '');
    if (el.frr && el.frr.className !== c) el.frr.className = c;
  }
  // what stands in the dock (#frr-dk): VIEW.dock(), html or '' (a mode's own bar: the tabs are away while it stands), else the
  // panel of a long run over the tabs; and in the bar in place of 고르기 and .acts: VIEW.barHead(), never while a run is on
  // the way (멈춤 stands there). Called at the end of every draw of 편집, when a run starts or ends, and by whoever changed
  // what they answer
  function dockDraw() {
    var d = VIEW.dock ? VIEW.dock() : '', h = d || (RUN && RUN.on ? VIEW.run(RUN) : ''), b = VIEW.barHead && !S.job ? VIEW.barHead() : '';
    if (!el.dk) return;
    cvPut('dk', el.dk, h);
    el.dk.hidden = !h;
    if (h) el.frr.setAttribute('data-dk', '1');
    else el.frr.removeAttribute('data-dk');
    el.dk.parentNode.className = 'dock' + (d ? ' has' : '');
    cvPut('bh', el.bh, b);
    el.bh.hidden = !b;
  }
  // the long run on the way (S.job; null: none): on once it has taken RUN_MS (a run of three keys shows no panel), n of 'of' (from
  // the lines of going, '3/14 · …'), step its last line, left ('약 15초 남음') and lines ([{ w: words, s: 'd' done, 'g' on its
  // way, '' }]) where a run knows more: set by it, then dockDraw()
  var RUN = null, RUN_MS = 700;
  function runMark(on) {
    var r = RUN = on ? { on: false, n: 0, of: 0, step: '', left: '', lines: null } : null;
    if (r) setTimeout(function () { if (RUN === r) { r.on = true; dockDraw(); } }, RUN_MS);
  }
  function runStep(m) {
    var p = /^(\d+)\/(\d+)/.exec(m);
    if (!RUN || !S.job) return;
    if (p) { RUN.n = +p[1]; RUN.of = +p[2]; }
    RUN.step = m;
    if (RUN.on) dockDraw();
  }
  // a mode of a later section (고르기, a new order) ends here: why 'tab', 'sheet', 'read' (another chain), 'close'
  function modeEnd(why) {} // eslint-disable-line no-unused-vars
  // the hand is held while something stands that a tap would spoil: a click whose data-a is not in allow goes nowhere and why
  // is said in the bottom line; 멈춤 always passes. It guards the hand only: canDo and S.busy stay the safety
  var LOCK = { why: '', allow: null, set: function (why, allow) { LOCK.why = why; LOCK.allow = allow; }, off: function () { LOCK.allow = null; } };
  function lockTap(ev) {
    var t = LOCK.allow && ev.target.closest && ev.target.closest('[data-slot],[data-scene],[data-add],[data-a]'), a = t && t.getAttribute('data-a');
    if (!t || a === 'halt' || (a && LOCK.allow.indexOf(a) >= 0)) return;
    ev.stopImmediatePropagation();
    ev.preventDefault();
    going('방금', LOCK.why);
  }
  // 이 Scene만 / 모든 Scene, pressed = 모든 Scene (data-v names what pressed means, not the next state)
  function scopeBtn(sc) {
    return '<button type="button" class="scp" data-a="scope" data-v="all" aria-label="모든 Scene" aria-pressed="' + (sc === 'all') + '"><small>누르는 범위</small> <b>' + (sc === 'all' ? '모든 Scene' : '이 Scene만') + '</b></button>';
  }
  // v0.32.0: with the other bank shown, the Bank button of the Scene now carries 지금 (as the table's header row marks it; the
  // height stays: the buttons do not move when the mark comes)
  function bankBtn(b) {
    var c = S.scn, now = !!(c && c.cur) && (c.cur <= 3 ? 'A' : 'B') === b && bankOf() !== b;
    return '<button type="button"' + (now ? ' class="sh now" style="min-height:44px" aria-current="true"' : '') + ' data-a="bank" data-v="' + b + '" aria-pressed="' + (bankOf() === b) + '" aria-label="뱅크 ' + b +
      (now ? ' (지금 Scene)' : '') + '">' + b + (now ? '<em>지금</em>' : '') + '</button>';
  }
  // v0.38.0 what the sound of Scene x is without because the block s is 끔 there and nothing else plays one: '앰프', '캐비닛' or ''. A clone may
  // hold both, a Pedal Clone neither, a block the list does not name may be either
  function bare(x, s) {
    var k = part(s.type), i, o;
    function part(t) { var z = /pedal/i.test(t) ? '' : kindOf(t); return z === 'cab' ? 'c' : z !== 'amp' && !/^(NAM|Neural)/i.test(t) ? '' : /clone|^(NAM|Neural)/i.test(t) ? 'ac' : 'a'; }
    if (!k || x.two || modeAt(x.n, s.n) !== 2) return '';
    for (i = 0; i < S.slots.length; i++) {
      o = S.slots[i];
      if (o.n !== s.n && !o.empty && modeAt(x.n, o.n) !== 2 && (o.unknown || part(o.type).indexOf(k.charAt(0)) >= 0)) return '';
    }
    return k === 'c' ? '캐비닛' : '앰프';
  }
  function cellBtn(x, slot, cls, word, label, w) {
    return '<button type="button" class="c ' + cls + (S.scn.cur === x.n ? ' cur' : '') + '" data-a="cell" data-cell="' + x.n + ':' + slot + '"' + (w ? ' data-can="edit"' + (S.busy ? ' disabled' : '') : ' aria-disabled="true"') +
      ' aria-label="' + esc(label) + '">' + word + '</button>';
  }
  // three or more choices in a row: the pressed one shows the device value; w: open apart from S.busy (data-can follows it);
  // v0.30.0 of: what the row is about, in front of each choice's word for a screen reader ('1 Gray Comp 켬', '앰프 A')
  function seg(a, v, opts, w, of) {
    var h = '<div class="seg">', i, d = !w || S.busy;
    for (i = 0; i < opts.length; i++) h += '<button type="button" data-a="' + a + '" data-v="' + opts[i][0] + '" aria-pressed="' + (v === opts[i][0]) + '"' + (of ? ' aria-label="' + esc(of + ' ' + opts[i][1]) + '"' : '') + (w ? ' data-can="edit"' : '') + (d ? ' disabled' : '') + '>' + (a === 'sm' || a === 'rowall' ? '<i class="mk m' + opts[i][0] + '"></i>' : '') + opts[i][1] + '</button>';
    return h + '</div>';
  }
  // the buttons drawn with data-can="<action>": disabled = !canDo(action) || S.busy (R16, v0.25.0); data-busy: off while
  // S.busy only (다시 읽기, which a song rig keeps). v0.32.0: that button (el.rd) is 멈춤 while S.job is set
  function sync() {
    var b, i, r = el.rd, j = !!S.job;
    if (!root || !root.querySelectorAll) return;
    if (r && (r.getAttribute('data-a') === 'halt') !== j) {
      r.setAttribute('data-a', j ? 'halt' : 'reload');
      r.querySelector('span').textContent = j ? '멈춤' : '다시 읽기';
      if (j) r.setAttribute('aria-label', '긴 작업 멈춤');
      else r.removeAttribute('aria-label');
      frrCls();
      runMark(j);
      dockDraw();
    }
    if (!S.busy) for (i = 0, b = root.querySelectorAll('.c.wt'); i < b.length; i++) b[i].className = b[i].className.replace(' wt', '');
    b = root.querySelectorAll('[data-can],[data-busy]');
    for (i = 0; i < b.length; i++) b[i].disabled = r && b[i] === r ? (j ? S.halt || S.jobEnd : S.busy || !!jobT) : S.busy || b[i].hasAttribute('data-no') || (b[i].hasAttribute('data-can') && !canDo(b[i].getAttribute('data-can')));
  }
  // one sheet at a time (block, add, scene, gap, dup; gate: a short question); kind '' closes it. v0.38.0 (the owner: 바텀시트 올라가면 하단바도
  // 안 보이게, 상단도 다 채우게) every sheet but the gate fills the screen (data-full on #frr): the bar, the panes and the tabs are away, and
  // .acts (저장, 멈춤, 다시 읽기: one button each) stands in the sheet's head while it is open. The gate is as high as it has to be, the
  // tabs are away under it too. Closed, the screen behind is where it was (S.top).
  // v0.27.1 (GPT review v0.7.0 U2): opened from closed, what opened it is kept (S.back, a selector: shut gives the
  // focus back to it), the sheet is a modal dialog and takes the focus (the container: its content is drawn after and
  // drawn again often), the screen behind it is inert and hidden from screen readers (behind); another sheet in its
  // place (하나 더, another block of the chain row, a slot picked) keeps the focus in the sheet. Closed, the screen is open again
  function sheet(kind, label) {
    var was = S.sheet, a = root && root.activeElement;
    if (kind && !was) S.top = el.scr.scrollTop;
    if (kind && !was) S.back = backOf(a);
    else if (kind && (S.sel || S.view)) S.back = backOf(null);
    if (kind && !was) modeEnd('sheet');
    S.sheet = kind || '';
    if (!kind || !was) said(false);
    full(!!kind && kind !== 'gate');
    if (!kind && was) el.scr.scrollTop = S.top || 0;
    S.made = kind ? { rig: rigKey(S.rigs), sl: S.slots } : null;
    el.sh.hidden = el.veil.hidden = !kind;
    if (kind) el.sh.setAttribute('aria-label', label || (kind === 'scene' ? 'Scene' : kind === 'add' ? '블록 넣기' : '블록'));
    if (!el.sh || !el.sh.setAttribute) return;
    if (kind && (!was || !a || el.sh.contains(a))) {
      el.sh.tabIndex = -1;
      el.sh.setAttribute('aria-modal', 'true');
      if (!was) behind(true);
      // (on the rows of the head, which stay as they are, the focus stays too)
      if (!was || !el.nv.contains(a)) fGo(el.sh);
    } else if (!kind && was) {
      el.sh.removeAttribute('aria-modal');
      behind(false);
    }
  }
  // the sheet fills the screen, or not: where .acts stands (the focus stays on a button of it that had it), and whether the tabs show
  function full(on) {
    var a = root.activeElement, to = on ? el.bt && el.bt.parentNode : root.querySelector('.bar');
    if (!el.frr || !el.frr.setAttribute || !to) return;
    el.frr.setAttribute('data-sh', S.sheet);
    if (on) el.frr.setAttribute('data-full', '1');
    else el.frr.removeAttribute('data-full');
    if (el.acts.parentNode !== to) {
      to.appendChild(el.acts);
      (on ? el.wy : el.acts).appendChild(el.copy);
      if (a && (el.acts.contains(a) || a === el.copy)) fGo(a);
    }
  }
  // v0.38.0 the head of every sheet (#frr-hd), one element over its body (#frr-pn) and always in view; its parts stay in the page while the
  // body is drawn again. A row: the way out (닫기, or o.back), o.p a sign, o.t the name over o.s its small line, o.x what stands at the right, then
  // .acts. Under it the blocks of the chain or the Scenes (o.nav: navDraw), and the groups of the body (grPut: by the caller where o.gr). o.k the kind: its colour.
  // All of o is html. wyDraw: why this Rig is only read, with 복사본 만들기 beside it
  function headPut(o) {
    var h = (o.back || shutBtn()) + (o.p || '') + '<h2><small>' + (o.s || '') + '</small><b>' + o.t + '</b>' + (o.h == null ? '' : '<small class="hrd">' + esc(o.h) + '</small>') + '</h2>' + (o.x || ''), a = root.activeElement, k = a && el.bt.contains(a) && a.getAttribute('data-a');
    el.hd.className = 'shd' + (o.k ? ' k-' + o.k : '') + (o.nav ? '' : ' bare');
    if (el.bt._h !== h) {
      el.bt._h = h;
      el.bt.innerHTML = h;
      if (k) fGo(el.bt.querySelector('[data-a="' + k + '"]') || el.sh);
    }
    navDraw(o.nav || '');
    if (!o.gr) grPut([]);
    wyDraw();
  }
  function wyDraw() {
    var w = el.wy && /^(block|scene|add)$/.test(S.sheet) ? whyNot('edit') : '', x = w && el.lk && !el.lk.hidden ? el.lk.textContent : '';
    if (!el.wy) return;
    // the line over the chain is away under the sheet: what it says beyond that (why there is no copy either)
    if (x) w = x.indexOf(w) >= 0 ? x : w + ' · ' + x;
    el.wy.hidden = !w;
    if (el.wy.firstChild.textContent !== w) el.wy.firstChild.textContent = w;
  }
  // the row under the name: w 'chain' every block in its order as its sign (an outline where it is off, dim where its 켜짐 was not read), 'scene' the
  // Scenes; the one the sheet shows is marked and kept in the middle. A press opens that one, as a press on it in the chain or the table does.
  // The buttons stay while the row is the same (the focus and the place of the row with them), only what they say changes
  function navDraw(w) {
    var l = [], k = w, h = '', i, x, b, on, c;
    if (!el.nv) return;
    for (i = 0; w === 'chain' && i < S.slots.length; i++) if (!S.slots[i].empty) l.push(S.slots[i]);
    if (w === 'scene' && S.scn) l = S.scn.list;
    for (i = 0; i < l.length; i++) k += '|' + l[i].n + ' ' + (w === 'chain' ? l[i].name : l[i].label);
    el.nv.hidden = l.length < 2;
    if (el.nv._k !== k) {
      el.nv._k = k;
      for (i = 0; i < l.length; i++) {
        h += w === 'chain' ? '<button type="button" class="cb" data-a="blk" data-v="' + l[i].n + '">' + plate(kindOf(l[i].type), '', 20) + '</button>' :
          '<button type="button" class="sb" data-a="scv" data-v="' + l[i].n + '"><b>' + esc(l[i].short) + '</b><span>' + esc(l[i].label.slice(l[i].short.length + 1)) + '</span></button>';
      }
      el.nv.innerHTML = h;
      el.nv.className = 'nvr ' + w;
      el.nv.setAttribute('aria-label', w === 'chain' ? '체인' : 'Scene');
    }
    b = el.nv.children;
    for (i = 0; i < l.length; i++) {
      x = l[i];
      on = x.n === (w === 'chain' ? S.sel : S.view);
      if (w === 'chain') {
        // the block shown: what its sheet says; one whose 켜짐 was not read: what the Scene now makes of it, as on 연주
        c = on && S.cur && S.cur.s.path === x.path && typeof S.cur.v.On === 'boolean' ? (S.cur.v.On ? '' : ' off') : plOn(x);
        if (c === ' nr' && S.scn && S.scn.ok && sceneBy(S.scn.cur) && !sceneBy(S.scn.cur).two) c = modeAt(S.scn.cur, x.n) === 1 ? '' : modeAt(S.scn.cur, x.n) === 2 ? ' off' : ' nr';
        b[i].firstChild.className = 'pl k-' + kindOf(x.type) + c;
        b[i].setAttribute('aria-label', x.n + '번 칸 ' + x.name + (c === ' off' ? ', 꺼짐' : c ? '' : ', 켜짐'));
      } else {
        c = S.scn.cur === x.n;
        b[i].setAttribute('aria-label', x.label + (c ? ', 지금' : ''));
        b[i].className = 'sb' + (c ? ' now' : '');
      }
      if (on) b[i].setAttribute('aria-current', 'true');
      else b[i].removeAttribute('aria-current');
      if (on && el.nv._on !== k + x.n) { el.nv._on = k + x.n; el.nv.scrollLeft = b[i].offsetLeft - (el.nv.clientWidth - b[i].offsetWidth) / 2; }
    }
  }
  // the groups of the body as a row of chips (l: [{ v, t the word, a what a press does (grp) }]; fewer than three: no row). Each group's head in the
  // body has data-g="<v>": a press brings it under the sheet's head, and the row shows which group stands there (grAt, as the sheet scrolls).
  // GR.to: where the last press scrolled to: until the finger scrolls on, the chip pressed stays marked (the last groups cannot come up that far)
  var GR = { to: -9, at: '' };
  function grPut(l) {
    var h = '', i;
    if (!el.gr) return;
    for (i = 0; l.length > 2 && i < l.length; i++) h += '<button type="button" data-a="' + (l[i].a || 'grp') + '" data-v="' + l[i].v + '">' + esc(l[i].t) + '</button>';
    el.gr.hidden = !h;
    el.gr.setAttribute('aria-label', '묶음');
    if (el.gr._h !== h) { el.gr._h = h; el.gr.innerHTML = h; el.gr.scrollLeft = 0; GR.at = ''; GR.to = -9; }
    if (h) grAt();
  }
  function grHead(v) { return el.pn.querySelector('[data-g="' + v + '"]'); }
  function grMark(v) {
    var b = el.gr.children, i, x;
    if (GR.at === v) return;
    GR.at = v;
    for (i = 0; i < b.length; i++) {
      if (b[i].getAttribute('data-v') !== v) { b[i].removeAttribute('aria-current'); continue; }
      b[i].setAttribute('aria-current', 'true');
      x = b[i].offsetLeft;
      if (x < el.gr.scrollLeft + 24 || x + b[i].offsetWidth > el.gr.scrollLeft + el.gr.clientWidth - 24) el.gr.scrollLeft = x - (el.gr.clientWidth - b[i].offsetWidth) / 2;
    }
  }
  function grAt() {
    var b = el.gr.children, y = el.hd.getBoundingClientRect().bottom + 24, i, g, v = '';
    if (el.gr.hidden || Math.abs(el.sh.scrollTop - GR.to) < 2) return;
    GR.to = -9;
    for (i = 0; i < b.length; i++) {
      g = grHead(b[i].getAttribute('data-v'));
      if (g && g.getClientRects().length && (!v || g.getBoundingClientRect().top <= y)) v = b[i].getAttribute('data-v');
    }
    // at the end of the sheet the last group is the one in sight
    if (v && el.sh.scrollTop > 0 && el.sh.scrollTop + el.sh.clientHeight >= el.sh.scrollHeight - 2) v = b[b.length - 1].getAttribute('data-v');
    if (v) grMark(v);
  }
  function grGo(v) {
    var g = grHead(v);
    if (!g) return null;
    el.sh.scrollTop += g.getBoundingClientRect().top - el.hd.getBoundingClientRect().bottom;
    GR.to = el.sh.scrollTop;
    grMark(String(v));
    return g;
  }
  // v0.27.1 U2: what is behind an open sheet, inert and aria-hidden (on) or open again: the panes and, v0.34.0, the bar but
  // its buttons (.acts: 다시 읽기, 멈춤, 저장 stay in reach over the gate; in a sheet that fills the screen they stand in its head). The status line
  // (#frr-st, the remote's one live region) stands outside: results are still spoken
  function behind(on) {
    var c = root.querySelectorAll('.scr>*,.bar>*,.nt'), i, x;
    for (i = 0; i < c.length; i++) {
      x = c[i];
      if (x === el.cn || x === el.acts) continue;
      x.inert = !!on;
      if (on) x.setAttribute('aria-hidden', 'true');
      else x.removeAttribute('aria-hidden');
    }
  }
  // v0.27.1 U2: the opener as a selector: the slot, scene or [data-a][data-v] button that has the focus; a tap that
  // gave it no focus (iOS Safari does not focus a tapped button), or null: the slot or the scene the sheet is for; ''
  function backOf(a) {
    var k, v;
    if (a && a.getAttribute && !(el.sh && el.sh.contains(a))) {
      if (a.hasAttribute('data-slot')) return '[data-slot="' + (+a.getAttribute('data-slot')) + '"]';
      if (a.hasAttribute('data-scene')) return '[data-scene="' + (+a.getAttribute('data-scene')) + '"]';
      k = a.getAttribute('data-a');
      v = a.getAttribute('data-v');
      if (k && /^\w+$/.test(k)) return '[data-a="' + k + '"]' + (v !== null && /^[\w.:-]*$/.test(v) ? '[data-v="' + v + '"]' : '');
    }
    return S.sel ? '[data-slot="' + S.sel + '"]' : S.view ? '[data-scene="' + S.view + '"]' : '';
  }
  // the focus moved by the remote, the page not scrolled (Safari before 15 has no preventScroll)
  function fGo(e) {
    if (!e || !e.focus) return;
    try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); }
  }
  // v0.34.2 is what the open sheet was made on gone in the read just in? 'rig' another Rig, 'slot' another block (or none) in
  // the slot it is for, or for 사이에 넣기 another chain; '' no. S.made: the Rig and the slots as the sheet was drawn; sl null
  // once a write from here changed the chain (chainSet): that sheet is drawn for what came of it, as before
  function sheetGone() {
    var d = S.made, n = S.sel, i;
    function other(a, b) { return !a || !b || !a.empty !== !b.empty || !a.unknown !== !b.unknown || a.type !== b.type || (a.unknown && a.name !== b.name); }
    if (!S.sheet || !d) return '';
    if (!sameRig(S.rigs, d.rig)) return 'rig';
    if (!d.sl) return '';
    if (S.sheet === 'gap') { for (i = 0; i < d.sl.length; i++) if (other(d.sl[i], S.slots[i])) return 'slot'; return ''; }
    return n && other(d.sl[n - 1], S.slots[n - 1]) ? 'slot' : '';
  }
  // close the open sheet: nothing is selected, a block read on the way is not drawn; values still waiting go out.
  // v0.27.1 U2: when the focus was in the sheet (or nowhere), it goes back on what opened the sheet if that is on the
  // screen, else on the tab shown; a close by a tab tap or a read leaves it where the tap put it
  function shut() {
    var was = S.sheet, a = root && root.activeElement, back = !!was && (!a || !!(el.sh && el.sh.contains(a))), l, i, t = null;
    S.sel = 0;
    S.view = 0;
    S.cur = null;
    S.chk = null;
    S.seq++;
    sheet('');
    el.pn.innerHTML = '';
    drawGrid();
    if (!back || !root.querySelectorAll) return;
    l = S.back ? root.querySelectorAll(S.back) : [];
    for (i = 0; i < l.length && !t; i++) if (!l[i].disabled && l[i].getClientRects().length) t = l[i];
    fGo(t || (el.tabs && el.tabs.querySelector('[aria-selected="true"]')));
  }
  // the sheets that are not a block or a scene drawn again after a read
  function redraw() {
    if (S.sheet === 'add' && !S.sel) drawAdd(0);
    else if (S.sheet === 'add' && S.slots[S.sel - 1] && S.slots[S.sel - 1].empty) drawAdd(S.sel);
  }
  // v0.34.2 nothing was read yet and the read failed: on 연주, 편집 and Rig why, in full (the bottom bar cuts a line after two),
  // 다시 읽기 as a button and the manual's help ('' else)
  function deadHtml() {
    if (S.rigs || !S.stale) return '';
    return '<div class="sec"><p class="mu">' + esc(RT.bad || '기기를 못 읽음') + '</p><button type="button" class="wide pri" data-a="reload" data-busy>다시 읽기</button>' +
      '<a class="lnk" href="https://kshc11-art.github.io/investing/#remote--help" target="_blank" rel="noopener noreferrer">매뉴얼 · 연결 안 됨' + sg('next', 18) + '</a></div>';
  }
  function shutBtn() { return '<button type="button" class="xb" data-a="shut" aria-label="닫기">' + sg('x', 24) + '</button>'; }
  // v0.27.0 (plan v0.27.0 A 메뉴가 가던 곳): the menu sheet is gone and its items live in the tabs (새 이름으로 저장 on Rig,
  // 기록 · 리모컨 매뉴얼 · 리모컨 닫기 on 기기, the 시험 기능 switch at the bottom of 편집, a stopped move and the note of
  // a page before in '확인할 것' at the top of 편집: [T11]). menu() stays (mvStop calls it; GPT's harnesses assign it):
  // it shows what needs attention, 편집 from the top with any sheet closed. No request
  function menu() {
    if (!el.tabs) return;
    if (S.sheet) shut();
    if (S.tab !== 'edit') tabGo('edit');
    else tabDraw();
    if (el.scr) el.scr.scrollTop = 0;
  }
  // the scene sheet: a preview of one scene (v0.25.0, GPT review UX: 지금 A2 / 보는 중 A3); only 기기에서 A3 부르기 sends.
  // T2 adds Scene 음량 (VIEW.sceneGain), T1 the copy and swap (VIEW.sceneCopy); the slot table keeps data-ss / data-ab
  function drawScene() {
    var c = S.scn, x = sceneBy(S.view), now = c && sceneBy(c.cur), e = canDo('edit'), w, h, i, s, p, f, cp, jump = '', m = [0, 0, 0];
    if (!x) return;
    w = e && c.ok && !x.two;
    f = c.cur === x.n;
    headPut({ s: f ? 'Scene ' + x.short + ' · 지금' : (now ? '지금 ' + esc(now.label) : '지금 Scene 확인 못 함') + ' · 보는 중 ' + x.short, t: esc(x.label), nav: 'scene' });
    h = '';
    // v0.28.0 (GPT review v0.9.0 U9, plan v0.28.0 ruling 11): from the press on a 켬·끔 복사 or 자리 바꾸기 target until
    // its run ends, the box naming the two Scenes and the scope comes first ([T1] VIEW.sceneNow); the order below stays
    h += VIEW.sceneNow ? VIEW.sceneNow(x) : '';
    if (w) h += '<button type="button" class="pri wide" data-a="fire" data-can="edit"' + (S.busy ? ' disabled' : '') + '>기기에서 ' + x.short + (f ? ' 다시' : '') + ' 부르기</button>' +
      (f ? '' : '<p class="hint">보는 것만으로는 기기 소리가 바뀌지 않음 · 부르기를 눌러야 ' + x.short + '로 바뀜</p>');
    // v0.29.0: 켬·끔 복사 and 자리 바꾸기 sit under all the slot rows (v0.27.1 U2, below): one row here leads to them
    cp = c.ok && VIEW.sceneCopy ? VIEW.sceneCopy(x) : '';
    if (w && cp && !swPend()) jump = '<div class="slots" data-jump>' + (cp.indexOf(' data-copy>') < 0 ? '' : '<button type="button" class="ghost" data-a="scgo" data-v="copy" aria-label="켬·끔 복사로 이동">켬·끔 복사</button>') +
      (cp.indexOf(' data-swap>') < 0 ? '' : '<button type="button" class="ghost" data-a="scgo" data-v="swap" aria-label="자리 바꾸기로 이동">자리 바꾸기</button>') + '</div>';
    if (x.two) h += '<p class="mu">' + (S.fs['SceneNumberOfStates' + x.n] === 2 ? '두 상태 Scene: 첫 상태만 보기 · 둘째 상태와 고치기는 기기에서' : '한 상태 Scene인지 확인 못 함 · 보기만') + '</p>';
    if (!c.ok) { el.pn.innerHTML = h + '<p class="mu">' + esc(c.why) + ' · 기기 화면에서</p>'; return; }
    h += VIEW.sceneGain ? VIEW.sceneGain(x) : '';
    if (S.fs.hasOwnProperty('SceneDoubleSwitch' + x.n)) {
      h += '<div class="row srow" data-ab><div class="rl"><b>앰프 A/B</b></div>' + seg('ab', S.fs['SceneDoubleSwitch' + x.n], [[0, '그대로'], [1, 'A'], [2, 'B']], w, '앰프') + '</div>';
    }
    // v0.27.1 (GPT review v0.7.0 U2, plan ruling 4): the slot rows before 켬·끔 복사 · 자리 바꾸기 (the frequent ones in
    // the sheet's first screen), except while a swap of this rig is stopped: its box (이어서 / 처음대로) stays above them
    if (swPend()) { h += cp; cp = ''; }
    for (i = 0; i < S.slots.length; i++) if (!S.slots[i].empty) { p = modeAt(x.n, S.slots[i].n); m[p === 1 || p === 2 ? p : 0]++; }
    h += '<div class="sec"><h3>' + x.short + ' 배정 <span>켬 ' + m[1] + ' · 끔 ' + m[2] + ' · 그대로 ' + m[0] + '</span></h3>' + jump;
    for (i = 0; i < S.slots.length; i++) {
      s = S.slots[i];
      if (s.empty) continue;
      p = S.fs['Scene' + x.n + 'Slot' + s.n + 'Preset'];
      h += '<div class="row srow" data-ss="' + s.n + '"><div class="rl">' + plate(kindOf(s.type), s.unknown ? ' unk sm' : modeCls(modeAt(x.n, s.n)) + ' sm', 18) + '<b>' + s.n + ' ' + esc(s.name) + '</b>' +
        (typeof p === 'string' && p && !/^no preset$/i.test(p) ? '<span class="gl">불러올 프리셋: ' + esc(p) + '</span>' : '') + '</div>' +
        seg('sm', modeAt(x.n, s.n), [[1, '켬'], [2, '끔'], [0, '그대로']], w, s.n + ' ' + s.name) + '</div>';
    }
    el.pn.innerHTML = h + '</div>' + cp + '<p class="hint">그대로: 앞 Scene의 켜짐을 이어받아 순서에 따라 소리가 달라짐 · 블록 값은 모든 Scene이 함께 씀: Scene마다 다른 값은 같은 블록을 빈 칸에 하나 더 넣고 Scene마다 하나만 켬 · ' +
      'Scene 음량은 그 Scene에서만 켬인 앰프 뒤 블록의 dB 값 · 고친 Scene은 부르기로 듣고, 저장해야 기기에 남음</p>' + saveLine('Scene');
  }
  // v0.27.1 U2: the bottom bar's 저장 saves the whole rig: said at the end of the block and scene sheets of a rig that
  // can be saved
  function saveLine(w) { return canDo('save') ? '<p class="hint" id="frr-svh">위의 저장: 이 ' + w + '만이 아니라 Rig 전체를 기기에 저장</p>' : ''; }
  function sceneLine(s) {
    var c = S.scn, out = [], i;
    if (!c || !c.ok || !c.list.length || s.unknown) return '';
    for (i = 0; i < c.list.length; i++) out.push(c.list[i].short + ' ' + modeName(modeAt(c.list[i].n, s.n)));
    return '<p class="mu">Scene: ' + out.join(' · ') + ' · 값은 모든 Scene에 같이 바뀜</p>';
  }
  function openScene(n) {
    if (!sceneBy(n)) return;
    S.view = n;
    S.sel = 0;
    S.cur = null;
    S.chk = null;
    S.seq++;
    sheet('scene');
    el.sh.scrollTop = 0;
    drawGrid();
    drawScene();
  }
  // a slot's sheet: a block's values (block) or the block list for an empty slot (add); quiet: drawn again after a read
  function openSlot(n, quiet) {
    var s = S.slots[n - 1], my, top = null, was = S.sheet;
    if (!s) return;
    S.sel = n;
    S.view = 0;
    if (!quiet) S.chk = null;
    // another block of the chain row: what the line said was of the one before (nothing of it on the way any more)
    if (!quiet && S.sheet && !S.busy && !ldQueued()) said(false);
    // from block to block the sheet stays open: one seen before comes back where it stood (KN.y, until the sheet closes)
    if (!quiet && S.sheet === 'block' && S.cur) KN.y[S.cur.s.path] = el.sh.scrollTop;
    if (!quiet) KN.to = S.sheet === 'block' ? s.path : '';
    if (!S.sheet) KN.y = {};
    sheet(s.empty ? 'add' : 'block');
    // (a block that has just come into the slot of the list, or another one than was shown: from its top)
    if (!quiet || was !== S.sheet || (S.cur && S.cur.s.path !== s.path)) el.sh.scrollTop = 0;
    drawGrid();
    my = ++S.seq;
    if (s.empty) { S.cur = null; return drawAdd(n); }
    top = { k: s.unknown ? '' : kindOf(s.type), p: s.unknown ? '' : plate(kindOf(s.type), plOn(s) + ' hp', 22), s: n + '번 칸' + (s.unknown ? '' : ' ' + kindName(kindOf(s.type))), t: esc(s.name), h: scHear(s), nav: 'chain' };
    if (s.unknown || !quiet) { S.cur = s.unknown ? null : S.cur; headPut(top); }
    if (s.unknown) { el.pn.innerHTML = '<p class="mu">' + (S.types ? '블록 목록에 없는 블록이라 이 칸을 열 수 없음 · 기기 화면에서' : '블록 목록을 못 읽어 이 칸을 열 수 없음 · 다시 읽기') + '</p>'; return; }
    if (!quiet) el.pn.innerHTML = '<p class="mu">' + esc(s.name) + ' 읽는 중</p>';
    Promise.all([S.meta[s.path] || api.meta(s.path), api.get(s.path)]).then(function (r) {
      if (my !== S.seq) return;
      S.meta[s.path] = r[0];
      S.chk = null;
      unOpen(s.path);
      drawBlock(s, (r[0] && (r[0].properties || r[0])) || {}, r[1] || {});
      picked(s, r[1] || {});
    }, function (e) {
      if (my !== S.seq) return;
      if (e && e.status === 404 && S.chk !== s.path) {
        S.chk = s.path;
        S.cur = null;
        // the press was on this slot: its sheet shows what it holds now (sheetGone)
        if (S.made) S.made.sl = null;
        load(s.name + ' 블록을 못 찾아 다시 읽음');
      } else if (e && e.status === 404) {
        S.chk = null;
        if (s.name === s.type) S.bad[s.type] = 1;
        S.cur = { s: s, meta: {}, v: {} };
        headPut(top);
        el.pn.innerHTML = '<div class="sec"><h3>자리</h3><div class="row3">' + rmBtn() +
          '</div></div><p class="mu">기기 API에 이 블록이 없음 · 기기 화면에서 조정</p>';
      } else fail(e);
    });
  }
  // v0.27.0 (plan v0.27.0 knob) a value as a knob cell (.row.kc[data-k]): the name and its meaning (.rl), then a choice's
  // select, an on/off's button, a text's output, or a number's − / dial / + (.rc). The dial is the number entry button
  // (data-a="num": a tap types a number, [KN] turns it by a sideways drag) with the value and a ring at --a (the 0~1
  // value); v0.25's slider stays in the cell for screen readers (class vh: not shown, the same value and write path)
  // v0.34.0 a meaning that starts with the name of a block ('Graphic EQ 중역 밴드', 'Volume 블록 최소 음량'): the title of the
  // sheet says it, so only a screen reader gets it here
  var GL_RE = null;
  // the meaning of a key; of a numbered one (Freq1, Freq2 …) the one of 'Freq#', of side B's (Bass2) the one of side A's; v0.36.0
  // where GL has none the word of the lessons for this kind of block, else the one of GW: no value is without one ([ST])
  function glOf(k) {
    var m = S.cur && S.cur.meta, n = k.replace(/\d$/, '');
    return GL[k] || (n !== k && ((GL[n + '#'] && m && m[n + '1'] && GL[n + '#']) || (/2$/.test(k) && m && m[n] && GL[n]))) || GL[k.replace(/ [AB]$/, '')] || (S.cur && (trOf(S.cur.s, k) || [''])[0]) || gwOf(k);
  }
  function glHtml(g) {
    var l = [], k, m;
    if (!GL_RE) {
      for (k in KD.b) if (KD.b.hasOwnProperty(k)) l = l.concat(KD.b[k].replace(/(^|;)[^:;|]*:/g, '$1').split(/[;|]/));
      l.sort(function (a, b) { return b.length - a.length; });
      GL_RE = new RegExp('^(?:' + l.join('|').replace(/[.*+?^${}()[\]\\]/g, '\\$&') + ') (?:블록 )?');
    }
    m = GL_RE.exec(g);
    return m ? '<span class="vh">' + esc(m[0]) + '</span>' + esc(g.slice(m[0].length)) : esc(g);
  }
  // what a cell shows; S.cur.px: the keys stepped by − / +, with every decimal until they are turned or typed
  function rdCell(k, m, v) { return rd(m, v, !!(S.cur && S.cur.px && S.cur.px[k])); }
  // v0.34.2 the name over a cell: a key of side B without its 2 (the page says whose it is), and for a screen reader with it
  function keyShow(k) { var w = VIEW.keyWord && S.cur ? VIEW.keyWord(S.cur.s, k) : ''; return { b: w && /2$/.test(k) ? k.slice(0, -1) : k, a: w || k }; }
  // o: the name { b, a } and the grey words g of a cell that stands for another key too (the faces of a time, [KN] syHtml)
  function rowHtml(k, m, v, o) {
    var t = kind(m), w = canDo('edit') ? '' : ' disabled', e = esc(k), nm = o || keyShow(k), gl = o && o.g ? o.g : glOf(k), kt = S.cur && ktText(S.cur.s, k, m), h = '<div class="row kc" data-k="' + e + '"><' + (kt ? 'button type="button" class="rl kt" data-a="kt" aria-expanded="false"' : 'div class="rl"') + '><b>' + esc(nm.b) + '</b>' + (gl ? '<span class="gl">' + glHtml(gl) + '</span>' : '') + '</' + (kt ? 'button' : 'div') + '>', i, x;
    e = esc(nm.a);
    if (t === 'enum') {
      // [MC] an amp, a cab or a mic: the cell shows the model and opens the chooser, the select stays for screen readers
      i = VIEW.model ? VIEW.model(k, m, v) : '';
      h += i + '<select' + (i ? ' class="vh" tabindex="-1"' : '') + w + ' aria-label="' + e + '">';
      x = xo(m).strings;
      for (i = 0; i < x.length; i++) h += '<option value="' + i + '"' + (i === v ? ' selected' : '') + '>' + esc(x[i] + (VIEW.optWord ? VIEW.optWord(k, x[i]) : '')) + '</option>';
      return h + '</select></div>';
    }
    if (t === 'bool') return h + '<button type="button" class="tg' + (v ? ' on' : '') + '" data-a="tg"' + w + (nm.a === k ? '' : ' aria-label="' + e + '"') + ' aria-pressed="' + !!v + '">' + fmt(m, v) + '</button></div>';
    if (t !== 'num') return h + '<output>' + esc(fmt(m, v)) + '</output></div>';
    x = lo(m) < 0 && hi(m) > 0 ? toNorm(m, 0) : null;
    return h + '<div class="rc"><button type="button" data-a="dn"' + w + ' aria-label="' + e + ' 내리기">−</button>' +
      '<input type="range" class="vh" min="0" max="1000" step="1" value="' + Math.round((num(v) || 0) * 1000) + '"' + w + ' aria-label="' + e + '">' +
      '<button type="button" class="nb kd' + (x !== null && v > x ? ' pos' : '') + '" data-a="num"' + w + ' aria-label="' + e + ' 숫자로 넣기" style="--a:' + Math.round(Math.min(1, Math.max(0, num(v) || 0)) * 1e4) / 1e4 + (x === null ? '' : ';--c:' + Math.round(x * 1e4) / 1e4) + '">' +
      '<i class="kdi' + (x === null ? '' : ' zero') + '" aria-hidden="true"></i><output>' + esc(rdCell(k, m, v)) + '</output></button><button type="button" data-a="up"' + w + ' aria-label="' + e + ' 올리기">+</button></div></div>';
  }
  // v0.34.0: the dial is a track with a mark at --a, filled from --c where the range crosses 0 (.zero; .pos: a + before the value)
  // the block sheet (v0.27.0; v0.38.0 it fills the screen, the knobs first): its head, always in view (headPut: 닫기, the name, 켜짐, the
  // blocks of the chain, the groups of values, grPut), then the model (Type) and the starting points in a row, the values (VIEW.knobs, [KN]:
  // groups of the block's own keys, then 블록 공통, the Advanced Block Edit keys; without it one list), Scene 배정
  // (bsHtml, [T1]: v0.30.0 a row per Scene in VIEW.blockAll), 자리 (T3's moves in VIEW.blockMove, the dup's 같은 블록 하나 더 in
  // VIEW.blockDup, 빼기). Value cells follow canDo('edit'); a value moved while another write is on the way is not sent
  // and says so (busyNow), so they do not wait on S.busy. Drawn again, the sheet stays where it was (VIEW.knobsShown)
  function drawBlock(s, meta, v) {
    var h = '', own = [], com = [], k, e = canDo('edit'), on = meta.On && kind(meta.On) === 'bool', sl = sceneLine(s), kd = kindOf(s.type), md, kn;
    function rows(l) { for (var i = 0, x = ''; i < l.length; i++) x += rowHtml(l[i], meta[l[i]], v[l[i]]); return x; }
    // v0.30.0 at: when these values were read (drawn again without a read they keep it), for preRead
    S.cur = { s: s, meta: meta, v: v, at: S.cur && S.cur.v === v ? S.cur.at : Date.now(), px: (S.cur && S.cur.s.path === s.path && S.cur.px) || {} };
    for (k in meta) if (meta.hasOwnProperty(k) && meta[k] && typeof meta[k] === 'object') meta[k]._u = unitGuess(s, k, meta[k]);
    if (VIEW.modelKeep && VIEW.modelKeep(s)) return;
    // v0.34.2 md: the models at the top (html h) and the keys that stand there (k), also side B's while it does not play
    md = VIEW.models ? VIEW.models(s, meta, v) : { h: meta.Type ? '<div class="sec"><h3>모델</h3>' + rowHtml('Type', meta.Type, v.Type) + '</div>' : '', k: ['Type'] };
    for (k in meta) {
      if (!meta.hasOwnProperty(k) || HIDE[k] || md.k.indexOf(k) >= 0 || !meta[k] || typeof meta[k] !== 'object' || meta[k].type === 'object' || meta[k].type === 'array') continue;
      (COMMON.test(k) ? com : own).push(k);
    }
    headPut({ k: kd, p: plate(kd, (on && !v.On ? ' off' : '') + ' hp', 22), s: s.n + '번 칸 ' + kindName(kd), t: esc(s.name), h: scHear(s), nav: 'chain', gr: true,
      x: on ? '<button type="button" class="tg' + (v.On ? ' on' : '') + '" data-a="on"' + (e ? '' : ' disabled') + ' aria-pressed="' + !!v.On + '" aria-label="지금 ' + (v.On ? '켜짐' : '꺼짐') + '">' + (v.On ? '켜짐' : '꺼짐') + '</button>' : '' });
    // v0.38.0 the knobs first: over them only the models (one row) and the starting points (one row)
    h = (boOf(s.type) ? '<p class="org"><span class="vh">원본 </span>' + esc(boOf(s.type)) + '</p>' : '') + '<div id="frr-nb">' + nbHtml(s) + '</div>' + ((md.h || VIEW.start) ? '<div class="tpr">' + md.h + (VIEW.start ? VIEW.start(s, meta, v) : '') + '</div>' : '');
    kn = VIEW.knobs ? VIEW.knobs(s, meta, v, own, com) : { h: (own.length ? '<div class="sec"><h3>값</h3>' + rows(own) + '</div>' : '') + (com.length ? '<div class="sec"><h3>블록 공통</h3>' + rows(com) + '</div>' : ''), g: [] };
    h += kn.h +
      (sl ? '<div class="sec" id="frr-bsc" data-g="scene">' + bsHtml(s, sl) + '</div>' : '') +
      '<div class="sec"><h3>자리</h3><div class="row3">' + (VIEW.blockMove ? VIEW.blockMove(s) : '') + (VIEW.blockDup ? VIEW.blockDup(s) : '') + rmBtn() + '</div></div>' + saveLine('블록');
    el.pn.innerHTML = h;
    if (sl && kn.g.length > 2) kn.g.push({ v: 'scene', t: 'Scene' });
    grPut(kn.g);
    if (VIEW.knobsShown) VIEW.knobsShown(s);
  }
  function rmBtn() { return '<button type="button" class="dg" data-a="rm" data-can="edit"' + (canDo('edit') && !S.busy ? '' : ' disabled') + '>빼기</button>'; }
  function addable() {
    var out = [], i, t;
    for (i = 0; S.types && i < S.types.length; i++) {
      t = S.types[i];
      if (!isEmpty(t) && !DENY.test(t) && !S.bad[t]) out.push(i);
    }
    return out.sort(function (a, b) { return S.types[a].toLowerCase() < S.types[b].toLowerCase() ? -1 : 1; });
  }
  // the add sheet: the empty slots to pick (n: the one picked, 0 = none yet), a search and the block list (data-add)
  function drawAdd(n) {
    var l = addable(), em = [], i, q = '', h, qe = el.pn.querySelector('#frr-q');
    if (S.sheet === 'add' && qe) q = qe.value;
    for (i = 0; i < S.slots.length; i++) if (S.slots[i].empty) em.push(S.slots[i].n);
    headPut({ s: n ? n + '번 칸: 빈 칸' : '빈 칸 고르기', t: '블록 넣기' });
    h = '';
    if (!canDo('edit')) { el.pn.innerHTML = ''; return; }
    if (!em.length) { el.pn.innerHTML = h + '<p class="mu">빈 칸 없음 · 블록을 빼면 빈 칸이 생김</p>'; return; }
    h += '<div class="sec"><h3>넣을 칸</h3><div class="slots">';
    for (i = 0; i < em.length; i++) h += '<button type="button" data-a="pick" data-v="' + em[i] + '" aria-pressed="' + (em[i] === n) + '" aria-label="' + em[i] + '번 칸">+' + em[i] + '</button>';
    h += '</div></div>';
    if (!n) { el.pn.innerHTML = h + '<p class="hint">넣을 칸을 고르면 블록 목록이 나옴</p>'; return; }
    if (!qe) KL.cur = '';
    el.pn.innerHTML = h + klHtml(l, 'frr-q', function (i) { return 'data-add="' + i + '"'; });
    el.pn.querySelector('#frr-q').value = q;
    filterAdd(q);
  }
  function filterAdd(q) { klShow(q); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function emptyIndex() {
    for (var i = 0; S.types && i < S.types.length; i++) if (isEmpty(S.types[i])) return i;
    return -1;
  }
  // v0.33.0 the blocks put in with 블록 넣기 (and the new one of 사이에 넣기) not looked at since: [{ n the slot, idx, rig, at
  // when, done says what the slot holds }]. The unit may put such a block back to its defaults or take it out again: until
  // SETTLE_MS after it went in a value (pump) and a model (enumSet) for it wait, then the chain is read once (hotLook; while
  // another write is on the way, after it), or by a 저장 that comes first (hotHeld). A chain write to the slot ends it.
  // hotW counts the chain writes: a model that waited does not go out after one (the block's name may be another's now)
  var HOT = [], hotW = 0;
  // ms left for slot n (0: any)
  function hotFor(n) {
    var i, t = 0;
    for (i = 0; i < HOT.length; i++) if (!n || HOT[i].n === n) t = Math.max(t, HOT[i].at + SETTLE_MS - Date.now());
    return t;
  }
  function hotOff(n) { HOT = HOT.filter(function (h) { return h.n !== n; }); }
  function cool(n) {
    var t = hotFor(n), off0 = S.off, w = hotW;
    if (t <= 0) return Promise.resolve();
    return wait(t).then(function () {
      var x;
      if (S.off !== off0) throw offErr();
      if (hotW !== w) { x = new Error('gone'); x.status = -1; x.gone = true; throw x; }
    });
  }
  function hotLook(h) {
    var off0 = S.off;
    function go() {
      if (HOT.indexOf(h) < 0 || S.off !== off0) return null;
      if (S.busy || S.job) return wait(300).then(go);
      return api.get('/Evil/Engine/Patch/Chain').then(function (c) {
        if (HOT.indexOf(h) < 0 || S.off !== off0 || !chainRead(c)) return null;
        if (S.busy || S.job) return wait(300).then(go);
        hotOff(h.n);
        return modSame(c['ModuleType' + h.n], h.idx) ? null : hotOut([h]);
      });
    }
    wait(Math.max(0, h.at + SETTLE_MS - Date.now())).then(go).then(null, function () {});
  }
  // the blocks l are not in their slots: the screen is read, and on their Rig each says so. Gives those of that Rig
  function hotOut(l) {
    return load().then(function (ok) {
      l = l.filter(function (h) { return sameRig(S.rigs, h.rig); });
      if (ok) l.forEach(function (h) { h.done(); });
      return l;
    });
  }
  // 저장 and 새 이름으로 저장 ([T3] layGate): the rest of the 1.5 s, then one chain read; '' or the line that stops the press
  function hotHeld() {
    if (!HOT.length) return Promise.resolve('');
    return wait(hotFor(0)).then(function () { return api.get('/Evil/Engine/Patch/Chain'); }).then(function (c) {
      var l;
      if (!chainRead(c)) return '저장 안 함 · 넣은 블록 확인 못 함 · 저장 다시';
      l = HOT.filter(function (h) { return !modSame(c['ModuleType' + h.n], h.idx); });
      HOT = [];
      if (!l.length) return '';
      return hotOut(l).then(function (l) {
        return !l.length ? '' : '저장 안 함 · ' + l.map(function (h) { return h.n + '번 칸에 ' + S.types[h.idx]; }).join(', ') + ' 안 들어감 · DSP 부족일 수 있음';
      });
    });
  }
  // a chain change: one slot, after the chain and then the rig are read again; the chain is read until it shows the slot
  // so, SETTLE_MS at most (mvShows, [T3]; v0.33.0), then the screen is read (new blocks start from defaults). check(slot, f) on that read (f: fresh's answer, its Routing too):
  // false stops it; v0.27.1b (GPT review v0.8.0 I) an error with a line of its own (e.hold) stops it, the screen is read
  // again and the line said (빈 칸에 다시 넣기 held)
  function chainSet(n, idx, check, done) {
    var body = {}, name = S.rigs && S.rigs.loadedName, k0 = rigKey(S.rigs), lost, off0 = S.off, h = null;
    body['ModuleType' + n] = idx;
    hotW++;
    // values still waiting go first: a chain change can give a block another object name
    lost = drop();
    function said() { if (lost) el.st.textContent += ' · 기다리던 값 안 보냄'; }
    S.busy = true;
    return track(fresh(name, false).then(function (f) {
      // v0.27.0 review: the remote closed while the chain was read (리모컨 닫기 stops what has not gone out)
      if (S.off !== off0) throw new Error('closed');
      if (!check(f.sl[n - 1], f)) throw new Error('slot');
      hotOff(n);
      // v0.34.1: as a move's (mvWent): it may land in a Rig opened between that read and this write
      S.went.push({ k: '체인 ' + n + '번 칸 쓰기', at: Date.now(), rig: k0, run: true, u: 'c' });
      return api.put('/Evil/Engine/Patch/Chain', body);
    })).then(function () {
      // the open sheet is drawn for what this write made of the slot (sheetGone)
      if (S.made) S.made.sl = null;
      // what a move put into this slot before is not there any more: its look owed goes
      if (MV.owe) MV.owe.blks = MV.owe.blks.filter(function (b) { return b.at !== n; });
      if (!isEmpty(S.types[idx])) { MV.at = Date.now(); HOT.push(h = { n: n, idx: idx, rig: rigKey(S.rigs), at: MV.at, done: done }); }
      return mvShows(n, idx);
    }).then(function (in1) {
      // it never showed in the 1.5 s: the read of the screen says what the slot holds
      if (!in1) hotOff(n);
      S.busy = false;
      return load();
    }).then(function (ok) {
      if (!ok) return;
      // another Rig is open: what its slot n holds says nothing of this write; the read has named it (wentSay)
      if (!sameRig(S.rigs, k0)) { hotOff(n); return said(); }
      done();
      said();
      if (h && S.slots[n - 1].type !== S.types[idx]) hotOff(n);
      else if (h) hotLook(h);
    }, function (e) {
      S.busy = false;
      if (e && e.message === 'closed') return;
      if (e && e.hold) return load().then(function (ok) { if (ok) { status(e.hold); said(); } });
      if (e && e.message === 'slot') { load().then(function (ok) { if (ok) { status(n + '번 칸이 ' + (idx === emptyIndex() ? '바뀌어 있음' : '비어 있지 않음') + ' · 다시 읽음'); said(); } }); return; }
      wrote(e);
      // the read that follows no answer (reread) says it again
      if (e && (e.status === 0 || e.status >= 500)) RT.d += lost;
      said();
    });
  }
  // what the Scenes store for slot n already (the slot keeps it when a block leaves it): ' · 이 칸에 남은 배정: A1 끔 · A3 켬', or ''
  function leftModes(n) {
    var l = [], i, x, m;
    for (i = 0; S.scn && S.scn.ok && i < S.scn.list.length; i++) {
      x = S.scn.list[i];
      m = x.two ? 0 : modeAt(x.n, n);
      if (m === 1 || m === 2) l.push(x.short + ' ' + modeName(m));
    }
    return l.length ? ' · 이 칸에 남은 배정: ' + l.join(' · ') : '';
  }
  // v0.38.0 the block put in last, while the Scenes of its slot still hold 끔 from the block before: its sheet says so at the top, with 모든
  // Scene 켬 by one press (rowAll). Gone with the first Scene key written for that slot, another block there, another Rig. Nothing by itself
  var NB = null;
  function nbSet(n) {
    var s = S.slots[n - 1];
    NB = s && !s.empty && !s.unknown ? { rk: rigKey(S.rigs), n: n, path: s.path } : null;
    nbDraw();
  }
  function nbHtml(s) {
    var c = S.scn, l = [], i;
    if (!NB || !s || s.n !== NB.n || s.path !== NB.path || !sameRig(S.rigs, NB.rk) || !c || !c.ok || !canDo('edit')) return '';
    for (i = 0; i < c.list.length; i++) if (!c.list[i].two && modeAt(c.list[i].n, s.n) === 2) l.push(c.list[i].short);
    return l.length ? '<p><b>' + l.join(' · ') + '에서는 꺼져 있음</b><span class="gl">이 칸에 남은 배정</span></p><button type="button" class="ghost" data-a="nbon" data-can="edit"' + (S.busy ? ' disabled' : '') + '>모든 Scene 켬</button>' : '';
  }
  function nbDraw() {
    var b = S.sheet === 'block' && S.cur && el.pn && el.pn.querySelector ? el.pn.querySelector('#frr-nb') : null, h;
    if (!b) return;
    h = nbHtml(S.cur.s);
    if (b._h !== h) b.innerHTML = b._h = h;
  }
  api.fs = (function (f) {
    return function (o) {
      var m = /^Scene\d_(\d+)_Mode$/.exec(Object.keys(o || {})[0] || '');
      return f(o).then(function (r) { if (NB && m && S.scn && +m[1] - S.scn.base + 1 === NB.n) NB = null; return r; });
    };
  })(api.fs);
  // then(the slot's block): what one press goes on with once the block is in (Scene 음량, [T2])
  function addBlock(n, idx, then) {
    var t = S.types && S.types[idx], w, f;
    if (S.busy || !canWrite() || !t || isEmpty(t) || DENY.test(t)) return;
    if ((w = twinWhy(t, S.slots))) return status(w);
    status(n + '번 칸에 ' + t + ' 넣는 중');
    chainSet(n, idx, function (sl, f) { var x; if ((w = twinWhy(t, f.sl))) { x = new Error('hold'); x.hold = w; throw x; } return sl && sl.empty; }, function () {
      var sl = S.slots[n - 1];
      status(sl && !sl.empty && sl.type === t ? n + '번 칸에 ' + t + ' 넣음' + leftModes(n) : '기기가 블록을 넣지 않음 · DSP 부족일 수 있음');
      // the values of a new block of a pair, for the order ([T3] isNew)
      if (pairOf(t) && sl && sl.type === t) valuesOf(sl).then(function (r) { newKnown(t, r); }, function () { /* not known: the run looks itself */ });
      if (sl && sl.type === t) nbSet(n);
      if (then && sl && sl.type === t) { f = then; then = null; f(sl); }
    });
  }
  var RMBACK = '되돌리려면 기기에서 Rig 다시 부르기 · 저장 안 한 다른 변경도 사라짐';
  function removeBlock() {
    var c = S.cur, e = emptyIndex(), s = c && c.s;
    if (!s || S.busy || !canWrite()) return;
    if (e < 0) return status('블록 목록에 빈 칸 이름이 없어 빼기 못 함 · 기기에서 빼기');
    if (!asks([s.n + '번 칸 ' + s.name + ' 빼기', '이 블록의 값도 사라짐', RMBACK])) return;
    status(s.n + '번 칸 빼는 중');
    chainSet(s.n, e, function (sl) { return sl && !sl.empty && sl.name === s.name; }, function () {
      var sl = S.slots[s.n - 1], ok = !!(sl && sl.empty);
      // out: the sheet closes on the chain, where the slot is an empty one to press (not the list of what could go in)
      if (ok && S.sheet === 'add' && S.sel === s.n) shut();
      status(ok ? s.n + '번 칸 ' + s.name + ' 뺌' : '기기가 블록을 빼지 않음');
    });
  }
  // the buttons follow canDo (R16): 저장 and 새 이름으로 저장 (Rig) with 'save' and 'saveas', 복사본 만들기 with 'copy',
  // 블록 넣기 with 'edit'; the lock box says whyNot. The main action sits at the right of the bottom bar, above any sheet
  // (GPT review UX): 저장 on a TST rig, 복사본 만들기 on any other rig (none while writing is stopped). v0.31.0 (plan
  // v0.31.0 R2): a song rig alone has no lock box, the chip 곡 Rig · 읽기만 and 복사본 만들기 say it; what stops the copy does
  function drawLock() {
    drawLk();
    wyDraw();
  }
  function drawLk() {
    var r = S.rigs || {}, w = canDo('save'), list = rigList(r), why = whyNot('edit'), held = S.held && r.loadedName === S.held, more;
    el.save.hidden = !w;
    el.save.disabled = S.busy;
    el.copy.hidden = w || S.stale || noList() || typeof r.loadedName !== 'string';
    el.copy.disabled = S.busy || !canDo('copy');
    // nothing read yet: 편집 says why itself (deadHtml)
    el.lk.hidden = w || !S.rigs;
    if (w) return;
    // a read failed or the rig changed: no write and no copy until a read of the screen succeeds
    if (S.stale) { el.lk.textContent = why + ' (읽기 실패 또는 Rig 바뀜)'; return; }
    // no block list: the screen reads only, on a TST rig and a song rig alike (no copy either)
    if (noList()) { el.lk.textContent = why + ' · 쓰기·저장·복사 멈춤 · 다시 읽기'; return; }
    more = list ? '' : listed(r) ? '지금 Rig가 기기 목록에 없음(저장 안 한 새 Rig) · 기기에서 저장한 뒤 복사' : whyNot('copy');
    el.lk.textContent = held ? '복사본 이름이 다름 (기기: ' + S.held + ') · 잠금 유지 · 기기에서 Rig 확인' : typeof r.loadedName === 'string' ? more : why + (more ? ' · ' + more : '');
    el.lk.hidden = !el.lk.textContent;
  }
  // the row of a key shows a value (device value after a read-back, or the value just set); v0.27.0 the dial's ring too
  // (--a, the 0~1 value; not a number: 0)
  function showVal(k, v) {
    var c = S.cur, row, m, o, x, b, d;
    if (!c || !c.meta[k] && k !== 'On') return;
    c.v[k] = v;
    if (k === 'On') {
      b = el.bt.querySelector('[data-a="on"]');
      el.bt._h = '';
      if (b) { b.textContent = v ? '켜짐' : '꺼짐'; b.className = 'tg' + (v ? ' on' : ''); b.setAttribute('aria-pressed', !!v); b.setAttribute('aria-label', '지금 ' + b.textContent); }
      x = el.bt.querySelector('.pl');
      if (x) x.className = 'pl k-' + kindOf(c.s.type) + (v ? '' : ' off') + ' hp';
      navDraw('chain');
      if (VIEW.valShown) VIEW.valShown(k, v);
      return;
    }
    row = el.pn.querySelector('.row[data-k="' + k.replace(/["\\]/g, '\\$&') + '"]');
    if (!row) return;
    m = c.meta[k];
    o = row.querySelector('output');
    x = row.querySelector('input[type=range]');
    b = row.querySelector('[data-a="tg"]');
    d = row.querySelector('.kd');
    if (o) o.textContent = rdCell(k, m, v);
    if (x && num(v) !== null) x.value = Math.round(v * 1000);
    if (d && d.style && d.style.setProperty) d.style.setProperty('--a', String(Math.round(Math.min(1, Math.max(0, num(v) || 0)) * 1e4) / 1e4));
    if (d && d.style && d.style.getPropertyValue('--c')) d.className = 'nb kd' + (v > +d.style.getPropertyValue('--c') ? ' pos' : '');
    if (b) { b.textContent = fmt(m, v); b.className = 'tg' + (v ? ' on' : ''); b.setAttribute('aria-pressed', !!v); }
    if (row.querySelector('select') && typeof v === 'number') row.querySelector('select').value = String(v);
    if (VIEW.modelShown) VIEW.modelShown(row, k, v);
    if (VIEW.valShown) VIEW.valShown(k, v);
  }

  // ------------------------------------------------------------ sending values (one request per key in flight, the newest wins)
  function snap(m, v) {
    var g = +xo(m).grid || 0, d = toDisp(m, v), n;
    if (!g || d === null || d === Infinity) return v;
    n = toNorm(m, Math.round(d / g) * g);
    return n === null ? v : n;
  }
  function step(m, v, dir) {
    var g = +xo(m).grid || 0, d = toDisp(m, v), n;
    if (d === null || !g) return Math.min(1, Math.max(0, Math.round(((num(v) || 0) + dir * 0.01) * 1000) / 1000));
    if (d === Infinity) d = toDisp(m, 0.99);
    n = toNorm(m, Math.round(d / g) * g + dir * g);
    return n === null ? v : n;
  }
  // a new value while 저장 or a chain or scene write is on the way would land in the middle of it: not sent
  function busyNow(k) {
    if (!S.busy) return false;
    status('다른 쓰기 중이라 값 안 보냄 · 끝난 뒤 다시');
    showVal(k, S.cur.v[k]);
    return true;
  }
  // drag: a value from a slider still moving (the 2 s window); anything else reads the rig first
  // tap: a press that goes a step (− +, an on/off), for [UN]
  function send(k, v, release, drag, tap) {
    var c = S.cur, id, o;
    if (!c || !canWrite() || busyNow(k)) return;
    id = c.s.path + '|' + k;
    o = S.q[id] || (S.q[id] = { busy: false, next: null, sent: null, at: 0, rel: false, seq: 0, timer: 0, drag: false, rig: null, ld: 0, gating: false, gone: false, n: 0, path: c.s.path });
    o.seq++;
    if (release) o.rel = true;
    // a value belongs to the rig on the screen when it was entered (name and id), to that read of the screen (S.ld) and
    // to the block in its slot (a read that shows another block there drops it)
    if (!(release && v === o.sent && o.next === null)) { o.next = v; o.drag = !!drag; o.rig = rigKey(S.rigs); o.ld = S.ld; o.n = c.s.n; }
    unFrom(c.s, k, c.v[k], tap);
    showVal(k, v);
    // v0.30.0 on the result line until it is read back (say: a Scene 음량 tap on the same key has a line of its own, gainWatch)
    o.say = true;
    S.go = { k: id, m: valWord(c.s, k, v) };
    going('보내는 중', S.go.m);
    pump(c.s, k, o);
  }
  function pump(s, k, o) {
    var v, body, wait, want, ld, at = 0;
    if (o.busy || o.timer || o.gone) return;
    if (o.next === null) { if (o.rel) { o.rel = false; readBack(s, k, o); } return; }
    wait = Math.max(80 - (Date.now() - o.at), hotFor(o.n));
    if (wait > 0) { o.timer = setTimeout(function () { o.timer = 0; pump(s, k, o); }, wait); return; }
    v = o.next;
    want = o.rig;
    ld = o.ld;
    o.next = null;
    o.busy = true;
    o.gating = true;
    o.at = Date.now();
    body = {};
    body[k] = v;
    gate(o.drag, want).then(function (last) {
      var x;
      // dropped while its rig read was on the way (닫기, a block put in or taken out)
      if (o.gone) { x = new Error('gone'); x.status = -1; x.gone = true; throw x; }
      o.gating = false;
      if (last === true) at = Date.now();
      // tracked: 저장 waits for this answer even if 닫기 drops the entry from the queue meanwhile
      return track(api.put(s.path, body));
    }).then(function () {
      o.busy = false;
      o.sent = v;
      // v0.30.0 it went out on the last rig read (rigMsg says it when the next one shows another rig)
      if (at && at >= S.gateAt) S.went.push({ k: k, at: at, rig: want });
      // the device took it: a value of this key it did not confirm before is no longer the question
      ucDel(want, s, k);
      // the screen was read again after this value was entered: its row shows that read, so the key is read back once
      // the last value is out
      if (ld !== S.ld && !o.gone) o.rel = true;
      pump(s, k, o);
    }, function (e) {
      o.busy = false;
      o.gating = false;
      o.next = null;
      o.rel = false;
      wrote(e, true);
      goneBy();
      // (read back as sent after all: the value is in, and its step counts)
      if (e && !e.lock && !e.gone && e.status !== 404) readBack(s, k, o, true, v);
      else unStop(s, k);
    });
  }
  // the device value of a key after its last value went out (after: the write of v failed). An answer from before a
  // read of the screen or from another rig is not drawn (the old rig can have a block at the same path, R07). Until it
  // answers the value is not confirmed (S.uc: 저장 waits for it after a write the device took, and stops after one that
  // failed, R10·R11). The answer is compared with the value sent in the key's unit and step: the same clears it, another
  // value shows both side by side and stops the next 저장 (R15); nothing is sent again. After a failed write, a read-back
  // that fails or has no value of the key (an empty answer, R12) leaves the device value unknown: nothing is written
  // until a good read; after a write the device took, the same stops the next 저장 until a read or the user's choice
  function readBack(s, k, o, after, v) {
    var my = o.seq, ld = S.ld, rk = rigKey(S.rigs), e = ucPut(rk, ld, s, k, after ? 'wait' : 'rb', after ? v : o.sent, metaOf(s, k));
    api.get(s.path).then(function (r) {
      if (S.uc[e.id] !== e) e = null;
      if (my !== o.seq || ld !== S.ld || !sameRig(S.rigs, rk)) return older();
      // [ST] a row looks at the whole block the read brings
      if (o.see && r && typeof r === 'object') o.see(r);
      if (!r || typeof r !== 'object' || !(k in r)) return after ? lost('되읽기에 ' + k + ' 값 없음') : unread('값 없음');
      if (e) {
        if (e.sent == null || near(e.m, e.sent, r[k])) {
          delete S.uc[e.id];
          // v0.30.0 the value sent is the unit's now. A write without an answer too: the rig is changed, and the failure
          // said before (it stays in 기록) leaves the header
          if (after) { ldMark(rk); status(); }
          if (e.sent != null && o.say) valDone(s, k, r[k]);
        } else { unStop(s, k); e.st = 'diff'; e.got = r[k]; say((after ? '값 안 들어감' : '기기 값 다름') + ' · ' + ucVals(e)); }
      }
      if (S.cur && S.cur.s.path === s.path) showVal(k, r[k]);
      goneBy();
    }, function (x) {
      if (S.uc[e.id] !== e) e = null;
      if (my !== o.seq || ld !== S.ld || !sameRig(S.rigs, rk)) return older();
      return after ? lost('', x) : unread('실패');
    });
    // a newer value of the key, a read of the screen or another rig decides: 저장 does not wait for this answer
    function older() { if (UN.run && UN.run.id === s.path + '|' + k && my === o.seq) unStop(s, k); if (e && e.st === 'rb') delete S.uc[e.id]; goneBy(); }
    function unread(why) {
      unStop(s, k);
      goneBy();
      if (!e) return;
      e.st = 'lost';
      say(k + ' 보냄 ' + shown(e.m, e.sent) + ' · 되읽기 ' + why + ' · 저장 전에 다시 읽기');
    }
    function lost(why, x) {
      unStop(s, k);
      if (S.stale) return;
      if (e) e.st = 'lost';
      S.stale = true;
      S.gateAt = 0;
      RT.bad = why ? '값 쓰기 실패 · ' + why + ' · 다시 읽기 전까지 쓰기 멈춤' : '값 쓰기와 되읽기 실패 · 다시 읽기 전까지 쓰기 멈춤';
      // v0.34.2 neither the write nor the read got an answer: read again by itself (rtNext)
      if (x && x.status === 0) { S.lost = true; rtNext(x); }
      relock();
      status(RT.bad);
    }
  }

  // ------------------------------------------------------------ values the device has not confirmed (GPT review R10~R15)
  // S.uc: one entry per rig (name and id), read of the screen (S.ld), slot, block path and key, from the read-back of a
  // value written until its answer: st 'rb' (the device took it, read-back on the way: 저장 waits), 'wait' (the write
  // failed, read-back on the way: 저장 stops), 'diff' (read back another value than sent), 'lost' (no value read back).
  // A 저장 press that stops names every entry and marks it seen; 'diff' and 'lost' entries the user has seen do not stop
  // the next press, whose confirm names them again (the user's choice: the device keeps its value). A good read of the
  // screen clears the entries from before it; the next value the device takes for the key clears that key's.
  function ucPut(rk, ld, s, k, st, sent, m) {
    var e = { rig: rk, ld: ld, n: s.n, path: s.path, k: k, st: st, sent: sent, got: undefined, m: m || null, seen: false };
    ucDel(rk, s, k);
    e.id = JSON.stringify([rk.loadedName, rk.loadedID == null ? '' : String(rk.loadedID), ld, s.n, s.path, k]);
    S.uc[e.id] = e;
    return e;
  }
  function ucDel(rk, s, k) {
    var id, e;
    for (id in S.uc) if (S.uc.hasOwnProperty(id)) { e = S.uc[id]; if (e.n === s.n && e.path === s.path && e.k === k && sameRig(e.rig, rk || {})) delete S.uc[id]; }
  }
  // a good read of the screen ends the entries from before it; v0.34.2 gives those of the rig read that were open (not read
  // back, or read back different): ucAsk reads their blocks once and says what each key holds now
  function ucGone(ld) {
    var id, e, l = [];
    for (id in S.uc) if (S.uc.hasOwnProperty(id) && S.uc[id].ld !== ld) {
      e = S.uc[id];
      if ((e.st === 'lost' || e.st === 'diff') && e.sent != null && sameRig(e.rig, S.rigs)) l.push(e);
      delete S.uc[id];
    }
    return l;
  }
  function ucAsk(l) {
    var ld = S.ld, by = {}, p;
    function ask(p, l) {
      api.get(p).then(function (r) {
        if (ld !== S.ld || !r || typeof r !== 'object') return;
        say(l.map(function (e) {
          return !r.hasOwnProperty(e.k) ? e.k + ' 읽음 없음' : near(e.m, e.sent, r[e.k]) ? e.k + ' ' + shown(e.m, r[e.k]) + ' · 읽은 값 같음' : e.k + ' 보냄 ' + shown(e.m, e.sent) + ' · 읽음 ' + shown(e.m, r[e.k]);
        }).join(' · '));
      }, function () { /* the block is not there any more, or no answer: the next press finds it */ });
    }
    l.forEach(function (e) { (by[e.path] = by[e.path] || []).push(e); });
    for (p in by) if (by.hasOwnProperty(p)) ask(p, by[p]);
  }
  // a save the device confirmed (the same rig, not marked changed): it holds that rig's values as they are
  function ucDone(rig) { for (var id in S.uc) if (S.uc.hasOwnProperty(id) && sameRig(S.uc[id].rig, rig)) delete S.uc[id]; }
  // the entries of the rig on the screen a save stops for
  function ucList() {
    var out = [], id, e;
    for (id in S.uc) if (S.uc.hasOwnProperty(id)) { e = S.uc[id]; if (e.st !== 'rb' && sameRig(e.rig, S.rigs)) out.push(e); }
    return out;
  }
  // a read-back of the screen's rig after a write the device took, answer not in yet (from the read now on screen)
  function ucWait() {
    for (var id in S.uc) if (S.uc.hasOwnProperty(id) && S.uc[id].st === 'rb' && S.uc[id].ld === S.ld && sameRig(S.uc[id].rig, S.rigs)) return true;
    return false;
  }
  function ucVals(e) { var s = S.slots[e.n - 1]; return ((s && s.path === e.path && VIEW.keyWord && VIEW.keyWord(s, e.k)) || e.k) + ' 보냄 ' + shown(e.m, e.sent) + ' · ' + (e.st === 'wait' ? '되읽는 중' : e.st === 'lost' ? '되읽기 못 함' : '읽음 ' + shown(e.m, e.got)); }
  // ' · <the values>' for a line (marks them seen: the user was told), '' when none
  function ucSay() {
    var l = ucList(), out = [], i;
    for (i = 0; i < l.length; i++) { l[i].seen = true; out.push(ucVals(l[i])); }
    return out.length ? ' · ' + out.join(' · ') : '';
  }
  // what stops a 저장 now: '' when nothing does. A write that failed with its read-back on the way stops it (R10·R11; it
  // does not wait); a value read back different or not read back stops the first press that sees it (R12·R15)
  function ucStop() {
    var l = ucList(), i, w = false, fresh = false, v;
    for (i = 0; i < l.length; i++) { if (l[i].st === 'wait') w = true; else if (!l[i].seen) fresh = true; }
    if (!w && !fresh) return '';
    v = ucSay();
    return w ? '값 확인 중이라 저장 안 함' + v + ' · 되읽은 뒤 다시 저장' : '저장 안 함' + v + ' · 다시 읽기, 또는 기기 값으로 저장하려면 저장 한 번 더';
  }
  // v0.31.0 (plan v0.31.0 R1b) the five questions of a write that start with the Rig (저장, 빼기, 복사, 자리 바꾸기,
  // 지금대로): l its lines, one fact each, the Rig's name put before them; a clause that comes as ' · <words>' (ucKeep,
  // guardKeep, holdWarn) loses that lead, '' is no line. The browser's own box, as before
  function asks(l) {
    var out = [S.rigs.loadedName], i, x;
    for (i = 0; i < l.length; i++) if ((x = String(l[i]).replace(/^ · /, ''))) out.push(x);
    return window.confirm(out.join('\n'));
  }
  // the values a save keeps as the device holds them, for its confirm (the user saw them in a stopped press)
  function ucKeep() {
    var l = ucList(), out = [], i;
    for (i = 0; i < l.length; i++) out.push(ucVals(l[i]));
    return out.length ? ' · 확인 안 된 값은 기기 값으로 저장: ' + out.join(' · ') : '';
  }

  // ------------------------------------------------------------ scene keys the device has not confirmed (v0.25.1, S01~S10)
  // S.hd: one entry per scene write the device took that its read-back did not confirm: sceneSet read another value or
  // none; a batch (rowAll, abAll, sceneCopy) that ended with '읽은 값 다름' or '확인 읽기 실패', or stopped after a key
  // went out (a stopped or mismatched swap keeps SW.pend instead). An entry: the rig (name and id), the FootSwitch read
  // on screen when it was made (fs), seen, and its keys [{ key, v (sent), slot, what, st 'diff' (read another value,
  // got) | 'lost' (not read back) }]. The first 저장 or 새 이름으로 저장 press that finds an entry not seen stops and
  // names the keys (hdStop, the entries are then seen); the next asks with them (hdKeep). A key is no longer the question
  // once a newer FootSwitch read of that rig shows the value sent (checked here, no request), a later write of it is read
  // back as sent (hdOk), or the device confirms a save (hdDone)
  function hdPut(rk, keys) {
    var i;
    for (i = 0; i < keys.length; i++) hdOk(rk, keys[i].key);
    if (keys.length) S.hd.push({ rig: rk, keys: keys, seen: false, fs: S.fs });
  }
  function hdOk(rk, key) {
    var i, j, e;
    for (i = S.hd.length - 1; i >= 0; i--) {
      e = S.hd[i];
      if (!sameRig(e.rig, rk)) continue;
      for (j = e.keys.length - 1; j >= 0; j--) if (e.keys[j].key === key) e.keys.splice(j, 1);
      if (!e.keys.length) S.hd.splice(i, 1);
    }
  }
  function hdDone(rk) {
    for (var i = S.hd.length - 1; i >= 0; i--) if (sameRig(S.hd[i].rig, rk)) S.hd.splice(i, 1);
    // v0.30.0: and the run that stopped half way
    if (CP.pend && sameRig(CP.pend.rig, rk)) CP.pend = null;
    // v0.25.2: the note of a page before goes with it (the rig is held as saved)
    if (S.left && sameRig(S.left.rig, rk)) S.left = null;
  }
  // the entries of the rig on screen, each key checked against the FootSwitch read now when it is newer than the entry's
  function hdList() {
    var out = [], i, j, e, k;
    for (i = S.hd.length - 1; i >= 0; i--) {
      e = S.hd[i];
      if (!sameRig(e.rig, S.rigs)) continue;
      for (j = e.keys.length - 1; S.fs && S.fs !== e.fs && j >= 0; j--) { k = e.keys[j]; if (S.fs[k.key] === k.v) e.keys.splice(j, 1); }
      if (e.keys.length) out.unshift(e);
      else S.hd.splice(i, 1);
    }
    return out;
  }
  // 'A1 8 Graphic EQ 켬 보냄, 읽음 끔' (a newer read: what it shows) or '… 보냄, 되읽기 못 함'; the first three, then '외 <n>개'
  function hdSay(l) {
    var out = [], n = 0, i, j, e, k, f;
    for (i = 0; i < l.length; i++) {
      for (j = 0; j < l[i].keys.length; j++, n++) {
        e = l[i];
        k = e.keys[j];
        f = !!S.fs && S.fs !== e.fs && S.fs.hasOwnProperty(k.key);
        if (n < 3) out.push(k.what + ' ' + stateName(k.slot, k.v) + ' 보냄, ' + (f || k.st === 'diff' ? '읽음 ' + stateName(k.slot, f ? S.fs[k.key] : k.got) : '되읽기 못 함'));
      }
    }
    return out.join(' · ') + (n > 3 ? ' 외 ' + (n - 3) + '개' : '');
  }
  function hdStop() {
    var l = hdList(), i, fresh = false, p;
    for (i = 0; i < l.length; i++) if (!l[i].seen) fresh = true;
    if (!fresh) return cpStop();
    for (i = 0; i < l.length; i++) l[i].seen = true;
    // v0.30.0: the run those keys are of, stopped half way, is said in the same press
    if ((p = cpPend())) p.seen = true;
    return '저장 안 함 · Scene 값 확인 안 됨: ' + hdSay(l) + (p ? ' · 멈춘 ' + p.words + ' · ' + cpSay(p) : '') + ' · 다시 읽기, 또는 기기 값으로 저장하려면 저장 한 번 더';
  }
  function hdKeep() { var l = hdList(); return l.length ? ' · 확인 안 된 Scene 값은 기기 값으로 저장: ' + hdSay(l) : ''; }

  // ---- v0.30.0 (plan v0.30.0 P2 3) a run of scene keys that stopped half way
  // CP.pend: a 켬·끔 복사, a 모든 Scene run (any sceneBatch but a swap, which keeps SW.pend) that stopped after a key went
  // out with keys left: { rig, words (as its lines name it), abs (the copy's short names, else words), copy (true for a
  // copy), items [{ key, v, from (the value before the run; null: none of 0/1/2), slot, what }] every key of the run,
  // sl: the 14 slots (swSl), was: what it was about (cpSnap: the source's states, of the others the name, the number of
  // states and the presets; a 모든 Scene run: the Scenes there are), fs (the FootSwitch read it was made from), out: {
  // key: 1 } the keys that went out, seen }. Kept on the pattern of SW.pend: in the hold record (cp), a box with 이어서
  // and 지금대로 at the top of the sheets of its Scenes and in '확인할 것', the first 저장 press stops (hdStop) and the next
  // asks with it (hdKeep). 이어서 (cpRest) reads the chain, the FootSwitch and the rig and sends the keys left, one a
  // request; a block, a Scene, the source or a key that is as neither before nor after the run: nothing is sent. No
  // 처음대로: the person can copy or set the Scenes again. One at a time: another 복사, 모든 Scene run or 자리 바꾸기 waits (cpFirst)
  var CP = { pend: null };
  function cpFrom(it, v) { return v === it.from || (it.from === null && !(v === 0 || v === 1 || v === 2)); }
  // the run of the rig on screen; a newer FootSwitch read that shows every key as after or every key as before the run
  // leaves nothing half done and frees it (not while a write runs)
  function cpPend() {
    var p = CP.pend, i, v, to = true, back = true;
    if (!p || !sameRig(S.rigs, p.rig)) return null;
    if (S.busy || !S.fs || S.fs === p.fs) return p;
    for (i = 0; i < p.items.length; i++) {
      v = S.fs[p.items[i].key];
      if (v !== p.items[i].v) to = false;
      if (!cpFrom(p.items[i], v)) back = false;
    }
    if (!to && !back) return p;
    CP.pend = null;
    return null;
  }
  // the keys left: as the FootSwitch read now has them; that read is from before the run, the ones that went out are not
  function cpLeft(p) {
    var l = swNot(p.items), out = [], i;
    for (i = 0; i < l.length; i++) if (!(S.fs === p.fs && p.out[l[i].key])) out.push(l[i]);
    return out;
  }
  // the keys left with their names, and only how many; the FootSwitch not read (S.fs null): not known, no number is said
  function cpSay(p) { return S.fs ? swKeys(cpLeft(p)) : '남은 키 확인 못 함'; }
  function cpNo(p) { return S.fs ? '남은 키 ' + cpLeft(p).length + '개' : '남은 키 확인 못 함'; }
  // the open Scene 창 is one of its Scenes: the box is there (sceneNow)
  function cpHere(p) { return !!S.view && cpOf(p, S.view); }
  // it is about Scene n: a key of it is in the run, or it is the source of the copy
  function cpOf(p, n) {
    var i;
    for (i = 0; i < p.items.length; i++) if (cpNum(p.items[i].key) === n) return true;
    for (i = 0; i < p.was.l.length; i++) if (p.was.l[i].n === n && p.was.l[i].m) return true;
    return false;
  }
  function cpNum(key) { return +/^Scene(?:DoubleSwitch)?([1-6])/.exec(key)[1]; }
  function cpStop() {
    var p = cpPend();
    if (!p || p.seen) return '';
    p.seen = true;
    return '저장 안 함 · 멈춘 ' + p.words + ' · ' + cpNo(p) + (S.fs ? ' · ' : ' · 다시 읽기, 또는 ') + '이대로 저장하려면 저장 한 번 더 · 이어서·지금대로: 편집 탭 확인할 것';
  }
  function cpHeld() {
    var p = cpPend();
    return p ? ' · 멈춘 ' + (p.copy ? '복사를' : '켬·끔 맞추기를') + ' 이대로 저장: ' + p.abs + ' (' + cpNo(p) + ')' : '';
  }
  // another run waits while one is half done (the same one again may start: it reads and compares every key itself)
  function cpFirst(words) {
    var p = cpPend();
    if (!p || p.words === words) return false;
    status(words + ' 안 보냄 · 멈춘 것부터: ' + p.words + ' · 편집 탭 확인할 것의 이어서 또는 지금대로');
    return true;
  }
  function cpBox() {
    var p = cpPend(), moved = false, d = S.busy ? ' disabled' : '', why = '', go, i;
    if (!p) return '';
    for (i = 0; i < 14; i++) if (p.sl[i] !== swSl(S.slots[i])) moved = true;
    // no 이어서 (sceneBatch would not start) while the FootSwitch is not read or its Scenes can only be read: it says why
    if (S.fs && !(S.scn && S.scn.ok)) why = (S.scn && S.scn.why) || 'Scene 스위치 없음';
    go = S.fs && !why;
    // the state of a key stays on the line of its name (a no-break space before it)
    return '<div class="sec" data-cpp><h3>' + (p.copy ? '복사 멈춤' : '멈춤') + ' <span>' + esc(p.abs) + '</span></h3><p class="hint">' + (S.fs ? esc(swKeys(cpLeft(p)).replace(/ ([^ ,]+)(?=,|$)/g, '\u00a0$1')) : '남은 키 확인 못 함 · 다시 읽기') + '</p>' +
      (moved || why ? '<p class="hint">' + (moved ? '칸의 블록이 바뀜 · 이어서는 안 보냄 · 지금대로' : '이어서 없음 · ' + esc(why)) + '</p>' : '') + '<div class="slots">' +
      (go ? '<button type="button" data-a="cpgo" data-can="edit"' + d + '>이어서</button>' : '') + '<button type="button" data-a="cpkeep" data-can="edit"' + d + '>지금대로</button></div>' +
      '<p class="hint">' + (go ? '이어서: 남은 키를 보냄 · ' : '') + '지금대로: 이 글만 지움</p></div>';
  }

  // ------------------------------------------------------------ what was unresolved survives closing the page (v0.25.2, GPT review v0.6.0 R3)
  // The remote runs on the device's own address: one record in that address's localStorage (nothing leaves the phone),
  // HOLD_KEY = { v: 1, at, rig: { loadedName, loadedID }, sw: the stopped swap of that rig (SW.pend without fs and
  // seen), cp (v0.30.0): its stopped 복사 or 모든 Scene run (CP.pend without rig, fs, out and seen; no field when there
  // is none), hd: its scene keys not confirmed (S.hd flattened: key, v sent, slot, what, st, got), note: words for what
  // cannot be compared again (GUARD.note: a move not compared or stopped with blocks out; a note of a page before not
  // resolved yet), job: a write of many keys or steps on the way (S.busy and S.job) }. Never a block value, the rig list
  // or a request as it went out. Written at the end of status() (holdPut) once the first good read of this page was
  // compared with it, on a screen that is not stale and has a rig name, when it changed; nothing unresolved on the rig on
  // screen removes that rig's record, another rig's is left alone until something becomes unresolved here (one record,
  // as SW.pend is one). Read in load right after a good read of the record's rig, once per page (holdBack): checked
  // (anything else is removed), the swap, the run (CP.pend) and the keys go back into SW.pend and S.hd as not seen and are compared with the
  // FootSwitch just read (swPend, hdList drop what is settled), the note goes to S.left. Nothing is sent on restore: a key
  // goes out only on a press of 이어서 or 처음대로 (swRest, sceneBatch, api.fs and its checks). The note stops the first
  // 저장 press (leftStop) and the next asks with it (leftKeep); a save the device confirmed (hdDone) or 끝나지 않은 작업 지우기 drops
  // it. No storage (private mode, a page that refuses it): the remote works as before, nothing kept. v0.27.1 (GPT review
  // v0.7.0 C5, plan ruling 3): a record counts as kept only after its write worked (HOLD.js); HOLD.fail '' · 'none' (no
  // storage, or access refused: the status line as before) · 'full' (a write failed: one line on the status line, and
  // the write is tried again at every status()). While it fails and something is unresolved, '확인할 것' says so
  // (failHtml), and the confirm of a job of many steps adds it (holdWarn); nothing is blocked
  var HOLD_KEY = 'flexrig.remote.hold.v1', HOLD = { rd: false, took: false, js: null, fail: '' };
  // a read of this page worked and the screen shows it (U1: the screen says 연결됨 only then)
  function linked() { return HOLD.rd && !S.stale && !S.lost && typeof (S.rigs || {}).loadedName === 'string'; }
  // the note of a page before, for the rig on screen
  function leftNow() { return S.left && sameRig(S.left.rig, S.rigs) ? S.left : null; }
  function leftStop() {
    var l = leftNow();
    if (!l || l.seen) return '';
    l.seen = true;
    return '저장 안 함 · 이전 접속의 끝나지 않은 작업: ' + l.note + ' · 기기에서 확인 · 이대로 저장하려면 저장 한 번 더';
  }
  function leftKeep() { var l = leftNow(); return l ? ' · 이전 접속의 끝나지 않은 작업을 이대로 저장: ' + l.note : ''; }
  function leftHtml() {
    var l = leftNow();
    return (l ? '<div class="sec" id="frr-left"><h3>끝나지 않은 작업 <span>이전 접속</span></h3><p class="hint">' + esc(l.note) + '</p>' +
      '<button type="button" class="wide" data-a="leftrm">끝나지 않은 작업 지우기</button><p class="hint">글만 지움 · 기기 값은 그대로</p></div>' : '');
  }
  // the hint under the rows of '확인할 것' while the record cannot be written (v0.27.1 C5)
  function failHtml() { return HOLD.fail && holdNow() ? '<p class="hint" id="frr-hf">이 폰에 끝나지 않은 작업을 못 적음 · 페이지를 닫으면 다음 접속에서 알리지 못함 · 닫기 전에 확인하거나 저장</p>' : ''; }
  // v0.27.1 (C5) the words a job of many steps adds to its confirm ('' when this phone keeps the mark): a write of the
  // record failed, or a probe of the storage (a key of its own, removed at once) fails or finds none
  function holdWarn() {
    var w = ' · 이 폰에 끝나지 않은 작업을 못 적음: 도중에 페이지를 닫으면 다음 접속에서 알리지 못함', ls;
    if (HOLD.fail) return w;
    try {
      ls = typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
      if (!ls) return w;
      ls.setItem(HOLD_KEY + '.t', '1');
      ls.removeItem(HOLD_KEY + '.t');
      return '';
    } catch (e) { return w; }
  }
  // the record of the rig on screen as it would be kept now, without at (null: nothing unresolved). Limits: 30 swap
  // keys, 90 keys of a stopped run, 60 scene keys, 400 characters of note; a part over its limit is left out and the note names it
  function holdNow() {
    var p = swPend(), q = cpPend(), l = hdList(), lt = leftNow(), sw = null, cp = null, hd = [], note = [], i, j, k, x, o, t = GUARD.note ? GUARD.note() : '';
    if (lt) note.push(lt.note);
    if (t) note.push(String(t));
    if (p && p.items.length > 30) note.push('자리 바꾸기 멈춤 ' + p.abs);
    else if (p) {
      sw = {};
      for (k in p) if (p.hasOwnProperty(k) && k !== 'fs' && k !== 'seen') sw[k] = p[k];
    }
    if (q && q.items.length > 90) note.push('멈춘 ' + q.words + ' · 기기 값 확인');
    else if (q) cp = { words: q.words, abs: q.abs, copy: q.copy, items: q.items, sl: q.sl, was: q.was };
    for (i = 0; i < l.length; i++) {
      for (j = 0; j < l[i].keys.length; j++) {
        x = l[i].keys[j];
        o = { key: x.key, v: x.v, slot: x.slot, what: x.what, st: x.st };
        if (x.got === 0 || x.got === 1 || x.got === 2) o.got = x.got;
        hd.push(o);
      }
    }
    if (hd.length > 60) { note.push('Scene 값 확인 안 됨 ' + hd.length + '개'); hd = []; }
    note = note.join(' · ').slice(0, 400);
    if (!sw && !cp && !hd.length && !note && !(S.busy && S.job)) return null;
    o = { v: 1, rig: rigKey(S.rigs), sw: sw, hd: hd, note: note };
    if (cp) o.cp = cp;
    if (S.busy && S.job) o.job = String(S.job).slice(0, 200);
    return o;
  }
  // v0.27.1 (C5): HOLD.js moves only after the write or the removal worked, so a write that failed is tried again at the
  // next status(); the first failure while something is unresolved says so once on the status line
  function holdPut() {
    var r = S.rigs || {}, o, js, a, k, ls = null, took = false, was;
    if (!HOLD.rd || typeof r.loadedName !== 'string') return;
    try {
      o = /^TST-/.test(r.loadedName) ? holdNow() : null;
      js = o ? JSON.stringify(o) : '';
    } catch (e) { return; }
    // v0.34.2 a screen that is not read any more (연결 끊김) still writes what stopped on it, but takes no record away
    if (js === HOLD.js || (S.stale && !o)) return;
    try { ls = typeof window !== 'undefined' && window.localStorage ? window.localStorage : null; } catch (e) { ls = null; }
    // no storage, or access refused: nothing kept, the remote works as before
    if (!ls) { HOLD.fail = 'none'; return; }
    try {
      if (o) {
        a = { v: 1, at: Date.now() };
        for (k in o) if (o.hasOwnProperty(k) && k !== 'v') a[k] = o[k];
        ls.setItem(HOLD_KEY, JSON.stringify(a));
        took = true;
      } else if ((a = holdGet()) && sameRig(a.rig, r)) {
        ls.removeItem(HOLD_KEY);
        took = true;
      }
      HOLD.js = js;
      if (took) HOLD.took = true;
      HOLD.fail = '';
    } catch (e) {
      was = HOLD.fail;
      HOLD.fail = 'full';
      if (o && was !== 'full') say('끝나지 않은 작업을 이 폰에 못 적음 · 닫기 전에 확인하거나 저장');
    }
  }
  // the record as stored, checked (the storage is shared with whatever else runs on the device's address): null when
  // there is none or no storage; a record of any other shape is removed
  function holdGet() {
    var t, o = null;
    try { t = window.localStorage.getItem(HOLD_KEY); } catch (e) { return null; }
    if (t == null) return null;
    try { o = holdOk(JSON.parse(t)); } catch (e) { o = null; }
    if (!o) { try { window.localStorage.removeItem(HOLD_KEY); } catch (e) { /* no storage */ } }
    return o;
  }
  // a copy of a stored record when it has the shape holdNow gives: v 1, a TST- rig, scene keys only (Scene<n>_<i>_Mode,
  // SceneDoubleSwitch<n>, the swap's of its two scenes), states 0/1/2, slots 0~14, strings cut to 200 characters (the
  // note to 400); the other fields of the swap (T1's chk) as plain data. null for anything else
  function holdOk(x) {
    var KEY = /^(Scene[1-6]_\d{1,2}_Mode|SceneDoubleSwitch[1-6])$/, own = Object.prototype.hasOwnProperty, r, o, s, p, n, i, it, e, k, v;
    function st3(v) { return v === 0 || v === 1 || v === 2; }
    function slot(v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v <= 14; }
    function one(v) { return typeof v === 'number' && v % 1 === 0 && v >= 1 && v <= 6; }
    function str(v) { return typeof v === 'string' ? v.slice(0, 200) : null; }
    function plain(v, d) {
      var out, i, k, w, c = 0;
      if (v === null || typeof v === 'boolean' || (typeof v === 'number' && isFinite(v))) return v;
      if (typeof v === 'string') return v.slice(0, 200);
      if (d >= 5 || !v || typeof v !== 'object') return undefined;
      if (Array.isArray(v)) {
        if (v.length > 64) return undefined;
        for (out = [], i = 0; i < v.length; i++) { if ((w = plain(v[i], d + 1)) === undefined) return undefined; out.push(w); }
        return out;
      }
      out = {};
      for (k in v) if (own.call(v, k)) { if (++c > 32 || (w = plain(v[k], d + 1)) === undefined) return undefined; out[k] = w; }
      return out;
    }
    if (!x || typeof x !== 'object' || x.v !== 1 || !x.rig || typeof x.rig !== 'object') return null;
    r = x.rig;
    if (typeof r.loadedName !== 'string' || !/^TST-/.test(r.loadedName)) return null;
    if (!(r.loadedID == null || typeof r.loadedID === 'string' || (typeof r.loadedID === 'number' && isFinite(r.loadedID)))) return null;
    o = { rig: { loadedName: r.loadedName.slice(0, 200), loadedID: typeof r.loadedID === 'string' ? r.loadedID.slice(0, 200) : r.loadedID }, sw: null, hd: [], note: '', job: '' };
    if (x.sw != null) {
      s = x.sw;
      n = s && s.n;
      if (typeof s !== 'object' || !Array.isArray(n) || n.length !== 2 || !one(n[0]) || !one(n[1]) || n[0] === n[1]) return null;
      if (!Array.isArray(s.items) || !s.items.length || s.items.length > 30 || (s.lost != null && typeof s.lost !== 'boolean')) return null;
      p = { n: [n[0], n[1]], words: str(s.words), ab: str(s.ab), abs: str(s.abs), items: [], lost: !!s.lost };
      if (p.words === null || p.ab === null || p.abs === null) return null;
      for (i = 0; i < s.items.length; i++) {
        it = s.items[i];
        if (!it || typeof it.key !== 'string' || !KEY.test(it.key) || n.indexOf(+/^Scene(?:DoubleSwitch)?([1-6])/.exec(it.key)[1]) < 0) return null;
        if (!st3(it.v) || !st3(it.from) || !slot(it.slot) || typeof it.what !== 'string') return null;
        p.items.push({ key: it.key, v: it.v, from: it.from, slot: it.slot, what: it.what.slice(0, 200) });
      }
      for (k in s) {
        if (!own.call(s, k) || own.call(p, k) || k === 'rig' || k === 'fs' || k === 'seen') continue;
        if ((v = plain(s[k], 0)) === undefined) return null;
        p[k] = v;
      }
      o.sw = p;
    }
    if (x.cp != null) {
      if (!(o.cp = cpOk(x.cp))) return null;
    }
    if (x.hd != null) {
      if (!Array.isArray(x.hd) || x.hd.length > 60) return null;
      for (i = 0; i < x.hd.length; i++) {
        it = x.hd[i];
        if (!it || typeof it.key !== 'string' || !KEY.test(it.key) || !st3(it.v) || !slot(it.slot) || typeof it.what !== 'string') return null;
        if ((it.st !== 'diff' && it.st !== 'lost') || (it.got != null && !st3(it.got))) return null;
        e = { key: it.key, v: it.v, slot: it.slot, what: it.what.slice(0, 200), st: it.st };
        if (st3(it.got)) e.got = it.got;
        o.hd.push(e);
      }
    }
    if (x.note != null && typeof x.note !== 'string') return null;
    if (x.job != null && typeof x.job !== 'string') return null;
    o.note = (x.note || '').slice(0, 400);
    o.job = (x.job || '').slice(0, 200);
    return o;
    // v0.30.0 the stopped run as CP.pend has it: every field checked, null for any other shape
    function cpOk(s) {
      var p, w, i, j, it, y, z;
      function strs(a) {
        var out = [], m;
        if (!Array.isArray(a) || a.length !== 14) return null;
        for (m = 0; m < 14; m++) { if (typeof a[m] !== 'string') return null; out.push(a[m].slice(0, 200)); }
        return out;
      }
      if (!s || typeof s !== 'object' || typeof s.copy !== 'boolean' || !Array.isArray(s.items) || !s.items.length || s.items.length > 90) return null;
      p = { words: str(s.words), abs: str(s.abs), copy: s.copy, items: [], sl: strs(s.sl), was: null };
      if (p.words === null || p.abs === null || !p.sl) return null;
      for (i = 0; i < s.items.length; i++) {
        it = s.items[i];
        if (!it || typeof it.key !== 'string' || !KEY.test(it.key) || !st3(it.v) || !(it.from === null || st3(it.from)) || !slot(it.slot) || typeof it.what !== 'string') return null;
        p.items.push({ key: it.key, v: it.v, from: it.from, slot: it.slot, what: it.what.slice(0, 200) });
      }
      w = s.was;
      if (!w || typeof w !== 'object' || !(w.base === 0 || w.base === 1) || !(w.ns === null || typeof w.ns === 'string') || !Array.isArray(w.l) || w.l.length > 6) return null;
      p.was = { base: w.base, ns: w.ns === null ? null : w.ns.slice(0, 200), l: [] };
      for (i = 0; i < w.l.length; i++) {
        y = w.l[i];
        if (!y || !one(y.n) || typeof y.two !== 'boolean' || str(y.short) === null || str(y.name) === null) return null;
        z = { n: y.n, short: str(y.short), name: str(y.name), two: y.two, m: null, pre: y.two ? [] : strs(y.pre) };
        if (!z.pre) return null;
        if (y.m != null) {
          if (y.two || !Array.isArray(y.m) || y.m.length !== 14 || !(y.ab == null || st3(y.ab))) return null;
          for (z.m = [], j = 0; j < 14; j++) { if (!(y.m[j] === null || st3(y.m[j]))) return null; z.m.push(y.m[j] === null ? undefined : y.m[j]); }
          if (y.ab != null) z.ab = y.ab;
        }
        p.was.l.push(z);
      }
      return p;
    }
  }
  // in load, right after a good read (msg: the words load puts in front of the line): the record of the rig read, once
  // per page (a record of another rig waits for a later read of that rig, until this page keeps one of its own). What is
  // left after the compare puts a line in front; nothing left: msg as it is, and the next status() removes the record
  function holdBack(msg) {
    var o, p, note;
    HOLD.rd = true;
    if (HOLD.took) return msg;
    try {
      o = holdGet();
      if (!o || !sameRig(o.rig, S.rigs)) return msg;
      HOLD.took = true;
      note = o.note;
      if (o.sw && !SW.pend) {
        p = o.sw;
        p.rig = o.rig;
        p.seen = false;
        p.fs = null;
        SW.pend = p;
      } else if (o.sw) note += (note ? ' · ' : '') + '자리 바꾸기 멈춤 ' + o.sw.abs;
      if (o.cp && !CP.pend) {
        p = o.cp;
        p.rig = o.rig;
        p.seen = false;
        p.fs = null;
        p.out = {};
        CP.pend = p;
      } else if (o.cp) note += (note ? ' · ' : '') + '멈춘 ' + o.cp.words + ' · 기기 값 확인';
      if (o.hd.length) S.hd.push({ rig: o.rig, keys: o.hd, seen: false, fs: null });
      if (o.job) note += (note ? ' · ' : '') + '보내던 중 닫힘: ' + o.job + ' · 기기 값 확인';
      if (note) S.left = { rig: o.rig, note: note.slice(0, 400), seen: false };
      p = swPend() || cpPend();
      if (!p && !hdList().length && !leftNow()) return msg;
    } catch (e) { return msg; }
    return '이전 접속에서 끝나지 않은 작업 있음 · 저장 전에 Scene 창과 편집 탭에서 확인' + (msg ? ' · ' + msg : '');
  }

  // ------------------------------------------------------------ values: entered, shown and written
  function sayErr(m) { var x = new Error(m); x.status = -1; x.say = true; return x; }
  function metaOf(s, k) {
    var m = S.meta[s.path];
    m = m && (m.properties || m);
    if (m && m[k]) return m[k];
    return S.cur && S.cur.s.path === s.path && S.cur.meta ? S.cur.meta[k] || null : null;
  }
  // a value as the screen shows it (device units through the key's curve, the choice, on/off)
  function shown(m, v) { var t = fmt(m || {}, v); return t === '' ? String(v) : t; }
  // sent and read are the same value: in the key's unit within half its step (the grid on its curve; no grid: the
  // screen's rounding; no curve: 1 % of the travel), the same choice, the same on/off
  function near(m, a, b) {
    var t, x, y, g, d;
    m = m || {};
    t = kind(m);
    if (a === b) return true;
    if (t === 'bool') return !!a === !!b;
    if (num(a) === null || num(b) === null) return false;
    if (t === 'enum') return Math.round(a) === Math.round(b);
    x = toDisp(m, a);
    y = toDisp(m, b);
    if (x === null || y === null) return Math.abs(a - b) <= 0.005 + 1e-9;
    if (x === Infinity || y === Infinity) return x === y;
    g = +xo(m).grid || 0;
    d = Math.max(Math.abs(x), Math.abs(y));
    return Math.abs(x - y) <= (g ? g / 2 : d >= 100 ? 0.5 : d >= 10 ? 0.05 : 0.005) + 1e-9;
  }
  // a write that failed or was not sent (counted in S.wf: 저장 does not go after one while it waited) says why
  function wrote(e, own) {
    S.wf++;
    // v0.27.1 (C1) closed while it waited on its read: nothing sent, nothing to say (a 저장 waiting does not go either)
    if (e && (e.changed || e.gone || e.closed)) return;
    // a value entered on the rig shown before: this rig does not get it
    if (e && e.other) { status(); el.st.textContent = '다른 Rig라 안 보냄 · ' + el.st.textContent; return; }
    // stopped after a failed read: the lock line and the failure message are already on screen
    if (e && e.lock && S.stale) return;
    // a read of the screen started while this write waited on its rig read: that read's screen decides, nothing sent
    if (e && e.old && canWrite()) return status('다시 읽는 중이라 안 보냄 · 읽은 화면에서 다시');
    if (e && e.lock) { relock(); status('곡 Rig로 바뀜 · 쓰기 멈춤'); return; }
    if (e && e.status === 404) { status('기기에 이 블록이 없음 · 다시 읽음'); load(); return; }
    fail(e);
    // own: the caller reads back what it sent
    if (!own) reread(e);
  }
  function enumSet(k, v) {
    var c = S.cur, body = {}, from = c && c.v[k];
    if (!c || !canWrite() || busyNow(k)) return;
    body[k] = v;
    track(cool(c.s.n).then(function () { return gate(); }).then(function () { return api.put(c.s.path, body); })).then(function () {
      if (k === 'Type') delete S.meta[c.s.path];
      if (unMod(k)) unGone(c.s.path);
      S.pick = { path: c.s.path, k: k, v: v, from: from };
      if (S.cur && S.cur.s.path === c.s.path) openSlot(c.s.n, true);
    }, function (e) {
      wrote(e);
      // it waited behind a block put in (cool) and the chain was written meanwhile
      if (e && e.gone) say(k + ' 안 보냄 · 다시 고르기');
      if (e && !e.lock && e.status !== 404 && S.cur && S.cur.s.path === c.s.path) openSlot(c.s.n, true);
    });
  }
  // v0.30.0 a choice sent (enumSet, S.pick), said once its block is read again: the line of a value, or what differs
  S.pick = null;
  function picked(s, r) {
    var w = S.pick, m;
    S.pick = null;
    if (!w || w.path !== s.path || !(w.k in r)) return;
    m = metaOf(s, w.k);
    if (near(m, w.v, r[w.k])) { unFrom(s, w.k, w.from); return valDone(s, w.k, r[w.k]); }
    say('기기 값 다름 · ' + w.k + ' 보냄 ' + shown(m, w.v) + ' · 읽음 ' + shown(m, r[w.k]));
  }
  // v0.34.2 it offers the number as the cell shows it ('10.1 kHz'); left as it stands the value stays as exact as it is. Either
  // form is taken: 10100, 10100 Hz, 10.1k, 10.1 kHz; where kHz is offered a plain number too small for the range is one in kHz
  function numEntry(k) {
    var c = S.cur, m = c && c.meta[k], d, a, n, u, v, o, q, off;
    if (!m || !canWrite()) return;
    d = toDisp(m, c.v[k]);
    u = d === null ? '%' : unitOf(m);
    o = d === null ? String(Math.round((num(c.v[k]) || 0) * 100)) : d === Infinity ? '' : rdCell(k, m, c.v[k]).replace('−', '-');
    if (!/ kHz$/.test(o)) o = o.split(' ')[0];
    a = window.prompt(keyShow(k).a + ' 값' + (u ? ' (' + u + ')' : '') + ' · ' + (d === null ? '0 ~ 100' : rdCell(k, m, 0) + ' ~ ' + rdCell(k, m, 1)), o);
    if (a == null) return;
    if (o && a === o) return send(k, c.v[k], true);
    q = /^\s*([-−+]?[\d.,]+)\s*(k)?/i.exec(a);
    n = q ? parseFloat(q[1].replace('−', '-').replace(',', '.')) : NaN;
    if (isNaN(n)) return status('숫자가 아님: ' + a);
    function out(x) { var y = toNorm(m, x); return y === null || Math.abs(toDisp(m, y) - x) > Math.max((+xo(m).grid || 0) / 2, 1e-9); }
    if (u === 'Hz' && d !== null && (q[2] || (/ kHz$/.test(o) && out(n) && !out(n * 1000)))) n *= 1000;
    off = d === null ? n < 0 || n > 100 : out(n);
    if (off) return status('범위 밖: ' + (d === null ? '0~100%' : rd(m, 0) + ' ~ ' + rd(m, 1)));
    v = d === null ? n / 100 : toNorm(m, n);
    if (c.px) c.px[k] = 1;
    send(k, snap(m, v), true);
  }

  // ------------------------------------------------------------ scene writes (TST rig): fire, a slot state, the amp side
  // right before a chain or scene write: the chain (and the FootSwitch) read again, then the rig last (a read can take
  // seconds on Wi-Fi, and the device may load another rig meanwhile). v0.27.1 (C1): 리모컨 닫기 while either read is on
  // the way stops the write (offErr), before the answer is read into the screen
  function fresh(name, fsToo) {
    var got, t0, my = S.ld, k = rigKey(S.rigs), off0 = S.off;
    if (!canWrite() || S.rigs.loadedName !== name) return no('lock');
    return Promise.all([api.get('/Evil/Engine/Patch/Chain'), fsToo ? api.get(FS) : null]).then(function (r) {
      if (S.off !== off0) throw offErr();
      got = r;
      t0 = Date.now();
      // my was taken before the chain read: a read of the screen started since is newer than that chain read too
      return rigNow(my);
    }).then(function (rg) {
      var x, r = got;
      if (S.off !== off0) throw offErr();
      S.rigs = rg || {};
      if (!sameRig(S.rigs, k) || !canWrite()) {
        // a stop after a failed read lasts until a read of the screen succeeds
        S.stale = S.stale || !sameRig(S.rigs, k);
        S.cur = null;
        drop();
        load(rigMsg(k));
        x = lockErr();
        x.changed = true;
        throw x;
      }
      S.gateAt = t0;
      // v0.27.1b (GPT review v0.8.0 I, C): the chain's Routing as this read gave it (checked right before 다시 넣기 and
      // 하나 더's writes)
      return { sl: slotsOf(r[0] || {}), raw: rawOf(r[0]), fs: r[1], routing: r[0] && typeof r[0] === 'object' ? r[0].Routing : undefined };
    });
  }
  // a scene write keeps the chain it read: the chain row and the table follow it (true when it changed)
  function keep(sl) {
    var i, same = sl.length === S.slots.length;
    for (i = 0; same && i < sl.length; i++) same = sl[i].name === S.slots[i].name && !sl[i].empty === !S.slots[i].empty && !sl[i].unknown === !S.slots[i].unknown;
    if (same) return false;
    stOff();
    S.slots = sl;
    drawChain();
    return true;
  }
  // a slot state or amp side as read back
  function stateName(slot, m) { return m == null ? '없음' : m === 0 ? '그대로' : m === 1 ? (slot ? '켬' : 'A') : m === 2 ? (slot ? '끔' : 'B') : String(m); }
  function fire() {
    var n = S.view, x = sceneBy(n), name = S.rigs && S.rigs.loadedName, body = {}, moved = false;
    if (S.busy || !canWrite() || !x || x.two || !S.scn.ok) return;
    body['SceneActive' + n] = true;
    S.busy = true;
    drawScene();
    status(x.label + ' 부르는 중');
    track(fresh(name, true).then(function (f) {
      var c = scenesOf(f.fs, f.sl), e;
      if (!c || !c.ok || !sceneBy(n, c) || sceneBy(n, c).two) { e = new Error('scene'); e.status = -1; throw e; }
      moved = keep(f.sl);
      S.fs = f.fs;
      S.scn = c;
      return api.fs(body);
    })).then(function () { return api.get(FS); }).then(function (fs) {
      var now;
      S.busy = false;
      S.fs = fs || S.fs;
      S.scn = scenesOf(S.fs, S.slots);
      drawScenes();
      drawScene();
      status();
      // the device took the write; what it did is what the read after it shows
      now = S.scn && S.scn.cur && sceneBy(S.scn.cur);
      // no answer to the read: the scene before the fire is not the one read
      el.st.textContent = x.label + (fs && fs.LastScene === n - 1 ? ' 부름' : ' 부름 보냄 · 읽은 지금 Scene: ' + (!fs ? '확인 못 함' : (now ? now.label : '확인 못 함') + ' (요청과 다름)')) +
        (moved ? ' · 칸 다시 읽음' : '') + ' · ' + el.st.textContent;
    }, function (e) {
      S.busy = false;
      if (e && e.message === 'scene') { load().then(function (ok) { if (ok) status(x.label + ': Scene 스위치가 바뀌어 부르지 않음 · 다시 읽음'); }); return; }
      drawScene();
      wrote(e);
    });
  }
  // one key of scene n, after the chain and the FootSwitch are read again: the slot must still hold the block the table
  // showed (slot 0: the amp side). v0.25.0: the scene is an argument (a grid cell or the scene sheet). v0.25.1 (S09): a
  // key the device took and read back with another value, or not read back (or a write that timed out), holds the next
  // 저장 (hdPut); read back as sent, it is no longer the question (hdOk)
  function sceneSet(n, slot, v, what) {
    var x = sceneBy(n), name = S.rigs && S.rigs.loadedName, rk = rigKey(S.rigs), typ = slot ? S.slots[slot - 1] && S.slots[slot - 1].type : null, sent = false, put = false, key = null, moved = false;
    if (S.busy || !canWrite() || !S.scn || !S.scn.ok || !x || x.two) return;
    function held(st, got) { hdPut(rk, [{ key: key, v: v, slot: slot, what: x.short + ' ' + (slot ? slot + ' ' + (S.slots[slot - 1] ? S.slots[slot - 1].name : '') : '앰프'), st: st, got: got }]); }
    S.busy = true;
    drawScene();
    track(fresh(name, true).then(function (f) {
      var sl = f.sl, c = scenesOf(f.fs, sl), body = {}, e;
      if (!c || !c.ok || !sceneBy(n, c) || sceneBy(n, c).two || (slot && !(sl[slot - 1] && !sl[slot - 1].empty && sl[slot - 1].type === typ))) { e = new Error('slot'); e.status = -1; throw e; }
      moved = keep(sl);
      S.fs = f.fs;
      S.scn = c;
      key = slot ? 'Scene' + n + '_' + (slot - 1 + c.base) + '_Mode' : 'SceneDoubleSwitch' + n;
      body[key] = v;
      sent = true;
      return api.fs(body);
    })).then(function () {
      // the device took it: the reminder to save holds even if the read after it fails
      S.sdirty = name;
      put = true;
      return api.get(FS);
    }).then(function (fs) {
      var got = fs ? fs[key] : undefined;
      S.busy = false;
      S.fs = fs || S.fs;
      S.scn = scenesOf(S.fs, S.slots);
      if (got === v) hdOk(rk, key);
      else held(fs && typeof fs === 'object' && fs.hasOwnProperty(key) ? 'diff' : 'lost', got);
      drawScenes();
      drawScene();
      status();
      el.st.textContent = x.label + ': ' + what + (got === v ? v && agAt(n) ? ' · ' + HEARD : '' : ' 보냄 · 읽은 값: ' + stateName(slot, got) + ' (요청과 다름)') + (moved ? ' · 칸 다시 읽음' : '') + ' · ' + el.st.textContent;
    }, function (e) {
      S.busy = false;
      // a write that timed out may still have reached the device
      if (sent && e && e.status === 0 && S.rigs && S.rigs.loadedName === name) { S.sdirty = name; if (!put) held('lost'); }
      if (put) { held('lost'); drawScene(); status(); el.st.textContent = x.label + ': ' + what + ' 보냄 · 확인 읽기 실패 (다시 읽기) · ' + el.st.textContent; return; }
      if (e && e.message === 'slot') { load().then(function (ok) { if (ok) status(x.label + ': 칸이 바뀌어 쓰지 않음 · 다시 읽음'); }); return; }
      drawScene();
      wrote(e);
    });
  }

  // ------------------------------------------------------------ copy and save (the only two methods)
  // a name asked for until it can be used: what is wrong with the one typed stands first, the text typed stays. null: 취소.
  // The same wrong text twice (nobody is typing): the line says it, and no more questions
  function askName(msg, dflt, list) {
    var t, v, was = null;
    for (;;) {
      t = window.prompt((was === null ? '' : v.bad + '\n') + msg, was === null ? dflt : was);
      if (t === null) return null;
      v = nameOf(t, list);
      if (!v.bad) return v;
      if (t === was) { status(v.bad); return null; }
      was = t;
    }
  }
  function copy() {
    var r = S.rigs || {}, fk = rigKey(r), from = r.loadedName, list = rigList(r), name, v, sent = false, off0 = S.off, lost;
    if (S.busy || !canDo('copy')) return;
    // v0.31.0 (plan v0.31.0 R4) tstName leaves out what the unit does not take in a name ('레몬': TST-RIG): said, with what to do
    lost = String(from).replace(/[\x20-\x7e]/g, '');
    if (lost) lost = (/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(lost) ? '한글은' : '특수 글자는') + ' 못 씀: 영문 이름으로 고쳐 적기 · ';
    v = askName("'" + from + "' 복사본 이름 (TST- 뒤 영문·숫자 20자까지) · " + lost + '복사본을 고치고 곡 Rig는 그대로', tstName(from, list) || '', list);
    if (!v) return;
    name = v.name;
    S.busy = true;
    drawLock();
    status('복사 중');
    api.get('/Evil/API/Rigs').then(function (r2) {
      var l2 = rigList(r2 || {}), x;
      // v0.27.1 (C1) closed while the list was read: no copy
      if (S.off !== off0) throw offErr();
      // the copy is made of the rig on the screen (name and id)
      if (!l2 || !sameRig(r2, fk)) { S.rigs = r2 || {}; throw new Error('changed'); }
      if ((x = nameOf(name, l2)).bad) throw new Error(x.bad);
      return api.call('/Evil/API/Rigs', 'saveRigAs', [name, -1]);
    }).then(function () { sent = true; return api.get('/Evil/API/Rigs'); }).then(function (r3) {
      afterSaveAs(r3, name, fk, "'" + from + "' → " + name + ' 복사함', '복사본');
    }).catch(function (e) {
      S.busy = false;
      if (e && e.closed) { relock(); return; }
      // the copy went out and the read after it failed: what the device opened is not known
      if (sent) return afterSaveAs(null, name, fk, '', '복사본');
      // another rig: the screen is read again before a copy (the copy takes the rig the device has loaded)
      if (e && e.message === 'changed') { S.stale = true; S.cur = null; drop(); relock(); load('기기의 Rig가 바뀜 · 다시 확인 뒤 복사'); return; }
      relock();
      if (e && /^이미 있는 이름/.test(e.message)) status(e.message);
      else fail(e);
    });
  }
  // after saveRigAs: carry on only on the new rig · the device kept the open rig (from: its name and id): say so, no
  // hold · any other rig: a name other than from is held (it may be the copy under another name), writing stops and the
  // screen is read again · no answer or no rig name: the read failed, nothing is written until a good read (R09)
  function afterSaveAs(r3, name, from, okMsg, what) {
    var l, i, has = false;
    S.busy = false;
    if (!r3 || typeof r3 !== 'object' || typeof r3.loadedName !== 'string' || !r3.loadedName) {
      cut();
      S.stale = true;
      S.gateAt = 0;
      relock();
      return status(what + ' 저장 보냄 · 확인 읽기 실패 · 다시 읽기');
    }
    S.rigs = r3;
    S.gateAt = Date.now();
    if (S.rigs.loadedName === name) {
      S.held = null;
      // the same blocks under a new name: an open sheet goes on with the copy
      if (S.made) S.made.rig = rigKey(S.rigs);
      relock();
      // the new rig opened but the device still marks it changed: the request went out, not said saved (R13)
      if (r3.dirty === true && canWrite()) return saidSaved(what + ' 저장 보냄 · ' + name + ' 열림 · 기기는 아직 저장 안 한 변경');
      return status(canWrite() ? okMsg : undefined);
    }
    if (sameRig(S.rigs, from)) {
      S.held = null;
      l = rigList(S.rigs);
      for (i = 0; l && i < l.length; i++) if (String(l[i]).toLowerCase() === name.toLowerCase()) has = true;
      relock();
      return status(what + ' Rig가 열리지 않음 · ' + name + ' 기기 목록에 ' + (l ? (has ? '있음' : '없음') : '확인 못 함') + ' · 지금 Rig: ' + from.loadedName);
    }
    if (S.rigs.loadedName !== from.loadedName) S.held = S.rigs.loadedName;
    S.stale = true;
    S.cur = null;
    drop();
    relock();
    load(what + ' 저장 보냄 · 기기의 Rig가 바뀜 · 확인 못 함');
  }
  // v0.27.2 (GPT review v0.9.0 I9, plan v0.27.2 ruling 4): the rig read 저장 and 새 이름으로 저장 wait on after the
  // values settle. lay: the slots on the screen when the question was asked while a 사이에 넣기 mark stands (GUARD.lay,
  // [T9]; null without one): the chain and the rig are read again and every slot must be as then (both empty, the same
  // block, or the same block the remote cannot name); else nothing is sent, the screen counts as not read (다시 읽기)
  // and the mark stops the next press once more (lay.bad). Without a mark: gate, as before. Reads only
  function layGate(k, lay, off0) {
    if (S.off !== off0) throw offErr();
    if (!lay) return gate();
    return fresh(k.loadedName, false).then(function (f) {
      var i, a, b;
      for (i = 0; i < lay.sl.length; i++) {
        a = lay.sl[i];
        b = f.sl[i];
        if ((a.empty && b && b.empty) || sameBlk(a, b) || (a.unknown && b && b.unknown && a.name !== '?' && a.name === b.name)) continue;
        lay.bad();
        cut();
        S.stale = true;
        S.gateAt = 0;
        relock();
        throw sayErr('저장 안 함 · ' + (i + 1) + '번 칸' + (!b || (b.unknown && b.name === '?') ? '을 못 읽음 · 물음 때 배치를 확인 못 함'
          : '이 물음 때와 다름 (지금 ' + (b.empty ? '빈 칸' : b.unknown ? '블록 ' + b.name : b.name) + ')') + ' · 다시 읽기');
      }
    });
  }
  // on a TST rig: make a new TST rig from the values now (values first, then saveRigAs); the open rig is not written. A
  // value not confirmed stops it as it stops 저장 (R11), before the name is asked
  function saveAs() {
    var r = S.rigs || {}, fk = rigKey(r), from = r.loadedName, list = rigList(r), v, sent = false, u, off0, lay;
    if (S.busy || !canDo('saveas')) return;
    if ((u = ucStop() || guardStop())) return status(u);
    // v0.27.2 (I9) the layout the question is about (a 사이에 넣기 mark; null without one)
    lay = GUARD.lay ? GUARD.lay() : null;
    v = askName('새 이름 (TST- 뒤 영문·숫자 20자까지) · 지금 값으로 새 TST Rig를 만듦' + ucKeep() + guardKeep().join(''), tstName(String(from).replace(/^(TST-.+?)-\d{1,2}$/, '$1'), list) || '', list);
    if (!v) return;
    S.busy = true;
    drawLock();
    status('새 이름으로 저장 중 · 보내는 값부터');
    off0 = S.off;
    // v0.27.1 final review: 리모컨 닫기 while the values still on the way are settling: gate takes S.off only after them
    settled(10000, S.wf).then(function () { return layGate(fk, lay, off0); }).then(function () {
      var x;
      if (!sameRig(S.rigs, fk)) { x = new Error('other'); x.status = -1; throw x; }
      if (!(x = rigList(S.rigs))) { x = new Error('Rig 목록을 못 읽어 저장 막음'); x.status = -1; x.say = true; throw x; }
      if ((x = nameOf(v.name, x)).bad) { x = new Error(x.bad); x.status = -1; x.say = true; throw x; }
      return api.call('/Evil/API/Rigs', 'saveRigAs', [v.name, -1]);
    }).then(function () { sent = true; return api.get('/Evil/API/Rigs'); }).then(function (r3) {
      afterSaveAs(r3, v.name, fk, '새 이름으로 저장: ' + v.name + ' · 이제 이 Rig를 고침', '새 이름');
    }, function (e) {
      S.busy = false;
      if (sent) return afterSaveAs(null, v.name, fk, '', '새 이름');
      relock();
      if (e && e.lock) return wrote(e);
      if (e && e.say) return status(e.message);
      if (e && e.message === 'unsent') return status('값을 못 보내 저장 안 함' + ucSay() + ' · 값 확인 뒤 다시 저장');
      if (e && e.message === 'busy') return status('값을 보내는 중이라 저장 못 함 · 잠시 뒤 다시 저장');
      if (e && e.message === 'other') return status("Rig가 바뀌어 저장 안 함 (확인한 Rig: " + from + ") · " + ((S.rigs && S.rigs.loadedName) || ''));
      status(e && e.status === 504 ? '저장 실패 (기기가 받지 않음) · 기기에서 저장' : undefined);
      if (!(e && e.status === 504)) fail(e);
    });
  }
  // values still waiting or on the way, and model, chain and scene writes on the way, go out first, and the read-back of
  // a value the device took comes in (at most 10 s); a write that failed or was not sent meanwhile (S.wf moved on from
  // w0) stops the save: the device may not hold what the screen showed (R08); so does a value read back different from
  // the one sent, or not read back, that the user has not seen yet (S.uc, R10~R15)
  function settled(ms, w0) {
    var t0 = Date.now();
    return new Promise(function (done, failed) {
      (function chk() {
        var k, o, b = S.fly > 0 || (w0 != null && ucWait()), x;
        for (k in S.q) if (S.q.hasOwnProperty(k)) { o = S.q[k]; if (o.busy || o.timer || o.next !== null) b = true; }
        if (!b && w0 != null && S.wf !== w0) { x = new Error('unsent'); x.status = -1; return failed(x); }
        if (!b && w0 != null && (x = ucStop())) return failed(sayErr(x));
        if (!b) return done();
        if (Date.now() - t0 > ms) { x = new Error('busy'); x.status = -1; return failed(x); }
        setTimeout(chk, 50);
      })();
    });
  }
  // 저장함 only when the read after saveRig shows the rig the user confirmed (name and id, R09) and the device no longer
  // marks it changed: a read that still says dirty is the request sent, not saved (R13); a read without the id is told
  // apart by its name only (policy; what saveRig does to the id is device check H-16) and says so (R14); another rig
  // stops writing and reads the screen again; a failed read stops writing until a good read. A value not confirmed stops
  // the press (ucStop) before it asks; the values the user saw are named in the confirm. v0.25.1 (S08): an answer whose
  // dirty is neither true nor false is the request sent, result not known: what waits on a save is left as it is.
  // v0.30.0 (plan v0.30.0 P1 4): 저장함 is the unit going from dirty to saved (or nothing changed here). When the rig read
  // right before the save already said dirty false although this page changed the rig (mute), the same answer after it
  // proves nothing: 저장 보냄 · 기기 응답 정상. The marks are cleared either way
  function save() {
    var k = rigKey(S.rigs), name = k.loadedName, sent = false, mute = false, u, off0, lay;
    if (S.busy || !canDo('save')) return;
    if ((u = ucStop() || guardStop())) return status(u);
    // v0.27.2 (I9) the layout the question is about (a 사이에 넣기 mark; null without one)
    lay = GUARD.lay ? GUARD.lay() : null;
    if (!asks(["지금 Rig '" + name + "'를 기기에 저장", '기기에 저장된 ' + name + '를 지금 값으로 덮어씀', ucKeep()].concat(guardKeep()))) return;
    S.busy = true;
    status('저장 중 · 보내는 값부터');
    off0 = S.off;
    // v0.27.1 final review: 리모컨 닫기 while the values still on the way are settling: gate takes S.off only after them
    settled(10000, S.wf).then(function () { return layGate(k, lay, off0); }).then(function () {
      // a read during the wait may show another TST rig, or another rig of the same name: save only the one confirmed
      if (!sameRig(S.rigs, k)) { var x = new Error('other'); x.status = -1; throw x; }
      mute = S.rigs.dirty === false && ldMine();
      return api.call('/Evil/API/Rigs', 'saveRig', []);
    }).then(function () { sent = true; return api.get('/Evil/API/Rigs'); }).then(function (r) {
      var dirty, noId;
      S.busy = false;
      if (!r || typeof r !== 'object' || typeof r.loadedName !== 'string' || !r.loadedName) return unread();
      S.rigs = r;
      if (!sameRig(r, k)) {
        S.stale = true;
        S.cur = null;
        drop();
        relock();
        load(r.loadedName === name ? '저장 보냄 · Rig ID가 바뀜 · 다시 읽음' : '저장 보냄 · 기기의 Rig가 바뀜 · 확인 못 함');
        return;
      }
      dirty = r.dirty === true;
      noId = k.loadedID != null && k.loadedID !== '' && (r.loadedID == null || r.loadedID === '');
      // the device says it holds the rig as saved: what the remote waited on for it is done
      if (r.dirty === false) { S.sdirty = null; ucDone(k); hdDone(k); swDone(k); if (GUARD.done) GUARD.done(k); }
      if (S.view) drawScene();
      saidSaved((r.dirty !== true && r.dirty !== false ? '저장 보냄 · 결과 확인 못 함 (응답에 dirty 없음)' : dirty || noId ? '저장 보냄' : mute ? '저장 보냄 · 기기 응답 정상' : '저장함') +
        (dirty ? ' · 기기는 아직 저장 안 한 변경' : '') + (noId ? ' · 이름으로만 확인 (응답에 Rig ID 없음)' : ''));
    }, function (e) {
      S.busy = false;
      if (sent) return unread();
      if (S.view) drawScene();
      if (e && e.lock) return wrote(e);
      if (e && e.say) return status(e.message);
      if (e && e.message === 'unsent') return status('값을 못 보내 저장 안 함' + ucSay() + ' · 값 확인 뒤 다시 저장');
      if (e && e.message === 'busy') return status('값을 보내는 중이라 저장 못 함 · 잠시 뒤 다시 저장');
      if (e && e.message === 'other') return status("Rig가 바뀌어 저장 안 함 (확인한 Rig: " + name + ") · " + ((S.rigs && S.rigs.loadedName) || ''));
      status(e && e.status === 504 ? '저장 실패 (기기가 받지 않음) · 기기에서 저장' : undefined);
      if (!(e && e.status === 504)) fail(e);
    });
    // a read started before the save (S.ld) must not reopen writing with what it read then
    function unread() { cut(); S.stale = true; S.gateAt = 0; relock(); status('저장 보냄 · 확인 읽기 실패 · 다시 읽기'); }
  }

  // ------------------------------------------------------------ taps: one table (v0.25.0 T0, plan v0.25.0 D)
  // ACT.<name> = function (t, ev): what a tap on an enabled element does. The name is its data-a, or slot / scene / add
  // for the data-slot / data-scene / data-add hooks; t is that element. The one click handler (mount) looks names up
  // here and nothing else: T1~T3 add a button by drawing data-a="<name>" (data-v for a value; data-can="<canDo action>"
  // keeps it disabled while !canDo(action) || S.busy) and registering ACT.<name> = fn in their own section below.
  // VIEW.<name> = function (arg) { return html; }: what T1~T3 put on the screen, drawn where T0 leaves room:
  //   VIEW.now(x)        the bar of the scene now, beside '지금 <scene>' (T2: Scene 음량 −1 / +1); x may be null
  //   VIEW.sceneGain(x)  the scene sheet, under 부르기 (T2: that scene's Scene 음량)
  //   VIEW.sceneCopy(x)  the scene sheet, under 앰프 A/B (T1: 켬·끔 복사, 자리 바꾸기)
  //   VIEW.sceneNow(x)   v0.28.0 the scene sheet, first under its head (T1: the box of a 복사 or 자리 바꾸기 on the way)
  //   VIEW.blockAll(s)   the block sheet's Scene 배정 section (T1: a row per Scene, 모든 Scene, 지금 Scene에서만 켬)
  //   VIEW.blockMove(s)  the block sheet's 자리 row, before 빼기 (T3: ↑ 앞 칸, ↓ 뒤 칸)
  //   VIEW.editTop()     v0.27.0 편집, #frr-ebox at the top: '확인할 것' ([T11]: a stopped move, the note of a page before)
  //   VIEW.editTools()   v0.27.0 편집, #frr-etools at the bottom ([T11]: the 시험 기능 switch)
  // ACT.cellAll(t, p) is the cell tap when the scope is 모든 Scene (T1; p = cellOf(t)); the scope switch shows once it is
  // registered. Writes go only through the existing paths (gate, fresh, sceneSet, chainSet, send, api).
  // GUARD.stop() / GUARD.keep() (v0.25.0 review, T3): what else stops a 저장 or 새 이름으로 저장 press, as ucStop: stop()
  // names it and marks it seen ('' when nothing stops), keep() the clauses the question of the next press adds, a list;
  // GUARD.done(rig) (v0.25.1, T3): the device confirmed a save of that rig (dirty false). v0.25.1 (S01~S10): the scene
  // keys not confirmed (hdStop) and a stopped or mismatched swap (swStop, T1) stop the press first, one at a time;
  // v0.25.2 (R3) then the note of a page before (leftStop). GUARD.note() (T3): the words of a move on the rig on screen
  // not resolved ('' none), kept for the next page (holdNow)
  var ACT = {}, VIEW = {}, GUARD = {};
  function guardStop() { return hdStop() || swStop() || leftStop() || (GUARD.stop ? GUARD.stop() : ''); }
  // v0.31.0 the clauses one by one (each ' · <words>', '' when it does not stand): asks() gives each a line
  function guardKeep() { return [hdKeep(), cpHeld(), swHeld(), leftKeep()].concat(GUARD.keep ? GUARD.keep() : []); }
  ACT.slot = function (t) { openSlot(+t.getAttribute('data-slot')); };
  ACT.scene = function (t) { openScene(+t.getAttribute('data-scene')); };
  ACT.add = function (t) { addBlock(S.sel, +t.getAttribute('data-add')); };
  // a cell: this scene only (sceneSet, one key), or every scene once T1 is in
  ACT.cell = function (t) {
    var p = cellOf(t);
    // a Rig that only reads: the cell says why
    if (!canDo('edit')) return going('방금', whyNot('edit'));
    if (!p) return;
    if (scopeOf() === 'all' && ACT.cellAll) return ACT.cellAll(t, p);
    sceneSet(p.n, p.slot, p.v, p.what);
  };
  // v0.25.1 (S07): 모든 Scene holds on the rig it was chosen on (name and id); another rig on screen is 이 Scene만 again
  // v0.30.0: a toggle; it is 이 Scene만 again when the table or the tab is left ([T8] ACT.ev, ACT.tab)
  ACT.scope = function () {
    var a = root && root.activeElement, f = !!(a && a.getAttribute && a.getAttribute('data-a') === 'scope');
    S.scope = scopeOf() === 'all' ? 'one' : 'all';
    S.sk = rigKey(S.rigs);
    drawGrid();
    // the redraw took the button that had the focus
    if (f) fGo(el.sc.querySelector('[data-a="scope"]'));
  };
  function scopeOf() {
    if (S.scope === 'all' && !sameRig(S.rigs, S.sk)) S.scope = 'one';
    return S.scope;
  }
  ACT.bank = function (t) { S.bank = t.getAttribute('data-v') === 'B' ? 'B' : 'A'; drawGrid(); };
  ACT.shut = function () { shut(); };
  // 블록 넣기: the add sheet on the first empty slot (another one can be picked there)
  ACT.put = function () {
    for (var i = 0; i < S.slots.length; i++) if (S.slots[i].empty) return openSlot(S.slots[i].n);
    S.sel = 0;
    S.view = 0;
    S.cur = null;
    S.seq++;
    sheet('add');
    drawGrid();
    drawAdd(0);
  };
  ACT.pick = function (t) { openSlot(+t.getAttribute('data-v')); };
  ACT.open = function () { show(); };
  // a scene batch or a block move on the way (S.job): asked first; closed, it stops after the key or step on the way.
  // v0.27.1 (C1): a write waiting on its read is not sent either (gate, fresh): only what already went out has gone
  ACT.close = function () {
    if (S.job && !window.confirm("'" + S.job + "' 보내는 중 · 닫으면 이미 나간 요청까지만 가고 멈춤 · 리모컨 닫기")) return;
    shut();
    hide();
  };
  ACT.reload = function () { if (!S.busy) load(drop() ? '다시 읽음 · 기다리던 값 안 보냄' : '다시 읽음'); };
  // v0.32.0 멈춤 (the first button of the bottom bar while S.job is set): no request; the run says how it ended
  ACT.halt = function () {
    if (!S.job || S.halt || S.jobEnd) return;
    S.halt = true;
    sync();
    status('멈추는 중 · ' + S.job);
    going('멈추는 중', S.job);
  };
  // v0.25.2 (R3) 끝나지 않은 작업 지우기 (v0.27.0 in '확인할 것' on 편집): the note of a page before is forgotten; the unit keeps what
  // it holds (no request)
  ACT.leftrm = function () {
    if (!leftNow()) return;
    S.left = null;
    relock();
    status('끝나지 않은 작업 지움');
  };
  ACT.copy = function () { copy(); };
  ACT.save = function () { save(); };
  ACT.saveas = function () { shut(); saveAs(); };
  ACT.on = function () { if (S.cur) { preRead('On'); send('On', !S.cur.v.On, true, false, true); } };
  ACT.tg = function (t) { var k = keyOf(t); if (S.cur && k) { preRead(k); send(k, !S.cur.v[k], true, false, true); } };
  ACT.num = function (t) { var k = keyOf(t); if (k) numEntry(k); };
  ACT.up = function (t) { stepKey(t, 1); };
  ACT.dn = function (t) { stepKey(t, -1); };
  ACT.rm = function () { removeBlock(); };
  ACT.fire = function () { fire(); };
  // the scene sheet's table (data-ss rows) and amp row (data-ab): the scene viewed. v0.30.0 the block sheet's rows
  // (data-bs: a Scene's number): that Scene, the block of the sheet; the same write as a cell of the table
  ACT.sm = function (t) {
    var r = t.closest('[data-ss]'), b = t.closest('[data-bs]'), s = r ? S.slots[+r.getAttribute('data-ss') - 1] : b ? bsBlk() : null;
    bsF = b && root.activeElement === t ? bsSel(t) : '';
    if (s) sceneSet(r ? S.view : +b.getAttribute('data-bs'), s.n, +t.getAttribute('data-v'), s.n + ' ' + s.name + ' ' + t.textContent);
  };
  ACT.ab = function (t) { sceneSet(S.view, 0, +t.getAttribute('data-v'), '앰프 ' + t.textContent); };
  function keyOf(t) { var r = t.closest('[data-k]'); return r && r.getAttribute('data-k'); }
  function stepKey(t, dir) { var c = S.cur, k = keyOf(t), m = c && k && c.meta[k]; if (m) { if (c.px) c.px[k] = 1; preRead(k); send(k, step(m, c.v[k], dir), true, false, true); } }
  // v0.30.0 (plan v0.30.0 P2 1) −/+, an on/off button and a dial's turn count from the value on the screen, and the unit's
  // own knob, a footswitch or a Scene may have changed it since. preRead(k), called right before such a value is sent:
  // when the block was read more than GATE_MS ago the block is read first (one GET for all keys pressed meanwhile), the
  // value waits in its queue entry (o.timer -2: pump does not send it, 저장 and 닫기 see it; -1 is Scene 음량's own hold, and
  // a tap there on the same key takes the value over with its own reads). The key read as the screen had it (near): the
  // value goes out; read different: it does not, and the rig is read (gate): another rig on the unit (its own values, its
  // own model in the slot) is said and read as after any rig change; the same rig: the rows take what was read, the line
  // says the unit's value and the next press counts from there. No answer: nothing is sent, writing stops as after a
  // rig read that failed (gate), and the screen is read again by itself (rtNext). A typed number, a choice and the slider
  // carry the whole value: not read first; nor a key whose own value waits, is on the way or went out less than GATE_MS
  // ago.
  // PRE: the read on the way { s, ld, rig, was: { key: the value on the screen before the press }, typ: the block's model
  // then, v: the values the sheet showed (S.cur.v) } or null; an entry waits for the read it names (o.pre)
  var PRE = null;
  function preOld(c, k) {
    var o = S.q[c.s.path + '|' + k];
    return !(o && (o.busy || o.timer || o.next !== null || Date.now() - o.at < GATE_MS)) && !(Date.now() - c.at < GATE_MS);
  }
  function preRead(k) {
    var c = S.cur, id, p, o;
    if (!c || !canWrite() || S.busy) return;
    id = c.s.path + '|' + k;
    // the last value sent is not what the screen shows any more (the unit's own change, read since): the same value
    // entered again is a new one (send leaves out a release at the value sent last)
    o = S.q[id];
    if (o && !o.busy && !o.timer && o.next === null && o.sent !== c.v[k]) o.sent = null;
    if (!preOld(c, k)) return;
    if (!S.q[id]) S.q[id] = { busy: false, next: null, sent: null, at: 0, rel: false, seq: 0, timer: 0, drag: false, rig: null, ld: 0, gating: false, gone: false, n: 0, path: c.s.path };
    S.q[id].timer = -2;
    if (PRE && PRE.s.path === c.s.path && PRE.ld === S.ld) { PRE.was[k] = c.v[k]; S.q[id].pre = PRE; return; }
    p = PRE = { s: c.s, ld: S.ld, rig: rigKey(S.rigs), was: {}, typ: c.v.Type, v: c.v };
    p.was[k] = c.v[k];
    S.q[id].pre = p;
    function no(e) { preNo(p, e); }
    api.get(c.s.path).then(function (r) {
      if (!preMoved(p, r)) return preGot(p, r);
      return gate(false, p.rig).then(function () { preGot(p, r); }, no);
    }, function (e) {
      // closed meanwhile, or a read of the screen started since: that one decides
      if (S.shown && p.ld !== S.ld) { preNo(p, null); return older().then(null, wrote); }
      if (S.shown && e && e.status === 404) return gate(false, p.rig).then(function () { no(e); }, no);
      if (S.shown) { S.gateAt = 0; S.stale = true; relock(); }
      no(e);
    });
  }
  // the queue entry of key k while it waits for the read p (null: sent, dropped, or waiting for another read)
  function preEnt(p, k) { var o = S.q[p.s.path + '|' + k]; return o && o.timer === -2 && o.pre === p ? o : null; }
  // another model in the slot: other keys, other curves; no value entered on the one before goes to it
  function preTyp(p, r) { return p.typ != null && Object.prototype.hasOwnProperty.call(r, 'Type') && r.Type !== p.typ; }
  function preSame(p, k, r) { return Object.prototype.hasOwnProperty.call(r, k) && near(metaOf(p.s, k), p.was[k], r[k]); }
  // a value waiting for the read p does not go out as it is: another model, or its key read different or not at all
  function preMoved(p, r) {
    var k, ok = !!r && typeof r === 'object';
    for (k in p.was) if (p.was.hasOwnProperty(k) && preEnt(p, k) && (!ok || preTyp(p, r) || !preSame(p, k, r))) return true;
    return false;
  }
  // nothing that waited for the read p goes out: the rows show what they did (a sheet drawn from a newer read keeps its
  // own), a finger still on a dial of it sends nothing more, and the line says why (e null: said elsewhere)
  function preNo(p, e) {
    var k, d = KN.drag;
    for (k in p.was) {
      if (!p.was.hasOwnProperty(k)) continue;
      if (d && d.path === p.s.path && d.k === k) d.stop = true;
      preDrop(p, k, S.cur && S.cur.v === p.v ? p.was[k] : undefined);
    }
    if (PRE === p) PRE = null;
    if (!S.shown || !e) return;
    wrote(e);
    // no answer: the screen is read again by itself, as after a read of it that got none (rtNext); once, when the reads
    // of two blocks got none
    if (e.status === 0 && S.stale && !RT.t && !RT.n) rtNext(e);
  }
  // the value of key k held for the read p is not sent; its row shows v (undefined: left as it is), a finger still on its
  // dial sends nothing more
  function preDrop(p, k, v) {
    var o = preEnt(p, k), d = KN.drag;
    if (!o) return false;
    o.timer = 0;
    o.next = null;
    o.sent = null;
    o.rel = false;
    unStop(p.s, k);
    S.wf++;
    if (d && d.path === p.s.path && d.k === k) d.stop = true;
    if (v !== undefined && S.cur && S.cur.s.path === p.s.path) showVal(k, v);
    return true;
  }
  // the block read before the press goes out (r), of the rig the press was made on: each value waiting for it goes or not
  function preGot(p, r) {
    var c = S.cur && S.cur.s.path === p.s.path ? S.cur : null, own = Object.prototype.hasOwnProperty, ok = !!r && typeof r === 'object', l = [], k, o, typ = ok && preTyp(p, r);
    if (PRE === p) PRE = null;
    for (k in p.was) {
      if (!own.call(p.was, k) || !(o = preEnt(p, k))) continue;
      if (ok && !typ && preSame(p, k, r)) { o.timer = 0; pump(p.s, k, o); }
      else if (preDrop(p, k, ok && own.call(r, k) ? r[k] : p.was[k])) l.push(typ ? '' : (k === 'On' ? '' : k + ' ') + (ok && own.call(r, k) ? '기기 값이 ' + toWord(shown(metaOf(p.s, k), r[k])) + ' 바뀌어 있음' : '값을 못 읽음'));
    }
    // the whole block was read: every row but one with a value of its own on the way takes it, and it counts as the read
    if (c && ok && !typ) {
      for (k in r) {
        if (!own.call(r, k) || !(c.meta[k] || k === 'On')) continue;
        o = S.q[p.s.path + '|' + k];
        if (!(o && (o.busy || o.timer || o.next !== null))) { if (r[k] !== c.v[k]) showVal(k, r[k]); }
      }
      c.at = Date.now();
    }
    if (typ) { delete S.meta[p.s.path]; if (c) openSlot(p.s.n, true); }
    if (!l.length) return;
    status();
    say(typ ? '모델이 기기에서 바뀌어 있음 · 안 보냄' + (c ? ' · 다시 읽음' : '') : l.join(', ') + ' · 안 보냄 · 다시 누르면 이 값에서');
  }
  // a value with 으로 or 로 after it, by its last sound (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔; a word in Hangul by its final)
  function toWord(t) {
    var c = t.charCodeAt(t.length - 1), f = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : /[036]$/.test(t) ? 1 : 0;
    return t + (f && f !== 8 ? '으로' : '로');
  }

  // ---- [T1] Scene 맞추기·복사·자리 바꾸기 (T1 only): sceneBatch rowAll sceneCopy sceneSwap abAll; ACT.cellAll, VIEW.sceneCopy, VIEW.sceneNow, VIEW.blockAll
  // v0.25.0 T1 (plan v0.25.0 A 묶음 쓰기, D T1): many scene keys as one action through the scene write path there is
  // (fresh, gate, api.fs and its allow-list fsOk), no new kind of write. Only Scene<n>_<i>_Mode and SceneDoubleSwitch<n>
  // of one-state scenes; never UserFootSwitchText (names), ModeNew, colours or Scene<n>Slot<k>Preset (preset recall).
  // sceneBatch(words, plan, opt): S.busy while it runs (저장, value writes, other scene and chain writes do not go out),
  // the chain, the FootSwitch and then the rig read again (a chain that changed since the screen: nothing sent, read
  // again); plan(fs, c) gives the keys from that read: { items: [{ key, v, slot (0 = amp side), what }], skip: [words] }
  // or { no: why }. A key already at its value is not sent; the others go one per request, each after a rig read of the
  // rig the batch started on (gate). v0.25.0 review: before each key a newer read of the screen (S.ld moved) or 리모컨
  // 닫기 (S.off) stops it, and the chain is read again every 3 keys and before the read-back: a block moved on the unit
  // stops it ('<n>개 보낸 뒤 멈춤 · 칸이 바뀜'); the bottom bar says '보내는 중 i/N'. The first failure, a rig change
  // or a newer read stops it ('<n>개 보낸 뒤 멈춤', the screen read again); at the end the FootSwitch is read back and
  // every key compared ('<n>개 가운데 <m>개 맞음', or '읽은 값 다름' with the keys). opt.stop({sent, todo, items, put, e,
  // rk}) on a stop gives words for the end of the line; opt.end({ok, read, items, rk}) when it ran to the end (ok: every
  // key read back as sent; read false: the read-back failed) gives them too. v0.25.1 (S06): keys read back different, not
  // read back, or sent before a stop (and one on the way that timed out) hold the next 저장 (hdPut), unless opt.own (a
  // swap keeps its own hold, SW.pend); a key read back as sent is no longer the question (hdOk). v0.30.0: a stop after a
  // key went out with keys left keeps the run (CP.pend) and the line names the keys left; opt.was (a copy: what it was
  // about), opt.abs (its short names); opt.go: the kept run this one finishes (cpRest). One that ran to the end frees it.
  // v0.32.0: 멈춤 (S.halt) stops it before the next key ('멈춤 누름'), a stop as any other
  function sceneBatch(words, plan, opt) {
    var name = S.rigs && S.rigs.loadedName, k0 = rigKey(S.rigs), ld0 = S.ld, off0 = S.off, sl0 = null, c0 = null, items = [], todo = [], skip = [], sent = 0, out = false, nope = 0, put = false;
    if (S.busy || !canWrite() || !S.scn || !S.scn.ok) return;
    opt = opt || {};
    if (!opt.own && !opt.go && cpFirst(words)) return;
    S.busy = true;
    S.job = words;
    status('읽는 중 · ' + words);
    going('읽는 중', words);
    function bad(m) { var x = new Error(m); x.status = -1; return x; }
    function hk(it, st, got) { return { key: it.key, v: it.v, slot: it.slot, what: it.what, st: st, got: got }; }
    function live() {
      var x;
      if (S.off !== off0) throw bad('closed');
      if (S.ld !== ld0) { x = lockErr(); x.old = true; throw x; }
    }
    // the chain as the batch read it, slot by slot (a block moved, put in or taken out on the unit since: 'moved')
    function chain() {
      return api.get('/Evil/Engine/Patch/Chain').then(function (c) {
        if (!chainRead(c) || !sameSl(slotsOf(c), sl0)) throw bad('moved');
      });
    }
    // one key after a rig read; the line says how far it is ('… 중' first: not a result for the log)
    function next(i) {
      live();
      if (i >= todo.length) return sent ? chain() : null;
      if (S.halt) throw bad('user');
      status('보내는 중 · ' + (i + 1) + '/' + todo.length + ' · ' + words);
      going('보내는 중', (i + 1) + '/' + todo.length + ' · ' + words);
      return Promise.resolve(i && i % 3 === 0 ? chain() : null).then(function () {
        live();
        return gate(false, k0);
      }).then(function () {
        var b = {};
        live();
        if (S.halt) throw bad('user');
        b[todo[i].key] = todo[i].v;
        put = true;
        if (i === todo.length - 1) jobLast();
        return api.fs(b);
      }).then(function () {
        put = false;
        sent++;
        // the device took it: the reminder to save holds even if a read after it fails
        S.sdirty = name;
        return next(i + 1);
      });
    }
    track(fresh(name, true).then(function (f) {
      var c = scenesOf(f.fs, f.sl), p, i, b;
      if (!c || !c.ok) throw bad('scene');
      if (keep(f.sl)) throw bad('slot');
      sl0 = f.sl;
      c0 = c;
      S.fs = f.fs;
      S.scn = c;
      p = plan(f.fs, c) || { no: '보낼 키 없음' };
      if (p.no) throw sayErr(p.no);
      items = p.items;
      skip = p.skip || [];
      for (i = 0; i < items.length; i++) {
        b = {};
        b[items[i].key] = items[i].v;
        if (!opt.own) items[i].from = cpSt(f.fs[items[i].key]);
        if (f.fs[items[i].key] === items[i].v) continue;
        if (fsOk(b)) todo.push(items[i]);
        else nope++;
      }
      return next(0);
    })).then(function () {
      out = true;
      return sent ? api.get(FS) : S.fs;
    }).then(function (fs) {
      var i, got, m = 0, diff = [], held = [], tail;
      S.busy = false;
      S.job = '';
      // v0.28.0 (ruling 11): the run ended: the box of a 복사 or 자리 바꾸기 goes before the sheet is drawn again
      S.cpn = null;
      if (!fs || typeof fs !== 'object') return unread();
      S.fs = fs;
      S.scn = scenesOf(S.fs, S.slots);
      for (i = 0; i < items.length; i++) {
        got = fs[items[i].key];
        if (got === items[i].v) { m++; hdOk(k0, items[i].key); continue; }
        diff.push(items[i].what + ' ' + stateName(items[i].slot, items[i].v) + ' 보냄, 읽음 ' + stateName(items[i].slot, got));
        held.push(hk(items[i], fs.hasOwnProperty(items[i].key) ? 'diff' : 'lost', got));
      }
      if (!opt.own) { hdPut(k0, held); freed(); }
      tail = opt.end ? opt.end({ ok: !held.length, read: true, items: items, rk: k0 }) || '' : '';
      relock();
      say(words + ': ' + (sent ? sent + '개 보냄' : '이미 같음 · 보낸 것 없음') + (nope ? ' · 쓸 수 없는 키 ' + nope + '개 안 보냄' : '') +
        (diff.length ? ' · 읽은 값 다름 (' + diff.slice(0, 3).join(' · ') + (diff.length > 3 ? ' 외 ' + (diff.length - 3) + '개' : '') + ')' : '') +
        (sent || diff.length ? ' · ' + items.length + '개 가운데 ' + m + '개 맞음' : '') + (skip.length ? ' · ' + skip.join(' · ') : '') + tail);
    }, function (e) {
      S.busy = false;
      S.job = '';
      // v0.28.0: stopped, refused or closed: the box goes too
      S.cpn = null;
      if (out) return unread();
      stop(e);
    });
    function unread() {
      var l = [], i, tail;
      for (i = 0; i < sent; i++) l.push(hk(todo[i], 'lost'));
      if (!opt.own) { hdPut(k0, l); freed(); }
      tail = opt.end ? opt.end({ ok: false, read: false, items: items, rk: k0 }) || '' : '';
      relock();
      say(words + ': ' + sent + '개 보냄 · 확인 읽기 실패 (다시 읽기)' + tail);
    }
    // v0.30.0 it ran to the end: nothing of it, or of the stopped one it finished, is left (a key read back different or
    // not read back is hdPut's)
    function freed() { if (CP.pend && (CP.pend === opt.go || (CP.pend.words === words && sameRig(CP.pend.rig, k0)))) CP.pend = null; }
    // stopped after a key went out (or timed out: it may have) with keys left: kept, a run finished by 이어서 as it was
    function half(n) {
      var p = opt.go || null, i, l = [], w;
      if (!n || todo.length <= sent) return;
      if (!p) {
        w = opt.was || { base: c0.base, ns: cpNs(c0), l: [] };
        for (i = 0; i < items.length; i++) l.push({ key: items[i].key, v: items[i].v, from: items[i].from, slot: items[i].slot, what: items[i].what });
        p = { rig: k0, words: words, abs: opt.abs || words, copy: !!opt.abs, items: l, sl: [], was: w };
        for (i = 0; i < 14; i++) p.sl.push(swSl(sl0[i]));
      }
      p.fs = S.fs;
      p.out = {};
      for (i = 0; i < sent; i++) p.out[todo[i].key] = 1;
      p.seen = false;
      CP.pend = p;
    }
    // the words for the end of a stop's line, when it is said: the keys left as the screen has them then ('' when a read
    // since shows nothing half done, or another rig); at(): where 이어서 and 지금대로 are, while a sheet without the box
    // (a block's) is open. It comes before the reason: 방금 shows two lines and the end of a longer one is cut off.
    // v0.32.0: with no sheet open the chip 확인할 것 n (or the box on 편집) is in sight and says it
    function kept() { var p = opt.own ? null : cpPend(); return p && (p === opt.go || p.words === words) ? p : null; }
    function at() { var p = kept(); return p && S.sheet && !cpHere(p) ? ' · 이어서·지금대로: 편집 탭 확인할 것' : ''; }
    function rest() { var p = kept(); return p ? ' · ' + cpSay(p) + (cpHere(p) ? ' · 이어서 또는 지금대로' : '') : ''; }
    function stop(e) {
      var pre = words + ': ' + (sent ? sent + '개 보낸 뒤 멈춤' : '보내기 전에 멈춤'), tail, l = [], i, n = sent + (put && e && e.status === 0 ? 1 : 0);
      S.wf++;
      // a key whose write timed out may still have reached the device
      if (put && e && e.status === 0 && S.rigs && S.rigs.loadedName === name) S.sdirty = name;
      // the keys that went out were not read back yet: the read of the screen after the stop checks them (hdList)
      for (i = 0; i < n && i < todo.length; i++) l.push(hk(todo[i], 'lost'));
      if (!opt.own) { hdPut(k0, l); half(n); }
      tail = opt.stop ? opt.stop({ sent: sent, todo: todo, items: items, put: put, e: e, rk: k0 }) || '' : '';
      if (!sent && e && (e.message === 'slot' || e.message === 'scene')) {
        load().then(function (ok) { if (ok) status(words + ': ' + (e.message === 'slot' ? '칸이' : 'Scene 스위치가') + ' 바뀌어 쓰지 않음 · 다시 읽음'); });
        return;
      }
      // v0.29.0: the Scene of the open sheet is no Scene any more: the sheet closes, as after a read of the screen (load)
      if (!sent && e && e.say) { if (S.view && !sceneBy(S.view)) shut(); relock(); status(words + ': ' + e.message); return; }
      // closed: nothing more goes out; the screen is read when it opens again
      if (e && e.message === 'closed') { relock(); say(pre + at() + ' · 리모컨을 닫아 멈춤' + tail + rest()); return; }
      // another rig (name or id), or a read of the screen started meanwhile: that read is on the way and says so
      // (v0.30.0 final review: nothing went out and nothing is kept: that read's line stays under 방금, as after one cell: it
      // says which rig, and the values that may have gone into it; after the first key the stop line names the rig)
      if (e && e.changed && !sent && !tail) return;
      if (e && (e.changed || e.old)) { S.lp.then(function () { say(pre + (e.old ? ' · 새로 읽은 화면이 있어 멈춤' : ' · 기기의 Rig가 바뀜: ' + ((S.rigs || {}).loadedName || '(이름 없음)')) + at() + tail + rest()); }); return; }
      load().then(function (ok) {
        say(pre + at() + ' · ' + (!e ? '' : e.message === 'moved' ? '칸이 바뀜' : e.message === 'user' ? '멈춤 누름' : e.status === 0 ? '기기 응답 없음' : e.status > 0 ? '기기 응답 오류 ' + e.status : e.lock ? '쓰기 멈춤' : '허용 안 된 키') + (ok ? ' · 다시 읽음' : ' · 다시 읽기 실패') + tail + rest());
      });
    }
  }
  // a state as a stopped run keeps it: 0, 1, 2 or null for anything else
  function cpSt(v) { return v === 0 || v === 1 || v === 2 ? v : null; }
  // two chains name the same block in every slot (as keep compares them)
  function sameSl(a, b) {
    var i, same = !!a && !!b && a.length === b.length;
    for (i = 0; same && i < a.length; i++) same = a[i].name === b[i].name && !a[i].empty === !b[i].empty && !a[i].unknown === !b[i].unknown;
    return same;
  }
  // a preset the scene recalls in slot k ('' none): Scene<n>Slot<k>Preset is read, never written
  function presetOf(fs, n, k) { var p = fs['Scene' + n + 'Slot' + k + 'Preset']; return p == null || p === '' || /^no preset$/i.test(String(p)) ? '' : String(p); }
  // why scene y cannot take scene x's states ('' when it can): a two-state scene, or a preset recall that differs
  function cpWhy(fs, x, y) {
    var k;
    if (y.two) return y.short + ': 두 상태 Scene이라 받을 수 없음';
    for (k = 1; k <= 14; k++) if (presetOf(fs, x.n, k) !== presetOf(fs, y.n, k)) return y.short + ': 프리셋 불러오기가 달라 복사·자리 바꾸기 막음 (' + k + '번 칸)';
    return '';
  }
  function slotWord(i) { var s = S.slots[i - 1]; return i + ' ' + (!s || s.empty ? '빈 칸' : s.name); }
  // v0.29.0 (GPT review v0.10.0 A10): the question of a 복사 or 자리 바꾸기 covers the Scenes it names as the sheet showed
  // them. cpSnap(a, b) is that, taken at the press (b: a Scene's number or 'all'): the slot numbering, the numbers of all
  // Scenes for 'all', and of each Scene in it the name, whether it has two states and, when it has not, the amp side, the
  // 14 states and the 14 preset recalls (a two-state Scene is skipped and named, so its states do not count)
  function cpSnap(a, b) {
    var c = S.scn, o = { base: c.base, ns: b === 'all' ? cpNs(c) : null, l: [] }, i, k, x, y;
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      if (b !== 'all' && x.n !== a && x.n !== b) continue;
      y = { n: x.n, short: x.short, name: cpName(x), two: x.two, ab: S.fs['SceneDoubleSwitch' + x.n], m: [], pre: [] };
      for (k = 1; !x.two && k <= 14; k++) { y.m.push(modeAt(x.n, k)); y.pre.push(presetOf(S.fs, x.n, k)); }
      o.l.push(y);
    }
    return o;
  }
  function cpNs(c) { for (var i = 0, l = []; i < c.list.length; i++) l.push(c.list[i].n); return l.join(','); }
  function cpName(x) { return x.label.slice(x.short.length + 1); }
  // what of it differs in the batch's own read fs, c (made before the first key): '' or the words. Nothing is sent then.
  // v0.30.0: a Scene without its states (m null, the targets of a stopped copy) is compared without them; end: the words
  // for what to do next ('' none: cpRest says them first)
  function cpDiff(o, fs, c, end) {
    var gone = o.ns !== null && o.ns !== cpNs(c), i, k, x, y, w = ['', '', '', ''];
    // the first of each kind, in the order of the Scenes; the kinds are said in this order: name, states, keys, presets
    function say(j, m) { if (!w[j]) w[j] = x.short + ' ' + m; }
    for (i = 0; i < o.l.length && !gone; i++) {
      x = o.l[i];
      y = sceneBy(x.n, c);
      if (!y) { gone = true; break; }
      if (cpName(y) !== x.name) say(0, '이름이 기기에서 바뀜 (' + (x.name || '이름 없음') + ' → ' + (cpName(y) || '이름 없음') + ')');
      if (y.two !== x.two) say(1, '상태 수가 기기에서 바뀜');
      if (x.two) continue;
      if (x.m && fs['SceneDoubleSwitch' + x.n] !== x.ab) say(2, '켬·끔이 기기에서 바뀜 (앰프 A/B)');
      for (k = 1; k <= 14; k++) {
        if (x.m && fs['Scene' + x.n + '_' + (k - 1 + c.base) + '_Mode'] !== x.m[k - 1]) say(2, '켬·끔이 기기에서 바뀜 (' + slotWord(k) + ')');
        if (presetOf(fs, x.n, k) !== x.pre[k - 1]) say(3, '프리셋 불러오기가 기기에서 바뀜 (' + k + '번 칸)');
      }
    }
    k = gone ? 'Scene 스위치 구성이 기기에서 바뀜' : w[0] || w[1] || (o.base !== c.base ? 'Scene 칸 번호 기준이 바뀜' : '') || w[2] || w[3];
    return k ? k + (end == null ? ' · 안 보냄 · 다시 고르기' : end) : '';
  }
  // scene y's keys set to scene n's states: the 14 slot keys (empty slots too: a block put in later follows them) and
  // the amp side, where n holds a state and y has the key
  function cpKeys(fs, c, n, y) {
    var out = [], i, kf, kt, v;
    for (i = 0; i < 14; i++) {
      kf = 'Scene' + n + '_' + (i + c.base) + '_Mode';
      kt = 'Scene' + y.n + '_' + (i + c.base) + '_Mode';
      v = fs[kf];
      if ((v === 0 || v === 1 || v === 2) && fs.hasOwnProperty(kt)) out.push({ key: kt, v: v, slot: i + 1, what: y.short + ' ' + slotWord(i + 1) });
    }
    v = fs['SceneDoubleSwitch' + n];
    if ((v === 0 || v === 1 || v === 2) && fs.hasOwnProperty('SceneDoubleSwitch' + y.n)) out.push({ key: 'SceneDoubleSwitch' + y.n, v: v, slot: 0, what: y.short + ' 앰프' });
    return out;
  }
  // one slot (or, slot 0, the amp side) set to v in every one-state scene; two-state scenes are skipped and named
  function rowAll(slot, v) {
    var s = S.slots[slot - 1];
    if (!s || s.empty || s.unknown) return;
    sceneBatch('모든 Scene ' + slot + ' ' + s.name + ' ' + modeName(v), function (fs, c) { return rowKeys(fs, c, function (x) { return 'Scene' + x.n + '_' + (slot - 1 + c.base) + '_Mode'; }, slot, v); });
  }
  function abAll(v) {
    sceneBatch('모든 Scene 앰프 ' + stateName(0, v), function (fs, c) { return rowKeys(fs, c, function (x) { return 'SceneDoubleSwitch' + x.n; }, 0, v); });
  }
  function rowKeys(fs, c, keyOf, slot, v) {
    var out = [], two = [], none = [], i, x, k;
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      k = keyOf(x);
      if (x.two) two.push(x.short);
      else if (fs.hasOwnProperty(k)) out.push({ key: k, v: v, slot: slot, what: x.short + ' ' + (slot ? slotWord(slot) : '앰프') });
      else none.push(x.short);
    }
    if (!out.length) return { no: '바꿀 수 있는 Scene 없음' + (two.length ? ' (두 상태: ' + two.join(', ') + ')' : '') };
    return { items: out, skip: (two.length ? ['두 상태 Scene 건너뜀: ' + two.join(', ')] : []).concat(none.length ? [(slot ? '칸 키 없음: ' : '앰프 A/B 없음: ') + none.join(', ')] : []) };
  }
  // scene src's slot states and amp side to scene 'to' (a number) or to every other one-state scene ('all') whose preset
  // recall matches; the names, colours and presets stay
  function sceneCopy(src, to) {
    var a = sceneBy(src), b = to === 'all' ? null : sceneBy(to), words, was, vol;
    if (S.busy || !canWrite() || !a || a.two || (to !== 'all' && (!b || b.n === src))) return;
    words = a.label + ' → ' + (b ? b.label : '모든 Scene') + ' 복사';
    if (cpFirst(words)) return;
    was = cpSnap(src, to);
    // v0.38.0 the block of Scene 음량 of src goes along (it is 켬 there): the line says so, and 끔 is offered ([T2] gainCp)
    vol = gainPick(src);
    vol = vol && vol.ok ? vol.s : null;
    cpOn('copy', src, to);
    if (!asks([words, (b ? b.label : '모든 Scene') + '의 칸마다 켬·끔·그대로와 앰프 A/B를 덮어씀', '이름(스위치 글자)·색·프리셋 불러오기는 그대로', '저장해야 기기에 남음', holdWarn()])) return cpOff();
    sceneBatch(words, function (fs, c) {
      var x = sceneBy(src, c), out = [], skip = [], i, y, why, n = 0;
      // v0.29.0 (A10): what the question was about changed on the unit since: nothing is sent
      if ((why = cpDiff(was, fs, c))) return { no: why };
      if (!x || x.two) return { no: x ? '두 상태 Scene이 되어 복사 안 함' : 'Scene 스위치가 바뀌어 복사 안 함' };
      for (i = 0; i < c.list.length; i++) {
        y = c.list[i];
        if (y.n === src || (b && y.n !== b.n)) continue;
        why = cpWhy(fs, x, y);
        if (why) { skip.push(why); continue; }
        out = out.concat(cpKeys(fs, c, src, y));
        n++;
      }
      if (!n) return { no: skip.join(' · ') || '받을 Scene 없음' };
      return { items: out, skip: skip };
    }, { abs: a.short + ' → ' + (b ? b.short : '모든 Scene'), was: cpKept(was, src), end: function (r) {
      var l = [];
      if (!r.ok) return '';
      cuOn(r, words);
      if (!vol) return '';
      r.items.forEach(function (x) { if (x.slot === vol.n && x.v === 1) l.push(+/^Scene(\d)/.exec(x.key)[1]); });
      G.cp = l.length ? { rk: r.rk, slot: vol.n, path: vol.path, src: src, to: l } : null;
      return l.length ? ' · Scene 음량 ' + vol.n + ' ' + vol.name + '도 같이 켬' : '';
    } });
    // v0.28.0: a batch that did not start (its own checks) leaves no box
    if (!S.busy) cpOff();
  }
  // the snapshot of a copy as its stopped run keeps it: the source's states, not those of the Scenes that take them
  function cpKept(o, src) {
    var out = { base: o.base, ns: o.ns, l: [] }, i, x;
    for (i = 0; i < o.l.length; i++) {
      x = o.l[i];
      out.l.push({ n: x.n, short: x.short, name: x.name, two: x.two, ab: x.n === src ? x.ab : undefined, m: x.n === src ? x.m : null, pre: x.pre });
    }
    return out;
  }
  // v0.30.0 이어서 on a stopped 복사 or 모든 Scene run: the keys left, from the read sceneBatch makes; what the run was
  // about changed since: nothing is sent and the run stays kept
  function cpRest() {
    var p = cpPend();
    if (!p || S.busy || !canWrite()) return;
    // what to press before the reason: the end of a long line is cut off in 방금
    function no(w) { return { no: '안 보냄 · 지금대로 누른 뒤 ' + (p.copy ? '다시 복사' : '다시 맞추기') + ' · ' + w }; }
    sceneBatch(p.words + ' · 이어서', function (fs, c) {
      var out = [], i, it, x, why;
      if (CP.pend !== p) return { no: '멈춘 것이 없음' };
      for (i = 0; i < 14; i++) if (p.sl[i] !== swSl(S.slots[i])) return no((i + 1) + '번 칸의 블록이 바뀜');
      if ((why = cpDiff(p.was, fs, c, ''))) return no(why);
      for (i = 0; i < p.items.length; i++) {
        it = p.items[i];
        x = sceneBy(cpNum(it.key), c);
        if (!x || x.two) return no('Scene 스위치 구성이 기기에서 바뀜');
        if (fs[it.key] !== it.v && !cpFrom(it, fs[it.key])) return no(it.what + ' 값이 기기에서 바뀜 (' + stateName(it.slot, fs[it.key]) + ')');
        out.push({ key: it.key, v: it.v, slot: it.slot, what: it.what });
      }
      return { items: out };
    }, { go: p });
  }
  ACT.cpgo = function () { cpRest(); };
  // 지금대로: the unit keeps what it holds, the keys left are forgotten (no request)
  ACT.cpkeep = function () {
    var p = cpPend();
    if (!p || S.busy) return;
    CP.pend = null;
    relock();
    say(p.words + ': 지금대로 둠');
  };
  // two scenes trade their slot states and amp sides (both sides' keys, slot by slot); the switch names stay. v0.25.0
  // review: a swap that stops after a key went out keeps every pair with its value from before (SW.pend, for this rig):
  // the line names the keys left, both scenes' sheets offer 자리 바꾸기 이어서 / 처음대로 (swRest), and a plain swap of
  // the two waits until one of them ran to the end (a swap read from a half-swapped pair loses values). v0.25.1
  // (S01~S05, S10): a swap that ran to the end but read back different, or not read back, is kept the same way; 다시
  // 읽기 keeps it; 이어서 and 처음대로 free it only when every key read back as sent; 지금대로 forgets it (no request).
  // While it holds, the first 저장 or 새 이름으로 저장 press stops (swStop) and the next asks with it (swHeld). SW.pend:
  // { rig, n: [n1, n2], words, ab / abs (the two labels / short names), items [{ key, v, from, slot, what }], seen, lost
  // (not read back), fs (the FootSwitch read it was made from), chk }. v0.25.2 (GPT review v0.6.0 R1, R2): chk is what
  // the swap started from, plain data { sl: the 14 slots (swSl), base: the slot numbering of the scene keys, pre: [the
  // 14 preset recalls of n1, of n2] }; 이어서 and 처음대로 send nothing when the read they make differs (swChk). One
  // stopped swap at a time: while it holds no other pair is swapped, and a save the device confirmed clears it (swDone)
  var SW = { pend: null };
  // a slot as a stopped swap keeps it: the block's name, '' for an empty slot, '?' for one the remote cannot name
  function swSl(s) { return !s || s.unknown ? '?' : s.empty ? '' : String(s.name); }
  // why a stopped swap is not sent on from the read fs, c (the chain on screen is that read, S.slots): '' when the
  // slots, the slot numbering and both scenes' preset recalls are as when it started; a pend without a whole chk (one
  // kept from an older page, say) cannot be compared and is not sent either
  function swChk(p, fs, c) {
    var k = p.chk, t = ' · 안 보냄 · 지금대로 뒤에 새로', i, j, x;
    function strs(a) {
      var ok = Array.isArray(a) && a.length === 14;
      for (var m = 0; ok && m < 14; m++) ok = typeof a[m] === 'string';
      return ok;
    }
    if (!k || typeof k !== 'object' || !strs(k.sl) || !(k.base === 0 || k.base === 1) || !Array.isArray(k.pre) || k.pre.length !== 2 || !strs(k.pre[0]) || !strs(k.pre[1]))
      return '멈춘 자리 바꾸기를 다시 비교할 수 없음' + t;
    for (i = 0; i < 14; i++) if (k.sl[i] !== swSl(S.slots[i])) return (i + 1) + '번 칸의 블록이 바뀜' + t;
    if (k.base !== c.base) return 'Scene 칸 번호 기준이 바뀜' + t;
    for (j = 0; j < 2; j++) {
      x = sceneBy(p.n[j], c);
      for (i = 0; i < 14; i++) if (k.pre[j][i] !== presetOf(fs, p.n[j], i + 1)) return (x ? x.short : 'Scene ' + p.n[j]) + ' ' + (i + 1) + '번 칸의 프리셋 불러오기가 바뀜' + t;
    }
    return '';
  }
  // a save the device confirmed (core save, dirty false): the rig is kept as it is, so its stopped swap is done
  function swDone(k) { if (SW.pend && sameRig(SW.pend.rig, k)) SW.pend = null; }
  // the stopped swap of the rig on screen; a FootSwitch read newer than the one it was made from that shows every key at
  // its swapped value, or every key at its value from before, frees it (not while a write runs)
  function swPend() {
    var p = SW.pend, i, to = true, back = true;
    if (!p || !sameRig(S.rigs, p.rig)) return null;
    if (S.busy || !S.fs || S.fs === p.fs) return p;
    for (i = 0; i < p.items.length; i++) {
      if (S.fs[p.items[i].key] !== p.items[i].v) to = false;
      if (S.fs[p.items[i].key] !== p.items[i].from) back = false;
    }
    if (!to && !back) return p;
    SW.pend = null;
    return null;
  }
  // the keys of l not at their swapped value in the FootSwitch read now
  function swNot(l) {
    var out = [], i;
    for (i = 0; i < l.length; i++) if (!S.fs || S.fs[l[i].key] !== l[i].v) out.push(l[i]);
    return out;
  }
  function swWhere(p) { return p.lost && S.fs === p.fs ? '되읽기 못 함' : swKeys(swNot(p.items)); }
  function swStop() {
    var p = swPend();
    if (!p || p.seen) return '';
    p.seen = true;
    return '저장 안 함 · 멈춘 자리 바꾸기 ' + p.ab + ' · ' + swWhere(p) + ' · Scene 창의 이어서·처음대로·지금대로 · 이대로 저장하려면 저장 한 번 더';
  }
  function swHeld() { var p = swPend(); return p ? ' · 멈춘 자리 바꾸기를 이대로 저장: ' + p.abs : ''; }
  // '남은 키 <n>개: A2 앰프 A, …' (the first three with the value each still waits for)
  function swKeys(l) {
    var out = [], i;
    for (i = 0; i < l.length && i < 3; i++) out.push(l[i].what + ' ' + stateName(l[i].slot, l[i].v));
    return l.length ? '남은 키 ' + l.length + '개: ' + out.join(', ') + (l.length > 3 ? ' 외 ' + (l.length - 3) + '개' : '') : '남은 키 없음 · 이어서로 확인';
  }
  function swLeft(l) { return ' · ' + swKeys(l) + ' · Scene 창의 자리 바꾸기 이어서 또는 처음대로'; }
  function sceneSwap(n1, n2) {
    var a = sceneBy(n1), b = sceneBy(n2), p = swPend(), words, chk = null, was;
    if (S.busy || !canWrite() || !a || !b || a.two || b.two || n1 === n2) return;
    words = a.label + ' ↔ ' + b.label + ' 자리 바꾸기';
    // v0.25.2 (R2): one stopped swap at a time: a swap of any pair waits (its values from before would be lost)
    if (p) return status(words + ': 멈춘 자리 바꾸기 ' + p.abs + '부터 · 그 Scene 창의 이어서·처음대로·지금대로');
    // v0.30.0: a pair with a half-copied Scene in it would trade the half state away from its box
    if (cpFirst(words)) return;
    was = cpSnap(n1, n2);
    cpOn('swap', n1, n2);
    if (!asks([words, '두 Scene의 칸마다 켬·끔·그대로와 앰프 A/B를 맞바꿈', '스위치 글자(이름)·색은 그대로라 기기에서 바꿈', '저장해야 기기에 남음', holdWarn()])) return cpOff();
    sceneBatch(words, function (fs, c) {
      var x = sceneBy(n1, c), y = sceneBy(n2, c), out = [], i, ka, kb, va, vb, why;
      if ((why = cpDiff(was, fs, c))) return { no: why };
      if (!x || !y) return { no: 'Scene 스위치가 바뀌어 바꾸지 않음' };
      why = cpWhy(fs, x, y) || cpWhy(fs, y, x);
      if (why) return { no: why };
      // v0.25.2 (R1): what the swap starts from (this read: S.slots is its chain), kept with a stop (hold)
      chk = { sl: [], base: c.base, pre: [[], []] };
      for (i = 1; i <= 14; i++) {
        chk.sl.push(swSl(S.slots[i - 1]));
        chk.pre[0].push(presetOf(fs, n1, i));
        chk.pre[1].push(presetOf(fs, n2, i));
      }
      for (i = 0; i <= 14; i++) {
        ka = i < 14 ? 'Scene' + n1 + '_' + (i + c.base) + '_Mode' : 'SceneDoubleSwitch' + n1;
        kb = i < 14 ? 'Scene' + n2 + '_' + (i + c.base) + '_Mode' : 'SceneDoubleSwitch' + n2;
        va = fs[ka];
        vb = fs[kb];
        if (!(va === 0 || va === 1 || va === 2) || !(vb === 0 || vb === 1 || vb === 2)) continue;
        out.push({ key: ka, v: vb, from: va, slot: i < 14 ? i + 1 : 0, what: x.short + ' ' + (i < 14 ? slotWord(i + 1) : '앰프') });
        out.push({ key: kb, v: va, from: vb, slot: i < 14 ? i + 1 : 0, what: y.short + ' ' + (i < 14 ? slotWord(i + 1) : '앰프') });
      }
      return { items: out };
    }, { own: true, stop: function (x) {
      // a key on the way that timed out may have reached the device: kept too
      if (!x.sent && !(x.put && x.e && x.e.status === 0)) return '';
      hold(x.rk, x.items, false);
      return swLeft(x.todo.slice(x.sent));
    }, end: function (r) {
      // ran to the end, read back different or not read back: kept as a stop is
      if (r.ok) return '';
      hold(r.rk, r.items, !r.read);
      return r.read ? swLeft(swNot(r.items)) : ' · Scene 창의 자리 바꾸기 이어서 또는 처음대로';
    } });
    if (!S.busy) cpOff();
    function hold(rk, items, lost) { SW.pend = { rig: rk, n: [n1, n2], words: words, ab: a.label + ' ↔ ' + b.label, abs: a.short + ' ↔ ' + b.short, items: items, seen: false, lost: lost, fs: S.fs, chk: chk }; }
  }
  // the rest of a stopped swap (back false: every key to its swapped value) or the pair as it was (back true: every key
  // to its value from before), from the FootSwitch read now: a key holding neither value was changed on the unit, and
  // nothing is sent; done and read back as sent, the pair is free again. v0.25.2 (R1): first the read is compared with
  // what the swap started from (swChk: slots, slot numbering, preset recalls); a difference sends nothing and says it
  function swRest(back) {
    var p = swPend();
    if (!p || S.busy || !canWrite()) return;
    sceneBatch(p.words + (back ? ' · 처음대로' : ' · 이어서'), function (fs, c) {
      var out = [], i, it, v, x = sceneBy(p.n[0], c), y = sceneBy(p.n[1], c), why;
      if (SW.pend !== p) return { no: '멈춘 자리 바꾸기가 없음' };
      if (!x || !y || x.two || y.two) return { no: 'Scene 스위치가 바뀌어 안 보냄 · 지금대로 뒤에 새로' };
      if ((why = swChk(p, fs, c))) return { no: why };
      for (i = 0; i < p.items.length; i++) {
        it = p.items[i];
        v = fs[it.key];
        if (v !== it.v && v !== it.from) return { no: it.what + ' 값이 기기에서 바뀜 (' + stateName(it.slot, v) + ') · 지금대로 뒤에 새로' };
        out.push({ key: it.key, v: back ? it.from : it.v, slot: it.slot, what: it.what });
      }
      return { items: out };
    }, { own: true, stop: function (x) {
      if (SW.pend !== p) return '';
      p.seen = false;
      return swLeft(x.todo.slice(x.sent));
    }, end: function (r) {
      // the pair is free only when every key read back as sent (S05); otherwise it stays, from this read on
      if (SW.pend !== p) return '';
      if (r.ok) { SW.pend = null; return ''; }
      p.seen = false;
      p.lost = !r.read;
      p.fs = S.fs;
      return r.read ? swLeft(swNot(p.items)) : ' · Scene 창의 자리 바꾸기 이어서 또는 처음대로';
    } });
  }
  // the box of a stopped swap in the sheet of either scene: the keys not at their swapped value yet (or 되읽기 못 함),
  // 이어서, 처음대로, 지금대로. v0.25.2 (R1): a chain on screen that is not the one the swap started from says that
  // 이어서·처음대로 will not send (the press is what refuses: swChk)
  function swBox(p, d) {
    var k = p.chk, moved = false, i;
    for (i = 0; k && Array.isArray(k.sl) && i < 14; i++) if (k.sl[i] !== swSl(S.slots[i])) moved = true;
    return '<div class="sec" data-swp><h3>자리 바꾸기 멈춤 <span>' + esc(sceneBy(p.n[0]) ? sceneBy(p.n[0]).short : '') + ' ↔ ' + esc(sceneBy(p.n[1]) ? sceneBy(p.n[1]).short : '') + '</span></h3>' +
      '<p class="hint">' + esc(swWhere(p)) + '</p>' + (moved ? '<p class="hint">칸의 블록이 바뀜 · 이어서·처음대로는 안 보냄 · 지금대로</p>' : '') + '<div class="slots">' +
      '<button type="button" data-a="swgo" data-can="edit"' + d + '>자리 바꾸기 이어서</button><button type="button" data-a="swback" data-can="edit"' + d + '>처음대로</button>' +
      '<button type="button" data-a="swkeep" data-can="edit"' + d + '>지금대로</button></div>' +
      '<p class="hint">이어서: 남은 키를 보내 마침 · 처음대로: 보낸 키를 원래 값으로 · 지금대로: 기기 값을 두고 처음 값을 잊음</p></div>';
  }
  // the grid's cell under 모든 Scene: the row (or the amp row) takes the value this cell would take
  ACT.cellAll = function (t, p) { if (p.slot) rowAll(p.slot, p.v); else abAll(p.v); };
  ACT.rowall = function (t) { if (S.cur && S.cur.s) rowAll(S.cur.s.n, +t.getAttribute('data-v')); };
  ACT.sccopy = function (t) { var v = t.getAttribute('data-v'); sceneCopy(S.view, v === 'all' ? 'all' : +v); };
  // v0.29.0: to a section of the open sheet: its head right under the sheet's sticky head (or the sheet at its end), the
  // focus on its first button. No request, so it works while a write is on the way
  ACT.scgo = function (t) {
    var s = el.pn.querySelector(t.getAttribute('data-v') === 'swap' ? '[data-swap]' : '[data-copy]');
    if (!s) return;
    el.sh.scrollTop += s.getBoundingClientRect().top - el.hd.getBoundingClientRect().bottom;
    fGo(s.querySelector('button'));
  };
  ACT.scswap = function (t) { sceneSwap(S.view, +t.getAttribute('data-v')); };
  ACT.swgo = function () { swRest(false); };
  ACT.swback = function () { swRest(true); };
  // 지금대로: the unit keeps what it holds and the values from before are forgotten (no request; the plain swap of the
  // two is open again). v0.25.1: 다시 읽기 no longer forgets a stopped swap (S04)
  ACT.swkeep = function () {
    var p = swPend();
    if (!p || S.busy) return;
    if (!asks([p.words, '지금 기기 값대로 둠', '처음 값을 잊어 처음대로를 못 함'])) return;
    if (SW.pend === p) SW.pend = null;
    relock();
    say(p.words + ': 지금대로 둠');
  };
  // the block sheet's Scene 배정. v0.30.0 (plan v0.30.0 P3 1): a row per Scene of the rig in bank order (켬 · 끔 · 그대로:
  // ACT.sm, the write of a table cell), 모든 Scene 켬 / 끔 / 그대로 (the state every one-state scene shares is pressed) and
  // 지금 Scene에서만 켬 (blkOnly); a two-state Scene has its reason instead of buttons. A rig edit does not take keeps the
  // one line of states (sl, sceneLine)
  function bsHtml(s, sl) { return sl ? '<h3>Scene 배정</h3>' + (canDo('edit') ? VIEW.blockAll(s) : sl) : ''; }
  VIEW.blockAll = function (s) {
    var c = S.scn, one = 0, two = [], m = null, same = true, i, x, v, h = '', now = c && sceneBy(c.cur), on = [[1, '켬'], [2, '끔'], [0, '그대로']];
    if (!canDo('edit') || !c || !c.ok || !s || s.empty || s.unknown) return '';
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      v = modeAt(x.n, s.n);
      h += '<div class="row srow" data-bs="' + x.n + '"><div class="rl"><b>' + esc(x.label) + '</b>' + (now === x ? ' <em>지금</em>' : '') + '</div>' +
        (x.two ? '<span class="c two">' + (S.fs['SceneNumberOfStates' + x.n] === 2 ? '두 상태 · 기기에서' : '한 상태인지 확인 못 함') + '</span>' : seg('sm', v, on, true, x.label)) + '</div>';
      if (x.two) { two.push(x.short); continue; }
      if (!one++) m = v;
      else if (v !== m) same = false;
    }
    if (!one) return h + '<p class="hint">한 상태 Scene이 없어 모든 Scene 맞추기 없음 · 기기에서</p>';
    return h + '<div class="row srow" data-all><div class="rl"><b>모든 Scene</b><span class="gl">' + one + '개 Scene 한 번에</span></div>' + seg('rowall', same ? m : -1, on, true, '모든 Scene') + '</div>' +
      (two.length ? '<p class="hint">두 상태 Scene은 건너뜀: ' + two.join(', ') + '</p>' : '') +
      '<div class="slots bsx">' + (one > 1 && now && !now.two ? '<button type="button" data-a="bsnow" data-can="edit"' + (S.busy ? ' disabled' : '') + '>지금 Scene에서만 켬</button>' : '') + agBtn() + '</div>' +
      '<p class="hint">블록 값은 모든 Scene에 같이 바뀜</p>';
  };
  // v0.38.0 under the name of a block: the Scenes it is heard in ([T1] bsDraw keeps it right). What a Scene leaves as it was (그대로) depends on the Scene
  // before it, and one of two states on the press: those are named, not guessed
  function scHear(s) {
    var c = S.scn, on = [], off = 0, k = [], two = [], i, m, x, w;
    if (!c || !c.ok || !S.fs || !s || s.empty || s.unknown || !c.list.length) return '';
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      m = modeAt(x.n, s.n);
      if (x.two) two.push(x.short);
      else if (m === 1) on.push(x.short);
      else if (m === 2) off++;
      else k.push(x.short);
    }
    i = c.list.length;
    // (beside 저장 a phone has room for some 145 px of it: short where there is more to say, the sure part first)
    w = on.length === i && i > 1 ? '모든 Scene에서 들림' : on.length ? on.join('·') + (k.length || two.length ? ' 들림' : on.length === 1 && i > 1 ? '에서만 들림' : '에서 들림') : off === i ? '들리는 Scene 없음' : '';
    if (k.length) w += (w ? ' · ' : '') + (k.length === i && i > 1 ? '모든 Scene' : k.join('·')) + ' 그대로 있음';
    return w + (two.length ? (w ? ' · ' : '') + two.join('·') + ' 두 상태' : '');
  }
  function hrDraw(s) {
    var q = el.bt && el.bt.querySelector ? el.bt.querySelector('.hrd') : null, t = q ? scHear(s) : '';
    if (q && q.textContent !== t) { q.textContent = t; el.bt._h = ''; }
  }
  // the block of the open block sheet while its slot still holds it (null: a read showed another block there)
  function bsBlk() {
    var s = S.cur && S.cur.s, t = s && S.slots[s.n - 1];
    return t && !t.empty && !t.unknown && t.path === s.path ? t : null;
  }
  // the rows of the open block sheet as the FootSwitch was read last (the end of every drawGrid). bsF: the choice that had
  // the focus when it was pressed (a write turns it off, and an off button loses the focus): it gets it back once drawn
  var bsF = '';
  function bsSel(t) {
    var r = t.closest('[data-bs]'), v = t.getAttribute('data-v');
    return r ? '[data-bs="' + r.getAttribute('data-bs') + '"] [data-v="' + v + '"]' : '[data-a="' + t.getAttribute('data-a') + '"]' + (v ? '[data-v="' + v + '"]' : '');
  }
  function bsDraw() {
    var b = S.sheet === 'block' && el.pn && el.pn.querySelector ? el.pn.querySelector('#frr-bsc') : null, s = b && bsBlk(), a = root && root.activeElement;
    nbDraw();
    if (!s) return;
    hrDraw(s);
    // v0.32.1: a read of the screen draws the rows again with the focus still on one of them (a slow machine: right after the write)
    if (a && b.contains(a)) { bsF = bsSel(a); a = null; }
    b.innerHTML = bsHtml(s, sceneLine(s));
    if (S.busy || !bsF) return;
    if (!a || a === el.sh) fGo(b.querySelector(bsF));
    bsF = '';
  }
  // v0.30.0 지금 Scene에서만 켬: the block of the sheet 켬 in the Scene now and 끔 in every other one-state Scene (a two-state
  // one is skipped and named), one key a request and read back (sceneBatch). The button means the Scene the screen shows
  // as 지금: when the batch's own read shows another one nothing is sent, and the rows show that one
  function blkOnly() {
    var s = bsBlk(), x = S.scn && sceneBy(S.scn.cur), n = x && x.n;
    if (!s || !x || x.two) return;
    onlyIn(s, n, s.n + ' ' + s.name + ' ' + x.label + '에서만 켬', function (c) {
      var y = sceneBy(c.cur, c);
      return c.cur === n ? '' : (y ? 'Scene이 ' + y.short + '로 바뀜' : '지금 Scene 확인 못 함') + ' · 안 보냄 · 다시 누르기';
    });
  }
  // the block s 켬 in Scene n and 끔 in every other one-state Scene, as one run named w; no(c): why not, from the run's own read
  function onlyIn(s, n, w, no) {
    sceneBatch(w, function (fs, c) {
      var i, p, x = sceneBy(n, c), key = function (z) { return 'Scene' + z.n + '_' + (s.n - 1 + c.base) + '_Mode'; }, why = no ? no(c) : !x || x.two ? 'Scene 스위치가 바뀜 · 안 보냄' : '';
      if (why) return { no: why };
      p = rowKeys(fs, c, key, s.n, 2);
      for (i = 0; p.items && i < p.items.length; i++) if (p.items[i].key === key({ n: n })) p.items[i].v = 1;
      return p;
    }, { end: function (r) { return r.ok && agAt(n) ? ' · ' + HEARD : ''; } });
  }
  ACT.bsnow = function () { blkOnly(); };
  ACT.nbon = function () { var s = bsBlk(); if (s && nbHtml(s)) rowAll(s.n, 1); };
  // v0.28.0 (GPT review v0.9.0 U9 second line, plan v0.28.0 ruling 11): at 390x844 the scene sheet is 543 px for 1840 px
  // of content and 켬·끔 복사 · 자리 바꾸기 sit at its end, so from the press on a target until the run ends a box at
  // the top of the sheet names the two Scenes and what is written (VIEW.sceneNow) and the sheet is scrolled to it; the
  // run's end takes it away (sceneBatch) and the sheet stays at the top; 취소 puts the sheet back where it was. Display
  // only: the question and every request stay as they were. S.cpn: null or { kind: 'copy' | 'swap', a: the scene n,
  // b: the scene n or 'all', top: the sheet's scrollTop at the press, f: the pressed button as a selector }; the focus
  // stays in the sheet (the redraw takes the pressed button: the sheet holds it, and after 취소 the button again)
  S.cpn = null;
  function cpOn(kind, a, b) {
    var t = root && root.activeElement, mine = !!(el.sh && el.sh.contains && (!t || el.sh.contains(t))), k = t && t.getAttribute && t.getAttribute('data-a'), v = t && t.getAttribute && t.getAttribute('data-v');
    S.cpn = { kind: kind, a: a, b: b, top: el.sh ? el.sh.scrollTop : 0, f: k && v && /^\w+$/.test(k) && /^\w+$/.test(v) ? '[data-a="' + k + '"][data-v="' + v + '"]' : '' };
    drawScene();
    if (!el.sh) return;
    el.sh.scrollTop = 0;
    t = root && root.activeElement;
    if (mine && !(t && el.sh.contains(t))) fGo(el.sh);
  }
  function cpOff() {
    var p = S.cpn, t;
    S.cpn = null;
    if (!p) return;
    drawScene();
    if (!el.sh) return;
    el.sh.scrollTop = p.top;
    t = p.f && el.pn && el.pn.querySelector ? el.pn.querySelector(p.f) : null;
    if (t && root && root.activeElement === el.sh) fGo(t);
  }
  // the box: div.sec as the copy and swap sections are; no button, nothing to focus
  // v0.30.0: with none on the way, the box of a stopped 복사 or 모든 Scene run this Scene is in (cpBox)
  VIEW.sceneNow = function (s) {
    var p = S.cpn, sw = !!p && p.kind === 'swap', q;
    function nm(n) { var x = sceneBy(n); return x ? x.short : 'Scene ' + n; }
    if (!p) return s && canDo('edit') && (q = cpPend()) && cpOf(q, s.n) ? cpBox() : '';
    return '<div class="sec" data-cpnow="' + (sw ? 'swap' : 'copy') + '"><h3>' + (sw ? '자리 바꾸기' : '켬·끔 복사') + ' <span>' + esc(nm(p.a)) + (sw ? ' ↔ ' : ' → ') +
      (p.b === 'all' ? '모든 Scene' : esc(nm(p.b))) + '</span></h3><p class="hint">적용 범위: ' + (sw ? '두 Scene의' : '받을 Scene의') +
      ' 칸마다 켬·끔·그대로와 앰프 A/B · 이름(스위치 글자)·색·프리셋 불러오기는 그대로</p></div>';
  };
  // the scene sheet: 켬·끔 복사 (another scene, 모든 Scene) and 자리 바꾸기; a scene that cannot take them has no button
  // and says why. v0.25.2 (R2): while a swap is stopped no sheet offers a swap: the pair's sheets have its box, any
  // other scene's sheet says where it is (복사 and the cells stay)
  VIEW.sceneCopy = function (x) {
    var c = S.scn, cp = '', sw = '', no = [], n = 0, i, y, why, d = S.busy ? ' disabled' : '', p = swPend(), mate = 0;
    if (!canDo('edit') || !c || !c.ok || !x || x.two || c.list.length < 2) return '';
    if (p && p.n.indexOf(x.n) >= 0) mate = p.n[0] === x.n ? p.n[1] : p.n[0];
    for (i = 0; i < c.list.length; i++) {
      y = c.list[i];
      if (y.n === x.n) continue;
      why = cpWhy(S.fs, x, y);
      if (why) { no.push(why); continue; }
      n++;
      cp += '<button type="button" data-a="sccopy" data-v="' + y.n + '" data-can="edit"' + d + ' aria-label="' + esc(x.label + ' → ' + y.label + ' 복사') + '">' + esc(y.label) + '</button>';
      if (!p) sw += '<button type="button" data-a="scswap" data-v="' + y.n + '" data-can="edit"' + d + ' aria-label="' + esc(x.label + ' ↔ ' + y.label + ' 자리 바꾸기') + '">' + esc(y.label) + '</button>';
    }
    if (n > 1) cp += '<button type="button" data-a="sccopy" data-v="all" data-can="edit"' + d + ' aria-label="' + esc(x.label + ' → 모든 Scene 복사') + '">모든 Scene</button>';
    no = no.length ? '<p class="hint">' + esc(no.join(' · ')) + '</p>' : '';
    return (mate ? swBox(p, d) : '') + '<div class="sec" data-copy><h3>켬·끔 복사 <span>' + x.short + ' → 받을 Scene</span></h3>' + (cp ? '<div class="slots">' + cp + '</div>' +
      '<p class="hint">받을 Scene의 켬·끔·그대로와 앰프 A/B를 덮어씀 · 이름(스위치 글자)·색·프리셋 불러오기는 그대로</p>' : '') + no + '</div>' +
      (sw ? '<div class="sec" data-swap><h3>자리 바꾸기 <span>' + x.short + ' ↔</span></h3><div class="slots">' + sw + '</div>' +
        '<p class="hint">두 Scene의 켬·끔·그대로와 앰프 A/B를 맞바꿈 · 스위치 글자(이름)·색은 기기에서</p></div>' : '') +
      (p && !mate ? '<div class="sec"><p class="hint" data-swhold>멈춘 자리 바꾸기 ' + esc(p.abs) + '부터 · 그 Scene 창에서 이어서·처음대로·지금대로</p></div>' : '');
  };
  // ---- [T1] end

  // ---- [T2] Scene 음량 (T2 only): gainPick gainStep drawGain; VIEW.now, VIEW.sceneGain and their ACT names
  // Scene 음량 (plan v0.24.1 D, v0.25.0 T2): one dB key of a block only one scene turns on, stepped 1 dB on the device's
  // grid. The candidate comes from the live read alone (FootSwitch slot states, chain, object meta), never from a list:
  // the block is on in that scene and off in every other scene (그대로 nowhere in its row), no scene has two states, the
  // slot mapping was read, it sits after the last Amp or Cab, or a block that plays an amp or cab from a file (IR, a
  // clone, NAM: GFILE, v0.25.0 review; before it the level is drive), it is not a Volume (a pedal
  // may move it), an Amp or a Cab (A/B shared), no scene recalls a preset in its slot (the recall overwrites the value),
  // and its meta gives a key in dB on a linear curve with a step and a range, looked for in the order of GK. Blocks rank by
  // that key's place in GK, then by chain order. The number shown is the key as read from the unit: how much louder the
  // scene sounds is device check H-42. Writes go out as a block value does (S.q entry, pump, gate): one key, a TST rig.
  var GK = ['Gain', 'Level', 'Volume', 'OutGain', 'PostGain'], GAMP = /(^|\s)(amp|cab)(\s|\d|$)|^ir(\s|\(|$)/i, GVOL = /^volume(\s|$)/i, GTAP = 250,
    GFILE = /^(IR\b|.*Clone|NAM\b|Neural)/i;
  // an amp or a cab: a model block, or one that plays a file (clone, NAM, IR; T3's FILEB without C-Verb, a reverb)
  function gainAmp(t) { return GAMP.test(t || '') || GFILE.test(t || ''); }
  // G.rd: values read for a knob (path: {ld, r, stale: its block sheet was open}), G.fly / G.bad: reads on the way /
  // failed (path|m meta, path|v values: the read number of the screen), G.want: the value of the last tap per key until
  // it is read back (path|key: {n, s, k, m, v, o, rig, base, own}: base the value the first tap of this run of taps
  // stepped from, own the values this run sent; a run starts when no entry of the key is waiting), G.msg: a word for
  // scene n's knob ({t, ld}: 범위 끝, 읽은 값 다름, 안 보냄)
  var G = { rd: {}, fly: {}, bad: {}, want: {}, msg: {}, rest: 0 };
  // a key in dB on a linear curve with a step and a range
  function gainLin(m) {
    var g = +xo(m).grid || 0, L = m && lo(m), H = m && hi(m);
    return !!m && kind(m) === 'num' && /^db$/i.test(unit(m)) && algo(m) === 0 && g > 0 && L !== null && H !== null && L < H;
  }
  // ... whose step makes 1 dB in a whole number of steps (v0.25.1, GPT review v0.5.0 G01: a 3 dB grid would send 3 dB
  // for +1); the unit's Graphic EQ step is device check H-41 / H-42
  function gainDb(m) { var g = +xo(m).grid || 0; return gainLin(m) && g <= 1 && Math.abs(1 / g - Math.round(1 / g)) < 1e-6; }
  function gainKey(meta) {
    for (var i = 0; meta && i < GK.length; i++) if (meta[GK[i]] && gainDb(meta[GK[i]])) return GK[i];
    return null;
  }
  // the first key of GK in dB whose step does not make 1 dB (the reason when a block has no other)
  function gainOff(meta) {
    for (var i = 0; meta && i < GK.length; i++) if (meta[GK[i]] && gainLin(meta[GK[i]]) && !gainDb(meta[GK[i]])) return GK[i];
    return null;
  }
  // a scene that recalls a preset in this slot: read as [T1]'s presetOf does (any value but none, '' or No Preset; the
  // value's shape on the unit, text or number, is device check H-41)
  function gainRecall(n, slot) { return !!presetOf(S.fs, n, slot); }
  // a read for a knob, once per read of the screen: the block's meta (kept in S.meta, as a block sheet keeps it) or values
  function gainGet(s, w) {
    var id = s.path + '|' + w, ld = S.ld;
    if (G.fly[id] === ld) return;
    G.fly[id] = ld;
    (w === 'm' ? api.meta(s.path) : api.get(s.path)).then(function (r) {
      if (G.fly[id] === ld) delete G.fly[id];
      if (ld !== S.ld) return;
      if (w === 'm') S.meta[s.path] = r || {};
      else G.rd[s.path] = { ld: ld, r: r && typeof r === 'object' ? r : {} };
      delete G.bad[id];
      gainPaint();
    }, function () {
      if (G.fly[id] === ld) delete G.fly[id];
      if (ld !== S.ld) return;
      // values not read again after a block sheet: the old ones are not shown either (and not asked for again until a read)
      if (w === 'v') delete G.rd[s.path];
      G.bad[id] = ld;
      gainPaint();
    });
  }
  // the meta's keys (null: on the way, false: the read failed)
  function gainMeta(s) {
    var m = S.meta[s.path];
    if (m) return m.properties || m;
    if (G.bad[s.path + '|m'] === S.ld) return false;
    gainGet(s, 'm');
    return null;
  }
  // the block's values (null: on the way, false: the read failed); read again once its block sheet has closed
  function gainVal(s) {
    var r = G.rd[s.path];
    if (r && r.ld === S.ld && !(r.stale && S.sel !== s.n)) return r.r;
    if (r && r.stale) delete G.bad[s.path + '|v'];
    if (G.bad[s.path + '|v'] === S.ld) return false;
    gainGet(s, 'v');
    return null;
  }
  // a block sheet open on a block: its values may change there
  function gainSeen() { var s = S.sel && S.slots[S.sel - 1], r = s && G.rd[s.path]; if (r) r.stale = true; }
  // v0.38.0 what one press does about it (go): { put: the free slot a Graphic EQ would go into }, { use: a block that stands in the
  // chain and needs only its 켬 · 끔 } or { off: what a copy took along (G.cp) }; with the button the line says the reason a alone
  function gainNo(why, x, a, b, go) { return { ok: false, why: why, n: x.n, x: x, a: a, line: a + (b ? ' · ' + b : ''), go: go || null }; }
  // a Graphic EQ behind the amp (after slot end) that is nobody's yet: 켬 in no Scene but n at most, no preset recalled there, every dB
  // key but the knob's own at 0 (else it is a tone, and a Scene without it would lose it). null: none, { wait } while it is read
  function gainFree(n, end) {
    var c = S.scn, i, j, s, m, k, v, kk, ok, w = null;
    for (i = end; i < S.slots.length; i++) {
      s = S.slots[i];
      if (s.empty || s.unknown || !/^Graphic EQ( \d+)?$/.test(s.type)) continue;
      ok = true;
      for (j = 0; j < c.list.length; j++) if ((c.list[j].n !== n && modeAt(c.list[j].n, s.n) === 1) || gainRecall(c.list[j].n, s.n)) ok = false;
      if (!ok) continue;
      m = gainMeta(s);
      if (m === null) { w = { wait: true }; continue; }
      k = m ? gainKey(m) : null;
      v = k ? gainVal(s) : false;
      if (v === null) { w = { wait: true }; continue; }
      if (!v) continue;
      for (kk in m) if (m.hasOwnProperty(kk) && kk !== k && gainLin(m[kk]) && !(Math.abs(toDisp(m[kk], v[kk])) < 0.05)) ok = false;
      if (ok) return s;
    }
    return w;
  }
  // what a copy of Scene src took along: its volume block is 켬 in the Scenes to as well (null once that is not so any more)
  function gainCp() {
    var p = G.cp, s = p && S.slots[p.slot - 1];
    if (!p) return null;
    p.to = sameRig(S.rigs, p.rk) && s && s.path === p.path && modeAt(p.src, p.slot) === 1 ? p.to.filter(function (n) { var x = sceneBy(n); return x && !x.two && modeAt(n, p.slot) === 1; }) : [];
    if (!p.to.length) return (G.cp = null);
    return p;
  }
  // scene n's knob from the read on screen: {ok, s, k (the key), m (its meta), v (0~1 read)}, {wait} while a meta or a
  // value is read, or {ok: false, why, line}: why one of map, two, keep, preset, unit, none (plan v0.24.1 D) or read,
  // line the reason and what to do
  function gainPick(n) {
    var c = S.scn, x = sceneBy(n), i, j, s, y, m, b, r, v, kp, pr, on, two = [], near = [], end = 0, e = 0, pre = false, vol = false, wait = false, best = null, g;
    if (!x || !c || !S.fs) return null;
    if (!c.ok) return gainNo('map', x, String(c.why || 'Scene 칸 대응 확인 못 함').split(' · ')[0], '기기 화면에서 Scene을 확인하고 다시 읽기');
    for (i = 0; i < c.list.length; i++) if (c.list[i].two) two.push(c.list[i].short);
    if (two.length) return gainNo('two', x, '두 상태 Scene이 있음 (' + two.join('·') + ')', '상태마다 켬·끔이 달라 음량은 기기에서');
    for (i = 0; i < S.slots.length; i++) if (!S.slots[i].empty && gainAmp(S.slots[i].type)) end = S.slots[i].n;
    for (i = 0; i < S.slots.length && !e; i++) if (S.slots[i].empty && S.slots[i].n > end) e = S.slots[i].n;
    for (i = 0; i < S.slots.length; i++) {
      s = S.slots[i];
      if (s.empty || s.unknown || modeAt(n, s.n) !== 1) continue;
      kp = [];
      pr = [];
      on = false;
      for (j = 0; j < c.list.length; j++) {
        y = c.list[j];
        if (y.n !== n && modeAt(y.n, s.n) === 1) on = true;
        if (y.n !== n && modeAt(y.n, s.n) === 0) kp.push(y.short);
        if (gainRecall(y.n, s.n)) pr.push(y.short);
      }
      if (on) continue;
      if (s.n <= end || gainAmp(s.type) || GVOL.test(s.type)) {
        if (!kp.length && s.n > end && GVOL.test(s.type)) vol = true;
        else if (!kp.length) pre = true;
        continue;
      }
      m = gainMeta(s);
      if (m === null) wait = true;
      near.push({ s: s, kp: kp, pr: pr, m: m, k: m ? gainKey(m) : null, off: m ? gainOff(m) : null });
    }
    if (wait) return { wait: true, n: n, x: x };
    for (i = 0; i < near.length; i++) {
      b = near[i];
      if (b.k && !b.kp.length && !b.pr.length && (!best || GK.indexOf(b.k) < GK.indexOf(best.k))) best = b;
    }
    if (best) {
      r = gainVal(best.s);
      if (r === null) return { wait: true, n: n, x: x };
      v = r ? r[best.k] : null;
      if (num(v) === null) return gainNo('read', x, best.s.n + ' ' + best.s.name + ' 값을 못 읽음', '다시 읽기');
      return { ok: true, n: n, x: x, s: best.s, k: best.k, m: best.m[best.k], v: v };
    }
    // no knob: the reason of the block nearest to one (a dB key held back by 그대로 or a preset recall, a read that
    // failed, no dB key), else no block on in this scene only; what to do: a Graphic EQ on in this scene only after the amp
    if ((r = gainCp()) && (r.src === n || r.to.indexOf(n) >= 0)) {
      s = S.slots[r.slot - 1];
      return gainNo('copy', x, s.n + ' ' + s.name + '도 복사되어 ' + [sceneBy(r.src).short].concat(r.to.map(function (z) { return sceneBy(z).short; })).join('·') + '에서 켬', '', { off: r });
    }
    g = (e ? (end ? '앰프 뒤 빈 칸 ' : '빈 칸 ') + e + '에' : end ? 'Cab 뒤 빈 칸 없음 · 기기에서 Cab 뒤에' : '빈 칸 없음 · 기기에서') + ' Graphic EQ를 넣고 ' + x.short + '만 켬';
    e = e ? { put: e } : null;
    for (i = 0; i < near.length; i++) {
      b = near[i];
      if (b.k && b.kp.length) return gainNo('keep', x, b.s.n + ' ' + b.s.name + ' · ' + b.kp.join('·') + '에서 그대로', '편집 탭에서 ' + b.kp.join('·') + ' 칸을 끔으로 바꾸면 나옴', b.pr.length ? null : { use: b.s });
      if (b.k && b.pr.length) return gainNo('preset', x, b.s.n + ' ' + b.s.name + ' · ' + b.pr.join('·') + '에서 프리셋을 불러와 값이 덮임', '기기에서 그 프리셋 불러오기를 끄면 나옴');
    }
    for (i = 0; i < near.length; i++) if (near[i].m === false) return gainNo('read', x, near[i].s.n + ' ' + near[i].s.name + ' 값을 못 읽음', '다시 읽기');
    if (canDo('edit') && (s = gainFree(n, end))) {
      if (s.wait) return { wait: true, n: n, x: x };
      e = { use: s };
      g = s.n + ' ' + s.name + ' ' + x.short + '만 켬';
    }
    for (i = 0; i < near.length; i++) {
      b = near[i];
      if (!b.k && b.off) return gainNo('unit', x, b.s.n + ' ' + b.s.name + ' · ' + b.off + ' 눈금 ' + String(+xo(b.m[b.off]).grid) + ' dB라 ±1 dB 없음', g, e);
    }
    if (near.length) return gainNo('unit', x, near[0].s.n + ' ' + near[0].s.name + ' · dB 값 없음', g, e);
    return gainNo('none', x, x.short + '에서만 켬인 블록 없음' + (pre || vol ? ' (' + (pre ? '앰프와 그 앞' : '') + (pre && vol ? ', ' : '') + (vol ? 'Volume' : '') + '은 뺌)' : ''), g, e);
  }
  // a value of the key as the knob shows it: the device's unit, + in front of a gain above 0
  function gainText(m, v) { var t = rd(m, v), d = toDisp(m, v); return d !== null && d > (+xo(m).grid || 0) / 2 ? '+' + t : t; }
  function gainMsg(n) { var m = G.msg[n]; return m && m.ld === S.ld ? m.t : ''; }
  // ±1 dB from the value shown (the last tap's value until it is read back), on the device grid, stopped at the range
  // ends (a step cut short there says '범위 끝까지 +0.5 dB'). The value waits GTAP ms for more taps (rapid taps send the
  // last one), the FootSwitch, the block and the chain are read again (gainGo: the block still on in that scene only and
  // in its slot, a serial path, the value not moved on the unit), then it goes out as
  // a block value does: the key's S.q entry, pump (one request per key in flight, the newest wins), gate (a rig read, a
  // TST rig), and the read-back that 저장 waits for; the knob reads the block once more and shows that. v0.30.0 now: the
  // tap came from the 지금 bar, so it is for the Scene the unit plays (gainMoved). After such a tap was refused and the bar
  // shows the other Scene, the taps that follow at a tapping pace were meant for the Scene before: dropped, the line
  // stays, until 1 s after it was said and 0.6 s without a tap (G.rest)
  function gainStep(n, dir, now) {
    var p = gainPick(n), m, g, L, H, d0, d, v, want, end;
    if (now && Date.now() < G.rest) { G.rest = Math.max(G.rest, Date.now() + 600); return; }
    if (!p || !p.ok || !canWrite() || S.busy) return;
    m = p.m;
    g = +xo(m).grid;
    L = lo(m);
    H = hi(m);
    d0 = gainAt(p);
    if (d0 === null) return;
    want = gainGrid(d0 + dir, g);
    if (Math.abs(want - d0) < g / 2) want = gainGrid(d0 + dir * g, g);
    d = Math.min(H, Math.max(L, want));
    if (Math.abs(d - d0) < g / 2) { G.msg[n] = { t: '범위 끝', ld: S.ld }; return gainPaint(); }
    end = Math.abs(d - want) > g / 2 ? '범위 끝까지 ' + (dir > 0 ? '+' : '−') + gainGrid(Math.abs(d - d0), g).toFixed(decs(g)) + (unit(m) ? ' ' + unit(m) : '') : '';
    v = toNorm(m, d);
    if (v !== null) gainSet(n, p, v, end, now, false);
  }
  // a run of taps (or a drag) goes on while a value of the key waits (or is being read back) on this rig; else it starts here
  function gainRun(p) { var w = G.want[p.s.path + '|' + p.k]; return w && sameRig(w.rig, S.rigs) && w.own ? w : null; }
  // the dB shown for the knob p, on the device's grid (null: none)
  function gainAt(p) { var w = gainRun(p), d = toDisp(p.m, w ? w.v : p.v); return d === null ? null : gainGrid(d, +xo(p.m).grid); }
  // the value v (0~1) of the knob p of scene n waits for its turn (gainGo). drag: the first goes at once and no value starts the
  // wait again, so a finger that goes on is heard every GTAP ms and the newest value goes; the lift ends the wait (gainUp)
  function gainSet(n, p, v, end, now, drag) {
    var s = p.s, k = p.k, m = p.m, id = s.path + '|' + k, w = G.want[id], run = !!gainRun(p),
      o = S.q[id] || (S.q[id] = { busy: false, next: null, sent: null, at: 0, rel: false, seq: 0, timer: 0, drag: false, rig: null, ld: 0, gating: false, gone: false, n: 0, path: s.path });
    o.seq++;
    o.rel = true;
    o.say = false;
    o.next = v;
    o.drag = false;
    o.rig = rigKey(S.rigs);
    o.ld = S.ld;
    o.n = s.n;
    // a watch still waiting for this key's value goes on with the new one; one already reading the block does not
    G.want[id] = { id: id, n: n, x: p.x, s: s, k: k, m: m, v: v, o: o, rig: o.rig, end: end, now: !!now, watch: w && w.watch === 'poll' ? 'poll' : '',
      base: run ? w.base : p.v, own: run ? w.own : [], from: drag ? GD.from : run ? w.from : p.v };
    delete G.msg[n];
    if (S.cur && S.cur.s.path === s.path) showVal(k, v);
    // o.timer held (the wait, then -1 while the FootSwitch, the block and the chain are read): pump does not send it on
    // its own, 저장 waits for it
    if (o.timer !== -1 && !(drag && o.timer)) {
      if (o.timer) clearTimeout(o.timer);
      // the first value of a drag waits for nothing
      o.timer = setTimeout(function () { gainGo(id); }, drag && !GD.out ? 0 : GTAP);
      if (drag) GD.out = true;
    }
    gainPaint();
    gainWatch(id);
  }
  // v0.34.2 the number of a knob and the track under it (.gk) turn by a finger that moves sideways ([KN] trGo), by the rules of
  // −1 and +1: whole dB from the value shown, 0 is not passed over, the range's ends, the same reads before a value goes out.
  // While it is down the track is as wide as the box of the knob (.dr) and its width is the whole range. GD: the finger (id,
  // x0, y0), n and where (the knob's scene and box), key, d0 the dB it starts from, from the same as 0~1, w px of the range,
  // last, said (the line of a value read back while it is down), out (a value of it went on), on. It turns no
  // more once a value was not sent, the unit plays another Scene (the 지금 bar), or a write is on the way
  var GD = null;
  function gainDown(ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('.gk') : null, b = t && t.closest('[data-gain]'), p;
    if (GD && GD.on) gainUp({ pointerId: GD.id });
    GD = null;
    if (!b || !canWrite() || S.busy || (ev.pointerType === 'mouse' && ev.button > 0)) return;
    p = gainPick(+b.getAttribute('data-gain'));
    if (p && p.ok) GD = { id: ev.pointerId, x0: ev.clientX || 0, y0: ev.clientY || 0, n: p.n, where: b.getAttribute('data-gw'), key: p.s.path + '|' + p.k, d0: 0, from: null, w: 0, last: null, said: '', out: false, on: false };
  }
  // the knob of the finger as it stands now (null: it turns no more)
  function gainHeld() {
    var p = GD && gainPick(GD.n), now = GD && GD.where === 'now';
    return p && p.ok && p.s.path + '|' + p.k === GD.key && canWrite() && !S.busy && !(now && (Date.now() < G.rest || !S.scn || S.scn.cur !== GD.n)) ? p : null;
  }
  function gainMove(ev) {
    var d = GD, x = ev.clientX || 0, p, r, L, H, q, e;
    if (!d || ev.pointerId !== d.id) return;
    if (ev.pointerType === 'mouse' && ev.buttons === 0) return gainUp(ev);
    if (!d.on) {
      r = trGo(d, x, ev.clientY || 0);
      if (!r) return;
      p = r > 0 ? gainHeld() : null;
      if (!p || (d.d0 = gainAt(p)) === null) { GD = null; return; }
      d.on = true;
      d.last = d.d0;
      d.from = gainRun(p) ? gainRun(p).from : p.v;
      gainPaint();
      e = root.querySelector('[data-gw="' + d.where + '"] .gk');
      d.w = (e && e.querySelector('.kdi').getBoundingClientRect().width) || 1;
      try { e.setPointerCapture(d.id); } catch (z) { /* a pointer the page does not hold */ }
    }
    p = gainHeld();
    if (!p) return gainUp(ev);
    L = lo(p.m);
    H = hi(p.m);
    r = (x - d.x0) / d.w * (H - L);
    q = d.d0 + Math.round(r);
    if (L < 0 && H > 0 && Math.abs(q) < 0.5) q = 0;
    // past an end: the way back counts from here
    if (q > H || q < L) { q = q > H ? H : L; d.x0 = x - (q - d.d0) / (H - L) * d.w; }
    q = gainGrid(q, +xo(p.m).grid);
    if (Math.abs(q - d.last) < +xo(p.m).grid / 2) return;
    d.last = q;
    d.said = '';
    r = toNorm(p.m, q);
    if (r !== null) gainSet(d.n, p, r, '', d.where === 'now', true);
  }
  function gainUp(ev) {
    var d = GD, o;
    if (!d || ev.pointerId !== d.id) return;
    GD = null;
    if (!d.on) return;
    if (d.said) say(d.said);
    o = G.want[d.key] && G.want[d.key].o;
    if (o && o.timer && o.timer !== -1) { clearTimeout(o.timer); o.timer = setTimeout(function () { gainGo(d.key); }, 0); }
    gainPaint();
  }
  function gainHook() {
    if (G.hook || !root || !root.addEventListener) return;
    G.hook = true;
    root.addEventListener('pointerdown', gainDown);
    root.addEventListener('pointermove', gainMove);
    root.addEventListener('pointerup', gainUp);
    root.addEventListener('pointercancel', gainUp);
  }
  // the tapped value of key id goes out (pump) once three reads side by side (v0.25.1, GPT review v0.5.0 G02, G04) show
  // the chain's Routing serial S with the block still in its slot (gainPath), the FootSwitch with the block still on in
  // that scene only (gainStill), and the block's value of the key still the run's base or a value the run sent
  // (gainSame); else nothing is sent, the line says why, the screen takes that FootSwitch read (the grid and the knob
  // follow it) and the knob takes the block's values as read (a tap steps from them). No device lock holds between
  // these reads and the write (the API has none)
  function gainGo(id) {
    var w = G.want[id], o = w && w.o, ld = S.ld, rd = function (p) { return api.get(p).then(null, function () { return null; }); };
    if (!w || S.q[id] !== o || o.gone) { if (o && o.timer !== -1) o.timer = 0; return; }
    if (o.busy || o.gating) { o.timer = setTimeout(function () { gainGo(id); }, 50); return; }
    o.timer = -1;
    Promise.all([rd(FS), rd(w.s.path), rd('/Evil/Engine/Patch/Chain')]).then(function (a) {
      var fs = a[0], r = a[1], why, to, p, t0;
      o.timer = 0;
      if (o.gone || S.q[id] !== o) return;
      w = G.want[id] || w;
      to = gainMoved(fs, w);
      if (!to && !(why = gainPath(a[2], w) || gainStill(fs, w) || gainSame(r, w))) {
        if (o.next !== null && w.own) w.own.push(o.next);
        return pump(w.s, w.k, o);
      }
      if (GD && GD.key === id) gainUp({ pointerId: GD.id });
      // a value not sent: a 저장 waiting does not go after it (as wrote); a value of the key sent before is read back
      // (pump); the knob shows the block's values as read here (no second read), or reads the block again when that
      // read had no value of the key
      o.next = null;
      if (o.sent === null) o.rel = false;
      S.wf++;
      delete G.want[id];
      if (ld === S.ld && r && typeof r === 'object' && num(r[w.k]) !== null) G.rd[w.s.path] = { ld: ld, r: r };
      else delete G.rd[w.s.path];
      pump(w.s, w.k, o);
      if (fs && typeof fs === 'object' && ld === S.ld) {
        S.fs = fs;
        S.scn = scenesOf(fs, S.slots);
        drawGrid();
        if (S.view && S.sheet === 'scene') drawScene();
      }
      if (to) {
        // the bar shows that Scene now: a tap again is for its knob, once its block is read (2 s at most); no 다시
        // 누르기 when that Scene has none
        t0 = Date.now();
        G.rest = t0 + 1000;
        return (function told() {
          p = ld === S.ld ? gainPick(to.n) : null;
          if (p && p.wait && Date.now() - t0 < 2000) { setTimeout(told, 50); return; }
          G.rest = Date.now() + 1000;
          say('Scene이 ' + to.short + '로 바뀜 · 안 보냄' + (p && p.ok ? ' · 다시 누르기' : ''));
          gainPaint();
        })();
      }
      G.msg[w.n] = { t: '안 보냄 · ' + why, ld: S.ld };
      say(w.x.label + ' Scene 음량 안 보냄 · ' + why);
      gainPaint();
    });
  }
  // v0.30.0 (plan v0.30.0 P1 5) a tap from the 지금 bar: the Scene this FootSwitch read says the unit plays when it is
  // another than the bar showed (a press on the unit since), else null. A tap in a Scene sheet is for that Scene
  // whichever plays; no LastScene, or a switch that is no Scene, tells nothing (scenesOf: cur null)
  function gainMoved(fs, w) {
    var c = w.now && fs && typeof fs === 'object' ? scenesOf(fs, S.slots) : null;
    return c && c.cur && c.cur !== w.n ? sceneBy(c.cur, c) : null;
  }
  // why the block of a tapped value is no longer the knob of scene w.n in this FootSwitch read ('' it still is)
  function gainStill(fs, w) {
    var s = w.s, c, i, y, m;
    if (!fs || typeof fs !== 'object') return 'FootSwitch를 못 읽음 · 다시 읽기';
    c = scenesOf(fs, S.slots);
    if (!c || !c.ok || !sceneBy(w.n, c)) return 'Scene 칸 대응 확인 못 함 · 다시 읽기';
    for (i = 0; i < c.list.length; i++) {
      y = c.list[i];
      if (y.two) return y.short + ' 두 상태 Scene';
      m = fs['Scene' + y.n + '_' + (s.n - 1 + c.base) + '_Mode'];
      if (y.n === w.n ? m !== 1 : m !== 2) return s.n + ' ' + s.name + ' · ' + y.short + (y.n !== w.n && m === 1 ? '에서도 켬' : '에서 ' + modeName(m));
      if (presetOf(fs, y.n, s.n)) return s.n + ' ' + s.name + ' · ' + y.short + '에서 프리셋을 불러옴';
    }
    return '';
  }
  // why the chain as read now does not take the tapped value ('' it does): not read, a Routing other than serial S (what
  // 'after the last amp or cab' means on a parallel path is device check H-42), another block in the slot, or an amp or
  // a cab in a slot from the block's on (v0.25.2, GPT review v0.6.0 G1: counted as gainPick counts it for the screen, the
  // last slot whose block is not empty and gainAmp; a slot the remote cannot name is not counted there either). An
  // ordinary effect put in behind the block takes the value as before; which chains the unit allows is device check H-42
  function gainPath(c, w) {
    var t, sl, i, end = 0, miss = [], a, h = [];
    if (!c || typeof c !== 'object') return '경로를 못 읽음 · 다시 읽기';
    // v0.25.1 review: a chain answer without Routing (the unit's answer is not yet seen, H-42) is not taken as a parallel
    // path; a Routing that is there and is not S is (G04). v0.27.1 (GPT review v0.7.0 G2, plan v0.27.1 ruling 2): kept
    // as it is; no Routing key still sends
    if (c.Routing != null && c.Routing !== 'S') return '경로(Routing)가 직렬 S가 아님 (' + String(c.Routing) + ') · Scene 음량은 직렬 경로에서만';
    // v0.27.1 (G2): a chain answer that lacks a slot key (ModuleType1~14 neither a number nor a string) holds the tap: a
    // missing key is not an empty slot until H-42 shows the unit's answer. A number the block list does not have stays
    // as it is (a block the remote cannot name is not a missing answer). The slots are named in runs ('3, 9~14번')
    for (i = 1; i <= 14; i++) if (typeof c['ModuleType' + i] !== 'number' && typeof c['ModuleType' + i] !== 'string') miss.push(i);
    if (miss.length) {
      for (i = 0; i < miss.length; i = a + 1) {
        a = i;
        while (a + 1 < miss.length && miss[a + 1] === miss[a] + 1) a++;
        h.push(a > i ? miss[i] + '~' + miss[a] : String(miss[i]));
      }
      return '체인 응답에 칸이 빠짐 (' + h.join(', ') + '번) · Scene 음량 보류 · 다시 읽기';
    }
    sl = slotsOf(c);
    t = sl[w.s.n - 1];
    if (!t || t.path !== w.s.path) return '칸의 블록이 바뀜 · 다시 읽기';
    for (i = 0; i < sl.length; i++) if (!sl[i].empty && gainAmp(sl[i].type)) end = sl[i].n;
    return w.s.n <= end ? w.s.n + ' ' + w.s.name + ' 뒤 ' + end + '번 칸에 앰프·Cab이 들어옴 · Scene 음량은 마지막 앰프·Cab 뒤 블록만 · 다시 읽기' : '';
  }
  // why the block's value of the key as read now does not take the tapped value ('' it does): not read, or moved on the
  // unit (neither the run's base nor a value the run sent, in the key's unit within half its step)
  function gainSame(r, w) {
    var v = r && typeof r === 'object' ? r[w.k] : undefined, i, own = w.own || [];
    if (num(v) === null) return '값을 못 읽음 · 다시 읽기';
    if (w.base !== undefined && near(w.m, w.base, v)) return '';
    for (i = 0; i < own.length; i++) if (near(w.m, own[i], v)) return '';
    return '기기 값이 ' + gainText(w.m, v) + '로 바뀌어 있음 · 다시 누르면 이 값에서';
  }
  function gainGrid(d, g) { return parseFloat((Math.round(d / g) * g).toFixed(6)); }
  // after the last value of a key is out (or dropped: 닫기, another rig, a moved block), read the block: the knob shows
  // the dB read; a value other than the last tap's says 읽은 값 다름 (pump's read-back has stopped the next 저장 for it)
  function gainWatch(id) {
    var t0 = Date.now(), w0 = G.want[id];
    if (!w0 || w0.watch) return;
    w0.watch = 'poll';
    (function chk() {
      var w = G.want[id], o, ld, rk, m;
      if (!w) return;
      o = w.o;
      if (S.q[id] !== o) { delete G.want[id]; return gainPaint(); }
      if (o.busy || o.timer || o.gating || o.next !== null) {
        if (Date.now() - t0 < 30000) setTimeout(chk, 50);
        else w.watch = '';
        return;
      }
      w.watch = 'read';
      ld = S.ld;
      rk = rigKey(S.rigs);
      api.get(w.s.path).then(function (r) {
        var got = r && typeof r === 'object' ? r[w.k] : undefined, rd = G.rd[w.s.path];
        if (G.want[id] !== w) return;
        delete G.want[id];
        if (ld !== S.ld || !sameRig(S.rigs, rk)) return gainPaint();
        if (num(got) === null) G.msg[w.n] = { t: '되읽기에 값 없음 · 다시 읽기', ld: ld };
        else {
          if (rd && rd.ld === ld) rd.r[w.k] = got;
          if (near(w.m, w.v, got)) {
            // v0.30.0 (P1 7) from the value the run of taps started on to the value read: 'A3 LEAD 음량 +1.0 → 0.0 dB'
            unPut(w.s, w.k, w.m, w.from, got, true);
            m = w.x.label + ' 음량 ' + gainText(w.m, w.from).replace(/ dB$/i, '') + ' → ' + gainText(w.m, got) + (w.end ? ' · ' + w.end : '');
            // a finger still on it: its result is the one of the lift
            UN.say = m;
            if (GD && GD.on && GD.key === id) GD.said = m;
            else say(m);
            if (w.end) G.msg[w.n] = { t: w.end, ld: ld };
          } else G.msg[w.n] = { t: '읽은 값 다름 · 보냄 ' + gainText(w.m, w.v), ld: ld };
        }
        gainPaint();
      }, function () {
        if (G.want[id] !== w) return;
        delete G.want[id];
        if (ld === S.ld) G.msg[w.n] = { t: '되읽기 못 함 · 다시 읽기', ld: ld };
        gainPaint();
      });
    })();
  }
  // a knob: where 'now' (the main bar, its two cells of the bar's grid) or 'sheet' (the scene sheet). A candidate shows
  // −1, the dB, +1 and the line '8 Graphic EQ · Gain · A3에서만 켬' (in the sheet '부르면 들림' when it is not the scene
  // now); on a rig the remote may not write the buttons are off and carry why (the chip and the sheet say it on
  // screen, not said twice); no candidate: one line, why and
  // what to do (data-why). v0.31.0 (plan v0.31.0 R2): the line's parts, for the one-line box of a small height (CSS
  // v0.31.0): data-gd which block it is (there the knob's title), data-gf on its way (there the number is drawn in the
  // colour of a line, data-on), else what a value came to (always drawn). sig: the knob's shape; while it stays, a new value or word changes the text only (the button
  // under a thumb tapping again is not replaced)
  function gainParts(n, where) {
    var p = gainPick(n), sh = where === 'sheet', e = canDo('edit'), h = sh ? '<h3>Scene 음량</h3>' : '', w, msg, q;
    if (!p) return { sig: '', html: '' };
    if (p.wait) return { sig: 'wait', html: h + gainLine(sh, sh ? '' : 'Scene 음량', '읽는 중', ' data-wait="1"') };
    if (!p.ok) {
      q = e ? gainDo(p) : '';
      return { sig: 'no ' + p.why + ' ' + p.line, html: h + gainLine(sh, sh ? '' : 'Scene 음량 없음', q ? p.a : p.line, ' data-why="' + p.why + '"') + q };
    }
    w = G.want[p.s.path + '|' + p.k];
    msg = w ? '보내는 중' + (w.end ? ' · ' + w.end : '') : gainMsg(n);
    q = { sig: 'knob ' + p.s.n + ' ' + p.k + ' ' + e, val: gainText(p.m, w ? w.v : p.v), on: !!w, a: num(w ? w.v : p.v) || 0, dr: !!GD && GD.on && GD.n === n && GD.where === where };
    q.tip = p.s.n + ' ' + p.s.name + ' · ' + p.k + ' · ' + p.x.short + '에서만 켬';
    q.line = '<span data-gd>' + gainIn(sh ? '' : 'Scene 음량', q.tip + (sh && S.scn.cur !== n ? ' · 부르면 들림' : '') + (msg ? ' · ' : '')) + '</span>' + (w ? '<span data-gf>' + esc(msg) + '</span>' : esc(msg));
    q.html = h + '<div data-gs="' + p.s.n + '" data-gk="' + esc(p.k) + '"' + (sh ? ' style="margin-bottom:2px"' : ' title="' + esc(q.tip) + '"') + '>' + gainBtn(p, -1, e) +
      '<span class="gk' + (q.dr ? ' dr' : '') + '" style="--a:' + q.a + ';--c:' + (lo(p.m) < 0 && hi(p.m) > 0 ? toNorm(p.m, 0) : 0) + '"><output data-gv' + (q.on ? ' data-on' : '') + '>' + esc(q.val) + '</output><i class="kdi zero" aria-hidden="true"></i></span>' + gainBtn(p, 1, e) + '</div>' + gainP(sh, ' data-gi="1"', q.line) +
      (sh ? gainLine(sh, '', '숫자는 블록 값 · 들리는 크기 차이는 합주에서 확인', '') : '');
    return q;
  }
  // the number of the Graphic EQ that can still go in (the list's own second one where the first stands), -1 none
  function gainEq() {
    var l = S.types || [], t = 'Graphic EQ', i;
    if (typeAt(t, S.slots) && l.indexOf(t + ' 2') >= 0) t += ' 2';
    i = l.indexOf(t);
    return i < 0 || S.bad[t] || DENY.test(t) || twinWhy(t, S.slots) ? -1 : i;
  }
  // v0.38.0 the button that does what the line would say: the whole of it by one press ('' none)
  function gainDo(p) {
    var g = p.go, a = '', v = 0, w = '';
    if (!g) return '';
    if (g.off) { a = 'gainoff'; w = g.off.to.map(function (n) { return sceneBy(n).short; }).join('·') + '에서는 끔'; }
    else if (g.use) { a = 'gainuse'; v = g.use.n; w = v + ' ' + g.use.name + ' · ' + p.x.short + '만 켬'; }
    else if (g.put && gainEq() >= 0) { a = 'gainput'; v = g.put; w = v + '번 칸에 Graphic EQ 넣고 ' + p.x.short + '만 켬'; }
    return a && '<button type="button" class="wide ghost gnb" data-a="' + a + '" data-v="' + v + '" data-can="edit"' + (S.busy ? ' disabled' : '') + '>' + esc(w) + '</button>';
  }
  function gainOf(t) { var b = t.closest('[data-gain]'), p = b && !S.busy && canDo('edit') ? gainPick(+b.getAttribute('data-gain')) : null; return p && !p.ok && !p.wait && p.go ? p : null; }
  // a Graphic EQ into the free slot, then 켬 in this Scene and 끔 in the others. The unit may put a new block back to its defaults or
  // take it out again: the rest of the SETTLE_MS is waited out (with 멈춤 in reach), and the run reads the chain and the Rig itself before
  // its first key. What is left undone the line then offers as gainuse
  ACT.gainput = function (t) {
    var p = gainOf(t), i = gainEq(), n, w;
    if (!p || !p.go.put || i < 0) return;
    n = p.n;
    addBlock(p.go.put, i, function (s) {
      var k0 = rigKey(S.rigs), off0 = S.off;
      if (S.busy || !canDo('edit')) return;
      w = s.n + '번 칸에 ' + s.name + ' 넣고 ' + p.x.short + '만 켬';
      S.busy = true;
      S.job = w;
      going('기다리는 중', w);
      relock();
      wait(Math.max(0, hotFor(s.n))).then(function () {
        var h = S.halt, x = S.slots[s.n - 1], why;
        S.busy = false;
        S.job = '';
        // closed meanwhile (and maybe open again): nothing more goes out
        if (S.off !== off0) { if (S.shown) { relock(); lastLine(); } return; }
        why = h ? '멈춤 누름' : !sameRig(S.rigs, k0) ? 'Rig 바뀜' : !x || x.path !== s.path ? s.n + '번 칸이 바뀜' : !canDo('edit') ? whyNot('edit') : '';
        if (!why) { onlyIn(s, n, w); if (S.busy) return; why = '안 보냄'; }
        relock();
        say(s.n + '번 칸에 ' + s.name + ' 넣음 · 켬·끔 전에 멈춤 · ' + why);
      });
    });
  };
  ACT.gainuse = function (t) {
    var p = gainOf(t), s = p && p.go.use;
    if (s && s.n === +t.getAttribute('data-v')) onlyIn(s, p.n, s.n + ' ' + s.name + ' ' + p.x.label + '에서만 켬');
  };
  ACT.gainoff = function (t) {
    var p = gainOf(t), g = p && p.go.off, s = g && S.slots[g.slot - 1], l;
    if (!g) return;
    l = g.to.slice();
    sceneBatch(s.n + ' ' + s.name + ' ' + l.map(function (n) { return sceneBy(n).short; }).join('·') + '에서 끔', function (fs, c) {
      var key = function (z) { return 'Scene' + z + '_' + (s.n - 1 + c.base) + '_Mode'; }, x = sceneBy(g.src, c);
      if (!x || fs[key(g.src)] !== 1) return { no: '그 사이 바뀜 · 안 보냄' };
      l = l.filter(function (n) { x = sceneBy(n, c); return x && !x.two && fs[key(n)] === 1; });
      if (!l.length) return { no: '그 사이 바뀜 · 안 보냄' };
      return { items: l.map(function (n) { return { key: key(n), v: 2, slot: s.n, what: sceneBy(n, c).short + ' ' + slotWord(s.n) }; }) };
    }, { end: function (r) { return r.ok && l.some(agAt) ? ' · ' + HEARD : ''; } });
  };
  function gainLine(sh, b, t, a) { return gainP(sh, a, gainIn(b, t)); }
  function gainIn(b, t) { return (b ? '<b style="color:var(--text)">' + b + '</b> ' : '') + esc(t); }
  function gainP(sh, a, h) { return '<p' + a + ' class="' + (sh ? 'hint' : 'gp') + '">' + h + '</p>'; }
  function gainBtn(p, d, e) {
    return '<button type="button" data-a="gain" data-v="' + d + '" data-can="edit"' + (e && !S.busy ? '' : ' disabled') +
      ' aria-label="' + esc(p.x.short + ' ' + p.s.n + ' ' + p.s.name + ' ' + p.k + ' 1 dB ' + (d > 0 ? '올리기' : '내리기') + (e ? '' : ' · ' + whyNot('edit'))) + '"' +
      (e ? '' : ' title="' + esc(whyNot('edit')) + '" style="opacity:.45"') + '>' + (d > 0 ? '+1' : '−1') + '</button>';
  }
  // the knob of scene n in its box (VIEW.now, VIEW.sceneGain)
  function drawGain(n, where) {
    var q = gainParts(n, where);
    gainHook();
    return '<div data-gain="' + n + '" data-gw="' + where + '" data-gsig="' + esc(q.sig) + '"' + (where === 'sheet' ? ' class="sec"' : ' style="display:contents"') + '>' + q.html + '</div>';
  }
  // the knobs on screen drawn again (a read came in, a tap, a read-back)
  function gainPaint() {
    var b = root && root.querySelectorAll ? root.querySelectorAll('[data-gain]') : [], i, q, v, l;
    for (i = 0; i < b.length; i++) {
      q = gainParts(+b[i].getAttribute('data-gain'), b[i].getAttribute('data-gw'));
      v = b[i].querySelector('[data-gv]');
      l = b[i].querySelector('[data-gi]');
      if (q.val != null && v && l && b[i].getAttribute('data-gsig') === q.sig) {
        v.textContent = q.val;
        if (q.on) v.setAttribute('data-on', '');
        else v.removeAttribute('data-on');
        v.parentNode.className = 'gk' + (q.dr ? ' dr' : '');
        v.parentNode.style.setProperty('--a', String(q.a));
        if (v.parentNode.parentNode.title) v.parentNode.parentNode.title = q.tip;
        l.innerHTML = q.line;
      } else {
        b[i].innerHTML = q.html;
        b[i].setAttribute('data-gsig', q.sig);
      }
    }
  }
  VIEW.now = function (x) { gainSeen(); return x ? drawGain(x.n, 'now') : ''; };
  VIEW.sceneGain = function (x) { gainSeen(); return x ? drawGain(x.n, 'sheet') : ''; };
  ACT.gain = function (t) { var b = t.closest('[data-gain]'); if (b) gainStep(+b.getAttribute('data-gain'), +t.getAttribute('data-v') > 0 ? 1 : -1, b.getAttribute('data-gw') === 'now'); };
  // ---- [T2] end

  // ---- [T3] 블록 옮기기, 시험 기능 (T3 only): moveOk moveBlock valuesOf valuesPut moveUndo, the engine mvGo (mvChain mvConv mvLook); VIEW.blockMove and their ACT names (the switch and 다시 넣기 draw in [T11])
  // plan v0.25.0 A and D T3: the device API has no move (S166), so a move takes the blocks out and puts them back with
  // the writes the remote already has. Both blocks' values and every scene's states for the two slots are read first;
  // the two slots are emptied and the blocks put in each other's slot (4 chain PUTs; 2 when the neighbour is empty: out,
  // then in), each one slot (chainOk) after the chain and the rig are read again. v0.33.0 (sources/remote_v0330/plan.md
  // part 4): a step is polled until a chain read shows it (mvPoll; before: 1.5 s each), then the blocks' values and the
  // scene states are read and only what differs is written, one key per request, up to MV_PAR at a time, each on a rig read
  // at most MV_AGE_MS old (mvConv), and the run ends 1.5 s after the last block put in without a change of the unit's own;
  // then everything is read back and compared in one line. A step that fails stops the move:
  // nothing more is sent, the line names the step, and a block left out or not given its values back (kept here) can be
  // put back from '확인할 것' on 편집 (다시 넣기). It shows only behind the switch '시험 기능: 블록 옮기기' at the bottom of 편집 (off; kept for
  // this page only, not stored) until device check H-43 (do switch and pedal assignments follow, does a block put in
  // clear its scene states, how a second block of a type is named). v0.25.0 review: every step stays on the rig the move
  // started on (name and id, m.rk: mvPin before each chain step, value and scene key and after each read of the screen;
  // the values go out through gate with that rig), 리모컨 닫기 stops it before the next step (S.off), and a 저장 press
  // while it holds blocks stops first (GUARD). v0.25.1 (GPT review v0.5.0 M01~M04): a value answer without a key the
  // meta describes as one to write back starts nothing; a move or 다시 넣기 that ends with a value or a scene state read
  // back different, or not read back, is kept (MV.diff): the first 저장 stops, 다시 읽기 compares it again.
  // MV: on (the switch, or a yes to the question of the page's first one, [DG]), sw (the switch alone: 블록 넣기 is the
  // placement mode then), rt / rtLd / rtAsk (the chain's Routing as read for the screen read S.ld, and the read asked),
  // pend (a move that stopped: {rig, blks, step, why, seen: a 저장 press named it}), diff (a move that ran to the end
  // and was not read back as sent: {rig, words: what the line named, seen, blks: the blocks to compare again})
  // v0.33.0, for this page only: slow (a run stopped on the chain: 1.5 s after every chain write from then on), at (when the
  // last block went in, or the unit last changed a value itself), owe (the look owed: { rig, blks }) and its timer oweT,
  // fig (the figures of the runs for the report of the 기기 tab)
  var MV = { on: false, sw: false, rt: undefined, rtLd: -1, rtAsk: -1, pend: null, diff: null, slow: false, at: 0, owe: null, oweT: 0, fig: { runs: 0, ms: [], self: 0, again: 0, lost: 0, late: 0 } }, CHAIN = '/Evil/Engine/Patch/Chain';
  // blocks that name a file (IR, clones, C-Verb, NAM: text keys IR, LoadedClone, ReverbFile..., 22 doc 2.1) stay put
  var FILEB = /^(IR\b|.*Clone|C-Verb|NAM\b|Neural)/i;
  function mvErr(c) { var x = new Error(c); x.status = -1; x.mv = c; return x; }
  // v0.34.2 a pair: two blocks of a kind the unit lists as two entries ('Para EQ' and 'Para EQ 2', each with a number of its own).
  // Which of the two names a slot has is the unit's to say, and it may say it anew when one of them leaves or comes (by the order in
  // the chain, by age ...: not known, H-43). So a run never knows a block of a pair by its name: it moves one of the two at most, knows
  // it by its slot (the other one, b.mate, stays in its own), writes the number the other one does not have at that moment, and
  // reads and writes the object the chain names for the slot in the same look. The values of the one that stays are read before
  // and looked at before every write and at the end: they have to be the same all along, else the run stops
  // A chain that names the wrong object shows itself there, because the two read differently. Not where the one that stays holds the
  // values a new block has: then both read the same until the values are back. Nothing is written in that case (mvSame); the values
  // of a new block are not known before one was seen (S.nw), from there on such an order is refused before it starts (pairNo)
  // ('' the type t is none of a pair, else the name of the first)
  function pairOf(t) {
    var l = S.types || [], b = / 2$/.test(t) ? t.slice(0, -2) : t;
    return b && l.indexOf(b) >= 0 && l.indexOf(b + ' 2') >= 0 ? b : '';
  }
  function kin(a, b) { return a === b || (!!a && !!b && !!pairOf(a) && pairOf(a) === pairOf(b)); }
  function mateOf(s, sl) {
    for (var i = 0; pairOf(s.type) && i < sl.length; i++) if (sl[i].n !== s.n && !sl[i].empty && !sl[i].unknown && kin(sl[i].type, s.type)) return sl[i].n;
    return 0;
  }
  // the slot the block b stands in (0: none): of a pair the one that is not the other's
  function standAt(b, sl) {
    for (var i = 0; b.mate && i < sl.length; i++) if (sl[i].n !== b.mate && !sl[i].empty && !sl[i].unknown && kin(sl[i].type, b.type)) return sl[i].n;
    return b.mate ? 0 : typeAt(b.type, sl);
  }
  // the values v of a block of the kind t read as those of a new one (all: 켜짐 too; not known: no)
  function isNew(t, v, all) { var w = (S.nw || {})[pairOf(t)]; return !!w && !!v && alike(w.keys, w.meta, w.v, v, all); }
  function alike(keys, meta, a, b, all) {
    for (var j = 0; j < keys.length; j++) if ((all || keys[j] !== 'On') && !(b.hasOwnProperty(keys[j]) && near(meta[keys[j]], a[keys[j]], b[keys[j]]))) return false;
    return true;
  }
  function pairNo(a, b) { return a + ': 남는 ' + b + ' 값이 새 블록과 같아 둘을 가르지 못함'; }
  function newKnown(t, r) { var n = pairOf(t); if (n && r) { S.nw = S.nw || {}; S.nw[n] = r; } }
  function mateIn(b, sl) { var s = b.mate ? sl[b.mate - 1] : null; return !b.mate || !!(s && !s.empty && !s.unknown && kin(s.type, b.type)); }
  function typeAt(t, sl) { for (var i = 0; i < sl.length; i++) if (!sl[i].empty && !sl[i].unknown && sl[i].type === t) return sl[i].n; return 0; }
  // v0.33.0 a slot of a chain answer (a number of the block list, or a name) as a name, the 14 of an answer, and are two of
  // them the same block, or both empty
  function modOf(v) { return typeof v === 'number' ? (S.types && S.types[v] != null ? S.types[v] : '#' + v) : v; }
  function rawOf(c) { var l = [], n; for (n = 1; n <= 14; n++) l.push(c && typeof c === 'object' ? c['ModuleType' + n] : undefined); return l; }
  function modSame(a, b) {
    if (a == null || b == null) return a == null && b == null;
    a = modOf(a);
    b = modOf(b);
    return a === b || (isEmpty(a) && isEmpty(b));
  }
  // v0.33.0 the block list names a second block of a kind as an entry of its own ('Para EQ 2'). There the number of a type
  // that stands already is never written into another slot: the unit may move the block instead of adding one. '' or why
  function twinWhy(t, sl) {
    var n = typeAt(t, sl), l = S.types || [];
    if (n && l.indexOf(t + ' 2') >= 0) return t + ': ' + n + '번 칸에 있음 · ' + (typeAt(t + ' 2', sl) ? '넣지 않음' : '둘째는 ' + (DENY.test(t + ' 2') ? '기기에서' : t + ' 2 고르기'));
    return n && / 2$/.test(t) && l.indexOf(t.slice(0, -2)) >= 0 ? t + ': ' + n + '번 칸에 있음 · 넣지 않음' : '';
  }
  // the slot of a move's block b, 0 when it is out; -1 when its name stands where the move never put it on a unit that
  // names second blocks: the other one may have taken the name, so which block it is is not known
  function slotOf(b, sl) {
    var n = standAt(b, sl), l = S.types || [];
    if (b.mate) return mateIn(b, sl) ? n : -1;
    return !n || n === b.from || n === b.to || n === b.at || (l.indexOf(b.type + ' 2') < 0 && !(/ 2$/.test(b.type) && l.indexOf(b.type.slice(0, -2)) >= 0)) ? n : -1;
  }
  var WHO = ' 어느 블록인지 모름 · 기기에서 Rig 다시 불러오기';
  // the way out of a stopped run as '확인할 것' has it: 다시 넣기, of a new order ([DG]) its two ways
  function wayOut(p) { return p && p.ord ? '이어서 · 처음대로' : '다시 넣기'; }
  function sameBlk(a, b) { return !!(a && b && !a.empty && !a.unknown && a.type === b.type && a.name === b.name); }
  function sceneOf(n) { var x = sceneBy(n); return x ? x.short : 'Scene ' + n; }
  // why the block in slot s cannot be taken out and put back ('' when it can): sl is the chain it was read in
  function blockWhy(s, sl) {
    var l = [], i;
    if (s.unknown) return s.n + '번 칸 블록을 몰라 옮기지 않음';
    if (DENY.test(s.type)) return s.name + ': 리모컨이 넣지 않는 블록이라 옮기지 않음';
    if (FILEB.test(s.type)) return s.name + ': 파일을 쓰는 블록(IR·클론·C-Verb·NAM)이라 옮기지 않음 · 기기에서';
    for (i = 0; i < sl.length; i++) if (!sl[i].empty && sl[i].type === s.type) l.push(sl[i].name);
    if (l.length > 1) return '같은 종류 블록이 둘 이상(' + l.join(', ') + ') · 빼고 넣으면 이름이 어느 블록을 가리킬지 몰라 옮기지 않음';
    if (!S.types || S.types.indexOf(s.type) < 0) return s.name + ': 블록 목록 번호를 몰라 옮기지 않음';
    if (S.bad[s.type]) return s.name + ': 기기 API에 없는 블록이라 옮기지 않음';
    return '';
  }
  // why the scene states of these slots cannot follow ('' when they can): every scene one-state, no preset recall there
  function sceneWhy(c, fs, ns) {
    var i, j, x, p;
    if (!fs || !c) return 'FootSwitch를 못 읽어 Scene 배정을 옮기지 못함 · 다시 읽기';
    if (c.list.length && !c.ok) return c.why + ' · 옮기지 않음';
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      if (x.two) return x.short + ': ' + (fs['SceneNumberOfStates' + x.n] === 2 ? '두 상태 Scene' : '한 상태인지 확인 못 한 Scene') + '이 있어 옮기지 않음 · 둘째 상태는 기기에서';
      for (j = 0; j < ns.length; j++) {
        // v0.25.1 (G03): a recall as [T1] reads one (presetOf: any value but none, '' and 'No Preset', a number too)
        p = presetOf(fs, x.n, ns[j]);
        if (p) return x.short + ' ' + ns[j] + '번 칸에 프리셋 불러오기(' + p + ')가 있어 옮기지 않음 · 프리셋은 기기에서';
      }
    }
    return '';
  }
  // a block's values the remote can write back: numbers and on/off of keys the device describes (meta), PresetName
  // aside (never written: its display is lost); a key not in meta, a text (a file name) or a value of another shape stops
  function valuesWhy(s, meta, v) {
    var k, m;
    for (k in v) {
      if (!v.hasOwnProperty(k) || k === 'PresetName' || k === 'PresetName2') continue;
      m = meta[k];
      if (!m || typeof m !== 'object') return s.name + ': 값 ' + k + ': meta에 없는 키라 되쓰지 못해 옮기지 않음';
      if (!(typeof v[k] === 'number' || typeof v[k] === 'boolean') || m.type === 'object' || m.type === 'array' || m.type === 'string') return s.name + ': 값 ' + k + ': 글자·파일 값이라 되쓰지 못해 옮기지 않음';
    }
    return '';
  }
  // may the block in slot s go one slot to the front (d -1) or back (d 1)? '' yes · null no slot there · '?' the chain's
  // Routing not read yet for this screen read · anything else: the reason
  function moveOk(s, d) {
    var n = s ? s.n + d : 0, o = n >= 1 && n <= 14 ? S.slots[n - 1] : null, w;
    if (!canDo('edit')) return whyNot('edit');
    if (!s || s.empty) return '빈 칸';
    if (!o) return null;
    if (o.unknown) return n + '번 칸 블록을 몰라 옮기지 않음';
    if ((w = blockWhy(s, S.slots)) || (!o.empty && (w = blockWhy(o, S.slots)))) return w;
    // both of a pair would be out in one run: no slot would say which is which (the list moves one of them past the other)
    if (!o.empty && mateOf(s, S.slots) === n) return '같은 종류 둘이 나란히 · 순서는 목록에서 끌어서';
    if (emptyIndex() < 0) return '블록 목록에 빈 칸 이름이 없어 옮기지 않음';
    if ((w = sceneWhy(S.scn, S.fs, [s.n, n]))) return w;
    if (MV.pend && sameRig(MV.pend.rig, S.rigs)) return '옮기다 멈춘 블록이 있음 · 편집 탭의 ' + wayOut(MV.pend) + '부터';
    // v0.25.2 (GPT review v0.6.0 M1): a move of this rig not read back as sent (MV.diff) holds every new move, either way
    // the same words (the sheet says it once); it lets go on a 다시 읽기 that compares it as sent or a save the device
    // confirmed (GUARD.done)
    if (MV.diff && sameRig(MV.diff.rig, S.rigs)) return '옮긴 뒤 비교 안 된 블록이 있음 · 다시 읽기로 비교하거나 저장한 뒤에';
    if (S.cur && S.cur.s.path === s.path && (w = valuesWhy(s, S.cur.meta || {}, S.cur.v || {}))) return w;
    if (MV.rtLd !== S.ld) return '?';
    if (MV.rt !== 'S') return MV.rt === undefined ? '경로(Routing)를 못 읽음 · 다시 읽기' : '경로(Routing)가 직렬 S로 읽히지 않음 (' + (MV.rt === null ? '값 없음' : MV.rt) + ') · 옮기지 않음';
    return '';
  }
  // the chain's Routing for this screen read (one chain read, asked once per read of the screen while a block sheet shows
  // the moves); the moves of the open sheet are drawn again with the answer
  function rtRead() {
    var my = S.ld;
    // before the first yes of the page: as the read of the screen gave it, no request for a sheet that is only looked at
    if (!MV.on && S.rt0 !== undefined) { MV.rt = S.rt0 == null ? null : String(S.rt0); MV.rtLd = my; return; }
    if (MV.rtAsk === my) return;
    MV.rtAsk = my;
    api.get(CHAIN).then(function (c) {
      if (my !== S.ld) return;
      MV.rt = c && typeof c === 'object' ? (c.Routing == null ? null : String(c.Routing)) : null;
      MV.rtLd = my;
      mvRedraw();
    }, function () {
      if (my !== S.ld) return;
      MV.rt = undefined;
      MV.rtLd = my;
      mvRedraw();
    });
  }
  function mvRedraw() {
    var c = S.cur, old, b, i;
    if (!c || S.sheet !== 'block' || !el.pn) return;
    b = el.pn.querySelector('.row3 [data-a="rm"]');
    if (!b) return;
    old = el.pn.querySelectorAll('[data-mv]');
    for (i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    b.insertAdjacentHTML('beforebegin', VIEW.blockMove(c.s));
  }
  // the block sheet's 자리 row (before 빼기): ↑ 앞 칸 / ↓ 뒤 칸 (nouns, the arrow a symbol) where a move may go, else one
  // line saying why. v0.30.0 the switch off: one line, where it is; a rig that cannot be edited: nothing (the sheet's own
  // line says why)
  VIEW.blockMove = function (s) {
    var u, d, h = '', l = [], line = function (t) { return '<p class="hint" data-mv style="grid-column:1/-1;grid-row:2;margin:0">' + esc(t) + '</p>'; };
    if (!canDo('edit') || !s || s.empty || s.unknown) return '';
    u = moveOk(s, -1);
    d = moveOk(s, 1);
    if (u === '?' || d === '?') {
      rtRead();
      if (MV.rtLd !== S.ld) return line('앞뒤 자리 확인 중');
      u = moveOk(s, -1);
      d = moveOk(s, 1);
    }
    if (u === '') h += mvBtn(s, -1);
    if (d === '') h += mvBtn(s, 1);
    // one reason for both ways, or the one way there is, without naming the side
    if (u && (d === u || d === null)) l.push(u);
    else if (d && u === null) l.push(d);
    else {
      if (u) l.push('앞 칸(' + (s.n - 1) + '번): ' + u);
      if (d) l.push('뒤 칸(' + (s.n + 1) + '번): ' + d);
    }
    return h + (l.length ? line(l.join(' · ')) : '');
  };
  function mvBtn(s, d) {
    return '<button type="button" data-a="mv" data-v="' + d + '" data-mv data-can="edit"' + (S.busy ? ' disabled' : '') + ' style="grid-column:' + (d < 0 ? 1 : 2) + '" aria-label="' +
      esc((d < 0 ? '앞' : '뒤') + ' 칸으로 옮기기 (' + s.n + '번 ' + s.name + ', ' + (s.n + d) + '번 칸)') + '"><span aria-hidden="true">' + (d < 0 ? '↑' : '↓') + '</span> ' + (d < 0 ? '앞 칸' : '뒤 칸') + '</button>';
  }
  // a move that stopped, with 다시 넣기 (v0.27.0 in '확인할 것' at the top of 편집, [T11] VIEW.editTop; the switch is at
  // the bottom of 편집, VIEW.editTools)
  function pendHtml() {
    var p = MV.pend, l, h;
    if (!p) return '';
    l = pendLists(p);
    h = '<div class="row" data-mvp><div class="rl"><b>옮기기 멈춤</b><span class="gl">' + esc(p.step + ' · ' + p.why) + '</span></div>' +
      (l.out.length ? '<p class="hint">빠진 블록: ' + esc(l.out.join(', ')) + '</p>' : '') + (l.back.length ? '<p class="hint">값을 못 되쓴 블록: ' + esc(l.back.join(', ')) + '</p>' : '') +
      (l.who.length ? '<p class="hint">' + esc(l.who.join(', ') + WHO) + '</p>' : '');
    if (l.who.length) return h + '</div>';
    if (!sameRig(S.rigs, p.rig)) return h + '<p class="hint">' + esc(p.rig.loadedName) + ' Rig의 블록 · Rig가 바뀌어 ' + wayOut(p) + ' 못 함 · 기기에서 ' + esc(p.rig.loadedName) + ' Rig를 다시 부르면 ' + wayOut(p) + ', 저장 전이라 처음 상태일 수 있음</p></div>';
    return h + (p.ord ? ordWays() : '<button type="button" class="wide" data-a="mvundo" data-can="edit"' + (S.busy || !canDo('edit') ? ' disabled' : '') + '>다시 넣기</button>') +
      (canDo('edit') ? '' : '<p class="hint">' + esc(whyNot('edit')) + '</p>') + '<p class="hint">기억한 값과 Scene 배정을 되씀 · 저장 전이라 기기에서 Rig를 다시 부르면 처음 상태</p></div>';
  }
  // a block's values as the device answers them now, with its keys described (meta read again): {meta, v, keys}. The
  // keys go back in this order: the model (Type), the keys that change other keys (Doubling, Mode, Sync), the rest, On.
  // v0.25.1 (M01, M02): every key the meta describes as one to write back (a number, an integer or on/off, not
  // read-only; PresetName aside) must be in the answer, and there must be one: else the move starts nothing (a block
  // put in again starts from its defaults). Which keys the unit answers for each model is device check H-43
  function valuesOf(s) {
    return Promise.all([api.meta(s.path), api.get(s.path)]).then(function (r) {
      var meta = (r[0] && (r[0].properties || r[0])) || {}, v = r[1], why, k, g = [[], [], [], []], m, miss = [], n = 0;
      if (!v || typeof v !== 'object') throw sayErr(s.name + ' 값을 못 읽음');
      if ((why = valuesWhy(s, meta, v))) throw sayErr(why);
      for (k in meta) {
        if (!meta.hasOwnProperty(k) || k === 'PresetName' || k === 'PresetName2') continue;
        m = meta[k];
        if (!m || typeof m !== 'object' || m.readOnly === true || !(m.type === 'number' || m.type === 'integer' || m.type === 'boolean')) continue;
        n++;
        if (!v.hasOwnProperty(k)) miss.push(k);
      }
      if (miss.length) throw sayErr(s.name + ': 값 ' + miss.slice(0, 3).join(', ') + (miss.length > 3 ? ' 외 ' + (miss.length - 3) + '개' : '') + ' 못 읽음 · 옮기지 않음 · 다시 읽기');
      if (!n) throw sayErr(s.name + ': 값 못 읽음 (meta에 되쓸 키 없음) · 옮기지 않음 · 다시 읽기');
      S.meta[s.path] = r[0];
      for (k in v) {
        if (!v.hasOwnProperty(k) || k === 'PresetName' || k === 'PresetName2') continue;
        m = meta[k];
        if (m.readOnly === true) continue;
        g[/^Type\d?$/.test(k) ? 0 : /^(Doubling|DoubleMode|Mode|Sync)$/.test(k) ? 1 : k === 'On' ? 3 : 2].push(k);
      }
      return { meta: meta, v: v, keys: g[0].concat(g[1], g[2], g[3]) };
    });
  }
  // the values of b back on the block in slot s: one key per request, each after a rig read (gate, as the value path).
  // v0.32.0 m.last(b, k): this value is the last write of the run (mvOver)
  function valuesPut(s, b, m) {
    return mvEach(b.keys, function (k) {
      var body = {};
      body[k] = b.v[k];
      if (m) { mvPin(m); m.step = b.type + ' 값 되쓰기 (' + k + ')'; m.sent = true; }
      return gate(false, m ? m.rk : undefined).then(function () {
        if (m) mvPin(m);
        if (m && m.last(b, k)) mvOver(m);
        return track(api.put(s.path, body));
      });
    });
  }
  function mvEach(l, fn) {
    var i = 0;
    function next() { return i < l.length ? Promise.resolve(fn(l[i++])).then(next) : Promise.resolve(); }
    return next();
  }
  // v0.32.0 the last write of a move, a 다시 넣기 or a 하나 더 goes out (v0.33.0 of a move: its quiet time is over, a value
  // may be written once more until then): 멈춤 does not stop it any more (mvPin). m.more
  // (사이에 넣기): the new block still follows, so the run goes on (gpSet)
  function mvOver(m) {
    m.over = true;
    if (!m.more) jobLast();
  }
  // a block taken part in a move: its type, list number, slots (from, to, at: where it is now), values, scene states
  function mvBlk(s, to) {
    return { type: s.type, name: s.name, idx: S.types.indexOf(s.type), mate: mateOf(s, S.slots), now: '', from: s.n, to: to, at: s.n, v: null, meta: null, keys: [], st: {}, sent: false, outOk: false, out: false, done: false };
  }
  function outOp(b, n) {
    return { w: n + '번 칸 비우기 (' + b.type + ' 빼기)', n: n, idx: emptyIndex(), b: b, out: true,
      pre: function (sl) { var s = sl[n - 1]; return b.mate ? !!s && !s.empty && kin(s.type, b.type) && mateIn(b, sl) : sameBlk(s, b); } };
  }
  function inOp(b, n) {
    return { w: n + '번 칸에 ' + b.type + ' 넣기', n: n, idx: b.idx, b: b, out: false,
      pre: function (sl) { return !!(sl[n - 1] && sl[n - 1].empty) && !standAt(b, sl) && mateIn(b, sl); } };
  }
  // ---- the engine of a move (v0.33.0 빠른 옮기기). A run m keeps: exp (the 14 slots as the chain must read now), rt0 (the
  // Routing it started on), chAt / wAt (when its last chain write, its last write of any kind was answered), seen (the look
  // that showed the last step), scn (there are Scenes), cur (the Scene now) and sc (the one called meanwhile), tr (each value
  // and Scene key: as read, since when, how often written).
  // one read of the chain and the rig sent together, with fresh's checks; fs: the FootSwitch too, vals: the values of the
  // run's blocks too (either null: no answer; bad: the FootSwitch's error). t0 when it was sent, at when it was answered
  function mvLook(m, fs, vals) {
    var my = S.ld, t0 = Date.now(), l, i;
    if (S.off !== m.off) throw mvErr('closed');
    if (!canWrite() || S.rigs.loadedName !== m.name) return no('lock');
    l = [api.get(CHAIN), rigNow(my), fs ? api.get(FS).then(null, function (e) { return { bad: e }; }) : null];
    for (i = 0; vals && i < m.blks.length; i++) l.push(get(mvPath(m.blks[i])));
    for (i = 0; vals && i < m.blks.length; i++) l.push(m.blks[i].mate ? Promise.all([get(pairPath(m.blks[i], '')), get(pairPath(m.blks[i], ' 2'))]) : null);
    function get(p) { return p ? api.get(p).then(null, function () { return null; }) : null; }
    return Promise.all(l).then(function (r) {
      var x;
      if (S.off !== m.off) throw offErr();
      S.rigs = r[1] || {};
      if (!sameRig(S.rigs, m.rk) || !canWrite()) {
        S.stale = S.stale || !sameRig(S.rigs, m.rk);
        S.cur = null;
        drop();
        load(rigMsg(m.rk));
        x = lockErr();
        x.changed = true;
        throw x;
      }
      S.gateAt = t0;
      if (!chainRead(r[0])) throw mvErr('read');
      if (vals) for (i = 0; i < m.blks.length; i++) if (m.blks[i].mate) pair(r, i);
      return { sl: slotsOf(r[0]), raw: rawOf(r[0]), routing: r[0].Routing, fs: r[2] && r[2].bad ? null : r[2], bad: r[2] && r[2].bad, vals: vals ? r.slice(3, 3 + m.blks.length) : null, mates: vals ? r.slice(3 + m.blks.length) : null, t0: t0, at: Date.now() };
    });
    // r[3 + i] the values of the one that moves, r[3 + number of blocks + i] those of the one that stays
    function pair(r, i) {
      var b = m.blks[i], two = r[3 + m.blks.length + i] || [], of = function (n) { var t = n ? modOf(r[0]['ModuleType' + n]) : ''; return kin(t, b.type) ? two[/ 2$/.test(t) ? 1 : 0] : null; };
      r[3 + i] = b.out ? null : of(b.at);
      r[3 + m.blks.length + i] = of(b.mate);
    }
  }
  // a block's object: of a pair the one the last look named for its slot (now), none asked before that
  function mvPath(b) { return b.mate ? (b.now ? '/Evil/Engine/Patch/' + b.now.replace(/ /g, '_') : '') : '/Evil/Engine/Patch/' + b.type.replace(/ /g, '_'); }
  function pairPath(b, x) { return '/Evil/Engine/Patch/' + (pairOf(b.type) + x).replace(/ /g, '_'); }
  // the names a look gives the blocks of pairs (true: as the look before); new ones: what was read of the block is read anew
  function mvName(m, k, keep) {
    var same = true;
    m.blks.forEach(function (b) {
      var t = b.mate && !b.out ? modOf(k.raw[b.at - 1]) : '', q;
      if (!b.mate || t === b.now) return;
      same = false;
      if (keep) return;
      b.now = kin(t, b.type) ? t : '';
      b.sure = false;
      for (q in m.tr || {}) if (m.tr.hasOwnProperty(q) && q.indexOf(b.type + '|') === 0) m.tr[q].re = true;
    });
    return same;
  }
  // before the first write of a run: the values and the Scene states of the ones of a pair that stay (m.mates)
  function mvMates(m) {
    m.mates = [];
    // never both of a pair in one run
    m.blks.forEach(function (b) { if (b.mate && m.blks.some(function (x) { return x !== b && x.from === b.mate; })) throw mvErr('slot'); });
    return Promise.all(m.blks.filter(function (b) { return b.mate; }).map(function (b) {
      var s = S.slots[b.mate - 1], n;
      if (!mateIn(b, S.slots)) throw mvErr('slot');
      b.sure = false;
      return valuesOf(s).then(function (r) {
        var t = b.twin;
        if (isNew(b.type, r.v) && !isNew(b.type, b.v, true)) throw sayErr(pairNo(b.name, s.name) + ' · 옮기지 않음');
        // after a stop: as it was before the run that stopped, not as it reads under the name it has now
        if (t) {
          if (!alike(t.keys, t.meta, t.v, r.v)) throw sayErr(s.name + ': 값이 멈추기 전과 다름 · 기기에서 Rig 다시 불러오기');
          t.type = s.type;
          t.name = s.name;
          m.mates.push(t);
          return;
        }
        t = { type: s.type, name: s.name, from: s.n, to: s.n, at: s.n, v: r.v, meta: r.meta, keys: r.keys, st: {}, mate: 0 };
        for (n in b.st) if (b.st.hasOwnProperty(n)) t.st[n] = S.fs['Scene' + n + '_' + (s.n - 1 + S.scn.base) + '_Mode'];
        m.mates.push(t);
        b.twin = t;
      });
    })).then(function () { mvPin(m); });
  }
  // the ones that stay read as they did before the run (켜짐 aside: a Scene called by foot sets it)
  function mvTwins(m, k) {
    for (var i = 0, b, t, v; i < m.blks.length; i++) {
      b = m.blks[i];
      t = b.mate && b.twin;
      if (!t) continue;
      v = k.mates && k.mates[i];
      if (!v || typeof v !== 'object' || !alike(t.keys, t.meta, t.v, v)) return false;
    }
    return true;
  }
  // a block of a pair that has to be given something while it reads as the one that stays: the values have not told the two apart
  // since the chain gave its names (b.sure)
  function mvSame(m, k) {
    for (var i = 0, b, t, v; i < m.blks.length; i++) {
      b = m.blks[i];
      t = b.mate && b.twin;
      v = k.vals && k.vals[i];
      if (!t || b.out || b.sure || !v || typeof v !== 'object') continue;
      if (!alike(t.keys, t.meta, t.v, v)) b.sure = true;
      else if (!alike(b.keys, b.meta, b.v, v, true)) { b.nw = { keys: b.keys, meta: b.meta, v: v }; return true; }
    }
    return false;
  }
  // the look is what the run expects: every slot and the Routing ('' or the reason's code)
  function mvFit(m, k) {
    var i, a, two = {};
    for (i = 0; i < 14; i++) {
      a = modOf(k.raw[i]);
      if (!modSame(k.raw[i], m.exp[i])) {
        // a pair one of which moves: the unit may have given the two names anew
        if (!(m.mates && m.mates.some(function (t) { return kin(t.type, a); }) && kin(a, modOf(m.exp[i])))) return 'slot';
        m.exp[i] = k.raw[i];
      }
      if (m.mates && m.mates.length && pairOf(a)) { if (two[a]) return 'slot'; two[a] = 1; }
    }
    return k.routing === m.rt0 ? '' : 'rt';
  }
  // the run starts from this read (fresh's answer f, its Scenes c)
  function mvFrom(m, f, c) {
    keep(f.sl);
    S.fs = f.fs;
    S.scn = c;
    m.exp = f.raw;
    m.rt0 = f.routing;
    m.scn = !!(c && c.list.length);
    m.cur = c ? c.cur : null;
    // read after mvReady's wait: a block put in before and there now needs no look of its own
    HOT = HOT.filter(function (h) { return !modSame(f.raw[h.n - 1], h.idx); });
  }
  // before a run reads anything: a block put in less than 1.5 s ago settles, and the look owed of the run before is made
  function mvReady(m) {
    return wait(hotFor(0)).then(function () { mvPin(m); return mvOwed(); }).then(function (w) {
      mvPin(m);
      if (w) throw sayErr('옮긴 뒤 비교 안 된 블록이 있음 (' + w + ') · 다시 읽기로 비교하거나 저장한 뒤에');
      if ((w = mvNoAns())) throw sayErr(w + ' · 한 번 더');
    });
  }
  // a write of the run goes out: it may land in another Rig until a rig read after it shows this one (S.went)
  function mvWent(m, k, u) {
    if (!m.sent) MV.fig.runs++;
    m.sent = true;
    S.went.push({ k: k, at: Date.now(), rig: m.rk, run: true, u: u });
  }
  // one chain step: one slot, on a look that shows every slot and the Routing as the run expects and the slot as the step
  // does (p.pre(slots, look)); then looks until the chain shows it done
  function mvChain(m, p) {
    var body = {}, t;
    body['ModuleType' + p.n] = p.idx;
    return Promise.resolve().then(function () { return mvPre(m, p); }).then(function (k) {
      mvPin(m);
      if (p.b.mate && !p.out) body['ModuleType' + p.n] = p.idx = S.types.indexOf(pairOf(p.b.type) + (/ 2$/.test(modOf(k.raw[p.b.mate - 1])) ? '' : ' 2'));
      p.b.sent = true;
      m.exp[p.n - 1] = p.idx;
      hotOff(p.n);
      hotW++;
      // open: a chain write not seen in the chain yet, since when (mvStop); one the unit refused is none
      t = m.open = Date.now();
      mvWent(m, '체인 ' + p.n + '번 칸 쓰기', 'c');
      return track(api.put(CHAIN, body)).then(null, function (e) { if (e && e.status > 0) m.open = 0; throw e; });
    }).then(function () {
      m.chAt = m.wAt = Date.now();
      if (!p.out) MV.at = m.chAt;
      return mvPoll(m, p, t);
    }).then(function (k) {
      // the block is in from the look that shows it: the quiet time counts from there
      if (!p.out && !MV.slow) MV.at = Math.max(MV.at, k.t0);
      m.open = 0;
      m.seen = k;
      // the grid shows the chain as the step left it
      keep(k.sl);
    });
  }
  // the look a chain write stands on: the one that showed the step before when it is not 50 ms old, else a new one; not as
  // expected: looked at again while the last chain write is under 1.5 s old, then the run stops
  function mvPre(m, p) {
    var k = m.seen;
    m.seen = null;
    function go() {
      mvPin(m);
      return mvLook(m).then(function (k) {
        var ok = p.pre(k.sl, k), w = mvFit(m, k);
        if (ok && !w) return k;
        if (k.t0 - m.chAt < SETTLE_MS) return wait(MV_POLL_MS).then(go);
        throw mvErr(w || 'slot');
      });
    }
    return k && !MV.slow && Date.now() - k.at < 50 && p.pre(k.sl, k) ? k : go();
  }
  // looks until the chain shows the step p done, SETTLE_MS at most; the last step's looks read the values too. p.own (하나
  // 더): its slot alone: its copy may sound until it is turned off, and what follows checks the rest itself
  function mvPoll(m, p, t) {
    function go() {
      return mvLook(m, p.end && m.scn, p.end).then(function (k) {
        var w = p.own ? (modSame(k.raw[p.n - 1], p.idx) ? '' : 'took') : mvFit(m, k);
        if (!w) {
          if (!MV.slow) MV.fig.ms.push(k.at - t);
          return k;
        }
        if (k.t0 - m.chAt < SETTLE_MS) return wait(MV_POLL_MS).then(go);
        if (!modSame(k.raw[p.n - 1], p.idx) && !(p.b.mate && !p.out && kin(modOf(k.raw[p.n - 1]), p.b.type))) { MV.fig.lost++; w = 'took'; }
        throw mvErr(w);
      });
    }
    return MV.slow ? wait(SETTLE_MS).then(go) : go();
  }
  // chainSet's: the chain (and the rig) read until slot n shows idx, SETTLE_MS at most; what it shows then is read and
  // said by chainSet's read of the screen. true: it showed
  function mvShows(n, idx) {
    var t = Date.now(), k = rigKey(S.rigs), off0 = S.off;
    function go() {
      var t0 = Date.now();
      return Promise.all([api.get(CHAIN), api.get('/Evil/API/Rigs')]).then(function (r) {
        if (S.off !== off0 || !sameRig(r[1], k)) return false;
        if (chainRead(r[0]) && modSame(r[0]['ModuleType' + n], idx)) { MV.fig.ms.push(Date.now() - t); return true; }
        return t0 - t >= SETTLE_MS ? false : wait(MV_POLL_MS).then(go);
      });
    }
    return (MV.slow ? wait(SETTLE_MS).then(go) : go()).then(null, function () { return false; });
  }
  // a Scene called meanwhile (by foot): 켜짐 of a moved block is what that Scene stores for it, 그대로 as read at the start
  function mvScene(m, c) {
    var i, b, x;
    if (c.cur === m.cur) return;
    m.cur = m.sc = c.cur;
    for (i = 0; i < m.blks.length + (m.mates || []).length; i++) {
      b = m.blks[i] || m.mates[i - m.blks.length];
      if (!b.v || typeof b.v.On !== 'boolean') continue;
      if (b.on0 === undefined) b.on0 = b.v.On;
      x = c.cur ? b.st[c.cur] : 0;
      b.v.On = x === 1 ? true : x === 2 ? false : b.on0;
      // what went out was the 켜짐 of the Scene before: it may be written anew
      x = m.tr && m.tr[b.type + '|On'];
      if (x) { x.n = 0; x.re = true; }
    }
  }
  // the Scenes the run writes to are there and one-state
  function mvOne(m, c) {
    var i, n, x;
    for (i = 0; i < m.blks.length; i++) for (n in m.blks[i].st) if (m.blks[i].st.hasOwnProperty(n) && (!(x = sceneBy(+n, c)) || x.two)) return false;
    return true;
  }
  // what a look shows of the run's values and Scene keys: { jobs: the writes that may go now, left: something is still to
  // be written, unread: a block's values did not come, ms: until the next look can let a write go }. A key is written when
  // two reads at least MV_STAB_MS apart show the same other value: the model (Type) alone, then what changes other keys
  // (Doubling, Mode, Sync), then the rest and 켜짐 (On) after them. A second time only when it reads exactly as before the
  // first write (the unit put the block back), 켜짐 only together with another key of the block; never a third time. Any
  // other difference is left as it is: the compare says it
  function mvSift(m, k) {
    var r = { jobs: [], left: false, unread: false, ms: 0 }, c = S.scn, i, j, b, v, n, l, q, ph, back, x, t, un;
    for (i = 0; i < m.blks.length; i++) {
      b = m.blks[i];
      v = k.vals[i];
      l = [];
      un = false;
      if (v && typeof v === 'object') for (j = 0; j < b.keys.length; j++) { q = b.keys[j]; l.push({ b: b, k: q, p: /^Type\d?$/.test(q) ? 0 : /^(Doubling|DoubleMode|Mode|Sync)$/.test(q) ? 1 : q === 'On' ? 3 : 2, want: b.v[q], has: v.hasOwnProperty(q), x: v[q], m: b.meta[q] }); }
      // not read once it is written: the compare says so if it stays that way
      else if (b.keys.length && !b.done) un = r.unread = r.left = true;
      for (n in b.st) if (b.st.hasOwnProperty(n)) { q = 'Scene' + n + '_' + (b.at - 1 + c.base) + '_Mode'; l.push({ b: b, n: +n, k: q, p: 4, want: b.st[n], has: S.fs.hasOwnProperty(q), x: S.fs[q] }); }
      ph = 9;
      back = false;
      for (j = 0; j < l.length; j++) {
        x = l[j];
        q = b.type + '|' + x.k;
        t = m.tr[q];
        x.ok = x.has && (x.x === x.want || (!!t && t.n > 0 && !x.n && near(x.m, x.want, x.x)));
        if (!t) t = m.tr[q] = { n: 0, x: x.x, t: k.t0, w: false, re: false, was: undefined };
        else if (!t.re && (t.w ? !x.ok : x.x !== t.x)) { MV.at = Math.max(MV.at, k.t0); MV.fig.self++; }
        if (t.w || t.re || x.x !== t.x) { t.x = x.x; t.t = k.t0; t.w = t.re = false; }
        x.t = t;
        if (x.p < 3 && (t.n > 1 || (t.n === 1 && !x.ok && x.has && x.x === t.was))) back = true;
      }
      b.done = b.done || !b.keys.length || !!(v && typeof v === 'object');
      for (j = 0; j < l.length; j++) {
        x = l[j];
        x.left = !x.ok && (x.t.n === 0 || (x.t.n === 1 && x.has && x.x === x.t.was && (x.p !== 3 || back)));
        if (!x.left) continue;
        r.left = true;
        b.done = false;
        x.rest = x.t.t + MV_STAB_MS - k.t0;
        if (x.rest > 0) r.ms = Math.max(r.ms, x.rest);
        if (x.p < 4) ph = Math.min(ph, x.p);
      }
      for (j = 0; j < l.length; j++) {
        x = l[j];
        if (!x.left || x.rest > 0 || (ph < 2 && x.p < 4 && x.p > ph)) continue;
        // 켜짐 waits for a value of the block that is not ready yet
        for (n = 0, t = false; x.p === 3 && n < l.length; n++) t = t || (l[n].left && l[n].p < 3 && l[n].rest > 0);
        if (!t) { r.jobs.push(x); x.go = true; }
      }
      // more: something of the block is left to write after the jobs of this look
      b.more = un;
      for (j = 0; j < l.length; j++) b.more = b.more || (l[j].left && !l[j].go);
    }
    return r;
  }
  function mvPut(m, x) {
    var b = x.b, t = x.t, body = {}, q;
    body[x.k] = x.want;
    if (t.n) MV.fig.again++;
    else t.was = x.x;
    t.n++;
    t.w = true;
    b.sent = true;
    // a model or a mode may change the block's other values: they are read anew after it
    if (x.p < 2) for (q in m.tr) if (m.tr.hasOwnProperty(q) && q.indexOf(b.type + '|') === 0 && m.tr[q] !== t && !m.tr[q].w) m.tr[q].re = true;
    mvWent(m, x.n ? 'Scene 배정' : b.type, x.n ? 's' : '');
    return track(x.n ? api.fs(body) : api.put(mvPath(b), body)).then(function () { m.wAt = Date.now(); if (x.n) S.sdirty = m.name; });
  }
  function mvWord(x) { return x.n ? 'Scene 배정 되쓰기 (' + sceneOf(x.n) + ' ' + x.b.at + '번 칸 ' + x.b.type + ')' : x.b.type + ' 값 되쓰기 (' + x.k + ')'; }
  // the writes l in lots of MV_PAR: the values, 켜짐 after its block's others, the Scene keys after all values; look: the
  // one they stand on. The look the next lot stands on goes out beside a lot; a lot goes only once the lot before and that
  // look are answered and show the Rig, the chain and the Scenes as expected (else back to mvConv's look), on a rig read
  // at most MV_AGE_MS old. true: all of l went
  function mvLots(m, l, look) {
    var go = [], rest = [], i, j, x, nx, bad = null, fs = false;
    mvPin(m);
    if (Date.now() - look.t0 > MV_AGE_MS && Date.now() - look.at > 50) return mvLook(m, m.scn).then(function (k) { return mvStill(m, k) ? mvLots(m, l, k) : false; });
    for (i = 0; i < l.length; i++) {
      x = l[i];
      for (j = 0; x.p >= 3 && j < l.length; j++) if ((x.n || l[j].b === x.b) && l[j].p < 3) break;
      if (go.length < MV_PAR && (x.p < 3 || j >= l.length)) go.push(x);
      else { rest.push(x); fs = fs || !!x.n; }
    }
    m.step = mvWord(go[0]);
    mvSay(m);
    j = S.went.length;
    go = go.map(function (x) { return mvPut(m, x).then(null, function (e) { if (!bad) { bad = e; m.step = mvWord(x); } }); });
    if (rest.length) {
      nx = mvLook(m, fs);
      nx.then(null, function () {});
      // sent side by side: this look does not say that the lot landed before it
      for (; j < S.went.length; j++) S.went[j].at = Date.now();
    }
    return Promise.all(go).then(function () {
      if (bad) throw bad;
      return nx;
    }).then(function (k) { return !rest.length || (mvStill(m, k) ? mvLots(m, rest, k) : false); });
  }
  function mvStill(m, k) {
    var c;
    if (mvFit(m, k) || !mvName(m, k, true)) return false;
    if (!k.fs) return true;
    c = scenesOf(k.fs, k.sl);
    if (!c || !c.ok || !mvOne(m, c) || c.cur !== m.cur) return false;
    S.fs = k.fs;
    S.scn = c;
    return true;
  }
  // after the chain steps: looks at everything the run put back, and writes, until nothing is left to write and 1.5 s went
  // by since the last block went in or the unit last changed something itself (MV.at). 멈춤 before nothing is left: a stop;
  // after it (the quiet time): no further write, the compare at once. Nothing to write and still not still after MV_CAP_MS
  // of looks: the compare says it
  function mvConv(m) {
    var quiet = false;
    m.tr = {};
    // m.idle: how long the looks have gone on without a write of the run, a gap between two of them (the phone asleep)
    // counted as one second at most
    m.idle = 0;
    m.kt = 0;
    function look(ms) {
      return wait(ms).then(function () { return S.halt && quiet ? null : mvLook(m, m.scn, true).then(round); });
    }
    function round(k) {
      var w = mvFit(m, k), young = k.t0 - m.chAt < SETTLE_MS, c, q, late, ms;
      if (!w && m.scn && k.fs && (!(c = scenesOf(k.fs, k.sl)) || !c.ok || !mvOne(m, c))) w = 'slot';
      // a pair: the names first, the same in two looks, then the one that stays as it was
      if (!w && !mvName(m, k)) {
        m.names = (m.names || 0) + 1;
        if (m.names < 40) return look(MV_POLL_MS);
        w = 'twin';
      }
      if (!w && !mvTwins(m, k)) w = 'twin';
      if (!w && mvSame(m, k)) w = 'same';
      if (w) {
        if (young) return look(MV_POLL_MS);
        if (w === 'same') m.blks.forEach(function (b) { newKnown(b.type, b.nw); });
        throw mvErr(w);
      }
      keep(k.sl);
      ms = MV.at + SETTLE_MS - Date.now();
      m.idle = m.kt && m.wAt < m.kt ? m.idle + Math.min(k.t0 - m.kt, 1000) : 0;
      m.kt = k.t0;
      late = m.idle > MV_CAP_MS;
      if (m.scn && !k.fs) {
        // no FootSwitch: nothing is written without it; once all is written the compare says it
        for (q = 0; q < m.blks.length; q++) if (!m.blks[q].done) throw k.bad || mvErr('read');
        return S.halt || late || ms <= 0 ? null : look(Math.min(ms, MV_WATCH_MS));
      }
      if (m.scn) { S.fs = k.fs; S.scn = c; mvScene(m, c); }
      q = mvSift(m, k);
      if (S.halt && quiet) return null;
      quiet = !q.left;
      if (S.halt) { if (quiet) return null; throw mvErr('user'); }
      ms = MV.at + SETTLE_MS - Date.now();
      if (quiet && (late || ms <= 0)) return null;
      q.jobs.sort(function (a, b) { return a.p - b.p; });
      if (q.jobs.length) return mvLots(m, q.jobs, k).then(function (all) {
        // all went: a stop from here on leaves nothing to put back of these blocks, only the compare is missing
        for (var i = 0; all && i < m.blks.length; i++) m.blks[i].done = !m.blks[i].more;
        m.step = '값 확인';
        mvSay(m);
        return look(0);
      });
      if (q.unread && ms <= 0) throw mvErr('read');
      if (late) return null;
      return look(quiet ? Math.min(ms, MV_WATCH_MS) : q.unread ? MV_POLL_MS : q.ms);
    }
    return m.seen && m.seen.vals && !m.mates.length ? round(m.seen) : look(0);
  }
  // v0.33.0 the look owed after a good end: the unit may put a block back to its defaults later than the 1.5 s. One read of
  // the moved blocks' values (켜짐 aside, and the keys written from here since), made MV_LATE_MS after the end, or before the
  // next run reads anything, or before 저장 and 새 이름으로 저장 send. Reads only; a difference is kept as MV.diff: the first
  // 저장 stops. window.__flexrigRemote.late = false: off
  // got: the values read at the end; a block that differs already is in MV.diff, the others may still fall (멈춤 in the
  // quiet time)
  function mvOwe(m, got) {
    var R = window.__flexrigRemote, l = [], i, j, b, x;
    if (!R || R.late === false) return;
    for (i = 0; i < m.blks.length; i++) {
      b = m.blks[i];
      if (!mvCmp([{ type: b.type, at: b.at, keys: b.keys, v: b.v, meta: b.meta, st: {} }], [got[i]]).ok) continue;
      x = { type: b.type, name: b.name, at: b.at, keys: [], v: {}, meta: b.meta, st: {} };
      for (j = 0; j < b.keys.length; j++) if (b.keys[j] !== 'On') { x.keys.push(b.keys[j]); x.v[b.keys[j]] = b.v[b.keys[j]]; }
      if (x.keys.length) l.push(x);
    }
    MV.owe = l.length ? { rig: m.rk, blks: l } : null;
    clearTimeout(MV.oweT);
    MV.oweT = setTimeout(mvOweT, MV_LATE_MS);
  }
  function mvOweT() {
    MV.oweT = 0;
    if (!MV.owe || !S.shown) return;
    if (S.busy || S.job || S.stale) { MV.oweT = setTimeout(mvOweT, 500); return; }
    mvOwed().then(function (w) { if (w) say('옮긴 블록 다시 비교: ' + w); });
  }
  // the look owed got no answer: it stays owed, and what waited on it stops once (held) with these words
  function mvNoAns() {
    if (!MV.owe || MV.owe.held) return '';
    MV.owe.held = true;
    return '옮긴 블록 다시 읽기 실패';
  }
  // what differs ('' nothing, nothing owed, or no answer: a block that gave none stays owed); not before the 1.5 s of the
  // last block put in are over (멈춤 in the quiet time)
  function mvOwed() {
    var o = MV.owe, l, i, b, s, t = MV.at + SETTLE_MS - Date.now();
    if (o && t > 0) return wait(t).then(mvOwed);
    clearTimeout(MV.oweT);
    MV.oweT = 0;
    if (!o) return Promise.resolve('');
    if (!o.blks.length || !sameRig(S.rigs, o.rig)) { MV.owe = null; return Promise.resolve(''); }
    l = [api.get('/Evil/API/Rigs')];
    for (i = 0; i < o.blks.length; i++) {
      b = o.blks[i];
      s = S.slots[b.at - 1];
      l.push(s && !s.empty && kin(s.type, b.type) && s.path ? api.get(s.path).then(null, function () { return null; }) : null);
    }
    return Promise.all(l).then(function (r) {
      var bs = [], got = [], no1 = [], i, c, d = MV.diff;
      if (MV.owe !== o) return '';
      MV.owe = null;
      if (!sameRig(r[0], o.rig)) return '';
      for (i = 0; i < o.blks.length; i++) {
        if (r[i + 1] && typeof r[i + 1] === 'object') { bs.push(o.blks[i]); got.push(r[i + 1]); }
        else if (l[i + 1]) no1.push(o.blks[i]);
      }
      if (no1.length) MV.owe = { rig: o.rig, blks: no1, held: o.held };
      c = mvCmp(bs, got);
      if (c.ok) return '';
      MV.fig.late++;
      // beside what the same run's compare named (its blocks, all of them, are what 다시 읽기 compares)
      if (d && sameRig(d.rig, o.rig)) { d.words += ' · ' + c.bad; d.seen = false; }
      else MV.diff = { rig: o.rig, words: c.bad, seen: false, blks: bs };
      return c.bad;
    }, function () { return ''; });
  }
  // a value written from here since is not compared with what the move sent; a model or a mode changes the others too
  api.put = (function (f) {
    return function (p, o) {
      var l = MV.owe ? MV.owe.blks : [], i, j, k;
      for (i = l.length - 1; i >= 0; i--) if ((S.slots[l[i].at - 1] || {}).path === p || mvPath(l[i]) === p) for (k in o) if (o.hasOwnProperty(k)) {
        if (/^(Type\d?|Doubling|DoubleMode|Mode|Sync)$/.test(k)) l[i].keys = [];
        if ((j = l[i].keys.indexOf(k)) >= 0) l[i].keys.splice(j, 1);
      }
      return f(p, o);
    };
  })(api.put);
  // 저장 and 새 이름으로 저장, right before they send (layGate): a block put in within the 1.5 s, then the look owed first
  layGate = (function (f) {
    return function (k, lay, off0) {
      return hotHeld().then(function (w) {
        if (S.off !== off0) throw offErr();
        if (w) throw sayErr(w);
        return mvOwed();
      }).then(function (w) {
        if (S.off !== off0) throw offErr();
        if (w) throw sayErr(GUARD.stop());
        if ((w = mvNoAns())) throw sayErr('저장 안 함 · ' + w + ' · 저장 한 번 더');
        return f(k, lay, off0);
      });
    };
  })(layGate);
  // the two lines of the report of the 기기 tab's API check, from what this page knows (no request): how the runs went (ms
  // from a chain write to the look that shows it: least/middle/most (count); self: changes the unit made itself, again:
  // second writes, lost: chain writes that never showed, late: looks owed that differed), and how a second block of a kind
  // is named (own: an entry of the list, same: the first one's number)
  VIEW.moveNote = function () {
    var f = MV.fig, a = f.ms.slice().sort(function (x, y) { return x - y; }), n = a.length, l = S.types || [], two = 0, ch = [], i, s, own;
    for (i = 0; i < l.length; i++) if (/ 2$/.test(l[i]) && l.indexOf(l[i].slice(0, -2)) >= 0) two++;
    for (i = 0; i < S.slots.length; i++) {
      s = S.slots[i];
      own = !s.empty && !s.unknown && / 2$/.test(s.type) && l.indexOf(s.type.slice(0, -2)) >= 0;
      if (own || (s.type && s.name !== s.type)) ch.push(s.name + '@' + s.n + (own ? ' own' : ' same'));
    }
    return ['mv | runs ' + f.runs + ' | pace ' + (MV.slow ? 'slow' : 'fast') + ' | step ms ' + (n ? a[0] + '/' + a[n >> 1] + '/' + a[n - 1] : '-') + ' (' + n + ') | self ' + f.self + ' | again ' + f.again + ' | lost ' + f.lost + ' | late ' + f.late,
      'twin | list2 ' + two + ' | chain ' + (ch.join(', ') || '-')];
  };
  // (v0.32.0: after a press of 멈춤 the line stays on 멈추는 중 until the run stops, or its last write is out)
  function mvSay(m) { if (S.halt && !S.jobEnd) return; status(m.ing + ' · ' + m.step); going(m.ing, m.step); }
  // the rig on the screen is still the move's (name and id) and the remote was not closed since the move started.
  // v0.32.0: and 멈춤 was not pressed while the move has a write left (m.over: none; m.pair: the first of two writes that
  // belong together is out, dupRun). Asked again right before each write
  function mvPin(m) {
    var x;
    if (S.off !== m.off) throw mvErr('closed');
    if (!sameRig(S.rigs, m.rk)) { x = lockErr(); x.changed = true; throw x; }
    if (S.halt && !m.over && !m.pair) throw mvErr('user');
  }
  // a move or a 다시 넣기: values on the way go first (dropped, said at the end), then prep (reads, checks, the steps),
  // the chain steps, a read of the screen, each block's values and scene states, a read of everything and the line
  function mvGo(m, prep) {
    S.busy = true;
    S.job = m.job || (m.undo ? '다시 넣기' : '블록 옮기기');
    m.off = S.off;
    m.lost = drop();
    shut();
    mvSay(m);
    settled(10000).then(function () { mvPin(m); return mvReady(m); }).then(function () { return prep(); }).then(function () { return mvMates(m); }).then(function () {
      var i = 0;
      if (m.ops.length) m.ops[m.ops.length - 1].end = true;
      // the writes start. v0.25.2 (M1): MV.diff is not cleared here any more. A move does not start over one of its rig
      // (moveOk), and 다시 넣기 runs only while MV.pend holds, when no MV.diff of another move of that rig can exist (a
      // move that stopped leaving blocks keeps MV.pend and sets no MV.diff, and no move starts while either holds); this
      // one sets MV.diff when it ends
      function op() {
        var p = m.ops[i++];
        if (!p) return null;
        m.op = p;
        m.step = (m.ops.length > 1 ? i + '/' + m.ops.length + ' ' : '') + p.w;
        mvSay(m);
        return mvChain(m, p).then(function () {
          if (p.out) p.b.outOk = p.b.out = true;
          else { p.b.at = p.n; p.b.out = false; }
          return op();
        });
      }
      return op();
    }).then(function () {
      m.step = '값 확인';
      mvSay(m);
      return mvConv(m);
    }).then(function () {
      var l = [], i;
      mvOver(m);
      m.step = '다시 읽어 비교';
      mvSay(m);
      // (the objects of a pair by the names the chain gives now: after the read of the screen)
      if (!m.mates.length) for (i = 0; i < m.blks.length; i++) l.push(mvRead(m.blks[i]));
      return Promise.all([load()].concat(l)).then(function (r) {
        if (!r[0]) throw mvErr('read');
        mvPin(m);
        return m.mates.length ? Promise.all(m.blks.concat(m.mates).map(mvRead)).then(function (g) { return [true].concat(g); }) : r;
      }).then(function (r) {
        mvPin(m);
        // a Scene called since the last look: the compare expects its 켜짐
        if (m.scn && S.scn && S.scn.ok) mvScene(m, S.scn);
        return r.slice(1);
      });
    }).then(function (got) {
      // v0.25.1 (M03, M04): a value or a scene state read back different, or not read back, is kept: the first 저장
      // stops (GUARD) and 다시 읽기 compares it again
      var all = m.blks.concat(m.mates), c = mvCmp(all, got);
      S.busy = false;
      // v0.32.0: 사이에 넣기 is one run until the new block is in (gpRun, gpSet): S.job and a press of 멈춤 stay
      if (!m.more || !c.ok) S.job = '';
      if (m.undo) MV.pend = null;
      MV.diff = c.ok ? null : { rig: m.rk, words: c.bad, seen: false, blks: all };
      mvOwe(m, got);
      status();
      say(mvSum(m, c));
      if (m.after) m.after(c);
    }, function (e) { mvStop(m, e); });
  }
  // the values of a block a move put back, read from its slot (null: the slot holds another block, or no answer)
  function mvRead(b) {
    var s = S.slots[b.at - 1];
    return s && !s.empty && kin(s.type, b.type) && s.path ? api.get(s.path).then(null, function () { return null; }) : null;
  }
  // what the read of the screen (S.slots, S.fs, S.scn) and got (got[i]: the values read for blks[i], null when not read)
  // show of the blocks a move or 다시 넣기 put back, against what it sent. v0.25.1 (M03, M04): read different is 다름;
  // not read (no answer, the key not in it, no FootSwitch) is 확인 못 함, never called 다름.
  // {ok: all as sent, line: the values' and the scene states' part of the line, bad: the part of it not as sent}
  function mvCmp(blks, got) {
    var nv = 0, ns = 0, dv = [], uv = [], nu = 0, ds = [], us = [], nus = 0, c = S.scn, fsOk = !!(S.fs && c && c.ok), bv = [], bs = [], i, j, b, r, s, k, n, key;
    for (i = 0; i < blks.length; i++) {
      b = blks[i];
      r = got[i];
      s = S.slots[b.at - 1];
      if (!s || s.empty || !kin(s.type, b.type)) dv.push(b.type + ' 자리 다름');
      else if (!r || typeof r !== 'object') { nv += b.keys.length; nu += b.keys.length; if (b.keys.length) uv.push(b.type + ' 값 못 읽음'); }
      else {
        for (j = 0; j < b.keys.length; j++) {
          k = b.keys[j];
          nv++;
          if (!r.hasOwnProperty(k)) { nu++; uv.push(b.type + ' ' + k + ' 읽음 없음'); }
          else if (!near(b.meta[k], b.v[k], r[k])) dv.push(b.type + ' ' + k + ' 보냄 ' + shown(b.meta[k], b.v[k]) + ' · 읽음 ' + shown(b.meta[k], r[k]));
        }
      }
      for (n in b.st) {
        if (!b.st.hasOwnProperty(n)) continue;
        ns++;
        key = fsOk ? 'Scene' + n + '_' + (b.at - 1 + c.base) + '_Mode' : '';
        if (!fsOk || !S.fs.hasOwnProperty(key)) { nus++; if (fsOk) us.push(sceneOf(+n) + ' ' + b.at + '번 읽음 없음'); }
        else if (S.fs[key] !== b.st[n]) ds.push(sceneOf(+n) + ' ' + b.at + '번 ' + modeName(b.st[n]) + ' · 읽음 ' + stateName(1, S.fs[key]));
      }
    }
    if (dv.length) bv.push('값 ' + dv.length + '개 다름: ' + dv.join(' · '));
    if (nu) bv.push('값 ' + nu + '개 확인 못 함: ' + uv.join(' · '));
    if (ds.length) bs.push('Scene 배정 ' + ds.length + '개 다름: ' + ds.join(' · '));
    if (nus) bs.push('Scene 배정 ' + nus + '개 확인 못 함' + (fsOk ? ': ' + us.join(' · ') : ' (' + (!S.fs ? 'FootSwitch 못 읽음' : c && c.why ? c.why.replace(/ · 읽기만$/, '') : 'Scene 칸 못 읽음') + ')'));
    return { ok: !bv.length && !bs.length, bad: bv.concat(bs).join(' · '),
      line: (bv.length ? bv : ['값 ' + nv + '개 맞음']).concat(!ns ? [] : bs.length ? bs : ['Scene 배정 ' + ns + '개 맞음']).join(' · ') };
  }
  // the line after a move: where each block went, its values and scene states as read back (c: mvCmp)
  function mvSum(m, c) {
    var at = [], i, b;
    for (i = 0; i < m.blks.length; i++) { b = m.blks[i]; at.push(b.type + ' ' + (m.undo ? '' : b.from + '→') + b.at + '번 칸'); }
    // v0.34.2 an order of the hand: the block moved and how many more, then what the unit has to be looked at for (no question says it
    // before any more), the counts and what 저장 is for
    if (m.ord && !m.undo && c.ok) return (m.sumW || '블록 옮김: ') + (at.length > 2 ? at[0] + ' 외 ' + (at.length - 1) + '개' : at.join(', ')) + ' · 토글 스위치·페달 배정은 기기에서 확인 · ' + c.line + (m.sc ? ' · Scene 바뀜 · 켜짐은 ' + sceneOf(m.sc) + ' 배정대로' : '') + ' · 저장 전에는 Rig를 다시 부르면 처음 상태' + (m.lost ? ' · 기다리던 값 안 보냄' : '');
    return (m.sumW || (m.undo ? '다시 넣음: ' : '블록 옮김: ')) + at.join(', ') + ' · ' + c.line + (m.sc ? ' · Scene 바뀜 · 켜짐은 ' + sceneOf(m.sc) + ' 배정대로' : '') + ' · 토글 스위치·페달 배정은 기기에서 확인' + (m.lost ? ' · 기다리던 값 안 보냄' : '') + (!c.ok && m.ord && m.ord.also ? m.ord.also() : '');
  }
  function mvWhy(e, p) {
    if (!e) return '알 수 없는 오류';
    if (e.say) return e.message;
    if (e.mv === 'slot') return '칸이 바뀌어 있음';
    if (e.mv === 'twin') return '같은 종류의 다른 블록 값이 전과 다름';
    if (e.mv === 'same') return '둘의 값이 같아 어느 쪽인지 모름 · 값 안 보냄';
    if (e.mv === 'rt') return '경로(Routing)가 바뀌어 있음';
    if (e.mv === 'took') return p && !p.out ? '기기가 블록을 넣지 않음 · DSP 부족일 수 있음' : '기기가 칸을 비우지 않음';
    if (e.mv === 'read') return '다시 읽기 실패';
    if (e.mv === 'user') return '멈춤 누름';
    // v0.27.1 (C1): closed between steps (mvPin) or while a step's read was on the way (gate, fresh: offErr)
    if (e.mv === 'closed' || e.closed) return '리모컨을 닫아 멈춤';
    if (e.changed || e.other) return '기기의 Rig가 바뀜';
    if (e.old) return '다시 읽는 중이라 멈춤';
    if (e.lock) return '쓰기 멈춤 · ' + (whyNot('edit') || '잠금');
    if (e.message === 'busy') return '값을 보내는 중이라 시작 안 함 · 잠시 뒤 다시';
    if (e.status === 0) return '기기에 연결 안 됨';
    if (e.status > 0) return '기기 응답 오류 ' + e.status;
    return e.message || '알 수 없는 오류';
  }
  // a step failed: nothing more is sent; the screen is read again (reads only) and the blocks left out or not given their
  // values back are kept for 다시 넣기 (v0.27.0 menu() opens 편집 at the top, on '확인할 것'). Another rig on the unit now
  // (whatever stopped the move): the line says so and names the blocks as the move left them on its rig, where alone
  // 다시 넣기 goes. v0.27.1 (GPT review v0.7.0 C2): the read after the stop failed while something had gone out: the
  // slots on screen are from before the move, so they are not used; every block a write reached is kept as not known
  // (MV.pend.unk: 저장 stops; 다시 읽기 looks again, mvKnown)
  // v0.33.0: a run that stopped on what the chain showed: this page goes back to 1.5 s after every chain write; its words
  function mvPace(m, e) {
    if (MV.slow || !m.chAt || !e || (e.mv !== 'slot' && e.mv !== 'took' && e.mv !== 'read')) return '';
    MV.slow = true;
    return ' · 다음 옮기기는 칸마다 1.5초 대기';
  }
  // what of a run may have gone into the Rig on the screen ('' or the sentence with its ' · ')
  function mvInto() { return S.wentAt && sameRig(S.rigs, S.wentAt.rig) ? S.wentAt.w : ''; }
  // v0.34.1: with a chain write not seen yet (its answer lost, or closed right after it) the unit may still do it: the chain is read
  // once that write has had its 1.5 s, else a block on its way out would be taken for one that never left
  var UNK = ' · 변경 여부 미확인 (다시 읽기)';
  function mvStop(m, e) {
    var why = mvWhy(e, m.op), slow = mvPace(m, e), other = !!e && !!(e.changed || e.other), t = m.open && !other ? m.open + SETTLE_MS - Date.now() : 0;
    function read() {
      S.busy = false;
      S.job = '';
      return other ? S.lp || Promise.resolve(false) : load();
    }
    (t > 0 ? wait(t).then(read) : read()).then(function (ok) {
      var here = sameRig(S.rigs, m.rk), left = [], i, b, n, l, rn = m.rk.loadedName, now = S.rigs && S.rigs.loadedName, all,
        unk = ok !== true && !other && m.sent, went = here ? '' : mvInto(), part = false;
      if (!here && typeof now === 'string') why = '기기의 Rig가 바뀜 (지금 ' + (now || '이름 없음') + (now === rn ? ', ID 다름' : '') + ')';
      // v0.33.0: with one block not done the others stay too: one that read as sent may still fall back to its defaults
      for (i = 0; i < m.blks.length; i++) part = part || (!m.blks[i].done && (m.blks[i].sent || m.blks[i].outOk));
      for (i = 0; i < m.blks.length; i++) {
        b = m.blks[i];
        if ((b.done && !part) || !(b.sent || b.outOk)) continue;
        if (!unk) {
          n = here ? slotOf(b, S.slots) : 0;
          // a step that did not take leaves its block where it was, values and all
          if (here && n > 0 && !b.outOk) continue;
          if (here) { b.out = n <= 0; if (n > 0) b.at = n; }
        }
        left.push(b);
      }
      unk = unk && left.length > 0;
      if (left.length) {
        // cur: the Scene the 켜짐 kept belongs to (mvScene)
        MV.pend = { rig: m.rk, blks: left, step: m.step, why: why, seen: false, cur: m.cur, ord: m.ord };
        // the box in '확인할 것' says it too (its lists come from the screen, read before the move); mvKnown takes it off
        if (unk) { MV.pend.unk = true; MV.pend.why = why + UNK; }
      } else if (m.undo) MV.pend = null;
      // v0.25.1: every block got its values and scene states back and only the read that compares them stopped: kept as
      // a move not compared (the first 저장 stops, 다시 읽기 compares)
      for (i = 0, all = m.blks.length > 0; i < m.blks.length; i++) all = all && m.blks[i].done;
      if (all && here && !left.length) MV.diff = { rig: m.rk, words: '다시 읽어 비교 못 함 (' + why + ')', seen: false, blks: m.blks.concat(m.mates || []) };
      l = left.length && !unk ? pendLists(MV.pend) : null;
      status();
      say(went + (m.sent ? m.stopW : m.notW) + ': ' + m.step + ' · ' + why +
        (unk ? ' · 기기를 못 읽어 변경 여부 미확인 · 다시 읽기 뒤 편집 탭의 확인할 것'
          : l ? (here ? '' : ' · ' + rn + '에서') + (l.outT.length ? ' · 빠진 블록: ' + l.outT.join(', ') : '') + (l.backT.length ? ' · 값을 못 되쓴 블록: ' + l.backT.join(', ') : '') +
          (l.who.length ? ' · ' + l.who.join(', ') + WHO : here && e && (e.mv === 'twin' || e.mv === 'same') ? ' · 기기에서 Rig 다시 불러오기' : here ? ' · 편집 탭의 ' + wayOut(m) : ' · ' + wayOut(m) + '는 기기에서 ' + rn + ' Rig를 다시 부른 뒤')
          : m.sent ? ' · 저장 전이라 기기에서 Rig를 다시 부르면 처음 상태' : ' · 바뀐 것 없음') + (all && here && !left.length ? ' · 다시 읽기로 비교' : '') + slow + (m.lost ? ' · 기다리던 값 안 보냄' : '') + (m.ord && m.ord.also ? m.ord.also() : ''));
      if (left.length) {
        menu();
        if (!root.activeElement) todoSee();
      }
      if (m.fell) m.fell(left.length > 0 || m.sent);
    });
  }
  // the blocks a stopped move left: out of the chain (with the slot it came from) and back in without their values
  // (with its slot), on the move's rig as read now, or, another rig on the unit, as the move left them there
  function pendLists(p) {
    var r = { out: [], back: [], outT: [], backT: [], who: [] }, here = sameRig(S.rigs, p.rig), i, b, n;
    for (i = 0; i < p.blks.length; i++) {
      b = p.blks[i];
      n = here ? slotOf(b, S.slots) : b.out ? 0 : b.at;
      if (n < 0) r.who.push(b.type + ' (' + typeAt(b.type, S.slots) + '번 칸)');
      else if (n) { r.back.push(b.type + ' (' + n + '번 칸)'); r.backT.push(b.type); }
      else { r.out.push(b.type + ' (' + b.from + '번 칸에서)'); r.outT.push(b.type); }
    }
    return r;
  }
  // ' · 빠진 블록: … · 값을 못 되쓴 블록: …' of a stopped move on the rig on the screen ('' none). 저장 and 새 이름으로
  // 저장 (GUARD, as ucStop): the first press stops and names them, the next asks with them and goes only on yes
  function mvHeld() {
    var p = MV.pend, l;
    if (!p || !sameRig(S.rigs, p.rig)) return '';
    // v0.27.1 (C2) not known yet (the read after the stop failed): words of their own, so 저장 stops and the record keeps it
    if (p.unk) return UNK;
    l = pendLists(p);
    return (l.out.length ? ' · 빠진 블록: ' + l.out.join(', ') : '') + (l.back.length ? ' · 값을 못 되쓴 블록: ' + l.back.join(', ') : '') + (l.who.length ? ' · ' + l.who.join(', ') + WHO : '');
  }
  // v0.25.1 (M03, M04): then a move of the rig on the screen kept as not read back as sent (MV.diff) stops the first
  // press after it, and the next asks with it. GUARD.done(k): save() calls it when the device confirmed a save of rig k
  // (where it calls ucDone): the rig is held as it is, nothing is kept for it
  GUARD.stop = function () {
    var h = mvHeld(), d = MV.diff, g = S.wentAt;
    // v0.33.0: a run that stopped on another Rig may have left values in this one
    if (g && !g.seen && sameRig(S.rigs, g.rig)) {
      g.seen = true;
      return '저장 안 함 · ' + g.w + '이대로 저장하려면 저장 한 번 더';
    }
    if (h && !MV.pend.seen) {
      MV.pend.seen = true;
      return '저장 안 함 · 옮기다 멈춘 블록' + h + (pendLists(MV.pend).who.length ? '' : ' · ' + wayOut(MV.pend) + ' 먼저') + ' · 이대로 저장하려면 저장 한 번 더';
    }
    if (!d || d.seen || !sameRig(S.rigs, d.rig)) return '';
    d.seen = true;
    return '저장 안 함 · 옮긴 뒤 비교 안 됨: ' + d.words + ' · 다시 읽기로 비교, 또는 기기 값으로 저장하려면 저장 한 번 더';
  };
  GUARD.keep = function () {
    var h = mvHeld(), d = MV.diff, g = S.wentAt;
    return [g && sameRig(S.rigs, g.rig) ? ' · 다른 Rig를 옮기던 값이 들어갔을 수 있음 · 이대로 저장' : '', h ? ' · 옮기다 멈춘 블록을 이대로 저장' + h : '', d && sameRig(S.rigs, d.rig) ? ' · 옮긴 뒤 비교 안 된 것을 기기 값으로 저장: ' + d.words : ''];
  };
  GUARD.done = function (k) {
    if (MV.diff && sameRig(MV.diff.rig, k)) MV.diff = null;
    if (MV.owe && sameRig(MV.owe.rig, k)) MV.owe = null;
    if (S.wentAt && sameRig(S.wentAt.rig, k)) S.wentAt = null;
  };
  // v0.25.2 (plan v0.25.2 B rmt, for keep): the words of what a move left unresolved on the rig on the screen ('' none):
  // a move that stopped holding blocks, and a move not read back as sent, joined with ' · '. Reads only
  GUARD.note = function () {
    var h = mvHeld(), d = MV.diff, l = [];
    // v0.34.2 not read since the stop: the blocks of the run by name, for the page after this one
    if (h && MV.pend.unk) h = ' · 변경 여부 미확인 · 빠졌을 수 있는 블록: ' + MV.pend.blks.map(function (b) { return b.type + ' (' + b.from + '번 칸에서)'; }).join(', ') + ' · 기기에서 Rig를 다시 부르면 저장된 상태';
    if (h) l.push('옮기다 멈춘 블록' + h);
    if (d && sameRig(S.rigs, d.rig)) l.push('옮긴 뒤 비교 안 됨: ' + d.words);
    return l.join(' · ');
  };
  // the block in slot s one slot to the front (d -1) or back (d 1), the neighbour into its slot
  // v0.34.2: at once, without the switch or a question (the owner's decision: an order is changed by the hand alone); 되돌리기 after it
  function moveBlock(s, d) {
    var name = S.rigs && S.rigs.loadedName, t = s.n + d, o = S.slots[t - 1], A, B, m;
    if (S.busy || !canWrite() || moveOk(s, d) !== '') return;
    A = mvBlk(s, t);
    B = o.empty ? null : mvBlk(o, s.n);
    m = { name: name, rk: rigKey(S.rigs), blks: B ? [A, B] : [A], ops: [], step: '읽기', sent: false, undo: false, ing: '블록 옮기는 중', stopW: '블록 옮기기 멈춤', notW: '블록 옮기지 않음',
      // v0.30.0: moved, its sheet opens again on the new slot (one more ↑ / ↓ from there), unless another tab or sheet was
      // opened meanwhile or the remote was closed; its reads are those of any block sheet
      after: function (c) {
        if (c.ok && S.off === m.off && S.tab === 'edit') dgOffer(dgBack(m.rk, m.blks.map(function (b) { return { type: b.type, name: b.name, from: b.from, to: b.to, mate: b.mate }; })));
        if (S.off === m.off && S.tab === 'edit' && !S.sheet && S.slots[t - 1] && S.slots[t - 1].type === s.type) openSlot(t);
      } };
    mvGo(m, function () {
      return Promise.all([valuesOf(s), B ? valuesOf(o) : null, api.get(CHAIN)]).then(function (r) {
        var rt = r[2] && typeof r[2] === 'object' ? r[2].Routing : undefined;
        A.v = r[0].v; A.meta = r[0].meta; A.keys = r[0].keys;
        if (B) { B.v = r[1].v; B.meta = r[1].meta; B.keys = r[1].keys; }
        if (rt !== 'S') throw sayErr('경로(Routing)가 직렬 S로 읽히지 않음 (' + (rt == null ? '값 없음' : rt) + ')');
        return fresh(name, true);
      }).then(function (f) {
        var sl = f.sl, c = scenesOf(f.fs, sl), w, i, x;
        if (!sameBlk(sl[s.n - 1], s) || (B ? !sameBlk(sl[t - 1], o) : !(sl[t - 1] && sl[t - 1].empty))) throw mvErr('slot');
        if ((w = blockWhy(sl[s.n - 1], sl) || (B ? blockWhy(sl[t - 1], sl) : '') || sceneWhy(c, f.fs, [s.n, t]))) throw sayErr(w);
        mvFrom(m, f, c);
        for (i = 0; i < c.list.length; i++) {
          x = c.list[i];
          A.st[x.n] = f.fs['Scene' + x.n + '_' + (s.n - 1 + c.base) + '_Mode'];
          if (B) B.st[x.n] = f.fs['Scene' + x.n + '_' + (t - 1 + c.base) + '_Mode'];
        }
        m.ops.push(outOp(A, s.n));
        if (B) m.ops.push(outOp(B, t), inOp(B, s.n));
        m.ops.push(inOp(A, t));
      });
    });
  }
  // 다시 넣기: each block a move left out goes into an empty slot (where it was, else where it was going) and every block
  // of that move not given its values back gets its values and scene states (as the move would have)
  function moveUndo() {
    var p = MV.pend, name = S.rigs && S.rigs.loadedName, m;
    if (!p || S.busy || !canWrite() || !sameRig(S.rigs, p.rig)) return;
    m = { name: name, rk: rigKey(S.rigs), blks: p.blks, ops: [], step: '읽기', sent: false, undo: true, ing: '다시 넣는 중', stopW: '다시 넣기 멈춤', notW: '다시 넣지 않음' };
    mvGo(m, function () {
      return fresh(name, true).then(function (f) {
        var sl = f.sl, c = scenesOf(f.fs, sl), used = {}, ns = [], i, b, n, w;
        for (i = 0; i < m.blks.length; i++) {
          b = m.blks[i];
          b.done = false;
          b.outOk = true;
          n = slotOf(b, sl);
          if (n < 0) throw sayErr(b.type + ':' + WHO);
          b.out = !n;
          if (n) { b.at = n; ns.push(n); continue; }
          n = sl[b.from - 1] && sl[b.from - 1].empty && !used[b.from] ? b.from : sl[b.to - 1] && sl[b.to - 1].empty && !used[b.to] ? b.to : 0;
          if (!n) throw sayErr(b.type + ': 넣을 빈 칸이 없음 (' + b.from + '번·' + b.to + '번)');
          used[n] = 1;
          ns.push(n);
          m.ops.push(inOp(b, n));
        }
        if ((w = sceneWhy(c, f.fs, ns))) throw sayErr(w);
        mvFrom(m, f, c);
        // the 켜짐 kept belongs to the Scene of the run that stopped
        m.cur = p.cur;
        if (m.scn) mvScene(m, c);
      });
    });
  }
  ACT.mvsw = function () { MV.on = MV.sw = !MV.on; tabDraw(); if (S.cur && S.sheet === 'block') mvRedraw(); };
  ACT.mv = function (t) { if (S.cur) moveBlock(S.cur.s, +t.getAttribute('data-v') < 0 ? -1 : 1); };
  ACT.mvundo = function () { moveUndo(); };
  // v0.25.1 (M03, M04): 다시 읽기 while a move is kept compares it again once the read of the screen is in, on the same
  // rig: one value read per block of it (2 at most) and the scene states as read; all as sent lets it go. Nothing kept:
  // nothing more is read. Another rig read: the move is not on the unit any more (a rig loaded again is as saved)
  ACT.reload = (function (f) {
    return function (t, ev) {
      var d = MV.diff, my = S.ld, r = f(t, ev);
      if (d && S.ld !== my) mvAgain(d, S.ld, S.lp);
      return r;
    };
  })(ACT.reload);
  function mvAgain(d, my, lp) {
    lp.then(function (ok) {
      var l = [], i;
      if (!ok || my !== S.ld || MV.diff !== d) return;
      if (!sameRig(S.rigs, d.rig)) { MV.diff = null; return; }
      for (i = 0; i < d.blks.length; i++) l.push(mvRead(d.blks[i]));
      return Promise.all(l).then(function (got) {
        var c;
        if (my !== S.ld || MV.diff !== d || !sameRig(S.rigs, d.rig)) return;
        c = mvCmp(d.blks, got);
        if (c.ok) MV.diff = null;
        else d.words = c.bad;
        say('옮긴 블록 다시 비교: ' + (c.ok ? '맞음' : c.bad));
      });
    });
  }
  // v0.27.1 (GPT review v0.7.0 C2): 다시 읽기 while a stopped move is not known (MV.pend.unk) looks at the read of the
  // screen once it is in, on the move's rig: a block whose out step was not confirmed and that is still in the chain
  // never left (dropped); the others are out of the chain or back in at the slot read. Nothing left: the move changed
  // nothing. Another rig read: left as it is (as MV.pend). Reads only (the screen's read, nothing more)
  ACT.reload = (function (f) {
    return function (t, ev) {
      var p = MV.pend, my = S.ld, r = f(t, ev);
      if (p && p.unk && S.ld !== my) mvKnown(p, S.ld, S.lp);
      return r;
    };
  })(ACT.reload);
  function mvKnown(p, my, lp) {
    lp.then(function (ok) {
      var left = [], i, b, n, l, w;
      if (!ok || my !== S.ld || MV.pend !== p || !p.unk || !sameRig(S.rigs, p.rig)) return;
      for (i = 0; i < p.blks.length; i++) {
        b = p.blks[i];
        n = slotOf(b, S.slots);
        if (n > 0 && !b.outOk) continue;
        b.out = n <= 0;
        if (n > 0) b.at = n;
        left.push(b);
      }
      if (!left.length) {
        MV.pend = null;
        status();
        return say('멈춘 옮기기 다시 확인: 블록이 제자리에 있음 · 바뀐 것 없음');
      }
      p.blks = left;
      p.unk = false;
      p.seen = false;
      if (p.why.slice(-UNK.length) === UNK) p.why = p.why.slice(0, -UNK.length);
      l = pendLists(p);
      w = [];
      if (l.out.length) w.push('빠진 블록: ' + l.out.join(', '));
      if (l.back.length) w.push('값을 못 되쓴 블록: ' + l.back.join(', '));
      if (l.who.length) w.push(l.who.join(', ') + WHO);
      status();
      say('멈춘 옮기기 다시 확인: ' + w.join(' · ') + (l.who.length ? '' : ' · 편집 탭의 ' + wayOut(p)));
    });
  }
  // ---- [T3] end

  // ---- [T4] 탭 (v260/tabs only): tabGo tabDraw tabBar tabPut; S.tab, PANE, ACT.tab
  // v0.26.0 (plan v0.26.0 A and B.0): four tabs at the bottom, 연주 · 편집 · Rig · 기기; the remote opens on 연주 (S.tab, not
  // kept). 편집 holds the screen of v0.25.2 as it was (지금 Scene, 누르는 범위, the grid and its sheets). 다시 읽기
  // stays on every tab (v0.27.0: the 메뉴 button is gone, [T11]); 블록 넣기, 저장, 복사본 만들기 and the lock box show on 편집 only (CSS [T4]; drawLock as
  // before). A tab tap sends nothing: an open sheet closes first (shut), then the tab shows from the top. A read of the
  // screen keeps the tab. What the other tabs show comes from their sections, drawn after every drawGrid while the tab
  // shows (tabDraw is drawGrid's last line):
  //   VIEW.rigNav()      연주, #frr-pl-nav: 이전·다음 Rig ([T6])
  //   VIEW.playScenes()  연주, #frr-pl-sc: 지금 Scene, the scene buttons, Bank ([T5])
  //   VIEW.playTools()   연주, #frr-pl-tools (v0.27.0)
  //   PANE.rig(box)      the Rig pane ([T6]); PANE.dev(box) the 기기 pane ([T7]): each builds its frame once, then
  //                      updates parts (typed text, an open row and a report shown survive a redraw)
  // The 연주 parts are set only when their html changed, so a button held under the finger is not replaced. v0.30.0 (P1 1):
  // the same html can sit on buttons turned off meanwhile (a tap that found another rig, S.stale until it is read): sync
  S.tab = 'play';
  var PANE = {}, TABS = [['play', '연주'], ['edit', '편집'], ['rig', 'Rig'], ['dev', '기기']], TABH = {};
  function tabBar() {
    var h = '', i, k;
    for (i = 0; i < TABS.length; i++) {
      k = TABS[i][0];
      h += '<button type="button" role="tab" id="frr-tab-' + k + '" data-a="tab" data-v="' + k + '" aria-selected="' + (S.tab === k) + '" aria-controls="frr-t-' + k + '">' + sg(k, 22) + TABS[i][1] + '</button>';
    }
    return h;
  }
  function tabGo(k) {
    var i, known = false;
    for (i = 0; i < TABS.length; i++) known = known || TABS[i][0] === k;
    if (!known) return;
    if (S.tab !== k) modeEnd('tab');
    if (S.sheet) shut();
    S.tab = k;
    if (el.scr) el.scr.scrollTop = 0;
    tabDraw();
  }
  function tabDraw() {
    var k = S.tab, p = { play: el.tPlay, edit: el.tEdit, rig: el.tRig, dev: el.tDev }, b, i, x;
    if (!el.tabs) return;
    el.frr.setAttribute('data-tab', k);
    b = el.tabs.querySelectorAll('[data-a="tab"]');
    for (i = 0; i < b.length; i++) b[i].setAttribute('aria-selected', String(b[i].getAttribute('data-v') === k));
    for (x in p) if (p.hasOwnProperty(x) && p[x]) p[x].hidden = x !== k;
    if (k === 'play') {
      tabPut('nav', el.plNav, VIEW.rigNav ? VIEW.rigNav() : '');
      tabPut('sc', el.plSc, VIEW.playScenes ? VIEW.playScenes() : '');
      tabPut('tools', el.plTools, VIEW.playTools ? VIEW.playTools() : '');
    } else if (k === 'edit') {
      if (PANE.edit) PANE.edit(el.tEdit);
    } else if (k === 'rig') {
      if (PANE.rig) PANE.rig(el.tRig);
    } else if (k === 'dev') {
      if (PANE.dev) PANE.dev(el.tDev);
    }
  }
  function tabPut(id, box, h) {
    h = h == null ? '' : String(h);
    if (!box) return;
    if (TABH[id] === h) return sync();
    TABH[id] = h;
    box.innerHTML = h;
  }
  // v0.31.0 from a button of a pane (연주's Rig 목록) the focus goes to the tab: the button is hidden with its pane
  ACT.tab = function (t) {
    tabGo(t.getAttribute('data-v'));
    if (el.tabs && !el.tabs.contains(t)) fGo(el.tabs.querySelector('[aria-selected="true"]'));
  };
  // ---- [T4] end
  // · two lines between the sections (plan v0.26.0 B.0), so that the inserts of wave 2 do not touch each other;
  // · each section reaches the core through CAN, VIEW, PANE, ACT and wraps only functions of its own
  // ---- [T5] 연주 (v260/play only)
  // v0.26.0 (plan v0.26.0 A and play, user decision 범위 C): the 연주 tab plays, it does not edit. #frr-pl-sc shows the
  // scene now and one large button per scene of the bank shown (cols, bankOf: as the grid), at the bottom of the pane
  // for the thumb; the scene now is marked by its 지금 tag, aria-current and a border (not by colour alone); Bank A / B
  // with more than three scenes (ACT.bank, no request); a two-state scene is a cell that says so, not a button. No value,
  // block or scene-state control here (편집 holds them). A tap recalls the scene on any rig, a song rig too: a recall
  // changes no saved file (the device keeps the rig as it was saved; H-45 ⑥ whether it turns dirty on). CAN.play: the
  // FootSwitch read and the scene mapping confirmed (whyNot adds: the last read worked and named the rig). playFire:
  // Chain and FootSwitch read again, then the rig (rigNow); the same rig and still a one-state scene switch, then one
  // PUT FootSwitch {SceneActive<n>: true} through api.fs (its allow-list and fsOk as before) and the FootSwitch read
  // back: 4 GET, 1 PUT. Another rig: nothing sent, the screen read again; a switch changed: nothing sent, read again.
  // fire() (the 편집 tab's scene sheet, TST rigs) is unchanged.
  CAN.play = function () { return !S.fs ? 'Scene 정보를 못 읽음' : !S.scn || !S.scn.ok ? ((S.scn && S.scn.why) || 'Scene 확인 못 함') : ''; };
  // v0.34.0 (plan v0.33.0 part 1, 3.3) what a Scene stores, drawn from the chain and the FootSwitch read for the screen (no
  // block is read here): the path of the rig as the Scene now stores it, and on each pad the blocks the one-state Scenes do
  // not all store alike, in chain order, PL_MAX at most
  var PL_MAX = 5;
  function modeCls(m) { return m === 1 ? '' : m === 2 ? ' off' : ' kep'; }
  function stripHtml(x) {
    var h = '', i, s;
    for (i = 0; i < S.slots.length; i++) {
      s = S.slots[i];
      h += s.empty ? '<u></u>' : plate(kindOf(s.type), s.unknown ? ' unk' : modeCls(x && !x.two ? modeAt(x.n, s.n) : 0), 16);
    }
    return h ? '<div class="strip" aria-hidden="true">' + h + '</div>' : '';
  }
  function plDiff() {
    var c = S.scn, l = [], one = [], i, j, m;
    for (i = 0; c && c.ok && i < c.list.length; i++) if (!c.list[i].two) one.push(c.list[i].n);
    for (i = 0; one.length > 1 && i < S.slots.length; i++) {
      for (j = 1, m = cvBlk(S.slots[i]) ? modeAt(one[0], S.slots[i].n) : null; j < one.length && m !== null; j++) if (modeAt(one[j], S.slots[i].n) !== m) { l.push(S.slots[i]); break; }
    }
    // ab: the Scenes do not all store the same amp side
    for (l.ab = false, j = 1; j < one.length; j++) if (S.fs['SceneDoubleSwitch' + one[j]] !== S.fs['SceneDoubleSwitch' + one[0]]) l.ab = true;
    return l;
  }
  function plSide(x) { var v = S.fs['SceneDoubleSwitch' + x.n]; return v === 1 || v === 2 ? stateName(0, v) : ''; }
  function plRows(x, l) {
    var h = '', i, m;
    for (i = 0; i < l.length && i < (l.length > PL_MAX ? PL_MAX - 1 : PL_MAX); i++) {
      m = modeAt(x.n, l[i].n);
      h += '<i class="' + (m === 1 ? 'on' : '') + '">' + plate(kindOf(l[i].type), modeCls(m) + ' xs', 14) + '<span>' + esc(l[i].name) + '</span></i>';
    }
    return h ? '<i class="pdl" aria-hidden="true">' + h + (l.length > PL_MAX ? '<i class="more">+' + (l.length - PL_MAX + 1) + '</i>' : '') + '</i>' : '';
  }
  // the line under the Scene now: its amp side, and when it was read while the unit is not followed ([T12] VIEW.playAge)
  function plLine(now) {
    var l = [now && !now.two && plSide(now) ? '앰프 <b>' + plSide(now) + '</b>' : '', VIEW.playAge ? VIEW.playAge() : ''].filter(Boolean).join(' · ');
    return l ? '<p class="plm">' + l + '</p>' : '';
  }
  VIEW.playScenes = function () {
    var c = S.scn, k, h, i, x, now, cur, nm, on, l;
    // nothing read yet (the first read on the way): the header says 기기 읽는 중
    if (!S.rigs && !S.stale) return '';
    if (!S.rigs) return deadHtml();
    if (!S.fs || !c) return '<p class="mu">Scene 정보를 못 읽음 · 다시 읽기</p>';
    if (!c.list.length) return '<p class="mu">Scene 스위치 없음 · 기기 Hardware Assign에서</p>';
    k = cols();
    on = canDo('play') && !S.busy;
    now = sceneBy(c.cur);
    l = plDiff();
    nm = now && now.label.slice(now.short.length + 1);
    h = '<div class="plh"><p class="plnow"><em>지금</em><b' + (now ? '>' + now.short + (nm ? ' <span>' + esc(nm) + '</span>' : '') : ' class="no">Scene 확인 못 함') + '</b></p>' +
      plLine(now) + stripHtml(now) + '</div>';
    if (c.list.length > 3) h += '<div class="seg" role="group" aria-label="뱅크">' + bankBtn('A') + bankBtn('B') + '</div>';
    h += '<div class="pad k' + k.length + '">';
    for (i = 0; i < k.length; i++) {
      x = k[i];
      cur = c.cur === x.n;
      nm = x.label.length > x.short.length ? x.label.slice(x.short.length + 1) : '';
      h += x.two ? '<span class="pb two"><b>' + x.short + '</b><span>두 상태 · 기기에서</span></span>'
        : '<button type="button" class="pb' + (cur ? ' now' : '') + '" data-a="plfire" data-v="' + x.n + '" data-can="play"' + (on ? '' : ' disabled') + (cur ? ' aria-current="true"' : '') +
          ' aria-label="Scene ' + esc(x.label) + ' 부르기' + (cur ? ' (지금 Scene)' : '') + '"><b>' + x.short + '</b><span>' + esc(nm) + '</span>' + (cur ? '<em>지금</em>' : '') + plRows(x, l) + (l.ab ? '<small aria-hidden="true">앰프 <b>' + (plSide(x) || '그대로') + '</b></small>' : '') + '</button>';
    }
    h += '</div>';
    // why the buttons are off: the mapping not confirmed, or (a read failed, no rig name) whyNot's line
    if (!c.ok) h += '<p class="hint">' + esc(c.why) + ' · 기기 화면에서</p>';
    else if (!canDo('play')) h += '<p class="hint">' + esc(whyNot('play')) + '</p>';
    return h;
  };
  ACT.plfire = function (t) { playFire(+t.getAttribute('data-v')); };
  function playFire(n) {
    var x = sceneBy(n), body = {}, my, k, got, moved = false, off0 = S.off;
    if (S.busy || !canDo('play') || !x || x.two) return;
    body['SceneActive' + n] = true;
    S.busy = true;
    status(x.label + ' 부르는 중');
    my = S.ld;
    k = rigKey(S.rigs);
    Promise.all([api.get('/Evil/Engine/Patch/Chain'), api.get(FS)]).then(function (r) {
      got = r;
      // my was taken before the chain read: a read of the screen started since is newer, this one is not used
      return rigNow(my);
    }).then(function (rg) {
      var c, sl, e;
      // v0.27.1 (C1) closed while the reads were on the way: no recall (wrote() says nothing)
      if (S.off !== off0) throw offErr();
      S.rigs = rg || {};
      if (!sameRig(S.rigs, k)) {
        S.stale = true;
        drop();
        load(rigMsg(k));
        e = lockErr();
        e.changed = true;
        throw e;
      }
      sl = slotsOf(got[0] || {});
      c = scenesOf(got[1], sl);
      if (!c || !c.ok || !sceneBy(n, c) || sceneBy(n, c).two) { e = new Error('scene'); e.status = -1; e.scene = true; throw e; }
      S.fs = got[1];
      S.scn = c;
      moved = keep(sl);
      return track(api.fs(body));
    }).then(function () { return api.get(FS); }).then(function (fs) {
      var now;
      S.busy = false;
      S.fs = fs || S.fs;
      S.scn = scenesOf(S.fs, S.slots);
      drawScenes();
      status();
      // the device took the write; what it did is what the read after it shows (the line as fire() writes it)
      now = S.scn && S.scn.cur && sceneBy(S.scn.cur);
      el.st.textContent = x.label + (fs && fs.LastScene === n - 1 ? ' 부름' : ' 부름 보냄 · 읽은 지금 Scene: ' + (!fs ? '확인 못 함' : (now ? now.label : '확인 못 함') + ' (요청과 다름)')) +
        (moved ? ' · 칸 다시 읽음' : '') + ' · ' + el.st.textContent;
    }, function (e) {
      S.busy = false;
      if (e && e.scene) { load().then(function (ok) { if (ok) status(x.label + ': Scene 스위치가 바뀌어 부르지 않음 · 다시 읽음'); }); return; }
      // a newer read of the screen decides (wrote() would call a song rig '곡 Rig로 바뀜' here)
      if (e && e.old && !S.stale) { S.wf++; status('다시 읽는 중이라 안 보냄 · 읽은 화면에서 다시'); return; }
      wrote(e);
    });
  }
  // ---- [T5] end
  // ·
  // ·
  // ---- [T6] Rig (v260/rig only)
  // v0.26.0 (plan v0.26.0 A, B.0 and rig, 범위 C): the Rig tab (the device's rig list in its order, a search, a row that
  // opens to 불러오기; 복사본 만들기 / 새 이름으로 저장 of the rig now through the core's copy and saveAs) and Rig
  // 불러오기, also from 연주 (VIEW.rigNav: the previous and next rig of the list, a 600 ms press loads). Loading is one
  // POST /Evil/API/Rigs/loadRigConfirm with one argument per press (CAN.loadArg: only the argument the press just
  // prepared passes api.call; LD.arg is set right before and cleared right after the call is made), behind the switch
  // '시험 기능: Rig 불러오기' (off; once turned on kept on this phone with the form that worked, LD_KEY), after, in
  // order: nothing on the way, nothing unresolved on the rig now (a refusal, no request), a fresh Rigs read (the rig now
  // and the target in the list, the ids in the names' order), unsaved changes asked. The argument is the rig's id
  // (RigIds beside RigNames), the name when the answer has no ids or the device answered 504 to the id (on the next
  // press; never sent again by itself). 1.5 s later the screen is read again (once more when it still shows the rig
  // before) and compared: '<name> 불러옴' / '기기는 그대로' / '열린 Rig X (요청 Y와 다름)'; the lock follows the name
  // read, as always. Device check H-45 (the argument form, dirty after a load).
  // LD: on (the switch), form ('id' | 'name' | '': the form that worked), ok (loads read back as asked), bad (504s per
  // form, this page), arg (the argument of the press on its way), wrote (the rig this page wrote to that the device
  // answered, until a save of it, another rig or a load: the unit may not flag a value write as dirty), q (the search
  // typed), open / openN (the open row's index and name), list (the names as drawn, for the taps). v0.30.0 (plan v0.30.0
  // P1 3): was (the marks a page before left in the record, until the first good read of this page), prev (the marks now
  // came from there), kept (the marks as stored)
  var LD = { on: false, form: '', ok: 0, bad: { id: 0, name: 0 }, arg: null, wrote: null, was: null, prev: false, kept: '[null,null]', q: '', open: -1, list: null, openN: '' },
    LD_KEY = 'flexrig.remote.load.v1', LDP = { h: {}, inp: false, on: false, hold: null, fired: false, tip: 0 },
    LD_HINT = '<p class="hint">기기에서 확인 전 · 불러온 뒤 기기를 다시 읽어 요청과 비교 · 저장 안 한 변경은 묻고, 확인 안 된 값이 있으면 막음 · 켠 상태는 이 폰에 남음</p>';
  // the stored part, read once ({ v: 1, on, form }; no storage or another shape: off, as a new phone). v0.30.0 wrote and
  // sdirty: the rig (name and id) of LD.wrote and of S.sdirty, each only while it stands
  (function () {
    var o = null, w, s;
    function rig(k) { return k && typeof k === 'object' && typeof k.loadedName === 'string' && /^TST-/.test(k.loadedName) ? rigKey(k) : null; }
    try { o = typeof window !== 'undefined' && window.localStorage ? JSON.parse(window.localStorage.getItem(LD_KEY) || 'null') : null; } catch (e) { o = null; }
    if (o && typeof o === 'object' && o.v === 1 && typeof o.on === 'boolean') {
      LD.on = o.on;
      LD.form = o.form === 'id' || o.form === 'name' ? o.form : '';
      w = rig(o.wrote);
      s = rig(o.sdirty);
      if (w || s) { LD.was = [w, s]; LD.kept = JSON.stringify(LD.was); }
    }
  })();
  function ldPut() {
    var o = { v: 1, on: LD.on, form: LD.form }, m = JSON.parse(LD.kept);
    if (m[0]) o.wrote = m[0];
    if (m[1]) o.sdirty = m[1];
    try { window.localStorage.setItem(LD_KEY, JSON.stringify(o)); } catch (e) { /* no storage: kept for this page */ }
  }
  // v0.30.0 the marks 'this rig has changes no save was confirmed for' (S.sdirty, LD.wrote). ldMine: the rig on screen has
  // one. ldMark: a write to rig k is in. ldKeep (every status()): on a screen that was read, the marks a page before left
  // come back when the rig is the same (name and id), LD.wrote goes with its rig, and the record follows the marks when
  // they changed. A save the device confirmed takes them away (GUARD.done, save); nothing is sent here
  function ldMine() { return !!((S.sdirty && S.sdirty === (S.rigs || {}).loadedName) || (LD.wrote && sameRig(LD.wrote, S.rigs))); }
  function ldMark(k) {
    var was = !LD.prev && !!LD.wrote && sameRig(LD.wrote, k);
    LD.wrote = k;
    LD.prev = false;
    if (was) return;
    ldStore();
    rebase();
  }
  function ldKeep() {
    var w = LD.was, r = S.rigs;
    if (!linked()) return;
    if (w) {
      LD.was = null;
      if (w[0] && !LD.wrote && sameRig(w[0], r)) { LD.wrote = rigKey(r); LD.prev = true; }
      if (w[1] && !S.sdirty && sameRig(w[1], r)) { S.sdirty = r.loadedName; LD.prev = true; }
    }
    if (LD.wrote && !sameRig(LD.wrote, r)) LD.wrote = null;
    if (!ldMine()) LD.prev = false;
    ldStore();
  }
  function ldStore() {
    var r = S.rigs || {}, t;
    if (LD.was) return;
    t = JSON.stringify([LD.wrote, S.sdirty && S.sdirty === r.loadedName ? rigKey(r) : null]);
    if (t === LD.kept) return;
    LD.kept = t;
    ldPut();
  }
  // the device's rig list as names and, beside it, the ids in the same order (null when there are none of that length)
  function rigLists(r) {
    var P = [['RigNames', 'RigIds'], ['rigNames', 'rigIds'], ['AllRigNames', 'AllRigIds']], i, a, b, l;
    r = r || {};
    for (i = 0; i < P.length; i++) {
      a = r[P[i][0]];
      if (!a || typeof a !== 'object' || typeof a.length !== 'number') continue;
      b = r[P[i][1]];
      return { names: names(a), ids: b && typeof b === 'object' && typeof b.length === 'number' && b.length === a.length ? b : null };
    }
    l = rigList(r);
    return l ? { names: l, ids: null } : null;
  }
  function rigNames(r) { var l = rigLists(r); return l ? l.names : null; }
  function rigIds(r) { var l = rigLists(r); return l ? l.ids : null; }
  // the index of the rig now in the list (by its id when the list has ids, else by name; -1 not listed)
  function rigCur(l, r) {
    var i, f = -1;
    r = r || {};
    for (i = 0; l && i < l.names.length; i++) {
      if (l.names[i] !== r.loadedName) continue;
      if (f < 0) f = i;
      if (l.ids && r.loadedID != null && String(l.ids[i]) === String(r.loadedID)) return i;
    }
    return f;
  }
  CAN.load = function () { return !LD.on ? 'Rig 불러오기 꺼짐 (시험 기능)' : !rigNames(S.rigs) ? 'Rig 목록을 못 읽음' : ''; };
  CAN.loadArg = function (x) { return LD.arg !== null && x === LD.arg; };
  // unsaved marks: a write the device answered (not a scene recall) marks the rig it went to; what api.put and api.fs
  // return is unchanged (the same promise)
  api.put = (function (f) {
    return function (p, o) {
      var k = rigKey(S.rigs), x = f(p, o);
      x.then(function () { ldMark(k); }, function () {});
      return x;
    };
  })(api.put);
  api.fs = (function (f) {
    return function (o) {
      var k = rigKey(S.rigs), x = f(o), one = !!o && typeof o === 'object' && /^SceneActive[1-6]$/.test(Object.keys(o)[0] || '');
      if (!one) x.then(function () { ldMark(k); }, function () {});
      return x;
    };
  })(api.fs);
  // a save the device confirmed (dirty false) holds that rig as it is (T3's GUARD.done kept)
  GUARD.done = (function (f) {
    return function (k) {
      var r = f ? f(k) : undefined;
      if (LD.wrote && sameRig(LD.wrote, k)) LD.wrote = null;
      return r;
    };
  })(GUARD.done);
  function ldSay(m) { status(); say(m); }
  // a value waiting or on the way (S.q), or its read-back after the device took it
  function ldQueued() {
    var k, o;
    for (k in S.q) if (S.q.hasOwnProperty(k)) { o = S.q[k]; if (o.busy || o.timer || o.gating || o.next !== null) return true; }
    return ucWait();
  }
  // v0.27.1 (L1), v0.27.1b (GPT review v0.8.0 R): an id (a non-empty string or a finite number, compared as text) twice
  // in the list ids
  function ldDouble(ids) {
    var once = {}, i, v;
    for (i = 0; ids && i < ids.length; i++) {
      v = ids[i];
      if (!(typeof v === 'string' ? v !== '' : typeof v === 'number' && isFinite(v))) continue;
      if (once.hasOwnProperty('k' + String(v))) return true;
      once['k' + String(v)] = 1;
    }
    return false;
  }
  // one path for the Rig tab and 연주: one press, at most one POST. v0.27.0 (plan v0.27.0 A 'Rig 불러오기 다듬기'): a note
  // of a page before alone says where it is cleared; ids without a loadedID (their order cannot be checked) and a hole
  // in the ids at the target (null, '') send the name for that press, compared by name, and leave the form kept as it
  // was; an answer that fails (no answer, an error other than 504) waits 1.5 s, reads the screen and says what the
  // device has open; after the unsaved-changes question the Rigs list is read once more and the POST goes only when the
  // rig now and the target are as they were. v0.27.1 (GPT review v0.7.0 L1): the ids of the list read at the press are
  // each there once, and the target's id is the one beside its name when it was picked (l0, id0); else no POST.
  // 리모컨 닫기 while a read is on the way: nothing sent, nothing said (the screen is read when it opens again).
  // v0.27.1b (GPT review v0.8.0 R, plan ruling 6): a press that uses the ids finds each id once in the list read again
  // after the question too (ldDouble), else no POST
  function rigLoad(name) {
    var w = whyNot('load'), k, h, lt, l0, id0, j, c0 = 0, off0 = S.off;
    if (w) return ldSay(w);
    if (S.busy || S.job || S.fly > 0 || ldQueued()) return ldSay('보내는 중이라 불러오기 안 함 · 끝난 뒤');
    if (ucList().length || (h = holdNow())) {
      lt = leftNow();
      return ldSay(lt && h && !h.sw && !h.cp && !h.hd.length && !h.job && h.note === lt.note ? '이전 접속의 끝나지 않은 작업이 남아 불러오기 막음 · 편집 탭에서 지우기 또는 저장'
        : '확인 안 된 값이 남아 불러오기 막음 · 저장하거나 편집 탭에서 확인');
    }
    l0 = rigLists(S.rigs);
    for (j = 0; l0 && l0.ids && j < l0.names.length; j++) if (l0.names[j] === name) { c0++; id0 = l0.ids[j]; }
    if (c0 !== 1) id0 = undefined;
    S.busy = true;
    status(name + ' 불러오는 중');
    k = rigKey(S.rigs);
    rigNow(S.ld).then(function (r) {
      var l, ids, i, n = 0, at = -1, form, arg, tid, p, cur = [], hit = false, fb;
      // the POST and what follows it (after the checks, and after the question when one was asked)
      function go() {
        shut();
        LD.arg = arg;
        p = track(api.call('/Evil/API/Rigs', 'loadRigConfirm', [arg]));
        LD.arg = null;
        return p.then(function () {
          return wait(SETTLE_MS).then(function () { return load(); }).then(function (ok) {
            return ok && sameRig(S.rigs, k) ? wait(SETTLE_MS).then(function () { return load(); }) : ok;
          }).then(function (ok) {
            var g = S.rigs || {};
            S.busy = false;
            if (!ok) return say('불러오기 보냄 · 확인 읽기 실패');
            if (!sameRig(g, k)) LD.wrote = null;
            if (g.loadedName === name && (tid === null || String(g.loadedID) === String(tid))) {
              LD.ok++;
              if (!fb) LD.form = form;
              ldPut();
              S.bank = '';
              drawGrid();
              return say(name + ' 불러옴');
            }
            if (sameRig(g, k)) return say('불러오기 보냄 · 기기는 그대로 ' + k.loadedName + ' · 기기에서 확인');
            say('불러오기 보냄 · 열린 Rig ' + (g.loadedName || '(이름 없음)') + ' (요청 ' + name + '와 다름)');
          });
        }, function (e) {
          var o, m;
          if (e && e.status === -1) { S.busy = false; return ldSay('불러오기 안 보냄 · ' + (whyNot('load') || '다시 읽기')); }
          if (e && e.status === 504) {
            LD.bad[form]++;
            o = form === 'id' ? (!LD.bad.name ? '이름' : '') : tid !== null && !LD.bad.id ? 'ID' : '';
            m = '기기가 불러오기 인자를 받지 않음 (504, ' + (form === 'id' ? 'ID' : '이름') + ' 형식)' + (o ? ' · 한 번 더 누르면 ' + o + ' 형식' : ' · 기기 탭 API 확인 보고서로');
            return load(m).then(function (ok) { S.busy = false; if (!ok) say(m); });
          }
          // no answer or another error: the device may have opened the rig all the same; the screen says it 1.5 s later
          // (as after an answer), nothing is sent again
          m = e && e.status > 0 ? '불러오기 응답 오류 ' + e.status : '불러오기 응답 없음';
          return wait(SETTLE_MS).then(function () { return load(); }).then(function (ok) {
            var g = S.rigs || {};
            S.busy = false;
            if (!ok) return say(m + ' · 확인 읽기 실패');
            if (!sameRig(g, k)) LD.wrote = null;
            if (g.loadedName === name && (tid === null || String(g.loadedID) === String(tid))) {
              S.bank = '';
              drawGrid();
              return say(m + ' · 기기는 ' + name + ' 열림');
            }
            if (sameRig(g, k)) return say(m + ' · 기기는 그대로 ' + k.loadedName);
            say(m + ' · 열린 Rig ' + (g.loadedName || '(이름 없음)') + ' (요청 ' + name + '와 다름)');
          });
        });
      }
      if (S.off !== off0) { S.busy = false; return; }
      S.rigs = r = r || {};
      if (!sameRig(r, k)) {
        S.busy = false;
        S.stale = true;
        S.cur = null;
        drop();
        load(rigMsg(k));
        return;
      }
      l = rigLists(r);
      for (i = 0; l && i < l.names.length; i++) {
        if (l.names[i] === name) { n++; at = i; }
        if (l.names[i] === r.loadedName) cur.push(i);
      }
      if (n !== 1 || name === r.loadedName) {
        S.busy = false;
        if (name === r.loadedName) return ldSay('지금 열린 Rig: ' + name);
        load(!l ? 'Rig 목록을 못 읽음 · 다시 읽음' : n ? '같은 이름이 둘이라 불러오기 막음: ' + name + ' · 다시 읽음' : '목록에 없는 Rig: ' + name + ' · 다시 읽음');
        return;
      }
      ids = l.ids;
      // ids but no loadedID: the ids' order cannot be checked against the rig now, so this press does not use them
      fb = !!ids && (r.loadedID == null || r.loadedID === '');
      if (fb) ids = null;
      // v0.27.1 (L1) every id (a non-empty string or a finite number) once in the list, compared as text
      if (ldDouble(ids)) { S.busy = false; return ldSay('Rig 목록에 같은 ID가 둘이라 불러오기 막음 · 기기 탭 API 확인 보고서로'); }
      for (i = 0; ids && i < cur.length; i++) hit = hit || (r.loadedID != null && String(ids[cur[i]]) === String(r.loadedID));
      if (ids && cur.length && !hit) { S.busy = false; return ldSay('Rig 목록과 ID 순서가 맞지 않아 불러오기 막음'); }
      form = LD.form === 'id' && ids && !LD.bad.id ? 'id' : LD.form === 'name' && !LD.bad.name ? 'name' : ids && !LD.bad.id ? 'id' : !LD.bad.name ? 'name' : '';
      if (!form) { S.busy = false; return ldSay(LD.bad.id ? '기기가 두 형식 다 받지 않음 · 기기 탭 API 확인 보고서로' : '기기가 불러오기 인자를 받지 않음 (504, 이름 형식) · 기기 탭 API 확인 보고서로'); }
      // the target's id: a non-empty string or a finite number, else (a hole in the list) the name for this press
      tid = ids ? ids[at] : null;
      if (!(typeof tid === 'string' ? tid !== '' : typeof tid === 'number' && isFinite(tid))) tid = null;
      // v0.27.1 (L1) the target's id moved since it was picked (the list changed between the pick and the press)
      if (tid !== null && id0 !== undefined && id0 !== null && id0 !== '' && String(tid) !== String(id0)) {
        S.busy = false;
        load('Rig 목록이 바뀜 (' + name + '의 ID가 고를 때와 다름) · 불러오기 안 보냄 · 다시 읽음');
        return;
      }
      if (form === 'id' && tid === null) {
        if (LD.bad.name) { S.busy = false; return ldSay('ID 목록에 빈 자리가 있어 불러오기 막음 · 기기 탭 API 확인 보고서로'); }
        form = 'name';
        fb = true;
      }
      arg = form === 'id' ? tid : name;
      if (r.dirty === true || (S.sdirty && S.sdirty === r.loadedName) || (LD.wrote && sameRig(LD.wrote, r))) {
        if (!window.confirm(r.loadedName + '에 저장 안 한 변경이 있음 · 버리고 ' + name + ' 불러오기')) { S.busy = false; return ldSay('불러오기 취소'); }
        // the question may have stayed open while the device changed: the list once more; the rig now the same, the
        // target once in it (by id: at the same place with the same id)
        return rigNow(S.ld).then(function (r2) {
          var l2, j, n2 = 0, at2 = -1, own = false;
          if (S.off !== off0) { S.busy = false; return; }
          S.rigs = r2 = r2 || {};
          l2 = rigLists(r2);
          for (j = 0; l2 && j < l2.names.length; j++) if (l2.names[j] === name) { n2++; at2 = j; }
          if (sameRig(r2, k) && sameRig(r2, r) && n2 === 1 && (form !== 'id' || at2 === at) && (tid === null || (l2.ids && String(l2.ids[at2]) === String(tid)))) {
            // v0.27.2 (GPT review v0.9.0 R9, plan v0.27.2 ruling 5) a press that uses the ids: the rig now still has a
            // loadedID and, where its name is in the list, a row with its name and that id (as the first read's check)
            for (j = 0; ids && l2.ids && j < l2.names.length; j++) own = own || (l2.names[j] === r.loadedName && String(l2.ids[j]) === String(r.loadedID));
            if (ids && (r2.loadedID == null || r2.loadedID === '' || (cur.length && !own))) {
              S.busy = false;
              load('물음 사이에 Rig 목록이 바뀜 (지금 Rig의 ID가 목록과 다름) · 불러오기 안 보냄 · 다시 읽음');
              return;
            }
            // v0.27.1b (R) a press that uses the ids: every id once in this list too
            if (!ids || !ldDouble(l2.ids)) return go();
            S.busy = false;
            load('물음 사이에 Rig 목록이 바뀜 (같은 ID가 둘) · 불러오기 안 보냄 · 다시 읽음');
            return;
          }
          S.busy = false;
          if (!sameRig(r2, k)) { S.stale = true; S.cur = null; drop(); }
          load('물음 사이에 기기가 바뀜 · 불러오기 안 보냄 · 다시 읽음');
        }, function (e) {
          S.busy = false;
          if (e && e.old) return ldSay('다시 읽는 중이라 불러오기 안 함 · 읽은 화면에서 다시');
          fail(e);
        });
      }
      return go();
    }, function (e) {
      // the Rigs read failed (writing stops until a good read, rigNow) or a read of the screen started since decides
      S.busy = false;
      if (e && e.old) return ldSay('다시 읽는 중이라 불러오기 안 함 · 읽은 화면에서 다시');
      fail(e);
    }).then(null, function (e) { S.busy = false; fail(e); });
  }
  // ---- the Rig tab: built once, its parts set only when their html changed (the search text and the open row stay)
  function ldRow() {
    return '<div class="row swr"><div class="rl"><b>Rig 불러오기</b> <i class="try">시험 기능</i><span class="gl">목록의 불러오기 · 연주 탭의 이전·다음</span></div>' +
      '<button type="button" class="tg' + (LD.on ? ' on' : '') + '" data-a="ldsw" aria-pressed="' + LD.on + '" aria-label="시험 기능: Rig 불러오기">' + (LD.on ? '켜짐' : '꺼짐') + '</button></div>';
  }
  function rigPart(box, id, h) {
    var e = box.querySelector('#frr-' + id);
    if (!e || LDP.h[id] === h) return;
    LDP.h[id] = h;
    e.innerHTML = h;
  }
  // [count line, rows]
  function rigRows() {
    var l = rigLists(S.rigs), q = String(LD.q || '').toLowerCase().replace(/^\s+|\s+$/g, ''), h = '', i, n, m = 0, shown = 0, cnt = {}, cur, now, w = whyNot('load');
    if (!l) { LD.list = null; return [S.rigs ? 'Rig 목록을 못 읽음 · 다시 읽기' : S.stale ? '' : '기기 읽는 중', deadHtml()]; }
    LD.list = l.names;
    if (LD.open >= 0 && l.names[LD.open] !== LD.openN) LD.open = l.names.indexOf(LD.openN);
    for (i = 0; i < l.names.length; i++) cnt['=' + l.names[i]] = (cnt['=' + l.names[i]] || 0) + 1;
    cur = rigCur(l, S.rigs);
    for (i = 0; i < l.names.length; i++) {
      n = l.names[i];
      if (q && n.toLowerCase().indexOf(q) < 0) continue;
      m++;
      if (shown >= 300) continue;
      shown++;
      now = i === cur;
      h += '<button type="button" class="rg' + (now ? ' cur' : '') + (/^TST-/.test(n) ? ' tst' : '') + '" data-a="rigrow" data-v="' + i + '" aria-expanded="' + (LD.open === i) + '"' + (now ? ' aria-current="true"' : '') + '><small>' + (i + 1) + '</small><span>' + esc(n) + '</span>' +
        (/^TST-/.test(n) ? '' : '<i>' + sg('lock', 16) + '읽기만</i>') + (now ? '<em>지금</em>' : '') + '</button>';
      if (LD.open !== i) continue;
      h += '<div class="rgo">' + (now ? '<p class="hint">지금 열린 Rig</p>' : cnt['=' + n] > 1 ? '<p class="hint">같은 이름이 둘이라 불러오기 막음</p>'
        // v0.34.2 off: the switch itself, where it is missed (the one under the list stays)
        : !LD.on ? '<button type="button" class="wide" data-a="ldsw">Rig 불러오기 켜기 · 시험 기능</button><p class="hint">기기에서 확인 전 · 켠 상태는 이 폰에 남음</p>'
        : '<button type="button" class="wide pri" data-a="rigload" data-v="' + i + '" data-can="load"' + (S.busy || w ? ' disabled' : '') + ' aria-label="' + esc(n) + ' 불러오기">불러오기</button>' +
        (w ? '<p class="hint">' + esc(w) + '</p>' : '')) + '</div>';
    }
    if (q && !m) h = '<p class="hint">맞는 Rig 없음</p>';
    if (m > shown) h += '<p class="hint">외 ' + (m - shown) + '개 · 찾기로 좁히기</p>';
    return ['기기 목록 ' + (q ? m + '/' : '') + l.names.length + ' · 기기 순서', h];
  }
  // v0.27.0 새 이름으로 저장 lives here only (the menu is gone), with the line about 저장 the menu had
  function rigNowHtml() {
    // nothing read yet
    if (!S.rigs) return '';
    var n = S.rigs.loadedName, c = canDo('copy'), s = canDo('saveas'), f = S.scn, i, h = '<h3>' + (n ? esc(n) + ' <span class="tag">지금</span>' : '지금 Rig') + '</h3>' + stripHtml(f && sceneBy(f.cur));
    if (f && f.list.length) {
      for (i = 0, h += '<p class="rgs">'; i < f.list.length; i++) h += '<span><b>' + f.list[i].short + '</b>' + esc(f.list[i].label.slice(f.list[i].short.length)) + '</span>';
      h += '</p>';
    }
    if (c) h += '<button type="button" class="wide" data-a="copy" data-can="copy"' + (S.busy ? ' disabled' : '') + '>복사본 만들기</button>';
    if (s) h += '<button type="button" class="wide" data-a="saveas" data-can="saveas"' + (S.busy ? ' disabled' : '') + '>새 이름으로 저장</button>' +
      '<p class="hint" id="frr-sv">지금 값으로 새 TST Rig · 그 뒤 편집은 새 Rig · 위의 저장은 이 Rig에 덮어씀</p>';
    if (!c && !s) h += '<p class="hint">' + esc(whyNot(typeof n === 'string' && /^TST-/.test(n) ? 'saveas' : 'copy')) + '</p>';
    return h;
  }
  function rigDraw() { if (el.tRig && PANE.rig) PANE.rig(el.tRig); }
  PANE.rig = function (box) {
    var x;
    if (!box || !box.querySelector) return;
    ldHook();
    if (!box.querySelector('#frr-rq')) {
      box.innerHTML = '<input id="frr-rq" type="search" placeholder="Rig 찾기" aria-label="Rig 찾기" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        '<div id="frr-rn2" class="rgn"></div><p id="frr-rc" class="hint"></p><div id="frr-rl"></div><div id="frr-ld" class="sec"></div>';
      LDP.h = {};
      box.querySelector('#frr-rq').value = LD.q;
    }
    if (!LDP.inp) {
      LDP.inp = true;
      box.addEventListener('input', function (ev) { if (ev.target && ev.target.id === 'frr-rq') { LD.q = ev.target.value; rigDraw(); } });
      // the search key of the keyboard: the list follows every letter already, so it puts the keyboard away
      box.addEventListener('keydown', function (ev) { if (ev.target && ev.target.id === 'frr-rq' && ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229) ev.target.blur(); });
    }
    x = rigRows();
    rigPart(box, 'rc', esc(x[0]));
    rigPart(box, 'rl', x[1]);
    rigPart(box, 'rn2', rigNowHtml());
    // v0.34.2 the Rig now, its 복사본 만들기 or 새 이름으로 저장 above the list; a search shows what it found
    box.querySelector('#frr-rn2').hidden = !S.rigs || !!String(LD.q || '').trim();
    rigPart(box, 'ld', ldRow() + LD_HINT);
  };
  // ---- 연주: the previous and next rig of the device's list (TST rigs too), a press of 600 ms loads
  function rigNavBtn(i, w, a) {
    var n = LD.list && LD.list[i];
    if (typeof n !== 'string') return '<button type="button" class="rnb" disabled aria-label="' + w + ' Rig 없음">' + a + '</button>';
    return '<button type="button" class="rnb" data-a="rignav" data-hold="1" data-v="' + i + '" data-can="load"' + (S.busy || !canDo('load') ? ' disabled' : '') +
      ' aria-label="' + w + ' Rig ' + esc(n) + ' · 길게 눌러 불러오기">' + (w === '이전' ? a + '<span>' + esc(n) + '</span>' : '<span>' + esc(n) + '</span>' + a) + '</button>';
  }
  VIEW.rigNav = function () {
    var l = rigLists(S.rigs), cur;
    ldHook();
    if (!l) return '';
    LD.list = l.names;
    cur = rigCur(l, S.rigs);
    if (cur < 0) return '<p class="hint">지금 Rig가 기기 목록에 없음</p>';
    // v0.31.0 (plan v0.31.0 R3) while Rig 불러오기 is off the two would send nothing: where the rig stands and the way to the list
    if (!LD.on) return '<div class="rnv off"><span class="rnp">Rig ' + (cur + 1) + '/' + l.names.length + '</span><button type="button" data-a="tab" data-v="rig">Rig 목록</button></div>';
    return '<div class="rnv">' + rigNavBtn(cur - 1, '이전', sg('prev', 20)) + '<span class="rnp">Rig ' + (cur + 1) + '/' + l.names.length + '</span>' + rigNavBtn(cur + 1, '다음', sg('next', 20)) + '</div>' +
      '<p class="hint">이전·다음 Rig: 길게 눌러 불러오기 · 기기 목록 순서</p>';
  };
  // the hold (listeners on root, added once from the first PANE or VIEW call): 600 ms on a [data-hold] button loads its
  // rig; pointerup, pointercancel, leaving the button or a move over 10 px ends it; the click after a hold that loaded
  // is not a tap
  function ldHoldEnd() { if (LDP.hold) { clearTimeout(LDP.hold.tm); LDP.hold = null; } }
  function ldHook() {
    if (LDP.on || !root || !root.addEventListener) return;
    LDP.on = true;
    root.addEventListener('pointerdown', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-hold]') : null, n = t && LD.list ? LD.list[+t.getAttribute('data-v')] : null;
      LDP.fired = false;
      ldHoldEnd();
      if (!t || t.disabled || typeof n !== 'string') return;
      // v0.27.0: when the 600 ms are up the button must still be on the screen, on, and for the same rig
      LDP.hold = { t: t, x: ev.clientX || 0, y: ev.clientY || 0, tm: setTimeout(function () {
        LDP.hold = null;
        if (t.isConnected === false || t.disabled || !LD.list || LD.list[+t.getAttribute('data-v')] !== n) return;
        LDP.fired = true;
        rigLoad(n);
      }, 600) };
    });
    function end(ev) { if (LDP.hold && (ev.type !== 'pointerleave' || ev.target === LDP.hold.t)) ldHoldEnd(); }
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('pointerleave', end, true);
    root.addEventListener('pointermove', function (ev) {
      var h = LDP.hold, dx, dy;
      if (!h) return;
      dx = (ev.clientX || 0) - h.x;
      dy = (ev.clientY || 0) - h.y;
      if (dx * dx + dy * dy > 100) ldHoldEnd();
    });
    root.addEventListener('contextmenu', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('[data-hold]')) ev.preventDefault(); });
  }
  // the report line of the 기기 tab's API check ([T7])
  VIEW.loadNote = function () { return 'L form ' + (LD.form || '-') + ' | ok ' + LD.ok + ' | 504 id ' + LD.bad.id + ' name ' + LD.bad.name; };
  ACT.rigrow = function (t) {
    var i = +t.getAttribute('data-v'), b;
    LD.open = LD.open === i ? -1 : i;
    LD.openN = LD.open >= 0 && LD.list ? LD.list[i] : '';
    rigDraw();
    b = root && root.activeElement === t && el.tRig ? el.tRig.querySelector('[data-a="rigrow"][data-v="' + i + '"]') : null;
    if (b && b.focus) b.focus();
  };
  ACT.rigload = function (t) { var n = LD.list && LD.list[+t.getAttribute('data-v')]; if (typeof n === 'string') rigLoad(n); };
  // a short tap: what to do instead, in the header for 4 s (v0.30.0, P1 7: not a result, so not under 방금 nor in 기록)
  ACT.rignav = function () {
    if (LDP.fired) { LDP.fired = false; return; }
    S.tip = '길게 눌러 불러오기';
    status(S.tip);
    clearTimeout(LDP.tip);
    LDP.tip = setTimeout(function () {
      if (el.st.textContent === S.tip) status();
      else if (el.cn && el.cn.textContent === S.tip) cnPut(S.cnBase);
    }, 4000);
  };
  ACT.ldsw = function () {
    LD.on = !LD.on;
    ldPut();
    tabDraw();
    sync();
  };
  // ---- [T6] end
  // ·
  // ·
  // ---- [T7] 기기 (v260/dev only)
  // v0.26.0 (plan v0.26.0 A and dev): the 기기 tab (PANE.dev): 연결, 기기 and its firmware, 리모컨 (version and address),
  // the read-only 기기 API 확인 with its report, the manual and 리모컨 닫기. API 확인 asks, on a press and one request at
  // a time, GET object-meta of the 30 paths of CHK, then GET subtree of the 3 of CHT (Core docs [S12]; a 404 is an
  // answer too): never object-properties (a value could be a Wi-Fi name) and never a write. A failed answer is written
  // down and the next path asked, except 401 or 403 (the device refuses every request) and three lost answers in a row:
  // the check stops there. 멈춤, and closing the remote, stop it before the next request. It runs on any rig and on a
  // stale screen, not while a write is on the way (S.busy, S.job), and changes nothing in S but what req sets (S.ms): no
  // load, no status line. The report (FLEXRIG-API 1, at most 16000 characters, lines past that dropped) holds names and
  // types only: per path its status, top-level keys, property names with a type letter (s n i b a o ?, r read only,
  // e<n> a list of n choices) and the entries of a key that looks like methods with their schema (80 characters); per
  // subtree its size and two levels of names; the /api/v1 addresses this page called that are not the remote's own (the
  // official editor's, from the browser's resource timing: no request); the load line of [T6] (VIEW.loadNote). Each
  // answer is reduced to its line when it comes, so no value is kept; a rig's or the device's name read on the screen is
  // '~' even where a name goes (a tree keyed by rig name). 보고서 복사: the Clipboard API; without it (the
  // device page is http, where Safari has none) or refused, the box selected and the old copy (execCommand, as the
  // manual's 주소 복사); that failing too, the box stays selected to hold and copy.
  var CHK = ['/Evil/Gui', '/Evil/API', '/Evil/API/Rigs', '/Evil/API/Blocks', '/Evil/API/Setlists', '/Evil/API/Setlist', '/Evil/API/Tuner',
      '/Evil/API/Looper', '/Evil/API/Settings', '/Evil/API/GlobalSettings', '/Evil/API/Presets', '/Evil/Engine', '/Evil/Engine/Patch',
      '/Evil/Engine/Patch/Chain', '/Evil/Engine/Patch/Rig', '/Evil/Engine/Patch/Tempo', '/Evil/Engine/FootSwitch', '/Evil/Engine/Pedal1',
      '/Evil/Engine/Pedal2', '/Evil/Engine/Tuner', '/Evil/Engine/Looper', '/Evil/Engine/Metronome', '/Evil/Engine/Tempo', '/Evil/Engine/Setlist',
      '/Evil/Engine/Global', '/Evil/Engine/GlobalEQ', '/Evil/Engine/Settings', '/Evil/Engine/Input', '/Evil/Engine/Output', '/Evil/Gui/Tuner'],
    CHT = ['/Evil/API', '/Evil/Gui', '/Evil/Engine'], CKN = CHK.length + CHT.length, CKMAX = 16000;
  // CK: the check (run, stop '' | 'user' | the status that stopped it, done, z: lost answers in a row, n: 200 / 404 /
  // other, lines, why: the words of a stop, text: the report, sum: the summary line, mask: names not to write); CKV: the pane drawn (box, the html
  // of the run part and of the report part, the message line); CKE: the /api/v1 addresses seen since the remote started
  var CK = { run: false, stop: '', done: 0, z: 0, n: [0, 0, 0], lines: [], why: '', text: '', sum: '', off: 0, my: 0, mask: {} },
    CKV = { box: null, run: null, res: null, msg: '' }, CKE = { l: [], h: {} };
  // resource timing keeps 250 entries by default, which an editor that polls fills: the addresses called from now on are
  // kept too (names only, at most 300; the harnesses have no PerformanceObserver)
  function ckUrl(u) {
    var o = location.protocol + '//' + location.host;
    u = String(u || '');
    if (u.indexOf(o + '/') !== 0) return '';
    u = u.slice(o.length).replace(/[?#].*$/, '');
    try { u = decodeURI(u); } catch (e) { u = String(u); }
    return u.indexOf(BASE + '/') === 0 ? u.slice(0, 200) : '';
  }
  try {
    if (typeof PerformanceObserver === 'function') {
      new PerformanceObserver(function (l) {
        var e = l.getEntries(), i, u;
        for (i = 0; i < e.length && CKE.l.length < 300; i++) {
          u = ckUrl(e[i] && e[i].name);
          if (u && !CKE.h[u]) { CKE.h[u] = 1; CKE.l.push(u); }
        }
      }).observe({ entryTypes: ['resource'] });
    }
  } catch (e) { CKE.l = []; }
  function ckObj(j) { return !!j && typeof j === 'object' && !Array.isArray(j); }
  function ckCut(l, max, sep) { return l.slice(0, max).join(sep) + (l.length > max ? ' +' + (l.length - max) : ''); }
  function ckFlat(v) { return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').slice(0, 200); }
  // a key's type letter: s n i b a o, ? (other or none), then r (read only), e<n> (n choices)
  function ckTy(d) {
    var c = { string: 's', number: 'n', integer: 'i', boolean: 'b', array: 'a', object: 'o' }, o = ckObj(d), t = o ? d.type : null, x = o ? d['x-options'] : null;
    return (typeof t === 'string' && c.hasOwnProperty(t) ? c[t] : '?') + (o && d.readOnly === true ? 'r' : '') + (ckObj(x) && Array.isArray(x.strings) ? 'e' + x.strings.length : '');
  }
  function ckBody(j) { return ' | body ' + (Array.isArray(j) ? 'a' : j === null ? '?' : ckTy({ type: typeof j })); }
  // a name the device holds as a value (a rig's name, the device's) does not go into the report as a key name either
  // (a tree keyed by rig name): '~' (CK.mask, read from the screen when the check starts)
  function ckNm(k) { return CK.mask.hasOwnProperty(k) ? '~' : k; }
  function ckMask() {
    var r = S.rigs || {}, g = S.gui || {}, l = [r.loadedName, g.DeviceName, String(g.DeviceName || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '')], h = {}, i, k = ['RigNames', 'AllRigNames', 'rigNames'];
    for (i = 0; i < k.length; i++) if (Array.isArray(r[k[i]])) l = l.concat(r[k[i]]);
    for (i = 0; i < l.length; i++) if (typeof l[i] === 'string' && l[i]) h[l[i]] = 1;
    return h;
  }
  // a method's entry with its schema as JSON (80 characters): key names kept, of the texts only a type, a name, a title
  // or a description, of the flags readOnly and required; any other value (a default, a list of choices) is its type letter
  function ckFn(n, v) {
    var s = '';
    try {
      s = v === undefined ? '' : JSON.stringify(v, function (k, x) {
        return x === null || typeof x === 'object' ? x : typeof x === 'string' && /^(type|name|title|description)$/.test(k) ? ckNm(x)
          : typeof x === 'boolean' && /^(readOnly|required)$/.test(k) ? x : ckTy({ type: typeof x });
      });
    } catch (e) { s = '?'; }
    return ckNm(n) + '(' + String(s == null ? '' : s).slice(0, 80) + ')';
  }
  // M <status> <path> | top <keys> | props <n>: <name>:<type>, … | <methods key> <n>: <name>(<schema>), …
  function ckMeta(p, s, j) {
    var h = 'M ' + s + ' ' + p, k, t, l = [], i, v, m, x;
    if (s !== 200) return h;
    if (!ckObj(j)) return h + ckBody(j);
    k = Object.keys(j);
    t = ckObj(j.properties) ? j.properties : j;
    for (x in t) if (t.hasOwnProperty(x)) l.push(ckNm(x) + ':' + ckTy(t[x]));
    h += ' | top ' + ckCut(k.map(ckNm), 60, ',') + ' | props ' + l.length + (l.length ? ': ' + ckCut(l, 60, ', ') : '');
    for (i = 0; i < k.length; i++) {
      v = j[k[i]];
      if (!/method|function|command|action/i.test(k[i]) || !v || typeof v !== 'object') continue;
      m = [];
      if (Array.isArray(v)) {
        for (x = 0; x < v.length; x++) m.push(typeof v[x] === 'string' ? ckFn(v[x]) : ckFn(ckObj(v[x]) && typeof v[x].name === 'string' ? v[x].name : '#' + x, v[x]));
      } else {
        for (x in v) if (v.hasOwnProperty(x)) m.push(ckFn(x, v[x]));
      }
      h += ' | ' + ckNm(k[i]) + ' ' + m.length + (m.length ? ': ' + ckCut(m, 40, ', ') : '');
    }
    return h;
  }
  // the size of an answer as read (compact JSON, UTF-8 bytes: req hands over the parsed answer)
  function ckSize(j) {
    var s = '';
    try { s = JSON.stringify(j) || ''; return unescape(encodeURIComponent(s)).length; } catch (e) { return s.length; }
  }
  // T <status> <path> | <size>B | <key>{<n>: <its first 12 key names>} … | keys <other top-level keys>
  function ckTree(p, s, j) {
    var h = 'T ' + s + ' ' + p, k, o = [], n = 0, i, v, w;
    if (s !== 200) return h;
    h += ' | ' + ckSize(j) + 'B';
    if (Array.isArray(j)) return h + ' | array ' + j.length;
    if (!ckObj(j)) return h + ckBody(j);
    k = Object.keys(j);
    for (i = 0; i < k.length; i++) {
      v = j[k[i]];
      if (!ckObj(v)) { n++; continue; }
      w = Object.keys(v).map(ckNm);
      o.push(ckNm(k[i]) + '{' + w.length + (w.length ? ': ' + ckCut(w, 12, ',') : '') + '}');
    }
    return h + (o.length ? ' | ' + ckCut(o, 80, ' ') : '') + (n ? ' | keys ' + n : '');
  }
  // E <n>: the /api/v1 addresses this page called that are not the remote's own (the official editor's), names only.
  // The remote's own: the check's 33, the five objects a read of the screen asks, and the block objects in the chain
  // (/Evil/Engine/Patch/<block>, values and metas: a block sheet and Scene 음량 read them; known from 22 doc 2.1)
  function ckSeen() {
    var own = {}, l = [], h = {}, x = [], i, u, c = ['/Evil/Gui', '/Evil/API/Rigs', '/Evil/API/Blocks', '/Evil/Engine/Patch/Chain', FS],
      blk = /^\/api\/v1\/object-(properties|meta)\/Evil\/Engine\/Patch\/([^\/]+)$/, m;
    for (i = 0; i < CHK.length; i++) own[BASE + '/object-meta' + CHK[i]] = 1;
    for (i = 0; i < CHT.length; i++) own[BASE + '/subtree' + CHT[i]] = 1;
    for (i = 0; i < c.length; i++) own[BASE + '/object-properties' + c[i]] = 1;
    try { if (typeof performance !== 'undefined' && performance.getEntriesByType) x = performance.getEntriesByType('resource') || []; } catch (e) { x = []; }
    for (i = 0; i < x.length + CKE.l.length; i++) {
      u = i < x.length ? ckUrl(x[i] && x[i].name) : CKE.l[i - x.length];
      m = u && blk.exec(u);
      if (u && !own[u] && !h[u] && !(m && !/^(Chain|Rig|Tempo)$/.test(m[2]))) { h[u] = 1; l.push(u.split('/').map(ckNm).join('/')); }
    }
    return l.length ? 'E ' + l.length + ': ' + ckCut(l, 60, ', ') : '';
  }
  // the words of the remote's failure line (fail) for a status that stops the check; fail itself is not called, as it
  // writes the status line
  function ckWhy(s) {
    return s === 403 ? '기기의 HeadRush Remote가 꺼져 있음 · 기기 설정에서 켜고 다시 열기'
      : s === 401 ? '기기에서 PIN 인증(Authorize with PIN)이 켜져 있음 · 리모컨은 PIN 미지원 · PIN 끄기는 믿을 수 있는 집 Wi-Fi에서만'
      : '기기에 연결 안 됨 · 폰과 기기가 같은 Wi-Fi인지 확인';
  }
  function ckReport() {
    var d = new Date(), g = S.gui || {}, c = CK.n, l, e, out = [], len = 0, i, two = function (x) { return ('0' + x).slice(-2); };
    l = ['FLEXRIG-API 1 | remote ' + RV + ' | fw ' + (g.AppVersion != null && g.AppVersion !== '' ? ckFlat(g.AppVersion) : '?') + ' | page ' + ckFlat(location.pathname) +
      ' | ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()),
      'sum | req ' + CK.done + ' | 200 ' + c[0] + ' | 404 ' + c[1] + ' | other ' + c[2] + (CK.stop ? ' | stopped ' + CK.done + '/' + CKN + ' ' + CK.stop : '')].concat(VIEW.moveNote(), CK.lines);
    e = ckSeen();
    if (e) l.push(e);
    try { l.push(VIEW.loadNote ? ckFlat(VIEW.loadNote()) : 'L -'); } catch (x) { l.push('L ?'); }
    if (l.join('\n').length <= CKMAX) return l.join('\n');
    for (i = 0; i < l.length && len + l[i].length + 1 <= CKMAX - 20; i++) { out.push(l[i]); len += l[i].length + 1; }
    out.push('cut ' + (l.length - i) + ' lines');
    return out.join('\n');
  }
  function ckSay(m) {
    var x = CKV.box && CKV.box.querySelector('#frr-ckm');
    CKV.msg = m || '';
    if (x) x.textContent = CKV.msg;
  }
  // the run part (API 확인, or 확인 중 and 멈춤) and the report part, each set only when it changed: 멈춤 stays the same
  // button while the count moves (a finger on it is not lost), a report shown keeps its box (and what is selected in it)
  // through every redraw
  function ckDraw() {
    var b = CKV.box, r = b && b.querySelector('#frr-ckr'), d = b && b.querySelector('#frr-ckd'), h, t;
    if (!b) return;
    h = CK.run ? '<p class="hint" role="status"></p><button type="button" class="wide" data-a="apistop"' + (CK.stop ? ' disabled' : '') + '>멈춤</button>'
      : '<button type="button" class="wide" data-a="apichk">API 확인</button>';
    if (r && CKV.run !== h) { CKV.run = h; r.innerHTML = h; }
    t = CK.run && r && r.querySelector('p');
    if (t) t.textContent = '확인 중 ' + Math.min(CK.done + 1, CKN) + '/' + CKN + (CK.stop ? ' · 멈추는 중' : '');
    h = CK.text ? CK.sum + '\n' + CK.text : '';
    if (d && CKV.res !== h) {
      CKV.res = h;
      d.innerHTML = CK.text ? '<p id="frr-cks" class="hint">' + esc(CK.sum) + '</p><textarea id="frr-rep" readonly rows="8" aria-label="API 확인 보고서"></textarea>' +
        '<button type="button" class="wide pri" data-a="apicopy">보고서 복사</button>' : '';
      t = d.querySelector('#frr-rep');
      if (t) t.value = CK.text;
    }
  }
  function ckEnd() {
    var c = CK.n;
    CK.run = false;
    CK.sum = (CK.stop ? CK.done + '/' + CKN + '건에서 멈춤' : CKN + '건') + ' · 있음 ' + c[0] + ' · 없음 ' + c[1] + ' · 그 밖 ' + c[2];
    CK.text = ckReport();
    ckDraw();
    ckSay(CK.why);
  }
  function ckNext(my) {
    var i = CK.done, m = i < CHK.length, p = m ? CHK[i] : CHT[i - CHK.length];
    if (my !== CK.my) return;
    if (!CK.stop && S.off !== CK.off) CK.stop = 'user';
    if (CK.stop === 'user' && i >= CKN) CK.stop = '';
    // v0.26.0 review: a write that started meanwhile (a value, a save, a multi-key job, a value still queued) stops the
    // check before its next request, so its reads never overlap the write on the unit
    if (!CK.stop && i < CKN && ckWriting()) { CK.stop = 'write'; CK.why = '쓰기와 겹쳐 멈춤 · 끝난 뒤 다시 API 확인'; }
    if (CK.stop || i >= CKN) return ckEnd();
    ckDraw();
    (m ? api.meta(p) : api.tree(p)).then(function (j) { ckGot(my, m, p, 200, j); }, function (e) { ckGot(my, m, p, e && typeof e.status === 'number' ? e.status : 0, null); });
  }
  function ckGot(my, m, p, s, j) {
    var line;
    if (my !== CK.my) return;
    try { line = m ? ckMeta(p, s, j) : ckTree(p, s, j); } catch (e) { line = (m ? 'M ' : 'T ') + s + ' ' + p + ' | ?'; }
    CK.lines.push(line);
    CK.done++;
    CK.n[s === 200 ? 0 : s === 404 ? 1 : 2]++;
    CK.z = s === 0 ? CK.z + 1 : 0;
    if (s === 401 || s === 403) { CK.stop = String(s); CK.why = ckWhy(s); }
    else if (CK.z >= 3) { CK.stop = '0'; CK.why = ckWhy(0); }
    ckNext(my);
  }
  PANE.dev = function (box) {
    var g = S.gui || {}, dn, lg, i, x, set = function (id, v) { var x = box.querySelector('#' + id); if (x && x.textContent !== v) x.textContent = v; };
    if (!box) return;
    if (CKV.box !== box || !box.querySelector('#frr-ck')) {
      CKV.box = box;
      CKV.run = CKV.res = CKV.lg = null;
      box.innerHTML = '<h2 class="dvn" id="frr-di-dev"></h2><p class="dvs" id="frr-di-cn"></p><div class="sec"><div class="row"><div class="rl"><b>펌웨어</b><span id="frr-di-fw"></span></div></div>' +
        '<div class="row"><div class="rl"><b>리모컨</b><span id="frr-di-rv"></span></div></div></div>' +
        '<div class="sec" id="frr-dlog"><h3>기록 <span>최근 5개</span></h3><div id="frr-dlg"></div></div>' +
        '<div class="sec"><a class="lnk" href="https://kshc11-art.github.io/investing/#remote" target="_blank" rel="noopener noreferrer">리모컨 매뉴얼' + sg('next', 18) + '</a></div>' +
        '<div class="sec" id="frr-ck"><h3>API 확인 <span>읽기만 · ' + CKN + '건</span></h3><div id="frr-ckr"></div>' +
        '<p class="hint">기기에 무엇이 있는지 읽기만 함 · 값은 담지 않고 이름과 종류만 · 끝나면 보고서 복사해 전달 · 공식 편집기 위에서 돌리면 편집기가 부른 주소도 담김</p>' +
        '<div id="frr-ckd"></div><p id="frr-ckm" class="hint" role="status"></p></div>' +
        '<div class="sec"><button type="button" class="wide end" data-a="close">리모컨 닫기</button><p class="hint">닫은 뒤 보내는 것 없음</p></div>';
      ckSay(CKV.msg);
    }
    // the device's name as status() makes it (S.dev is set after the first drawGrid of a read)
    dn = String(g.DeviceName || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '') || S.dev || 'Flex Prime';
    // v0.34.0 the one place a time stands: of a single read (rtMs, the blocks of 편집), else of the read of the whole screen
    set('frr-di-cn', linked() ? '연결됨 · ' + (rtMs() ? '한 번 읽기 ' + rtMs() : '화면 읽기 ' + S.ms) + ' ms' + S.cnBase.replace(/^[^·]*?(?= · |$)/, '') : S.lost ? '연결 끊김' : S.rigs || S.stale ? '연결 확인 안 됨' : '기기 읽는 중');
    x = box.querySelector('#frr-di-cn');
    x.className = 'dvs' + (!linked() && S.lost ? ' bad' : '');
    set('frr-di-dev', dn);
    set('frr-di-fw', g.AppVersion != null && g.AppVersion !== '' ? ckFlat(g.AppVersion) : '모름');
    set('frr-di-rv', '버전 ' + RV + ' · 주소 ' + location.pathname);
    // v0.27.0 기록 (the menu's log of 5, newest first), set only when it changed (logLine draws it when a result comes)
    if (!S.log.length) lg = '<p class="hint">아직 없음</p>';
    else {
      for (lg = '<ol class="log">', i = 0; i < S.log.length; i++) lg += '<li><span>' + S.log[i].t + '</span>' + esc(S.log[i].m) + '</li>';
      lg += '</ol>';
    }
    x = box.querySelector('#frr-dlg');
    if (x && CKV.lg !== lg) { CKV.lg = lg; x.innerHTML = lg; }
    ckDraw();
  };
  ACT.apichk = function () {
    if (CK.run) return;
    if (ckWriting()) return ckSay('보내는 중 · 끝난 뒤 API 확인');
    CK = { run: true, stop: '', done: 0, z: 0, n: [0, 0, 0], lines: [], why: '', text: '', sum: '', off: S.off, my: CK.my + 1, mask: ckMask() };
    ckSay('');
    ckNext(CK.my);
  };
  ACT.apistop = function () {
    if (!CK.run || CK.stop) return;
    CK.stop = 'user';
    ckDraw();
  };
  ACT.apicopy = function () {
    var t = CKV.box && CKV.box.querySelector('#frr-rep'), x = CK.text, c = null;
    if (!t || !x) return;
    function done() { ckSay('복사함 · 붙여넣어 전달'); }
    function old() {
      var ok = false;
      try { t.focus(); t.select(); t.setSelectionRange(0, t.value.length); ok = !!document.execCommand('copy'); } catch (e) { ok = false; }
      ckSay(ok ? '복사함 · 붙여넣어 전달' : '복사 못 함 · 글자를 길게 눌러 복사');
    }
    try { c = typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function' ? navigator.clipboard : null; } catch (e) { c = null; }
    if (!c) return old();
    try { c.writeText(x).then(done, old); } catch (e) { old(); }
  };
  // v0.26.0 review: something going to the unit: a save or a load (S.busy), a multi-key job, a value on the way or queued
  function ckWriting() { return !!(S.busy || S.job || S.fly > 0 || (typeof ldQueued === 'function' && ldQueued())); }
  // v0.26.0 review: while the check runs, a scene recall (연주) and a rig load (Rig, or the long press on 연주) wait: they
  // would overlap its reads on the unit. Nothing is sent; the line says why and where the check is
  (function () {
    var pf = ACT.plfire, rl = typeof rigLoad === 'function' ? rigLoad : null, wait = 'API 확인 중 · 끝나거나 멈춘 뒤 (기기 탭)';
    if (pf) ACT.plfire = function () { if (CK.run) return status(wait + ' 부르기'); return pf.apply(this, arguments); };
    if (rl) rigLoad = function () { if (CK.run) return ldSay(wait + ' 불러오기'); return rl.apply(this, arguments); };
  })();
  // ---- [T7] end
  // ·
  // ·
  // ---- [KN] 노브 화면 (v270/knob only)
  // v0.38.0 (the owner: the knobs first, all of them on one screen that scrolls; before it pages of six): the block's own keys in their groups
  // (KO), then the Advanced Block Edit keys and the busses (COMMON) as 블록 공통, one under the other, two in a row (more where the screen is
  // wide). With more than two groups their names stand as chips in the sheet's head (grPut). Of a doubled block one side shows, the one the
  // Scene now plays until the other is pressed (vwSide), with what both share. The dial of a number
  // cell (core rowHtml) is a track and turns as it looks (v0.34.2): a finger on it, or on its number, that moves sideways
  // takes the value along at once, relative to where it was (nothing jumps to the finger); while it is down the track is as
  // wide as the cell and its width is the whole range (touch-action pan-y: up or down scrolls the sheet). Snapped to the key's step, sent as the slider sends while it moves (send
  // drag: the 2 s rig window, one PUT per 80 ms, the newest wins) and released once (the device value read back); a press
  // that moves KN_SLOP px or less is a tap (number entry). Nothing here writes but through send
  // KN: vs ({ path, side }: the side pressed in the row over the knobs, null: the one the Scene plays), y (block path → how far its sheet was
  // scrolled, while the sheet stays open) and to (the block it goes back for when it is drawn), dbl (Doubling as drawn), on (the listeners on root are in), drag (the finger on a track: id, t the dial, k,
  // path, x0, y0, v0, c where 0 lies on it or null, w its width in px once it turns, last sent, on: it turns, sent, stop:
  // refused while another write was on the way), skip (the time a drag ended: the click its release makes is not a tap)
  // hsk: as skip, for a press held on − or + (Infinity: it ended under the finger, its click is no tap however late it comes)
  var KN = { vs: null, y: {}, to: '', dbl: undefined, on: false, drag: null, skip: 0, hsk: 0 };
  // a move of KN_SLOP px decides: sideways turns the value, up or down is the sheet's. KN_CATCH: how far a value that comes to 0
  // from one side stays there before it goes on (no value is left out)
  var KN_SLOP = 4, KN_CATCH = 8;
  // the value (0~1) dx px beside v0 on a track of w px; c: where 0 lies, null where the range does not cross it
  function trAt(v0, c, w, dx) {
    var a = c === null ? 0 : (v0 - c) * w, b = a + dx;
    if (c === null) return v0 + dx / w;
    if (Math.abs(a) >= 1 && (a > 0 ? b < 0 : b > 0)) b = Math.abs(b) <= KN_CATCH ? 0 : b - (b > 0 ? KN_CATCH : -KN_CATCH);
    return c + b / w;
  }
  // the first move of a finger that went down at d.x0, d.y0: 1 it turns a track (d.x0 then where the turn starts), -1 it does
  // not (a scroll), 0 not known yet
  function trGo(d, x, y) {
    var dx = x - d.x0, dy = Math.abs(y - d.y0);
    if (Math.abs(dx) <= KN_SLOP && dy <= KN_SLOP) return 0;
    if (Math.abs(dx) < dy) return -1;
    d.x0 += dx > 0 ? KN_SLOP : -KN_SLOP;
    return 1;
  }
  // v0.34.2 the order of the values: what a player turns first stands first. KO: per kind of block (KD) the groups [word,
  // 'Key Key …', late] in the order shown; *num, *sw and *txt take the keys no group names (numbers; choices and on/off;
  // texts) in the unit's order, so nothing is left out. KO_X: what every kind has besides, after its own groups: families of
  // keys with a common start, then the doubling (KO_D, where the block has it). late: after both sides of a doubled block
  var KO = {
      amp: [['게인', 'GainA GainB GainC Gain GainSwitch'], ['톤', 'Bass Mid Treble Presence Resonance'], ['음량', 'Master Level'], ['톤', 'MidFreq Damping Chug Sag'], ['노브', '*num'], ['스위치', 'Bright Bottom MidBoost CabOff *sw'], ['음량', 'Trim'],
        ['트레몰로', 'Tremolo Intensity TremSync TremSpeed_Synced TremSpeed TremDepth', 2], ['코러스', 'ChorusMode StereoAmp', 2], ['디스토션', 'JCDistortion', 2]],
      eq: [['밴드', 'Gain1 Freq1 Gain2 Freq2 Gain3 Freq3 Gain4 Freq4'], ['Q', 'Q1 Q2 Q3 Q4'], ['노브', '*num'], ['스위치', 'Type1 Type4 *sw']],
      '': [['노브', '*num'], ['스위치', '*sw']] },
    KO_D = ['더블링', 'Doubling DoubleMode Width Balance', 1], KO_T = ['정보', '*txt', 2],
    KO_X = [['드로바', /^Drawbar/], ['비브라토', /^Vib/], ['로터리', /^Rot/], ['탭 1', /^Tap1/], ['탭 2', /^Tap2/], ['탭 3', /^Tap3/], ['탭 4', /^Tap4/], ['아르페지오', /^Arp/], ['음 추적', /^PPT/]];
  // the two sides of a doubled block (null: it has none): on both are there to be set (Doubling on, or no such key), both they
  // sound together (DoubleMode off: Stereo), now the side the Scene now plays ('A', 'B', '' not known), w what they are, sc the
  // Scenes that play each. 앰프 A/B of a Scene (SceneDoubleSwitch) is the side of every doubled block
  function knSides(s, meta, v) {
    var c = S.scn, k, two = false, l = { A: [], B: [] }, n = '', i, x, d, both;
    for (k in meta) if (meta.hasOwnProperty(k) && /2$/.test(k) && meta[k.slice(0, -1)] && kindOf(s.type) !== 'eq') two = true;
    if (!two || (!meta.Doubling && !meta.Type2 && !meta.CabType2)) return null;
    both = !!meta.DoubleMode && kind(meta.DoubleMode) === 'bool' && v.DoubleMode === false;
    for (i = 0; c && c.ok && S.fs && !both && i < c.list.length; i++) {
      x = c.list[i];
      d = x.two ? 0 : S.fs['SceneDoubleSwitch' + x.n];
      d = d === 1 ? 'A' : d === 2 ? 'B' : '';
      if (d) l[d].push(x);
      if (d && c.cur === x.n) n = d;
    }
    function sc(a) { return a.map(function (y) { return a.length > 2 ? y.short : y.label; }).join(' · '); }
    return { on: !meta.Doubling || v.Doubling !== false, both: both, now: n, w: kindOf(s.type) === 'cab' ? '캐비닛' : '앰프', sc: { A: sc(l.A), B: sc(l.B) } };
  }
  // the side of a doubled block its sheet shows: the one pressed there, else the one the Scene now plays ('' : one side only). What is
  // turned, typed or set from a starting point goes to the keys on the screen, so to this side
  function vwSide(s, sd) { return !sd || !sd.on ? '' : KN.vs && KN.vs.path === s.path ? KN.vs.side : sd.now || 'A'; }
  // the rows of the sheet's head (navDraw, grPut): another block, another Scene, a group
  ACT.blk = function (t) { var n = +t.getAttribute('data-v'); if (n && n !== S.sel) openSlot(n); };
  ACT.scv = function (t) { var n = +t.getAttribute('data-v'); if (n && n !== S.view) openScene(n); };
  ACT.grp = function (t) { grGo(t.getAttribute('data-v')); };
  ACT.side = function (t) {
    var c = S.cur, v = t.getAttribute('data-v'), y = el.sh.scrollTop, b;
    if (!c || S.sheet !== 'block' || !/^[AB]$/.test(v)) return;
    KN.vs = { path: c.s.path, side: v };
    drawBlock(c.s, c.meta, c.v);
    el.sh.scrollTop = y;
    if ((b = el.pn.querySelector('[data-a="side"][data-v="' + v + '"]'))) fGo(b);
  };
  // v0.38.0 a time the unit keeps twice, as a number (Delay) and as a note value (Delay_Synced), with the key that says which counts (Sync, TremSync,
  // LFOSync): one cell with two faces, in the place of the number. Which face shows is Sync itself (the switch 박자 | ms is that key); the one that
  // waits is not drawn as if it turned something. That the unit leaves the number alone while Sync is on is device check H-46: the words say
  // only which one it uses. of: number key -> { s: its note key, y: the Sync key }; the switch stands in the first cell of those that share it;
  // out: the keys that have no cell of their own
  function syOf(meta, own) {
    var r = { of: {}, out: {} }, has = {}, i, j, k, n, y;
    for (i = 0; i < own.length; i++) has[own[i]] = 1;
    for (i = 0; i < own.length; i++) {
      k = own[i];
      n = k + '_Synced';
      if (!has[n] && /\d$/.test(k)) n = k.slice(0, -1) + '_Synced' + k.slice(-1);
      if (!has[n] || kind(meta[k]) !== 'num' || kind(meta[n]) !== 'enum') continue;
      for (y = '', j = 0; j < own.length; j++) if (/Sync$/.test(own[j]) && kind(meta[own[j]]) === 'bool' && k.indexOf(own[j].slice(0, -4)) === 0 && own[j].length > y.length) y = own[j];
      if (!y) continue;
      r.of[k] = { s: n, y: y };
      r.out[n] = r.out[y] = 1;
    }
    return r;
  }
  function syHtml(k, p, meta, v, sw) {
    var on = v[p.y] === true, w = canDo('edit') ? '' : ' disabled', u = unitOf(meta[k]) || '값', nm = keyShow(k);
    function b(x, t) { return '<button type="button" data-a="syn" data-v="' + (x ? 1 : 0) + '" aria-pressed="' + (x === on) + '"' + w + '>' + esc(t) + '</button>'; }
    return '<div class="kpr' + (sw ? ' w2' : '') + '">' + (sw ? '<div class="row syw" data-k="' + esc(p.y) + '"><div class="seg" role="group" aria-label="' + esc(p.y + (glOf(p.y) ? ', ' + glOf(p.y) : '')) + '">' + b(true, '박자') + b(false, u) + '</div></div>' : '') +
      (on ? rowHtml(p.s, meta[p.s], v[p.s], { b: nm.b, a: nm.a + ' 박자', g: p.y + '가 켜져 있으면 박자를 씀' }) : rowHtml(k, meta[k], v[k])) + '</div>';
  }
  // the words of a note value beside the unit's own ('3/16 · 점8분')
  var SYW = { 'Bar': '한 마디', '1/2': '2분', '1/4': '4분', '1/8': '8분', '1/16': '16분', '1/32': '32분', '1/64': '64분', '3/4': '점2분', '3/8': '점4분', '3/16': '점8분', '3/32': '점16분', '1/2T': '2분 셋잇단', '1/4T': '4분 셋잇단', '1/8T': '8분 셋잇단', '1/16T': '16분 셋잇단', '1/32T': '32분 셋잇단' };
  VIEW.optWord = function (k, t) { return /_Synced\d?$/.test(k) && SYW.hasOwnProperty(t) ? ' · ' + SYW[t] : ''; };
  ACT.syn = function (t) { var k = keyOf(t), v = t.getAttribute('data-v') === '1'; if (S.cur && k && S.cur.v[k] !== v) { preRead(k); send(k, v, true, false, true); } };
  // the groups [{ v: 'g<n>', t: word, k: keys }]: the block's own keys in the order of KO, a word of KO used twice is one group; of a
  // doubled block the side shown, then what both share, then what comes late (KO), and last the common keys and the busses
  function knGroups(s, meta, v, own, com, sy) {
    var sd = knSides(s, meta, v), vs = vwSide(s, sd), g = (KO[kindOf(s.type)] || KO['']).slice(), out = [], f = {}, has = {}, i, j, k, b, q, w, l, fl;
    function add(l) {
      for (var n = 0, x, y; n < l.length; n++) {
        for (x = null, y = 0; y < out.length; y++) if (out[y].t === l[n][0]) x = out[y];
        if (!x) out.push(x = { v: 'g' + out.length, t: l[n][0], k: [] });
        x.k.push(l[n][1]);
      }
    }
    if (meta.Doubling) g.push(KO_D);
    for (i = 0; i < KO_X.length; i++) g.push([KO_X[i][0], KO_X[i][1], 2]);
    g.push(KO_T);
    for (i = 0; i < g.length; i++) if (typeof g[i][1] === 'string') for (l = g[i][1].split(' '), j = 0; j < l.length; j++) has[l[j]] = [i, j];
    // f: per flow (the side, or '' what both share; and how late) the keys with their place
    for (i = 0; i < own.length; i++) {
      k = own[i];
      if (/^(In|Out)-Bus$/.test(k) || (sy && sy.out[k])) continue;
      b = sd && /2$/.test(k) && meta[k.slice(0, -1)] ? 'B' : sd && meta[k + '2'] ? 'A' : '';
      if (b && (sd.on ? b !== vs : b === 'B')) continue;
      w = b === 'B' ? k.slice(0, -1) : k;
      q = has.hasOwnProperty(w) ? has[w] : null;
      for (j = 0; !q && j < g.length; j++) if (typeof g[j][1] !== 'string' && g[j][1].test(w)) q = [j, i];
      if (!q) { j = kind(meta[k]); j = has[j === 'num' ? '*num' : j === 'enum' || j === 'bool' ? '*sw' : '*txt']; q = [j[0], j[1] + i / 1e3]; }
      fl = sd && sd.on ? b + (b ? g[q[0]][2] === 2 ? 2 : 0 : 1) : '0';
      (f[fl] = f[fl] || []).push([g[q[0]][0], k, (g[q[0]][2] || 0) * 1e6 + q[0] * 1e3 + q[1]]);
    }
    for (k in f) f[k].sort(function (x, y) { return x[2] - y[2]; });
    if (sd && sd.on) { add(f[vs + '0'] || []); add(f['1'] || []); add(f[vs + '2'] || []); }
    else add(f['0'] || []);
    add(com.concat(own.filter(function (x) { return /^(In|Out)-Bus$/.test(x); })).map(function (x) { return ['블록 공통', x]; }));
    return out;
  }
  // { h: the html, g: the groups for the row of chips }. The word of the first group is for a screen reader only: nothing stands over the knobs
  VIEW.knobs = function (s, meta, v, own, com) {
    var sy = syOf(meta, own), l = knGroups(s, meta, v, own, com, sy), sd = knSides(s, meta, v), i, j, h = '', x, k, sw = {};
    knHook();
    KN.dbl = knFace(v);
    for (i = 0; i < l.length; i++) {
      // which Scenes play which side, where the doubling is set
      x = l[i].t === KO_D[0] && sd && sd.on && (sd.sc.A || sd.sc.B) ? '<span>' + esc([sd.sc.A && 'A: ' + sd.sc.A, sd.sc.B && 'B: ' + sd.sc.B].filter(Boolean).join(' / ')) + '</span>' : '';
      h += '<div class="kgp"><h3 data-g="' + l[i].v + '"' + (i ? '' : ' class="kg0"') + '>' + l[i].t + x + '</h3><div class="kpg">';
      for (j = 0; j < l[i].k.length; j++) {
        k = l[i].k[j];
        x = sy.of.hasOwnProperty(k) ? sy.of[k] : null;
        h += x ? syHtml(k, x, meta, v, !sw[x.y]) : rowHtml(k, meta[k], v[k]);
        if (x) sw[x.y] = 1;
      }
      h += '</div></div>';
    }
    return { h: h && '<div class="kgs k-' + kindOf(s.type) + '" id="frr-kp">' + h + '</div>', g: l };
  };
  // the values that say which cells there are
  function knFace(v) { return [v.Doubling, v.DoubleMode, v.Sync, v.TremSync, v.LFOSync].join('|'); }
  // Doubling or DoubleMode turned: the row of the sides, side B and its model come or go at once; a Sync: the face of its time
  VIEW.valShown = function (k) {
    var c = S.cur, a = root && root.activeElement, y;
    if (!/^(Doubl(ing|eMode)|(Trem|LFO)?Sync)$/.test(k) || !c || knFace(c.v) === KN.dbl || (VIEW.modelOpen && VIEW.modelOpen())) return;
    a = a && a.closest && a.closest('[data-k="' + k + '"]');
    y = el.sh.scrollTop;
    drawBlock(c.s, c.meta, c.v);
    el.sh.scrollTop = y;
    if (a && (a = el.pn.querySelector('[data-k="' + k + '"] [data-a="tg"],[data-k="' + k + '"] [aria-pressed="true"]'))) fGo(a);
  };
  function knBox() { return el.pn && el.pn.querySelector ? el.pn.querySelector('#frr-kp') : null; }
  // after a draw of the sheet a finger still on a dial of it goes on with the dial drawn now
  VIEW.knobsShown = function (s) {
    var p = knBox(), d = KN.drag, t;
    if (!p) return;
    if (KN.to === s.path) { KN.to = ''; if (KN.y[s.path]) el.sh.scrollTop = KN.y[s.path]; }
    if (d && d.hold) hlEnd();
    t = d && !d.hold && d.on && d.path === s.path ? p.querySelector('.kc[data-k="' + d.k.replace(/["\\]/g, '\\$&') + '"] .kd') : null;
    if (t) {
      d.t = t;
      if (!d.stop) knLook(d, true);
      try { t.setPointerCapture(d.id); } catch (e) { /* the pointer is gone */ }
    }
  };
  // the drag: down on an enabled track of a number key arms it; the first move decides (trGo); up or cancel ends it
  function knDown(ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('.kd') : null, c = S.cur, k = t && keyOf(t), m = c && k && c.meta[k];
    if (KN.drag) knUp({ type: 'pointercancel', pointerId: KN.drag.id });
    KN.skip = KN.hsk = 0;
    if (!t && hlDown(ev)) return;
    if (!t || t.disabled || !m || kind(m) !== 'num' || !canDo('edit') || (ev.pointerType === 'mouse' && ev.button > 0)) return;
    KN.drag = { id: ev.pointerId, t: t, k: k, path: c.s.path, x0: ev.clientX || 0, y0: ev.clientY || 0, v0: num(c.v[k]) || 0, c: lo(m) < 0 && hi(m) > 0 ? toNorm(m, 0) : null, w: 0, last: null, on: false, sent: false, stop: false };
  }
  // the cell of a track that turns (.dr): the track over its whole width, the number large over the finger
  function knLook(d, on) {
    var r = d.t.closest('.kc');
    if (r) r.className = r.className.replace(/ dr\b/, '') + (on ? ' dr' : '');
  }
  function knMove(ev) {
    var d = KN.drag, c = S.cur, m = c && d && c.s.path === d.path ? c.meta[d.k] : null, x = ev.clientX || 0, v, r;
    if (!d || ev.pointerId !== d.id) return;
    if (d.hold) { if (Math.abs(x - d.x0) > HL_OUT || Math.abs((ev.clientY || 0) - d.y0) > HL_OUT) hlEnd(); return; }
    if (!m) { KN.drag = null; return; }
    // a mouse let go where its release was not seen
    if (ev.pointerType === 'mouse' && ev.buttons === 0) return knUp({ type: 'pointercancel', pointerId: d.id });
    if (!d.on) {
      r = trGo(d, x, ev.clientY || 0);
      if (!r) return;
      // a scroll of the sheet that starts on a track sends nothing; the click it may end with opens no number prompt
      if (r < 0) { KN.drag = null; KN.skip = Date.now(); return; }
      d.on = true;
      // v0.30.0: the dial shows a value read a while ago: the block is read before the first value of the turn goes out
      c.px[d.k] = 0;
      preRead(d.k);
      knLook(d, true);
      d.w = d.t.querySelector('.kdi').getBoundingClientRect().width || 1;
      try { d.t.setPointerCapture(d.id); } catch (e) { /* a pointer the page does not hold */ }
    }
    v = trAt(d.v0, d.c, d.w, x - d.x0);
    // past an end: the way back counts from here
    r = Math.min(1, Math.max(0, v));
    d.x0 += (v - r) * d.w;
    v = snap(m, Math.round(r * 1000) / 1000);
    if (d.stop || v === (d.last === null ? d.v0 : d.last)) return;
    // another write on the way: send says so once (busyNow) and this drag sends nothing more
    // nor after a break of the connection under the finger: what it holds is not what the unit has
    if (S.busy || !canWrite()) { d.stop = true; knLook(d, false); }
    else { d.last = v; d.sent = true; }
    send(d.k, v, false, true);
  }
  function knUp(ev) {
    var d = KN.drag;
    if (!d || ev.pointerId !== d.id) return;
    if (d.hold) return hlEnd(ev.type === 'pointerup');
    KN.drag = null;
    if (!d.on) return;
    knLook(d, false);
    if (ev.type === 'pointerup') KN.skip = Date.now();
    if (d.sent && !d.stop && S.cur && S.cur.s.path === d.path) send(d.k, d.last, true);
  }
  // the listeners on root, added once from the first draw of the knobs (as ldHook)
  function knHook() {
    if (KN.on || !root || !root.addEventListener) return;
    KN.on = true;
    root.addEventListener('pointerdown', knDown);
    root.addEventListener('pointermove', knMove);
    root.addEventListener('pointerup', knUp);
    root.addEventListener('pointercancel', knUp);
    // a hold ends with the page out of sight or out of focus too; a long press opens no menu of the browser over it
    window.addEventListener('blur', function () { hlEnd(); });
    window.addEventListener('pagehide', function () { hlEnd(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') hlEnd(); });
    root.addEventListener('contextmenu', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('.rc')) ev.preventDefault(); });
  }
  // v0.38.0 a press held on − or + goes on by itself after HL_WAIT: slow at first, then faster (HL_MS), by a step worth hearing (hlStep); a tap is
  // the unit's smallest step as before (ACT.up, ACT.dn). It is a drag to everything else (KN.drag with hold: the block read before its first
  // value, one PUT per 80 ms and the newest wins, one release read back, so one step of 되돌리기) and ends with the lift, a cancel, HL_OUT px off, the page
  // out of sight, a redraw of the sheet, the end of the range or anything that stops a drag. It rests at 0 where the range crosses it
  var HL_WAIT = 450, HL_MS = [260, 220, 180, 150, 120, 100, 90], HL_REST = 600, HL_OUT = 24;
  function hlDown(ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.rc [data-a="up"],.rc [data-a="dn"]') : null, c = S.cur, k = b && keyOf(b), m = c && k && c.meta[k];
    if (!b || b.disabled || !m || kind(m) !== 'num' || !canDo('edit') || (ev.pointerType === 'mouse' && ev.button > 0)) return false;
    KN.drag = { hold: true, id: ev.pointerId, t: b, k: k, path: c.s.path, dir: b.getAttribute('data-a') === 'up' ? 1 : -1, x0: ev.clientX || 0, y0: ev.clientY || 0, v: 0, n: 0, last: null, on: false, sent: false, stop: false, tm: setTimeout(hlGo, HL_WAIT) };
    return true;
  }
  function hlGo() {
    var d = KN.drag, c = S.cur, m = d && d.hold && c && c.s.path === d.path && S.sheet === 'block' ? c.meta[d.k] : null, v, x;
    if (!d || !d.hold) return;
    if (!m || d.stop || S.busy || !canWrite() || !d.t.isConnected) return hlEnd();
    if (!d.on) {
      d.on = true;
      d.v = num(c.v[d.k]) || 0;
      c.px[d.k] = 0;
      preRead(d.k);
    }
    v = hlStep(m, d.v, d.dir);
    if (v === d.v) return;
    d.v = d.last = v;
    d.sent = true;
    send(d.k, v, false, true);
    x = toDisp(m, v);
    d.tm = setTimeout(hlGo, lo(m) < 0 && hi(m) > 0 && x !== null && Math.abs(x) < 1e-6 ? HL_REST : HL_MS[Math.min(d.n++, HL_MS.length - 1)]);
  }
  // up: the finger went up (its click follows at once); else it may still be down
  function hlEnd(up) {
    var d = KN.drag;
    if (!d || !d.hold) return;
    clearTimeout(d.tm);
    KN.drag = null;
    if (!d.on) { if (!up) KN.hsk = Infinity; return; }
    KN.hsk = up ? Date.now() : Infinity;
    if (d.sent && !d.stop && S.cur && S.cur.s.path === d.path) send(d.k, d.last, true);
  }
  // 리모컨 닫기 with a finger still down: what it holds or turns sends nothing more, not its last value either
  function knOff() { if (KN.drag) { clearTimeout(KN.drag.tm); KN.drag = null; } }
  // one step of a hold from v: in the unit of the key on a straight curve 0.5 dB, else the round number (1, 2, 5, 10 ...) next under a
  // hundredth of the range, always onto its multiples; on any other curve a hundredth of the way; never less than the key's own step
  function hlStep(m, v, dir) {
    var g = +xo(m).grid || 0, d = toDisp(m, v), L = lo(m), H = hi(m), u, e, x;
    if (d === null || Math.abs(d) === Infinity || algo(m) !== 0 || !(H > L)) {
      x = snap(m, Math.min(1, Math.max(0, Math.round((v + dir * 0.01) * 1000) / 1000)));
      return Math.abs(x - v) < 1e-6 || (x - v) * dir < 0 ? step(m, v, dir) : x;
    }
    u = (H - L) / 100;
    e = Math.pow(10, Math.floor(Math.log(u) / Math.LN10 + 1e-9));
    u = u / e >= 5 - 1e-9 ? 5 * e : u / e >= 2 - 1e-9 ? 2 * e : e;
    if (/^db$/i.test(unitOf(m))) u = Math.max(0.5, u);
    if (g) u = Math.max(1, Math.round(u / g)) * g;
    x = dir > 0 ? Math.floor(d / u + 1e-6) * u + u : Math.ceil(d / u - 1e-6) * u - u;
    x = toNorm(m, Math.min(H, Math.max(L, x)));
    return x === null ? v : Math.min(1, Math.max(0, x));
  }
  ['up', 'dn'].forEach(function (a) {
    ACT[a] = (function (f) {
      return function (t, ev) {
        var h = KN.hsk;
        KN.hsk = 0;
        // (a press of a key has no pointer: it is a tap)
        if (h && Date.now() - h < 1000 && ev && ev.detail !== 0) return;
        return f(t, ev);
      };
    })(ACT[a]);
  });
  // a tap on a dial types a number (core ACT.num); the click a drag's release makes does not
  ACT.num = (function (f) {
    return function (t, ev) {
      var s = KN.skip;
      KN.skip = 0;
      if (s && Date.now() - s < 1000) return;
      return f(t, ev);
    };
  })(ACT.num);
  // ---- [KN] end
  // ·
  // ---- [ST] 시작값 (v0.36.0): the starting points of the effect lessons and what a knob does, in the block sheet
  // SV and GW are written by tools/build.py (remote_start) from data/param_glossary.json: SV.b block (kdKey) -> kind of the
  // lessons; SV.u kind -> [[name, 'block or model it is for|other block|...', [[key, value in the unit's scale] ...], beats, time key, 1: Hz] ...]; SV.t
  // kind ('' all) -> key, 'key#' or 'key@block' -> '=other key' or 'word|up|ok|mind|option=what;...'; GW: words for the keys GL
  // and the lessons have none for.
  // A chip: a starting point made for this block, or one of its kind that stands on it as well (the build: blocks that do the same
  // to the sound, numbers on a scale of the same size) and fits its keys as the unit gives them (stFit). A press is the hand's: the
  // values go out one after the other, each through the queue a knob uses (S.q, pump: the Rig read right before it, one PUT, the
  // block read back), never again by itself. S.busy and S.job while it runs: no other write gets between, 멈춤 and 리모컨 닫기 end
  // it before the next one. What does not stand on a fresh read of the chain, the Rig and the block is not sent; a value already
  // there neither. The first value refused, read back different or not read back stops the row, the block is read once and the
  // line says which are in. On a Rig that is only read a chip opens the question of 복사본 만들기 and sends nothing.
  // ST: u (block path -> what 되돌리기 puts back: { rig, m: the block as it was (its models), l: [{ k, from: as read before the first
  // chip }] }; stOff ends all of them), run
  // ({ path, i: the chip, w: words } while values go out), bpm ({ rig, v: the Rig's tempo or null }), tm (its description), kt (the
  // knob whose line is open: { path, k })
  var ST = { u: {}, run: null, bpm: null, tm: null, kt: null }, ST_BPM = 120, ST_RIG = '/Evil/Engine/Patch/Rig';
  function own(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function stBlk(s) { return kdKey(String(s.type).replace(/\s[23]$/, '')); }
  // the line of a key, as its parts [word, up, ok, mind, options], or null: the kind's own first, then the one for all
  function trOf(s, k) {
    var b = stBlk(s), p = k.replace(/\d+/g, '#'), t = [own(SV.b, b) ? SV.t[SV.b[b]] : null, (SV.t || {})['']], l = [k + '@' + b, k, p, p + '@' + b, k.replace(/2$/, '')], i, j, e;
    for (i = 0; i < 2; i++) for (j = 0; t[i] && j < l.length; j++) {
      for (e = own(t[i], l[j]) ? t[i][l[j]] : ''; e.charAt(0) === '=';) e = own(t[i], e.slice(1)) ? t[i][e.slice(1)] : '';
      if (e) return e.split('|');
    }
    return null;
  }
  // the key a key is another name of in its kind (DelayFdbk: Feedback)
  function stName(s, k) {
    var t = own(SV.b, stBlk(s)) ? SV.t[SV.b[stBlk(s)]] : null;
    while (own(t, k) && t[k].charAt(0) === '=') k = t[k].slice(1);
    return k;
  }
  // the word for a key that neither GL nor the lessons name: the key, without the 2 of side B, its numbers as #, without A or B
  function gwOf(k) {
    var l = [k, k.replace(/2$/, ''), k.replace(/\d+/g, '#'), k.replace(/ [AB]$/, '')], i;
    for (i = 0; i < l.length; i++) if (own(GW, l[i])) return GW[l[i]];
    return '';
  }
  // how many beats a choice of the unit's list is: '3/16' and '1/8D' 0.75, '1/4T' 0.67 (0: no such choice)
  function stBeat(t) { if (t === 'Bar') return 4; var m = /^(\d+)\/(\d+)([TD])?$/.exec(t); return m ? 4 * m[1] / m[2] * (m[3] === 'T' ? 2 / 3 : m[3] ? 1.5 : 1) : 0; }
  function stWord(t) { return String(t).toLowerCase().replace(/\s/g, ''); }
  // the time (ms) or the speed (Hz) of starting point u at a tempo
  function stTime(u, bpm) { return u[5] ? Math.round(bpm / 0.6 / u[3]) / 100 : Math.round(60000 / bpm * u[3]); }
  // a value of the lessons as the unit takes it, null where this key cannot hold it
  function stVal(m, d) {
    var t = kind(m), i, x = xo(m).strings;
    if (t === 'bool') return typeof d === 'boolean' ? d : null;
    // by the unit's own word, in any case and spacing ('+ 1 Oct' is never '- 1 Oct')
    if (t === 'enum') { for (i = 0; i < x.length; i++) if (stWord(x[i]) === stWord(d)) return i; return null; }
    // (an end of the unit's range is a 32 bit number: 0.1 is below 0.10000000149)
    i = Math.max(Math.abs(lo(m)), Math.abs(hi(m))) * 1e-6;
    if (t !== 'num' || typeof d !== 'number' || d < Math.min(lo(m), hi(m)) - i || d > Math.max(lo(m), hi(m)) + i) return null;
    i = toNorm(m, d);
    return i === null ? null : snap(m, i);
  }
  // the values of starting point u for this block: [{ k, v, t (the time), soft (not heard: the ms beside a
  // division, for the knob to say the same; before the division, and a unit that keeps its own ms does not stop the row) }], with .bpm where a tempo had to be taken for granted; null: it does not fit. The first number of the point, and
  // its time, have to be there; of the rest one may be missing on a block it was not made for
  // does the sheet show side B of this block (the block doubled: with 더블링 off it is side A alone, whatever the Scene says)
  function stB(s, meta, v) { return vwSide(s, knSides(s, meta, v)) === 'B'; }
  function stFit(s, meta, v, u, mine) {
    var can = {}, out = [], miss = 0, n = 0, first = true, sd = stB(s, meta, v), b = u[3], i, k, m, x, ks, kt, sy = 'Sync', t = null, o;
    for (k in meta) if (own(meta, k) && meta[k] && !HIDE[k] && !own(can, stName(s, k))) can[stName(s, k)] = k;
    function at(k) { k = own(meta, k) ? k : own(can, stName(s, k)) ? can[stName(s, k)] : ''; return k && sd && own(meta, k + '2') ? k + '2' : k; }
    for (i = 0; i < u[2].length; i++) {
      k = u[2][i][0];
      if (b && /Sync$|_Synced$/.test(k)) { if (/Sync$/.test(k)) sy = k; continue; }
      m = at(k);
      x = m ? stVal(meta[m], u[2][i][1]) : null;
      if (x === null && first && typeof u[2][i][1] === 'number') return null;
      if (typeof u[2][i][1] === 'number') first = false;
      if (x === null) miss++;
      else { n++; out.push({ k: m, v: x, t: !b && stName(s, m) === 'Delay' }); }
    }
    if (b) {
      n++;
      ks = at(u[4] + '_Synced');
      kt = at(u[4]);
      o = ks && own(meta, sy) && kind(meta[ks]) === 'enum' ? xo(meta[ks]).strings : [];
      for (i = 0; i < o.length && t === null; i++) if (Math.abs(stBeat(o[i]) - b) < 0.01) t = i;
      i = ST.bpm && sameRig(ST.bpm.rig, S.rigs) ? ST.bpm.v : null;
      x = kt ? stVal(meta[kt], stTime(u, i || ST_BPM)) : null;
      // the unit keeps the time itself, by its own tempo; without such a list the ms are worked out
      if (t !== null) {
        out.unshift({ k: sy, v: true, t: true }, { k: ks, v: t, t: true });
        if (i && x !== null) out.unshift({ k: kt, v: x, soft: true });
      } else {
        if (x === null) return null;
        out.unshift({ k: kt, v: x, t: true });
        if (own(meta, sy)) out.unshift({ k: sy, v: false });
        if (!i) out.bpm = ST_BPM;
      }
    }
    return miss > 1 || n < (mine ? 1 : 2) ? null : out;
  }
  // the starting points of this block: [the point, its values, its number in SV.u]. An amp or a cabinet has those of the model it
  // is set to, where there are some
  function stList(s, meta, v) {
    var c = own(SV.b, stBlk(s)) ? SV.b[stBlk(s)] : '', l = c && SV.u[c] || [], out = [], me = [], i, j, n, f, k = (meta.Type || meta.CabType) && VIEW.models ? (meta.CabType ? 'CabType' : 'Type') : '', m;
    if (k && stB(s, meta, v) && meta[k + '2']) k += '2';
    m = /^(amp|cab)$/.test(c) && k && kind(meta[k]) === 'enum' ? kdKey(xo(meta[k]).strings[v[k]]) : '';
    for (i = 0; i < l.length; i++) {
      j = l[i][1].split('|').indexOf(m || stBlk(s));
      if (j < 0 && !(m && l[i][1].split('|').indexOf(stBlk(s)) > 0)) continue;
      f = stFit(s, meta, v, l[i], j === 0);
      if (!f) continue;
      if (m && j === 0) me.push([l[i], f, i]);
      // one chip a name: the one made for this block, where there are more
      n = out.length - 1;
      if (n >= 0 && out[n][0][0] === l[i][0]) { if (j) continue; out.pop(); }
      out.push([l[i], f, i]);
    }
    return me.length ? me : out;
  }
  // does the block hold the values of a starting point now
  function stIs(c, f) { for (var i = 0; i < f.length; i++) if (!f[i].soft && !near(c.meta[f[i].k], f[i].v, c.v[f[i].k])) return false; return true; }
  // is the block b of another model than a was, by a key that is none of l (values of its own in a row, or in a record)
  function stModel(a, b, l) {
    return ['Type', 'Type2', 'CabType', 'CabType2'].some(function (k) { return own(a, k) && own(b, k) && a[k] !== b[k] && !l.some(function (x) { return x.k === k; }); });
  }
  // a block is known by the name of its object, and a unit may give that name to another one when a block comes, goes or moves:
  // with every write of the chain, and with a read that shows another chain or another Rig, what was kept by name ends: what 되돌리기
  // puts back, the line of a knob, and in 기록 the one line per value (a value of the next block does not take its place)
  function stOff() {
    unGone();
    ST.u = {};
    ST.kt = null;
    KN.vs = null;
    KN.y = {};
    for (var i = 0; i < S.log.length; i++) S.log[i].k = '';
  }
  api.put = (function (f) { return function (p, o) { if (p === '/Evil/Engine/Patch/Chain') stOff(); return f(p, o); }; })(api.put);
  // what a 되돌리기 of this block would put back, or null: of this Rig and this model, and something of it still changed
  function stRec(c) {
    var u = ST.u[c.s.path], i;
    if (!u || !sameRig(u.rig, S.rigs) || stModel(u.m, c.v, u.l)) return null;
    for (i = 0; i < u.l.length; i++) if (!near(c.meta[u.l[i].k], u.l[i].from, c.v[u.l[i].k])) return u;
    return null;
  }
  // the side of a doubled block the values go to, in words: the one the sheet shows ('' one side only)
  function stSide(c) { var d = knSides(c.s, c.meta, c.v), v = vwSide(c.s, d); return v && d.w + ' ' + v; }
  VIEW.start = function (s, meta, v) {
    var l = stList(s, meta, v), i, h = '', w = stSide({ s: s, meta: meta, v: v });
    if (!l.length) return '';
    for (i = 0; i < l.length; i++) h += '<button type="button" data-a="start" data-v="' + l[i][2] + '" data-busy' + (S.busy ? ' disabled' : '') + ' aria-pressed="false">' + esc(l[i][0][0]) + '<small></small></button>';
    // v0.38.0 one row: the word, the chips, 되돌리기 while there is something to take back. What was set says the line at the bottom (방금)
    return '<div class="stv" id="frr-stv" data-sd="' + w + '"><h3>시작값</h3><div class="stc" role="group" aria-label="시작값' + (w ? ' ' + w : '') + '">' + h + '</div>' +
      '<button type="button" class="stb" data-a="stback" data-can="edit" aria-label="시작값 되돌리기" hidden>되돌리기</button></div>';
  };
  // the chips follow the values (a chip is lit while the block holds its values) and the run
  function stLook() {
    var c = S.cur, b = el.pn && el.pn.querySelector ? el.pn.querySelector('#frr-stv') : null, l, i, j, q, r, h, x;
    if (!b || !c) return;
    // the Scene plays the other side since: its own starting points
    if (b.getAttribute('data-sd') !== stSide(c)) { b.outerHTML = VIEW.start(c.s, c.meta, c.v); b = el.pn.querySelector('#frr-stv'); if (!b) return; }
    r = ST.run && ST.run.path === c.s.path ? ST.run : null;
    l = stList(c.s, c.meta, c.v);
    q = b.querySelectorAll('.stc button');
    for (i = 0; i < q.length; i++) {
      for (j = 0, x = null; j < l.length; j++) if (String(l[j][2]) === q[i].getAttribute('data-v')) x = l[j];
      q[i].setAttribute('aria-pressed', String(r ? String(r.i) === q[i].getAttribute('data-v') : !!x && stIs(c, x[1])));
      h = x && x[1].bpm ? x[1].bpm + ' BPM' : '';
      if (q[i].lastChild.textContent !== h) q[i].lastChild.textContent = h;
    }
    q = b.querySelector('.stb');
    q.hidden = !stRec(c) || !!r;
    q.disabled = !canDo('edit') || S.busy;
  }
  // the Rig's tempo, read at the press: ST.bpm.v, null where the unit has none there or the Rig follows the tapped one
  function stTempo() {
    var k0 = rigKey(S.rigs);
    function put(v) { ST.bpm = { rig: k0, v: v }; }
    return api.get(ST_RIG).then(function (r) {
      if (!r || num(r.Tempo) === null || r.TempoFromMaster === true) return put(null);
      return (ST.tm ? Promise.resolve(ST.tm) : api.meta(ST_RIG)).then(function (m) {
        var d;
        ST.tm = m;
        m = m && (m.properties || m);
        d = m && m.Tempo ? toDisp(m.Tempo, r.Tempo) : null;
        put(d >= 30 && d <= 300 ? Math.round(d * 10) / 10 : null);
      });
    }).then(null, function () { put(null); });
  }
  // what 되돌리기 sends: the model first, then Sync where it ends off (the ms after it), or the ms before it where it ends on (soft)
  function stBack(s, u, r) {
    var sy = '', y, l, i, m = /^(LFO)?Sync$/;
    for (i in r) if (own(r, i) && m.test(i) && typeof r[i] === 'boolean') sy = i;
    y = r[sy];
    for (i = 0; i < u.l.length; i++) if (u.l[i].k === sy) y = u.l[i].from;
    // the ms or the Hz beside a division: the key that has a _Synced of its own
    l = u.l.map(function (x, i) { var d = y === true && own(r, x.k + '_Synced'); return { k: x.k, v: x.from, soft: d, o: (x.k === 'Type' ? 0 : d || (x.k === sy && y === false) ? 100 : 200) + i }; });
    return l.sort(function (a, b) { return a.o - b.o; });
  }
  // the values in words, as read: '409 ms · 110 BPM · 반복 25 · Mix 18'. ok(x): which of them
  function stSay(c, f, u, r, ok) {
    var out = [], i, x, m, w, bpm = ST.bpm && ST.bpm.v, sync = '', tm = false, b = u && u[3];
    for (i = 0; i < f.length; i++) {
      x = f[i];
      m = c.meta[x.k];
      if (x.soft || !ok(x)) continue;
      if (/Sync$/.test(x.k) && kind(m) === 'bool') { if (x.v) sync = x.k; else if (x.out) out.push(x.k + ' 꺼짐'); continue; }
      if (x.t && b && sync) { tm = true; out.push(bpm ? stTime(u, bpm) + (u[5] ? ' Hz · ' : ' ms · ') + bpm + ' BPM' : shown(m, r[x.k]) + ' · Rig 템포'); continue; }
      w = stName(c.s, x.k);
      out.push((x.t ? '' : w === 'Feedback' && stName(c.s, 'DelayTime') === 'Delay' ? '반복 ' : keyShow2(c.s, x.k) + ' ') + rd(m, r[x.k]) + (x.t && b ? ' · ' + (bpm ? bpm + ' BPM' : ST_BPM + ' BPM 기준') : ''));
    }
    // a row that ended between the two
    if (b && sync && !tm) out.unshift(sync + ' 켜짐');
    return out.join(' · ');
  }
  // the name of a key in a line: of side B without its 2, as over its knob
  function keyShow2(s, k) { return VIEW.keyWord && VIEW.keyWord(s, k) && /2$/.test(k) ? k.slice(0, -1) : k; }
  // one run: the values of starting point i of SV.u, or (i -1) what 되돌리기 puts back
  function stRun(c, i) {
    var s = c.s, back = i < 0, use = back ? null : SV.u[SV.b[stBlk(s)]][i], word = s.n + ' ' + s.name + ' ' + (back ? '되돌리기' : (stSide(c) ? stSide(c) + ' ' : '') + use[0]), k0 = rigKey(S.rigs), off0 = S.off, ld0 = S.ld, kept = ST.u, rec = kept[s.path], was = rec ? JSON.stringify(rec) : '', twin = S.slots.some(function (x) { return x && !x.empty && !x.unknown && x.n !== s.n && stBlk(x) === stBlk(s); }), f = [], todo = [], sent = 0, tried = 0, r0 = null;
    S.busy = true;
    S.job = word;
    runMark(false);
    ST.run = { path: s.path, i: i, w: '읽는 중' };
    unGone(s.path);
    status('읽는 중 · ' + word);
    going('읽는 중', word);
    stLook();
    function bad(m, e) { var x = new Error(m); x.status = -1; x.st = m; x.e = e; return x; }
    function live() {
      if (S.off !== off0) throw bad('closed');
      if (S.ld !== ld0) throw bad('old');
      if (S.halt) throw bad('user');
    }
    function open() { return S.cur && S.cur.s.path === s.path ? S.cur : null; }
    // the rows of the sheet take a read of the whole block
    function take(r) {
      var o = open(), k;
      if (!o || !r) return;
      for (k in r) if (own(r, k) && (o.meta[k] || k === 'On') && r[k] !== o.v[k]) showVal(k, r[k]);
      o.at = Date.now();
    }
    // one value through the queue of the knobs, to its end: read back as sent, or why not
    function one(x, last) {
      var id = s.path + '|' + x.k, o = S.q[id] || (S.q[id] = { busy: false, next: null, sent: null, at: 0, rel: false, seq: 0, timer: 0, drag: false, rig: null, ld: 0, gating: false, gone: false, n: 0, path: s.path }), w0 = S.wf, held = false, seen = null;
      o.seq++;
      o.rel = true;
      o.next = x.v;
      o.drag = false;
      o.rig = k0;
      o.ld = ld0;
      o.n = s.n;
      o.say = false;
      o.see = function (r) { seen = r; };
      tried++;
      if (open()) showVal(x.k, x.v);
      // 멈춤 before it went out: it does not go (at the press, ACT.halt: the Rig read may answer before the next look)
      ST.run.drop = function () {
        if (o.gone || !(o.gating || o.timer || o.next !== null)) return;
        if (o.timer > 0) clearTimeout(o.timer);
        o.timer = 0;
        o.next = null;
        o.rel = false;
        o.gone = held = true;
        delete S.q[id];
        tried--;
        if (open()) showVal(x.k, x.from);
      };
      pump(s, x.k, o);
      return new Promise(function (done, failed) {
        (function chk() {
          var e = null, j;
          if (held) return failed(bad('user'));
          if (last && o.busy && !o.gating && !S.jobEnd) jobLast();
          for (j in S.uc) if (own(S.uc, j) && S.uc[j].path === s.path && S.uc[j].k === x.k && S.uc[j].ld === ld0) e = S.uc[j];
          if (S.off === off0 && S.ld === ld0 && !o.gone && (o.busy || o.timer || o.gating || o.next !== null || (e && (e.st === 'rb' || e.st === 'wait')))) return setTimeout(chk, 20);
          o.see = null;
          if (S.off !== off0) return failed(bad('closed'));
          if (S.ld !== ld0) return failed(bad('old'));
          // the unit's own model chooser was used under the row: the values after this one are not for that model
          if (!e && seen && stModel(r0, seen, f)) return failed(bad('type'));
          if (e && e.st === 'diff' && x.soft) { delete S.uc[e.id]; return done(); }
          if (e) return failed(bad(e.st, e));
          if (o.gone || S.wf !== w0) return failed(bad('put'));
          done();
        })();
      });
    }
    function next(j) {
      live();
      if (j >= todo.length) return null;
      ST.run.w = '보내는 중 ' + (j + 1) + '/' + todo.length;
      going('보내는 중', (j + 1) + '/' + todo.length + ' · ' + word);
      stLook();
      return there().then(function () { live(); return one(todo[j], j === todo.length - 1); }).then(function () { sent++; return next(j + 1); });
    }
    // two of a kind in the chain: the name is this block's only while the chain is as it was, so it is read before each value
    function there() {
      return !twin ? Promise.resolve() : api.get('/Evil/Engine/Patch/Chain').then(function (c) { if (!chainRead(c) || !sameSl(slotsOf(c), S.slots)) throw bad('slot'); });
    }
    // values still on their way first; then the chain, the Rig and the block as they are now
    settled(10000).then(function () { live(); return fresh(k0.loadedName); }).then(function (r) {
      live();
      if (keep(r.sl)) throw bad('slot');
      return api.get(s.path);
    }).then(function (r) {
      live();
      if (!r || typeof r !== 'object') throw bad('read');
      if (stModel(c.v, r, [])) throw bad('type');
      r0 = r;
      take(r);
      return Promise.resolve(use && use[3] ? stTempo() : null).then(function () {
        var j, l;
        live();
        f = back ? stBack(s, rec, r) : stFit(s, c.meta, r, use, true);
        if (!f) throw bad(use && use[3] ? 'time' : 'fit');
        for (j = 0; j < f.length; j++) {
          if (!own(r, f[j].k)) throw bad('read');
          f[j].from = r[f[j].k];
          if (!near(c.meta[f[j].k], f[j].v, f[j].from)) { f[j].out = true; todo.push(f[j]); }
        }
        // what stood there before the first chip of this block is what 되돌리기 puts back, kept before anything goes out
        if (!back && todo.length) {
          rec = stRec({ s: s, meta: c.meta, v: r }) || { rig: k0, m: r, l: [] };
          for (j = 0, l = {}; j < rec.l.length; j++) l[rec.l[j].k] = 1;
          for (j = 0; j < todo.length; j++) if (!own(l, todo[j].k)) rec.l.push({ k: todo[j].k, from: todo[j].from });
          ST.u[s.path] = rec;
        }
        return next(0);
      });
    }).then(function () { return todo.length ? there() : null; }).then(function () { return todo.length ? api.get(s.path).then(null, function () { return null; }) : null; }).then(function (r) {
      var o, l, t;
      // one value can move another: all of them as the block holds them now
      l = r && S.ld === ld0 && S.off === off0 ? todo.filter(function (x) { return !x.soft && !near(c.meta[x.k], x.v, r[x.k]); }) : [];
      if (l.length) { o = ucPut(k0, ld0, s, l[0].k, 'diff', l[0].v, c.meta[l[0].k]); o.got = r[l[0].k]; return stop(bad('diff', o), r); }
      if (r && S.ld === ld0 && S.off === off0 && stModel(r0, r, f)) return stop(bad('type'), r);
      ended();
      take(r);
      if (back) delete ST.u[s.path];
      r = r || {};
      f.forEach(function (x) { if (!own(r, x.k)) r[x.k] = x.v; });
      t = back ? '값 ' + todo.length + '개 · 시작값 누르기 전으로' : stSay(c, f, use, r, function () { return true; }) + (c.v.On === false ? ' · 블록 꺼짐' : '');
      again();
      ldSay(word + ' · ' + t + (todo.length ? '' : ' · 이미 같음, 보낸 것 없음'));
      stLook();
    }).then(null, function (e) { stop(e, null); });
    function ended() { S.busy = false; S.job = ''; ST.run = null; }
    // the model or the form of the block was one of the values, or the unit has another now: its keys are read again
    function again(e) { if ((e && e.st === 'type') || todo.some(function (x) { return x.k === 'Type'; })) { delete S.meta[s.path]; if (open() && S.shown) openSlot(s.n, true); } }
    function why(e) {
      var m = e && e.st, u = e && e.e;
      return m === 'user' ? '멈춤 누름' : m === 'closed' ? '리모컨을 닫아 멈춤' : m === 'slot' ? '칸이 바뀜' : m === 'type' ? '모델이 기기에서 바뀌어 있음' : m === 'diff' ? '읽은 값 다름: ' + ucVals(u) : m === 'lost' ? '되읽기 못 함' :
        m === 'put' ? '기기가 받지 않음' : e && e.message === 'busy' ? '먼저 보낸 값이 안 끝남' : m === 'time' ? '이 템포의 시간이 블록 범위 밖' : m === 'fit' || m === 'read' ? '이 블록의 값을 못 읽음' : e && e.status === 0 ? '기기 응답 없음' : e && e.status > 0 ? '기기 응답 오류 ' + e.status : '쓰기 멈춤';
    }
    function stop(e, r) {
      var old = e && (e.st === 'old' || e.old || e.changed), n = sent, t;
      ended();
      if (!tried && !back && ST.u === kept) { if (was) ST.u[s.path] = JSON.parse(was); else delete ST.u[s.path]; }
      function end(r) {
        var got = todo.slice(0, tried).filter(function (x) { return r ? near(c.meta[x.k], x.v, r[x.k]) : false; }), i, no;
        if (r) take(r);
        if (!r) { got = todo.slice(0, sent); r = {}; for (i = 0; i < got.length; i++) r[got[i].k] = got[i].v; }
        no = todo.filter(function (x) { return !x.soft && got.indexOf(x) < 0; }).map(function (x) { return keyShow2(s, x.k); });
        t = (back ? '되돌리기 멈춤' : '멈춤') + ' · 들어감: ' + (stSay(c, f, use, r, function (x) { return got.indexOf(x) >= 0; }) || '없음') + (no.length ? ' · 안 들어감: ' + no.join(', ') : '');
        again(e);
        ldSay(word + ': ' + t + ' · ' + why(e));
        stLook();
      }
      // another Rig, or a read of the screen since: that read says what the unit has now
      if (old) { S.lp.then(function () { if (tried) say(word + ': ' + n + '개 들어간 뒤 멈춤 · ' + (sameRig(S.rigs, k0) ? '새로 읽은 화면이 있음' : '기기의 Rig가 바뀜')); stLook(); }); return; }
      if (e && e.st === 'closed') { end(null); return; }
      // the name may be another block's now: nothing is read under it, the whole screen is read again
      if (tried && e && e.st === 'slot') { gone(e); return; }
      if (!tried) {
        t = word + ': 보내기 전에 멈춤 · ' + why(e);
        if (e && (e.st === 'slot' || e.st === 'type' || e.status >= 0)) load(t);
        else ldSay(t);
        stLook();
        return;
      }
      if (r) end(r);
      else there().then(function () { return api.get(s.path); }).then(function (r) { end(S.off === off0 && S.ld === ld0 && r && typeof r === 'object' ? r : null); }, function (x) { if (x && x.st === 'slot') gone(x); else end(null); });
      function gone(x) {
        for (var i in S.uc) if (own(S.uc, i) && S.uc[i].path === s.path && S.uc[i].ld === ld0) delete S.uc[i];
        load(word + ': ' + (n ? n + '개 들어간 뒤 ' : '') + '멈춤 · ' + why(x));
      }
    }
  }
  ACT.halt = (function (f) { return function () { f(); if (S.halt && ST.run && ST.run.drop) ST.run.drop(); }; })(ACT.halt);
  ACT.start = function (t) {
    if (!S.cur || S.busy) return;
    stLook();
    if (!el.pn.contains(t)) return;
    if (canDo('edit')) return stRun(S.cur, +t.getAttribute('data-v'));
    if (canDo('copy')) return copy();
    status(whyNot('edit'));
  };
  ACT.stback = function () { if (S.cur && !S.busy && canDo('edit') && stRec(S.cur)) stRun(S.cur, -1); };
  // what a knob does, one line: a tap on its name opens it under its row, the next one closes it
  function ktText(s, k, m) {
    var e = trOf(s, k), t = kind(m), o = [], l, i, p, u = unitOf(m);
    if (!e) return '';
    if (e[1]) o.push(esc((t === 'num' ? '올리면 ' : t === 'bool' ? '켬: ' : '') + e[1]));
    if (e[2] && t === 'num') o.push(esc('합주 ' + e[2].replace(/-/g, '−') + (u ? ' ' + u : '')));
    for (i = 0, l = e[4] && /^(enum|bool)$/.test(t) ? e[4].split(';') : []; i < l.length; i++) {
      p = l[i].indexOf('=');
      if (t === 'bool' || xo(m).strings.indexOf(l[i].slice(0, p)) >= 0) o.push('<i>' + esc(l[i].slice(0, p)) + '</i> ' + esc(l[i].slice(p + 1)));
    }
    if (e[3]) o.push(esc(e[3]));
    return o.join(' · ');
  }
  function ktDraw() {
    var c = S.cur, q = el.pn && el.pn.querySelectorAll ? el.pn.querySelectorAll('.kpg .kt') : [], b = el.pn && el.pn.querySelector('#frr-ktx'), i, r, n, k;
    if (b) b.parentNode.removeChild(b);
    for (i = 0; i < q.length; i++) {
      k = keyOf(q[i]);
      n = !!c && !!ST.kt && ST.kt.path === c.s.path && ST.kt.k === k;
      q[i].setAttribute('aria-expanded', String(n));
      if (!n) continue;
      b = document.createElement('p');
      b.id = 'frr-ktx';
      b.className = 'ktx';
      b.innerHTML = '<b>' + esc(q[i].querySelector('b').textContent) + '</b> ' + ktText(c.s, k, c.meta[k]);
      r = q[i].closest('.kpr') || q[i].closest('.kc');
      // under the whole row of the cells
      for (n = r.nextElementSibling; n && n.offsetTop === r.offsetTop; n = n.nextElementSibling) r = n;
      r.parentNode.insertBefore(b, r.nextSibling);
    }
  }
  ACT.kt = function (t) {
    var c = S.cur, k = keyOf(t);
    if (!c) return;
    ST.kt = ST.kt && ST.kt.path === c.s.path && ST.kt.k === k ? null : { path: c.s.path, k: k };
    ktDraw();
  };
  // a sheet opened from the chain starts with no line open and on the side the Scene plays
  modeEnd = (function (f) { return function (why) { f(why); if (why === 'sheet') ST.kt = KN.vs = null; }; })(modeEnd);
  VIEW.valShown = (function (f) { return function (k, v) { f(k, v); stLook(); }; })(VIEW.valShown);
  VIEW.knobsShown = (function (f) {
    return function (s) {
      var b = el.pn.querySelector('.stc'), x;
      f(s);
      ktDraw();
      stLook();
      x = b && b.querySelector('[aria-pressed="true"]');
      if (x) b.scrollLeft = x.offsetLeft - b.offsetLeft - 44;
    };
  })(VIEW.knobsShown);
  // ---- [ST] end
  // ·
  // ---- [KD] v0.34.0 종류와 표시: the 13 kinds of block, their signs and plates; the tables SG (signs), KD (var KD, written by
  // tools/build.py remote_kinds: k the kinds in the order shown, b the names of each)
  // kindOf(type): the id of the kind of a block, always from slot.type (never slot.name, 'Para EQ 2' for a second one): the
  // whole name without marks and case, the unit's longer spellings (KD_AL, as tools/validate_rigdesign.py has them), without a
  // trailing 2 or 3, then the words of KD_RE, the first that fits; else 'etc' (그 밖). kindName(id); sg(id, px): a sign;
  // plate(id, cls, px): the plate, cls ' off' ' kep' ' nr' ' unk' ' sm' ' xs' ' hp'
  var KD_AL = { hybridsynth: 'hybrid', db33organ: 'db33', electricpiano: 'electric', buddabudwah: 'budwah', d1distortion: 'd1dist', acousticsim: 'acoustsim', '10freqeq': 'tenfreqeq', ir2048samples: 'ir', ir1024samples: 'ir1024' },
    KD_RE = [['voc', /vocal|vocoder|de-?ess|auto-?tune|synth|organ|piano|seq|splic/i], ['cab', /\bcab\b|\bir\b|impulse/i], ['amp', /\bamp\b|clone|\bnam\b|neural/i], ['comp', /comp|gate|pressor|slammer|limit|noise/i],
      ['wah', /wah|filter/i], ['eq', /\beq\b|acoust/i], ['delay', /delay|echo|doubler/i], ['reverb', /verb|shimmer|spring/i], ['pitch', /pitch|harm|octave|wham|tune|string/i],
      ['mod', /chorus|flang|phase|vibe|vibrato|trem|rotary|panner|detune|ring mod/i], ['drive', /dist|fuzz|crush|\bod\b|drive|boost|screamer/i], ['vol', /volume|swell|loop|sustain|hold|feedback/i]], KD_IX = null, KD_NM = { etc: '그 밖' };
  function kdKey(t) { var k = String(t == null ? '' : t).toLowerCase().replace(/[^a-z0-9]/g, ''); return KD_AL.hasOwnProperty(k) ? KD_AL[k] : k; }
  function kdIndex() {
    var i, j, p, l;
    KD_IX = {};
    for (i = 0; i < KD.k.length; i++) {
      p = KD.k[i].split('|');
      KD_NM[p[0]] = p[1];
      l = String(KD.b[p[0]] || '').replace(/(^|;)[^:;|]*:/g, '$1').split(/[;|]/);
      for (j = 0; j < l.length; j++) if (l[j]) KD_IX['=' + kdKey(l[j])] = p[0];
    }
  }
  function kindOf(type) {
    var k = kdKey(type), i;
    if (!KD_IX) kdIndex();
    if (KD_IX['=' + k]) return KD_IX['=' + k];
    if (/\s[23]$/.test(type) && KD_IX['=' + kdKey(String(type).slice(0, -2))]) return KD_IX['=' + kdKey(String(type).slice(0, -2))];
    for (i = 0; type && i < KD_RE.length; i++) if (KD_RE[i][1].test(type)) return KD_RE[i][0];
    return 'etc';
  }
  function kindName(id) { if (!KD_IX) kdIndex(); return KD_NM[id] || KD_NM.etc; }
  // 24 x 24, drawn with a line of 1.75 (h.01: a point)
  var SG = {
    wah: 'M3 18.5c4.5 0 5.6-3.4 6.6-7.4C10.3 7.4 10.9 5.5 12 5.5s1.7 1.9 2.4 5.6c1 4 2.1 7.4 6.6 7.4',
    pitch: 'M8 19V5M4.5 8.5 8 5l3.5 3.5M16 5v14M12.5 15.5 16 19l3.5-3.5',
    comp: 'M4 20l7.5-7.5L20 9M14 9.5h.01M16.7 6.8h.01M19.4 4.1h.01',
    drive: 'M3.5 15.5h1.7c.5 0 .9-.3 1.1-.8l2.3-6c.2-.5.6-.7 1.1-.7h1.7c.5 0 .9.3 1.1.8l2.4 6.4c.2.5.6.8 1.1.8h1c.5 0 .9-.3 1.1-.8l1.4-3.7',
    eq: 'M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 8h4',
    amp: 'M5.5 5.5h13A2.5 2.5 0 0 1 21 8v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5V8a2.5 2.5 0 0 1 2.5-2.5zM3 11h18M7 8.3h.01M12 8.3h.01M17 8.3h.01',
    cab: 'M6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11A2.5 2.5 0 0 1 6.5 4zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9M12 12h.01',
    mod: 'M3 9.5c1.5-2.7 3-2.7 4.5 0s3 2.7 4.5 0 3-2.7 4.5 0 3 2.7 4.5 0M3 15.5c1.5-2.7 3-2.7 4.5 0s3 2.7 4.5 0 3-2.7 4.5 0 3 2.7 4.5 0',
    vol: 'M3.5 18.5h17v-12z',
    delay: 'M5 4.5v15M10 7.5v9M15 9.7v4.6M19.5 11.5v1',
    reverb: 'M4.5 12h.01M9 8.5a5.5 5.5 0 0 1 0 7M13 5.8a9.5 9.5 0 0 1 0 12.4M17 3.5a14 14 0 0 1 0 17',
    voc: 'M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3',
    etc: 'M12 5l7 7-7 7-7-7z',
    play: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
    edit: 'M1.5 12h3.5M10.5 12h3M19 12h3.5M6.2 9h3.1A1.2 1.2 0 0 1 10.5 10.2v3.6A1.2 1.2 0 0 1 9.3 15H6.2A1.2 1.2 0 0 1 5 13.8v-3.6A1.2 1.2 0 0 1 6.2 9zM14.7 9h3.1A1.2 1.2 0 0 1 19 10.2v3.6a1.2 1.2 0 0 1-1.2 1.2h-3.1a1.2 1.2 0 0 1-1.2-1.2v-3.6A1.2 1.2 0 0 1 14.7 9z',
    rig: 'M4 6.5h16M4 12h16M4 17.5h11',
    dev: 'M4 5.5h16A1.5 1.5 0 0 1 21.5 7v10a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 17V7A1.5 1.5 0 0 1 4 5.5zM15.5 5.5v13M5.8 9.3h6.4M6 14.8h.01M9 14.8h.01M12 14.8h.01',
    rd: 'M20 12a8 8 0 1 1-2.4-5.7M20 3.8v4.7h-4.7',
    sel: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17M8.3 12.3l2.5 2.5 5-5.3',
    add: 'M12 6v12M6 12h12',
    x: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
    prev: 'M14.5 6l-6 6 6 6',
    next: 'M9.5 6l6 6-6 6',
    grip: 'M4 9h16M4 15h16',
    lock: 'M7 10.5h10a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 18v-6A1.5 1.5 0 0 1 7 10.5zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
    warn: 'M12 4.5l8.8 15H3.2zM12 10.5v4M12 17h.01'
  };
  function sg(id, px) { return '<svg class="sg" width="' + px + '" height="' + px + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + SG[id] + '"/></svg>'; }
  function plate(id, cls, px) { return '<i class="pl k-' + id + (cls || '') + '" aria-hidden="true">' + sg(id, px || 22) + '</i>'; }
  // the plate of a slot by its 켜짐 as read last on this page, whatever read of the screen that was (cvWord says … meanwhile):
  // no plate loses its colour while the blocks are read again; never read: nr; '?' and a block the list does not name: unk
  function plOn(s) { var o = CV.on[s.path]; return !cvBlk(s) ? ' unk' : !o ? ' nr' : o.v === true ? '' : o.v === false ? ' off' : ' unk'; }
  // ---- [KD] end
  // ·
  // ·
  // ---- [T8] 체인 보기 (v270/chain only)
  // v0.27.0 (plan v0.27.0 A 체인 보기, Scene 표로 가기, 블록 넣기; B.0): the 편집 tab opens on the chain view (CV.view
  // 'chain'); 'table' is the scene x block grid of v0.25 with its sheets, which drawGrid keeps drawing under the chain view
  // (CSS hides #frr-grid there; #frr-now shows in both). The view chosen holds for this page and is never
  // stored. PANE.edit (tabDraw, after every drawGrid while 편집 shows) sets each part only when its html changed (a
  // button under the finger is not replaced): the switch 체인 | Scene 표 (#frr-ev), VIEW.editTop (#frr-ebox), the chain
  // (#frr-cv, '' in the table view) and VIEW.editTools (#frr-etools). A view tap sends nothing.
  // The chain: IN, the 14 slots top to bottom in signal order, OUT. A block is one row button (number, name, the states
  // of the scenes cols() shows with the scene now in bold, 켜짐 / 꺼짐 now) that opens its sheet (ACT.slot, as the grid's
  // name); consecutive empty slots share one row of +n (the add sheet); a block the list does not name shows #number.
  // 블록 넣기 in the chain view is the placement mode (CV.pick): a line and VIEW.gap(k) between the rows at every gap k
  // ([T9]); it ends on a second tap, a slot or gap tap, a view or tab tap, or when the rig cannot be edited. v0.30.0 (plan
  // v0.30.0 P3 4) only with the switch 시험 기능 on: off there is no gap to pick, so 블록 넣기 opens the add sheet on the
  // first empty slot, as it does in the table view; no empty slot: the line says so, either way.
  // 켜짐 / 꺼짐: read, never written here (a row tap opens the sheet; 켜고 끄기 from the row is not in this release).
  // 250 ms after the chain view was drawn (the timer starts again on every draw), once the read of the screen is in,
  // cvRead asks for the blocks not read for this read of the screen and the scene now: one GET of object-properties at a
  // time, in signal order (at most 14). Before each it stops while the read, the view or the tab moved, the remote is
  // hidden, the screen is stale (linked), a write, a job or a value is on the way (S.busy, S.job, S.fly, ldQueued) or the
  // API check runs (CK); the next draw goes on from where it stopped. A scene recalled since (S.scn.cur) reads them
  // again. A block whose sheet was open (CV.dirty, one entry per block opened) is read once more after the sheet closed.
  // CV: view, pick, on (path: { ld, sc, v: the boolean On or null }), onLd (the read of the screen whose blocks are all
  // in), tm (the timer), dirty, h (the html set per part), tk (a draw's number), run (a read on the way), again (the
  // read of the screen a timer asked for while one was on the way: it goes on once that one has stopped)
  var CV = { view: 'chain', pick: false, on: {}, onLd: -1, tm: 0, dirty: {}, h: {}, tk: 0, run: false, again: -1, ms: [] };
  // the median time of one read, from the last 14 blocks read (0: none yet)
  function rtMs() { var l = CV.ms.slice().sort(function (a, b) { return a - b; }); return l.length ? l[l.length >> 1] : 0; }
  function cvSc() { return (S.scn && S.scn.cur) || 0; }
  function cvBlk(s) { return !!s && !s.empty && !s.unknown && !!s.path; }
  // read for this read of the screen and the scene now
  function cvHas(p) { var o = CV.on[p]; return !!o && o.ld === S.ld && o.sc === cvSc(); }
  function cvWord(s) { var o = CV.on[s.path]; return !cvHas(s.path) ? '…' : o.v === true ? '켜짐' : o.v === false ? '꺼짐' : '?'; }
  function cvNext() {
    for (var i = 0; i < S.slots.length; i++) if (cvBlk(S.slots[i]) && !cvHas(S.slots[i].path)) return S.slots[i];
    return null;
  }
  function cvStop(ld) {
    return ld !== S.ld || S.tab !== 'edit' || CV.view !== 'chain' || !S.shown || !linked() || S.busy || !!S.job || S.fly > 0 ||
      (typeof CK !== 'undefined' && !!CK.run) || (typeof ldQueued === 'function' && !!ldQueued());
  }
  function cvLabel(s, w) { return s.n + '번 칸 ' + s.name + ' ' + kindName(kindOf(s.type)) + (w === '켜짐' || w === '꺼짐' ? ' 지금 ' + w : ''); }
  function cvCls(s) { return 'cvr' + plOn(s); }
  // the name of what a mark in a cell means, on the line of IN (held sideways, or where that line is too short, in the corner)
  var LEGEND = '<span class="lg" aria-hidden="true"><span><i class="mk m1"></i>켬</span><span><i class="mk m2"></i>끔</span><span><i class="mk m0"></i>그대로</span></span>';
  // the cells of a row: one per Scene cols() shows; empty ones (e) carry the band of the Scene now past IN and a free slot
  function cvCells(f) {
    var c = S.scn, k = cols(), h = '', i;
    for (i = 0; c && c.ok && i < k.length; i++) h += f ? f(k[i]) : '<i class="c' + (c.cur === k[i].n ? ' cur' : '') + '"></i>';
    return h;
  }
  function cvTwo(x, w) { return '<span class="c two' + (S.scn.cur === x.n ? ' cur' : '') + '">' + w + '</span>'; }
  function cvTail(s) { return VIEW.rowTail ? s ? VIEW.rowTail(s) : '<span></span>' : ''; }
  // a block: its plate, name and kind (the button of its sheet), a cell per Scene, VIEW.rowTail(s) at the right end
  function cvRow(s, all) {
    var w = s.unknown ? '' : cvWord(s), k = kindOf(s.type), e = canDo('edit');
    return '<div class="r b' + (S.sel === s.n ? ' sel' : '') + (VIEW.rowCls ? VIEW.rowCls(s) : '') + '" data-kind="' + (s.unknown ? 'etc' : k) + '">' +
      (s.unknown ? '<button type="button" class="cvr unk" data-slot="' + s.n + '" aria-label="' + esc(s.n + '번 칸 블록 ' + s.name) + '">' + plate('etc', ' unk') + '<span class="cvm"><b>' + esc(s.name) + '</b></span></button>' + cvCells()
        : '<button type="button" class="' + cvCls(s) + '" data-slot="' + s.n + '" aria-label="' + esc(cvLabel(s, w)) + '">' + plate(k, plOn(s)) + '<span class="cvm"><b>' + esc(s.name) + '</b><span class="cvk">' +
          (VIEW.cvKind ? VIEW.cvKind(s) : s.n + ' ' + kindName(k)) + '<em class="cvo">' + w + '</em></span></span></button>' + cvCells(function (x) {
          var m = modeAt(x.n, s.n), lo;
          return x.two ? cvTwo(x, '두 상태') : cellBtn(x, s.n, (m === 1 ? 'on' : m === 2 ? 'off' : 'keep') + ((lo = bare(x, s)) ? ' lo' : '') + (VIEW.cellCls ? VIEW.cellCls(x, s) : ''), modeName(m), all + x.short + ' ' + s.n + ' ' + s.name + ' ' + modeName(m) + (lo ? ' · ' + lo + ' 없음' : ''), e);
        })) + cvTail(s) + '</div>';
  }
  // gap k (0~14): before slot k+1 and after slot k, where both sides are a block or the chain's end
  function cvGap(k) {
    var a = k > 0 ? S.slots[k - 1] : null, b = k < S.slots.length ? S.slots[k] : null;
    return (k === 0 || (!!a && !a.empty)) && (k === S.slots.length || (!!b && !b.empty)) && !!(a || b);
  }
  // the rows: 앰프 A/B where a Scene has the key, IN, every slot down the cable (a free slot before the last block in its place,
  // the ones after it as +n beside 블록 넣기), OUT; VIEW.cvOrder(): null or the slots in the order to draw
  function cvHtml() {
    var c = S.scn, k = cols(), l = (VIEW.cvOrder && VIEW.cvOrder()) || S.slots, h = '', i, s, em = 0, last = -1, amp = false, all = '', n1 = 0, w = canDo('edit'), g = CV.pick && VIEW.gap, run = '', x;
    if (!S.slots.length) return '';
    for (i = 0; i < l.length; i++) { if (l[i].empty) em++; else last = i; }
    // under 모든 Scene a cell's label starts with how many scenes a tap sets (the one-state ones)
    for (i = 0; w && ACT.cellAll && c && c.ok && scopeOf() === 'all' && i < c.list.length; i++) if (!c.list[i].two) n1++;
    if (n1) all = '모든 Scene ' + n1 + '개 · ';
    // the gaps without a button, and why
    x = CV.pick && em && VIEW.gapWhy ? VIEW.gapWhy(true) : '';
    if (CV.pick) h += '<p class="cvp" role="status">' + (em ? '넣을 자리 고르기 · 빈 칸의 + 또는 블록 사이의 + · 그만두려면 ' + (MV.sw ? '블록' : '사이에') + ' 넣기 한 번 더' : '빈 칸 없음 · 블록을 빼면 넣을 수 있음') + (x ? ' · 안 나온 자리: ' + esc(x) : '') + '</p>';
    for (i = 0; c && c.ok && i < k.length; i++) amp = amp || S.fs.hasOwnProperty('SceneDoubleSwitch' + k[i].n);
    if (amp) h += '<div class="r amp"><span class="nm">앰프 A/B</span>' + cvCells(function (x) {
      var m = S.fs['SceneDoubleSwitch' + x.n];
      return x.two ? cvTwo(x, '두 상태') : !S.fs.hasOwnProperty('SceneDoubleSwitch' + x.n) ? cvTwo(x, '없음') : cellBtn(x, 'ab', 'ab', stateName(0, m), all + x.short + ' 앰프 ' + stateName(0, m), w);
    }) + cvTail() + '</div>';
    h += '<div class="r io"><p class="cvio"><span>IN</span>' + (last >= 0 && c && c.ok && k.length ? LEGEND : '') + '</p>' + cvCells() + cvTail() + '</div>';
    for (i = 0; i <= last; i++) {
      s = l[i];
      if (g && cvGap(i)) h += VIEW.gap(i);
      h += !s.empty ? cvRow(s, all) : '<div class="r gap"><button type="button" class="cve" data-slot="' + s.n + '" aria-label="' + s.n + '번 칸 빈 칸">' + s.n + '번 칸 · 빈 칸</button>' + cvCells() + cvTail() + '</div>';
    }
    if (g && cvGap(last + 1)) h += VIEW.gap(last + 1);
    for (; i < l.length; i++) run += '<button type="button" class="cve" data-slot="' + l[i].n + '" aria-label="' + l[i].n + '번 칸 빈 칸">+' + l[i].n + '</button>';
    s = '<span class="cvm"><b>' + (w ? '블록 넣기' : '빈 칸') + '</b><span class="cvk">' + (w ? '빈 칸 ' : '') + (em || '없음') + '</span></span>';
    if (w || run) h += '<div class="r emp">' + (w ? '<button type="button" class="cvx" data-a="put" data-can="edit"' + (S.busy ? ' disabled' : '') + (CV.view === 'chain' ? ' aria-pressed="' + CV.pick + '"' : '') + '><i class="pl emp" aria-hidden="true">' + sg('add', 20) + '</i>' + s + '</button>' : '<span class="cvx">' + s + '</span>') +
      '<span class="cvf">' + run + '</span></div>';
    // where no place can be made the row says why in place of the button
    if (w && em && last >= 0) h += '<div class="r gapgo">' + (!CV.pick && VIEW.gapWhy && (x = VIEW.gapWhy()) ? '<p class="hint"><b>사이에 넣기</b> 넣을 자리 없음 · ' + esc(x) + '</p>' : '<button type="button" data-a="gapon" data-can="edit"' + (S.busy ? ' disabled' : '') + ' aria-pressed="' + CV.pick + '"><b>사이에 넣기</b><i class="try">시험 기능</i></button>') + '</div>';
    return h + '<div class="r io out"><p class="cvio"><span>OUT</span></p></div>' + agBar();
  }
  // 배정과 다름 · <block> (외 n): the blocks whose 켜짐 is not what the Scene now stores (그대로 never counts). Only once every block was read
  // for this read of the screen and this Scene: an old answer is not held against another Scene. No request of its own
  function ndList() {
    var c = S.scn, x = c && c.ok && S.fs && CV.view === 'chain' ? sceneBy(c.cur) : null, n = [], i, s, m, o;
    if (!x || x.two || cvNext()) return n;
    for (i = 0; i < S.slots.length; i++) {
      s = S.slots[i];
      if (!cvBlk(s)) continue;
      m = modeAt(x.n, s.n);
      o = CV.on[s.path].v;
      if ((m === 1 && o === false) || (m === 2 && o === true)) n.push(s.name);
    }
    return n;
  }
  function ndWord(n) { return n.length ? n[0] + (n.length > 1 ? ' 외 ' + (n.length - 1) : '') : ''; }
  function ndHtml() { var n = ndList(); return '<span class="nd"' + (n.length ? '' : ' hidden') + '>배정과 다름 <b>' + esc(ndWord(n)) + '</b></span>'; }
  function ndShow() {
    var e = el.now && el.now.querySelector('.nd'), n = e && ndList(), b, h;
    if (!e) return;
    e.hidden = !n.length;
    if (e.lastChild.textContent !== ndWord(n)) e.lastChild.textContent = ndWord(n);
    // the last block was read after the rows were drawn: the button comes (or goes) with the words; not while a run has the rows
    if (S.job) return;
    b = el.cv && el.cv.firstChild ? el.cv.querySelector('.agb') : null;
    h = agBar();
    if (b && !h) b.parentNode.removeChild(b);
    else if (!b && h && el.cv && el.cv.firstChild) el.cv.insertAdjacentHTML('beforeend', h);
  }
  function cvSwitch() {
    return '<button type="button" data-a="ev" data-v="chain" aria-pressed="' + (CV.view === 'chain') + '">체인</button>' +
      '<button type="button" data-a="ev" data-v="table" aria-pressed="' + (CV.view === 'table') + '">Scene 표</button>';
  }
  function cvPut(id, box, h) {
    h = h == null ? '' : String(h);
    if (!box) return;
    // the same html: its buttons may have been turned off since (sync), as in tabPut
    if (CV.h[id] === h) return sync();
    CV.h[id] = h;
    box.innerHTML = h;
  }
  // an answer in: the rows' words and classes as read (only what changed), and the html kept as it now is
  function cvShow() {
    var b, i, s, w, o, c;
    if (!el.cv || !CV.h.cv) return;
    b = el.cv.querySelectorAll('.cvr[data-slot]');
    for (i = 0; i < b.length; i++) {
      s = S.slots[+b[i].getAttribute('data-slot') - 1];
      if (!cvBlk(s)) continue;
      w = cvWord(s);
      c = cvCls(s);
      o = b[i].querySelector('.cvo');
      if (o && o.textContent !== w) o.textContent = w;
      if (b[i].className !== c) { b[i].className = c; o = b[i].querySelector('.pl'); o.className = 'pl k-' + kindOf(s.type) + plOn(s); }
      if (b[i].getAttribute('aria-label') !== cvLabel(s, w)) b[i].setAttribute('aria-label', cvLabel(s, w));
    }
    CV.h.cv = cvHtml();
    ndShow();
  }
  // the blocks not read yet, one GET at a time (an answer that is not an object or has no boolean On is ?; no answer at
  // all, a lost connection, leaves the rest of this read as ? too: nothing more is asked until the next read)
  function cvRead(ld) {
    if (CV.run) { CV.again = ld; return; }
    CV.run = true;
    (function next() {
      var s = cvStop(ld) ? null : cvNext(), sc = cvSc(), p, w = CV.again, t;
      if (!s) {
        CV.run = false;
        CV.again = -1;
        if (!cvStop(ld) && !cvNext()) CV.onLd = ld;
        if (w === S.ld && w !== ld) cvRead(w);
        // v0.34.1: held up by a write or a save that draws nothing at its end: looked at again until it is over
        else if (ld === S.ld && cvStop(ld)) cvTime();
        return;
      }
      p = s.path;
      t = Date.now();
      api.get(p).then(function (r) { CV.ms.push(Date.now() - t); if (CV.ms.length > 14) CV.ms.shift(); return { v: r && typeof r === 'object' && typeof r.On === 'boolean' ? r.On : null }; },
        function (e) { return { v: null, lost: !!e && e.status === 0 }; }).then(function (a) {
        var i, x;
        if (ld === S.ld && sc === cvSc()) {
          CV.on[p] = { ld: ld, sc: sc, v: a.v };
          for (i = 0; a.lost && i < S.slots.length; i++) { x = S.slots[i]; if (cvBlk(x) && !cvHas(x.path)) CV.on[x.path] = { ld: ld, sc: sc, v: null }; }
          cvShow();
        }
        next();
      });
    })();
  }
  // the timer of a draw: it reads only when no draw came after it and the read of the screen it waits for worked
  function cvTime() {
    var tk = ++CV.tk;
    if (CV.tm) { clearTimeout(CV.tm); CV.tm = 0; }
    if (CV.view !== 'chain' || S.tab !== 'edit' || !S.shown || !linked() || !S.lp || !cvNext()) return;
    CV.tm = setTimeout(function () {
      var ld = S.ld;
      CV.tm = 0;
      S.lp.then(function (ok) { if (ok === true && tk === CV.tk && ld === S.ld) cvRead(ld); });
    }, 250);
  }
  PANE.edit = function (box) {
    var ch = CV.view === 'chain', s = S.sheet === 'block' && S.sel ? S.slots[S.sel - 1] : null, p;
    if (!box) return;
    if (!ch || !canDo('edit') || (!MV.on && cvFree())) CV.pick = false;
    // a block's sheet open: its 켜짐 may change there; closed, the blocks opened are read again
    if (cvBlk(s)) CV.dirty[s.path] = 1;
    if (S.cur && cvBlk(S.cur.s)) CV.dirty[S.cur.s.path] = 1;
    if (S.sheet !== 'block') {
      for (p in CV.dirty) if (CV.dirty.hasOwnProperty(p) && CV.on[p]) CV.on[p].ld = -1;
      CV.dirty = {};
    }
    box.setAttribute('data-ev', CV.view);
    cvPut('ev', el.ev, cvSwitch());
    cvPut('ebox', el.ebox, VIEW.editTop ? VIEW.editTop() : '');
    cvPut('cv', el.cv, cvHtml());
    ndShow();
    cvPut('etools', el.etools, VIEW.editTools ? VIEW.editTools() : '');
    dockDraw();
    cvTime();
  };
  // the panel of a long run: its name and how far it is, a bar of parts, its lines; not a live region (#frr-st says the steps)
  VIEW.run = function (o) {
    var l = o.lines, n = l ? l.length : Math.min(o.of, 24), h = '<div class="run" aria-hidden="true"><h3>' + esc(S.job) + '<span class="num">' + esc(o.left || (o.of ? o.n + ' / ' + o.of : '')) + '</span></h3>', i;
    for (i = 0, h += n ? '<div class="pg">' : ''; i < n; i++) h += '<i class="' + (l ? l[i].s : i < Math.floor((o.n - 1) * n / o.of) ? 'd' : i < Math.ceil(o.n * n / o.of) ? 'g' : '') + '"></i>';
    h += n ? '</div>' : '';
    for (i = 0; l && i < l.length; i++) h += '<p class="ln' + (l[i].s === 'g' ? ' g' : '') + '">' + esc(l[i].w) + (l[i].s === 'g' ? ' <i class="sp"></i>' : '') + '</p>';
    return h + (l || !o.step ? '' : '<p class="ln g">' + esc(o.step) + '</p>') + '<p class="hint">멈춤은 위 · 보내던 것까지 끝내고 멈춤</p></div>';
  };
  ACT.ev = function (t) {
    CV.view = t.getAttribute('data-v') === 'table' ? 'table' : 'chain';
    CV.pick = false;
    if (CV.view === 'table' || !scopeOff()) tabDraw();
  };
  // v0.30.0: 모든 Scene is for the taps in a row on the table; left, it is 이 Scene만 again (true: it was 모든 Scene, drawn)
  function scopeOff() {
    if (S.scope !== 'all') return false;
    S.scope = 'one';
    drawGrid();
    return true;
  }
  function cvFree() { for (var i = 0; i < S.slots.length; i++) if (S.slots[i].empty) return true; return false; }
  // 블록 넣기 in the chain view: the placement mode on and off (an open sheet closes first); anywhere else, or with the
  // switch off and a slot empty, the add sheet
  ACT.put = (function (f) {
    return function (t, ev) {
      if (S.tab !== 'edit' || CV.view !== 'chain' || !canDo('edit') || S.busy || (!MV.sw && cvFree())) return f(t, ev);
      if (S.sheet) shut();
      CV.pick = !CV.pick;
      tabDraw();
    };
  })(ACT.put);
  ACT.slot = (function (f) { return function (t, ev) { CV.pick = false; return f(t, ev); }; })(ACT.slot);
  ACT.tab = (function (f) {
    return function (t, ev) {
      CV.pick = false;
      if (CV.tm) { clearTimeout(CV.tm); CV.tm = 0; }
      if (t.getAttribute('data-v') !== 'edit') scopeOff();
      return f(t, ev);
    };
  })(ACT.tab);
  // v0.30.0 (plan v0.30.0 P3 2) what a Scene stores for a block reaches the block when the Scene is called (S166: SceneActive
  // puts the slot states onto the blocks), so a change of the Scene now is not heard until it is called again. AG keeps
  // what the Scene now stored when the screen first showed it as the one now, or since its last call from here: k (the
  // rig), n (the Scene), m (per block path, and ab for the amp side: its state). By block, so a move changes nothing.
  // agNow: the Scene now when a block or the amp side it sets (켬, 끔, A, B) is not as then, else null; it reads S only.
  // It is asked before every FootSwitch write too (the unit may be on another Scene by then than the screen showed). A
  // call of a Scene, or a rig loaded from here, starts it again. A call made by foot between two reads is not seen
  // HEARD: the words for it; device check H-41 may change them
  var AG = { k: null, n: 0, m: {} }, HEARD = '부르면 들림';
  function agNow() {
    var c = S.scn, x = c && c.ok && S.fs ? sceneBy(c.cur) : null, on = false, i;
    if (!x || x.two) return null;
    if (AG.n !== x.n || !sameRig(AG.k, S.rigs)) AG = { k: rigKey(S.rigs), n: x.n, m: {} };
    function see(id, v) {
      if (!AG.m.hasOwnProperty(id)) AG.m[id] = v;
      else if ((v === 1 || v === 2) && v !== AG.m[id]) on = true;
    }
    see('ab', S.fs['SceneDoubleSwitch' + x.n]);
    for (i = 0; i < S.slots.length; i++) if (cvBlk(S.slots[i])) see(S.slots[i].path, modeAt(x.n, S.slots[i].n));
    return on ? x : null;
  }
  // the Scene now whose call would change something: its 배정 was changed here, or a block stands otherwise than it (ndList)
  function agWant() { return agNow() || (ndList().length ? sceneBy(S.scn.cur) : null); }
  function agAt(n) { var x = agNow(); return !!x && x.n === n; }
  api.fs = (function (f) {
    return function (o) {
      agNow();
      return f(o).then(function (r) {
        var p;
        if (/^SceneActive/.test(Object.keys(o)[0])) {
          AG.n = 0;
          // the Scene now called again: the chain view's 켜짐 / 꺼짐 are read again too (another Scene did so already)
          for (p in CV.on) if (CV.on.hasOwnProperty(p)) CV.on[p].ld = -1;
        }
        return r;
      });
    };
  })(api.fs);
  api.call = (function (f) { return function (p, m, args) { return f(p, m, args).then(function (r) { if (m === 'loadRigConfirm') AG.n = 0; return r; }); }; })(api.call);
  // 'A3 다시 부르기' while agNow says so: at the foot of the table and of the chain view (agBar: sticky, over the bottom bar,
  // so it is seen wherever the table is scrolled and the rows do not move under the finger when it comes) and in the
  // block sheet over them; pressed, the recall of 연주 ([T5] playFire: the same requests), never sent by itself
  // wide: on 편집 also for a block that stands otherwise than its Scene (agWant); the block sheet only for what was changed here
  function agBtn(wide) {
    var x = canDo('edit') ? (wide ? agWant() : agNow()) : null, p = MV.pend && MV.pend.ord && sameRig(MV.pend.rig, S.rigs);
    // after a stopped order 이어서 is the strong button
    return x ? '<button type="button" class="wide' + (p ? ' ghost' : '') + '" data-a="again" data-can="play"' + (S.busy || !canDo('play') ? ' disabled' : '') + '>' + x.short + ' 다시 부르기</button>' : '';
  }
  function agBar() { var b = agBtn(true); return b ? '<div class="agb">' + b + '</div>' : ''; }
  // .wt on the cell tapped, on the whole row under 모든 Scene, while the write is on the way (sync takes it off)
  ACT.cell = (function (f) {
    return function (t, ev) {
      var id = t.getAttribute('data-cell'), one = scopeOf() !== 'all', r, l, i;
      f(t, ev);
      if (!S.busy || !(t = el.cv.querySelector('[data-cell="' + id + '"]')) || !(r = t.parentNode)) return;
      for (i = 0, l = one ? [t] : r.querySelectorAll('button.c'); i < l.length; i++) l[i].className += ' wt';
    };
  })(ACT.cell);
  ACT.again = function () {
    var x = agWant(), off0 = S.off;
    if (!x || S.busy) return;
    playFire(x.n);
    if (S.sheet !== 'block') return;
    // the block's 켜짐 follows the Scene: its sheet is read again once the call has ended (closed meanwhile: not read)
    (function chk() {
      if (S.off !== off0) return;
      if (S.busy) setTimeout(chk, 50);
      else if (S.sheet === 'block' && S.sel) openSlot(S.sel, true);
    })();
  };
  // ---- [T8] end
  // ·
  // ·
  // ---- [T9] 사이에 넣기, 시험 기능 (v270/ins only)
  // v0.27.0 (plan v0.27.0 A 블록 넣기와 사이에 넣기, B ins): in the chain view's placement mode ([T8] CV.pick) a row
  // '+ 여기에 넣기' at every gap between two blocks, before slot 1 and after slot 14 ([T8] cvGap), behind the switch
  // '시험 기능' (MV.on, [T3]; off, 블록 넣기 is the add sheet: [T8] ACT.put), on a rig that can be edited and has an empty slot. Its sheet
  // (kind 'gap') shows how the slot is made: the blocks between the gap and the nearest empty slot on one side move one
  // slot toward it (뒤로 밀기: the first empty slot after the gap, the farthest block first; 앞으로 당기기: the last one
  // before it, the nearest block first), at most 3, each one a block a move of [T3] may take (blockWhy, then sceneWhy for
  // every slot touched, then moveOk's own reasons with its words: the list's empty slot name, a stopped or not compared
  // move of this rig, the Routing S). Both sides possible: the one with fewer blocks first (a tie: 뒤로). A block picked
  // from the list (자리만 비우기: none) runs through mvGo as a move does: values and every scene's states of the blocks
  // read first (M01, M02), out and in one slot per chain PUT after the chain and the rig are read again, values and
  // states written back one key per PUT, read back and compared (M03, M04 keep MV.diff); a stop is mvStop's (MV.pend,
  // 다시 넣기). Only when everything compares as sent the new block goes into the slot made (chainSet, one chain PUT, as
  // 블록 넣기 into an empty slot: the device's defaults, the slot's scene states as they are) and its sheet opens.
  // The sheet sends nothing (at most one chain read for the Routing, once per read of the screen); a read of the screen
  // draws it again (redraw), the Routing's answer too (mvRedraw); its parts are set only when their html changed, so
  // the typed search and the list survive. IN: k (the gap of the open sheet), dir ('' the default, 'dn', 'up'), q (the
  // search text), h (the html set per part), li (the sheet's input listener is on)
  // v0.27.1 (GPT review v0.7.0 I1, plan v0.27.1 ins): the blocks moved and compared, the new block's chain PUT answered
  // and the new block not in the slot made (DSP, or not done): IN.left keeps it ({ rig, j the slot left empty, t the
  // block's name, idx its block list number, n the blocks moved, seen the first 저장 stopped on it, go its chain PUT on
  // the way }), set right before that chain PUT (and when the run stops before it: the remote closed, the block list
  // changed). '확인할 것' on 편집 shows it (gapLeftHtml, [T11] todoRows) with 빈 칸에 다시 넣기 (one chain PUT
  // through chainSet, as the run's last step) and 이대로 두기 (the mark alone goes, no request); the first 저장 or 새
  // 이름으로 저장 stops once on it and the next asks with it (GUARD.stop, GUARD.keep); the record of the page holds it
  // (GUARD.note: the next page, Rig 불러오기); a save the device confirmed of that rig, or slot j read with the block
  // asked for on that rig, clears it. 자리만 비우기 sets nothing (an empty slot is what it is for). Another 사이에 넣기
  // waits on it (gpPlan). v0.27.1b (GPT review v0.8.0 I, plan v0.27.1b rulings 1~3): the mark has three states as slot j
  // reads (gpSlot): empty (as before), another block (확인 필요: 이대로 두기 only; 저장 stops once and the next asks
  // naming the block read) and not read (확인 필요, 다시 읽기); ref keeps the screen as compared after the move, and 빈 칸에
  // 다시 넣기 waits (no chain PUT) while the switch is off or a slot is not as then, on the screen (the reason instead of the
  // button) and in the read right before the PUT (with the Routing and slot j empty). v0.27.2 (GPT review v0.9.0 I9, plan
  // v0.27.2 ruling 4): while the mark stands 저장 and 새 이름으로 저장 keep the slots their question was about (GUARD.lay)
  // and send nothing unless a chain read after it shows every slot as then (core layGate)
  var IN = { k: -1, q: '', h: {}, li: false, left: null };
  // the mark of the rig on screen until slot j reads the block asked for (null: none); slot j read with that block on
  // that rig, in a read that worked, clears it, nothing else does on a read. Reads only
  function gapLeft() {
    var l = IN.left, s;
    if (!l || !sameRig(S.rigs, l.rig)) return null;
    s = S.slots[l.j - 1];
    if (!S.stale && s && !s.empty && !s.unknown && s.type === l.t) { IN.left = null; return null; }
    return l;
  }
  // slot j of mark l on the screen as read: { st: 'empty', 'other' (a block that is not l.t; x its name, '블록 #n' for a
  // number the block list does not name) or 'unread' (a read that failed, no slot, no key in the answer) }
  function gpSlot(l) {
    var s = S.slots[l.j - 1];
    if (S.stale || !s || (s.unknown && s.name === '?')) return { st: 'unread', x: '' };
    if (s.empty) return { st: 'empty', x: '' };
    return { st: 'other', x: s.unknown ? '블록 ' + s.name : s.name };
  }
  // why 빈 칸에 다시 넣기 waits ('' it may go): the switch off, or a slot of sl not as right after the move (l.ref)
  function gpRe(l, sl) {
    var i, a, b;
    if (!MV.on) return '시험 기능 꺼짐';
    for (i = 0; l.ref && i < l.ref.length; i++) {
      a = l.ref[i];
      b = sl[i];
      if (!b || !((a.empty && b.empty) || sameBlk(a, b))) return (i + 1) + '번 칸이 옮긴 직후와 다름';
    }
    return twinWhy(l.t, sl);
  }
  // '확인할 것': the mark, 빈 칸에 다시 넣기 (or why it waits) and 이대로 두기 (not while its chain PUT is on the way);
  // another block read: 이대로 두기 only; slot j not read: no button (다시 읽기)
  function gapLeftHtml() {
    var l = gapLeft(), g, w, keep;
    if (!l || l.go) return '';
    g = gpSlot(l);
    keep = '<button type="button" class="wide" data-a="gapkeep"' + (S.busy ? ' disabled' : '') + '>이대로 두기</button>';
    if (g.st === 'other') return '<div class="sec" id="frr-gl"><h3>사이에 넣기 <span>확인 필요</span></h3><p class="hint">' +
      esc(l.j + '번 칸에 ' + l.t + ' 대신 ' + g.x + ' 읽음 · 옮긴 블록 ' + l.n + '개는 새 자리에 있음 · 편집 탭에서 지금 배치 확인') + '</p>' + keep +
      '<p class="hint">이대로 두기: 이 글만 지움 · 지금 배치 그대로</p></div>';
    if (g.st === 'unread') return '<div class="sec" id="frr-gl"><h3>사이에 넣기 <span>확인 필요</span></h3><p class="hint">' + esc(l.j + '번 칸을 못 읽음 · 다시 읽기') + '</p></div>';
    w = gpRe(l, S.slots);
    return '<div class="sec" id="frr-gl"><h3>사이에 넣기 <span>새 블록 안 들어감</span></h3><p class="hint">옮긴 블록 ' + l.n + '개는 새 자리에 있음 · ' + l.j + '번 칸은 비어 있음 · ' +
      esc(l.t) + ' 안 들어감</p>' + (w ? '<p class="mu" id="frr-glw">' + esc('다시 넣기 보류: ' + w + ' · 이대로 두기 뒤 블록 넣기로') + '</p>'
        : '<button type="button" class="wide" data-a="gapre" data-can="edit"' + (S.busy || !canDo('edit') ? ' disabled' : '') + '>빈 칸에 다시 넣기</button>') +
      keep + '<p class="hint">이대로 두기: 이 글만 지움 · 옮긴 블록과 빈 칸은 그대로</p></div>';
  }
  // the new block of mark l into its slot: one chain PUT through chainSet (the chain and the rig read again, slot j still
  // empty, the device settles, the screen read again); moved: the run's last step (the line names the blocks moved).
  // v0.27.1b (I): on that read the switch on, the Routing S, slot j empty and every slot as right after the move, else
  // no PUT and the line says why (chainSet reads the screen again); the mark stays. v0.32.0: as the run's last step
  // (moved) the run (S.job) ends here: 멈춤 pressed before the chain PUT, it is not sent
  function gpSet(l, moved) {
    l.go = true;
    status(l.j + '번 칸에 ' + l.t + ' 넣는 중');
    return chainSet(l.j, l.idx, function (sl, f) {
      var w = !MV.on ? '시험 기능 꺼짐' : f.routing !== 'S' ? '경로(Routing)가 직렬 S로 읽히지 않음 (' + (f.routing == null ? '값 없음' : f.routing) + ')'
        : !(sl && sl.empty) ? l.j + '번 칸이 비어 있지 않음' : gpRe(l, f.sl), x, u = !w && moved && S.halt;
      if (!w && !u) { if (moved) jobLast(); return true; }
      x = new Error('hold');
      x.hold = u ? '블록 ' + l.n + '개 옮김 · 새 블록 넣기 전에 멈춤 · 멈춤 누름 · ' + l.j + '번 칸은 비어 있음 · 편집 탭 확인할 것에서 다시 넣기 또는 이대로 두기' : moved ? '블록 ' + l.n + '개 옮김 · 새 블록 보류 · ' + w + ' · 편집 탭 확인할 것에서 확인' : '다시 넣기 보류 · ' + w + ' · 지금 배치 확인';
      throw x;
    }, function () {
      l.go = false;
      if (moved) S.job = '';
      gpIn(l, moved);
    }).then(function () { if (moved) S.job = ''; if (l.go) { l.go = false; todoDraw(); } });
  }
  // after the read that follows the chain PUT: in, the mark goes and the block's sheet opens (unless another tab or
  // sheet was opened meanwhile); not in, the mark stays and the line points at it (v0.27.1b: another block read in slot
  // j, or slot j not read, said as such)
  function gpIn(l, moved) {
    var s = S.slots[l.j - 1], g, p = moved ? '블록 ' + l.n + '개 옮김 · ' : '';
    if (s && !s.empty && s.type === l.t) {
      if (IN.left === l) IN.left = null;
      status(l.j + '번 칸에 ' + l.t + ' 넣음 (사이에 넣기)' + leftModes(l.j) + ' · 기기에 남기려면 저장');
      nbSet(l.j);
      if (S.tab === 'edit' && !S.sheet) openSlot(l.j);
      return;
    }
    // v0.33.0: it showed at first and the unit took it out within the 1.5 s (hotLook)
    if (!IN.left) { l.seen = false; IN.left = l; }
    g = gpSlot(l);
    if (g.st === 'other') return status(p + '새 블록 넣기 실패: ' + l.j + '번 칸에 ' + l.t + ' 대신 ' + g.x + ' 읽음 · 편집 탭 확인할 것에서 지금 배치 확인');
    if (g.st === 'unread') return status(p + '새 블록 넣기 실패: ' + l.j + '번 칸을 못 읽음 · 다시 읽기');
    status(p + '새 블록 넣기 실패: ' + l.j + '번 칸에 ' + l.t + ' 안 들어감 (DSP 부족일 수 있음) · ' + l.j + '번 칸은 비어 있음 · 편집 탭 확인할 것에서 다시 넣기 또는 이대로 두기');
  }
  // gap k's words: both sides ('3번 Palace OD와 4번 Amp', mid) or an end of the chain ('1번 Gray Comp 앞', '14번 … 뒤');
  // null when k is not a gap of the chain as read now
  function gpAt(k) {
    var a = k > 0 ? S.slots[k - 1] : null, b = k < S.slots.length ? S.slots[k] : null;
    if (!(k >= 0 && k <= S.slots.length) || !cvGap(k)) return null;
    if (!a) return { w: b.n + '번 ' + b.name + ' 앞', mid: false };
    if (!b) return { w: a.n + '번 ' + a.name + ' 뒤', mid: false };
    return { w: a.n + '번 ' + a.name + '와 ' + b.n + '번 ' + b.name, mid: true };
  }
  function gpEmpty() {
    for (var i = 0; i < S.slots.length; i++) if (S.slots[i].empty) return true;
    return false;
  }
  // the place made in gap k, by the planner of an order ([DG] ordPlan: the fewest blocks change slot, as many as an order may
  // move, one of a pair keeps its own), from the screen as read, no request: { why: '' or the reason, l: the blocks that move, j: the
  // slot the new block takes (right behind the block before it), a: the slot that block has then (0: none before), sec }
  function gpPlan(k) {
    var base = S.slots.concat([{ n: 15, empty: true, add: true, type: '', name: '' }]), want = ordOf(S.slots), i = 0, l, st, p, w = '';
    if (!canDo('edit')) w = whyNot('edit');
    // v0.27.1 (I1): a new block that did not go in is seen to first (one mark at a time)
    // final review: name what the mark offers in its state (확인 필요: 이대로 두기 only; 못 읽음: 다시 읽기 first)
    else if ((l = gapLeft())) { st = gpSlot(l).st; w = '끝나지 않은 사이에 넣기가 남아 있음 · 편집 탭 확인할 것에서 ' + (st === 'other' ? '지금 배치 확인 뒤 이대로 두기' : st === 'unread' ? '다시 읽기로 칸 확인' : '다시 넣기 또는 이대로 두기'); }
    else if (!gpEmpty()) w = '빈 칸 없음 · 블록을 빼면 생김';
    else if (emptyIndex() < 0) w = '블록 목록에 빈 칸 이름이 없어 옮기지 못함';
    if (w) return { why: w, l: [], j: 0, a: 0, sec: 0 };
    while (i < want.length && want[i] <= k) i++;
    want.splice(i, 0, 15);
    p = ordPlan(base, want, 0);
    p.a = p.to && i ? p.to[i - 1] : 0;
    p.j = !p.to ? 0 : i ? p.a + 1 : p.to[1] - 1;
    if (!p.why && !p.l.length) p.why = '칸이 바뀌어 있음 · 닫고 다시 고르기';
    // one reason for every gap too far from a free slot
    if (p.why.indexOf('블록 ' + p.l.length + '개 자리 바뀜') === 0) p.why = '블록 ' + ORD_MAX + '개까지 밀림';
    return p;
  }
  // why no place can be made in any gap ('' one can at least); part: the reason most gaps without one have
  function gpNone(part) {
    var i, w, n = {}, b = '', ok = false;
    for (i = 0; i <= S.slots.length; i++) {
      if (!cvGap(i)) continue;
      w = gpPlan(i).why;
      if (!w) { ok = true; continue; }
      n[w] = (n[w] || 0) + 1;
      if (!b || n[w] > n[b]) b = w;
    }
    return ok && !part ? '' : b;
  }
  VIEW.gapWhy = gpNone;
  function gpMoves(p) {
    for (var i = 0, l = []; i < p.l.length; i++) l.push(p.l[i].name + ' ' + p.l[i].from + '→' + p.l[i].to);
    return l.join(', ');
  }
  function gpLine(p) { return p.why || '새 블록은 ' + p.j + '번 칸 · 밀림: ' + gpMoves(p) + ' · 약 ' + p.sec + '초'; }
  function gpPut(id, box, h) {
    if (!box || IN.h[id] === h) return false;
    IN.h[id] = h;
    box.innerHTML = h;
    return true;
  }
  function gpFilter() {
    klShow(IN.q);
  }
  // the sheet: the gap's words, the plan line (or the reason), 자리만 비우기, the search and the block list (while it can go)
  function gpDraw() {
    var k = IN.k, at, p, go, d = S.busy ? ' disabled' : '', top, list = '', q;
    if (S.sheet !== 'gap' || !el.pn) return;
    at = gpAt(k);
    p = at ? gpPlan(k) : null;
    go = !!p && !p.why;
    top = '<p class="mu" id="frr-gpl">' + esc(at ? gpLine(p) : '칸이 바뀌어 있음 · 닫고 블록 넣기에서 다시 고르기') + '</p>' +
      (go ? '<button type="button" class="wide" data-a="gapgo" data-can="edit"' + d + '>자리만 비우기</button>' +
        '<p class="hint">블록을 고르면 자리를 만든 뒤 넣음 · 새 블록은 기본값, Scene 배정은 블록 화면에서 정함' + esc(holdWarn()) + '</p>' : '');
    if (go) {
      list = klHtml(addable(), 'frr-gq', function (i) { return 'data-a="gapadd" data-v="' + i + '"'; });
    }
    headPut({ s: '사이에 넣기', t: esc(at ? at.w : k + '번 자리') });
    if (!el.pn.querySelector('#frr-gtop')) {
      el.pn.innerHTML = '<div id="frr-gtop"></div><div id="frr-glist"></div>';
      IN.h = {};
      KL.cur = '';
    }
    gpPut('top', el.pn.querySelector('#frr-gtop'), top);
    if (gpPut('list', el.pn.querySelector('#frr-glist'), list)) {
      q = el.pn.querySelector('#frr-gq');
      if (q) q.value = IN.q;
      gpFilter();
    }
    if (!IN.li && el.pn.addEventListener) {
      IN.li = true;
      el.pn.addEventListener('input', function (ev) {
        var t = ev.target;
        if (t && t.id === 'frr-gq') { IN.q = t.value; gpFilter(); }
      });
    }
  }
  // the run: idx a block list number (사이에 넣기) or -1 (자리만 비우기); the reason checked again on the screen as it is. The
  // blocks move as an order does (ordGo: its reads, its checks, its stop with 이어서 and 처음대로 in '확인할 것'); what moves, where
  // the new block goes and the seconds stand in the sheet, so the press is the yes
  function gpRun(idx) {
    var k = IN.k, at = gpAt(k), t = idx >= 0 && S.types ? S.types[idx] : '', p, rk = rigKey(S.rigs), off0 = S.off, o;
    if (S.busy || !canWrite() || !at || !MV.on) return gpDraw();
    if (idx >= 0 && (!t || isEmpty(t) || DENY.test(t) || S.bad[t])) return;
    if (idx >= 0 && (p = twinWhy(t, S.slots))) return status(p);
    p = gpPlan(k);
    if (p.why) return gpDraw();
    o = { rk: rk, sl: S.slots.slice(), l: p.l, say: { job: '사이에 넣기', ing: '자리 만드는 중', stopW: '자리 만들기 멈춤', notW: '자리 만들지 않음', sumW: '자리 만듦: ' } };
    // after the move's line (mvGo): nothing more for 자리만 비우기; read back different or not read: no new block (MV.diff
    // holds as mvGo kept it); else the new block into slot j. The move's line is said first: the status line's observer
    // takes it as a result before the next line replaces it (a microtask, no tap in between). v0.27.1 (I1): from here
    // until the new block reads in slot j, the slot made and left empty is kept (IN.left; a stop before the chain PUT
    // too: the remote closed, the block list changed)
    if (idx >= 0) o.add = function (c, m) {
      var j = p.j;
      if (!c.ok) return say('비교 결과가 맞지 않아 새 블록은 넣지 않음 · ' + j + '번 칸은 비어 있음 · 다시 읽기로 비교');
      Promise.resolve().then(function () {
        var l = IN.left = { rig: rk, j: j, t: t, idx: idx, n: p.l.length, seen: false, go: false, ref: S.slots.slice() };
        if (S.off !== m.off || (S.types || [])[idx] !== t) S.job = '';
        if (S.off !== m.off) return;
        if ((S.types || [])[idx] !== t) return status('블록 목록이 바뀌어 넣지 않음 · ' + j + '번 칸은 비어 있음 · 블록 넣기로');
        gpSet(l, true);
      });
    };
    if (!ordGo(o, '')) gpDraw();
  }
  VIEW.gap = function (k) {
    var at;
    if (!MV.on || !canDo('edit') || !(at = gpAt(k)) || gpPlan(k).why) return '';
    return '<button type="button" class="cvg" data-a="gap" data-v="' + k + '" data-can="edit"' + (S.busy ? ' disabled' : '') + ' aria-label="' +
      esc(at.w + (at.mid ? ' 사이에' : '에') + ' 넣기') + '">+ 여기에 넣기</button>';
  };
  // a gap tapped: the placement mode ends and the sheet opens (no request but the Routing's chain read, once per read of
  // the screen, when the blocks may go)
  ACT.gap = function (t) {
    var k = +t.getAttribute('data-v');
    CV.pick = false;
    if (!VIEW.gap(k)) return tabDraw();
    S.sel = 0;
    S.view = 0;
    S.cur = null;
    S.chk = null;
    S.seq++;
    IN.k = k;
    IN.q = '';
    IN.h = {};
    sheet('gap');
    el.sh.setAttribute('aria-label', '사이에 넣기');
    el.sh.scrollTop = 0;
    el.pn.innerHTML = '';
    drawGrid();
    gpDraw();
  };
  // 사이에 넣기 under 블록 넣기: the placement mode on and off; the page's first time the question first
  ACT.gapon = function () {
    if (S.busy || !canDo('edit') || gpNone()) return;
    if (!MV.on) return gateAsk({ t: '사이에 넣기', at: '고른 자리 옆의 블록이 밀림', note: '넣는 동안 소리가 바뀜', w: '자리 고르기', go: function () { CV.pick = false; ACT.gapon(); } });
    CV.pick = !CV.pick;
    tabDraw();
    fGo(el.cv.querySelector('[data-a="gapon"]'));
  };
  ACT.gapgo = function () { gpRun(-1); };
  ACT.gapadd = function (t) { gpRun(+t.getAttribute('data-v')); };
  redraw = (function (f) { return function () { if (S.sheet === 'gap') return gpDraw(); return f(); }; })(redraw);
  mvRedraw = (function (f) { return function () { if (S.sheet === 'gap') return gpDraw(); return f(); }; })(mvRedraw);
  // v0.27.1 (I1): 빈 칸에 다시 넣기, the new block of the mark into its slot (the block list still names it at its number)
  // v0.27.1b (I): only while slot j reads empty, and not while the mark shows why it waits (the screen as read)
  ACT.gapre = function () {
    var l = gapLeft(), w;
    if (!l || S.busy || !canWrite() || gpSlot(l).st !== 'empty') return todoDraw();
    if ((w = gpRe(l, S.slots))) return status('다시 넣기 보류 · ' + w + ' · 지금 배치 확인');
    if ((S.types || [])[l.idx] !== l.t) return status('블록 목록이 바뀌어 넣지 않음 · 블록 넣기로');
    gpSet(l, false);
  };
  // 이대로 두기: the mark alone goes (no request); the blocks moved and the empty slot (or the block read) stay as they
  // are; not while slot j is not read
  ACT.gapkeep = function () {
    var l = gapLeft(), g;
    if (!l || S.busy || (g = gpSlot(l).st) === 'unread') return todoDraw();
    IN.left = null;
    relock();
    status(g === 'other' ? '끝나지 않은 사이에 넣기 지움 · 지금 배치 그대로 둠' : '끝나지 않은 사이에 넣기 지움 · ' + l.j + '번 칸은 빈 칸');
  };
  // 저장 and 새 이름으로 저장 ([T3]'s and [T6]'s first): the first press stops once on the mark, the next asks with it.
  // v0.27.1b (I, plan ruling 1): once per state of slot j (l.seen keeps the words it stopped with), in that state's words
  GUARD.stop = (function (f) {
    return function () {
      var r = f ? f() : '', l, g, w;
      if (r) return r;
      l = gapLeft();
      if (!l) return '';
      g = gpSlot(l);
      w = g.st === 'other' ? '저장 안 함 · 사이에 넣기에서 ' + l.j + '번 칸에 ' + l.t + ' 대신 ' + g.x + ' 읽음 · 편집 탭에서 지금 배치 확인 뒤 이대로 두기 · 이대로 저장하려면 저장 한 번 더'
        : g.st === 'unread' ? '저장 안 함 · 사이에 넣기의 ' + l.j + '번 칸을 못 읽음 · 다시 읽기'
          : '저장 안 함 · 사이에 넣기에서 새 블록이 안 들어감: ' + l.j + '번 칸 비어 있음 (' + l.t + ') · 편집 탭에서 다시 넣기 또는 이대로 두기 · 이대로 저장하려면 저장 한 번 더';
      // v0.27.2 final review: a slot not read stops every press (layGate cannot let it go), so no second press is offered
      if (g.st === 'unread') return w;
      if (l.seen === w) return '';
      l.seen = w;
      return w;
    };
  })(GUARD.stop);
  GUARD.keep = (function (f) {
    return function () {
      var l = gapLeft(), g = l ? gpSlot(l) : null;
      return (f ? f() : []).concat(!l ? '' : g.st === 'other' ? ' · 사이에 넣기의 ' + l.j + '번 칸을 읽은 대로 저장 (' + l.t + ' 대신 ' + g.x + ')'
        : g.st === 'unread' ? '' : ' · 사이에 넣기의 새 블록 없이 저장 (' + l.j + '번 칸 빈 칸)');
    };
  })(GUARD.keep);
  // the record of the page (holdNow): the next page and Rig 불러오기 (the Rig tab and 연주) see the mark (a fixed note per
  // state: the record compares notes as text)
  GUARD.note = (function (f) {
    return function () {
      var r = f ? f() : '', l = gapLeft(), w = !l ? '' : gpSlot(l).st === 'empty' ? '사이에 넣기: 새 블록 안 들어감 (' + l.j + '번 칸)' : '사이에 넣기: 새 블록 확인 필요 (' + l.j + '번 칸)';
      return r && w ? r + ' · ' + w : r || w;
    };
  })(GUARD.note);
  // a save the device confirmed of that rig holds it as it is
  GUARD.done = (function (f) {
    return function (k) {
      var r = f ? f(k) : undefined;
      if (IN.left && sameRig(IN.left.rig, k)) IN.left = null;
      return r;
    };
  })(GUARD.done);
  // v0.27.2 (I9): 저장 and 새 이름으로 저장, right before their question while the mark stands: the slots on the screen
  // (layGate compares a chain read after the question with them) and bad(), called when they differ: the mark stops the
  // next press once more, in the words of slot j as read then. null: no mark. Reads only
  GUARD.lay = function () {
    var l = gapLeft();
    return l ? { sl: S.slots.slice(), bad: function () { l.seen = ''; } } : null;
  };
  // ---- [T9] end

  // ---- [KL] 종류별 블록 목록 (P1 only): the list of 블록 넣기 (drawAdd) and of 사이에 넣기 (gpDraw); ACT.kind
  // (plan v0.33.0 4.2) the kinds with their sign and count, then a section a kind, its sub-heads inside. Every block of the
  // list stands there once with the number it has in the unit's list, all of them in every state: a kind or a search only
  // hides. The table (KD) sorts, the unit's list decides: a name the table lacks goes last in its kind (그 밖 where the kind
  // has sub-heads), in the unit's order. KL.cur: the kind chosen, '' for 전체 (a sheet opened anew starts there)
  var KL = { cur: '', at: null };
  // the places of the table: name key -> [kind, sub-head, place]
  function klAt() {
    var o = {}, id, p, i, j, t, l;
    if (KL.at) return KL.at;
    for (id in KD.b) {
      if (!KD.b.hasOwnProperty(id)) continue;
      p = KD.b[id].split(';');
      for (i = 0; i < p.length; i++) {
        t = p[i].indexOf(':') < 0 ? ['', p[i]] : p[i].split(':');
        l = t[1].split('|');
        for (j = 0; j < l.length; j++) o['$' + kdKey(l[j])] = [id, t[0], i * 1000 + j];
      }
    }
    return (KL.at = o);
  }
  // the list l (numbers of the unit's list) by kind: [{ id, name, n, subs: [{ name, l }] }], empty kinds left out
  function klSort(l) {
    var at = klAt(), out = [], by = {}, k = KD.k.concat(['etc|그 밖']), i, j, x, g, w, seen;
    for (i = 0; i < k.length; i++) { x = k[i].split('|'); out.push(by[x[0]] = { id: x[0], name: x[1], n: 0, l: [], subs: [] }); }
    for (i = 0; i < l.length; i++) {
      x = S.types[l[i]];
      g = by[kindOf(x)] || by.etc;
      w = at['$' + kdKey(x)];
      // the unit's entry for a second block ('Para EQ 2') stands behind the first
      if (!w && / [23]$/.test(x) && (w = at['$' + kdKey(x.slice(0, -2))])) w = [w[0], w[1], w[2] + x.slice(-1) / 10];
      g.l.push(w && w[0] === g.id ? { i: l[i], s: w[1], p: w[2] } : { i: l[i], s: null, p: 1e6 + l[i] });
      g.n++;
    }
    for (i = 0; i < out.length; i++) {
      g = out[i];
      g.l.sort(function (a, b) { return a.p - b.p; });
      for (j = 0, seen = null, w = /:/.test(KD.b[g.id] || ''); j < g.l.length; j++) {
        x = !w ? '' : g.l[j].s === null ? '그 밖' : g.l[j].s;
        if (!seen || seen.name !== x) g.subs.push(seen = { name: x, l: [] });
        seen.l.push(g.l[j].i);
      }
    }
    return out.filter(function (o) { return o.n; });
  }
  // the search (its input is #<id>), the kinds and the sections; hook(i): the attributes a block's button carries
  function klHtml(l, id, hook) {
    var g = klSort(l), here = {}, h, a = '', i, j, m, t, d = S.busy ? ' disabled' : '';
    for (i = S.slots.length; i--;) if (!S.slots[i].empty && !S.slots[i].unknown) here['$' + S.slots[i].type] = S.slots[i].n;
    // a kind that stands and has a second entry in the unit's list: not to be pressed, its slot beside it says why (data-no: sync)
    function no(t) { return twinWhy(t, S.slots) ? ' data-no disabled' : d; }
    h = '<div class="sec"><h3>블록 <span>' + l.length + '</span></h3><input type="search" id="' + id + '" placeholder="블록 이름 찾기" aria-label="블록 이름 찾기" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<div class="kg" role="group" aria-label="종류"><button type="button" data-a="kind" data-v="" aria-pressed="true">전체</button>';
    for (i = 0; i < g.length; i++) {
      h += '<button type="button" data-a="kind" data-v="' + g[i].id + '" aria-pressed="false" aria-label="' + g[i].name + ' ' + g[i].n + '개">' + plate(g[i].id, ' sm', 18) + '<b>' + g[i].name + '</b><small>' + g[i].n + '</small></button>';
      a += '<h4 class="kh" data-kind="' + g[i].id + '">' + plate(g[i].id, ' sm', 18) + g[i].name + '<span>' + g[i].n + '</span></h4>';
      for (j = 0; j < g[i].subs.length; j++) {
        t = g[i].subs[j];
        if (t.name) a += '<p class="ks" data-kind="' + g[i].id + '">' + t.name + '<span>' + t.l.length + '</span></p>';
        for (m = 0; m < t.l.length; m++) {
          a += '<button type="button" ' + hook(t.l[m]) + ' data-kind="' + g[i].id + '" data-can="edit"' + (here['$' + S.types[t.l[m]]] ? ' data-in="' + here['$' + S.types[t.l[m]]] + '"' : '') + no(S.types[t.l[m]]) + '><span><b>' + esc(S.types[t.l[m]]) + '</b>' + (boOf(S.types[t.l[m]]) ? '<small>' + esc(boOf(S.types[t.l[m]])) + '</small>' : '') + '</span></button>';
        }
      }
    }
    return h + '</div><div class="al">' + a + '</div><p class="hint" data-none hidden>맞는 블록 없음</p></div>';
  }
  // what shows: the names with q in them (or in what they were made after, [BO]), of every kind, and a kind or a sub-head whole when q is in its name; without q the
  // kind chosen or all. A head with no name under it hides, and the kinds while q is typed: what was found stands under it
  function klShow(q) {
    var box = el.pn && el.pn.querySelector('.al'), g = el.pn && el.pn.querySelector('.kg'), l, i, x, k, cur, a = false, b = false, h = false, u = false, hit = [];
    if (!box || !g) return;
    q = String(q || '').toLowerCase().replace(/^\s+|\s+$/g, '');
    if (q) KL.cur = '';
    l = g.children;
    for (i = 0; i < l.length; i++) if (l[i].getAttribute('data-v') === KL.cur) cur = l[i];
    if (!cur) { KL.cur = ''; cur = l[0]; }
    for (i = 0; i < l.length; i++) {
      l[i].setAttribute('aria-pressed', String(l[i] === cur));
      // in the rail only the kind chosen is lit
      if ((x = l[i].querySelector('.pl'))) x.className = 'pl k-' + l[i].getAttribute('data-v') + ' sm' + (KL.cur && l[i] !== cur ? ' off' : '');
    }
    g.className = 'kg' + (KL.cur ? ' on' : '');
    g.hidden = !!q;
    l = box.children;
    for (i = 0; q && i < l.length; i++) {
      x = l[i];
      if (x.tagName === 'H4') { h = kindName(x.getAttribute('data-kind')).toLowerCase().indexOf(q) >= 0; u = false; }
      else if (x.tagName === 'P') u = x.firstChild.textContent.toLowerCase().indexOf(q) >= 0;
      else if (h || u || boHit(x, q)) hit.push(x);
    }
    box.parentNode.querySelector('[data-none]').hidden = !q || !!hit.length;
    for (i = l.length; i--;) {
      x = l[i];
      k = x.tagName;
      if (k === 'BUTTON') { x.hidden = q ? hit.indexOf(x) < 0 : !!KL.cur && x.getAttribute('data-kind') !== KL.cur; if (!x.hidden) a = b = true; }
      else if (k === 'P') { x.hidden = !b; b = false; }
      else { x.hidden = !a; a = b = false; }
    }
  }
  // a kind chosen (전체: all of them); it sends nothing. What was typed goes; the rail shows the kind
  ACT.kind = function (t) {
    var g = t.parentNode, q = el.pn.querySelector('#frr-q,#frr-gq'), x;
    KL.cur = t.getAttribute('data-v');
    if (q) q.value = '';
    IN.q = '';
    klShow('');
    if (!KL.cur) return;
    x = t.offsetLeft - g.offsetLeft;
    if (x < g.scrollLeft || x + t.offsetWidth > g.scrollLeft + g.clientWidth) g.scrollLeft = x < g.scrollLeft ? x - 24 : x + t.offsetWidth + 24 - g.clientWidth;
  };
  // ---- [KL] end

  // ---- [BO] what a block was made after (v0.38.0): BO is written by tools/build.py (remote_originals) from the official model list: o block ->
  // original (a block HeadRush made itself has none), w [a word of an original, how it is spelled in Korean]. Shown under the name in 블록 넣기 and at the
  // top of the block's sheet; both searches look in it, with or without spaces and hyphens ('튜브스크리머', 'ts-808', 'JCM 800')
  var BO_IX = null, BO_RE = null;
  function boOf(type) {
    var k, t = kdKey(String(type == null ? '' : type).replace(/ [23]$/, ''));
    if (!BO_IX) for (BO_IX = {}, k = Object.keys(BO.o); k.length;) BO_IX['$' + kdKey(k[k.length - 1])] = BO.o[k.pop()];
    return BO_IX['$' + t] || '';
  }
  function boFlat(t) { return String(t).toLowerCase().replace(/[\s\-_.·’'"“”()/]+/g, ''); }
  // all a search may find a name by; x: an element that keeps it
  function boText(x) {
    var t, i;
    if (x._s) return x._s;
    // (the name and the original under it are two words, not one)
    t = x.innerHTML.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').toLowerCase();
    if (!BO_RE) BO_RE = BO.w.map(function (w) { return new RegExp('(^|[^a-z0-9])' + w[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])'); });
    for (i = 0; i < BO_RE.length; i++) if (BO_RE[i].test(t)) t += ' ' + BO.w[i][1];
    return (x._s = t.toLowerCase() + ' ' + boFlat(t));
  }
  function boHit(x, q) { return boText(x).indexOf(q) >= 0 || (!!boFlat(q) && boText(x).indexOf(boFlat(q)) >= 0); }
  // ---- [BO] end

  // ---- [MC] 모델 고르기 (P1 only): VIEW.model VIEW.modelShown mdOpen; ACT.mdopen mdshut mdgo md
  // (plan v0.33.0 4.3) the amps, cabs and mics of the unit by maker, in place of the select's one long list. MD is written
  // by tools/build.py (remote_models) from the official model list: list -> rows [name on the unit, maker, original]; it
  // sorts and names, the unit's own list (the strings read for this block) stays the truth. A press is the select's change
  // (enumSet): the same reads and the one PUT {key: number}. The select stays in its cell, not shown (class vh)
  var MD = {"amp":[["59 Deluxe Gain Mod","Fender","Fender Tweed Deluxe (Gain Mod)"],["59 Tweed Deluxe","Fender","Fender Tweed Deluxe"],["59 Tweed Prince","Fender","Fender ’59 Princeton"],["59 Tweed Bass","Fender","Fender ’59 Bassman"],["64 Black Lux Vib","Fender","Fender Deluxe Reverb (Vibrato)"],["64 Black Lux Norm","Fender","Fender Deluxe Reverb (Normal)"],["64 Black Vib","Fender","Fender Vibroverb"],["65 Black SR","Fender","Fender Super Reverb \"Blackface\""],["65 Black Mini","Fender","Fender Champ 6w"],["65 Black Prince","Fender","Fender Princeton"],["65 Black Prince Rev","Fender","Fender Princeton Reverb"],["65 J45","Marshall","Marshall JTM45"],["66 AC Hi Boost","Vox","Vox AC30 Top Boost"],["66 AC Hi Boost Mod","Vox","Vox AC30 Top Boost (Mod)"],["66 Flip Bass","Ampeg","Ampeg Portaflex B15-N"],["67 Black Duo","Fender","Fender Twin Reverb \"Blackface\""],["67 Black Shimmer","Fender","Fender Dual Showman"],["67 Plexiglas Vari","Marshall","Marshall Super Lead Plexi (Variac Mod)"],["68 Plexi EL84 Mod","Marshall","Marshall Super Lead Plexi (EL34 tubes mod)"],["68 Plexiglas 50W","Marshall","Marshall Super Lead Plexi 50W"],["69 Plexiglas 100W","Marshall","Marshall Super Lead Plexi 100W"],["69 Blue Line Bass","Ampeg","Ampeg SVT 300w"],["69 Blue Line Scoop","Ampeg","Ampeg SVT 300w (Scooped)"],["82 Lead 800 100W","Marshall","Marshall JCM800 (Normal)"],["82 Lead 800 50W","Marshall","Marshall JCM800 50w"],["82 Lead 800 Bass Mod","Marshall","Marshall JCM800 (Bass Mod)"],["82 Lead 800 Bright","Marshall","Marshall JCM800 (Bright)"],["82 Lead 800 TS Mod","Marshall","Marshall JCM800 (TS Mod)"],["83 400R","Gallien-Krueger","Gallien-Krueger 800RB"],["84 J-120H","Roland","Roland Jazz Chorus 120 (Head)"],["85 M-2 Lead","Mesa/Boogie","Mesa/Boogie Mark IIc+ (Drive)"],["85 M-2 Lead Cap Mod","Mesa/Boogie","Mesa/Boogie Mark IIc+ (Coupling Cap Mod)"],["89 SL-100 Drive","Soldano","Soldano SLO-100 (Drive)"],["89 SL-100 Crunch","Soldano","Soldano SLO-100 (Crunch)"],["89 SL-100 Clean","Soldano","Soldano SLO-100 (Clean)"],["89 SL-100 Ext Range","Soldano","Soldano SLO-100 (Extreme)"],["92 Treadplate Modern","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Modern)"],["92 Treadplate Raw","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Raw)"],["92 Treadplate Vintage","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Vintage)"],["93 MS-30","Matchless","Matchless DC30"],["97 RB-01B Red","Bogner","Bogner Ecstasy 101B (Red Channel)"],["97 RB-01B Blue","Bogner","Bogner Ecstasy 101B (Blue Channel)"],["97 RB-01B Green","Bogner","Bogner Ecstasy 101B (Green Channel)"],["99 PV51 II Clean","Peavey","Peavey 5150 II (Clean)"],["99 PV51 II Crunch","Peavey","Peavey 5150 II (Crunch)"],["99 PV51 II Lead","Peavey","Peavey 5150 II (Lead)"],["05 Tangerine 30 Ch1","Orange","Orange AD30HTC Clean Channel"],["05 Tangerine 30 Ch2","Orange","Orange AD30HTC Dirty Channel"],["11 EPB II Clean","Engl","2011 Engl Powerball II"],["11 EPB II Crunch","Engl","2011 Engl Powerball II"],["11 EPB II Lo-Lead","Engl","2011 Engl Powerball II"],["11 EPB II Hi-Lead","Engl","2011 Engl Powerball II"],["17 Trace Elliot Elf","Trace Elliot","Trace Elliot ELF"],["05 Tangerine 30 Channel 1","Orange","Orange AD30HTC Clean Channel"],["05 Tangerine 30 Channel 2","Orange","Orange AD30HTC Dirty Channel"]],"ramp":[["62 BluesMaker","Marshall","Marshall BluesBreaker"],["64 Fox AC30","Vox","Vox AC30"],["72 Basic 100 Bass","Fender","Fender Bassman 100 (Bass Channel)"],["72 Basic 100 Both BG","Fender","Fender Bassman 100 (Bass and Normal Channel)"],["72 Basic 100 Guitar","Fender","Fender Bassman 100 (Normal Channel)"],["92 Flathill Dual Ch1 Normal","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Channel 1 - Normal)"],["92 Flathill Dual Ch1 Clean","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Channel 1 - Clean)"],["92 Flathill Dual Ch1 Modern","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Channel 1 - Modern)"],["92 Flathill Dual Ch2 Normal","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Channel 2 - Normal)"],["92 Flathill Dual Ch2 Vintage","Mesa/Boogie","Mesa/Boogie Dual Rectifier (Channel 2 - Vintage)"],["99 Peavey Classic 30 Ch1","Peavey","Peavey Classic 30 (Channel 1)"],["99 Peavey Classic 30 Ch2","Peavey","Peavey Classic 30 (Channel 2)"],["03 Herr Demon Ch1","Diezel","Diezel Herbert (Channel 1)"],["03 Herr Demon Ch2","Diezel","Diezel Herbert (Channel 2)"],["03 Herr Demon Ch3","Diezel","Diezel Herbert (Channel 3)"],["04 Hangar 18 LH1000","Hartke","Hartke LH1000"],["05 Redhot AD30TC Ch1","Orange","Orange AD30HTC (Clean Channel)"],["05 Redhot AD30TC Ch2","Orange","Orange AD30HTC (Dirty Channel)"],["05 Peavey 6505 Clean","Peavey","Peavey 6505 (Clean Channel)"],["05 Peavey 6505 Crunch","Peavey","Peavey 6505 (Crunch Channel)"],["05 Peavey 6505 Lead","Peavey","Peavey 6505 (Lead Channel)"],["05 Peavey 6505+ Clean","Peavey","Peavey 6505+ (Clean Channel)"],["05 Peavey 6505+ Crunch","Peavey","Peavey 6505+ (Crunch Channel)"],["05 Peavey 6505+ Lead","Peavey","Peavey 6505+ (Lead Channel)"],["09 Peavey 3120 Clean","Peavey","Peavey 3120 (Clean Channel)"],["09 Peavey 3120 Rhythm","Peavey","Peavey 3120 (Rhythm Channel)"],["09 Peavey 3120 Lead","Peavey","Peavey 3120 (Lead Channel)"],["09 Peavey Masterpiece 50 Clean","Peavey","Peavey Masterpiece 50 (Clean Channel)"],["09 Peavey Masterpiece 50 Lead","Peavey","Peavey Masterpiece 50 (Lead Channel)"],["09 Peavey Sensation 20","Peavey","Peavey Sensation 20"],["09 Budda SD II Rhythm","Budda","Budda Superdrive II (Rhythm Channel)"],["09 Budda SD II Drive","Budda","Budda Superdrive II (Drive Channel)"],["10 Budda V20 Rhythm","Budda","Budda Superdrive V20 (Rhythm Channel)"],["10 Budda V20 Drive","Budda","Budda Superdrive V20 (Drive Channel)"],["11 Angel PB II Clean","Engl","Engl Powerball II (Clean Channel)"],["11 Angel PB II Crunch","Engl","Engl Powerball II (Crunch Channel)"],["11 Angel PB II Lo-Lead","Engl","Engl Powerball II (Lo-Lead Channel)"],["11 Angel PB II Hi-Lead","Engl","Engl Powerball II (Hi-Lead Channel)"],["11 Peavey Triple XXX II Clean","Peavey","Peavey Triple XXX II (Clean Channel)"],["11 Peavey Triple XXX II Rhythm","Peavey","Peavey Triple XXX II (Rhythm Channel)"],["11 Peavey Triple XXX II Lead","Peavey","Peavey Triple XXX II (Lead Channel)"],["13 Peavey ValveKing II Clean","Peavey","Peavey ValveKing II (Clean Channel)"],["13 Peavey ValveKing II Lead","Peavey","Peavey ValveKing II (Lead Channel)"],["14 Peavey Custom Lite 20","Peavey","Peavey Custom Lite 20"],["25 ON-1 Clean","HeadRush","HeadRush Original"],["25 ON-1 Crunch","HeadRush","HeadRush Original"],["25 ON-1 Lead","HeadRush","HeadRush Original"]],"cab":[["1x8 Custom","Fender","Fender Champ"],["1x12 Black Panel Lux","Fender","Fender Deluxe Reverb “Blackface” (Jensen P12N)"],["1x12 Tweed Lux","Fender","Fender Tweed Deluxe (Jensen P12Q)"],["1x15 Open Back","Ampeg","Ampeg Reverberocket (Jensen C15N)"],["2x12 AC Blue","Vox","Vox AC30 (Celestion Alnico Blue)"],["2x12 Black Panel Duo","Fender","Fender Twin Reverb “Blackface” (Jensen C12N)"],["2x12 B30","Bogner","Bogner (Celestion V30)"],["2x12 Silver Cone","Roland","Roland JC-120"],["4x10 Tweed Bass","Fender","Fender ’59 Bassman (Jensen P10Q)"],["4x10 Black SR","Fender","Fender Super Reverb “Blackface” (CTS Alnico)"],["4x12 Classic 30W","Marshall","Marshall 1960AV (Celestion V30)"],["4x12 65W","Marshall","Marshall (Celestion G12-65)"],["4x12 Green 25W","Marshall","Marshall 1960A (Celestion G12-H “Greenback”)"],["4x12 Green 20W","Marshall","Marshall (Celestion G12-M)"],["8x10 Blue Line","Ampeg","Ampeg SVT “Blueline” (Towel Bar)"]],"rcab":[["Angel 412 Slant","Engl","Engl 4x12 (Slant)"],["Angel Classic 210 Combo","Engl","Engl Classic 2x10 (Combo)"],["Angel Retro 412 Straight","Engl","Engl Retro 4x12 (Straight)"],["Angel Standard 412 Straight","Engl","Engl Standard 4x12 (Straight)"],["Budda 112 Closed Back","Budda","Budda 1x12 (Closed Back)"],["Budda 112 Open Back","Budda","Budda 1x12 (Open Back)"],["Budda 212 Closed Back","Budda","Budda 2x12 (Closed Back)"],["Budda 212 Open Back Combo","Budda","Budda 2x12 (Open Back Combo)"],["Budda 212 Open Back","Budda","Budda 2x12 (Open Back)"],["Budda 412","Budda","Budda 4x12"],["Budda V20 112 Open Back","Budda","Budda V20 1x12 (Open Back)"],["Cali Basic 215 (B)","Fender","Fender Bass 2x15 (Bottom Speaker)"],["Cali Basic 215 (T)","Fender","Fender Bass 2x15 (Top Speaker)"],["Cali Basic 410","Fender","Fender Bass 4x10"],["California Twin 212 Combo","Fender","Fender Twin 2x12 Combo"],["Doc's Best 212 (B)","Thiel","Thiel Ported 2x12 (Bottom Speaker)"],["Doc's Best 212 (Room)","Thiel","Thiel Ported 2x12 (Room)"],["Doc's Best 212 (T)","Thiel","Thiel Ported 2x12 (Top Speaker)"],["Flathill 412","Mesa/Boogie","Mesa/Boogie 4x12"],["Flathill 412 Angled (BR)","Mesa/Boogie","Mesa/Boogie 4x12 Angled (Bottom-Right Speaker)"],["Flathill 412 Angled (TL)","Mesa/Boogie","Mesa/Boogie 4x12 Angled (Top-Left Speaker)"],["Flathill Studio 412 (BR)","Mesa/Boogie","Mesa/Boogie Studio 4x12 (Bottom-Right Speaker)"],["Flathill Studio 412 (TL)","Mesa/Boogie","Mesa/Boogie Studio 4x12 (Top-Left Speaker)"],["Flathill Texas 212 Combo","Mesa/Boogie","Mesa/Boogie Texas 2x12 (Combo)"],["Flathill V Mark 112 Combo","Mesa/Boogie","Mesa/Boogie V Mark 1x12 (Combo)"],["Fox AC30 212 Open Back","Vox","Vox AC30 2x12 (Open Back)"],["Hangar18 Drive 410 (BR)","Hartke","Hartke 4x10 (Bottom-Right Speaker)"],["Hangar18 Drive 410 (TL)","Hartke","Hartke 4x10 (Top-Left Speaker)"],["Hangar18 XL 4.5","Hartke","Hartke XL 4.5"],["Jarnmalm 412 (BL)","ReValver","ReValver Custom 4x12 (Bottom-Left Speaker)"],["Jarnmalm 412 (BR)","ReValver","ReValver Custom 4x12 (Bottom-Right Speaker)"],["Jarnmalm 412 (TL)","ReValver","ReValver Custom 4x12 (Top-Left Speaker)"],["Jarnmalm 412 (TR)","ReValver","ReValver Custom 4x12 (Top-Right Speaker)"],["JIM Vintage 112","ReValver","ReValver Custom 1x12 (Vintage)"],["Michael 1960A 412","Marshall","Marshall 1960A 4x12"],["Michael ACM800 212 Combo (L)","Marshall","Marshall JCM800 2x12 (Combo, Left Speaker)"],["Michael ACM800 212 Combo (R)","Marshall","Marshall JCM800 2x12 (Combo, Right Speaker)"],["Michael Bluesmaker 212 Open Back","Marshall","Marshall Bluesbreaker 2x12 Open Back"],["Peavey 430A 412","Peavey","Peavey 430A 4x12"],["Peavey 6505 112 Combo","Peavey","Peavey 6505 1x12 (Combo)"],["Peavey 6505 212 Combo","Peavey","Peavey 6505 2x12 (Combo)"],["Peavey 6505 412","Peavey","Peavey 6505 4x12"],["Peavey 6505 412 Prototype","Peavey","Peavey 6505 4x12 (Prototype)"],["Peavey Classic 112 Combo","Peavey","Peavey Classic 1x12 (Combo)"],["Peavey Classic 412","Peavey","Peavey Classic 4x12"],["Peavey Classic 50 212 Combo (L)","Peavey","Peavey Classic 50 2x12 (Combo, Left Speaker)"],["Peavey Classic 50 212 Combo (R)","Peavey","Peavey Classic 50 2x12 (Combo, Right Speaker)"],["Peavey Delta Blues 115","Peavey","Peavey Delta Blues 1x15"],["Peavey Delta Blues 210","Peavey","Peavey Delta Blues 2x10"],["Peavey Pro 410","Peavey","Peavey Pro 4x10"],["Peavey TVX 410","Peavey","Peavey TVX 410"],["Peavey Sensation 20 112 Combo","Peavey","Peavey Sensation 20 1x12 (Combo)"],["Peavey ValveKing 112 Combo","Peavey","Peavey ValveKing 1x12 (Combo)"],["Peavey ValveKing 412 (BL)","Peavey","Peavey ValveKing 4x12 (Bottom-Left Speaker)"],["Peavey ValveKing 412 (BR)","Peavey","Peavey ValveKing 4x12 (Bottom-Right Speaker)"],["Peavey ValveKing 412 (TL)","Peavey","Peavey ValveKing 4x12 (Top-Left Speaker)"],["Peavey ValveKing 412 (TR)","Peavey","Peavey ValveKing 4x12 (Top-Right Speaker)"],["Peavey Windsor 412 Straight","Peavey","Peavey Windsor 4x12 (Straight)"],["Randy 412","Randall","Randall 4x12"],["Redhot PPC 112","Orange","Orange PPC 1x12"],["Redhot PPC 212","Orange","Orange PPC 2x12"],["Redhot PPC 412","Orange","Orange PPC 4x12"],["Redhot Vintage 412 (BR)","Orange","Orange Vintage 4x12 (Bottom Right Speaker)"],["Redhot Vintage 412 (TL)","Orange","Orange Vintage 4x12 (Top Left Speaker)"],["SV810","Ampeg","Ampeg SVT 8x10"],["SW Giant 410","SWR","SWR Giant 4x10"],["VHIII 412","EVH","EVH 4x12"]],"mic":[["Dyn 7","Shure","Shure SM7"],["Dyn 57","Shure","Shure SM57"],["Dyn 409","Sennheiser","Sennheiser MD409"],["Dyn 421","Sennheiser","Sennheiser MD421"],["Cond 67","Neumann","Neumann U67"],["Cond 87","Neumann","Neumann U87"],["Cond 414","AKG","AKG C414 XLS"],["Ribbon 121","Royer","Royer 121"],["DYN 20","Electro-Voice","Electro-Voice RE20"],["DYN 12","AKG","AKG D112"]],"rmic":[["4047 SV (LC)","Audio-Technica","Audio-Technica AT4047/SV (Low Cut)"],["4047 SV","Audio-Technica","Audio-Technica AT4047/SC"],["4060","Audio-Technica","Audio-Technica AT4060"],["414B (150Hz C)","AKG","AKG C414B (Cardioid, 150Hz Bass Cut)"],["414B (150Hz O)","AKG","AKG C414B (Omnidirectional, 150Hz Bass Cut)"],["414B (75Hz C)","AKG","AKG C414B (Cardioid, 75Hz Bass Cut)"],["414B (75Hz O)","AKG","AKG C414B (Omnidirectional, 75Hz Bass Cut)"],["414B (Card)","AKG","AKG C414B (Cardioid)"],["414B (Omni)","AKG","AKG C414B (Omnidirectional)"],["C 4038","Coles","Coles 4038"],["CMT 55 (C)","Schoeps","Schoeps CMT 55 (Cardioid)"],["CMT 55 (O)","Schoeps","Schoeps CMT 55 (Omnidirectional)"],["MD421 (LC1)","Sennheiser","Sennheiser MD421 (Bass Roll-Off Switch 1)"],["MD421 (LC2)","Sennheiser","Sennheiser MD421 (Bass Roll-Off Switch 2)"],["MD421 (LC3)","Sennheiser","Sennheiser MD421 (Bass Roll-Off Switch 3)"],["MD421 (LCS)","Sennheiser","Sennheiser MD421 (Bass Roll-Off Switch S)"],["MD421 (M)","Sennheiser","Sennheiser MD421 (Bass Roll-Off Switch M)"],["R121","Royer","Royer 121"],["Rezlo","Reslo","Reslo Ribbon Microphone"],["SM57","Shure","Shure SM57"],["SM58","Shure","Shure SM58"],["SM7 (LC MC)","Shure","Shure SM7 (Low Cut, Mid-Range Emphasis)"],["SM7 (LC)","Shure","Shure SM7 (Low Cut)"],["SM7 (MC)","Shure","Shure SM7 (Mid-Range Emphasis)"],["SM7","Shure","Shure SM7"],["U87 (C)","Neumann","Neumann U87 (Cardioid)"],["U87 (Fig 8)","Neumann","Neumann U87 (Figure 8)"],["U87 (LC C)","Neumann","Neumann U87 (Cardioid, Bass Cut)"],["U87 (LC Fig 8)","Neumann","Neumann U87 (Figure 8, Bass Cut)"],["U87 (LC O)","Neumann","Neumann U87 (Omnidirectional)"],["U87 (Omni)","Neumann","Neumann U87 (Omnidirectional)"],["4047 SC","Audio-Technica","Audio-Technica AT4047/SC"],["Rezio","Reslo","Reslo Ribbon Microphone"]]};
  // block type -> key -> list; every other choice keeps its select, also one called Type (Palace OD)
  var MD_OF = { 'Amp': { Type: 'amp', Type2: 'amp' }, 'ReValver Amp': { Type: 'ramp', Type2: 'ramp' },
    'Cab': { CabType: 'cab', CabType2: 'cab', MicType: 'mic', MicType2: 'mic' }, 'ReValver Cab': { CabType: 'rcab', CabType2: 'rcab', MicType: 'rmic', MicType2: 'rmic' } };
  // k: the key the chooser is open for ('' closed), h: what it drew, top: the scroll of the block sheet under it, fo: the
  // key whose cell gets the focus again once the block is read after a pick; m: the rows of MD by name,
  // sd: per block path what the sides of a doubled block are called ('앰프'; '' one side)
  var MC = { k: '', h: '', top: 0, fo: '', path: '', on: false, m: {}, sd: {} };
  var MD_HEADS = 12;
  function mdList(s, k) {
    var t = String(s && s.type || '').replace(/ 2$/, '');
    return MD_OF.hasOwnProperty(t) && MD_OF[t].hasOwnProperty(k) ? MD_OF[t][k] : '';
  }
  function mdKey(x) { return '$' + String(x).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  // the row of MD for a name of the unit: the whole name without case first (6505 and 6505+ are two amps), then letters
  // and digits alone; a name that fits two rows that way, or none: null
  function mdRow(list, name) {
    var m = MC.m[list], i, r, k;
    if (!m) {
      m = MC.m[list] = { w: {}, k: {} };
      for (i = 0; i < MD[list].length; i++) {
        r = MD[list][i];
        k = mdKey(r[0]);
        m.w['$' + r[0].toLowerCase()] = r;
        m.k[k] = m.k.hasOwnProperty(k) ? null : r;
      }
    }
    k = '$' + String(name).toLowerCase();
    return m.w.hasOwnProperty(k) ? m.w[k] : m.k.hasOwnProperty(mdKey(name)) ? m.k[mdKey(name)] : null;
  }
  function mdText(k, m, v) {
    var n = xo(m).strings[v], r = n === undefined ? null : mdRow(mdList(S.cur.s, k), n);
    return { n: n === undefined ? fmt(m, v) : n, o: r ? r[2] : '' };
  }
  // (the break shows where two models or two sides share the row: the name whole over two lines, else the original under it)
  function mdIn(x) { return '<b>' + esc(x.n) + '</b>' + (x.o ? '<br><small>' + esc(x.o) + '</small>' : ''); }
  // v0.38.0 the models over the knobs, one row: an amp's Type, a cab's CabType with its MicType beside it, any other Type as its select with
  // the word before it. Of a doubled block first its two sides (ACT.side; the one that plays now first, with 지금), then the models of the side
  // shown. k: every key that stands here or waits for its side or for Doubling
  VIEW.models = function (s, meta, v) {
    var t = ['Type', 'CabType', 'MicType'].filter(function (k) { return meta[k]; }), sd = knSides(s, meta, v), vs = vwSide(s, sd), k = t.slice(), h = '', l, o;
    MC.sd[s.path] = vs ? sd.w : '';
    if (!t.length) return { h: '', k: k };
    t.forEach(function (x) { if (sd && meta[x + '2']) k.push(x + '2'); });
    for (o = vs ? (sd.now === 'B' ? ['B', 'A'] : ['A', 'B']) : []; o.length; o.shift()) {
      h += '<button type="button" data-a="side" data-v="' + o[0] + '" aria-pressed="' + (vs === o[0]) + '" aria-label="' + esc(sd.w + ' ' + o[0] + (sd.now === o[0] ? ', 지금' : '') + (sd.sc[o[0]] ? ', ' + sd.sc[o[0]] : '')) + '"><i>' + sd.w + '</i> ' + o[0] + (sd.now === o[0] ? '<em>지금</em>' : '') + '</button>';
    }
    if (h) h = '<div class="seg sds" role="group" aria-label="' + sd.w + ' 두 쪽">' + h + '</div>';
    l = t.map(function (x) { x += vs === 'B' && meta[x + '2'] ? '2' : ''; return rowHtml(x, meta[x], v[x]); });
    o = mdList(s, t[0]);
    return { h: '<div class="mdx' + (vs ? ' two' : '') + (l.length > 1 ? ' mic' : '') + '"><h3' + (o ? ' class="vh"' : '') + '>모델</h3>' + h + (l.length > 1 ? '<div class="mdp">' + l.join('') + '</div>' : l.join('')) + '</div>', k: k };
  };
  // what a key of a doubled block is called where its name alone would not say it: '앰프 B', '마이크 A' (the models), '앰프 B GainA'
  // ('' any other key, or one side only)
  VIEW.keyWord = function (s, k) {
    var w = MC.sd[s.path], m = S.meta[s.path], b;
    m = m && (m.properties || m);
    b = !w || !m ? '' : /2$/.test(k) && m[k.slice(0, -1)] ? 'B' : m[k + '2'] ? 'A' : '';
    return !b ? '' : mdList(s, k) ? (/^Mic/.test(k) ? '마이크' : w) + ' ' + b : w + ' ' + b + ' ' + (b === 'B' ? k.slice(0, -1) : k);
  };
  function mdHead(s, k) { var w = VIEW.keyWord(s, k); return /^Mic/.test(k) ? w || '마이크' : (w ? w + ' ' : '') + '모델'; }
  VIEW.modelOpen = function () { return !!MC.k; };
  // the cell of such a key in the block sheet: the model now and its original, a press opens the chooser. '' for any other key
  VIEW.model = function (k, m, v) {
    var x;
    if (!S.cur || !mdList(S.cur.s, k)) return '';
    x = mdText(k, m, v);
    return '<button type="button" class="mdl" data-a="mdopen"' + (canDo('edit') ? '' : ' disabled') + ' aria-label="' + esc((VIEW.keyWord(S.cur.s, k) || k) + ' ' + x.n + ' ' + x.o) + '"><span>' + mdIn(x) + '</span>' + sg('next', 18) + '</button>';
  };
  // the value of such a key changed in its row (showVal), or a pick is on its way
  VIEW.modelShown = function (row, k, v) {
    var b = row.querySelector('.mdl'), x;
    if (!b) return;
    x = mdText(k, S.cur.meta[k], v);
    b.setAttribute('aria-label', (VIEW.keyWord(S.cur.s, k) || k) + ' ' + x.n + ' ' + x.o);
    b.querySelector('span').innerHTML = mdIn(x);
  };
  function mdCell(k) { return el.pn.querySelector('.row[data-k="' + k + '"]'); }
  function mdName(on) { el.sh.setAttribute('aria-label', on ? S.cur.s.name + ' ' + mdHead(S.cur.s, MC.k) : '블록'); }
  // the chooser drawn for the key MC.k of the block open: the makers in the order the unit's list names them, a maker with
  // one model and every name MD lacks under 그 밖 at the end; a short list (MD_HEADS) stands as one
  function mdDraw() {
    var c = S.cur, s = c.s, k = MC.k, x = xo(c.meta[k]).strings, l = mdList(s, k), heads = x.length >= MD_HEADS, n = {}, g = [], by = {}, etc = { n: '그 밖', l: [] }, r = [], i, j, m, h, a = '', q, gr = [];
    for (i = 0; i < x.length; i++) { r.push(mdRow(l, x[i])); if (r[i]) n['$' + r[i][1]] = (n['$' + r[i][1]] || 0) + 1; }
    for (i = 0; i < x.length; i++) {
      m = heads && r[i] && n['$' + r[i][1]] > 1 ? '$' + r[i][1] : '';
      if (m && !by[m]) g.push(by[m] = { n: r[i][1], l: [] });
      (m ? by[m] : etc).l.push(i);
    }
    if (etc.l.length) g.push(etc);
    heads = heads && g.length > 1;
    headPut({ k: kindOf(s.type), p: plate(kindOf(s.type), ' hp', 22), s: s.n + '번 칸 ' + esc(s.name) + ' · ' + x.length, t: mdHead(s, k), gr: true, back: '<button type="button" class="xb" data-a="mdshut" aria-label="' + esc(s.name) + ' 블록 화면">' + sg('prev', 24) + '</button>' });
    h = '<input type="search" id="frr-mq" placeholder="모델 이름 찾기" aria-label="모델 이름 찾기" autocomplete="off" autocapitalize="off" spellcheck="false">';
    for (i = 0; i < g.length; i++) {
      if (heads) {
        gr.push({ v: i, t: g[i].n + ' ' + g[i].l.length, a: 'mdgo' });
        a += '<p class="mdh" data-g="' + i + '">' + esc(g[i].n) + '<span>' + g[i].l.length + '</span></p>';
      }
      for (j = 0; j < g[i].l.length; j++) {
        m = g[i].l[j];
        a += '<button type="button" class="mdr" data-a="md" data-k="' + esc(k) + '" data-v="' + m + '" aria-pressed="' + (m === c.v[k]) + '"><b>' + esc(x[m]) + '</b>' + (r[m] ? '<small>' + esc(r[m][2]) + '</small>' : '') + '</button>';
      }
    }
    h += '<div class="ml">' + a + '</div><p class="hint" data-none hidden>맞는 모델 없음</p>';
    q = el.pn.querySelector('#frr-mq');
    if (!q || MC.h !== h) {
      q = q ? q.value : '';
      MC.h = h;
      el.pn.innerHTML = h;
      if (q) { el.pn.querySelector('#frr-mq').value = q; mdFilter(q); }
    }
    grPut(gr);
  }
  // the search: in a name and in its original; a maker with no model left hides
  function mdFilter(q) {
    var l = el.pn.querySelector('.ml').children, i, a = false, n = 0;
    q = q.toLowerCase().replace(/^\s+|\s+$/g, '');
    for (i = l.length; i--;) {
      if (l[i].tagName === 'P') { l[i].hidden = !a; a = false; }
      else { l[i].hidden = !!q && !boHit(l[i], q); a = a || !l[i].hidden; if (!l[i].hidden) n++; }
    }
    el.pn.querySelector('[data-none]').hidden = !!n;
  }
  // the block sheet is drawn (drawBlock): while the chooser shows on this block it stays, with what is typed; closed by
  // 닫기, another block or a Rig that only reads, it is gone
  VIEW.modelKeep = function (s) {
    if (!MC.k) return false;
    if (MC.path !== s.path || !el.pn.querySelector('#frr-mq') || !canDo('edit') || kind(S.cur.meta[MC.k]) !== 'enum') { MC.k = ''; mdName(false); return false; }
    mdDraw();
    mdName(true);
    return true;
  };
  function mdOpen(k) {
    if (!S.cur || !mdList(S.cur.s, k) || !canDo('edit')) return;
    MC.k = k;
    MC.path = S.cur.s.path;
    MC.fo = '';
    MC.top = el.sh.scrollTop;
    mdDraw();
    mdName(true);
    el.sh.scrollTop = 0;
    fGo(el.sh);
    if (MC.on) return;
    MC.on = true;
    el.pn.addEventListener('input', function (ev) { if (ev.target && ev.target.id === 'frr-mq') mdFilter(ev.target.value); });
    // Escape in the chooser goes back to the block, as its button does (keys leaves an event already taken)
    el.sh.addEventListener('keydown', function (ev) {
      if (!MC.k || !el.pn.querySelector('#frr-mq') || ev.isComposing || ev.keyCode === 229 || (ev.key !== 'Escape' && ev.key !== 'Esc')) return;
      ev.preventDefault();
      mdBack();
    });
  }
  // back to the block sheet as it was, the focus on the cell that opened the chooser
  function mdBack() {
    var c = S.cur, k = MC.k, r;
    MC.k = '';
    if (!c) return;
    mdName(false);
    drawBlock(c.s, c.meta, c.v);
    el.sh.scrollTop = MC.top;
    r = mdCell(k);
    if (r) fGo(r.querySelector('.mdl'));
  }
  ACT.mdopen = function (t) { mdOpen(keyOf(t)); };
  ACT.mdshut = mdBack;
  ACT.mdgo = function (t) {
    var p = el.pn.querySelector('.mdh[data-g="' + t.getAttribute('data-v') + '"]'), q = el.pn.querySelector('#frr-mq');
    if (!p) return;
    if (q.value) { q.value = ''; mdFilter(''); }
    grGo(t.getAttribute('data-v'));
    fGo(p.nextElementSibling);
  };
  // a model pressed: what the select's change sends (the model of now: nothing, as a select says nothing then). The cell
  // shows the name at once, as the select does; the block is read again after it
  ACT.md = function (t) {
    var c = S.cur, k = MC.k, v = +t.getAttribute('data-v'), r;
    if (!c || !k) return;
    if (v === c.v[k] || !canWrite()) return mdBack();
    if (busyNow(k)) return;
    mdBack();
    r = mdCell(k);
    if (r) { r.querySelector('select').value = String(v); VIEW.modelShown(r, k, v); }
    MC.fo = k;
    enumSet(k, v);
  };
  // the block drawn again: the read after a pick takes the button that had the focus (the sheet has it then); it gets it back
  var mdKnobs = VIEW.knobsShown;
  VIEW.knobsShown = function (s) {
    var r;
    if (mdKnobs) mdKnobs(s);
    if (!MC.fo) return;
    r = MC.path === s.path && (!root.activeElement || root.activeElement === el.sh) && mdCell(MC.fo);
    if (r) fGo(r.querySelector('.mdl'));
    if (MC.path !== s.path || S.pick) MC.fo = '';
  };
  // ---- [MC] end
  // ·
  // ·
  // ---- [T10] 같은 블록 하나 더, 시험 기능 (v270/dup only)
  // v0.27.0 (plan v0.27.0 A 같은 블록 하나 더, B.0 and dup; 22 doc 3.2 Scene 판 '다음 (H-41 뒤)'): a block's values are not
  // kept per scene (S01), so a scene of its own gets a second block of the type with the same values, and each scene
  // plays one of the two. It shows behind the switch '시험 기능' ([T3] MV.on: off, this page only) until device check
  // H-43 (the name of a second block of a type, what a block put in does to the slot's scene states, do switch and pedal
  // assignments stay on the first). The block sheet's 자리 row (VIEW.blockDup, before 빼기) offers 같은 블록 하나 더 only
  // when the right neighbour is empty (put before the first, the name '<type> 2' could point at the original), the
  // chain's Routing reads S, the type is once in the chain, it is no file block and no block the remote does not put in,
  // no scene is two-state or recalls a preset on the two slots, the block is 켬 or 끔 in every scene (a 그대로 there would
  // change the other scenes) and no move of this rig stopped or was not read back as sent; else one line says why. Its
  // sheet (kind 'dup', S.sel kept: a read of the screen opens the block sheet again) picks the scene the copy plays in
  // (the one-state scenes; the scene now first) and shows what each scene gets. The run uses [T3]'s parts (valuesOf,
  // mvChain, valuesPut, mvRead, mvCmp, mvPin), every step on the rig it started on: the values,
  // the meta, the chain's Routing, then the chain, the FootSwitch and the rig read and the conditions checked again; the
  // type into slot n+1 (1 chain PUT, chainOk, after the chain and the rig are read again, the chain checked 1.5 s
  // later); the screen read again and the names checked ('<type>' in n, '<type> 2' in n+1); the copy off (On false: two
  // blocks are not heard while the values are set); the values one key per PUT after a rig read (the model, the keys
  // that change others, the rest: valuesOf's order, so a doubling block's B keys and Doubling go too; On and PresetName
  // aside); the scene states (the copy 켬 in the scene picked and 끔 in the others, then the original 끔 in the scene
  // picked; a key already right is not sent); then all read back and compared in one line that says switch and pedal
  // assignments point at the original only. A copy not read back as sent, or a stop while the copy is in the chain, is
  // kept as T3 keeps a move (MV.diff: the first 저장 stops, 다시 읽기 compares again). A stop sends nothing more and says
  // the step and what is left. Without scenes the copy stays off and only the values go.
  // v0.27.1 (GPT review v0.7.0 C2~C4, plan v0.27.1 dup and ruling 1): a block without its on/off key (On) starts nothing;
  // after the chain PUT the scene table must still map every slot by its scene names and the original must still hold
  // its values and its On (else nothing is written to either block); the two blocks are told apart by a scene name of
  // slot n+1, by their values, or not at all (the run goes on and its line says so); each write is read back before the
  // next (the copy off, its values, its scene states before the original goes off; one more read after 500 ms, never
  // a write again), and the copy's scene keys stop on a preset recall, a two-state scene or a 그대로 set meanwhile; a
  // read of the screen that fails after the chain PUT keeps the copy as not known (MV.diff.unk) until 다시 읽기 shows it
  // v0.27.1b (GPT review v0.8.0 C, plan v0.27.1b rulings 4, 5): the Routing comes from the chain read of the prep's
  // fresh (one read less) and is checked again in the read right before the chain PUT (the step's pre) and before each
  // scene key (dpKey); the copy's values are compared again (값 다시 비교) before it goes 켬 in the scene picked and before
  // the original goes 끔 there; a stop says what the scene picked now plays in slots n and n+1 as read after it, and
  // '둘 다 켬' when both read 켬 (also in '확인할 것' while it holds). Nothing is written back
  // DP: s (the block the sheet is for), pick (the scene the copy plays in, 0 without scenes)
  var DP = { s: null, pick: 0 };
  function dpRt(v) { return '경로(Routing)가 직렬 S로 읽히지 않음 (' + (v == null ? '값 없음' : v) + ')'; }
  function dpCount(t, sl) {
    var n = 0, i;
    for (i = 0; i < sl.length; i++) if (!sl[i].empty && !sl[i].unknown && sl[i].type === t) n++;
    return n;
  }
  // T3's words for a move, said for 하나 더
  function dpWord(t) { return String(t).replace(/옮기지 않음/g, '하나 더 넣지 않음').replace(/옮기지 못함/g, '맞추지 못함'); }
  // the scenes the copy may play in: the one-state scenes of the read c
  function dpOne(c) {
    var l = [], i;
    for (i = 0; c && c.ok && i < c.list.length; i++) if (!c.list[i].two) l.push(c.list[i]);
    return l;
  }
  // the scene states of slots n and n+1 in the read c, fs: '' when they let a copy in
  // alone: of slot n (the one behind it is made free first, and looked at again then)
  function dpScene(c, fs, n, alone) {
    var w = sceneWhy(c, fs, alone ? [n] : [n, n + 1]), i, x, v;
    if (w) return dpWord(w);
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      v = fs['Scene' + x.n + '_' + (n - 1 + c.base) + '_Mode'];
      if (v !== 1 && v !== 2) return x.short + '에서 그대로라 하나 더 넣지 않음 · 편집 탭에서 켬이나 끔으로 정한 뒤';
    }
    return '';
  }
  // may the block in slot s get a copy in slot n+1? '' yes · '?' the chain's Routing not read for this read of the
  // screen · anything else: the reason
  function dupWhy(s) {
    var n = s ? s.n : 0, o = n >= 1 && n < 14 ? S.slots[n] : null, w, p = null;
    if (!canDo('edit')) return whyNot('edit');
    if (!s || s.empty) return '빈 칸';
    if (s.unknown) return n + '번 칸 블록을 몰라 하나 더 넣지 않음';
    if (DENY.test(s.type)) return s.name + ': 리모컨이 넣지 않는 블록';
    if (FILEB.test(s.type)) return s.name + ': 파일을 쓰는 블록(IR·클론·C-Verb·NAM)이라 하나 더 넣지 않음 · 기기에서';
    if (dpCount(s.type, S.slots) > 1) return '같은 종류 블록이 이미 둘 이상 · 셋째 이름을 몰라 하나 더 넣지 않음';
    if (!S.types || S.types.indexOf(s.type) < 0 || S.bad[s.type]) return s.name + ': 블록 목록 번호를 몰라 하나 더 넣지 않음';
    // v0.33.0: a unit that lists a second block of the kind as an entry of its own: that one is put in with 블록 넣기
    if ((w = twinWhy(s.type, S.slots))) return w;
    // v0.34.2: the slot behind it taken, the blocks beside it make room first (dpRoom)
    if (!o || !o.empty) { if ((p = gpPlan(n)).why) return '옆에 자리를 못 만듦 · ' + p.why; }
    if ((w = dpScene(S.scn, S.fs, n, !!p))) return w;
    // moveOk's two lines (다시 넣기 is in '확인할 것' on 편집, [T11])
    if (MV.pend && sameRig(MV.pend.rig, S.rigs)) return '옮기다 멈춘 블록이 있음 · 편집 탭의 ' + wayOut(MV.pend) + '부터';
    if (MV.diff && sameRig(MV.diff.rig, S.rigs)) return '옮긴 뒤 비교 안 된 블록이 있음 · 다시 읽기로 비교하거나 저장한 뒤에';
    if (S.cur && S.cur.s.path === s.path && (w = valuesWhy(s, S.cur.meta || {}, S.cur.v || {}))) return dpWord(w);
    if (MV.rtLd !== S.ld) return '?';
    if (MV.rt !== 'S') return MV.rt === undefined ? '경로(Routing)를 못 읽음 · 다시 읽기' : '경로(Routing)가 직렬 S로 읽히지 않음 (' + (MV.rt === null ? '값 없음' : MV.rt) + ') · 하나 더 넣지 않음';
    return '';
  }
  // the room a copy of the block s needs: null when the slot behind it is free, else gpPlan's (a: the slot s has then, j: the copy's)
  function dpRoom(s) { var o = s.n < 14 ? S.slots[s.n] : null; return o && o.empty ? null : gpPlan(s.n); }
  // the block sheet's 자리 row: the button, or one line why (nothing while the Routing is read: T3's line says so)
  VIEW.blockDup = function (s) {
    var w;
    if (!canDo('edit') || !s || s.empty || s.unknown) return '';
    w = dupWhy(s);
    if (w === '?') { rtRead(); return ''; }
    if (w) return '<p class="hint" data-dup style="grid-column:1/-1;margin:0">' + esc('하나 더: ' + w) + '</p>';
    return '<button type="button" data-a="dup" data-dup data-can="edit"' + (S.busy ? ' disabled' : '') + '>같은 블록 하나 더</button>';
  };
  // the Routing answered (rtRead calls mvRedraw): the [data-dup] nodes of the open block sheet, or the dup sheet, again
  function dpRows() {
    var c = S.cur, b, old, i;
    if (S.sheet === 'dup') { if (DP.s) drawDup(); return; }
    if (!c || S.sheet !== 'block' || !el.pn || !el.pn.querySelector) return;
    b = el.pn.querySelector('.row3 [data-a="rm"]');
    if (!b) return;
    old = el.pn.querySelectorAll('[data-dup]');
    for (i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    b.insertAdjacentHTML('beforebegin', VIEW.blockDup(c.s));
  }
  mvRedraw = (function (f) { return function () { f(); dpRows(); }; })(mvRedraw);
  // the dup sheet drawn again where the others are (relock, a failed read)
  redraw = (function (f) { return function () { if (S.sheet === 'dup' && DP.s) return drawDup(); return f(); }; })(redraw);
  // the scene the copy plays in at first: the scene now when it is one-state, else the first one-state scene
  function dpFirst() {
    var l = dpOne(S.scn), c = S.scn, i;
    for (i = 0; c && i < l.length; i++) if (l[i].n === c.cur) return c.cur;
    return l.length ? l[0].n : 0;
  }
  function dpPrev() {
    var l = dpOne(S.scn), p = sceneBy(DP.pick), r = [], i;
    for (i = 0; i < l.length; i++) if (l[i].n !== DP.pick) r.push(l[i].short);
    return (p ? p.short + ': 새 블록 켬, 원래 블록 끔' : '') + (r.length ? (p ? ' · ' : '') + r.join('·') + ': 새 블록 끔, 원래 블록 그대로' : '');
  }
  function drawDup() {
    var s = DP.s, n = s.n, l = dpOne(S.scn), w = dupWhy(s), o = [], h, i, p = dpRoom(s);
    if (w === '?') rtRead();
    if (p && p.why) p = null;
    headPut({ s: esc(n + '번 ' + s.name + ' → ' + (p ? p.j : n + 1) + '번 칸에 같은 값으로'), t: '같은 블록 하나 더' });
    h = (p ? '<p class="mu" id="frr-dpl">' + esc('먼저 밀림: ' + gpMoves(p) + ' · 약 ' + p.sec + '초') + '</p>' : '');
    for (i = 0; i < l.length; i++) o.push([l[i].n, l[i].short]);
    if (l.length) h += '<div class="sec"><h3>새 블록을 쓸 Scene</h3>' + seg('duppick', DP.pick, o, true) + '<p class="mu" id="frr-dpv">' + esc(dpPrev()) + '</p></div>';
    else h += '<p class="mu">Scene 스위치 없음 · 새 블록은 꺼 둔 채 값만 복사</p>';
    h += '<p class="hint">토글 스위치·페달 배정은 원래 블록만 가리킴 · 새 블록은 값을 다 맞출 때까지 꺼 둠' + esc(holdWarn()) + '</p>';
    // the conditions moved since the sheet opened: the reason instead of the button (sync would turn a disabled one on)
    if (w) h += '<p class="mu">' + esc(w === '?' ? '경로(Routing) 확인 중' : '하나 더: ' + w) + '</p>';
    else h += '<button type="button" class="pri wide" data-a="dupgo" data-can="edit"' + (S.busy ? ' disabled' : '') + '>하나 더 넣기</button>';
    el.pn.innerHTML = h;
  }
  ACT.dup = function () { dpOpen(S.cur && S.cur.s); };
  function dpOpen(s, yes) {
    var w = s && dupWhy(s);
    if (!s || S.busy) return;
    if (w !== '' && !(yes && w === '?')) return yes ? dgSay('방금', '하나 더: ' + w + ' · 보낸 것 없음') : undefined;
    if (!MV.on) return gateAsk({ t: '같은 블록 하나 더', at: s.name + ' 하나 더 · ' + ((dpRoom(s) || {}).j || s.n + 1) + '번 칸', note: '넣는 동안 소리가 바뀜', w: '하나 더', go: function () {
      if (!sameBlk(S.slots[s.n - 1], s)) return dgSay('방금', s.n + '번 칸이 바뀌어 있음 · 보낸 것 없음');
      S.sel = s.n;
      dpOpen(S.slots[s.n - 1], true);
    } });
    DP.s = s;
    DP.pick = dpFirst();
    // a block read on the way is not drawn over it (as menu); S.sel stays: the grid keeps the row, 닫기 shuts
    S.cur = null;
    S.seq++;
    sheet('dup');
    el.sh.setAttribute('aria-label', '같은 블록 하나 더');
    el.sh.scrollTop = 0;
    drawDup();
  }
  // a scene picked: the buttons and the preview follow (nothing drawn again under the finger)
  ACT.duppick = function (t) {
    var v = +t.getAttribute('data-v'), x = sceneBy(v), b, i, p;
    if (!x || x.two || S.sheet !== 'dup') return;
    DP.pick = v;
    b = el.pn.querySelectorAll('[data-a="duppick"]');
    for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(+b[i].getAttribute('data-v') === v));
    p = el.pn.querySelector('#frr-dpv');
    if (p) p.textContent = dpPrev();
  };
  ACT.dupgo = function () { dupRun(); };
  // the room p beside the block s by the run of an order (as 사이에 넣기, gpRun), then the copy behind it; a stop of it leaves the
  // block alone and keeps 이어서 and 처음대로 in '확인할 것' (after 이어서 the copy goes on)
  function dpMake(s, p, pick) {
    var rk = rigKey(S.rigs);
    ordGo({ rk: rk, sl: S.slots.slice(), l: p.l, say: { job: '하나 더', ing: '자리 만드는 중', stopW: '자리 만들기 멈춤', notW: '하나 더 넣지 않음', sumW: '자리 만듦: ' }, add: function (c, m) {
      var halt = S.halt;
      if (!c.ok) return say('비교 결과가 맞지 않아 하나 더 넣지 않음 · 다시 읽기로 비교');
      Promise.resolve().then(function () {
        S.job = '';
        if (S.off !== m.off) return;
        if (halt || S.halt) return say('블록 ' + p.l.length + '개 옮김 · 하나 더 넣기 전에 멈춤 · ' + p.j + '번 칸은 비어 있음');
        DP.s = S.slots[p.a - 1];
        DP.pick = pick;
        if (!DP.s || DP.s.type !== s.type) return status('하나 더 넣지 않음: ' + p.a + '번 칸이 바뀌어 있음');
        dupRun(true);
      });
    } }, '');
  }
  // on: right after the room was made (dpMake): the Routing of this read of the screen is asked for in the run itself (fresh)
  function dupRun(on) {
    var s0 = DP.s, n = s0 ? s0.n : 0, s = n ? S.slots[n - 1] : null, pick = DP.pick, name = S.rigs && S.rigs.loadedName, typ, w, x, N, O, m, src, keys = [], cp, p;
    if (!s0 || S.busy || !canWrite() || !MV.on) return;
    w = !sameBlk(s, s0) ? n + '번 칸이 바뀌어 있음 · 블록 화면에서 다시' : dupWhy(s);
    if (on === true && w === '?') w = '';
    if (!w && dpOne(S.scn).length && !((x = sceneBy(pick)) && !x.two)) w = '고른 Scene을 못 찾음 · 다시 고르기';
    if (w) return status('하나 더 넣지 않음: ' + (w === '?' ? '경로(Routing) 확인 중 · 잠시 뒤 다시' : w));
    if (!dpOne(S.scn).length) pick = 0;
    if ((p = dpRoom(s))) return dpMake(s, p, pick);
    typ = s.type;
    // the copy (N, compared at the end) and, with a scene picked, the original's state there (O, compared again by 다시 읽기)
    N = mvBlk(s, n + 1);
    N.name = typ + ' 2';
    N.from = n;
    N.at = n + 1;
    O = pick ? { type: typ, name: s.name, at: n, keys: [], v: {}, meta: {}, st: {} } : null;
    if (O) O.st[pick] = 2;
    // id: how the two blocks were told apart after the chain PUT ('fs' the unit's scene names, 'val' their values, 'same' not)
    // v0.27.2 (GPT review v0.9.0 C9): sk, the scene keys the unit took (dpKey; a key already right is not counted)
    m = { name: name, rk: rigKey(S.rigs), off: S.off, lost: drop(), step: '읽기', sent: false, ing: '하나 더 넣는 중', op: null, n: n, typ: typ, N: N, O: O, off1: false, v0: false, v1: false, s1: false, id: '', pick: pick, chg: false, sk: 0,
      // v0.32.0 skip, cut: the Scenes left out after a press of 멈춤 (dpSkip), the first of them the unit does not hold;
      // last: without a Scene picked the last value is the last write
      skip: [], cut: 0,
      last: function (b, k) { return !pick && k === keys[keys.length - 1]; } };
    // the copy read back as 값 비교 compares it ('' as sent); a difference read is kept as changed on the unit (m.chg)
    // final review: after the copy went 켬 in the scene picked (the scene now by default) a unit may show that state in
    // its On (H-43), so the recheck before the original goes 끔 leaves On out (noOn)
    function again(v, noOn) {
      var k = noOn ? N.keys.filter(function (x) { return x !== 'On'; }) : N.keys;
      var c = mvCmp([{ type: typ, at: n + 1, keys: k, v: N.v, meta: N.meta, st: {} }], [v]);
      m.chg = !c.ok && c.bad.indexOf('다름') >= 0;
      return c.ok ? '' : c.bad + ' · 원래 블록은 그대로 둠';
    }
    function recheck(w, noOn) {
      m.step = '값 다시 비교 (' + sceneOf(pick) + w + ')';
      mvSay(m);
      return dpChk(m, cp.path, function (v) { return again(v, noOn); });
    }
    function dpStep(k) { return 'Scene 배정 (' + sceneOf(k) + ' ' + (n + 1) + '번 칸 새 블록 ' + modeName(N.st[k]) + ')'; }
    S.busy = true;
    S.job = '하나 더';
    shut();
    mvSay(m);
    settled(10000).then(function () {
      mvPin(m);
      return mvReady(m);
    }).then(function () {
      return valuesOf(s);
    }).then(function (r) {
      src = r;
      // v0.27.1 (C4): the copy is kept off while its values go; a block without its on/off key cannot be (0 writes)
      if (!dpOn(src.meta) || typeof src.v.On !== 'boolean') throw sayErr('켜짐 키(On)가 없는 블록이라 하나 더 넣지 않음 · 새 블록을 꺼 둘 수 없음');
      mvPin(m);
      return fresh(name, true);
    }).then(function (f) {
      var sl = f.sl, c = scenesOf(f.fs, sl), l, i, y, op;
      // v0.27.1b (C) the Routing of this read, before the slot checks
      if (f.routing !== 'S') throw sayErr(dpRt(f.routing));
      if (!sameBlk(sl[n - 1], s) || !(sl[n] && sl[n].empty)) throw mvErr('slot');
      if (dpCount(typ, sl) !== 1) throw sayErr('같은 종류 블록이 이미 둘 이상 · 셋째 이름을 몰라 하나 더 넣지 않음');
      if ((w = dpScene(c, f.fs, n))) throw sayErr(w);
      l = dpOne(c);
      if (pick && !((y = sceneBy(pick, c)) && !y.two)) throw sayErr('Scene 스위치가 바뀜 · 다시 고르기');
      mvFrom(m, f, c);
      m.o0 = pick ? modeAt(pick, n) : null;
      for (i = 0; pick && i < l.length; i++) N.st[l[i].n] = l[i].n === pick ? 1 : 2;
      for (i = 0; i < src.keys.length; i++) if (src.keys[i] !== 'On') keys.push(src.keys[i]);
      N.meta = src.meta;
      N.v = {};
      for (i = 0; i < keys.length; i++) N.v[keys[i]] = src.v[keys[i]];
      N.keys = keys.slice();
      N.keys.push('On');
      N.v.On = false;
      op = inOp(N, n + 1);
      op.pre = function (sl, f) {
        // v0.27.1b (C) the Routing of the read right before the chain PUT (mvChain passes it)
        if (!f || f.routing !== 'S') throw sayErr(dpRt(f && f.routing));
        return !!(sl[n] && sl[n].empty) && sameBlk(sl[n - 1], s) && dpCount(typ, sl) === 1;
      };
      op.own = true;
      m.op = op;
      m.step = op.w;
      mvSay(m);
      return mvChain(m, op);
    }).then(function () {
      // v0.32.0: the copy is in, and it may sound until it is off: 멈춤 waits for that too
      m.pair = true;
      m.step = '다시 읽기';
      mvSay(m);
      // v0.33.0: the step shows at once now, so the 1.5 s before the two blocks are looked at stand here
      return wait(Math.max(0, MV.at + SETTLE_MS - Date.now())).then(function () { mvPin(m); return load(); }).then(function (ok) { if (!ok) throw mvErr('read'); mvPin(m); });
    }).then(function () {
      var a = S.slots[n - 1], b = S.slots[n];
      if (!(b && !b.empty && !b.unknown && b.type === typ && b.name === typ + ' 2' && a && !a.empty && a.type === typ && a.name === typ)) throw sayErr('둘째 블록 이름이 예상과 다름 (' + (b && !b.empty ? b.name : '빈 칸') + ')');
      cp = b;
      // v0.27.1 (C4, plan v0.27.1 ruling 1): the names above follow the chain order (slotsOf), not the unit (H-43). The
      // scene table must still map every slot by its scene names (a unit that names the two slots the other way round
      // ends here), then both objects are read: the original must hold the values and the On read before the chain PUT
      // (else the unit swapped the names or the block was changed on the unit meanwhile: either way nothing is written to
      // either block, and the copy in the chain holds the first 저장, dupStop)
      m.step = '두 블록 확인';
      mvSay(m);
      if (pick && !(S.scn && S.scn.ok)) throw sayErr('넣은 뒤 Scene 칸 대응 확인 못 함 · 기기가 두 블록 이름을 다르게 붙였을 수 있음 · 새 블록에 쓰지 않음');
      mvPin(m);
      return Promise.all([api.get(a.path), api.get(b.path)]).then(function (r) {
        var ks = keys.concat(['On']), bad = dpDiff(src, ks, r[0]);
        mvPin(m);
        if (bad.length) throw sayErr('원래 블록 값이 넣기 전과 다름 (' + bad.slice(0, 3).join(', ') + (bad.length > 3 ? ' 외 ' + (bad.length - 3) + '개' : '') + ') · 기기가 두 블록 이름을 다르게 붙였거나 기기에서 값을 바꿈 · 새 블록에 쓰지 않음');
        if (!r[1] || typeof r[1] !== 'object') throw mvErr('read');
        // both equal in every key and On, and no scene names the copy: the run goes on and says so (ruling 1)
        m.id = dpName(typ, n) ? 'fs' : dpDiff(src, ks, r[1]).length ? 'val' : 'same';
      });
    }).then(function () {
      m.step = '새 블록 끔';
      mvSay(m);
      mvPin(m);
      // v0.27.2 final review: from here the On PUT counts as sent (m.on0), confirmed or not
      return gate(false, m.rk).then(function () { mvPin(m); m.on0 = true; if (!pick && !keys.length) mvOver(m); return track(api.put(cp.path, { On: false })); });
    }).then(function () {
      // v0.27.1 (C3): each step is read back before the next write
      m.step = '새 블록 끔 확인';
      mvSay(m);
      return dpChk(m, cp.path, function (v) { return v && typeof v === 'object' && v.On === false ? '' : '새 블록이 꺼지지 않음 (읽음 ' + (v && typeof v === 'object' && v.On === true ? '켜짐' : '값 없음') + ')'; });
    }).then(function () {
      m.off1 = true;
      m.pair = false;
      m.step = typ + ' 값 복사';
      mvSay(m);
      m.v0 = keys.length > 0;
      return valuesPut(cp, { type: typ, keys: keys, v: N.v }, m);
    }).then(function () {
      m.step = '값 비교';
      mvSay(m);
      return dpChk(m, cp.path, function (v) { var c = mvCmp([{ type: typ, at: n + 1, keys: N.keys, v: N.v, meta: N.meta, st: {} }], [v]); return c.ok ? '' : c.bad; });
    }).then(function () {
      var l = [], k;
      m.v1 = true;
      for (k in N.st) if (N.st.hasOwnProperty(k)) l.push(+k);
      return mvEach(l, function (k) {
        // v0.27.1b (C) the copy's values once more before it goes 켬 in the scene picked
        return (k === pick ? recheck('에서 새 블록 켜기 전') : Promise.resolve()).then(function () {
          m.step = dpStep(k);
          mvSay(m);
          // a preset recall, a two-state scene or a 그대로 on the original set on the unit meanwhile stops it
          // v0.32.0: the copy 켬 in the scene picked and the original 끔 there are one step: from here 멈춤 waits for both,
          // and a press leaves out the scenes still to come (dpSkip)
          return dpKey(m, k, n + 1, typ, N.st[k], function (f, c) { var w = dpScene(c, f.fs, n); if (!w && k === pick) m.pair = true; return w; });
        });
      });
    }).then(function () {
      // v0.27.1b (C) and before the original goes 끔 there
      return pick ? recheck('에서 원래 블록 끄기 전', true) : null;
    }).then(function () {
      if (!pick) return;
      m.step = 'Scene 배정 (' + sceneOf(pick) + ' ' + n + '번 칸 원래 블록 끔)';
      mvSay(m);
      // the original goes off in the scene picked only while the copy's scene states read as sent
      return dpKey(m, pick, n, typ, 2, function (f, c) {
        var w = dpScene(c, f.fs, n), k, v;
        for (k in N.st) {
          if (w || !N.st.hasOwnProperty(k)) continue;
          v = f.fs['Scene' + k + '_' + (n + c.base) + '_Mode'];
          if (v !== N.st[k] && m.skip.indexOf(+k) >= 0) m.cut = m.cut || +k;
          else if (v !== N.st[k]) w = '새 블록 Scene 배정이 보낸 것과 다름 (' + sceneOf(+k) + ' 읽음 ' + stateName(1, v) + ') · 원래 블록은 그대로 둠';
        }
        if (!w && !m.cut) mvOver(m);
        return w;
      });
    }).then(function () {
      // v0.32.0 the two are out: the press stops the run at the first scene left out (mvPin)
      if (m.cut) {
        m.pair = false;
        m.step = dpStep(m.cut);
        mvPin(m);
      }
      m.s1 = true;
      mvOver(m);
      m.step = '다시 읽어 비교';
      mvSay(m);
      return load().then(function (ok) { if (!ok) throw mvErr('read'); mvPin(m); return mvRead(N); });
    }).then(function (got) {
      var c = mvCmp([N], [got]), ok = c.ok, bad = c.bad, line = c.line, sc = S.scn, key, v, t;
      if (pick) {
        key = sc && sc.ok && S.fs ? 'Scene' + pick + '_' + (n - 1 + sc.base) + '_Mode' : '';
        v = key && S.fs.hasOwnProperty(key) ? S.fs[key] : undefined;
        if (v !== 2) {
          t = '원래 블록 ' + sceneOf(pick) + ' 끔 · 읽음 ' + stateName(1, v);
          ok = false;
          bad = bad ? bad + ' · ' + t : t;
          line += ' · ' + t;
        }
      }
      S.busy = false;
      S.job = '';
      MV.diff = ok ? null : { rig: m.rk, words: bad, seen: false, blks: O ? [N, O] : [N], n: n, typ: typ, pick: pick, o0: m.o0 };
      status();
      // v0.27.2 (C9, plan v0.27.2 ruling 3): a last compare that differs holds the first 저장 (MV.diff), and the line says so
      say('하나 더 넣음: ' + typ + ' ' + n + '번 → ' + (n + 1) + '번 칸 (' + typ + ' 2) · ' + line + (pick ? ' · ' + sceneOf(pick) + '에서 새 블록 켬, 원래 블록 끔' : ' · 새 블록은 꺼 둠') +
        (m.id === 'same' ? ' · 두 블록 값이 같아 이름으로 구분 못 함 · 새 블록 값을 바꾼 뒤 소리로 확인' : '') +
        ' · 토글 스위치·페달 배정은 원래 블록만 가리킴' + (ok ? ' · 기기에 남기려면 저장' : ' · 비교 안 된 것이 있어 첫 저장은 멈춤 · 다시 읽기로 비교') + (m.lost ? ' · 기다리던 값 안 보냄' : ''));
    }, function (e) { dupStop(m, e); });
  }
  function dpOn(meta) { return !!(meta && meta.On && kind(meta.On) === 'bool' && meta.On.readOnly !== true); }
  // the keys of ks where v (a block's values read now) differs from src (read before the chain PUT): On exactly, the
  // others as near; v not an object: all of them
  function dpDiff(src, ks, v) {
    var l = [], i, k;
    for (i = 0; i < ks.length; i++) {
      k = ks[i];
      if (!v || typeof v !== 'object' || !v.hasOwnProperty(k) || (k === 'On' ? v.On !== src.v.On : !near(src.meta[k], src.v[k], v[k]))) l.push(k);
    }
    return l;
  }
  // a scene of the read of the screen names slot n+1 '<typ> 2' (the unit's own name for the copy, H-43)
  function dpName(typ, n) {
    var c = S.scn, i, e;
    for (i = 0; c && c.ok && S.fs && i < c.list.length; i++) {
      e = S.fs['Scene' + c.list[i].n + '_' + (n + c.base) + '_Effect'];
      if (typeof e === 'string' && e.toLowerCase() === (typ + ' 2').toLowerCase()) return true;
    }
    return false;
  }
  // v0.27.1 (C3): the block at path read back after a write: t(v) '' when it holds what was sent, else the words; not yet:
  // read once more after 500 ms (a unit may answer the old value for a moment; a first read that fails counts as not yet),
  // still not: the stop with t's words (a second read that fails stops as a failed read). Nothing is sent again
  function dpChk(m, path, t) {
    mvPin(m);
    return api.get(path).then(null, function () { return null; }).then(function (v) {
      mvPin(m);
      if (!t(v)) return v;
      return wait(500).then(function () { mvPin(m); return api.get(path); }).then(function (v) {
        var w;
        mvPin(m);
        if ((w = t(v))) throw sayErr(w);
        return v;
      });
    });
  }
  // v0.27.1 (C3): one scene key (after the chain, the FootSwitch and the rig are read again,
  // the scene one-state and the slot holding that block; a key already right is not sent), with one more check on that
  // read: check(f, c) '' or the words that stop it. v0.27.2 (GPT review v0.9.0 C9, plan v0.27.2 ruling 1): on that read
  // both slots hold the two blocks (slot n the original by its name, n+1 '<type> 2', two of the type in the chain) and
  // the one-state scenes are the ones the run started with (the keys of m.N.st); the checks before are all kept
  function dpKey(m, sc, slot, typ, v, check) {
    var name = m.name;
    if (dpSkip(m, sc)) return Promise.resolve();
    return Promise.resolve().then(function () { mvPin(m); return fresh(name, true); }).then(function (f) {
      var c = scenesOf(f.fs, f.sl), x = c && sceneBy(sc, c), s = f.sl[slot - 1], a = f.sl[m.n - 1], b = f.sl[m.n], one, same, body = {}, i, k, w;
      if (!c || !c.ok || !x || x.two || !s || s.empty || s.type !== typ) throw mvErr('slot');
      if (!a || a.empty || a.unknown || a.type !== typ || a.name !== typ || !b || b.empty || b.unknown || b.type !== typ || b.name !== typ + ' 2' ||
          dpCount(typ, f.sl) !== 2) throw mvErr('slot');
      mvPin(m);
      if ((w = check(f, c))) throw sayErr(w);
      one = dpOne(c);
      same = one.length === Object.keys(m.N.st).length;
      for (i = 0; same && i < one.length; i++) same = m.N.st.hasOwnProperty(one[i].n);
      if (!same) throw sayErr('Scene 구성이 시작할 때와 다름');
      // v0.27.1b (C) the Routing of this read
      if (f.routing !== 'S') throw sayErr(dpRt(f.routing));
      keep(f.sl);
      S.fs = f.fs;
      S.scn = c;
      k = 'Scene' + sc + '_' + (slot - 1 + c.base) + '_Mode';
      if (f.fs[k] === v || dpSkip(m, sc)) return;
      body[k] = v;
      return track(api.fs(body)).then(function () { S.sdirty = name; m.sk++; });
    });
  }
  // v0.32.0 멈춤 pressed once the copy is 켬 in the scene picked (m.pair): the copy's key for another scene is not sent any
  // more (and not read for), only the original's 끔 in the scene picked is; true: left out, noted in m.skip
  function dpSkip(m, sc) {
    if (!S.halt || !m.pair || sc === m.pick) return false;
    m.skip.push(sc);
    return true;
  }
  // a step failed: nothing more is sent; the screen is read again unless the rig changed (as mvStop); the line says the
  // step and what is left; a copy in the chain of this rig is kept (MV.diff: the first 저장 stops, 다시 읽기 compares it
  // with all it was meant to get). v0.27.1 (C2): the chain PUT went out and that read failed: the slots on the screen are
  // from before it, so the copy is kept as not known (unk) and the line says so, never 바뀐 것 없음
  function dupStop(m, e) {
    var why = mvWhy(e, m.op), step = String(m.step).replace(' 값 되쓰기 (', ' 값 복사 ('), n = m.n, N = m.N, moved = !!(e && (e.changed || e.other));
    S.busy = false;
    S.job = '';
    (moved ? S.lp || Promise.resolve(false) : load()).then(function (ok) {
      var read = ok === true, here = sameRig(S.rigs, m.rk), b = S.slots[n], now = S.rigs && S.rigs.loadedName, rn = m.rk.loadedName, t, x, l;
      if (!here && typeof now === 'string') why = '기기의 Rig가 바뀜 (지금 ' + (now || '이름 없음') + (now === rn ? ', ID 다름' : '') + ')';
      // a reason T3 words for a move: said once, the line starts with it
      t = (m.sent ? '하나 더 멈춤' : '하나 더 넣지 않음') + ': ' + step + ' · ' + dpWord(why).replace(/ · 하나 더 넣지 않음(?= · |$)/g, '');
      if (!moved && N.sent && !read) {
        t += ' · 기기를 못 읽어 변경 여부 미확인 · 다시 읽기로 확인';
        MV.diff = { rig: m.rk, words: '하나 더 멈춤 (' + step + ') · 변경 여부 미확인', seen: false, blks: m.O ? [N, m.O] : [N], unk: true, n: n, typ: m.typ };
      } else if (here && N.sent && b && !b.empty && !b.unknown && b.type === m.typ) {
        // v0.27.1b (C): a copy changed on the unit is not said as 꺼짐 with its values; the scene picked as read now
        // v0.32.0: nor one that plays in the scene picked (m.cut)
        t += ' · ' + (n + 1) + '번 칸의 새 블록: ' + (m.chg ? '보낸 뒤 기기에서 바뀜 · 빼거나 값을 맞춘 뒤 저장' : (m.cut ? '' : (m.off1 ? '꺼짐' : '켜짐일 수 있음') + ', ') + (m.s1 ? '값 복사함' + (m.O ? ', Scene 배정 정함' : '') + ' · 다시 읽기로 비교'
          : m.v1 ? '값 복사함, Scene 배정 일부만 · 빼거나 편집 탭에서 정한 뒤 저장' : (m.v0 ? '값 일부만 복사' : '값 복사 안 함') + ' · 빼거나 값을 맞춘 뒤 저장'));
        x = read && m.pick ? dpBoth({ n: n, typ: m.typ, pick: m.pick }) : '';
        if (x) t += ' · ' + x;
        MV.diff = { rig: m.rk, words: '하나 더 멈춤 (' + step + ')' + (x ? ' · ' + x : ''), seen: false, blks: m.O ? [N, m.O] : [N], dp: m.pick ? { n: n, typ: m.typ, pick: m.pick } : null, n: n, typ: m.typ, pick: m.pick, o0: m.o0 };
      } else if (here && N.sent && !(b && b.empty)) {
        // v0.27.2 (GPT review v0.9.0 C9, plan v0.27.2 ruling 2): another block in slot n+1, or the slot not read: named as
        // read, and the first 저장 stops on it
        x = !b || (b.unknown && b.name === '?') ? (n + 1) + '번 칸을 못 읽음' : (n + 1) + '번 칸에 ' + m.typ + ' 대신 ' + (b.unknown ? '블록 ' + b.name : b.name) + ' 읽음';
        t += ' · ' + x + ' · 편집 탭에서 지금 배치 확인 뒤 저장';
        MV.diff = { rig: m.rk, words: '하나 더 멈춤 (' + step + ') · ' + x, seen: false, blks: [N] };
      } else if (here && N.sent && (m.off1 || m.on0)) {
        // v0.27.2 (C9): slot n+1 empty after writes went out past the chain PUT: what was sent, what was not, the slot as
        // read; never 바뀐 것 없음, and the first 저장 stops on it
        l = ['체인 쓰기', m.off1 ? '새 블록 끔' : '새 블록 끔 (확인 못 함)'];
        if (m.v1 || m.v0) l.push(m.v1 ? '값 복사' : '값 일부');
        if (m.sk > 0) l.push('Scene 배정 ' + m.sk + '개');
        x = (n + 1) + '번 칸의 새 블록이 지금 안 읽힘 (빈 칸) · 보낸 것: ' + l.join(', ') + (m.pick && !m.s1 ? ' · 안 보낸 것: ' + sceneOf(m.pick) + ' 원래 블록 끔' : '');
        t += ' · ' + x + ' · 편집 탭 확인 뒤 저장';
        MV.diff = { rig: m.rk, words: '하나 더 멈춤 (' + step + ') · ' + x, seen: false, blks: m.O ? [N, m.O] : [N] };
      } else if (!here && N.sent) t += ' · ' + rn + '의 ' + (n + 1) + '번 칸에 새 블록이 남았을 수 있음 · 저장 전이라 기기에서 ' + rn + ' Rig를 다시 부르면 처음 상태';
      else t += ' · 바뀐 것 없음';
      status();
      say((here ? '' : mvInto()) + t + (e && e.mv === 'took' ? mvPace(m, e) : '') + (m.lost ? ' · 기다리던 값 안 보냄' : ''));
    });
  }
  // v0.27.1b (C line 2, plan ruling 5): slots d.n (the original) and d.n+1 (the copy) in scene d.pick as the screen
  // reads them now: '<A3> 지금: n번 원래 블록 켬 · (n+1)번 새 블록 켬' and, both 켬, ' · 둘 다 켬: <A3> 부르기 전에 Scene
  // 표에서 한쪽 끔'; '' when the two are not there or not read. Reads only
  function dpBoth(d) {
    var c = S.scn, a = S.slots[d.n - 1], b = S.slots[d.n], k0, k1, v0, v1, w;
    if (!d.pick || !c || !c.ok || !S.fs || !sceneBy(d.pick) || !a || a.empty || a.type !== d.typ || !b || b.empty || b.unknown || b.type !== d.typ) return '';
    k0 = 'Scene' + d.pick + '_' + (d.n - 1 + c.base) + '_Mode';
    k1 = 'Scene' + d.pick + '_' + (d.n + c.base) + '_Mode';
    if (!S.fs.hasOwnProperty(k0) || !S.fs.hasOwnProperty(k1)) return '';
    v0 = S.fs[k0];
    v1 = S.fs[k1];
    w = sceneOf(d.pick);
    return w + ' 지금: ' + d.n + '번 원래 블록 ' + stateName(1, v0) + ' · ' + (d.n + 1) + '번 새 블록 ' + stateName(1, v1) + (v0 === 1 && v1 === 1 ? ' · 둘 다 켬: ' + w + ' 부르기 전에 편집 탭에서 한쪽 끔' : '');
  }
  // '확인할 것' ([T11] todoRows): a 하나 더 kept (MV.diff) of the rig on screen while both blocks read
  // 켬 in the scene picked
  function dpHtml() {
    var d = MV.diff, w;
    if (!d || !d.dp || !sameRig(S.rigs, d.rig) || (w = dpBoth(d.dp)).indexOf('둘 다 켬') < 0) return '';
    return '<div class="sec" id="frr-dpb"><h3>하나 더 <span>확인 필요</span></h3><p class="hint">' + esc(w) + '</p></div>';
  }
  // v0.27.1 (C2): 다시 읽기 while a 하나 더 is kept as not known (MV.diff.unk) looks at the chain once the read of the
  // screen is in, on the same rig: slot n+1 empty and the original still in slot n: nothing changed, the mark goes; the
  // type in slot n+1: the copy is there, kept under a new mark (so [T3]'s compare of the old one, started by the wrap
  // before this one, says nothing) and compared here with all the run meant to send, as mvAgain does. Anything else:
  // the mark stays not known and [T3]'s compare says what it read. v0.32.0: any other mark of a 하나 더 (typ) goes too once
  // the copy is taken out and the original plays in the scene picked as before the run (o0); taken out while the original
  // is not as before there, the mark says that alone. Reads only
  ACT.reload = (function (f) {
    return function (t, ev) {
      var d = MV.diff, my = S.ld, r = f(t, ev);
      if (d && d.typ && S.ld !== my) dpAgain(d, S.ld, S.lp);
      return r;
    };
  })(ACT.reload);
  function dpAgain(d, my, lp) {
    lp.then(function (ok) {
      var n = d.n, a = S.slots[n - 1], b = S.slots[n], e, l = [], i, w;
      if (!ok || my !== S.ld || MV.diff !== d || !sameRig(S.rigs, d.rig)) return;
      if (b && b.empty && a && !a.empty && !a.unknown && a.type === d.typ && a.name === d.typ && (d.unk || !d.pick || (S.fs && S.scn && S.scn.ok && modeAt(d.pick, n) === d.o0))) {
        MV.diff = null;
        status();
        say('하나 더 다시 확인: 새 블록 없음' + (d.unk ? ' · 바뀐 것 없음' : ''));
        return;
      }
      if (b && b.empty && a && a.type === d.typ && a.name === d.typ && d.pick && S.fs && S.scn && S.scn.ok) {
        w = '새 블록 없음 · ' + sceneOf(d.pick) + ' 지금: ' + n + '번 원래 블록 ' + stateName(1, modeAt(d.pick, n)) + ' · 넣기 전: ' + stateName(1, d.o0);
        e = { type: d.typ, name: a.name, at: n, keys: [], v: {}, meta: {}, st: {} };
        e.st[d.pick] = d.o0;
        MV.diff = { rig: d.rig, words: w, seen: d.seen && d.words === w, blks: [e], n: n, typ: d.typ, pick: d.pick, o0: d.o0 };
        status();
        say('하나 더 다시 확인: ' + w);
        return;
      }
      if (!d.unk || !(b && !b.empty && !b.unknown && b.type === d.typ)) return;
      e = { rig: d.rig, words: '하나 더 멈춤 · ' + (n + 1) + '번 칸에 새 블록 있음 · 빼거나 값을 맞춘 뒤 저장', seen: false, blks: d.blks };
      MV.diff = e;
      for (i = 0; i < e.blks.length; i++) l.push(mvRead(e.blks[i]));
      return Promise.all(l).then(function (got) {
        var c;
        if (my !== S.ld || MV.diff !== e || !sameRig(S.rigs, e.rig)) return;
        c = mvCmp(e.blks, got);
        if (c.ok) MV.diff = null;
        status();
        say('하나 더 다시 확인: ' + (n + 1) + '번 칸에 새 블록 있음 · ' + (c.ok ? c.line : c.bad + ' · 빼거나 값을 맞춘 뒤 저장'));
      });
    });
  }
  // ---- [T10] end
  // ·
  // ·
  // ---- [T11] 메뉴를 탭으로 (v270/menu only)
  // v0.27.0 (plan v0.27.0 A 메뉴가 가던 곳, B menu): the header's 메뉴 is gone (one less button on every tab) and what it
  // held lives where it is used: 새 이름으로 저장 with the line about 저장 under 지금 Rig ([T6] rigNowHtml; the switch 'Rig
  // 불러오기' is on Rig only), 기록 · 리모컨 매뉴얼 · 리모컨 닫기 and the version on 기기 ([T7]), and on 편집 (PANE.edit sets
  // each part only when its html changed):
  //   VIEW.editTop()    #frr-ebox at the top: '확인할 것', shown only while there is something to see (todoRows: a move that
  //                     stopped, 다시 넣기, the note of a page before, ...). A move that stops opens 편집 at the top on it
  //                     (menu())
  //   VIEW.editTools()  #frr-etools at the bottom: the one switch '시험 기능' for 블록 옮기기, 사이에 넣기 ([T9]) and
  //                     같은 블록 하나 더 ([T10]): off, this page only, never stored, until device check H-43
  // Nothing here sends a request: the switch and 끝나지 않은 작업 지우기 change what the remote offers, not the unit.
  VIEW.editTop = function () {
    var h = todoRows().join('') + failHtml(), d = deadHtml();
    if (d) return d;
    return h ? '<div class="sec" id="frr-todo"><h3>확인할 것</h3>' + h + '</div>' : '';
  };
  // v0.32.0 (plan v0.32.0 item 3) the rows of '확인할 것', one html each: a stopped move ([T3]), a 사이에 넣기 without its block
  // ([T9]), a 하나 더 or a move not read back as sent ([T10] dpHtml while both blocks are 켬, else MV.diff's words), the note
  // of a page before, a stopped 복사 or 모든 Scene run, a stopped 자리 바꾸기 (its box is in the Scene 창), and in one row the
  // values and Scene keys not confirmed. A value whose read-back is on its way is none, nor are the keys of the stopped
  // run, which its own box counts. The chip 확인할 것 n on 연주, Rig and 기기 says how many there are (todoDraw)
  function todoRows() {
    var l = [], d = MV.diff, p = swPend(), q = cpPend(), h = hdList(), u = ucList(), w = [], i, k;
    function add(x) { if (x) l.push(x); }
    function own(x) { for (var j = 0; q && j < q.items.length; j++) if (q.items[j].key === x.key) return false; return true; }
    add((VIEW.todoMove && VIEW.todoMove(MV.pend)) || pendHtml());
    add(gapLeftHtml());
    add(dpHtml() || (d && sameRig(S.rigs, d.rig) ? '<div class="sec"><h3>비교 안 됨</h3><p class="hint">' + esc(d.words) + '</p><p class="hint">다시 읽기로 비교 · 빼거나 값을 맞춘 뒤 저장</p></div>' : ''));
    add(leftHtml());
    add(cpBox());
    if (p) {
      k = sceneBy(p.n[0]) ? p.n[0] : sceneBy(p.n[1]) ? p.n[1] : 0;
      add('<div class="sec"><h3>자리 바꾸기 멈춤 <span>' + esc(p.abs) + '</span></h3>' + (k ? '<button type="button" class="wide" data-a="todosc" data-v="' + k + '">Scene 창</button>' : '') + '</div>');
    }
    for (i = 0, d = []; i < h.length; i++) if ((k = h[i].keys.filter(own)).length) d.push({ fs: h[i].fs, keys: k });
    if (d.length) w.push(hdSay(d));
    for (i = 0; i < u.length; i++) if (u[i].st !== 'wait') w.push(ucVals(u[i]));
    // 다시 읽기 tells a value that was not read back, or one of a block; a Scene key read as another value stays one until 지금대로
    for (i = 0, k = w.length > (d.length ? 1 : 0); i < d.length; i++) k = k || d[i].keys.some(function (x) { return x.st === 'lost' && (!S.fs || S.fs === d[i].fs); });
    if (w.length) add('<div class="sec"><h3>확인 안 된 값</h3><p class="hint">' + esc(w.join(' · ')) + '</p>' + (k ? '<p class="hint">다시 읽기로 확인</p>' : '') +
      (d.length ? '<div class="slots"><button type="button" data-a="hdkeep" data-can="edit"' + (S.busy || !canDo('edit') ? ' disabled' : '') + '>지금대로</button></div>' : '') + '</div>');
    return l;
  }
  // 지금대로 of the Scene keys: the unit keeps what it holds, the note goes (no request)
  ACT.hdkeep = function () {
    if (S.busy) return;
    for (var i = S.hd.length - 1; i >= 0; i--) if (sameRig(S.hd[i].rig, S.rigs)) S.hd.splice(i, 1);
    relock();
    say('확인 안 된 값: 지금대로 둠');
  };
  // the chip: 편집 from the top (menu; no request of its own), the focus on the heading of the box
  ACT.todo = function () { menu(); todoSee(); };
  function todoSee() {
    var h = el.ebox && el.ebox.querySelector('#frr-todo h3');
    if (h) { h.tabIndex = -1; fGo(h); }
  }
  ACT.todosc = function (t) { openScene(+t.getAttribute('data-v')); };
  VIEW.editTools = function () {
    return '<div class="sec" id="frr-mv">' +
      '<div class="row swr"><div class="rl"><b>사이에 넣기 · 하나 더</b> <i class="try">시험 기능</i><span class="gl">블록 넣기 아래 · 블록 화면의 자리</span></div>' +
      '<button type="button" class="tg' + (MV.on ? ' on' : '') + '" data-a="mvsw" aria-pressed="' + MV.on + '" aria-label="시험 기능: 사이에 넣기·하나 더">' + (MV.on ? '켜짐' : '꺼짐') + '</button></div>' +
      '<p class="hint">기기에서 확인 전 · 블록을 빼고 다시 넣는 동작 · 값과 Scene 배정을 다시 써서 확인 · 토글 스위치·페달 배정은 따라오지 않을 수 있음 · 이 페이지를 다시 열면 꺼짐</p></div>';
  };
  // every action ends in status() (it keeps what is unresolved for the next page, holdPut): '확인할 것' follows it on
  // this page too (a 다시 넣기 that ended, a save that dropped the note), set only when its html changed ([T8] cvPut).
  // v0.32.0: and the chip; both after a result too (logLine: a value read back as sent, a move compared again)
  function todoDraw() {
    var n, t;
    if (el.ebox && S.tab === 'edit') cvPut('ebox', el.ebox, VIEW.editTop());
    if (!el.td) return;
    n = todoRows().length;
    t = n ? '확인할 것 ' + n : '';
    if (el.td.textContent === t) return;
    el.td.textContent = t;
    el.td.setAttribute('aria-label', '확인할 것 ' + n + '건 보기');
    el.td.hidden = !n;
  }
  status = (function (f) { return function (msg) { var r = f(msg); todoDraw(); return r; }; })(status);
  logLine = (function (f) { return function (m, k, un) { f(m, k, un); todoDraw(); }; })(logLine);
  // ---- [T11] end
  // ·
  // ·
  // ---- [T12] 기기 따라가기, 시험 기능: wtOk wtBeat wtAsk wtGot; ACT.wtsw
  // v0.32.0 (plan v0.32.0 section 5): a Scene or a Rig changed by foot shows on 연주 by itself. A switch on 기기, off until it is
  // turned on, v0.34.2 then kept on this phone as Rig 불러오기 is (WT_KEY; it only reads; what the reads cost the unit is device
  // check H-45). While it is off 연주 says when its Scene was read (VIEW.playAge). While it is on, a tick
  // is GET Rigs and GET FootSwitch side by side, on 연주 only, WT_MS after both answers of the tick before; an answer over
  // 1 s or a tick lost makes the gap twice as long (12 s at most), a quick one sets it back. Never a PUT or a POST, no
  // other path, and one call of load: for another Rig. A tick that fails changes nothing on the screen (the next press
  // finds a dead line itself); a FootSwitch the unit does not have (404) is no Scenes, as load reads it.
  // It rests (wtRest) while the remote is closed or the page hidden, off 연주, with a sheet open or a field in use, while
  // something is on its way (S.busy, S.job, S.fly, ldQueued), API 확인 runs, the screen is stale or being tried again, and
  // with a finger down; the first tick after a rest comes a whole gap later. An answer or a failure is thrown away when a
  // write went out or the screen was read since the tick began (WT.w counts what req sent that is no GET).
  // What an answer may change (wtGot): the unsaved mark, the Scene now and what the pads and 편집 draw of the FootSwitch
  // (wtKey). The pads keep their bank and boxes, a finger down holds the answer back until 400 ms after it lifted (its
  // click first). Blocks put in, taken out or turned on the unit are not followed (다시 읽기 shows them). 편집 is not either: its grid is drawn
  // again when it opens (tabGo), and the blocks read for the Scene before are read again, as after a call from here
  // WT: on, run (which time it was turned on), tm the beat, at when the next tick is due, gap, ask (a tick on its way), w,
  // w0 and ld0 (as the last beat saw them), dn the pointers down, up when the last lifted, got the answer held back, old
  // (편집 not drawn since), n, top, lost: ticks answered, the slowest, ticks lost since it was turned on
  var WT_MS = 3000, WT_MAX = 12000, WT = { on: false, run: 0, tm: 0, at: 0, gap: WT_MS, ask: false, w: 0, w0: 0, ld0: 0, dn: {}, up: 0, got: null, old: false, hook: false, n: 0, top: 0, lost: 0 };
  function wtRest() {
    var a = root && root.activeElement;
    return !WT.on || !S.shown || document.visibilityState !== 'visible' || S.tab !== 'play' || !!S.sheet || S.busy || !!S.job || S.fly > 0 || ldQueued() || CK.run ||
      !linked() || !!RT.t || RT.n > 0 || !!(a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName));
  }
  function wtDown() { for (var k in WT.dn) if (WT.dn.hasOwnProperty(k)) return true; return false; }
  // no finger down, and the click of the last one is through
  function wtFree() { return !wtDown() && Date.now() - WT.up >= 400; }
  function wtOk() { return !wtRest() && !wtDown(); }
  function wtMine(k) { return k.run === WT.run && k.w === WT.w && k.ld === S.ld && !wtRest(); }
  function wtBeat() {
    WT.tm = 0;
    if (!WT.on) return;
    WT.tm = setTimeout(wtBeat, 200);
    if (document.visibilityState !== 'visible') WT.dn = {};
    wtPut();
    if (WT.ask) return;
    if (!wtOk() || WT.w !== WT.w0 || S.ld !== WT.ld0) {
      WT.w0 = WT.w;
      WT.ld0 = S.ld;
      WT.at = Date.now() + WT.gap;
    } else if (Date.now() >= WT.at) wtAsk();
  }
  function wtAsk() {
    var k = { run: WT.run, w: WT.w, ld: S.ld };
    function two(p) { return api.get(p).then(function (r) { return { r: r }; }, function (e) { return { e: e }; }); }
    WT.ask = true;
    // a read of the screen still on its way answers first
    S.lp.then(function () {
      var t0 = k.t = Date.now();
      if (!wtMine(k) || wtDown()) return null;
      return Promise.all([two('/Evil/API/Rigs'), two(FS)]).then(function (a) {
        var r = a[0].r, ms = Date.now() - t0, bad = !!a[0].e || !r || typeof r.loadedName !== 'string' || !!(a[1].e && a[1].e.status !== 404);
        if (k.run !== WT.run || (bad && !wtMine(k))) return;
        if (bad) WT.lost++;
        else {
          WT.n++;
          WT.top = Math.max(WT.top, ms);
          WT.got = { k: k, r: r, fs: a[1].r || null };
        }
        WT.gap = bad || ms > 1000 ? Math.min(WT_MAX, WT.gap * 2) : WT_MS;
        wtPut();
      });
    }).then(function () {
      if (k.run !== WT.run) return;
      WT.ask = false;
      WT.at = Date.now() + WT.gap;
    });
  }
  function wtPut() {
    var g = WT.got;
    if (!g) return;
    if (!wtMine(g.k)) { WT.got = null; return; }
    if (!wtFree()) return;
    WT.got = null;
    wtGot(g.r, g.fs, g.k);
  }
  // the keys scenesOf, modeAt and the Scene 창 read (not the block names: another block in a slot is not followed)
  function wtKey(fs) {
    var k, o = [];
    for (k in fs || {}) if (fs.hasOwnProperty(k) && /^(LastScene|(ModeNew|UserFootSwitchText|SceneNumberOfStates|SceneDoubleSwitch)[1-6]|Scene[1-6]_\d{1,2}_Mode|Scene[1-6]Slot\d{1,2}Preset)$/.test(k)) o.push(k + '=' + JSON.stringify(fs[k]));
    return fs ? o.sort().join() : '';
  }
  function wtGot(r, fs, g) {
    var c, p, a = root.activeElement, v = a && el.plSc.contains(a) ? '[data-a="' + a.getAttribute('data-a') + '"][data-v="' + a.getAttribute('data-v') + '"]' : '';
    // another Rig, as after one loaded from here ([T6]): read SETTLE_MS later, when it is in and no finger is down (a press
    // meanwhile finds it itself), the bank of its Scene now first. S.rdAt: this tick saw it first, so values of a slider that
    // went out within 5 s before the tick are said (wentSay). load says that the Rig changed
    if (!sameRig(r, S.rigs)) {
      (function go() {
        wait(SETTLE_MS).then(function () {
          if (!wtMine(g)) return;
          if (!wtFree()) { go(); return; }
          S.bank = '';
          load();
          S.rdAt = g.t;
        });
      })();
      return;
    }
    if (!!r.dirty !== !!S.rigs.dirty) { S.rigs = r; status(); }
    if (wtKey(fs) === wtKey(S.fs)) return;
    c = scenesOf(fs, S.slots);
    if (c && c.list.length && c.base === null && S.scn && S.scn.ok) {
      // a block changed on the unit, so the answer does not fit the slots read here: only the Scene now is taken from it.
      // The pads stay on (a press reads the chain itself), the blocks wait for 다시 읽기
      if (fs.LastScene === S.fs.LastScene) return;
      S.fs.LastScene = fs.LastScene;
      fs = S.fs;
      c = scenesOf(fs, S.slots);
    }
    // the bank shown stays, as if chosen
    if (S.scn && S.scn.list.length > 3) S.bank = bankOf();
    // a Scene called on the unit, as one called from here ([T8] api.fs): 다시 부르기 and the 켜짐 / 꺼짐 read start again
    if (cvSc() !== ((c && c.cur) || 0)) { AG.n = 0; for (p in CV.on) if (CV.on.hasOwnProperty(p)) CV.on[p].ld = -1; }
    S.fs = fs;
    S.scn = c;
    WT.old = true;
    tabDraw();
    todoDraw(); // a stopped 복사 or 자리 바꾸기 whose keys the unit has as before: its row is gone, the chip too
    if (v && !root.activeElement) fGo(el.plSc.querySelector(v));
  }
  // 편집 opened after it: the 지금 box, its knob and the table are drawn too (tabDraw draws the chain alone)
  tabGo = (function (f) { return function (k) { if (k === 'edit' && WT.old) { WT.old = false; drawGrid(); } return f(k); }; })(tabGo);
  function wtHook() {
    if (WT.hook) return;
    WT.hook = true;
    req = (function (f) { return function (m, u, b) { if (m !== 'GET') WT.w++; return f(m, u, b); }; })(req);
    function up(ev) { delete WT.dn[ev.pointerId]; WT.up = Date.now(); }
    window.addEventListener('pointerdown', function (ev) { if (ev.isPrimary) WT.dn = {}; WT.dn[ev.pointerId] = 1; }, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
  }
  // the switch as kept on this phone ({ v: 1, on }); no storage or another shape: off
  var WT_KEY = 'flexrig.remote.watch.v1';
  (function () {
    var o = null;
    try { o = typeof window !== 'undefined' && window.localStorage ? JSON.parse(window.localStorage.getItem(WT_KEY) || 'null') : null; } catch (e) { o = null; }
    WT.on = !!o && typeof o === 'object' && o.v === 1 && o.on === true;
  })();
  ACT.wtsw = function () {
    WT.on = !WT.on;
    try { window.localStorage.setItem(WT_KEY, JSON.stringify({ v: 1, on: WT.on })); } catch (e) { /* no storage: kept for this page */ }
    wtStart();
    wtRow(el.tDev);
  };
  // kept on from a page before: it starts when the remote opens
  show = (function (f) { return function () { var r = f(); if (WT.on && !WT.run) wtStart(); return r; }; })(show);
  function wtStart() {
    if (WT.tm) clearTimeout(WT.tm);
    WT.tm = 0;
    WT.got = null;
    WT.ask = false;
    WT.run++;
    if (WT.on) {
      wtHook();
      WT.n = WT.top = WT.lost = 0;
      WT.gap = WT_MS;
      WT.at = Date.now() + WT.gap;
      wtBeat();
    }
  }
  // 연주 while the switch is off: when the Scene shown was read (S.fsAt), since one called by foot after it does not show
  S.fsAt = 0;
  api.get = (function (f) {
    return function (p) {
      var x = f(p);
      if (p === FS) x.then(function () { S.fsAt = Date.now(); }, function () {});
      return x;
    };
  })(api.get);
  VIEW.playAge = function () {
    var d = new Date(S.fsAt);
    return WT.on || !S.fsAt ? '' : ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' 읽음 · 기기 따라가기 꺼짐';
  };
  // the row on 기기, after 기록: built once, then only what changed (<small>: the pane sets a span of a row at its right end)
  function wtRow(box) {
    var s = box && box.querySelector('#frr-wt'), x = box && box.querySelector('#frr-dlog'), b, g, t;
    if (!s && x && x.insertAdjacentHTML) {
      x.insertAdjacentHTML('afterend', '<div class="sec" id="frr-wt"><div class="row swr"><div class="rl"><b>기기 따라가기</b> <i class="try">시험 기능</i><small class="gl"></small></div>' +
        '<button type="button" class="tg" data-a="wtsw" aria-label="시험 기능: 기기 따라가기"></button></div><p class="hint">기기에서 확인 전 · 누르거나 보내는 동안 쉼 · 켠 상태는 이 폰에 남음</p></div>');
      s = box.querySelector('#frr-wt');
    }
    if (!s) return;
    b = s.querySelector('button');
    g = s.querySelector('.gl');
    b.className = 'tg' + (WT.on ? ' on' : '');
    b.setAttribute('aria-pressed', String(WT.on));
    if (b.textContent !== (WT.on ? '켜짐' : '꺼짐')) b.textContent = WT.on ? '켜짐' : '꺼짐';
    // the last count stays after the switch goes off, to be written down (H-45), until it is turned on again
    t = !(WT.n || WT.lost) ? '연주 탭에서 Scene · Rig를 3초마다 읽음 · 읽기만' : WT.n + '번 읽음 · ' + (WT.n ? '가장 느림 ' + WT.top + ' ms · ' : '') + '못\u00a0읽음 ' + WT.lost + '번';
    if (g.textContent !== t) g.textContent = t;
  }
  PANE.dev = (function (f) { return function (box) { f(box); wtRow(box); }; })(PANE.dev);
  // ---- [T12] end

  // ---- [DG] 끌어 놓기: 블록 순서를 한 번에, 시험 기능
  // sources/remote_v0330/plan.md part 1 section 6 as amended by parts 2 and 3. An order is o: { rk the Rig it was made on, sl
  // the 14 slots as they stood then, l the blocks that change slot: [{ type, name, from, to }] }. The planner (no request):
  // ordSlots the slots of a wanted order with the fewest blocks changing slot, ordPlan that order or the reason it is refused,
  // ordTime the seconds, ordSteps the chain steps. The run (ordGo) gives [T3]'s engine the blocks and the steps: a block
  // changes slot by an emptied slot and a filled one, 2 chain PUTs each, at most two blocks out at a time. Stopped, it is
  // kept in MV.pend with its order (ord): 이어서 (the new order) and 처음대로 (the slots it began from) in '확인할 것'
  // ORD_V: about how many values a block has before they are read (the others: 20)
  var ORD_MAX = 6, ORD_CAP_S = 90, ORD_V = { Amp: 52, 'ReValver Amp': 52, Cab: 28, 'ReValver Cab': 28, 'Multi Delay': 45, 'DB-33': 45, Hybrid: 45, Electric: 45, 'Vocal Harmony': 70 };
  function ordV(t) { return ORD_V.hasOwnProperty(t) ? ORD_V[t] : 20; }
  // base: the slots as read. want: the blocks in the wanted order, each by its slot in base. fix: { slot: why } of the blocks
  // that keep theirs. The slot of each block of want, or null. Fewest blocks changing slot, then the fewest values, then the
  // shortest way: best[i][n] is the cost of the blocks up to i with block i in slot n, by[i][n] the slot of the one before
  function ordSlots(base, want, fix) {
    var best = [], by = [], out = [], i, n, p, b, s, c;
    for (i = 0; i < want.length; i++) {
      s = base[want[i] - 1];
      best[i] = {};
      by[i] = {};
      for (n = 1; n <= 14; n++) {
        if (n !== s.n && fix[s.n]) continue;
        for (b = 0, p = 1; i && p < n; p++) if (best[i - 1].hasOwnProperty(p) && (!b || best[i - 1][p] < best[i - 1][b])) b = p;
        if (i && !b) continue;
        c = n === s.n || s.add ? 0 : 1e7 + ordV(s.type) * 1000 + Math.abs(n - s.n);
        best[i][n] = c + (b ? best[i - 1][b] : 0);
        by[i][n] = b;
      }
    }
    i = want.length - 1;
    for (b = 0, n = 1; i >= 0 && n <= 14; n++) if (best[i].hasOwnProperty(n) && (!b || best[i][n] < best[i][b])) b = n;
    if (!b) return null;
    for (; i >= 0; i--) { out[i] = b; b = by[i][b]; }
    return out;
  }
  // ordSlots with one block of each pair keeping its slot: the one that costs less
  function ordFit(base, want, fix) {
    var i, s, m, a, b, f = {}, k;
    function cost(to) { for (var i = 0, c = 0; i < to.length; i++) if (to[i] !== want[i] && !base[want[i] - 1].add) c += 1e4 + ordV(base[want[i] - 1].type); return c; }
    function put(n) { f = {}; for (k in fix) if (fix.hasOwnProperty(k)) f[k] = fix[k]; f[n] = 'pair'; return f; }
    for (i = 0; i < want.length; i++) {
      s = base[want[i] - 1];
      m = s.empty || s.unknown || fix[s.n] ? 0 : mateOf(s, base);
      if (!m || fix[m]) continue;
      a = ordFit(base, want, put(s.n));
      b = ordFit(base, want, put(m));
      return a && b ? (cost(b) < cost(a) ? b : a) : a || b;
    }
    return ordSlots(base, want, fix);
  }
  // the chain steps of the blocks l ([{ at: the slot it stands in, 0 out, to }]): [{ i, n, out }]. A block that is out goes in as
  // soon as its slot is free, the one taken out last first; else one whose slot is free goes out; else (a ring) the first one
  // goes out and waits. null: a third would have to be out
  function ordSteps(l) {
    var at = l.map(function (x) { return x.at; }), r = [], out = [], i, j;
    function find(ok) { for (var i = 0; i < l.length; i++) if (at[i] !== l[i].to && ok(i)) return i; return -1; }
    function free(i) { return at.indexOf(l[i].to) < 0; }
    for (i = 0; i < l.length; i++) if (!at[i]) out.push(i);
    for (;;) {
      for (j = out.length - 1; j >= 0 && !free(out[j]); j--);
      if (j >= 0) {
        i = out.splice(j, 1)[0];
        r.push({ i: i, n: l[i].to, out: false });
        at[i] = l[i].to;
        continue;
      }
      if ((i = find(free)) < 0 && (i = find(function () { return true; })) < 0) return r;
      if (!at[i] || out.length > 1) return null;
      r.push({ i: i, n: at[i], out: true });
      out.push(i);
      at[i] = 0;
    }
  }
  // the seconds of a run from its start: n blocks that change slot, with v values. From what this page measured: a request (rt),
  // a chain write until a look shows it (st; none yet: two requests and a look later)
  function ordTime(n, v) {
    var rt = rtMs() || 150, a = MV.fig.ms.slice().sort(function (x, y) { return x - y; }), st = MV.slow ? SETTLE_MS : a.length ? a[a.length >> 1] : 2 * rt + MV_POLL_MS;
    return Math.ceil((1800 + n * (2 * st + 4 * rt) + v * rt / 8) / 1000);
  }
  function ordLong(t) { return t > ORD_CAP_S ? '약 ' + t + '초 · ' + ORD_CAP_S + '초까지 · 나누어 옮기기' : ''; }
  // why the block in slot s stays in its slot, in short ('' it may change it)
  function ordLock(s, sl) {
    if (!blockWhy(s, sl)) return '';
    return (s.unknown ? s.n + '번 칸 ' : '') + s.name + ': ' + (s.unknown ? '모르는 블록' : DENY.test(s.type) ? '리모컨이 넣지 않는 블록' : FILEB.test(s.type) ? '파일을 쓰는 블록' :
      sl.filter(function (x) { return x.type === s.type; }).length > 1 ? '같은 종류 블록이 둘' : '기기 목록에 없는 블록');
  }
  // sceneWhy's reason in short
  function ordScene(ns) {
    var w = sceneWhy(S.scn, S.fs, ns), l = w && S.fs && S.scn && S.scn.ok ? S.scn.list : [], i, j;
    for (i = 0; i < l.length; i++) {
      if (l[i].two) return l[i].short + ': 두 상태 Scene · 옮기지 않음';
      for (j = 0; j < ns.length; j++) if (presetOf(S.fs, l[i].n, ns[j])) return l[i].short + ' ' + ns[j] + '번 칸 프리셋 · 옮기지 않음';
    }
    return w;
  }
  // the wanted order as a run, from what the screen has read (no request): { why: '' or the refusal, l: the blocks that change slot,
  // the one in the hand (its slot in base) first, sec }
  function ordPlan(base, want, hand) {
    var fix = {}, r = { why: '', l: [], sec: 0 }, to, i, s, w, v = 0, ns = [];
    function no(t) { r.why = t; return r; }
    for (i = 0; i < want.length; i++) if (!base[want[i] - 1].add && (w = ordLock(base[want[i] - 1], base) || (DG.no && ordSame(base, DG.no.sl) && DG.no[want[i]]))) fix[want[i]] = w;
    if (hand && fix[hand]) return no(fix[hand] + ' · 옮기지 않음');
    if (!(to = ordFit(base, want, fix))) {
      // the one that has to stay, or the pair of which both would have to go
      to = ordSlots(base, want, {});
      for (i = 0; i < want.length && (to[i] === want[i] || !fix[want[i]]); i++);
      if (i < want.length) return no(fix[want[i]] + ' · 자리를 못 내줌');
      for (i = 0; i < want.length - 1 && !(to[i] !== want[i] && mateOf(base[want[i] - 1], base)); i++);
      return no(base[want[i] - 1].name + ': 같은 종류 둘이 함께 자리를 바꿔야 함 · 나누어 옮기기');
    }
    r.to = to;
    for (i = 0; i < want.length; i++) if (to[i] !== want[i] && !base[want[i] - 1].add) {
      s = base[want[i] - 1];
      r.l[s.n === hand ? 'unshift' : 'push']({ type: s.type, name: s.name, from: s.n, to: to[i], mate: mateOf(s, base) });
      ns.push(s.n, to[i]);
      v += ordV(s.type);
    }
    if (!r.l.length) return r;
    r.sec = ordTime(r.l.length, v);
    if ((w = ordHeld())) return no(w);
    if (S.rt0 != null && S.rt0 !== 'S') return no('갈라지는 경로 · 순서는 기기에서');
    if ((w = ordScene(ns))) return no(w);
    if (r.l.length > ORD_MAX) return no('블록 ' + r.l.length + '개 자리 바뀜 · ' + ORD_MAX + '개까지 · 나누어 옮기기');
    return no(ordLong(r.sec));
  }
  // a move of this Rig that stopped or was not read back as sent goes first
  function ordHeld() { return MV.pend && sameRig(MV.pend.rig, S.rigs) || MV.diff && sameRig(MV.diff.rig, S.rigs) ? '확인할 것 먼저' : ''; }
  // the run of the order o; way 'rest' / 'back': the run of o that stopped (MV.pend) goes on to the new order, or back to
  // the slots it began from. Blocks it kept go with the values and Scene states kept, the others are read now. The first look
  // refuses another Rig than the one the order was made on. after(c) at its end (c.ok: read back as sent), fell(left) at a stop
  function ordGo(o, way, after, fell) {
    var p = way ? MV.pend : null, kept = p ? p.blks : [], name = S.rigs && S.rigs.loadedName, m;
    if (S.busy || !o.l.length || !canWrite() || !sameRig(S.rigs, o.rk) || (way && (!p || p.ord !== o))) return false;
    m = { name: name, rk: o.rk, blks: kept.slice(), ops: [], step: '읽기', sent: false, undo: !!p, job: '블록 옮기기', ord: o, back: way === 'back', after: after, fell: fell, stopW: '블록 옮기기 멈춤', notW: '블록 옮기지 않음',
      ing: way === 'back' ? '처음대로 옮기는 중' : way ? '이어서 옮기는 중' : '블록 옮기는 중', sumW: way === 'back' ? '처음대로 옮김: ' : way ? '이어서 옮김: ' : o.w || '' };
    // the room for a new block ([T9], [T10]): o.say the run's own words, o.add(c, m) what goes on once it was read back as sent,
    // after 이어서 too; the job and a press of 멈춤 last until that is done (m.more)
    if (!way) Object.keys(o.say || {}).forEach(function (k) { m[k] = o.say[k]; });
    if (o.add && way !== 'back') {
      m.more = true;
      m.after = function (c) { if (after) after(c); o.add(c, m); };
    }
    function gone(x) { return sayErr(x.name + ' 빠져 있음 · 기기에서 Rig 다시 불러오기'); }
    mvGo(m, function () {
      var l = [], add = [], v = 0;
      o.l.forEach(function (x) {
        var i, n, b;
        for (i = 0; i < kept.length; i++) if (kept[i].type === x.type) return;
        n = standAt(x, S.slots);
        if (!n) throw gone(x);
        if (n !== x.from && n !== x.to) throw mvErr('slot');
        if (n === (way === 'back' ? x.from : x.to)) return;
        b = mvBlk(S.slots[n - 1], x.to);
        b.from = x.from;
        add.push(b);
        l.push(valuesOf(S.slots[n - 1]).then(function (r) { b.v = r.v; b.meta = r.meta; b.keys = r.keys; v += r.keys.length; }));
      });
      return Promise.all(l).then(function () {
        var w;
        mvPin(m);
        if (!way && (w = ordLong(ordTime(add.length, v)))) throw sayErr(w);
        return fresh(name, true);
      }).then(function (f) {
        var sl = f.sl, c = scenesOf(f.fs, sl), ns = [], to = [], i, b, n, w, st;
        mvPin(m);
        if (!way && !ordSame(sl, o.sl)) throw sayErr('기기 순서 바뀜 · 새 순서 취소');
        // a block of the order the run did not keep has to stand somewhere: there is nothing to put it back from
        o.l.forEach(function (x) { if (!kept.some(function (b) { return b.type === x.type; }) && !standAt(x, sl)) throw gone(x); });
        for (i = 0; i < kept.length; i++) {
          b = kept[i];
          if ((n = slotOf(b, sl)) < 0) throw sayErr(b.type + ':' + WHO);
          b.done = false;
          b.outOk = true;
          b.out = !n;
          b.at = n || b.at;
        }
        for (i = 0; i < add.length; i++) {
          b = add[i];
          if (!sameBlk(sl[b.at - 1], b)) throw mvErr('slot');
          if ((w = blockWhy(sl[b.at - 1], sl))) throw sayErr(w);
        }
        // the 켜짐 kept belongs to the Scene of the run that stopped
        mvFrom(m, f, c);
        if (p) { m.cur = p.cur; if (m.scn) mvScene(m, c); }
        m.blks = m.blks.concat(add);
        for (i = 0; i < m.blks.length; i++) {
          b = m.blks[i];
          to.push({ at: b.out ? 0 : b.at, to: way === 'back' ? b.from : b.to });
          ns.push(b.at, to[i].to);
        }
        // a slot to go to holds a block of the run, or none
        for (i = 0; i < to.length; i++) if (!sl[to[i].to - 1].empty && !to.some(function (x) { return x.at === to[i].to; })) throw mvErr('slot');
        if (f.routing !== 'S') throw sayErr('경로(Routing)가 직렬 S로 읽히지 않음 (' + (f.routing == null ? '값 없음' : f.routing) + ')');
        if ((w = sceneWhy(c, f.fs, ns))) throw sayErr(w);
        for (i = 0; i < add.length; i++) for (n = 0; n < c.list.length; n++) add[i].st[c.list[n].n] = f.fs['Scene' + c.list[n].n + '_' + (add[i].at - 1 + c.base) + '_Mode'];
        if (!(st = ordSteps(to))) throw mvErr('slot');
        m.ops = st.map(function (x) { return x.out ? outOp(m.blks[x.i], x.n) : inOp(m.blks[x.i], x.n); });
      });
    });
    return true;
  }
  function ordSame(a, b) {
    for (var i = 0; i < 14; i++) if (!a[i] || !b[i] || !a[i].empty !== !b[i].empty || !a[i].unknown !== !b[i].unknown || (a[i].unknown ? a[i].name !== b[i].name : !a[i].empty && !kin(a[i].type, b[i].type))) return false;
    return true;
  }
  // the two ways of a stopped order in '확인할 것' (pendHtml)
  function ordWays() {
    var d = ' data-can="edit"' + (S.busy || !canDo('edit') ? ' disabled' : '') + '>';
    return '<div class="duo"><button type="button" class="ghost wide" data-a="ordback"' + d + '처음대로</button><button type="button" class="pri wide" data-a="ordrest"' + d + '이어서</button></div>' +
      '<p class="hint">이어서: 새 순서까지 · 처음대로: 옮기기 전 순서</p>';
  }
  function ordWay(way) {
    var o = MV.pend && MV.pend.ord;
    // the end draws the rows once more: the Scene to call again is strong again once nothing is left (agBtn)
    if (o) ordGo(o, way, function () { drawGrid(); if (!root.activeElement) dgFocus(o.l[0][way === 'back' ? 'from' : 'to']); }, function () { drawGrid(); });
  }
  ACT.ordrest = function () { ordWay('rest'); };
  ACT.ordback = function () { ordWay('back'); };
  // ---- the hand on it. A drag starts on the grip of a row (.hd, touch-action none) after DG_PX, or anywhere on the row (held
  // sideways: the column) once the finger has rested there for DG_REST, within DG_STILL: a tap still opens the block, a swipe still scrolls. It moves rows by transform only, and ends with the order as it was on a second finger, a pointercancel, a draw of
  // other rows, Escape or a hidden page. v0.34.2 (the owner's decision of 2027-01-01): a drop, an arrow key or 위로 · 아래로 starts the
  // run at once, without a question, a wait or a button; what the run itself asks of the unit before its first write stays (mvGo,
  // ordGo). The states (st):
  //   'run'   on its way: the rows stand in the wanted order, the ones not there yet are dim (.ing), 취소 stops it. The grips stay
  //           alive: a further drop joins (next), planned on the order this run will end with (dgThen). It starts when this run was
  //           read back as sent; several are one next run. 취소 takes the waiting one away first; a run that stops takes it along
  //   'btn'   it could not start, or stopped with nothing changed: the order stands, nothing was sent, 옮기기 starts it. Every other
  //           tap of the panel is held (LOCK). It ends by 취소, a tab, 리모컨 닫기, another chain or another Rig read
  //   'done'  되돌리기 after a run read back as sent, until this remote writes to the Rig again, a tab, another chain or Rig read
  var DG_PX = 8, DG_REST = 400, DG_STILL = 4, DG_EDGE = 56, DG_ROLL = 14;
  // d: the drag on the way. rk, base, fs: the Rig, the slots and the FootSwitch the order was made on. want, plan: the order (each
  // block by its slot in base) and ordPlan's answer. hand: the block moved last, key: by the keys (the focus stays on it). step: the block with 위로 · 아래로 open.
  // eat: until when the click after a drag is not a tap. cut: 취소 stopped the run. back: the way back on offer, undo: it runs.
  // next: the order that waits for the run's end ({ want as want, plan, hand }). fin: the run ended while a finger is on a row (its
  // answer, taken up at the lift). late: rows not drawn meanwhile. soon: the timer of a start that waits for a short write to end.
  // at: where the rows stood before the next draw, so that they go to their new places softly
  var DG = { st: '', d: null, rk: null, base: null, fs: null, now: [], want: null, plan: null, hand: 0, key: false, step: 0, eat: 0, cut: false, undo: false, back: null, next: null, fin: null, late: false, soon: 0, at: null };
  function dgOn() { return !!DG.plan && DG.st !== 'done'; }
  function dgWide() { return !!window.matchMedia && window.matchMedia('(orientation:landscape) and (max-height:500px)').matches; }
  // a line of the order: in the bottom line and, for a screen reader, in the live region; no result (the log does not get it)
  function dgSay(h, m) {
    going(h, m);
    S.tip = (h === '방금' ? '' : h + ' ') + m;
    el.st.textContent = S.tip + ' · ' + S.stBase;
  }
  function dgTo(n) {
    for (var l = DG.plan ? DG.plan.l : [], i = 0; i < l.length; i++) if (l[i].from === n) return l[i].to;
    return n;
  }
  function dgWord(x) { return x.name + ' ' + x.from + ' → ' + x.to + '번 칸'; }
  function dgNoise(l) {
    var k = l.map(function (x) { return kindOf(x.type); }), a = k.indexOf('amp') >= 0 ? '앰프' : k.indexOf('cab') >= 0 ? '캐비닛' : '';
    return a ? a + ' 포함 · 옮기는 동안 소리가 크게 바뀜' : '옮기는 동안 소리가 바뀜';
  }
  // the slot block n of base stands in at the very end: after the run on its way and the one that waits
  function dgEndTo(n) {
    var t = dgTo(n), l = DG.next ? DG.next.plan.l : [], i;
    for (i = 0; i < l.length; i++) if (l[i].from === t) return l[i].to;
    return t;
  }
  // the 14 slots as the run on its way will leave them
  function dgThen() {
    var l = [], i;
    for (i = 1; i <= 14; i++) l.push({ n: i, empty: true });
    DG.base.forEach(function (s) {
      var n = dgTo(s.n);
      if (!s.empty) l[n - 1] = { n: n, type: s.type, name: s.name, path: s.path, unknown: s.unknown };
    });
    return l;
  }
  // the plan of a wanted order (by the slots of base): on the unit's chain, or on what the run on its way will leave
  function dgPlan(want, hand) {
    return DG.st === 'run' ? ordPlan(dgThen(), want.map(dgTo), dgTo(hand)) : ordPlan(DG.base || S.slots, want, hand);
  }
  // what is on its way, and what waits for it
  function dgLine() {
    var l = DG.plan.l, x = DG.next && DG.next.plan.l[0];
    return dgWord(l[0]) + (x ? ' · 다음 ' + dgWord(x) : l.length > 1 ? ' · 블록 ' + l.length + '개' : '');
  }
  function dgHead() { return DG.undo ? '되돌리는 중' : '옮기는 중'; }
  // where the rows stand now, by name; the draw after it lets them go from there to their new places (dgSlide)
  function dgMark() {
    var l = el.cv ? el.cv.querySelectorAll('.r.b') : [], i, b;
    DG.at = {};
    for (i = 0; i < l.length; i++) { b = l[i].getBoundingClientRect(); DG.at[l[i].querySelector('b').textContent] = [b.left, b.top]; }
  }
  function dgSlide() {
    var at = DG.at, l = el.cv.querySelectorAll('.r.b'), m = [], i, b, a, x, y;
    DG.at = null;
    for (i = 0; i < l.length; i++) {
      a = at[l[i].querySelector('b').textContent];
      b = l[i].getBoundingClientRect();
      x = a ? a[0] - b.left : 0;
      y = a ? a[1] - b.top : 0;
      if (Math.abs(x) + Math.abs(y) > 1) m.push([l[i], x, y]);
    }
    m.forEach(function (o) { o[0].style.transition = 'none'; o[0].style.transform = 'translate(' + o[1] + 'px,' + o[2] + 'px)'; });
    if (m.length) el.cv.offsetWidth; // eslint-disable-line no-unused-expressions
    m.forEach(function (o) { o[0].style.transition = o[0].style.transform = ''; });
  }
  // the state changed: what the hand may press meanwhile, the rows and the dock
  function dgSet(st) {
    DG.st = st;
    if (st === 'btn') LOCK.set('새 순서 먼저 · 옮기기 또는 취소', ['grip', 'ordstep', 'ordgo', 'ordno', 'shut', 'tab', 'reload', 'todo', 'close']);
    else LOCK.off();
    drawGrid();
    dockDraw();
  }
  // no order any more; the rows are the unit's
  function dgOff() {
    var any = DG.st || DG.step;
    DG.want = DG.plan = DG.base = DG.fs = DG.rk = DG.back = DG.next = DG.fin = null;
    DG.hand = DG.step = 0;
    clearTimeout(DG.soon);
    DG.soon = 0;
    DG.cut = DG.undo = DG.key = false;
    if (any) dgSet('');
  }
  // tries: a short write of this remote is on the way (a cell, a value): it is over in a moment
  function dgRun(tries) {
    var o = { rk: DG.rk, sl: DG.base, l: DG.plan.l, w: DG.undo ? '되돌림: ' : '', also: dgAlso }, w = ordHeld() || (document.visibilityState === 'visible' ? '' : '화면이 가려짐'), n = tries || 0;
    DG.soon = 0;
    if (!S.shown) return dgOff();
    if (!w) {
      DG.fs = S.fs;
      if (DG.st !== 'run') dgSet('run');
      if (S.busy && !S.job && n < 60) {
        DG.soon = setTimeout(function () { dgRun(n + 1); }, 30);
        return going(dgHead(), dgLine());
      }
      if (ordGo(o, '', dgAfter, dgFell)) return;
      w = '지금 시작 못 함';
    }
    if (DG.undo) dgOff(); else dgSet('btn');
    dgSay('방금', w + ' · 보낸 것 없음');
  }
  function dgAlso() { return DG.next ? ' · 기다리던 순서 취소' : ''; }
  // read back as sent: the order that waits starts, else the way back is on offer. Not as sent: '확인할 것' has it, and nothing starts
  function dgAfter(c) {
    var x = DG.next, o, n, up, undo = DG.undo, key = DG.key, a, v, p;
    // a finger is on a row: what it is about to do belongs to this order
    if (DG.d) { DG.fin = c; return; }
    DG.fin = null;
    up = DG.step && dgTo(DG.step);
    if (c.ok && x) {
      v = dgThen();
      n = dgTo(x.hand);
      x = x.want.map(dgTo);
      o = DG.rk;
      a = sameRig(S.rigs, o) && ordSame(S.slots, v) && canDo('edit');
      DG.next = null;
      DG.undo = false;
      if (a) {
        DG.base = S.slots.slice();
        DG.want = x;
        DG.hand = n;
        DG.step = up;
        DG.plan = null;
        p = ordPlan(DG.base, x, n);
        if (!p.why && p.l.length) {
          DG.plan = p;
          return dgRun();
        }
      }
      dgOff();
      return dgSay('방금', (a ? p.why || '새 순서 없음' : '기기 순서 바뀜') + ' · 기다리던 순서 취소');
    }
    o = dgBack(DG.rk, DG.plan.l);
    n = dgTo(DG.hand);
    dgOff();
    DG.step = up;
    if (c.ok && !undo) dgOffer(o);
    else if (up) drawGrid();
    a = root.activeElement;
    if (key && n && !(a && a.getAttribute('data-a') === 'ordstep')) dgFocus(n);
  }
  // the order l back, as a run from the slots read now
  function dgBack(rk, l) {
    return { rk: rk, sl: S.slots.slice(), l: l.map(function (x) { var s = S.slots[x.to - 1] || x; return { type: s.type || x.type, name: s.name || x.name, from: x.to, to: x.from, mate: x.mate }; }) };
  }
  function dgOffer(o) {
    DG.back = o;
    dgSet('done');
  }
  // this remote writes to the Rig again: the way back is not that of the last change any more (a Scene called is no change)
  function dgWrote(k) { if (DG.st === 'done' && !/^SceneActive/.test(k)) Promise.resolve().then(function () { if (DG.st === 'done') dgOff(); }); }
  ['put', 'fs'].forEach(function (k) {
    api[k] = (function (f) { return function (p, o) { dgWrote(Object.keys((k === 'fs' ? p : o) || {})[0] || ''); return f(p, o); }; })(api[k]);
  });
  // stopped: with blocks to put back the rows are the unit's ('확인할 것'); with nothing sent the order still stands, unless
  // 취소 stopped it
  function dgFell(left) {
    if (DG.d) dgEnd(false);
    DG.next = null;
    if (left || DG.cut || DG.undo || !DG.plan || ordHeld() || !sameRig(S.rigs, DG.rk) || !ordSame(S.slots, DG.base) || !canDo('edit')) {
      dgOff();
      if (MV.pend && !root.activeElement) todoSee();
      return;
    }
    dgSet('btn');
  }
  // the wanted order after a drop or a step: want, the block moved (its slot in base). It starts at once, or joins the run on its way
  function dgWant(want, hand) {
    var run = DG.st === 'run', p = run && DG.cut ? { why: '멈추는 중' } : dgPlan(want, hand), had = !!DG.plan, n;
    if (p.why) { dgSay('방금', p.why); return false; }
    if (run) {
      DG.next = p.l.length ? { want: want, plan: p, hand: hand } : null;
      drawGrid();
      dockDraw();
      dgSay(dgHead(), dgLine());
      return true;
    }
    if (!p.l.length) {
      n = DG.key && hand;
      dgOff();
      if (n) dgFocus(n);
      if (had) dgSay('방금', '새 순서 없음 · 보낸 것 없음');
      return had;
    }
    if (!had) { DG.back = null; DG.base = S.slots.slice(); DG.rk = rigKey(S.rigs); }
    DG.want = want;
    DG.plan = p;
    DG.hand = hand;
    dgRun();
    return true;
  }
  function dgList() { return DG.next ? DG.next.want : DG.want || ordOf(S.slots); }
  function ordOf(sl) { return sl.filter(function (s) { return !s.empty; }).map(function (s) { return s.n; }); }
  // one place to the front (v -1) or back (1): 위로 · 아래로, the arrow keys on a grip
  function dgStep(n, v) {
    var w = dgList().slice(), i = w.indexOf(n);
    if ((S.job && DG.st !== 'run') || !canDo('edit') || i < 0 || i + v < 0 || i + v >= w.length) return;
    w.splice(i + v, 0, w.splice(i, 1)[0]);
    DG.key = true;
    dgMark();
    dgWant(w, n);
  }
  function dgFocus(n) { if (el.cv) fGo(el.cv.querySelector('.hd[data-v="' + n + '"]')); }
  // ---- the drag
  function dgDown(ev) {
    var t = ev.target, g = t.closest && t.closest('.hd[data-a="grip"]'), w = !g && t.closest && !t.closest('.ordstep') && t.closest('.r.b'), n, s;
    DG.eat = 0;
    // a second finger ends it; the same one down again: its lift was lost (a mouse outside the window)
    if (DG.d) { s = DG.d.id; dgEnd(false); if (ev.pointerId !== s) return; }
    // the row's own grip says which block it is (none while 고르기 is on)
    if (w) g = w.querySelector('.hd[data-a="grip"]');
    if (!g || !ev.isPrimary || ev.button > 0 || S.sheet || !canDo('edit') || (S.job && DG.st !== 'run') || DG.cut) return;
    n = +g.getAttribute('data-v');
    s = (DG.base || S.slots)[n - 1];
    DG.d = { id: ev.pointerId, n: n, rk: rigKey(S.rigs), no: ordLock(s, DG.base || S.slots), x: ev.clientX, y: ev.clientY, px: ev.clientX, py: ev.clientY, on: false, tm: w ? setTimeout(dgRest, DG_REST) : 0 };
    dgHear(true);
  }
  // the finger has rested on a row: it is in the hand; the click its lift may end with is no tap
  function dgRest() {
    var d = DG.d;
    if (!d || d.on) return;
    d.tm = 0;
    DG.eat = Date.now() + 60000;
    if (d.no) { DG.d = null; return dgSay('방금', d.no + ' · 옮기지 않음'); }
    dgLift(d);
    dgPlace(d);
  }
  // the moves, lifts and cancels of the finger, wherever it is
  function dgHear(on) {
    ['pointermove', 'pointerup', 'pointercancel'].forEach(function (k) { window[on ? 'addEventListener' : 'removeEventListener'](k, dgPoint, true); });
  }
  function dgPoint(ev) {
    var d = DG.d, id = ev.pointerId, up = ev.type !== 'pointermove', ok = ev.type === 'pointerup';
    if (d && id === d.id) {
      d.px = ev.clientX;
      d.py = ev.clientY;
      if (!up) dgMove(d);
      // a mouse's click comes in the same task as its lift, before dgEnd below
      else if (d.on) DG.eat = Date.now() + 500;
    }
    // the rows are drawn anew by a drop: once the touch has ended on the one it began on
    if (up) setTimeout(function () {
      if (d && DG.d === d && id === d.id) dgEnd(ok);
      if (!DG.d) dgHear(false);
    }, 0);
  }
  function dgMove(d) {
    var far;
    if (!d.on) {
      far = Math.sqrt(Math.pow(d.px - d.x, 2) + Math.pow(d.py - d.y, 2));
      // on its way before it rested, however slowly: the list scrolls
      if (d.tm && far > DG_STILL) return dgEnd(false);
      if (far < DG_PX) return;
      if (d.no) { DG.d = null; return dgSay('방금', d.no + ' · 옮기지 않음'); }
      dgLift(d);
    }
    dgPlace(d);
  }
  // the rows between IN and the last block (free slots too) with their places along the cable, once: only transforms from here
  function dgLift(d) {
    var o = el.cv.getBoundingClientRect(), l = el.cv.querySelectorAll('.r.b,.r.gap'), i, r, h;
    d.on = true;
    d.w = dgWide();
    d.pane = d.w ? el.cv : el.scr;
    d.max = d.w ? d.pane.scrollWidth - d.pane.clientWidth : d.pane.scrollHeight - d.pane.clientHeight;
    d.last = el.last.innerHTML;
    d.items = [];
    DG.step = 0;
    r = el.cv.querySelector('.ordstep');
    if (r) r.parentNode.removeChild(r);
    for (i = 0; i < l.length; i++) {
      r = l[i].getBoundingClientRect();
      h = l[i].querySelector('.hd');
      d.items.push({ e: l[i], n: h ? +h.getAttribute('data-v') : 0, a: d.w ? r.left - o.left + d.pane.scrollLeft : r.top - o.top, s: d.w ? r.width : r.height });
      if (d.items[i].n === d.n) d.k = d.j = i;
    }
    r = d.items[d.k];
    d.off = (d.w ? d.x - o.left + d.pane.scrollLeft : d.y - o.top) - r.a;
    r.e.classList.add('lift');
    d.raf = requestAnimationFrame(dgRoll);
    dgPair(d);
  }
  // a pair of which one reads as a new block: the other one cannot go ([T3] pairNo). Read when a row is lifted, so that the reason is there
  // before the drop; only once the values of a new block are known. The run looks itself before its first write
  function dgPair(d) {
    var sl = S.slots, l = [];
    DG.no = null;
    sl.forEach(function (s) { if (!s.empty && !s.unknown && s.path && S.nw && S.nw[pairOf(s.type)] && mateOf(s, sl)) l.push(s); });
    if (l.length) Promise.all(l.map(valuesOf)).then(function (v) {
      var no = { sl: sl };
      l.forEach(function (s, i) {
        var n = mateOf(s, sl), j = l.indexOf(sl[n - 1]);
        if (j >= 0 && isNew(s.type, v[j].v) && !isNew(s.type, v[i].v, true)) no[s.n] = pairNo(s.name, sl[n - 1].name);
      });
      DG.no = no;
      if (DG.d === d && d.j !== d.k) dgHint(d);
    }, function () { /* the run looks itself */ });
  }
  // the row under the finger, inside the list and the pane; the rows it passed slide by its size
  function dgPlace(d) {
    var o = el.cv.getBoundingClientRect(), v = dgPane(d), l = d.items, r = l[d.k], e = l[l.length - 1], z = d.w ? o.left - d.pane.scrollLeft : o.top, p = (d.w ? d.px : d.py) - z - d.off, i, j = d.k;
    p = Math.max(l[0].a, v.a - z, Math.min(p, e.a + e.s - r.s, v.b - z - r.s));
    // a row is passed when the edge of the one in the hand goes over its middle
    for (i = l.length - 1; i >= 0; i--) if (i < d.k ? p < l[i].a + l[i].s / 2 : i > j && p + r.s > l[i].a + l[i].s / 2) j = i;
    r.e.style.transform = 'translate' + (d.w ? 'X' : 'Y') + '(' + (p - r.a) + 'px)';
    if (j === d.j) return;
    d.j = j;
    for (i = 0; i < l.length; i++) if (i !== d.k) l[i].e.style.transform = i >= j && i < d.k ? 'translate' + (d.w ? 'X' : 'Y') + '(' + r.s + 'px)' : i > d.k && i <= j ? 'translate' + (d.w ? 'X' : 'Y') + '(' + -r.s + 'px)' : '';
    dgHint(d);
  }
  function dgWantOf(d) {
    var l = d.items.slice();
    l.splice(d.j, 0, l.splice(d.k, 1)[0]);
    return l.filter(function (x) { return x.n; }).map(function (x) { return x.n; });
  }
  // what a drop here does, before it
  function dgHint(d) {
    var b = DG.base || S.slots, p = dgPlan(dgWantOf(d), d.n), t = DG.st === 'run' ? dgTo(d.n) : d.n, x = p.l[0], i;
    for (i = 0; i < p.l.length; i++) if (p.l[i].from === t) x = p.l[i];
    going('옮기기', p.why || (x ? dgWord(x) + (DG.st === 'run' ? ' · 지금 것 다음에' : ' · 보낸 것 없음') : b[d.n - 1].name + ' ' + t + '번 칸 그대로'));
  }
  // what of the pane shows rows: under the head row, which stays on top of them
  function dgPane(d) {
    var r = d.pane.getBoundingClientRect(), h = el.sc.hidden || d.w ? 0 : el.sc.getBoundingClientRect().bottom;
    return d.w ? { a: r.left, b: r.right } : { a: Math.max(r.top, h), b: r.bottom };
  }
  // near an end of the pane it scrolls under the row, once the finger went that way
  function dgRoll() {
    var d = DG.d, v, p, q, k, t;
    if (!d || !d.on) return;
    v = dgPane(d);
    p = d.w ? d.px : d.py;
    q = d.w ? d.x : d.y;
    k = p < v.a + DG_EDGE && p < q ? (p - v.a - DG_EDGE) / DG_EDGE : p > v.b - DG_EDGE && p > q ? (p - v.b + DG_EDGE) / DG_EDGE : 0;
    if (k) {
      t = d.w ? 'scrollLeft' : 'scrollTop';
      k = Math.max(-1, Math.min(1, k));
      // slow where the edge begins, so a row near it can still be aimed at
      d.pane[t] = Math.max(0, Math.min(d.max, d.pane[t] + DG_ROLL * k * Math.abs(k)));
      dgPlace(d);
    }
    d.raf = requestAnimationFrame(dgRoll);
  }
  // the drag is over: drop, or everything as it was
  function dgEnd(drop) {
    var d = DG.d, c, i, other;
    DG.d = null;
    if (!d) return;
    // another Rig was read while the row was in the hand (with the same blocks: other rows end the drag by themselves)
    other = drop && !sameRig(S.rigs, d.rk);
    if (other) drop = false;
    clearTimeout(d.tm);
    if (d.on) {
      cancelAnimationFrame(d.raf);
      DG.eat = Date.now() + 500;
      if (drop && d.j !== d.k) dgMark();
      for (i = 0; i < d.items.length; i++) d.items[i].e.style.transform = '';
      d.items[d.k].e.classList.remove('lift');
      el.last.innerHTML = d.last;
      if (other) dgSay('방금', '기기의 Rig가 바뀜 · 보낸 것 없음');
      if (drop && d.j !== d.k) {
        DG.key = false;
        dgWant(dgWantOf(d), d.n);
        DG.at = null;
      }
    }
    // what came while the finger was on a row: the rows as they are now, and the end of the run
    if (DG.late) { DG.late = false; drawGrid(); }
    if ((c = DG.fin)) dgAfter(c);
  }
  // the page hidden or left: the drag ends
  function dgBlur() { dgEnd(false); }
  function dgKeys(ev) {
    var g = ev.target.closest && ev.target.closest('.hd[data-a="grip"]'), w = dgWide(), v = ev.key === (w ? 'ArrowLeft' : 'ArrowUp') ? -1 : ev.key === (w ? 'ArrowRight' : 'ArrowDown') ? 1 : 0;
    if (ev.key === 'Escape' && DG.d) { ev.preventDefault(); return dgEnd(false); }
    if (!g || !v || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    ev.preventDefault();
    if (ordLock((DG.base || S.slots)[g.getAttribute('data-v') - 1], DG.base || S.slots)) return ACT.grip(g);
    dgStep(+g.getAttribute('data-v'), v);
  }
  mount = (function (f) {
    return function () {
      if (host) return;
      f();
      root.addEventListener('pointerdown', dgDown, true);
      root.addEventListener('keydown', dgKeys, true);
      // a row in the hand: the list does not scroll with it, no menu of the browser over it
      el.cv.addEventListener('touchmove', function (ev) { if (DG.d && DG.d.on && ev.cancelable) ev.preventDefault(); }, { passive: false });
      el.cv.addEventListener('contextmenu', function (ev) { if (DG.d || Date.now() < DG.eat) ev.preventDefault(); });
      document.addEventListener('keydown', function (ev) { if (DG.d && !root.activeElement) dgKeys(ev); });
      // the click a drag ends with is no tap (before every listener of the panel)
      window.addEventListener('click', function (ev) {
        if (Date.now() < DG.eat && ev.composedPath && ev.composedPath().indexOf(el.cv) >= 0) { DG.eat = 0; ev.stopPropagation(); ev.preventDefault(); }
      }, true);
      window.addEventListener('blur', dgBlur);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') dgBlur(); });
    };
  })(mount);
  // other rows are drawn (a read): the drag ends first
  cvPut = (function (f) {
    return function (id, box, h) {
      var a = id === 'cv' && root.activeElement, k = a && el.cv.contains(a) && /^(grip|ordstep)$/.test(a.getAttribute('data-a')) ? '[data-a="' + a.getAttribute('data-a') + '"][data-v="' + a.getAttribute('data-v') + '"]' : '';
      if (id === 'cv' && DG.d && CV.h.cv !== h) {
        // the run's own draws wait for the finger to leave the row; rows that changed otherwise end the drag
        if (DG.st === 'run') { DG.late = true; return; }
        dgEnd(false);
      }
      f(id, box, h);
      if (id === 'cv' && DG.at) dgSlide();
      // a grip or 위로 · 아래로 that had the focus has it in the rows drawn anew
      if (k && !root.activeElement) fGo(el.cv.querySelector(k));
    };
  })(cvPut);
  // while the run is on its way the rows are drawn from the chain and the Scene states they had; now: the chain as it is
  cvHtml = (function (f) {
    return function () {
      var a = S.fs, b = S.slots, h;
      if (DG.st !== 'run' || !DG.fs) return f();
      DG.now = b;
      S.fs = DG.fs;
      S.slots = DG.base;
      try { h = f(); } finally { S.fs = a; S.slots = b; }
      return h;
    };
  })(cvHtml);
  ndList = (function (f) { return function () { return DG.st === 'run' ? [] : f(); }; })(ndList);
  cvShow = (function (f) { return function () { if (DG.st !== 'run') f(); }; })(cvShow);
  VIEW.cvOrder = function () {
    var l = [], i;
    if (!dgOn()) return null;
    for (i = 1; i <= 14; i++) l.push({ n: i, empty: true });
    for (i = 0; i < DG.base.length; i++) if (!DG.base[i].empty) l[dgEndTo(i + 1) - 1] = DG.base[i];
    return l;
  };
  VIEW.cvKind = function (s) { var t = dgOn() ? dgEndTo(s.n) : s.n; return t === s.n ? s.n + ' ' + kindName(kindOf(s.type)) : s.n + ' → ' + t + '번 칸'; };
  VIEW.rowCls = function (s) {
    var t = dgOn() ? dgEndTo(s.n) : s.n, x = DG.st === 'run' && DG.now[t - 1];
    return (t === s.n ? '' : ' mvd') + (x && !kin(x.type, s.type) ? ' ing' : '');
  };
  // dk: held sideways the dock's line stands in the place of the Scene now
  VIEW.frrCls = function () { return DG.st === 'btn' ? 'ordp dk' : DG.st === 'run' ? 'ordr' : DG.step && dgWide() && !DG.st ? 'dk' : ''; };
  // the grip at the end of a row (a lock where the block has to stay), and 위로 · 아래로 under the row whose grip was tapped
  VIEW.rowTail = function (s) {
    var b = DG.base || S.slots, no = canDo('edit') ? ordLock(s, b) : '';
    if (!canDo('edit')) return '';
    return '<button type="button" class="hd' + (no ? ' no' : '') + '" data-a="grip" data-v="' + s.n + '" aria-label="' + esc(no ? no + ' · 옮기지 않음' : s.name + ' 옮기기' + (dgOn() && dgEndTo(s.n) !== s.n ? ' · 새 순서 ' + dgEndTo(s.n) + '번 칸' : '')) +
      '"' + (no ? '' : ' aria-expanded="' + (DG.step === s.n) + '"') + '>' + sg(no ? 'lock' : 'grip', no ? 18 : 22) + '</button>' + (DG.step === s.n && !dgWide() ? '<div class="ordstep">' + dgSteps(s) + '</div>' : '');
  };
  function dgSteps(s) {
    var l = dgList(), i = l.indexOf(s.n), w = dgWide() ? ['앞으로', '뒤로'] : ['위로', '아래로'];
    return [-1, 1].map(function (v, k) {
      return '<button type="button" class="ghost" data-a="ordstep" data-v="' + v + '"' + (i + v < 0 || i + v >= l.length ? ' disabled' : '') + ' aria-label="' + esc(s.name + ' ' + w[k]) + '">' + w[k] + '</button>';
    }).join('');
  }
  ACT.grip = function (t) {
    var n = +t.getAttribute('data-v'), b = DG.base || S.slots, no = ordLock(b[n - 1], b);
    if (no) return dgSay('방금', no + ' · 옮기지 않음');
    if (!canDo('edit')) return;
    DG.step = DG.step === n ? 0 : n;
    drawGrid();
    dgFocus(n);
    t = el.cv.querySelector('.ordstep');
    if (t) t.scrollIntoView({ block: 'nearest' });
  };
  ACT.ordstep = function (t) {
    var v = +t.getAttribute('data-v'), n = DG.step, b;
    dgStep(n, v);
    b = root.querySelector('[data-a="ordstep"][data-v="' + v + '"]');
    if (b && !b.disabled) fGo(b);
  };
  ACT.ordno = function () {
    var n;
    if (DG.st === 'run') {
      // the one that waits first: nothing of it was sent
      if (DG.next) {
        dgMark();
        DG.next = null;
        drawGrid();
        DG.at = null;
        return dgSay(dgHead(), dgLine() + ' · 다음 순서 취소');
      }
      if (!DG.soon) {
        if (DG.cut || S.jobEnd) return;
        DG.cut = true;
        return ACT.halt();
      }
    }
    if (!dgOn()) return;
    n = DG.hand;
    dgMark();
    dgOff();
    DG.at = null;
    dgSay('방금', '새 순서 취소 · 보낸 것 없음');
    dgFocus(n);
  };
  ACT.ordgo = function (t) {
    if (DG.st !== 'btn') return;
    DG.key = root.activeElement === t;
    dgRun();
  };
  // 되돌리기: the way back as a run of its own; nothing is on offer after it
  ACT.ordundo = function (t) {
    var o = DG.back, w = ordHeld(), key = root.activeElement === t;
    if (DG.st !== 'done' || !o || S.busy) return;
    dgOff();
    if (w) return dgSay('방금', w);
    DG.rk = o.rk;
    DG.base = o.sl;
    DG.plan = { l: o.l, sec: 0 };
    DG.want = ordOf(o.sl).sort(function (a, b) { return dgTo(a) - dgTo(b); });
    DG.undo = true;
    DG.key = key;
    DG.hand = o.l[0].from;
    dgMark();
    dgRun();
    DG.at = null;
  };
  // the question before 사이에 넣기 and 하나 더, the first time on a page (the order asks nothing since v0.34.2).
  // o: { t the title, at the line under it, sec and note over the button, w its word, go what it does, off what 닫기 does }. The yes turns
  // MV.on on for this page, never stored. rk: the Rig it was asked on; another one read under it ends it
  var GATE = null;
  function gateAsk(o) {
    GATE = o;
    o.rk = rigKey(S.rigs);
    S.sel = S.view = 0;
    S.cur = S.chk = null;
    S.seq++;
    sheet('gate', o.t + ' 확인');
    el.sh.scrollTop = 0;
    headPut({ s: esc(o.at), t: esc(o.t), x: '<i class="try">시험 기능</i>' });
    el.pn.innerHTML = '<p class="gt1">기기에서 확인 전<br>TST Rig에서만</p>' +
      '<p class="gw">' + sg('warn', 20) + '<span>토글 스위치 · 페달 배정은 옮긴 뒤 기기에서 확인</span></p>' +
      '<p class="gs">블록을 빼고 새 칸에 다시 넣음 · 값과 Scene 배정은 다시 써서 비교 · 저장 전에는 Rig를 다시 부르면 처음 상태' + esc(holdWarn()) + '</p>' +
      '<p class="gs">이 페이지에서 사이에 넣기 · 하나 더 열림 · 페이지를 다시 열면 닫힘</p>' +
      '<p class="gtm">' + (o.sec ? '<b>약 ' + o.sec + '초</b> · ' : '') + esc(o.note) + '</p><button type="button" class="pri wide" data-a="gatego" data-can="edit">' + esc(o.w) + '</button>';
  }
  ACT.gatego = function () {
    var o = GATE;
    if (!o || S.sheet !== 'gate' || S.busy || !canDo('edit')) return;
    GATE = null;
    MV.on = true;
    shut();
    o.go();
  };
  shut = (function (f) {
    return function () {
      var o = S.sheet === 'gate' ? GATE : null, r = f();
      GATE = null;
      if (o && o.off) o.off();
      return r;
    };
  })(shut);
  redraw = (function (f) {
    return function () {
      if (S.sheet !== 'gate') return f();
      if (GATE && sameRig(S.rigs, GATE.rk)) return canDo('edit') ? undefined : shut();
      GATE = null;
      shut();
      dgSay('방금', '기기의 Rig가 바뀜 · 보낸 것 없음');
    };
  })(redraw);
  // the dock: 취소 while the run is on its way and 되돌리기 after it, one button beside the bottom line (nothing of the screen moves for
  // them, the tabs stay); an order that stands has the bar with 옮기기
  VIEW.dock = function () {
    var p = DG.plan, s = DG.step && dgWide() ? dgList().indexOf(DG.step) >= 0 && (DG.base || S.slots)[DG.step - 1] : null, x = s ? dgSteps(s) : '';
    if (DG.st === 'run') return '<button type="button" class="ghost" data-a="ordno"' + (DG.cut ? ' disabled' : '') + '>취소</button>';
    if (DG.st === 'btn') return '<div class="dkh"><b>새 순서 · 블록 ' + p.l.length + '개 · 약 ' + p.sec + '초</b><small>' + esc(dgNoise(p.l)) + ' · 보낸 것 없음</small></div><div class="duo">' + x + '<button type="button" class="ghost" data-a="ordno">취소</button><button type="button" class="pri" data-a="ordgo" data-can="edit">옮기기</button></div>';
    if (DG.st === 'done') return x + '<button type="button" class="ghost" data-a="ordundo" data-can="edit"' + (S.busy ? ' disabled' : '') + '>되돌리기</button>';
    return x && S.tab === 'edit' ? '<div class="dkh"><b>' + esc(s.name) + '</b><small>' + s.n + '번 칸</small></div><div class="duo">' + x + '</div>' : '';
  };
  dockDraw = (function (f) { return function () { f(); if (el.dk && (DG.st === 'run' || DG.st === 'done') && !el.dk.hidden) el.dk.parentNode.className = 'dock sd'; }; })(dockDraw);
  // the panel of the run: a line a block and the values after them
  mvSay = (function (f) {
    return function (m) {
      var o = m.ord, t = Date.now();
      if (o && RUN && !(S.halt && !S.jobEnd)) {
        m.t0 = m.t0 || t;
        RUN.left = '약 ' + Math.max(1, Math.ceil(ordTime(o.l.length, 0) - (t - m.t0) / 1000)) + '초 남음';
        RUN.lines = o.l.map(function (x) {
          var b = null, i, to = m.back ? x.from : x.to, s;
          for (i = 0; i < m.blks.length; i++) if (m.blks[i].type === x.type) b = m.blks[i];
          s = b && !b.out && b.at === to ? 'd' : b && (b.out || m.op && m.op.b === b) ? 'g' : '';
          return { w: x.name + ' ' + (m.back ? x.to + ' → ' + x.from : x.from + ' → ' + x.to) + '번 칸', s: s };
        });
        RUN.lines.push({ w: '값 · Scene 배정 비교', s: RUN.lines.every(function (l) { return l.s === 'd'; }) ? 'g' : '' });
      }
      f(m);
      // the bottom line of a drop says the move, not its steps (the live region and the log of the unit have those)
      if (o && DG.st === 'run' && !S.halt) going(dgHead(), dgLine());
    };
  })(mvSay);
  modeEnd = (function (f) {
    return function (why) {
      f(why);
      // 되돌리기 stays under a sheet too
      if (DG.st === 'run' || (why === 'sheet' && DG.st === 'done')) return;
      if (why === 'read') {
        if (DG.st === 'done' ? sameRig(S.rigs, DG.back.rk) && ordSame(S.slots, DG.back.sl) : !DG.plan) return;
        if (DG.st !== 'done' && sameRig(S.rigs, DG.rk) && ordSame(S.slots, DG.base) && canDo('edit')) return;
      }
      if (DG.d) dgEnd(false);
      if (!DG.st && !DG.step) return;
      if (!dgOn()) return dgOff();
      why = why === 'read' ? (sameRig(S.rigs, DG.rk) ? '기기 순서 바뀜' : '기기의 Rig가 바뀜') + ' · ' : '';
      dgOff();
      dgSay('방금', why + '새 순서 취소 · 보낸 것 없음');
    };
  })(modeEnd);
  // ---- [DG] end

  // ---- [SL] 고르기: several blocks and several Scenes at once
  // sources/remote_v0330/plan.md part 1 section 5. 고르기 in the bar turns the grips into ticks and the Scene heads into toggles; the
  // dock has the tray. No new kind of write: 켬 · 끔 · 그대로 and 고른 Scene에서만 켬 are one sceneBatch over the picked slots, 빼기 is
  // chainSet once a block, the last slot first, on the Rig and the blocks of the press alone. The mode ends by 끝, a tab, a
  // sheet, 리모컨 닫기 or a read with another chain; while a run of its own is on the way the hand is held (LOCK) and it stays.
  // SL: on, sl the slots and rk the Rig it began on, b the picked blocks (by slot), s the picked Scenes (by switch), run, fo the
  // button of the tray pressed last
  var SL = { on: false, sl: null, rk: null, b: {}, s: {}, run: false, fo: '' };
  function slB() { return S.slots.filter(function (s) { return !s.empty && !s.unknown && SL.b[s.n]; }); }
  function slS() { return (S.scn ? S.scn.list : []).filter(function (x) { return SL.s[x.n]; }); }
  function slDraw() { drawGrid(); dockDraw(); }
  // the picked names in the tray: with more than four the first three and how many more, so the rows keep their room
  function slNames(l) { return l.slice(0, l.length > 4 ? 3 : 4).map(function (x) { return x.name; }).join(' · ') + (l.length > 4 ? ' 외 ' + (l.length - 3) + '개' : ''); }
  function slOff() {
    var was = SL.on;
    SL.on = SL.run = false;
    SL.b = {};
    SL.s = {};
    SL.sl = null;
    if (was) slDraw();
  }
  ACT.sel = function () {
    var x = S.scn && sceneBy(S.scn.cur);
    if (SL.on || S.busy || S.job || S.tab !== 'edit' || !canDo('edit')) return;
    if (S.sheet) shut();
    dgOff();
    scopeOff();
    CV.pick = false;
    SL.on = true;
    SL.sl = S.slots.slice();
    SL.rk = rigKey(S.rigs);
    if (x) SL.s[x.n] = true;
    slDraw();
    fGo(el.bh.querySelector('[data-a="seldone"]'));
  };
  ACT.seldone = function () {
    if (SL.run) return;
    slOff();
    fGo(root.querySelector('.bar [data-a="sel"]'));
  };
  ACT.selall = function () {
    var l = S.slots.filter(function (s) { return !s.empty && !s.unknown; }), all = slB().length === l.length, i;
    if (SL.run) return;
    SL.b = {};
    for (i = 0; !all && i < l.length; i++) SL.b[l[i].n] = true;
    slDraw();
    fGo(el.bh.querySelector('[data-a="selall"]'));
  };
  function slRow(n) {
    var s = S.slots[n - 1], a = root.activeElement, h = !!a && a.getAttribute('data-a') === 'selrow';
    if (SL.run || !s || s.empty || s.unknown) return;
    if (SL.b[n]) delete SL.b[n]; else SL.b[n] = true;
    slDraw();
    if (h) fGo(el.cv.querySelector('.tk[data-v="' + n + '"]'));
  }
  ACT.selrow = function (t) { slRow(+t.getAttribute('data-v')); };
  // while picking a row is its tick, a Scene head a toggle, a cell of what is picked nothing (the tray sets it)
  ACT.slot = (function (f) {
    return function (t, ev) {
      var n = +t.getAttribute('data-slot'), s = S.slots[n - 1];
      if (!SL.on || (s && s.empty)) return f(t, ev);
      slRow(n);
    };
  })(ACT.slot);
  ACT.scene = (function (f) {
    return function (t, ev) {
      var n = +t.getAttribute('data-scene'), h = root.activeElement === t;
      if (!SL.on) return f(t, ev);
      if (SL.run) return;
      if (SL.s[n]) delete SL.s[n]; else SL.s[n] = true;
      slDraw();
      if (h) fGo(el.sc.querySelector('[data-scene="' + n + '"]'));
    };
  })(ACT.scene);
  ACT.cell = (function (f) {
    return function (t, ev) {
      var p = String(t.getAttribute('data-cell')).split(':');
      if (SL.on && SL.s[p[0]] && SL.b[p[1]]) return;
      return f(t, ev);
    };
  })(ACT.cell);
  VIEW.rowTail = (function (f) {
    return function (s) {
      if (!SL.on) return f(s);
      return s.unknown ? '<span></span>' : '<button type="button" class="hd tk" data-a="selrow" data-v="' + s.n + '" aria-pressed="' + !!SL.b[s.n] + '" aria-label="' + esc(s.name + ' 고르기') + '"></button>';
    };
  })(VIEW.rowTail);
  VIEW.rowCls = (function (f) { return function (s) { return SL.on ? (SL.b[s.n] ? ' pk' : '') : f(s); }; })(VIEW.rowCls);
  VIEW.cellCls = function (x, s) { return SL.on && SL.s[x.n] && SL.b[s.n] ? ' x' : ''; };
  VIEW.headCls = function (x) { return SL.on && SL.s[x.n] ? ' pk' : ''; };
  VIEW.frrCls = (function (f) { return function () { return SL.on ? 'sel dk' : f(); }; })(VIEW.frrCls);
  // a screen reader meets one control a row, the tick
  cvHtml = (function (f) {
    return function () {
      var h = f();
      return SL.on ? h.replace(/<button type="button" class="cvr/g, '<button type="button" aria-hidden="true" tabindex="-1" class="cvr') : h;
    };
  })(cvHtml);
  drawGrid = (function (f) {
    return function () {
      var l, i, r = f();
      for (i = 0, l = SL.on && el.sc ? el.sc.querySelectorAll('[data-scene]') : []; i < l.length; i++) l[i].setAttribute('aria-pressed', String(!!SL.s[l[i].getAttribute('data-scene')]));
      return r;
    };
  })(drawGrid);
  VIEW.barHead = function () { return SL.on ? '<button type="button" class="tx" data-a="selall">모두</button><button type="button" class="tx slx" data-a="seldone">끝</button>' : ''; };
  VIEW.dock = (function (f) {
    return function () {
      var b, s, d, e;
      if (!SL.on) return f();
      if (S.job) return '';
      b = slB();
      s = slS();
      d = !b.length || S.busy ? ' disabled' : '';
      e = !s.length ? ' disabled' : d;
      return '<div class="dkh"><b>' + (b.length ? '블록 ' + b.length + ' · Scene ' + s.length : '고른 블록 없음') + '</b><small>' + (b.length ? esc(slNames(b) + ' → ' + (s.map(function (x) { return x.short; }).join(' · ') || '고른 Scene 없음')) : '블록 오른쪽 동그라미와 Scene 이름으로 고르기') + '</small></div>' +
        '<div class="seg tray" role="group" aria-label="고른 Scene에 저장">' + [[1, '켬'], [2, '끔'], [0, '그대로']].map(function (x) { return '<button type="button" data-a="selset" data-v="' + x[0] + '" data-can="edit"' + e + '><i class="mk m' + x[0] + '"></i>' + x[1] + '</button>'; }).join('') + '</div>' +
        '<div class="duo pk"><button type="button" class="ghost" data-a="selonly" data-can="edit"' + e + '>고른 Scene에서만 켬</button><button type="button" class="dg" data-a="selrm" data-can="edit"' + d + '>빼기</button></div>';
    };
  })(VIEW.dock);
  // sync turns every button drawn with data-can on again: what has nothing to work on stays off
  sync = (function (f) {
    return function () {
      var b = slB().length, s = slS().length, r = f();
      if (SL.on && el.dk) [].forEach.call(el.dk.querySelectorAll('[data-a="selset"],[data-a="selonly"],[data-a="selrm"]'), function (t) { if (!b || (!s && t.getAttribute('data-a') !== 'selrm')) t.disabled = true; });
      return r;
    };
  })(sync);
  // the hand is held from the press to the last result
  function slHold() {
    var a = root.activeElement;
    SL.fo = a && el.dk.contains(a) ? '[data-a="' + a.getAttribute('data-a') + '"]' + (a.getAttribute('data-v') ? '[data-v="' + a.getAttribute('data-v') + '"]' : '') : '';
    SL.run = true;
    LOCK.set('고른 블록 처리 중', []);
  }
  // the tray went for the run and took the focus with it: it comes back to the button pressed, or to 끝. A remote closed
  // meanwhile, another Rig or one that only reads: the picks go
  function slFree() {
    var t;
    SL.run = false;
    LOCK.off();
    if (!SL.on) return;
    if (!S.shown || S.tab !== 'edit' || !canDo('edit') || !sameRig(S.rigs, SL.rk)) return slOff();
    SL.sl = S.slots.slice();
    slDraw();
    if (root.activeElement) return;
    t = SL.fo && el.dk.querySelector(SL.fo);
    fGo(t && !t.disabled ? t : el.bh.querySelector('[data-a="seldone"]'));
  }
  // the keys of the picked slots l: v in the picked one-state Scenes ns, rest (null: left alone) in the other one-state ones
  function selKeys(fs, c, l, ns, v, rest) {
    var out = [], two = [], none = [], i, j, x, k, w;
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      w = ns.indexOf(x.n) >= 0 ? v : rest;
      if (w === null) continue;
      if (x.two) { two.push(x.short); continue; }
      for (j = 0; j < l.length; j++) {
        k = 'Scene' + x.n + '_' + (l[j].n - 1 + c.base) + '_Mode';
        if (fs.hasOwnProperty(k)) out.push({ key: k, v: w, slot: l[j].n, what: x.short + ' ' + slotWord(l[j].n) });
        else none.push(x.short + ' ' + l[j].n);
      }
    }
    if (!out.length) return { no: '바꿀 수 있는 Scene 없음' + (two.length ? ' (두 상태: ' + two.join(', ') + ')' : '') };
    return { items: out, skip: (two.length ? ['두 상태 Scene 건너뜀: ' + two.join(', ')] : []).concat(none.length ? ['칸 키 없음: ' + none.join(', ')] : []) };
  }
  function slBatch(word, v, rest) {
    var l = slB(), s = slS(), ns = s.map(function (x) { return x.n; }), now = S.scn && S.scn.cur;
    if (!SL.on || SL.run || S.busy || !l.length || !s.length) return;
    slHold();
    sceneBatch('블록 ' + l.length + ' · ' + s.map(function (x) { return x.short; }).join(' ') + ' · ' + word, function (fs, c) {
      var y = sceneBy(c.cur, c);
      // the Scenes on the screen are what was picked: another Scene now than then, nothing is sent (as 지금 Scene에서만 켬)
      if (rest !== null && c.cur !== now) return { no: (y ? 'Scene이 ' + y.short + '로 바뀜' : '지금 Scene 확인 못 함') + ' · 안 보냄 · 다시 누르기' };
      return selKeys(fs, c, l, ns, v, rest);
    }, { end: function (r) { return r.ok && now && agAt(now) ? ' · ' + HEARD : ''; } });
    (function chk() { if (S.busy || S.job) setTimeout(chk, 50); else slFree(); })();
  }
  ACT.selset = function (t) { var v = +t.getAttribute('data-v'); slBatch(modeName(v), v, null); };
  ACT.selonly = function () { slBatch('고른 Scene에서만 켬', 1, 2); };
  // 빼기: one question, then a block at a time, the last slot first (so the names of the ones left stay). The Rig, the panel
  // and the block are those of the press, looked at in the chain read right before each write; anything else stops it and
  // the line names what is still in
  ACT.selrm = function () {
    var l = slB().reverse(), k0 = rigKey(S.rigs), off0 = S.off, e = emptyIndex(), done = [], words = '블록 ' + l.length + '개 빼기', why = '';
    if (!SL.on || SL.run || S.busy || !canWrite() || !l.length) return;
    if (e < 0) return status('블록 목록에 빈 칸 이름이 없어 빼기 못 함 · 기기에서 빼기');
    if (!asks([slB().map(function (x) { return x.name; }).join(' · ') + ' 빼기', '값도 사라짐', RMBACK])) return;
    slHold();
    S.job = words;
    function same() { return S.off === off0 && sameRig(S.rigs, k0); }
    function names(a) { return a.map(function (x) { return x.name; }).join(' · '); }
    function next(i) {
      var x = l[i], ok = false, held = false;
      if (i >= l.length || !same() || S.halt || S.stale) return end(i);
      going('빼는 중', (i + 1) + '/' + l.length + ' · ' + x.name);
      chainSet(x.n, e, function (s) {
        if (same() && !S.halt && s && !s.empty && s.type === x.type && s.name === x.name) {
          if (i === l.length - 1) jobLast();
          return true;
        }
        if (!S.halt) why = x.n + '번 칸이 바뀜';
        // nothing sent, and the line at the end says why (chainSet says nothing for a remote that closed)
        held = true;
        throw new Error('closed');
      }, function () {
        ok = !!S.slots[x.n - 1].empty && same();
        if (!ok) why = '기기가 블록을 빼지 않음';
      }).then(function () {
        if (ok || !same()) return S.lp;
        // no answer, or the slot not empty yet: it is read once the write has had its 1.5 s
        return held ? load() : wait(SETTLE_MS).then(function () { return same() ? load() : S.lp; });
      }).then(function (rd) {
        if (!ok && !held && same()) {
          if (rd !== true) return end(i + 1, x);
          ok = !!S.slots[x.n - 1].empty;
          why = ok ? '' : why || '기기 응답 없음';
        }
        if (!ok) return end(i);
        done.push(x);
        delete SL.b[x.n];
        next(i + 1);
      });
    }
    // un: the block whose slot could not be read after its write
    function end(i, un) {
      var left = l.slice(i), h = S.halt;
      S.job = '';
      SL.b = {};
      slFree();
      if (S.off !== off0) return;
      if (!left.length && !un) return say(words.replace('빼기', '뺌') + ': ' + names(done));
      // first what may have gone into the Rig that is open now
      say((sameRig(S.rigs, k0) ? '' : mvInto()) + (done.length ? names(done) + ' 뺌 · ' : '') + (un ? un.name + ' 확인 못 함 · 다시 읽기' : '') + (left.length ? (un ? ' · ' : '') + names(left) + ' 남음' : '') +
        (un ? '' : ' · ' + (!sameRig(S.rigs, k0) ? 'Rig 바뀜' : why || (h ? '멈춤 누름' : S.stale ? '기기를 못 읽음' : '빼기 멈춤'))));
    }
    next(0);
  };
  modeEnd = (function (f) {
    return function (why) {
      f(why);
      if (!SL.on || SL.run) return;
      if (why === 'read' && canDo('edit') && sameRig(S.rigs, SL.rk) && ordSame(S.slots, SL.sl)) return;
      slOff();
    };
  })(modeEnd);
  // ---- [SL] end

  // ---- [CU] 되돌리기 after a 켬·끔 복사 (v0.34.2): beside the bottom line, until the next write, a tab, 리모컨 닫기, another Rig or
  // chain. What the copy wrote over was read right before it (sceneBatch: from), so it goes back the same way, one key at a time
  // u: { rk, sl the slots, w its words, l: [{ key, v: as it was, now: as copied, slot, what }] }
  var CU = { u: null };
  function cuOn(r, words) {
    var l = r.items.filter(function (x) { return x.from !== x.v && x.from !== null && x.from !== undefined; }).map(function (x) { return { key: x.key, v: x.from, now: x.v, slot: x.slot, what: x.what }; });
    CU.u = l.length ? { rk: r.rk, sl: S.slots.slice(), w: words, l: l } : null;
    Promise.resolve().then(dockDraw);
  }
  function cuOff() { if (!CU.u) return; CU.u = null; dockDraw(); }
  function cuShows() { return !!CU.u && !S.job && canDo('edit'); }
  ['put', 'fs'].forEach(function (k) {
    api[k] = (function (f) { return function (p, o) { if (CU.u && !/^SceneActive/.test(Object.keys((k === 'fs' ? p : o) || {})[0] || '')) Promise.resolve().then(cuOff); return f(p, o); }; })(api[k]);
  });
  VIEW.dock = (function (f) {
    return function () { return f() || (cuShows() ? '<button type="button" class="ghost" data-a="cpback" data-can="edit"' + (S.busy ? ' disabled' : '') + ' aria-label="' + esc(CU.u.w) + ' 되돌리기">되돌리기</button>' : ''); };
  })(VIEW.dock);
  dockDraw = (function (f) { return function () { f(); if (el.dk && !el.dk.hidden && el.dk.querySelector('[data-a="cpback"]')) el.dk.parentNode.className = 'dock sd'; }; })(dockDraw);
  ACT.cpback = function () {
    var u = CU.u;
    if (!u || S.busy || !canDo('edit') || !sameRig(S.rigs, u.rk)) return cuOff();
    cuOff();
    sceneBatch(u.w + ' 되돌리기', function (fs) {
      for (var i = 0; i < u.l.length; i++) if (fs[u.l[i].key] !== u.l[i].now) return { no: u.l[i].what + ' 그 사이 바뀜 · 안 보냄' };
      return { items: u.l.map(function (x) { return { key: x.key, v: x.v, slot: x.slot, what: x.what }; }) };
    });
  };
  modeEnd = (function (f) {
    return function (why) {
      f(why);
      if (!CU.u || why === 'sheet' || (why === 'read' && sameRig(S.rigs, CU.u.rk) && ordSame(S.slots, CU.u.sl))) return;
      cuOff();
    };
  })(modeEnd);
  // ---- [CU] end
  // [UN] on the screen: beside the line of a value, the newest step (a screen reader hears which)
  VIEW.dock = (function (f) {
    return function () {
      var h = f(), x = UN.l[UN.l.length - 1], s;
      if (h || !unShows()) return h;
      s = S.slots[x.n - 1];
      return '<button type="button" class="ghost" data-a="unback" data-can="edit"' + (S.busy || UN.ask || UN.run ? ' disabled' : '') + ' aria-label="되돌리기, ' + esc(valWord(s, x.k, x.from, x.to)) + '">되돌리기</button>';
    };
  })(VIEW.dock);
  dockDraw = (function (f) { return function () { f(); if (el.dk && !el.dk.hidden && el.dk.querySelector('[data-a="unback"]')) el.dk.parentNode.className = 'dock sd'; }; })(dockDraw);
  ACT.unback = function () { if (unShows()) unBack(); };
  modeEnd = (function (f) { return function (why) { f(why); if (why === 'close') { unGone(); knOff(); } }; })(modeEnd);

  // ------------------------------------------------------------ look (v0.25.0, concept 1 샴페인 패널: warm black, one champagne accent)
  // ---- [CSS] v0.34.0 the look (plan v0.33.0 part 1, section 2 and the pictures sources/remote_v0330): one sheet of rules for
  // every screen, the ones of 고르기, the drag and the model list too. Tokens on #frr; every font size is a step --f1 ~ --f6
  // times --z (1; a test sets 1.4), so bars and rows have min-height, never height. The colours --k-* are the kinds' only
  // (.k-<id> gives a part its --k). --cable and --line are lines only: nothing a finger presses is drawn in them
  var CSS = ':host{all:initial}[hidden]{display:none!important}*{box-sizing:border-box}' +
    '#frr{--bg:#0b0b0d;--surf:#141417;--raise:#1d1d22;--up:#2b2b32;--sheet:#141417;--line:#26262c;--cable:#3d3d46;--text:#f3f3f5;--sub:#adadb6;--label:#8d8d97;--acc:#e3d2a6;--ink:#1b170d;--warn:#ffc53d;--bad:#ff7a6e;--ok:#57c98c;' +
    '--k-wah:#a8d551;--k-pitch:#dc7fe3;--k-comp:#5f9ff0;--k-drive:#f0843f;--k-eq:#9fb4cc;--k-amp:#ee6a81;--k-cab:#c29b76;--k-mod:#a093f6;--k-vol:#7f8695;--k-delay:#3fc4d6;--k-reverb:#57c98c;--k-voc:#d59bb0;--k-etc:#8d8d97;' +
    '--z:1;--f1:calc(11px*var(--z));--f2:calc(13px*var(--z));--f3:calc(15px*var(--z));--f4:calc(17px*var(--z));--f5:calc(22px*var(--z));--f6:calc(34px*var(--z));--f7:120px;--pad:16px;--cw:44px;--pl:36px;' +
    'position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;display:flex;flex-direction:column;background:var(--bg);color:var(--text);font:400 var(--f3)/1.35 -apple-system,"Apple SD Gothic Neo",Inter,"Noto Sans KR",system-ui,sans-serif;' +
    '-webkit-text-size-adjust:100%;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left);word-break:keep-all;font-variant-numeric:tabular-nums}' +
    '.k-wah{--k:var(--k-wah)}.k-pitch{--k:var(--k-pitch)}.k-comp{--k:var(--k-comp)}.k-drive{--k:var(--k-drive)}.k-eq{--k:var(--k-eq)}.k-amp{--k:var(--k-amp)}.k-cab{--k:var(--k-cab)}.k-mod{--k:var(--k-mod)}.k-vol{--k:var(--k-vol)}.k-delay{--k:var(--k-delay)}.k-reverb{--k:var(--k-reverb)}.k-voc{--k:var(--k-voc)}.k-etc{--k:var(--k-etc)}' +
    'p,h1,h2,h3,h4,ol{margin:0}em,i{font-style:normal}b{font-weight:600}small{font-size:inherit}::placeholder{color:var(--label);opacity:1}' +
    '.vh{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);border:0;white-space:nowrap}#frr-st{top:0;left:0;margin:0}' +
    // buttons: quiet by default, .pri the one strong action, .ghost an outline, .dg takes something out, .wide a line of its own
    'button,select{font:inherit;font-weight:600;color:inherit;min-height:44px;min-width:44px;border:0;border-radius:12px;background:var(--raise);padding:0 14px;-webkit-tap-highlight-color:transparent}' +
    'button:active:not(:disabled){background:var(--up)}button:disabled,select:disabled,input:disabled{opacity:1}.pri:disabled,.dg:disabled,.ghost:disabled,.wide:disabled,.al button:disabled,.busy .cv button:disabled{opacity:.45}' +
    'button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--text);outline-offset:-2px}' +
    '.pri{background:var(--text);color:var(--bg)}.pri:active:not(:disabled){background:var(--text);opacity:.7}.ghost{background:none;box-shadow:inset 0 0 0 1.5px var(--up)}.dg{background:none;color:var(--bad);box-shadow:inset 0 0 0 1.5px rgba(255,122,110,.45)}' +
    '.wide{display:block;width:100%;min-height:52px;font-size:var(--f4);margin-top:8px;border-radius:14px}.duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.duo button{min-height:52px;font-size:var(--f4);border-radius:14px}' +
    '.sg{display:block;flex:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}' +
    '.try{flex:none;display:inline-block;font-size:var(--f1);font-weight:600;line-height:1.5;padding:1px 6px;border-radius:5px;color:var(--warn);box-shadow:inset 0 0 0 1px rgba(255,197,61,.55);white-space:nowrap}' +
    // the plate of a block: lit, off (꺼짐), kep (그대로, 연주 and Rig), nr (not read yet), unk, emp
    '.pl{flex:none;display:inline-flex;align-items:center;justify-content:center;width:var(--pl);height:var(--pl);border-radius:10px;background-color:var(--k);color:var(--bg)}.pl .sg{width:62%;height:62%}' +
    '.pl.off,.pl.unk,.pl.k-etc{background-color:var(--bg);color:var(--k);box-shadow:inset 0 0 0 1.5px var(--k)}.pl.kep{background-color:var(--up);color:var(--k);box-shadow:none}.pl.unk{--k:var(--k-etc)}' +
    '.pl.nr{background-image:linear-gradient(rgba(11,11,13,.5),rgba(11,11,13,.5))}.pl.emp{background-color:var(--bg);color:var(--label);border:1.5px dashed var(--label)}' +
    '.pl.sm{width:28px;height:28px;border-radius:8px}.pl.xs{width:20px;height:20px;border-radius:6px}.pl.xs .sg{stroke-width:2.1}' +
    '.mk{flex:none;display:inline-block;width:12px;height:12px;border-radius:50%}.mk.m1{background:currentColor}.mk.m2{box-shadow:inset 0 0 0 2px currentColor}.mk.m0{height:2px;border-radius:1px;background:currentColor}' +
    // the bar
    '.bar{flex:none;position:relative;z-index:6;display:flex;align-items:center;gap:8px;min-height:52px;padding:0 var(--pad)}h1{flex:0 1 auto;min-width:0;font-size:var(--f4);line-height:1.25;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#frr-cn{flex:0 1 auto;min-width:6px;display:flex;align-items:center;gap:8px;font-size:0;color:var(--label);overflow:hidden;white-space:nowrap}#frr-cn::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:var(--ok)}#frr-cn.wt::before{background:var(--label)}#frr-cn.bad::before{background:var(--bad)}' +
    '#frr-cn.bad::after{content:"연결 끊김";font-size:var(--f2);font-weight:600;color:var(--bad)}#frr-cn.say{display:block;flex:1 1 0;font-size:var(--f2);text-overflow:ellipsis}#frr-cn.say::before{display:inline-block;margin-right:8px;vertical-align:middle}#frr-cn.say::after{content:none}.busy #frr-cn.say{flex:0 0 6px;font-size:0}' +
    '.chip{flex:none;font-size:0;white-space:nowrap}.chip.w{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.chip.ro::before,.chip.stop::before{display:block;font-size:var(--f1);font-weight:600;line-height:1.5;padding:1px 6px;border-radius:5px}' +
    '.chip.ro::before{content:"읽기만";color:var(--sub);box-shadow:inset 0 0 0 1px var(--label)}.chip.stop:not(.td)::before{content:"멈춤";color:var(--bad);box-shadow:inset 0 0 0 1px rgba(255,122,110,.55)}#frr-cn.bad+.chip.stop{display:none}' +
    '.chip.td:not([hidden])~.acts{margin-left:0}#frr[data-tab=edit] .chip.td{display:none}.chip.td{min-width:44px;margin-left:auto;padding:0 10px;font-size:var(--f2);font-weight:600;color:var(--warn);background:none;position:relative}.chip.td::before{content:"";position:absolute;top:7px;right:0;bottom:7px;left:0;padding:0;border-radius:15px;box-shadow:inset 0 0 0 1.5px rgba(255,197,61,.55)}.chip.td:active:not(:disabled)::before{background:rgba(255,197,61,.14)}' +
    '.tx{background:none;padding:0 8px;font-size:var(--f3);color:var(--sub)}.sl{flex:0 1000 auto;display:flex;flex-wrap:wrap;align-content:flex-start;align-items:center;justify-content:center;gap:0 8px;height:44px;margin:0 auto;overflow:hidden;font-weight:400}.sl>*{height:44px;display:flex;align-items:center}' +
    '#frr-bh{display:flex;align-items:center;margin-left:auto}#frr-bh:not([hidden])~.acts{display:none}' +
    '.acts{flex:none;display:flex;align-items:center;gap:4px;margin-left:auto}#frr[data-tab=edit]:not(.ro):not(.busy) .sl~.acts{margin-left:0}.ib{display:flex;align-items:center;justify-content:center;width:44px;padding:0;background:none;color:var(--sub)}.ib:disabled{opacity:.45}' +
    '.acts .pri,.acts [data-a=halt]{position:relative;z-index:0;width:auto;padding:0 14px;font-size:var(--f2);font-weight:700;background:none;color:var(--bg)}.acts .pri::before,.acts [data-a=halt]::before{content:"";position:absolute;z-index:-1;top:6px;right:0;bottom:6px;left:0;border-radius:16px;background:var(--text)}' +
    '.acts [data-a=save]{color:var(--ink)}.acts [data-a=save]::before{background:var(--acc)}.acts [data-a=save].idle{color:var(--label);opacity:1}.acts [data-a=save].idle::before{background:var(--raise)}.acts .pri:active:not(:disabled){background:none}' +
    '.acts [data-a=halt]>.sg{display:none}.acts [data-a=halt]>.vh{position:static;width:auto;height:auto;margin:0;overflow:visible;clip:auto}' +
    '#frr[data-tab=play] .ib,#frr[data-tab=dev] .ib{margin-right:-10px}#frr[data-tab=play] .ib[data-a=halt],#frr[data-tab=dev] .ib[data-a=halt]{padding-right:24px}#frr[data-tab=play] .ib[data-a=halt]::before,#frr[data-tab=dev] .ib[data-a=halt]::before{right:10px}#frr[data-tab=play] .acts>.pri,#frr[data-tab=dev] .acts>.pri,#frr:not([data-tab=edit]) .sl,#frr.ro .sl,#frr.busy .sl{display:none}.busy .acts>.pri{visibility:hidden}' +
    '.nt{flex:none;padding:0 var(--pad) 4px;font-size:var(--f2);color:var(--label)}.nt a{display:inline-flex;align-items:center;min-height:44px;color:var(--text)}' +
    // the panes, the sheet over them, the dock
    '.mid{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}.scr{position:relative;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:0 var(--pad)}' +
    '#frr-lk{margin:4px 0 8px;font-size:var(--f2);color:var(--sub)}#frr:not([data-tab=edit]) #frr-lk{display:none}' +
    '.veil{position:absolute;top:0;right:0;bottom:0;left:0;z-index:4;background:rgba(0,0,0,.6)}' +
    // v0.38.0 a sheet fills the screen (data-full): the bar, the panes and the tabs away, its head always in view; the gate (data-sh only) is as high
    // as it has to be. The line of what was sent stands under it once there is one (data-said), or what stands in the dock (data-dk)
    '.sheet{position:absolute;left:0;right:0;bottom:0;z-index:5;max-height:calc(100% - 50px);overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 var(--pad) 24px;background:var(--sheet);border-radius:20px 20px 0 0}#frr-sh:focus{outline:none}' +
    '#frr[data-full]{background:var(--sheet)}#frr[data-full] .sheet{top:0;max-height:none;border-radius:0}#frr[data-full] .bar,#frr[data-full] .nt:not(#frr-demo),#frr[data-full] .grab,#frr[data-full] .veil,#frr[data-sh]:not([data-sh=""]) .tabs{display:none}#frr[data-full] .scr{visibility:hidden}' +
    // (the line is as high with 되돌리기 as without it, and with two lines as with one: what is under the finger stays there)
    '#frr[data-full] .dock{background:var(--sheet);min-height:calc(13px + 35px*var(--z) + env(safe-area-inset-bottom))}#frr[data-full] .dock:not(.sd):not(.has){display:flex;align-items:center}#frr[data-full] .dock:not(.sd):not(.has)>.last{flex:1}#frr[data-sh]:not([data-sh=""]):not([data-said]):not([data-dk]) .dock{display:none}#frr[data-sh]:not([data-sh=""]):not([data-said]):not([data-dk]) .sheet{padding-bottom:calc(24px + env(safe-area-inset-bottom))}#frr[data-sh]:not([data-sh=""]):not([data-said]) .dock:not(.sd)>.last{display:none}' +
    '.grab{width:36px;height:4px;border-radius:2px;margin:0 auto;background:var(--cable);transform:translateY(6px)}' +
    '.shd{position:sticky;top:0;z-index:4;margin:0 calc(var(--pad)*-1);padding:0 var(--pad);background:var(--sheet)}.bh{display:flex;align-items:center;gap:8px;min-height:52px}.bt{flex:1;min-width:0;display:flex;align-items:center;gap:8px}' +
    '.bt h2{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:0 8px;font-size:var(--f4);line-height:1.15;font-weight:700}.bt h2 b{flex:0 0 100%;font-weight:700;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}.bt h2 small{order:1;margin-top:1px;font-size:min(var(--f2),16px);font-weight:400;color:var(--label);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bt h2 .hrd{order:2;color:var(--sub)}.bt h2 .hrd:empty{display:none}.org{margin:4px 0 2px;font-size:var(--f2);line-height:1.3;color:var(--label)}' +
    '.xb{flex:none;display:flex;align-items:center;justify-content:center;width:44px;margin-left:calc(10px - var(--pad));padding:0;background:none;color:var(--sub)}.pl.hp{width:32px;height:32px;border-radius:9px}.bt>.tg{flex:none;font-size:0;min-width:44px}' +
    '.bh>.acts{margin:0;gap:0}.bh>.acts>*{display:none}#frr .bh>.acts>[data-a=halt],#frr.old .bh>.acts>[data-a=reload],#frr:not(.busy) .bh>.acts>[data-a=save]:not(.idle):not([hidden]){display:block;margin:0}#frr.old .bh>.acts>[data-a=reload]{display:flex}' +
    '.wy{display:flex;align-items:center;gap:12px;min-height:44px;margin-top:4px}.wy p{flex:1;min-width:0;font-size:var(--f2);line-height:1.4;color:var(--label)}.wy button{flex:none;font-size:var(--f2)}' +
    // the blocks of the chain, the Scenes; the groups of the knobs, the makers of a model list
    '.nvr,.grs{position:relative;display:flex;overflow-x:auto;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 calc(var(--pad)*-1);padding:0 var(--pad)}.nvr::-webkit-scrollbar,.grs::-webkit-scrollbar{display:none}' +
    '.cb{flex:none;display:flex;align-items:center;justify-content:center;width:44px;padding:0;background:none}.cb .pl{width:30px;height:30px;border-radius:9px}.cb[aria-current=true]{background:var(--up)}.chain{background:linear-gradient(var(--cable),var(--cable)) 0 50%/100% 2px no-repeat}.cb:not([aria-current=true]){background:linear-gradient(90deg,transparent 7px,var(--sheet) 0 37px,transparent 0)}' +
    '.sb{position:relative;flex:1 0 auto;min-width:56px;max-width:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0 8px;background:none;line-height:1.15;color:var(--label)}.sb b{font-size:var(--f2);font-weight:700}.sb span{max-width:100%;font-size:min(var(--f1),12px);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sb.now b::after{content:"";display:inline-block;width:5px;height:5px;margin:0 0 6px 4px;border-radius:50%;background:var(--acc)}.sb[aria-current=true]{background:var(--up);color:var(--text)}' +
    '.grs{gap:4px;border-bottom:1px solid var(--line)}.grs button{position:relative;flex:none;padding:0 10px;border-radius:0;background:none;font-size:var(--f2);font-weight:600;color:var(--label)}.grs button[aria-current=true]{color:var(--text)}.grs button[aria-current=true]::after{content:"";position:absolute;right:10px;bottom:0;left:10px;height:2px;border-radius:1px;background:var(--k,var(--text))}' +
    '.dock{flex:none;position:relative;z-index:6;padding:0 var(--pad) env(safe-area-inset-bottom);background:var(--bg);border-top:1px solid var(--line)}' +
    '.last{margin:0 0 5px;padding:7px 0 0;font-size:var(--f2);line-height:1.35;color:var(--label);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}.last.all{-webkit-line-clamp:none;max-height:40vh;overflow-y:auto}.last b{margin-right:6px;color:var(--sub)}' +
    '.tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));min-height:56px}.tabs button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;min-height:56px;padding:0 2px;border-radius:12px;background:none;font-size:var(--f1);font-weight:600;color:var(--label)}.tabs button[aria-selected=true]{font-weight:700;color:var(--text)}.dock.has>.tabs{display:none}' +
    // sections, rows, hints, inputs
    '.sec{margin-top:20px}h3{margin:0 0 8px;font-size:var(--f2);font-weight:600;color:var(--sub)}h3 span{font-weight:400;color:var(--label);margin-left:6px}h3 .try{margin-left:6px}.hint{margin-top:8px;font-size:var(--f2);line-height:1.4;color:var(--label)}.mu{margin:8px 0;font-size:var(--f3);line-height:1.45;color:var(--sub)}' +
    '.row{padding:8px 0;border-bottom:1px solid var(--line)}.rl{display:flex;align-items:baseline;gap:4px 8px;flex-wrap:wrap}.rl b{font-size:var(--f3)}.gl{font-size:var(--f2);color:var(--label)}output{margin-left:auto;font-size:var(--f4);font-weight:600}.row select{width:100%;margin-top:6px}' +
    '.swr{display:flex;align-items:center;gap:12px}.swr .rl{flex:1;min-width:0;display:block}.swr .gl{display:block;margin-top:2px}.swr .tg{flex:none}' +
    '.tg{display:inline-flex;align-items:center;gap:8px;padding:0;background:none;font-size:var(--f2);font-weight:400;color:var(--label)}.tg:active:not(:disabled){background:none}.tg::after{content:"";flex:none;width:44px;height:26px;border-radius:13px;background:radial-gradient(circle at 13px 50%,var(--sub) 10px,transparent 10.6px) var(--up)}.tg.on{color:var(--text)}.tg.on::after{background:radial-gradient(circle at 31px 50%,var(--bg) 10px,transparent 10.6px) var(--text)}' +
    'input[type=search]{display:block;width:100%;min-height:44px;margin:0;padding:10px 14px 10px 42px;border:0;border-radius:12px;color:var(--text);font:inherit;font-size:max(16px,var(--f3));-webkit-appearance:none;appearance:none;' +
    'background:var(--raise) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'20\' height=\'20\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238d8d97\' stroke-width=\'1.75\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'10.5\' cy=\'10.5\' r=\'6\'/%3E%3Cpath d=\'M15 15l5 5\'/%3E%3C/svg%3E") 13px 50%/20px no-repeat}' +
    '.seg{display:flex;padding:2px;border-radius:12px;background:var(--bg)}.seg button{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 4px;border-radius:10px;background:none;color:var(--sub);font-size:var(--f2);white-space:nowrap}.seg button:active:not(:disabled){background:var(--raise)}.seg button[aria-pressed=true]{background:var(--up);color:var(--text)}.row .seg{margin-top:6px}' +
    '.srow{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:5px 0;min-height:58px}.srow .rl{flex:1 1 calc(104px*var(--z));min-width:0;display:flex;flex-wrap:wrap;align-items:center;line-height:1.25}.srow .rl b{min-width:0;overflow-wrap:anywhere}.srow .gl{flex-basis:100%}.srow .seg{flex:1 0 calc(180px*var(--z));max-width:calc(204px*var(--z));margin:0}.srow .c.two{flex:none}' +
    '.srow em,.tag{display:inline-block;font-size:var(--f1);font-weight:700;line-height:1.5;padding:1px 6px;border-radius:5px;background:var(--acc);color:var(--ink)}' +
    '.slots{display:flex;flex-wrap:wrap;gap:8px}.slots button{min-width:56px;font-size:var(--f3);background:none;box-shadow:inset 0 0 0 1.5px var(--up)}.slots button[aria-pressed=true]{background:var(--up);box-shadow:none}.bsx{margin-top:12px}.bsx button{flex:1 1 auto;width:auto;margin:0;padding:0 10px;min-height:48px;font-size:var(--f3);border-radius:12px;white-space:nowrap}.bsx .wide:not(.ghost){background:var(--text);color:var(--bg);box-shadow:none}.bsx:empty{display:none}' +
    '.row3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.row3 button{padding:0 4px;font-size:var(--f3)}.row3 .dg{grid-column:3}.row3>[data-dup]{order:1;grid-column:1/-1}' +
    // 편집: the Scene now, the head row, a row per block down the cable
    'section.now{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 12px;min-height:60px;padding:4px 0}.nn{min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px}.nn em,.plnow em{flex:none;font-size:var(--f1);font-weight:700;line-height:1.5;padding:1px 6px;border-radius:5px;background:var(--acc);color:var(--ink)}' +
    '.nn>b{min-width:0;font-size:var(--f5);line-height:1.15;font-weight:700;overflow-wrap:anywhere}.nd{flex-basis:100%;font-size:var(--f2);line-height:1.3;color:var(--label)}.nd b{color:var(--text)}' +
    '[data-gs]{display:flex;align-items:center}[data-gs] button{min-width:48px;min-height:48px;padding:0;background:none;font-size:var(--f3);font-weight:500;color:var(--sub)}[data-gs] output{margin:0;min-width:4.2em;font-size:var(--f4);line-height:1.2;font-weight:700;text-align:center}.now [data-gs]{margin-right:calc(min(14px,var(--pad))*-1)}.sec[data-gain]{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 8px;padding-bottom:10px;border-bottom:1px solid var(--line)}.sec[data-gain]>*{grid-column:1/-1}.sec[data-gain]>h3{margin:0;color:var(--text);font-size:var(--f3)}.sec[data-gain]>[data-gs]{grid-column:2;grid-row:1/3}.sec[data-gain] button:first-child{text-align:left}.sec[data-gain] button:last-child:not(.wide){text-align:right}.sec[data-gain]>h3:not(:nth-last-child(2)),.sec[data-gain]>[data-gs]+.hint{grid-column:1;margin-top:0}.sec[data-gain]+.row{margin-top:0}.gk{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:4px;min-width:4.6em;min-height:48px;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.gk output{pointer-events:none}.gk .kdi{height:4px;--k:var(--sub)}.gk .kdi::after{top:-4px;height:12px;box-shadow:0 0 0 2px var(--bg)}.sec .gk .kdi::after{box-shadow:0 0 0 2px var(--sheet)}.now .gk::after{content:"Scene 음량";font-size:var(--f1);line-height:1.3;text-align:center;color:var(--label)}.ro .gk .kdi::after{background:var(--label)}.gk.dr{position:absolute;z-index:4;top:0;right:0;bottom:0;width:min(100%,360px);gap:9px;background:var(--bg)}.sec .gk.dr{background:var(--sheet)}.gk.dr output{font-size:calc(26px*var(--z))}.gk.dr output[data-on]{color:var(--text)}.gk.dr .kdi{height:6px}.gk.dr .kdi::after{top:-5px;height:16px}.now .gk.dr::after{display:none}output[data-on]{color:var(--sub)}' +
    '.gp{grid-column:1/-1;font-size:var(--f2);line-height:1.35;color:var(--label)}.gp b{font-weight:600}.now [data-gs]+.gp{position:absolute;left:0;bottom:0;max-width:70%;background:var(--bg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.now [data-gs]+.gp [data-gd],.now [data-gs]+.gp [data-gf],.now .gp[data-wait]{display:none}.now .gnb{grid-column:1/-1;min-height:44px;margin:4px 0 6px;font-size:var(--f3)}' +
    '.grid{--n:3;--t:0px;padding-bottom:4px}.k0{--n:0}.k1{--n:1}.k2{--n:2}.grid.tl{--t:44px;margin-right:calc(min(12px,var(--pad))*-1)}.grid.tl .agb{padding-right:min(12px,var(--pad))}.hrow,.r{display:grid;grid-template-columns:minmax(0,1fr) repeat(var(--n),var(--cw)) var(--t);align-items:stretch}.k0 .r{grid-template-columns:minmax(0,1fr) var(--t)}.hrow.h1{--n:1}.hrow.h2{--n:2}.hrow.h3{--n:3}' +
    '.hrow{position:sticky;top:0;z-index:3;min-height:48px;background:var(--bg)}.hrow.none{display:block}.hrow .why{grid-column:1/-1;padding-bottom:6px;font-size:var(--f2);color:var(--sub)}' +
    '.corner{display:flex;align-items:center;min-width:0}.corner button{font-size:var(--f3);background:none;color:var(--label);padding:0;flex:0 0 44px}.corner button[aria-pressed=true]{color:var(--text)}.corner [data-a=bank]{position:relative}.corner [data-a=bank][aria-pressed=true]::before{content:"";position:absolute;right:12px;bottom:7px;left:12px;height:2px;border-radius:1px;background:var(--text)}' +
    '.corner .scp{flex:0 1 auto;display:flex;align-items:center;padding:0 8px 0 0;font-size:0;color:var(--label)}.scp::before{content:"";flex:none;width:14px;height:14px;border-radius:4px;box-shadow:inset 0 0 0 1.5px var(--label)}.scp::after{content:"모든 Scene";margin-left:6px;font-size:var(--f2);font-weight:600;white-space:nowrap}.corner .scp[aria-pressed=true]{color:var(--text)}' +
    '.scp[aria-pressed=true]::before{box-shadow:none;background:var(--text) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 14 14\' fill=\'none\' stroke=\'%230b0b0d\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3.5 7.2l2.4 2.4 4.6-5\'/%3E%3C/svg%3E")}' +
    '.sh{position:relative;min-width:0;min-height:48px;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:10px 10px 0 0;background:none;line-height:1.15;color:var(--label)}.sh b{font-size:var(--f2);font-weight:700}.sh span{max-width:100%;font-size:min(var(--f1),12px);font-weight:600;overflow:hidden;text-overflow:clip;white-space:nowrap}' +
    '.sh.now{background:var(--surf);color:var(--text)}.sh em{position:absolute;top:6px;right:5px;width:5px;height:5px;border-radius:50%;font-size:0;background:var(--acc)}.seg .sh.now{flex-direction:row;gap:6px;background:none}.seg .sh em{position:static;width:auto;height:auto;padding:1px 6px;border-radius:5px;font-size:var(--f1);font-weight:700;line-height:1.5;color:var(--ink)}.sh.view{color:var(--text)}.sh.pk::after{content:"";position:absolute;top:4px;right:1px;bottom:4px;left:1px;border-radius:8px;box-shadow:inset 0 0 0 1.5px var(--text)}' +
    '.r{position:relative;min-height:48px}.r .nm{align-self:center;padding-left:calc(var(--pl) + 12px);font-size:var(--f2);font-weight:600;color:var(--label)}.r.amp{min-height:44px}' +
    '.r.b::before,.r.io::before,.r.gap::before,.r.emp::before,.cvg::before{content:"";position:absolute;top:0;bottom:0;left:calc(var(--pl)/2 - 1px);width:2px;background:var(--cable)}.r.io{min-height:24px}.r.io .c{min-height:0}.r.io::before{top:50%}.r.io.out::before{top:0;bottom:50%}' +
    '.cvio{position:relative;display:flex;align-items:center;gap:8px;min-width:0;padding-left:calc(var(--pl) + 12px);font-size:var(--f1);font-weight:700;color:var(--label)}.cvio::before{content:"";position:absolute;top:50%;left:calc(var(--pl)/2 - 5px);width:10px;height:10px;margin-top:-5px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 2px var(--cable)}' +
    '.lg{display:flex;align-items:center;gap:7px;font-size:var(--f1);font-weight:400;color:var(--sub);white-space:nowrap}.lg span{display:flex;align-items:center;gap:3px}.lg .mk{width:9px;height:9px}.lg .mk.m2{box-shadow:inset 0 0 0 1.5px currentColor}.lg .mk.m0{height:2px}.corner>.lg{display:none}' +
    '.cvr{position:relative;display:flex;align-items:center;gap:12px;min-width:0;min-height:48px;padding:0 6px 0 0;border-radius:10px;background:none;text-align:left}.cvr:active:not(:disabled){background:none}.cvr:active b{opacity:.6}.cvm{display:block;min-width:0;flex:1}.cvm>b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:var(--f4);line-height:1.2;font-weight:600;overflow-wrap:break-word}' +
    '.cvk{display:block;margin-top:1px;font-size:var(--f2);font-weight:400;line-height:1.25;color:var(--label);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cvo{display:none;margin-left:8px;color:var(--sub)}.cvr.off .cvo{display:inline}.cvr.off .cvm>b,.cvr.unk .cvm>b{color:var(--sub)}.r.wn .pl{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--warn)}' +
    '.c{min-width:0;min-height:44px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:0;background:none;color:var(--sub);font-size:0;text-align:center}.c.cur{background:var(--surf);box-shadow:0 1px 0 var(--surf);color:var(--text)}button.c:active:not(:disabled):not([aria-disabled]){background:var(--up)}' +
    '.c.on::before{content:"";width:14px;height:14px;border-radius:50%;background:currentColor}.c.off::before{content:"";width:14px;height:14px;border-radius:50%;box-shadow:inset 0 0 0 2px currentColor}.c.keep::before{content:"";width:14px;height:2px;border-radius:1px;background:currentColor}.c.ab{font-size:var(--f2);font-weight:700}.c.two{font-size:var(--f1);line-height:1.2;color:var(--label)}' +
    '.c.lo{flex-direction:column;gap:2px}.c.lo:not(.x)::after{content:"꺼짐";font-size:var(--f1);line-height:1.1;font-weight:600;color:var(--warn)}' +
    '#frr-nb{display:flex;align-items:center;gap:12px;padding:6px 0 2px}#frr-nb:empty{display:none}#frr-nb p{flex:1;min-width:0;font-size:var(--f2);line-height:1.3}#frr-nb b{color:var(--warn)}#frr-nb .gl{display:block;color:var(--label)}#frr-nb button{flex:none;font-size:var(--f2)}' +
    '.c.wt{opacity:.35}.c.x::after{content:"";position:absolute;width:36px;height:36px;border-radius:10px;box-shadow:inset 0 0 0 1.5px var(--text)}.c.x{position:relative}.ro .cv .c:not(.two){color:rgba(243,243,245,.55)}' +
    '.r.gap{min-height:44px}.cve{min-height:44px;background:none;color:var(--label);font-size:var(--f2);font-weight:600;padding:0}.r.gap .cve{position:relative;padding-left:calc(var(--pl) + 12px);text-align:left;font-weight:400}.r.gap .cve::before{content:"";position:absolute;top:50%;left:calc(var(--pl)/2 - 5px);width:10px;height:10px;margin-top:-5px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 1.5px var(--label)}' +
    '.r.emp{min-height:52px}.r.emp .cvx{position:relative;display:flex;align-items:center;gap:12px;min-width:0;padding:0;background:none;text-align:left}.r.emp button.cvx:active b{opacity:.6}.cvf{grid-column:2/-1;display:flex;flex-wrap:wrap;align-content:center}.cvf .cve{flex:0 0 var(--cw);width:var(--cw)}.k0 .cvf,.k1 .cvf,.k2 .cvf{grid-column:1/-1;padding-left:calc(var(--pl) + 12px)}' +
    '.cvp{margin:4px 0;padding:8px 0;font-size:var(--f2);color:var(--text)}.cvg{position:relative;display:block;width:100%;padding:0 0 0 calc(var(--pl) + 12px);background:none;color:var(--sub);font-size:var(--f2);text-align:left}' +
    '.agb{position:sticky;bottom:-1px;z-index:3;padding:8px 0 9px;background:var(--bg)}.agb .wide{margin:0;min-height:48px;font-size:var(--f3)}.agb .wide:not(.ghost){background:var(--text);color:var(--bg)}#frr-etools{padding-bottom:20px}' +
    // the right end of a row: the grip or the lock (.no) of the drag, the tick of 고르기 (.tk); a row lifted, moved, picked
    '.hd{padding:0;display:flex;align-items:center;justify-content:center;background:none;color:var(--sub);touch-action:none}.hd:active:not(:disabled){background:none;color:var(--text)}.hd.no{color:var(--label)}.tk{touch-action:auto}.tk::before{content:"";width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--label)}' +
    '.tk[aria-pressed=true]::before{box-shadow:none;background:var(--text) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 22 22\' fill=\'none\' stroke=\'%230b0b0d\' stroke-width=\'2.2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6.5 11.3l3 3 6-6.4\'/%3E%3C/svg%3E")}' +
    '.r.b{transition:transform .16s ease-out}.r.lift{z-index:4;margin:0 0 0 -10px;padding:0 0 0 10px;border-radius:14px;background:var(--raise);box-shadow:0 0 0 1px var(--cable),0 10px 28px rgba(0,0,0,.6);transition:none}.r.lift::before,.r.lift .c{visibility:hidden}.r.mvd .cvk{color:var(--text)}.sel .r.pk{margin:0 0 0 -8px;padding:0 0 0 8px;border-radius:12px;background:var(--surf)}.sel .r.pk .c.cur{box-shadow:none}' +
    // [DG]: 위로 · 아래로 under a row, a row not there yet while the run is on its way; no grip column on a Rig that is read only
    '.r.gapgo::before{content:"";position:absolute;top:0;bottom:0;left:calc(var(--pl)/2 - 1px);width:2px;background:var(--cable)}.r.gapgo button{grid-column:1/-1;display:flex;align-items:center;gap:8px;padding:0 0 0 calc(var(--pl) + 12px);background:none;color:var(--sub);text-align:left}.r.gapgo button[aria-pressed=true]{color:var(--text)}.r.gapgo p{grid-column:1/-1;margin:0;padding:8px 0 8px calc(var(--pl) + 12px)}.ordp .r.gapgo{opacity:.45}' +
    // .sd: one button of the order beside the bottom line, the tabs under both
    '.dock.sd{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:12px}.dock.sd>.tabs{grid-column:1/-1}.dock.sd>#frr-dk{padding:0;border:0}#frr-dk>button{min-height:44px;padding:0 14px;border-radius:12px;font-size:var(--f3)}' +
    '.cv .r,.cv .r button{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.ordstep{grid-column:1/-1;display:flex;gap:8px;padding:4px 0 8px calc(var(--pl) + 12px)}.ordstep button{flex:1}.r.ing .pl{filter:brightness(.5) saturate(.6)}.r.ing .cvm,.r.ing .c{opacity:.45}#frr.ordr .cv button:disabled{opacity:1}.ordp .acts [data-a=save]{opacity:.45}.ro .grid.tl{--t:0px}.duo.one{grid-template-columns:minmax(0,1fr)}.sel .bar .sl{display:none}.sel .scp{visibility:hidden}.slx{color:var(--text);font-weight:700}.tray button:disabled{opacity:.45}' +
    '@media (orientation:landscape) and (max-height:500px){.dock.sd{display:contents}.dock.sd>.last{margin-bottom:env(safe-area-inset-bottom)}.dock.sd>.tabs{grid-column:1}.dock.sd>#frr-dk{grid-row:5;justify-self:end;min-height:0;padding:0 var(--pad) env(safe-area-inset-bottom) 0;background:none}.dock.sd>.last{min-height:44px;padding-right:calc(var(--pad) + 110px*var(--z))}.dk section.now{display:none}#frr-dk .seg.tray{gap:10px}#frr-cv .r.gapgo{flex:0 0 auto;max-width:none;min-width:96px;grid-template-rows:80px}#frr-cv .r.gapgo::before{top:17px;bottom:auto;right:0;left:0;width:auto;height:2px}#frr-cv .r.gapgo button{flex-direction:column;justify-content:center;gap:4px;padding:26px 0 0;font-size:var(--f1)}#frr-cv .r.gapgo p{width:190px;padding:34px 0 0 12px;font-size:var(--f1);line-height:1.3}}' +
    '.ordp .cv .c,.ordp .sh,.ordp .now [data-gs],.ordp .scp,.ordp .r.emp{opacity:.45}' +
    // what stands in the dock over or instead of the tabs: the tray of 고르기, the order bar of the drag, a long run
    '#frr-dk{padding:8px 0 12px;border-top:1px solid var(--line)}.dkh{margin-bottom:12px}.dkh b{display:block;font-size:var(--f3);line-height:1.35}.dkh small{display:block;margin-top:1px;font-size:var(--f2);color:var(--label)}.dkp{height:3px;margin:0 0 12px;border-radius:2px;background:linear-gradient(90deg,var(--text) calc(var(--p,0)*100%),var(--up) 0)}' +
    '.seg.tray{margin:0 0 12px;padding:0;background:none}.seg.tray button{min-height:52px;gap:8px;font-size:var(--f4)}.seg.tray .mk{width:14px;height:14px}.seg.tray .mk.m0{height:2px}.duo.pk{grid-template-columns:minmax(0,1fr) auto}.duo.pk .dg{min-width:92px}' +
    '.run h3{display:flex;gap:8px;margin:0 0 8px;font-size:var(--f3);color:var(--text)}.run h3 .num{margin-left:auto;font-weight:400;color:var(--sub)}.pg{display:flex;gap:3px;height:4px;margin-bottom:8px}.pg i{flex:1;border-radius:2px;background:var(--up)}.pg i.d{background:var(--text)}.pg i.g{background:var(--label)}.run .ln{font-size:var(--f2);line-height:1.5;color:var(--label);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.run .ln.g{color:var(--text)}.run .hint{margin-top:4px}' +
    '.sp{flex:none;display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid var(--cable);border-top-color:var(--text);animation:frr-sp .9s linear infinite}@keyframes frr-sp{to{transform:rotate(360deg)}}' +
    // the gate sheet: one line large, one as a warning, the rest small, the time over the button
    '.gt1{margin:12px 0 0;font-size:var(--f5);line-height:1.2;font-weight:700}.gw{display:flex;align-items:flex-start;gap:8px;margin-top:14px;font-size:var(--f3);font-weight:600;line-height:1.4;color:var(--warn)}.gs{margin-top:10px;font-size:var(--f2);line-height:1.5;color:var(--label)}.gtm{margin-top:18px;padding-top:12px;border-top:1px solid var(--line);font-size:var(--f3);color:var(--sub)}.gtm b{color:var(--text)}' +
    // 확인할 것
    '#frr-todo{margin:8px 0 12px;padding-top:12px;border-top:2px solid var(--warn)}#frr-todo>h3{font-size:var(--f4);font-weight:700;color:var(--text)}#frr-todo h3:focus{outline:none}#frr-todo .sec,#frr-todo>.row{margin:0;padding:12px 0;border:0;border-top:1px solid var(--line)}#frr-todo .sec h3,#frr-todo .rl b{font-size:var(--f3);font-weight:600;color:var(--text)}#frr-todo .sec h3{margin-bottom:0}#frr-todo .hint{margin-top:4px}#frr-todo button{min-height:48px;margin-top:10px;font-size:var(--f3)}#frr-todo .slots button{flex:1 1 0;padding:0 8px;background:var(--raise);box-shadow:none}#frr-todo .slots{gap:0 8px}#frr-todo h3 b,#frr-todo .hint b{color:var(--warn)}' +
    // 블록 넣기: the names, the kinds as a list or (.on) a rail, their heads; the model list
    '.al{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px;margin-top:8px}.al button{min-width:0;display:flex;align-items:center;gap:8px;padding:4px 0;border-radius:0;border-bottom:1px solid var(--line);background:none;font-size:var(--f3);font-weight:500;line-height:1.2;text-align:left;overflow-wrap:anywhere}.al button>span{min-width:0}.al b{font-weight:500}.al small{display:block;margin-top:2px;font-size:var(--f1);font-weight:400;line-height:1.25;color:var(--label)}.al button:active:not(:disabled){background:var(--raise)}.al [data-in]::after{content:attr(data-in) "번 칸";flex:none;margin-left:auto;font-size:var(--f1);font-weight:400;color:var(--label)}' +
    '.kg{display:grid;grid-template-columns:repeat(auto-fit,minmax(max(40%,calc(141px*var(--z))),1fr));gap:0 16px;margin-top:12px}.kg button{min-width:0;min-height:48px;display:flex;align-items:center;gap:10px;padding:0;background:none;text-align:left}.kg b{min-width:0;font-size:var(--f4);font-weight:600}.kg small{font-size:var(--f2);font-weight:400;color:var(--label)}.kg:not(.on)>[data-v=""]{display:none}' +
    '.kg.on{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin-right:calc(var(--pad)*-1)}.kg.on::-webkit-scrollbar{display:none}.kg.on button{flex:none;min-width:48px;justify-content:center;padding:0 10px}.kg.on small,.kg.on button:not([aria-pressed=true]):not([data-v=""]) b{display:none}.kg.on b{font-size:var(--f3)}.kg.on button[aria-pressed=true]{background:var(--raise)}' +
    '@media (max-width:359px){.kg b{font-size:var(--f3)}}' +
    '.kh{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin:18px 0 4px;font-size:var(--f4);font-weight:600;color:var(--text)}.kh span,.ks span,.mdh span{font-size:var(--f2);font-weight:400;color:var(--label)}.ks{grid-column:1/-1;display:flex;align-items:baseline;gap:6px;margin:10px 0 0;padding-bottom:6px;border-bottom:1px solid var(--line);font-size:var(--f2);font-weight:600;color:var(--sub)}' +
    '.mdl{display:flex;align-items:center;gap:6px;width:100%;min-height:44px;padding:2px 8px 2px 12px;text-align:left}.mdl>span{flex:1;min-width:0;display:flex;align-items:baseline;gap:8px;line-height:1.2}.mdl b{flex:0 1 auto}.mdl small{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mdl br{display:none}.mdl b,.mdr b{font-size:var(--f3)}.mdl small,.mdr small{font-size:var(--f2);font-weight:400;color:var(--label)}.mdr b,.mdr small{display:block}' +
    '.two .mdl>span,.mic .mdl>span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}.two .mdl br,.mic .mdl br{display:inline}.two .mdl small,.mic .mdl small{white-space:normal}' +
    '#frr-mq{margin-top:8px}.mdh{display:flex;align-items:baseline;gap:6px;margin:16px 0 0;padding-bottom:6px;border-bottom:1px solid var(--line);font-size:var(--f2);font-weight:600;color:var(--sub)}' +
    '.mdr{display:block;width:100%;min-height:52px;padding:7px 0;border-radius:0;border-bottom:1px solid var(--line);background:none;text-align:left}.mdr[aria-pressed=true] b::after{content:"지금";margin-left:8px;font-size:var(--f1);font-weight:700;padding:1px 6px;border-radius:5px;background:var(--acc);color:var(--ink)}' +
    // 블록: the blocks before and after, the pages of values: a value over a track with a mark
    '.tpr{display:grid;gap:4px;margin-top:4px}.tpr:empty{display:none}.mdx,.stv{display:flex;align-items:center;gap:8px;min-width:0}.mdx>h3,.stv>h3{flex:none;margin:0}.mdx{flex-wrap:wrap;gap:4px 8px}.mdx>.kc{flex:1 1 calc(150px*var(--z));min-width:0}.mdx>.mdp{flex:1 1 calc(200px*var(--z));min-width:0}.mdx .kc select{min-height:44px}' +
    '.sds{flex:none;min-height:44px;padding:0}.sds button{flex:none;min-width:44px;padding:0 10px;gap:4px}.sds i{font-weight:600}.sds em{font-size:var(--f1);font-weight:700;line-height:1.5;padding:0 5px;border-radius:5px;background:var(--acc);color:var(--ink)}' +
    '.kgs{margin-top:0}.kgp>h3{margin:0;padding:14px 0 0;line-height:1.2}.kgp>h3.kg0{height:0;padding:0;overflow:hidden}.kpg{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px;align-content:start}' +
    '.kc{display:flex;flex-direction:column;justify-content:space-between;gap:2px;min-width:0;padding:0 0 6px}.kc .rl{gap:0 6px;min-width:0}.kc .rl b{flex:none;max-width:100%;overflow-wrap:anywhere}.kc .gl{position:relative;min-width:0;line-height:1.3}.kc select{margin:0;padding:0 10px;font-size:var(--f3)}.kc select.vh{width:1px;min-width:0;min-height:0;height:1px;padding:0;left:0}.kc{position:relative}.kc .tg{align-self:flex-start}.kc>output{margin:0}.mdx>.kc,.mdp>.kc{padding-bottom:0;border:0}.mdx>.kc .rl,.mdp>.kc .rl{display:none}.mdp{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:8px}' +
    '.rc{position:relative;display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center}.rc button{padding:0;background:none;font-size:var(--f5);font-weight:400;color:var(--sub);touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.rc input.vh{grid-column:2;grid-row:1;top:0;left:0;width:100%;height:100%;margin:0;clip:auto;opacity:0;pointer-events:none}.rc input.vh:focus-visible+.kd{outline:2px solid var(--text);outline-offset:2px}.rc .kd{display:flex;flex-direction:column;justify-content:center;gap:7px;min-width:0;min-height:48px;color:var(--text);touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.rc .kd:active:not(:disabled){background:none}.kd output{order:-1;align-self:center;margin:0;font-size:var(--f4);line-height:1.2;font-weight:700;text-align:center;white-space:nowrap}.kd.pos output::before{content:"+"}' +
    // a track under the finger: as wide as its cell, the number large above
    // v0.36.0 [ST]: the starting points (one line that scrolls sideways), what was set, a name that opens its line, that line
    '.stc{display:flex;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none}.stc::-webkit-scrollbar{display:none}.stc button{flex:none;padding:0 14px;border-radius:14px;color:var(--sub);font-size:var(--f3);white-space:nowrap}.stc button[aria-pressed=true]{background:var(--text);color:var(--bg)}.stc small:not(:empty){margin-left:6px;font-size:var(--f2);font-weight:500}' +
    '.stc{flex:1;min-width:0}.stb{flex:none;padding:0 10px;background:none;box-shadow:inset 0 0 0 1.5px var(--up);font-size:var(--f2)}' +
    '.kpr{position:relative;display:grid;min-width:0}.kpr.w2{grid-column:span 2}.w2>.kc .rl{padding-right:calc(112px*var(--z) + 12px)}.syw{position:absolute;z-index:1;top:0;right:0;margin:0;padding:0;border:0;min-height:0}.syw .seg{margin:0;padding:0;background:none}.syw .seg button{width:calc(56px*var(--z));flex:none}' +
    '.kpg .kc{gap:0;padding-bottom:1px}.kpg .rl{min-height:44px;align-content:center;align-items:baseline}.kt{width:100%;padding:0;border-radius:8px;background:none;text-align:left;font-weight:400}.kt b{font-weight:600}.kt[aria-expanded=true] b{color:var(--k)}' +
    '.ktx{grid-column:1/-1;margin:4px 0 8px;padding:12px 14px;border-radius:12px;background:var(--raise);font-size:var(--f2);line-height:1.5}.ktx b{color:var(--k)}.ktx i{font-weight:600}' +
    '.kc.dr .kdi{position:absolute;right:0;bottom:12px;left:0}.kc.dr [data-a=dn],.kc.dr [data-a=up]{visibility:hidden}.kc.dr output{position:absolute;z-index:3;top:-22px;left:50%;padding:4px 14px;border-radius:12px;background:var(--up);font-size:calc(26px*var(--z));transform:translateX(-50%)}' +
    '.kdi{position:relative;display:block;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--k,var(--sub)) calc(var(--a,0)*100%),var(--up) 0)}.kdi.zero{background:linear-gradient(90deg,var(--up) calc(min(var(--a,0),var(--c,.5))*100%),var(--k,var(--sub)) 0 calc(max(var(--a,0),var(--c,.5))*100%),var(--up) 0)}.kdi::after{content:"";position:absolute;top:-5px;left:calc(var(--a,0)*100% - 2px);width:4px;height:16px;border-radius:2px;background:var(--text);box-shadow:0 0 0 2px var(--sheet)}' +
    // 연주: the Scene now, the path, the pads
    '#frr[data-tab=play] .scr{display:flex;flex-direction:column}#frr-t-play{display:flex;flex-direction:column;flex:1 0 auto}#frr-pl-sc{flex:1 0 auto;display:flex;flex-direction:column}.plh{flex:1 0 auto;display:flex;flex-direction:column;justify-content:center;padding:8px 0 24px}.plnow em{display:table}.plnow b{display:block;margin-top:4px;font-size:min(var(--f7),31vw);line-height:.95;font-weight:700;letter-spacing:-.03em}.plnow b span{display:block;margin-top:2px;font-size:.367em;line-height:1.1;letter-spacing:-.01em;overflow-wrap:anywhere}.plnow b.no{font-size:var(--f5);letter-spacing:0;line-height:1.3}' +
    '.plm{margin-top:10px;font-size:var(--f3);color:var(--label)}.plm b{color:var(--text)}' +
    '.strip{position:relative;display:flex;align-items:center;gap:5px;margin-top:22px;height:28px}.strip::before{content:"";position:absolute;top:13px;right:calc(var(--pad)*-1);left:calc(var(--pad)*-1);height:2px;background:var(--cable)}.strip .pl{position:relative;flex:0 1 24px;width:24px;height:28px;min-width:14px;border-radius:7px}.strip .pl .sg{width:16px;height:16px}.strip>u{position:relative;flex:none;width:8px;height:8px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 1.5px var(--cable)}' +
    '.pad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding-bottom:12px}.pad.k2{grid-template-columns:repeat(2,minmax(0,1fr))}.pad.k1{grid-template-columns:minmax(0,1fr)}.pb{position:relative;min-width:0;min-height:clamp(132px,54vh - 192px,264px);margin:0;padding:13px 8px 14px 10px;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;border-radius:20px;background:var(--surf);color:var(--sub);text-align:left;line-height:1.2}' +
    '.pb>b{font-size:var(--f6);line-height:1.1;font-weight:700}.pb>span{max-width:100%;font-size:var(--f3);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pb.now{background:var(--up);color:var(--text);box-shadow:inset 0 0 0 2px var(--text)}.pb.now>span{font-weight:700}.pb>em{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.pb.two{background:none;box-shadow:inset 0 0 0 1.5px var(--up);color:var(--label)}.pb.two>span{font-size:var(--f2);white-space:normal}.pb:disabled{opacity:.45}' +
    '.pdl{align-self:stretch;margin:16px 0 12px;display:flex;flex-direction:column;gap:6px}.pdl>i{display:flex;align-items:center;gap:4px;min-width:0;font-size:var(--f2);font-weight:500;color:var(--label)}.pdl>i>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pdl>.on{color:var(--text)}.pdl .off{background-color:transparent}.pb>small{margin-top:auto;font-size:var(--f2);font-weight:400;color:var(--label)}.pb>small b{color:var(--sub)}.pb.now>small,.pb.now .pdl>i:not(.on){color:var(--sub)}.pb.now>small b{color:var(--text)}#frr-pl-sc>.seg{flex:none;margin-bottom:12px}' +
    '.rnv{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px}.rnp{font-size:var(--f2);color:var(--sub)}.rnv.off{display:flex;justify-content:space-between}.rnv.off button{padding:0;background:none;font-size:var(--f2);font-weight:400;color:var(--sub)}.rnb{min-width:0;min-height:48px;display:flex;align-items:center;gap:6px;padding:0;background:none;font-size:var(--f3);color:var(--sub);-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}.rnb:disabled{color:var(--cable)}.rnb span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rnb:last-child{justify-content:flex-end}.rnv+.hint{margin-top:0}' +
    // Rig
    '#frr-rq{margin-top:4px}#frr-rl{margin-top:4px}.rg{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:6px 0;border-radius:0;border-bottom:1px solid var(--line);background:none;text-align:left}.rg>small{flex:none;min-width:16px;font-size:var(--f2);font-weight:400;color:var(--label)}.rg>span{flex:1;min-width:0;font-size:var(--f4);font-weight:500;color:var(--sub);overflow-wrap:anywhere}.rg.cur>span,.rg.tst>span{color:var(--text)}.rg>i{flex:none;display:flex;align-items:center;gap:4px;font-size:var(--f2);font-weight:400;color:var(--label)}.rg em{flex:none;font-size:var(--f1);font-weight:700;line-height:1.5;padding:1px 6px;border-radius:5px;background:var(--acc);color:var(--ink)}' +
    '.rgo{padding:4px 0 12px;border-bottom:1px solid var(--line)}.rgn{margin-top:20px;padding:16px;border-radius:20px;background:var(--surf)}.rgn h3{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:0;font-size:var(--f5);line-height:1.2;font-weight:700;color:var(--text);overflow-wrap:anywhere}.rgn h3 .tag{margin:0;font-weight:700;color:var(--ink)}.rgn .strip{margin-top:14px;overflow:hidden}.rgn .strip::before{right:0;left:0}.rgn .strip>u,.rgn .strip .off{background-color:var(--surf)}.rgs{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:12px;font-size:var(--f3);color:var(--sub)}.rgs b{color:var(--text)}.rgn .wide{background:var(--up)}' +
    // 기기
    '.dvn{margin-top:12px;font-size:var(--f6);line-height:1.1;font-weight:700;letter-spacing:-.02em;overflow-wrap:anywhere}.dvs{margin-top:6px;font-size:var(--f3);color:var(--sub)}.dvs.bad{color:var(--bad)}#frr-t-dev{padding-bottom:24px}#frr-t-dev .row .rl>span{margin-left:auto;min-width:0;text-align:right;color:var(--sub);overflow-wrap:anywhere}.lnk{display:flex;align-items:center;min-height:48px;border-bottom:1px solid var(--line);color:var(--text);font-weight:600;text-decoration:none}.lnk .sg{margin-left:auto;color:var(--label)}.end{color:var(--bad)}' +
    '#frr-rep{display:block;width:100%;max-width:100%;margin-top:8px;padding:9px 12px;border:0;border-radius:12px;background:var(--raise);color:var(--text);font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto;overflow-wrap:normal;resize:vertical;-webkit-appearance:none}.log{padding:0;list-style:none}.log li{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:var(--f2);color:var(--sub);overflow-wrap:anywhere}.log li span{flex:none;color:var(--label)}' +
    '[data-jump]{margin:0 0 4px}[data-jump] button{flex:0 1 auto;padding:0 12px 0 0;box-shadow:none;font-size:var(--f2);color:var(--sub);display:inline-flex;align-items:center;justify-content:center;gap:10px}[data-jump] button::after{content:"";flex:none;width:7px;height:7px;margin-top:-4px;border-right:2px solid var(--sub);border-bottom:2px solid var(--sub);transform:rotate(45deg)}' +
    '#frr-open{position:fixed;right:calc(16px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483647;min-height:48px;padding:0 20px;border-radius:24px;font:700 16px/1 -apple-system,"Apple SD Gothic Neo",system-ui,sans-serif;background:#e3d2a6;color:#1b170d;box-shadow:0 6px 20px rgba(0,0,0,.45)}' +
    // narrow (320, or 390 with the page zoomed)
    '.mic.two .sds i{display:none}@media (max-width:429px){.mic .mdl>.sg{display:none}.mic .mdl{padding-right:12px}}@media (max-width:359px){.sds i{display:none}.two .mdl>.sg{display:none}.bt>.pl{display:none}.kd output{font-size:min(var(--f4),18px)}}' +
    '@media (max-width:359px){#frr{--pad:10px;--pl:28px;--f7:84px}.cvk,.nd{display:none}.cvr{gap:10px}.cvm>b{font-size:var(--f3)}.cvio>.lg{display:none}.corner{flex-wrap:wrap}.sel .scp{display:none}.duo.pk .dg{min-width:0;padding:0 14px}.seg button{gap:4px}.pb{padding:8px}.pdl{flex-direction:row;flex-wrap:wrap}.pdl>i>span{display:none}.kpg{gap:0 12px}.bar{gap:6px}.now [data-gs] button{min-width:44px}.strip{gap:3px}}' +
    '@media (max-width:299px){.pb>span{overflow:visible;white-space:normal;overflow-wrap:anywhere}}' +
    '@media (max-height:700px) and (orientation:portrait){#frr{--f7:84px}.plh{padding:0 0 16px}.sec{margin-top:12px}.srow{min-height:50px;padding:2px 0}.sheet .hint{margin-top:4px}.sheet .wide{margin-top:4px}}@media (max-height:600px) and (orientation:portrait){#frr{--f7:64px}.plh{padding:0 0 12px}.plm{margin-top:6px}.strip{margin-top:12px}.pdl{margin:10px 0}}' +
    // held sideways: a rail of tabs, the bar, the panes, 방금 at the foot; 편집 as columns, 연주 in two halves
    '@media (orientation:landscape) and (max-height:500px){#frr{display:grid;grid-template-columns:64px minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr) auto;--f7:64px}.bar{grid-column:2;grid-row:1;min-height:44px}.nt{grid-column:2;grid-row:2}.mid{grid-column:2;grid-row:4;min-width:0}.dock{display:contents}#frr-dk{grid-column:2;grid-row:3;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 var(--pad);background:var(--surf);border:0}' +
    '.last{grid-column:2;grid-row:5;margin:0 0 calc(5px + env(safe-area-inset-bottom));padding:5px var(--pad) 0;border-top:1px solid var(--line)}.tabs,.dock.has>.tabs{grid-column:1;grid-row:1/-1;display:flex;flex-direction:column;border-right:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}.tabs button{flex:1}' +
    '#frr-dk .dkh{flex:1;min-width:0;display:flex;align-items:baseline;gap:12px;margin:0;white-space:nowrap;overflow:hidden}#frr-dk .dkh small{overflow:hidden;text-overflow:ellipsis}#frr-dk .duo,#frr-dk .seg.tray{flex:none;display:flex;margin:0}#frr-dk .seg.tray{gap:4px}#frr-dk .seg.tray button{flex:none;padding:0 10px}#frr-dk .duo.pk button{padding:0 14px;min-width:0}#frr-dk button{min-height:44px;font-size:var(--f3)}#frr-dk .dkp{display:none}#frr-dk .run{flex:1;min-width:0;display:flex;align-items:center;gap:12px}#frr-dk .run h3{margin:0;white-space:nowrap}#frr-dk .run .pg{flex:1;margin:0}#frr-dk .run .ln:not(.g),#frr-dk .run .hint{display:none}' +
    '.sheet{max-height:calc(100% - 12px)}section.now{min-height:44px;padding:0}.now .gnb{grid-column:2;grid-row:1/3;width:auto;margin:0}.now .gp:not(:last-child){grid-column:1}.nn{flex-wrap:nowrap}.nn>b{font-size:var(--f4);white-space:nowrap}.nd{flex-basis:auto;white-space:nowrap}.now [data-gs] button{min-height:44px}.now .gk{min-height:44px;gap:2px}.now [data-gs]+.gp{left:50%}' +
    '#frr-t-edit:not([hidden]){display:grid;grid-template-columns:auto minmax(0,1fr)}#frr-t-edit>*{grid-column:1/-1;min-width:0}#frr-t-edit>#frr-grid,#frr-ch{display:contents}#frr-sc{grid-column:1;position:static;z-index:auto;display:grid;grid-template-columns:auto;grid-template-rows:80px repeat(var(--n),44px) 44px;align-content:start;min-width:84px;padding-right:6px}#frr-sc.none{grid-column:1/-1;display:block}' +
    '#frr-sc .corner{display:contents}#frr-sc .corner>.lg{display:flex;grid-row:1;align-self:start;flex-direction:column;align-items:flex-start;gap:6px;padding-top:4px}#frr-sc .scp{grid-row:-2/-1;align-self:center}#frr-sc .corner [data-a=bank]{grid-row:1;grid-column:1;align-self:end;justify-self:start}#frr-sc .corner [data-a=bank]+[data-a=bank]{margin-left:44px}#frr-sc .corner [data-a=bank]~.lg{display:none}' +
    '#frr-sc .sh{grid-column:1;flex-direction:row;justify-content:flex-start;gap:6px;min-height:44px;margin-right:-6px;padding-left:8px;border-radius:10px 0 0 10px}#frr-sc .sh span{max-width:7em}#frr-sc .sh em{right:auto;left:3px}#frr-sc .why{grid-row:1;grid-column:1}' +
    '#frr-cv{grid-column:2;position:relative;display:flex;align-items:flex-start;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;margin-right:calc(var(--pad)*-1);padding-right:var(--pad)}#frr-cv::-webkit-scrollbar{display:none}#frr-cv .r{flex:1 0 46px;max-width:64px;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:80px repeat(var(--n),44px) 44px;min-height:0}' +
    '#frr-cv .r.io{display:none}#frr-cv .r.b::before,#frr-cv .r.gap::before,#frr-cv .r.emp::before,#frr-cv .r.amp::before{content:"";top:17px;bottom:auto;right:0;left:0;width:auto;height:2px;background:var(--cable);position:absolute}#frr-cv .r .nm{align-self:end;padding:0 0 4px;font-size:var(--f1);text-align:center;white-space:nowrap}#frr-cv .r.amp{flex:0 0 52px}' +
    '#frr-cv .cvr{flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;min-height:80px;padding:0}#frr-cv .cvm{flex:none;width:100%}#frr-cv .cvm>b{font-size:var(--f1);line-height:1.2;font-weight:600;text-align:center;overflow-wrap:anywhere}#frr-cv .cvk{display:none}#frr-cv .c{min-height:44px}#frr-cv .c.cur{box-shadow:1px 0 0 var(--surf)}#frr-cv .hd .sg{transform:rotate(90deg)}#frr-cv .hd.no .sg{transform:none}' +
    '#frr-cv .r.gap .cve{min-height:80px;padding:34px 0 0;font-size:var(--f1);text-align:center;white-space:normal}#frr-cv .r.gap .cve::before{top:18px;left:50%;margin-left:-5px}#frr-cv .r.emp{flex:0 0 auto;max-width:none;min-width:96px;grid-template-rows:80px auto}#frr-cv .cvx{flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;min-height:80px}#frr-cv .cvx .cvm{text-align:center}#frr-cv .cvf{grid-column:1;display:grid;grid-template-columns:repeat(3,44px);justify-content:center;padding:0}' +
    '#frr-cv .cvg{flex:0 0 46px;width:46px;min-height:80px;padding:30px 0 0;font-size:var(--f1);text-align:center;white-space:normal}#frr-cv .cvg::before{top:17px;bottom:auto;right:0;left:0;width:auto;height:2px}#frr-cv .cvp{flex:0 0 120px;margin:0 8px 0 0}#frr-cv .r.lift{margin:0;padding:0}.sel #frr-cv .r.pk{margin:0;padding:0}.agb{grid-column:1/-1}' +
    '#frr[data-tab=play] .scr{overflow-y:auto}#frr-t-play:not([hidden]){display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);grid-template-rows:auto minmax(0,1fr) auto;column-gap:16px}#frr-pl-nav{grid-column:1}#frr-pl-nav [data-a=tab]{display:none}#frr-pl-nav .rnp{line-height:32px}#frr-pl-sc,#frr-pl-tools:empty{display:contents}.plh{grid-column:1;grid-row:2;justify-content:flex-start;padding:0 0 10px}.plnow b{white-space:nowrap;font-size:var(--f7)}.plnow b span{display:inline;margin-left:-8px;letter-spacing:0}.plm{margin-top:auto}.strip{margin-top:auto}.plm+.strip{margin-top:auto}.strip .pl{flex-basis:24px}' +
    '.pad{grid-column:2;grid-row:1/span 3;padding:8px 0}.pb{min-height:0}#frr-pl-sc>.seg{grid-column:1;grid-row:3;margin:0 0 6px}#frr-pl-sc>.hint,#frr-pl-sc>.mu{grid-column:1/-1;margin:0 0 6px}}' +
    // lying down: the row of the blocks or the Scenes stands in the head's own row, the models and the starting points share one, four knobs in a row
    '@media (min-width:600px){.kpg{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
    '@media (orientation:landscape) and (max-height:500px){#frr[data-full]{display:flex}#frr[data-full] .dock{display:flex;align-items:center;gap:12px}#frr[data-full] .dock>.last{flex:1;min-height:0;margin:0 0 5px;padding:5px 0 0;border:0}#frr[data-full] .dock>#frr-dk{flex:none;min-height:0;padding:0;background:none}#frr[data-sh=gate]{grid-template-columns:0 minmax(0,1fr)}' +
    '.shd{display:grid;grid-template-columns:minmax(0,1fr);align-items:center}[data-full] .shd:not(.bare){grid-template-columns:minmax(0,1fr) minmax(0,44%);column-gap:12px}[data-full] .nvr{grid-column:2;grid-row:1;margin:0;padding:0}[data-full] .bh{grid-column:1;grid-row:1}[data-full] .grs{grid-column:1/-1}[data-full] .shd .bh{min-height:48px}' +
    '.tpr{display:flex;gap:16px}.tpr>*{flex:1 1 0}.tpr>.mic.two{flex:1.5 1 0}.tpr>.stv:first-child:last-child{flex:1}}@media (min-width:600px) and (max-width:780px){.sds i{display:none}.kd output{font-size:min(var(--f4),18px)}}' +
    '@media (prefers-reduced-motion:reduce){.r.b{transition:none}.sp{animation:none}}';
  // ---- [CSS] end

  function mount() {
    if (host) return;
    host = document.createElement('div');
    host.id = '__flexrig_remote';
    host.style.cssText = 'all:initial';
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' + CSS + '</style><button type="button" id="frr-open" data-a="open" hidden>리모컨</button>' +
      '<div id="frr" role="dialog" aria-label="Flex Rig 리모컨" data-tab="play" hidden><header class="bar"><h1 id="frr-rn">Flex Rig 리모컨</h1><span id="frr-cn" aria-hidden="true"></span><span id="frr-chip" class="chip" hidden></span>' +
      '<button type="button" id="frr-td" class="chip stop td" data-a="todo" hidden></button>' + (ACT.sel ? '<button type="button" class="tx sl" data-a="sel" aria-pressed="false">' + sg('sel', 22) + '<span>고르기</span></button>' : '') +
      '<div id="frr-bh" hidden></div><div class="acts"><button type="button" class="ib" data-a="reload" data-busy>' + sg('rd', 24) + '<span class="vh">다시 읽기</span></button>' +
      '<button type="button" class="pri idle" data-a="save" data-can="save" aria-label="Rig 전체 저장" hidden>저장</button><button type="button" class="pri" data-a="copy" data-can="copy" hidden>복사본 만들기</button></div></header>' +
      // the one live region, outside the bar (a sheet closes the bar off, not what is said)
      '<span id="frr-st" class="vh" role="status"></span>' +
      (/^\/api\/v1\/?$/.test(location.pathname) ? '' : '<p class="nt">공식 편집기 위 · 가벼운 주소가 빠름: <a href="' + LIGHT + '">headrushflexprime.local/api/v1</a></p>') +
      '<div class="mid"><div class="scr"><div id="frr-lk" hidden></div>' +
      '<div id="frr-t-play" class="tabp" role="tabpanel" aria-labelledby="frr-tab-play"><div id="frr-pl-nav"></div><div id="frr-pl-sc"></div><div id="frr-pl-tools"></div></div>' +
      '<div id="frr-t-edit" class="tabp" role="tabpanel" aria-labelledby="frr-tab-edit" hidden><div id="frr-ev" hidden></div><div id="frr-ebox"></div>' +
      '<section id="frr-now" class="now" aria-label="지금 Scene" hidden></section>' +
      '<div id="frr-grid" class="grid"><div id="frr-sc" class="hrow" hidden></div><div id="frr-ch"><div id="frr-cv" class="cv"></div></div></div><div id="frr-etools"></div></div>' +
      '<div id="frr-t-rig" class="tabp" role="tabpanel" aria-labelledby="frr-tab-rig" hidden></div><div id="frr-t-dev" class="tabp" role="tabpanel" aria-labelledby="frr-tab-dev" hidden></div></div>' +
      '<div id="frr-veil" class="veil" data-a="shut" hidden></div><section id="frr-sh" class="sheet" role="dialog" hidden><div id="frr-hd" class="shd"><div class="grab"></div><div class="bh"><div id="frr-bt" class="bt"></div></div>' +
      '<div id="frr-nv" class="nvr" role="group" hidden></div><div id="frr-gr" class="grs" role="group" hidden></div></div><div id="frr-wy" class="wy" hidden><p></p></div><div id="frr-pn"></div></section></div>' +
      '<footer class="dock"><p id="frr-last" class="last"><b>방금</b> 보낸 것 없음</p><div id="frr-dk" hidden></div>' +
      '<nav id="frr-tabs" class="tabs" role="tablist" aria-label="리모컨 탭">' + tabBar() + '</nav></footer></div>';
    el.open = root.querySelector('#frr-open');
    el.frr = root.querySelector('#frr');
    el.rn = root.querySelector('#frr-rn');
    el.chip = root.querySelector('#frr-chip');
    el.st = root.querySelector('#frr-st');
    el.cn = root.querySelector('#frr-cn');
    el.now = root.querySelector('#frr-now');
    el.grid = root.querySelector('#frr-grid');
    el.scr = root.querySelector('.scr');
    el.ch = root.querySelector('#frr-ch');
    el.sc = root.querySelector('#frr-sc');
    el.veil = root.querySelector('#frr-veil');
    el.sh = root.querySelector('#frr-sh');
    el.pn = root.querySelector('#frr-pn');
    el.hd = root.querySelector('#frr-hd');
    el.bt = root.querySelector('#frr-bt');
    el.nv = root.querySelector('#frr-nv');
    el.gr = root.querySelector('#frr-gr');
    el.wy = root.querySelector('#frr-wy');
    el.acts = root.querySelector('.acts');
    el.lk = root.querySelector('#frr-lk');
    el.last = root.querySelector('#frr-last');
    // a line cut after two is shown whole on a tap, until the next one or a second tap
    el.last.addEventListener('click', function () { el.last.classList.toggle('all'); });
    // v0.32.0 다시 읽기, 멈춤 while a long run is on the way (sync)
    el.rd = root.querySelector('.acts [data-a="reload"]');
    // v0.32.0 the chip 확인할 것 n of the title row ([T11] todoDraw)
    el.td = root.querySelector('#frr-td');
    el.save = root.querySelector('[data-a="save"]');
    el.dk = root.querySelector('#frr-dk');
    el.bh = root.querySelector('#frr-bh');
    el.copy = root.querySelector('[data-a="copy"]');
    // v0.26.0 the tabs and their panes ([T4])
    el.tabs = root.querySelector('#frr-tabs');
    el.tPlay = root.querySelector('#frr-t-play');
    el.tEdit = root.querySelector('#frr-t-edit');
    el.tRig = root.querySelector('#frr-t-rig');
    el.tDev = root.querySelector('#frr-t-dev');
    el.plNav = root.querySelector('#frr-pl-nav');
    el.plSc = root.querySelector('#frr-pl-sc');
    el.plTools = root.querySelector('#frr-pl-tools');
    // v0.27.0 the parts of the 편집 tab ([T8] PANE.edit)
    el.ev = root.querySelector('#frr-ev');
    el.ebox = root.querySelector('#frr-ebox');
    el.cv = root.querySelector('#frr-cv');
    el.etools = root.querySelector('#frr-etools');
    // results said on the status line (by any write or read) go to the result line and the log
    ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (x) { root.addEventListener(x, tpOn, true); });
    if (typeof MutationObserver === 'function') new MutationObserver(heard).observe(el.st, { childList: true, characterData: true, subtree: true });
    root.addEventListener('click', lockTap, true);
    root.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-slot],[data-scene],[data-add],[data-a]') : null,
        a = t && (t.hasAttribute('data-slot') ? 'slot' : t.hasAttribute('data-scene') ? 'scene' : t.hasAttribute('data-add') ? 'add' : t.getAttribute('data-a'));
      if (!t || t.disabled || !a || !ACT.hasOwnProperty(a)) return;
      ACT[a](t, ev);
    });
    function onInput(ev) {
      var t = ev.target, r = t.closest && t.closest('[data-k]'), k = r && r.getAttribute('data-k'), c = S.cur;
      if (t.id === 'frr-q') return filterAdd(t.value);
      if (!k || !c || !c.meta[k] || t.disabled) return;
      if (t.tagName === 'SELECT') { if (ev.type === 'change') enumSet(k, +t.value); return; }
      if (t.type === 'range') send(k, snap(c.meta[k], +t.value / 1000), ev.type === 'change', ev.type === 'input');
    }
    // v0.27.1 (GPT review v0.7.0 U2): with a sheet open, Escape closes it as 닫기 does and Tab / Shift+Tab go round the
    // enabled, visible controls of the sheet, then of the bottom bar; no other key is handled (the knob's slider keeps
    // its keys). The same on the page when the focus left the panel (a redraw of the sheet took the focused button)
    function keys(ev) {
      var l = [], b = [el.sh, el.sh.contains(el.acts) ? null : el.acts, root.querySelector('.dock')], i, j, q, a;
      if (!S.sheet || !S.shown || ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      // v0.27.1 final review: an Escape that ends a composition (Korean on a hardware keyboard) belongs to the field
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Escape' || ev.key === 'Esc') { ev.preventDefault(); shut(); return; }
      if (ev.key !== 'Tab') return;
      for (i = 0; i < b.length; i++) {
        q = b[i] ? b[i].querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])') : [];
        for (j = 0; j < q.length; j++) if (!q[j].disabled && q[j].getClientRects().length && !(q[j].tagName === 'SELECT' && q[j].tabIndex < 0)) l.push(q[j]);
      }
      if (!l.length) return;
      ev.preventDefault();
      a = l.indexOf(root.activeElement || document.activeElement);
      l[ev.shiftKey ? (a <= 0 ? l.length - 1 : a - 1) : (a < 0 || a === l.length - 1 ? 0 : a + 1)].focus();
    }
    el.sh.addEventListener('scroll', grAt);
    root.addEventListener('keydown', keys);
    document.addEventListener('keydown', function (ev) { if (!root.activeElement) keys(ev); });
    // the official editor under the panel may have key shortcuts: keys typed here do not bubble out (a listener the
    // page puts on document or window in the capture phase still sees them first)
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { root.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    root.addEventListener('input', onInput);
    root.addEventListener('change', onInput);
    document.documentElement.appendChild(host);
    document.addEventListener('visibilitychange', wake);
    root.addEventListener('click', rtPress, true);
  }
  function setViewport() {
    var m = document.querySelector('meta[name=viewport]');
    vp = { m: m, c: m ? m.getAttribute('content') : null };
    if (!m) { m = document.createElement('meta'); m.name = 'viewport'; (document.head || document.documentElement).appendChild(m); vp.m = m; vp.added = true; }
    m.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
  }
  function restoreViewport() {
    if (!vp) return;
    // a tag we added stays: WebKit keeps the zoom it had even after the tag goes, and the page had none of its own
    if (!vp.added) vp.m.setAttribute('content', vp.c);
    vp = null;
  }
  function show() {
    mount();
    tabDraw();
    if (!S.shown) setViewport();
    S.shown = true;
    el.open.hidden = true;
    el.frr.hidden = false;
    return load();
  }
  function hide() {
    // what still waits to go out is not sent once the remote is closed; a batch or a move stops before its next key
    drop();
    modeEnd('close');
    S.off++;
    S.shown = false;
    el.frr.hidden = true;
    el.open.hidden = false;
    restoreViewport();
  }
  function button() { mount(); el.open.hidden = false; }

  window.__flexrigRemote = { version: RV, show: show, hide: hide, api: api, toDisp: toDisp, toNorm: toNorm, fmt: fmt, rd: rd, unitGuess: unitGuess, canDo: canDo, retry: true, late: true };
  if (OPEN || /^\/api\/v1\/?$/.test(location.pathname)) show();
  else if (!/^\/(files|api)\//.test(location.pathname)) button();
})();
