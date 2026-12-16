"""Build a standalone file with a C core, image atlas, scenery and UI."""
import base64,subprocess,pathlib,os,sys,re,json
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
if '--art' in sys.argv or not Path('sprites.png').exists():
    subprocess.run([sys.executable,'src/art.py'],check=True)
cc=os.environ.get('CC','zig').split()
exports=re.findall(r'^int (\w+)\(',Path('src/town.c').read_text(),re.M)
subprocess.run([*cc,'build-exe','src/town.c','-target','wasm32-freestanding','-fno-entry',*['--export='+x for x in exports],'-O','ReleaseSmall','-femit-bin=town.wasm'],check=True)
fields=[]
for s in re.findall(r'int (.*?);',Path('src/town.c').read_text().split('} Game;')[0]):
    for k,n in re.findall(r'(\w+)(?:\[(\d+)\])?',s):fields.append([k,int(n or 1)])
html=Path('src/page.html').read_text()
for key,file in [('SCRIPT','src/game.js'),('STYLE','src/style.css'),('ATLAS','atlas.json')]:
    html=html.replace('@'+key+'@',Path(file).read_text())
html=html.replace('</style>',Path('src/battle.css').read_text()+Path('src/multiplayer.css').read_text()+Path('src/town13.css').read_text()+Path('src/town14.css').read_text()+Path('src/quest15.css').read_text()+Path('src/p16.css').read_text()+Path('src/world17.css').read_text()+Path('src/mp19.css').read_text()+'</style>')
html=html.replace('// @DISTRICTS@',Path('src/districts.js').read_text())
for token,module in [('PIXELS','scene-art'),('INDOORS','indoors'),('DRIVING','driving'),('COMBAT','combat'),('ADVENTURE','adventure'),('LOADOUT','loadout'),('FRONTIER','frontier'),('MULTIPLAYER','multiplayer'),('TOWN13','town13'),('TOWN14','town14'),('QUEST15','quest15'),('P16','p16'),('WORLD17','world17'),('ADVENTURE_WORLD','adventure-world'),('GEAR_UI','gear-ui'),('STORY_DATA','story-data'),('STORY_ENGINE','story-engine')]:
    html=html.replace('// @'+token+'@',Path('src/'+module+'.js').read_text())
for k,file in [('WASM','town.wasm'),('MAP','ground.png'),('ART','sprites.png')]:
    html=html.replace('@'+k+'@',base64.b64encode(Path(file).read_bytes()).decode())
Path('public').mkdir(exist_ok=True)
Path('public/index.html').write_text(html.replace('@FIELDS@',json.dumps(fields)))
