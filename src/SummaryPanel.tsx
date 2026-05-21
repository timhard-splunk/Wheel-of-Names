import styled, { keyframes } from 'styled-components';
import { FiExternalLink } from 'react-icons/fi';

import type { BulletItem, TeamMemberSummary } from './types/summary';

/* ── Layout ── */

const Panel = styled.aside`
  width: 820px;
  flex-shrink: 0;
  max-height: min(90vh, 960px);
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  box-shadow:
    0 1px 3px rgb(0 0 0 / 0.06),
    0 4px 14px rgb(0 0 0 / 0.04);
  overflow: hidden;

  @media (max-width: 1200px) {
    width: 640px;
  }
  @media (max-width: 768px) {
    width: 100%;
    max-height: 600px;
  }
`;

const ScrollArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 28px 32px;
`;

const CenteredMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: #9ca3af;
  font-size: 0.95rem;
  text-align: center;
  line-height: 1.6;
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

const LoadingSkeleton = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 0;
`;

const SkeletonBar = styled.div<{ $width?: string }>`
  height: 16px;
  width: ${(p) => p.$width ?? '100%'};
  background: #f3f4f6;
  border-radius: 6px;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

/* ── Header ── */

const HeaderArea = styled.div`
  text-align: center;
  margin-bottom: 24px;
`;

const PersonName = styled.h2`
  margin: 0 0 4px;
  font-size: 1.6rem;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.025em;
`;

const WeekSubtitle = styled.p`
  margin: 0 0 12px;
  font-size: 0.85rem;
  color: #6b7280;
`;

const ConfluenceLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  font-size: 0.78rem;
  font-weight: 500;
  color: #2563eb;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  text-decoration: none;
  transition: background 0.15s;

  &:hover {
    background: #dbeafe;
  }

  svg {
    flex-shrink: 0;
  }
`;

/* ── Divider ── */

const Divider = styled.hr`
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 24px 0;
`;

/* ── Cards ── */

const Card = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  background: #f9fafb;
  border-bottom: 1px solid #f3f4f6;
  font-weight: 700;
  font-size: 0.88rem;
  color: #1f2937;
  letter-spacing: -0.01em;
`;

const CardBadge = styled.span`
  padding: 3px 10px;
  font-size: 0.7rem;
  font-weight: 600;
  border-radius: 999px;
  background: #dbeafe;
  color: #1e40af;
`;

const CardBody = styled.div`
  padding: 16px 18px;
`;

/* ── Nested Bullet List ── */

const BulletList = styled.ul`
  margin: 0;
  padding-left: 1.1rem;
  color: #374151;
  font-size: 0.88rem;
  line-height: 1.6;
  text-align: left;
  list-style-type: disc;

  li {
    margin-bottom: 6px;
    &:last-child {
      margin-bottom: 0;
    }
  }

  ul {
    margin: 4px 0 0;
    padding-left: 1.1rem;
    list-style-type: circle;

    ul {
      list-style-type: square;
    }
  }
`;

/* ── Asks Callout ── */

const AsksCard = styled.div`
  border: 1px solid #fcd34d;
  border-radius: 10px;
  background: #fffbeb;
  overflow: hidden;
`;

const AsksHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  background: #fef3c7;
  border-bottom: 1px solid #fcd34d;
  font-weight: 700;
  font-size: 0.88rem;
  color: #92400e;
`;

const AsksBody = styled.div`
  padding: 14px 18px;
`;

const AsksList = styled(BulletList)`
  color: #78350f;
`;

const AsksEmpty = styled.p`
  margin: 0;
  font-size: 0.88rem;
  font-style: italic;
  color: #b45309;
  text-align: left;
`;

/* ── Section Title ── */

const SectionHeading = styled.h3`
  margin: 0 0 14px;
  font-size: 0.95rem;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
`;

const EmptyText = styled.p`
  margin: 0;
  font-size: 0.88rem;
  color: #9ca3af;
  text-align: left;
`;

/* ── Recursive Bullet Renderer ── */

