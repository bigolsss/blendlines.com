"use client";

import { useState } from "react";
import { CalendarClock, Check, EyeOff, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";

import type { Column, TagConfigMap, TaskCard } from "@/types/task";
import { resolveTagColor } from "@/lib/board-theme";
import { getTagProgressStats } from "@/lib/task-urgency";

type FilterKey = string | "unassigned";

interface BoardFiltersProps {
  columns: Column[];
  tagConfig: TagConfigMap;
  activeFilters: Set<FilterKey>;
  allTasks?: TaskCard[];
  dueSoonOnly?: boolean;
  dueSoonCount?: number;
  overdueCount?: number;
  editingTagKey: string | null;
  editingTagLabel: string;
  editingTagColor: string;
  showCreateFilter: boolean;
  newFilterLabel: string;
  hiddenColumns: Set<string>;
  onToggleFilter: (filter: FilterKey) => void;
  onToggleDueSoon?: () => void;
  onResetFilters?: () => void;
  onEditTagLabel: (tagKey: string) => void;
  onEditingTagLabelChange: (label: string) => void;
  onEditingTagColorChange: (color: string) => void;
  onSaveTagLabel: (tagKey: string) => void;
  onSaveTagColor: (tagKey: string, color: string) => void;
  onCancelTagEdit: () => void;
  onDeleteFilter: (tagKey: string) => void;
  onShowCreateFilterChange: (show: boolean) => void;
  onNewFilterLabelChange: (label: string) => void;
  onCreateFilter: () => void;
  onToggleColumnVisibility: (columnId: Column["id"]) => void;
}

const CORE_TAGS = ["personal", "job1", "job2", "job3"];

function getTagColor(key: string, tagConfig?: TagConfigMap) {
  return resolveTagColor(key, tagConfig);
}

function TagEditControls({
  tagKey,
  value,
  colorValue,
  onChange,
  onColorChange,
  onSave,
  onSaveColor,
  onCancel,
}: {
  tagKey: string;
  value: string;
  colorValue: string;
  onChange: (label: string) => void;
  onColorChange: (color: string) => void;
  onSave: (tagKey: string) => void;
  onSaveColor: (tagKey: string, color: string) => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-md border border-border bg-card px-1 py-0.5 shadow-sm">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => onSave(tagKey)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSave(tagKey);
          if (e.key === "Escape") onCancel();
        }}
        className="w-16 rounded border-none bg-transparent px-1 py-0.5 text-xs font-medium text-foreground outline-none"
        autoFocus
        maxLength={20}
      />
      <input
        type="color"
        value={colorValue}
        onChange={(e) => onColorChange(e.target.value)}
        onBlur={() => onSaveColor(tagKey, colorValue)}
        className="h-5 w-5 cursor-pointer rounded border border-border p-0"
        title="Change tag color"
      />
      <button
        onClick={() => onSave(tagKey)}
        className="rounded p-0.5 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-950/40">
        <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
      </button>
      <button
        onClick={onCancel}
        className="rounded p-0.5 transition-colors hover:bg-red-100 dark:hover:bg-red-950/40">
        <X className="w-3 h-3 text-red-600 dark:text-red-400" />
      </button>
    </div>
  );
}

