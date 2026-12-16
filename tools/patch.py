import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
anchor='<b data-key="KeyV" data-icon="camera"></b></div>'
assert s.count(anchor)==1
more=('\n <div class="touch touchMore">'
 '<b data-key="ShiftLeft">جري</b><b data-key="KeyB">طلعات</b><b data-key="KeyL">أنوار</b>'
 '<b data-key="KeyH">بوق</b><b data-key="KeyX">دبل</b><b data-key="KeyZ">دفلوك</b>'
 '<b data-key="KeyC">خلف</b><b data-key="KeyJ">لكمة</b><b data-key="Escape">الخريطة</b></div>')
s=s.replace(anchor,anchor+more)
css=('<style>@media(pointer:coarse),(max-width:560px){'
 '.touchMore{left:50%!important;bottom:64px!important;transform:translateX(-50%);gap:5px!important;opacity:.92}'
 '.touchMore b{font-size:12px!important;min-width:44px!important;height:32px!important;padding:0 6px;border-radius:9px!important}'
 '}</style></head>')
assert s.count('</head>')==1
s=s.replace('</head>',css)
open(dst,'w',encoding='utf-8').write(s)
