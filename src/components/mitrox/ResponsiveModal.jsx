import { useIsMobile } from "@/hooks/use-mobile";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

export default function ResponsiveModal({ open, onOpenChange, title, description, children }) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="border-[#1F2937] bg-[#111827]">
          <DrawerHeader className="text-left">
            <DrawerTitle className="font-display text-base text-foreground">{title}</DrawerTitle>
            {description ? <DrawerDescription className="text-[12px]">{description}</DrawerDescription> : null}
          </DrawerHeader>
          <div className="max-h-[72vh] overflow-y-auto px-4 pb-6">{children}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-[#1F2937] bg-[#111827]">
        <DialogHeader>
          <DialogTitle className="font-display text-base text-foreground">{title}</DialogTitle>
          {description ? <DialogDescription className="text-[12px]">{description}</DialogDescription> : null}
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto">{children}</div>
      </DialogContent>
    </Dialog>
  );
}