/* Digital Operations Portal (Secret Shoppers still see the TigerTown Evaluations name). Standards come from the October 2026 Smart Shop reports (2385848 Tue dinner, 2217851 Fri afternoon). November misses added (2514198 Tue afternoon, 2579749 Wed lunch). */

/* ===== Evaluations =====
   Each item: [id code, standard, scored (1) or unscored (0), what "No" means, Smart Shop misses, comma list ('Oct Tue', 'Oct Fri', 'Nov Tue', 'Nov Wed')] */
var EVALS = {
ipos:{t:'IPOS (Drive-thru)',short:'IPOS',d:'Order taker standards. One team member per sheet.',person:true,pre:'dt',secs:[
{k:'ipos',t:'IPOS',items:[
['2.01.2','At least one team member available to take orders in the queue at all times',0,'No team member available'],
['2.01.31','Conversations between team members stop when the guest approaches',1,'Team members kept talking'],
['2.010.20','Team member offers a warm welcome',1,'No warm welcome'],
['2.010.2','Order taker makes eye contact with the guest',1,'No eye contact'],
['2.010.3','Order taker shares a smile',1,'No smile'],
['2.010.4','Order taker speaks with a friendly tone of voice',1,'Tone not friendly'],
['2.09.1','Silver (or embroidered) name tag visible on right chest',1,'Name tag not visible'],
['2.02.2','Yellow Hi-Vis reflective safety wear with 360-degree coverage worn',0,'Hi-Vis wear not worn'],
['2.03.4','Handheld menu available when menu boards aren’t clearly visible',1,'Not visible on team member and not offered','Oct Tue'],
['2.03.2','Team member proactively asks for sauce choice',1,'Did not proactively ask for sauce','Oct Tue'],
['2.03.3','Order confirmed in its entirety',1,'Order not confirmed in full','Nov Tue'],
['Store','Order taker asks “May I have your name for the order, please?”',1,'Did not use that wording (note what was said, if anything)'],
['2.010.35','Order taker uses guest’s name in a sentence',1,'Did not use guest’s name','Oct Tue, Nov Tue'],
['2.010.5','Order taker says “My Pleasure” when thanked',1,'Other response or none','Oct Tue, Nov Tue, Nov Wed'],
['2.010.40','Order taker gives clear verbal direction on where to go or what happens next (for example: “Continue in this lane all the way around” or something like it)',1,'No clear verbal direction on where to go / what happens next','Oct Tue, Nov Tue, Nov Wed'],
['2.010.21','Order taker offers a fond farewell',1,'No fond farewell','Oct Tue']]}]},

fc:{t:'Front Counter (Register)',short:'Front Counter',d:'Register order taker standards. One team member per sheet.',person:true,pre:'fc',secs:[
{k:'fc',t:'Front counter register',items:[
['2.01.2','At least one team member available to take orders in the queue at all times',0,'No team member available'],
['2.01.31','Conversations between team members stop when the guest approaches the counter or queue',1,'Team members kept talking'],
['2.010.20','Team member offers a warm welcome',1,'No warm welcome','Nov Tue'],
['2.010.2','Order taker makes eye contact with the guest',1,'No eye contact'],
['2.010.3','Order taker shares a smile',1,'No smile','Nov Tue'],
['2.010.4','Order taker speaks with a friendly tone of voice',1,'Tone not friendly'],
['2.03.2','Order taker asks for the guest’s choice of sauce(s)',1,'Did not proactively ask for sauce'],
['2.03.3','Order taker confirms the order in its entirety',1,'Order not confirmed in full','Oct Tue, Nov Tue'],
['Store','Order taker asks “May I have your name for the order, please?”',1,'Did not use that wording (note what was said, if anything)'],
['2.010.35','Order taker uses guest’s name in a sentence',1,'Did not use guest’s name','Oct Tue, Nov Tue, Nov Wed'],
['2.010.5','Order taker says “My Pleasure” when thanked',1,'Other response or none','Oct Tue, Oct Fri, Nov Tue'],
['4.01.11','Guest receives a payment receipt',1,'No receipt'],
['2.05.3','Gives the guest a table marker if the meal isn’t ready by the end of the transaction (Yes if the meal was ready)',1,'No table marker given'],
['2.010.40','Order taker gives clear verbal direction on what happens next (for example: where to wait, “We’ll bring it right out to you,” or which pickup spot to use)',1,'No clear verbal direction on where to go / what happens next','Oct Tue, Nov Tue, Nov Wed'],
['2.010.21','Order taker offers a fond farewell',1,'No fond farewell'],
['2.010.41','Positive impact with words (encourage, appreciate, compliment)',0,'None provided','Nov Tue, Nov Wed']]},
{k:'fca',t:'Appearance',items:[
['2.09.1','Silver (or embroidered) name tag visible on right chest',1,'Name tag not visible'],
['2.09.8','Wearing a CFA TeamStyle polo',0,'Not in TeamStyle polo'],
['2.09.2','Polo tucked in and TeamStyle belt worn (excluding team members who may be pregnant)',0,'Not tucked in or no belt'],
['2.09.5','If present, outerwear is CFA TeamStyle',0,'Outerwear not TeamStyle'],
['2.09.6','TeamStyle pants, skirt or shorts',0,'Not TeamStyle bottoms'],
['2.09.4','Cleanly shaven, or facial hair short and neatly groomed (up to 1/2 inch)',0,'Facial hair not groomed'],
['2.02.1','Black slip-resistant shoes',0,'Not wearing slip-resistant shoes']]}]},

fcr:{t:'Front Counter Runner (Meal Delivery)',short:'FC Runner',d:'Meal delivery standards. One team member per sheet.',person:true,pre:'fcr',secs:[
{k:'fcr',t:'Meal delivery',items:[
['2.05.1','Tries to hand the meal to the guest before staging it on the pickup shelf or counter',1,'Meal staged without trying to deliver'],
['2.05.2','Uses a dine-in tray for dine-in meals (Yes if the meal was to go)',1,'No dine-in tray used'],
['2.05.6','Confirms the order with a stated menu item (for example: “I have a #1 with a Diet Coke for Sarah”)',0,'Did not confirm with a menu item','Nov Tue, Nov Wed'],
['2.010.26','Makes eye contact with the guest',1,'No eye contact'],
['2.010.31','Shares a smile',1,'No smile'],
['2.010.27','Speaks with a friendly tone of voice',1,'Tone not friendly'],
['2.010.36','Uses the guest’s name in a sentence',1,'Did not use guest’s name','Oct Tue, Oct Fri, Nov Wed'],
['2.010.28','Says “My Pleasure” when thanked',1,'Other response or none','Oct Tue'],
['2.04.7','Meal comes with a straw and at least two napkins',1,'Straw or napkins missing'],
['2.010.40','Gives clear direction on anything else coming or needed (for example: “Your drink is right here” or where to find condiments)',1,'No clear verbal direction','Oct Tue, Nov Tue, Nov Wed'],
['2.010.21','Offers a fond farewell',1,'No fond farewell'],
['2.010.42','Serves proactively in the dining room (for example: clears trays, offers refills)',0,'Not observed'],
['2.010.41','Positive impact with words (encourage, appreciate, compliment)',0,'None provided','Nov Tue, Nov Wed'],
['2.010.43','Surprise and Delight given',0,'None observed','Nov Tue, Nov Wed']]},
{k:'fcro',t:'What the guest receives',items:[
['2.04.10','Food matches the order (right items, nothing missing)',1,'Food item wrong or missing'],
['2.04.2','Sauce(s) match what the guest asked for',1,'Sauce wrong or missing'],
['2.04.15','Honey Roasted BBQ comes with each Grilled Chicken Sandwich (Yes if no grilled sandwich)',1,'Missing Honey Roasted BBQ','Oct Fri'],
['2.04.6','Sauce count matches the request (for example: 1 if the guest asked for 1)',0,'Wrong number of sauces'],
['2.04.9','Drink type is correct (Yes if no drink)',1,'Wrong drink'],
['2.04.1','Drink labeled with the correct dimples or a drink sticker (Yes if no drink)',1,'Drink not labeled correctly'],
['2.04.3','Cup lid properly sealed (Yes if no drink)',1,'Lid not sealed'],
['2.04.8','Outside of cup is clean (Yes if no drink)',1,'Cup not clean'],
['1.03.7','Waffle fry package looks full (Yes if no fries)',1,'Fry package not full'],
['3.01.5','Outside of fry package free of staining larger than a nickel (Yes if no fries)',1,'Fry package stained','Nov Wed'],
['1.01.12','Top of foil bag has two distinct straight-line folds, each about 1/2 inch wide (Yes if no foil bag)',1,'Bag not folded to standard'],
['1.04.4','Grilled Chicken Sandwich is in a sandwich sleeve inside the clamshell (Yes if no grilled sandwich)',1,'No sleeve in clamshell','Nov Wed']]},
{k:'fcra',t:'Appearance',items:[
['2.09.1','Silver (or embroidered) name tag visible on right chest',1,'Name tag not visible'],
['2.09.8','Wearing a CFA TeamStyle polo',0,'Not in TeamStyle polo'],
['2.09.2','Polo tucked in and TeamStyle belt worn (excluding team members who may be pregnant)',0,'Not tucked in or no belt'],
['2.09.5','If present, outerwear is CFA TeamStyle',0,'Outerwear not TeamStyle'],
['2.09.6','TeamStyle pants, skirt or shorts',0,'Not TeamStyle bottoms'],
['2.09.4','Cleanly shaven, or facial hair short and neatly groomed (up to 1/2 inch)',0,'Facial hair not groomed'],
['2.02.1','Black slip-resistant shoes',0,'Not wearing slip-resistant shoes']]}]},

dts:{t:'Drive-Thru Stuffer',short:'DT Stuffer',d:'What the guest receives in the drive-thru bag. One team member per sheet.',person:true,pre:'dts',secs:[
{k:'dtso',t:'What the guest receives',items:[
['2.04.2','Sauce(s) match what the guest asked for',1,'Sauce wrong or missing'],
['2.04.15','Honey Roasted BBQ comes with each Grilled Chicken Sandwich (Yes if no grilled sandwich)',1,'Missing Honey Roasted BBQ','Oct Fri'],
['2.04.6','Sauce count matches the request (for example: 1 if the guest asked for 1)',0,'Wrong number of sauces'],
['2.04.7','Meal comes with a straw and at least two napkins',1,'Straw or napkins missing'],
['2.04.9','Drink type is correct (Yes if no drink)',1,'Wrong drink'],
['2.04.1','Drink labeled with the correct dimples or a drink sticker (Yes if no drink)',1,'Drink not labeled correctly'],
['2.04.3','Cup lid properly sealed (Yes if no drink)',1,'Lid not sealed'],
['2.04.8','Outside of cup is clean (Yes if no drink)',1,'Cup not clean'],
['Store','Condiments (sauces, napkins, straw, utensils) are packed in a condiment bag',1,'No condiment bag or not packed in it']]},
{k:'dtsa',t:'Appearance',items:[
['2.09.1','Silver (or embroidered) name tag visible on right chest',1,'Name tag not visible'],
['2.09.8','Wearing a CFA TeamStyle polo',0,'Not in TeamStyle polo'],
['2.09.2','Polo tucked in and TeamStyle belt worn (excluding team members who may be pregnant)',0,'Not tucked in or no belt'],
['2.09.5','If present, outerwear is CFA TeamStyle',0,'Outerwear not TeamStyle'],
['2.09.6','TeamStyle pants, skirt or shorts',0,'Not TeamStyle bottoms'],
['2.09.4','Cleanly shaven, or facial hair short and neatly groomed (up to 1/2 inch)',0,'Facial hair not groomed'],
['2.02.1','Black slip-resistant shoes',0,'Not wearing slip-resistant shoes']]}]},

dte:{t:'Drive-Thru Expo (Meal Delivery)',short:'DT Expo',d:'Outside meal delivery to drive-thru cars. One team member per sheet.',person:true,pre:'dte',secs:[
{k:'dte',t:'Meal delivery',items:[
['2.05.6','Confirms the order with a stated menu item (for example: “I have a #1 with a Diet Coke for Sarah”)',0,'Did not confirm with a menu item','Oct Tue, Nov Tue, Nov Wed'],
['2.010.26','Makes eye contact with the guest',1,'No eye contact'],
['2.010.31','Shares a smile',1,'No smile'],
['2.010.27','Speaks with a friendly tone of voice',1,'Tone not friendly','Nov Tue'],
['2.010.36','Uses the guest’s name in a sentence',1,'Did not use guest’s name','Oct Tue, Nov Tue, Nov Wed'],
['2.010.28','Says “My Pleasure” when thanked',1,'Other response or none','Oct Tue, Oct Fri'],
['2.010.40','Gives clear verbal direction on what happens next (for example: “You’re all set, you can pull straight out” or “We’ll bring the rest out to you”)',1,'No clear verbal direction','Oct Tue, Nov Tue, Nov Wed'],
['2.010.21','Offers a fond farewell',1,'No fond farewell','Oct Tue']]},
{k:'dtea',t:'Appearance and safety',items:[
['2.02.2','Yellow Hi-Vis reflective safety wear with 360-degree coverage worn',0,'Hi-Vis wear not worn'],
['2.09.1','Silver (or embroidered) name tag visible on right chest',1,'Name tag not visible'],
['2.09.8','Wearing a CFA TeamStyle polo',0,'Not in TeamStyle polo'],
['2.09.2','Polo tucked in and TeamStyle belt worn (excluding team members who may be pregnant)',0,'Not tucked in or no belt'],
['2.09.5','If present, outerwear is CFA TeamStyle',0,'Outerwear not TeamStyle'],
['2.09.6','TeamStyle pants, skirt or shorts',0,'Not TeamStyle bottoms'],
['2.09.4','Cleanly shaven, or facial hair short and neatly groomed (up to 1/2 inch)',0,'Facial hair not groomed']]}]},

co:{t:'Carry Out & Facilities',short:'Carry Out & Facilities',d:'Front counter, dining room, restrooms and outside.',person:false,pre:'co',secs:[
{k:'co',t:'Carry Out',items:[
['2.01.2','At least one team member available to take orders in the queue at all times',0,'No team member available'],
['2.01.31','Conversations between team members stop when the guest approaches the counter or queue',1,'Team members kept talking'],
['2.010.20','Team member offers a warm welcome',1,'No warm welcome','Nov Tue'],
['2.010.2','Order taker makes eye contact with the guest',1,'No eye contact'],
['2.010.3','Order taker shares a smile',1,'No smile','Nov Tue'],
['2.010.4','Order taker speaks with a friendly tone of voice',1,'Tone not friendly'],
['2.03.2','Team member asks for the guest’s choice of sauce(s)',1,'Did not proactively ask for sauce'],
['2.03.3','Order taker confirms the order in its entirety',1,'Order not confirmed in full','Oct Tue, Nov Tue'],
['2.010.35','Order taker uses guest’s name in a sentence',1,'Did not use guest’s name','Oct Tue, Nov Tue, Nov Wed'],
['2.010.5','Order taker says “My Pleasure” when thanked',1,'Other response or none','Oct Tue, Oct Fri, Nov Tue'],
['2.05.1','Team member attempts meal delivery before staging on the pickup shelf or counter',1,'Meal staged without trying to deliver'],
['2.05.6','Meal delivery team member confirms order with a stated menu item',0,'Did not confirm with a menu item','Nov Tue, Nov Wed'],
['2.010.26','Meal delivery team member makes eye contact with the guest',1,'No eye contact'],
['2.010.31','Meal delivery team member shares a smile',1,'No smile'],
['2.010.27','Meal delivery team member speaks with a friendly tone of voice',1,'Tone not friendly'],
['2.010.36','Meal delivery team member uses guest’s name in a sentence',1,'Did not use guest’s name','Oct Tue, Oct Fri, Nov Wed'],
['2.010.28','Meal delivery team member says “My Pleasure” when thanked',1,'Other response or none','Oct Tue'],
['2.010.40','Clear verbal direction from order taker and/or meal delivery',1,'No clear verbal direction','Oct Tue, Nov Tue, Nov Wed'],
['2.010.21','Team member offers a fond farewell',1,'No fond farewell'],
['2.010.41','Positive impact with words (encourage, appreciate, compliment)',0,'None provided','Nov Tue, Nov Wed'],
['2.010.43','Surprise and Delight received / observed',0,'None observed','Nov Tue, Nov Wed'],
['2.04.10','Food is served correctly',1,'Food item wrong or missing'],
['2.04.2','Sauce(s) served correctly',1,'Sauce wrong or missing'],
['2.04.7','Meal served with a straw and at least two napkins',1,'Straw or napkins missing'],
['4.01.11','Guest receives a payment receipt',1,'No receipt'],
['2.09.1','Silver (or embroidered) name tag visible on right chest (all staff)',1,'Name tag not visible'],
['2.09.8','All team members wearing CFA TeamStyle polos',0,'Not in TeamStyle polo'],
['2.09.2','Polo tucked in and TeamStyle belt worn (excluding team members who may be pregnant)',0,'Not tucked in or no belt'],
['2.09.5','If present, outerwear is CFA TeamStyle',0,'Outerwear not TeamStyle'],
['2.09.6','TeamStyle pants, skirts or shorts (excluding restaurant leaders)',0,'Not TeamStyle bottoms'],
['2.09.4','Cleanly shaven, or facial hair short and neatly groomed (up to 1/2 inch)',0,'Facial hair not groomed'],
['2.02.1','Black slip-resistant shoes on all team members inside (excluding leadership)',0,'Not wearing slip-resistant shoes']]},
{k:'int',t:'Internal facilities',items:[
['2.06.7','All menu board lights are on',1,'Menu board light out'],
['2.05.3','Table marker given if the meal isn’t ready by the end of the counter transaction',1,'No table marker'],
['2.05.2','Dine-in tray used for delivering meal to guest',1,'No tray used'],
['2.01.1','At least one highchair in the dining room',1,'No highchair'],
['2.010.42','Team member serving proactively in the dining room',0,'Not observed','Nov Tue'],
['2.01.3','Condiment stations stocked with high-usage items (napkins, ketchup, mayo, straws, forks)',1,'Condiment station not stocked'],
['2.06.10','Dining room trash receptacles not overfull or overflowing',1,'Dining room trash overflowing','Nov Tue'],
['2.06.2','All overhead lighting on in the dining room (including pendants)',1,'Dining room light out'],
['2.06.9','All overhead lighting on in the restroom',1,'Restroom light out'],
['2.06.6','Baby changing table clean and in good condition',1,'Changing table dirty or damaged'],
['2.06.12','Toilet paper available in the restroom stall',1,'No toilet paper'],
['2.06.5','Hand soap dispenser stocked and dispensing in the restroom',1,'No soap'],
['2.06.8','Paper towels stocked and operating in the restroom',1,'No paper towels'],
['2.06.14','Restroom trash receptacles not overfull or overflowing',1,'At least one trash can overflowing','Oct Fri']]},
{k:'ext',t:'External facilities',items:[
['2.08.18','Dumpster gate closed (when not in use)',1,'Dumpster gate open'],
['2.08.19','Dumpster lid closed (when not in use)',1,'Dumpster lid open'],
['2.08.20','National flag in good condition (no fading, wear, tears or frayed edges)',1,'Flag worn or damaged'],
['2.08.17','Back door kept closed (when not in use)',1,'Back door open']]}]},

boh:{t:'Back of House',short:'Back of House',d:'Food quality and packaging checks.',person:false,pre:'boh',secs:[
{k:'fry',t:'Waffle Potato Fries',items:[
['1.03.7','Fry package appears full (see Quality Photo)',1,'Visually not full / underfilled','Oct Fri'],
['3.01.5','Outside of fry packaging free of staining larger than a nickel',0,'Packaging stained','Nov Wed'],
['1.03.5','Fries evenly cooked (crisp outside, soft inside), not scorched or soggy',1,'Not evenly cooked'],
['1.03.13','Fries free from excessive clumping (3+ fries stuck together)',0,'Excessive clumping'],
['1.03.6','Fries meet color requirements (see Quality Photo)',1,'Color off']]},
{k:'grl',t:'Grilled Chicken Sandwich',items:[
['1.04.2','Clamshell securely closed with both locking tabs, product not sticking out',1,'Locking tabs not secured','Oct Tue'],
['1.04.12','Outside of clamshell free of staining larger than a quarter',1,'Clamshell stained'],
['1.04.4','Served in a sandwich sleeve inside the clamshell',1,'Sleeve not present','Oct Tue, Nov Wed'],
['1.04.11','Multigrain brioche bun not torn, crushed, flaking or peeling',1,'Bun damaged'],
['1.04.9','Bun crown (top) toasted evenly to correct color',1,'Crown toast off','Nov Tue'],
['1.04.3','Grilled filet correct color, best grill marks side (see Quality Photos)',1,'Filet color off'],
['1.04.1','Best grill marks facing up',1,'Best grill marks facing down','Oct Tue'],
['1.04.6','Grilled filet free of carbon buildup (both sides)',1,'Excess carbon buildup','Oct Tue, Nov Wed'],
['1.04.17','2 whole tomato slices',1,'Not 2 whole slices'],
['1.04.27','Tomato slices 2.5" to 2.75" in diameter',0,'Wrong size'],
['1.04.18','Tomato slices meet color requirements',0,'Color off'],
['1.04.19','Tomato slices intact, acceptable core, no end slices',1,'Tomato slice not acceptable'],
['1.04.16','2 Green Leaf lettuce leaves on the sandwich',1,'Fewer than 2 leaves','Oct Tue, Oct Fri, Nov Tue'],
['1.04.8','Lettuce leaves about 4" across (+/- 0.5)',0,'Leaf smaller than 3.5" or larger than 4.5"','Nov Tue'],
['1.04.5','Grilled filet has acceptable bun coverage',1,'Bun coverage off'],
['1.04.10','Bun heel (bottom) toasted evenly to correct color',1,'Heel toast off']]},
{k:'cfa',t:'Chick-fil-A Chicken Sandwich',items:[
['1.01.4','Outside of packaging free of staining larger than a quarter',1,'Packaging stained','Nov Tue'],
['1.01.12','Foil bag top has two straight 1/2" folds (+/- 1/8") to close it',1,'Bag folds wrong'],
['1.01.19','White bun not torn or crushed, no flaking or peeling',1,'Bun damaged'],
['1.01.22','Bun crown and heel buttered with butter-flavored oil',1,'Not buttered'],
['1.01.17','Bun crown (top) toasted evenly to correct color',1,'Crown toast off'],
['1.01.1','Filet has acceptable bun coverage (see Quality Photo)',1,'Bun coverage not acceptable','Oct Tue'],
['1.01.2','Filet golden brown, side facing up (see Quality Photo)',1,'Too dark or too light','Oct Tue'],
['1.01.13','Bare spots on filet no larger than a quarter (both sides)',1,'Bare spots too large'],
['1.01.10','Filet covered in a generous layer of coater, no large lumps or uncooked coater',1,'Chunky / excessive coater lumps','Oct Tue'],
['1.01.11','2 well-drained pickle chips (3 if small, under 1.25")',1,'Wrong pickle count'],
['1.01.6','Pickles not hanging off the bun heel',1,'Pickles hanging off'],
['1.01.7','Pickles overlap by no more than a quarter of pickle area',1,'Pickles overlap too much','Oct Fri'],
['1.01.18','Bun heel (bottom) toasted evenly to correct color',1,'Heel toast off']]},
{k:'nug',t:'Nuggets (8-count)',items:[
['1.02.7','Outside of box free of staining larger than a nickel',1,'Box stained','Oct Tue, Nov Wed'],
['1.02.2','Nugget box "N" tab pressed',1,'Tab not pressed'],
['1.02.15','8 nuggets in the 8-count box',1,'Wrong count'],
['1.02.13','No scraps in the box',1,'Scraps in box'],
['1.02.3','Nuggets covered in a generous layer of coater, no large lumps or uncooked coater',1,'Chunky / excessive coater lumps','Oct Tue'],
['1.02.5','Nuggets meet color requirements',1,'Color off'],
['1.02.4','Nuggets free of bare spots larger than a dime',1,'Bare spots too large']]}]}
};
EVALS.shop={t:'Secret Shopper (Drive-thru)',short:'Secret Shopper',d:'Thank you for helping make our team better!',person:true,anon:true,locked:true,pre:'ss',secs:EVALS.ipos.secs.map(function(sec){return{k:sec.k,t:sec.t,items:sec.items.map(function(it){return it.slice(0,4)})}})}; /* no Smart Shop miss tags for shoppers */
/* SAFE Daily AM (day shift checks behind night) and PM (night shift checks behind day). Same items, only ones missed on SAFE this year.
   On SAFE evals (AM, PM, mock) every "No" shows an "I fixed this myself" box. Other evals: only items with flag [5]=1. Not required; reports say "Not fixed by evaluator" when left blank. Every "No" needs a photo. */
