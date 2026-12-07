import base64, re, sys, os
D = os.path.dirname(os.path.abspath(__file__))
shell = open(os.path.join(D, 'shell.html'), encoding='utf-8').read()
js = open(os.path.join(D, 'out/doom.js'), encoding='utf-8').read().replace('</script', '<\\/script')
wad = base64.b64encode(open(os.path.join(D, 'out/freedoom1.wad.gz'), 'rb').read()).decode()
page = shell.replace('%%DOOMJS%%', lambda: js) if False else shell.replace('%%DOOMJS%%', js.replace('\\', '\\\\') if False else js)
page = page.replace('%%WAD%%', wad)
out_dir = sys.argv[1]
open(os.path.join(out_dir, 'doom-page.html'), 'w', encoding='utf-8').write(page)
head_end = page.index('</style>') + len('</style>')
full = ('<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        + page[:head_end] + '\n</head>\n<body>\n' + page[head_end:] + '\n</body>\n</html>\n')
open(os.path.join(out_dir, 'doom.html'), 'w', encoding='utf-8').write(full)
print('page', len(page), 'full', len(full))