function TagFilterButton({
  tagKey,
  label,
  isActive,
  isCore,
  isManaging,
  isEditing,
  editingLabel,
  editingColor,
  onToggleFilter,
  onEditTagLabel,
  onEditingTagLabelChange,
  onEditingTagColorChange,
  onSaveTagLabel,
  onSaveTagColor,
  onCancelTagEdit,
  onDeleteFilter,
  tagConfig,
}: {
  tagKey: string;
  label: string;
  isActive: boolean;
  isCore: boolean;
  isManaging: boolean;
  isEditing: boolean;
  editingLabel: string;
  editingColor: string;
  onToggleFilter: (filter: FilterKey) => void;
  onEditTagLabel: (tagKey: string) => void;
  onEditingTagLabelChange: (label: string) => void;
  onEditingTagColorChange: (color: string) => void;
  onSaveTagLabel: (tagKey: string) => void;
  onSaveTagColor: (tagKey: string, color: string) => void;
  onCancelTagEdit: () => void;
  onDeleteFilter: (tagKey: string) => void;
  tagConfig: TagConfigMap;
}) {
  const tagColor = getTagColor(tagKey, tagConfig);

  return (
    <div className="relative group">
      {isEditing ? (
        <TagEditControls
          tagKey={tagKey}
          value={editingLabel}
          colorValue={editingColor}
          onChange={onEditingTagLabelChange}
          onColorChange={onEditingTagColorChange}
          onSave={onSaveTagLabel}
          onSaveColor={onSaveTagColor}
          onCancel={onCancelTagEdit}
        />
      ) : (
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            data-board-filter="true"
            onClick={() => (isManaging ? onEditTagLabel(tagKey) : onToggleFilter(tagKey))}
            onDoubleClick={() => onEditTagLabel(tagKey)}
            className={`
              flex h-9 items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors duration-200 sm:h-8
              ${isCore ? "shrink-0" : ""}
              ${
                isManaging
                  ? "border border-dashed border-[var(--brand)] bg-card text-foreground"
                  : isActive
                    ? "text-white shadow-xs"
                    : "border border-border/60 bg-card/50 text-muted-foreground hover:text-foreground"
              }
            `}
            style={!isManaging && isActive ? { background: tagColor } : undefined}
            title={isManaging ? "Tap to rename or recolor" : "Click to filter · Double-click to rename"}>
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: !isManaging && isActive ? "#ffffff" : tagColor,
              }}
            />
            <span>{label}</span>
            {isManaging && <Pencil className="h-3 w-3 text-muted-foreground" />}
          </button>

          <div
            className={`transition-opacity ${
              isManaging
                ? "opacity-100"
                : `absolute -right-1 -top-1 opacity-0 ${
                    isCore ? "sm:group-hover:opacity-100" : "group-hover:opacity-100"
                  }`
            }`}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteFilter(tagKey);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card p-0.5 shadow-sm transition-colors hover:border-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 sm:h-5 sm:w-5"
              aria-label={`Delete ${label} filter`}
              title="Delete this filter">
              <Trash2 className="h-3 w-3 text-red-500 sm:h-2.5 sm:w-2.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function BoardFilters({
  columns,
  tagConfig = {},
  activeFilters,
  allTasks = [],
  dueSoonOnly = false,
  dueSoonCount = 0,
  overdueCount = 0,
  editingTagKey,
  editingTagLabel,
  editingTagColor,
  showCreateFilter,
  newFilterLabel,
  hiddenColumns,
  onToggleFilter,
  onToggleDueSoon,
  onResetFilters,
  onEditTagLabel,
  onEditingTagLabelChange,
  onEditingTagColorChange,
  onSaveTagLabel,
  onSaveTagColor,
  onCancelTagEdit,
  onDeleteFilter,
  onShowCreateFilterChange,
  onNewFilterLabelChange,
  onCreateFilter,
  onToggleColumnVisibility,
}: BoardFiltersProps) {
  const [isManagingTags, setIsManagingTags] = useState(false);
  const safeTagConfig = tagConfig || {};
  const customTags = Object.entries(safeTagConfig).filter(
    ([key]) => !CORE_TAGS.includes(key)
  );

  // Show a focused per-client progress bar whenever a single tag is isolated
  const activeFilterArray = Array.from(activeFilters);
  const focusedTagKey =
    activeFilterArray.length === 1 ? activeFilterArray[0] : null;
  const focusedStats = focusedTagKey
    ? getTagProgressStats(allTasks, focusedTagKey)
    : null;
  const focusedLabel =
    focusedTagKey === "unassigned"
      ? "No Category"
      : focusedTagKey
        ? safeTagConfig[focusedTagKey]?.label || focusedTagKey
        : null;
  const focusedColor =
    focusedTagKey && focusedTagKey !== "unassigned"
      ? getTagColor(focusedTagKey, safeTagConfig)
      : "var(--brand)";

  return (
    <section className="mb-3 sm:mb-4">
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div className="flex w-max min-w-full items-center gap-2 sm:flex-wrap">
          {CORE_TAGS.map((tagKey) => {
            const config = safeTagConfig[tagKey];
            if (!config) return null;

            return (
              <TagFilterButton
                key={tagKey}
                tagKey={tagKey}
                label={config.label}
                isActive={activeFilters.has(tagKey)}
                isCore={true}
                isManaging={isManagingTags}
                isEditing={editingTagKey === tagKey}
                editingLabel={editingTagLabel}
                editingColor={editingTagColor}
                onToggleFilter={onToggleFilter}
                onEditTagLabel={onEditTagLabel}
                onEditingTagLabelChange={onEditingTagLabelChange}
                onEditingTagColorChange={onEditingTagColorChange}
                onSaveTagLabel={onSaveTagLabel}
                onSaveTagColor={onSaveTagColor}
                onCancelTagEdit={onCancelTagEdit}
                onDeleteFilter={onDeleteFilter}
                tagConfig={safeTagConfig}
              />
            );
          })}

          {customTags.map(([tagKey, config]) => (
            <TagFilterButton
              key={tagKey}
              tagKey={tagKey}
              label={config.label}
              isActive={activeFilters.has(tagKey)}
              isCore={false}
              isManaging={isManagingTags}
              isEditing={editingTagKey === tagKey}
              editingLabel={editingTagLabel}
              editingColor={editingTagColor}
              onToggleFilter={onToggleFilter}
              onEditTagLabel={onEditTagLabel}
              onEditingTagLabelChange={onEditingTagLabelChange}
              onEditingTagColorChange={onEditingTagColorChange}
              onSaveTagLabel={onSaveTagLabel}
              onSaveTagColor={onSaveTagColor}
              onCancelTagEdit={onCancelTagEdit}
              onDeleteFilter={onDeleteFilter}
              tagConfig={safeTagConfig}
            />
          ))}

          <button
            type="button"
            data-board-filter="true"
            onClick={() => onToggleFilter("unassigned")}
            className={`
              flex h-9 items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors duration-200 sm:h-8
              ${
                activeFilters.has("unassigned")
                  ? "chip-muted border border-border"
                  : "border border-border/60 bg-card/50 text-muted-foreground hover:text-foreground"
              }
            `}>
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: activeFilters.has("unassigned")
                  ? "var(--foreground)"
                  : "var(--muted-foreground)",
              }}
            />
            <span>No Category</span>
          </button>

          {showCreateFilter ? (
            <div className="flex h-9 items-center gap-1 rounded-md border border-[var(--brand)] bg-card px-2 py-0.5 shadow-sm sm:h-8">
              <input
                type="text"
                value={newFilterLabel}
                onChange={(e) => onNewFilterLabelChange(e.target.value)}
                placeholder="Project name..."
                className="w-24 rounded border-none bg-transparent px-1 py-0.5 text-xs font-medium text-foreground outline-none placeholder:text-muted-foreground"
                autoFocus
                maxLength={20}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onCreateFilter();
                  if (e.key === "Escape") {
                    onShowCreateFilterChange(false);
                    onNewFilterLabelChange("");
                  }
                }}
              />
              <button
                type="button"
                onClick={onCreateFilter}
                className="flex h-7 w-7 items-center justify-center rounded transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-950/40"
                aria-label="Save filter"
                disabled={!newFilterLabel.trim()}>
                <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onShowCreateFilterChange(false);
                  onNewFilterLabelChange("");
                }}
                className="flex h-7 w-7 items-center justify-center rounded transition-colors hover:bg-red-100 dark:hover:bg-red-950/40"
                aria-label="Cancel new filter">
                <X className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              data-new-filter-trigger="true"
              onClick={() => onShowCreateFilterChange(true)}
              className="flex h-9 items-center gap-1.5 rounded-md border border-dashed border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors duration-200 hover:border-[var(--brand)] hover:text-[var(--brand)] sm:h-8">
              <Plus className="h-3.5 w-3.5" />
              <span>
                <span className="hidden sm:inline">New </span>Filter
              </span>
            </button>
          )}

          {onToggleDueSoon && (
            <button
              type="button"
              onClick={onToggleDueSoon}
              aria-pressed={dueSoonOnly}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors sm:h-8 ${
                dueSoonOnly
                  ? overdueCount > 0
                    ? "border-destructive bg-destructive text-destructive-foreground"
                    : "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-foreground)]"
                  : overdueCount > 0
                    ? "border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/15"
                    : "border-border/60 bg-card/50 text-muted-foreground hover:text-foreground"
              }`}
              title="Show tasks overdue or due within 7 days">
              <CalendarClock className="h-3.5 w-3.5" />
              <span>Due soon</span>
              {dueSoonCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    dueSoonOnly
                      ? "bg-background/20 text-current"
                      : overdueCount > 0
                        ? "bg-destructive/20 text-destructive"
                        : "bg-secondary text-foreground"
                  }`}>
                  {dueSoonCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsManagingTags((v) => !v)}
            className={`flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors sm:h-8 ${
              isManagingTags
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
            aria-pressed={isManagingTags}
            title="Edit or delete project filters">
            <Pencil className="h-3 w-3" />
            <span>{isManagingTags ? "Done" : "Edit tags"}</span>
          </button>
        </div>
      </div>

      {/* Per-Client / Per-Project Progress Bar when focusing on a single tag */}
      {focusedTagKey && focusedStats && focusedLabel && (
        <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-xs">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: focusedColor }}
            />
            <span className="text-xs font-bold text-foreground">
              {focusedLabel}
            </span>
            <span className="text-xs tabular-nums text-muted-foreground">
              {focusedStats.done}/{focusedStats.total} done ({focusedStats.percentage}%)
            </span>
            {focusedStats.overdue > 0 && (
              <span className="rounded-full bg-destructive/12 px-2 py-0.5 text-[10px] font-semibold text-destructive">
                {focusedStats.overdue} overdue
              </span>
            )}
          </div>

          <div className="h-2 min-w-[120px] flex-1 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${focusedStats.percentage}%`,
                background: focusedColor,
              }}
            />
          </div>

          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
              <RotateCcw className="h-3 w-3" />
              <span>Show all</span>
            </button>
          )}
        </div>
      )}

      {hiddenColumns.size > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3 shadow-sm">
          <span className="text-sm text-muted-foreground">
            Hidden columns:
          </span>
          {columns
            .filter((column) => hiddenColumns.has(column.id))
            .map((column) => (
              <button
                key={column.id}
                onClick={() => onToggleColumnVisibility(column.id)}
                className="flex h-8 items-center gap-1 rounded-md border border-border bg-background px-3 py-1 text-xs transition-colors hover:bg-secondary"
                title={`Show ${column.title} column`}>
                <EyeOff className="w-3 h-3 text-muted-foreground" />
                <span>{column.title}</span>
              </button>
            ))}
        </div>
      )}
    </section>
  );
}