function fxOn(T){return T==='am'||T==='pm'||T==='mock'}
function fxTxt(s,id){if(!s||s.a[id]!=='n')return '';if(s.fx&&s.fx[id])return 'Fixed by evaluator';return fxOn(s.type)?'NOT fixed by evaluator':''}
/* Breading table / thaw cabinet video must be at least this many seconds (Levi, Dec 18 2026). Item field [16] = minimum seconds. */
var VMIN141=15;
var SD_AREAS=[['1','Breading table / thaw cabinet'],['3','Walk-in cooler and freezer'],['5','Produce / salad prep'],['7','Boards / cook line / warming units'],['9','Front counter / drive-thru']];
var SD_OPT={'101.7':['american cheese','colby jack cheese','pepperjack cheese','lettuce','tomatoes'],'101.9':['bulk milk','fruit cups','parfaits','side salads','southwest salads','market salads'],'101.5':['sliced chicken','romaine lettuce','cheese','blue cheese','bacon crumbles','apples','spicy sliced chicken']};
var SD_SECS=[
{k:'lab',t:'Labels and dating',items:[
['127.1','Chicken that is cooling (walk-in) has a cooling label with date and time',1,'Cooling label missing or incomplete','Dec 2026',0,0,0,0,0,null,1,1,'Does every pan of cooling chicken have a label with the date and time?']].concat(
SD_AREAS.map(function(a){var r=['141.'+a[0],a[1]+': comprehensive check. Every prepared or opened food item has a date label.',1,'Date label missing',(a[0]==='3'?'Dec 2026':''),1];if(a[0]==='1'){r[1]='Breading table / thaw cabinet: comprehensive check. Record every thaw cabinet and every holding cabinet. Every prepared or opened food item has a date label.';r[16]=VMIN141}if(SD_OPT[r[0]]){r[1]=a[1]+': comprehensive check, starting with {item}. Every prepared or opened food item has a date label.';r[10]=SD_OPT[r[0]]}r[11]=1;return r}))},
{k:'clean',t:'Clean storage and floors',items:[
['303.11','Pans, slicer, lemon wedger and other items in clean storage have no food residue',1,'Residue on an item stored as clean','Jun, Dec 2026',0,0,0,0,0,null,0,0,'','',[['wedger','The lemon wedger','ex/wedger.jpg'],['slicer','The romaine slicer','ex/slicer.jpg']]],
['219','Food and boxes in the walk-in cooler, freezer and thaw area are 6 inches off the floor',1,'Food or boxes on the floor','Mar, Jun, Dec 2026',1,0,0,0,0,null,0,0,'','',[['aisle','The aisle outside the walk-ins','ex/floor-aisle.jpg'],['cooler','Inside the walk-in cooler','ex/floor-cooler.jpg'],['freezer','Inside the walk-in freezer','ex/floor-freezer.jpg']]]]},
{k:'cold',t:'Cold holding (40°F or below)',items:SD_AREAS.map(function(a){var r=['101.'+a[0],a[1]+': cold food is 40°F or below. Write the item and temp in the notes.',1,'Item above 40°F (note the item and temp)',(a[0]==='1'||a[0]==='5')?'Jun, Aug 2026':(a[0]==='7'?'Dec 2026':''),1];if(SD_OPT[r[0]]){r[1]=a[1]+': check {item}. Cold food must be 40°F or below. Write the temp in the notes.';r[3]='Above 40°F (note the temp)';r[10]=SD_OPT[r[0]]}r[9]=1;return r})}];

/* Random spot checks: 3-4 extra items picked per eval from this pool. Item flags: [6]=spot, [7]=no photo needed, [8]=only this day part, [9]=photo needed for Yes too (facility and equipment). */
function spotSec(p){var F=function(id,t,m){return[id,t,1,m,'',0,1,0,0,1]},T=function(id,t,m,dp){return[id,t,1,m,'',0,1,0,dp?1:0,1]};
  var items=[F('S1','Hand sinks are stocked with soap and paper towels','Soap or paper towels missing'),
    F('S2','Bulk dry items and drink dispensers have the common name on them (for example lemonade, iced coffee, cookie crumbs, peppermint)','Common name missing (note which item)'),
    F('S3','Allergen display is posted and current','Allergen display missing or old'),
    F('S4','Dumpster area is clean and the lids are closed','Dumpster area dirty or lid open'),
    F('S5','Floors and drains are clean with no standing water','Dirty floor or standing water'),
    F('S6','Food thermometers are clean and in the work area','Thermometer dirty or missing')];
  if(p==='am')items=items.concat([T('A1','Liquid egg is 40°F or below (write the temp in the notes)','Liquid egg above 40°F (note the temp)',1),
    T('A2','Raw breakfast chicken in the cooler is 40°F or below (write the temp in the notes)','Breakfast chicken above 40°F (note the temp)',1),
    T('A3','Hot held breakfast chicken and eggs are at hot hold temp (write the temps in the notes)','Hot hold temp not met (note the temps)',1)]);
  else items=items.concat([T('P1','Raw chicken in the walk-in is 40°F or below (write the temp in the notes)','Raw chicken above 40°F (note the temp)',1),
    T('P2','Hot held chicken is at hot hold temp (write the temp in the notes)','Hot hold temp not met (note the temp)',1),
    T('P3','Milkshake and ice cream mix is 40°F or below (write the temp in the notes)','Mix above 40°F (note the temp)',1)]);
  return{k:'spot',t:'Random spot checks today',items:items}}
function pickSpot(type){var sec=EV(type).secs.filter(function(x){return x.k==='spot'})[0];if(!sec)return[];
  var it=sec.items.slice().sort(function(){return Math.random()-.5}),dp=it.filter(function(x){return x[8]}),first=dp[0],n=3+(Math.random()<.5?1:0),out=[];
  if(first)out.push(first);it.forEach(function(x){if(out.length<n&&out.indexOf(x)<0)out.push(x)});return out.map(function(x){return iid(type,x)})}
function qt(s,it){var v=s&&s.rv&&s.rv[iid(s.type,it)];return String(it[1]).replace('{item}',v||'the item')}
function qg(it){return String(it[1]).replace('{item}','the item')}
/* Rotating item for a question: random, but every item is used once before any item repeats (counts the sheets on this device, AM and PM together). */
function pickRv(type){var r={};EV(type).secs.forEach(function(sec){sec.items.forEach(function(it){var o=it[10];if(!o||!o.length)return;
  var n={};o.forEach(function(x){n[x]=0});Object.keys(L.sheets).forEach(function(k){var s=L.sheets[k];if(!s.rv)return;Object.keys(s.rv).forEach(function(q){if(q.split('|')[1]===it[0]&&n[s.rv[q]]!=null)n[s.rv[q]]++})});
  var lo=Math.min.apply(null,o.map(function(x){return n[x]})),c=o.filter(function(x){return n[x]===lo});
  r[iid(type,it)]=c[Math.floor(Math.random()*c.length)]})});return r}
function needNote(it){return/in the notes/.test(it[1])}
function shownItem(s,it){return!it[6]||(s.x||[]).indexOf(iid(s.type,it))>=0}
EVALS.am={t:'SAFE Daily AM',short:'SAFE Daily AM',d:'Day shift: first thing, check behind night shift.',person:false,photo:1,pre:'am',legend:'= missed on a SAFE visit this year (Mar, Jun, Aug or Dec 2026).',ml:'Missed on SAFE',secs:SD_SECS.concat([{k:'ice',t:'Ice machines (every morning)',items:[['311.1 FOH','FOH ice machine: the inside (ice bin, chute and the plate the ice falls from) is clean, with no buildup or mold.',1,'Buildup or mold inside the FOH ice machine','Mar, Jun, Aug, Dec 2026',1,0,0,0,0,null,1,0,'Is the inside of the FOH ice machine clean, with no buildup or mold?','g'],['311.1 BOH','BOH ice machine: the inside (ice bin, chute and the plate the ice falls from) is clean, with no buildup or mold.',1,'Buildup or mold inside the BOH ice machine','Mar, Jun, Aug, Dec 2026',1,0,0,0,0,null,1,0,'Is the inside of the BOH ice machine clean, with no buildup or mold?','g']]},spotSec('am')])};
EVALS.pm={t:'SAFE Daily PM',short:'SAFE Daily PM',d:'Night shift: first thing, check behind day shift.',person:false,photo:1,pre:'pm',legend:'= missed on a SAFE visit this year (Mar, Jun, Aug or Dec 2026).',ml:'Missed on SAFE',secs:SD_SECS.concat([spotSec('pm')])};
EVALS.mock={t:'Full mock SAFE',short:'Full mock SAFE',d:'Once a week: walk the whole restaurant like a SAFE visit. Every standard.',person:false,photo:1,pre:'mk',legend:'= missed on a SAFE visit this year (Mar, Jun, Aug or Dec 2026). Standards come from our full Q1 2026 SAFE report.',ml:'Missed on SAFE',secs:[{"k": "tt", "t": "Time and temperature", "items": [["101", "Cold holding: all cold food is 40°F or below. Check every cooler and cold unit, and write the items and temps in the notes.", 1, "Food above 40°F (note the item and temp)", "Jun, Aug, Dec 2026", 1, 0, 0, 0, 0], ["105", "Hot holding: all hot held food is 140°F or above. Write the items and temps in the notes.", 1, "Food below 140°F (note the item and temp)", "Dec 2026", 1, 0, 0, 0, 0], ["109", "Grilled chicken is cooked to 165°F or above. Temp a piece and write it in the notes.", 1, "Grilled chicken under 165°F (note the temp)", "", 1, 0, 1, 0, 0], ["113", "Grill deflector plates (front and side) are put in correctly", 1, "Deflector plate missing or not in place", "", 1, 0, 0, 0, 0], ["115", "Breaded chicken is cooked to 165°F or above. Temp a piece and write it in the notes.", 1, "Breaded chicken under 165°F (note the temp)", "", 1, 0, 1, 0, 0], ["121", "Raw chicken in the breading table rail or holding cabinet is 33–40°F (breaded) or 35–40°F (grilled). Write the temps in the notes.", 1, "Raw chicken out of range (note the temp)", "", 1, 0, 0, 0, 0], ["125", "Other hot foods (soups, mac and cheese, eggs and so on) are cooked or reheated to the right temp", 1, "Not cooked or reheated to temp (note the item and temp)", "", 1, 0, 1, 0, 0], ["127", "Cooling chicken: 140°F to 70°F in 2 hours, then to 40°F within 6 hours total, with a cooling label (date and time)", 1, "Cooling too slow or no cooling label", "Dec 2026", 1, 0, 0, 0, 0], ["128", "Breaded and grilled chicken is cooled the right way (proper pans, uncovered until cool, in the walk-in)", 1, "Wrong cooling method", "", 1, 0, 0, 0, 0], ["129", "No expired food anywhere", 1, "Expired food found (note what)", "", 1, 0, 0, 0, 0], ["133", "Time as a Public Health Control (TPHC) is followed where it is used (times marked, thrown out on time)", 1, "TPHC not followed", "", 1, 0, 1, 0, 0], ["135", "An accurate food thermometer is in the kitchen", 1, "No accurate thermometer", "", 1, 0, 0, 0, 0], ["137", "Every cold unit with food has an accurate thermometer that is easy to see", 1, "Thermometer missing or wrong in a cold unit", "", 1, 0, 0, 0, 0], ["139", "Deliveries are put away at the right temps and packages are in good condition (Yes if no truck today)", 1, "Delivery at the wrong temp or damaged", "", 1, 0, 1, 0, 0], ["141", "Every prepared or opened food item has a date label", 1, "Date label missing (note the item and area)", "Dec 2026", 1, 0, 0, 0, 0], ["143", "Thawing raw chicken has a date label", 1, "Thawing chicken has no date label", "", 1, 0, 0, 0, 0], ["145", "Food is thawed the right way (in the thaw cabinet or walk-in, not on the counter)", 1, "Food thawed the wrong way", "", 1, 0, 0, 0, 0], ["147", "Frozen food is frozen solid (hard to the touch)", 1, "Frozen food is soft", "", 1, 0, 0, 0, 0]]}, {"k": "cc", "t": "Cross contamination", "items": [["201", "Food is covered or wrapped and stored in the right place", 1, "Food uncovered or in the wrong place", "", 1, 0, 0, 0, 0], ["203", "Cross contamination is prevented in every area (raw chicken below ready-to-eat food, chemicals away from food)", 1, "Cross contamination risk (note the area)", "Mar 2026", 1, 0, 0, 0, 0], ["205", "Food is stored in the right order in coolers (ready-to-eat on top, raw chicken on the bottom)", 1, "Wrong storage order", "", 1, 0, 0, 0, 0], ["207", "Food is from approved suppliers and the packages are in good condition", 1, "Damaged package or unapproved food", "", 1, 0, 1, 0, 0], ["215", "Produce is washed the right way, and produce wash is set up and used when needed", 1, "Produce not washed the right way", "", 1, 0, 1, 0, 0], ["217", "Bulk foods and containers have the common name on them", 1, "Common name missing (note the item)", "Dec 2026", 1, 0, 0, 0, 0], ["219", "Food and food-contact items are 6 inches off the floor in every area (walk-in, freezer, dry storage, cage)", 1, "Item on the floor (note the area)", "Mar, Jun, Dec 2026", 1, 0, 0, 0, 0], ["221", "Chemicals and produce wash are used correctly and only for their purpose", 1, "Chemical used the wrong way", "", 1, 0, 0, 0, 0], ["225", "Drains, sewage and grease traps work the right way (no backups)", 1, "Drain or grease trap problem", "", 1, 0, 1, 0, 0], ["227", "Water is safe to use (public water or a maintained system)", 1, "Water supply problem", "", 1, 0, 1, 0, 0], ["229", "Raw chicken in the thaw cabinet has clips", 1, "Thawing chicken missing clips", "", 1, 0, 0, 0, 0], ["235", "The bodily fluid cleanup kit is complete and easy to get to", 1, "Bodily fluid kit missing or incomplete", "", 1, 0, 0, 0, 0], ["239", "Tamper-evident stickers are used on third-party delivery orders", 1, "No tamper-evident sticker", "", 1, 0, 0, 0, 0], ["243", "Allergen and nutrition information is posted (allergen cling display at the entrance door)", 1, "Allergen display missing", "Dec 2026", 1, 0, 0, 0, 0]]}, {"k": "cs", "t": "Cleaning and sanitation", "items": [["301", "Utensils and equipment are the right type for food use", 1, "Wrong type of utensil or equipment", "", 1, 0, 0, 0, 0], ["303", "Pans, slicer, lemon wedger and other items in clean storage are clean, with no food residue", 1, "Residue on an item stored as clean", "Jun, Dec 2026", 1, 0, 0, 0, 0], ["311 FOH", "FOH ice machine: the inside, ice bin and drink nozzles are clean, with no buildup or mold", 1, "Buildup inside the FOH ice machine or nozzles", "Mar, Jun, Aug, Dec 2026", 1, 0, 0, 0, 0], ["311 BOH", "BOH ice machine: the inside and ice bin are clean, with no buildup or mold", 1, "Buildup inside the BOH ice machine", "Mar, Jun, Aug, Dec 2026", 1, 0, 0, 0, 0], ["313", "Sanitizer solutions (front counter and back of house) are at the right strength", 1, "Sanitizer too weak or too strong (note the reading)", "", 1, 0, 0, 0, 0], ["314", "Produce wash is at the right strength", 1, "Produce wash at the wrong strength", "", 1, 0, 0, 0, 0], ["317", "Dish machine (no chemical) reaches 160°F or above on the dish surface (Yes if we don’t have one)", 1, "Dish machine too cool", "", 1, 0, 0, 0, 0], ["321", "Dish machine (chemical) sanitizer is at the right strength (Yes if we don’t have one)", 1, "Dish machine sanitizer wrong", "", 1, 0, 0, 0, 0], ["327", "Air gaps or backflow devices are in place where needed", 1, "Air gap or backflow device missing", "", 1, 0, 0, 0, 0], ["329", "Food-contact surfaces are smooth, in good condition and easy to clean (cutting boards, breading baskets, ice machine deflector)", 1, "Damaged surface (note the item, for example a grooved board or loose wire)", "Mar, Jun, Dec 2026", 1, 0, 0, 0, 0], ["333", "Approved chemicals are on hand; chemicals and first aid items are labeled", 1, "Chemical not approved or not labeled", "", 1, 0, 0, 0, 0], ["335", "Sanitizer and produce wash test kits are on hand and not expired", 1, "Test kit missing or expired", "", 1, 0, 0, 0, 0], ["337", "Clean utensils, equipment and packaging are stored the right way", 1, "Clean items stored the wrong way", "", 1, 0, 0, 0, 0], ["339", "Utensils in use are stored the right way", 1, "Utensils in use stored the wrong way", "", 1, 0, 0, 0, 0], ["341", "All non-food-contact surfaces are clean (outsides of equipment, shelves, carts)", 1, "Dirty surface (note where)", "Aug, Dec 2026", 1, 0, 0, 0, 0], ["343", "Non-food-contact surfaces are in good condition", 1, "Surface in bad condition", "", 1, 0, 0, 0, 0], ["345", "Cleaning tools are stored the right way between uses", 1, "Cleaning tools stored the wrong way", "", 1, 0, 0, 0, 0], ["347", "Wiping cloths are clean and dry or kept in sanitizer, with separate cloths for food and non-food surfaces", 1, "Cloths dirty or mixed", "", 1, 0, 0, 0, 0], ["351", "Dish sinks and dish machine are working, stocked, clean and in good condition", 1, "Dish area problem", "", 1, 0, 0, 0, 0], ["355", "Team member restrooms are stocked, clean and in good repair; doors close by themselves", 1, "Restroom problem", "", 1, 0, 0, 0, 0], ["357", "Floors, walls, doors, windows and ceilings are clean", 1, "Dirty floor, wall or ceiling (note where)", "Dec 2026", 1, 0, 0, 0, 0], ["361", "Floors, walls, doors, windows and ceilings are in good repair", 1, "Damage (note where)", "", 1, 0, 0, 0, 0], ["363", "Vents, fan guards, filters and hoods are clean and in good repair in every area", 1, "Dirty vent, fan guard or hood (note where)", "Mar 2026", 1, 0, 0, 0, 0], ["367", "Lighting is good; lights over food are clean and shielded", 1, "Light out, dirty or not shielded", "", 1, 0, 0, 0, 0], ["369", "Inside trash cans are clean and emptied when needed", 1, "Trash can dirty or overflowing", "", 1, 0, 0, 0, 0]]}, {"k": "hh", "t": "Health and hygiene", "items": [["401", "Team members wash hands the right way and at the right times", 1, "Handwashing missed or done wrong", "", 1, 0, 1, 0, 0], ["403", "Yellow aprons are worn the right way", 1, "Yellow apron not worn right", "", 1, 0, 0, 0, 0], ["405", "No bare hands on ready-to-eat food", 1, "Bare hand contact with ready-to-eat food", "", 1, 0, 1, 0, 0], ["407", "Gloves are used the right way (yellow and clear gloves at the right times)", 1, "Gloves used the wrong way", "", 1, 0, 1, 0, 0], ["409", "No sick team members are working", 1, "Sick team member working", "", 1, 0, 1, 0, 0], ["410", "The Restaurant Health Policy is written down and easy to find", 1, "Health policy missing", "", 1, 0, 1, 0, 0], ["411", "The Operator’s ServSafe certificate is current (within 5 years)", 1, "ServSafe certificate expired", "", 1, 0, 1, 0, 0], ["413", "The person in charge can explain the health rules (sick policy, reporting)", 1, "Person in charge can’t explain the health rules", "", 1, 0, 1, 0, 0], ["417", "Kitchen hand sinks are stocked with soap and paper towels, easy to reach, clean and used only for handwashing", 1, "Hand sink problem (note which sink)", "Aug, Dec 2026", 1, 0, 0, 0, 0], ["419", "Nails are clean and trimmed, no fake nails; gloves over nail polish when handling food", 1, "Nail problem", "", 1, 0, 0, 0, 0], ["421", "Hot and cold water at every sink, with good pressure", 1, "Water problem at a sink", "", 1, 0, 1, 0, 0], ["423", "Eating, drinking and personal items are kept in the right place", 1, "Food, drink or personal items in the wrong place", "", 1, 0, 1, 0, 0], ["425", "Hair restraints, clean uniforms, and only approved jewelry", 1, "Hair, uniform or jewelry problem", "", 1, 0, 0, 0, 0]]}, {"k": "pe", "t": "Pests and outside", "items": [["501", "No rodents, live roaches or birds inside, and no pests in food", 1, "Pest found (note what and where)", "", 1, 0, 0, 0, 0], ["503", "No flies or roaches inside, and no birds outside causing a problem", 1, "Flies, roaches or birds (note where)", "", 1, 0, 0, 0, 0], ["509", "Outside openings are sealed and there is nowhere for pests to hide", 1, "Gap or harborage (note where)", "", 1, 0, 0, 0, 0], ["513", "Pest control devices work and are placed so they can’t touch food items", 1, "Pest device broken or in the wrong place", "Jun 2026", 1, 0, 0, 0, 0], ["517", "Dumpster area: lids closed, no extra trash or debris, in good repair", 1, "Dumpster area problem", "Dec 2026", 1, 0, 0, 0, 0]]}, {"k": "op", "t": "Operational", "items": [["701", "Team members are health screened before work", 1, "Health screening not done", "", 1, 0, 1, 0, 0], ["713", "Hand sanitizer is easy for guests to reach", 1, "Guest hand sanitizer missing", "", 1, 0, 0, 0, 0]]}]};
EVALS.fac={t:'Weekly facility check',short:'Weekly facility',d:'Once a week: equipment and building items from our SAFE reports that the daily check skips.',person:false,photo:1,pre:'fa',legend:'= missed on a SAFE visit this year (Mar, Jun, Aug or Dec 2026). Take a photo for each item, Yes or No.',ml:'Missed on SAFE',secs:[{k:'fac',t:'Equipment and building',items:[["329.9", "Cutting boards (at boards and at the dish area) are smooth, not deeply grooved", 1, "Grooved cutting board (replace it)", "Mar, Jun 2026", 1, 0, 0, 0, 1], ["329.1", "Breading baskets and sifters have no loose or broken wires", 1, "Loose or broken wire on a basket or sifter", "Dec 2026", 1, 0, 0, 0, 1], ["329.7", "Lettuce chopper and other produce tools are smooth, with no cracks or damage", 1, "Damaged produce tool", "Jun 2026", 1, 0, 0, 0, 1], ["329.15 FOH", "FOH ice machine: the deflector shield is in good condition", 1, "FOH deflector shield damaged", "Mar 2026", 1, 0, 0, 0, 1], ["329.15 BOH", "BOH ice machine: the deflector shield is in good condition", 1, "BOH deflector shield damaged", "Mar 2026", 1, 0, 0, 0, 1], ["341.15 FOH", "FOH ice machine: the outside and the sliding door tracks are clean", 1, "Buildup on the FOH ice machine outside or door tracks", "Dec 2026", 1, 0, 0, 0, 1], ["341.15 BOH", "BOH ice machine: the outside and the sliding door tracks are clean", 1, "Buildup on the BOH ice machine outside or door tracks", "Dec 2026", 1, 0, 0, 0, 1], ["341.1", "Thaw cabinet and breading table: door gaskets and handles are clean, with no buildup", 1, "Dirty gaskets or handles", "Aug, Dec 2026", 1, 0, 0, 0, 1], ["341.13", "Dish machine area: the top shelf and other shelves have no dust or buildup", 1, "Dust or buildup on shelves", "Aug 2026", 1, 0, 0, 0, 1], ["363.11", "Hood vents above the waffle fryers are clean, with no buildup", 1, "Buildup on the hood vents", "Mar 2026", 1, 0, 0, 0, 1], ["363", "Vents and fan guards in the walk-in, dry storage, dish area and front counter are clean", 1, "Dusty vent or fan guard (note where)", "", 1, 0, 0, 0, 1], ["357.3", "Dry storage: ceiling and ceiling vents have no dust buildup", 1, "Dust on the ceiling or vents", "Dec 2026", 1, 0, 0, 0, 1], ["357", "Floors, walls and ceilings in the rest of the kitchen are clean (under equipment, corners, behind the line)", 1, "Dirty floor, wall or ceiling (note where)", "", 1, 0, 0, 0, 1], ["513.9", "Insect light traps (front and back of house) are all on and working", 1, "Insect light trap off or broken (call pest control)", "Jun 2026", 1, 0, 0, 0, 1], ["203.15", "Front counter and drive-thru: no chemical containers (like Tabz) next to or above food, the coffee maker or the hand sink", 1, "Chemical stored near food or the hand sink", "Mar 2026", 1, 0, 0, 0, 1], ["361", "Floors, walls, ceilings and doors are in good repair (no broken tiles, holes or missing ceiling tiles)", 1, "Damage (note where)", "", 1, 0, 0, 0, 1], ["367", "Lights all work, and lights over food are covered", 1, "Light out or not covered (note where)", "", 1, 0, 0, 0, 1]]}]};
var SAFEIT=[];[EVALS.am,EVALS.pm,EVALS.mock,EVALS.fac].forEach(function(e){e.secs.forEach(function(sec){sec.items.forEach(function(it){SAFEIT.push(it)})})});
function ML(it){return SAFEIT.indexOf(it)>=0?'Missed on SAFE':'Missed on Smart Shop'}
var ORDER=['ipos','co','boh','am','pm','mock','fac','shop'];
/* Home menus by role. Add more evaluations to a list to show them in that menu. */
var MENUS={lead:{evals:['ipos','dte','dts','fc','fcr','boh','am','pm','mock','fac'],mgr:true,title:'Start a new evaluation',sw:'↩ Not a TigerTown leader? Switch to Secret Shopper'},
  tm:{evals:[],mgr:false,title:'',sw:''},
  shop:{evals:['shop'],mgr:false,title:'Start your evaluation',sw:'↩ Not a secret shopper? Switch to TigerTown Leader',sub:'Thank you for helping make our team better! Your answers are sent straight to the store.'}};
