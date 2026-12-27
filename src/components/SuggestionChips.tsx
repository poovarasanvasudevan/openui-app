import {
  AutomateRoutineIcon,
  ExportArtifactIcon,
  Login2faIcon,
  MapAppIcon,
  MonitorPricesIcon,
  RunQaFlowIcon,
  ScrapeAppDataIcon,
} from './Icons';

export interface SuggestionItem {
  label: string;
  prompt: string;
  icon: typeof ScrapeAppDataIcon;
}

const ROW_ONE: SuggestionItem[] = [
  {
    label: 'Scrape app data',
    prompt:
      'Open Maps and collect the names, ratings and hours of the first ten nearby coffee shops.',
    icon: ScrapeAppDataIcon,
  },
  {
    label: 'Run a QA flow',
    prompt:
      'Test the search and filter flow in my app. Take a screenshot of any broken step.',
    icon: RunQaFlowIcon,
  },
  {
    label: 'Monitor prices',
    prompt:
      'Check my Amazon wish list every morning and tell me which prices dropped.',
    icon: MonitorPricesIcon,
  },
  {
    label: 'Automate a routine',
    prompt:
      'Every weekday at 8 AM, open Calendar and summarize my meetings for the day.',
    icon: AutomateRoutineIcon,
  },
];

const ROW_TWO: SuggestionItem[] = [
  {
    label: 'Log in with 2FA',
    prompt:
      'Open Slack on my phone and start sign-in. Pause so I can complete two-factor authentication.',
    icon: Login2faIcon,
  },
  {
    label: 'Map an app',
    prompt:
      'Map the screens in the Settings app and list the taps needed to reach each one.',
    icon: MapAppIcon,
  },
  {
    label: 'Export to artifact',
    prompt:
      'Open my shopping list in Notes and save the items and quantities as a CSV artifact.',
    icon: ExportArtifactIcon,
  },
];

interface SuggestionChipsProps {
  onPick: (prompt: string) => void;
}

export function SuggestionChips({ onPick }: SuggestionChipsProps) {
  return (
    <div className="v2-nc__suggestions">
      <div className="v2-nc__suggestion-row">
        {ROW_ONE.map(({ label, prompt, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className="v2-nc__suggestion"
            onClick={() => onPick(prompt)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="v2-nc__suggestion-row">
        {ROW_TWO.map(({ label, prompt, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className="v2-nc__suggestion"
            onClick={() => onPick(prompt)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
