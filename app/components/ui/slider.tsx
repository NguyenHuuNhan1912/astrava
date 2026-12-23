import { Slider as SliderPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "~/lib/utils";

function Slider({ className, ...props }: React.ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn("relative flex w-full touch-none items-center select-none py-1.5", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-white/10">
        <SliderPrimitive.Range className="absolute h-full bg-gradient-to-r from-electric to-stellar" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className="block size-4 rounded-full bg-white shadow-[0_0_0_4px_rgb(59_130_246/0.25)] transition outline-none focus-visible:shadow-[0_0_0_5px_rgb(59_130_246/0.5)]" />
    </SliderPrimitive.Root>
  );
}

export { Slider };