function MENU(){return MENUS[L.role]||null}
var SS_LEGEND='= non-compliant on a recent Smart Shop (Oct Tue = Tuesday dinner, Oct Fri = Friday afternoon, Nov Tue = Tuesday afternoon, Nov Wed = Wednesday lunch).';
var APP='Digital Operations Portal',APP_SHOP='TigerTown Evaluations';
/* Must match VERSION in sw.js. The app checks sw.js and shows an update notice when they differ. */
var APP_VER='tt-evals-v301';
/* Shoppers keep the old name: page title, home-screen name and app manifest. */
function brand(){var shop=L.role==='shop';try{document.title=shop?APP_SHOP:APP;var m=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(m)m.content=shop?'TT Evals':'Ops Portal';var mf=document.querySelector('link[rel="manifest"]');if(mf){var h=shop?'manifest-shop.webmanifest':'manifest.webmanifest';if(mf.getAttribute('href')!==h)mf.setAttribute('href',h)}}catch(e){}}
function EV(t){return EVALS[t]||EVALS.ipos}
function iid(type,it){return EV(type).pre+'|'+it[0]}
function allItems(type){var a=[];EV(type).secs.forEach(function(x){x.items.forEach(function(it){a.push({sec:x,it:it,id:iid(type,it)})})});return a}
function ssTag(it){return it[4]?'<span class="tag ss">'+ML(it)+' · '+it[4]+'</span>':''}
function ssTxt(it){return it[4]?' ['+ML(it)+': '+it[4]+']':''}

/* ===== Helpers ===== */
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function partNow(){var d=new Date(),m=d.getHours()*60+d.getMinutes();return m<630?'Breakfast':m<840?'Lunch':m<1020?'Afternoon':'Dinner'}
function dayName(d){try{return new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'long'})}catch(e){return''}}
function fmtDate(d){if(!d)return'';try{return new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}catch(e){return d}}
function newId(){return 's'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function obj(o){return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}
function str(v,max){return typeof v==='string'?v.slice(0,max||500):''}
function norm(id,d){d=obj(d);var a={},n={},A=obj(d.a),N=obj(d.n);
  Object.keys(A).forEach(function(k){if(A[k]==='y'||A[k]==='n'||A[k]==='na')a[k]=A[k]});
  Object.keys(N).forEach(function(k){var v=str(N[k],2000);if(v)n[k]=v});
  var type=EVALS[d.type]?d.type:'ipos';
  return{id:id,type:type,member:str(d.member,120),by:str(d.by,120),rest:str(d.rest,120),date:str(d.date,10),part:str(d.part,20)||'Lunch',gen:str(d.gen,4000),txn:str(d.txn,60),ph:str(d.ph,20),vt:str(d.vt,20),inperson:d.inperson?1:0,a:a,n:n,fx:fxo(d.fx),p:pho(d.p),rv:(function(o){o=obj(o);var r={};Object.keys(o).forEach(function(k){if(typeof o[k]==='string')r[k]=o[k].slice(0,80)});return r})(d.rv),x:(Array.isArray(d.x)?d.x.filter(function(v){return typeof v==='string'}).slice(0,12):[]),vd:vdo(d.vd),vpend:d.vpend?1:0,av:str(d.av,30),pdfu:String(d.pdfu||''),submitted:+d.submitted||0,review:rvw(d.review),mailed:d.mailed?1:0,late:d.late?1:0,t0:+d.t0||0,created:+d.created||0,updated:+d.updated||0}}
function vidOK(s,id,it){var v=s&&s.vd&&s.vd[id];if(!v)return false;if(!it){var f=allItems(s.type).filter(function(x){return x.id===id})[0];it=f&&f.it}return !(it&&it[16]&&(+v.dur||0)<it[16])}
function vdo(o){o=obj(o);var r={};Object.keys(o).forEach(function(k){var v=obj(o[k]);if(!+v.t)return;r[k]={t:+v.t,ext:v.ext==='webm'?'webm':'mp4',sz:+v.sz||0,dur:+v.dur||0,u:str(v.u,300),sn:+v.sn||0,su:str(v.su,300),pick:(Array.isArray(v.pick)?v.pick.filter(function(n){return n>=0&&n<200}).slice(0,30):[]),lost:v.lost?1:0}});return r}
function fxo(o){o=obj(o);var r={};Object.keys(o).forEach(function(k){if(o[k])r[k]=1});return r}
var MAXPH=12;
function pho(o){o=obj(o);var r={};Object.keys(o).forEach(function(k){var a=(Array.isArray(o[k])?o[k]:[o[k]]).filter(function(v){return typeof v==='string'&&v.indexOf('data:image/jpeg')===0&&v.length<700000}).slice(0,30);if(a.length)r[k]=a});return r}
function pics(s,id){var v=s&&s.p&&s.p[id];return Array.isArray(v)?v:(v?[v]:[])}
function rvw(r){r=obj(r);return(r.st==='ok'||r.st==='no')?{st:r.st,at:+r.at||0,note:str(r.note,300)}:null}
function score(s){var r={Y:0,N:0,sec:{}};EV(s.type).secs.forEach(function(sec){var y=0,n=0;sec.items.forEach(function(it){if(!it[2])return;var v=s.a[iid(s.type,it)];if(v==='y')y++;else if(v==='n')n++});r.sec[sec.k]={y:y,n:n};r.Y+=y;r.N+=n});r.pct=r.Y+r.N?Math.round(r.Y/(r.Y+r.N)*100):null;return r}
function answered(s){return Object.keys(s.a).length>0}
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}
function slug(s){return String(s||'').trim().replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'sheet'}
function who(s){var e=EV(s.type);if(e.anon)return 'Secret shopper'+(s.member?' · '+s.member:'');return e.person?(s.member||'No name yet'):(s.by?'by '+s.by:'No evaluator yet')}

/* ===== Storage (this device) ===== */
var KEY='ipos_eval_v1',L={sheets:{},cur:null,mine:{},dirty:{},dels:{},key:'',sid:'',spw:'',mpw:'',lastSync:0},storeOk=true;
function lload(){try{var r=localStorage.getItem(KEY);if(r){var p=JSON.parse(r);Object.keys(obj(p.sheets)).forEach(function(k){L.sheets[k]=norm(k,p.sheets[k])});L.cur=p.cur||null;L.mine=obj(p.mine);L.dirty=obj(p.dirty);L.dels=obj(p.dels);L.key=str(p.key,200);L.sid=str(p.sid,200);L.spw=str(p.spw,200);L.mpw=str(p.mpw,200);L.role=MENUS[p.role]?p.role:'';L.lastSync=+p.lastSync||0;L.trBy=str(p.trBy,60);L.tok=str(p.tok,200);L.me=(p.me&&typeof p.me==='object')?p.me:null;L.dev=str(p.dev,40)}}catch(e){storeOk=false}}
/* Photos are kept in IndexedDB (room for hundreds of MB). localStorage only holds the text (about 5 MB on iPad).
   When localStorage was full, saves failed without notice and a reopened app lost the newest answers and photos. */
var PDB=null,PSIG={};
function pdbOpen(cb){if(!window.indexedDB){cb(null);return}try{var r=indexedDB.open('tt_photos',1);r.onupgradeneeded=function(){r.result.createObjectStore('p')};r.onsuccess=function(){cb(r.result)};r.onerror=function(){cb(null)};r.onblocked=function(){cb(null)}}catch(e){cb(null)}}
function psig(p){return Object.keys(p||{}).sort().map(function(k){return k+':'+(p[k]||[]).map(function(u){return u.length}).join(',')}).join('|')}
function psave(){if(!PDB)return;try{var tx=PDB.transaction('p','readwrite'),st=tx.objectStore('p');
  Object.keys(L.sheets).forEach(function(k){var p=L.sheets[k].p||{},g=psig(p);if(PSIG[k]===g)return;PSIG[k]=g;if(g)st.put(p,k);else st['delete'](k)});
  Object.keys(PSIG).forEach(function(k){if(!L.sheets[k]){st['delete'](k);delete PSIG[k]}})}catch(e){}}
function pruneOld(){var lim=Date.now()-3*86400000;Object.keys(L.sheets).forEach(function(k){var x=L.sheets[k];if(x.submitted&&x.submitted<lim&&!L.dirty[k]&&x.pdfu&&x.p&&Object.keys(x.p).length)x.p={}})}
function lsave(){var txt;try{txt=JSON.stringify(L,function(k,v){return PDB&&k==='p'&&v&&typeof v==='object'&&!Array.isArray(v)?undefined:v})}catch(e){txt=''}
  try{localStorage.setItem(KEY,txt);if(!storeOk){storeOk=true;setStatus()}}catch(e){if(storeOk){storeOk=false;setStatus();toast('This device is out of space and did not save. Keep the app open until the check says Sent.')}}
  psave()}
function pload(){pdbOpen(function(db){if(!db)return;var tx,got={};try{tx=db.transaction('p','readonly');var st=tx.objectStore('p'),c=st.openCursor();
  c.onsuccess=function(){var cur=c.result;if(cur){got[cur.key]=cur.value;cur['continue']()}else{PDB=db;var re=false;
    Object.keys(got).forEach(function(k){var x=L.sheets[k];if(x&&(!x.p||!Object.keys(x.p).length)){x.p=pho(got[k]);if(k===L.cur)re=true}PSIG[k]=psig(x?x.p:null)===psig(pho(got[k]))?psig(pho(got[k])):''});
    pruneOld();try{reopenOld()}catch(e){}lsave();if(re&&view==='sheet'&&sh){sh=L.sheets[L.cur];try{renderItems()}catch(e){}}}};c.onerror=function(){}}catch(e){}})}
function setStatus(){try{if(view==='sheet'&&sh&&sh.submitted&&sh.type!=='shop')$('substate').innerHTML=$('substate').innerHTML.replace(/<br>.*$/,'<br>'+sentNote(sh))}catch(e){}var el=$('status'),n=Object.keys(L.sheets).filter(function(k){return answered(L.sheets[k])}).length;
  if(!storeOk){el.className='status warn';el.innerHTML='<b>Not saving</b> · this device could not save (storage full or blocked). Keep the app open until checks say Sent, then reopen it.';return}
  var tip=standalone()?'':' · tip: Share → Add to Home Screen';
  if(!syncOn()){var any=!!(syncUrl()||L.key);el.className='status'+(any?' warn':'');el.innerHTML=any?'<b>Not connected</b> · saved on this device only. To connect, open the pinned GroupMe link, or tap Manager view and enter the password.'+tip:'<b>Saved on this device</b> · '+n+' evaluation'+(n===1?'':'s')+tip;return}
  var w=Object.keys(L.dirty).length+Object.keys(L.dels).length;
  if(syncErr==='bad_key'){el.className='status warn';el.innerHTML='<b>Wrong access key</b> · open the pinned GroupMe link again.';return}
  if(w||syncErr){el.className='status warn';el.innerHTML='<b>'+(syncing?'Syncing…':navigator.onLine===false?'Offline':'Not synced yet')+'</b> · '+w+' change'+(w===1?'':'s')+' waiting. Saved on this device, will send when online.'+tip;return}
  el.className='status';el.innerHTML='<b>'+(syncing?'Syncing…':'Synced')+'</b> · '+n+' evaluation'+(n===1?'':'s')+' in the shared sheet'+(L.lastSync?' · last check '+new Date(L.lastSync).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'')+tip}
function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}

/* ===== Home (pick an evaluation) ===== */
var sh=null,view='home';
function all(){return Object.keys(L.sheets).map(function(k){return L.sheets[k]})}
function mine(){return Object.keys(L.sheets).filter(function(k){return L.mine[k]&&L.sheets[k]}).map(function(k){return L.sheets[k]})}
var SUB0='';
function applyRole(){var M=MENU();if(!SUB0)SUB0=$('subline').innerHTML;
  $('subline').innerHTML=(M&&M.sub)?esc(M.sub):SUB0;
  var lv=LV();$('t_eval').hidden=lv<2;$('t_mgr').hidden=lv<2;$('t_tr').hidden=lv<2;$('t_su').hidden=lv<1;$('t_ln').hidden=lv<1||!!KS();$('t_mb').hidden=lv<1||!!KS();$('t_sc').hidden=lv<1||!!KS();$('t_rs').hidden=lv<1||!!KS();$('t_org').hidden=lv<1||!!KS();$('t_ad').hidden=lv<4;$('tabs').hidden=lv<1;$('switchrole').hidden=lv>=1;whoBar();
  $('rolecard').hidden=!!M;$('evalcard').hidden=!M;
  if(M){$('menutitle').textContent=M.title;$('switchrole').textContent=M.sw}}
/* Full mock SAFE is weekly (Monday to Sunday). */
function weekStart(d){var x=new Date(d+'T12:00:00'),w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);return x.toISOString().slice(0,10)}
function mockWeek(t){var ws=weekStart(today()),last='';Object.keys(L.sheets).forEach(function(k){var s=L.sheets[k];if(s.type===t&&answered(s)&&s.date>last)last=s.date});
  return last&&last>=ws?''+IC('check')+' Done this week ('+fmtDate(last)+').':IC('alert')+' Not done this week yet.'}
/* Time from the first answer to Submit, like "14 min" or "1 hr 5 min". */
function elapsed(s){var a=+s.t0||+s.created||0,b=+s.submitted||0;if(!a||!b||b<a)return'';var m=Math.max(1,Math.round((b-a)/60000));return m<60?m+' min':Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':'')}
function dayStatus(t){var d=today(),who='';if(new Date().getDay()===0)return'Closed Sundays: not required today.';Object.keys(L.sheets).forEach(function(k){var s=L.sheets[k];if(s.type===t&&s.submitted&&s.date===d)who=s.by||who||'someone'});
  return who?IC('check')+' Done today ('+esc(who)+').':IC('alert')+' Not done today yet.'}
function renderHome(){applyRole();var MN=MENU();if(!MN){$('recentcard').hidden=true;$('lockcard').hidden=true;return}
  $('pickers').innerHTML=MN.evals.map(function(t,i){var e=EVALS[t];return'<button data-new="'+t+'"><b>'+(e.locked?(L.spw?IC('unlock')+' ':IC('lock')+' '):'')+esc(e.t)+'</b><span>'+esc(e.d)+((t==='mock'||t==='fac')?' '+mockWeek(t):(t==='am'||t==='pm')?' '+dayStatus(t):'')+'</span></button>'}).join('');
  $('relock').hidden=!L.spw||MN.evals.indexOf('shop')<0;
  var M=mine().filter(function(s){return !s.submitted&&MN.evals.indexOf(s.type)>=0&&(answered(s)||s.member||s.gen)}).sort(function(a,b){return b.updated-a.updated}).slice(0,15);
  $('recentcard').hidden=!M.length;
  $('recent').innerHTML=M.map(function(s){var r=score(s);return'<button data-open="'+esc(s.id)+'"><b>'+esc(EV(s.type).short)+'</b> · '+esc(who(s))+'<small>'+esc(fmtDate(s.date)+' · '+s.part+' · '+(r.pct==null?'not scored yet':r.pct+'%'))+'</small></button>'}).join('')}
$('pickers').addEventListener('click',function(e){var b=e.target.closest('button[data-new]');if(!b)return;var t=b.dataset.new;
  $('guidecard').hidden=true;
  if(EV(t).locked&&!L.spw){$('lockcard').hidden=false;$('pw_err').textContent='';$('pw_in').value='';$('pw_in').focus();$('lockcard').scrollIntoView({block:'center'});return}
  if(t==='shop'){showGuide();return}
  add(t)});
/* Secret shopper guide: a last reminder before each evaluation */
function showGuide(){$('lockcard').hidden=true;$('guidecard').hidden=false;$('guidecard').scrollIntoView({block:'start',behavior:'smooth'})}
$('guide_go').onclick=function(){$('guidecard').hidden=true;add('shop')};
$('guide_cancel').onclick=function(){$('guidecard').hidden=true};
/* Password check: time limit, one retry, never stuck on "Checking". */
function pwCheck(q,errEl,btn,onOk){var tries=0,done=false,slow;
  function fin(){done=true;clearTimeout(slow);btn.disabled=false}
  function once(){tries++;var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},20000);
    fetch(SYNC_URL+(SYNC_URL.indexOf('?')<0?'?':'&')+q+'&k='+encodeURIComponent(L.key)+'&t='+Date.now(),{cache:'no-store',redirect:'follow',signal:ctl?ctl.signal:undefined})
    .then(function(r){return r.json()}).then(function(r){clearTimeout(tm);if(done)return;fin();errEl.textContent='';
      try{if(!onOk(r))errEl.textContent=(r&&r.error==='bad_key')?'Wrong access key. Open the pinned GroupMe link again.':'Wrong password.'}catch(e){errEl.textContent='Something went wrong. Close the app and open it again.'}})
    .catch(function(){clearTimeout(tm);if(done)return;if(tries<2){errEl.textContent='Still checking… (try 2 of 2)';once()}else{fin();errEl.textContent='Couldn’t reach the server. Check your signal and try again.'}})}
  btn.disabled=true;errEl.textContent='Checking…';slow=setTimeout(function(){if(!done)errEl.textContent='Still checking… the server can be slow to wake up.'},6000);once()}
/* A device that isn't connected yet (for example a Home Screen app on iPad) connects with the right password. */
function joinThen(q,errEl,btn,next){if(syncOn()){next();return}SYNC_URL=syncUrl();if(!SYNC_URL){errEl.textContent='This device isn’t connected. Open the pinned GroupMe link first.';return}
  pwCheck('action=join&'+q,errEl,btn,function(r){if(!(r&&r.ok&&r.key))return false;L.key=String(r.key);syncErr='';Object.keys(L.sheets).forEach(function(id){if(answered(L.sheets[id]))L.dirty[id]=1});lsave();setStatus();try{push()}catch(e){}next();return true})}
$('pw_go').onclick=function(){var pw=$('pw_in').value.trim(),btn=this;if(!pw)return;
  if(navigator.onLine===false){$('pw_err').textContent='You need to be online to unlock.';return}
  joinThen('pw='+encodeURIComponent(pw),$('pw_err'),btn,function(){pwCheck('action=spw&pw='+encodeURIComponent(pw),$('pw_err'),this,function(r){if(!(r&&r.ok&&r.shop))return false;
    L.spw=pw;lsave();$('lockcard').hidden=true;$('pw_in').value='';renderHome();showGuide();return true})})};
$('pw_in').addEventListener('keydown',function(e){if(e.key==='Enter')$('pw_go').click()});
$('pw_cancel').onclick=function(){$('lockcard').hidden=true};
$('relock').onclick=function(){if(Object.keys(L.dirty).some(function(k){return L.sheets[k]&&L.sheets[k].type==='shop'})){toast('Wait until your Secret Shopper sheet has synced, then lock.');return}
  L.spw='';lsave();renderHome();toast('Secret Shopper is locked on this device.')};
$('recent').addEventListener('click',function(e){var b=e.target.closest('button[data-open]');if(b&&pick(b.dataset.open)!==false)go('sheet')});
$('back').onclick=function(){go('home')};

/* ===== Sheet view ===== */
function blank(type){var last=mine().sort(function(a,b){return b.updated-a.updated})[0]||{};var t=Date.now();return{id:newId(),type:type,member:'',by:EV(type).anon?'Secret shopper':(last.by||''),rest:last.rest||'',date:type==='shop'?'':today(),part:partNow(),gen:'',txn:'',ph:'',vd:{},inperson:0,a:{},n:{},fx:{},p:{},x:(type==='am'||type==='pm')?pickSpot(type):[],rv:(type==='am'||type==='pm')?pickRv(type):{},created:t,updated:t}}
function lists(){var m={},e={};all().forEach(function(s){if(s.member)m[s.member.trim()]=1;if(s.by)e[s.by.trim()]=1});
  $('memberlist').innerHTML=Object.keys(m).sort().map(function(x){return'<option value="'+esc(x)+'">'}).join('');
  $('evallist').innerHTML=Object.keys(e).sort().map(function(x){return'<option value="'+esc(x)+'">'}).join('')}
function renderFields(){var e=EV(sh.type);renderSubmit();$('evtitle').textContent=e.t;$('memberrow').hidden=!e.person;$('byrow').hidden=!!e.anon;$('memberlbl').firstChild.textContent=e.anon?'Team member (from name tag, required)':'Team member being evaluated';
  $('f_member').value=sh.member;$('f_by').value=sh.by;$('f_date').value=sh.date;$('f_part').value=sh.part;$('f_gen').value=sh.gen;$('f_txn').value=sh.txn||'';$('txnrow').hidden=sh.type!=='shop';$('f_ph').value=sh.ph||'';$('phrow').hidden=sh.type!=='shop';$('f_vt').value=sh.vt||'';$('vtrow').hidden=$('vtnote').hidden=sh.type!=='shop';$('inprow').hidden=sh.type!=='shop';$('f_inperson').checked=!!sh.inperson;$('inprow').classList.remove('need');$('out').hidden=true;needName();lists()}
function needName(){var e=EV(sh.type);$('f_member').classList.toggle('need',e.person&&!e.anon&&!sh.member.trim());$('f_by').classList.toggle('need',!e.anon&&!sh.by.trim());
  if(e.anon){$('barwho').textContent='Secret shopper · '+(sh.member.trim()?sh.member+' · ':'')+sh.part;return}
  $('barwho').textContent=e.person?(sh.member.trim()?sh.member+' · '+sh.part:'Enter the team member’s name'):(sh.by.trim()?e.short+' · '+sh.part:'Enter your name')}
/* Questions are Yes or No only, except the ones listed in NA_OK (Levi, Dec 18 2026: FC Runner). N/A is not scored.
   An old saved N/A still shows so it can be changed. NO_NA is kept for reference. */
var NO_NA={ipos:['2.010.40'],shop:['2.010.40']};
var NA_OK={fcr:{'2.010.40':1,'2.010.42':1,'2.010.41':1,'2.010.43':1,'2.09.5':1},fc:{'2.010.41':1,'2.09.5':1},
  ipos:{'2.09.5':1},dte:{'2.09.5':1},dts:{'2.09.5':1},co:{'2.09.5':1}};
