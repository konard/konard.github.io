// The examples are document trees too. All text passes through the same
// inspector, template rules, local overrides and printing path.
import { formatPeriod } from './paths';
import { experienceMonths } from '../data/experience';
import { plural } from '../i18n/plural';

function duration(total, lang) {
  const years = Math.floor(total / 12);
  const months = total % 12;
  return [
    years && years + ' ' + plural(years, lang, { en: ['year', 'years'], ru: ['год', 'года', 'лет'] }),
    months && months + ' ' + plural(months, lang, { en: ['month', 'months'], ru: ['месяц', 'месяца', 'месяцев'] }),
  ]
    .filter(Boolean)
    .join(' ');
}

export const line = (id, kind, text, url) => ({ id, kind, text, url });
export const block = (id, kind, children) => ({ id, kind, children: children.filter(Boolean) });
export const section = (id, title, items) => block(id, 'section', [line(id + '.heading', 'heading', title), ...items]);

// Choose existing bilingual, rewordable statements, not a second set of
// hard-coded experience claims. The two early jobs have their own section.
const highlights = {
  evirma: [0, 1, 2, 3, 4],
  capico: [0, 1],
  kaiten: [0, 2, 3],
  'deep-foundation': [0, 1, 2, 5],
  abracar: [0, 1],
  linksplatform: [0, 1, 3, 4],
  elar: [0, 1],
  termika: [0],
  pegas: [0, 1],
  alponline: [0, 1],
  asgardro: [0, 1],
  artbridge: [0, 1],
};

export function referenceFacts(job, candidates, lang, hh) {
  if (!hh) return highlights[job.id].map((i) => candidates.find((f) => f.id === job.id + '.site' + i));
  return job.descriptions.map(
    (text, i) =>
      candidates.find((f) => f.source === 'hh' && f.direct[lang] === text) ??
        // A subheading in the Deep.Foundation record isn't a separate achievement.
        { id: job.id + '.context' + i, render: () => text },
  );
}

export function referenceJob(entry, title, statements, tools, cv, hh) {
  const { id, company, website, area, start, end, industries } = entry;
  const { lang, asOf } = cv;
  const last = end === 'present' ? null : end;
  const months = experienceMonths([{ type: 'company', start, end: last }], asOf);
  const period = formatPeriod(start, last, lang) + (hh ? '\n' + duration(months, lang) : '');
  const url = website && 'https://' + website;
  const employer = line(id + '.company', 'company', company, hh ? undefined : url);
  const role = line(id + '.role', 'role', title);
  const where = line(id + '.where', 'where', period);
  const metadata = hh
    ? [
        where,
        employer,
        line(id + '.place', 'place', [area, website].filter(Boolean).join(', '), url),
        ...industries.flatMap(({ parent, name }, i) => [
          parent && parent !== industries[i - 1]?.parent && line(id + '.parent' + i, 'industry', parent),
          line(id + '.industry' + i, 'industry', '• ' + name),
        ]),
        role,
      ]
    : [where, role, employer];
  return block(id, 'job', [
    ...metadata,
    ...statements,
    tools && line(id + '.stack', 'stack', entry.toolsLabel + ' ' + entry.tools),
  ]);
}

function school(cv, index) {
  const e = cv.education[index];
  return block('education' + index, 'school', [
    line('year' + index, 'year', e.period),
    line('degree' + index, 'degree', e.title),
    line('detail' + index, 'description', e.detail),
  ]);
}

