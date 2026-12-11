import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StoreDone } from "./StoreDone";

/* StoreDone (K-272): the done state's head; the order card and the saved address are the page's. */

const meta = {
  title: "Sections/Store/StoreDone",
  component: StoreDone,
  args: { firstName: "Priya", email: "priya@example.com", children: <p>The order card and the saved address.</p> },
  decorators: [
    (Story) => (
      <div className="ks-rd">
        <div className="ks-rd-co">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof StoreDone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Done: Story = {};
