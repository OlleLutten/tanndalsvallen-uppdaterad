import { useRef } from "react";
import { useDayRender, type DayProps } from "react-day-picker";
import { format } from "date-fns";
import { sv } from "date-fns/locale";

// DayPicker v8 uses gridcell roles and does not apply labelDay to single-date cells.
const AvailabilityDay = ({ date, displayMonth }: DayProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const day = useDayRender(date, displayMonth, ref);
  if (day.isHidden) return <div role="gridcell" />;
  const label = `${format(date, "d MMMM yyyy", { locale: sv })}${day.activeModifiers.occupied ? ", upptagen" : ""}`;
  if (!day.isButton) return <div {...day.divProps} aria-label={label} />;
  return <button {...day.buttonProps} type="button" ref={ref} aria-label={label} />;
};
export default AvailabilityDay;
