# 12 shot "Kota Bintang Jatuh". Jalankan: blender -b --factory-startup -P shots.py -- <shot|semua> [persen] [sampel] [langkah] [lanjut]
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kota import *; from efek import *; from gerak import *
GOLD=(1.,.60,.22); ISI={'d':26}
def lampu_titik(nama,pos,daya,warna=GOLD,r=.3):
    q=bpy.data.objects.new(nama,bpy.data.lights.new(nama,'POINT')); q.data.energy=daya; q.data.color=warna; q.data.shadow_soft_size=r; q.location=pos; bpy.context.scene.collection.objects.link(q); return q
def kunci(o,fn,f0,f1):
    for f in range(f0-2,f1+3):
        d=fn((f-f0)/FPS)
        for k,v in d.items():
            if k=='daya': o.data.energy=v; o.data.keyframe_insert('energy',frame=f)
            else: setattr(o,k,v); o.keyframe_insert(k,frame=f)
def jatuh(p0,p1,T): a,b=Vector(p0),Vector(p1); return lambda t:a+(b-a)*(max(-.4,min(1,t/T)) if t<T else 1)
def bintang_jatuh(E,p0,p1,f0,T,s=.6,lampu=900,besar=1.,sd=1):
    """Satu bintang jatuh lengkap: ekor, cahaya berjalan, benturan, debu, percikan, pantulan kecil."""
    j=jatuh(p0,p1,T); f1=f0+int(T*FPS); o,_=bintang(f'jatuh{sd}'); L=lampu_titik(f'lj{sd}',p0,0); P=Vector(p1)
    def mv(t):
        u=t-T; h=0 if u<0 else 1.1*besar*abs(math.sin(u*7))*math.exp(-3.2*u); v=t>-.35
        return {'location':(j(t) if u<0 else P+Vector((0,0,h))),'scale':(s,)*3 if v else (0,0,0),'rotation_euler':(math.sin(t*2)*.2,t*9 if u<0 else 9*T+(1-math.exp(-3*u))*2.2,0)}
    kunci(o,mv,f0,f0+110); kunci(L,lambda t:{'location':(j(t) if t<T else P)+Vector((0,0,.5)),'daya':0 if t<-.35 else lampu*(.8 if t<T else .35+3.2*math.exp(-(t-T)*9))},f0,f0+110)
    E.ekor(j,f0,f1,w=.62*s/.6,k=10); E.cahaya(lambda f:o.matrix_world.translation,2.6*s/.6,GOLD,.8,f0-8); E.percikan(p1,f1,n=int(120*besar),v=(4,13*besar),sd=sd,w=.03*besar); E.debu(p1,f1,n=int(16*besar),r=(.35,.95*besar),jarak=3.2*besar,sd=sd); E.gelombang((P.x,P.y,.16),f1,R=5*besar,k=6); E.batu(p1,f1,n=int(12*besar),v=(3,8),uk=(.05,.18),sd=sd); return o
def warga(n,fn,f0,f1,pegas=1.,nama=None): c=Char(CAST[n],nama); main(c,fn,f0,f1,pegas); return c
def pelari(x,y0,yaw=0,fr=2.6,amp=1.,panik=1.,face='laugh',sd=0,arah=None):
    V=langkah(fr,amp)*.92; a=math.radians(yaw); return lambda t:{**lari(t+sd*.137,fr,amp,panik,sd=sd),'x':x+math.sin(a)*V*t,'y':y0-math.cos(a)*V*t,'yaw':yaw+4*nz(t,sd,1.),'face':face if (t*1.3+sd*.4)%1<.7 else 'grin'}

# ---------------------------------------------------------------- HOOK
def s01(sc,K,E,n):   # bintang melesat dari atas kepala lalu menghantam jalan
    K.main([(0,(.9,-10.5,1.0),(-.6,6,8.2),64,-7),(.36,(.75,-9.9,1.05),(0,8,5.2),62,-5,'in'),(.62,(.5,-9.0,1.25),(.3,9,1.6),58,3,'out'),(1.3,(.2,-7.2,1.5),(.3,9,1.9),52,1,'out')],1,n,tangan=1.3,guncang=[(.56,.85)])
    bintang_jatuh(E,(-9,-34,30),(.4,7,.75),1,.54,s=1.05,lampu=5200,besar=1.7,sd=1); E.ekor(jatuh((14,60,46),(5.5,34,.6),.9),8,35,w=.5); E.ekor(jatuh((-22,80,50),(-7,44,.6),1.1),1,34,w=.5)
    warga('dina',lambda t:add(poses(t,[(0,{'face':'awe','x':-1.55,'y':.6,'yaw':196,'np':-24,'aL':(15,14,0,20),'aR':(15,14,0,20)}),(.46,{'np':-14}),(.58,{'face':'shock','np':8,'sp':-12,'hipz':-.32,'fL':(.18,-.35,0,0),'fR':(.22,.2,0,0),'aL':(96,34,0,62),'aR':(104,30,0,58)},'out'),(.86,{'sp':4,'hipz':-.12,'aL':(150,22,0,20),'aR':(150,26,0,24),'face':'laugh'},'out')]),hidup(t,1)),1,n)
    warga('raka',lambda t:add(poses(t,[(0,{'x':2.5,'y':1.8,'yaw':160,'np':-22}),(.5,{'np':-10}),(.62,{'np':10,'sp':-14,'hipz':-.38,'fL':(.2,.3,0,0),'fR':(.25,-.35,0,0),'aL':(110,40,0,50),'aR':(90,42,0,66)},'out'),(.92,{'hipz':-.2,'sp':16,'pitch':8,'aL':(30,20,0,80),'aR':(-20,20,0,80)},'out')]),hidup(t,2)),1,n)
