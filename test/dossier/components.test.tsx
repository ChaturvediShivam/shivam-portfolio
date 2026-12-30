import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import CaseGrid from "@/components/dossier/CaseGrid";
import EscBack from "@/components/dossier/EscBack";
import Loader from "@/components/dossier/Loader";
import ContactDossier from "@/components/dossier/ContactDossier";
import CaseFilePage from "@/components/dossier/CaseFilePage";
import Hero from "@/components/dossier/Hero";
import Services from "@/components/dossier/Services";
import { CASES, getCase } from "@/constants/dossier";

class FakeIO {
  observe() {}
  unobserve() {}
  disconnect() {}
}

/** This jsdom has no usable localStorage; a Map-backed one is all the loader needs. */
const memoryStorage = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  };
};

beforeEach(() => {
  push.mockReset();
  vi.stubGlobal("IntersectionObserver", FakeIO);
  vi.stubGlobal("localStorage", memoryStorage());
  delete document.documentElement.dataset.loader;
});
afterEach(() => vi.unstubAllGlobals());

describe("case grid", () => {
  it("links every tile to its /work page and follows hover and focus", async () => {
    const { container } = render(<CaseGrid />);
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual(CASES.map((c) => `/work/${c.slug}`));

    const layers = () => Array.from(container.querySelectorAll(".dsr-preview-layer")).map((l) => l.getAttribute("data-on"));
    expect(layers()).toEqual(["1", "0", "0", "0", "0", "0", "0"]);

    await userEvent.hover(links[3]);
    expect(layers()).toEqual(["0", "0", "0", "1", "0", "0", "0"]);

    act(() => links[6].focus()); // keyboard reaches the same preview
    expect(layers()).toEqual(["0", "0", "0", "0", "0", "0", "1"]);
  });

  it("shows a typographic cover, not an image, for the case with no screenshot", () => {
    const { container } = render(<CaseGrid />);
    const notchLayer = container.querySelectorAll(".dsr-preview-layer")[6];
    expect(notchLayer.querySelector("img")).toBeNull();
    expect(notchLayer.querySelector(".dsr-cover")).not.toBeNull();
  });
});

