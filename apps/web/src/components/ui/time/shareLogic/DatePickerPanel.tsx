import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";
import {
  MONTH_LABELS,
  QUICK_SELECTS,
  WEEKDAY_LABELS,
  YEAR_PAGE_SIZE,
  addMonths,
  dateOnly,
  daysInMonth,
  formatMonthLabel,
  formatYearPageTitle,
  formatYearTitle,
  isInRange,
  monthGrid,
  sameDate,
  taipeiNow,
  toDisplayYear,
  yearPageStart,
  type CalendarEra,
  type DateParts,
  type PickerMode,
  type QuickSelectId,
} from "@/components/ui/shareLogic/taipei-time";
import { cn } from "@/shareLogic/utils";

type DatePickerPanelProps = {
  era: CalendarEra;
  mode: PickerMode;
  view: DateParts;
  selected: DateParts | null;
  rangeStart: DateParts | null;
  rangeEnd: DateParts | null;
  onViewChange: (value: DateParts) => void;
  onSelectDate: (value: DateParts) => void;
  onQuickSelect: (id: QuickSelectId) => void;
};

type PanelView = "day" | "month" | "year";

const TITLE_BUTTON_CLASS =
  "rounded-2xl px-2 text-base leading-6 font-semibold text-foreground outline-none hover:bg-primary/8";

function clampView(year: number, month: number, day: number): DateParts {
  return { year, month, day: Math.min(day, daysInMonth(year, month)) };
}

function cellStyle(selected: boolean, inRange = false, today = false) {
  return {
    background: selected
      ? "var(--primary-glass-selected)"
      : inRange
        ? "var(--primary-glass)"
        : undefined,
    boxShadow: today ? "inset 0 0 0 2px var(--glass-focus)" : undefined,
  };
}

function navLabel(panel: PanelView, direction: "prev" | "next") {
  if (panel === "year") return direction === "prev" ? "上一頁年份" : "下一頁年份";
  if (panel === "month") return direction === "prev" ? "上一年" : "下一年";
  return direction === "prev" ? "上個月" : "下個月";
}