export function referenceSections(cv, studio, resume, header, profile, skills, history, t) {
  const { labels, targets } = cv;
  const hh = studio.market === 'ru';
  const position = header.children.find((child) => child.id === 'title');
  if (!targets.length && !cv.tailored)
    position.text = hh
      ? resume.title
      : t(
          'AI Engineering Lead / Senior Full-Stack Engineer',
          'Руководитель ИИ-разработки / Senior Full-Stack разработчик',
        );
  const education = section('education', labels.education, [school(cv, 0)]);
  const languages = cv.languages.map((text, i) => line('language' + i, 'item', text));
  // Keep the user's explicitly verified aliases and optional prompt-design skill.
  const focus = skills.children.filter((child) => ['focus', 'promptDesign', 'keywords'].includes(child.id));
  history.children = history.children.filter((child) => child.kind === 'job');
  if (hh) {
    header.children[0].text = resume.name;
    header.children.unshift(line('portrait', 'portrait', cv.name));
    header.children = header.children.filter((child) => child !== position);
    const specialties = t(
      [
        'Chief technical officer (CTO)',
        'Data scientist',
        'DevOps engineer',
        'Development team leader',
        'Programmer, developer',
      ],
      ['DevOps-инженер', 'Дата-сайентист', 'Программист, разработчик', 'Руководитель группы разработки'],
    );
    const desired = section('desired', t('Desired position and salary', 'Желаемая должность и зарплата'), [
      position,
      line('specialties', 'paragraph', t('Specializations', 'Специализации')),
      ...specialties.map((text, i) => line('specialty' + i, 'specialization', '— ' + text)),
      line(
        'hours',
        'preference',
        t(
          'Full time, part time, project work or placement',
          'Полная или частичная занятость, проектная работа или стажировка',
        ),
      ),
      line('workFormat', 'preference', t('On site, remote or rotation', 'Удалённая работа')),
      line('travel', 'preference', t('Any commute time', 'Время в пути до работы не имеет значения')),
    ]);
    const staff = section('strengths', t('Skills', 'Навыки'), [
      line('languageLabel', 'paragraph', labels.languages),
      ...languages,
      ...focus,
      ...(studio.skills === false ? [] : resume.skills.map((skill, i) => line('hh.skill' + i, 'chip', skill))),
    ]);
    const about = section('profile', t('Further information', 'Дополнительная информация'), [
      line('aboutLabel', 'paragraph', t('About me', 'Обо мне')),
      ...profile.children.slice(cv.tailored ? 1 : 2),
      ...(studio.about === false ? [] : resume.about.map((text, i) => line('hh.about' + i, 'item', text))),
    ]);
    return [
      header,
      desired,
      section(
        'experience',
        t('Work experience', 'Опыт работы') + ' — ' + duration(cv.months, cv.lang),
        history.children,
      ),
      education,
      section('courses', t('Professional development, courses', 'Повышение квалификации, курсы'), [school(cv, 2)]),
      staff,
      section('driving', t('Driving experience', 'Опыт вождения'), [
        line('licence', 'paragraph', t('Category B driving licence', 'Водительские права категории B')),
      ]),
      about,
    ];
  }

  const technical = [
    [t('Languages', 'Языки'), 'TypeScript, JavaScript, Go, Python, Rust, C#, C/C++, PHP, Java, Kotlin, SQL'],
    [
      t('AI & automation', 'ИИ и автоматизация'),
      t(
        'Claude Code, OpenAI Codex, GPT-4o, AI agents, Hive Mind, vector search',
        'Claude Code, OpenAI Codex, GPT-4o, ИИ-агенты, Hive Mind, векторный поиск',
      ),
    ],
    [
      t('Full stack & data', 'Веб и данные'),
      'React, Next.js, Vue.js, Node.js, .NET, GraphQL, Hasura, PostgreSQL, Redis, Elasticsearch, ClickHouse',
    ],
    [
      t('Infrastructure', 'Инфраструктура'),
      'Docker, Kubernetes, GitHub Actions, GitLab CI/CD, Terraform, Ansible, RabbitMQ, Sentry',
    ],
  ];
  const early = (job) => ['asgardro', 'artbridge'].includes(job.id);
  const jobs = history.children.filter((job) => !early(job));
  const earlier = history.children.filter(early);
  if (!cv.tailored && !targets.length)
    profile.children[1].text = t(
      'Engineering lead and hands-on full-stack developer with ' +
        cv.years +
        ' of professional experience. Led distributed teams as CTO of Deep.Foundation. Builds AI-assisted development workflows, autonomous coding tools, web applications and data platforms. Automates testing and deployment from development through production.',
      'Руководитель разработки и практикующий full-stack разработчик. Опыт работы — ' +
        cv.years +
        '. Руководил распределёнными командами в качестве технического директора Deep.Foundation. Создаю инструменты для разработки с ИИ, автономных агентов, веб-приложения и платформы данных. Автоматизирую тестирование и развёртывание.',
    );
  if (jobs.length > 4 && !studio.matchOnly && !studio.relevant)
    jobs.splice(4, 0, {
      ...line(
        'continuation',
        'continuation',
        cv.name + ' — ' + t('Professional experience (continued)', 'Опыт работы (продолжение)'),
      ),
      defaults: { breakBefore: true },
    });
  return [
    header,
    profile,
    section(
      'strengths',
      t('Technical skills', 'Технические навыки'),
      cv.tailored
        ? skills.children.slice(1)
        : [
            ...focus,
            ...technical.map(([label, items], i) => line('technical' + i, 'skill', label + ': ' + items)),
            skills.children.find((child) => child.id === 'hh.skills'),
          ],
    ),
    section('experience', t('Professional experience', 'Опыт работы'), jobs),
    ...(earlier.length ? [section('earlier', t('Earlier experience', 'Ранний опыт работы'), earlier)] : []),
    education,
    section('languages', labels.languages, languages.reverse()),
  ];
}
