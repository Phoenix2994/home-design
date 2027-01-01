import numpy as np,sys,trimesh,fast_simplification
from skimage.measure import marching_cubes
from corpo import *
def maglia(g,lo,hi,passo=.0032):
    n=[int((b-a)/passo)+1 for a,b in zip(lo,hi)];G=np.stack(np.meshgrid(*[a+np.arange(m)*passo for a,m in zip(lo,n)],indexing='ij'),-1).reshape(-1,3)
    d=np.concatenate([g.campo(G[i:i+400000]) for i in range(0,len(G),400000)]).reshape(n)
    d=np.maximum(d,(.0005-G[:,1]).reshape(n))
    v,f,_,_=marching_cubes(d,0,spacing=(passo,)*3);v+=np.array(lo);m=trimesh.Trimesh(v,f,process=True)
    if m.volume<0:m.invert()
    return max(m.split(only_watertight=False),key=lambda q:len(q.faces))
def normali(g,p,e=.0008):
    n=np.stack([g.campo(p+np.eye(3)[i]*e)-g.campo(p-np.eye(3)[i]*e) for i in range(3)],1);return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
LIM={'pancia-in-su':((-.37,-.005,-.15),(.35,.23,.23)),'in-piedi':((-.36,-.005,-.09),(.33,.43,.09)),'seduto':((-.2,-.005,-.13),(.2,.45,.16)),'arrotolato':((-.2,-.005,-.2),(.21,.17,.21))}
if __name__=='__main__':
    import cv2
    for k in sys.argv[1:] or POSE:
        g=POSE[k]();m=maglia(g,*LIM[k]);print(k,len(m.faces),m.extents.round(3),m.is_watertight,len(m.split(only_watertight=False)));m.export(f'{k}.ply')
