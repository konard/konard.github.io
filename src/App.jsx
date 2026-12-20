import { localized } from './i18n/localizer.js';
import github from './data/github.lino';
import habr from './data/habr.lino';
import { contributions, sourceLines } from './data/indicators.lino';
import ContributionCalendar from './components/ContributionCalendar';
import SourceLines from './components/SourceLines';
import { DataMark } from './components/DataSources';
import {
  achievements,
  education,
  experience,
  favoriteLanguages,
  featuredProjects,
  problemSolving,
  profile,
  languages,
  positions,
  publications,
  skillGroups,
  socials,
} from './data/profile';
import { metaTheory } from './data/theory';
import Layout from './components/Layout';
import Section from './components/Section';
import Hero from './components/Hero';
import StatTiles from './components/StatTiles';
import Timeline from './components/Timeline';
import EcosystemMap from './components/EcosystemMap';
import ContributionsChart from './components/ContributionsChart';
import LanguagesChart from './components/LanguagesChart';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Registries from './components/Registries';
import { Education, Publications, StackOverflowCard } from './components/Community';
import ProblemSolving from './components/ProblemSolving';
import ProblemSolvingDiagram from './components/ProblemSolvingDiagram';
import MetaTheory from './components/MetaTheory';
import HabrCards from './components/HabrCards';
import LanguageCloud from './components/LanguageCloud';
import PageCards from './components/PageCards';
import Contacts from './components/Contacts';
import { plural } from './i18n/plural';
import { useLang } from './i18n/prefs';
import { StarMark } from './components/icons';

const NAV = [
  ['experience', localized('m59ce29a188ea')],
  ['theory', localized('ma354c4ba1661')],
  ['method', localized('m2fde7b12b848')],
  ['ecosystem', localized('m3e3abf39594f')],
  ['activity', localized('m54eaf154ac96')],
  ['skills', localized('m76cd1ef8816d')],
  ['projects', localized('mf40f8e75446a')],
  ['packages', localized('m48960516b8a7')],
  ['habr', localized('mc3d039a438d1')],
  ['community', localized('mf3f2ae994151')],
  ['explore', localized('navPages')],
  ['contacts', localized('mae38ea9fdb32')],
];

const languageSkills = skillGroups.find((g) => g.id === 'languages').items;

// Positions with their own experience page and CV (issue #11).
const CHOICES = positions.filter((p) => p.id !== 'all');

function App() {
  const { t } = useLang();
  const lastYear = github.contributions[github.contributions.length - 1].year;
  return (
    <Layout page="home" sections={NAV}>
      <Hero profile={profile} github={github.profile} />
      <StatTiles github={github} codingSince={profile.codingSince} habr={habr} />

      <Section id="experience" kicker={localized('m122001a1c79c')} title={localized('m10401887ca26')}>
        <Timeline items={experience} endYear={lastYear} />
        <p className="section__more">
          {t(localized('m7b33acd7bc5b'))}{' '}
          {CHOICES.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ' · '}
              <a href={`/experience/?role=${p.id}`}>{t(p.name)}</a>
            </span>
          ))}
          .
        </p>
      </Section>

      <Section id="theory" kicker={localized('m0ccb5c5631db')} title={localized('m644cd13f797a')}>
        <MetaTheory theory={metaTheory} />
        <p className="section__more">
          <a href="/research/">{t(localized('m25b8de466aab'))}</a>
          {t(localized('m0aad02f25aa8'))}
        </p>
      </Section>

      <Section id="method" kicker={localized('mfd3043ff5e92')} title={localized('mcdc1470065ca')}>
        <div className="method">
          <ProblemSolvingDiagram />
          <ProblemSolving steps={problemSolving} />
        </div>
        <p className="section__more">
          <a href="/research/#method">{t(localized('m25b8de466aab'))}</a>
          {t(localized('m89a5009dc2c1'))}
        </p>
      </Section>

      <Section id="ecosystem" kicker={localized('m6bada1951778')} title={localized('mfcbfef08bd9c')}>
        <div className="split">
          <EcosystemMap owners={github.owners} avatarUrl={github.profile.avatarUrl} />
          <ul className="orgs">
            {github.owners.map((o) => (
              <li key={o.login} className="org">
                <a href={o.url} target="_blank" rel="noopener noreferrer" className="org__name">
                  {o.name}
                </a>
                <span className="org__meta">
                  {t({
                    en: `since ${o.createdAt.slice(0, 4)} · ${o.repositories} repos`,
                    ru: `с ${o.createdAt.slice(0, 4)} · репозиториев: ${o.repositories}`,
                  })}{' '}
                  · <StarMark /> {o.stars} <DataMark />
                </span>
                {o.description && <p className="org__desc">{o.description}</p>}
              </li>
            ))}
          </ul>
        </div>
        <p className="section__more">
          <a href="/repositories/">
            {t({
              en: `All ${github.totals.ownRepositories} original repositories`,
              ru: `Все ${github.totals.ownRepositories} ${plural(github.totals.ownRepositories, 'ru', {
                ru: ['собственный репозиторий', 'собственных репозитория', 'собственных репозиториев'],
              })}`,
            })}
          </a>
          {t(localized('md4af9d482f46'))} <DataMark />
        </p>
      </Section>

      <Section id="activity" kicker={localized('m07f29b14c49b')} title={localized('m172bff132e4f')}>
        <ContributionCalendar snapshot={contributions} />
        <div className="split split--wide">
          <ContributionsChart data={github.contributions} />
          <LanguagesChart languages={github.languages} favorites={favoriteLanguages} />
        </div>
        <LanguageCloud languages={github.languages} extra={languageSkills} favorites={favoriteLanguages} />
        <SourceLines data={sourceLines} />
      </Section>

      <Section id="skills" kicker={localized('mc1888bd04298')} title={localized('m7622035d0674')}>
        <Skills groups={skillGroups} favorites={favoriteLanguages} />
      </Section>

      <Section id="projects" kicker={localized('m24ffea5d5175')} title={localized('m7e70349af131')}>
        <Projects featured={featuredProjects} projects={github.projects} />
      </Section>

      <Section id="packages" kicker={localized('mbadaed92acd3')} title={localized('me86c6a041832')}>
        <Registries registries={github.registries} summary={github.packageRegistries} />
      </Section>

      <Section id="habr" kicker={localized('m3dcfcaa141d8')} title={localized('m2a268bee9788')}>
        <HabrCards snapshot={habr} />
      </Section>

      <Section id="community" kicker={localized('m9fedd4af7e53')} title={localized('me8e4423bf698')}>
        <div className="cards">
          <StackOverflowCard so={github.stackOverflow} />
          <Publications items={publications} />
          <Education items={education} achievements={achievements} languages={languages} />
        </div>
      </Section>

      <Section id="explore" kicker={localized('m8202a4da37ee')} title={localized('mded65ccd532d')}>
        <PageCards />
      </Section>

      <Section id="contacts" kicker={localized('m25aa6a095530')} title={localized('m128a4ff67626')}>
        <Contacts socials={socials} />
      </Section>
    </Layout>
  );
}

export default App;
