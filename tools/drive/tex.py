import numpy as np,cv2
rng=np.random.default_rng(7)
def tn(n,b,seed=0): # tileable 1/f noise
    r=np.random.default_rng(seed);f=np.fft.fft2(r.standard_normal((n,n)));k=np.fft.fftfreq(n)*n;kx,ky=np.meshgrid(k,k);K=np.hypot(kx,ky);K[0,0]=1;a=np.fft.ifft2(f/K**b).real;a-=a.mean();return a/a.std()
def band(n,lo,hi,seed):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.standard_normal((n,n)));k=np.fft.fftfreq(n)*n;kx,ky=np.meshgrid(k,k);K=np.hypot(kx,ky);a=np.fft.ifft2(f*np.exp(-((K-(lo+hi)/2)/((hi-lo)/2))**2)).real;return a/a.std()
def nm(h,s):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s;l=np.sqrt(dx*dx+dy*dy+1);return np.dstack([1/l,dy/l,-dx/l])*.5+.5 #BGR
sv=lambda n,i,q=82:cv2.imwrite(f'tex/{n}.webp',(np.clip(i,0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q])
# asfalt: tosh donalari (tileable voronoi)
n=768;m=5200;p=rng.random((m,2))*n;from scipy.spatial import cKDTree
P=np.vstack([p+[a*n,b*n] for a in(-1,0,1) for b in(-1,0,1)]);T=cKDTree(P);yy,xx=np.mgrid[0:n,0:n];d,i=T.query(np.dstack([yy,xx]).reshape(-1,2),k=2);d1=d[:,0].reshape(n,n);d2=d[:,1].reshape(n,n);ix=(i[:,0]%m).reshape(n,n)
g=rng.random(m)[ix];edge=np.clip((d2-d1)/3.2,0,1);h=edge*(.45+.55*g)+.1*band(n,60,160,3)
v=.33+.085*(g-.5)*edge+.05*(edge-.6)+.012*tn(n,1.6,1)+.014*band(n,90,240,5);warm=(rng.random(m)[ix]-.5)*.02*edge
sp=(g>.965)&(edge>.7);v=np.where(sp,v+.12,v)
sv('asph',np.dstack([v*1.03-warm,v,v*.985+warm]),80);sv('asphn',nm(cv2.GaussianBlur(h,(0,0),.8),1.5),78)
# yirik dog'lar (yo'l bo'yicha kichik takror)
b=tn(256,1.9,9);sv('mac',np.dstack([np.clip(.5+.11*b,0,1)]*3),80)
# maysa: minglab tig'
n=1024;G=np.zeros((n,n,3),np.float32);G[:]=(.045,.10,.085);H=np.zeros((n,n),np.float32);big=tn(n,1.1,4)*.7
for L in range(4):
    for k in range(15000):
        x,y=rng.random(2)*n;a=rng.normal(0,.9)+rng.choice([0,np.pi]);l=rng.uniform(9,24);t=big[int(y),int(x)]
        u=rng.random();c=np.array([.10+.05*u,.25+.17*u+.03*t,.17+.13*u+.035*t])*(.55+.17*L);
        if rng.random()<.07:c=np.array([.2,.42,.44])*(.6+.13*L)
        x2=x+np.sin(a)*l;y2=y+np.cos(a)*l;mx=(x+x2)/2+rng.normal(0,2);my=(y+y2)/2
        for ox in((0,) if 26<x<n-26 else(-n,0,n)):
            for oy in((0,) if 26<y<n-26 else(-n,0,n)):
                q=np.array([[x+ox,y+oy],[mx+ox,my+oy],[x2+ox,y2+oy]])*16
                cv2.polylines(G,[q.astype(int)],False,c.tolist(),1 if rng.random()<.6 else 2,cv2.LINE_AA,4)
sv('grass',np.clip(G*1.12,0,1),74)
# beton
n=512;c=.60+.03*tn(n,1.5,11)+.02*band(n,80,200,12);sv('conc',np.dstack([c*.97,c,c*1.01]),78)
# barg kartasi (alfa)
n=512;im=np.zeros((n,n,4),np.float32)
for L in range(3):
    for k in range(620):
        q=int(rng.integers(0,9));t=rng.random()*6.283;r=np.sqrt(rng.random())*78;x=256+r*np.cos(t)+(0 if q==0 else 135*np.cos(q*.785));y=256+r*np.sin(t)+(0 if q==0 else 128*np.sin(q*.785));a=rng.random()*180;s=rng.uniform(9,17);u=rng.random();sh=.5+.25*L+.18*(1-y/n);c=np.array([.07+.04*u,.28+.17*u,.17+.13*u])*sh
        msk=np.zeros((n,n),np.uint8);cv2.ellipse(msk,(int(x*8),int(y*8)),(int(s*8),int(s*3.6)),a,0,360,255,-1,cv2.LINE_AA,3)
        x0,x1,y0,y1=int(max(0,x-20)),int(min(n,x+20)),int(max(0,y-20)),int(min(n,y+20));mm=msk[y0:y1,x0:x1,None]/255.
        im[y0:y1,x0:x1,:3]=im[y0:y1,x0:x1,:3]*(1-mm)+c*mm;im[y0:y1,x0:x1,3:]=np.maximum(im[y0:y1,x0:x1,3:],mm)
al=im[...,3];rgb=im[...,:3].copy();bl=cv2.GaussianBlur(rgb*al[...,None],(0,0),9);wa=cv2.GaussianBlur(al,(0,0),9)[...,None]+1e-3;rgb=rgb+(1-al[...,None])*bl/wa
sv('leaf',np.dstack([rgb,al]),80)
sv('bark',(lambda b:np.dstack([.20+b,.25+b,.31+b]))(.05*cv2.resize(band(256,20,60,8),(256,256))*1+.03*np.repeat(np.sin(np.arange(256)/256*6.283*18+1.5*tn(256,2,3)[0])[None],256,0)),78)
# osmon 2048x1024 (yuqori yarim shar + ufq): perspektiv bulut qatlami
W,Hh=2048,768;az=np.linspace(0,2*np.pi,W,endpoint=False);el=np.linspace(np.pi/2,-.06,Hh);A,E=np.meshgrid(az,el)
z=np.clip(np.sin(E),0,1);base=np.dstack([.80-.18*z**.5*1.0,.62-.33*z**.45,.46-.36*z**.4]) # BGR
hz=np.exp(-np.clip(E,0,2)*9)[...,None];base=base*(1-hz*.75)+np.array([.86,.82,.76])*hz*.75
N=1024;c1=tn(N,1.75,21);c2=tn(N,1.35,22)
R=1/np.maximum(np.sin(np.maximum(E,.035)),.035);u=np.cos(A)*R*np.cos(E)*190;w=np.sin(A)*R*np.cos(E)*190
def smp(t,u,w,s=1):return cv2.remap(t.astype('f'),((u*s)%N).astype('f'),((w*s)%N).astype('f'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def dens(u,w):return smp(c1,u,w)+.35*smp(c2,u,w,2.3)+.16*smp(c2,u,w,5.1)
D=dens(u,w);cov=np.clip((D-.62)/.95,0,1);sun=np.clip(dens(u+16,w-12)-.35,0,3);lit=np.exp(-sun*.55);col=np.array([.80,.76,.73])*.86*(1-lit[...,None])+np.array([1,1,1])*lit[...,None]
fade=np.clip((E-.05)/.16,0,1);al=(cov**.75*fade*.93)[...,None];sky=base*(1-al)+col*al
# uzoq tog'lar
prof=lambda s,a,b:b+a*np.interp(np.arange(W),np.arange(W),(lambda q:(q-q.min())/(q.max()-q.min()))(np.fft.ifft(np.fft.fft(np.random.default_rng(s).standard_normal(W))/np.maximum(np.abs(np.fft.fftfreq(W)*W),3)**1.45).real))
for s,a,b,cl in((5,.085,.012,(.78,.70,.62)),(6,.045,.004,(.66,.60,.50))):
    pr=prof(s,a,b);k=np.clip((pr[None]-E)*420,0,1)[...,None];snow=np.clip((E-pr.max()*.62)*30,0,1)[...,None]*.5 if s==5 else 0;sky=sky*(1-k)+(np.array(cl)*(1-snow)+np.array([.93,.9,.88])*snow)*k
sv('sky',sky,80)