def s02(sc,K,E,n):   # crane naik: seluruh kota kejatuhan bintang dan warga berhamburan
    K.main([(0,(-2.4,-6,2.0),(0,9,2.6),60,5),(.7,(-1.6,-10,7.2),(0,14,3.4),58,-2,'io'),(1.55,(.4,-13.5,12.6),(0,18,1.8),55,0,'out')],1,n,guncang=[(.32,.22),(.8,.18)])
    for i,(x,y,t) in enumerate([(2.1,6,.30),(-2.6,15,.62),(1.2,24,.95),(-7.6,8.5,1.2),(3,35,.5),(-3,44,1.1)]): bintang_jatuh(E,(x+13,y+26,40),(x,y,.6),1+int(t*30)-14,.48,s=.62,lampu=2200,besar=1.,sd=i+2)
    for i,(c,x,y,yaw) in enumerate([('raka',-2.2,5.5,170),('dina',1.3,3.2,186),('joko',-3.4,9,150),('pakrt',2.9,9.5,10),('nenek',-.6,12.5,200)]): warga(c,pelari(x,y,yaw,2.5+.12*i,.95,sd=i),1,n,2.4)
# ---------------------------------------------------------------- ATURAN
def s03(sc,K,E,n):   # nenek menancapkan bintang ke tiang listrik
    I=M('#3a4152',.35,metal=.8); box('panelbox',(0,-1.05,1.7),(1.5,.6,2.6),I,.08); bpy.ops.mesh.primitive_torus_add(major_radius=.72,minor_radius=.11,location=(0,-1.42,2.25),rotation=(math.pi/2,0,0)); t=bpy.context.object; t.data.shade_smooth(); t.data.materials.append(M('#d8a23c',.25,metal=1.)); [box('kabel',(sx*.45,-1.0,3.5),(.09,.09,1.4),M('#15171d',.5),.02) for sx in (-1,1)]
    for o in bpy.data.objects:
        if o.name.startswith(('panelbox','Torus','kabel')) and o.parent is None: o.location.x+=6.2; o.location.y+=5.2
    X,Y=6.2,3.75; T=.46
    ISI['d']=170; K.main([(0,(X-8.4,Y-3.2,1.7),(X-.2,Y-.9,3.0),50,-6),(.36,(X-8.1,Y-3.1,1.7),(X-.2,Y-.8,3.6),50,-4),(.52,(X-7.6,Y-2.8,1.9),(X-.2,Y-.8,2.8),48,3,'out'),(.95,(X-7.3,Y-2.7,2.0),(X-.2,Y-.8,2.9),47,1)],1,n,tangan=1.2,guncang=[(T,.42)])
    s,_=bintang('s',False); s.scale=(.62,)*3
    def pn(t): return add(poses(t,[(0,{'x':X+.1,'y':Y-2.0,'yaw':204,'face':'determined','hipz':-.35,'sp':14,'aL':(120,-2,0,30),'aR':(120,-2,0,30),'fL':(.1,-.25,0,0),'fR':(.1,.25,0,0)}),(.2,{'hipz':-.62,'sp':-14,'aL':(172,0,0,46),'aR':(172,0,0,46),'np':-12},'io'),(.36,{'z':.75,'hipz':0,'sp':-6,'y':Y-1.6},'out'),(T,{'z':.05,'sp':24,'y':Y-1.25,'aL':(62,2,0,10),'aR':(84,-4,0,4),'np':4,'hipz':-.25},'in'),(.62,{'z':0,'hipz':-.4,'sp':12,'face':'laugh'},'out'),(.95,{'hipz':-.05,'sp':-6,'aL':(18,26,0,40),'aR':(150,16,0,40)},'out')]),hidup(t,3))
    warga('nenek',pn,1,n,1.5)
    kunci(s,lambda t:{'location':keys(t,[(0,(X,Y-.95,3.1)),(.2,(X,Y-1.75,4.9)),(.36,(X,Y-1.3,5.4),'out'),(T,(X,Y+.02,2.25),'in')]),'rotation_euler':(0,keys(t,[(0,.3),(T,0),(T+.12,.35,'out'),(.9,0,'back')]),0)},1,n); L=lampu_titik('l',(X-.3,Y-1.2,2.8),300); kunci(L,lambda t:{'daya':130 if t<T else 130+1500*math.exp(-(t-T)*7)+160*(1+nz(t,3,14))},1,n)
    f=1+int(T*30); E.percikan((X,Y-.1,2.25),f,n=150,v=(3,11),arah=(-.4,-1,.35),sebar=1.5,w=.02); E.percikan((X,Y-.1,2.25),f+3,n=70,v=(2,7),warna=(.45,.75,1.),w=.016,sd=5,stream=.35); E.cahaya((X,Y-.35,2.25),2.0,GOLD,.55); E.gelombang((X,Y-1,.2),f,R=3.2,k=3)
