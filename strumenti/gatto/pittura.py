import numpy as np,sys,trimesh,fast_simplification,xatlas,cv2,json,base64
from scipy.ndimage import map_coordinates
from scipy.interpolate import RBFInterpolator
from corpo import *;from maglia import maglia,normali,LIM
rng=np.random.default_rng(7);RET=rng.random((64,64,64)).astype(np.float32)
from scipy.ndimage import spline_filter
RET3=spline_filter(RET,order=2,mode='grid-wrap')
def N(p,sc,o=0):
    if sc>.006:return map_coordinates(RET3,((p/sc)@ROT+o*17.3).T,order=2,mode='grid-wrap',prefilter=False)
    return map_coordinates(RET,((p/sc)+o*17.3).T,order=1,mode='grid-wrap')
ROT=np.linalg.qr(np.random.default_rng(3).normal(size=(3,3)))[0]
def fbm(p,sc,o=0):return (N(p,sc,o)+.5*N(p,sc/2.1,o+1)+.25*N(p,sc/4.3,o+2))/1.75
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a+(b-a)*np.asarray(t)[...,None]
C=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
GRIGIO,CHIARO,SCURO,CREMA,OCRA,BIANCO,ROSA,CUSC=map(C,['#877a69','#aea08a','#2b2622','#cdb896','#b98f62','#e6dccd','#c79a8a','#2a2423'])
# --- muso dalla foto
def foto(dorme):
    im=cv2.imread('m12.png')[:,:,::-1].astype(np.float32);im=255*np.clip((im/255-.10)/.80,0,1)**1.12
    if dorme:
        m=np.zeros(im.shape[:2],np.uint8)
        for c in((230,480),(497,460)):cv2.ellipse(m,c,(82,66),0,0,360,255,-1)
        im=cv2.inpaint(im.astype(np.uint8),m,9,cv2.INPAINT_TELEA).astype(np.float32);g=rng.normal(0,11,im.shape[:2]+(1,)).astype(np.float32);im+=cv2.GaussianBlur(g,(0,0),1.1)[...,None]*3*(m[...,None]>0)
        for (x,y),s in(((230,492),1),((497,472),-1)):
            P=np.array([[x-62,y-12+s*0],[x-35,y+10],[x,y+20],[x+35,y+10],[x+60,y-10]],np.int32)
            l=np.zeros_like(m);cv2.polylines(l,[curva(np.c_[P,P[:,:1]*0],8)[:,:2].astype(np.int32)],False,255,11);l=cv2.GaussianBlur(l,(0,0),3)[...,None]/255.;im=im*(1-l*.85)+np.array([38,30,26])*l*.85
    return im
