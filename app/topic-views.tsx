"use client";

import { ArrowRight, BookOpen, GraduationCap, History, MapPin, NotebookPen } from 'lucide-react';
import type { Lang, Lesson, Pair, StudyState } from './content-types';
import { pair as p } from './content-types';
import { assets, getAsset, getLesson, lessons } from './content';
import { places, timeline } from './legacy-content';
import { Bilingual, choose, Photo, SourceLinks } from './learning-ui';
import { CityLab, LayersLab, PaintingLab, TradeLab } from './visual-labs';
import { ReadingShelf } from './reading-shelf';
import { TangCultureModules } from './home-hub';
import { MuseumFigure, topicMuseumAssets } from './museum-images';
import { historicalEvents } from './timeline-data';
import { farewellPoem } from './poetry/data';
import { LessonCard } from './lesson-view';

export const placeIds = ['changan', 'qinglong', 'kyoto'];
const placeImages = [['daming', 'wild-goose-pagoda'], ['qinglong', 'kukai'], ['kiyomizu', 'toji']];
const placeLessons = [
  ['tang-capital-grids', 'tang-voyages'],
  ['tang-kukai-network', 'tang-wangbo-manuscript'],
  ['tang-landmark-layers', 'tang-capital-grids'],
];
const paintings = assets.filter(a => a.id.startsWith('qingming-scroll'));
const tangLessons = lessons.filter(l => l.group === 'tang');
const mingLessons = lessons.filter(l => l.group === 'ming');

function PageHeading({ title, description, lang }: { title: Pair; description: Pair; lang: Lang }) {
  return (
    <div className="page-heading">
      <h1><Bilingual value={title} lang={lang} /></h1>
      <p><Bilingual value={description} lang={lang} /></p>
    </div>
  );
}

export function TangView({
  lang,
  study,
  eventIndex,
  onSelectTimelineIndex,
  onOpenLesson,
  onOpenPoetry,
  onOpenTimeline,
  onCarryQuestion,
}: {
  lang: Lang;
  study: StudyState;
  eventIndex: number;
  onSelectTimelineIndex: (index: number) => void;
  onOpenLesson: (id: string) => void;
  onOpenPoetry: (poemId: string) => void;
  onOpenTimeline: (target: string) => void;
  onCarryQuestion: (question: Pair) => void;
}) {
  const t = (value: Pair) => choose(value, lang);
  const tx = (zh: string, ja: string) => (lang === 'ja' ? ja : zh);
  const bi = (value: Pair) => <Bilingual value={value} lang={lang} />;

  return (
    <section className="page-section content-width">
      <PageHeading
        lang={lang}
        title={p('走进唐代的生活与交流。', '唐代の暮らしと交流へ。')}
        description={p('衣装、诗词、城市与跨海求学。选一个主题，从图像进入史料。', '装い・詩・都市・海を越える学び。画像から史料へ進む。')}
      />

      <TangCultureModules
        lang={lang}
        onOpenEvent={id => {
          const item = historicalEvents.find(e => e.id === id);
          if (item) onOpenTimeline(item.track + '/' + id);
        }}
      />

      <div className="timeline-entry-link">
        <BookOpen size={24} />
        <div>
          <strong>{tx('古诗词选读', '中国の詩詞を読む')}</strong>
          <p>{tx('从《黄鹤楼送孟浩然之广陵》开始点读日文词注。', '「黄鶴楼送孟浩然之広陵」から、原文を語注で読む。')}</p>
        </div>
        <button onClick={() => onOpenPoetry(farewellPoem)}>
          {tx('打开唐诗', '唐詩を読む')}
          <ArrowRight size={15} />
        </button>
      </div>

      <div className="timeline-entry-link">
        <History size={24} />
        <div>
          <strong>{tx('把唐代交流，放进更长的历史。', '唐代の交流を、長い歴史の中へ。')}</strong>
          <p>{tx('从早期往来到战后外交，沿着事件继续探索。', '初期の往来から戦後外交まで、出来事をたどる。')}</p>
        </div>
        <button onClick={() => onOpenTimeline('exchange')}>
          {tx('打开中日交流时间线', '日中交流年表へ')}
          <ArrowRight size={15} />
        </button>
      </div>

      <div className="chapter-intro">
        <GraduationCap size={25} />
        <p>{bi(p('学习目标：把人物放回年代与地点；区分文化借鉴与具体变化；用材料支持判断。', '学習目標：人物を年代と場所に位置づける。文化の受容と変化を区別する。資料に基づいて判断する。'))}</p>
      </div>

      <ReadingShelf
        lang={lang}
        ids={['cj-landmark-heiankyo', 'cj-landmark-qinglong-kukai', 'cj-todaiji-ordination', 'cj-894-suspension']}
        title={p('把熟悉的故事，再往深处读。', 'よく知る物語を、もう一歩深く。')}
        description={p('从城市规划、传法和制度，追问交流发生的具体机制。', '都市計画・伝法・制度から、交流の具体的な仕組みを考える。')}
        onOpen={event => onOpenTimeline(event.track + '/' + event.id)}
      />

      <div className="lesson-grid">
        {tangLessons.map(lesson => (
          <LessonCard key={lesson.id} lesson={lesson} lang={lang} study={study} onOpen={onOpenLesson} />
        ))}
      </div>

      <section className="timeline-section">
        <div className="section-heading">
          <div>
            <h2>{tx('把空海的经历，放回年代', '空海の歩みを、年代の中へ')}</h2>
          </div>
        </div>
        <div className="timeline" aria-label={tx('选择年代', '年代を選ぶ')}>
          {timeline.map((v, i) => (
            <button
              key={v.year}
              aria-pressed={eventIndex === i}
              className={eventIndex === i ? 'active' : ''}
              onClick={() => onSelectTimelineIndex(i)}
            >
              <strong>{v.year}</strong>
              <span className="timeline-dot" />
              <span>{t(v.title)}</span>
            </button>
          ))}
        </div>
        <div className="timeline-detail">
          <div className="big-year">
            {timeline[eventIndex].year}
            <small>CE</small>
          </div>
          <div>
            <h3>{bi(timeline[eventIndex].title)}</h3>
            <p>{bi(timeline[eventIndex].body)}</p>
            <SourceLinks ids={timeline[eventIndex].source} lang={lang} />
          </div>
        </div>
        <p className="quiet-note">
          {bi(p(
            '先后关系很重要：794年平安京建立，早于804年空海赴唐。都城规划与个人求学，是相关但不同的历史线索。',
            '順序を確かめよう。794年の平安京造営は、804年の空海の入唐より前です。都市計画と個人の学びは、関連しながらも異なる手がかりです。',
          ))}
        </p>
      </section>

      <CityLab lang={lang} onQuestion={onCarryQuestion} />
    </section>
  );
}

