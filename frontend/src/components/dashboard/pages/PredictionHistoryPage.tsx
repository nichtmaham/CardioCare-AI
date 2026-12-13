/** Assessment history presentation. Parent owns filtering and selection state. */
import type { ReactNode, Dispatch, SetStateAction } from 'react';
import type { PredictionResult } from '../../../models/PredictionResult';
import { initialFormData } from '../../../dashboard/config';

type Assessment = {
  id: string;
  date: string;
  input: typeof initialFormData;
  result: PredictionResult;
};

type RecordRenderer = (data: Assessment[], reports?: boolean) => ReactNode;
import { heading } from '../dashboardUi';

interface PredictionHistoryPageProps {
  history: Assessment[];
  filteredHistory: Assessment[];
  historySearch: string;
  setHistorySearch: Dispatch<SetStateAction<string>>;
  sortOrder: string;
  setSortOrder: Dispatch<SetStateAction<string>>;
  records: RecordRenderer;
}

export default function PredictionHistoryPage({
  history, filteredHistory, historySearch, setHistorySearch,
  sortOrder, setSortOrder, records
}: PredictionHistoryPageProps) {
  return (
            <div className="page-content fade-in">

              {heading(
                'Prediction History',
                'Explore your completed heart risk assessments.'
              )}

              <section className="health-panel">

                <div className="dashboard-panel-heading">
                  <h3>Assessment Records</h3>

                  <span className="cc-muted">
                    {history.length} assessment(s)
                  </span>
                </div>

                <div className="cc-filter-bar">

                  <div className="cc-search-box">
                    <i className="fas fa-search" />

                    <input
                      aria-label="Search assessments"
                      type="search"
                      placeholder="Search date or clinical values..."
                      value={historySearch}
                      onChange={e =>
                        setHistorySearch(e.target.value)
                      }
                    />
                  </div>

                  <select
                    aria-label="Sort assessments"
                    value={sortOrder}
                    onChange={e =>
                      setSortOrder(e.target.value)
                    }
                  >
                    <option value="newest">
                      Newest first
                    </option>

                    <option value="oldest">
                      Oldest first
                    </option>
                  </select>

                </div>

                {history.length > 0 &&
                 filteredHistory.length === 0 ? (
                  <div className="empty-state">
                    <h4>No matching assessments</h4>

                    <p>
                      Try a different search term.
                    </p>

                    <button
                      type="button"
                      className="cc-button"
                      onClick={() =>
                        setHistorySearch('')
                      }
                    >
                      Clear Search
                    </button>
                  </div>
                ) : (
                  records(filteredHistory)
                )}

              </section>

              <div className="cc-info-box">
                <i className="fas fa-shield-alt" />

                Assessment records are saved in the database
                for your account.
                Reloading the application preserves them.
                Download any reports you wish to retain.
              </div>

            </div>
  );
}
