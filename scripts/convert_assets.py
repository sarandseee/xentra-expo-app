"""Copy the Android app's vector art into modules Metro can import offline."""
import json
import re
from pathlib import Path
import shutil
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'expo-app'
ANDROID = '{http://schemas.android.com/apk/res/android}'


def vector_to_svg(path):
    root = ET.parse(path).getroot()
    defs, shapes = [], []
    for index, element in enumerate(root.iter('path')):
        attrs = {'d': element.get(ANDROID + 'pathData', '')}
        for android, svg in [('fillColor', 'fill'), ('strokeColor', 'stroke'),
                             ('strokeWidth', 'stroke-width'), ('strokeLineCap', 'stroke-linecap'),
                             ('strokeLineJoin', 'stroke-linejoin'), ('fillAlpha', 'fill-opacity'),
                             ('strokeAlpha', 'stroke-opacity'), ('fillType', 'fill-rule')]:
            value = element.get(ANDROID + android)
            if value is None:
                continue
            if value == 'evenOdd':
                value = 'evenodd'
            if value.startswith('#') and len(value) == 9:
                alpha = int(value[1:3], 16) / 255
                value = '#' + value[3:]
                attrs[svg + '-opacity'] = str(alpha)
            attrs[svg] = value
        gradient = next(element.iter('gradient'), None)
        if gradient is not None:
            gradient_id = f'gradient{index}'
            gradient_attrs = {'id': gradient_id, 'gradientUnits': 'userSpaceOnUse'}
            for a, s in [('startX', 'x1'), ('startY', 'y1'), ('endX', 'x2'), ('endY', 'y2')]:
                gradient_attrs[s] = gradient.get(ANDROID + a, '0')
            node = ET.Element('linearGradient', gradient_attrs)
            for item in gradient:
                ET.SubElement(node, 'stop', {'offset': item.get(ANDROID + 'offset', '0'),
                                           'stop-color': item.get(ANDROID + 'color', '#007AFF')})
            defs.append(ET.tostring(node, encoding='unicode'))
            attrs['fill'] = f'url(#{gradient_id})'
        shapes.append(ET.tostring(ET.Element('path', attrs), encoding='unicode'))
    width, height = root.get(ANDROID + 'viewportWidth'), root.get(ANDROID + 'viewportHeight')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}"><defs>{"".join(defs)}</defs>{"".join(shapes)}</svg>'


def native_artwork(svg):
    # Native react-native-svg does not implement feMorphology. The original
    # artwork uses dilation for a drop shadow; feed its source alpha directly
    # into the supported offset/blur chain instead.
    svg = re.sub(
        r'<feMorphology\b[^>]*?in="SourceAlpha"[^>]*/>\s*<feOffset\b',
        '<feOffset in="SourceAlpha"',
        svg,
    )
    # Native gradient parser requires a leading zero for decimal offsets.
    return re.sub(r'(offset=")([+-]?)\.(\d+)', r'\g<1>\g<2>0.\3', svg)


icons = {}
for path in sorted((ROOT / 'app/src/main/res/drawable').glob('*.xml')):
    if ET.parse(path).getroot().tag == 'vector':
        icons[path.stem.removeprefix('ic_')] = vector_to_svg(path)
(DEST / 'src/data/icons.js').write_text(
    '// Generated from the original Android vector drawables.\n'
    'export const icons = ' + json.dumps(icons, indent=2) + ';\n')
for path in (ROOT / 'app/src/main/assets').rglob('*.svg'):
    name = path.stem.replace('-', '_')
    (DEST / 'assets/artwork' / (name + '.js')).write_text(
        '// Original Xentra Android artwork.\nexport default ' + json.dumps(native_artwork(path.read_text())) + ';\n')
for folder, pattern, target in [('font', '*.otf', 'fonts'), ('raw', '*.wav', 'sounds')]:
    for path in (ROOT / 'app/src/main/res' / folder).glob(pattern):
        shutil.copy2(path, DEST / 'assets' / target / path.name)
print(f'Converted {len(icons)} vector drawables and copied the original fonts, tones and artwork.')
