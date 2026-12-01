import vtk, numpy as np, math, sys, os, random, subprocess, time
from vtk.util.numpy_support import vtk_to_numpy
from math import sin,cos,pi
random.seed(7)
W,H=540,960
if os.getenv('FULL')=='1': W,H=720,1280
fps=30
r=vtk.vtkRenderer(); r.SetBackground(.68,.85,.96);r.SetBackground2(.25,.55,.83);r.GradientBackgroundOn()
w=vtk.vtkRenderWindow();w.SetOffScreenRendering(1);w.SetSize(W,H);w.SetMultiSamples(0);w.AddRenderer(r)
cam=r.GetActiveCamera();cam.SetViewUp(0,0,1);cam.SetClippingRange(.05,450)
r.AutomaticLightCreationOff()
for pos,col,intensity in [((8,-12,16),(1,.89,.75),.9),((-8,10,9),(.68,.83,1),.6)]:
 l=vtk.vtkLight();l.SetPosition(*pos);l.SetFocalPoint(0,0,0);l.SetColor(*col);l.SetIntensity(intensity);r.AddLight(l)
# Geometry sources and cached mappers
cache={}
def rgb(s):
 if isinstance(s,str): return tuple(int(s[i:i+2],16)/255 for i in (0,2,4))
 return s

def mapper(kind):
 if kind in cache:return cache[kind]
 if kind=='sphere':s=vtk.vtkSphereSource();s.SetRadius(.5);s.SetThetaResolution(18);s.SetPhiResolution(12)
 elif kind=='cube':s=vtk.vtkCubeSource()
 elif kind=='cone':s=vtk.vtkConeSource();s.SetRadius(.5);s.SetHeight(1);s.SetDirection(0,0,1);s.SetResolution(20)
 elif kind=='cyl':s=vtk.vtkCylinderSource();s.SetRadius(.5);s.SetHeight(1);s.SetResolution(24)
 elif kind=='torus':
  p=vtk.vtkParametricTorus();p.SetRingRadius(.46);p.SetCrossSectionRadius(.035);s=vtk.vtkParametricFunctionSource();s.SetParametricFunction(p);s.SetUResolution(32);s.SetVResolution(8)
 m=vtk.vtkPolyDataMapper();m.SetInputConnection(s.GetOutputPort());cache[kind]=m;return m

def group(parent=None):
 a=vtk.vtkAssembly();(r.AddActor(a) if parent is None else parent.AddPart(a));return a

def obj(k,p,s,c,parent,rot=None,edge=False,alpha=1):
 a=vtk.vtkActor();a.SetMapper(mapper(k));a.SetPosition(*p);a.SetScale(*s)
 if k=='cyl': a.RotateX(90)
 if rot: a.SetOrientation(*rot)
 q=a.GetProperty();q.SetColor(*rgb(c));q.SetAmbient(.48);q.SetDiffuse(.72);q.SetSpecular(.12);q.SetSpecularPower(25);q.SetOpacity(alpha)
 if edge:q.EdgeVisibilityOn();q.SetEdgeColor(.12,.17,.22);q.SetLineWidth(.6)
 parent.AddPart(a);return a

def box(p,s,c,g,edge=False):return obj('cube',p,s,c,g,edge=edge)
def ball(p,s,c,g):return obj('sphere',p,s,c,g)
def cone(p,s,c,g,rot=None):return obj('cone',p,s,c,g,rot)
def rod(a,b,d,c,g):
 a,b=np.array(a),np.array(b);v=b-a;L=np.linalg.norm(v);o=obj('cyl',(a+b)/2,(d,L,d),c,g,rot=(0,0,0));v=v/L; axis=np.cross([0,1,0],v);dot=np.dot([0,1,0],v)
 if np.linalg.norm(axis)>1e-8:o.RotateWXYZ(math.degrees(math.acos(np.clip(dot,-1,1))),*axis)
 elif dot<0:o.RotateX(180)
 return o

