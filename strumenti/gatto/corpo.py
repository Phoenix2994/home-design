# campo di distanza del gatto: x avanti, y su, z di lato. Ogni pezzo porta una parte e una posizione per la pittura
import numpy as np
def V(*a):return np.array(a,float)
def cono(p,a,b,r1,r2):
    ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[:,None]*ab,axis=1)-(r1+(r2-r1)*t),t
def assi(f=(1,0,0),u=(0,1,0)):
    f=np.array(f,float);f/=np.linalg.norm(f);u=np.array(u,float);u=u-f*(u@f);u/=np.linalg.norm(u);return np.stack([f,u,np.cross(f,u)])
def elli(p,c,r,R=None):
    q=p-c
    if R is not None:q=q@R.T
    r=np.array(r);k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/r**2,axis=1)+1e-9;return k0*(k0-1)/k1
def unisci(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def togli(a,b,k):   # a meno b
    h=np.clip(.5-.5*(a+b)/k,0,1);return a*(1-h)+(-b)*h+k*h*(1-h)
def curva(P,n):   # catmull-rom
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    m=len(P)-1
    for i in range(m):
        a,b,c,d=Q[i:i+4]
        for t in np.arange(n)/n:o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
class Gatto:
    def __init__(s,dorme=False):s.dorme=dorme;s.pezzi=[]   # (parte,funzione,k)
    def capsule(s,parte,P,R,k,t0=0,t1=1,n=1):
        P=np.array(P,float);R=np.array(R,float)
        if n>1:
            Q=curva(P,n);R=np.interp(np.linspace(0,len(P)-1,len(Q)),range(len(R)),R);P=Q
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];L=t0+(t1-t0)*L/L[-1]
        def f(p):
            best=np.full(len(p),9.);u=np.zeros(len(p))
            for i in range(len(P)-1):
                d,t=cono(p,P[i],P[i+1],R[i],R[i+1]);m=d<best;best=np.where(m,d,best);u=np.where(m,L[i]+(L[i+1]-L[i])*t,u)
            return best,u
        s.pezzi.append((parte,f,k))
    def uovo(s,parte,c,r,k,R=None,u=0):
        c=np.array(c,float);s.pezzi.append((parte,lambda p:(elli(p,c,r,R),np.full(len(p),float(u))),k))
    def testa(s,c,f,u,occhi=True,sc=1.0,orecchie=1):
        R=assi(f,u);c=np.array(c,float);s.T=(c,R,sc);W=lambda x,y,z:c+sc*(x*R[0]+y*R[1]+z*R[2])
        loc=lambda p:((p-c)@R.T)/sc
        def fa(p):
            q=loc(p);d=elli(q,V(-.004,.004,0),(.046,.041,.0455))
            for z in(-1,1):d=unisci(d,elli(q,V(.008,-.009,z*.0245),(.030,.0255,.0262)),.012)
            d=unisci(d,elli(q,V(.031,.000,0),(.021,.022,.0125)),.016)      # canna del naso
            for z in(-1,1):d=unisci(d,elli(q,V(.0395,-.0215,z*.0095),(.0155,.0115,.0135)),.007)  # baffi
            d=unisci(d,elli(q,V(.034,-.0315,0),(.0145,.0085,.0125)),.006)
            d=unisci(d,elli(q,V(.0515,-.0125,0),(.0045,.0042,.0062)),.004)
            for z in(-1,1):d=togli(d,elli(q,V(.0405,.0095,z*.0195),(.0080,.0082,.0095)),.005)   # orbite
            if not s.dorme:
                for z in(-1,1):d=unisci(d,elli(q,V(.0285,.0095,z*.0190),(.0108,.0100,.0100)),.0015)
            else:
                for z in(-1,1):d=unisci(d,elli(q,V(.0300,.0090,z*.0190),(.0108,.0100,.0112)),.004)
            return d*sc,np.zeros(len(p))
        def fo(p):
            q=loc(p);q=np.c_[q[:,0],q[:,1],np.abs(q[:,2])];e=V(-.002,.022,.0255);g=V(-.008,.068,.0405);ax=(g-e)/np.linalg.norm(g-e);h=(q-e)@ax;H=np.linalg.norm(g-e)
            fo_=V(.80,.05,.60);fo_-=ax*(fo_@ax);fo_/=np.linalg.norm(fo_);la=np.cross(ax,fo_);w=q-e-h[:,None]*ax;a=w@fo_;b=w@la
            r=.0265*(1-np.clip(h/H,0,1)**1.35)+.0012;fuori=(np.sqrt((a/.62)**2+b**2)-r)*.72;fuori=np.maximum(fuori,np.maximum(-h-.01,h-H))
            r2=np.maximum(r-.0035,0);dentro=(np.sqrt(((a-.0105)/.72)**2+(b/.92)**2)-r2)*.7;dentro=np.maximum(dentro,.006-h)
            return togli(fuori,dentro,.0025)*sc,h/H
        s.pezzi.append(('testa',fa,.03));s.pezzi.append(('orecchie',fo,.006))
    def campo(s,p):
        d=None
        for parte,f,k in s.pezzi:
            e=f(p)[0];d=e if d is None else unisci(d,e,k)
        return d
    def parti(s,p):return [(q,)+f(p) for q,f,k in s.pezzi]