def s04(sc,K,E,n):   # listrik merambat, jendela rumah menyala satu per satu
    f0=6; i=4; jendela(i,1,0.)
    for j in range(8): pass
    ms=sorted((m for m in bpy.data.materials if m.name.startswith(f'rumah{i}_jendela')),key=lambda m:m.name)
    for j,m in enumerate(ms):
        e=m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; a=f0+[0,3,6,9,12,3,9][j%7]
        for f,v in ((1,0),(a,0),(a+1,9),(a+3,1.2),(a+5,3.4),(60,3.)): e.default_value=v; e.keyframe_insert('default_value',frame=f)
    q=bpy.data.objects['rumah4_lampu']; [(setattr(q.data,'energy',v),q.data.keyframe_insert('energy',frame=f)) for f,v in ((1,0),(f0,0),(f0+2,260),(f0+5,60),(f0+9,170))]
    # rumah4 ada di kiri menghadap +x
    ISI['d']=260; K.main([(0,(7.6,3.6,1.5),(-7.4,5.5,4.0),50,4),(.35,(7.2,3.8,1.6),(-7.4,5.5,4.1),50,2),(1.45,(5.2,4.6,2.0),(-7.6,5.5,4.3),50,-1,'out')],1,n)
    L=lampu_titik('l',(-5.6,5.5,3.),0); kunci(L,lambda t:{'daya':0 if t<.18 else 900*math.exp(-(t-.18)*3)+260},1,n)
    warga('nenek',lambda t:add(poses(t,[(0,{'x':-6.0,'y':3.0,'yaw':150,'np':-8,'face':'neutral'}),(.2,{'hipz':-.3,'sp':8,'aL':(20,10,0,50),'aR':(20,10,0,50)}),(.4,{'yaw':95,'hipz':0,'z':.55,'face':'laugh','aL':(166,22,0,12),'aR':(162,24,0,14),'sp':-8},'out'),(.58,{'z':0,'hipz':-.32,'sp':8},'in'),(.78,{'z':.4,'hipz':0,'sp':-8},'out'),(.95,{'z':0,'hipz':-.28,'sp':6},'in'),(1.15,{'hipz':-.04,'sp':-5},'out')]),hidup(t,4)),1,n)
    warga('dina',lambda t:add(poses(t,[(0,{'x':-6.1,'y':8.3,'yaw':215,'face':'awe','np':-10}),(.35,{'np':-14}),(.55,{'aL':(70,20,0,110),'aR':(70,20,0,110),'face':'grin','sp':-6},'out')]),hidup(t,5)),1,n)
    E.percikan((-6.1,5.5,4.6),f0,n=90,v=(2,8),arah=(1,0,.3),sebar=1.6,w=.022); E.bara(((-8,4),(0,12),(.3,6)),26,r=.028,k=4)
