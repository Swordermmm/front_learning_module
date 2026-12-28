import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@/components/UI/Icon/Icon";
import type { IconName } from "@/components/UI/Icon/Icon";
import { Button } from "@/components/UI/Button/Button";
import { Status } from "@/components/UI/Status/Status";
import type { StatusVariant } from "@/components/UI/Status/Status";
import { initials, stageKeys, stageLabels } from "@/app/labels";
import type { StageKey } from "@/app/labels";
import styles from "./layout.module.css";

export interface Crumb {
  label: string;
  to?: string;
}

export const TopBar = ({
  courseTitle,
  userName,
  roleLabel,
}: {
  courseTitle: string;
  userName?: string;
  roleLabel?: string;
}) => (
  <header className={styles.topbar}>
    <div className={styles.topbarLeft}>
      <Icon name="book" size={22} className={styles.topbarIcon} />
      <span className={styles.topbarTitle}>{courseTitle}</span>
    </div>
    {userName && (
      <div className={styles.topbarRight}>
        <span>
          {userName}
          {roleLabel && (
            <>
              <span className={styles.topbarSep}>/</span>
              {roleLabel}
            </>
          )}
        </span>
        <span className={styles.avatar}>{initials(userName)}</span>
      </div>
    )}
  </header>
);

export const Breadcrumbs = ({ items }: { items: Crumb[] }) => (
  <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
    <Icon name="book" size={16} />
    {items.map((item, index) => (
      <span key={`${item.label}-${index}`}>
        {index > 0 && <span className={styles.topbarSep}>/</span>}
        {item.to ? <Link to={item.to}>{item.label}</Link> : item.label}
      </span>
    ))}
  </nav>
);

export const PageHeader = ({
  status,
  stage,
  title,
  lead,
}: {
  status?: { variant: StatusVariant; label: string };
  stage?: string;
  title: string;
  lead?: string;
}) => (
  <div>
    {(status || stage) && (
      <div className={styles.pageHeaderMeta}>
        {status && <Status variant={status.variant}>{status.label}</Status>}
        {stage && <span className={styles.stageCaption}>{stage}</span>}
      </div>
    )}
    <h1 className={styles.h1}>{title}</h1>
    {lead && <p className={styles.lead}>{lead}</p>}
  </div>
);

export const SectionCard = ({
  icon,
  title,
  children,
}: {
  icon?: IconName;
  title: string;
  children: ReactNode;
}) => (
  <section className={styles.card}>
    <div className={styles.cardHeader}>
      {icon && <Icon name={icon} size={22} />}
      <h2 className={styles.cardTitle}>{title}</h2>
    </div>
    <div className={styles.cardBody}>{children}</div>
  </section>
);

export const InfoRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className={styles.infoRow}>
    <span className={styles.infoLabel}>{label}</span>
    <span>{children}</span>
  </div>
);

export const ListRow = ({
  title,
  caption,
  left,
  plain,
  onClick,
}: {
  title: string;
  caption?: string;
  left?: string;
  plain?: boolean;
  onClick?: () => void;
}) => (
  <button
    type="button"
    className={`${styles.listRow} ${plain ? styles.listRowPlain : ""} ${left ? styles.listRowWithLeft : ""}`}
    onClick={onClick}
  >
    {left && <span className={styles.listRowLeft}>{left}</span>}
    <span>
      <span className={styles.listRowTitle}>{title}</span>
      {caption && <span className={styles.listRowCaption}>{caption}</span>}
    </span>
    <Icon name="chevron-right" size={20} />
  </button>
);

export const StagePanel = ({
  title,
  subtitle,
  active,
}: {
  title: string;
  subtitle: string;
  active: StageKey;
}) => (
  <aside className={styles.stagePanel}>
    <Icon name="book" size={22} />
    <h2 className={styles.stagePanelTitle}>{title}</h2>
    <p className={styles.stagePanelSubtitle}>{subtitle}</p>
    <ul className={styles.stageList}>
      {stageKeys.map((key, index) => (
        <li
          key={key}
          className={`${styles.stageItem} ${key === active ? styles.stageItemActive : ""}`}
        >
          <Icon
            name={index < stageKeys.indexOf(active) ? "check" : key === active ? "clock" : "layers"}
            size={18}
          />
          {stageLabels[key]}
        </li>
      ))}
    </ul>
  </aside>
);

export interface DemoAction {
  label: string;
  onClick: () => void;
}

export const DemoBar = ({ actions }: { actions: DemoAction[] }) => (
  <footer className={styles.demoBar}>
    <span className={styles.demoCaption}>Навигация прототипа</span>
    <div className={styles.demoActions}>
      {actions.map((action) => (
        <Button key={action.label} variant="demo" onClick={action.onClick}>
          {action.label}
        </Button>
      ))}
    </div>
  </footer>
);

export const PageLayout = ({
  courseTitle,
  userName,
  roleLabel,
  crumbs,
  aside,
  demo,
  children,
}: {
  courseTitle: string;
  userName?: string;
  roleLabel?: string;
  crumbs: Crumb[];
  aside?: ReactNode;
  demo?: DemoAction[];
  children: ReactNode;
}) => (
  <div className={styles.page}>
    <TopBar courseTitle={courseTitle} userName={userName} roleLabel={roleLabel} />
    <div className={styles.content}>
      <Breadcrumbs items={crumbs} />
      <div className={`${styles.grid} ${aside ? "" : styles.gridSingle}`}>
        <div className={styles.main}>{children}</div>
        {aside}
      </div>
    </div>
    {demo && demo.length > 0 && <DemoBar actions={demo} />}
  </div>
);
