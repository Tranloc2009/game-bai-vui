import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Card, Deck, GameConfig } from '../src/types/game';
import { CardView } from '../src/components/CardView';
import { SetupScreen } from '../src/screens/SetupScreen';
import { ActiveRulesBar } from '../src/components/ActiveRulesBar';
import { RecapCard } from '../src/components/RecapCard';

const mockDeck: Deck = {
  id: 'speed_vn',
  name: '5 Giây',
  subtitle: 'Kể 3 điều trong 5 giây',
  category: 'speed',
  themeColor: '#06B6D4',
  accentGradient: 'from-cyan-500 to-blue-600',
  icon: 'Timer',
  cards: [
    {
      id: 'sp_secret',
      deckId: 'speed_vn',
      type: 'speed',
      level: 1,
      text: 'Kể 3 món ăn sáng siêu bí mật không được lộ trước khi bấm!',
      requiresPlayers: 0,
      timerSec: 5,
      hideUntilStart: true,
    },
  ],
};

describe('UI Components Security, Accessibility & Gameplay Guards', () => {
  it('strictly omits speed card question text from DOM and accessibility tree before Start', () => {
    const card: Card = mockDeck.cards[0]!;

    const { rerender } = render(
      <CardView
        card={card}
        draw={{
          cardId: card.id,
          deckId: card.deckId,
          playerAName: 'Người tới lượt',
          playerBName: 'Người ngồi bên trái',
          renderedText: card.text,
        }}
        deck={mockDeck}
        timerState={{ cardId: card.id, kind: 'speed', phase: 'ready', durationMs: 5000 }}
        countdown={{ remainingMs: 5000, progress: 1, wholeSecondsLeft: 5, isExpired: false }}
        isBookmarked={false}
        remainingCardsAfterCurrent={10}
        players={[]}
        onToggleBookmark={vi.fn()}
        onSwipeSkip={vi.fn()}
        onVoteSelectPlayer={vi.fn()}
        onVoteTieOrSkipScore={vi.fn()}
      />,
    );

    // Must NOT exist anywhere in DOM while phase === 'ready'
    expect(screen.queryByText(/siêu bí mật/)).not.toBeInTheDocument();
    expect(screen.getByTestId('speed-hidden-cover')).toBeInTheDocument();

    // Once phase transitions to 'running', question reveals immediately
    rerender(
      <CardView
        card={card}
        draw={{
          cardId: card.id,
          deckId: card.deckId,
          playerAName: 'Người tới lượt',
          playerBName: 'Người ngồi bên trái',
          renderedText: card.text,
        }}
        deck={mockDeck}
        timerState={{
          cardId: card.id,
          kind: 'speed',
          phase: 'running',
          startedAt: 1000,
          deadline: 6000,
          durationMs: 5000,
        }}
        countdown={{ remainingMs: 4900, progress: 0.98, wholeSecondsLeft: 5, isExpired: false }}
        isBookmarked={false}
        remainingCardsAfterCurrent={10}
        players={[]}
        onToggleBookmark={vi.fn()}
        onSwipeSkip={vi.fn()}
        onVoteSelectPlayer={vi.fn()}
        onVoteTieOrSkipScore={vi.fn()}
      />,
    );

    expect(screen.getByTestId('card-prompt-text')).toHaveTextContent(/siêu bí mật/);
  });

  it('warns transparently in SetupScreen when custom cards exist while Level 2 is disabled, and renders HTML input safely as plain text', async () => {
    const user = userEvent.setup();
    const configLevel1Only: GameConfig = {
      selectedDeckIds: ['speed_vn'],
      heatLevels: [1],
      includeWildcards: false,
      progressiveDeepTalk: false,
      soundEnabled: true,
      vibrationEnabled: true,
    };
    const onPlayers = vi.fn();
    const onCustom = vi.fn();

    render(
      <SetupScreen
        allDecks={[mockDeck]}
        config={configLevel1Only}
        playerNamesDraft={['<img src=x onerror=alert(1)>']}
        customCardsDraft={[]}
        recentPlayers={[]}
        hasExistingActiveSession={false}
        onChangePlayerNames={onPlayers}
        onChangeCustomCards={onCustom}
        onBackToLobby={vi.fn()}
        onStartSkipNames={vi.fn()}
        onStartWithSetup={vi.fn()}
      />,
    );

    // HTML characters rendered literally as safe text, never executed as DOM nodes
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
    expect(document.querySelector('img')).toBeNull();

    // Open custom accordion -> Level 2 disabled warning must be visible!
    await user.click(screen.getByTestId('custom-accordion-toggle'));
    expect(screen.getByTestId('custom-level2-warning')).toBeInTheDocument();

    // Unknown token validation error inline
    await user.click(screen.getByTestId('custom-prompt-input'));
    await user.paste('{A} hỏi {Z} chuyện vui');
    await user.click(screen.getByTestId('add-custom-prompt-btn'));
    expect(screen.getByTestId('custom-prompt-error')).toHaveTextContent(/không hợp lệ/i);
    expect(onCustom).not.toHaveBeenCalled();
  });

  it('renders nothing in ActiveRulesBar when 0 rules, and opens full dialog on tap', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<ActiveRulesBar rules={[]} />);
    expect(container.firstChild).toBeNull();

    rerender(
      <ActiveRulesBar
        rules={[{ cardId: 'r1', text: 'Cấm nói chữ ừ trong cả bàn', remainingTurns: 4 }]}
      />,
    );
    const btn = screen.getByRole('button', { name: /Cấm nói chữ ừ/ });
    expect(btn).toHaveTextContent('Còn 4 lượt');
    await user.click(btn);
    expect(screen.getByRole('dialog')).toHaveTextContent('Còn 4 lượt nữa');
  });

  it('renders tied award winners cleanly on RecapCard without arbitrary pick', () => {
    render(
      <RecapCard
        deckNames={['Tới Bến']}
        summary={{
          totalPlayed: 10,
          totalDeckCards: 10,
          durationMs: 125000,
          formattedDuration: '2p 5s',
          hasPlayers: true,
          playerCount: 3,
          endedEarly: false,
          awards: [
            {
              id: 'carry',
              title: 'Người gánh kèo',
              subtitle: 'Hoàn thành nhiều thử thách nhất bàn',
              winners: ['An', 'Bình'],
              value: 4,
              unit: 'thử thách',
            },
          ],
          bookmarks: [
            {
              cardId: 'c1',
              deckId: 'drinking_vn',
              type: 'dare',
              level: 1,
              renderedText: 'An kể chuyện hài cho Bình nghe.',
              bookmarkedAt: 1000,
            },
          ],
        }}
      />,
    );

    expect(screen.getByTestId('award-carry')).toHaveTextContent('Đồng hạng: An, Bình');
    expect(screen.getByTestId('recap-bookmark-item')).toHaveTextContent(
      'An kể chuyện hài cho Bình nghe.',
    );
  });
});