def text(s,p,scale,c,g):
 src=vtk.vtkVectorText();src.SetText(s);m=vtk.vtkPolyDataMapper();m.SetInputConnection(src.GetOutputPort());a=vtk.vtkActor();a.SetMapper(m);a.SetPosition(*p);a.SetScale(scale,scale,scale);a.RotateX(90);a.GetProperty().SetColor(*rgb(c));a.GetProperty().LightingOff();g.AddPart(a);return a

def shadow(x,y,z,rx,ry,g):return obj('sphere',(x,y,z),(rx,ry,.025),'35464d',g,alpha=.27)

def batch_static(g):
 parts=g.GetParts();parts.InitTraversal();actors=[parts.GetNextProp3D() for _ in range(parts.GetNumberOfItems())]; buckets={}
 for a in actors:
  if not isinstance(a,vtk.vtkActor) or a.GetProperty().GetOpacity()<.99 or a.GetMapper().GetScalarVisibility()==1 and a.GetMapper().GetScalarMode()==2:continue
  q=a.GetProperty();key=tuple(q.GetColor())+(q.GetAmbient(),q.GetDiffuse(),q.GetSpecular(),q.GetSpecularPower())
  buckets.setdefault(key,[]).append(a)
 for key,aa in buckets.items():
  if len(aa)<2:continue
  app=vtk.vtkAppendPolyData()
  for a in aa:
   a.GetMapper().Update();tr=vtk.vtkTransform();tr.SetMatrix(a.GetMatrix());tf=vtk.vtkTransformPolyDataFilter();tf.SetTransform(tr);tf.SetInputData(a.GetMapper().GetInput());tf.Update();app.AddInputData(tf.GetOutput());g.RemovePart(a)
  app.Update();pd=vtk.vtkPolyData();pd.DeepCopy(app.GetOutput());m=vtk.vtkPolyDataMapper();m.SetInputData(pd);m.ScalarVisibilityOff();a=vtk.vtkActor();a.SetMapper(m);q=a.GetProperty();q.SetColor(*key[:3]);q.SetAmbient(key[3]);q.SetDiffuse(key[4]);q.SetSpecular(key[5]);q.SetSpecularPower(key[6]);g.AddPart(a)

def train(g,long=False,short=False):
 a=group(g); L=4.5 if long else 2.15
 # closed smoothly changing cross-section with blue stripe and dark lower body
 rings=[(-8,1,1),(-6,1,1),(-3,1,1),(0,1,1),(L*.30,.91,.85),(L*.70,.60,.52),(L,.04,.05)]
 pts=vtk.vtkPoints();N=24
 for x,wy,h in rings:
  for j in range(N):
   t=2*pi*j/N; yy=.81*wy*math.copysign(abs(cos(t))**.62,cos(t));zz=1.28+.89*h*math.copysign(abs(sin(t))**.75,sin(t));pts.InsertNextPoint(x,yy,zz)
 polys=vtk.vtkCellArray();colors=vtk.vtkUnsignedCharArray();colors.SetNumberOfComponents(3)
 for i in range(len(rings)-1):
  for j in range(N):
   polys.InsertNextCell(4)
   for k in (i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j):polys.InsertCellPoint(k)
   t=2*pi*(j+.5)/N; col='164e95' if -.47<sin(t)<-.12 else ('71849d' if sin(t)<-.75 else 'f2f6fc');colors.InsertNextTuple3(*[round(v*255) for v in rgb(col)])
 poly=vtk.vtkPolyData();poly.SetPoints(pts);poly.SetPolys(polys);poly.GetCellData().SetScalars(colors);norm=vtk.vtkPolyDataNormals();norm.SetInputData(poly);norm.SplittingOff();m=vtk.vtkPolyDataMapper();m.SetInputConnection(norm.GetOutputPort());m.SetScalarModeToUseCellData();v=vtk.vtkActor();v.SetMapper(m);v.GetProperty().SetAmbient(.3);v.GetProperty().SetDiffuse(.75);v.GetProperty().SetSpecular(.4);v.GetProperty().SetSpecularPower(35);a.AddPart(v)
 # windshield, side windows, lights, undercarriage
 ball((.30,0,2.025),(1.2,.95,.18),'153550',a)
 for y in [-.79,.79]:
  for x in np.arange(-7.3,-.25,.78):
   box((x,y,1.56),(.47,.035,.40),'17374d',a)
   box((x,y*1.012,1.66),(.39,.038,.045),'6cabc5',a)
  ball((L*.55,y*.54,1.35),(.55,.12,.17),'ffe8a6',a)
  for x in (-6.6,-2.0):
   obj('cyl',(x,y*.66,.45),(.60,.17,.60),'273747',a,rot=(0,0,0))
 if not short:
  for k in range(1,4):
   x=-4-8*k+.10;box((x,0,1.28),(7.7,1.55,1.73),'eaf2fa',a);box((x,0,2.12),(7.62,1.42,.15),'f8fbff',a)
   for y in [-.785,.785]:
    box((x,y,1.06),(7.62,.035,.24),'1c5ba5',a)
    for dx in np.arange(-3.3,3.5,.76):box((x+dx,y,1.61),(.47,.045,.36),'19384e',a)
   for dx in [-2.7,2.7]:
    for y in [-.54,.54]:obj('cyl',(x+dx,y,.44),(.60,.17,.60),'273747',a,rot=(0,0,0))
 batch_static(a)
 return a

