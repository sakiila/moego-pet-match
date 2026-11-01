import { createContext, useContext, type ReactNode } from 'react';
import { useI18n, type MessageKey } from '../../i18n';
import { PlanetWordmark } from '../PlanetWordmark/PlanetWordmark';
import { Icon } from '../../ui/primitives/Icon';
import { SeasonalBadge, useSeasonalTheme } from '../SeasonalTheme/SeasonalTheme';
import logoSrc from '../../ui/art/moego-logo.webp';
import titleEnSrc from '../../ui/art/title-en.webp';
import titleZhSrc from '../../ui/art/title-zh.webp';
import hallEnSrc from '../../ui/art/hall-title-en.webp';
import hallZhSrc from '../../ui/art/hall-title-zh.webp';
import schedulingSrc from '../../ui/art/smart-scheduling.webp';
import reportSrc from '../../ui/art/grooming-report-card.webp';
import fishReportSrc from '../../ui/art/fish-report-card.webp';
import collectionSrc from '../../ui/art/pet-collection.webp';
import styles from './BrandHeader.module.css';

const SEASONAL_ART = import.meta.glob<string>('../../ui/art/halloween/*.webp', { eager: true, query: '?url', import: 'default' });

/**
 * 「回门店」按钮的去向说明：社交为主改版里全屏页返回的是进入前所在的栏，
 * App 在这些页面外层提供「返回」与普通返回图标，组件无需逐页改参数。
 */
export const BrandBackContext = createContext<{ label: string; icon: 'back' } | null>(null);

/** 三个主栏共用身份入口，由 App 提供当前玩家与导航操作。 */
export const BrandIdentityContext = createContext<ReactNode>(null);

export interface BrandHeaderProps {
  /** game：游戏名；scheduling：Smart Scheduling；fish：鱼关；hall：光荣榜；report / fish-report：结算页；collection：图鉴字标。 */
  productBrand?: boolean;
  title?: 'game' | 'scheduling' | 'fish' | 'hall' | 'report' | 'fish-report' | 'collection';
  /** 标题下的一句说明。 */
  tagline?: MessageKey;
  /** 右上角额外内容（如当前身份头像）。 */
  trailing?: ReactNode;
  /** 以普通页标题代替品牌标题（如排行榜）。 */
  heading?: string;
  /** 提供时在右上角显示「回门店」。 */
  onBack?: () => void;
  /** heading 居中，首词深色、其余品牌色（与 Smart Scheduling 一致）。 */
  headingAccent?: boolean;
  /** 与普通页标题同一行、靠右的一个操作（如图鉴的「添加我家毛孩子」）。 */
  headingAction?: ReactNode;
  /** 准备页使用已确认的 Smart Scheduling 文字素材。 */
  schedulingArt?: boolean;
  /** 棋盘的品牌行与已确认的 Smart Scheduling 字标。 */
  boardArt?: boolean;
  /** 只要品牌行（动态墙等自带页面导航的模块）。 */
  barOnly?: boolean;
  /** 右侧还有头像时用的短返回文字，避免英文换行挤压字标。 */
  backLabel?: string;
}