function naOK(T,it){return !!(NA_OK[T]&&NA_OK[T][it[0]])}
function renderItems(){var h='',T=sh.type;
  EV(T).secs.forEach(function(sec,si){var vis=sec.items.filter(function(it){return shownItem(sh,it)});if(!vis.length)return;h+='<h2>'+esc(sec.t)+'<small id="sc_'+sec.k+'"></small></h2>';
    if(si===0&&EV(T).secs.some(function(x){return x.items.some(function(it){return it[4]})}))h+='<p class="legend"><span class="tag ss" style="margin:0 4px 0 0">'+(EV(T).ml||'Missed on Smart Shop')+'</span> '+esc(EV(T).legend||SS_LEGEND)+'</p>';
    vis.forEach(function(it){var id=iid(T,it),v=sh.a[id]||'';
      if(it[11]){h+=labItem(it,id,v);return}
      h+='<div class="item '+v+'" data-id="'+esc(id)+'"'+(it[9]?' data-ap="1"':'')+(needNote(it)?' data-nt="1"':'')+'><div class="q">'+esc(qt(sh,it))+(it[2]?'':'<span class="tag">Unscored</span>')+ssTag(it)+'</div>'+
      '<div class="opts">'+[['y','Yes'],['n','No']].concat(v==='na'||naOK(T,it)?[['na','N/A']]:[]).map(function(o){return'<button class="'+o[0]+(v===o[0]?' on':'')+'" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>'+
      '<div class="hint"'+(v==='n'?'':' hidden')+'>If No: '+esc(it[3])+'</div>'+
      (fxOn(sh.type)||it[5]?'<label class="fx"'+(v==='n'?'':' hidden')+'><input type="checkbox" data-fx="'+esc(id)+'"'+(sh.fx[id]?' checked':'')+'> I fixed this myself</label>':'')+
      (it[15]?slotsHtml(it,id,v):'')+(EV(T).photo&&!it[7]&&!it[11]&&!it[15]?'<div class="photo"'+(v==='n'||(v==='y'&&it[9])?'':' hidden')+' data-pid="'+esc(id)+'">'+photoHtml(id)+'</div>':'')+
      (it[11]?'<div class="vid"'+(v==='y'||v==='n'?'':' hidden')+' data-vid="'+esc(id)+'">'+vidHtml(id)+'</div>':'')+
      '<div class="note"'+(v==='n'||sh.n[id]||needNote(it)?'':' hidden')+'><textarea placeholder="'+(T==='shop'?'Comment (optional)':needNote(it)?'Write it here (item and temp or reading)':'Notes (optional)')+'" data-note="'+esc(id)+'">'+esc(sh.n[id]||'')+'</textarea></div></div>'})});
  $('sections').innerHTML=h;scores();document.querySelectorAll('.vpick').forEach(function(x){vpFill(x.dataset.vp)})}
/* Date-label questions (SAFE AM/PM): 1) record the area, 2) Yes or No unlocks, 3) on No pick the still(s) that show it and write what was not labeled.
   Someone who only sees the video and stills should be able to tell Yes or No without the evaluator's answer. */
function labKind(id){var x=allItems(sh.type).filter(function(y){return y.id===id})[0];return x&&x.it[14]==='g'?'g':'lab'}
var LABW={lab:{s1:'Record every product or area specified by the question. Pan slowly over every item. Press the <b>Snap</b> button to log a non-compliant still image. Press the <b>Pause</b> button to avoid recording irrelevant things, like opening or closing doors or walking to the next thaw cabinet. Press <b>Resume</b> when you are ready to record again.',
  s3:'Tap every still that shows something not labeled.',s4:'Step 4: Write what was not labeled (required).',ph:'Required: the item and where it was (for example: diced tomatoes, top shelf, no date)',
  tip:'Pan slowly over every item, close enough to see if each one has a label. Slow down and hold steady for a moment and a still saves. Tap Snap to log anything not compliant. Tap Pause for doors or walking.'},
 g:{s1:'Record everything the question lists. Pan slowly so every part can be seen. Press the <b>Snap</b> button to log a non-compliant still image. Press the <b>Pause</b> button to avoid recording dead time. Press <b>Resume</b> when you are ready to record again.',
  s3:'Tap every still that shows the problem.',s4:'Step 4: Write what is wrong and where (required).',ph:'Required: what is wrong and where (for example: pink buildup on the chute)',
  tip:'Pan slowly so every part can be seen. Slow down and hold steady for a moment and a still saves. Tap Snap to log anything not compliant. Tap Pause for dead time.'}};
function labItem(it,id,v){var W=LABW[it[14]==='g'?'g':'lab'];var has=vidOK(sh,id,it),lock=!has&&!sh.submitted,q2=it[13]||'Is every item in the area labeled?',lk='Yes and No unlock after the video.';
  return'<div class="item lab '+v+'" data-id="'+esc(id)+'" data-lab="1" data-q2="'+esc(q2)+'" data-lk="'+esc(lk)+'" data-nl="'+esc(W.s4)+'"><div class="q">'+esc(qt(sh,it))+ssTag(it)+'</div>'+
    '<div class="vid" data-vid="'+esc(id)+'">'+vidHtml(id)+'</div>'+
    '<div class="labstep"'+(sh.submitted?' hidden':'')+'><b>Step 2:</b> '+esc(lock?lk:q2)+'</div>'+
    '<div class="opts">'+[['y','Yes'],['n','No']].concat(v==='na'?[['na','N/A']]:[]).map(function(o){return'<button class="'+o[0]+(v===o[0]?' on':'')+'" data-v="'+o[0]+'"'+(lock&&o[0]!=='na'?' disabled':'')+'>'+o[1]+'</button>'}).join('')+'</div>'+
    '<div class="hint"'+(v==='n'?'':' hidden')+'>If No: '+esc(it[3])+'</div>'+
    (fxOn(sh.type)||it[5]?'<label class="fx"'+(v==='n'?'':' hidden')+'><input type="checkbox" data-fx="'+esc(id)+'"'+(sh.fx[id]?' checked':'')+'> I fixed this myself</label>':'')+
    '<div class="vpw" data-vpw="'+esc(id)+'">'+pickHtml(id)+'</div>'+
    '<div class="note"'+(v==='n'||sh.n[id]?'':' hidden')+'>'+(v==='n'&&!sh.submitted?'<b class="labnote">'+esc(W.s4)+'</b>':'')+'<textarea placeholder="'+esc(W.ph)+'" data-note="'+esc(id)+'">'+esc(sh.n[id]||'')+'</textarea></div></div>'}
/* Required photos of named spots, Yes or No, with an example picture to match. */
function slotsHtml(it,id,v){return'<div class="slots"'+(v==='y'||v==='n'?'':' hidden')+'><div class="slothead">Required photos, Yes or No (tap Example to see what to take):</div>'+it[15].map(function(sl,i){var k=id+'#'+sl[0];
  return'<div class="slot"><div class="slotname"><b>'+(i+1)+'. '+esc(sl[1])+'</b>'+(sl[2]?'<button type="button" class="exbtn" data-ex="'+esc(sl[2])+'"><img src="'+esc(sl[2])+'" alt=""> Example</button>':'')+'</div><div class="photo" data-pid="'+esc(k)+'">'+photoHtml(k)+'</div></div>'}).join('')+'</div>'}
function slotMissing(id,it){if(!it[15])return null;for(var i=0;i<it[15].length;i++){if(!pics(sh,id+'#'+it[15][i][0]).length)return it[15][i]}return null}
function photoHtml(id){var a=pics(sh,id),inp='<input type="file" accept="image/*" capture="environment" data-photo="'+esc(id)+'" hidden>';
  if(!a.length)return'<label class="pbtn">'+IC('camera')+' Add photo (required)'+inp+'</label>';
  return'<div class="pgrid">'+a.map(function(u,i){return'<div class="pcell"><img src="'+u+'" alt="Photo '+(i+1)+'"><button class="plain" data-pdel="'+esc(id)+'" data-pi="'+i+'">Remove</button></div>'}).join('')+'</div>'+
    (a.length<MAXPH?'<label class="pbtn have">'+IC('camera')+' Add another photo'+inp+'</label>':'<small style="color:var(--muted)">'+MAXPH+' photos is the most for one question.</small>')}
function shrink(file,cb){var img=new Image(),url=URL.createObjectURL(file);
  img.onload=function(){var m=960,w=img.naturalWidth,h=img.naturalHeight,k=Math.min(1,m/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);cb(c.toDataURL('image/jpeg',0.6))};
  img.onerror=function(){URL.revokeObjectURL(url);cb('')};img.src=url}
/* ===== Videos (SAFE AM/PM date-label checks) =====
   Recorded in the app at 1080p, kept on this device (IndexedDB) until uploaded to Google Drive in 4 MB pieces.
   4 of the sharp stills from each video are kept with the photos, so the PDF still shows the check after the video is deleted (60 days). */
var VDB=null,VMAX=300,VCH=4194304,VGAP=1200,VSTEADY=10,VNEW=12,VSNAPS=200,PICKMAX=30;
function vdbOpen(cb){if(VDB){cb(VDB);return}if(!window.indexedDB){cb(null);return}try{var r=indexedDB.open('tt_videos',1);r.onupgradeneeded=function(){r.result.createObjectStore('v')};r.onsuccess=function(){VDB=r.result;cb(VDB)};r.onerror=function(){cb(null)};r.onblocked=function(){cb(null)}}catch(e){cb(null)}}
function vput(k,o,cb){vdbOpen(function(db){if(!db){cb(false);return}try{var tx=db.transaction('v','readwrite');tx.objectStore('v').put(o,k);tx.oncomplete=function(){cb(true)};tx.onerror=tx.onabort=function(){cb(false)}}catch(e){cb(false)}})}
function vget(k,cb){vdbOpen(function(db){if(!db){cb(null);return}try{var q=db.transaction('v','readonly').objectStore('v').get(k);q.onsuccess=function(){cb(q.result||null)};q.onerror=function(){cb(null)}}catch(e){cb(null)}})}
function vdel(k){vdbOpen(function(db){if(!db)return;try{db.transaction('v','readwrite').objectStore('v')['delete'](k)}catch(e){}})}
function vprune(){vdbOpen(function(db){if(!db)return;try{var c=db.transaction('v','readwrite').objectStore('v').openCursor();c.onsuccess=function(){var cur=c.result;if(!cur)return;var k=String(cur.key),i=k.indexOf('|'),s=L.sheets[k.slice(0,i)],id=k.slice(i+1);
  if(!s||!s.vd||!s.vd[id]||(s.vd[id].u&&(!s.vd[id].sn||s.vd[id].su)))cur['delete']();cur['continue']()}}catch(e){}})}
function vidMime(){var c=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return'';for(var i=0;i<c.length;i++){try{if(MediaRecorder.isTypeSupported(c[i]))return c[i]}catch(e){}}return''}
function mmss(n){n=Math.round(n||0);return Math.floor(n/60)+':'+('0'+n%60).slice(-2)}
function vidHtml(id){var v=sh.vd&&sh.vd[id],st=pics(sh,id+'#v'),K=labKind(id),W=LABW[K];
  if(!v)return sh.submitted?'<div class="vok">No video.</div>':'<div class="labstep"><b>Step 1:</b> '+W.s1+'</div><div class="recrow"><button class="pbtn" type="button" data-rec="'+esc(id)+'">'+IC('video')+' Record video (required)</button><button type="button" class="qhelp" data-help="'+K+'" aria-label="How to do this check">?</button></div>';
  return(st.length?'<div class="vstill">'+st.map(function(u){return'<img src="'+u+'" alt="Still from video">'}).join('')+'</div>':'')+
    '<div class="vok">✓ Video saved ('+mmss(v.dur)+')'+(v.sn?' · '+v.sn+' sharp still'+(v.sn===1?'':'s'):'')+(v.u&&(!v.sn||v.su)?' · uploaded':v.lost?' · not on this device':sh.submitted?' · uploading…':'')+'</div>'+
    (sh.submitted?'':'<div class="recrow"><button class="pbtn have" type="button" data-rec="'+esc(id)+'">'+IC('video')+' Record again</button><button type="button" class="qhelp" data-help="'+K+'" aria-label="How to do this check">?</button></div>')}
function pickHtml(id){if(sh.a[id]!=='n')return'';var W=LABW[labKind(id)];
  if(sh.submitted)return pics(sh,id).length?'<div class="vok">Still picked for this No: '+pics(sh,id).length+'</div>':'';
  if(!(sh.vd&&sh.vd[id]))return'';
  return'<div class="vpick" data-vp="'+esc(id)+'"><b>Step 3: '+W.s3+'</b> Pick as many as you need (at least 1). Tap '+IC('zoom')+' to zoom in. Tap a still again to unpick it.'+(function(){var n=((sh.vd[id]&&sh.vd[id].pick)||[]).length;return'<div class="vpcount">'+(n?n+' still'+(n>1?'s':'')+' picked':'None picked yet')+'</div>'})()+'<div class="vpgrid">Loading stills…</div></div>'}
function vidBox(id){var q=id.replace(/"/g,''),row=document.querySelector('.item[data-id="'+q+'"]'),box=document.querySelector('.vid[data-vid="'+q+'"]');if(!box)return;box.innerHTML=vidHtml(id);
  var pw=document.querySelector('.vpw[data-vpw="'+q+'"]');if(pw)pw.innerHTML=pickHtml(id);vpFill(id);
  if(row&&row.dataset.lab){var lock=!vidOK(sh,id)&&!sh.submitted;row.querySelectorAll('.opts button').forEach(function(b){b.disabled=lock&&b.dataset.v!=='na'});var ls=row.querySelector(':scope > .labstep');if(ls)ls.innerHTML='<b>Step 2:</b> '+esc(lock?row.dataset.lk:row.dataset.q2);
    var nt=row.querySelector('.note');if(nt){var v=sh.a[id];nt.hidden=!(v==='n'||sh.n[id]);var lb=nt.querySelector('.labnote');if(v==='n'&&!sh.submitted&&!lb)nt.insertAdjacentHTML('afterbegin','<b class="labnote">'+esc(row.dataset.nl)+'</b>');else if(v!=='n'&&lb)lb.remove()}}}
function srcOf(x){return typeof x==='string'?x:(x&&x.size?URL.createObjectURL(x):'')}
function vpFill(id){var el=document.querySelector('.vpick[data-vp="'+id.replace(/"/g,'')+'"] .vpgrid');if(!el)return;var s0=sh;
  vget(s0.id+'|'+id,function(o){if(sh!==s0||!el.isConnected)return;var sn=(o&&o.sn)||[];if(!sn.length){el.textContent='The stills are not on this device. Tap Record again.';return}
    var pk=(s0.vd[id]&&s0.vd[id].pick)||[];el.innerHTML=sn.map(function(u,i){var src=srcOf(u);return'<div class="vpcell"><button type="button" class="vpc'+(pk.indexOf(i)>=0?' on':'')+'" data-vpi="'+i+'" aria-pressed="'+(pk.indexOf(i)>=0)+'" aria-label="Still '+(i+1)+'"><img src="'+src+'" alt="" loading="lazy" decoding="async"><span>'+(i+1)+'</span></button><button type="button" class="vpz" data-vpz="'+src+'" aria-label="Zoom in on still '+(i+1)+'">'+IC('zoom')+'</button></div>'}).join('')})}
/* Full-size view of a still, to check the labels. Tap the picture to switch between fit and close-up. */
function zoomStill(src){var m=document.createElement('div');m.className='zmodal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Still, full size');
  m.innerHTML='<div class="zbar"><span>Tap the picture to zoom in or out. Drag to move.</span><button type="button" class="hx" aria-label="Close">✕</button></div><div class="zbox"><img src="'+src+'" alt="Still, full size"></div>';document.body.appendChild(m);
  var img=m.querySelector('img');img.onclick=function(){m.classList.toggle('big')};function close(){m.remove();document.removeEventListener('keydown',k)}function k(e){if(e.key==='Escape')close()}m.querySelector('.hx').onclick=close;document.addEventListener('keydown',k);m.querySelector('.hx').focus()}
$('sections').addEventListener('click',function(e){var b=e.target.closest('button[data-vpz]');if(b)zoomStill(b.dataset.vpz)});
$('sections').addEventListener('click',function(e){var b=e.target.closest('button[data-ex]');if(b)zoomStill(b.dataset.ex)});
function vpToggle(id,i){if(sh.submitted)return;var s0=sh,v=s0.vd&&s0.vd[id];if(!v)return;vget(s0.id+'|'+id,function(o){var u=o&&o.sn&&o.sn[i];if(!u||sh!==s0)return;
  var pk=(v.pick||[]).slice(),at=pk.indexOf(i);if(at>=0){pk.splice(at,1);apply()}else{if(pk.length>=PICKMAX){toast(PICKMAX+' stills is the most.');return}pk.push(i);apply()}
  function apply(){var src=pk.map(function(k){return o.sn[k]}).filter(Boolean);thumbsAt(1600,0.65,src,function(a){v.pick=pk;if(a.length)s0.p[id]=a;else delete s0.p[id];touch();vidBox(id);toast(at<0?'Still '+(i+1)+' picked ('+pk.length+' total).':'Still '+(i+1)+' unpicked.')})}})}
function thumbsAt(px,q,a,cb){var out=[],i=0;(function nx(){if(i>=a.length){cb(out);return}var img=new Image(),src=srcOf(a[i]);img.onload=function(){var k=Math.min(1,px/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',q);if(u.length>690000)u=c.toDataURL('image/jpeg',0.5);out.push(u);i++;nx()};img.onerror=function(){i++;nx()};img.src=src})()}
/* Recorder: one video per question. Pause while opening doors or moving between spots, so the video only shows the items.
   Up to VMAX seconds of recorded time (pauses don't count) and VSNAPS sharp stills. */
/* iPhone: if the page is zoomed in, zoom back out so the recorder's buttons fit the screen.
   A short maximum-scale=1 resets the zoom; then pinch zoom is allowed again. */
function unzoom(){try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();var m=document.querySelector('meta[name="viewport"]');if(!m)return;var c=m.getAttribute('content');
  if(window.visualViewport&&Math.abs(window.visualViewport.scale-1)<0.01)return;m.setAttribute('content',c.replace(/,\s*maximum-scale=[^,]*/,'')+', maximum-scale=1');setTimeout(function(){m.setAttribute('content',c)},400)}catch(e){}}
function recVideo(id){if(sh.submitted)return;var s0=sh,it0=(allItems(s0.type).filter(function(x){return x.id===id})[0]||{}).it;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){toast('This device can’t record video in the app. Update it or use another device.');return}
  unzoom();
  var mime=vidMime(),ov=document.createElement('div');ov.className='vrec';
  ov.innerHTML='<video playsinline muted autoplay></video><div class="vtop"><b>'+esc(it0?qt(s0,it0):'Video')+'</b><br>'+LABW[labKind(id)].tip+'</div>'+
    '<div class="vstate off">Not recording yet. Tap Start.</div><div class="vsn">0 sharp stills</div><button class="vsnapbtn" type="button" hidden aria-label="Take an extra still now">'+IC('camera')+' Snap</button><button class="vtorch" type="button" hidden aria-pressed="false" aria-label="Turn the flashlight on or off">'+IC('flash')+' Light</button>'+
    '<div class="vbot"><div class="vtime">0:00 / '+mmss(VMAX)+'</div><button class="vgo" type="button" disabled>● Start recording</button><button class="vdone" type="button" hidden>■ Done</button><button class="vx" type="button">Cancel</button></div>';
  document.body.appendChild(ov);CAM=Date.now();
  var vel=ov.querySelector('video'),go_=ov.querySelector('.vgo'),dn=ov.querySelector('.vdone'),tm=ov.querySelector('.vtime'),vst=ov.querySelector('.vstate'),stream=null,rec=null,parts=[],snaps=[],acc=0,seg=0,tick=null,steady=null,done=false,vsn=ov.querySelector('.vsn');
  function recSec(){return acc+(seg?(Date.now()-seg)/1000:0)}
  function state(t,c){vst.textContent=t;vst.className='vstate '+c;ov.classList.toggle('paused',c==='pause')}
  /* Auto stills: a still is saved when the camera slows down for a moment (about 1/3 second) on a view that is
     different from the last still. "Slow" allows normal hand shake (VSTEADY); a phone on a desk is not needed.
     At least VGAP ms between stills. Tap Snap for an extra one. */
  var SW=96,SH=54,sc=document.createElement('canvas');sc.width=SW;sc.height=SH;var sg=sc.getContext('2d'),prevG=null,lastG=null,calm=0,lastSnap=0;
  function sample(){if(!rec||rec.state!=='recording'||snaps.length>=VSNAPS)return;try{sg.drawImage(vel,0,0,SW,SH);var d=sg.getImageData(0,0,SW,SH).data,n=SW*SH,g=new Uint8Array(n),i,m=0,df=255;for(i=0;i<n;i++)g[i]=(d[4*i]*3+d[4*i+1]*6+d[4*i+2])/10|0;
    if(prevG){for(i=0;i<n;i++)m+=Math.abs(g[i]-prevG[i]);m/=n}else m=99;prevG=g;
    if(m<VSTEADY)calm++;else calm=0;
    if(lastG){df=0;for(i=0;i<n;i++)df+=Math.abs(g[i]-lastG[i]);df/=n}
    var now=Date.now();if(calm>=3&&df>=VNEW&&now-lastSnap>=VGAP){snap();lastSnap=now;lastG=g;calm=0}}catch(e){}}
  var snapBusy=0;function snap(){try{var w=vel.videoWidth,h=vel.videoHeight;if(!w||!h)return;var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(vel,0,0,w,h);snapBusy++;ov.classList.add('snapfx');setTimeout(function(){ov.classList.remove('snapfx')},180);
    c.toBlob(function(bl){snapBusy--;if(!bl)return;snaps.push(bl);vsn.textContent=snaps.length+' sharp still'+(snaps.length===1?'':'s')+(snaps.length>=VSNAPS?' (most allowed)':'')},'image/jpeg',0.8)}catch(e){}}
  /* Flashlight: shown only when the camera reports a torch it can control (most phones; not most iPads). */
  var tb=ov.querySelector('.vtorch'),torchOn=false;
  function vtrack(){return stream&&stream.getVideoTracks?stream.getVideoTracks()[0]:null}
  function torchCheck(){var t=vtrack();try{var c=t&&t.getCapabilities?t.getCapabilities():{};if(c&&c.torch)tb.hidden=false}catch(e){}}
  function torchSet(on){var t=vtrack();if(!t)return;t.applyConstraints({advanced:[{torch:on}]}).then(function(){torchOn=on;tb.classList.toggle('on',on);tb.setAttribute('aria-pressed',on?'true':'false');tb.innerHTML=IC('flash')+(on?' Light off':' Light')},function(){if(on)toast('This device could not turn on the light.')})}
  tb.onclick=function(){torchSet(!torchOn)};
  function end(){done=true;clearInterval(tick);clearInterval(steady);try{if(torchOn){var t_=vtrack();t_&&t_.applyConstraints({advanced:[{torch:false}]})['catch'](function(){})}}catch(e){}try{stream&&stream.getTracks().forEach(function(t){t.stop()})}catch(e){}ov.remove();CAM=Date.now()}
  function finish(){if(rec&&rec.state!=='inactive'){if(seg){acc+=(Date.now()-seg)/1000;seg=0}try{rec.stop()}catch(e){}}}
  ov.querySelector('.vx').onclick=function(){if(rec&&rec.state!=='inactive'){done=true;try{rec.stop()}catch(e){}}end()};
  dn.onclick=finish;
  ov.querySelector('.vsnapbtn').onclick=function(){if(rec&&rec.state==='recording'&&snaps.length<VSNAPS){snap();lastSnap=Date.now();lastG=null}};
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:3840},height:{ideal:2160},frameRate:{ideal:30}},audio:false}).then(function(st){
    if(done){st.getTracks().forEach(function(t){t.stop()});return}stream=st;vel.srcObject=st;var p=vel.play();if(p&&p['catch'])p['catch'](function(){});go_.disabled=false;torchCheck();setTimeout(torchCheck,800)},
    function(){end();toast('Camera not allowed. Allow camera access for this app in Settings, then try again.')});
  go_.onclick=function(){
    if(rec){if(rec.state==='recording'){if(!rec.pause){finish();return}try{rec.pause()}catch(e){finish();return}acc+=(Date.now()-seg)/1000;seg=0;go_.textContent='▶ Resume';go_.classList.remove('on');ov.querySelector('.vsnapbtn').hidden=true;state('Paused. Not recording. Tap Resume when you are ready.','pause')}
      else if(rec.state==='paused'){try{rec.resume()}catch(e){return}seg=Date.now();go_.textContent='Pause';go_.classList.add('on');ov.querySelector('.vsnapbtn').hidden=false;state('● Recording','rec')}return}
    try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:2500000}:{videoBitsPerSecond:2500000})}catch(e){try{rec=new MediaRecorder(stream)}catch(e2){end();toast('This device can’t record video in the app.');return}}
    rec.ondataavailable=function(e){if(e.data&&e.data.size)parts.push(e.data)};
    rec.onstop=function(){var dur=recSec();clearInterval(tick);clearInterval(steady);if(done){return}
      if(snapBusy>0){var me=this,w8=Date.now();(function wait(){if(snapBusy>0&&Date.now()-w8<3000){setTimeout(wait,100);return}me.onstop2()})();return}this.onstop2()};
    rec.onstop2=function(){var dur=recSec();
      var type=(rec.mimeType||mime||'video/mp4').split(';')[0],blob=new Blob(parts,{type:type});end();
      if(dur<4||!blob.size){toast('Too short. Record the whole area again.');return}
      if(it0&&it0[16]&&dur<it0[16]){toast('Too short: this video must be at least '+it0[16]+' seconds. Record every thaw cabinet and every holding cabinet.');return}
      if(!snaps.length){toast('No stills were saved. Record again and pan slowly over the items.');return}
      var src=snaps,pick4=src.length<=4?src.slice():[0,1,2,3].map(function(i){return src[Math.round(i*(src.length-1)/3)]});
      toast('Saving video…');
      thumbs(pick4,function(pick4){
      (blob.arrayBuffer?blob.arrayBuffer():new Response(blob).arrayBuffer()).then(function(ab){
        vput(s0.id+'|'+id,{b:ab,type:type,sn:snaps},function(ok){if(!ok){toast('Could not save the video. This device may be out of space.');return}
          s0.vd=s0.vd||{};s0.vd[id]={t:Date.now(),ext:type.indexOf('webm')>=0?'webm':'mp4',sz:blob.size,dur:Math.round(dur),u:'',sn:snaps.length,su:'',pick:[],lost:0};delete s0.p[id];
          if(pick4.length)s0.p[id+'#v']=pick4;else delete s0.p[id+'#v'];
          if(sh===s0)touch();else{s0.updated=Date.now();L.dirty[s0.id]=1;lsave()}
          if(sh===s0)vidBox(id);
          var row=document.querySelector('.item[data-id="'+id.replace(/"/g,'')+'"]');if(row&&sh===s0){row.classList.add('flash');setTimeout(function(){row.classList.remove('flash')},1500)}
          toast('Video saved to: '+(it0?shortQ(it0):'this question'))})})},function(){toast('Could not save the video.')})};
    rec.start(1000);seg=Date.now();go_.textContent=rec.pause?'Pause':'Stop';go_.classList.add('on');dn.hidden=!rec.pause;ov.querySelector('.vsnapbtn').hidden=false;state('● Recording','rec');steady=setInterval(sample,120);
    tick=setInterval(function(){var n=recSec();CAM=Date.now();tm.textContent=mmss(n)+' / '+mmss(VMAX);if(n>=VMAX&&rec.state!=='inactive'){toast('Time is up. The video was saved.');finish()}},250)}}
