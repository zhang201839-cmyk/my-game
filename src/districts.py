"""Expansion of the world atlas. Executed by art.py using the same palette."""
def sprite(n):
    x,y,w,h=coords[n]
    return atlas.crop((x,y,x+w,y+h))

# Timber windmill with a separate rotating sail
new(140,151)
for y in range(49,142):
    a=20+y//9
    box(70-a,y,2*a,1,ink)
    box(72-a,y,2*a-4,1,'d5a875')
    box(73-a,y,int(1.42*a),1,'ffebbd')
    if y%6==0:
        for xx in range(79-a,68+a,10):box(xx,y,6,2,'edc28c')
roof(31,22,78,31,red,33)
beam(25,87,90,6);fence(30,88,5)
window(63,62,15,16,False);door(70,140)
pot(38,145);pot(104,145)
save('mill')
new(14,72)
beam(1,0,4,72)
for y in range(2,52,5):
    rect(4,y,10,6,'964325','ffecbc')
    box(5,y+1,8,1,'fffde2')
save('sail')
# Barn
new(168,158)
rect(18,73,132,74,ink,'a53727')
for x in range(20,147,6):
    box(x,82,5,62,'cf4431');box(x,84,1,60,'f9864c')
roof(11,38,146,42,blue,24);gable(84,23,43,54,red)
window(74,51,20,19,False)
for x in [25,119]:window(x,98,24,27)
for x in [55,84]:
    rect(x,92,30,54,ink,'853729')
    for v in [-1,1]:line(x+3,119-22*v,x+27,119+22*v,'ffd890',4)
    for y in [94,140]:box(x+1,y,28,4,'fff2bd')
beam(51,85,67,6)
for u in (19,137):
    for j in range(3):
        v=144-j*10;rect(u,v,21,11,ink,'e79429');box(u+1,v+1,19,3,'ffd766')
        for q in [4,14]:box(u+q,v+1,2,9,wood)
save('barn')
# Police station
new(188,174)
wall(15,61,158,95)
roof(9,33,170,36,blue,23)
for x in [24,48,120,144]:
    window(x,76,16,19,False);window(x,117,16,23,False)
