#!/usr/bin/env python3
"""Sets the app version everywhere it appears. Usage: python3 tools/bump.py 6.4
Inside this repo: APPV in src/js/01-store.js and the cache name in sw.js.
Next to the repo, if they exist: the Android manifest (apk-source/AndroidManifest.xml) and
the iPhone project (ios-app/xcode/project.yml). The build number goes up by one."""
import os, re, sys

if len(sys.argv) != 2 or not re.fullmatch(r'\d+\.\d+', sys.argv[1]):
    sys.exit('usage: python3 tools/bump.py 6.4')
V = sys.argv[1]
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.dirname(R)


def edit(path, pairs, need=True):
    if not os.path.exists(path):
        if need:
            sys.exit('missing ' + path)
        print('skip  ' + path + ' (not here)')
        return
    s = open(path, encoding='utf-8').read()
    for pat, rep in pairs:
        s, n = re.subn(pat, rep, s)
        if not n:
            sys.exit('pattern not found in %s: %s' % (path, pat))
    open(path, 'w', encoding='utf-8').write(s)
    print('set   ' + path)


edit(os.path.join(R, 'src/js/01-store.js'), [(r"const APPV = '[\d.]+'", "const APPV = '%s'" % V)])
edit(os.path.join(R, 'sw.js'), [(r'pl-v[\d.]+', 'pl-v' + V)])

man = os.path.join(P, 'apk-source/AndroidManifest.xml')
if os.path.exists(man):
    code = int(re.search(r'versionCode="(\d+)"', open(man).read()).group(1)) + 1
    edit(man, [(r'versionCode="\d+"', 'versionCode="%d"' % code), (r'versionName="[\d.]+"', 'versionName="%s"' % V)])
    edit(os.path.join(P, 'ios-app/xcode/project.yml'),
         [(r'CFBundleShortVersionString: "[\d.]+"', 'CFBundleShortVersionString: "%s"' % V),
          (r'CFBundleVersion: "\d+"', 'CFBundleVersion: "%d"' % code)], need=False)
    print('version %s, build %d' % (V, code))
else:
    print('skip  native projects (not next to the repo)')
    print('version ' + V)