# ---------------------------------------------------------------- BUKTI
def s05(sc,K,E,n):   # gerombolan lari ke kamera, kamera mundur di permukaan jalan
    V=langkah(2.7,1.)*.92; ISI['d']=420; K.main([(0,(1.7,-2.6,.8),(0,9,3.1),58,6),(1.25,(-1.0,-2.6-V*1.10,1.0),(.1,8-V,3.2),56,-5,'lin')],1,n,tangan=2.2,guncang=[(.2,.12),(.55,.14),(.9,.16)])
    for i,(c,x,y,p,fc) in enumerate([('nenek',.1,8.6,1,'laugh'),('raka',-1.95,10.0,1,'scream'),('dina',2.25,10.4,1,'laugh'),('joko',-3.6,12.6,.2,'grin'),('pakrt',3.9,12.9,1,'scream')]): warga(c,pelari(x,y,0,2.7-.05*i,1.,p,fc,sd=i*1.7),1,n,2.6)
    for i,(c,x,y) in enumerate([('dina',-1.0,14.4),('raka',1.4,14.9),('joko',.2,17.0)]): warga(c,pelari(x,y,0,2.6,.95,1,sd=9+i),1,n,2.6,) if False else main(Char(CAST[c],c+'_b'),pelari(x,y,0,2.6,.95,1,sd=9+i),1,n,2.6)
    for i,(x,y,t) in enumerate([(-6.0,18,.1),(5.6,24,.5),(-1,31,.75)]): bintang_jatuh(E,(x+10,y+30,40),(x,y,.6),1+int(t*30)-10,.45,s=.6,lampu=2600,besar=1.2,sd=i+11)
    for i in range(10): E.debu((random.Random(i).uniform(-3,3),10-i*1.15,.1),2+i*3,n=5,r=(.2,.5),jarak=.9,al=.4,dekat=(.3,.3,.45),sd=i)
def s06(sc,K,E,n):   # berebut: tiga orang menerjang satu bintang, slow motion saat melayang
    def w(t): return keys(t,[(0,0.),(.36,.36,'lin'),(.80,.56,'lin'),(1.27,1.02,'lin')])
    P=(0,8,.55); T=.62
    ISI['d']=260; K.main([(0,(-3.9,-2.6,1.6),(-.2,8,2.0),50,-6),(.36,(-3.2,-2.8,1.3),(0,8,2.1),49,-3),(.80,(-.6,-3.0,1.0),(0,8,2.0),47,3,'lin'),(1.27,(1.9,-1.6,1.1),(0,8,2.1),45,5,'out')],1,n,guncang=[(.92,.5)])
    s,_=bintang('s',False); L=lampu_titik('l',(0,8,1.4),900)
    kunci(s,lambda t:{'location':(0,8,keys(w(t),[(0,.6),(T,.7),(T+.1,.55),(T+.42,3.9,'out')])),'scale':(.6,)*3,'rotation_euler':(0,w(t)*2.4,w(t)*1.5)},1,n); kunci(L,lambda t:{'location':(0,7.6,1.2+keys(w(t),[(T,0),(T+.42,2.8,'out')])),'daya':900},1,n)
    def terjang(x0,yaw,sd,H):
        a=math.radians(yaw); d=Vector((math.sin(a),-math.cos(a)))
        def fn(t):
            u=w(t); k=keys(u,[(0,-8.6),(.2,-7.0,'lin'),(T,-4.5+sd*.15,'lin'),(T+.3,-4.2,'out')]); z=0 if u<.2 else max(0,H*4*((u-.2)/(T-.2))*(1-(u-.2)/(T-.2))); base={'x':x0[0]+d.x*k,'y':x0[1]+d.y*k,'yaw':yaw,'z':z+keys(u,[(0,0),(.2,0),(T,.42)])}
            if u<.2: return {**lari(t+sd,3.,1.,0,14),**base,'face':'determined'}
            return {**poses(u,[(.2,{'pitch':14,'hipz':-.3,'aL':(60,8,0,60),'aR':(60,8,0,60)}),(.36,{'pitch':52,'hipz':0,'sp':-10,'np':-34,'aL':(168,6,0,4),'aR':(160,8,0,8),'fL':(0,-.5,.3,0),'fR':(0,-.8,.15,0),'face':'scream' if sd!=1 else 'laugh'},'out'),(T,{'pitch':80,'sp':-8,'np':-30},'in'),(T+.08,{'pitch':84,'sp':12,'np':8,'face':'shock','aL':(150,30,0,30),'aR':(150,30,0,30)},'out'),(T+.35,{'np':-28,'sp':-12},'out')]),**base}
        return fn
    warga('raka',terjang((0,7.5),82,0,.75),1,n,1.9); warga('joko',terjang((0,8.3),-84,1,.95),1,n,1.9); warga('dina',terjang((0,8.9),0,2,1.25),1,n,1.9)
    f=1+int(.92*30); E.debu((0,8,.1),f,n=34,r=(.5,1.4),jarak=4.2,sd=7,al=.85); E.percikan((0,8,.6),f,n=130,v=(4,13),w=.028); E.batu((0,8,.2),f,n=10,v=(3,7),uk=(.05,.14)); E.gelombang((0,8,.16),f,R=5,k=5); E.cahaya(lambda f:s.matrix_world.translation,2.4,GOLD,.6); E.bara(((-4,4),(4,13),(.3,5)),40,r=.026,k=5)
