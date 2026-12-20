"""Builds app/src/main/assets/index.html from the original game.
Usage: python3 tools/patch.py tools/Riyadh-original.html app/src/main/assets/index.html"""
import sys, os
here=os.path.dirname(os.path.abspath(__file__))
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def once(old,new):
    global s
    assert s.count(old)==1, old
    s=s.replace(old,new)

# ---------- game logic patches ----------
brk=open(os.path.join(here,'breakables.js'),encoding='utf-8').read()
# Palms: same random sequence as before (keeps the city layout identical), but each palm
# gets its own small mesh so it can be knocked over and respawned.
once('colliders.push({x,z,w:.62,d:.62,low:true,palm:true});',
     'let col={x,z,w:.62,d:.62,low:true,palm:true};colliders.push(col);let G0=g,P={col,h,lx:x,lz:z};g=new Geometry();')
once('\n }\n function light(x,z,a){pole(x,z,a)}', '\n P.g=g;g=G0;treesDyn.push(P)}\n function light(x,z,a){pole(x,z,a)}')
once('const poles=[],streaks=[],chips=[];','const poles=[],streaks=[],chips=[],treesDyn=[];')
once('function initPoles(s){\n','function initPoles(s){\n uploadPalms(s);\n')
once('function renderPoles(s,t){\n','function renderPoles(s,t){\n renderPalms(s,t);\n')
once('function hitPost(v,x,z,dt){\n','function hitPost(v,x,z,dt){\n if(hitPalm(v,x,z))return true;\n')
once('function burst(x,y,z){', brk+'\nfunction burst(x,y,z){')
# Riyadh 2 checks walls/colliders before poles, so test palms first there.
if 'let wall=wallContact(a);' in s:
    once('let wall=wallContact(a);','if(hitPalm(v,x,z)){v.speed=0;v.drift=0;return}\n let wall=wallContact(a);')
once("let steer=(keys.has('KeyA')?1:0)-(keys.has('KeyD')?1:0),hand=keys.has('Space');",
     "let steer=(keys.has('KeyA')?1:0)-(keys.has('KeyD')?1:0),hand=keys.has('Space');steer=clamp(steer+rtAnalog.stick+rtAnalog.tilt,-1,1);")
once('<b.rad+280)this.draw(b);\n  gl.disable(gl.POLYGON_OFFSET_FILL)','<b.rad+280)this.draw(b);\n  palmShadows(this);gl.disable(gl.POLYGON_OFFSET_FILL)')

# ---------- touch UI ----------
# Row 2 (always visible) + "more" list; row 1 is the game's own toolbar.
anchor='<b data-key="KeyV" data-icon="camera"></b></div>'
once(anchor, anchor+'\n <div class="touch touchMore">'
 '<b data-key="ShiftLeft">جري</b><b data-key="KeyH">بوق</b><b data-key="KeyL">أنوار</b>'
 '<b id="rtTiltBtn">ميلان</b><b id="rtMoreBtn">المزيد ⋯</b></div>'
 '\n <div id="rtMorePanel" hidden>'
 '<b data-key="KeyB">طلعات</b><b data-key="Escape">الخريطة</b><b data-key="KeyX">دبل</b><b data-key="KeyZ">دفلوك</b>'
 '<b data-key="KeyC">نظرة للخلف</b><b data-key="KeyJ">لكمة</b><b id="rtMusicBtn">الموسيقى</b><b id="rtSensBtn">المقود</b></div>'
 '\n <button id="rtRecenter" aria-label="إرجاع السيارة للطريق"><span>⟲</span> للطريق</button>')

# Thumb-stick + pedals: first children of #hud so other HUD buttons (minimap, toolbars) stay on top.
once('<div id="hud">\n', '<div id="hud">\n'
 ' <div id="rtStickZone" class="rtCtl"><div id="rtStick"><div></div></div></div>\n'
 ' <div id="rtPedals" class="rtCtl"><b id="rtBrake"><span>فرامل<small>ورجوع</small></span></b><b id="rtGas">بنزين</b></div>\n')

css=open(os.path.join(here,'controls.css'),encoding='utf-8').read()
once('</head>','<style>@media(pointer:coarse),(max-width:560px){'
 '.touchMore{left:50%!important;bottom:70px!important;transform:translateX(-50%);gap:6px!important;opacity:.94;direction:rtl}'
 '.touchMore b{font-size:13px!important;min-width:54px!important;height:40px!important;padding:0 7px;border-radius:10px!important}'
 '.touchTools{gap:6px!important}.touchTools b{min-width:48px!important;height:48px!important}'
 '}\n'+css+'</style></head>')

js=open(os.path.join(here,'controls.js'),encoding='utf-8').read()
once('</body>','<script>\n'+js+'</script>\n</body>')
open(dst,'w',encoding='utf-8').write(s)
