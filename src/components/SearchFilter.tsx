import React from 'react';
import type { FilterType } from '../types';

interface SearchFilterProps {
  search: string;
  onSearch: (value: string) => void;
  filter: FilterType;
  onFilter: (f: FilterType) => void;
  totalResults: number;
}

const filters: { label: string; value: FilterType }[] = [
  { label: 'All Coins', value: 'all' },
  { label: '🚀 Top Gainers', value: 'gainers' },
  { label: '📉 Top Losers', value: 'losers' },
  { label: '🏆 Top 10', value: 'top10' },
];

const SearchFilter: React.FC<SearchFilterProps> = ({
  search,
  onSearch,
  filter,
  onFilter,
  totalResults,
}) => {
  return (
    <div style={styles.wrapper}>
      {/* Search */}
      <div style={styles.searchBox}>
        <span style={styles.searchIcon}>🔍</span>

        <input
          type="text"
          placeholder="Search coins by name or symbol..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          style={styles.input}
        />

        {search && (
          <button
            style={styles.clearBtn}
            onClick={() => onSearch('')}
          >
            ✕
          </button>
        )}
      </div>

      {/* Filters */}
      <div style={styles.filterRow}>
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => onFilter(f.value)}
            style={{
              ...styles.filterBtn,
              background:
                filter === f.value
                  ? 'rgba(0,144,255,0.15)'
                  : 'transparent',
              color:
                filter === f.value
                  ? '#0090ff'
                  : '#8892a4',
              border: `1px solid ${
                filter === f.value
                  ? 'rgba(0,144,255,0.4)'
                  : 'rgba(255,255,255,0.06)'
              }`,
            }}
          >
            {f.label}
          </button>
        ))}

        <div style={styles.resultCount}>
          {totalResults} coin
          {totalResults !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    marginBottom: 24,
  },

  searchBox: {
    display: 'flex',
    alignItems: 'center',
    background: '#0f1520',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: '0 16px',
    gap: 10,
    transition: 'border-color 0.2s',
  },

  searchIcon: {
    fontSize: 16,
    opacity: 0.5,
  },

  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#f0f4ff',
    fontSize: 15,
    padding: '14px 0',
    fontFamily: 'Inter, sans-serif',
  },

  clearBtn: {
    background: 'none',
    border: 'none',
    color: '#4a5568',
    cursor: 'pointer',
    fontSize: 14,
    padding: '4px 6px',
  },

  filterRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },

  filterBtn: {
    padding: '7px 16px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },

  resultCount: {
    marginLeft: 'auto',
    fontSize: 13,
    color: '#4a5568',
    fontWeight: 500,
  },
};

export default SearchFilter;