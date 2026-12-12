import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { storePage } from "@/content/en-IN/store/store-page";
import { buildOffer } from "@/lib/offer/offer";
import { StoreProduct } from "./StoreProduct";

/* StoreProduct (K-272): the store's product card, in both offer modes, inside the redesign's root class. */

const meta = {
  title: "Sections/Store/StoreProduct",
  component: StoreProduct,
  args: { offer: buildOffer("token"), image: storePage.top.image },
  decorators: [
    (Story) => (
      <div className="ks-rd">
        <div className="ks-rd-wrap">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof StoreProduct>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Token mode: the split rows, the cap line and the sticker. */
export const Token: Story = {};

/** Full mode: the full price's own sentence. */
export const Full: Story = { args: { offer: buildOffer("full") } };