def engineer(g,p=(0,0,0),coat='174b77',skin='f5bd91'):
 a=group(g);a.SetPosition(*p);shadow(0,0,.03,1.0,.62,a)
 for x in [-.23,.23]:
  ball((x,0,.55),(.39,.40,1.12),'24394f',a);ball((x,-.10,.14),(.48,.65,.25),'172637',a)
 ball((0,0,1.22),(1.05,.63,1.18),coat,a)
 box((0,-.31,1.32),(.11,.035,.84),'d9e7ef',a)
 for x in [-.29,.29]:box((x,-.31,1.37),(.25,.045,.21),'285c88',a)
 ball((0,0,2.05),(1.12,.85,1.08),skin,a);ball((0,.03,2.40),(1.14,.91,.44),'25344a',a)
 for x in [-.53,.53]:ball((x,0,2.06),(.24,.25,.32),skin,a)
 eyes=[]
 for x in [-.22,.22]:
  ball((x,-.402,2.11),(.34,.075,.29),'f8f6e8',a);e=ball((x,-.448,2.10),(.12,.05,.17),'162936',a);eyes.append(e)
  # glasses frame top and bottom
  for z in [1.96,2.25]:box((x,-.46,z),(.35,.04,.045),'24374d',a)
  for xx in [x-.17,x+.17]:box((xx,-.46,2.105),(.045,.04,.31),'24374d',a)
 box((0,-.46,2.15),(.15,.04,.04),'24374d',a)
 ball((0,-.455,1.91),(.25,.055,.10),'733d40',a)
 arms=[]
 for side in [-1,1]:
  h=group(a);h.SetPosition(side*.50,0,1.55);ball((0,0,-.30),(.34,.35,.72),coat,h);ball((0,-.015,-.68),(.34,.34,.34),skin,h);arms.append(h)
 return a,arms,eyes

def kingfisher(g):
 a=group(g);ball((0,0,0),(1.02,.58,.64),'0b8dba',a);ball((.08,0,-.15),(.83,.58,.47),'f2a13c',a);ball((.39,0,.25),(.67,.61,.62),'167db1',a);ball((.57,0,.14),(.44,.55,.22),'f5bd51',a)
 cone((.91,0,.22),(.26,.26,.88),'2b3c4d',a,rot=(0,90,0));
 for y in [-.285,.285]:ball((.49,y,.33),(.16,.06,.17),'0e1e2d',a);ball((.52,y*1.1,.36),(.055,.025,.055),'ffffff',a)
 wings=[]
 for d in [-1,1]:
  h=group(a);h.SetPosition(-.16,d*.19,.12);ball((-.09,d*.43,.02),(.88,.96,.16),'126d9a',h)
  for i in range(5):ball((-.26-i*.08,d*(.63+i*.075),0),(.56,.24,.095),'2eb3d2' if i%2 else '155885',h)
  wings.append(h)
 for d in [-1,0,1]:ball((-.65,d*.13,-.04),(.58,.17,.11),'155d88',a)
 return a,wings

