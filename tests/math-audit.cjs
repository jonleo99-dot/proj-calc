// Run from the repository with: node tests/math-audit.cjs
// Load the actual calculator definitions and reference/validation functions
// without starting the browser application. No third-party packages required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const boundary = "document.querySelectorAll('.tab').forEach(b=>b.addEventListener";
assert.ok(source.includes(boundary), 'Update the test harness if browser initialization changes');
const elements = new Map();
class Element {
  constructor(tagName) { this.tagName=tagName; this.children=[]; this.dataset={}; this.textContent=''; this.value=''; this.validity={badInput:false}; }
  closest() { return this; }
  before() {}
  setAttribute() {}
  addEventListener() {}
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children=children; }
  get text() { return [this.textContent,...this.children.map(c=>c.text)].join(' '); }
}
const document = {getElementById(id) { if(!elements.has(id)) elements.set(id,new Element());return elements.get(id); },createElement(tagName){return new Element(tagName);}};
document.addEventListener = () => {};
const window = {matchMedia: () => ({matches:false,addEventListener(){}})};
const context = {document,window,location:{pathname:'/'}};
vm.runInNewContext(source.slice(0,source.indexOf(boundary))+
  '\n globalThis.audit={tools,readMeasurements,renderReference,renderSummary,paverQuantities,orderCount,decimal,setMode:m=>soilMode=m};})();',context);
