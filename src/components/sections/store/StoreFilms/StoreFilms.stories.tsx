import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { buildOffer } from "@/lib/offer/offer";
import { StoreFilms } from "./StoreFilms";

/* StoreFilms (K-272): the store's seven films, the rail and the full-screen viewer. */

const meta = {
  title: "Sections/Store/StoreFilms",
  component: StoreFilms,
  args: { offer: buildOffer("token"), checkoutId: "checkout" },
  decorators: [
    (Story) => (
      <div className="ks-rd">
        <Story />
        <section id="checkout" tabIndex={-1} />
      </div>
    ),
  ],
} satisfies Meta<typeof StoreFilms>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Films: Story = {};
