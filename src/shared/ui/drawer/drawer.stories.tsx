import { useState } from "react";

import preview from "@/storybook/preview";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "../button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../dialog";
import { Input } from "../input";
import { Label } from "../label";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

/**
 * A drawer component for React.
 */
const meta = preview.meta({
  title: "ui/Drawer",
  component: Drawer,
  args: {
    onOpenChange: fn(),
    onOpenChangeComplete: fn(),
  },
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Are you sure absolutely sure?</DrawerTitle>
          <DrawerDescription>This action cannot be undone.</DrawerDescription>
        </DrawerHeader>
        <div className="flex-1 p-4">
          <div className="bg-muted h-32 rounded-xl" />
        </div>
        <DrawerFooter>
          <DrawerClose className="bg-primary text-primary-foreground rounded-sm px-4 py-2">
            Submit
          </DrawerClose>
          <DrawerClose className="hover:underline">Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "A drawer component for React. See also [Sheet](?path=/docs/ui-sheet--docs) for side panel overlays.\n\n[shadcn/ui docs](https://ui.shadcn.com/docs/components/base/drawer)",
      },
    },
  },
});

/**
 * The default form of the drawer.
 */
export const Default = meta.story({});

/**
 * Drawer with scrollable content and fixed action buttons. Opens from
 * the right side of the screen.
 */
export const Scrollable = meta.story({
  render: (args) => (
    <Drawer {...args} swipeDirection="right">
      <DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Scrollable Content</DrawerTitle>
          <DrawerDescription>
            This drawer contains scrollable content.
          </DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto px-4">
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i} className="py-2">
              {/* cspell:disable */}
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Item{" "}
              {/* cspell:enable */}
              {i + 1}.
            </p>
          ))}
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
});

/**
 * Use the `swipeDirection` prop to open the drawer from any side of the
 * screen. The drawer is dismissed by swiping it back the same way.
 */
export const Sides = meta.story({
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      {(["up", "right", "down", "left"] as const).map((direction) => (
        <Drawer key={direction} {...args} swipeDirection={direction}>
          <DrawerTrigger
            render={<Button variant="outline" className="capitalize" />}
          >
            {direction}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Swipe {direction} to close</DrawerTitle>
              <DrawerDescription>
                This drawer closes when swiped {direction}.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 p-4">
              <div className="bg-muted h-32 rounded-xl" />
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                Close
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
});

/**
 * Responsive pattern: renders as a Dialog on wider viewports and a Drawer
 * on narrow viewports. Uses a toggle to demonstrate both modes.
 */
export const ResponsiveDialog = meta.story({
  name: "Responsive Dialog",
  render: (args) => {
    const [open, setOpen] = useState(false);
    const [isDesktop, setIsDesktop] = useState(true);

    const form = (
      <form className="grid items-start gap-6 px-4 sm:px-0">
        <div className="grid gap-3">
          <Label htmlFor="dialog-email">Email</Label>
          <Input
            type="email"
            id="dialog-email"
            defaultValue="shadcn@example.com"
          />
        </div>
        <div className="grid gap-3">
          <Label htmlFor="dialog-username">Username</Label>
          <Input id="dialog-username" defaultValue="@shadcn" />
        </div>
        <Button type="submit">Save changes</Button>
      </form>
    );

    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-2">
          <Button
            variant={isDesktop ? "default" : "outline"}
            size="sm"
            onClick={() => setIsDesktop(true)}
          >
            Desktop (Dialog)
          </Button>
          <Button
            variant={isDesktop ? "outline" : "default"}
            size="sm"
            onClick={() => setIsDesktop(false)}
          >
            Mobile (Drawer)
          </Button>
        </div>

        {isDesktop ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button variant="outline" />}>
              Edit Profile
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>
                  Make changes to your profile here. Click save when done.
                </DialogDescription>
              </DialogHeader>
              {form}
            </DialogContent>
          </Dialog>
        ) : (
          <Drawer {...args} open={open} onOpenChange={setOpen}>
            <DrawerTrigger render={<Button variant="outline" />}>
              Edit Profile
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader className="text-left">
                <DrawerTitle>Edit profile</DrawerTitle>
                <DrawerDescription>
                  Make changes to your profile here. Click save when done.
                </DrawerDescription>
              </DrawerHeader>
              {form}
              <DrawerFooter className="pt-2">
                <DrawerClose render={<Button variant="outline" />}>
                  Cancel
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        )}
      </div>
    );
  },
});

