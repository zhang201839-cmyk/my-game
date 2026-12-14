"""Original pixel scenery and sprites for Qingchuan. No external assets."""
from PIL import Image, ImageDraw,ImageColor
import random as rng, math, json, os
from math import sin,cos,pi
from functools import lru_cache
rng.seed(210)
r=rng.randint
pick=rng.choice
@lru_cache(None)
def color(c):
    if type(c)!=str:return c
    return ImageColor.getrgb('#'+c)
def mix(a,b,t):
    return tuple(round(i+(j-i)*min(1,max(0,t))) for i,j in zip(color(a),color(b)))
def use(img):
    global im,d
    im=img;d=ImageDraw.Draw(img)
def new(w,h):
    use(Image.new('RGBA',(w,h)))
def box(x,y,w,h,c):
    if w>0 and h>0:d.rectangle((x,y,x+w-1,y+h-1),color(c))
def dot(x,y,c):d.point((x,y),color(c))
def oval(x,y,a,b,c):
    d.ellipse((x-a,y-b,x+a,y+b),color(c))
def line(x,y,u,v,c,w=1):
    d.line((x,y,u,v),color(c),w)
def poly(c,*pts):d.polygon(pts,color(c))
def ring(x,y,a,b,c,t):
    oval(x,y,a,b,c);oval(x,y,a-1,b-1,t)
def rect(x,y,w,h,c,t):
    box(x,y,w,h,c);box(x+1,y+1,w-2,h-2,t)
def grad(x,y,w,h,a,b):
    for i in range(h):box(x,y+i,w,1,mix(a,b,i/h))
def wave(x,seed=0):
    return sum(sin(x*f+seed*i*7+.2*i)*(.55**i) for i,f in enumerate([.023,.045,.092,.2,.4,.8,1.5]))
def stamp(o,x,y,flip=False):
    im.alpha_composite(o.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else o,(int(x),int(y)))
def scatter(x,y,a,b):
    t=rng.random()*pi*2;u=rng.random()**.5
    return round(x+cos(t)*u*a),round(y+sin(t)*u*b)
