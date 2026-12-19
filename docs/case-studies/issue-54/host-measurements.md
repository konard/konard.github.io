The published settings planner supports initial tabs, levels and preview heights. A compact host still needs to provide its own height estimate to keep the same section order. This example uses `@link-foundation/ui-components@0.8.0` and `@link-foundation/ui-settings@0.2.1`.

```js
import { readSchema } from '@link-foundation/ui-settings';
import { planSectionColumns } from '@link-foundation/ui-components/settings';

const { schema } = readSchema(`
(settings-schema: schema (version 1))
(a: section (label A) (extra-height 60))
(b: section (label B))
(c: section (label C))
(a1: (type toggle) (default true) (section a))
(b1: (type toggle) (default true) (section b))
(b2: (type toggle) (default true) (section b))
(c1: (type toggle) (default true) (section c))
`);
const plan = planSectionColumns(schema, {}, { columns: { count: 2, balance: 'estimate' } });
console.log(plan.map(col => col.map(s => s.id)));
```

With a 64px header and 88px rows, A is 212px and B is 240px. C goes under A. In the compact layout measured in [the host](https://github.com/konard/konard.github.io/blob/main/src/pages/settingsColumns.js), a 70px header and 46px rows make A 176px and B 162px. C must go under B. Fixed extra heights cannot account for variable numbers of visible controls and wrapped hints.

Please expose a host measurement callback or a pure column planner for ordered host sections with a supplied height function. Preserve stable ties and test the compact case, changes to hidden sections and custom first-tab visibility predicates. This would let [PR 55](https://github.com/konard/konard.github.io/pull/55) remove the local planner and keep the page's actual dimensions.
