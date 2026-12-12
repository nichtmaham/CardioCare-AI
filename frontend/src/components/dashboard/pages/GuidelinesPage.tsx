/** Educational guidelines page. State remains in DashboardApp for parity. */
import type { Dispatch, SetStateAction } from 'react';
import { guidelines } from '../../../dashboard/config';
import { heading, disclaimer } from '../dashboardUi';

interface GuidelinesPageProps {
  guidelineCategory: string;
  setGuidelineCategory: Dispatch<SetStateAction<string>>;
  expandedGuidelines: number[];
  setExpandedGuidelines: Dispatch<SetStateAction<number[]>>;
}

export default function GuidelinesPage({
  guidelineCategory, setGuidelineCategory, expandedGuidelines, setExpandedGuidelines
}: GuidelinesPageProps) {
  return (
            <div className="page-content fade-in">

              {heading(
                'Health Guidelines',
                'Explore educational information for cardiovascular wellbeing.'
              )}

              <section className="cc-guideline-banner">
                <div>
                  <h2>Knowledge supports better care</h2>

                  <p>
                    Learn about cardiovascular health,
                    lifestyle factors and preventive care.
                  </p>
                </div>

                <i
                  className="fas fa-book-medical"
                  aria-hidden="true"
                />
              </section>

              <div className="cc-category-filters">
                {[
                  'All',
                  'Nutrition',
                  'Lifestyle',
                  'Prevention',
                  'Awareness'
                ].map(category => (
                  <button
                    type="button"
                    key={category}
                    className={
                      guidelineCategory === category
                        ? 'cc-filter-active'
                        : ''
                    }
                    aria-pressed={
                      guidelineCategory === category
                    }
                    onClick={() =>
                      setGuidelineCategory(category)
                    }
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="cc-guideline-grid">

                {guidelines
                  .filter(
                    item =>
                      guidelineCategory === 'All' ||
                      item.category === guidelineCategory
                  )
                  .map(item => {

                    const isExpanded =
                      expandedGuidelines.includes(
                        item.id
                      );

                    return (
                      <section
                        className="health-panel cc-guideline-card"
                        key={item.id}
                      >
                        <div className="cc-guideline-top">

                          <div className="summary-icon">
                            <i
                              className={`fas ${item.icon}`}
                            />
                          </div>

                          <span className="cc-tag">
                            {item.category}
                          </span>

                        </div>

                        <h3>{item.title}</h3>

                        <p>{item.description}</p>

                        {isExpanded && (
                          <ul className="cc-guideline-details">
                            {item.details.map(detail => (
                              <li key={detail}>
                                {detail}
                              </li>
                            ))}
                          </ul>
                        )}

                        <button
                          className="cc-text-button"
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedGuidelines(prev =>
                              isExpanded
                                ? prev.filter(
                                    id => id !== item.id
                                  )
                                : [...prev, item.id]
                            )
                          }
                        >
                          {isExpanded
                            ? 'Read Less'
                            : 'Read More'}

                          <i
                            className={`fas ${
                              isExpanded
                                ? 'fa-chevron-up'
                                : 'fa-chevron-down'
                            }`}
                          />
                        </button>

                      </section>
                    );
                  })}

              </div>

              {disclaimer}

            </div>
  );
}
