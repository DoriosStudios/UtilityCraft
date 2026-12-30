import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,o)=>fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n');
const crusher=read('RP/ui/machines/crusher.json');
const book=read('RP/ui/recipes/crusher.json');
const resources={
 water:{texture:'textures/static/images/water',names:['Water','Agua','\u00c1gua']},
 hydrogen_gas:{texture:'textures/static/images/hydrogen_gas',names:['Hydrogen','Hidr\u00f3geno','Hidrog\u00eanio']},
 oxygen_gas:{texture:'textures/static/images/oxygen_gas',names:['Oxygen','Ox\u00edgeno','Oxig\u00eanio']},
 methane_gas:{texture:'textures/static/images/methane_gas',names:['Methane','Metano','Metano']},
 'utilitycraft:charcoal_dust':{texture:'textures/items/dusts/charcoal_dust',names:['Charcoal Dust','Polvo de carb\u00f3n vegetal','P\u00f3 de carv\u00e3o vegetal']},
};
const localeNames=['en_US','es_MX','pt_BR'];
const translations=localeNames.map(()=>({}));
function translate(key,values){values.forEach((v,i)=>translations[i][key]=v);return key;}
const visible=(control)=>[{binding_type:'view',source_control_name:control,source_property_name:'#toggle_state',target_property_name:'#visible',resolve_sibling_scope:false}];
function image(texture,size,offset,layer=2){return {type:'image',texture,size,offset,anchor_from:'top_left',anchor_to:'top_left',layer};}
function label(text,size,offset,scale=0.55){return {type:'label',text,size,offset,anchor_from:'top_left',anchor_to:'top_left',text_alignment:'left',font_scale_factor:scale,color:[1,1,1],shadow:true,layer:8};}
const common={namespace:'uc'};
// Use the vanilla 18x18 recipe hover. Keep the ends fixed and stretch only the middle.
// The pair keeps the original height, so each of its three strips spans all 18 pixels.
function slicedHover(border,stretchHeight){
 const middle=18-2*border,fill='100% - '+(2*border)+'px';
 const axis=[[0,border,border],[border,middle,fill],[18-border,border,border]];
 const rows=stretchHeight?axis:[[0,18,18]];
 const anchors=[['top_left','top_middle','top_right'],['left_middle','center','right_middle'],['bottom_left','bottom_middle','bottom_right']];
 const controls=[];
 rows.forEach(([v,h,height],y)=>axis.forEach(([u,w,width],x)=>{
  const anchor=anchors[stretchHeight?y:1][x];
  controls.push({[anchor+'@uc.toggle_hover_image']:{
   anchor_from:anchor,anchor_to:anchor,size:[width,height],uv:[u,v],uv_size:[w,h],bilinear:false,keep_ratio:false
  }});
 }));
 return {type:'panel',size:['100%','100%'],controls};
}
common.fluid_pair_hover=slicedHover(1,false);
common.fluid_row_hover=slicedHover(2,true);
// Keep the working standard selector; draw both output icons above it.
common.fluid_pair_recipe_toggle={type:'panel',size:[42,18],
 '$recipe_icon|default':'','$recipe_icon_2|default':'','$pair_default_state|default':false,controls:[
  {'button@uc.recipe_toggle':{size:[42,18],$toggle_size:[42,18],$has_toggle_icon:false,$toggle_default_state:'$pair_default_state',$toggle_hover_background:'uc.fluid_pair_hover'}},
  {first_icon:image('$recipe_icon',[16,16],[2,1],1)},
  {plus:{...label('+',[6,10],[18,4],0.8),layer:1}},
  {second_icon:image('$recipe_icon_2',[16,16],[24,1],1)}
 ]};
common['fluid_recipe_ingredient@uc.recipe_toggle']={size:[16,16],$toggle_size:[16,16],$toggle_icon_size:[16,16],$toggle_group:false,$toggle_layer:7,
 $toggle_unchecked:'textures/ui/slots/transparent_slot',$toggle_checked:'textures/ui/slots/transparent_slot',
 $toggle_unchecked_hover:'textures/ui/slots/transparent_slot',$toggle_checked_hover:'textures/ui/slots/transparent_slot'};