W=1560
H=490
ink='52323a';wood='925039';light='ffcd78';white='fff4d2'
# sky, cloud banks, foothills and faraway buildings
new(W,H)
grad(0,0,W,106,'61c5ed','fff5bc')
for j in range(44):
    x=r(0,W);y=r(6,77);a=r(5,19)
    for i in range(7):
        u=x+r(-a*2,a*2);b=r(2,a)
        oval(u,y-b//2,b,b*2//3,'fffde1');box(u-b,y,b*2,2,'fffde1')
    box(x-a*3,y+3,a*6,2,'fffce2')
    box(x-a*3-9,y+6,a*4,1,'fffce2')
for j,(a,b) in enumerate([('7cbdd1','caf0d5'),('58aab7','b0e4b7'),('41979c','a3d688')]):
    for x in range(W):
        y=round(65+j*13+wave(x*.6,j+1)*(18-3*j)+9*cos(x*.032+1))
        for k in range(y,132):
            t=(k-y)/44+.18*wave((x+k*.65)*2,j)
            dot(x,k,mix(a,b,t))
for i in range(155):
    x=r(0,W);y=r(91,115);a=r(3,10);b=r(5,12)
    box(x-a,y,a*2,b,pick(['ffe6ab','ffd998','fff1c6']))
    box(x,y,a,b,'dca37d')
    for u in range(x-a+2,x+a-1,4):box(u,y+1,2,3,'6f8681')
    poly(pick(['d27655','719996','e88f56']),(x-a-2,y),(x-a+2,y-b//2),(x+a-3,y-b//2),(x+a+2,y))
    if i%4==0:box(x+2,y-b//2-3,2,4,'a46953')
def horizon(y0,a,b,c):
    for x in range(-5,W,3):
        y=y0+int(wave(x*1.6,y0)*6)+r(-4,3)
        s=r(3,9)
        oval(x,y,s,s,a);box(x-s,y,s*2,35,a)
        oval(x-1,y-3,s-1,s-3,b)
        for i in range(7):
            u,v=scatter(x-2,y-5,s,4);box(u,v,r(1,3),2,c)
horizon(111,'488e6e','7fbc72','bddc78')
horizon(129,'32795f','5caa55','99ca50')
# textured meadow
for y in range(134,H):
    box(0,y,W,1,mix('80bc49','c3df60',(y-134)/60))
    for j in range(0,W,12):
        t=wave(j*.59+y*.21,12)+wave(y*2.3+j*.18,25)
        box(j+r(-10,4),y,r(5,26),1,mix('7ec34c','d6e961',.51+t*.19))
for i in range(4600):
    x=r(0,W);y=r(143,H)
    for j in range(r(1,6)):
        u=x+r(-10,10);v=y+r(-4,4)
        box(u,v,r(1,4),1,pick(['9bcc48','dfee6d','e2ee77','8bbe43']))
    if i%3==0:
        for k in [-1,0,1]:
            h=r(1,3);line(x+k,y,x+2*k,y-h,pick(['78b846','8ec144','6cab4e']))
            dot(x+k*2,y-h-1,'f3f689')
def shadow(x,y,a,b):
    oval(x,y,a,b,'91be46');oval(x-2,y-1,a-3,b-1,'74ac44')
def flower(x,y,j):
    box(x,y-3,1,4,'50973a');box(x-2,y-1,4,1,'549f3d')
    box(x-1,y-4,3,2,['e45c45','e99836','f2789b','ffbd49','9074d0'][j]);box(x-1,y-5,2,2,['ff9685','fff8e3','ffbad7','ffeb5e','e3b1fa'][j])
    dot(x+1,y-4,'fff694')
def blooms(x,y,a,b,n):
    j=r(0,4)
    for u,v in sorted([scatter(x,y,a,b) for _ in range(n)],key=lambda p:p[1]):flower(u,v,pick([j,j,1,3]))
for i in range(170):blooms(r(0,W),r(158,465),r(4,18),r(3,9),r(4,16))
# footpaths
paths=[]
def path(x,y,a,b):paths.append((x,y,a,b))
for x in range(0,W,3):
    path(x,int(266+5*sin(x/64)),12,21+int(3*wave(x*.5)))
    path(x,194,8,10)
for x,yt,yb,w in [(510,194,260,16),(906,194,263,20),(720,176,495,25),(567,263,326,9),(1190,198,261,12),(1390,198,263,12),(108,198,266,13),(303,198,265,13)]:
    for y in range(yt,yb,2):path(int(x+(sin(y/24)*3 if x!=720 else 9*sin((y-260)/44))),y,w+int(wave(y)),9)
for k,c in [(3,'a6c64b'),(2,'dfa653'),(1,'f3c477'),(0,'ffda8b')]:
    for x,y,a,b in paths:oval(x,y,a+k,b+k,c)
def river(y):return int(1059+31*cos(y/55+1)+10*sin(y/24)-max(0,y-270)*.94)
def width(y):return int(21+max(0,y-120)*.14+3*sin(y/11))
for y in range(109,H):
    x=river(y);a=width(y)
    for k,c in [(9,'95c245'),(6,'72af42'),(4,'528d3c'),(2,'a56d3a'),(0,'cf9445'),(-2,'82593a'),(-3,'cfffa5'),(-4,'6be1bc'),(-7,'40c8c8'),(-11,'2fb7cd'),(-17,'25a9c7')]:
        box(x-a-k,y,(a+k)*2,1,c)
    for _ in range(4):
        box(x+r(-a+5,a-8),y,r(2,10),1,pick(['33bdd0','57d5d4','25a9c7','70dfcf']))
    if y%6==0:
        u=x+pick([-1,1])*(a+r(2,9));oval(u,y,3,2,'759459');box(u-2,y-1,4,1,'c3d488')
for i in range(27000):
    x=r(0,W-1);y=r(175,H-1)
    if im.getpixel((x,y))[:3]==color('ffda8b'):
        if r(1,8)==1:
            a=r(2,5);oval(x,y,a,2,'ebba6e');oval(x,y-1,a,1,'ffe9a9')
        else:box(x,y,r(1,3),1,pick(['f5c379','ffe695','ffea9f']))
# foliage made up of shaded clusters
green=['214f43','266243','337e39','51a434','80c52e','b0dd39','dbed5a']
jade=['204845','215b42','23764b','349749','69bc39','99d835','d6eb5d']
rose=['864053','b95466','d96680','ed8396','ff9eae','ffc4bf','ffe9d5']
def clump(x,y,a,b,p,k=0):
    oval(x,y,a,b,p[k]);oval(x-1,y-2,a-1,b-1,p[k+1])
    for i in range(max(7,a*b//7)):
        u,v=scatter(x,y,a,b)
        t=min(6,max(0,k+1+round(((y-v)/b+(x-u)/a*.4)*1.6+r(-1,1))))
        s=r(2,4)
        oval(u,v,s,s-1,p[t])
        box(u-2,v-s+1,3,2,p[min(6,t+1)])
        box(u+2,v-s,2,1,p[min(6,t+1)])
def bush(x,y,a,p=None):
    p=p or pick([green,jade]);shadow(x,y,a+3,4)
    clump(x,y-a//2,a,a*2//3,p,1)
    clump(x-2,y-a,a*2//3,a//2,p,3)
def tree(x,y,s=1,p=None,fruit=False):
    p=p or pick([green,jade])
    a=int(31*s);h=int(51*s);w=int(6*s)
    shadow(x+7,y,a,7)
    for i in [-1,1]:
        line(x,y-15,x+i*int(16*s),y-h+5,ink,w)
        line(x-1,y-15,x+i*int(16*s)-1,y-h+4,'965236',w-3)
        line(x,y-7,x+i*w*2,y,ink,4)
    box(x-w,y-h,w*2,h,ink)
    box(x-w+2,y-h,w,h,'a4613b');box(x-w+2,y-17,2,14,'d88d42')
    line(x-w+3,y-8,x-w*2,y-1,'af6934',2)
    for j,(dx,dy,t) in enumerate([(.15,.28,0),(-.55,.16,0),(.68,0,0),(-.66,-.34,2),(.36,-.56,1),(-.06,-.92,3),(-.1,-.14,2)]):
        clump(x+round(dx*a),y-h+round(dy*a),round(a*.62),round(a*.52),p,t)
    if fruit:
        for i in range(13):
            u,v=scatter(x,y-h-2,a,a)
            ring(u,v,3,3,'994629','ed4932');box(u-1,v-2,2,2,'ffab52');box(u,v-4,3,1,'536e21')
    if p==rose:
        for i in range(60):
            u,v=scatter(x,y+1,a+8,9);box(u,v,2,1,pick(rose[4:]))
for x in range(0,W,18):
    if abs(x-1046)>50:bush(x,r(142,154),r(9,18))
for x in [10,40,191,229,362,397,426,584,617,815,850,988,1104,1140,1280,1310,1470,1510]:
    tree(x,r(144,163),r(73,111)/100,rose if x in [397,850,1140,191] else None)
def fence(x,y,n):
    for k in [0,7]:
        rect(x,y-13+k,n*16,6,'79442e','cf8240');box(x,y-12+k,n*16,1,'ffcb6d')
    for j in range(n+1):
        u=x+16*j
        rect(u-3,y-17,7,19,'78432e','d58b47');box(u-2,y-17,2,16,'ffc866');box(u-2,y-17,5,2,'ffdf8e');box(u-1,y-11,2,2,'995634')
for x,y,n in [(405,232,5),(539,232,4),(816,226,3),(948,231,3),(612,171,4),(761,171,4),(757,328,4),(352,333,4),(1130,328,6),(1250,218,6),(183,222,4)]:
    fence(x,y,n)
for x,y,s in [(374,222,115),(416,204,89),(595,216,92),(798,211,85),(987,213,107),(1118,206,88),(1280,224,115),(198,217,93),(29,241,95),(390,360,131),(826,367,122),(1182,369,124),(259,350,108),(1446,338,107)]:
    tree(x,y,s/100,rose if x in [595,987,390,826,1280,29] else jade,x in [374,798,1182,198])
    for j in [-24,19]:bush(x+j,y+4,r(9,16))
    blooms(x,y+9,29,6,22)
for x in [42,200,347,431,602,784,960,1136,1280,1476]:
    bush(x,238,12);blooms(x,240,18,4,13)
# bridge
bx=river(265)
for j in range(-73,74):
    u=bx+j;v=round(247+10*(j/73)**2)
    box(u,v,1,49,'553837');box(u,v,1,44,'9c5731')
    box(u,v,1,39,['8f5132','ffd483','efaa55','eaa453','eeac57','dc9648','ca783a'][j%7])
    for k in range(3):box(u,v+r(0,35),1,3,pick(['ffd071','bc7039']))
    for k in [-9,30]:
        box(u,v+k,1,6,'663931');box(u,v+k+1,1,3,'e38a3f');dot(u,v+k,'ffd66f')
    if j%18==0:
        for k in [-14,25]:
            rect(u-3,v+k,7,19,ink,'b46537');rect(u-4,v+k,9,5,ink,'ffcc69');box(u-2,v+k+5,2,11,'f8a448')
# foreground vegetation
for x in range(0,W,17):
    if abs(x-720)>56 and abs(x-river(420))>100:bush(x,r(399,426),r(13,24))
for x in range(0,W,43):
    if abs(x-720)>69 and abs(x-river(450))>77:tree(x,r(457,505),r(92,164)/100,pick([green,jade,jade,rose]))
for x in [510,903,720,108,300,1190,1390]:
    y=218 if x!=720 else 180
    shadow(x+3,y-1,65,8)
# fenced garden
for x,y,n in [(442,316,7),(581,316,2),(442,379,6),(567,379,3)]:
    fence(x,y,n)
for u in (442,613):
    for y in range(322,368,9):rect(u-3,y-12,6,18,wood,light)
    blooms(u,371,9,4,11)
for u in range(455,610,19):
    for v in (319,335,351):
        oval(u+3,v+3,10,8,'986037');oval(u+3,v+1,10,7,'c17b3e')
        for k in range(14):
            x,y=scatter(u+3,v+2,9,6);box(x,y,2,1,pick(['995536','ab6839','ea9d54']))
# lamps, mailbox, signboards
def lamp(x,y):
    shadow(x,y,8,3);rect(x-2,y-40,5,40,ink,'986744');rect(x-4,y-6,9,7,ink,'946548')
    rect(x-5,y-43,11,14,ink,'f49c3b');box(x-3,y-41,7,9,'fff1a1')
    box(x,y-41,1,9,'cd8044');poly(ink,(x-7,y-42),(x,y-50),(x+7,y-42));box(x-1,y-51,3,4,ink)
lamps=[(635,230),(806,235),(990,250),(1135,253),(662,317),(219,245),(1290,311)]
for p in lamps:lamp(*p)
def sign(x,y):
    shadow(x,y,10,3);rect(x-3,y-20,7,20,ink,'c67b3b')
    rect(x-13,y-25,27,15,ink,'d68840');box(x-12,y-24,25,2,'ffe28b');box(x-9,y-18,17,1,'a35635')
    box(x-8,y-19,14,3,'fff2ad')
    poly('fff2ad',(x+4,y-22),(x+10,y-18),(x+4,y-14))
for x,y in [(353,250),(969,306),(631,338),(1320,245)]:sign(x,y)
rect(550,214,6,24,ink,'d48940');rect(543,211,19,14,ink,'dc4036');box(545,212,15,2,'ff8551');box(547,216,11,3,ink);box(562,205,2,14,ink);box(564,205,6,5,'fb4b26')
im.convert('RGB').save('ground.png')
# Sprite atlas
atlas=Image.new('RGBA',(1024,2048))
coords={}
ax=ay=row=0
def save(name):
    global ax,ay,row
    w,h=im.size
    if ax+w>=1024:ax=0;ay+=row+2;row=0
    coords[name]=[ax,ay,w,h]
    atlas.alpha_composite(im,(ax,ay));row=max(row,h);ax+=w+2
red=['713230','a33e2d','ca492e','e8612b','ff9040','ffbd59']
blue=['293349','32416a','3d5d86','4784a2','69adbf','afdedd']
teal=['214344','265557','24716a','28977c','47c691','a7ebb3']
violet=['432d54','673868','874888','aa5a99','ea7c9c','ffbbaf']
def wall(x,y,w,h):
    rect(x,y,w,h,ink,'ffc775');box(x+3,y+2,w-6,h-8,'ffe5a0');box(x+3,y+2,w-6,7,'d28d59')
    for i in range(w*h//80):
        box(x+r(4,w-9),y+r(4,h-7),r(2,5),2,pick(['f4be77','ffd58a','fff1b1']))
    for a in [x+1,x+w-6]:beam(a,y,5,h)
    beam(x,y+h-6,w,6)
def beam(x,y,w,h):
    rect(x,y,w,h,ink,'ab5e37')
    if h>w:box(x+1,y+1,1,h-2,'f9a750')
    else:box(x+1,y+1,w-2,1,'ffb956')
def roof(x,y,w,h,p=red,s=19):
    for i in range(h):
        q=int((1-i/h)*s)
        a=x+q;b=w-2*q
        box(a-2,y+i,b+4,1,ink)
        box(a,y+i,b,1,p[[1,4,3,3,2,2][i%6]])
        for j in range(0,w//9+1):
            u=round(x+w/2+(j-w//18)*9*b/w)+(i//6%2)*3
            if a+1<u<a+b-2:
                dot(u,y+i,p[1]);dot(u+1,y+i,p[4 if i%6!=0 else 1])
        box(a,y+i,2,1,p[5]);box(a+int(b*.86),y+i,int(b*.14),1,p[1] if i%6==0 else p[2])
    rect(x+s-3,y-3,w-2*s+6,6,ink,p[3]);box(x+s-2,y-2,w-2*s+4,2,p[5])
    beam(x-2,y+h,w+4,6);box(x-1,y+h+5,w+2,2,ink)
def gable(x,y,a,h,p=red):
    for i in range(h):
        w=int(i*a/h)
        box(x-w-3,y+i,w*2+7,1,ink)
        box(x-w,y+i,w*2+1,1,'ffda83')
        if w>=6:box(x-w+5,y+i,w*2-9,1,'fff1b2')
        for u in [x-w-2,x+w-3]:
            box(u,y+i,6,1,p[2]);box(u,y+i,2,1,p[5]);dot(u+5,y+i,ink)
    box(x-3,y-2,7,4,ink);box(x-2,y-1,5,3,p[4])
def window(x,y,w=16,h=18,flowers=True):
    rect(x-2,y-2,w+4,h+5,ink,'b56231');rect(x,y,w,h,ink,'38556d')
    grad(x+1,y+2,w-2,h-3,'437496','9de1d9')
    for j in [3,7]:line(x+2,y+j+4,x+6,y+j,'b8f6e6',2)
    box(x+w//2-1,y,2,h,'733934');box(x,y+h//2,w,2,'713834')
    rect(x-4,y+h,w+8,4,ink,'ffb059')
    if flowers:
        rect(x-2,y+h+3,w+4,5,ink,wood)
        for i in range(x-2,x+w+4,3):
            oval(i,y+h+1,3,3,'4a822f');oval(i-1,y+h,2,2,'9ebd27')
            flower(i,y+h+1,pick([0,0,1,2]))
def door(x,y):
    ring(x,y-20,13,13,ink,'a0522b')
    rect(x-13,y-21,27,22,ink,'72392b');box(x-11,y-22,23,22,'b66230')
    for u in range(x-10,x+11,5):box(u,y-20,1,20,'843928');box(u+1,y-20,1,20,'e78a37')
    window(x-7,y-26,14,10,False);ring(x+7,y-7,2,2,ink,'ffdc56')
    rect(x-17,y,35,4,ink,'e3a260');rect(x-20,y+3,41,4,ink,'ffd485')
def chimney(x,y):
    rect(x,y,14,24,ink,'a55036')
    for j in range(4):
        for k in range(2):box(x+1+k*6,y+2+j*5,5,4,'e68c4c' if not k else 'bb623d')
    rect(x-2,y-2,18,7,ink,'da6b3d');box(x-1,y-1,16,2,light)
def awning(x,y,n,c):
    for i in range(n):
        a=x+9*i
        ca,cb=('fff5cb','ffd597') if i%2 else c
        box(a,y,9,17,ink);box(a,y+1,9,13,ca)
        oval(a+4,y+15,5,5,ink);oval(a+4,y+15,4,4,cb);box(a,y+13,9,3,ca)
        box(a,y+1,9,2,cb)
def pot(x,y):
    rect(x-6,y-9,13,10,ink,'ca5832');rect(x-8,y-12,17,5,ink,'ff9750')
    clump(x,y-15,7,6,green,2);blooms(x,y-13,6,3,8)
def cottage(p,lv):
    new(166,160)
    if lv>=2:
        wall(17,84,132,63);roof(10,64,146,25,p,14)
        for u in [20,128]:window(u,106,17,22)
    wall(30,93,106,54);chimney(109,47-lv*4)
    roof(20,54-lv*2,126,39+lv*2,p,19)
    if lv>=1:
        gable(49,56,16,24,p);window(43,67,12,12,False)
    gable(83,43-lv*4,31,43+lv*4,p)
    beam(81,53-lv*4,5,12+lv*4)
    window(75,66,16,17)
    roof(54,90,58,10,p,7)
    for u in [40,107]:window(u,110,19,21)
    door(83,143);pot(27,147);pot(139,147)
    for u in [60,103]:
        rect(u-3,110,7,11,ink,'ff992e');box(u-1,112,3,6,'fff198')
    for x,y in [(32,98),(38,101),(31,107),(131,102),(125,99)]:
        clump(x,y,5,4,jade,2)
for i,p in enumerate([red,teal,blue,violet]):
    for j in range(3):
        cottage(p,j);save(f'home{i}{j}')
new(166,160)
wall(23,78,119,69);roof(12,46,140,34,teal,19)
for u in [33,111]:window(u,101,20,30,False)
door(83,143)
awning(15,85,15,('f85734','c43229'))
rect(55,54,56,29,ink,'934424');rect(57,56,52,25,'ffbd54','fff0b4')
for u in [68,84,100]:
    ring(u,70,6,6,'8e3831','ef492d');box(u-4,67,3,3,'ffb952');oval(u+2,63,3,1,'619f2c')
for x in [9,31,112,134]:
    y=r(133,141)
    rect(x,y-6,22,16,ink,'a05836')
    for k in range(3):
        for l in range(4):
            u=x+l*5+3;v=y-k*3
            ring(u,v,3,3,wood,pick(['ffc124','ec4733'] if x<32 else ['98dc35','61ad34']))
            dot(u-1,v-1,white)
    for j in [0,5]:rect(x,y+j,22,5,ink,'e1994a')
save('shop')
# clock hall
new(166,160)
wall(15,102,136,45);roof(9,73,148,28,blue)
for u in [24,44,106,126]:window(u,114,13,20)
wall(58,56,50,90);roof(53,15,60,42,blue,26)
beam(52,98,62,6);door(83,143)
for i,c in enumerate([ink,'e78736','ffdc77',ink,'fff2b8']):oval(83,80,18-i,18-i,c)
for i in range(12):oval(round(83+12*sin(pi*i/6)),round(80-12*cos(pi*i/6)),1,1,wood)
line(83,80,83,71,ink,2);line(83,80,91,84,ink,2)
box(82,0,2,14,ink);poly('ef4836',(84,0),(99,4),(84,8));box(84,1,5,2,'ff9063')
pot(57,148);pot(110,148)
save('hall')
for j in range(3):
    new(166,160)
    if j==0:
        wall(26,45,113,102);roof(21,25,123,21,blue,11)
        for x in range(35,130,20):
            for y in [58,85]:window(x,y,15,17,False)
        beam(20,109,126,6);door(83,143)
        for x in [35,110]:window(x,119,20,15)
    elif j==1:
        wall(22,78,122,69);chimney(118,34);roof(13,44,140,35,red)
        gable(83,36,32,40,red);window(75,53,16,16,False)
        for x in [33,109]:window(x,108,23,21)
        door(83,143);awning(20,85,14,('358e65','1c6a5a'))
        for x in [23,143]:
            ring(x,115,8,12,ink,'f13928');box(x-2,105,3,19,'ff9435')
    else:
        wall(22,77,122,70);roof(13,45,140,33,violet,12);door(83,143)
        rect(17,65,132,40,ink,'f278aa');rect(20,68,126,34,'fff1aa','492b5c')
        for u in [36,115]:window(u,115,16,20)
        for n,g in enumerate(['10001100101010011000110010101010001','11111001000010000100001000010000100','10001100011000110001100010101000100']):
            for i,v in enumerate(g):
                if v=='1':box(54+n*21+i%5*4,71+i//5*4,4,4,'fff098')
        for u in [32,122]:
            oval(u,91,6,4,'f780b9');box(u+4,76,3,16,'f780b9');box(u+5,76,6,4,'f780b9')
    pot(23,148);pot(141,148);save('biz'+str(j))
new(166,160)
for x in [26,140]:beam(x,105,5,42)
for y in [108,122]:beam(21,y,129,14)
for x in [23,135]:box(x,107,10,5,'ffdc80')
for x in [20,146]:bush(x,150,8)
save('plot')
# villagers, front and rear walking frames
hairs=[('532e28','86412a','ba6631'),('583037','9e4230','df7141'),('30273b','453854','735777'),('6f392a','b96130','fcaa46'),('29283d','344560','477790'),('523a44','8c7373','d9b6a1')]
shirts=[('3863a2','579ed1'),('df4056','ff7386'),('3974aa','6fb4d7'),('278259','56c979'),('8450a2','c483dc'),('924534','cd7742')]
def person(i,back,walk):
    new(40,44)
    h,m,l=hairs[i];a,b=shirts[i];skin='ffcf91';blush='f48a64'
    if i in [1,2,3]:ring(20,21,13,14,h,m)
    for j,u in enumerate([13,21]):
        y=37+(walk*(1 if j else -1))
        rect(u,y-3,7,8,ink,'734031');box(u+1,y+2,5,2,'b05830');box(u+1,y,5,2,'34446b')
    rect(11,25,18,13,ink,a);box(12,29,16,4,b)
    for u in [8,26]:
        rect(u,27,6,9,ink,'fff1b4');rect(u,32,6,5,ink,skin)
    if i==0:
        for u in [14,23]:box(u,28,3,6,a);dot(u+1,32,'ffe476')
        box(14,33,12,3,a);box(13,28,14,2,'d43227');box(15,30,8,1,'ff5230')
        if back:rect(13,28,14,10,ink,'b3622a');box(14,30,12,3,light)
    elif i<4:
        rect(10,34,20,5,ink,b);box(12,36,16,2,'fff0c8');box(18,29,4,6,'fff1c0')
    ring(20,16,13,12,h,m)
    for u in [7,29]:rect(u,20,5,6,h,'f8a06e')
    if not back:
        rect(10,15,21,13,h,'ed9055');box(12,24,17,5,h);box(13,25,15,3,skin)
        box(11,17,19,9,skin)
        for u in [14,24]:
            box(u,20,3,5,'3b2330');dot(u,20,'fffaef');box(u-2 if u==14 else u+2,24,4,2,blush)
        box(19,25,3,1,'b2523a')
        if i==5:box(15,25,11,2,l)
    for j in range(6):
        x=8+j*4
        y=15+[2,1,-1,0,-2,2][(i+j)%6]
        if j==0 or j==5:y=18
        box(x,y-6,5,7,h);box(x,y-7,4,6,m);box(x+1,y-5,2,3,l)
    if i==0:
        rect(10,4,21,10,h,'f6a539');rect(13,2,15,5,h,'ffdf70');box(12,5,17,4,'ffda67')
        box(11,9,19,3,'d44223');box(11,9,18,1,'ff6c30')
        rect(3,12,35,5,h,'f7952c');box(6,12,29,3,'ffda60');box(9,13,24,1,'fff394')
        box(30,6,2,6,'589036');oval(33,6,3,2,'63962d');box(31,5,4,1,'bada32')
    if i==1:
        for u in [10,29]:ring(u,9,5,5,h,m)
        for u in [25,31]:ring(u,12,3,3,ink,'ff4662')
        box(27,11,3,3,light)
    if i==2:
        box(12,8,16,2,'69d6d2');flower(28,17,1);flower(31,19,2)
    if i==3:
        ring(19,5,7,5,h,m);box(12,8,15,2,'488b52')
    if i==4:
        rect(8,6,23,8,ink,a);rect(12,4,16,5,ink,b);rect(12,11,22,4,ink,b)
for i in range(6):
    for j in range(6):
        person(i,j>=3,[0,2,-2][j%3]);save(f'p{i}{j}')
# crops
for i in range(3):
    new(20,22)
    for j in range(3):
        new(20,22)
        oval(10,19,8,2,'784837')
        box(10,12,2,7,'4c8534')
        for k in range(j+1):
            for a in [-1,1]:
                x=10+a*(4+k);y=14-k*4
                ring(x,y,4,3,'376332','6fbd2b');box(x-2,y-2,4,1,'ceea4d')
        if j==2:
            if i==0:
                for x,y in [(6,13),(13,11),(12,16)]:
                    ring(x,y,4,4,'933934','fa4327');box(x-2,y-2,3,2,'ffb345');box(x-2,y-4,5,2,'45893c')
            if i==1:
                ring(10,13,6,6,'407131','a5d647');ring(11,12,4,5,'619832','cde953');box(9,9,3,2,'f0ff9d')
            if i==2:
                for x,y in [(6,12),(13,10),(12,16)]:
                    ring(x,y,4,3,'8e3733','ee3463');box(x-2,y-3,5,2,'508e29');dot(x,y,'fff592');dot(x-2,y-1,white)
        save(f'crop{i}{j}')
def icon(name):
    save(name);new(32,32)
new(32,32)
# bag
rect(10,2,12,8,ink,'ec8837');rect(13,4,6,6,ink,white)
rect(2,15,28,13,ink,'ba5a2d');rect(5,7,22,23,ink,'af5426');rect(6,7,20,20,wood,'e98431')
rect(4,7,24,10,ink,'fda53c');box(6,8,20,2,'ffd273');rect(9,19,14,9,ink,'f19a3a')
for x in [9,20]:rect(x,12,4,7,ink,'9a4125');box(x+1,15,2,2,'ffef75')
icon('bag')
# hammer
for w,c in [(8,ink),(5,'c26c2d'),(2,'ffa84c')]:line(6,26,21,10,c,w)
for w,c in [(13,ink),(10,'526580'),(7,'98b6c3'),(3,'d0e5dd')]:line(12,5,26,18,c,w)
for w,c in [(5,ink),(3,'b2cbd7')]:line(21,22,29,13,c,w)
icon('build')
# storefront
rect(4,11,24,18,ink,'e99a43');rect(7,16,9,9,ink,'9fdee2');rect(18,16,7,13,ink,wood)
rect(4,4,24,6,ink,'f64732')
for i in range(5):
    x=4+i*5;c='ff583b' if i%2==0 else 'fff1c7'
    ring(x+2,12,3,4,ink,c);box(x,7,5,5,c)
box(5,5,22,1,'ffbc75')
icon('market')
# watering can
ring(24,16,7,8,ink,'5baed5');ring(24,16,5,6,ink,'ffdda0')
line(14,24,3,11,ink,7);line(14,24,3,11,'5cbad0',4);line(1,13,7,8,ink,4)
ring(16,10,6,6,ink,'6bc7ce');ring(16,10,4,4,ink,'ffdc92')
rect(9,12,16,16,ink,'3282ab');box(10,13,12,12,'52bcd0');box(11,14,3,10,'a0f1e3');box(10,25,14,1,'ebde84')
icon('farm')
for w,c in [(0,ink),(2,'c53243'),(3,'fa5362')]:
    for x in [10,22]:oval(x,11,9-w,9-w,c)
    poly(c,(2+w,15-w//2),(30-w,15-w//2),(16,30-w))
box(6,8,5,3,'fff0da');box(6,11,2,2,'fff0da');box(24,16,2,2,'ff9084')
icon('heart')
# journal
rect(4,5,22,25,ink,'a55728');rect(5,4,22,24,ink,white);rect(6,2,22,24,ink,'407869')
box(10,4,16,20,'48a47b');box(11,4,1,20,'a4dd84');rect(13,9,12,9,ink,'fff0bf')
box(15,12,8,1,wood);box(15,14,6,1,wood);rect(18,20,5,10,ink,'ff6234')
icon('book')
# business case
rect(10,4,12,7,ink,'b76834');rect(12,6,8,4,ink,'ffdd8a')
rect(2,9,28,20,ink,'a75a36');rect(2,9,28,11,ink,'d37a32');box(4,10,24,2,light)
for u in [7,22]:rect(u,10,4,18,ink,'7f432b')
rect(13,16,6,7,ink,'ffc031');box(14,17,4,2,'ffff8c')
icon('work')
# moon
for a,c in [(13,ink),(12,'e18d29'),(10,'ffdf56')]:oval(15,16,a,a,c)
oval(20,11,10,10,ink);oval(21,10,10,10,(0,0,0,0))
for u,v in [(19,10),(27,16),(26,3)]:
    box(u-3,v-1,7,3,'ffb933');box(u-1,v-3,3,7,'ffe862');dot(u,v,white)
icon('moon')
for a,c in [(13,'954722'),(12,'e28a23'),(10,'ffe765'),(8,'e79721'),(6,'ffc023')]:oval(16,16,a,a,c)
box(14,10,4,12,'ffed82');box(6,9,4,3,white);box(9,6,3,3,white)
icon('gold')
for j in range(8):
    t=j*pi/4
    for w,c in [(5,'bb662c'),(3,'ffc823')]:line(16+9*cos(t),16+9*sin(t),16+14*cos(t),16+14*sin(t),c,w)
ring(16,16,9,9,'be5c1d','ffae20');oval(15,15,7,7,'ffdb2e');box(11,11,4,3,'fffbaa')
icon('sun')
for u,v in [(5,21),(14,25),(24,21)]:line(u,v,u-2,v+4,'367caf',2)
for u,v,s in [(16,11,9),(8,15,6),(23,14,7)]:ring(u,v,s,s,'455978','b7dae2')
box(8,12,16,8,'b7dae2')
icon('rain')
# settings and music
for i in range(8):
    t=i*pi/4;line(16+8*cos(t),16+8*sin(t),16+14*cos(t),16+14*sin(t),ink,6)
ring(16,16,11,11,ink,'79503b');ring(16,16,6,6,ink,'ffe1a1')
icon('gear')
for x in [10,24]:
    oval(x-3,23 if x==10 else 20,6,5,ink);box(x-1,8,4,15,ink)
line(11,9,26,5,ink,6)
icon('music')
# fish, gift, seeds, snack
poly(ink,(2,8),(12,15),(12,20),(2,25));ring(18,16,12,8,ink,'4398bd');oval(18,18,10,4,'a2eee3');oval(24,14,2,2,ink)
icon('fish')
for x in [10,22]:ring(x,8,6,5,ink,'ed4747')
rect(4,11,24,18,ink,'f49331');rect(2,9,28,7,ink,'ffce57');rect(13,9,6,20,ink,'f54d38')
icon('gift')
ring(16,20,12,8,ink,'cf6a25');ring(16,17,12,7,ink,'ffb43f')
for x in [9,15,21]:line(x,18,x+3,13,'fff0ae',2)
icon('bread')
ring(16,19,11,11,ink,'ffbc2c');ring(16,19,8,8,ink,'ffdb98')
poly(ink,(9,7),(12,1),(20,1),(23,7),(16,14));poly('60d7e2',(11,6),(13,2),(19,2),(21,6),(16,12));box(14,3,3,3,white)
icon('ring')
box(14,11,4,18,'35733a')
for u,v in [(9,12),(22,9)]:ring(u,v,8,6,'31572e','75bf37');box(u-4,v-3,7,2,'dcf34d')
icon('seed')
exec(compile(open('src/districts.py').read(), 'src/districts.py', 'exec'))
assert ay+row<=2048
atlas.crop((0,0,1024,ay+row)).save('sprites.png')
json.dump(coords,open('atlas.json','w'),separators=(',',':'))
