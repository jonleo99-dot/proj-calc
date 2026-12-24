(() => {
const tools = [
 {id:'roof',category:'roofing',name:'Roofing & Shingles',sub:'ROOF / MATERIAL',desc:'Estimate a simple roof with uniform pitch using overall horizontal dimensions including overhangs.',fields:[['length','Roof footprint length','ft','e.g. 40',40],['width','Roof footprint width','ft','e.g. 30',30],['pitch','Pitch rise per 12','in','e.g. 6',6],['waste','Allowance','%','e.g. 10',10],['bundles','Bundles per square','count','e.g. 3',3]],formula:'AREA = LENGTH × WIDTH × √(1 + (PITCH ÷ 12)²)',calc:v=>{const area=roofArea(v),order=positive(area*(1+v.waste/100)),squares=positive(order/100),bundles=orderCount(squares*v.bundles);return result(bundles.toLocaleString(),'BUNDLES TO ORDER','WITH ALLOWANCE',decimal(squares),'SQUARES',`Roof surface: ${decimal(area)} sq ft. With allowance: ${decimal(order)} sq ft. Assumes uniform pitch and rectangular horizontal footprint including overhangs. Verify manufacturer coverage; ridge caps, starter strips and underlayment are separate.`)}},

 {id:'area',category:'length',name:'Area & Perimeter',sub:'RECTANGLE / SQUARE',desc:'Find the area and perimeter of a rectangular space.',fields:[['length','Length','ft','e.g. 24',24],['width','Width','ft','e.g. 12',12]],formula:'FORMULA: LENGTH × WIDTH  /  2 × (LENGTH + WIDTH)',calc:v=>{const a=positive(v.length*v.width);return result(decimal(a),'SQ FT','PERIMETER',decimal(2*(v.length+v.width)),'FT','Rectangular spaces only.')}},
 {id:'convert',category:'length',name:'Feet & Inches Converter',sub:'LENGTH / CONVERSION',desc:'Convert feet and additional inches into total inches and decimal feet.',fields:[['feet','Feet','ft','e.g. 5',5],['inches','Additional inches','in','e.g. 7.5',7.5]],formula:'FORMULA: (FEET × 12) + INCHES',calc:v=>{const total=v.feet*12+v.inches;return result(decimal(total,2,5),'TOTAL INCHES','DECIMAL FEET',decimal(total===0?0:positive(total/12),3,5),'FT','12 inches = 1 foot. Values are shown to up to five decimal places (more precision for very small values).')}},
 {id:'concrete',category:'base',name:'Concrete Volume',sub:'SLAB / FOOTING',desc:'Estimate concrete volume for a rectangular slab or footing.',fields:[['length','Length','ft','e.g. 20',20],['width','Width','ft','e.g. 10',10],['depth','Depth','in','e.g. 4',4],['waste','Allowance','%','Typical: 5–10%',5]],formula:'FORMULA: LENGTH × WIDTH × (DEPTH IN INCHES ÷ 12) ÷ 27',calc:v=>volume(v,'Concrete')},
 {id:'gravel',category:'base',name:'Gravel & Stone',sub:'AGGREGATE / BASE',desc:'Estimate bulk stone or gravel needed for a rectangular area.',fields:[['length','Length','ft','e.g. 30',30],['width','Width','ft','e.g. 12',12],['depth','Depth','in','e.g. 3',3],['waste','Allowance','%','Typical: 5–10%',10]],formula:'FORMULA: LENGTH × WIDTH × (DEPTH IN INCHES ÷ 12) ÷ 27',calc:v=>volume(v,'Aggregate')},
 {id:'grade',category:'grade',name:'Slope & Grade',sub:'RISE / RUN',desc:'Calculate slope percentage and the ratio of rise to run.',fields:[['run','Horizontal run','ft','e.g. 20',20],['rise','Rise / fall','in','e.g. 6',6]],formula:'FORMULA: (RISE IN INCHES ÷ 12) ÷ RUN IN FEET × 100',calc:v=>{const pct=(v.rise/12/v.run)*100;if(v.rise!==0&&pct===0)throw new RangeError('Slope underflow');return result(decimal(pct),'SLOPE %','RATIO',pct===0?'FLAT':`1 : ${decimal(100/Math.abs(pct),1,100/Math.abs(pct)<1?5:1)}`, pct===0?'NO GRADE':'RISE : RUN','Slope = vertical change ÷ horizontal run × 100. Use a negative rise for a fall.')}},
 {id:'masonry',category:'masonry',name:'Brick & Block Count',sub:'WALL / FACE AREA',desc:'Estimate masonry units for a wall, including a waste allowance.',fields:[['wallWidth','Wall length','ft','e.g. 20',20],['wallHeight','Wall height','ft','e.g. 8',8],['unitWidth','Unit width','in','Brick: 8 in',8],['unitHeight','Unit height','in','Brick: 2.25 in',2.25],['waste','Allowance','%','Typical: 5–10%',5]],formula:'FORMULA: WALL AREA ÷ UNIT FACE AREA INCLUDING ⅜ IN JOINT',calc:v=>{const area=positive(v.wallWidth*v.wallHeight);const face=positive(((v.unitWidth+.375)*(v.unitHeight+.375))/144);const count=orderCount(area/face);const total=orderCount(count*(1+v.waste/100));return result(total.toLocaleString(),'UNITS TO ORDER','BEFORE ALLOWANCE',count.toLocaleString(),'UNITS','Estimate adds a 3/8 in joint to unit face dimensions. Openings are not deducted. Verify actual unit dimensions and bond.')}},
 {id:'paver',category:'masonry',name:'Paver & Patio',sub:'PAVERS / HARDSCAPE',desc:'Estimate pavers, compacted gravel base and bedding sand for a rectangular patio or walkway.',keywords:'paver calculator patio calculator paving stone hardscape landscaping brick patio',fields:[['length','Patio length','ft','e.g. 16',16],['width','Patio width','ft','e.g. 12',12],['paverLength','Paver length + joint','in','e.g. 8',8],['paverWidth','Paver width + joint','in','e.g. 4',4],['baseDepth','Compacted base depth','in','e.g. 6',6],['sandDepth','Bedding sand depth','in','e.g. 1',1],['waste','Allowance','%','e.g. 10',10],['density','Compacted density','t/yd³','Optional','']],calc:paverResult},
 {id:'raisedbed',category:'landscape',name:'Raised Garden Bed Soil',sub:'GARDEN / SOIL',desc:'Estimate soil for rectangular raised garden beds using inside dimensions and desired soil fill depth.',fields:[['length','Inside length','ft','e.g. 8',8],['width','Inside width','ft','e.g. 4',4],['depth','Soil fill depth','in','e.g. 12',12],['beds','Number of beds','count','e.g. 1',1],['waste','Allowance','%','e.g. 10',10],['bag','Bag volume','cu ft','e.g. 2',2]],formula:'Length × Width × (Depth ÷ 12) × Beds',calc:v=>{const base=soilBase(v),total=positive(base*(1+v.waste/100));return result(v.bag===undefined?decimal(positive(total/27)):orderCount(total/v.bag).toLocaleString(),v.bag===undefined?'CUBIC YARDS':'BAGS TO ORDER','TOTAL CUBIC FEET',decimal(total),'FT³','Uses inside dimensions and actual soil fill depth. Includes '+v.waste+'% extra soil. '+(v.bag===undefined?'Round up to your supplier’s delivery increments.':'Bag count rounds up.')+' Settling and existing fill may affect actual needs.')}},
 {id:'mulch',category:'landscape',name:'Mulch & Topsoil',sub:'LANDSCAPE / BULK MATERIAL',desc:'Estimate bulk material volume for beds and landscaped areas.',fields:[['length','Area length','ft','e.g. 25',25],['width','Area width','ft','e.g. 10',10],['depth','Depth','in','e.g. 3',3],['waste','Allowance','%','Typical: 5–10%',5]],formula:'FORMULA: LENGTH × WIDTH × (DEPTH IN INCHES ÷ 12) ÷ 27',calc:v=>volume(v,'Material')},
 {id:'fertilizer',category:'landscape',name:'Lawn Fertilizer',sub:'LAWN / NUTRIENTS',desc:'Calculate fertilizer product weight and bag count from lawn area and a recommended nitrogen rate.',keywords:'grass turf lawn fertilizer NPK nitrogen fertilizer bag coverage',fields:[['lawnArea','Lawn area','sq ft','e.g. 5000',5000],['nitrogen','Nitrogen (first NPK number)','%','e.g. 25',25],['nitrogenRate','Recommended N rate','lb N/1000 ft²','e.g. 0.5',0.5],['bagWeight','Bag weight','lb','e.g. 20',20],['bagPrice','Price per bag (optional)','$','Optional',24]],calc:v=>lawnResult(v,true)},
 {id:'lime',category:'landscape',name:'Lawn Lime',sub:'LAWN / SOIL AMENDMENT',desc:'Estimate lawn lime weight and bags from a soil-test-based product application rate.',keywords:'grass turf lawn lime limestone pelletized lime soil pH lime bags',fields:[['lawnArea','Lawn area','sq ft','e.g. 5000',5000],['limeRate','Recommended product rate','lb/1000 ft²','e.g. 30',30],['bagWeight','Bag weight','lb','e.g. 40',40],['bagPrice','Price per bag (optional)','$','Optional',7]],calc:v=>lawnResult(v,false)}
];
const categories={length:'LENGTH & AREA',base:'CONCRETE & BASE',grade:'SLOPE & GRADE',masonry:'MASONRY',landscape:'LAWN & LANDSCAPE',roofing:'ROOFING'};
const routeByTool={area:'/area-perimeter-calculator/',convert:'/feet-inches-converter/',concrete:'/concrete-calculator/',gravel:'/gravel-stone-calculator/',grade:'/slope-grade-calculator/',masonry:'/brick-block-calculator/',paver:'/paver-calculator/',raisedbed:'/raised-garden-bed-soil-calculator/',mulch:'/mulch-topsoil-calculator/',fertilizer:'/lawn-fertilizer-calculator/',lime:'/lawn-lime-calculator/',roof:'/roofing-shingles-calculator/'};
const toolByRoute=Object.fromEntries(Object.entries(routeByTool).map(([id,path])=>[path,id]));
const guideByTool={"area":"/guides/how-to-calculate-square-footage-and-perimeter/","convert":"/guides/how-to-convert-feet-and-inches/","concrete":"/guides/how-to-calculate-concrete-yards/","gravel":"/guides/how-to-calculate-gravel-and-stone/","grade":"/guides/how-to-calculate-slope-percent-and-rise-run/","masonry":"/guides/how-to-calculate-brick-and-block-quantity/","paver":"/guides/how-many-pavers-do-i-need/","raisedbed":"/guides/how-much-soil-for-a-raised-garden-bed/","mulch":"/guides/how-to-calculate-mulch-and-topsoil-yards/","fertilizer":"/guides/how-much-lawn-fertilizer-do-i-need/","lime":"/guides/how-much-lawn-lime-do-i-need/","roof":"/guides/how-to-calculate-roofing-squares-and-shingle-bundles/"};
const normalizePath=path=>{const clean=('/'+String(path||'').replace(/^\/+|\/+$/g,'')).replace(/\/{2,}/g,'/');return clean==='/'?'/':clean+'/'};
const homeMeta={title:'Panfilo Tools — The digital tools of the trade',description:'Panfilo Tools — practical digital tools for measuring, estimating and building.',url:'https://panfilo.tools/'};
const pageMeta={area:{title:'Area & Perimeter Calculator | Panfilo Tools',description:'Calculate the area and perimeter of a rectangular space with this free jobsite calculator from Panfilo Tools.'},convert:{title:'Feet & Inches Converter | Panfilo Tools',description:'Convert feet and inches into total inches and decimal feet with this free field-ready converter from Panfilo Tools.'},concrete:{title:'Concrete Volume Calculator | Panfilo Tools',description:'Estimate concrete volume for a rectangular slab or footing with this free jobsite calculator from Panfilo Tools.'},gravel:{title:'Gravel & Stone Calculator | Panfilo Tools',description:'Estimate bulk gravel or stone for a rectangular area with this free material calculator from Panfilo Tools.'},grade:{title:'Slope & Grade Calculator | Panfilo Tools',description:'Calculate slope percentage and rise-to-run ratio with this free field calculator from Panfilo Tools.'},masonry:{title:'Brick & Block Calculator | Panfilo Tools',description:'Estimate brick or block quantities for a wall, including waste allowance, with this free Panfilo Tools calculator.'},raisedbed:{title:'Raised Garden Bed Soil Calculator | Panfilo Tools',description:'Estimate bulk or bagged soil for raised garden beds with this free calculator from Panfilo Tools.'},mulch:{title:'Mulch & Topsoil Calculator | Panfilo Tools',description:'Estimate bulk mulch or topsoil volume for beds and landscaped areas with this free Panfilo Tools calculator.'},fertilizer:{title:'Lawn Fertilizer Calculator | Panfilo Tools',description:'Calculate lawn fertilizer pounds, bags and cost from lawn area, nitrogen percentage and a recommended nitrogen application rate.'},lime:{title:'Lawn Lime Calculator | Panfilo Tools',description:'Estimate pounds and bags of lawn lime and purchase cost from lawn area and a soil-test-based lime product rate.'},paver:{title:'Paver & Patio Calculator | Panfilo Tools',description:'Calculate patio square footage, paver quantities with waste, compacted gravel base and bedding sand in cubic yards with this free paver calculator.'},roof:{title:'Roofing & Shingles Calculator | Panfilo Tools',description:'Estimate roof area, squares and shingle bundles with pitch and waste allowance using this free Panfilo Tools calculator.'}};
let soilMode='bulk';
const initialRouteId=toolByRoute[normalizePath(location.pathname)];
const initialTool=tools.find(tool=>tool.id===initialRouteId);
let activeCategory=initialTool?initialTool.category:'length',activeId=initialTool?initialTool.id:'area',lastText='';
const $=id=>document.getElementById(id),list=$('tool-list'),form=$('calc-form'),grid=$('field-grid');
function result(main,label,secondary,secondaryValue,secondaryUnit,note){return {main,label,secondary,secondaryValue,secondaryUnit,note}}
// Keep calculation precision until formatting. Guard out-of-range quantities and
// normalize floating-point noise only at whole-unit purchase boundaries.
function positive(n){if(!Number.isFinite(n)||n<=0||n>Number.MAX_SAFE_INTEGER)throw new RangeError('Quantity outside supported range');return n}
function decimal(n,minDigits=2,maxDigits=minDigits){
  if(!Number.isFinite(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER)throw new RangeError('Quantity outside supported range');
  // Remove binary noise at decimal display boundaries, without rounding intermediate arithmetic.
  const normalized=Math.abs(n)<1e9?Number(n.toPrecision(15)):n;
  // Do not display a nonzero measurement as zero; use significant digits when needed.
  if(normalized!==0&&Math.abs(normalized)<0.5*10**(-maxDigits))return Number(normalized.toPrecision(3)).toString();
  return new Intl.NumberFormat('en-US',{useGrouping:false,minimumFractionDigits:minDigits,maximumFractionDigits:maxDigits}).format(normalized===0?0:normalized);
}
function orderCount(raw){
  if(!Number.isFinite(raw)||raw<=0||raw>Number.MAX_SAFE_INTEGER)throw new RangeError('Order quantity outside supported range');
  const nearest=Math.round(raw);
  return Math.max(1,Math.abs(raw-nearest)<=Math.min(1e-9,2*Number.EPSILON*Math.max(1,raw))?nearest:Math.ceil(raw));
}
function roofArea(v){return positive(v.length*v.width*Math.hypot(1,v.pitch/12))}
function soilBase(v){return positive(v.length*v.width*(v.depth/12)*v.beds)}
function volumeBase(v){return positive(v.length*v.width*(v.depth/12)/27)}
function volume(v,label){const base=volumeBase(v),total=positive(base*(1+v.waste/100));return result(decimal(total),'CUBIC YARDS','BEFORE ALLOWANCE',decimal(base),'YD³',`Depth is converted from inches to feet. Includes ${v.waste}% allowance. Compaction, settling and delivery minimums are not included. Round up to your supplier’s order increments.`)}
// All volumes are geometric at the entered layer depth. Paver waste is applied only to unit count.
function paverQuantities(v){
  const area=v.length*v.width,coverage=v.paverLength*v.paverWidth/144;
  const raw=area/coverage*(1+v.waste/100);
  const gravel=area*(v.baseDepth/12)/27,sand=area*(v.sandDepth/12)/27;
  const tons=v.density===undefined?undefined:gravel*v.density;
  if(!Number.isFinite(area)||area<=0||area>Number.MAX_SAFE_INTEGER||!Number.isFinite(coverage)||coverage<=0||coverage>Number.MAX_SAFE_INTEGER||
    !Number.isFinite(raw)||raw<=0||raw>Number.MAX_SAFE_INTEGER||
    !Number.isFinite(gravel)||!Number.isFinite(sand)||(v.baseDepth>0&&gravel===0)||(v.sandDepth>0&&sand===0)||
    (tons!==undefined&&(!Number.isFinite(tons)||(gravel>0&&tons===0))))return null;
  const count=orderCount(raw);
  return {area,coverage,count,gravel,sand,tons};
}
function paverDecimal(n){return n>0&&n<0.01?'<0.01':decimal(n)}
function paverResult(v){
  const q=paverQuantities(v);
  if(!q)throw new RangeError('Quantity outside supported range');
  const note='Paver sizes include joints; waste applies to pavers only. Gravel is compacted volume; sand is volume at entered depth, not a loose-order estimate. Confirm coverage, base extensions and loose delivery quantities with your supplier.'+(q.tons===undefined?'':' Tonnage uses US short tons per compacted cubic yard; do not use loose bulk density.');
  const r=result(q.count.toLocaleString(),'PAVERS TO ORDER','PATIO AREA',paverDecimal(q.area),'FT²',note);
  r.extra=[['Gravel base (compacted)',paverDecimal(q.gravel)+' yd³'],['Bedding sand (at depth)',paverDecimal(q.sand)+' yd³']];
  if(q.tons!==undefined)r.extra.push(['Gravel weight (estimated)',paverDecimal(q.tons)+' US tons']);
  return r;
}
const lawnTool=t=>t.id==='fertilizer'||t.id==='lime';
const lawnNotes={
  fertilizer:'Use the first NPK number from your fertilizer label and the nitrogen rate recommended for this application. Follow the product label and local nutrient restrictions.',
  lime:'Enter the soil-test-recommended rate in pounds of your actual lime product per 1,000 sq ft. If the report specifies pure calcium carbonate equivalent, ask the lab or supplier to convert it for your product. Follow label limits and any split-application instructions.'
};
function lawnQuantities(v,fertilizer){
  positive(v.lawnArea);positive(v.bagWeight);
  const rate=fertilizer?v.nitrogenRate:v.limeRate;
  if(!Number.isFinite(rate)||rate<0||(fertilizer&&(!Number.isFinite(v.nitrogen)||v.nitrogen<=0||v.nitrogen>100))||(v.bagPrice!==undefined&&(!Number.isFinite(v.bagPrice)||v.bagPrice<0)))throw new RangeError('Invalid lawn measurement');
  const nutrient=rate===0?0:positive(v.lawnArea/1000*rate);
  const product=fertilizer&&nutrient>0?positive(nutrient/(v.nitrogen/100)):nutrient;
  const bags=product===0?0:orderCount(product/v.bagWeight);
  const purchased=bags===0?0:positive(bags*v.bagWeight);
  const cost=v.bagPrice===undefined?undefined:bags===0||v.bagPrice===0?0:positive(bags*v.bagPrice);
  return {nutrient,product,bags,purchased,cost};
}
function lawnResult(v,fertilizer){
  const q=lawnQuantities(v,fertilizer);
  const note=(fertilizer?lawnNotes.fertilizer:lawnNotes.lime)+' Bag count is for purchasing only. Apply only the calculated product weight; keep any excess for another appropriate use.';
  const r=result(q.bags.toLocaleString(),'BAGS TO BUY','PRODUCT REQUIRED',decimal(q.product),'LB',note);
  r.extra=[['Product purchased',decimal(q.purchased)+' lb']];
  if(fertilizer)r.extra.unshift(['Nitrogen required',decimal(q.nutrient)+' lb N']);
  if(q.cost!==undefined)r.extra.push(['Estimated purchase cost','$'+decimal(q.cost)]);
  return r;
}
function toolMatches(t,q){return (t.name+' '+t.sub+' '+t.desc+' '+(t.keywords||'')).toLowerCase().includes(q)}
function visibleTools(){const q=$('tool-search').value.trim().toLowerCase();return tools.filter(t=>q?toolMatches(t,q):t.category===activeCategory)}
// Mobile mode selector: keep the crawlable tool links and desktop rail intact.
const modeRail=list.closest('.tool-rail');
const modeMedia=window.matchMedia('(max-width:700px)');
const modeToggle=document.createElement('button');
modeToggle.type='button';
modeToggle.className='tool-mode-toggle';
modeToggle.setAttribute('aria-controls','tool-list');
modeToggle.setAttribute('aria-expanded','false');
const modeLabel=document.createElement('span');
modeLabel.className='tool-mode-label';
const modeChevron=document.createElement('span');
modeChevron.className='tool-mode-chevron';
modeChevron.setAttribute('aria-hidden','true');
modeToggle.append(modeLabel,modeChevron);
list.before(modeToggle);
function setModeOpen(open,restoreFocus=false){
  const expanded=open&&modeMedia.matches&&modeRail.dataset.modeSelector==='true';
  modeRail.dataset.modeOpen=String(expanded);
  modeToggle.setAttribute('aria-expanded',String(expanded));
  if(!expanded&&restoreFocus&&modeMedia.matches&&modeRail.dataset.modeSelector==='true')modeToggle.focus({preventScroll:true});
}
modeToggle.addEventListener('click',()=>setModeOpen(modeRail.dataset.modeOpen!=='true'));
modeMedia.addEventListener('change',()=>setModeOpen(false));
document.addEventListener('pointerdown',e=>{
  if(modeRail.dataset.modeOpen==='true'&&!modeRail.contains(e.target))setModeOpen(false);
});
modeRail.addEventListener('focusout',e=>{
  if(modeRail.dataset.modeOpen==='true'&&e.relatedTarget&&!modeRail.contains(e.relatedTarget))setModeOpen(false);
});
function renderList(){
  const items=visibleTools(),query=$('tool-search').value.trim();
  const active=tools.find(t=>t.id===activeId);
  const compact=!query&&items.length>1;
  setModeOpen(false);
  modeRail.dataset.modeSelector=String(compact);
  modeLabel.textContent=active.name;
  modeToggle.setAttribute('aria-label','Switch calculator: '+active.name);
  list.dataset.layout=!query&&activeCategory==='landscape'?'landscape':'';
  $('tool-count').textContent=String(items.length).padStart(2,'0');
  list.replaceChildren();
  items.forEach((t,i)=>{
    const b=document.createElement('a');
    b.className='tool-option'+(t.id===activeId?' active':'');
    b.href=routeByTool[t.id];
    if(t.id===activeId)b.setAttribute('aria-current','page');
    b.innerHTML=`<span class="tool-num">${String(i+1).padStart(2,'0')}</span><span><strong>${t.id==='raisedbed'?'Raised Garden<br> Bed Soil':t.name}</strong><small>${t.sub}</small></span>`;
    b.addEventListener('click',e=>{
      if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const fromMenu=modeRail.dataset.modeOpen==='true';
      // Closing the currently selected mode must not reset entered dimensions.
      if(fromMenu&&t.id===activeId){setModeOpen(false,true);return}
      selectTool(t.id);
      if(fromMenu)setModeOpen(false,true);
    });
    list.append(b);
  });
  if(!items.length)list.innerHTML='<p class="empty-tools">No tools match that search.</p>';
}
function setMeta(selector,attribute,value){const el=document.querySelector(selector);if(el)el.setAttribute(attribute,value)}
// Dedicated routes expose their own visible primary heading; the toolbox keeps its slogan.
function headingForTool(t){return pageMeta[t.id].title.replace(/ \| Panfilo Tools$/,'')}
function syncPrimaryHeading(t){
  const dedicated=Boolean(t),intro=document.querySelector('.intro-row h1, .intro-row .intro-title'),calc=$('calc-title');
  const swap=(el,tag,cls)=>{if(el.tagName.toLowerCase()===tag)return;const next=document.createElement(tag);if(el.id)next.id=el.id;next.className=cls;next.textContent=el.textContent;el.replaceWith(next)};
  swap(intro,dedicated?'p':'h1',dedicated?'intro-title':'');
  swap(calc,dedicated?'h1':'h2','');
  $('calc-title').textContent=dedicated?headingForTool(t):tools.find(tool=>tool.id===activeId).name;
}
let paverEstimateRequest;

function syncPaverEstimate(toolId) {
  const estimate = $('paver-worked-estimate');
  if (estimate) {
    estimate.hidden = toolId !== 'paver';
    return;
  }
  if (toolId !== 'paver' || paverEstimateRequest) return;

  // Reuse the example from the standalone paver page when switching tools in place.
  paverEstimateRequest = fetch(routeByTool.paver)
    .then(response => response.ok ? response.text() : '')
    .then(html => {
      if (!html) return;
      const paverPage = new DOMParser().parseFromString(html, 'text/html');
      const example = paverPage.getElementById('paver-worked-estimate');
      if (!example) return;
      example.hidden = activeId !== 'paver';
      $('reference-compartment').after(example);
    })
    .catch(() => {
      // The calculator and field guide link are usable if the example cannot load.
    })
    .finally(() => { paverEstimateRequest = undefined; });
}

function syncPaverSchema(t){
  const isPaver=t?.id==='paver';
  let schema=$('paver-schema');
  if(isPaver&&!schema){
    schema=document.createElement('script');schema.id='paver-schema';schema.type='application/ld+json';
    schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'WebApplication',name:'Paver & Patio Calculator',url:'https://panfilo.tools/paver-calculator/',description:pageMeta.paver.description,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',browserRequirements:'Requires JavaScript',isAccessibleForFree:true,offers:{'@type':'Offer',price:0,priceCurrency:'USD'}});
    document.head.append(schema);
  }else if(!isPaver&&schema)schema.remove();
}
function syncPageMetadata(t){syncPrimaryHeading(t);syncPaverSchema(t);const meta=t?{...pageMeta[t.id],url:'https://panfilo.tools'+routeByTool[t.id]}:homeMeta;document.title=meta.title;setMeta('meta[name="description"]','content',meta.description);setMeta('link[rel="canonical"]','href',meta.url);setMeta('meta[property="og:title"]','content',meta.title);setMeta('meta[property="og:description"]','content',meta.description);setMeta('meta[property="og:url"]','content',meta.url)}
function selectTool(id,{updateUrl=true,replace=false}={}){const t=tools.find(x=>x.id===id);if(!t)return;if(!searchCompartment.hidden)setSearchOpen(false,false);activeId=id;activeCategory=t.category;if(updateUrl&&normalizePath(location.pathname)!==routeByTool[id])history[replace?'replaceState':'pushState']({tool:id},'',routeByTool[id]);syncPageMetadata(t);document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.category===activeCategory));renderList();renderCalculator()}
function activeFields(t){return t.fields.filter(f=>t.id!=='raisedbed'||f[0]!=='bag'||soilMode==='bags')}
function fieldLabel(id,label,unit){if(id==='nitrogen')return 'Nitrogen (NPK first number, %)';if(id==='nitrogenRate')return 'Recommended N rate (lb N / 1,000 ft²)';if(id==='limeRate')return 'Recommended product rate (lb / 1,000 ft²)';if(id==='bagPrice')return 'Price per bag ($, optional)';if(id==='density')return 'Compacted density (t/yd³, optional)';const names={beds:'Number of beds',bag:'Soil bag size',waste:'Waste',run:'Run',pitch:'Pitch (in / 12)',bundles:'Bundles / square'};if(id==='pitch'||id==='bundles'||id==='beds')return names[id];return (names[id]||label.replace('Roof footprint','Roof'))+' ('+unit+')'}
function measurementLine(field,v){const [id,label,unit]=field;const name=fieldLabel(id,label,unit);if(id==='pitch')return 'Roof pitch: '+v[id]+'/12';if(id==='bundles')return 'Bundles per square: '+v[id];if(id==='beds')return 'Number of beds: '+v[id];if(id==='density')return 'Compacted gravel density: '+v[id]+' US tons/yd³';if(id==='waste'&&activeId==='raisedbed')return 'Extra soil: '+v[id]+'%';return (id==='waste'?'Waste allowance':name.replace(/ \([^)]*\)$/,''))+': '+v[id]+(unit==='%'?'%':' '+unit)}
function showResultPlaceholder(message = 'RESULT · PRESS CALCULATE') {
  const placeholder = document.createElement('span');
  placeholder.className = 'result-placeholder';
  placeholder.textContent = message;
  $('result-content').replaceChildren(placeholder);
}
function renderSummary(t,v,r){
const panel=$('result-content');panel.replaceChildren();
const primaryLabels={area:'Total area',convert:'Total inches',concrete:'Concrete required',gravel:'Stone required',mulch:'Material required',grade:'Slope',masonry:'Units to order',roof:'Shingle bundles required',paver:'Pavers to order (with waste)',fertilizer:'Bags to buy',lime:'Bags to buy',raisedbed:soilMode==='bulk'?'Soil required':'Bags to order'};
const units={area:'sq ft',convert:'in',concrete:'yd³',gravel:'yd³',mulch:'yd³',grade:'%',masonry:'units',roof:'bundles',paver:'pavers',fertilizer:'bags',lime:'bags',raisedbed:soilMode==='bulk'?'yd³':'bags'};
const secondaryLabels={area:'Perimeter',convert:'Decimal feet',grade:'Rise / run',masonry:'Before waste',roof:'Roofing squares (with waste)',paver:'Patio area',fertilizer:'Fertilizer required',lime:'Lime required',raisedbed:'Total cubic feet',concrete:'Before waste',gravel:'Before waste',mulch:'Before waste'};
const secondaryUnits={area:'ft',convert:'ft',grade:'',masonry:'units',roof:'squares',paver:'sq ft',fertilizer:'lb',lime:'lb',raisedbed:'ft³',concrete:'yd³',gravel:'yd³',mulch:'yd³'};
const title=t.name.toUpperCase(),primaryLabel=primaryLabels[t.id],primaryValue=r.main+(t.id==='grade'?'':' ')+units[t.id],secondaryLabel=secondaryLabels[t.id],secondaryValue=r.secondaryValue+(secondaryUnits[t.id]?' '+secondaryUnits[t.id]:'');
const make=(tag,cls,value)=>{const el=document.createElement(tag);el.className=cls;if(value!==undefined)el.textContent=value;return el};
const row=(label,value)=>{const el=make('div','summary-row');el.append(make('span','summary-row-label',label),make('span','summary-row-value',value));return el};
panel.append(make('div','summary-title',title));
const answers=make('div','summary-answers'),primary=make('div','summary-primary');primary.append(make('div','summary-primary-label',primaryLabel));const number=make('div','summary-number');number.append(make('strong','',r.main),make('span','summary-unit',(t.id==='grade'?'':' ')+units[t.id]));primary.append(number);const extra=r.extra||[];answers.append(primary,row(secondaryLabel,secondaryValue),...extra.map(([label,value])=>row(label,value)));panel.append(answers);
const measurementLines = activeFields(t)
  .filter(([id]) => v[id] !== undefined)
  .map(field => measurementLine(field, v));
const inputsUsed = make('details', 'summary-dimensions');
inputsUsed.append(make('summary', 'summary-inputs-toggle', 'Inputs used'));
const inputRows = make('div', 'summary-inputs-rows');
for (const line of measurementLines) {
  const split = line.indexOf(': ');
  inputRows.append(row(line.slice(0, split), line.slice(split + 2)));
}
inputsUsed.append(inputRows);
panel.append(inputsUsed);
return [title,primaryLabel+': '+primaryValue,secondaryLabel+': '+secondaryValue,...extra.map(([label,value])=>label+': '+value),'',...measurementLines,...(t.id==='paver'||lawnTool(t)?['',r.note]:[]),'','PANFILO TOOLS'].join('\n')
}
const instrumentModels={length:'PT-01',base:'PT-02',grade:'PT-03',masonry:'PT-04',landscape:'PT-05',roofing:'PT-06'};
function renderReference(t,v,r){
const f=decimal, rows=[];
const add=(label,formula,worked)=>rows.push([label,formula,v?worked:'']);
const x=v||{};
if(t.id==='area'){
add('Area','Length × Width',v&&x.length+' × '+x.width+' = '+r.main+' ft²');
add('Perimeter','2 × (Length + Width)',v&&'2 × ('+x.length+' + '+x.width+') = '+r.secondaryValue+' ft');
}else if(t.id==='convert'){
add('Total inches','(Feet × 12) + Inches',v&&'('+x.feet+' × 12) + '+x.inches+' = '+r.main+' in');
add('Decimal feet','Total inches ÷ 12',v&&'('+x.feet+' × 12 + '+x.inches+') ÷ 12 ≈ '+r.secondaryValue+' ft');
}else if(t.id==='grade'){
add('Slope (%)','(Rise in inches ÷ 12) ÷ Run in feet × 100',v&&'('+x.rise+' ÷ 12) ÷ '+x.run+' × 100 ≈ '+r.main+'%');
add('Rise : Run','1 : (100 ÷ |Slope %|)',v&&(x.rise===0?'Flat — no grade':r.secondaryValue));
}else if(t.id==='masonry'){
add('Wall area','Length × Height',v&&x.wallWidth+' × '+x.wallHeight+' = '+f(x.wallWidth*x.wallHeight)+' ft²');
add('Unit face with mortar','(Width + ⅜) × (Height + ⅜) ÷ 144',v&&'('+x.unitWidth+' + 0.375) × ('+x.unitHeight+' + 0.375) ÷ 144 ≈ '+f((x.unitWidth+.375)*(x.unitHeight+.375)/144,4)+' ft²');
add('Units before waste','Wall area ÷ Unit face, round up',v&&r.secondaryValue+' units');
add('Units to order','Units × (1 + Waste ÷ 100), round up',v&&r.secondaryValue+' × (1 + '+x.waste+' ÷ 100) → '+r.main+' units');
}else if(t.id==='paver'){
const q=v?paverQuantities(v):null;
add('Patio area (sq ft)','Patio length × Patio width',v&&x.length+' × '+x.width+' ≈ '+r.secondaryValue+' ft²');
add('Installed paver area (sq ft)','(Paver length including joint × Paver width including joint) ÷ 144',v&&x.paverLength+' × '+x.paverWidth+' ÷ 144 ≈ '+f(q.coverage,4)+' ft²');
add('Pavers to order','Patio area ÷ Installed paver area × (1 + Waste ÷ 100); round up once',v&&'Using unrounded areas and '+x.waste+'% waste → '+r.main+' pavers');
add('Gravel base (compacted yd³)','Patio area × (Compacted base depth ÷ 12) ÷ 27',v&&'Patio area × ('+x.baseDepth+' ÷ 12) ÷ 27 ≈ '+paverDecimal(q.gravel)+' yd³');
add('Bedding sand (yd³ at entered depth)','Patio area × (Bedding sand depth ÷ 12) ÷ 27',v&&'Patio area × ('+x.sandDepth+' ÷ 12) ÷ 27 ≈ '+paverDecimal(q.sand)+' yd³');
if(!v||q.tons!==undefined)add('Optional gravel weight (US short tons)','Compacted gravel yd³ × Compacted density (short tons/yd³)',v&&'Unrounded compacted volume × '+x.density+' ≈ '+paverDecimal(q.tons)+' US tons');
}else if(lawnTool(t)){
const fertilizer=t.id==='fertilizer',q=v?lawnQuantities(v,fertilizer):null;
if(fertilizer){
add('Nitrogen required','Lawn area ÷ 1,000 × Recommended nitrogen rate',v&&x.lawnArea+' ÷ 1,000 × '+x.nitrogenRate+' ≈ '+f(q.nutrient)+' lb N');
add('Fertilizer required','Nitrogen required ÷ (Nitrogen percentage ÷ 100)',v&&'Unrounded nitrogen required ÷ ('+x.nitrogen+' ÷ 100) ≈ '+r.secondaryValue+' lb');
}else add('Lime required','Lawn area ÷ 1,000 × Recommended product rate',v&&x.lawnArea+' ÷ 1,000 × '+x.limeRate+' ≈ '+r.secondaryValue+' lb');
add('Bags to buy','Product required ÷ Bag weight, round up (zero if none required)',v&&'Unrounded product weight ÷ '+x.bagWeight+' → '+r.main+' bags');
if(!v||q.cost!==undefined)add('Optional purchase cost','Whole bags × Price per bag',v&&r.main+' × $'+x.bagPrice+' ≈ $'+f(q.cost));
}else if(t.id==='raisedbed'){
add('Soil volume','Length × Width × (Depth ÷ 12) × Beds',v&&x.length+' × '+x.width+' × ('+x.depth+' ÷ 12) × '+x.beds+' ≈ '+f(soilBase(x))+' ft³');
add('Extra soil','Volume × (1 + Extra soil ÷ 100)',v&&'Unrounded soil volume × (1 + '+x.waste+' ÷ 100) ≈ '+r.secondaryValue+' ft³');
if(soilMode==='bulk')add('Convert to cubic yards','Adjusted cubic feet ÷ 27',v&&'Using unrounded volume ÷ 27 ≈ '+r.main+' yd³');
else add('Bags to order','Adjusted cubic feet ÷ Bag size, round up',v&&'Using unrounded volume ÷ '+x.bag+' → '+r.main+' bags');
}else if(t.id==='roof'){
add('Roof surface','Length × Width × √(1 + (Pitch ÷ 12)²)',v&&x.length+' × '+x.width+' × √(1 + ('+x.pitch+' ÷ 12)²) ≈ '+f(roofArea(x))+' ft²');
add('Roofing squares','Roof surface × (1 + Waste ÷ 100) ÷ 100',v&&'With '+x.waste+'% waste ≈ '+r.secondaryValue+' squares');
add('Bundles to order','Squares × Bundles per square, round up',v&&'Using unrounded squares × '+x.bundles+' → '+r.main+' bundles');
}else{
add('Volume (cubic yards)','Length × Width × (Depth ÷ 12) ÷ 27',v&&x.length+' × '+x.width+' × ('+x.depth+' ÷ 12) ÷ 27 ≈ '+r.secondaryValue+' yd³');
add('Including waste','Volume × (1 + Waste ÷ 100)',v&&'Unrounded base volume × (1 + '+x.waste+' ÷ 100) ≈ '+r.main+' yd³');
}
const compartment=$('reference-compartment');compartment.dataset.ready=v?'true':'false';$('reference-status').textContent=v?'REFERENCE READY':'CALCULATION GUIDE';
const panel=$('formula-note');panel.replaceChildren();
const make=(tag,cls,value)=>{const el=document.createElement(tag);el.className=cls;el.textContent=value;return el};
panel.append(make('h3','reference-heading','CALCULATION REFERENCE'));
rows.forEach(([label,formula,worked],i)=>{const row=make('div','reference-step','');row.append(make('div','reference-label',String(i+1).padStart(2,'0')+' / '+label.toUpperCase()),make('div','reference-formula',formula));if(worked){const parts=worked.split(/ (?:=|≈|→) /);const work=make('div','reference-worked','');work.append(make('span','reference-expression',parts.length>1?parts.slice(0,-1).join(' ≈ '):''),make('strong','reference-answer',parts[parts.length-1]));row.append(work)}panel.append(row)});
if(v){const units={area:'ft²',convert:'in',grade:'%',masonry:'units',roof:'bundles',paver:'pavers',fertilizer:'bags',lime:'bags',raisedbed:soilMode==='bulk'?'yd³':'bags',concrete:'yd³',gravel:'yd³',mulch:'yd³'};const labels={area:'TOTAL AREA',convert:'TOTAL INCHES',grade:'SLOPE',roof:'BUNDLES TO ORDER',masonry:'UNITS TO ORDER',paver:'PAVERS TO ORDER',fertilizer:'BAGS TO BUY',lime:'BAGS TO BUY'};const total=make('div','reference-total','');total.append(make('span','',labels[t.id]||'TOTAL REQUIRED'),make('strong','',r.main+(t.id==='grade'?'':' ')+units[t.id]));panel.append(total)}
}
function renderCalculator(){$('reference-compartment').open=false;const t=tools.find(x=>x.id===activeId);syncPaverEstimate(t.id);const guideLink=$('current-guide-link');if(guideLink){guideLink.href=guideByTool[t.id];guideLink.textContent='Read the '+t.name+' field guide →'}const model=document.querySelector('.top-meta .version');if(model){model.textContent=instrumentModels[t.category]||'PT-01';model.setAttribute('aria-label','Instrument model '+model.textContent);}$('calc-category').textContent=categories[t.category]+' / '+String(tools.filter(x=>x.category===t.category).findIndex(x=>x.id===t.id)+1).padStart(2,'0');$('calc-title').textContent=$('calc-title').tagName==='H1'?headingForTool(t):t.name;$('calc-description').textContent=t.desc;renderReference(t);grid.innerHTML='';if(t.id==='raisedbed'){const modes=document.createElement('div');modes.className='soil-mode';modes.setAttribute('role','group');modes.setAttribute('aria-label','Soil purchase method');for(const [mode,label] of [['bulk','Bulk delivery'],['bags','Bagged soil']]){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(soilMode===mode));b.addEventListener('click',()=>{if(soilMode===mode)return;const saved=Object.fromEntries(activeFields(t).map(([id])=>[id,$('field-'+id).value]));soilMode=mode;renderCalculator();for(const [id,value] of Object.entries(saved)){const el=$('field-'+id);if(el)el.value=value}refreshCalcLight();grid.querySelector('[aria-pressed="true"]').focus()});modes.append(b)}grid.append(modes)}activeFields(t).forEach(([id,label,unit,placeholder,def])=>{const wrap=document.createElement('div');wrap.className='field';const l=document.createElement('label');l.htmlFor='field-'+id;l.textContent=t.id==='raisedbed'&&id==='waste'?'Extra soil (%)':t.id==='paver'&&id==='waste'?'Paver waste (%)':fieldLabel(id,label,unit);const input=document.createElement('input');input.id='field-'+id;input.name=id;input.type='number';input.inputMode='decimal';input.step='any';input.placeholder=placeholder;input.value=def;const bezel=document.createElement('div');bezel.className='measurement-bezel';const mark=document.createElement('span');mark.className='measurement-unit';mark.setAttribute('aria-hidden','true');mark.textContent=({ft:'FT',in:'IN','cu ft':'FT³',count:'QTY','%':'%'})[unit]||unit.toUpperCase();if(id==='pitch')mark.textContent='IN / 12';if(id==='nitrogenRate')mark.textContent='LB N / 1K FT²';if(id==='limeRate')mark.textContent='LB / 1K FT²';bezel.append(input,mark);wrap.append(l,bezel);grid.append(wrap)});if(lawnTool(t)){const help=document.createElement('p');help.className='lawn-guidance';help.textContent='Sample values are illustrative. Replace them with your actual measurements and recommended rate. '+lawnNotes[t.id];grid.append(help)}showResultPlaceholder();$('copy-result').disabled=true;resetCopyFeedback();$('result-note').textContent='Values are estimates. Verify dimensions on site.';lastText='';refreshCalcLight()}
function readMeasurements(t){const v={};for(const [id] of activeFields(t)){const input=$('field-'+id),n=Number(input.value);if(['density','bagPrice'].includes(id)&&input.value.trim()===''&&!input.validity.badInput)continue;if(input.value.trim()===''||!Number.isFinite(n)){return {invalid:input}}if(['length','width','depth','run','wallWidth','wallHeight','unitWidth','unitHeight','bag','paverLength','paverWidth','density','lawnArea','bagWeight','nitrogen'].includes(id)&&n<=0){return {invalid:input}}if((id==='nitrogen'&&n>100)||(['nitrogenRate','limeRate','bagPrice'].includes(id)&&n<0)||(['feet','inches'].includes(id)&&n<0)||(['waste','baseDepth','sandDepth'].includes(id)&&n<0)||(id==='pitch'&&n<0)||(['bundles','beds'].includes(id)&&(!Number.isInteger(n)||n<=0))){return {invalid:input}}v[id]=n}try{return {v,r:t.calc(v)}}catch(error){if(!(error instanceof RangeError))throw error;return {invalid:$('field-'+activeFields(t)[0][0]),message:'Measurements produce a quantity outside the supported range. Check the dimensions.'}}}
function setCalcLight(state){const b=form.querySelector('.button.primary');b.dataset.state=state;b.title='Calculate — '+({standby:'measurements incomplete',ready:'ready',complete:'calculation complete'}[state]);$('calc-status').textContent=b.title}
function refreshCalcLight(){const t=tools.find(x=>x.id===activeId);setCalcLight(readMeasurements(t).invalid?'standby':'ready')}
function calculate(e){e.preventDefault();const t=tools.find(x=>x.id===activeId),{v,r,invalid,message}=readMeasurements(t);if(invalid){setCalcLight('standby');$('result-note').textContent=message||(lawnTool(t)?'Enter a valid lawn area, recommended rate, product information and bag weight. Optional price and application rates cannot be negative.':t.id==='paver'?'Check the highlighted measurement. Dimensions and density (if entered) must be positive; waste and layer depths may be zero.':'Check the highlighted measurement. Required dimensions and quantities must be valid.');invalid.focus();return}lastText=renderSummary(t,v,r);renderReference(t,v,r);$('result-note').textContent=r.note;$('copy-result').disabled=false;resetCopyFeedback();setCalcLight('complete')}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{const first=tools.find(t=>t.category===b.dataset.category);if(first)selectTool(first.id)}));
$('tool-search').addEventListener('input',renderList);
form.addEventListener('input',()=>{lastText='';$('copy-result').disabled=true;resetCopyFeedback();showResultPlaceholder('RESULT · PRESS CALCULATE AGAIN');$('result-note').textContent='Recalculate to update results.';renderReference(tools.find(x=>x.id===activeId));refreshCalcLight()});
form.addEventListener('submit',calculate);form.addEventListener('reset',()=>setTimeout(()=>{$('reference-compartment').open=false;showResultPlaceholder();$('copy-result').disabled=true;resetCopyFeedback();lastText='';$('result-note').textContent='Values are estimates. Verify dimensions on site.';renderReference(tools.find(x=>x.id===activeId));refreshCalcLight()},0));
let copyTimer,copyGeneration=0;
function resetCopyFeedback(){copyGeneration++;clearTimeout(copyTimer);$('copy-result').dataset.state='ready';$('copy-result').querySelector('.copy-label').textContent='COPY';$('copy-status').textContent=''}
$('copy-result').addEventListener('click',async()=>{if(!lastText)return;const generation=++copyGeneration;clearTimeout(copyTimer);const b=$('copy-result');try{await navigator.clipboard.writeText(lastText);if(generation!==copyGeneration)return;b.dataset.state='copied';b.querySelector('.copy-label').textContent='COPIED';$('copy-status').textContent='Calculation copied to clipboard'}catch{if(generation!==copyGeneration)return;b.dataset.state='error';b.querySelector('.copy-label').textContent='RETRY';$('copy-status').textContent='Copy unavailable. Please retry.'}copyTimer=setTimeout(resetCopyFeedback,1600)});
const searchToggle=$('search-toggle'),searchCompartment=$('search-compartment'),searchInput=$('tool-search');
function setSearchOpen(open,focus=true){setModeOpen(false);searchCompartment.hidden=!open;searchToggle.setAttribute('aria-expanded',String(open));searchToggle.setAttribute('aria-label',open?'Close calculator search':'Open calculator search');if(open){if(focus)searchInput.focus()}else{searchInput.value='';renderList();if(focus)searchToggle.focus()}}
searchToggle.addEventListener('click',()=>setSearchOpen(searchCompartment.hidden));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modeRail.dataset.modeOpen==='true'){e.preventDefault();setModeOpen(false,true)}else if(e.key==='Escape'&&!searchCompartment.hidden){e.preventDefault();setSearchOpen(false)}else if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!document.activeElement.isContentEditable){e.preventDefault();setSearchOpen(true)}});
searchInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const q=searchInput.value.trim().toLowerCase();const match=q&&tools.find(t=>toolMatches(t,q));if(match)selectTool(match.id)}});
window.addEventListener('popstate',()=>{const routeId=toolByRoute[normalizePath(location.pathname)];if(routeId)selectTool(routeId,{updateUrl:false});else{selectTool('area',{updateUrl:false});syncPageMetadata(null)}});

function initializeCalculatorAd() {
  const placement = document.querySelector('.mobile-ad-slot');
  const content = $('mobile-ad-content');
  const ads = window.adsbygoogle;
  if (!placement || !content || typeof ads?.push !== 'function') return;

  function mountAdOnMobile() {
    if (!modeMedia.matches) return;
    modeMedia.removeEventListener('change', mountAdOnMobile);

    const ad = document.createElement('ins');
    ad.className = 'adsbygoogle';
    ad.style.display = 'block';
    ad.dataset.adClient = 'ca-pub-7747641688241238';
    ad.dataset.adSlot = '3973842827';
    ad.dataset.adFormat = 'auto';
    ad.dataset.fullWidthResponsive = 'true';
    content.append(ad);
    placement.dataset.active = 'true';
    placement.hidden = false;

    try {
      ads.push({});
    } catch {
      placement.hidden = true;
      placement.dataset.active = 'false';
      ad.remove();
    }
  }

  modeMedia.addEventListener('change', mountAdOnMobile);
  mountAdOnMobile();
}

window.addEventListener('load', initializeCalculatorAd, { once: true });
syncPageMetadata(initialTool||null);renderList();renderCalculator();
})();
