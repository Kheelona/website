import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddressForm } from "./AddressForm";

const existing = {
  line1: "Flat 4B, Sunrise Apartments",
  line2: "Near the park",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560041",
};

/* Phone first (D077, founder, 2026-12-02): the name and the child's age are asked here, after paying, above the
   address. An order that has them (and its address) opens on the saved card. */
const details = { parentName: "Priya Menon", childAge: "4", email: "priya@example.com" };

async function completeAddress(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/Your name/i), details.parentName);
  await user.click(screen.getByRole("radio", { name: details.childAge }));
  await user.type(screen.getByLabelText(/Flat or house/i), existing.line1);
  await user.type(screen.getByLabelText(/PIN code/i), existing.pincode);
  await user.type(screen.getByLabelText(/City or town/i), existing.city);
  await user.selectOptions(screen.getByLabelText("State", { exact: false }), "Karnataka");
}

describe("AddressForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })));
  });

  it("treats the landmark as optional and everything else as required", () => {
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    expect(screen.getByLabelText(/Landmark or area/i)).not.toBeRequired();
    for (const label of [/Flat or house/i, /PIN code/i, /City or town/i]) {
      expect(screen.getByLabelText(label)).toBeRequired();
    }
  });

  it("offers states as a list, so a courier can read the answer", () => {
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    expect(screen.getByRole("option", { name: "Karnataka" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Tamil Nadu" })).toBeInTheDocument();
  });

  it("catches a bad PIN code before it reaches the server", async () => {
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    await user.type(screen.getByLabelText(/Your name/i), details.parentName);
    await user.click(screen.getByRole("radio", { name: details.childAge }));
    await user.type(screen.getByLabelText(/Flat or house/i), existing.line1);
    await user.type(screen.getByLabelText(/PIN code/i), "56004");
    await user.type(screen.getByLabelText(/City or town/i), existing.city);
    await user.selectOptions(screen.getByLabelText("State", { exact: false }), "Karnataka");
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));

    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByText(/six digits, and never starts with a zero/i)).toBeInTheDocument();
  });

  it("sends the order reference and the token with the address", async () => {
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    await completeAddress(user);
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));

    await waitFor(() => expect(fetch).toHaveBeenCalled());
    const [, init] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    const body = JSON.parse((init as RequestInit).body as string) as Record<string, unknown>;
    expect(body).toMatchObject({
      orderRef: "KH-A2B3-C4D5",
      token: "tok",
      parentName: "Priya Menon",
      childAge: "4",
      pincode: "560041",
      state: "Karnataka",
    });
  });

  it("asks the name and the child's age, and the email only when the order has none (D077)", async () => {
    const { unmount } = render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ parentName: "", childAge: "", email: "priya@example.com" }} />);
    expect(screen.getByLabelText(/Your name/i)).toBeRequired();
    expect(screen.getByRole("group", { name: "Your child’s age" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map((r) => (r as HTMLInputElement).value)).toEqual(["3", "4", "5", "6", "7", "7+"]);
    expect(screen.queryByLabelText(/^Email/i)).toBeNull();
    unmount();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ parentName: "", childAge: "", email: "" }} />);
    expect(screen.getByLabelText(/^Email/i)).toBeRequired();
  });

  it("does not open on the saved card while the name or age is missing, even with an address (D077)", () => {
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" existing={existing} details={{ ...details, parentName: "" }} />);
    expect(screen.queryByText("We have your address.")).toBeNull();
    expect(screen.getByLabelText(/Flat or house/i)).toHaveValue(existing.line1);
  });

  it("refuses to save without the name and the child's age (D077)", async () => {
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ parentName: "", childAge: "", email: "x@y.in" }} />);
    await user.type(screen.getByLabelText(/Flat or house/i), existing.line1);
    await user.type(screen.getByLabelText(/PIN code/i), existing.pincode);
    await user.type(screen.getByLabelText(/City or town/i), existing.city);
    await user.selectOptions(screen.getByLabelText("State", { exact: false }), "Karnataka");
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByText("We need a name to put on the order.")).toBeInTheDocument();
    expect(screen.getByText("Please choose your child’s age.")).toBeInTheDocument();
  });

  it("confirms, then still lets them change it", async () => {
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    await completeAddress(user);
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));

    expect(await screen.findByText("We have your address.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Change it here instead/ }));
    expect(screen.getByLabelText(/Flat or house/i)).toBeInTheDocument();
  });

  /* K-272 (D081; spec S4): once the details are saved the server page is read again, so /thanks shows its done screen without a
     reload. Never for a save that did not happen, and a refresh that fails leaves the saved card standing. */
  it("re-reads the page once, after a successful save only", async () => {
    const refresh = vi.mocked(useRouter().refresh);
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    await completeAddress(user);
    expect(refresh).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));

    expect(await screen.findByText("We have your address.")).toBeInTheDocument();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("does not re-read the page when the server refuses the save, or when the form is refused before it is sent", async () => {
    const refresh = vi.mocked(useRouter().refresh);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "forbidden", message: "This link cannot be used any more." }), { status: 403 })));
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));
    expect(fetch).not.toHaveBeenCalled();
    await completeAddress(user);
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));

    expect((await screen.findByRole("alert")).textContent).toContain("This link cannot be used any more.");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("keeps the saved card, and no failure message, when the refresh itself throws", async () => {
    vi.mocked(useRouter().refresh).mockImplementationOnce(() => {
      throw new Error("offline");
    });
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    await completeAddress(user);
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));

    expect(await screen.findByText("We have your address.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  /* D081, round 3 of 12 December: the done screen. Given the server's `summary`, a saved form prints it with the two buttons, and
     "Change details" opens the form again, prefilled, under the details heading. */
  it("prints the done screen's summary with its two buttons, and 'Change details' opens the prefilled form", async () => {
    const user = userEvent.setup();
    render(
      <AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" existing={existing} details={{ ...details, childAge: "7+" }} summary={<p>THE SUMMARY</p>} editHeading="Where should we send it?" />,
    );
    expect(screen.getByText("THE SUMMARY")).toBeInTheDocument();
    expect(screen.queryByText("We have your address.")).toBeNull();
    expect(screen.getByRole("link", { name: "Back to kheelona.com" })).toHaveAttribute("href", "https://kheelona.com");
    expect(screen.getByRole("link", { name: "Back to kheelona.com" }).textContent).toBe("Back to kheelona.com →");
    await user.click(screen.getByRole("button", { name: "Change details" }));
    expect(screen.getByRole("heading", { level: 1, name: "Where should we send it?" })).toBeInTheDocument();
    expect(screen.queryByText("THE SUMMARY")).toBeNull();
    expect(screen.getByRole("radio", { name: "7+" })).toBeChecked();
    expect(screen.getByLabelText(/Flat or house/i)).toHaveValue(existing.line1);
  });

  it("sends the chosen age as its text, 7+ included, and refuses a form with no age chosen", async () => {
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ parentName: "", childAge: "", email: "x@y.in" }} />);
    await user.type(screen.getByLabelText(/Your name/i), "Priya Menon");
    await user.type(screen.getByLabelText(/Flat or house/i), existing.line1);
    await user.type(screen.getByLabelText(/PIN code/i), existing.pincode);
    await user.type(screen.getByLabelText(/City or town/i), existing.city);
    await user.selectOptions(screen.getByLabelText("State", { exact: false }), "Karnataka");
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));
    expect(fetch).not.toHaveBeenCalled();
    await user.click(screen.getByRole("radio", { name: "7+" }));
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    const [, init] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(JSON.parse((init as RequestInit).body as string)).toMatchObject({ childAge: "7+", parentName: "Priya Menon" });
  });

  it("opens in the saved state when an address already exists, prefilled", async () => {
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" existing={existing} details={details} />);
    expect(screen.getByText("We have your address.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Change it here instead/ }));
    expect(screen.getByLabelText(/Flat or house/i)).toHaveValue(existing.line1);
    expect(screen.getByLabelText("State", { exact: false })).toHaveValue("Karnataka");
  });

  /* An address step that fails must never read as "your order failed". The money
     is already ours by this point, and a parent should be told so. */
  it("reassures that the order is safe when saving fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ error: "forbidden", message: "This link cannot be used any more." }), {
          status: 403,
        }),
      ),
    );
    const user = userEvent.setup();
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    await completeAddress(user);
    await user.click(screen.getByRole("button", { name: /Save and finish/ }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "This link cannot be used any more.",
    );
  });

  /* Autofill on iPhone and Android (founder, 2026-12-02, with D077): every field a saved contact card can answer
     carries its standard autocomplete token, so Safari/iCloud Keychain and Chrome/Google fill it in one tap. */
  it("lets iPhone and Android autofill every field it can", () => {
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ parentName: "", childAge: "", email: "" }} />);
    const tokens: [RegExp, string][] = [
      [/Your name/i, "name"],
      [/^Email/i, "email"],
      [/Flat or house/i, "address-line1"],
      [/Landmark or area/i, "address-line2"],
      [/PIN code/i, "postal-code"],
      [/City or town/i, "address-level2"],
    ];
    for (const [label, token] of tokens) expect(screen.getByLabelText(label)).toHaveAttribute("autocomplete", token);
    expect(screen.getByLabelText("State", { exact: false })).toHaveAttribute("autocomplete", "address-level1");
    expect(screen.getByLabelText(/PIN code/i)).toHaveAttribute("inputmode", "numeric");
  });

  it("tells them it can wait, because it can", () => {
    render(<AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" details={{ ...details, parentName: "", childAge: "" }} />);
    expect(screen.getByText(/Your order is already safe/i)).toBeInTheDocument();
  });
});
