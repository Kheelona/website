import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StoreSteps } from "./StoreSteps";

/* StoreSteps (K-272): the checkout's step bar at each step. */

const meta = {
  title: "Sections/Store/StoreSteps",
  component: StoreSteps,
  args: { current: 1, amount: "₹499" },
  decorators: [
    (Story) => (
      <div className="ks-rd">
        <div className="ks-rd-co">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof StoreSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {};
export const Delivery: Story = { args: { current: 3 } };
export const Done: Story = { args: { current: "done" } };
