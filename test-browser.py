"""Browser regression coverage of standalone v9 game, using a disposable context."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
page=browser.new_page(viewport={'width':428,'height':752},has_touch=True)
errors=[]
def err(e):
 errors.append(str(e));print('ERROR',e)
page.on('pageerror',err)
page.on('console',lambda msg:err(msg.text) if msg.type=='error' else None)
page.goto(Path('public/index.html').resolve().as_uri())
page.wait_for_timeout(240)
def go(cmd):
 page.evaluate('(c)=>dispatch(c)',cmd)
def click(cmd):
 page.locator('[data-do="'+cmd+'"]:visible').first.click(timeout=2000)
def spot(label):
 page.locator('#roomTargets [aria-label="'+label+'"]').first.tap(timeout=2000)
 page.wait_for_timeout(750)
def state():return page.evaluate('[S.minute,S.money,S.energy,S.day,prefs.life]')
def domestic(n):
 go('room:'+str(n))
 assert page.locator('#roomLayer').is_visible()
 assert not page.locator('#veil').is_visible(),n
def fresh():
 page.evaluate('localStorage.clear()')
 page.reload();page.wait_for_timeout(220)
def enter(cmd,kind):
 go(cmd)
 assert page.locator('#roomLayer').is_visible(),cmd
 assert page.locator('#roomTargets [data-spot]').count()>0,cmd
 if page.locator('#veil').is_hidden():go('in:service')
 assert page.locator('#veil').is_visible() and len(page.locator('#body').inner_text().strip())>1,cmd
 assert page.locator('#heading').is_visible(),cmd
 if not page.evaluate('S.crime'): go('exitInterior')
 assert not errors,errors
click('enterHome')
print('home',state()[:4])
spot('电视');click('in:do-watch2')
assert state()[4]['tv']==2 and state()[4]['fun']==98 and state()[0]==510
spot('电脑');click('in:do-freelance')
assert state()[:4]==[585,3260,82,1],state()
spot('电脑');assert page.locator('[data-do="in:do-freelance"]').is_disabled()
click('in:cancel');click('in:furniture');click('in:color');click('in:fabric1');assert state()[4]['fabric'][0]==1
page.reload();page.wait_for_timeout(120)
assert state()[4]['fabric'][0]==1 and state()[4]['tv']==2 and state()[4]['freelanceDay']==1
click('enterHome')
click('in:rooms');click('room:2');spot('炉灶')
assert page.locator('[data-do="in:do-soup"]').is_disabled()
click('in:cancel');click('exitInterior')
go('farm');go('field:0');assert page.evaluate('S.items[3]')==4
go('enterHome');domestic(2)
spot('炉灶');click('in:do-soup');assert page.evaluate('S.items[3]')==3
for i in [0,1,2,3,4,19,20,21,22]:
 domestic(i)
 click('in:furniture')
 assert page.locator('#roomPop .popOption').count()>2
 click('in:cancel')
 assert not errors,errors
 print(i,page.locator('#roomTargets .target').evaluate_all('(a)=>a.map(e=>e.getAttribute("aria-label"))'))
go('room:1');spot('床铺')
click('rest');click('sleep');assert state()[3]==2 and state()[1]==3260
click('in:tidy');click('cleanRoom:1');assert state()[4]['dirty'][1]==0
go('house:0');go('enterHouse:0');old=state();spot('电视');assert page.locator('#roomPop').is_hidden() and state()==old
go('exitInterior')
print('family OK')
for cmd in ['site:'+n for n in ['dine','adopt','vet','prison','court','goods','hotel','clinic','bank','dealer','garage']]+['hall','market','mill','ranch','police','case','room:6','room:9','house:0','butler','pets','fish','npcChat:1']:
 enter(cmd,cmd)
print('all venues OK')
fresh()
go('site:goods');click('in:service');click('shopFilter:1');click('goodsBuy:10');assert state()[4]['goods'][10]==1
go('site:hotel');click('in:service');click('hotelBook:0')
assert state()[4]['hotelUntil']==2
if page.locator('#veil').is_hidden():click('in:service')
click('hotelWash');assert state()[4]['hygiene']==100
go('enterHome');go('room:4');spot('食盆');click('adopt')
if page.locator('#veil').is_hidden():click('in:service')
click('adoptPet:0')
assert state()[4]['pet']['type']=='猫'
print('hotel pet goods OK')
go('site:dine');click('in:service');click('meal:0')
go('site:bank');click('in:service');click('bankIn:100')
assert state()[4]['bank']==100
go('storyDeath:0')
go('policeHearing');go('courtHearing');go('enterJail')
page.reload();page.wait_for_timeout(200)
for n in range(5):
 for cmd in ['jailTask:0','jailTask:1','jailSafe','jailTask:1','jailTask:2']:go(cmd)
go('serve')
assert page.evaluate('S.crime')==0
assert not errors,errors
print('bank crime OK')
fresh()
go('enterHome');go('myCar');click('in:service');click('buyCar:1');click('startDrive')
page.keyboard.down('ArrowRight');page.wait_for_timeout(900);page.keyboard.up('ArrowRight')
page.keyboard.press('p');assert state()[4]['carX']>-690 and state()[4]['fuel']<80
parked=state()[4]['carX'];page.reload();page.wait_for_timeout(150)
assert state()[4]['carX']==parked
go('myCar');click('driveConfirm:0');click('driveGo:0')
page.locator('#wheel').wait_for(state='hidden',timeout=14000)
assert state()[4]['carX']==510 and state()[4]['driveCount']==2
print('drive OK')
assert not errors,errors

fresh()
click('enterHome')
for width,height in [(320,568),(390,844),(852,393),(1366,768)]:
 page.set_viewport_size({'width':width,'height':height})
 page.wait_for_timeout(150)
 canvas=page.locator('#roomCanvas').bounding_box()
 assert canvas['width']==width and canvas['height']==height
 assert page.locator('#roomTargets [aria-label="电视"]').is_visible()
 assert page.locator('#roomTargets [aria-label="电脑"]').is_visible()
 assert page.locator('#roomCanvas').evaluate('c=>c.getContext("2d").getImageData(c.width/2,c.height/2,1,1).data[3]===255')
assert not errors,errors
browser.close()
pw.stop()