def zampa(g,nome,P,R,piede,dire=(1,0,0),k=.022,alto=0,rp=(.0255,.0145,.0165)):
    g.capsule(nome,P,R,k,alto,.9);f=np.array(dire,float);f/=np.linalg.norm(f);c=np.array(piede,float);R_=assi(f)
    g.uovo(nome,c,rp,.012,R_,1)
    for j in(-1.5,-.5,.5,1.5):g.uovo(nome,c+f*(.0145-.002*abs(j))+R_[2]*j*.0073+V(0,-.0025,0),(.0105,.0098,.0052),.0022,R_,1)
def in_piedi():
    g=Gatto();g.schiena=curva([(.20,.262,0),(.13,.235,0),(.03,.222,0),(-.07,.228,0),(-.15,.222,0),(-.20,.20,0)],8);g.su=V(0,1,0)
    g.capsule('corpo',[(.115,.192,0),(.06,.184,0),(-.02,.182,0),(-.10,.190,0),(-.145,.190,0)],[.060,.060,.055,.050,.050],.03,n=5)
    g.uovo('corpo',(.02,.164,0),(.12,.062,.067),.04)
    g.uovo('corpo',(.135,.178,0),(.055,.066,.057),.03);g.uovo('corpo',(-.13,.185,0),(.068,.064,.056),.03)
    g.capsule('collo',[(.135,.212,0),(.175,.240,0),(.198,.260,0)],[.058,.050,.042],.035)
    for z in(-1,1):
        dx=.014*z
        zampa(g,'davanti',[(.13,.18,z*.036),(.105+dx*.5,.118,z*.038),(.122+dx,.04,z*.031),(.124+dx,.018,z*.031)],[.034,.0215,.0135,.0135],(.135+dx,.0145,z*.031))
        dx=-.022*z
        g.uovo('dietro',(-.118,.158,z*.034),(.054,.062,.028),.028,assi((.5,1,0)),0)
        zampa(g,'dietro',[(-.125,.165,z*.036),(-.085+dx*.4,.112,z*.043),(-.168+dx,.070,z*.037),(-.156+dx,.018,z*.036)],[.045,.031,.0155,.0135],(-.14+dx,.0145,z*.036))
    g.capsule('coda',[(-.185,.212,0),(-.225,.215,.003),(-.262,.245,.008),(-.283,.30,.010),(-.29,.36,.004),(-.315,.405,-.006)],[.019,.0155,.0145,.014,.0135,.010],.02,n=6)
    g.testa((.234,.284,0),(1,-.16,.0),(0.16,1,0));return g
def seduto():
    g=Gatto();g.schiena=curva([(.075,.330,0),(.005,.285,0),(-.055,.215,0),(-.11,.13,0),(-.135,.06,0),(-.13,.02,0)],8);g.su=V(-.5,.85,0)
    g.capsule('corpo',[(.045,.225,0),(.01,.175,0),(-.03,.115,0),(-.06,.075,0)],[.061,.068,.076,.078],.03,n=5)
    g.uovo('corpo',(.052,.195,0),(.048,.066,.052),.03,assi((1,.25,0)))
    g.capsule('collo',[(.04,.245,0),(.060,.275,0),(.074,.294,0)],[.058,.050,.042],.035)
    for z in(-1,1):
        g.uovo('dietro',(-.035,.066,z*.060),(.074,.058,.030),.022,assi((1,.25,0)),.2);g.capsule('dietro',[(.0,.05,z*.066),(-.03,.02,z*.068),(.03,.0155,z*.066)],[.032,.0165,.0145],.018,.3,.9)
        zampa(g,'dietro',[(.0,.0155,z*.066),(.035,.0155,z*.066)],[.0145,.014],(.045,.0145,z*.067),(1,0,z*.12),.012,.8,(.027,.0145,.017))
        zampa(g,'davanti',[(.058,.19,z*.034),(.056,.125,z*.031),(.077,.04,z*.0225),(.080,.018,z*.0215)],[.031,.0205,.0138,.0135],(.092,.0145,z*.0215),(1,0,z*.08))
    g.capsule('coda',[(-.125,.032,0),(-.155,.020,.045),(-.120,.0165,.098),(-.045,.0155,.122),(.035,.0155,.112),(.092,.0155,.078),(.118,.014,.035)],[.021,.0165,.0155,.015,.0145,.014,.010],.014,n=6)
    g.testa((.108,.324,.004),(1,-.06,.14),(.06,1,0));return g
