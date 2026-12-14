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
    assert(g.lastSales==110 && g.lastRent==135);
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
    assert(g.lastSales==286 && g.money==1226);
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
    assert(g.lastFamily==120 && g.energy==115);
    OK(20,0,0);
    assert(act(20,0,0)!=0);
    puts("Qingchuan: all simulation checks passed.");
}