write('RP/ui/recipes/fluid_core.json',common);
// Align the entire hit area with the Magmatic Chamber's 126px strips.
// The shared scroll viewport centers the first 18px slot at the row origin.
function fluidRow(group,height,content){
 const size=[126,height];
 const button={
  size,$toggle_size:size,$has_toggle_icon:false,
  $toggle_name:group,$toggle_default_state:'$row_default_state',
  // The icon tooltip would cover the labels on a full-width row.
  $toggle_hover_text_localize:false,$toggle_checked_hover_text_localize:false,
  $toggle_unchecked:'textures/ui/toggle_button/recipe_base_unchecked',
  $toggle_hover_background:'uc.fluid_row_hover'
 };
 return {type:'panel',size,'$row_default_state|default':false,controls:[{row:{
  type:'panel',size,offset:[54,0],controls:[{'button@uc.recipe_toggle':button},...content]
 }}]};
}
const rowCenter=11;
const chemicalRow=fluidRow('chemical_converter_recipes',2*rowCenter,[
   {frame:image('textures/ui/recipe_book_item_bg',[18,18],[3,rowCenter-9],1)},
   {icon:image('$recipe_icon',[16,16],[4,rowCenter-8],2)},
   {name:{...label('$recipe_name',[100,'default'],[24,rowCenter-8],0.65),localize:true,shadow:false,color:[0.21,0.21,0.21],layer:2}},
   {amount:{...label('$recipe_amount',[100,'default'],[24,rowCenter+2],0.55),localize:false,shadow:false,color:[0.28,0.32,0.41],layer:2}}
]);