def arrotolato():
    g=Gatto(True);A=lambda a,r,y:(r*np.cos(np.radians(a)),y,r*np.sin(np.radians(a)))
    an=[20,55,95,135,175,212,245]
    g.schiena=curva([A(0,.13,.085)]+[A(a,.155,.080) for a in an]+[A(262,.15,.05)],8);g.su='fuori'
    g.capsule('corpo',[A(a,r,y) for a,r,y in zip(an,[.088,.094,.098,.098,.096,.094,.09],[.058,.062,.066,.067,.066,.064,.058])],[.050,.058,.064,.067,.067,.066,.060],.03,n=5)
    g.uovo('corpo',(-.01,.050,0),(.085,.050,.085),.045);g.uovo('corpo',A(48,.098,.070),(.055,.050,.046),.03,assi(A(48+90,1,0)));g.uovo('corpo',A(205,.095,.066),(.075,.056,.056),.03,assi(A(205+90,1,0)))
    g.uovo('dietro',A(238,.098,.056),(.070,.050,.040),.02,assi(A(238+90,1,0)),.2)
    g.capsule('collo',[A(28,.088,.060),A(5,.09,.060),A(-16,.100,.058)],[.048,.043,.039],.03)
    g.capsule('dietro',[A(250,.11,.035),A(280,.118,.020),A(300,.108,.017)],[.030,.017,.015],.016,.3,.9)
    zampa(g,'dietro',[A(295,.10,.017),A(308,.098,.016)],[.015,.014],A(314,.095,.016),(.72,0,.70),.012,.8)
    g.capsule('davanti',[A(35,.070,.075),A(10,.030,.078),A(300,.030,.066)],[.030,.021,.016],.014,.2,.9)
    zampa(g,'davanti',[A(300,.030,.066),A(298,.055,.050)],[.015,.014],A(299,.070,.042),(.45,-.45,-.8),.010,.85)
    g.capsule('coda',[A(258,.135,.030),A(285,.158,.020),A(312,.162,.017),A(330,.166,.0165),A(345,.166,.0155)],[.022,.0175,.016,.015,.010],.012,n=6)
    c=np.array(A(-34,.108,.066));o=np.array(A(-34,1,0));tg=np.array(A(-34-90,1,0));g.testa(c,-o*.62+V(0,.60,0)+tg*.42,o*.72+V(0,.66,0));return g
def pancia_in_su():
    g=Gatto(True);g.schiena=curva([(.19,.030,.012),(.13,.008,.004),(.04,.004,0),(-.06,.004,0),(-.13,.012,0),(-.17,.035,0)],8);g.su=V(0,-1,0)
    g.capsule('corpo',[(.13,.062,.002),(.06,.063,0),(-.02,.061,0),(-.09,.060,0),(-.135,.062,0)],[.055,.060,.061,.057,.050],.03,n=5)
    g.uovo('corpo',(-.02,.060,0),(.12,.054,.068),.04);g.uovo('corpo',(.115,.066,0),(.058,.056,.056),.03);g.uovo('corpo',(-.125,.060,0),(.058,.052,.062),.03)
    g.capsule('collo',[(.16,.060,.006),(.195,.052,.022),(.215,.048,.034)],[.048,.041,.036],.032)
    for z in(-1,1):
        a=.012*z
        g.capsule('davanti',[(.125,.082,z*.040),(.085+a,.128,z*.052),(.122+a,.158,z*.040)],[.032,.021,.0135],.022,0,.85)
        zampa(g,'davanti',[(.122+a,.158,z*.040),(.134+a,.150,z*.036)],[.0135,.0135],(.147+a,.139,z*.034),(.7,-.7,-z*.1),.012,.85)
        g.uovo('dietro',(-.125,.085,z*.055),(.052,.046,.036),.026,assi((.55,.45,z*.5)),.2)
        g.capsule('dietro',[(-.13,.075,z*.050),(-.085,.118,z*.088),(-.155+a,.142,z*.100)],[.043,.029,.0155],.022,.1,.85)
        zampa(g,'dietro',[(-.155+a,.142,z*.100),(-.175+a,.160,z*.100)],[.0150,.0138],(-.190+a,.176,z*.099),(-.62,.72,0),.012,.85,(.029,.0145,.0165))
    g.capsule('coda',[(-.165,.045,0),(-.205,.026,.010),(-.255,.018,.040),(-.30,.0165,.085),(-.325,.0155,.135),(-.33,.014,.18)],[.021,.017,.0155,.015,.0145,.010],.016,n=6)
    g.testa((.248,.050,.050),(.78,.30,.55),(.30,-.72,.25));return g
POSE={'pancia-in-su':pancia_in_su,'in-piedi':in_piedi,'seduto':seduto,'arrotolato':arrotolato}
