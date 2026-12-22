"""Shared by the link tools: reading the data files, English word stems, dictionary entries."""
import json, glob, re, os, unicodedata
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', '')
def load(f):
    s = open(f, encoding='utf8').read(); return json.loads(s[s.index('(') + 1:s.rindex(')')])
LEX = load(R + 'lexicon.js'); LOT = load(R + 'lexicon_ot.js')
STOP = set('the a an and of to in that he him his it is was be for with as by on not they them their i me my thou thee thy you your we us our she her this which who what shall will unto upon from at or but all are were had have hath so then there when said saith one may let if no nor into out up o ye am do did'.split())
IRR = {'went':'go','gone':'go','came':'come','saw':'see','seen':'see','gave':'give','given':'give','took':'take','taken':'take','made':'make','spoke':'speak','spake':'speak','spoken':'speak','brought':'bring','children':'child','men':'man','women':'woman','brethren':'brother','brothers':'brother','sent':'send','knew':'know','known':'know','heard':'hear','found':'find','stood':'stand','sat':'sit','ate':'eat','eaten':'eat','fell':'fall','fallen':'fall','kept':'keep','told':'tell','bore':'bear','born':'bear','begot':'beget','begotten':'beget','slew':'slay','slain':'slay','built':'build','written':'write','wrote':'write','feet':'foot','died':'die','dead':'die','death':'die','spirit':'spirit','ghost':'spirit','heavens':'heaven','lay':'lie','laid':'lay','led':'lead','left':'leave','lost':'lose','rose':'rise','risen':'rise','sold':'sell','sought':'seek','thought':'think','threw':'throw','thrown':'throw','wept':'weep','wives':'wife','oxen':'ox','says':'say','does':'do','fought':'fight','fled':'flee','drew':'draw','drank':'drink','chose':'choose','chosen':'choose','bought':'buy','began':'begin','begun':'begin','became':'become','swore':'swear','sworn':'swear','struck':'strike','stricken':'strike','held':'hold','hid':'hide','hidden':'hide','forgot':'forget','forgotten':'forget','fed':'feed','dwelt':'dwell','burnt':'burn','broken':'break','broke':'break','shewed':'show','shew':'show','sheweth':'show','sown':'sow','slept':'sleep','taught':'teach','understood':'understand','lifted':'lift','cities':'city','enemies':'enemy'}
def stem(w):
    w = IRR.get(w, w)
    w = re.sub(r'(ings|ing|edst|est|eth|ed|es|s)$', '', w) if len(w) > 4 else (w[:-1] if len(w) == 4 and w.endswith('s') else w)
    w = re.sub(r'(.)\1$', r'\1', w); return re.sub(r'(e|y|i)$', '', w)[:7]
def stems(s):
    s = re.sub(r'\[[^\]]*\]|\([^)]*\)', ' ', str(s or '').lower())
    return {stem(w) for w in re.split(r"[^a-z]+", s) if len(w) > 1 and w not in STOP}
def words(a): return [w for w in a if isinstance(w, list)]
def lexv(V): return LOT if V['n'] >= LOT['n0'] else LEX
def lat_entry(V, w):
    f = lexv(V)['latinForms'][w[1]]; c = f[1][w[3] if len(w) > 3 and w[3] else 0] if f and len(f[1]) else None
    return lexv(V)['latinEntries'][c[0]] if c else None
def verses(codes=None):
    for f in sorted(glob.glob(R + 'book_*.js')):
        b = load(f)
        if codes and b['code'] not in codes: continue
        for ci, c in enumerate(b['chapters']):
            for V in c: yield b['code'], ci + 1, V
