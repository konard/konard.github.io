// Compare the legacy query reader, editor provider and the actual site frame.
import { createServer } from 'vite';
import {
  createNetworkEditorProvider,
  networkOptionsFromParams,
  networkOptionsToLino,
  networkOptionSchema,
  networkOptionAvailable,
} from '@link-foundation/ui-components/links-view';
const server = await createServer({ server: { middlewareMode: true }, logLevel: 'error' });
try {
  const { glyphCurves } = await server.ssrLoadModule('/src/links/glyph.js');
  const { paintedFrame } = await server.ssrLoadModule('/src/links/painted-frame.js');
  const { styleFromParams, shapeOfStyle, STYLE_FIELDS } = await server.ssrLoadModule('/src/links/style.js');
  const { geometryAvailable } = await server.ssrLoadModule('/src/links/style-geometry.js');
  const { decode } = await server.ssrLoadModule('/src/links/configurations.js');
  const provider = createNetworkEditorProvider();
  for (const query of [
    'code=2211',
    'code=11',
    'code=11&sourceAngle=90',
    'code=2211&spread=1.05&free=0.05&layoutAspect=1.05',
    'code=0201',
    'code=0201&turns=0+1,0+1',
    'code=0201&turns=0+-45,0+-45',
    'code=0012&rotation=77',
    'code=00&padding=6.11',
    'code=1122334455',
    'code=1122334455&placement=square',
    'code=0011&tension=0',
    'code=0011&layoutAspect=0.45',
    'code=14441121&rotation=77',
    'code=0001&bulge=180',
    'code=0001&bulge=0.0001',
    'code=000001&rotation=77&sourceAngle=20&targetAngle=45',
  ]) {
    const params = new URLSearchParams(query);
    const links = decode(params.get('code'));
    const style = styleFromParams(params);
    const options = networkOptionsFromParams(params, { legacy: true });
    const frame = await provider.geometry({ input: { items: links, options: networkOptionsToLino(options) } });
    const shape = shapeOfStyle(style, links);
    const host = paintedFrame(links, shape);
    const curves = glyphCurves(links, shape);
    const point = ({ x, y }) => [x, y];
    const maxError = Math.max(
      ...frame.curves.flatMap(({ path }, i) => {
        const expected = curves[i].segments.flat(2);
        return path
          .flatMap(({ p0, c1, c2, p3 }) => [p0, c1, c2, p3].map(point))
          .flat()
          .map((value, k) => Math.abs(value - expected[k]));
      }),
    );
    const axis = (frame) => frame.curves.map((c) => c.middle);
    const keys = ['sourceAngle', 'spread', 'free', 'layoutAspect'];
    const values = (options) => keys.map((key) => options[key]);
    const field = networkOptionSchema.find((f) => f.key === 'sourceAngle');
    console.log(
      JSON.stringify({
        query,
        maxUnpaintedError: maxError,
        keys,
        shared: {
          centers: axis(frame),
          values: values(options),
          angle: networkOptionAvailable(field, links, options),
          paths: frame.curves.map((c) => c.path),
        },
        site: {
          centers: axis(host),
          values: values(style),
          angle: geometryAvailable('sourceAngle', style, links),
          paths: host.curves.map((c) => c.path),
        },
      }),
    );
  }
  if (process.env.DUMP_SCHEMA)
    console.log(
      JSON.stringify(
        STYLE_FIELDS.map(({ key, d, min, max, step, options }) => ({
          key,
          d,
          min,
          max,
          step,
          choices: options?.map((o) => o.value),
        })),
        null,
        2,
      ),
    );
} finally {
  await server.close();
}
