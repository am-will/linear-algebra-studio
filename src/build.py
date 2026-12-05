"""Build the single-file studio: python3 src/build.py  ->  index.html"""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(here, f), encoding='utf-8').read()
parts = ['core.js', 'widgets1.js', 'widgets2.js', 'practice.js', 'content.js']
js = '\n'.join(rd(p) for p in parts) + '\nconst MOM = ' + json.dumps(json.loads(rd('moments.json')), ensure_ascii=False) + ';\n' + rd('app.js')
html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Linear Algebra Studio</title>
<meta name="description" content="Unofficial interactive study companion for 3Blue1Brown's Essence of Linear Algebra">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@500..700&family=JetBrains+Mono:wght@400;500;600&family=STIX+Two+Text:ital@0;1&display=swap" rel="stylesheet">
<style>
[hidden]{{display:none!important}}
{rd('styles.css')}
</style>
</head>
<body>
<script>
{{
{js}
}}
</script>
</body>
</html>
'''
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf-8').write(html)
print('wrote index.html', len(html), 'bytes')
