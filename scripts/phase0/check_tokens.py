"""Asserts WCAG 2.x contrast for token pairs. Usage: python3 -I scripts/phase0/check_tokens.py"""
import json, pathlib, sys
T = json.loads((pathlib.Path(__file__).resolve().parents[2]/"packages/tokens/tokens.json").read_text())["color"]
def lum(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    c=[x/12.92 if x<=0.03928 else ((x+0.055)/1.055)**2.4 for x in c]; return .2126*c[0]+.7152*c[1]+.0722*c[2]
def cr(a,b):
    la,lb=sorted([lum(T[a]),lum(T[b])],reverse=True); return (la+.05)/(lb+.05)
# (foreground, background, minimum, purpose)
RULES=[("ink","paper",4.5,"body text"),("ink","surface",4.5,"body on card"),("ink","tint",4.5,"body on tint"),("muted","paper",4.5,"secondary text"),("muted","surface",4.5,"secondary on card"),("muted","tint",4.5,"secondary on tint"),
("primary","paper",4.5,"primary text on paper"),("primary","tint",4.5,"primary text on tint"),("accent","paper",4.5,"accent text on paper"),("accent","accent-soft",4.5,"accent text on soft red"),
("surface","primary",4.5,"primary button label"),("surface","primary-bright",4.5,"primary gradient end label"),("surface","primary-hover",4.5,"primary hover label"),
("surface","accent",4.5,"accent button label"),("surface","accent-bright",4.5,"accent gradient start label"),("surface","accent-hover",4.5,"accent hover label"),("link","paper",4.5,"inline link"),("link","surface",4.5,"link on card"),
("focus","paper",3,"focus ring (non-text 3:1)"),("focus","surface",3,"focus ring on card"),("focus","tint",3,"focus ring on tint"),("border-control","paper",3,"input border (non-text)"),("border-control","surface",3,"input border on card"),
("on-night","night",4.5,"text on dark"),("muted-on-night","night",4.5,"secondary on dark"),("accent-on-night","night",4.5,"accent on dark"),("focus-on-night","night",3,"focus on dark"),
("on-night","plum",4.5,"text on hero start"),("muted-on-night","plum",4.5,"lede on hero start"),("brand-red","night",3,"logo red on dark (non-text)"),("surface","night",4.5,"chips on dark"),("danger","paper",4.5,"error text"),("success","paper",4.5,"success text")]
bad=0
for f,b,m,why in RULES:
    r=cr(f,b); ok=r>=m; bad+=not ok; print(f"{'PASS' if ok else 'FAIL'} {r:5.2f} (min {m}) {f} on {b} — {why}")
sys.exit(1 if bad else 0)
