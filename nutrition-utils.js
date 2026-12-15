/* EMERITO nutrition helper library. Values are approximate per 100 g edible portion. */
(function(root){
  const foods=[
    {id:'chicken',name:'Pechuga de pollo cocinada',kcal:165,protein:31,carbs:0,fats:3.6},
    {id:'beef',name:'Ternera magra cocinada',kcal:190,protein:29,carbs:0,fats:8},
    {id:'rice',name:'Arroz blanco cocido',kcal:130,protein:2.7,carbs:28,fats:0.3},
    {id:'pasta',name:'Pasta cocida',kcal:158,protein:5.8,carbs:30.9,fats:0.9},
    {id:'egg',name:'Huevo entero',kcal:143,protein:12.6,carbs:0.7,fats:9.5},
    {id:'oats',name:'Avena',kcal:389,protein:16.9,carbs:66.3,fats:6.9},
    {id:'banana',name:'Plátano',kcal:89,protein:1.1,carbs:22.8,fats:0.3},
    {id:'potato',name:'Patata cocida',kcal:87,protein:1.9,carbs:20.1,fats:0.1},
    {id:'salmon',name:'Salmón',kcal:208,protein:20.4,carbs:0,fats:13.4},
    {id:'tuna',name:'Atún al natural escurrido',kcal:116,protein:25.5,carbs:0,fats:0.8},
    {id:'lentils',name:'Lentejas cocidas',kcal:116,protein:9,carbs:20.1,fats:0.4},
    {id:'bread',name:'Pan integral',kcal:247,protein:13,carbs:41,fats:4.2},
    {id:'tomato',name:'Tomate',kcal:18,protein:0.9,carbs:3.9,fats:0.2},
    {id:'pepper',name:'Pimiento rojo',kcal:31,protein:1,carbs:6,fats:0.3},
    {id:'olive-oil',name:'Aceite de oliva',kcal:884,protein:0,carbs:0,fats:100},
    {id:'almonds',name:'Almendras',kcal:579,protein:21.2,carbs:21.6,fats:49.9},
    {id:'yogurt',name:'Yogur griego natural',kcal:97,protein:9,carbs:3.6,fats:5},
    {id:'gnocchi',name:'Ñoquis cocidos',kcal:150,protein:3.5,carbs:31,fats:1}
  ];
  const round=(n,d=1)=>Math.round((Number(n)||0)*10**d)/10**d;
  function portion(foodId,grams){
    const food=foods.find(x=>x.id===foodId),g=Number(grams);
    if(!food||!Number.isFinite(g)||g<=0)return null;
    const factor=g/100;
    return {name:food.name,grams:g,calories:Math.round(food.kcal*factor),protein:round(food.protein*factor),carbs:round(food.carbs*factor),fats:round(food.fats*factor),water:0,source:'EMERITO · valores aproximados'};
  }
  function totals(entries){
    return (entries||[]).reduce((a,e)=>({calories:a.calories+(Number(e.calories)||0),protein:a.protein+(Number(e.protein)||0),carbs:a.carbs+(Number(e.carbs)||0),fats:a.fats+(Number(e.fats)||0),water:a.water+(Number(e.water)||0)}),{calories:0,protein:0,carbs:0,fats:0,water:0});
  }
  function validEntry(e){
    if(!e||!String(e.name||'').trim())return false;
    return ['calories','protein','carbs','fats','water'].every(k=>Number.isFinite(Number(e[k]??0))&&Number(e[k]??0)>=0);
  }
  const api={foods,portion,totals,validEntry};
  root.EMERITO_NUTRITION=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
