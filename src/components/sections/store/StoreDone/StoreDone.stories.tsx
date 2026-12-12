import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StoreDone } from "./StoreDone";

/* StoreDone (K-272, round 3): the done screen's top (tick, heading, lede, summary rows); AddressForm prints it with the two buttons. */

const meta = {
  title: "Sections/Store/StoreDone",
  component: StoreDone,
  args: {
    firstName: "Priya",
    email: "priya@example.com",
    rows: [
      { term: "Order", value: "KH-A2B3-C4D5" },
      { term: "Paid today", value: "₹499", note: "refundable until dispatch" },
      { term: "Before delivery", value: "₹4,500", note: "by a payment link on WhatsApp and by email" },
      { term: "Delivering to", value: "12 Test Road, Bengaluru, Karnataka 560076" },
      { term: "When", value: "Deliveries start 15 December 2026" },
    ],
  },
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
