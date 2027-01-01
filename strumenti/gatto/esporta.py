import numpy as np,base64,io,os
from PIL import Image
import struct
D='/home/user/home-design/3d/materiali/';out=[];righe=[]
for k in('arrotolato','seduto','in-piedi','pancia-in-su'):
    z=np.load(k+'.npz');P,N,UV,I,T,h=[z[a] for a in('P','N','UV','I','T','testa')]
    lo=P.min(0);d=P.max(0)-lo;b=struct.pack('<2I6f',len(P),I.size,*lo,*d)+np.round((P-lo)/d*65535).astype('<u2').tobytes()+np.round(np.clip(UV,0,1)*65535).astype('<u2').tobytes()+I.astype('<u2').tobytes()+np.round(N*127).astype('i1').tobytes()
    open(D+f'gatto-{k}.bin','wb').write(b);im=Image.fromarray(T);f=io.BytesIO();im.save(f,'webp',quality=62,method=6);open(D+f'gatto-{k}.webp','wb').write(f.getvalue())
    righe.append(f"'gatto-{k}':'data:image/webp;base64,{base64.b64encode(f.getvalue()).decode()}'");out.append(f"'{k}':['{base64.b64encode(b).decode()}',{[round(float(x),4) for x in h]}]");print(k,len(b),len(f.getvalue()))
# stoffe dell'alberello
t=Image.open('tree.jpg')
def piana(im,n,nome,media):   # toglie le ombre larghe e porta a specchio
    import cv2
    a=np.asarray(im.convert('RGB').resize((n,n),Image.LANCZOS)).astype(np.float32);m=cv2.GaussianBlur(a,(0,0),n/5,borderType=cv2.BORDER_REFLECT);a=np.clip(a/m*np.array(media),0,255).astype(np.uint8);f=io.BytesIO();Image.fromarray(a).save(f,'jpeg',quality=78);open(D+nome+'.jpg','wb').write(f.getvalue());righe.append(f"'{nome}':'data:image/jpeg;base64,{base64.b64encode(f.getvalue()).decode()}'");Image.fromarray(a).save('/tmp/gatto/'+nome+'.png');print(nome,len(f.getvalue()),a.mean((0,1)))
piana(t.crop((520,695,680,855)),160,'ingresso-peluche',(176,167,157));piana(t.crop((314,245,364,415)).resize((160,160)),160,'ingresso-sisal',(216,193,152))
b=Image.open('/tmp/rif/16-tiragraffi-intero-con-gatto.jpg');print(b.size);s=b.width/640;piana(b.crop((int(392*s),int(655*s),int(465*s),int(705*s))),96,'ingresso-setole',(112,90,62))
open('dati.js','w').write("Object.assign(MATERIALI,{"+','.join(righe)+"});\nconst GATTI={"+','.join(out)+"};\n")