function NestedBullets({ items }: { items: BulletItem[] }) {
  if (items.length === 0) {
    return <EmptyText>Nothing listed.</EmptyText>;
  }
  return (
    <BulletList>
      {items.map((item, i) => (
        <li key={i}>
          {item.text}
          {item.children && item.children.length > 0 && (
            <ul>
              {item.children.map((child, j) => (
                <li key={j}>
                  {child.text}
                  {child.children && child.children.length > 0 && (
                    <ul>
                      {child.children.map((grandchild, k) => (
                        <li key={k}>{grandchild.text}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </BulletList>
  );
}

/* ── Component ── */

export interface SummaryPanelProps {
  currentName: string;
  summaries: Map<string, TeamMemberSummary>;
  loading: boolean;
}

export function SummaryPanel({
  currentName,
  summaries,
  loading,
}: SummaryPanelProps) {
  if (!currentName) {
    return (
      <Panel>
        <CenteredMessage>
          Spin the wheel to see someone&apos;s update
        </CenteredMessage>
      </Panel>
    );
  }

  if (loading) {
    return (
      <Panel>
        <ScrollArea>
          <HeaderArea>
            <PersonName>{currentName}</PersonName>
            <WeekSubtitle>Loading summary&hellip;</WeekSubtitle>
          </HeaderArea>
          <LoadingSkeleton>
            <SkeletonBar $width="60%" />
            <SkeletonBar />
            <SkeletonBar $width="85%" />
            <SkeletonBar $width="70%" />
            <SkeletonBar $width="45%" />
            <SkeletonBar />
            <SkeletonBar $width="90%" />
          </LoadingSkeleton>
        </ScrollArea>
      </Panel>
    );
  }

  const summary = summaries.get(currentName);
  if (!summary) {
    return (
      <Panel>
        <CenteredMessage>
          No summary available for <strong>&nbsp;{currentName}</strong>.
        </CenteredMessage>
      </Panel>
    );
  }

  const { weekly, weekOf, confluenceUrl } = summary;

  return (
    <Panel>
      <ScrollArea>
        <HeaderArea>
          <PersonName>{summary.name}</PersonName>
          <WeekSubtitle>Week of {weekOf}</WeekSubtitle>
          <ConfluenceLink
            href={confluenceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FiExternalLink size={14} aria-hidden />
            Confluence
          </ConfluenceLink>
        </HeaderArea>

        <Divider />

        {/* This Week */}
        <SectionHeading>This Week</SectionHeading>
        <Card>
          <CardHeader>Planned Work</CardHeader>
          <CardBody>
            <NestedBullets items={weekly.thisWeek} />
          </CardBody>
        </Card>

        <Divider />

        {/* Last Week */}
        <SectionHeading>Last Week</SectionHeading>
        <Card>
          <CardHeader>Completed Work</CardHeader>
          <CardBody>
            <NestedBullets items={weekly.lastWeek} />
          </CardBody>
        </Card>

        <Divider />

        {/* Asks */}
        <SectionHeading>Asks &amp; Blockers</SectionHeading>
        <AsksCard>
          <AsksHeader>
            Needs Attention
            <CardBadge
              style={{
                background: weekly.asks.length > 0 ? '#fde68a' : '#d1fae5',
                color: weekly.asks.length > 0 ? '#92400e' : '#065f46',
              }}
            >
              {weekly.asks.length > 0 ? `${weekly.asks.length} asks` : 'Clear'}
            </CardBadge>
          </AsksHeader>
          <AsksBody>
            {weekly.asks.length === 0 ? (
              <AsksEmpty>No blockers or asks this week.</AsksEmpty>
            ) : (
              <AsksList>
                {weekly.asks.map((item, i) => (
                  <li key={i}>
                    {item.text}
                    {item.children && item.children.length > 0 && (
                      <ul>
                        {item.children.map((child, j) => (
                          <li key={j}>{child.text}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </AsksList>
            )}
          </AsksBody>
        </AsksCard>

      </ScrollArea>
    </Panel>
  );
}
