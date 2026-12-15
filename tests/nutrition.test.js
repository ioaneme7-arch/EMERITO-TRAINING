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