# ---------------------------------------------------------------- TOKOH
def s07(sc,K,E,n):   # Bimo sendirian, warga lewat jadi bayangan buram di depan
    jendela(5,None,0.); X,Y=-5.6,14.2
    K.main([(0,(X+7.0,Y-6.4,2.9),(X-.05,Y,3.7),38,2),(.6,(X+6.0,Y-5.6,3.05),(X-.05,Y,3.8),37,0),(1.3,(X+4.7,Y-4.5,3.2),(X-.05,Y,4.0),36,-1.5,'out')],1,n,fokus=lambda t:(X,Y-.5,4.4),f=1.1)
    warga('bimo',lambda t:add(poses(t,[(0,{'x':X,'y':Y,'yaw':64,'face':'neutral','ny':-26,'np':-6,'aL':(6,6,0,18),'aR':(6,6,0,18)}),(.24,{'face':'blink','np':4}),(.36,{'ny':2,'np':7,'face':'worried','sp':5},'io'),(.72,{'face':'worried'}),(.85,{'np':16,'sp':12,'face':'sad','hipz':-.07,'aL':(12,2,0,12),'aR':(12,2,0,12)},'io')]),hidup(t,6,1.2)),1,n,.8)
    main(Char(CAST['joko'],'joko_lewat'),lambda t:{**lari(t,2.8,1.,1,12),'x':X+4.7+.67*11*(t-.10),'y':Y-4.3+.74*11*(t-.10),'yaw':138,'face':'laugh'},1,n,2.6)
    main(Char(CAST['raka'],'raka_jauh'),pelari(X+3.4,Y+7,176,2.6,1.,1,sd=2),1,n,2.6); main(Char(CAST['dina'],'dina_jauh'),pelari(X+5.2,Y+9.5,184,2.5,1.,1,sd=5),1,n,2.6)
    rim((X-3,Y+3,6.5),(X,Y,4),(.45,.6,1.),420); lampu_titik('h',(X+2.6,Y-3.4,4.2),120,(1,.72,.45),.8); E.bara(((X-4,X+4),(Y-4,Y+3),(1,6)),26,r=.022,k=3)
def s08(sc,K,E,n):   # mundur: satu-satunya rumah gelap di kota yang terang. Jaring kosong terlepas dari tangan
    jendela(5,None,0.); X,Y=-5.0,14.6
    K.main([(0,(X+6.2,Y-2.0,2.7),(X-.4,Y+.2,3.0),48,-2),(2.0,(X+9.4,Y-4.6,4.3),(X-2.6,Y+1.4,4.0),62,1,'io')],1,n,tangan=.7)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.05,depth=3.0); tg=bpy.context.object; tg.data.materials.append(M('#a87542',.6)); bpy.ops.mesh.primitive_torus_add(major_radius=.55,minor_radius=.045,location=(0,0,2.0),rotation=(math.pi/2,0,0)); r=bpy.context.object; r.data.materials.append(M('#d9d9de',.3,metal=.8)); r.parent=tg
    bpy.ops.mesh.primitive_cone_add(vertices=18,radius1=.53,radius2=.12,depth=1.1,end_fill_type='NOTHING',location=(0,.55,2.0),rotation=(-math.pi/2,0,0)); j=bpy.context.object; w=j.modifiers.new('w','WIREFRAME'); w.thickness=.03; j.data.materials.append(M('#f0f0f4',.7)); j.parent=tg
    kunci(tg,lambda t:{'location':(X+.35,Y-1.15,keys(t,[(0,1.6),(.62,1.6),(1.08,.18,'in')])),'rotation_euler':(keys(t,[(0,.06),(.62,.06),(1.08,1.52,'in'),(1.2,1.38,'out'),(1.34,1.52,'in')]),0,.5)},1,n)
    warga('bimo',lambda t:add(poses(t,[(0,{'x':X,'y':Y,'yaw':66,'face':'sad','np':12,'sp':8,'aL':(8,3,0,12),'aR':(42,2,0,34)}),(.35,{'hipz':-.02,'sp':-3,'np':4}),(.62,{'sp':17,'np':26,'hipz':-.12,'aR':(10,2,0,10),'aL':(12,1,0,10)},'io'),(1.3,{'sp':19,'np':28})]),hidup(t,7,.8)),1,n,.6)
    rim((X-2,Y+4,7),(X,Y,3),(.45,.6,1.),500); lampu_titik('h',(X+3.5,Y-3.5,4.5),150,(1,.75,.5),.9);