/**
 * Set `showSwipeHandle` to show a drag handle on the edge the drawer is
 * swiped from.
 */
export const SwipeHandle = meta.story({
  name: "Swipe Handle",
  args: { showSwipeHandle: true },
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Move goal</DrawerTitle>
          <DrawerDescription>Drag the handle down to close.</DrawerDescription>
        </DrawerHeader>
        <div className="flex-1 p-4">
          <div className="bg-muted h-32 rounded-xl" />
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
});

/**
 * Pass `snapPoints` to let the drawer rest at a compact height and expand
 * to full height when dragged up.
 */
export const SnapPoints = meta.story({
  name: "Snap Points",
  args: { snapPoints: ["20rem", 1], showSwipeHandle: true },
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Snap points</DrawerTitle>
          <DrawerDescription>
            Drag to snap between a compact peek and full height.
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex-1 p-4">
          <div className="bg-muted h-80 w-full rounded-xl" />
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
});

Default.test(
  "when clicking Submit button, should close the drawer",
  async ({ args, canvasElement, step }) => {
    const canvasBody = within(canvasElement.ownerDocument.body);

    await step("Open the drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /open/i })
      );

      await expect(args.onOpenChange).toHaveBeenCalled();

      const dialog = await canvasBody.findByRole("dialog");

      await expect(dialog).toBeInTheDocument();

      await expect(dialog).toHaveAttribute("data-open");
    });

    await step("Close the drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /submit/i }),
        { delay: 100 }
      );

      await expect(args.onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.anything()
      );

      await waitFor(() =>
        expect(canvasBody.queryByRole("dialog")).not.toBeInTheDocument()
      );
    });
  }
);

Default.test(
  "when clicking Cancel button, should close the drawer",
  async ({ args, canvasElement, step }) => {
    const canvasBody = within(canvasElement.ownerDocument.body);

    await step("Open the drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /open/i })
      );

      await expect(args.onOpenChange).toHaveBeenCalled();

      const dialog = await canvasBody.findByRole("dialog");

      await expect(dialog).toBeInTheDocument();

      await expect(dialog).toHaveAttribute("data-open");
    });

    await step("Close the drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /cancel/i }),
        { delay: 100 }
      );

      await expect(args.onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.anything()
      );

      await waitFor(() =>
        expect(canvasBody.queryByRole("dialog")).not.toBeInTheDocument()
      );
    });
  }
);

Sides.test(
  "when clicking a direction button, should open the drawer from that side",
  async ({ canvasElement, step }) => {
    const canvasBody = within(canvasElement.ownerDocument.body);

    await step("Open a right-side drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /right/i })
      );

      const dialog = await canvasBody.findByRole("dialog");

      await expect(dialog).toBeInTheDocument();

      await expect(dialog).toHaveAttribute("data-swipe-direction", "right");

      await expect(dialog).toHaveAttribute("data-open");
    });

    await step("Close the drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /close/i })
      );

      await waitFor(() =>
        expect(canvasBody.queryByRole("dialog")).not.toBeInTheDocument()
      );
    });
  }
);

ResponsiveDialog.test(
  "when toggling to mobile mode, should render a drawer instead of a dialog",
  async ({ canvasElement, step }) => {
    const canvasBody = within(canvasElement.ownerDocument.body);

    await step("Switch to mobile mode", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /mobile/i })
      );
    });

    await step("Open the drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /edit profile/i })
      );

      const dialog = await canvasBody.findByRole("dialog");

      await expect(dialog).toBeInTheDocument();
    });
  }
);

SwipeHandle.test(
  "when opened, should show the drawer with its swipe handle",
  async ({ canvasElement, step }) => {
    const canvasBody = within(canvasElement.ownerDocument.body);

    await step("Open the drawer", async () => {
      await userEvent.click(
        await canvasBody.findByRole("button", { name: /open/i })
      );

      const dialog = await canvasBody.findByRole("dialog");

      await expect(
        dialog.querySelector('[data-slot="drawer-swipe-handle"]')
      ).toBeInTheDocument();
    });
  }
);
