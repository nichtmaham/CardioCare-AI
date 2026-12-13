import { useMemo, useState } from 'react';
import type { Assessment } from '../dashboard/assessment';

/** Owns assessment search/sort state and chart series ordering. */
export function useAssessmentHistory(history: Assessment[]) {
  const [historySearch, setHistorySearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const filteredHistory = useMemo(() => {
    const search = historySearch.trim().toLowerCase();
    return [...history]
      .filter(record => [
        new Date(record.date).toLocaleString(),
        record.input.Age,
        record.input.RestingBP,
        record.input.Cholesterol,
        record.input.MaxHR
      ].join(' ').toLowerCase().includes(search))
      .sort((a, b) => sortOrder === 'oldest'
        ? new Date(a.date).getTime() - new Date(b.date).getTime()
        : new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [history, historySearch, sortOrder]);

  const chronologicalHistory = [...history].reverse().slice(-12);
  const chartLabels = chronologicalHistory.map(record =>
    new Date(record.date).toLocaleDateString());

  return {
    historySearch, setHistorySearch, sortOrder, setSortOrder,
    filteredHistory, chronologicalHistory, chartLabels
  };
}
