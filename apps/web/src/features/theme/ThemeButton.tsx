import { useId, useState } from "react";
import { GlassButton } from "@/components/ui";
import { ThemeDrawer } from "./ThemeDrawer";

export function ThemeButton() {
  const [open, setOpen] = useState(false);
  const triggerId = useId();

  return (
    <>
      <GlassButton
        variant="capsule"
        data-drawer-trigger={triggerId}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        主題
      </GlassButton>
      <ThemeDrawer open={open} onOpenChange={setOpen} triggerId={triggerId} />
    </>
  );
}
