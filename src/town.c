// Qingchuan — deterministic life simulation. All persisted fields are int32.
typedef struct {
    int version, day, minute, money, energy, roof, home, spouse, bonus;
    int items[10], plots[6], water[6], lots[4], level[4], worked[4];
    int hearts[3], chatted[3], gifted[3], dated[3];
    int harvests, planted, sold, earnings, builds, shifts, fish, quests, visits;
    int order, casts, jobs, lastIncome, lastRent, lastFamily, lastSales;
    // Version 8 appends fields to keep version 7 saves importable.
    int property[3], residence, flock, picnic, milling;
    int theftDay, recovered, solved, clues, openCase, trust;
    int crime, grave, robberies, penalties, lastFine, service;
} Game;
static Game g;
static const int cost[]={18,30,48,0,0,0,65,110,1600,0};
static const int price[]={9,15,24,24,39,63,32,55,800,70};
static const int construction[]={2200,1600,2600,1300};
static const int profit[]={390,330,470,135};
static const int duration[]={1,2,3};
static const int fav[]={5,9,3};
static const int rewards[]={180,240,250,450,500,800,900,1800};
int state(void){return (int)(unsigned long)&g;}
int size(void){return sizeof g/4;}
int start(void){
    g=(Game){.version=8,.trust=50,.day=1,.minute=480,.money=3000,.energy=100,
             .items={3,2,1,0,0,0,2,1,0,0},.plots={1,2,3,0,12,13}};return 0;
}
int weather(int day){return (day*13+day/3)%7<2;}
static const int housing[]={1800,3600,6800};
int housePrice(int i){return i>=0&&i<3?housing[i]:0;}
int houseRent(int i){return housePrice(i)/20;}
int maximum(void){return 100+g.home*15+g.residence*10;}
static void reputation(int v){
    g.trust+=v;
    if(g.trust>100)g.trust=100;
    if(g.trust<0)g.trust=0;
}
int buyPrice(int i){return i>=0&&i<10?cost[i]:0;}
int sellPrice(int i){return i>=0&&i<10?price[i]+(i==3+g.day%3?12:0):0;}
int buildPrice(int i){return i>=0&&i<4?construction[i]:0;}
int favorite(int i){return i>=0&&i<3?fav[i]:0;}
int income(int k){
    if(k<0||k>=4||!g.lots[k])return 0;
    int b=g.lots[k]-1;
    return (profit[b]+(b==2&&g.day%7>=5?150:0)+(b==1&&weather(g.day)?90:0))*(g.level[k]+1)/2;
}
int done(int i){
    switch(i){
        case 0:return g.harvests>0;
        case 1:return g.planted>0;
        case 2:return g.sold>0;
        case 3:return g.chatted[0]+g.chatted[1]+g.chatted[2]>0;
        case 4:return g.builds>0;
        case 5:return g.shifts>0;
        case 6:return g.home>=1;
        case 7:return g.spouse>0;
        default:return 0;
    }
}
int reward(int i){return i>=0&&i<8?rewards[i]:0;}
static int spend(int gold,int stamina,int minutes){
    if(g.money<gold)return 1;
    if(g.energy<stamina)return 2;
    if(g.minute+minutes>1380)return 3;
    g.money-=gold;g.energy-=stamina;g.minute+=minutes;
    return 0;
}
static void add(int money){g.money+=money;g.earnings+=money;}
static void love(int i,int v){
    g.hearts[i]+=v;if(g.hearts[i]>100)g.hearts[i]=100;
}
#define PAY(a,b,c) do{int error=spend(a,b,c);if(error)return error;}while(0)
#define CHECK(a) if(!(a))return 4
static int next(void){
    int sales=0,rent=0;
    for(int k=0;k<4;k++){
        if(g.lots[k]==4)rent+=income(k);
        else if(g.lots[k])sales+=income(k)/3;
    }
    for(int i=0;i<3;i++){
        if(g.property[i]&&g.residence!=i+1)rent+=houseRent(i);
    }
    g.flock=0;
    g.lastSales=sales;g.lastRent=rent;g.lastFamily=g.spouse?120:0;
    g.lastIncome=sales+rent+g.lastFamily;add(g.lastIncome);
    for(int k=0;k<6;k++){
        if(g.plots[k]>=10&&(g.water[k]||weather(g.day)))g.plots[k]-=10;
        g.water[k]=0;
    }
    g.day++;g.minute=480;g.energy=maximum();g.jobs=g.casts=g.bonus=0;
    return 0;
}
int act(int op,int i,int j){
    if(g.crime&&op!=33)return 14;
    switch(op){
    case 0:return next();
    case 1: // purchase
        CHECK(i>=0&&i<10&&cost[i]&&j>=1&&j<=99);
        PAY(cost[i]*j,0,0);g.items[i]+=j;break;
    case 2: // sell
        CHECK(i>=0&&i<10&&j>=1&&g.items[i]>=j);
        g.items[i]-=j;add(sellPrice(i)*j);g.sold+=j;break;
    case 3: // eat
        CHECK(i>=3&&i<=6&&g.items[i]);
        if(g.energy>=maximum())return 5;
        g.items[i]--;g.energy+=i==6?35:15;if(g.energy>maximum())g.energy=maximum();break;
    case 4: // plant
        CHECK(i>=0&&i<6&&!g.plots[i]&&j>=0&&j<3);
        if(!g.items[j])return 6;
        PAY(0,3,15);g.items[j]--;g.plots[i]=10*duration[j]+j+1;g.planted++;break;
    case 5:
        CHECK(i>=0&&i<6&&g.plots[i]>=10&&!g.water[i]&&!weather(g.day));
        PAY(0,2,10);g.water[i]=1;break;
    case 6:
        CHECK(i>=0&&i<6&&g.plots[i]&&g.plots[i]<10);
        PAY(0,3,15);g.items[g.plots[i]+2]+=4;g.harvests++;g.plots[i]=g.water[i]=0;break;
    case 7: // construction
        CHECK(i>=0&&i<4&&!g.lots[i]&&j>=0&&j<4);
        PAY(construction[j],12,90);g.lots[i]=j+1;g.level[i]=1;g.builds++;break;
    case 8:
        CHECK(i>=0&&i<4&&g.lots[i]&&g.level[i]<3);
        PAY(construction[g.lots[i]-1]*g.level[i]/2,8,60);g.level[i]++;break;
    case 9: // active shifts
        CHECK(i>=0&&i<4&&g.lots[i]>=1&&g.lots[i]<=3);
        if(g.worked[i]==g.day)return 7;
        if(g.lots[i]==2&&j==1&&!g.items[3]&&!g.items[4]&&!g.items[5])return 8;
        if(g.lots[i]==1&&j==1){
            PAY(0,27,180);add(310);
        }else{PAY(0,14,90);}
        if(g.lots[i]==3&&j>0&&j<=16)add(j*25);
        g.worked[i]=g.day;g.shifts++;
        if(g.lots[i]==2&&j==1){
            int a=3;while(!g.items[a])a++;g.items[a]--;add(180);
        }
        add(income(i));break;
    case 10:
        CHECK(g.home<2);PAY(1200+g.home*1600,10,60);g.home++;break;
    case 11:CHECK(i>=0&&i<=3);g.roof=i;break;
    case 12: case 13: case 14: case 15:
        CHECK(i>=0&&i<3);
        if(op==12){
            if(g.chatted[i]==g.day)return 7;
            PAY(0,1,15);g.chatted[i]=g.day;love(i,6);g.visits++;
        }else if(op==13){
            CHECK(j>=3&&j<=9&&j!=8);
            if(g.gifted[i]==g.day)return 7;
            if(!g.items[j])return 9;
            PAY(0,0,5);g.items[j]--;g.gifted[i]=g.day;love(i,j==fav[i]?18:j==7?14:8);
        }else if(op==14){
            if(g.hearts[i]<30)return 10;
            if(g.dated[i]==g.day)return 7;
            PAY(160,8,90);g.dated[i]=g.day;love(i,16);
        }else{
            if(g.spouse||g.hearts[i]<90||(!g.home&&!g.residence)||!g.items[8])return 11;
            PAY(0,0,60);g.items[8]--;g.spouse=i+1;love(i,100);
        }
        break;
    case 16: // town jobs
        CHECK(i==0||i==1);
        if(g.jobs>=3)return 12;
        if(i){PAY(0,24,180);add(480);}else{PAY(0,12,90);add(210);}
        g.jobs++;break;
    case 17: // delivery
        if(g.order==g.day)return 7;
        i=3+(g.day-1)%3;if(g.items[i]<3)return 13;
        PAY(0,4,25);g.order=g.day;g.items[i]-=3;g.sold+=3;add(300+60*(i-3));break;
    case 18: // cast and reel
        if(g.casts>=5)return 12;
        PAY(0,4,20);g.casts++;if(i)g.items[9]+=2;break;
    case 19: // claim
        CHECK(i>=0&&i<8&&done(i)&&!(g.quests&(1<<i)));
        g.quests|=1<<i;add(rewards[i]);break;
    case 20:
        CHECK(g.spouse&&!g.bonus);g.items[6]+=2;g.bonus=1;break;
    case 21: // Property deed
        CHECK(i>=0&&i<3&&!g.property[i]);
        PAY(housing[i],0,30);g.property[i]=1;break;
    case 22: // Occupy one home, lease all other purchased homes
        CHECK(i>=0&&i<=3&&(!i||g.property[i-1]));
        g.residence=i;
        if(g.energy>maximum())g.energy=maximum();
        break;
    case 23:
        CHECK(i>=0&&i<3&&g.property[i]&&g.residence!=i+1);
        PAY(0,0,20);g.property[i]=0;g.money+=housing[i]*4/5;break;
    case 24: // Bring back each sheep at most once a day
        CHECK(i>=0&&i<5&&!(g.flock&(1<<i)));
        PAY(0,2,10);g.flock|=1<<i;
        if(g.flock==31){add(360);reputation(4);}break;
    case 25:
        if(g.picnic==g.day)return 7;
        PAY(0,0,45);g.picnic=g.day;g.energy+=30;
        if(g.energy>maximum())g.energy=maximum();
        break;
    case 26:
        if(g.milling==g.day)return 7;
        PAY(0,10,60);g.milling=g.day;g.items[6]+=3;add(120);break;
    case 27: // Police report about a theft
        if(g.theftDay==g.day)return 7;
        PAY(0,4,30);g.theftDay=g.day;g.recovered++;add(230);reputation(5);break;
    case 28: // Accept the cold case
        CHECK(!g.openCase&&!g.solved);g.openCase=1;break;
    case 29:
        CHECK(i>=0&&i<3&&g.openCase&&!(g.clues&(1<<i)));
        PAY(0,3,20);g.clues|=1<<i;break;
    case 30: // Submit the investigation
        CHECK(g.openCase&&g.clues==7&&i>=0&&i<=2);
        PAY(0,0,15);
        if(i==1){g.solved=1;g.openCase=0;add(1200);reputation(20);}
        break;
    case 31:
        if(g.service==g.day)return 7;
        PAY(0,9,60);g.service=g.day;add(160+g.trust);reputation(8);break;
    case 32: // Abstract, irreversible story choices, followed by a mandatory hearing
        CHECK(!g.grave&&(i==1||i==2));
        if(i==1){g.robberies++;g.money+=120;reputation(-15);}
        else{g.grave=g.day;reputation(-60);}
        g.crime=i;break;
    case 33:{
        CHECK(g.crime);
        int days=g.crime==1?1:5, fine=g.crime==1?350:2400;
        g.penalties++;g.lastFine=g.money<fine?g.money:fine;
        g.money-=g.lastFine;
        g.crime=0;g.day+=days;g.flock=0;
        g.minute=480;g.energy=maximum();g.jobs=g.casts=g.bonus=0;
        g.lastSales=g.lastRent=g.lastFamily=g.lastIncome=0;
        for(int k=0;k<6;k++)g.water[k]=0;
        break;
    }
    default:return 4;
    }
    return 0;
}