rect(9,100,170,10,ink,blue[1]);box(10,101,168,3,blue[4])
wall(70,58,48,98);gable(94,16,30,41,blue)
rect(67,72,55,23,ink,blue[1])
for x,letter in enumerate([0b111101111100100,0b111101101101111,0b100100100100111,0b111010010010111,0b111100100100111,0b111100110100111]):
    for j in range(15):
        if letter&(1<<(14-j)):box(71+8*x+j%3*2,76+j//3*3,2,3,white)
door(94,151);roof(65,96,58,10,blue,9)
for u in [58,128]:pot(u,157)
def badge(x,y):
    poly(ink,(x-11,y-9),(x,y-13),(x+11,y-9),(x+10,y+5),(x,y+14),(x-10,y+5))
    poly('ffac28',(x-9,y-7),(x,y-11),(x+9,y-7),(x+8,y+4),(x,y+11),(x-8,y+4))
    ring(x,y,7,7,'ffe369','345f9a')
    poly('ffe888',*[(x+round(sin(j*pi/5)*(7 if j%2==0 else 3)),y-round(cos(j*pi/5)*(7 if j%2==0 else 3))) for j in range(10)])
badge(94,50)
save('station')
new(32,32);badge(16,16);save('badge')
# Police car
new(70,37)
poly(ink,(4,24),(16,6),(46,6),(58,19),(68,19),(69,31),(1,31))
for u in [16,49]:ring(u,29,7,7,'29213a','4b4960');ring(u,29,4,4,ink,'cedad6')
poly('83d8e4',(11,18),(18,8),(30,8),(30,18))
poly('72c5df',(34,18),(34,8),(45,8),(54,18))
box(5,19,60,4,'fffce8');box(24,22,18,8,'f8faf4')
box(30,22,6,6,'3363a3');box(63,21,5,3,'ffd664');box(1,20,5,5,'fa4941')
rect(23,1,16,6,ink,'246aca');box(24,2,7,4,'e93b3b');box(25,2,5,1,'ffcab9')
save('patrol')
# Three homes
new(168,166)
wall(25,93,118,57);chimney(116,44);roof(11,45,146,48,teal,16)
for u in [35,113]:window(u,111,21,20)
gable(83,45,28,36,teal);window(76,62,14,19)
door(84,146);awning(57,96,6,('ee8331','ac4432'));pot(16,151);pot(151,151)
save('villa0')
new(178,190)
wall(19,80,140,92);roof(9,35,160,48,violet,28)
for u in [29,66,106,134]:window(u,90,15,20)
for u in [32,122]:window(u,135,24,22)
gable(86,22,37,52,violet);ring(86,58,11,11,ink,'68bbd5')
beam(85,48,3,20);beam(76,57,21,3)
roof(10,114,158,11,violet,9);door(89,168)
for u in [20,65,109,155]:beam(u,126,5,47)
pot(15,176);pot(161,176)
save('villa1')
new(206,211)
wall(29,80,148,112);roof(25,42,158,45,blue,20)
for u in [76,111]:window(u,97,18,25)
for u in (41,165):
    wall(u-21,64,42,131);roof(u-25,12,50,55,blue,23)
    box(u-1,0,2,14,ink);poly('ed4931',(u,0),(u+17,3),(u,7))
    for y in [82,119,155]:window(u-10,y,20,20)
roof(55,125,96,11,blue,13)
door(103,188)
for u in [68,131]:beam(u,140,6,54)
for u in [19,66,140,188]:pot(u,197)
save('villa2')
# Civilian characters
hairs+= [('2b2634','343042','5e5254'),('382238','503049','704960'),('492835','7d4731','cd7137')]
shirts+=[('284271','4a78b7'),('483d60','524271'),('0e745c','47967b')]
for i in [6,7,8]:
    for j in range(6):
        person(i,j>=3,[0,2,-2][j%3])
        if i==6:
            rect(7,6,27,9,'252137','354c83');rect(11,3,19,6,'252137','354c83')
            box(9,11,23,2,'ffcb4d');rect(10,13,21,4,'211c32','283553')
            ring(20,8,3,3,'e0922a','fff481');box(20,29,2,7,'18192a');box(13,30,3,3,'ffe079')
        if i==7:
            ring(20,11,12,9,'271f39','48415f')
            rect(6,12,29,6,'271f39','584b6d')
            if j<3:
                box(10,18,21,6,'281f33')
                for u in [14,24]:box(u,19,4,3,'fff4d8');box(u+1,19,2,3,'432739')
            for v in [30,34]:box(12,v,16,2,'e4cdb1')
            ring(32,31,6,7,'562734','bb703c');box(29,23,6,3,ink)
        if i==8:
            rect(10,1,21,12,ink,'a55731');rect(5,11,31,5,ink,'cb7435')
            box(11,8,19,3,'267961');box(15,29,10,3,'ff8b28')
        save(f'p{i}{j}')
for j in range(2):
    new(42,32)
    for x in (9,24):rect(x,21,5,10,'4c3641','815043')
    for x,y in [(7,15),(13,10),(22,9),(27,15),(24,20),(15,20),(9,19)]:oval(x,y,7,7,ink)
    for x,y in [(7,15),(13,10),(22,9),(27,15),(24,20),(15,20),(9,19)]:oval(x,y,6,6,'f5d79a')
    for x,y in [(7,13),(14,10),(22,9),(22,15),(13,17)]:oval(x,y,6,5,'fffde7')
    y=13+6*j
    ring(31,y,8,9,ink,'845145');oval(37,y,4,2,ink);oval(25,y,4,2,ink)
    oval(33,y,1,2,ink);dot(33,y-1,white);oval(34,y+5,4,2,'e4977d')
    for x in [27,31,35]:ring(x,y-7,4,3,'965d41','fff6da')
    ring(28,y+10,3,3,ink,'ffd93d')
    save('sheep'+str(j))
new(38,50)
ring(19,15,14,13,'60504b','b3a591');rect(5,14,29,29,'60504b','b3a591')
rect(1,42,36,7,'60504b','a59080')
for y in [16,21,26,31]:box(11,y,16,2,'706055')
blooms(24,44,10,3,13);save('stone')
# Small rolled map and key
new(32,32)
for x,y,c in [(2,7,'ffe099'),(11,4,'ffcf71'),(20,7,'fff0b2')]:
    rect(x,y,10,22,ink,c)
line(5,21,18,10,'58aa68',3);line(17,10,26,18,'4facc6',3)
ring(20,10,6,6,ink,'f45430');oval(20,10,2,2,'ffde74');poly('ed4428',(16,13),(24,13),(20,20))
save('scroll')
new(32,32)
line(6,26,21,11,ink,8);line(6,26,21,11,'ffce46',5)
ring(21,10,9,9,ink,'ffbe28');ring(21,10,4,4,ink,'ffecbf')
for j in [0,6]:rect(5+j,25-j,7,6,ink,'ffe363')
save('key')
# Replace the blank plot with a blueprint and a stack of lumber
new(166,160)
for u in [53,110]:beam(u,98,5,48)
rect(39,86,90,46,ink,wood);rect(43,90,82,38,light,'4776a1')
for u in range(47,124,6):box(u,91,1,35,'608baa')
for v in range(92,127,6):box(44,v,80,1,'608baa')
for u in [58,79,101]:box(u,102,2,18,'fff1bc')
for u,v,q in [(58,101,45),(58,118,45),(81,110,20)]:box(u,v,q,2,'fff1bc')
for x,y in [(20,139),(31,146),(15,130)]:
    rect(x,y,35,9,ink,'bc622d');box(x+2,y+1,30,2,'ffb25e');ring(x+32,y+4,4,4,ink,'ffcd7f')
bush(127,146,12);blooms(125,149,14,4,10)
save('plot')
# Two 1120-pixel districts meet the original town at the main road.
D=1120
town=Image.open('ground.png').convert('RGBA')
def setting(east):
    new(D,H)
    grad(0,0,D,135,'61c5ed','fff9bd')
    for i in range(23):
        x=r(0,D);y=r(9,74)
        for j in range(7):
            a=r(3,16);oval(x+r(-30,30),y-a//2,a,a*2//3,'fffce7')
        box(x-42,y+4,78,2,'fffcea')
    peaks=[(13,53),(116,84),(201,57),(280,77),(368,30),(450,69),(507,52),(568,81),(659,42),(707,63),(769,37),(840,74),(932,52),(1042,80),(1130,34)]
    for x in range(D):
        a,b=next((a,b) for a,b in zip(peaks,peaks[1:]) if a[0]<=x<b[0]) if x>=13 else peaks[:2]
        base=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
        top=int(base+wave(x*2.2,8)*5)
        for y in range(top,124):
            ridge=wave(x*1.4+y*.9,27)+.65*wave(x*4.5-y*3,59)
            t=.5+.22*ridge+.22*(1 if a[1]>b[1] else -1)
            c=mix('5794c0','b1d9e0',t)
            if y<64+ridge*7 and y-top<26+ridge*13:c=mix('a2cde3','fffee7',t+.18)
            dot(x,y,mix(c,'a9dfdc',((y-45)/87)**2))
        y=int(95+12*wave(x*.63,74))
        box(x,y,1,44,mix('5096a1','9ad3b7',.6+.33*wave(x,33)))
    for k in range(33):
        x=r(20,1100);y=r(65,93)
        for n in range(8):
            oval(x+r(-22,22),y+r(-1,1),r(6,20),r(1,4),'cde9df')
    if east:
        for x in range(0,D,8):
            h=r(12,55);w=r(8,23);y=121-h
            box(x,y,w,h,'789cb3');box(x+1,y+1,w-4,h,'aad0d1')
            for v in range(y+3,120,5):box(x+2,v,w-6,2,pick(['679bb0','ffedbe']))
        horizon(124,'468c78','79b36b','bed973')
    for k in range(3):
        for x in range(D):
            y=round(113+23*k+9*wave(x*.22,k*5)+13*sin(.015*x+k))
            box(x,y,1,400,['61b87a','85c955','b7dd5b'][k])
            box(x,y,1,r(2,6),['a4de95','c3e875','ecf477'][k])
    if not east:
        for x in range(D):
            v=round(105+7*wave(.48*x,43))
            for y in range(v,135):
                dot(x,y,mix('468e61','8fce64',.55+.28*wave(.9*x+.63*y,3)))
        for x in range(0,D,4):
            y=int(111+7*wave(.5*x,43));h=r(4,14)
            poly(pick(['367d67','529969','448e64']),(x-3,y),(x,y-h),(x+3,y))
    for i in range(4600):
        x=r(0,D);y=r(140,489)
        for j in range(4):
            u=x+r(-12,12);v=y+r(-3,3)
            box(u,v,r(2,11),1,pick(['a5d749','cfe761','91c84e','e1ef76']))
        if i%3==0:
            for a in [-1,0,1]:
                line(x+a,y,x+a*2,y-r(1,4),'7bb948')
    for i in range(106):blooms(r(0,D),r(158,438),r(6,18),r(3,6),r(5,17))
    for x in range(0,D,13):
        if east or x<140 or x>750:bush(x,149+r(-5,7),r(8,14))
    for x in range(D):
        y=round(266+3*sin(x/60))
        a=20+int(3*wave(x*.45))
        for q,c in [(4,'99bf4b'),(2,'dba451'),(1,'f4c670'),(-1,'ffda8b')]:
            box(x,y-a-q,1,2*(a+q),c)
        for i in range(4):box(x,y+r(-16,16),r(1,4),1,pick(['f7c678','ffedaa']))
        if x%13==0:
            v=r(y-14,y+14);oval(x,v,4,2,'eeb76c');oval(x,v-1,4,1,'ffeda8')
    for x in ([170,404,637,880] if east else [305,899]):
        for v in range(176,255):
            w=16+r(-2,2);box(x-w,v,2*w,1,'ffda8b')
            box(x+r(-15,15),v,r(1,5),1,pick(['f4bf66','ffe8b0']))
        shadow(x,219,72,9)
    for x in range(0,D,30):bush(x,r(426,458),r(14,26))
setting(False)
# distant pasture and a winding ribbon of wildflowers
for x in range(40,1090,116):
    u=x+r(-29,29);v=r(113,132)
    box(u-10,v,21,8,'ffebad');poly('d95b32',(u-13,v),(u-6,v-7),(u+5,v-7),(u+13,v))
    box(u,v+1,4,7,'86553a');box(u-7,v+2,3,3,'75989f')
    box(u+5,v-9,3,5,'b97353')
    for xx in [u-12,u+13]:oval(xx,v+6,5,4,'4b9e44')
    for j in range(20):box(u+r(-28,28),v+r(8,13),r(1,5),1,pick(['d6ef6b','a5d142','6caf46']))
for x in range(370,800,4):
    y=135+round(11*sin(x/60))
    oval(x,y,13,2,'e3e553')
    for j in range(8):box(x+r(-7,7),y+r(-4,4),2,1,pick(['fff6bc','f6ac21','fff427']))
for x in (18,65,171,812,999,1060,1096):tree(x,r(147,168),r(70,100)/100)
for x,n in [(15,13),(385,25),(972,8)]:fence(x,171,n)
for x,y in [(69,224),(117,342),(774,350),(1038,225),(957,319)]:
    tree(x,y,1.01,rose if x==774 else jade,True)
    blooms(x,y+3,34,6,21)
for x in range(164,320,2):
    for y in range(300,370,3):
        v=y+r(-3,3);line(x,v,x+1,v-10,'bd7f23');box(x-1,v-12,3,7,pick(['ffd536','f5a91c','ffea6c']))
        box(x,v-12,2,2,'fff2a2')
fence(160,367,10)
for a in [360,32,988]:sign(a,239)
for x,y in [(146,341),(316,338),(710,337),(736,340),(813,224),(134,187)]:
    ring(x,y,12,12,wood,'e99927');ring(x,y,9,9,'fff090','f4b330')
    ring(x,y,5,5,'ffe074','f3a72b');oval(x,y,2,2,'b87428')
    blooms(x,y+12,14,3,7)
for x in (366,557,781):
    blooms(x,192,22,4,24)
# Glacial lake
for y in range(310,431):
    a=int(165*math.sqrt(1-((y-370)/61)**2)+5*wave(y*.8,6))
    for k,c in [(6,'8aba47'),(4,'55944a'),(2,'bf904c'),(0,'b1fed2'),(-5,'5dddbf'),(-14,'36c8c5'),(-24,'2aa6c9')]:
        box(531-a-k,y,2*a+2*k,1,c)
    if a>20:
        for j in range(8):box(531+r(-a+8,a-8),y,r(3,11),1,pick(['43c9d4','8eebe2','28b6ca']))
for u in [425,451,470,642,666]:
    v=r(341,381)
    ring(u,v,8,3,'278672','80ca39');flower(u,v,2)
for x in range(506,562,11):
    rect(x,307,10,43,ink,'d18c44');box(x+1,308,3,39,'f1b361')
for u in [506,559]:
    for y in [318,350]:rect(u-4,y-14,8,17,ink,wood);oval(u,y-14,4,2,'ffdd85')
for x in range(0,D,31):
    if x<347 or x>697:tree(x,r(461,514),r(89,132)/100)
for x in range(151,1105,65):
    if abs(x-518)>155:blooms(x,391,29,8,28)
west=im
setting(True)
for x in (12,42,64,272,309,516,751,788,985,1035,1098):
    tree(x,r(154,197),r(87,119)/100,rose if x in (64,309,516,985) else jade)
for x in [170,404,637,880]:
    for s in [-1,1]:
        u=x+s*78
        bush(u,221,13);blooms(u,228,18,4,12)
        if s<0:lamp(u-8,242)
for x in [997,1058]:tree(x,231,1.0,green)
for x,n in [(33,6),(232,9),(450,9),(670,9),(958,6)]:fence(x,235,n)
# Promenade and harbour
for x in range(0,D,15):
    rect(x,309,15,57,'764435','b97441')
    for y in range(310,364,6):rect(x+1,y,13,6,wood,pick(['f0aa61','e39953','e69f55']))
    box(x,362,15,7,'8b4731')
grad(0,369,D,121,'44dbd7','1970af')
for j in range(2380):
    x=r(0,D);y=r(368,489)
    box(x,y,r(2,18),1,pick(['7ae6ee','3ab7d3','369dcc','60d4df']))
for x in range(0,D,64):
    beam(x,338,67,5);beam(x,347,67,4)
    rect(x,331,8,30,ink,wood);box(x+1,332,6,3,light)
    if x%192==0:lamp(x+4,359)
for x in [46,158,352,519,710,820,979]:
    y=r(407,463)
    oval(x,y+2,35,5,'2778ac');poly(ink,(x-36,y-14),(x+34,y-14),(x+22,y),(x-21,y))
    poly('cb5935',(x-32,y-12),(x+31,y-12),(x+21,y-2),(x-19,y-2))
    box(x-31,y-12,61,3,'ffda9b');box(x-1,y-67,3,54,ink)
    poly(white,(x+3,y-64),(x+27,y-18),(x+3,y-18))
    poly(pick(['ff9a42','dc5342','79d3d1']),(x-4,y-56),(x-4,y-18),(x-27,y-18))
for u in [15,269,512,752,1063]:
    tree(u,359,.91,rose if u in [269,752] else green)
    blooms(u,363,23,5,17)
east=im
# soften joins with continuous groves
new(2*D+W,H)
stamp(west,0,0);stamp(town,D,0);stamp(east,D+W,0)
for u in (D,D+W):
    tree(u,187,1.32,jade);bush(u,205,22);blooms(u,208,31,7,18)
    tree(u,405,1.35,jade)
# Village bunting and planters
for lo,hi,base in [(D+562,D+659,137),(D+784,D+844,135),(D+W+242,D+W+356,164),(D+W+457,D+W+593,165),(D+W+687,D+W+802,158)]:
    def cord(x):return base+round(11*sin(pi*(x-lo)/(hi-lo)))
    for x in range(lo,hi):box(x,cord(x),1,2,'693333')
    for x in range(lo+7,hi-6,11):
        v=cord(x)
        poly(pick(['e8462e','ffa62c','fff3b9','55d0c3']),(x-5,v),(x+4,v),(x,v+11))
        line(x-3,v+2,x+3,v+2,'fff7bd')
for x in [D+630,D+803,D+976,D+W+620,D+W+850]:
    blooms(x,236,10,4,13)
im.convert('RGB').save('ground.png')