def tree(g,x,y,h,pink=False):
 obj('cyl',(x,y,h*.36),(.16*h,.16*h,.72*h),'795747',g)
 # clustered foliage, not a single cone
 for i in range(4):
  dx,dy=(random.uniform(-.35,.35)*h,random.uniform(-.3,.3)*h)
  ball((x+dx,y+dy,h*(.78+random.uniform(-.08,.12))),(.62*h,.58*h,.55*h),random.choice(['e88aab','ffc0d1','ed9dbb','f7c7da'] if pink else ['438774','5d9c71','36765f','7db087']),g)

def landscape(g,river=False):
 box((0,0,-.27),(180,100,.5),'84ad73',g)
 for i in range(12):
  x=-70+i*13;y=17+random.uniform(1,14);ball((x,y,-1),(random.uniform(17,35),random.uniform(17,28),random.uniform(7,14)),random.choice(['6b9f82','62917d','8aaa8c']),g)
 for x,y,h in [(-32,40,22),(7,48,30),(38,45,24)]:
  cone((x,y,h*.33),(h*1.5,h*1.5,h),'809bab',g);cone((x,y,h*.69),(h*.66,h*.66,h*.34),'e8f4f4',g)
 for i in range(36):
  x=random.uniform(-40,50);y=random.choice([-1,1])*random.uniform(6,15);tree(g,x,y,random.uniform(2.1,4.2),i%4==0)
 for i in range(8):
  x=-34+i*9;y=9+random.uniform(0,4);box((x,y,1),(2.6,2.2,2),'f2d5ad',g);roof=cone((x,y,2.5),(3.8,3.8,1.55),'435e71',g,rot=(0,0,45));box((x,y-1.11,1.2),(.56,.06,.65),'375268',g)

def decoration(g):
 for i in range(34):
  x=random.uniform(-40,50); y=random.choice([-1,1])*random.uniform(3.6,9)
  for k in range(3):
   ball((x+random.uniform(-.45,.45),y+random.uniform(-.35,.35),.12),(.25,.23,.22),random.choice(['f0c255','f2d9a1','dc91ae','52956e']),g)
 for x,y,z in [(-40,32,14),(-10,36,19),(20,38,16),(55,38,19)]:
  for j in range(4):ball((x+j*2.7,y,z+sin(j)*.8),(5.5,3.4,2.3),'f6f7ee',g)

def rails(g):
 box((0,0,.025),(125,2.65,.18),'7d8490',g)
 for x in np.arange(-60,61,.65):box((x,0,.16),(.23,2.20,.12),'786957',g)
 for y in [-.64,.64]:box((0,y,.27),(125,.105,.15),'bec9cd',g)
 for x in range(-48,49,12):
  rod((x,2.3,.15),(x,2.3,4.3),.12,'6a7e86',g);rod((x,2.3,4.3),(x,0,4.3),.07,'6a7e86',g)
 rod((-60,0,4.3),(60,0,4.3),.025,'4b606c',g)

def portal(g):
 # Tunnel is a ring of stone voussoirs, with dark interior behind aperture.
 for i in range(17):
  ang=pi*i/16; y=2.15*cos(ang); z=1.0+2.15*sin(ang)
  a=box((0,y,z),(.9,.56,.58),'b4b1a3' if i%2 else '9daba8',g);a.RotateX(math.degrees(ang)-90)
 for y in [-2.16,2.16]:box((0,y,.5),(.9,.7,1.15),'a1a8a2',g)
 box((-4,0,1.45),(.1,4.1,2.9),'172f3d',g)
 for y in [-3.6,3.6]:box((-1,y,1.4),(5,2.2,2.8),'75917d',g)
 box((-1.5,0,3.8),(4,7,1.12),'7b9d73',g)
 for y in [-1.4,1.4]:box((-1,y,2.72),(3.5,.08,.08),'f8e6ab',g)