# (z,y) sulla testa → pixel della foto
PT=[((-.0193,.0095),(230,480)),((.0193,.0095),(497,460)),((0,-.0130),(368,640)),((0,-.0225),(372,708)),((0,-.037),(378,778)),((-.050,-.008),(40,590)),((.050,-.008),(722,520)),((0,.042),(338,205)),((-.022,.038),(215,235)),((.022,.038),(480,200)),((-.030,-.030),(165,720)),((.030,-.030),(610,690)),((-.045,.020),(70,400)),((.045,.020),(705,360))]
TPS=RBFInterpolator(np.array([a for a,b in PT]),np.array([b for a,b in PT],float),kernel='thin_plate_spline',smoothing=1e-7)
def campiona(im,xy):return np.stack([map_coordinates(im[...,c],[xy[:,1],xy[:,0]],order=1,mode='nearest') for c in range(3)],1)
CUSCI=False
def dipingi(g,p,n):
    d0=g.campo(p);parti=g.parti(p);e=.002
    # coordinate lungo la schiena: s (m dalla nuca) e t (0 dorso, 1 pancia)
    S=g.schiena;Ts=np.gradient(S,axis=0);Ts/=np.linalg.norm(Ts,axis=1,keepdims=True);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(S,axis=0),axis=1))]
    if isinstance(g.su,str):U=S*[1,0,1];U/=np.linalg.norm(U,axis=1,keepdims=True);U=U+[0,.35,0]
    else:U=np.repeat(g.su[None],len(S),0)
    U=U-Ts*(U*Ts).sum(1,keepdims=True);U/=np.linalg.norm(U,axis=1,keepdims=True)
    D=((p[:,None]-S[None])**2).sum(2);W=np.exp(-(D-D.min(1,keepdims=True))/.0006);W/=W.sum(1,keepdims=True)
    s=W@L;t=np.clip(-(W*(((p[:,None]-S[None])*U[None]).sum(2))).sum(1)/.125,0,1.1);Tc=W@Ts;lat=(W*(((p[:,None]-S[None])*np.cross(Ts,U)[None]).sum(2))).sum(1)
    def Sdi(x):
        D_=((x[:,None]-S[None])**2).sum(2);W_=np.exp(-(D_-D_.min(1,keepdims=True))/.0006);return (W_@L)/W_.sum(1)
    grad=lambda f:np.stack([f(p+np.eye(3)[i]*e)[1]-f(p-np.eye(3)[i]*e)[1] for i in range(3)],1)
    w=np.stack([np.exp(-np.clip(q[1]-d0,0,.1)/.0045) for q in parti],1);w/=w.sum(1,keepdims=True)
    flusso=np.zeros_like(p);col=np.zeros_like(p);scu=np.zeros(len(p));pelo=np.ones(len(p))
    w1=(fbm(p,.045,3)-.5);w2=(fbm(p,.020,5)-.5);fine=fbm(p,.006,8)
    def corpo():
        # strisce verticali spezzate in macchie, riga scura sul dorso, pancia ocra a macchie
        fa=(s+.030*w1+.012*w2)/.0235;b=.5+.5*np.cos(2*np.pi*fa);b=ss(.52,.80,b+.35*(fine-.5))
        rotto=ss(.36,.58,fbm(p,.021,11)+.10*ss(.25,.6,t));st=b*rotto*(.62+.38*ss(.1,.45,t))
        st=np.maximum(st,.72*(1-ss(.015,.075,t+.12*w2)));st=np.maximum(st,.34*(1-ss(.05,.38,t+.25*w1)));ma=ss(.50,.70,fbm(np.c_[s,t*.10,lat*.42],.0075,71)+.12*w1)*(1-ss(.40,.62,t))*.80;st=np.maximum(st*(1-.5*(1-ss(.3,.5,t))),ma);st*=1-.80*ss(.70,.92,t+.15*w1)
        mac=ss(.54,.72,fbm(p,.013,21))*ss(.75,.95,t)*(.25+.45*ss(.08,.18,s))
        ds=np.linalg.norm(np.stack([Sdi(p+np.eye(3)[i]*e)-Sdi(p-np.eye(3)[i]*e) for i in range(3)],1),axis=1)/(2*e);st*=ss(3.0,1.7,ds);petto=ss(.06,.16,s);base=mix(mix(GRIGIO,CHIARO,ss(.25,.8,t)),mix(mix(CHIARO,CREMA,.5+0*t),mix(OCRA,CREMA,fbm(p,.03,31)),petto*.85),ss(.70,.98,t+.25*w1));return base,np.maximum(st,mac)
    Bc,Bs=corpo()
    for i,(nome,d,u) in enumerate(parti):
        W_=w[:,i];f=g.pezzi[i][1];gr=grad(f);gr/=np.linalg.norm(gr,axis=1,keepdims=True)+1e-9;fl=np.where(np.abs(gr).sum(1,keepdims=True)>.1,gr,Tc)
        if nome in('corpo','collo'):c,k=Bc,Bs
        elif nome in('davanti','dietro'):
            passo=.088 if nome=='davanti' else .095;b=.5+.5*np.cos(2*np.pi*(u+.10*w1+.05*w2)/passo);b=ss(.45,.74,b+.3*(fine-.5))*ss(.30,.46,fbm(p,.04,13)+.08)
            pie=ss(.90,.985,u);b=b*(1-pie*.75);c=mix(mix(GRIGIO,CHIARO,.55),CREMA,.25*ss(.5,.9,u)+.15);z=ss(.12,.42,u);c=mix(Bc,c,z);k=Bs*(1-z)+b*z*.95
            c=mix(c,CUSC,(pie>.5)*(ss(.35,.75,n@np.array([-.6,.5,0])) if CUSCI else ss(.5,.85,-n[:,1])))
        elif nome=='coda':
            b=ss(.42,.66,.5+.5*np.cos(2*np.pi*(u+.02*w2)/.118)+.25*(fine-.5));k=np.maximum(b*.82,ss(.86,.92,u));c=mix(mix(GRIGIO,CHIARO,.45),GRIGIO,.3);z=ss(.0,.10,u);c=mix(Bc,c,z);k=Bs*(1-z)+k*z
        else:
            c0,R,sc=g.T;q=((p-c0)@R.T)/sc;nl=n@R.T;z,y,x=q[:,2],q[:,1],q[:,0]
            # dietro: righe dalla fronte alla nuca; guance chiare con due righe
            r=ss(.50,.76,.5+.5*np.cos(2*np.pi*(z+.0035*w2)/.0135)+.25*(fine-.5))*(1-ss(.020,.032,np.abs(z)))*ss(.005,.02,y)
            gu=ss(.62,.85,.5+.5*np.cos(2*np.pi*(y+.25*x+.006*w1)/.021))*ss(.026,.034,np.abs(z))*.75*ss(-.03,-.02,y);c=mix(mix(GRIGIO,CHIARO,.35),CREMA,.55*ss(-.012,-.035,y));k=np.maximum(r*.9,gu)
            fl=-(R[0]+0*p)
            F=campiona(IM,TPS(np.c_[z,y]));vis=ss(.10,.42,nl[:,0])*ss(.0,.014,x)
            if nome=='testa':c=mix(c,F,vis);k=k*(1-vis);pelo*=1-W_*vis*.85
            else:
                dentro=ss(.10,.45,nl[:,0])*ss(.10,.3,u);orlo=ss(.80,.97,u);c=mix(mix(C('#7d6c58'),C('#5a4c3f'),orlo),mix(C('#cfae9b'),C('#d9cbb6'),ss(.35,.65,fbm(p*[1,.3,1],.006,41))),dentro*(1-orlo*.6));k=np.zeros(len(p));pelo*=1-W_*dentro*.5
        col+=c*W_[:,None];scu+=k*W_;flusso+=fl*W_[:,None]
    T=flusso-n*(flusso*n).sum(1,keepdims=True);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
    lic=sum(N(p+T*(j*.0011),.00075,51) for j in range(-5,6))/11;ciu=sum(N(p+T*(j*.002),.0026,61) for j in range(-4,5))/9
    lic=(lic-lic.mean())/lic.std();ciu=(ciu-ciu.mean())/ciu.std()
    scu=np.clip(scu+.10*lic*pelo*(scu>.05),0,1)   # bordi sfrangiati dal pelo
    out=mix(col,SCURO+0*col,scu*.90)
    lum=1+pelo*(.20*lic+.08*ciu)*(1-.35*scu);out=out*lum[:,None]+pelo[:,None]*np.clip(lic-1.25,0,2)[:,None]*26
    ao=np.clip(.5*(g.campo(p+n*.012)/.012)+.5*(g.campo(p+n*.035)/.035),0,1);terra=ss(0,.035,p[:,1]+.02*(n[:,1]+1)*.5);out*=(.50+.50*ao)[:,None]*(.72+.28*terra)[:,None]
    return np.clip(out,0,255)
