// Native regression tests for the same simulation compiled into index.html.
#include <assert.h>
#include <stdio.h>
#include "src/town.c"
#define OK(op,i,j) assert(act(op,i,j)==0)
int main(void){
    start();
    OK(6,0,0);
    assert(g.items[3]==4 && !g.plots[0]);
    OK(4,0,0);
    OK(5,0,0);
    OK(17,0,0);
    assert(g.money==3300 && g.items[3]==1);
    OK(19,0,0);
    assert(act(19,0,0)!=0);
    OK(0,0,0);
    assert(g.plots[0]==1 && g.plots[4]==12 && g.energy==100);
    while(!weather(g.day)) OK(0,0,0);
    OK(0,0,0);
    assert(g.plots[4]==2);
    start();
    OK(7,0,1);
    assert(act(7,0,0)!=0);
    assert(act(9,0,1)==8 && !g.worked[0]);
    OK(6,0,0);
    OK(9,0,1);
    assert(g.items[3]==3 && g.money==1910);
    assert(act(9,0,0)==7);
    OK(7,1,3);
    OK(0,0,0);
    assert(g.lastSales==0 && g.lastRent==0 && g.money==610);
    start();
    OK(7,0,2);
    OK(9,0,16);
    assert(g.money==1270);
    OK(16,1,0);
    OK(16,1,0);
    OK(16,0,0);
    OK(7,1,0);
    OK(0,0,0);
    OK(9,1,1);
    assert(g.lastSales==0 && g.money==940);
    start();
    assert(act(15,0,0)==11);
    OK(6,2,0);
    for(int i=0;i<3;i++){
        OK(12,0,0);
        assert(act(12,0,0)==7);
        OK(13,0,5);
        if(i)OK(14,0,0);
        OK(16,1,0);
        OK(0,0,0);
    }
    OK(10,0,0);
    OK(1,8,1);
    OK(15,0,0);
    assert(g.spouse==1 && !g.items[8]);
    OK(0,0,0);
    assert(g.lastFamily==0 && g.energy==115);
    OK(20,0,0);
    assert(act(20,0,0)!=0);
    start();
    OK(21,0,0);
    assert(g.money==1200 && g.property[0]);
    assert(act(21,0,0)!=0 && act(21,2,0)==1);
    OK(22,1,0);
    assert(act(23,0,0)!=0 && maximum()==110);
    OK(0,0,0);
    assert(!g.lastRent && g.energy==110);
    OK(22,0,0);OK(0,0,0);
    assert(g.lastRent==0 && g.energy==100);
    OK(23,0,0);
    assert(!g.property[0] && g.money==2640);
    for(int i=0;i<5;i++)OK(24,i,0);
    assert(g.flock==31 && g.money==3000 && act(24,0,0)!=0);
    OK(25,0,0);OK(26,0,0);
    assert(g.items[6]==5 && act(26,0,0)==7);
    OK(27,0,0);
    assert(g.recovered==1 && act(27,0,0)==7);
    OK(28,0,0);
    assert(act(30,1,0)!=0);
    for(int i=0;i<3;i++)OK(29,i,0);
    OK(30,0,0);assert(!g.solved);OK(30,1,0);
    assert(g.solved && !g.openCase && act(30,1,0)!=0);
    OK(31,0,0);
    OK(32,1,0);assert(act(0,0,0)==14);OK(33,0,0);
    assert(g.lastFine==350 && g.day==4 && !g.crime && !g.flock);
    OK(32,2,0);OK(33,0,0);
    assert(g.grave==4 && g.day==9 && g.penalties==2 && act(32,2,0)!=0);
    start();g.lots[0]=1;g.level[0]=1;g.lots[1]=4;g.level[1]=1;g.property[0]=1;g.spouse=1;
    int idle_cash=g.money, idle_earnings=g.earnings, idle_bread=g.items[6];
    for(int day=0;day<30;day++){OK(0,0,0);OK(20,0,0);assert(g.money==idle_cash && g.earnings==idle_earnings && g.items[6]==idle_bread && !g.lastIncome);}
    puts("Qingchuan: all simulation checks passed.");
}