# ---------------------------------------------------------------- ESKALASI
def s09(sc,K,E,n):   # cahaya merayap di wajah Bimo, dia menengadah, bintang raksasa datang
    jendela(5,None,0.); X,Y=-1.35,9.4; S=lambda t:Vector((3.2,64,58)).lerp(Vector((.9,12.5,1.6)),keys(t,[(0,.0),(.75,.22,'io'),(1.5,.95,'in')]))
    K.main([(0,(X+1.7,Y-5.6,.55),(X+.3,Y+1.5,3.4),56,-3),(.38,(X+1.6,Y-5.6,.55),(X+.4,Y+1.5,3.6),56,-3),(.80,(X+1.5,Y-5.5,.6),(X+1.4,Y+8,9.2),64,4,'io'),(1.5,(X+1.3,Y-5.2,.7),(X+1.5,Y+8,7.0),70,7,'in')],1,n,tangan=1.5,guncang=[(.7,.10),(1.0,.18),(1.25,.3)])
    warga('bimo',lambda t:add(poses(t,[(0,{'x':X,'y':Y,'yaw':176,'np':22,'sp':14,'hipz':-.08}),(.22,{'np':16}),(.52,{'np':-34,'sp':-8,'hipz':0,'aL':(14,12,0,24),'aR':(14,12,0,24)},'back'),(.95,{'sp':-13,'fL':(.12,-.35,0,0),'hipz':-.16,'hipy':-.12,'aL':(66,20,0,64),'aR':(12,22,0,30)},'io'),(1.4,{'aL':(118,14,0,60),'aR':(-8,34,0,22),'hipz':-.3,'sp':-17})]),hidup(t,8)),1,n)
    o,_=bintang('besar',False); kunci(o,lambda t:{'location':S(t),'scale':(2.3,)*3,'rotation_euler':(.2,t*7,0)},1,n); L=lampu_titik('l',(0,0,0),0,GOLD,1.); kunci(L,lambda t:{'location':S(t)+Vector((0,-2,0)),'daya':keys(t,[(0,2500),(.8,16000),(1.5,30000,'in')])},1,n)
    E.ekor(S,1,n,w=1.7,k=9,n=20,dt=.03); E.cahaya(lambda f:o.matrix_world.translation,6.5,GOLD,.6); E.bara(((-5,5),(5,18),(.2,8)),60,r=.03,k=6,naik=1.4)
def s10(sc,K,E,n):   # benturan. Waktu ditahan 2 frame saat kontak, lalu meledak, lalu melambat
    jendela(5,None,0.); T=.10; P=Vector((1.15,9.4,.75)); X,Y=-1.45,8.9; f=1+int(T*30)
    K.main([(0,(-.2,1.3,1.35),(.3,9.2,3.2),58,-4),(T,(-.2,1.3,1.35),(.3,9.2,2.6),58,-4),(T+.10,(-.35,-1.4,1.5),(-.45,9.2,2.5),66,5,'expo'),(1.62,(-.9,-.9,1.8),(-.75,9.2,2.3),60,0,'io')],1,n,tangan=1.4,guncang=[(T,1.5)])
    o,_=bintang('besar',False); j=jatuh((6.5,36,36),P,T); kunci(o,lambda t:{'location':j(t) if t<T else P+Vector((0,0,.45*abs(math.sin((t-T)*8))*math.exp(-(t-T)*4))),'scale':(1.25,)*3,'rotation_euler':(-.22,t*9 if t<T else .9+(-.6)*(1-math.exp(-(t-T)*5)),0)},1,n)
    L=lampu_titik('l',P+Vector((-.2,-1.2,1.3)),0,GOLD,.6); kunci(L,lambda t:{'daya':5000 if t<T else 1400+26000*math.exp(-(t-T)*8)+250*nz(t,4,12)},1,n)
    def b(t): return add(poses(t,[(0,{'x':X,'y':Y,'yaw':72,'sp':-12,'np':-24,'hipz':-.25,'aL':(112,14,0,62),'aR':(108,16,0,66),'face':'shock'}),(T+.03,{}),(T+.16,{'x':X-.75,'z':.55,'pitch':-34,'sp':26,'np':14,'hipz':0,'aL':(96,44,0,14),'aR':(104,40,0,18),'fL':(.1,.75,.4,0),'fR':(.1,.45,.55,0),'face':'scream'},'out'),(T+.46,{'x':X-1.25,'z':-.95,'pitch':-24,'sp':20,'np':20,'fL':(.12,1.25,.95,0),'fR':(.12,1.0,.95,0),'aL':(-38,20,0,12),'aR':(-42,24,0,10)},'in'),(T+.62,{'sp':-4,'np':-10,'pitch':-18,'face':'shock'},'out'),(1.2,{'np':2,'sp':10,'face':'shock'},'io')]),hidup(t,9,.6))
    warga('bimo',b,1,n,1.35)
    E.percikan(P,f,n=300,v=(6,24),hidup=(.5,1.9),w=.036,sd=2); E.percikan(P,f+2,n=130,v=(3,10),hidup=(.6,1.6),w=.022,sd=6,stream=.5); E.debu(P*1,f,n=46,r=(.7,2.1),jarak=7.5,hidup=(1.,2.2),sd=3,al=.5); E.debu(P,f+2,n=14,r=(.6,1.6),jarak=1.6,hidup=(1.,2.),sd=8,naik=1.6,cincin=False,al=.42); E.gelombang((P.x,P.y,.16),f,R=11,dur=.5,k=11); E.gelombang((P.x,P.y,.18),f+3,R=8,dur=.6,k=5); E.batu(P,f,n=46,v=(5,15),uk=(.08,.42)); E.cahaya(lambda f:o.matrix_world.translation,3.2,GOLD,.45); E.cahaya(P,9,(1,.8,.5),lambda ff:3.2*math.exp(-max(0,ff-f)*.45),f); E.bara(((-5,6),(3,15),(.2,7)),70,r=.03,k=6,naik=1.); kawah(P,E)
