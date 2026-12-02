// All distances are normalized by palm width; timing values are milliseconds.
export const CONFIG={names:['零','一','二','三','四','五','六','七','八','九','十'],pinyin:['líng','yī','èr','sān','sì','wǔ','liù','qī','bā','jiǔ','shí'],roman:['0','I','II','III','IV','V','VI','VII','VIII','IX','X'],stable:300,missing:500,invalid:500,middle:400,blackMin:1000,release:1000,pinch:.38,gather:.55,faceNear:.55,faceMove:.17,faceWindow:1400,zeroGather:.58,zeroHole:.065,fistCompact:.95,crossDepth:.3,crossSeparation:.16,nineIndexMin:.60,nineLift:.18,nineBendMin:55,nineBendMax:135,fistIndexMax:.55};
const $=id=>document.getElementById(id), video=$('video');
let audioContext=null,typingTimers=[],displayedNumber=null;
let stream=null,handModel=null,faceModel=null,raf=0,run=0,lastVideo=-1,candidate=null,candidateAt=0,absentAt=null,invalidAt=null,middleAt=null,blockedAt=null,clearAt=null,eyeTrack=null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z), dist2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const scale=p=>Math.max(dist(p[5],p[17]),.001);
function angle(a,b,c){const u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(Math.hypot(...u)*Math.hypot(...v)||1))))*180/Math.PI}
function fingers(p){let s=scale(p);let extended=[8,12,16,20].map((tip,i)=>{let m=[5,9,13,17][i],pip=tip-2,dip=tip-1;return angle(p[m],p[pip],p[dip])>145&&angle(p[pip],p[dip],p[tip])>140&&dist(p[tip],p[0])>dist(p[pip],p[0])*1.13});let thumb=dist(p[4],p[17])/s>1.1&&dist(p[4],p[5])/s>.65&&angle(p[2],p[3],p[4])>135;return {s,extended,thumb}}
// Landmark geometry is a conservative proxy for a visible hole or finger crossing.
function area(points){let n=0;for(let j=0;j<points.length;j++){let a=points[j],b=points[(j+1)%points.length];n+=a.x*b.y-b.x*a.y}return Math.abs(n)/2}
function segments(a,b,c,d){let ux=b.x-a.x,uy=b.y-a.y,vx=d.x-c.x,vy=d.y-c.y,den=ux*vy-uy*vx;if(Math.abs(den)<1e-6)return false;let t=((c.x-a.x)*vy-(c.y-a.y)*vx)/den,u=((c.x-a.x)*uy-(c.y-a.y)*ux)/den;return t>.05&&t<.95&&u>.05&&u<.95}
function crossingFingers(p,s){let visibleDepth=Math.max(Math.abs(p[6].z-p[10].z),Math.abs(p[7].z-p[11].z))/s;return visibleDepth<CONFIG.crossDepth&&(segments(p[6],p[8],p[10],p[12])||segments(p[5],p[8],p[9],p[12]))}
// In profile the thumb may project well beyond the palm. Measure which
// fingertips actually reach beyond the index knuckle along the palm axis.
function profileNine(points) {
  const p = points.map(({x,y}) => ({x,y,z:0}));
  const palm = dist(p[0], p[5]);
  if (!palm) return false;
  const reach = k => ((p[k].x-p[5].x)*(p[5].x-p[0].x)
                    + (p[k].y-p[5].y)*(p[5].y-p[0].y))/(palm*palm);
  const bend = angle(p[5],p[6],p[7]);
  const distal = angle(p[6],p[7],p[8]);
  return bend >= 60 && bend <= 135 && distal > 65
    && reach(6) > .23 && reach(8) > .20
    && [4,12,16,20].every(k => reach(k) < .12)
    && [12,16,20].every(k => angle(p[k-3],p[k-2],p[k-1]) < 150)
    && dist(p[8],p[4]) > .35*palm;
}
// A side-on palm looks narrow. Use wrist-to-knuckle length as its scale.
function profileFist(points) {
  const p = points.map(({x,y}) => ({x,y,z:0}));
  const length = dist(p[0],p[5]);
  if (!length || dist(p[5],p[17]) > .42 * length) return false;
  const tips = [8,12,16,20];
  const folded = tips.every(k => angle(p[k-3],p[k-2],p[k-1]) < 135
    && dist(p[k],p[0]) < dist(p[k-2],p[0]) - .10 * length);
  const clustered = tips.every(k => dist(p[k],p[8]) < .30 * length);
  const thumbAlongFist = dist(p[4],p[6]) < .32 * length;
  return folded && clustered && thumbAlongFist;
}
function classifyDetail(p){let {s,extended:e,thumb:t}=fingers(p),[i,m,r,l]=e;let pinch=dist(p[4],p[8])/s, gather=Math.max(pinch,dist(p[4],p[12])/s,dist(p[8],p[12])/s);let tips=[8,12,16,20].map(k=>p[k]);let allGather=tips.every(q=>dist(q,p[4])/s<CONFIG.zeroGather);let hole=area([p[4],p[3],p[2],p[5],p[6],p[7],p[8]])/(s*s);let palmFacing=area([p[0],p[5],p[9],p[17]])/(s*s)>.18;
// Side view: palm width is foreshortened. Measure the projected circle
// against palm length and check that even the little fingertip reaches out.
const palmLength = dist2(p[0], p[5]);
const openCircle = palmLength > 0
  && dist2(p[4], p[8]) < .20 * palmLength
  && tips.every(q => dist2(q, p[4]) < .36 * palmLength)
  && tips.every((q,j) => dist2(q,p[0]) > dist2(p[[5,9,13,17][j]],p[0]) + .10*palmLength)
  && area([p[4],p[3],p[2],p[5],p[6],p[7],p[8]]) > .12*palmLength*palmLength
  && !m && !r && !l;
if (openCircle) return 0;
if(profileFist(p))return 10;
// Zero: all four fingertips touch the thumb. Seven: only index and middle
// gather at the thumb while ring and little fingers curl toward the palm.
const ringNear=dist(p[16],p[4])/s, littleNear=dist(p[20],p[4])/s;
const ringCurled=angle(p[13],p[14],p[15])<145&&dist(p[16],p[0])<dist(p[14],p[0])*1.22;
const littleCurled=angle(p[17],p[18],p[19])<145&&dist(p[20],p[0])<dist(p[18],p[0])*1.22;
if(allGather&&ringNear<CONFIG.zeroGather&&littleNear<CONFIG.zeroGather){
  if(hole>CONFIG.zeroHole*.4)return 0;
  return 'unclear';
}
if(gather<CONFIG.gather*1.3&&ringCurled&&littleCurled&&(ringNear>CONFIG.zeroGather||littleNear>CONFIG.zeroGather)){
  let pinchAngle=angle(p[8],p[4],p[12]);
  if(pinchAngle<100)return 7;
  return 'unclear';
}
if(i&&m&&!r&&!l){if(crossingFingers(p,s))return 10;let spread=dist(p[8],p[12])/s;if(spread<CONFIG.crossSeparation||!palmFacing)return 'unclear';if(!t&&spread>.35)return 2;return 'unclear'}

// Nine: an extended index with a roughly right-angle bend; all other
// fingers including the thumb must be curled toward the palm.
const otherCurled=[12,16,20].every((tip,j)=>angle(p[[9,13,17][j]],p[tip-2],p[tip-1])<155);
const thumbFolded=!t&&Math.min(dist(p[4],p[5]),dist(p[4],p[9]),dist(p[4],p[13]))/s<.95;
const indexAngle=angle(p[5],p[6],p[7]),tipAngle=angle(p[6],p[7],p[8]);
// The bend can be at the middle joint or at the fingertip joint, as in
// the reference: keep the index raised, and look for a clear hook in 3D.
const hookBend=(indexAngle>=CONFIG.nineBendMin&&indexAngle<=CONFIG.nineBendMax&&tipAngle>55)||(indexAngle>CONFIG.nineBendMax&&tipAngle>=CONFIG.nineBendMin&&tipAngle<=CONFIG.nineBendMax);
const indexLift=dist(p[7],p[0])-dist(p[5],p[0]);
const hook=hookBend&&indexLift>CONFIG.nineLift*s&&dist(p[8],p[5])/s>CONFIG.nineIndexMin&&dist(p[6],p[0])>dist(p[5],p[0])*1.05;
if(!m&&!r&&!l&&profileNine(p))return 9;
if(hook&&!i&&!m&&!r&&!l&&otherCurled&&thumbFolded&&pinch>.34)return 9;
let folded=!i&&!m&&!r&&!l;
// A compact fist is identified by folded joints and fingertips close to the
// palm; the thumb may rest on different fingers or alongside them.
const curled=[8,12,16,20].filter((tip,j)=>angle(p[[5,9,13,17][j]],p[tip-2],p[tip-1])<155).length;
const compact=tips.every((q,j)=>dist(q,p[[5,9,13,17][j]])/s<1.08);
const thumbClose=Math.min(dist(p[4],p[6]),dist(p[4],p[10]),dist(p[4],p[14]),dist(p[4],p[17]))/s<.90;
if(folded&&curled===4&&compact&&thumbClose&&thumbFolded){if(dist(p[8],p[5])/s<CONFIG.fistIndexMax)return 10;return 'unclear'}
if(i&&!m&&!r&&!l){let othersCurled=[12,16,20].every((tip,j)=>{let base=[9,13,17][j];return angle(p[base],p[tip-2],p[tip-1])<160||dist(p[tip],p[0])<=dist(p[tip-2],p[0])*1.08});if(!othersCurled)return 'unclear';let thumbFolded=!t&&Math.min(dist(p[4],p[5]),dist(p[4],p[9]))/s<.95;// Compare finger directions in the displayed plane. A thumb alongside the
// curled fingers can look long in profile without opening the L of an eight.
const thumbDirection = {x:p[4].x-p[2].x, y:p[4].y-p[2].y, z:0};
const indexDirection = {x:p[8].x-p[5].x, y:p[8].y-p[5].y, z:0};
const opening = angle(thumbDirection,{x:0,y:0,z:0},indexDirection);
const nearFoldedFingers = [10,11,12,14,15,16,18,19,20].some(k =>
  dist2(p[4],p[k]) < .29*dist2(p[5],p[8]));
if(t && pinch>.7 && opening>=40 && opening<=145 && angle(p[2],p[3],p[4])>140)return 8;
if(thumbFolded || (opening<=25 && nearFoldedFingers))return 1;
return 'unclear'}if(i&&m&&r&&!l&&!t)return 3;if(i&&m&&r&&l&&!t)return 4;if(i&&m&&r&&l&&t)return 5;if(t&&!i&&!m&&!r&&l)return 6;return null}
export function classify(p){let n=classifyDetail(p);return typeof n==='number'?n:null}
function middle(p){let e=fingers(p).extended;return !e[0]&&e[1]&&!e[2]&&!e[3]}
function cross(a,b){if(classify(a)!==1||classify(b)!==1)return false;let A=a[5],B=a[8],C=b[5],D=b[8],ux=B.x-A.x,uy=B.y-A.y,vx=D.x-C.x,vy=D.y-C.y,den=ux*vy-uy*vx;if(Math.abs(den)<.0001)return false;let cosine=Math.abs((ux*vx+uy*vy)/(Math.hypot(ux,uy)*Math.hypot(vx,vy)));if(cosine>.55)return false;let t=((C.x-A.x)*vy-(C.y-A.y)*vx)/den,u=((C.x-A.x)*uy-(C.y-A.y)*ux)/den;return t>=0&&t<=1&&u>=0&&u<=1}
// Require both index tips to begin near opposite outer eye corners, then move outward
// relative to the face. Reset on occlusion, missing landmarks, or stale tracking.
function eyePull(hands,faces,now){if(hands.length!==2||faces.length!==1){eyeTrack=null;return false}let f=faces[0],left=f[33],right=f[263],nose=f[1];if(!left||!right||!nose){eyeTrack=null;return false}let eyes=[left,right].sort((a,b)=>a.x-b.x),tips=hands.map(h=>h[8]).sort((a,b)=>a.x-b.x),w=dist2(eyes[0],eyes[1]);if(w<.035){eyeTrack=null;return false}let near=tips.every((p,i)=>dist2(p,eyes[i])/w<CONFIG.faceNear);let positions=tips.map((p,i)=>(p.x-eyes[i].x)/w);if(!eyeTrack){if(near)eyeTrack={start:positions,time:now,last:now};return false}if(now-eyeTrack.time>CONFIG.faceWindow||now-eyeTrack.last>250||tips.some((p,i)=>Math.abs(p.y-eyes[i].y)/w>.55)){eyeTrack=null;return false}eyeTrack.last=now;let moved=eyeTrack.start[0]-positions[0]>CONFIG.faceMove&&positions[1]-eyeTrack.start[1]>CONFIG.faceMove;if(moved){eyeTrack=null;return true}return false}
function reset(){cancelTyping();candidate=null;candidateAt=0;absentAt=invalidAt=middleAt=blockedAt=clearAt=null;eyeTrack=null;lastVideo=-1;showHint('请把手放到画面中央');$('blocked').hidden=true;document.body.classList.remove('is-blocked')}
const translations={'请把手放到画面中央':'Place your hand in the center','请将手势正对镜头':'Turn your gesture toward the camera','请完整做出数字手势':'Make a clear number gesture','正在加载识别模型…':'Loading the recognition model…'};
function cancelTyping(){typingTimers.forEach(clearTimeout);typingTimers=[];displayedNumber=null}
function showHint(s){if(!$('number-result').hidden)cancelTyping();$('number-result').hidden=true;$('hint').hidden=false;let hint=$('hint');hint.textContent=translations[s]||s}
function keyClick(){if(!audioContext||audioContext.state!=='running')return;let now=audioContext.currentTime,osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='triangle';osc.frequency.setValueAtTime(850+Math.random()*160,now);gain.gain.setValueAtTime(.025,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.04);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+.04)}
function showNumber(n){if(displayedNumber===n&&!$('number-result').hidden)return;cancelTyping();displayedNumber=n;$('number-result').hidden=false;$('hint').hidden=true;$('pinyin').textContent='';$('han').textContent='';$('arabic').textContent='';let steps=[...Array.from(CONFIG.pinyin[n]).map(c=>[$('pinyin'),c]),[$('han'),CONFIG.names[n]],...CONFIG.roman[n].split('').map(c=>[$('arabic'),c])];steps.forEach(([element,char],index)=>{typingTimers.push(setTimeout(()=>{element.textContent+=char;keyClick()},index*120))})}
function process(hands,faces,now){let mid=hands.some(middle);if(mid){middleAt??=now}else middleAt=null;let pull=eyePull(hands,faces,now);let prohibited=(middleAt!==null&&now-middleAt>=CONFIG.middle)||pull;if(blockedAt!==null){if(prohibited||mid||eyeTrack){clearAt=null}else{clearAt??=now;if(now-blockedAt>=CONFIG.blackMin&&now-clearAt>=CONFIG.release){blockedAt=null;document.body.classList.remove('is-blocked');$('blocked').hidden=true;candidate=null;showHint('请把手放到画面中央')}}return}if(prohibited){blockedAt=now;clearAt=null;candidate=null;showHint('请把手放到画面中央');$('blocked').hidden=false;document.body.classList.add('is-blocked');return}if(!hands.length){candidate=null;invalidAt=null;absentAt??=now;if(now-absentAt>=CONFIG.missing)showHint('请把手放到画面中央');return}absentAt=null;let n=null;window.gestureUnclear=false;if(hands.length===2&&cross(hands[0],hands[1]))n=10;else{let details=hands.map(classifyDetail),nums=details.map(x=>typeof x==='number'?x:null),valid=nums.filter(x=>x!==null);window.gestureUnclear=details.includes('unclear');if(hands.length===1)n=nums[0];else if(valid.length===1)n=valid[0];else if(valid.length===2&&valid[0]===valid[1])n=valid[0]}if(n===null){candidate=null;invalidAt??=now;if(now-invalidAt>=CONFIG.invalid)showHint(window.gestureUnclear?'请将手势正对镜头':'请完整做出数字手势');return}invalidAt=null;if(candidate!==n){candidate=n;candidateAt=now}else if(now-candidateAt>=CONFIG.stable)showNumber(n)}
const canvas=$('skeleton'),ctx=canvas.getContext('2d');
const edges=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[17,0]];
function drawHands(hands){const w=canvas.clientWidth,h=canvas.clientHeight,dpr=window.devicePixelRatio||1;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);if(!video.videoWidth||!video.videoHeight)return;const scale=Math.max(w/video.videoWidth,h/video.videoHeight),vw=video.videoWidth*scale,vh=video.videoHeight*scale,ox=(w-vw)/2,oy=(h-vh)/2;const point=p=>[w-(ox+p.x*vw),oy+p.y*vh];for(const hand of hands){ctx.lineWidth=2.5;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.shadowColor='rgba(97,55,94,.75)';ctx.shadowBlur=5;ctx.beginPath();for(const [a,b] of edges){let x=point(hand[a]),y=point(hand[b]);ctx.moveTo(...x);ctx.lineTo(...y)}ctx.stroke();for(let i=0;i<hand.length;i++){let [x,y]=point(hand[i]);ctx.beginPath();ctx.arc(x,y,[4,8,12,16,20].includes(i)?5:3.5,0,Math.PI*2);ctx.fillStyle=[4,8,12,16,20].includes(i)?'#f3c4de':'#fff';ctx.fill();ctx.strokeStyle='#95729e';ctx.lineWidth=1.2;ctx.stroke()}ctx.shadowBlur=0}}
$('blurMode').addEventListener('click',()=>setMode(false));$('clearMode').addEventListener('click',()=>setMode(true));
function setMode(clear){document.body.classList.toggle('clear',clear);$('blurMode').classList.toggle('selected',!clear);$('clearMode').classList.toggle('selected',clear);$('blurMode').setAttribute('aria-pressed',String(!clear));$('clearMode').setAttribute('aria-pressed',String(clear))}
window.addEventListener('pagehide',()=>stop());
async function loop(token){if(token!==run||!stream)return;try{if(video.readyState>=2&&video.currentTime!==lastVideo){lastVideo=video.currentTime;let now=performance.now(),h=handModel.detectForVideo(video,now),f=faceModel.detectForVideo(video,now);let ratio=video.videoWidth/video.videoHeight;const correct=points=>points.map(p=>({...p,x:p.x*ratio,z:(p.z||0)*ratio}));process((h.landmarks||[]).map(correct),(f.faceLandmarks||[]).map(correct),now);drawHands(h.landmarks||[])}}catch(e){console.error(e);stop();$('error').textContent='Recognition stopped. Please restart the camera.'}if(token===run&&stream)raf=requestAnimationFrame(()=>loop(token))}
function stop(){cancelTyping();if(audioContext){audioContext.close().catch(()=>{});audioContext=null}run++;cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;handModel?.close();faceModel?.close();handModel=faceModel=null;document.body.classList.remove('active');ctx.clearRect(0,0,canvas.width,canvas.height);setMode(false);$('live').hidden=true;$('welcome').hidden=false;$('start').disabled=false;$('start').querySelector('span').innerHTML='开始 <small>Start</small>';reset()}
$('stop').addEventListener('click',stop);
$('start').addEventListener('click',async()=>{let token=++run;reset();try{let Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audioContext=new Audio();audioContext.resume().catch(()=>{})}}catch(e){console.warn('Audio unavailable',e)}$('error').textContent='';$('start').disabled=true;$('start').querySelector('span').innerHTML='开始 <small>Getting ready…</small>';try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(new Error('此浏览器无法使用摄像头，请使用 HTTPS 或 localhost。'),{kind:'camera'});stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user'}});if(token!==run){stream.getTracks().forEach(t=>t.stop());stream=null;return}video.srcObject=stream;await video.play();$('welcome').hidden=true;$('live').hidden=false;document.body.classList.add('active');showHint('正在加载识别模型…');let mp;try{mp=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/vision_bundle.mjs');let files=await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm');handModel=await mp.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:2});faceModel=await mp.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1})}catch(e){throw Object.assign(e,{kind:'model'})}if(token!==run){handModel?.close();faceModel?.close();handModel=faceModel=null;return}showHint('请把手放到画面中央');loop(token)}catch(e){console.error(e);let msg=e.kind==='model'?'识别模型加载失败，请检查网络后重试。':e.name==='NotAllowedError'?'摄像头权限被拒绝，请在浏览器设置中允许访问后重试。':e.name==='NotFoundError'||e.name==='OverconstrainedError'?'未找到可用摄像头，请检查设备连接后重试。':e.name==='NotReadableError'?'摄像头无法使用，可能正被其他应用占用。请关闭占用后重试。':e.message||'无法开启摄像头，请重试。';let english=e.kind==='model'?'The model could not load. Check your connection and retry.':e.name==='NotAllowedError'?'Camera permission was denied. Allow access in your browser and retry.':e.name==='NotFoundError'||e.name==='OverconstrainedError'?'No camera found. Check your device and retry.':e.name==='NotReadableError'?'The camera may be in use by another app. Close it and retry.':'Camera unavailable. Use HTTPS or localhost and retry.';stop();$('error').textContent=english}});

// Examples are deliberately limited to gestures accurately represented by Unicode.
const examples=[['☝️','一','1'],['✌️','二','2'],['🖐️','五','5'],['🤙','六','6'],['🤞','十','10']];let exampleIndex=0;
let activeHand=$('demo-hand'),nextHand=$('demo-next');
setInterval(()=>{exampleIndex=(exampleIndex+1)%examples.length;let [icon,zh,n]=examples[exampleIndex];nextHand.textContent=icon;nextHand.className='hand-back';void nextHand.offsetWidth;activeHand.className='hand-leaving';nextHand.className='hand-arriving';$('demo-number').textContent=zh+' / '+n;$('float-number').replaceChildren(document.createTextNode(zh+' '));let small=document.createElement('small');small.textContent=n;$('float-number').append(small);setTimeout(()=>{activeHand.className='hand-back';nextHand.className='hand-front';[activeHand,nextHand]=[nextHand,activeHand]},480)},2000);
