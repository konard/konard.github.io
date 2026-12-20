import { option, range, select, toggle } from '../settings/fields';
import {
  networkOptionSchema,
  networkOptionsFromParams,
  networkOptionAvailable,
} from '@link-foundation/ui-components/links-view';

const names = {
  bar: ['Bar', 'Черта'],
  arrow: ['Arrow', 'Стрелка'],
  triangle: ['Triangle', 'Треугольник'],
  tail: ['Tail (reversed arrow)', 'Хвост (обратная стрелка)'],
  dot: ['Dot', 'Точка'],
  circle: ['Ring', 'Кольцо'],
  square: ['Square', 'Квадрат'],
  diamond: ['Diamond', 'Ромб'],
  none: ['None', 'Нет'],
};
// The published legacy profile retains this site's defaults (including the
// 30° middle marker). Keep the old URL keys and finer slider steps.
const defaults = networkOptionsFromParams(new URLSearchParams(), { legacy: true });
const schema = new Map(networkOptionSchema.map((field) => [field.key, field]));
const field = (key, min, max, step, en, ru, extra = {}) => range(key, defaults[key], min, max, step, { en, ru }, extra);
function sharedRange(key, en, ru, extra, source = key) {
  const { min, max, step } = schema.get(source);
  return range(key, defaults[source], min, max, step, { en, ru }, extra);
}
const degrees = { unit: '°' };