def kawah(P,E=None):
    r=random.Random(3); m=noisy_rock()
    for i in range(17): a=i*math.tau/17+r.uniform(-.1,.1); R=1.75+r.uniform(-.15,.35); box('kawah',(P.x+math.cos(a)*R,P.y+math.sin(a)*R,.12),(.75,.62,.32+r.random()*.3),m,.06,None,(r.uniform(-.2,.2),-.55+r.uniform(-.2,.2),a))
    bpy.ops.mesh.primitive_circle_add(vertices=40,radius=1.7,fill_type='NGON',location=(P.x,P.y,.075)); bpy.context.object.data.materials.append(M('#1a0d06',.8,emit=1.4,emitc=lin('#ff5a12')))
    if E:                                                     # retakan menyala
        L=[]
        for i in range(9):
            a=i*math.tau/9+r.uniform(-.2,.2); p=Vector((P.x+math.cos(a)*1.8,P.y+math.sin(a)*1.8,.09))
            for k in range(6): a+=r.uniform(-.5,.5); q=p+Vector((math.cos(a),math.sin(a),0))*r.uniform(.3,.62); L.append((p,q,1-k/6)); p=q
        def fn(E_,f): [E_.garis(a,b,.05*(.4+k),(1.,.34,.06),5*k*(1+.35*noise.noise(Vector((f*.12,k*9,0))))) for a,b,k in L]
        E.add(fn)
# ---------------------------------------------------------------- PUNCAK
def s11(sc,K,E,n):   # Bimo mengintip lewat asap, bintang masih terpejam
    jendela(5,None,0.); P=Vector((1.0,9.4,.95)); X,Y=-2.2,6.8; kawah(P,E)
    K.main([(0,(.35,-.2,4.6),(.0,9.2,2.2),50,3),(.55,(.5,.3,4.45),(.05,9.2,2.1),49,1),(1.05,(.7,1.0,4.3),(.15,9.2,2.0),47,-1)],1,n,tangan=.9,fokus=lambda t:keys(t,[(0,(X,Y-.5,4.2)),(.3,(X,Y-.5,4.2)),(.62,(1.0,9.0,1.0),'io')]),f=1.4)
    o,mt=bintang('b'); [setattr(e,'scale',(1,1,.13)) for e in mt[:2]]; kunci(o,lambda t:{'location':P+Vector((0,0,.05*math.sin(t*3))),'scale':(1.15*(1+.02*math.sin(t*5)),)*3,'rotation_euler':(-.18,-.14+.04*math.sin(t*2.4),-.62)},1,n)
    warga('bimo',lambda t:add(poses(t,[(0,{'x':X,'y':Y,'yaw':150,'sp':8,'np':0,'hipz':-.2,'aL':(74,12,0,70),'aR':(14,12,0,34),'fL':(.1,.3,0,0)}),(.4,{'sp':12,'hipx':.05}),(.75,{'sp':26,'np':-6,'hipz':-.34,'aL':(58,10,0,50),'aR':(-6,16,0,30),'hipy':.25},'io')]),hidup(t,10)),1,n,.8)
    L=lampu_titik('l',P+Vector((-.5,-1.3,1.1)),620,GOLD,.6); kunci(L,lambda t:{'daya':620+160*math.sin(t*5)},1,n); E.cahaya(lambda f:o.matrix_world.translation+Vector((0,.5,0)),3.4,GOLD,.5); E.sinar((1.0,10.1,1.3),5.5,k=.5); E.bara(((-4,5),(5,14),(.2,6)),46,r=.026,k=5); E.debu(P,-24,n=30,r=(.9,1.9),jarak=5,hidup=(2.4,4.2),al=.3,sd=4)
