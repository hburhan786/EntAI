import json,subprocess,os
reg=json.load(open('../../registry.json'))
facts=json.load(open('src/facts.json'))
data=json.dumps({"registry":reg,"facts":facts},ensure_ascii=False).replace('<','\\u003c')
os.makedirs('dist',exist_ok=True)
html=open('src/index.html').read().replace('__DATA__',data)
open('dist/index.html','w').write(html)
r=subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--loader:.glb=binary','--target=es2020','--outfile=dist/app.js'],capture_output=True,text=True)
print(r.stdout,r.stderr)