describe("ESC · back to files", () => {
  it("goes back to the files on Escape", () => {
    render(<EscBack />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(push).toHaveBeenCalledWith("/#files");
  });

  it("ignores Escape while typing in a field", () => {
    render(
      <>
        <EscBack />
        <input aria-label="x" />
      </>,
    );
    fireEvent.keyDown(screen.getByLabelText("x"), { key: "Escape" });
    expect(push).not.toHaveBeenCalled();
  });

  it("is also a real link", () => {
    render(<EscBack />);
    expect(screen.getByRole("link", { name: /back to files/i })).toHaveAttribute("href", "/#files");
  });
});

describe("loader", () => {
  it("renders nothing on a return visit", async () => {
    render(<Loader />);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("can be skipped, and remembers that it was", async () => {
    vi.useFakeTimers();
    document.documentElement.dataset.loader = "1";
    render(<Loader />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("OPENING FILE")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /skip/i }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(localStorage.getItem("dossier:seen")).toBe("1");
    expect(document.documentElement.dataset.loader).toBeUndefined();
    vi.useRealTimers();
  });

  it("skips on Escape too", async () => {
    vi.useFakeTimers();
    document.documentElement.dataset.loader = "1";
    render(<Loader />);
    fireEvent.keyDown(window, { key: "Escape" });
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    vi.useRealTimers();
  });
});

describe("contact chips", () => {
  const fill = async () => {
    await userEvent.type(screen.getByLabelText(/name \*/i), "Ada");
    await userEvent.type(screen.getByLabelText(/email \*/i), "ada@example.com");
    await userEvent.type(screen.getByLabelText(/message \*/i), "A question.");
  };

  it("turns the chosen chip on, and only one at a time", async () => {
    render(<ContactDossier />);
    const chips = screen.getAllByRole("radio");
    expect(chips.map((c) => c.textContent)).toEqual(["Hire me", "Freelance research", "Just talk"]);
    expect(chips.every((c) => c.getAttribute("aria-checked") === "false")).toBe(true);
    await userEvent.click(chips[1]);
    expect(chips.map((c) => c.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    await userEvent.click(chips[2]);
    expect(chips.map((c) => c.getAttribute("aria-checked"))).toEqual(["false", "false", "true"]);
  });

  it("sends the topic to the same /api/contact endpoint, ahead of the message", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactDossier />);
    await userEvent.click(screen.getByRole("radio", { name: "Freelance research" }));
    await fill();
    await userEvent.click(screen.getByRole("button", { name: /open the file/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/contact");
    const body = JSON.parse(init.body);
    expect(body.message).toBe("Topic: Freelance research\n\nA question.");
    expect(Object.keys(body).sort()).toEqual(["email", "message", "name", "organization", "token"]);
    expect(await screen.findByText(/file received/i)).toBeInTheDocument();
  });

  it("sends the message untouched when no topic is picked", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactDossier />);
    await fill();
    await userEvent.click(screen.getByRole("button", { name: /open the file/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).message).toBe("A question.");
  });

  it("rejects a malformed email before it reaches the API, and marks the field", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactDossier />);
    await userEvent.type(screen.getByLabelText(/name \*/i), "Ada");
    await userEvent.type(screen.getByLabelText(/email \*/i), "not-an-email");
    await userEvent.type(screen.getByLabelText(/message \*/i), "A question.");
    await userEvent.click(screen.getByRole("button", { name: /open the file/i }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await screen.findByRole("alert")).toHaveTextContent(/valid email/i);
    const email = screen.getByLabelText(/email \*/i);
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveFocus();
    expect(screen.getByText(/like you@company\.com/i)).toBeInTheDocument();
    // Fixing it clears the mark and lets the send through.
    await userEvent.clear(email);
    expect(email).toHaveAttribute("aria-invalid", "false");
  });

  it("marks every empty required field and focuses the first", async () => {
    vi.stubGlobal("fetch", vi.fn());
    render(<ContactDossier />);
    await userEvent.click(screen.getByRole("button", { name: /open the file/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/fill in all required fields/i);
    for (const re of [/name \*/i, /email \*/i, /message \*/i]) expect(screen.getByLabelText(re)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(/name \*/i)).toHaveFocus();
  });

  it("shows the server's error and keeps the form", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "Too many requests." }) }));
    render(<ContactDossier />);
    await fill();
    await userEvent.click(screen.getByRole("button", { name: /open the file/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many requests.");
    expect(screen.getByLabelText(/name \*/i)).toHaveValue("Ada");
  });
});

describe("case page", () => {
  it("renders story, findings, tools, gallery and links for a case that has them", () => {
    render(<CaseFilePage c={getCase("sumble-india-data-quality-audit")!} />);
    expect(screen.getByRole("heading", { level: 1, name: "Sumble" })).toBeInTheDocument();
    for (const h of ["Story", "Key findings", "Tools", "Artefact"]) expect(screen.getByRole("heading", { name: h })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /read the full report/i })).toHaveAttribute("href", "#report");
    expect(screen.getByRole("link", { name: /download the pdf/i })).toHaveAttribute("href", expect.stringMatching(/\.pdf$/));
    expect(screen.getByText(/esc/i, { selector: "kbd" })).toBeInTheDocument();
  });

  it("skips findings and screenshots when there are none", () => {
    const { unmount } = render(<CaseFilePage c={getCase("notch-for-mac")!} />);
    expect(screen.queryByRole("heading", { name: /artefact/i })).toBeNull(); // no real artefact exists
    expect(screen.getByRole("img", { name: /cover for the notch for mac case file/i })).toBeInTheDocument(); // typographic cover instead
    expect(screen.getByRole("heading", { name: "Key findings" })).toBeInTheDocument();
    unmount();
    render(<CaseFilePage c={getCase("resume-ai-builder")!} />);
    expect(screen.queryByRole("heading", { name: "Key findings" })).toBeNull(); // no real figure exists
    expect(screen.getByRole("heading", { name: "Artefact" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /^cover for/i })).toBeNull(); // has a real screen, so no cover
  });

  it("links to the previous and next case, wrapping around at both ends", () => {
    const { unmount } = render(<CaseFilePage c={CASES[0]} />);
    const nav = screen.getByRole("navigation", { name: /other case files/i });
    expect(nav.querySelector('a[rel="prev"]')).toHaveAttribute("href", `/work/${CASES[CASES.length - 1].slug}`);
    expect(nav.querySelector('a[rel="next"]')).toHaveAttribute("href", `/work/${CASES[1].slug}`);
    unmount();
    render(<CaseFilePage c={CASES[CASES.length - 1]} />);
    const nav2 = screen.getByRole("navigation", { name: /other case files/i });
    expect(nav2.querySelector('a[rel="next"]')).toHaveAttribute("href", `/work/${CASES[0].slug}`);
    expect(nav2.querySelector('a[rel="prev"]')).toHaveAttribute("href", `/work/${CASES[CASES.length - 2].slug}`);
  });
});

describe("hero", () => {
  it("shows the value line as visible text under the name, and the name as the h1", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Shivam Chaturvedi");
    const value = screen.getByText("Research analyst who builds AI tools for research work");
    expect(value).toBeVisible();
    expect(value.tagName).toBe("P"); // visible text, not only an aria-label
    expect(screen.getByRole("img", { name: /portrait of shivam chaturvedi/i })).toBeInTheDocument();
  });
});

describe("services", () => {
  it("shows the fixed offer, lists four services and points to the contact section", () => {
    render(<Services />);
    expect(screen.getByRole("heading", { level: 2, name: /what i can do for you/i })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(5);
    const book = screen.getByRole("link", { name: /book on contra/i });
    expect(book).toHaveAttribute("href", "https://contra.com/s/Xk3YPUlg-competitor-teardown-report-up-to-5-competitors");
    expect(book).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: /start a file with me/i })).toHaveAttribute("href", "#contact");
  });
});