function thumbs(a,cb){thumbsAt(640,0.6,a,cb)}
function thumbsOld(a,cb){var out=[],i=0;(function nx(){if(i>=a.length){cb(out);return}var img=new Image();img.onload=function(){var k=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);out.push(c.toDataURL('image/jpeg',0.6));i++;nx()};img.onerror=function(){i++;nx()};img.src=a[i]})()}
/* "?" on a date-label question: a short how-to with an animation. */
function showHelp(kind){if(document.querySelector('.hmodal'))return;var G=kind==='g';unzoom();var m=document.createElement('div');m.className='hmodal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','htitle');
  m.innerHTML='<div class="hcard"><div class="hhead"><h3 id="htitle">How to do a video check</h3><button type="button" class="hx" aria-label="Close">✕</button></div>'+(G?'':HELP_ANIM)+
  '<ol class="hsteps"><li><b>Record.</b> Tap Start recording. '+(G?'Pan slowly so every part the question lists can be seen.':'Pan slowly over every item, close enough to see if each one has a label.')+'</li>'+
  '<li><b>Stills save as you go.</b> When you slow down and hold the phone steady for a moment, the screen flashes and a still saves. Tap '+IC('camera')+' Snap to log a still of anything not compliant.</li>'+
  '<li><b>Pause to skip dead time.</b> Tap Pause before you open a door, walk to the next spot or do anything that is not part of the check, so the video only shows the items. Tap Resume when you are ready. Tap Done at the end.</li>'+
  '<li><b>Answer.</b> '+(G?'Yes = it meets the standard. No = it does not.':'Yes = every item is labeled. No = something is not.')+'</li>'+
  '<li><b>If No:</b> tap every still that shows a problem ('+IC('zoom')+' to zoom), then write '+(G?'what is wrong':'what was not labeled')+' and where.</li></ol>'+
  '<p class="hwhy">Why: a leader should be able to watch your video and stills and know the answer without seeing yours.</p></div>';
  document.body.appendChild(m);var x=m.querySelector('.hx');x.focus();
  function close(){m.remove();document.removeEventListener('keydown',esc_)}function esc_(e){if(e.key==='Escape')close()}
  x.onclick=close;m.addEventListener('click',function(e){if(e.target===m)close()});document.addEventListener('keydown',esc_)}
$('sections').addEventListener('click',function(e){var b=e.target.closest('button[data-help]');if(b)showHelp(b.dataset.help)});
var HELP_ANIM='<div class="hanim" aria-hidden="true"><svg viewBox="0 0 320 190" width="100%">'+
  '<g class="hs1"><rect x="8" y="8" width="304" height="174" rx="10" fill="#f3efe9"/>'+
  [0,1].map(function(u){var ux=18+u*154;return'<rect x="'+ux+'" y="48" width="134" height="96" rx="8" fill="none" stroke="#b9ab98"/>'+
    [0,1].map(function(r){var y=60+r*38;return'<rect x="'+(ux+6)+'" y="'+(y+28)+'" width="122" height="4" rx="1" fill="#b9ab98"/>'+[0,1,2].map(function(j){var x=ux+10+j*40;var miss=(u===1&&r===1&&j===1);return'<rect x="'+x+'" y="'+y+'" width="34" height="28" rx="3" fill="#ffffff" stroke="#c9bfb2"/>'+(miss?'':'<rect x="'+(x+5)+'" y="'+(y+8)+'" width="24" height="12" rx="2" fill="#fff6c8" stroke="#d6b84a"/>')}).join('')}).join('')}).join('')+
  '<g class="hph"><g class="hdim"><rect x="20" y="55" width="130" height="38" rx="6" fill="none" stroke="#1b2430" stroke-width="3.5"/><rect class="hfl" x="22" y="57" width="126" height="34" rx="4" fill="#ffffff" opacity="0"/></g></g>'+
  '<text class="hrec" x="20" y="30" font-size="13" font-weight="700" fill="#c8102e">● Recording</text><text class="hpau" x="20" y="30" font-size="13" font-weight="700" fill="#56606c">Paused: moving</text>'+
  [1,2,3,4,5,6,7,8].map(function(n){return'<text class="hc hc'+n+'" x="300" y="30" text-anchor="end" font-size="13" font-weight="700" fill="#1b2430">Stills: '+n+'</text>'}).join('')+
  '<text x="20" y="176" font-size="12.5" fill="#1b2430">Slow down for a moment to save a still.</text></g>'+
  '<g class="hs2"><rect x="8" y="8" width="304" height="174" rx="10" fill="#f6f7f9"/>'+
  '<rect x="24" y="22" width="130" height="30" rx="8" fill="#ffffff" stroke="#c9d0d8"/><text x="89" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="#1f7a4d">Yes</text>'+
  '<rect class="hno" x="166" y="22" width="130" height="30" rx="8" fill="#ffffff" stroke="#c9d0d8"/><text x="231" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="#b3203a">No</text>'+
  [0,1,2,3].map(function(i){var x=24+i*70;return'<g class="hst hst'+i+'"><rect x="'+x+'" y="64" width="62" height="44" rx="6" fill="#e8e2d9" stroke="'+(i===3?'#b3203a':'#e8e2d9')+'" stroke-width="'+(i===3?3:1)+'" class="'+(i===3?'hpk':'')+'"/>'+[0,1,2].map(function(j){var bx=x+5+j*18;return'<rect x="'+bx+'" y="74" width="16" height="24" rx="2" fill="#fff"/>'+((i===3&&j===1)?'':'<rect x="'+(bx+2)+'" y="81" width="12" height="7" fill="#fff6c8" stroke="#d6b84a" stroke-width=".8"/>')}).join('')+'</g>'}).join('')+
  '<rect x="24" y="120" width="272" height="34" rx="8" fill="#ffffff" stroke="#c9d0d8"/><g class="hnote"><text x="34" y="142" font-size="12.5" fill="#1b2430">Right rack, bottom shelf, middle box: no date</text></g>'+
  '<text x="20" y="172" font-size="12.5" fill="#1b2430">No? Tap every still that shows it. Write what was missing.</text></g>'+
  '</svg></div>';
var PDF_WAIT=10*60000;
function pdfReady(k){var s=L.sheets[k];if(!s||!L.mine[k])return false;return !vidPending(s).length||Date.now()-(+s.submitted||0)>PDF_WAIT}
/* After Submit: when the last video is up (or 10 minutes pass), save again so the one complete PDF goes out. */
function pdfWatch(){if(!syncOn())return;var n=0;Object.keys(L.sheets).forEach(function(k){var s=L.sheets[k];if(s&&s.submitted&&EV(s.type)&&EV(s.type).ml&&!s.pdfu&&!L.dirty[k]&&pdfReady(k)&&Date.now()-(+s.submitted)<3*864e5){L.dirty[k]=1;n++}});if(n){lsave();push()}}
setInterval(pdfWatch,30000);
function vidPending(s){return Object.keys(s.vd||{}).filter(function(k){var v=s.vd[k];return (!v.u||(v.sn&&!v.su))&&!v.lost&&s.a[k]&&s.a[k]!=='na'})}
var VUP=false;
function b64(blob,cb){var fr=new FileReader();fr.onload=function(){cb(String(fr.result).split(',')[1]||'')};fr.onerror=function(){cb('')};fr.readAsDataURL(blob)}
/* Videos upload right after they are recorded (not only after Submit), submitted checks first, so the report can go out complete. */
function vupload(){if(VUP||!syncOn())return;var s=null,id='',ks=Object.keys(L.sheets).filter(function(k){var x=L.sheets[k];return x&&!x.late&&L.mine[k]}).sort(function(a,b){return (L.sheets[b].submitted?1:0)-(L.sheets[a].submitted?1:0)});ks.some(function(k){var x=L.sheets[k];var p=vidPending(x);if(p.length){s=x;id=p[0];return true}return false});if(!s)return;
  VUP=true;var key=s.id+'|'+id,v=s.vd[id];
  function fail(){VUP=false;setTimeout(vupload,30000)}
  vget(key,function(o){if(!o||!o.b){v.lost=1;VUP=false;s.updated=Date.now();L.dirty[s.id]=1;lsave();queueSync();setTimeout(vupload,300);return}
    var blob=new Blob([o.b],{type:o.type||'video/mp4'}),n=Math.max(1,Math.ceil(blob.size/VCH)),name=(s.id+'_'+id).replace(/[^A-Za-z0-9_.-]/g,'_');
    function saved(){s.updated=Date.now();L.dirty[s.id]=1;lsave();queueSync();setTimeout(pdfWatch,1500);try{if(sh===s&&view==='sheet'){var box=document.querySelector('.vid[data-vid="'+id+'"]');if(box)box.innerHTML=vidHtml(id)}}catch(e){}}
    var SN=(o.sn||[]).filter(function(u){return (typeof u==='string'&&u.indexOf('data:image/jpeg')===0)||(u&&u.size)});
    if(v.sn&&!v.su){if(!SN.length){v.su='';v.sn=0;saved()}else{var B=4,nb=Math.ceil(SN.length/B);
      (function sb(j){var part=SN.slice(j*B,(j+1)*B),out=[],k=0;(function nx(){if(k>=part.length){send_();return}var x=part[k++];if(typeof x==='string'){out.push(x.split(',')[1]||'');nx()}else b64(x,function(d){out.push(d);nx()})})();
        function send_(){api('POST',{vsnap:1,vid:name,start:j*B,last:j===nb-1?1:0,total:SN.length,imgs:out}).then(function(r){if(!r||!r.ok){fail();return}
          if(j<nb-1){sb(j+1);return}if(!r.url){fail();return}v.su=String(r.url);saved();VUP=false;setTimeout(vupload,300)},fail)}})(0);return}}
    if(v.u){VUP=false;vdel(key);setTimeout(vupload,300);return}
    (function send(i){b64(blob.slice(i*VCH,Math.min(blob.size,(i+1)*VCH)),function(d){if(!d){fail();return}
      api('POST',{vchunk:1,vid:name,ext:v.ext,i:i,n:n,size:blob.size,data:d}).then(function(r){
        if(!r||!r.ok){fail();return}
        if(r.url){v.u=String(r.url);VUP=false;vdel(key);saved();setTimeout(vupload,300);return}
        if(i+1<n)send(i+1);else fail()},fail)})})(0)})}
function scores(){var r=score(sh),tot=0,ans=0;
  EV(sh.type).secs.forEach(function(sec){var c=r.sec[sec.k];$('sc_'+sec.k).textContent=c.y+' compliant · '+c.n+' non-compliant';sec.items.forEach(function(it){if(it[2]&&shownItem(sh,it)){tot++;if(sh.a[iid(sh.type,it)])ans++}})});
  $('pct').textContent=r.pct==null?'–':r.pct+'%';
  $('chips').innerHTML='<span><b>'+r.Y+'</b> compliant</span><span><b>'+r.N+'</b> non-compliant</span><span><b>'+ans+'</b> of '+tot+' scored answered</span>';var bb=document.querySelector('.bar');if(bb)bb.style.setProperty('--p',(tot?Math.round(ans/tot*100):0)+'%')}
function touch(){if(sh.submitted){toast('This sheet was submitted and can’t be changed.');return}sh.updated=Date.now();L.dirty[sh.id]=1;lsave();setStatus();queueSync()}
function pick(id){if(!L.sheets[id])return;if(L.sheets[id].type==='shop'&&!L.spw&&!L.mpw){toast('Secret Shopper sheets need the password.');return false}L.cur=id;sh=L.sheets[id];L.mine[id]=1;lsave();renderFields();renderItems()}
function add(type){if(EV(type).locked&&!L.spw)return;var s=blank(type);L.sheets[s.id]=s;L.mine[s.id]=1;lsave();pick(s.id);go('sheet');return s}
function summary(s){var e=EV(s.type),r=score(s),t=e.t+' evaluation\n'+(e.person?'Team member: '+(s.member||'—')+'\n':'')+(e.anon?'Secret shopper evaluation':'Evaluator: '+(s.by||'—'))+'\n'+dayName(s.date)+' '+fmtDate(s.date)+' · '+s.part+'\n\n';
  e.secs.forEach(function(sec){var c=r.sec[sec.k];t+=sec.t+': '+c.y+' compliant, '+c.n+' non-compliant\n';
    sec.items.forEach(function(it){var id=iid(s.type,it);if(s.a[id]==='n')t+='  ✗ '+qt(s,it)+(it[2]?'':' (unscored)')+' – '+it[3]+(fxTxt(s,id)?' | '+fxTxt(s,id):'')+(pics(s,id).length?' | '+pics(s,id).length+' photo'+(pics(s,id).length>1?'s':'')+' taken':'')+(s.n[id]?' | Note: '+s.n[id]:'')+'\n'})});
  t+='\nOverall: '+(r.pct==null?'–':r.pct+'%')+' ('+r.Y+' of '+(r.Y+r.N)+' scored items compliant)\n';if(s.type==='shop')t+='\nTime of visit: '+(s.vt||'(not given)')+'\nReceipt transaction #: '+(s.txn||'(not given)')+'\nCFA One phone #: '+(s.ph||'(not given)')+'\nOrdered in person in the drive-thru and scanned app: '+(s.inperson?'Yes':'Not confirmed')+'\n';if(s.gen)t+='\nComments: '+s.gen+'\n';return t}

var armed=false,dtm;
function rst(){armed=false;clearTimeout(dtm);$('del').classList.remove('armed');$('del').textContent='Delete sheet'}
$('del').onclick=function(){if(sh&&sh.submitted){toast('Submitted sheets can’t be deleted here.');return}if(!armed){armed=true;this.classList.add('armed');this.textContent='Tap again to delete';dtm=setTimeout(rst,3000);return}
  rst();var did=sh.id;delete L.sheets[did];delete L.mine[did];delete L.dirty[did];if(syncOn())L.dels[did]=1;L.cur=null;sh=null;lsave();queueSync();setStatus();go('home');toast('Sheet deleted.')};
[['f_member','member'],['f_by','by'],['f_date','date'],['f_part','part'],['f_gen','gen'],['f_txn','txn'],['f_ph','ph']].forEach(function(p){
  $(p[0]).addEventListener(p[0]==='f_part'?'change':'input',function(){if(sh.submitted){this.value=sh[p[1]]||'';touch();return}sh[p[1]]=this.value;touch();if(p[1]==='txn'||p[1]==='ph')this.classList.remove('need');else if(p[1]!=='gen')needName()})});
$('f_vt').addEventListener('change',function(){if(sh.submitted){this.value=sh.vt||'';return}sh.vt=this.value;this.classList.remove('need');
  var h=5+this.selectedIndex;
  touch();if(this.value){$('f_part').value=h<10?'Breakfast':h<14?'Lunch':h<17?'Afternoon':'Dinner';$('f_part').dispatchEvent(new Event('change'));$('f_part').dispatchEvent(new Event('input'))}});
$('f_inperson').addEventListener('change',function(){if(sh.submitted){this.checked=!!sh.inperson;touch();return}sh.inperson=this.checked?1:0;$('inprow').classList.remove('need');touch()});
$('sections').addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b||sh.submitted)return;
  var row=b.closest('.item'),id=row.dataset.id,v=b.dataset.v;if(sh.a[id]===v)v='';
  var pend=photoPending(id);if(pend){var pr=document.querySelector('.item[data-id="'+pend.id+'"]');if(pr){pr.scrollIntoView({block:'center'});var pb=pr.querySelector(pend.vid?'.vid .pbtn':pend.pick?'.vpick':pend.note?'.note textarea':pend.slot?'.photo[data-pid="'+pend.id+'#'+pend.slot[0]+'"] .pbtn':'.photo .pbtn');if(pb){pb.classList.add('need');if(pend.note)pb.focus()}}toast(pend.slot?'Take the photo first: '+pend.slot[1]:(pend.vid?'Record the video first: ':pend.pick?'Tap the still that shows the problem: ':pend.note?'Write what was not labeled: ':'Take the photo first: ')+shortQ(pend.it));return}
  if(v)sh.a[id]=v;else delete sh.a[id];if(v&&!sh.t0)sh.t0=Date.now();touch();
  row.className='item '+v;row.querySelectorAll('.opts button').forEach(function(x){x.classList.toggle('on',x.dataset.v===v)});
  row.querySelector('.hint').hidden=v!=='n';var sl=row.querySelector('.slots');if(sl)sl.hidden=!(v==='y'||v==='n');var ph=row.querySelector(':scope > .photo'),fl=row.querySelector('.fx');if(ph)ph.hidden=!(v==='n'||(v==='y'&&row.dataset.ap));if(fl)fl.hidden=v!=='n';row.querySelector('.note').hidden=!(v==='n'||sh.n[id]||row.dataset.nt);scores();
  if(row.dataset.lab){vidBox(id);if(v==='n'){var pk=row.querySelector('.vpick');if(pk)pk.scrollIntoView({block:'center',behavior:'smooth'})}else if(v==='y'){var nx=row.nextElementSibling;while(nx&&!nx.classList.contains('item'))nx=nx.nextElementSibling;if(nx)setTimeout(function(){nx.scrollIntoView({block:'center',behavior:'smooth'})},250)}}});
