import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App.jsx';

describe('App Phase 1 Shell', () => {
  it('renders the WeatherIntel brand and dashboard heading', () => {
    render(<App />);
    expect(screen.getByText('WeatherIntel')).toBeInTheDocument();
    expect(screen.getByText(/Weather Intelligence & Decision Support/i)).toBeInTheDocument();
  });
});
