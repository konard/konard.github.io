The legacy URL adapter in `@link-foundation/ui-components@0.8.0` reads the saved options. The built-in editor provider still changes the orientation of a two-link network and ignores fixed self-loop angles. These differences prevent using the built-in geometry for historical links in [PR 55](https://github.com/konard/konard.github.io/pull/55).

Run this with Node in an ESM project.

```js
import {
  createNetworkEditorProvider, networkOptionSchema, networkOptionAvailable,
  networkOptionsFromParams, networkOptionsToLino,
} from '@link-foundation/ui-components/links-view';

const provider = createNetworkEditorProvider();
const angle = networkOptionSchema.find(f => f.key === 'sourceAngle');
for (const query of ['code=2211', 'code=11', 'code=11&sourceAngle=90']) {
  const params = new URLSearchParams(query);
  const items = params.get('code') === '11' ? [[1,1]] : [[2,2],[1,1]];
  const options = networkOptionsFromParams(params, { legacy: true });
  const frame = await provider.geometry({ input: { items, options: networkOptionsToLino(options) } });
  console.log(query, frame.curves.map(c => c.middle), frame.curves[0].path[0].c1,
    options.sourceAngle, networkOptionAvailable(angle, items, options));
}
```

- [2211](https://konard.github.io/network/?code=2211) puts the two middles at (20, 50) and (80, 50). The editor provider puts them at (50, 20) and (50, 80). Both transforms use a scale of 60. A global rotation would also rotate the layout of other sizes.
- [11](https://konard.github.io/network/?code=11) and [11 with a 90° leaving angle](https://konard.github.io/network/?code=11&sourceAngle=90) should have distinct self-loop tangents. The reader returns 30 and 90. The provider returns the same first control point (50, 91) and disables the field in both cases. Self references are excluded by the schema's `referenced` predicate.

Please provide an opt-in legacy geometry profile that survives editor serialization. Check automatic two-link layout, independent leaving and entering angles of self loops, fitted free ends and the published gallery/URL fixtures through preview, glyph, solve and export. The current consumer supplies the actual painted curves to the shared solver and keeps the original angle controls available.