export function PlacesView({
  lang,
  study,
  placeIndex,
  onSelectPlace,
  onOpenLesson,
  onCarryQuestion,
  onImageOpen,
}: {
  lang: Lang;
  study: StudyState;
  placeIndex: number;
  onSelectPlace: (placeId: string) => void;
  onOpenLesson: (id: string) => void;
  onCarryQuestion: (question: Pair) => void;
  onImageOpen: (id: string) => void;
}) {
  const t = (value: Pair) => choose(value, lang);
  const tx = (zh: string, ja: string) => (lang === 'ja' ? ja : zh);
  const bi = (value: Pair) => <Bilingual value={value} lang={lang} />;
  const activePlace = places[placeIndex];
  const relatedLessons = placeLessons[placeIndex]
    .map(id => getLesson(id))
    .filter((l): l is Lesson => !!l);

  return (
    <section className="page-section content-width">
      <PageHeading
        lang={lang}
        title={p('走近地标，也走近它的来历。', '史跡と、その来歴を訪ねる。')}
        description={p('长安提供城市背景，青龙寺连接人物，京都让我们观察传承与变化。实景照片帮助提问，史料帮助判断。', '長安から都市の背景を知り、青龍寺で人物を結び、京都で継承と変化を観察します。写真から問いを立て、資料で確かめます。')}
      />

      <div className="place-tabs" aria-label={tx('选择地标', '史跡を選ぶ')}>
        {places.map((v, i) => (
          <button
            key={v.name.zh}
            aria-pressed={placeIndex === i}
            onClick={() => onSelectPlace(placeIds[i])}
          >
            <span>0{i + 1}</span>
            {t(v.name)}
          </button>
        ))}
      </div>

      <div className="landmark-panel">
        <div>
          <Photo asset={getAsset(placeImages[placeIndex][0])} lang={lang} onOpen={onImageOpen} />
          <div className="figure-location">
            <MapPin size={15} />
            {t(activePlace.location)}
          </div>
        </div>
        <article className="landmark-copy">
          <span className="eyebrow">PLACE {String(placeIndex + 1).padStart(2, '0')}</span>
          <h2>{t(activePlace.name)}</h2>
          <p className="landmark-subtitle">{bi(activePlace.sub)}</p>
          {activePlace.facts.map(fact => (
            <div className="fact" key={fact.tag.zh}>
              <span className="tag">{t(fact.tag)}</span>
              <p>{bi(fact.text)}</p>
            </div>
          ))}
          <SourceLinks ids={activePlace.source} lang={lang} />
        </article>
      </div>

      <div className="place-observation">
        <Photo asset={getAsset(placeImages[placeIndex][1])} lang={lang} onOpen={onImageOpen} />
        <div className="question-box">
          <h3>{bi(activePlace.question)}</h3>
          <p>{tx('试着写两句：我在图中看到了……；我还需要资料才能确认……。', '二つの文を書いてみよう。画像で見えたことは……。資料でさらに確かめたいことは……。')}</p>
          <button className="text-button" onClick={() => onCarryQuestion(activePlace.question)}>
            {tx('带到我的摘记', 'ノートに持っていく')}
            <NotebookPen size={16} />
          </button>
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>{tx('从这个地点，继续读下去', 'この場所から、次の読書へ')}</h2>
        </div>
      </div>

      <div className="lesson-grid">
        {relatedLessons.map(lesson => (
          <LessonCard key={lesson.id} lesson={lesson} lang={lang} study={study} onOpen={onOpenLesson} />
        ))}
      </div>

      {placeIndex === 0 ? (
        <CityLab lang={lang} onQuestion={onCarryQuestion} />
      ) : (
        <LayersLab lang={lang} images={assets} onOpen={onImageOpen} />
      )}
    </section>
  );
}