function GridCell({
  selected,
  today,
  onClick,
  children,
}: {
  selected: boolean;
  today: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-[var(--time-cell-size)] min-w-[var(--time-quick-min-width)] items-center justify-center rounded-2xl px-2 text-base leading-6 outline-none",
        selected ? "text-foreground" : "text-foreground hover:bg-primary/8",
      )}
      style={cellStyle(selected, false, today)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function DatePickerPanel({
  era,
  mode,
  view,
  selected,
  rangeStart,
  rangeEnd,
  onViewChange,
  onSelectDate,
  onQuickSelect,
}: DatePickerPanelProps) {
  const today = dateOnly(taipeiNow());
  const days = monthGrid(view);
  const [panel, setPanel] = useState<PanelView>("day");
  const [yearPage, setYearPage] = useState(() => yearPageStart(view.year));

  const openYearPanel = () => {
    setYearPage(yearPageStart(view.year));
    setPanel("year");
  };

  const shiftView = (amount: number) => {
    if (panel === "year") {
      setYearPage((current) => current + amount * YEAR_PAGE_SIZE);
      return;
    }
    if (panel === "month") {
      onViewChange(clampView(view.year + amount, view.month, view.day));
      return;
    }
    onViewChange(addMonths(view, amount));
  };

  const headerTitle =
    panel === "year"
      ? formatYearPageTitle(yearPage, era)
      : panel === "month"
        ? formatYearTitle(view, era)
        : null;

  return (
    <div className="flex w-max gap-[var(--time-gap)]">
      <div className="flex shrink-0 flex-col items-stretch gap-2">
        {QUICK_SELECTS.map((item) => (
          <GlassButton
            key={item.id}
            variant="capsule"
            size="sm"
            onClick={() => onQuickSelect(item.id)}
          >
            {item.label}
          </GlassButton>
        ))}
      </div>
      <div className="grid w-max shrink-0 gap-2">
        <div className="flex items-center justify-between gap-2">
          <GlassTooltip content={navLabel(panel, "prev")}>
          <GlassButton size="sm" aria-label={navLabel(panel, "prev")} onClick={() => shiftView(-1)}>
            <ChevronLeft className="size-4" />
          </GlassButton>
          </GlassTooltip>
          {panel === "day" ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={TITLE_BUTTON_CLASS}
                aria-label="選擇年份"
                onClick={openYearPanel}
              >
                {formatYearTitle(view, era)}
              </button>
              <button
                type="button"
                className={TITLE_BUTTON_CLASS}
                aria-label="選擇月份"
                onClick={() => setPanel("month")}
              >
                {formatMonthLabel(view.month)}
              </button>
            </div>
          ) : panel === "month" ? (
            <button
              type="button"
              className={TITLE_BUTTON_CLASS}
              aria-label="選擇年份"
              onClick={openYearPanel}
            >
              {headerTitle}
            </button>
          ) : (
            <p className="text-base leading-6 font-semibold">{headerTitle}</p>
          )}
          <GlassTooltip content={navLabel(panel, "next")}>
          <GlassButton size="sm" aria-label={navLabel(panel, "next")} onClick={() => shiftView(1)}>
            <ChevronRight className="size-4" />
          </GlassButton>
          </GlassTooltip>
        </div>
        {panel === "year" ? (
          <div className="grid min-h-[var(--time-panel-size)] min-w-[var(--time-panel-size)] grid-cols-3 content-start gap-2">
            {Array.from({ length: YEAR_PAGE_SIZE }, (_, index) => {
              const year = yearPage + index;
              return (
                <GridCell
                  key={year}
                  selected={year === view.year}
                  today={year === today.year}
                  onClick={() => {
                    onViewChange(clampView(year, view.month, view.day));
                    setPanel("day");
                  }}
                >
                  {era === "roc" ? `民國${toDisplayYear(year, era)}年` : `${year}年`}
                </GridCell>
              );
            })}
          </div>
        ) : null}
        {panel === "month" ? (
          <div className="grid min-h-[var(--time-panel-size)] min-w-[var(--time-panel-size)] grid-cols-3 content-start gap-2">
            {MONTH_LABELS.map((month) => (
              <GridCell
                key={month}
                selected={month === view.month}
                today={view.year === today.year && month === today.month}
                onClick={() => {
                  onViewChange(clampView(view.year, month, view.day));
                  setPanel("day");
                }}
              >
                {formatMonthLabel(month)}
              </GridCell>
            ))}
          </div>
        ) : null}
        {panel === "day" ? (
          <div className="grid min-h-[var(--time-panel-size)] min-w-[var(--time-panel-size)] grid-cols-7 content-start gap-2">
            {WEEKDAY_LABELS.map((label) => (
              <span
                key={label}
                className="flex size-[var(--time-cell-size)] items-center justify-center text-base leading-6 text-muted-foreground"
              >
                {label}
              </span>
            ))}
            {days.map((day) => {
              const outside = day.month !== view.month;
              const isToday = sameDate(day, today);
              const isSelected =
                mode === "single"
                  ? Boolean(selected && sameDate(day, selected))
                  : Boolean(
                      (rangeStart && sameDate(day, rangeStart)) ||
                        (rangeEnd && sameDate(day, rangeEnd)),
                    );
              const inRange = mode === "range" && isInRange(day, rangeStart, rangeEnd);

              return (
                <button
                  key={`${day.year}-${day.month}-${day.day}`}
                  type="button"
                  className={cn(
                    "flex size-[var(--time-cell-size)] items-center justify-center rounded-2xl text-base leading-6 outline-none",
                    outside ? "text-muted-foreground" : "text-foreground",
                    isSelected || inRange ? "text-foreground" : "hover:bg-primary/8",
                  )}
                  style={cellStyle(isSelected, inRange, isToday)}
                  onClick={() => onSelectDate(day)}
                >
                  {day.day}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