def s12(sc,K,E,n):   # bintang membuka mata, Bimo membalas dengan wajah takjub
    jendela(5,None,0.); P=Vector((.62,8.5,2.5)); X,Y=-.45,10.5; T=.07; B=.42
    K.main([(0,(.35,1.5,2.6),(.35,9.1,3.1),42,-3),(T,(.35,1.5,2.6),(.35,9.1,3.1),42,-3),(T+.22,(.15,2.2,2.8),(.15,9.1,3.3),41,1,'out'),(1.45,(-.1,3.1,3.0),(.05,9.1,3.5),40,0,'io')],1,n,tangan=.8,fokus=lambda t:(0,9.3,3.2),f=2.8,guncang=[(T+.02,.07)])
    o,mt=bintang('b'); kunci(o,lambda t:{'location':P+Vector((0,0,.08*math.sin(t*3.4)+keys(t,[(0,-.10),(T,-.16),(T+.16,.16,'out'),(.6,0)]))),'scale':tuple(.74*v for v in keys(t,[(0,(1.,1.,1.)),(T,(1.1,1.,.88)),(T+.14,(.92,1.,1.14),'out'),(.42,(1.,1.,1.),'back')])),'rotation_euler':(0,.10*math.sin(t*3),-.24)},1,n)
    for e in mt[:2]: kunci(e,lambda t:{'scale':(1,1,keys(t,[(0,.12),(T,.10),(T+.10,1.28,'out'),(.4,1.,'io'),(.98,1.),(1.03,.1),(1.09,1.)]))},1,n)
    kunci(mt[2],lambda t:{'scale':tuple(v*keys(t,[(0,.6),(.5,.6),(.66,1.6,'back')]) for v in (.05,.04,.035))},1,n)
    warga('bimo',lambda t:add(poses(t,[(0,{'x':X,'y':Y,'yaw':16,'ny':12,'nr':-3,'np':8,'sp':10,'face':'worried','aL':(20,10,0,40),'aR':(20,10,0,40)}),(T+.12,{}),(T+.24,{'sp':-15,'np':-8,'hipz':-.18,'face':'shock','aL':(52,34,0,84),'aR':(52,36,0,84),'x':X-.12},'out'),(.62,{'face':'shock'}),(.80,{'sp':3,'np':3,'nr':9,'face':'awe','hipz':-.03,'aL':(34,14,0,86),'aR':(40,16,0,92)},'io')]),hidup(t,11,1.2)),1,n,1.1)
    L=lampu_titik('l',P+Vector((-.75,-.2,1.0)),0,GOLD,.5); kunci(L,lambda t:{'daya':keys(t,[(0,70),(T,70),(T+.12,330,'out'),(.7,190)])},1,n); rim((X-3,Y+3,6.5),(X,Y,4),(.45,.6,1.),420)
    E.cahaya(lambda f:o.matrix_world.translation+Vector((0,.5,0)),2.0,GOLD,.4); E.sinar((P.x,P.y+3.4,P.z+.3),8.5,k=.8,f0=3); E.percikan(P+Vector((0,.5,0)),3,n=60,v=(2,7),g=5,lantai=-9,hidup=(.5,1.3),w=.018); E.bara(((-4,4),(5,13),(.8,7)),60,r=.024,k=6)
SHOTS=[('s01',s01,0,36),('s02',s02,36,45),('s03',s03,81,28),('s04',s04,109,43),('s05',s05,152,36),('s06',s06,188,38),('s07',s07,226,38),('s08',s08,264,61),('s09',s09,325,44),('s10',s10,369,49),('s11',s11,418,31),('s12',s12,449,42)]
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; pilih=a[0].split(','); pct=int(a[1]) if len(a)>1 else 100; smp=int(a[2]) if len(a)>2 else 24; stp=int(a[3]) if len(a)>3 else 1
    for nm,fn,g0,n in SHOTS:
        if pilih!=['semua'] and nm not in pilih: continue
        T0=time.time(); ISI['d']=26; sc=buka(); K=Kamera(sc); E=Efek(sc,K.o); fn(sc,K,E,n); isi(K.o,daya=ISI['d']); constant_faces(); kualitas(sc,smp,.5,pct); d=os.path.join(HERE,'out','frames' if stp==1 else 'cek'); os.makedirs(d,exist_ok=True); T1=time.time(); c=0
        for f in range(1,n+1):
            if stp>1 and f not in (3,n//2,n-2): continue
            if stp==1 and len(a)>4 and a[4]=='lanjut' and os.path.exists(os.path.join(d,f'{g0+f-1:04d}.jpg')): continue
            sc.frame_set(f); sc.render.filepath=os.path.join(d,f'{g0+f-1:04d}.jpg' if stp==1 else f'{nm}_{f:02d}.jpg'); bpy.ops.render.render(write_still=True); c+=1
        print('X',nm,'siap',round(T1-T0,1),'render',round(time.time()-T1,1),'frame',c,flush=True)
