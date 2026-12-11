import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { buildOffer } from "@/lib/offer/offer";
import { SiteFooter } from "./SiteFooter";

/* SiteFooter (K-272): the kheelona.com footer as the store's first page carries it. */

const meta = {
  title: "Sections/Store/SiteFooter",
  component: SiteFooter,
  args: { offer: buildOffer("token") },
  decorators: [
    (Story) => (
      <div className="ks-rd">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SiteFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Token: Story = {};
export const Full: Story = { args: { offer: buildOffer("full") } };
