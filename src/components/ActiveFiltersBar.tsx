import { X } from 'lucide-react';
import { COUNTRIES } from '../constants/filters';
import type { FilterState } from '../types/anilist';
import {
  formatMediaFormat,
  formatMediaStatus,
  formatSource,
  formatUserListStatus,
} from '../utils/formatters';

interface ActiveFiltersBarProps {
  filters: FilterState;
  onChange: (updater: (prev: FilterState) => FilterState) => void;
  onReset: () => void;
}

interface FilterChip {
  key: string;
  label: string;
  variant?: 'default' | 'exclude';
  onRemove: () => void;
}

export function ActiveFiltersBar({ filters, onChange, onReset }: ActiveFiltersBarProps) {
  const chips: FilterChip[] = [];

  if (filters.search.trim()) {
    chips.push({
      key: 'search',
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          search: '',
          sortField: prev.sortField === 'SEARCH_MATCH' ? 'POPULARITY' : prev.sortField,
        })),
    });
  }

  filters.userListStatuses.forEach((st) => {
    chips.push({
      key: `ust-${st}`,
      label: `List Status: ${formatUserListStatus(st)}`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          userListStatuses: prev.userListStatuses.filter((x) => x !== st),
        })),
    });
  });

  filters.userListStatusesExclude.forEach((st) => {
    chips.push({
      key: `uste-${st}`,
      label: `Exclude List Status: ${formatUserListStatus(st)}`,
      variant: 'exclude',
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          userListStatusesExclude: prev.userListStatusesExclude.filter((x) => x !== st),
        })),
    });
  });

  filters.formats.forEach((fmt) => {
    chips.push({
      key: `fmt-${fmt}`,
      label: `Format: ${formatMediaFormat(fmt)}`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          formats: prev.formats.filter((x) => x !== fmt),
        })),
    });
  });

  filters.formatsExclude.forEach((fmt) => {
    chips.push({
      key: `fmte-${fmt}`,
      label: `Exclude Format: ${formatMediaFormat(fmt)}`,
      variant: 'exclude',
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          formatsExclude: prev.formatsExclude.filter((x) => x !== fmt),
        })),
    });
  });

  filters.statuses.forEach((st) => {
    chips.push({
      key: `st-${st}`,
      label: `Status: ${formatMediaStatus(st)}`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          statuses: prev.statuses.filter((x) => x !== st),
        })),
    });
  });

  filters.statusesExclude.forEach((st) => {
    chips.push({
      key: `ste-${st}`,
      label: `Exclude Status: ${formatMediaStatus(st)}`,
      variant: 'exclude',
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          statusesExclude: prev.statusesExclude.filter((x) => x !== st),
        })),
    });
  });

  if (filters.season) {
    chips.push({
      key: 'season',
      label: `Season: ${filters.season}`,
      onRemove: () => onChange((prev) => ({ ...prev, season: '' })),
    });
  }

  if (filters.year) {
    chips.push({
      key: 'year',
      label: `Year: ${filters.year}`,
      onRemove: () => onChange((prev) => ({ ...prev, year: '' })),
    });
  }

  if (filters.yearFrom || filters.yearTo) {
    chips.push({
      key: 'yearRange',
      label: `Year: ${filters.yearFrom || '...'}–${filters.yearTo || '...'}`,
      onRemove: () => onChange((prev) => ({ ...prev, yearFrom: '', yearTo: '' })),
    });
  }

  filters.genresInclude.forEach((g) => {
    chips.push({
      key: `gi-${g}`,
      label: `Genre: ${g}`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          genresInclude: prev.genresInclude.filter((x) => x !== g),
        })),
    });
  });

  filters.genresExclude.forEach((g) => {
    chips.push({
      key: `ge-${g}`,
      label: `Exclude Genre: ${g}`,
      variant: 'exclude',
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          genresExclude: prev.genresExclude.filter((x) => x !== g),
        })),
    });
  });

  filters.tagsInclude.forEach((t) => {
    chips.push({
      key: `ti-${t}`,
      label: `Tag: ${t}`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          tagsInclude: prev.tagsInclude.filter((x) => x !== t),
        })),
    });
  });

  filters.tagsExclude.forEach((t) => {
    chips.push({
      key: `te-${t}`,
      label: `Exclude Tag: ${t}`,
      variant: 'exclude',
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          tagsExclude: prev.tagsExclude.filter((x) => x !== t),
        })),
    });
  });

  if (filters.minScore > 0 || filters.maxScore < 100) {
    chips.push({
      key: 'score',
      label: `Score: ${filters.minScore}%–${filters.maxScore}%`,
      onRemove: () => onChange((prev) => ({ ...prev, minScore: 0, maxScore: 100 })),
    });
  }

  if (filters.minLength || filters.maxLength) {
    const unit = filters.type === 'ANIME' ? 'Eps' : 'Ch';
    chips.push({
      key: 'length',
      label: `${unit}: ${filters.minLength || '0'}–${filters.maxLength || '∞'}`,
      onRemove: () => onChange((prev) => ({ ...prev, minLength: '', maxLength: '' })),
    });
  }

  filters.countriesInclude.forEach((code) => {
    const label = COUNTRIES.find((c) => c.value === code)?.label || code;
    chips.push({
      key: `ci-${code}`,
      label: `Country: ${label}`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          countriesInclude: prev.countriesInclude.filter((x) => x !== code),
        })),
    });
  });

  filters.countriesExclude.forEach((code) => {
    const label = COUNTRIES.find((c) => c.value === code)?.label || code;
    chips.push({
      key: `ce-${code}`,
      label: `Exclude Country: ${label}`,
      variant: 'exclude',
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          countriesExclude: prev.countriesExclude.filter((x) => x !== code),
        })),
    });
  });

  if (filters.studio) {
    chips.push({
      key: `studio-${filters.studio.id}`,
      label: `Studio: ${filters.studio.name}`,
      onRemove: () => onChange((prev) => ({ ...prev, studio: null })),
    });
  }

  filters.sources.forEach((src) => {
    chips.push({
      key: `src-${src}`,
      label: `Source: ${formatSource(src)}`,
      onRemove: () =>
        onChange((prev) => ({
          ...prev,
          sources: prev.sources.filter((x) => x !== src),
        })),
    });
  });

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 py-3">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
            chip.variant === 'exclude'
              ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300'
              : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300'
          }`}
        >
          <span>{chip.label}</span>
          <X className="h-3 w-3 shrink-0" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="ml-1 text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap"
      >
        Clear All
      </button>
    </div>
  );
}