def waves(g,n=6):
 a=[]
 for i in range(n):a.append(obj('torus',(0,0,0),(1,1,1),'d5f7fa',g,rot=(0,90,0),alpha=.55))
 return a

def river(g):
 box((0,0,-.07),(34,11,.12),'3295a2',g)
 for x in np.arange(-15,15,2):
  for y in [-5.5,5.5]:ball((x,y,.04),(random.uniform(1,2.4),1.6,.7),random.choice(['84958a','607c7b','b4b8a4']),g)
 for i in range(15):
  x=random.uniform(-15,15);y=random.uniform(6,10);tree(g,x,y,random.uniform(2.4,4.4),i%3==0)
 # reeds and water highlights
 for i in range(28):
  x=random.uniform(-14,14);y=random.uniform(-4.4,4.4);box((x,y,.006),(random.uniform(.3,1.3),.035,.007),'78c3c0',g)

def lab(g):
 box((0,0,-.22),(24,17,.4),'c4cbd0',g);box((0,6,3),(24,.2,6),'7393a6',g)
 for x in [-8,-3,2,7]:
  box((x,5.84,3.4),(4.1,.15,3.8),'c3e2e8',g)
  for z in [1.55,3.4,5.2]:box((x,5.72,z),(4.2,.13,.09),'37566b',g)
  for dx in [-2,0,2]:box((x+dx,5.72,3.4),(.1,.13,3.8),'37566b',g)
 for x in [-7,0,7]:
  box((x,2.8,.89),(4,1.65,.19),'e0af72',g)
  for dx in [-1.7,1.7]:
   for y in [2.2,3.4]:box((x+dx,y,.45),(.16,.16,.9),'4b6a7d',g)
  box((x,3.1,1.58),(1.5,.19,.95),'233d53',g);box((x,2.99,1.58),(1.30,.025,.76),'73b6ce',g)
  for j in range(8):box((x-.53+j*.14,2.97,1.29+.12*sin(j*1.3)),(.10,.02,.28+.15*cos(j)), 'f6c95d',g)
 for x in [-7,0,7]:box((x,2,4.85),(3,.24,.12),'fff2d6',g)
 # test platform
 box((0,0,.25),(9,2.6,.5),'3c5a70',g);box((0,0,.52),(8.8,2.45,.09),'afc9d0',g)
 for x in np.arange(-4,4,.65):box((x,0,.60),(.22,1.55,.09),'546b7a',g)
 for y in [-.51,.51]:box((0,y,.68),(8.8,.09,.09),'d8e6ea',g)

# Three sets, individually animated 3-D components
outside=group();landscape(outside);decoration(outside);rails(outside);portal(outside);batch_static(outside)
old=train(outside);new=train(outside,True);pressure=waves(outside);hero,arms,eyes=engineer(outside,(4,-3.15,0));hero.RotateZ(20)
birdA,wingA=kingfisher(outside)
labg=group();lab(labg);batch_static(labg);proto=train(labg,False,True);proto.SetScale(.48,.48,.48);proto2=train(labg,True,True);proto2.SetScale(.48,.48,.48);engine,la,le=engineer(labg,(2.6,-1.7,0));engine.RotateZ(-12);assistant,aa,ae=engineer(labg,(-2.2,1.6,0),'367e87');assistant.RotateZ(12);labwave=waves(labg,7)
riverg=group();box((0,0,-.35),(70,60,.5),'84ad73',riverg);
for j in range(7): ball((-24+j*8,22,-1),(15,18,11),'76a28c',riverg)
river(riverg);batch_static(riverg);watch,wa,we=engineer(riverg,(-1,-4.8,.12));watch.RotateZ(-25);bird,wing=kingfisher(riverg);ripples=[]
for i in range(5):ripples.append(obj('torus',(0,0,.05),(1,1,.25),'d3f8f4',riverg,alpha=.7))
fish=group(riverg);ball((0,0,0),(.52,.19,.26),'d5e0d9',fish);cone((-.32,0,0),(.22,.22,.33),'9cb7bf',fish,rot=(0,-90,0));ball((.17,-.08,.05),(.07,.04,.07),'203545',fish)