function rowLabel(text,x,y,width,scale,localize=true,alignment='left'){
 return {...label(text,[width,'default'],[x,y],scale),text_alignment:alignment,
  localize,shadow:false,color:localize?[0.21,0.21,0.21]:[0.28,0.32,0.41],layer:2};
}
function electrolyzerOutput(id,x){
 return [
  {[id+'_frame']:image('textures/ui/recipe_book_item_bg',[18,18],[x,3],1)},
  {[id+'_icon']:image('$'+id+'_icon',[16,16],[x+1,4])},
  {[id+'_name']:rowLabel('$'+id+'_name',x+20,5,37,0.6)},
  {[id+'_amount']:rowLabel('$'+id+'_amount',x+20,13,36,0.55,false)}
 ];
}
// Stretch only the solid fill. Preserving its square aspect ratio leaves a dot or a square.
function electrolyzerBand(y,height,alpha){
 return {...image('textures/ui/black_background',[124,height],[1,y],1),keep_ratio:false,alpha};
}
const electrolyzerRow=fluidRow('electrolyzer_recipes',38,[
 ...electrolyzerOutput('output_1',3),
 {plus:rowLabel('+',59,8,8,0.75,false,'center')},
 ...electrolyzerOutput('output_2',68),
 {divider:electrolyzerBand(23,1,0.2)},
 {input_strip:electrolyzerBand(24,13,0.08)},
 {requires_label:rowLabel('ui.utilitycraft:recipe.electrolyzer.requires',3,28,24,0.5)},
 {input_frame:image('textures/ui/recipe_book_item_bg',[10,10],[27,25],2)},
 {input_icon:image('$input_icon',[8,8],[28,26],3)},
 {input_name:rowLabel('$input_name',39,28,59,0.5)},
 {input_amount:rowLabel('$input_amount',99,28,24,0.5,false,'right')}
]);
for(const machine of ['electrolyzer','chemical_converter']){
 const script=fs.readFileSync('BP/scripts/config/recipes/'+machine+'.js','utf8');
 const match=script.match(/const defaultRecipes = (\{[\s\S]*?\n\});/);assert(match,'default recipes');
 const recipes=JSON.parse(match[1]);
 const live=read('RP/ui/'+machine+'.json');
 const top=live[machine+'_top'];
 top['$energy_bar_offset|default']=[-101,-13];
 top['$energy_bar_bg_texture|default']='textures/ui/toggle_button/left_bg';
 const energy=top.controls.find(c=>c['energy@uc.energy_bar'])['energy@uc.energy_bar'];
 energy.offset='$energy_bar_offset';energy.$bar_bg_texture='$energy_bar_bg_texture';
 top.controls=top.controls.filter(c=>!Object.keys(c).some(k=>k.startsWith('recipe_overlays@')));
 const defs={namespace:'uc'};
 defs[machine+'_recipe_row']=machine==='chemical_converter'?chemicalRow:electrolyzerRow;
 const buttons={type:'stack_panel',anchor_from:'top_left',anchor_to:'top_left',size:[126,'100%c'],offset:[0,-1],orientation:'vertical',controls:[]};
 const preview={type:'collection_panel',anchor_from:'center',anchor_to:'center',size:[162,72],collection_name:'container_items',$item_collection_name:'container_items'};
 const recipeControls=[];
 let index=0;
 for(const [key,recipe] of Object.entries(recipes)){
  const id=machine+'_'+index,select=id+'_recipe',prefix='ui.utilitycraft:recipe.'+id;
  const inputs=key.split('|');
  const parts=[];
  const lookup=k=>top.controls.find(c=>c[k])?.[k];
  const bar=(control,type,amount,outline,role)=>{if(!type||type==='empty'||!amount)return;const offset=lookup(control).offset;parts.push({type,amount,outline,role,x:93.1+offset[0],bottom:65+offset[1],kind:'fluid'});};
  if(machine==='electrolyzer'){
   bar('input@uc.liquid_input_1_bar',inputs[0],recipe.required_liquid,'input_1',0);
   bar('gas_input@uc.liquid_input_2_bar',inputs[1],recipe.required_gas,'input_2',0);
   bar('output1@uc.liquid_output_1_bar',recipe.output1.type,recipe.output1.amount,'output_1',1);
   bar('output2@uc.liquid_output_2_bar',recipe.output2.type,recipe.output2.amount,'output_2',1);
  }else{
   if(inputs[0]!=='empty'&&recipe.required_items)parts.push({type:inputs[0],amount:recipe.required_items,outline:'input_1',role:0,x:81+lookup('input_item@uc.input_1_slot').offset[0],kind:'item',slotIndex:lookup('input_item@uc.input_1_slot').collection_index,slotY:lookup('input_item@uc.input_1_slot').offset[1]});
   bar('input_liquid@uc.liquid_input_2_bar',inputs[1],recipe.required_liquid,'input_2',0);
   bar('input_gas@uc.liquid_input_3_bar',inputs[2],recipe.required_gas,'input_3',0);
   bar('output_gas@uc.liquid_output_1_bar',recipe.output_gas.type,recipe.output_gas.amount,'output_1',1);
  }
  const outputs=parts.filter(p=>p.role===1);
  const tooltip=translate(prefix+'.summary',localeNames.map((_,lang)=>outputs.map(p=>resources[p.type].names[lang]+(machine==='chemical_converter'?' '+p.amount+' mB':'')).join('\\n')));
  if(machine==='chemical_converter'){
   const result=outputs[0];
   buttons.controls.push({[id+'_toggle@uc.chemical_converter_recipe_row']:{
    $toggle_index:index,$toggle_control_name:select,$row_default_state:index===0,
    $recipe_icon:resources[result.type].texture,$recipe_name:translate(prefix+'.name',resources[result.type].names),
    $recipe_amount:result.amount+' mB'
   }});
  }else if(outputs.length===2 && parts.length===3){
   const row={$toggle_index:index,$toggle_control_name:select,$row_default_state:index===0};
   for(const [i,field] of ['input','output_1','output_2'].entries()){
    const {type,amount}=parts[i];
    row['$'+field+'_icon']=resources[type].texture;
    row['$'+field+'_name']=translate(prefix+'.'+field+'_name',resources[type].names);
    row['$'+field+'_amount']=amount+' mB';
   }
   buttons.controls.push({[id+'_toggle@uc.electrolyzer_recipe_row']:row});
  }else{
   // Keep the existing compact fallback for other input and output counts.
   const toggle={$toggle_name:machine+'_recipes',$toggle_index:index,$toggle_control_name:select,$toggle_hover_text:tooltip,$recipe_icon:resources[outputs[0].type].texture};
   if(outputs.length===2)Object.assign(toggle,{$recipe_icon_2:resources[outputs[1].type].texture,anchor_from:'center',anchor_to:'left_middle',offset:[-9,0],$pair_default_state:index===0});
   else Object.assign(toggle,{$toggle_default_state:index===0,anchor_from:'top_left',anchor_to:'top_left',offset:[0,0]});
   buttons.controls.push({['row_'+index]:{type:'panel',size:[126,20],controls:[{[id+'_toggle@uc.'+(outputs.length===2?'fluid_pair_recipe_toggle':'recipe_toggle')]:toggle}]}});
  }
  const controls=[];
  for(let n=0;n<parts.length;n++){
   const p=parts[n],resource=resources[p.type];assert(resource,p.type);
   if(p.kind==='item'){
    const slot={collection_index:p.slotIndex,$slot_offset:[p.x-81,p.slotY-27],$slot_red_size:[16,16],$slot_item_texture:resource.texture,$has_slot_hover:false,$has_slot_count:p.amount>1};
    if(p.amount>1)slot.$slot_count_text=String(p.amount);
    controls.push({['item_'+n+'@uc.recipe_slot_overlay']:slot});
    continue;
   }
   const detail=translate(prefix+'.ingredient_'+n,localeNames.map((_,lang)=>resource.names[lang]+'\\n'+(p.role?['Produces','Produce','Produz'][lang]:['Requires','Requiere','Requer'][lang])+': '+p.amount+' mB'));
   // Overlay the bottom 16px of the live bar; preserve its frame and real contents.
   controls.push({['fluid_'+n+'@uc.fluid_recipe_ingredient']:{anchor_from:'top_left',anchor_to:'top_left',offset:[p.x-8,p.bottom-16],$recipe_icon:resource.texture,$toggle_control_name:id+'_ingredient_'+n,$toggle_name:id+'_ingredient_'+n,$toggle_hover_text:detail}});
  }
  recipeControls.push({[id+'_preview']:{type:'collection_panel',size:[162,72],collection_name:'container_items',$item_collection_name:'container_items',bindings:visible(select),controls}});
  index++;
 }
 // Match the Crusher extension paths while keeping the full fluid bar layout.
 buttons.controls.push(
  {addon_recipe_rows:{type:'stack_panel',size:[126,'100%c'],orientation:'vertical',controls:[]}},
  {recipes_bottom_padding:{type:'panel',size:[126,8]}}
 );
 recipeControls.push({addon_recipe_panels:{type:'panel',anchor_from:'center',anchor_to:'center',size:[162,72],controls:[]}});
 defs[machine+'_recipes_panel']={...preview,controls:[{
  recipes_panel:{...preview,layer:0,bindings:visible('recipes_toggle_button'),controls:recipeControls}
 }]};
 defs[machine+'_recipes_buttons']=buttons;
 defs[machine+'_recipes_side_panel']=JSON.parse(JSON.stringify(book.crusher_recipes_side_panel).replaceAll('crusher_recipes_buttons',machine+'_recipes_buttons'));
 defs[machine+'_recipes_connector']=structuredClone(book.crusher_recipes_connector);
 write('RP/ui/recipes/'+machine+'.json',defs);
 top.controls.push({['recipe_overlays@uc.'+machine+'_recipes_panel']:{}});
 // Both views render the same live machine; only its enclosing panel is displaced.
 const root=JSON.parse(JSON.stringify(crusher.utility_panel).replaceAll('crusher',machine));
 function route(o,inRecipe=false){for(const[k,v]of Object.entries(o)){
  if(k===machine+'_top@'+machine+'.'+machine+'_top'&&inRecipe){
   v.$energy_bar_offset=[97,64];v.$energy_bar_bg_texture='textures/ui/toggle_button/right_bg';
   v.$io_gases_toggle_control_name='io_gases_toggle_button_recipes';
  }
  if(v&&typeof v==='object')route(v,inRecipe||k==='recipes_content');
 }}route(root);
 live.utilitycraft_panel=root;
 write('RP/ui/'+machine+'.json',live);
}
for(let i=0;i<localeNames.length;i++){
 const file='RP/texts/'+localeNames[i]+'.lang';let text=fs.readFileSync(file,'utf8');
 text=text.split(/\r?\n/).filter(l=>!/^ui\.utilitycraft:recipe\.(electrolyzer|chemical_converter)_\d+\./.test(l)).join('\n').trimEnd();
 text+='\n'+Object.entries(translations[i]).map(([k,v])=>k+'='+v).join('\n')+'\n';fs.writeFileSync(file,text);
}
const defs=read('RP/ui/_ui_defs.json');for(const file of ['fluid_core','electrolyzer','chemical_converter']){const p='ui/recipes/'+file+'.json';if(!defs.ui_defs.includes(p))defs.ui_defs.push(p);}write('RP/ui/_ui_defs.json',defs);
console.log('Generated both recipe books from the default runtime recipes.');
