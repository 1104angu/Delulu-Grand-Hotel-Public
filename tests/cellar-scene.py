# Measures the built cellar against PLAN in assets/cellar/cellar.js and renders the check views.
# Needs Playwright with Chrome and a server on the site root:  python3 tests/cellar-scene.py http://127.0.0.1:8141/ out_dir
import sys,json,math,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8141/'
OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/cs'
os.makedirs(OUT,exist_ok=True)
bad=[];ok=[]
def check(name,cond,detail=''):
    (ok if cond else bad).append(name+(' | '+detail if detail else ''))
def corners(f,grow=0):
    c,s=math.cos(f['turn']),math.sin(f['turn']);hx,hz=f['hx']+grow,f['hz']+grow
    return [(f['x']+c*a*hx+s*b*hz, f['z']-s*a*hx+c*b*hz) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
def inside(pt,f,tol=.002):
    c,s=math.cos(f['turn']),math.sin(f['turn']);dx,dz=pt[0]-f['x'],pt[1]-f['z']
    return abs(c*dx-s*dz)<=f['hx']+tol and abs(s*dx+c*dz)<=f['hz']+tol
def overlap(a,b):
    A,B=corners(a),corners(b)
    for P in (A,B):
        for i in range(4):
            ex,ez=P[(i+1)%4][0]-P[i][0],P[(i+1)%4][1]-P[i][1];nx,nz=-ez,ex
            pa=[x*nx+z*nz for x,z in A];pb=[x*nx+z*nz for x,z in B]
            if max(pa)<=min(pb)+1e-4 or max(pb)<=min(pa)+1e-4:return False
    return True
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
    pg=b.new_page(viewport={'width':960,'height':540});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    def route(r):
        t=r.fetch();r.fulfill(response=t,body=t.text().replace('let __cellar=null','globalThis.__peek=()=>({cellar:__cellar,tapes:S5.collection,player:x5,go:B5});let __cellar=null'))
    pg.route('**/index-Cu0rZrRB.js*',route)
    pg.goto(URL,wait_until='domcontentloaded')
    pg.wait_for_function('globalThis.__peek&&!document.querySelector("#start-button").disabled',timeout=240000)
    pg.fill('#guest-name','Check');pg.click('#start-button',timeout=60000);pg.wait_for_timeout(2500)
    pg.evaluate("__peek().go('lounge')");pg.wait_for_timeout(1500)
    pg.evaluate("(()=>{const t=__peek().tapes;['brick','sea','night','roof'].forEach(i=>t.extra.add(i));t.entry.taken=true;const p=__peek().player;p.locked=true;p.position.x=2;p.position.z=26.2;p.yaw=Math.PI;p.pitch=0;p.syncCamera()})()");pg.wait_for_timeout(1300)
    pg.keyboard.press('e');pg.wait_for_timeout(3000)
    check('cellar opens',pg.evaluate("__peek().cellar.open"))
    plan=pg.evaluate("import('./assets/cellar/cellar.js?v='+Date.now()).then(m=>m.PLAN)")
    pg.evaluate("__peek().cellar.meet()");pg.wait_for_timeout(1200)
    M=pg.evaluate("__peek().cellar.room.measure()")
    one=lambda n:M[n][0]
    # supports
    for child,parent in plan['supports']:
        if child not in M or parent not in M: check('exists '+child+'/'+parent,False);continue
        c,pa=one(child),one(parent);gap=c['lo'][1]-pa['hi'][1]
        check('rests on: '+child+' on '+parent,abs(gap)<=.005,'gap %.4f m'%gap)
        if parent!='cellar-floor':check('centre over: '+child+' over '+parent,inside((c['foot']['x'],c['foot']['z']),pa['foot']))
    for child,parent in plan['within']:
        c,pa=one(child),one(parent)
        check('within footprint: '+child+' in '+parent,all(inside(q,pa['foot']) for q in corners(c['foot'])))
    S=plan['solids']
    for i in range(len(S)):
        for j in range(i+1,len(S)):
            a,c=one(S[i]),one(S[j])
            yo=min(a['hi'][1],c['hi'][1])-max(a['lo'][1],c['lo'][1])
            check('apart: '+S[i]+' / '+S[j],not(yo>.005 and overlap(a['foot'],c['foot'])))
    r=plan['room']
    for n,L in M.items():
        if n.startswith('debug'):continue
        for k,e in enumerate(L):
            o=[ax for ax,(lo,hi,rr) in zip('xyz',zip(e['lo'],e['hi'],(r['x'],r['y'],r['z']))) if lo<rr[0]-.03 or hi>rr[1]+.03]
            check('inside room: '+n+('#%d'%k if len(L)>1 else ''),not o,'outside on '+','.join(o) if o else '')
    w=plan['walk'];area={'x':(w['x'][0]+w['x'][1])/2,'z':(w['z'][0]+w['z'][1])/2,'hx':(w['x'][1]-w['x'][0])/2+w['body'],'hz':(w['z'][1]-w['z'][0])/2+w['body'],'turn':0}
    for n in S+['stairs-step-0','deck-body','rack-base']:
        e=one(n)
        check('walk area clear of '+n,not(e['lo'][1]<w['eye'] and overlap(area,e['foot'])))
    check('walk area inside room',w['x'][0]-w['body']>r['x'][0] and w['x'][1]+w['body']<r['x'][1] and w['z'][0]-w['body']>r['z'][0])
    tapes=[one('cassette-shell-'+i) for i in ('laundry','brick','sea','night','roof')];rack=one('rack-base')
    for i,t in enumerate(tapes):
        check('cassette %d over the rack'%(i+1),inside((t['foot']['x'],t['foot']['z']),rack['foot']))
        if i:check('cassette %d clear of %d'%(i+1,i),tapes[i-1]['lo'][2]-t['hi'][2]>.001 or t['lo'][2]-tapes[i-1]['hi'][2]>.001,'gap %.4f'%(tapes[i-1]['lo'][2]-t['hi'][2]))
    # the guest
    g=pg.evaluate("""(()=>{const v=globalThis.__hvrm,g=v.scene;g.updateMatrixWorld(true);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];const at=g.position.clone();
      g.traverse(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh)o.skeleton.update();const n=o.geometry.attributes.position.count;for(let i=0;i<n;i+=2){o.getVertexPosition?o.getVertexPosition(i,at):at.fromBufferAttribute(o.geometry.attributes.position,i);at.applyMatrix4(o.matrixWorld);[at.x,at.y,at.z].forEach((q,k)=>{lo[k]=Math.min(lo[k],q);hi[k]=Math.max(hi[k],q)})}});
      return {lo,hi,pos:g.position.toArray(),inCellar:g.parent===__peek().cellar.room.scene}})()""")
    L=plan['landing'];top=one('door-frame-top');light=one('doorway-light')
    check('guest is in the cellar scene',g['inCellar'])
    check('guest soles on the landing',abs(g['lo'][1]-L['y'])<=.01,'sole %.4f, landing %.2f'%(g['lo'][1],L['y']))
    check('guest stands within the landing depth',g['pos'][2]>=L['z'][0]-.02 and g['hi'][2]<=L['z'][1]+.02,'z %.2f..%.2f'%(g['lo'][2],g['hi'][2]))
    check('guest fits under the door head',g['hi'][1]<=top['lo'][1]+.02,'head %.3f, door head %.3f'%(g['hi'][1],top['lo'][1]))
    check('guest stands in front of the light',g['hi'][2]<light['lo'][2],'')
    check('guest overlaps the lit opening sideways',g['lo'][0]<light['hi'][0] and g['hi'][0]>light['lo'][0],'x %.2f..%.2f'%(g['lo'][0],g['hi'][0]))
    # views aim at their subjects
    pick=lambda:pg.evaluate("(()=>{const r=document.querySelector('#scene canvas').getBoundingClientRect();const h=__peek().cellar.room.pick(r.left+r.width/2,r.top+r.height/2);return h&&h.action})()")
    for name,want in(('book',('book',)),('deck',('deck','tape'))):
        v=plan['views'][name];pg.evaluate("v=>__peek().cellar.debugCam(v)",v);pg.wait_for_timeout(500)
        hit=pick();check('view "%s" looks at its subject'%name,hit in want,'centre hits '+str(hit))
    # layered renders
    def shot(name,v,fov=60,far=30,hide=(),wire=False,area=False):
        pg.evaluate("([v,fov,far,hide,wire,area])=>{const c=__peek().cellar,r=c.room;r.scene.traverse(o=>{if(o.name)o.visible=o.name==='debug-walk-area'?area:!hide.some(h=>o.name.startsWith(h))});r.wire(wire);r.lens(fov,far);c.debugCam(v)}",[v,fov,far,list(hide),wire,area])
        pg.wait_for_timeout(900);pg.screenshot(path=f'{OUT}/{name}.png',timeout=120000)
    H=math.pi/2
    shot('1_first_person_start',plan['start']+[0,-.08])
    shot('2_first_person_wire',plan['start']+[0,-.08],wire=True)
    shot('3_top_plan',[0,70,.45,0,-H],fov=6.2,far=90,hide=('cellar-ceiling','cellar-joist','bulb'))
    shot('4_top_walk_area',[0,70,.45,0,-H],fov=6.2,far=90,hide=('cellar-ceiling','cellar-joist','bulb'),area=True)
    shot('5_side_from_east',[70,1.65,.45,H,0],fov=6.2,far=90,hide=('cellar-wall-east',))
    shot('6_front_from_stairs',[0,1.65,70,0,0],fov=4.6,far=90,hide=('cellar-wall-stairs','stairs','door-frame','doorway','crate-stairs'))
    shot('7_low_angle_tables',[0,.25,.6,0,.12])
    shot('8_low_angle_landing',[1.5,1.25,2.2,2.45,.02])
    shot('9_final_view',plan['views']['deck'][:3]+[math.pi,.2])
    check('no page errors',not errs,'; '.join(errs[:3]))
    b.close()
print('PASS %d  FAIL %d'%(len(ok),len(bad)))
for x in bad:print('FAIL',x)
json.dump({'ok':ok,'bad':bad},open(OUT+'/report.json','w'),ensure_ascii=False,indent=1)
sys.exit(1 if bad else 0)