/** 顶部：MoeGo 字标 + 中/EN 切换 + 标题；切换只改界面文字，不影响本局。 */
export function BrandHeader({ productBrand = false, title = 'scheduling', tagline, trailing, heading, onBack, headingAccent, headingAction, schedulingArt = false, boardArt = false, barOnly = false, backLabel }: BrandHeaderProps) {
  const { t, locale, setLocale } = useI18n();
  const backContext = useContext(BrandBackContext);
  const sharedIdentity = useContext(BrandIdentityContext);
  const seasonal = useSeasonalTheme();
  const wordmark = (name: string, fallback: string) => seasonal ? SEASONAL_ART[`../../ui/art/halloween/${name}.webp`] ?? fallback : fallback;
  const report = title === 'report' || title === 'fish-report';
  const headerClass = boardArt ? styles.boardHeader : schedulingArt ? styles.preparation : report ? styles.reportHeader : undefined;
  const seasonalClass = seasonal ? title === 'game' ? styles.seasonalHome : title === 'hall' ? styles.seasonalHall : undefined : undefined;
  const className = [headerClass, seasonalClass].filter(Boolean).join(' ') || undefined;
  const inlineReport = seasonal && title === 'report' ? SEASONAL_ART['../../ui/art/halloween/grooming-report-card-inline.webp'] : undefined;
  const collection = title === 'collection';
  const pageHeading = heading ?? (collection ? t('nav.collection') : undefined);
  const headingContent = collection
    ? <img src={collectionSrc} alt={pageHeading} width={1080} height={208} />
    : pageHeading;
  const headingClass = `${styles.title} ${styles.heading} ${collection ? styles.collectionTitle : ''}`;
  const [lead, accent] =
    title === 'game'
      ? [t('brand.title_lead'), t('brand.title_accent')]
      : title === 'fish'
        ? [t('fish.prep_title'), '']
        : (() => {
          const [first, ...rest] = t('board.title').split(' ');
          return [first, rest.join(' ')];
        })();
  return (
    <header className={className} data-locale={locale}>
      <div className={styles.bar}>
        <span className={styles.logoFrame}>
          {sharedIdentity || productBrand ? <PlanetWordmark compact /> : <img className={styles.logo} src={logoSrc} alt="MoeGo" width={120} height={32} />}
        </span>
        <span className={styles.right}>
          {onBack && (
            <button type="button" className={styles.back} onClick={onBack} data-testid="back">
              <Icon name={backContext?.icon ?? 'back-to-shop'} size={22} />
              {backLabel ?? backContext?.label ?? t('action.back_to_shop')}
            </button>
          )}
          <span className={styles.lang}>
            <button type="button" aria-pressed={locale === 'zh'} onClick={() => setLocale('zh')}>
              中
            </button>
            /
            <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>
              EN
            </button>
          </span>
          {sharedIdentity ?? trailing}
        </span>
      </div>
      {barOnly ? null : pageHeading && headingAccent ? (
        <h1 className={styles.title}>
          {pageHeading.split(' ')[0]} <em>{pageHeading.split(' ').slice(1).join(' ')}</em>
        </h1>
      ) : pageHeading && headingAction ? (
        <div className={`${styles.headingRow} ${collection ? styles.collectionRow : ''}`}>
          <h1 className={headingClass}>{headingContent}</h1>
          {headingAction}
        </div>
      ) : pageHeading ? (
        <h1 className={headingClass}>{headingContent}</h1>
      ) : report ? (
        <h1 className={styles.reportTitle}>
          <img src={title === 'fish-report' ? fishReportSrc : inlineReport ?? wordmark('grooming-report-card', reportSrc)} alt={t(title === 'fish-report' ? 'fish.report_title' : 'report.title')} width={inlineReport ? 1837 : 1080} height={title === 'fish-report' ? 393 : inlineReport ? 195 : 307} />
        </h1>
      ) : title === 'scheduling' && (schedulingArt || boardArt) ? (
        <h1 className={styles.schedulingTitle}>
          <img src={wordmark('smart-scheduling', schedulingSrc)} alt={t('board.title')} width={1080} height={200} />
        </h1>
      ) : title === 'game' ? (
        <h1 className={styles.gameTitle}>
          {/* 标题字标（Codex 出图，已确认）；读屏读原文字 */}
          <img src={wordmark(`title-${locale}`, locale === 'en' ? titleEnSrc : titleZhSrc)} alt={`${lead}${locale === 'en' ? ' ' : ''}${accent}`} />
        </h1>
      ) : title === 'hall' ? (
        <h1 className={styles.gameTitle}>
          <img src={wordmark(`hall-title-${locale}`, locale === 'en' ? hallEnSrc : hallZhSrc)} alt={t('leaderboard.hall_of_fame')} />
        </h1>
      ) : (
        <h1 className={styles.title}>
          {lead}
          {accent && (locale === 'en' || title === 'scheduling') ? ' ' : ''}
          {accent && <em>{accent}</em>}
        </h1>
      )}
      {tagline && <p className={`${styles.tagline} ${title === 'game' || title === 'hall' ? styles.gameTagline : ''}`}>{t(tagline)}</p>}
      {!barOnly && <SeasonalBadge />}
    </header>
  );
}