export const GEOMETRY_SECTIONS = [
  {
    id: 'placement',
    title: { en: 'Placement in space', ru: 'Размещение в пространстве' },
    fields: [
      select(
        'placement',
        defaults.layout,
        [
          option('auto', 'Automatic (circle for 1–4, hexagonal after)', 'Авто (круг для 1–4, далее шестиугольники)'),
          option('circle', 'Circle', 'Круг'),
          option('square', 'Square grid', 'Квадратная сетка'),
          option('hex', 'Hexagonal grid', 'Шестиугольная сетка'),
          option('dice', 'Dice', 'Игральные кости'),
          option('cards', 'Playing cards', 'Игральные карты'),
          option('spiral', 'Sunflower spiral', 'Спираль подсолнуха'),
          option('force', 'Physical forces', 'Физические силы'),
        ],
        { en: 'Placement', ru: 'Размещение' },
      ),
      {
        key: 'order',
        type: 'text',
        d: '',
        max: 2000,
        label: { en: 'Circular order of links', ru: 'Порядок связей по кругу' },
        when: (s) => ['auto', 'circle'].includes(s.placement),
        hint: {
          en: 'Empty uses link order. Enter all link IDs to choose another order (for example, 1 3 2 4). Automatic spacing always preserves this placement.',
          ru: 'Пустое поле сохраняет порядок связей. Для другого порядка укажите все номера (например, 1 3 2 4). Автозазоры всегда сохраняют размещение.',
        },
      },
      field('layoutAspect', 0.3, 3, 0.05, 'Horizontal layout scale', 'Масштаб размещения по горизонтали'),
      sharedRange('columns', 'Grid columns (0 = automatic)', 'Столбцы сетки (0 = авто)', {
        when: (s) => s.placement === 'square',
      }),
      ...[
        ['forceDistance', 'Spring length', 'Длина пружины'],
        ['forceCharge', 'Repulsion', 'Отталкивание'],
        ['forceCollision', 'Space for links and loops', 'Пространство связей и петель'],
      ].map(([key, en, ru]) =>
        range(key, defaults[key], 0.2, 3, 0.05, { en, ru }, { when: (s) => s.placement === 'force' }),
      ),
    ],
  },
  {
    id: 'shape',
    title: { en: 'Shape of the links', ru: 'Форма связей' },
    fields: [
      select(
        'bendMode',
        defaults.bendMode,
        [
          option('curve', 'Bend the curve', 'Изгибать кривую'),
          option('rotate', 'Legacy tangent rotation', 'Прежний поворот касательной'),
        ],
        { en: 'Bend behavior', ru: 'Поведение изгиба' },
      ),
      select(
        'angles',
        defaults.angles,
        [
          option('mirror', 'Mirror the middle (as in the gallery)', 'Отражение середины (как в галерее)'),
          option('fixed', 'Fixed angles', 'Заданные углы'),
        ],
        { en: 'Angles of the ends', ru: 'Углы концов' },
      ),
      sharedRange('sourceAngle', 'Leaving angle', 'Угол выхода', {
        ...degrees,
        when: (s) => s.angles === 'fixed',
        hint: {
          en: 'Preferred approach angle for curved references. On an aligned reference, 30° is neutral and changes bend away from the straight route.',
          ru: 'Угол подхода для изогнутых ссылок. У выровненной ссылки 30° — нейтральное значение; изменения отклоняют её от прямой.',
        },
      }),
      sharedRange('targetAngle', 'Entering angle', 'Угол входа', {
        ...degrees,
        when: (s) => s.angles === 'fixed',
        hint: {
          en: 'Preferred approach angle for curved references. On an aligned reference, 30° is neutral and changes bend away from the straight route.',
          ru: 'Угол подхода для изогнутых ссылок. У выровненной ссылки 30° — нейтральное значение; изменения отклоняют её от прямой.',
        },
      }),
      toggle('lens', defaults.lens, {
        en: 'Two references to one link make a lens',
        ru: 'Две ссылки на одну связь образуют линзу',
      }),
      sharedRange('tension', 'Curvature', 'Изгиб', { unit: '%' }),
      sharedRange('bulge', 'Bend', 'Изгиб кривой', {
        ...degrees,
        hint: {
          en: 'Curve mode bends free ends and widens self loops with fixed endpoints. Use Rotation to turn the whole network.',
          ru: 'Режим кривой изгибает свободные концы и расширяет собственные петли с неподвижными концами. Для поворота всей сети используйте «Поворот».',
        },
      }),
      sharedRange('loopBend', 'Loop bend', 'Изгиб петли', {
        ...degrees,
        hint: {
          en: 'Widens or narrows self-reference loops independently of straight free ends. Zero keeps balanced loops.',
          ru: 'Расширяет или сужает собственные петли независимо от прямых свободных концов. Ноль сохраняет сбалансированные петли.',
        },
        when: (s) => s.bendMode === 'curve',
      }),
      sharedRange('startGap', 'Gap at the source reference', 'Зазор у начальной ссылки'),
      sharedRange('endGap', 'Gap at the target reference', 'Зазор у конечной ссылки'),
      field('free', 0.05, 5, 0.05, 'Length of a free end', 'Длина свободного конца', { unit: '×' }),
      field('loop', 0.05, 5, 0.05, 'Size of a loop', 'Размер петли', { unit: '×' }),
      field('spread', 0.1, 5, 0.05, 'Distance between links', 'Расстояние между связями', { unit: '×' }),
      field('rotation', -180, 359, 1, 'Rotation', 'Поворот', degrees),
      field('padding', 0, 40, 1, 'Margin', 'Поля', { unit: '%' }),
    ],
  },
  {
    id: 'ends',
    title: { en: 'Start, end and middle', ru: 'Начало, конец и середина' },
    fields: [
      select(
        'arrowJoin',
        defaults.arrowJoin,
        [
          option('miter', 'Sharp', 'Острые'),
          option('round', 'Rounded', 'Скруглённые'),
          option('bevel', 'Bevelled', 'Срезанные'),
          option('inherit', 'Follow line corners', 'Как углы линий'),
        ],
        { en: 'Arrow corners', ru: 'Углы стрелок' },
      ),
      toggle(
        'balanceArrows',
        defaults.balanceArrows,
        { en: 'Balance sharp arrow lengths', ru: 'Выравнивать длину острых стрелок' },
        {
          hint: {
            en: 'Shortens the line by the painted tip extension. Switch off for legacy lengths. Explicit marker offsets and rotations remain intentional.',
            ru: 'Укорачивает линию на выступ острия. Выключите для прежней длины. Явные сдвиги и повороты маркеров сохраняются.',
          },
        },
      ),
      ...['start', 'end', 'middle'].flatMap((key, i) => {
        const en = ['start', 'end', 'middle'][i];
        const ru = ['начала', 'конца', 'середины'][i];
        const shape = `${key}.shape`;
        const marker = (name, en, ru, extra) => {
          const source = `${key}.${name.toLowerCase()}`;
          return sharedRange(
            key + name,
            en,
            ru,
            {
              ...extra,
              when: (s) => networkOptionAvailable(schema.get(source), [], { [shape]: s[key] }),
            },
            source,
          );
        };
        return [
          select(
            key,
            defaults[shape],
            schema.get(shape).choices.map((m) => option(m, ...names[m])),
            {
              en: `${['Start', 'End', 'Middle'][i]} of a link`,
              ru: ['Начало связи', 'Конец связи', 'Середина связи'][i],
            },
          ),
          marker('Size', `Size of the ${en}`, `Размер ${ru}`),
          marker('Angle', `Angle of the ${en}`, `Угол ${ru}`, degrees),
          marker('Offset', `Offset of the ${en}`, `Сдвиг ${ru}`, {
            hint: {
              en: 'Distance along the curve; the marker follows its tangent. Positive moves an endpoint marker inward. Beyond an end, the tangent extends the path. Units: 1/100 of the symbol.',
              ru: 'Расстояние вдоль кривой; маркер следует её касательной. Положительное значение смещает концевой маркер внутрь. За концом путь продолжается по касательной. Единица — 1/100 символа.',
            },
          }),
          marker('Across', `Sideways offset of the ${en}`, `Поперечный сдвиг ${ru}`),
          marker('Rotation', `Rotation of the ${en}`, `Поворот ${ru}`, degrees),
        ];
      }),
      sharedRange(
        'middleGapStart',
        'Cut before the middle',
        'Разрыв перед серединой',
        {
          hint: {
            en: 'Optional: for a ring, try half its size on each side. Zero keeps the line continuous.',
            ru: 'Необязательно: для кольца попробуйте половину его размера с каждой стороны. Ноль оставляет линию непрерывной.',
          },
        },
        'middleBefore',
      ),
      sharedRange('middleGapEnd', 'Cut after the middle', 'Разрыв после середины', {}, 'middleAfter'),
    ],
  },
];

/** Whether a geometry option can affect this network. Field-specific style conditions are separate. */
export function geometryAvailable(key, style, links) {
  if (!links) return true;
  const other = (ref, i) => ref !== 0 && ref !== i + 1;
  const any = (predicate) => links.some(predicate);
  switch (key) {
    case 'tension':
      return any(([s, t]) => s || t);
    case 'startGap':
      return any(([s]) => s !== 0);
    case 'endGap':
      return any(([, t]) => t !== 0);
    case 'angles':
    case 'sourceAngle':
    case 'targetAngle':
    case 'lens':
    case 'free':
    case 'loop':
    case 'loopBend':
      return networkOptionAvailable(schema.get(key), links, { ...style, geometryProfile: defaults.geometryProfile });
    case 'bendMode':
    case 'bulge':
      return any(([s, t], i) => !(other(s, i) && other(t, i)));
    case 'forceDistance':
      return any(([s, t], i) => other(s, i) || other(t, i));
    case 'spread':
    case 'placement':
    case 'layoutAspect':
    case 'columns':
    case 'forceCharge':
    case 'forceCollision':
      return links.length > 1;
    default:
      return true;
  }
}
