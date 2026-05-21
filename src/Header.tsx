import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { FiMenu, FiX } from 'react-icons/fi';
import logo from './img/splunk-logo-white.png';

const Bar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 24px;
  background: #1e1e2e;
  border-bottom: 3px solid #c4167b;
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  img {
    height: 22px;
  }
`;

const Title = styled.span`
  font-size: 1rem;
  font-weight: 700;
  color: #f0f0f0;
  letter-spacing: -0.01em;
`;

const MenuWrapper = styled.div`
  position: relative;
`;

const MenuButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  color: #e0e0e0;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.3);
  }
`;

const Dropdown = styled.div<{ $open: boolean }>`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 180px;
  background: #2a2a3c;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  padding: 6px;
  z-index: 100;
  opacity: ${(p) => (p.$open ? 1 : 0)};
  pointer-events: ${(p) => (p.$open ? 'auto' : 'none')};
  transform: ${(p) => (p.$open ? 'translateY(0)' : 'translateY(-6px)')};
  transition: opacity 0.15s, transform 0.15s;
`;

const MenuItem = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 10px 14px;
  background: ${(p) => (p.$active ? 'rgba(196, 22, 123, 0.2)' : 'transparent')};
  border: none;
  border-radius: 6px;
  color: ${(p) => (p.$active ? '#f472b6' : '#d1d5db')};
  font-size: 0.85rem;
  font-weight: ${(p) => (p.$active ? 600 : 400)};
  text-align: left;
  cursor: pointer;
  transition: background 0.12s;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
  }
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  margin: 4px 8px;
`;

export interface HeaderProps {
  mode: 'spinner' | 'list';
  onSetMode: (mode: 'spinner' | 'list') => void;
  showParticipants: boolean;
  onToggleParticipants: () => void;
}

export function Header({
  mode,
  onSetMode,
  showParticipants,
  onToggleParticipants,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <Bar>
      <Brand>
        <img src={logo} alt="Splunk" />
        <Title>Specialist Standup Spinner</Title>
      </Brand>
      <MenuWrapper ref={ref}>
        <MenuButton
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <FiX size={18} /> : <FiMenu size={18} />}
        </MenuButton>
        <Dropdown $open={open}>
          <MenuItem
            onClick={() => {
              onToggleParticipants();
              setOpen(false);
            }}
          >
            {showParticipants ? 'Close Setup' : 'Setup'}
          </MenuItem>
          <Divider />
          <MenuItem
            $active={mode === 'spinner'}
            onClick={() => {
              onSetMode('spinner');
              setOpen(false);
            }}
          >
            Spinner Mode
          </MenuItem>
          <MenuItem
            $active={mode === 'list'}
            onClick={() => {
              onSetMode('list');
              setOpen(false);
            }}
          >
            List Mode
          </MenuItem>
        </Dropdown>
      </MenuWrapper>
    </Bar>
  );
}