export function MingView({
  lang,
  study,
  onOpenLesson,
  onOpenTimeline,
  onCarryQuestion,
  onImageOpen,
}: {
  lang: Lang;
  study: StudyState;
  onOpenLesson: (id: string) => void;
  onOpenTimeline: (target: string) => void;
  onCarryQuestion: (question: Pair) => void;
  onImageOpen: (id: string) => void;
}) {
  const tx = (zh: string, ja: string) => (lang === 'ja' ? ja : zh);
  const bi = (value: Pair) => <Bilingual value={value} lang={lang} />;

  return (
    <section className="page-section content-width ming-page">
      <PageHeading
        lang={lang}
        title={p('明清书房', '明清の書斎')}
        description={p('从一份奏章、一幅画卷、一只瓷盘和一本书，建立明清中国史的阅读线索。这里可以独立开始。', '上奏文、絵巻、皿、本。四つの入口から明清の中国史を読みます。この書斎から直接始められます。')}
      />

      <div className="timeline-entry-link">
        <History size={24} />
        <div>
          <strong>{tx('在中国历史中，找到明清的位置。', '中国史の中に、明清を位置づける。')}</strong>
          <p>{tx('按朝代与主题浏览，再从具体事件进入短课。', '時代とテーマから、出来事をレッスンへつなぐ。')}</p>
        </div>
        <button onClick={() => onOpenTimeline('china')}>
          {tx('打开中国历史时间线', '中国史年表へ')}
          <ArrowRight size={15} />
        </button>
      </div>

      <div className="ming-banner">
        <Photo asset={getAsset('forbidden-city')} lang={lang} onOpen={onImageOpen} />
        <div>
          <h2>{tx('从具体的东西，理解更大的历史。', '具体的なものから、広い歴史へ。')}</h2>
          <p>
            {bi(p(
              '把政治机构放回具体时期，把画面与社会生活分别考察，把器物和书籍放回流通的过程。每个主题都以一个可以追问的问题开始。',
              '政治機構をその時期に位置づけ、絵の表現と社会生活を読み分け、器物と書物を流通の過程に戻す。各テーマは、調べられる問いから始まります。',
            ))}
          </p>
          <div className="topic-tags">
            <span>{tx('制度', '制度')}</span>
            <span>{tx('城市', '都市')}</span>
            <span>{tx('贸易', '交易')}</span>
            <span>{tx('书籍', '書物')}</span>
          </div>
        </div>
      </div>

      <ReadingShelf
        lang={lang}
        ids={['cn-zhang-juzheng', 'cn-grand-council', 'cn-canton-trade1757', 'cn-siku-compilation']}
        title={p('从制度、财政与书籍进入明清。', '制度・財政・書物から明清へ。')}
        description={p('每篇说明发生背景、运行机制、材料依据，以及解释的边界。', '背景、仕組み、根拠となる資料、解釈の限界を一篇ずつ確かめます。')}
        onOpen={event => onOpenTimeline(event.track + '/' + event.id)}
      />

      <section className="topic-museum-gallery">
        <h2>{tx('器物与海贸', '器物と海上交易')}</h2>
        <div className="museum-gallery-grid">
          {topicMuseumAssets('ming').map(asset => (
            <MuseumFigure key={asset.id} asset={asset} lang={lang} />
          ))}
        </div>
      </section>

      <div className="lesson-grid">
        {mingLessons.map(lesson => (
          <LessonCard key={lesson.id} lesson={lesson} lang={lang} study={study} onOpen={onOpenLesson} />
        ))}
      </div>

      <PaintingLab lang={lang} images={paintings} onOpen={onImageOpen} onQuestion={onCarryQuestion} />
      <TradeLab lang={lang} onQuestion={onCarryQuestion} />
    </section>
  );
}
