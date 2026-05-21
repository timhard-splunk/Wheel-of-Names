import styled from 'styled-components';

import { Participants } from './Participants';
//import { Question } from './Question';
import { ProgressBar } from './ProgressBar';
import { MeetingOnTime } from './MeetingOnTime';
import { Wheel } from './Wheel';

import './App.css';
import { useEffect, useState } from 'react';
import { Header } from './Header';

import teamMembers from './TeamNames.json';
import { SummaryPanel } from './SummaryPanel';
import { useSummaries } from './hooks/useSummaries';
import type { TeamMember } from './types/summary';

const team = teamMembers as TeamMember[];

const Main = styled.main`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: center;
  gap: 32px;
  padding: 20px 32px;

  @media (max-width: 768px) {
    flex-direction: column-reverse;
    align-items: center;
    padding: 20px;
  }
`;

const WheelSection = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 460px;
  align-items: center;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const ErrorBanner = styled.p`
  margin: 0 20px;
  padding: 10px 14px;
  border-radius: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
  font-size: 0.9rem;
`;

export const MAX_PARTICIPANTS = 18;

function App() {
  const [names, setNames] = useState<string[]>(team.map((t) => t.name));
  const [currentName, setCurrentName] = useState<string>('');
  const [showParticipants, setShowParticipants] = useState<boolean>(false);
  const [mode, setMode] = useState<'spinner' | 'list'>('spinner'); // Default to spinner mode

  const { summaries, loadingName, error, fetchSummary } = useSummaries(team);

  useEffect(() => {
    if (currentName) {
      fetchSummary(currentName);
    }
  }, [currentName, fetchSummary]);

  const handleAddName = (name: string) => {
    if (names.length < MAX_PARTICIPANTS) {
      setNames([...names, name]);
    }
  };

  const handleRemoveName = (index: number) => {
    setNames(names.filter((_, i) => i !== index));
  };

  const shuffleNames = () => {
    const shuffledNames = [...names].sort(() => Math.random() - 0.5);
    setNames(shuffledNames);
  };

  const sortNames = () => {
    const sortedNames = [...names].sort((a, b) => a.localeCompare(b));
    setNames(sortedNames);
  };

  const handleCurrentName = (name: string) => {
    setCurrentName(name);
  };

  const removeParticipant = (name: string) => {
    setNames(names.filter((participant) => participant !== name));
  };

  const handleNext = () => {
    if (names.length > 0) {
      const nextName = names[0]; // Get the first name in the list
      setCurrentName(nextName); // Set it as the current name
      setNames((prevNames) => prevNames.slice(1)); // Remove it from the list
    }
  };

  return (
    <>
      <Header
        mode={mode}
        onSetMode={setMode}
        showParticipants={showParticipants}
        onToggleParticipants={() => setShowParticipants((prev) => !prev)}
      />
      <ProgressBar currentName={currentName} />
      <MeetingOnTime names={names} />
      {error ? <ErrorBanner role="alert">{error}</ErrorBanner> : null}
      <Main>
        <WheelSection>
          {showParticipants && (
            <Participants
              handleAddName={handleAddName}
              handleRemoveName={handleRemoveName}
              shuffleNames={shuffleNames}
              sortNames={sortNames}
              names={names}
              mode={mode}
            />
          )}
          {mode === 'spinner' ? (
            <Wheel
              participants={names}
              handleCurrentName={handleCurrentName}
              removeParticipant={removeParticipant}
            />
          ) : (
            <div>
              <h2>List Mode</h2>
              <h3>Current Participant: {currentName || 'None'}</h3>
              <button onClick={handleNext} disabled={names.length === 0}>
                Next
              </button>
              <ul>
                {names.map((name, index) => (
                  <li key={index}>{name}</li>
                ))}
              </ul>
            </div>
          )}
        </WheelSection>
        <SummaryPanel
          currentName={currentName}
          summaries={summaries}
          loading={loadingName === currentName}
        />
      </Main>
    </>
  );
}

export default App;