def fai(k,nt=3000,tex=1024):
    global IM,CUSCI
    CUSCI=k=='pancia-in-su'
    g=POSE[k]();IM=foto(g.dorme);m=maglia(g,*LIM[k])
    v,f=fast_simplification.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_reduction=1-nt/len(m.faces),agg=4)
    vm,ind,uv=xatlas.parametrize(v,f);P=v[vm];
    a=xatlas.Atlas();a.add_mesh(v,f);co=xatlas.ChartOptions();co.max_iterations=4;co.max_cost=6;po=xatlas.PackOptions();po.resolution=tex;po.padding=3;po.bilinear=True;a.generate(co,po);vm,ind,uv=a[0];P=v[vm].astype(float);Nn=normali(g,P,.0015)
    print(k,'tri',len(ind),'vert',len(P),'carte',a.chart_count,'uso',a.utilization)
    pos=np.zeros((tex,tex,3));nor=np.zeros((tex,tex,3));ok=np.zeros((tex,tex),bool);X=uv*tex-.5
    for tr in ind:
        q=X[tr];lo=np.floor(q.min(0)).astype(int)-1;hi=np.ceil(q.max(0)).astype(int)+2;lo=np.maximum(lo,0);hi=np.minimum(hi,tex);xs,ys=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]))
        M=np.array([[q[1,0]-q[0,0],q[2,0]-q[0,0]],[q[1,1]-q[0,1],q[2,1]-q[0,1]]]);D=np.linalg.det(M)
        if abs(D)<1e-9:continue
        b=np.linalg.solve(M,np.stack([xs.ravel()-q[0,0],ys.ravel()-q[0,1]]));w=np.stack([1-b[0]-b[1],b[0],b[1]],1);i=(w>-.02).all(1);pos[ys.ravel()[i],xs.ravel()[i]]=w[i]@P[tr];nor[ys.ravel()[i],xs.ravel()[i]]=w[i]@Nn[tr];ok[ys.ravel()[i],xs.ravel()[i]]=True
    p=pos[ok];n=nor[ok];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    c=np.concatenate([dipingi(g,p[i:i+60000],n[i:i+60000]) for i in range(0,len(p),60000)])
    T=np.zeros((tex,tex,3),np.uint8);T[ok]=c.astype(np.uint8);buco=(~ok).astype(np.uint8)
    for _ in range(8):   # margine attorno alle carte
        kern=np.ones((3,3));s_=cv2.filter2D(T.astype(np.float32)*(buco==0)[...,None],-1,kern);q_=cv2.filter2D((buco==0).astype(np.float32),-1,kern);nu=(buco==1)&(q_>0);T[nu]=(s_[nu]/q_[nu][:,None]).astype(np.uint8);buco[nu]=0
    T[buco==1]=(110,96,78)
    np.savez(k+'.npz',P=P,N=Nn,UV=uv,I=ind,T=T,testa=np.r_[g.T[0],g.T[1].ravel()]);return P,Nn,uv,ind,T
if __name__=='__main__':
    for k in sys.argv[1:] or POSE:fai(k,{'in-piedi':2300}.get(k,2800))
