const test=require('node:test');
const assert=require('node:assert/strict');
const nutrition=require('../nutrition-utils.js');

test('portion scales per-100g macros and calories',()=>{
 const p=nutrition.portion('chicken',200);
 assert.equal(p.calories,330);
 assert.equal(p.protein,62);
 assert.equal(p.carbs,0);
 assert.equal(p.grams,200);
});
test('invalid portions are rejected',()=>{
 assert.equal(nutrition.portion('missing',100),null);
 assert.equal(nutrition.portion('rice',0),null);
 assert.equal(nutrition.portion('rice',-20),null);
});
test('daily totals aggregate macros and water',()=>{
 const t=nutrition.totals([{calories:100,protein:10,carbs:5,fats:2,water:250},{calories:200,protein:20,carbs:30,fats:4,water:500}]);
 assert.deepEqual(t,{calories:300,protein:30,carbs:35,fats:6,water:750});
});
test('nutrition entries reject negative or non-numeric values',()=>{
 assert.equal(nutrition.validEntry({name:'Pollo',calories:100,protein:20}),true);
 assert.equal(nutrition.validEntry({name:'Pollo',calories:-1}),false);
 assert.equal(nutrition.validEntry({name:'Pollo',protein:'abc'}),false);
 assert.equal(nutrition.validEntry({name:'  '}),false);
});
test('food catalogue has unique ids and complete macro data',()=>{
 const ids=nutrition.foods.map(x=>x.id);
 assert.equal(new Set(ids).size,ids.length);
 assert.ok(nutrition.foods.length>=15);
 for(const f of nutrition.foods)for(const k of ['kcal','protein','carbs','fats'])assert.ok(Number.isFinite(f[k])&&f[k]>=0);
});

const fs=require('node:fs');
const path=require('node:path');
test('exercise video player keeps iOS inline and manual playback fallbacks',()=>{
 const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
 assert.match(app,/playsinline/);
 assert.match(app,/webkit-playsinline/);
 assert.match(app,/controls preload="none"/);
 assert.match(app,/data-action="play-exercise-video"/);
 assert.match(app,/video-unavailable/);
});
test('nutrition helpers load before the application and are cached by the PWA',()=>{
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
 assert.ok(html.indexOf('nutrition-utils.js')<html.indexOf('app.js'));
 assert.match(sw,/nutrition-utils\.js/);
});

test('nutrition screen renders progress against configured daily targets',()=>{
 const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
 assert.match(app,/nutrition-progress-list/);
 assert.match(app,/progress\(key\)/);
 assert.match(app,/apply-food-preset/);
});