const A = context.audit;
const tools = Object.fromEntries(A.tools.map(t=>[t.id,t]));
const get = (id,v) => tools[id].calc(v);
const num = s => Number(s.replace(/,/g,''));
const approx = (actual,expected,tolerance=0.0050000001) => assert.ok(Math.abs(actual-expected)<=tolerance, `${actual} != ${expected} (±${tolerance})`);
const compare = (id,v,main,secondary) => {
  const r=get(id,v);
  if(typeof main==='number')approx(num(r.main),main);else assert.equal(r.main,main);
  if(typeof secondary==='number')approx(num(r.secondaryValue),secondary);else assert.equal(r.secondaryValue,secondary);
  A.setMode(id==='raisedbed'&&v.bag!==undefined?'bags':'bulk');
  const copied=A.renderSummary(tools[id],v,r);
  A.renderReference(tools[id],v,r);
  assert.ok(copied.includes(r.main));
  assert.ok(document.getElementById('formula-note').text.includes(r.main));
  assert.ok(!/NaN|Infinity/.test(copied+' '+document.getElementById('formula-note').text));
  return r;
};
let checks=0;
function test(name,fn){ try {fn();checks++;} catch(e){ console.error('FAIL:',name);throw e; } }
const basePaver = {length:16,width:12,paverLength:8,paverWidth:4,baseDepth:6,sandDepth:1,waste:10};
const soil = {length:8,width:4,depth:12,beds:1,waste:10};
const roof = {length:40,width:30,pitch:6,waste:10,bundles:3};
const masonry = {wallWidth:20,wallHeight:8,unitWidth:8,unitHeight:2.25,waste:5};
const guide = name=>fs.readFileSync(path.join(root,'guides',name,'index.html'),'utf8');
const text = s=>s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').trim();
const example=(name,expected)=>assert.ok(text(guide(name).match(/<p class="example-result">[\s\S]*?<\/p>/)[0]).includes(expected),name);
const rows=name=>[...guide(name).match(/<tbody>([\s\S]*?)<\/tbody>/)[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r=>[...r[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(c=>text(c[2])));
const dims=s=>s.match(/[\d.]+/g).map(Number);

test('input recap starts collapsed and measurements are retained in text', () => {
  const t = tools.paver;
  const values = {...basePaver, density:1.5};
  const copied = A.renderSummary(t, values, get('paver', values));
  const recap = document.getElementById('result-content').children.find(el => el.className === 'summary-dimensions');
  assert.equal(recap.tagName, 'details');
  assert.equal(recap.children[0].tagName, 'summary');
  assert.equal(recap.children[0].textContent, 'Inputs used');
  assert.ok(!recap.open);
  assert.match(copied, /Patio length: 16 ft/);
  assert.match(copied, /Compacted gravel density: 1.5 US tons\/yd³/);
});

// All twelve published worked examples, including both soil modes and optional weight.
test('area guide example',()=>{compare('area',{length:24,width:12},'288.00','72.00');example('how-to-calculate-square-footage-and-perimeter','288 sq ft of surface and 72 linear ft')});
test('feet and inches guide example',()=>{compare('convert',{feet:5,inches:7.5},'67.50','5.625');example('how-to-convert-feet-and-inches','67.5 inches or 5.625 decimal feet')});
test('concrete guide example',()=>{compare('concrete',{length:20,width:10,depth:4,waste:5},'2.59','2.47');example('how-to-calculate-concrete-yards','2.59 cubic yards')});
test('gravel guide example',()=>{compare('gravel',{length:30,width:12,depth:3,waste:10},'3.67','3.33');example('how-to-calculate-gravel-and-stone','3.67 cubic yards')});
test('mulch guide example',()=>{compare('mulch',{length:25,width:10,depth:3,waste:5},'2.43','2.31');example('how-to-calculate-mulch-and-topsoil-yards','2.43 cubic yards')});
test('grade guide example',()=>{compare('grade',{run:20,rise:6},'2.50','1 : 40.0');example('how-to-calculate-slope-percent-and-rise-run','2.5% grade, or 1:40')});
test('masonry guide example',()=>{compare('masonry',masonry,'1,102','1,049');example('how-to-calculate-brick-and-block-quantity','1,102 units')});
test('static paver example matches calculator output', () => {
  const page = fs.readFileSync(path.join(root, 'paver-calculator', 'index.html'), 'utf8');
  const section = page.match(/<section[^>]+id="paver-worked-estimate"[^>]*>[\s\S]*?<\/section>/);
  assert.ok(section, 'paver estimate should exist in the initial HTML');
  assert.ok(!/\shidden(?:[\s=>])/.test(section[0].split('>')[0] + '>'));
  const body = text(section[0]);
  const result = get('paver', basePaver);
  assert.match(body, /16 × 12 ft patio/);
  assert.match(body, /192 sq ft/);
  assert.match(body, /8 × 4 in installed paver dimensions/);
  assert.match(body, /10% waste allowance/);
  assert.ok(body.includes(result.main + ' pavers'));
  assert.ok(body.includes(result.extra[0][1] + ' of compacted gravel at 6 in deep'));
  assert.ok(body.includes(result.extra[1][1] + ' of bedding sand at 1 in deep'));
});
test('paver guide example',()=>{const r=compare('paver',{...basePaver,density:1.5},'951','192.00');assert.equal(r.extra.map(e=>e[1]).join('|'),'3.56 yd³|0.59 yd³|5.33 US tons');example('how-many-pavers-do-i-need','951 pavers, 3.56 cubic yards of compacted gravel and 0.59 cubic yards of bedding sand')});
test('soil guide bulk example',()=>{compare('raisedbed',soil,'1.30','35.20');example('how-much-soil-for-a-raised-garden-bed','1.30 cubic yards of bulk soil or 18 two-cubic-foot bags')});
test('soil guide bag example',()=>compare('raisedbed',{...soil,bag:2},'18','35.20'));
test('roof guide example',()=>{const r=compare('roof',roof,'45','14.76');assert.match(r.note,/1341.64 sq ft.*1475.80 sq ft/);example('how-to-calculate-roofing-squares-and-shingle-bundles','45 bundles')});

// Every numeric row in all eight Field Guide reference tables.
let tableRows=0;
function table(name,fn){for(const row of rows(name)){test(name+': '+row[0],()=>fn(row));tableRows++;}}
table('how-to-calculate-concrete-yards',([s,base,order])=>{const [length,width]=dims(s),exact=length*width*4/324;approx(num(base),exact);approx(num(order),exact*1.05);compare('concrete',{length,width,depth:4,waste:5},order,base)});
table('how-to-calculate-gravel-and-stone',([s,ft,yd])=>{const [depth]=dims(s);approx(num(ft),100*depth/12);approx(num(yd),100*depth/324);compare('gravel',{length:10,width:10,depth,waste:0},yd,yd)});
table('how-to-calculate-mulch-and-topsoil-yards',([s,coverage])=>{const [depth]=dims(s),[area]=dims(coverage);assert.equal(area,324/depth);compare('mulch',{length:area,width:1,depth,waste:0},'1.00','1.00')});
table('how-much-soil-for-a-raised-garden-bed',([s,d,ft])=>{const [length,width]=dims(s),[depth]=dims(d);assert.equal(num(ft),length*width*depth/12);compare('raisedbed',{length,width,depth,beds:1,waste:0},num(ft)/27,num(ft))});
table('how-to-calculate-slope-percent-and-rise-run',([s,pct,ratio])=>{const [rise]=dims(s),[p]=dims(pct);approx(p,rise/120*100,1e-10);assert.equal(ratio,'1:'+120/rise);const r=get('grade',{run:10,rise});approx(num(r.main),p,1e-10);assert.equal(Number(r.secondaryValue.split(':')[1]),120/rise)});
const tapeInches=[1/8,1/4,3/8,1/2,3/4,6,9];let tapeIndex=0;
table('how-to-convert-feet-and-inches',([s,inches,feet])=>{const i=tapeInches[tapeIndex++];assert.equal(num(inches),i);approx(num(feet),i/12,0.0000050001);const r=get('convert',{feet:0,inches:i});assert.equal(num(r.main),i);approx(num(r.secondaryValue),i/12,0.0000050001)});
table('how-to-calculate-roofing-squares-and-shingle-bundles',([pitch,factor])=>{const [p]=dims(pitch);approx(num(factor),Math.sqrt(144+p*p)/12,0.0005000001);const result=get('roof',{length:100,width:100,pitch:p,waste:0,bundles:3});approx(num(result.secondaryValue),100*Math.sqrt(144+p*p)/12);assert.equal(num(result.main),Math.ceil(300*Math.sqrt(144+p*p)/12))});
table('how-many-pavers-do-i-need',([area,count,gravel,sand])=>{const a=num(area);assert.equal(num(count),Math.ceil(a*144/32*110/100));approx(num(gravel),a*6/324);approx(num(sand),a/324);const r=get('paver',{...basePaver,length:a,width:1});assert.equal(num(r.main),num(count));assert.equal(r.extra.map(e=>e[1]).join('|'),gravel+' yd³|'+sand+' yd³')});

// Product-specific boundary, precision, and validation regressions.
test('excess soil bag at exact integer boundary',()=>compare('raisedbed',{length:5,width:5,depth:12,beds:1,waste:10,bag:0.5},'55','27.50'));
test('fractional soil order rounds UP',()=>compare('raisedbed',{length:5.01,width:5,depth:12,beds:1,waste:10,bag:0.5},'56',27.555));
test('roof exact boundary (previously 22)',()=>compare('roof',{length:25,width:25,pitch:0,waste:12,bundles:3},'21','7.00'));
test('roof fractional bundle rounds UP',()=>compare('roof',{length:25.01,width:25,pitch:0,waste:12,bundles:3},'22',7.0028));
test('masonry exact waste-adjusted boundary',()=>compare('masonry',{wallWidth:31.25,wallHeight:1,unitWidth:7.125,unitHeight:11.625,waste:10},'55','50'));
test('masonry rounds twice by design',()=>compare('masonry',{wallWidth:31.26,wallHeight:1,unitWidth:7.125,unitHeight:11.625,waste:10},'57','51'));
test('paver exact boundary and zero layers',()=>{const r=compare('paver',{...basePaver,length:10,width:10,baseDepth:0,sandDepth:0},'495','100.00');assert.equal(r.extra.map(e=>e[1]).join('|'),'0.00 yd³|0.00 yd³')});
test('paver no waste, optional density',()=>{const r=compare('paver',{...basePaver,waste:0},'864','192.00');assert.equal(r.extra.length,2)});
test('paver tiny coverage and order minimum',()=>{const r=compare('paver',{...basePaver,length:.01,width:.01},'1','<0.01');assert.equal(r.extra[0][1],'<0.01 yd³')});
test('slope falling, flat, shallow, steep',()=>{compare('grade',{run:20,rise:-6},'-2.50','1 : 40.0');compare('grade',{run:10,rise:0},'0.00','FLAT');compare('grade',{run:1000,rise:0.1},'0.000833','1 : 120000.0');compare('grade',{run:1,rise:360},'3000.00','1 : 0.03333')});
test('exact tiny positive volume is not zero',()=>{for(const id of ['concrete','gravel','mulch'])assert.ok(num(get(id,{length:1,width:1,depth:.1,waste:0}).main)>0)});
test('area/perimeter different shapes, same area',()=>{compare('area',{length:12,width:12},'144.00','48.00');compare('area',{length:18,width:8},'144.00','52.00')});
test('converter common fractional and zero values',()=>{compare('convert',{feet:0,inches:.0625},'0.0625','0.00521');compare('convert',{feet:5,inches:6},'66.00','5.500');compare('convert',{feet:0,inches:0},'0.00','0.000')});
test('multiple garden beds, no allowance',()=>compare('raisedbed',{...soil,beds:3,waste:0,bag:2},'48','96.00'));
test('decimal midpoint display',()=>{assert.equal(A.decimal(1.005),'1.01');assert.equal(A.decimal(2.675),'2.68')});
test('positive purchase quantity never rounds down to zero',()=>{assert.equal(A.orderCount(.000000001),1);assert.equal(A.orderCount(10.000001),11)});
function validate(id,overrides={},mode='bulk'){
 A.setMode(mode);const t=tools[id];
 for(const [name,,, ,def] of t.fields){document.getElementById('field-'+name).value=String(name in overrides?overrides[name]:def);}
 return A.readMeasurements(t);
}
const fertilizer={lawnArea:5000,nitrogen:25,nitrogenRate:.5,bagWeight:20,bagPrice:24};
const lime={lawnArea:5000,limeRate:30,bagWeight:40,bagPrice:7};
test('valid default measurements for the original calculators',()=>{for(const t of A.tools.filter(t=>!['fertilizer','lime'].includes(t.id)))assert.ok(validate(t.id).r,t.id);assert.ok(validate('raisedbed',{},'bags').r)});
test('lawn default inputs match the field guide examples',()=>{const f=validate('fertilizer').r,l=validate('lime').r;assert.equal(f.main,'1');assert.equal(f.secondaryValue,'10.00');assert.equal(f.extra[2][1],'$24.00');assert.equal(l.main,'4');assert.equal(l.secondaryValue,'150.00');assert.equal(l.extra[1][1],'$28.00');assert.ok(validate('fertilizer',{nitrogenRate:''}).invalid);assert.ok(validate('lime',{limeRate:''}).invalid)});
test('fertilizer guide example',()=>{const r=compare('fertilizer',fertilizer,'1','10.00');assert.equal(r.extra.map(e=>e[1]).join('|'),'2.50 lb N|20.00 lb|$24.00');example('how-much-lawn-fertilizer-do-i-need','10 lb of fertilizer; buy 1 bag for $24')});
test('lime guide example',()=>{const r=compare('lime',lime,'4','150.00');assert.equal(r.extra.map(e=>e[1]).join('|'),'160.00 lb|$28.00');example('how-much-lawn-lime-do-i-need','150 lb of lime; buy 4 bags for $28')});
test('fertilizer exact bag boundary and fractional round-up',()=>{compare('fertilizer',{...fertilizer,lawnArea:10000},'1','20.00');compare('fertilizer',{...fertilizer,lawnArea:10001},'2',20.002)});
test('lime exact bag boundary and fractional round-up',()=>{compare('lime',{...lime,lawnArea:4000,limeRate:20},'2','80.00');compare('lime',{...lime,lawnArea:4001,limeRate:20},'3','80.02')});
test('zero recommendation means no purchase',()=>{const f=compare('fertilizer',{...fertilizer,nitrogenRate:0},'0','0.00');const l=compare('lime',{...lime,limeRate:0},'0','0.00');assert.equal(f.extra[2][1],'$0.00');assert.equal(l.extra[1][1],'$0.00')});
test('optional price, including zero price',()=>{const f=validate('fertilizer',{...fertilizer,bagPrice:''}).r;assert.equal(f.extra.length,2);const l=validate('lime',{...lime,bagPrice:0}).r;assert.equal(l.extra[1][1],'$0.00')});
test('lawn invalid inputs',()=>{for(const [id,base,field,value] of [['fertilizer',fertilizer,'nitrogen',0],['fertilizer',fertilizer,'nitrogen',101],['fertilizer',fertilizer,'nitrogenRate',-1],['fertilizer',fertilizer,'nitrogenRate',''],['lime',lime,'limeRate',-1],['lime',lime,'limeRate',''],['lime',lime,'lawnArea',0],['lime',lime,'bagWeight',0],['lime',lime,'bagPrice',-1],['fertilizer',fertilizer,'lawnArea',1e308]])assert.ok(validate(id,{...base,[field]:value}).invalid,field)});
test('fertilizer fractional nitrogen percentage',()=>{compare('fertilizer',{lawnArea:1000,nitrogen:12.5,nitrogenRate:.5,bagWeight:4},'1','4.00')});
test('lime tiny nonzero recommendation',()=>{compare('lime',{lawnArea:1,limeRate:.001,bagWeight:40},'1','0.000001')});

test('invalid measurements: blanks, zero, negative, non-integer',()=>{for(const [id,values,mode] of [['area',{length:''}],['area',{width:0}],['convert',{feet:-1}],['concrete',{depth:0}],['gravel',{waste:-1}],['grade',{run:0}],['masonry',{unitHeight:0}],['paver',{density:-1}],['paver',{sandDepth:-1}],['raisedbed',{beds:1.5}],['raisedbed',{bag:0},'bags'],['roof',{bundles:2.5}],['roof',{pitch:-1}]])assert.ok(validate(id,values,mode).invalid,id)});
test('out-of-range result never shows Infinity or unsafe count',()=>{for(const [id,values] of [['area',{length:1e308,width:1e308}],['convert',{feet:1e308}],['concrete',{length:1e308}],['paver',{paverLength:1e-100}],['roof',{length:1e308}],['masonry',{wallWidth:1e308}],['grade',{run:1e-308}],['raisedbed',{length:1e308}]])assert.ok(validate(id,values).invalid,id)});
console.log(`PASS: ${checks} test groups, including all twelve guide examples and ${tableRows} published table rows.`);