$('sections').addEventListener('input',function(e){var id=e.target.dataset.note;if(!id)return;e.target.classList.remove('need');if(e.target.value)sh.n[id]=e.target.value;else delete sh.n[id];touch()});
$('sections').addEventListener('change',function(e){var t=e.target;
  if(t.dataset.fx){if(sh.submitted){t.checked=!!sh.fx[t.dataset.fx];touch();return}if(t.checked)sh.fx[t.dataset.fx]=1;else delete sh.fx[t.dataset.fx];touch();return}
  if(t.dataset.photo&&t.files&&t.files[0]){if(sh.submitted){touch();return}var id=t.dataset.photo,file=t.files[0],s0=sh;t.value='';CAM=null;toast('Saving photo…');
    var base=id.split('#')[0],it0=(allItems(s0.type).filter(function(x){return x.id===base})[0]||{}).it,slot0=it0&&it0[15]?(it0[15].filter(function(q){return base+'#'+q[0]===id})[0]||null):null;
    shrink(file,function(u){if(!u){toast('Could not read that photo. Try again.');return}var a=pics(s0,id).slice();if(a.length>=MAXPH){toast(MAXPH+' photos is the most for one question.');return}a.push(u);s0.p[id]=a;
      if(sh===s0)touch();else{s0.updated=Date.now();L.dirty[s0.id]=1;lsave()}
      var box=document.querySelector('.photo[data-pid="'+id.replace(/"/g,'')+'"]');if(box&&sh===s0)box.innerHTML=photoHtml(id);
      var row=document.querySelector('.item[data-id="'+base.replace(/"/g,'')+'"]');if(row&&sh===s0){row.classList.add('flash');setTimeout(function(){row.classList.remove('flash')},1500)}
      toast('Photo saved to: '+(slot0?slot0[1]:it0?shortQ(it0):'this question'))})}});
/* While the camera is open, don't redraw the questions (a redraw can drop or misplace the photo when the camera closes). */
var CAM=null;$('sections').addEventListener('click',function(e){var l=e.target.closest('label.pbtn');if(l){CAM=Date.now()}},true);
$('sections').addEventListener('click',function(e){var b=e.target.closest('button[data-rec]');if(!b||sh.submitted)return;recVideo(b.dataset.rec)});
$('sections').addEventListener('click',function(e){var b=e.target.closest('button[data-vpi]');if(!b||sh.submitted)return;var w=b.closest('.vpick');if(w)vpToggle(w.dataset.vp,+b.dataset.vpi)});
$('sections').addEventListener('click',function(e){var b=e.target.closest('button[data-pdel]');if(!b||sh.submitted)return;var id=b.dataset.pdel,a=pics(sh,id).slice();a.splice(+b.dataset.pi||0,1);if(a.length)sh.p[id]=a;else delete sh.p[id];touch();var box=b.closest('.photo');if(box)box.innerHTML=photoHtml(id)});
$('sum').onclick=function(){var o=$('out'),t=summary(sh),b=this;o.value=t;o.hidden=false;
  try{navigator.clipboard.writeText(t).then(function(){b.textContent='Copied ✓';setTimeout(function(){b.textContent='Copy summary'},2000)},function(){o.focus();o.select()})}catch(e){o.focus();o.select()}};
var clr=false;
$('reset').onclick=function(){var b=this;if(!clr){clr=true;b.textContent='Tap again to clear';setTimeout(function(){clr=false;b.textContent='Clear answers'},3000);return}
  clr=false;b.textContent='Clear answers';sh.a={};sh.n={};sh.fx={};sh.p={};touch();renderItems()};

/* ===== Secret Shopper submit ===== */
/* Shows whether a submitted sheet has reached the shared sheet (and GroupMe). */
function sentNote(s){if(!syncOn())return'<b style="color:var(--bad)">'+IC('alert')+' Not sent.</b> This device isn’t connected. Sign out, then sign in again with your clock-in number.';
  if(L.dirty[s.id])return'<b style="color:var(--bad)">'+IC('clock')+' Sending…</b> Keep the app open and online until this says Sent.';
  var vp=vidPending(s).length;
  if(EV(s.type).ml&&!s.pdfu&&L.mine[s.id]&&vp)return'<b style="color:var(--bad)">'+IC('clock')+' Uploading videos: '+vp+' left.</b> Keep the app open. The report goes to the team with every photo and video when they finish.';
  return'<b style="color:var(--ok)">'+IC('check')+' Sent to the team.</b>'}
function renderSubmit(){var shop=sh.type==='shop',done=!!sh.submitted;
  $('submit').hidden=!shop||done;subArmed=false;$('pdf1').textContent=(shop||done)?'Save PDF copy':'Submit';$('subcard').hidden=!shop&&!done;$('v_sheet').classList.toggle('locked',done);
  $('del').hidden=done;$('reset').hidden=done;['f_member','f_by','f_date','f_part','f_gen','f_txn','f_ph','f_inperson','f_vt'].forEach(function(k){$(k).disabled=done});
  if(!shop&&done)$('substate').innerHTML='<b style="color:var(--ok)">Submitted '+esc(new Date(sh.submitted).toLocaleString('en-US'))+'.</b> This sheet is final.<br>'+sentNote(sh);
  var tipsHtml=shop&&!done?'<details class="tips"><summary>Secret shopper tips</summary><ol class="guide">'+$('guidelist').innerHTML+'</ol></details>':'';
  if(shop)$('substate').innerHTML=done&&sh.late?'<b style="color:var(--bad)">'+IC('x')+' Not accepted.</b> Secret shopper visits must be dated today and submitted the same day.':done?'<b style="color:var(--ok)">Submitted '+esc(new Date(sh.submitted).toLocaleString('en-US'))+'.</b> Thank you! This sheet is final.':'When you finish, tap <b>Submit to store</b> at the bottom. The sheet is then final.'+tipsHtml}
var subArmed=false;
$('submit').onclick=function(){var b=this;
  if(!answered(sh)){toast('Answer the items first.');return}
  if(!sh.member.trim()){var fm=$('f_member');fm.classList.add('need');fm.scrollIntoView({block:'center'});fm.focus();toast('Enter the team member’s name first. Look at their name tag.');return}
  if(!sh.inperson){var ip=$('inprow');ip.classList.add('need');ip.scrollIntoView({block:'center'});toast('Check the box at the top to confirm you ordered in person in the drive-thru and scanned your app.');return}
  if(!sh.date||sh.date!==today()){var fd=$('f_date');fd.classList.add('need');fd.scrollIntoView({block:'center'});fd.focus();toast(sh.date?'The date must be today. Secret shopper visits must be submitted the same day.':'Enter today’s date first.');return}
  var phd=String(sh.ph||'').replace(/\D/g,'');if(phd.length===11&&phd[0]==='1')phd=phd.slice(1);if(phd.length!==10){var fp=$('f_ph');fp.classList.add('need');fp.scrollIntoView({block:'center'});fp.focus();toast('Enter the 10-digit phone number on your Chick-fil-A One account.');return}
  if(!sh.vt){var fv=$('f_vt');fv.classList.add('need');fv.scrollIntoView({block:'center'});fv.focus();toast('Pick about what time you were here.');return}
  if(!syncOn()||!L.spw){toast('Connect and unlock Secret Shopper first.');return}
  var r=score(sh),tot=0,ans=0;EV(sh.type).secs.forEach(function(x){x.items.forEach(function(it){if(it[2]&&shownItem(sh,it)){tot++;if(sh.a[iid(sh.type,it)])ans++}})});
  if(!subArmed){subArmed=true;b.textContent=(ans<tot?ans+' of '+tot+' answered. ':'')+(sh.txn.trim()?'':'No transaction #. ')+'Tap again to submit';if(!sh.txn.trim())$('f_txn').classList.add('need');setTimeout(function(){subArmed=false;b.textContent='Submit to store'},4000);return}
  subArmed=false;b.textContent='Submit to store';
  sh.submitted=Date.now();sh.av=APP_VER;sh.updated=sh.submitted;L.dirty[sh.id]=1;lsave();renderSubmit();setStatus();push();toast('Submitted. Thank you!')};
function shopHtml(s){var e=EV(s.type),r=score(s),H=function(x){return esc(String(x==null?'':x))};
  var h='<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#111;margin:24px}h1{background:#1e4e8c;color:#fff;font-size:18px;padding:12px 14px;margin:0 0 14px}'+
  'table{border-collapse:collapse;width:100%;font-size:11px}td,th{border:1px solid #ccd;padding:5px;vertical-align:top;text-align:left}th{background:#1e4e8c;color:#fff}.y{color:#1f7a4d;background:#dff3e7;font-weight:bold;text-align:center}.n{color:#b3203a;background:#fbe3e8;font-weight:bold;text-align:center}.c{text-align:center}.sec td{background:#e5e9ee;font-weight:bold}.kv td{border:none;padding:2px 14px 6px 0}.kv b{font-size:13px}</style></head><body>';
  h+='<h1>'+H(e.t)+' Evaluation</h1><table class="kv"><tr><td>Team member<br><b>'+H(s.member||'(not given)')+'</b></td><td>Date<br><b>'+H(dayName(s.date)+' '+fmtDate(s.date))+'</b></td><td>Day part / time<br><b>'+H(s.part+(s.vt?' ('+s.vt+')':''))+'</b></td><td>Receipt transaction #<br><b>'+H(s.txn||'(not given)')+'</b></td></tr>'+
  '<tr><td>Score<br><b>'+(r.pct==null?'-':r.pct+'%')+'</b></td><td>Compliant<br><b>'+r.Y+'</b></td><td>Non-compliant<br><b>'+r.N+'</b></td><td>Ordered in person<br><b>'+(s.inperson?'Yes':'Not confirmed')+'</b></td></tr><tr><td colspan="4">CFA One phone #<br><b>'+H(s.ph||'(not given)')+'</b></td></tr></table><br>';
  h+='<table><tr><th>Standard</th><th style="width:50px">Result</th><th>Details</th></tr>';
  e.secs.forEach(function(sec){if(e.secs.length>1)h+='<tr class="sec"><td colspan="3">'+H(sec.t)+'</td></tr>';
    sec.items.forEach(function(it){var id=iid(s.type,it),v=s.a[id],a=ans(v)||'-';h+='<tr><td>'+H(it[1])+(it[2]?'':' (unscored)')+'</td><td class="'+(v==='y'?'y':v==='n'?'n':'c')+'">'+a+'</td><td>'+(v==='n'?H(it[3])+(s.n[id]?'<br>':''):'')+(s.n[id]?'Note: '+H(s.n[id]):'')+'</td></tr>'})});
  h+='</table>'+(s.gen?'<p><b>Overall comments</b><br>'+H(s.gen).replace(/\n/g,'<br>')+'</p>':'')+'</body></html>';return h}
function shopMail(s){var e=EV(s.type),out={subject:'Secret Shopper - '+fmtDate(s.date)+' '+s.part+(s.member?' - '+s.member:'')+' - '+(score(s).pct==null?'':score(s).pct+'%'),text:summary(s)};
  try{var doc=newDoc();if(doc){var y=pdfHeader(doc,e.t+' Evaluation',fmtDate(s.date)+' - '+s.part);sheetBody(doc,s,y);pdfFooter(doc);out.pdf=doc.output('datauristring').split(',')[1];out.pdfName='Secret-Shopper_'+(s.date||today())+'.pdf'}}catch(err){}
  try{out.html=shopHtml(s);if(!out.pdfName)out.pdfName='Secret-Shopper_'+(s.date||today())+'.pdf'}catch(err){}
  return out}

/* ===== Manager lock ===== */
function mgrLock(silent){L.mpw='';if(window.trClear)trClear();if(view==='training'||view==='setups'){var vv=view;setTimeout(function(){go(vv)},0)}Object.keys(L.sheets).forEach(function(k){if(!L.mine[k]){delete L.sheets[k];delete L.dirty[k]}});lsave();if(view==='manager')go('manager');if(!silent)toast('Manager view is locked on this device.')}
$('mgr_lock').onclick=function(){signOut()};
$('mp_go').onclick=function(){var pw=$('mp_in').value.trim(),btn=this;if(!pw)return;
  joinThen('mp='+encodeURIComponent(pw),$('mp_err'),btn,function(){pwCheck('action=mpw&mp='+encodeURIComponent(pw),$('mp_err'),btn,function(r){if(!(r&&r.ok&&r.mgr))return false;
    L.mpw=pw;lsave();$('mp_in').value='';go('manager');return true})})};
$('mp_in').addEventListener('keydown',function(e){if(e.key==='Enter')$('mp_go').click()});

/* ===== Manager view ===== */
var open={};
function mTypes(){var cur=$('m_type').value;$('m_type').innerHTML=ORDER.filter(function(t){return t!=='shop'||LV()===0||LV()>=3}).map(function(t){return'<option value="'+t+'">'+esc(EVALS[t].t)+'</option>'}).join('');if(cur&&$('m_type').querySelector('option[value="'+cur+'"]'))$('m_type').value=cur}
mTypes();
function mType(){return $('m_type').value||'ipos'}
function pool(){var t=mType();return all().filter(function(s){return s.type===t&&answered(s)})}
function opts(sel,vals,lbl){var cur=sel.value;sel.innerHTML='<option value="">'+lbl+'</option>'+vals.map(function(v){return'<option'+(v===cur?' selected':'')+' value="'+esc(v)+'">'+esc(v)+'</option>'}).join('');if(vals.indexOf(cur)<0)sel.value=''}
function uniq(a){var m={};a.forEach(function(x){if(x)m[x]=1});return Object.keys(m).sort()}
function filtered(){var P=pool(),person=EV(mType()).person,fb=$('m_by').value,fp=$('m_part').value,fm=person?$('m_member').value:'',f1=$('m_from').value,f2=$('m_to').value;
  return P.filter(function(s){return(!fb||s.by.trim()===fb)&&(!fp||s.part===fp)&&(!fm||s.member.trim()===fm)&&(!f1||s.date>=f1)&&(!f2||s.date<=f2)}).sort(function(a,b){return(b.date||'').localeCompare(a.date||'')||b.updated-a.updated})}
function pctTxt(y,n){return y+n?Math.round(y/(y+n)*100)+'%':'–'}
function stats(type,E){var e=EV(type),Y=0,N=0,sec={};e.secs.forEach(function(x){sec[x.k]={y:0,n:0}});
  E.forEach(function(s){var r=score(s);Y+=r.Y;N+=r.N;e.secs.forEach(function(x){sec[x.k].y+=r.sec[x.k].y;sec[x.k].n+=r.sec[x.k].n})});
  var bm={};E.forEach(function(s){var m=s.member.trim()||'(no name)';var r=score(s);bm[m]=bm[m]||{n:0,Y:0,N:0,last:'',lastPct:null,lu:0};var o=bm[m];o.n++;o.lu=Math.max(o.lu,+s.updated||0);o.Y+=r.Y;o.N+=r.N;if((s.date||'')>=o.last){o.last=s.date||'';o.lastPct=r.pct}});
  var members=Object.keys(bm).map(function(m){var o=bm[m];return{m:m,o:o,pct:o.Y+o.N?o.Y/(o.Y+o.N):-1}}).sort(function(a,b){return (b.o.last||'').localeCompare(a.o.last||'')||b.o.lu-a.o.lu});
  var st=[];allItems(type).forEach(function(x){var y=0,n=0;E.forEach(function(s){if(s.a[x.id]==='y')y++;else if(s.a[x.id]==='n')n++});if(n)st.push({it:x.it,sec:x.sec.t,n:n,d:y+n})});
  st.sort(function(a,b){return b.n/b.d-a.n/a.d||b.n-a.n});
  return{Y:Y,N:N,sec:sec,members:members,missed:st}}
function revTxt(s){if(s.type!=='shop'||!s.submitted)return'';if(s.review&&s.review.st==='ok')return'<span style="color:var(--ok)"><b>Verified and sent</b> '+esc(new Date(s.review.at).toLocaleDateString('en-US'))+'</span>';if(s.review&&s.review.st==='no')return'<span style="color:var(--bad)"><b>Not verified</b>'+(s.review.note?': '+esc(s.review.note):'')+' (no email sent)</span>';if(s.mailed)return'<span style="color:var(--ok)"><b>Sent</b> (before review was added)</span>';return'<b style="color:var(--bad)">Waiting for your review</b>'}
function needsRev(s){return s.type==='shop'&&s.submitted&&!s.review&&!s.mailed}
var revArm={};
function renderVer(){var P=all().filter(needsRev).sort(function(a,b){return a.submitted-b.submitted});$('vercard').hidden=!P.length;if(!P.length)return;
  $('vercount').textContent='· '+P.length+' waiting';
  $('verlist').innerHTML=P.map(function(s){var r=score(s),a=revArm[s.id]||'';
    return'<div class="vitem"><div><b>'+esc(dayName(s.date)+' '+fmtDate(s.date))+' · '+esc(s.part)+'</b> · '+esc(s.member||'(no name)')+' · <b>'+(r.pct==null?'–':r.pct+'%')+'</b></div>'+
    '<div class="small" style="margin:4px 0 0">Time of visit: <b>'+esc(s.vt||'(not given)')+'</b> · Receipt transaction #: <b>'+esc(s.txn||'(not given)')+'</b> · CFA One phone #: <b>'+esc(s.ph||'(not given)')+'</b> · In person in drive-thru and app scanned: <b>'+(s.inperson?'Yes':'Not confirmed')+'</b> · Submitted '+esc(new Date(s.submitted).toLocaleString('en-US'))+'</div>'+
    (a==='no'?'<label style="margin-top:8px">Why not verified? (only you see this)<input data-note="'+esc(s.id)+'" placeholder="Example: not found in POS, ordered in the app"></label>':'')+
    '<div class="actions" style="margin-top:10px"><button class="primary" data-vok="'+esc(s.id)+'">'+(a==='ok'?'Tap again to send to the store':'Verify and send')+'</button><button data-vno="'+esc(s.id)+'">'+(a==='no'?'Tap again: not verified':'Not verified')+'</button><button data-open="'+esc(s.id)+'">Open sheet</button></div></div>'}).join('')}
function review(id,ok,note){var s=L.sheets[id];if(!s||!syncOn()||!L.mpw){toast('Sign in first.');return}
  var body={review:{id:id,ok:ok,note:note||''},mp:L.mpw};if(ok)body.review.mail=shopMail(s);
  toast(ok?'Sending to the store…':'Saving…');
  api('POST',body).then(function(r){if(!r||!r.ok){toast(r&&r.error==='need_mgr'?'Manager password needed.':'Could not save. Try again.');return}
    s.review=rvw(r.review);if(r.updated)s.updated=+r.updated;delete revArm[id];lsave();renderMgr();
    toast(r.already?'This one was already reviewed.':ok?'Verified. Sent to the store.':'Marked not verified. No email sent.')},function(){toast('Offline. Try again when connected.')})}
$('verlist').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.open){if(pick(b.dataset.open)===false)return;location.hash='evaluate';go('sheet');return}
  var id=b.dataset.vok||b.dataset.vno,k=b.dataset.vok?'ok':'no';if(!id)return;
  if(revArm[id]!==k){revArm[id]=k;renderVer();if(k==='no'){var n=document.querySelector('[data-note="'+id+'"]');if(n)n.focus()}return}
  var ni=document.querySelector('[data-note="'+id+'"]');review(id,k==='ok',ni?ni.value.trim():'')});
/* EcoSure reports: PDFs in r/ are encrypted (AES-GCM, key from the manager password with PBKDF2). File = salt(16) + iv(12) + data. */
var REPORTS=[{f:'r/safe-q4.bin.0|r/safe-q4.bin.1|r/safe-q4.bin.2|r/safe-q4.bin.3',t:'SAFE Q4: Dec 2, 2026',n:'SAFE-Q4-2026-2681865.pdf'},
  {f:'r/safe-q3.bin',t:'SAFE Q3: Aug 26, 2026',n:'SAFE-Q3-2026-1882829.pdf'},
  {f:'r/safe-q2.bin',t:'SAFE Q2: Jun 15, 2026',n:'SAFE-Q2-2026-1356729.pdf'},
  {f:'r/safe-q1.bin',t:'SAFE Q1: Mar 24, 2026 (full report, every standard)',n:'SAFE-Q1-2026-719210-full.pdf'},
  {f:'r/ss-2579749.bin.0|r/ss-2579749.bin.1|r/ss-2579749.bin.2',t:'Smart Shop: Wed lunch, Nov 2026',n:'Smart-Shop-2579749.pdf'},
  {f:'r/ss-2514198.bin.0|r/ss-2514198.bin.1',t:'Smart Shop: Tue afternoon, Nov 2026',n:'Smart-Shop-2514198.pdf'},
  {f:'r/ss-2217851.bin',t:'Smart Shop: Fri afternoon, Oct 2026',n:'Smart-Shop-2217851.pdf'},
  {f:'r/ss-2385848.bin',t:'Smart Shop: Tue dinner, Oct 2026',n:'Smart-Shop-2385848.pdf'}];
var REPURL='';
/* Reports sub-tabs: Results | CEM | EcoSure | Smart Shop */
window.REPK=window.REPK||'cem';
function mtOn(id){['mt_res','mt_cem','mt_safe','mt_qiv','mt_ss','mt_dtb'].forEach(function(x){$(x).classList.toggle('on',x===id)})}
$('mt_res').onclick=function(){$('mgrbody').classList.remove('reps');mtOn('mt_res')};
window.setRep=function(k){REPK=k;$('mgrbody').classList.add('reps');mtOn({cem:'mt_cem',safe:'mt_safe',qiv:'mt_qiv',ss:'mt_ss',dtb:'mt_dtb'}[k]);$('repcard').dataset.k=k;
  $('rep_h').textContent={cem:'CEM scores (guest surveys)',safe:'EcoSure SAFE (food safety)',qiv:'Quality Improvement Visits (QIV)',ss:'Smart Shop (guest experience)',dtb:'Drive-thru backups (drive-off alerts)'}[k];
  $('repopen').hidden=true;$('rep_msg').textContent='';window.scrollTo(0,0);renderReps()};
['mt_cem','mt_safe','mt_qiv','mt_ss','mt_dtb'].forEach(function(id){$(id).onclick=function(){setRep(this.dataset.rk)}});
function renderReps(){if(!$('mgrbody').classList.contains('reps'))return;if(window.orShow)orShow();if(window.cemShow)cemShow();if(REPK==='ss'&&window.ssdShow)ssdShow();if(REPK==='qiv'&&window.qivShow)qivShow();if(REPK==='dtb'&&window.dtbShow)dtbShow();var el=$('replist');if(!el)return;
  var k=REPK,L2=REPORTS.map(function(r,i){return{r:r,i:i}}).filter(function(x){return k==='safe'?/^SAFE/.test(x.r.t):k==='ss'?/^Smart Shop/.test(x.r.t):false});
  el.innerHTML=L2.length?'<div class="actions">'+L2.map(function(x){return'<button data-rep="'+x.i+'">'+esc(x.r.t)+'</button>'}).join('')+'</div>':'<p class="small">None.</p>';
  if(!el.dataset.done){el.dataset.done=1;el.addEventListener('click',function(e){var b=e.target.closest('button[data-rep]');if(b)openRep(+b.dataset.rep,b)})}}
function openRep(i,btn){var r=REPORTS[i],msg=$('rep_msg'),box=$('repopen');if(!window.crypto||!crypto.subtle){msg.textContent='This browser can’t open the reports.';return}
  msg.textContent='Opening '+r.t+'…';box.hidden=true;btn.disabled=true;
  Promise.all(r.f.split('|').map(function(f){return fetch(f,{cache:'no-store'}).then(function(x){if(!x.ok)throw 0;return x.arrayBuffer()})})).then(function(bs){var tot=0;bs.forEach(function(b){tot+=b.byteLength});var u=new Uint8Array(tot),o=0;bs.forEach(function(b){u.set(new Uint8Array(b),o);o+=b.byteLength});var salt=u.slice(0,16),iv=u.slice(16,28);
    return crypto.subtle.importKey('raw',new TextEncoder().encode(L.mpw),'PBKDF2',false,['deriveKey']).then(function(km){
      return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt'])}).then(function(k){
      return crypto.subtle.decrypt({name:'AES-GCM',iv:iv},k,u.slice(28))})}).then(function(pdf){
    var blob=new Blob([pdf],{type:'application/pdf'});if(REPURL)URL.revokeObjectURL(REPURL);REPURL=URL.createObjectURL(blob);
    var file=null;try{file=new File([blob],r.n,{type:'application/pdf'})}catch(e){}
    var share=file&&navigator.canShare&&navigator.canShare({files:[file]});
    box.innerHTML='<a class="btnlink" href="'+REPURL+'" target="_blank" rel="noopener">Open '+esc(r.t)+'</a>'+(share?'<button id="rep_share">Save or share</button>':'');
    box.hidden=false;msg.textContent='';
    if(share)$('rep_share').onclick=function(){navigator.share({files:[file],title:r.t}).catch(function(){})}}).catch(function(){
    msg.textContent='Could not open the report. Check the connection, then sign out and sign in again.'}).then(function(){btn.disabled=false})}
function renderMgr(){if($('v_mgr').hidden||!L.mpw)return;renderVer();renderReps();
  var t=mType(),e=EV(t),P=pool();
  $('m_memberlbl').hidden=!e.person;$('bymembercard').hidden=!e.person;
  opts($('m_by'),uniq(P.map(function(s){return s.by.trim()})),'All evaluators');
  opts($('m_part'),['Breakfast','Lunch','Afternoon','Dinner'].filter(function(p){return P.some(function(s){return s.part===p})}),'All day parts');
  opts($('m_member'),uniq(P.map(function(s){return s.member.trim()})),'All team members');
  var E=filtered();$('expcount').textContent='· '+E.length+' '+e.short+' evaluation'+(E.length===1?'':'s');
  $('x_pdf').disabled=$('x_csv').disabled=!E.length;
  if(!E.length){$('kpis').innerHTML='';['bymember','missed'].forEach(function(i){$(i).innerHTML='<div class="empty">No evaluations yet.</div>'});$('evtable').innerHTML='<div class="empty">No '+esc(e.t)+' evaluations match. Sheets show here once they have at least one answer.</div>';return}
  var T=stats(t,E);
  var k='<div class="kpi"><div class="v">'+pctTxt(T.Y,T.N)+'</div><div class="l">Overall compliance</div></div><div class="kpi"><div class="v">'+E.length+'</div><div class="l">Evaluations</div></div>';
  if(e.person)k+='<div class="kpi"><div class="v">'+T.members.length+'</div><div class="l">Team members</div></div>';
  if(e.secs.length>1)e.secs.forEach(function(x){k+='<div class="kpi"><div class="v">'+pctTxt(T.sec[x.k].y,T.sec[x.k].n)+'</div><div class="l">'+esc(x.t)+'</div></div>'});
  $('kpis').innerHTML=k;
  if(e.person)$('bymember').innerHTML='<table><thead><tr><th>Team member</th><th class="num">Evals</th><th class="num">Avg score</th><th class="num">Latest</th><th class="num">Last eval</th></tr></thead><tbody>'+
    T.members.map(function(r){return'<tr><td>'+esc(r.m)+'</td><td class="num">'+r.o.n+'</td><td class="num"><b>'+pctTxt(r.o.Y,r.o.N)+'</b></td><td class="num">'+(r.o.lastPct==null?'–':r.o.lastPct+'%')+'</td><td class="num">'+esc(fmtDate(r.o.last))+'</td></tr>'}).join('')+'</tbody></table>';
  $('missed').innerHTML=T.missed.length?T.missed.slice(0,10).map(function(m){var r=Math.round(m.n/m.d*100);return'<div class="miss"><div class="t">'+esc(qg(m.it))+(m.it[2]?'':'<span class="tag">Unscored</span>')+ssTag(m.it)+'<br><small>'+esc(m.sec)+'</small></div><div class="c"><b>'+r+'%</b> missed<br>'+m.n+' of '+m.d+'</div><div class="track"><i style="width:'+r+'%"></i></div></div>'}).join(''):'<div class="empty">Nothing missed. Nice.</div>';
  var cols=e.person?5:4,h='<table><thead><tr><th>Date</th>'+(e.person?'<th>Team member</th>':'')+'<th>Day part</th><th class="num">Score</th><th>Evaluator</th></tr></thead><tbody>';
  E.forEach(function(s){var r=score(s);
    h+='<tr class="ev" data-id="'+esc(s.id)+'"><td>'+esc(fmtDate(s.date))+'</td>'+(e.person?'<td>'+esc(s.member||'(no name)')+'</td>':'')+'<td>'+esc(s.part)+'</td><td class="num"><b>'+(r.pct==null?'–':r.pct+'%')+'</b><br><small style="color:var(--muted)">'+r.N+' missed</small></td><td>'+esc(s.by||'—')+'</td></tr>';
    if(open[s.id]){var f='';allItems(t).forEach(function(x){if(s.a[x.id]==='n')f+='<li><b>'+esc(x.sec.t)+':</b> '+esc(qt(s,x.it))+(x.it[2]?'':' (unscored)')+' – '+esc(x.it[3])+(s.n[x.id]?'<br><i>Note: '+esc(s.n[x.id])+'</i>':'')+'</li>'});
      h+='<tr class="det"><td colspan="'+cols+'">'+(f?'<b>Missed</b><ul>'+f+'</ul>':'No missed standards.')+(s.type==='shop'?'<p style="margin:8px 0 0"><b>Time of visit:</b> '+esc(s.vt||'(not given)')+'</p><p style="margin:8px 0 0"><b>Receipt transaction #:</b> '+esc(s.txn||'(not given)')+'</p><p style="margin:8px 0 0"><b>CFA One phone #:</b> '+esc(s.ph||'(not given)')+'</p>'+(revTxt(s)?'<p style="margin:8px 0 0"><b>Status:</b> '+revTxt(s)+'</p>':''):'')+(s.gen?'<p style="margin:8px 0 0"><b>Comments:</b> '+esc(s.gen)+'</p>':'')+'<div class="actions" style="margin-top:10px"><button data-open="'+esc(s.id)+'">Open sheet</button><button data-pdf="'+esc(s.id)+'">Export PDF</button></div></td></tr>'}});
  $('evtable').innerHTML=h+'</tbody></table>'}
$('evtable').addEventListener('click',function(e){
  var o=e.target.closest('button[data-open]');if(o){if(pick(o.dataset.open)===false)return;location.hash='evaluate';go('sheet');return}
  var p=e.target.closest('button[data-pdf]');if(p){pdfSheet(L.sheets[p.dataset.pdf]);return}
  var tr=e.target.closest('tr.ev');if(!tr)return;var id=tr.dataset.id;open[id]=!open[id];renderMgr()});
['m_type','m_by','m_part','m_member','m_from','m_to'].forEach(function(i){$(i).onchange=renderMgr});
$('m_clear').onclick=function(){['m_by','m_part','m_member','m_from','m_to'].forEach(function(i){$(i).value=''});perOn('all');renderMgr()};
/* Period buttons: Today, This week (Mon-Sun), This month, This quarter, All time. They fill From and To. */
function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function perOn(p){[].forEach.call($('m_per').querySelectorAll('button'),function(b){b.classList.toggle('on',b.dataset.per===p)})}
$('m_per').addEventListener('click',function(e){var b=e.target.closest('button[data-per]');if(!b)return;var p=b.dataset.per,n=new Date(),f='';
  if(p==='day')f=today();
  else if(p==='week'){var d=new Date(n);d.setDate(d.getDate()-((d.getDay()+6)%7));f=ymd(d)}
  else if(p==='month')f=ymd(new Date(n.getFullYear(),n.getMonth(),1));
  else if(p==='quarter')f=ymd(new Date(n.getFullYear(),Math.floor(n.getMonth()/3)*3,1));
  $('m_from').value=f;$('m_to').value=p==='all'?'':today();perOn(p);renderMgr()});
['m_from','m_to'].forEach(function(i){$(i).addEventListener('change',function(){perOn('')})});

/* ===== File output ===== */
function deliver(blob,name){
  var file=null;try{file=new File([blob],name,{type:blob.type})}catch(e){}
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
    navigator.share({files:[file],title:name}).catch(function(err){if(err&&err.name!=='AbortError')download(blob,name)});return}
  download(blob,name)}
function download(blob,name){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},4000)}
function stamp(){var d=new Date();return today()+'_'+('0'+d.getHours()).slice(-2)+('0'+d.getMinutes()).slice(-2)}
function filterLabel(){var p=[];if(EV(mType()).person&&$('m_member').value)p.push($('m_member').value);if($('m_part').value)p.push($('m_part').value);if($('m_by').value)p.push('Evaluator: '+$('m_by').value);
  if($('m_from').value||$('m_to').value)p.push(($('m_from').value?fmtDate($('m_from').value):'start')+' to '+($('m_to').value?fmtDate($('m_to').value):'today'));return p.length?p.join(' · '):'All evaluations'}

