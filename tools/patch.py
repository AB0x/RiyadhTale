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

# Extra key row for keys the original touch UI has no buttons for.
anchor='<b data-key="KeyV" data-icon="camera"></b></div>'
once(anchor, anchor+'\n <div class="touch touchMore">'
 '<b data-key="ShiftLeft">جري</b><b data-key="KeyB">طلعات</b><b data-key="KeyL">أنوار</b>'
 '<b data-key="KeyH">بوق</b><b data-key="KeyX">دبل</b><b data-key="KeyZ">دفلوك</b>'
 '<b data-key="KeyC">خلف</b><b data-key="KeyJ">لكمة</b><b data-key="Escape">الخريطة</b><b id="rtTiltBtn">ميلان</b></div>')

# Thumb-stick + pedals: first children of #hud so other HUD buttons (minimap, toolbars) stay on top.
once('<div id="hud">\n', '<div id="hud">\n'
 ' <div id="rtStickZone" class="rtCtl"><div id="rtStick"><div></div></div></div>\n'
 ' <div id="rtPedals" class="rtCtl"><b id="rtBrake"><span>فرامل<small>ورجوع</small></span></b><b id="rtGas">بنزين</b></div>\n')

css=open(os.path.join(here,'controls.css'),encoding='utf-8').read()
once('</head>','<style>@media(pointer:coarse),(max-width:560px){'
 '.touchMore{left:50%!important;bottom:70px!important;transform:translateX(-50%);gap:5px!important;opacity:.92;flex-wrap:wrap;justify-content:center;width:290px;direction:rtl}'
 '.touchMore b{font-size:13px!important;min-width:52px!important;height:36px!important;padding:0 7px;border-radius:10px!important}'
 '.touchTools{gap:6px!important}.touchTools b{min-width:48px!important;height:48px!important}'
 '}\n'+css+'</style></head>')

js=open(os.path.join(here,'controls.js'),encoding='utf-8').read()
once('</body>','<script>\n'+js+'</script>\n</body>')
open(dst,'w',encoding='utf-8').write(s)