def camera(p,look,fov=38):cam.SetPosition(*p);cam.SetFocalPoint(*look);cam.SetViewAngle(fov);cam.SetViewUp(0,0,1)
def animate_person(a,ar,ey,t,pose=0):
 a.SetOrientation(0,0,0) if False else None
 for i,h in enumerate(ar):h.SetOrientation(25+sin(t*3+i)*8+pose*(70 if i else 35),0,(-1 if i else 1)*(15+pose*12))
 for e in ey:e.SetScale(.12,.05,.025 if (t*1.3)%1<.055 else .17)

def flap(ww,t,amount=1):
 for i,h in enumerate(ww):h.SetOrientation((1 if i==1 else -1)*amount*55*sin(t*19),0,0)
def vis(a,on):
 a.SetVisibility(bool(on))
 if isinstance(a,vtk.vtkAssembly):
  parts=a.GetParts();parts.InitTraversal()
  for _ in range(parts.GetNumberOfItems()):vis(parts.GetNextProp3D(),on)
def smooth(x):x=max(0,min(1,x));return x*x*(3-2*x)
B=[0,5.4,10.85,17.7,21.3,26.3,33.7,36.5,41.4,45.9,49.7,54.5,62.04]
last_scene=-1
def frame(f):
 global last_scene
 t=f/30;i=min(11,int(np.searchsorted(B,t,side='right')-1));u=(t-B[i])/(B[i+1]-B[i]);q=smooth(u)
 if i!=last_scene:
  vis(outside,i in [0,1,2,3,10,11]);vis(labg,i in [4,5,9]);vis(riverg,i in [6,7,8]);last_scene=i
 r.SetBackground(.70,.86,.96);r.SetBackground2(.28,.59,.85)
 if i in [0,1,2,3,10,11]:
  isnew=i>=10;vis(old,not isnew);vis(new,isnew);a=new if isnew else old;vis(hero,i in [2,3,10]);vis(birdA,i in [0,11]);
  if i==0: x=9+u*24;camera((x+7,-8,4.8),(x+1,0,2.25),40)
  elif i==1: x=12+u*31;camera((x+5,-8.5+u*2,3.8+u*1.6),(x-.2,0,1.55),42)
  elif i==2: x=-5+u*20;camera((11,-9,4.6),(2.3+u*2,-.05,1.7),44)
  elif i==3: x=-5+u*17;camera((10,-8,4.5),(2.6,-.2,1.65),46)
  elif i==10: x=-7+u*22;camera((11,-10,4.5),(2.8+u*3,0,1.7),44)
  else: x=13+u*23;camera((x+7,-12,6.6+u*1.8),(x,0,1.4),47);r.SetBackground(.98,.82,.59);r.SetBackground2(.42,.60,.80)
  a.SetPosition(x,0,0);animate_person(hero,arms,eyes,t,1 if i in [2,3] else .2)
  for j,p in enumerate(pressure):
   v=(u*2.7-j*.14)%1;on=i in [2,3,10] and u>.1 and u<.87;vis(p,on);s=.6+v*(6 if not isnew else 1.7);p.SetPosition(x+(2.2 if not isnew else 4.5)+v*3,0,1.4);p.SetScale(s,s,s);p.GetProperty().SetOpacity((1-v)*(.5 if not isnew else .16))
  birdA.SetPosition(x+1.2+sin(t*2)*.5,-1.1,3.0+.40*sin(t*3));birdA.SetOrientation(0,10*sin(t*3),0);flap(wingA,t)
 elif i in [4,5,9]:
  vis(proto,True);vis(proto2,i==9);proto.SetScale(.48,.48,.48);proto2.SetScale(.48,.48,.48);proto.SetPosition(-.1 if i!=9 else -2,-.06,.53);proto2.SetPosition(2.8,0,.53)
  if i==4:camera((6.2-u*1.5,-8.5,4.5),(0,0,1.4),43)
  elif i==5:camera((4.8,-7.2+u*.8,3.3),(0,0,1.4),40);proto.SetPosition(-.5+sin(u*pi*2)*.8,0,.53)
  else:camera((6.7-u*1.1,-9,4.6),(1,0,1.3),42);proto.SetScale(.33,.33,.33);proto2.SetScale(.33,.33,.33);proto.SetPosition(-.8,-.85,.54);proto2.SetPosition(.7+q*.5,1.0,.54)
  animate_person(engine,la,le,t,.7 if i!=5 else 1);animate_person(assistant,aa,ae,t,.4)
  for j,p in enumerate(labwave):
   v=(t*.85+j/7)%1;vis(p,i!=9);p.SetPosition(-1.5+v*5,0,1.2);p.SetScale(.95+.8*v,.95+.8*v,.95+.8*v);p.GetProperty().SetOpacity(.45*(1-v))
 else:
  animate_person(watch,wa,we,t,.9 if i==6 else .5);vis(watch,i==6);vis(fish,i in [7,8]);
  if i==6:bird.SetPosition(-2+u*3,0,3.2);bird.SetOrientation(0,-8,0);camera((.4,-10.7,4.0),(-.4,-2.4,1.9),45);flap(wing,t)
  elif i==7:
   dive=smooth((u-.20)/.48);x=-2.5+4.5*u;z=3.8*(1-dive)+.18;rise=smooth((u-.75)/.25);z+=rise*2.4;bird.SetPosition(x,0,z);bird.SetOrientation(0,65*sin(pi*dive)-38*rise,0);flap(wing,t,.18 if .3<u<.7 else 1);camera((x+2.5,-4.6,2.4+z*.35),(x,0,z*.72+.35),39);fish.SetPosition(x+.3,0,.14+rise*2.0)
  else:
   bird.SetPosition(-1+u*2.6,0,.78+.6*sin(u*pi));bird.SetOrientation(0,-12*sin(pi*u),0);flap(wing,t,.6);fish.SetPosition(-.1+u*2.6,0,.67+.6*sin(u*pi));camera((1+u*2,-5.7,2.35),(-.35+u*2.4,0,.9),35)
  for j,p in enumerate(ripples):
   v=(u*2.5-j*.15)%1;vis(p,i in [7,8] and (i==8 or u>.55));p.SetPosition(.9,0,.055);s=.25+v*3.1;p.SetScale(s,s,.22);p.GetProperty().SetOpacity(.7*(1-v))
 w.Render()
cap=vtk.vtkWindowToImageFilter();cap.SetInput(w);cap.ReadFrontBufferOff();cap.SetInputBufferTypeToRGB()
def pixels(f):
 frame(f);cap.Modified();cap.Update();return vtk_to_numpy(cap.GetOutput().GetPointData().GetScalars()).reshape(H,W,3)[::-1].copy()
if len(sys.argv)>1 and sys.argv[1]=='preview':
 from PIL import Image
 fs=[int((B[i]+B[i+1])/2*30) for i in range(12)];sheet=Image.new('RGB',(4*180,3*320))
 for i,f in enumerate(fs):sheet.paste(Image.fromarray(pixels(f)).resize((180,320)),((i%4)*180,(i//4)*320))
 sheet.save('/mnt/data/train3d/storyboard.jpg');print('preview saved',flush=True)
else:
 start,end=int(sys.argv[1]),int(sys.argv[2]);out=sys.argv[3];cmd=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-threads','2',out];p=subprocess.Popen(cmd,stdin=subprocess.PIPE);ts=time.time()
 for f in range(start,end):
  p.stdin.write(pixels(f).tobytes())
  if (f-start)%150==0:print(f,round(time.time()-ts,1),flush=True)
 p.stdin.close();assert p.wait()==0