/* CSV / sheet rows */
function csvCell(v){v=v==null?'':String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function ans(v){return v==='y'?'Yes':v==='n'?'No':v==='na'?'N/A':''}
function rowHead(type){var e=EV(type),head=['Date','Day','Day part'].concat(e.person?['Team member']:[]).concat(['Evaluator','Score %','Compliant','Non-compliant']);
  allItems(type).forEach(function(x){head.push((e.secs.length>1?x.sec.t+' - ':'')+x.it[0]+' '+qg(x.it)+(x.it[2]?'':' (unscored)')+ssTxt(x.it));head.push(x.it[0]+' note')});head.push('Comments');if(type==='shop')head.push('Transaction #','In person','CFA One phone #');return head}
function rowOf(s){var e=EV(s.type),r=score(s),row=[s.date,dayName(s.date),s.part].concat(e.person?[s.member]:[]).concat([s.by,r.pct==null?'':r.pct,r.Y,r.N]);
  allItems(s.type).forEach(function(x){row.push(ans(s.a[x.id]));row.push((fxTxt(s,x.id)?'['+fxTxt(s,x.id)+'] ':'')+(pics(s,x.id).length?'['+pics(s,x.id).length+' photo'+(pics(s,x.id).length>1?'s':'')+' attached] ':'')+(s.n[x.id]||''))});row.push(s.gen);if(s.type==='shop')row.push(s.txn||'',s.inperson?'Yes':'',s.ph||'');return row}
$('x_csv').onclick=function(){var E=filtered();if(!E.length)return;var t=mType();
  var rows=[rowHead(t)];E.slice().reverse().forEach(function(s){rows.push(rowOf(s))});
  var txt='﻿'+rows.map(function(r){return r.map(csvCell).join(',')}).join('\r\n');
  deliver(new Blob([txt],{type:'text/csv'}),slug(EV(t).short)+'-evaluations_'+stamp()+'.csv')};

/* PDF */
function pdfText(s){return String(s==null?'':s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/–|—/g,'-').replace(/·/g,'-').replace(/[^\x09\x0A\x0D\x20-\x7E -ÿ]/g,'')}
function newDoc(){if(!window.jspdf||!window.jspdf.jsPDF){toast('PDF tool did not load. Open the app once while online.');return null}
  var doc=new window.jspdf.jsPDF({unit:'pt',format:'letter'});if(typeof doc.autoTable!=='function'){toast('PDF table tool did not load. Open the app once while online.');return null}return doc}
var C={accent:[30,78,140],ok:[31,122,77],bad:[179,32,58],muted:[100,112,126],okbg:[223,243,231],badbg:[251,227,232]};
function pdfHeader(doc,title,sub){var W=doc.internal.pageSize.getWidth();doc.setFillColor.apply(doc,C.accent);doc.rect(0,0,W,58,'F');
  doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(18);doc.text(pdfText(title),40,36);
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(pdfText(sub),W-40,36,{align:'right'});doc.setTextColor(0);return 84}
function pdfFooter(doc){var n=doc.internal.getNumberOfPages(),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
  for(var i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor.apply(doc,C.muted);doc.text(pdfText((L.role==='shop'?APP_SHOP:APP)+' - exported '+new Date().toLocaleString('en-US')),40,H-24);doc.text('Page '+i+' of '+n,W-40,H-24,{align:'right'})}doc.setTextColor(0)}
function kv(doc,y,pairs){var x=40;doc.setFontSize(10);pairs.forEach(function(p){doc.setTextColor.apply(doc,C.muted);doc.setFont('helvetica','normal');doc.text(pdfText(p[0]),x,y);doc.setTextColor(0);doc.setFont('helvetica','bold');doc.text(pdfText(p[1]||'-'),x,y+14);x+=p[2]||130});return y+34}
function sheetBody(doc,s,y){var e=EV(s.type),r=score(s),W=doc.internal.pageSize.getWidth();
  var top=(e.person?[['Team member',s.member||'(no name)',170]]:[]).concat([['Evaluator',s.by||'-',130],['Date',dayName(s.date)+' '+fmtDate(s.date),150],['Day part',s.part+(s.vt?' ('+s.vt+')':''),s.vt?140:80]]);
  y=kv(doc,y,top);
  y=kv(doc,y,[['Score',r.pct==null?'-':r.pct+'%',90],['Compliant',String(r.Y),70],['Non-compliant',String(r.N),80]].concat(elapsed(s)?[['Time to complete',elapsed(s),100]]:[]).concat(s.type==='shop'?[['Receipt transaction #',s.txn||'(not given)',150]]:[]));if(s.type==='shop')y=kv(doc,y,[['CFA One phone #',s.ph||'(not given)',150]]);
  var rows=[];e.secs.forEach(function(sec){if(!sec.items.some(function(it){return shownItem(s,it)}))return;if(e.secs.length>1)rows.push([{content:pdfText(sec.t),colSpan:3,styles:{fontStyle:'bold',fillColor:[229,233,238]}}]);
    sec.items.forEach(function(it){if(!shownItem(s,it))return;var id=iid(s.type,it),v=s.a[id];rows.push([pdfText(qt(s,it))+(it[2]?'':' (unscored)')+(it[4]?'\n['+ML(it)+': '+it[4]+']':''),ans(v)||'-',pdfText(v==='n'?it[3]+(fxTxt(s,id)?'\n'+fxTxt(s,id):'')+(pics(s,id).length?'\n'+(pics(s,id).length>1?pics(s,id).length+' photos':'Photo')+': see Photos page':'')+(s.n[id]?'\nNote: '+s.n[id]:''):((v==='y'&&it[9]&&s.p&&s.p[id]?'Photo: see Photos page':'')+(s.n[id]?(v==='y'&&it[9]&&s.p&&s.p[id]?'\n':'')+'Note: '+s.n[id]:'')))+(s.vd&&s.vd[id]&&(v==='y'||v==='n')?'\nVideo: see Videos page':'')])})});
  doc.autoTable({startY:y,head:[['Standard','Result','Details']],body:rows,margin:{left:40,right:40},styles:{fontSize:9,cellPadding:5,valign:'top'},headStyles:{fillColor:C.accent},
    columnStyles:{0:{cellWidth:280},1:{cellWidth:50,fontStyle:'bold',halign:'center'},2:{cellWidth:'auto'}},
    didParseCell:function(d){if(d.section==='body'&&d.column.index===1){var t=d.cell.raw;if(t==='Yes'){d.cell.styles.textColor=C.ok;d.cell.styles.fillColor=C.okbg}else if(t==='No'){d.cell.styles.textColor=C.bad;d.cell.styles.fillColor=C.badbg}}}});
  y=doc.lastAutoTable.finalY+18;
  var vids=[];e.secs.forEach(function(sec){sec.items.forEach(function(it){var id=iid(s.type,it);if(it[11]&&s.vd&&s.vd[id]&&(s.a[id]==='y'||s.a[id]==='n'))vids.push([it,id])})});
  if(vids.length){doc.addPage();y=50;doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(0,0,0);doc.text('Videos',40,y);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor.apply(doc,C.muted);
    var sub_=doc.splitTextToSize(pdfText('Tap Play video to watch, or See all sharp stills to check the labels. Both are deleted after 60 days (or sooner if storage is full). The stills below stay.'),W-80);doc.text(sub_,40,y+14);doc.setTextColor(0,0,0);y+=20+sub_.length*11;
    var PHv=doc.internal.pageSize.getHeight(),sw=Math.floor((W-80-24)/4);
    vids.forEach(function(x){var it=x[0],id=x[1],v=s.vd[id],st=pics(s,id+'#v'),sh_=0;st.forEach(function(u){try{var pr=doc.getImageProperties(u);sh_=Math.max(sh_,Math.round(sw*pr.height/pr.width))}catch(er){}});
      doc.setFontSize(9);doc.setFont('helvetica','bold');var cap=doc.splitTextToSize(pdfText(qt(s,it)+'  ['+(s.a[id]==='n'?'No':'Yes')+']'),W-80),need=cap.length*11+8+sh_+24;
      if(y+need>PHv-50){doc.addPage();y=50}
      doc.text(cap,40,y+8);y+=cap.length*11+6;
      st.forEach(function(u,i){try{var pr=doc.getImageProperties(u),h=Math.round(sw*pr.height/pr.width);doc.addImage(u,'JPEG',40+i*(sw+8),y,sw,h)}catch(er){}});y+=sh_+14;
      doc.setFontSize(10);if(v.u||v.su){doc.setFont('helvetica','bold');doc.setTextColor(30,80,180);var lx=40;if(v.u){var t1=pdfText('Play video ('+mmss(v.dur)+')');doc.textWithLink(t1,lx,y,{url:v.u});lx+=doc.getTextWidth(t1)+24}
        if(v.su){doc.textWithLink(pdfText('See all '+v.sn+' sharp stills'),lx,y,{url:v.su})}doc.setTextColor(0,0,0)}
      else{doc.setFont('helvetica','normal');doc.setTextColor.apply(doc,C.muted);doc.text(pdfText(v.lost?'Video was not uploaded (it was not on the device).':'Video still uploading from the phone. Watch it in the portal.'),40,y);doc.setTextColor(0,0,0)}
      y+=22});
    y=doc.internal.pageSize.getHeight()-60}
  if(e.photo){var ph=[];e.secs.forEach(function(sec){sec.items.forEach(function(it){var id=iid(s.type,it);if(it[15]&&(s.a[id]==='y'||s.a[id]==='n')){it[15].forEach(function(sl){pics(s,id+'#'+sl[0]).forEach(function(u){ph.push([it,u,(s.a[id]==='n'?'No':'Yes')+' · '+sl[1]])})})}
    if(s.a[id]==='n'||(s.a[id]==='y'&&it[9])){var pa=pics(s,id);pa.forEach(function(u,i){ph.push([it,u,(s.a[id]==='n'?'No':'Yes')+(pa.length>1?' · photo '+(i+1)+' of '+pa.length:'')])})}})});
    if(ph.length){doc.addPage();y=50;doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text('Photos',40,y);y+=18;
      /* Two photos per row. Each has the question and result above it, and the notes (temps, readings) below it. */
      var PH=doc.internal.pageSize.getHeight(),cw=Math.floor((W-80-16)/2),cells=[];
      ph.forEach(function(x){var pr;try{pr=doc.getImageProperties(x[1])}catch(er){return}var w=cw,h=Math.round(w*pr.height/pr.width);if(h>250){h=250;w=Math.round(h*pr.width/pr.height)}
        var id=iid(s.type,x[0]);doc.setFontSize(9);doc.setFont('helvetica','bold');
        var cap=doc.splitTextToSize(pdfText(qt(s,x[0])+'  ['+x[2]+']'),cw);
        var nt=(s.n&&s.n[id]?'Notes: '+s.n[id]:'')+(fxTxt(s,id)?(s.n&&s.n[id]?' · ':'')+fxTxt(s,id):'');
        doc.setFont('helvetica','normal');var nl=nt?doc.splitTextToSize(pdfText(nt),cw):[];
        cells.push({x:x,w:w,h:h,cap:cap,nl:nl,hh:cap.length*11+4+h+(nl.length?6+nl.length*11:0)})});
      for(var ci=0;ci<cells.length;ci+=2){var row=cells.slice(ci,ci+2),rh=Math.max.apply(null,row.map(function(c){return c.hh}));
        if(y+rh>PH-50){doc.addPage();y=50}
        row.forEach(function(c,k){var x0=40+k*(cw+16),yy=y;doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(0,0,0);doc.text(c.cap,x0,yy+8);yy+=c.cap.length*11+4;
          try{doc.addImage(c.x[1],'JPEG',x0,yy,c.w,c.h)}catch(er){}yy+=c.h;
          if(c.nl.length){doc.setFont('helvetica','normal');doc.setTextColor(c.x[2].indexOf('No')===0?180:30,c.x[2].indexOf('No')===0?30:100,30);doc.text(c.nl,x0,yy+12);doc.setTextColor(0,0,0)}});
        y+=rh+18}
      y=doc.internal.pageSize.getHeight()-60}}
  if(s.gen){if(y>doc.internal.pageSize.getHeight()-100){doc.addPage();y=50}doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('Overall comments',40,y);doc.setFont('helvetica','normal');doc.setFontSize(10);
    var lines=doc.splitTextToSize(pdfText(s.gen),W-80);doc.text(lines,40,y+16);y+=16+lines.length*12}
  return y}
function pdfSheet(s){var doc=newDoc();if(!doc)return;var e=EV(s.type);var y=pdfHeader(doc,e.t+' Evaluation',fmtDate(s.date)+' - '+s.part);sheetBody(doc,s,y);pdfFooter(doc);
  deliver(doc.output('blob'),slug(e.short)+'_'+(e.person?slug(s.member)+'_':'')+(s.date||today())+'.pdf')}
/* SAFE checks: a question that needs a photo must have it before any other question is answered. */
function photoPending(except){if(!EV(sh.type).photo)return null;var hit=null;allItems(sh.type).forEach(function(x){if(hit||x.id===except||!shownItem(sh,x.it))return;var v=sh.a[x.id];if(x.it[11]){if(v==='y'||v==='n'){if(!vidOK(sh,x.id,x.it))hit={id:x.id,it:x.it,vid:1};else if(v==='n'&&!pics(sh,x.id).length)hit={id:x.id,it:x.it,pick:1};else if(v==='n'&&!String(sh.n[x.id]||'').trim())hit={id:x.id,it:x.it,note:1}}return}
  if(x.it[15]){var ms=(v==='y'||v==='n')?slotMissing(x.id,x.it):null;if(ms)hit={id:x.id,it:x.it,slot:ms};return}
  if((v==='n'||(v==='y'&&x.it[9]))&&!x.it[7]&&!pics(sh,x.id).length)hit=x});return hit}
function shortQ(it){var t=qt(sh,it);return t.length>70?t.slice(0,67)+'…':t}
/* Every photo and video a SAFE check needs ('p:<photo key>' / 'v:<video key>'). Same rules as dailyProblem. Sent with each save; the server checks it. */
function reqKeys(s){var r=[];allItems(s.type).forEach(function(x){if(!shownItem(s,x.it))return;var v=s.a[x.id],it=x.it;if(v!=='y'&&v!=='n')return;
  if(it[11]){r.push('v:'+x.id);return}
  if(it[15]){it[15].forEach(function(sl){r.push('p:'+x.id+'#'+sl[0])});return}
  if((v==='n'||(v==='y'&&it[9]))&&!it[7])r.push('p:'+x.id)});return r}
function reqMissing(s){return reqKeys(s).some(function(k){var id=k.slice(2);return k.charAt(0)==='v'?!vidOK(s,id):!pics(s,id).length})}
function dailyProblem(){var e=EV(sh.type);if(!e.photo)return'';
  if(!sh.by.trim()){var fb=$('f_by');fb.classList.add('need');fb.scrollIntoView({block:'center'});fb.focus();return'Enter your name first.'}
  var open_=null,nophoto=null,novid=null,nonote=null,noslot=null;allItems(sh.type).forEach(function(x){if(!shownItem(sh,x.it))return;var v=sh.a[x.id];if(!v&&!open_)open_=x;if((v==='y'||v==='n')&&x.it[15]&&!noslot){var ms=slotMissing(x.id,x.it);if(ms)noslot={id:x.id,it:x.it,slot:ms}}if((v==='n'||(v==='y'&&x.it[9]))&&!x.it[7]&&!x.it[15]&&!pics(sh,x.id).length&&!nophoto&&!(x.it[11]&&!vidOK(sh,x.id,x.it)))nophoto=x;if(x.it[11]&&(v==='y'||v==='n')&&!(sh.vd&&sh.vd[x.id])&&!novid)novid=x;if(x.it[11]&&v==='n'&&!String(sh.n[x.id]||'').trim()&&!nonote)nonote=x});
  if(open_){var r1=document.querySelector('.item[data-id="'+open_.id+'"]');if(r1)r1.scrollIntoView({block:'center'});return'Answer every item first. Next: '+shortQ(open_.it)}
  if(noslot){var r5=document.querySelector('.photo[data-pid="'+noslot.id+'#'+noslot.slot[0]+'"]');if(r5){r5.scrollIntoView({block:'center'});var pb5=r5.querySelector('.pbtn');if(pb5)pb5.classList.add('need')}return'Take the photo of: '+noslot.slot[1]}
  if(nophoto){var r2=document.querySelector('.item[data-id="'+nophoto.id+'"]');if(r2){r2.scrollIntoView({block:'center'});var pb=r2.querySelector(nophoto.it[11]?'.vpick':'.pbtn');if(pb)pb.classList.add('need')}return nophoto.it[11]?'Tap the still that shows what is not compliant: '+shortQ(nophoto.it):'Take a photo for every No and for every facility or equipment check. Missing: '+shortQ(nophoto.it)}
  if(novid){var r3=document.querySelector('.item[data-id="'+novid.id+'"]');if(r3){r3.scrollIntoView({block:'center'});var vb3=r3.querySelector('.vid .pbtn');if(vb3)vb3.classList.add('need')}return'Record a video for every date-label check. Missing: '+shortQ(novid.it)}
  if(nonote){var r4=document.querySelector('.item[data-id="'+nonote.id+'"] .note textarea');if(r4){r4.scrollIntoView({block:'center'});r4.classList.add('need')}return'Write what was not labeled: '+shortQ(nonote.it)}
  return''}
$('pdf1').onclick=function(){var b=this;if(!answered(sh)){toast('Answer at least one item first.');return}
  if(sh.type==='shop'||sh.submitted){pdfSheet(sh);return}
  if(UPD_NEED){forceUpdate();toast('Updating the app first. Your answers are saved.');return}
  var dp=dailyProblem();if(dp){toast(dp);return}
  var tot=0,ans=0;EV(sh.type).secs.forEach(function(x){x.items.forEach(function(it){if(it[2]&&shownItem(sh,it)){tot++;if(sh.a[iid(sh.type,it)])ans++}})});
  if(!subArmed){subArmed=true;b.textContent=(ans<tot?ans+' of '+tot+' answered. ':'')+'Tap again to submit';setTimeout(function(){if(subArmed&&!sh.submitted){subArmed=false;b.textContent='Submit'}},4000);return}
  subArmed=false;sh.submitted=Date.now();sh.av=APP_VER;sh.updated=sh.submitted;L.dirty[sh.id]=1;lsave();renderSubmit();setStatus();push();
  try{pdfSheet(sh)}catch(e){}toast('Submitted. This sheet is final.')};
$('x_pdf').onclick=function(){var E=filtered();if(!E.length)return;var doc=newDoc();if(!doc)return;var t=mType(),e=EV(t),T=stats(t,E),H=doc.internal.pageSize.getHeight();
  var y=pdfHeader(doc,e.t+' Report',filterLabel());
  y=kv(doc,y,[['Overall compliance',pctTxt(T.Y,T.N),130],['Evaluations',String(E.length),100]].concat(e.person?[['Team members',String(T.members.length),110]]:[]).concat([['Compliant / non-compliant',T.Y+' / '+T.N,150]]));
  if(e.secs.length>1){doc.autoTable({startY:y,head:[['Section','Compliance','Compliant','Non-compliant']],body:e.secs.map(function(x){return[pdfText(x.t),pctTxt(T.sec[x.k].y,T.sec[x.k].n),T.sec[x.k].y,T.sec[x.k].n]}),
    margin:{left:40,right:40},styles:{fontSize:9,cellPadding:5},headStyles:{fillColor:C.accent},columnStyles:{1:{halign:'right',fontStyle:'bold'},2:{halign:'right'},3:{halign:'right'}},didParseCell:function(d){if(d.section==='head'&&d.column.index>0)d.cell.styles.halign='right'}});y=doc.lastAutoTable.finalY+24}
  if(e.person){doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text('By team member',40,y+6);
  doc.autoTable({startY:y+14,head:[['Team member','Evals','Avg score','Latest','Last eval']],body:T.members.map(function(r){return[pdfText(r.m),r.o.n,pctTxt(r.o.Y,r.o.N),r.o.lastPct==null?'-':r.o.lastPct+'%',fmtDate(r.o.last)]}),
    margin:{left:40,right:40},styles:{fontSize:9,cellPadding:5},headStyles:{fillColor:C.accent},columnStyles:{1:{halign:'right'},2:{halign:'right',fontStyle:'bold'},3:{halign:'right'},4:{halign:'right'}},didParseCell:function(d){if(d.section==='head'&&d.column.index>0)d.cell.styles.halign='right'}});
  y=doc.lastAutoTable.finalY+24}
  if(y>H-120){doc.addPage();y=50}
  doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text('Most missed standards',40,y);
  doc.autoTable({startY:y+8,head:[['Standard','Missed','Rate']],body:T.missed.length?T.missed.map(function(m){return[pdfText((e.secs.length>1?m.sec+': ':'')+qg(m.it))+(m.it[2]?'':' (unscored)')+(m.it[4]?' ['+ML(m.it)+': '+m.it[4]+']':''),m.n+' of '+m.d,Math.round(m.n/m.d*100)+'%']}):[['Nothing missed','','']],
    margin:{left:40,right:40},styles:{fontSize:9,cellPadding:5},headStyles:{fillColor:C.accent},columnStyles:{1:{halign:'right',cellWidth:60},2:{halign:'right',cellWidth:50,fontStyle:'bold'}},didParseCell:function(d){if(d.section==='head'&&d.column.index>0)d.cell.styles.halign='right'}});
  y=doc.lastAutoTable.finalY+24;if(y>H-120){doc.addPage();y=50}
  doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text('Evaluations',40,y);
  var hd=['Date'].concat(e.person?['Team member']:[]).concat(['Day part','Score','Missed','Evaluator']);
  doc.autoTable({startY:y+8,head:[hd],body:E.map(function(s){var r=score(s),m=[];allItems(t).forEach(function(x){if(s.a[x.id]==='n')m.push(pdfText(qt(s,x.it))+(s.n[x.id]?' (Note: '+pdfText(s.n[x.id])+')':''))});
      return[fmtDate(s.date)].concat(e.person?[pdfText(s.member||'(no name)')]:[]).concat([s.part,r.pct==null?'-':r.pct+'%',m.length?m.join('\n'):'-',pdfText(s.by||'-')])}),
    margin:{left:40,right:40},styles:{fontSize:8.5,cellPadding:4,valign:'top'},headStyles:{fillColor:C.accent}});
  E.forEach(function(s){doc.addPage();var yy=pdfHeader(doc,e.t+' Evaluation',fmtDate(s.date)+' - '+s.part);sheetBody(doc,s,yy)});
  pdfFooter(doc);deliver(doc.output('blob'),slug(e.short)+'-report_'+stamp()+'.pdf')};

/* ===== Backup ===== */
$('b_save').onclick=function(){var data={app:'ipos-eval',version:2,exported:new Date().toISOString(),sheets:L.sheets};
  deliver(new Blob([JSON.stringify(data)],{type:'application/json'}),'Ops-Portal-backup_'+stamp()+'.json')};
$('b_load').onclick=function(){$('b_file').value='';$('b_file').click()};
$('b_file').onchange=function(){var f=this.files&&this.files[0];if(!f)return;var rd=new FileReader();
  rd.onload=function(){try{var p=JSON.parse(rd.result),src=obj(p.sheets),added=0,updated=0;
      Object.keys(src).forEach(function(k){var s=norm(k,src[k]);if(!L.sheets[k]){L.sheets[k]=s;L.dirty[k]=1;added++}else if(L.sheets[k].updated<s.updated){L.sheets[k]=s;L.dirty[k]=1;updated++}});
      lsave();queueSync();renderHome();renderMgr();setStatus();toast('Restored: '+added+' added, '+updated+' updated.')}catch(e){toast('That file is not a '+APP+' backup.')}};
  rd.readAsText(f)};

/* ===== Sync (Google Sheet via Apps Script) ===== */
var SYNC_URL='',syncing=false,syncErr='',stimer=null;
function syncUrl(){var c=String(window.IPOS_SYNC_URL||'').trim();return c||(L.sid?'https://script.google.com/macros/s/'+L.sid+'/exec':'')}
function syncOn(){SYNC_URL=syncUrl();return !!(SYNC_URL&&(empTok()||L.key))}
function readKey(v){v=String(v||'').trim();var m=v.match(/[?&#]k=([A-Za-z0-9_-]+)/);return m?m[1]:(/^[A-Za-z0-9_-]{6,}$/.test(v)?v:'')}
function readSid(v){var m=String(v||'').match(/[?&#]s=([A-Za-z0-9_-]{20,})/)||String(v||'').match(/macros\/s\/([A-Za-z0-9_-]{20,})/);return m?m[1]:''}
function takeKeyFromUrl(later){var rm=(location.search+location.hash).match(/[?&#]as=(shop|lead)\b/);if(rm&&!later&&MENUS[rm[1]]&&L.role!==rm[1]){L.role=rm[1];lsave()}if(rm){try{var q=new URLSearchParams(location.search);q.delete('as');var qs=q.toString();history.replaceState(null,'',location.pathname+(qs?'?'+qs:'')+location.hash.replace(/([#&])as=(shop|lead)&?/,'$1').replace(/[#&]$/,''))}catch(e){}}var k=readKey(location.search)||readKey(location.hash),d=readSid(location.search)||readSid(location.hash);if(d&&d!==L.sid){L.sid=d;syncErr='';lsave()}if(k&&k!==L.key){L.key=k;syncErr='';lsave()}}
function queueSync(){if(!syncOn())return;clearTimeout(stimer);stimer=setTimeout(push,1200)}
function api(method,body){
  var tk=empTok();
  if(method==='GET')return fetch(SYNC_URL+(SYNC_URL.indexOf('?')<0?'?':'&')+(tk?'tok='+encodeURIComponent(tk):'k='+encodeURIComponent(L.key))+'&t='+Date.now(),{cache:'no-store',redirect:'follow'}).then(function(r){return r.json()}).then(authCheck);
  if(tk){body.tok=tk;delete body.k;delete body.mp}else body.k=L.key;return fetch(SYNC_URL,{method:'POST',body:JSON.stringify(body),redirect:'follow'}).then(function(r){return r.json()}).then(authCheck)}
var TABS={ipos:'IPOS',fc:'Front Counter',fcr:'FC Runner',dte:'DT Expo',dts:'DT Stuffer',co:'Carry Out & Facilities',boh:'Back of House',am:'SAFE Daily AM',pm:'SAFE Daily PM',mock:'Full mock SAFE',fac:'Weekly facility',shop:'Secret Shopper'};
function keep(s){return s&&(answered(s)||s.member||s.gen)}
function push(){if(!syncOn()||syncing)return;var ids=Object.keys(L.dirty),dels=Object.keys(L.dels);if(!ids.length&&!dels.length)return;
  var put=ids.filter(function(k){return keep(L.sheets[k])}).map(function(k){var s=L.sheets[k],o={id:k,tab:TABS[s.type],updated:s.updated,data:s,cols:rowOf(s)};if(s.submitted&&EV(s.type).photo)o.rq=reqKeys(s);if(s.p&&Object.keys(s.p).length){var dd=JSON.parse(JSON.stringify(s));dd.p={};dd.pn=Object.keys(s.p);o.data=dd}if(EV(s.type).ml){var mt={};allItems(s.type).forEach(function(x){var id=iid(s.type,x.it);if(s.a[id]==='n')mt[id]=x.it[3]});if(o.data===s)o.data=JSON.parse(JSON.stringify(s));o.data.mt=mt}if(s.submitted&&EV(s.type).ml){var po={};Object.keys(s.a).forEach(function(id){if(s.a[id]==='n'){var pa=pics(s,id);if(pa[0]&&pa[0].length<700000)po[id]=pa[0]}});if(Object.keys(po).length)o.photos=po}var vw=s.submitted&&EV(s.type).ml&&!s.pdfu&&vidPending(s).length;if(o.data===s)o.data=JSON.parse(JSON.stringify(s));o.data.vpend=vidPending(s).length?1:0;if(s.submitted&&EV(s.type).ml&&!s.pdfu&&pdfReady(k)){try{var pd=newDoc();if(pd){var py=pdfHeader(pd,EV(s.type).t+' Evaluation',fmtDate(s.date)+' - '+(s.part||''));sheetBody(pd,s,py);pdfFooter(pd);o.pdf=pd.output('datauristring').split(',')[1];o.pdfName=slug(EV(s.type).short)+'_'+(s.date||today())+'.pdf'}}catch(pe){}}if(s.type==='shop'&&s.submitted){var sc=score(s);o.alert=dayName(s.date)+' '+fmtDate(s.date)+' · '+s.part+' · '+(s.member||'(no name)')+' · '+(sc.pct==null?'–':sc.pct+'%')+' · Transaction #'+(s.txn||'(not given)')}return o});
  ids.forEach(function(k){if(!keep(L.sheets[k]))delete L.dirty[k]});
  if(!put.length&&!dels.length){lsave();setStatus();return}
  var sent={};put.forEach(function(x){sent[x.id]=x.updated});
  var heads={};ORDER.forEach(function(t){heads[TABS[t]]=rowHead(t)});
  syncing=true;setStatus();
  api('POST',{put:put,del:dels,heads:heads,head:rowHead('ipos'),spw:L.spw||'',av:APP_VER}).then(function(r){syncing=false;
    if(!r||!r.ok){syncErr=r&&r.error||'error';setStatus();if(syncErr!=='bad_key')setTimeout(push,30000);return}
    syncErr='';if(r.media&&r.media.length){var nre=0;r.media.forEach(function(k){var x=L.sheets[k];if(x&&x.submitted&&reqMissing(x)){x.submitted=0;delete x.av;x.updated=Date.now();nre++}});
      if(nre){lsave();if(view==='sheet'&&sh&&r.media.indexOf(sh.id)>=0){try{renderFields();renderItems();renderSubmit()}catch(e){}}toast('A SAFE check is missing required photos or videos. It was opened again: add them, then submit.')}}
    (r.saved||[]).forEach(function(k){if(L.sheets[k]&&L.sheets[k].updated===sent[k])delete L.dirty[k]});(r.deleted||[]).forEach(function(k){delete L.dels[k]});
    if(r.mailed&&r.mailed.length)toast('Sent to the store.');Object.keys(r.pdfs||{}).forEach(function(k){if(L.sheets[k]&&r.pdfs[k])L.sheets[k].pdfu=String(r.pdfs[k])});
    if(r.late&&r.late.length){r.late.forEach(function(k){delete L.dirty[k];var x=L.sheets[k];if(x){x.late=1}});lsave();toast('Not accepted: secret shopper visits must be dated today and submitted the same day.');try{renderSubmit()}catch(e){}}
    if(r.rejected&&r.rejected.length){r.rejected.forEach(function(k){delete L.dirty[k];delete L.dels[k]});var sub=r.rejected.some(function(k){return L.sheets[k]&&L.sheets[k].submitted});if(!sub&&L.spw){L.spw='';renderHome()}toast(sub?'That sheet was already submitted, so it can’t be changed.':'Secret Shopper changes need the password. They were not saved.');setTimeout(pull,500)}
    lsave();setStatus();if(Object.keys(L.dirty).length)queueSync();vupload()},
  function(){syncing=false;syncErr='offline';setStatus();setTimeout(push,30000)})}
var pulling=false;
function pull(){if(!syncOn()||pulling||LV()===1)return;pulling=true;
  api('GET').then(function(r){pulling=false;
    if(!r||!r.ok){syncErr=r&&r.error||'error';setStatus();return}
    syncErr=Object.keys(L.dirty).length?syncErr:'';
    if(L.mpw&&r.mgr===false){mgrLock(true)}
    var gone={};(r.deleted||[]).forEach(function(k){gone[k]=1});
    Object.keys(gone).forEach(function(k){if(L.sheets[k]&&k!==L.cur){delete L.sheets[k];delete L.mine[k];delete L.dirty[k]}});
    var curChanged=false;
    (r.items||[]).forEach(function(it){if(gone[it.id])return;var loc=L.sheets[it.id];if(loc&&it.data&&it.data.mailed&&!loc.mailed){loc.mailed=1}
      if(!loc||(+it.updated>loc.updated&&!L.dirty[it.id]&&!(it.id===L.cur&&CAM&&Date.now()-CAM<180000))){var np=norm(it.id,it.data);if(loc&&loc.p&&!Object.keys(np.p).length){np.p=loc.p;np.fx=Object.keys(np.fx).length?np.fx:(loc.fx||{})}L.sheets[it.id]=np;L.sheets[it.id].updated=+it.updated||L.sheets[it.id].updated;if(it.id===L.cur)curChanged=true}});
    purgeLocal();L.lastSync=Date.now();lsave();
    if(curChanged&&view==='sheet'){var ae=document.activeElement;sh=L.sheets[L.cur];if(!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))){renderFields();renderItems()}}
    if(view==='home')renderHome();renderMgr();setStatus();push();deepLinks()},
  function(){pulling=false;syncErr='offline';setStatus()})}
$('k_go').onclick=function(){var v=$('k_in').value,k=readKey(v),d=readSid(v);if(d)L.sid=d;if(!k){toast('That doesn’t look like the pinned link.');return}L.key=k;syncErr='';lsave();
  Object.keys(L.sheets).forEach(function(id){if(answered(L.sheets[id]))L.dirty[id]=1});lsave();$('keycard').hidden=true;pull();setStatus()};
window.addEventListener('online',function(){syncErr='';pull()});
document.addEventListener('visibilitychange',function(){if(!document.hidden)pull()});
setInterval(function(){if(!document.hidden)pull()},60000);
setInterval(function(){if(!document.hidden&&Object.keys(L.dirty).length)push();if(!document.hidden)vupload()},15000);

/* ===== Sign-in with clock-in numbers =====
   Employees sign in with their clock-in number. The server gives back a session token and their level:
   1 Team Member/Cashier (Setups they are on, view only) · 2 Manager/Team Leader (all but Secret Shopper)
   3 Director (all) · 4 Admin (all + Admin tab). Secret shoppers keep their own link and password (no sign-in).
   Every request is checked on the server, so hiding a button here is only for looks. */
function RLV(){return(L.role!=='shop'&&L.tok&&L.me)?(+L.me.lvl||0):0}
/* Admin preview (Levi, Dec 30 2026): the admin can see the app as a lower level. Only the screens change; the server still knows you are the admin. */
function VAS(){var r=RLV();if(r<4)return 0;var v=0;try{v=+sessionStorage.getItem('tt_viewas')||0}catch(e){}return v>=1&&v<r?v:0}
function LV(){var r=RLV(),v=VAS();return v?v:r}
window.SCH=function(){return LV()>=4||(!VAS()&&!!(L.me&&L.me.sch))};
/* FOH / BOH setup iPad: 'foh' or 'boh' (signed in by the admin from the Admin tab; Setups only, its own side). */
function KS(){return(LV()&&L.me&&L.me.ks)||''}
function empTok(){return L.role!=='shop'&&L.tok?L.tok:''}
function gateView(v){if(L.role==='shop')return(v==='manager'||v==='training'||v==='setups'||v==='admin'||v==='login')?'home':v;
  var lv=LV();if(!lv)return'login';if(v==='login')v='home';
  if((v==='learn'||v==='moo'||v==='resources'||v==='org')&&KS())return'setups';
  if(v==='sched'&&KS())return'setups';
  if(lv===1&&v!=='setups'&&v!=='learn'&&v!=='moo'&&v!=='sched'&&v!=='resources'&&v!=='org')return'setups';
  if(v==='admin'&&lv<4)return'home';
  return v}
function authCheck(r){if(r&&r.error==='update_required'){forceUpdate();return r}if(r&&r.error==='signed_out'&&empTok()){signOut(true,'You were signed out. Sign in again with your clock-in number.')}else if(r&&r.error==='no_access'){toast('Your access level can’t do that.')}return r}
function purgeLocal(){var lv=LV();if(L.role==='shop'||lv>=3)return;Object.keys(L.sheets).forEach(function(k){var s=L.sheets[k];if(!s)return;if((lv<=1&&!L.mine[k])||(s.type==='shop'&&!L.mine[k])){delete L.sheets[k];delete L.dirty[k]}})}
function whoBar(){var el=$('whobar');if(!el)return;var lv=LV();el.hidden=!lv;if(!lv)return;
  if(KS()){el.innerHTML='<b>'+esc(L.me.name)+'</b> · stays signed in · the admin can sign it out from the Admin tab';return}
  var rl=RLV(),va=VAS(),N={1:'Team Member',2:'Manager',3:'Director',4:'Admin',5:'Operator'};
  el.innerHTML='Signed in as <b>'+esc(L.me.name)+'</b> · '+esc(L.me.role||'')+' · <a href="#" id="signout">Sign out</a>'+
    (rl>=4?'<label class="viewas'+(va?' on':'')+'">View as <select id="viewas"><option value="0">'+esc(N[rl])+' (you)</option>'+[3,2,1].map(function(l){return'<option value="'+l+'"'+(va===l?' selected':'')+'>'+N[l]+'</option>'}).join('')+'</select></label>'+(va?'<span class="viewasn">Preview only. Changes you make still save as you.</span>':''):'');
  $('signout').onclick=function(e){e.preventDefault();signOut()};
  var vs=$('viewas');if(vs)vs.onchange=function(){try{if(+vs.value)sessionStorage.setItem('tt_viewas',vs.value);else sessionStorage.removeItem('tt_viewas')}catch(e){}location.reload()}}
function devId(){if(!L.dev){L.dev=Math.random().toString(36).slice(2,12)+Date.now().toString(36);lsave()}return L.dev}
function authCall(o){SYNC_URL=syncUrl();if(!SYNC_URL)return Promise.reject(new Error('No server set.'));
  return fetch(SYNC_URL,{method:'POST',body:JSON.stringify({auth:o}),redirect:'follow'}).then(function(r){return r.json()})}
function signIn(me,tok,rk){L.tok=tok;L.me=me;L.role=me.lvl>=2?'lead':'tm';L.mpw=me.lvl>=2?String(rk||''):me.ks?'ipad':'';L.trBy=me.name;L.spw='';
  try{localStorage.removeItem('tt_training_v1');localStorage.removeItem('tt_setups_v1')}catch(e){}purgeLocal();lsave()}
function signOut(silent,msg){try{sessionStorage.removeItem('tt_viewas')}catch(e){}var t=L.tok;if(t&&!silent)authCall({op:'logout',tok:t}).catch(function(){});
  L.tok='';L.me=null;L.mpw='';L.role='lead';if(window.trClear)trClear();
  Object.keys(L.sheets).forEach(function(k){if(!L.mine[k]){delete L.sheets[k];delete L.dirty[k]}});lsave();
  try{sessionStorage.setItem('tt_lmsg',msg||'Signed out.')}catch(e){}location.hash='';location.reload()}
function authRefresh(){if(!empTok())return;authCall({op:'me',tok:L.tok}).then(function(r){if(!r)return;if(r.error==='signed_out'){signOut(true,'You were signed out. Sign in again with your clock-in number.');return}
  if(r.ok&&r.me){var was=L.me&&L.me.lvl,role=r.me.lvl>=2?'lead':'tm';L.me=r.me;L.mpw=r.me.lvl>=2?String(r.rk||''):r.me.ks?'ipad':'';L.trBy=r.me.name;var ch=was!==r.me.lvl||L.role!==role;L.role=role;purgeLocal();lsave();if(ch){location.reload();return}whoBar()}}).catch(function(){})}
function showLogin(){var m='';try{m=sessionStorage.getItem('tt_lmsg')||'';sessionStorage.removeItem('tt_lmsg')}catch(e){}
  $('li_msg').textContent=m;$('li_err').textContent='';setTimeout(function(){try{$('li_num').focus()}catch(e){}},60)}
$('li_go').onclick=function(){var n=$('li_num').value.replace(/\D/g,''),btn=this,err=$('li_err');if(n.length<4){err.textContent='Enter your clock-in number.';return}
  if(navigator.onLine===false){err.textContent='You need to be online to sign in.';return}
  btn.disabled=true;err.textContent='Checking…';var slow=setTimeout(function(){err.textContent='Still checking… the server can be slow to wake up.'},6000);
  authCall({op:'login',num:n,dev:devId()}).then(function(r){clearTimeout(slow);btn.disabled=false;
    if(r&&r.ok&&r.tok){signIn(r.me,r.tok,r.rk);$('li_num').value='';location.hash=r.me.lvl===1?'setups':'';location.reload();return}
    var e=r&&r.error;err.textContent=e==='locked'?'Too many wrong numbers. Wait 15 minutes, then try again.':e==='inactive'?'Your access is turned off. Talk to a manager.':'That clock-in number didn’t work. Check it and try again.'},
  function(){clearTimeout(slow);btn.disabled=false;err.textContent='Couldn’t reach the server. Check your signal and try again.'})};
$('li_num').addEventListener('keydown',function(e){if(e.key==='Enter')$('li_go').click()});
$('li_shop').onclick=function(e){e.preventDefault();L.role='shop';lsave();location.hash='';go('home')};

/* ===== Views ===== */
function bandSet(v){try{document.body.dataset.view=v==='sheet'?(window.sh&&sh.type==='shop'?'shop':'home'):v;var T={sched:'Schedule',training:'Training',setups:'Setups',learn:'Learn',moo:'Moo Bucks',resources:'Employee Resources',org:'Org Chart',admin:'Admin',manager:'Reports'},t=$('bandt'),n=T[v]||'';if(t&&t.textContent!==n){t.textContent=n;t.classList.remove('in');void t.offsetWidth;if(n)t.classList.add('in')}var bd=$('band');if(bd)bd.hidden=v==='login'}catch(e){}}
function go(v){v=gateView(v);view=v;bandSet(v);try{applyRole()}catch(e){}$('status').hidden=v==='login'||LV()===1;if(v==='login'){$('tabs').hidden=true;$('whobar').hidden=true}if(v==='manager')mTypes();var m=v==='manager',tr=v==='training',su=v==='setups',ad=v==='admin',lg=v==='login',ln=v==='learn',mb=v==='moo',sc=v==='sched',rs=v==='resources',og=v==='org';
  $('v_home').hidden=v!=='home';$('v_sheet').hidden=v!=='sheet';$('v_mgr').hidden=!m;$('v_tr').hidden=!tr;$('v_su').hidden=!su;$('v_ln').hidden=!ln;$('v_mb').hidden=!mb;$('v_sc').hidden=!sc;$('v_rs').hidden=!rs;$('v_org').hidden=!og;$('v_ad').hidden=!ad;$('v_login').hidden=!lg;
  $('t_eval').classList.toggle('on',!m&&!tr&&!su&&!ad&&!ln&&!mb&&!sc&&!rs&&!og);$('t_rs').classList.toggle('on',rs);if(rs&&window.rsShow)rsShow();$('t_org').classList.toggle('on',og);if(og&&window.orgShow)orgShow();$('t_sc').classList.toggle('on',sc);if(sc&&window.scShow)scShow();$('t_ln').classList.toggle('on',ln);$('t_mb').classList.toggle('on',mb);if(ln&&window.lnShow)lnShow();if(mb&&window.mbShow)mbShow();try{var on_=document.querySelector('#tabs button.on');if(on_&&on_.scrollIntoView)on_.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}$('t_mgr').classList.toggle('on',m);$('t_tr').classList.toggle('on',tr);$('t_su').classList.toggle('on',su);$('t_ad').classList.toggle('on',ad);if(tr&&window.trShow)trShow();if(su&&window.suShow)suShow();if(ad&&window.adShow)adShow();if(lg)showLogin();
  document.body.classList.toggle('shop',v==='sheet'?!!(sh&&sh.type==='shop'):(v==='home'&&L.role==='shop'));var wasHome=document.body.classList.contains('onhome');if(v==='home'&&!wasHome&&window.nextQuote&&window.__qShown)window.nextQuote();window.__qShown=1;document.body.classList.toggle('onhome',v==='home');brand();
  if(v==='home')renderHome();
  if(v==='sheet'&&!sh){go('home');return}
  if(m){var open_=!!L.mpw;$('mgrlock').hidden=open_;$('mgrbody').hidden=!open_;if(!open_){$('mp_err').textContent='';setTimeout(function(){$('mp_in').focus()},50)}else{pull();$('keycard').hidden=syncOn();renderMgr()}}
  window.scrollTo(0,0)}
$('t_eval').onclick=function(){location.hash='evaluate';go('home')};
$('t_mgr').onclick=function(){location.hash='manager';go('manager')};
$('t_tr').onclick=function(){if(view==='training'&&window.trBack&&trBack())return;location.hash='training';go('training')};
$('t_su').onclick=function(){if(view==='setups'&&window.suBack&&suBack())return;location.hash='setups';go('setups')};
$('t_sc').onclick=function(){if(view==='sched'&&window.scBack&&scBack())return;location.hash='sched';go('sched')};
$('t_ad').onclick=function(){location.hash='admin';go('admin')};
$('t_ln').onclick=function(){if(view==='learn'&&window.lnBack&&lnBack())return;location.hash='learn';go('learn')};
$('t_rs').onclick=function(){location.hash='resources';go('resources')};
$('t_org').onclick=function(){location.hash='org';go('org')};
$('t_mb').onclick=function(){if(view==='moo'&&window.mbBack&&mbBack())return;location.hash='moo';go('moo')};
window.addEventListener('hashchange',function(){takeKeyFromUrl(true);if(location.hash==='#manager')go('manager');else if(location.hash==='#training')go('training');else if(location.hash==='#setups')go('setups');else if(location.hash==='#admin')go('admin');else if(location.hash==='#learn')go('learn');else if(location.hash==='#moo')go('moo');else if(location.hash==='#sched')go('sched');else if(location.hash==='#resources')go('resources');else if(location.hash==='#org')go('org');else if(view==='manager'||view==='training'||view==='setups'||view==='admin'||view==='learn'||view==='moo'||view==='sched'||view==='resources')go('home')});

$('roles').addEventListener('click',function(e){var b=e.target.closest('button[data-role]');if(!b)return;L.role=b.dataset.role;lsave();go('home')});
$('switchrole').onclick=function(){L.role=L.role==='shop'?'lead':'shop';$('lockcard').hidden=true;lsave();if(location.hash)history.replaceState(null,'',location.pathname+location.search);go('home')};
/* ===== Start ===== */
lload();pload();takeKeyFromUrl();
/* No role picker: everyone starts in the Digital Operations Portal. Secret shoppers come in on a link with ?as=shop. */
if(!L.role){L.role='lead';lsave()}
/* drop empty sheets left over from older versions */
Object.keys(L.sheets).forEach(function(k){var s=L.sheets[k];if(!keep(s)&&k!==L.cur){delete L.sheets[k];delete L.mine[k];delete L.dirty[k]}});lsave();
purgeLocal();go(location.hash==='#manager'?'manager':location.hash==='#training'?'training':location.hash==='#setups'?'setups':location.hash==='#admin'?'admin':location.hash==='#learn'?'learn':location.hash==='#moo'?'moo':location.hash==='#sched'?'sched':location.hash==='#resources'?'resources':location.hash==='#org'?'org':'home');authRefresh();
var PEND_OPEN='',PEND_NEW='';(function(){try{var q=new URLSearchParams(location.search);PEND_OPEN=(q.get('open')||'').slice(0,60);PEND_NEW=q.get('new')||'';if(PEND_OPEN||PEND_NEW){q.delete('open');q.delete('new');var qs=q.toString();history.replaceState(null,'',location.pathname+(qs?'?'+qs:'')+location.hash)}}catch(e){}})();
function deepLinks(){if(PEND_OPEN&&L.sheets[PEND_OPEN]){var id=PEND_OPEN;PEND_OPEN='';if(pick(id)!==false)go('sheet')}
  if(PEND_NEW&&EVALS[PEND_NEW]&&MENU()&&MENU().evals.indexOf(PEND_NEW)>=0){var t=PEND_NEW;PEND_NEW='';add(t)}}
deepLinks();
setStatus();pull();push();setTimeout(function(){vprune();vupload()},3000);
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(function(){})}
/* Update notice: compare the version this screen is running with the newest sw.js on the site. */
/* Forced updates. A newer version on the site reloads the app at once (answers and photos are saved on the device first).
   It waits only while the camera or a video is open. The server also refuses saves from an old version ('update_required'). */
var UPD_AT=0,UPD_NEED=false;function vnum(v){var m=String(v||'').match(/(\d+)$/);return m?+m[1]:0}
function checkUpdate(force){if(!force&&Date.now()-UPD_AT<60000)return;UPD_AT=Date.now();
  fetch('sw.js?u='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():''}).then(function(t){var m=String(t).match(/tt-evals-v\d+/);if(m&&vnum(m[0])>vnum(APP_VER))forceUpdate()}).catch(function(){})}
window.forceUpdate=function(){UPD_NEED=true;if(document.querySelector('.vrec')||(CAM&&Date.now()-CAM<180000)){setTimeout(forceUpdate,15000);return}
  try{lsave()}catch(e){}var ov=$('updbar');if(ov){ov.hidden=false;ov.innerHTML='<b>Updating the app…</b> Your answers and photos are saved.'}
  var tried=0;try{tried=+sessionStorage.getItem('tt_upd_try')||0}catch(e){}if(Date.now()-tried<120000){if(ov){ov.hidden=false;ov.innerHTML='<b>Update available.</b> Close the app and open it again.'}return}
  try{sessionStorage.setItem('tt_upd_try',String(Date.now()))}catch(e){}var go=function(){location.reload()};try{navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update().catch(function(){});setTimeout(go,800)},go)}catch(e){go()}};
document.addEventListener('visibilitychange',function(){if(!document.hidden)checkUpdate(true)});window.addEventListener('focus',function(){checkUpdate()});setInterval(checkUpdate,60000);setTimeout(function(){checkUpdate(true)},2000);
/* A sheet submitted on an old version that never reached the server, and that is missing required photos or videos, is opened again to finish.
   Runs after the photos load from IndexedDB (pload). */
function reopenOld(){var n=0;Object.keys(L.sheets).forEach(function(k){var s=L.sheets[k];if(!s||!s.submitted||s.av||!L.dirty[k]||!EV(s.type)||!EV(s.type).photo)return;if(reqMissing(s)){s.submitted=0;n++}});
  if(n){lsave();setTimeout(function(){toast(n===1?'One SAFE check is missing required photos or videos. It was opened again: add them, then submit.':n+' SAFE checks are missing required photos or videos. They were opened again.')},1500)}}
